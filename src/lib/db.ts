import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeSync } from "node:fs";
import path from "node:path";

/** One small door to the database. The SQL is the same for both kinds. */
export interface Db {
  query<Row>(sql: string, values?: unknown[]): Promise<Row[]>;
  close(): Promise<void>;
}

const SCHEMA = [
  `create table if not exists leads (
    id text primary key,
    company_key text not null,
    company text not null,
    city text not null default '',
    role text not null,
    source text not null check (source in ('hand', 'finder', 'sample')),
    job_url text,
    posted date,
    post text,
    duties jsonb not null default '[]',
    tool text,
    size text,
    size_url text,
    note text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )`,
  "create index if not exists leads_company_key on leads (company_key)",
  `create table if not exists votes (
    lead_id text primary key references leads (id) on delete cascade,
    good boolean not null,
    voted_at timestamptz not null default now()
  )`,
  `create table if not exists runs (
    id integer generated always as identity primary key,
    started_by text not null check (started_by in ('button', 'daily', 'command')),
    finished_at timestamptz not null default now(),
    days integer not null,
    read integer not null,
    good integer not null,
    added integer not null,
    dropped jsonb not null default '{}'
  )`,
  // One row. It keeps two runs from starting together, and gives the job API a rest.
  `create table if not exists engine_turn (
    id integer primary key check (id = 1),
    taken_at timestamptz not null
  )`,
];

async function setUp(db: Db): Promise<Db> {
  for (const statement of SCHEMA) await db.query(statement);
  return db;
}

/** A real Postgres, for the hosted site. */
async function openServer(url: string): Promise<Db> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 3 });
  return setUp({
    query: async <Row>(sql: string, values?: unknown[]) => (await pool.query(sql, values)).rows as Row[],
    close: () => pool.end(),
  });
}

function isRunning(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Two programs writing to one local database would break it, so the first one holds a lock. */
function lock(folder: string): () => void {
  const file = path.join(folder, "in-use");
  if (existsSync(file)) {
    const pid = Number(readFileSync(file, "utf8"));
    if (pid && pid !== process.pid && isRunning(pid)) {
      throw new Error("The local database is in use. Stop the website (or the other script) and try again.");
    }
    rmSync(file, { force: true });
  }
  const handle = openSync(file, "wx");
  writeSync(handle, String(process.pid));
  closeSync(handle);
  const release = () => rmSync(file, { force: true });
  process.once("exit", release);
  return release;
}

/** Postgres inside this program, saved in a folder. No server to install. */
export async function openLocal(folder?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (folder) mkdirSync(folder, { recursive: true });
  const release = folder ? lock(folder) : () => undefined;
  const lite = await PGlite.create(folder ? path.join(folder, "pg") : undefined);
  return setUp({
    query: async <Row>(sql: string, values?: unknown[]) => (await lite.query<Row>(sql, values as never[])).rows,
    close: async () => {
      await lite.close();
      release();
    },
  });
}

// Next.js reloads files while you work. Keeping the connection here stops it opening twice.
const store = globalThis as { hirePazyDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!store.hirePazyDb) {
    const url = process.env.DATABASE_URL;
    if (!url && process.env.VERCEL) throw new Error("Set DATABASE_URL on the hosted site.");
    store.hirePazyDb = url ? openServer(url) : openLocal(path.resolve(".data"));
    store.hirePazyDb.catch(() => {
      store.hirePazyDb = undefined;
    });
  }
  return store.hirePazyDb;
}
