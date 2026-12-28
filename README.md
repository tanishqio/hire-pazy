# Hire Pazy

Companies post jobs for vendor bill work. Pazy's software does a good part of that work.
So this site lets Pazy apply: paste the job post, and it writes **Pazy's resume** for that job.

Each duty in the post gets a **Yes**, **Partly** or **No**. Every Yes links to the page on Pazy's site that proves it.

> Independent project by Tanishq Bhakar. Not made by Pazy.

| Pazy's general resume | Pazy's resume for one job |
|---|---|
| ![Pazy's general resume, one colourful A4 page](docs/general-resume.png) | ![Pazy's resume for a made-up mattress maker](docs/job-resume.png) |

## Versions

| Version | What it adds | See it |
|---|---|---|
| **1** | Paste one job post, get one plain resume and a PDF | `git checkout v1.0.0` |
| **2** | Finds companies hiring for this work, keeps them in a list, opens with a private link | `git checkout v2.0.0` |
| **3** | Colourful A4 resume with charts, best companies first, missing skills, good or bad lead buttons | `git checkout v3.0.0` |

What changed in each one: [CHANGELOG.md](CHANGELOG.md)

## The bet

**Problem.** A company hiring for vendor bills has already said what it needs, in public, with a budget. A normal sales email does not use any of that.

**Bet.** A resume that answers the company's own post, line by line, will get more replies than a brochure.

**How we will know.** Out of 10 resumes, how many does the sales team say it would send? The "Good lead" and "Bad lead" buttons count this.

**What it does not say.** It never says "do not hire this person". Pazy's own customers still hire for these jobs. The line is: "I do the bill work. Your new hire does the rest."

## Run it

You need Node 22.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Page | What is there |
|---|---|
| `/` | Paste a job post, get a resume. Switch between colour and plain, save as PDF |
| `/pazy` | Pazy's general resume, one A4 page |
| `/companies` | Companies hiring for this work, best match first, with the reasons |
| `/companies/...` | Pazy's resume for that company |
| `/missing` | Work that companies ask for and Pazy does not list |

When you save the PDF, choose A4 and turn on "Background graphics".

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run score` | Compares the matcher with 311 duties marked by reading |
| `npm run check:proof` | Opens every proof link and checks the quoted words are still there |

## The company list

**On your own computer** there is nothing to set up. The data is kept in `.data/`, and `/companies` shows it.

```bash
npm run find                     # look for new jobs from the last 14 days
npm run find -- --days 30 --dry  # look at 30 days, save nothing
npm run import                   # load your own list from data/private/companies.json
```

Stop the website before you run these. Only one program can use the local data at a time.

The finder asks the open API of [freehire.me](https://freehire.me). It drops agencies, outsourcing firms, jobs outside India, posts with no sign of Indian bills, and companies already named as Pazy customers. The API is free for personal use. A product needs their paid plan.

**Real company names are never in this repository.** `data/private/` and `.data/` are ignored by git. A hosted site shows 12 made-up companies until its owner opens the real list.

**To put it online:** set `DATABASE_URL` (any Postgres) and `ACCESS_KEY` (16 characters or more). Then share `https://your-site/open?key=YOUR_KEY`. If the key is missing, the site stays closed and shows samples only. To show the list to everyone who has the address, set `OPEN_LIST=yes`. See `.env.example`.

`npm run upload` copies the companies on your computer to the online database. It needs `DATABASE_URL`, and it removes email addresses from the posts first.

## How good is it?

140 duties from 9 real job posts were marked first. Then the matcher ran on them once.

| | Same answer | Said Yes when it should not |
|---|---|---|
| First run on new posts | **77%** (108 of 140) | 12 of 140 |
| After fixing the clear mistakes | 83% (116 of 140) | 7 of 140 |

The first row is the honest one. The second row is on posts I had already seen.
The marks are a first pass and still need a check by someone who does this work.

## How it works

1. `src/lib/reader.ts` finds the duties in the post.
2. `src/lib/matcher.ts` compares each duty with `src/lib/pazy.ts`, the skill sheet.
3. `src/lib/resume.ts` adds up the score. A Yes counts 1, a Partly counts half.

4. `src/lib/finder.ts` cleans the jobs that `npm run find` brings in.
5. `src/lib/rank.ts` puts the best companies first and counts the missing skills.
6. `src/components/job-resume.tsx` and `pazy-resume.tsx` draw the A4 pages.
7. `src/lib/company-data.ts` is the only door to company names, and it checks the private link first.

The site is plain Next.js, TypeScript and Postgres SQL. On your own computer the database runs inside the site, so there is nothing to install.

**Optional AI reader.** Set `ANTHROPIC_API_KEY` and an AI model lists the duties in messy posts. It never decides Yes or No, and every duty it returns must be in the post word for word. Only people with the private link can use it. It has only been tested with stand-in replies so far. The default model needs 30-day data retention on your account.
