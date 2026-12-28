# Hire Pazy

Companies post jobs for vendor bill work. Pazy's software does a good part of that work.
So this site lets Pazy apply: paste the job post, and it writes **Pazy's resume** for that job.

Each duty in the post gets a **Yes**, **Partly** or **No**. Every Yes links to the page on Pazy's site that proves it.

> Independent project by Tanishq Bhakar. Not made by Pazy.

## Versions

| Version | What it adds | See it |
|---|---|---|
| **1** | Paste one job post, get one plain resume and a PDF | `git checkout v1.0.0` |
| 2 | Finds the companies hiring for this work | next |
| 3 | Colourful A4 resume, best companies first, feedback | later |

What changed in each one: [CHANGELOG.md](CHANGELOG.md)

## The bet

**Problem.** A company hiring for vendor bills has already said what it needs, in public, with a budget. A normal sales email does not use any of that.

**Bet.** A resume that answers the company's own post, line by line, will get more replies than a brochure.

**How we will know.** Out of 10 resumes, how many does the sales team say it would send? Version 3 counts this.

**What it does not say.** It never says "do not hire this person". Pazy's own customers still hire for these jobs. The line is: "I do the bill work. Your new hire does the rest."

## Run it

You need Node 22.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run score` | Compares the matcher with 311 duties marked by reading |
| `npm run check:proof` | Opens every proof link and checks the quoted words are still there |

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

The site is plain Next.js and TypeScript. It needs no database and no key in version 1.

**Optional AI reader.** Set `ANTHROPIC_API_KEY` and an AI model lists the duties in messy posts. It never decides Yes or No, and every duty it returns must be in the post word for word. It has only been tested with stand-in replies so far. The default model needs 30-day data retention on your account.
