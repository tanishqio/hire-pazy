import { z } from "zod";
import pkg from "../../package.json";
import type { Db } from "./db";
import { type Job, JobSchema, type Picked, pickLeads } from "./finder";
import { knownCompanies, type Lead, saveLeads } from "./leads";

/** The job search the engine reads. It is open, needs no key, and allows 300 requests a minute. */
const SEARCH = "https://freehire.me/api/v1/agent/jobs/search";
const PAGE = 100;
const MAX_POSTS = 6000;
const PAUSE = 700;

/** Days the button and the daily run look back. The daily run looks back 3 days, so one missed day loses nothing. */
export const DAYS = { button: 14, daily: 3 } as const;
/** Minutes between two runs. */
export const REST = 10;

export type StartedBy = "button" | "daily" | "command";

export interface Run {
  startedBy: StartedBy;
  finishedAt: string;
  days: number;
  /** Job posts read. */
  read: number;
  /** Companies that passed every rule. */
  good: number;
  /** Companies that were not in the list before. */
  added: number;
  dropped: Picked["dropped"];
}

/** What the engine says while it works, so the page can show it live. */
export type News =
  | { step: "reading"; read: number; total: number }
  | { step: "cleaned"; read: number; good: number; dropped: Picked["dropped"] }
  | { step: "done"; run: Run; leads: Lead[] };

const Page = z.object({
  data: z.array(z.unknown()),
  meta: z.object({ total: z.number().default(0), ignored_params: z.array(z.string()).nullish() }).loose(),
});

export interface Options {
  days: number;
  startedBy: StartedBy;
  /** Look, but save nothing. */
  dry?: boolean;
  /** For tests. */
  fetcher?: typeof fetch;
  pause?: number;
}

/** Reads the job posts, cleans them and saves the new companies. Any refusal stops it before anything is saved. */
export async function* findCompanies(db: Db, { days, startedBy, dry = false, fetcher = fetch, pause = PAUSE }: Options): AsyncGenerator<News> {
  const jobs: Job[] = [];
  let read = 0;
  for (let offset = 0; offset < MAX_POSTS; offset += PAGE) {
    const params = new URLSearchParams({
      q: "accounts payable",
      skills: "accounts-payable",
      countries: "in",
      company_type_exclude: "outsource,outstaff,agency",
      open_within_days: String(days),
      description_format: "text",
      limit: String(PAGE),
      offset: String(offset),
    });
    const reply = await fetcher(`${SEARCH}?${params}`, {
      headers: { "User-Agent": `tanishqio/hire-pazy/${pkg.version} (+https://github.com/tanishqio/hire-pazy)` },
      signal: AbortSignal.timeout(60_000),
    });
    // Too many requests or any refusal: stop, never try to get around it.
    if (!reply.ok) throw new Error(`The job search answered ${reply.status}`);
    const { data, meta } = Page.parse(await reply.json());
    // The API skips a filter it does not know, and that would bring in every job there is.
    if (meta.ignored_params?.length) throw new Error(`The job search ignored: ${meta.ignored_params.join(", ")}`);
    for (const item of data) {
      const job = JobSchema.safeParse(item);
      if (job.success) jobs.push(job.data);
    }
    read += data.length;
    yield { step: "reading", read, total: Math.max(meta.total, read) };
    // A page in the middle can be one post short, so only the total says where the end is.
    if (data.length === 0 || offset + PAGE >= meta.total) break;
    await new Promise((done) => setTimeout(done, pause));
  }

  const { leads, good, dropped } = pickLeads(jobs, await knownCompanies(db));
  yield { step: "cleaned", read, good, dropped };

  const run: Run = { startedBy, finishedAt: new Date().toISOString(), days, read, good, added: leads.length, dropped };
  if (!dry) {
    await saveLeads(db, leads);
    await saveRun(db, run);
  }
  yield { step: "done", run, leads };
}

const saveRun = (db: Db, run: Run) =>
  db.query("insert into runs (started_by, finished_at, days, read, good, added, dropped) values ($1, $2, $3, $4, $5, $6, $7::jsonb)", [
    run.startedBy,
    run.finishedAt,
    run.days,
    run.read,
    run.good,
    run.added,
    JSON.stringify(run.dropped),
  ]);

/** Takes the turn if the last run started long enough ago. One statement, so two clicks cannot both win. */
export async function takeTurn(db: Db, minutes = REST): Promise<boolean> {
  const rows = await db.query(
    `insert into engine_turn (id, taken_at) values (1, now())
     on conflict (id) do update set taken_at = now() where engine_turn.taken_at <= now() - make_interval(mins => $1)
     returning id`,
    [minutes],
  );
  return rows.length > 0;
}

const RUN = `select started_by as "startedBy", to_char(finished_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "finishedAt", days, read, good, added, dropped from runs`;

export const lastRun = async (db: Db) => (await db.query<Run>(`${RUN} order by id desc limit 1`))[0] ?? null;
/** The run that read the most posts. It says the most about how strict the cleaning is. */
export const biggestRun = async (db: Db) => (await db.query<Run>(`${RUN} order by read desc, id desc limit 1`))[0] ?? null;
