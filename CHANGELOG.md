# Changelog

## Version 4.1.1 (v4.1.1), 29 Dec 2026

- Pasting Pazy's whole intern post now gives the same answer as the short copy: 0 of 5 for Pazy
- One long bullet stays one duty. Only a paragraph over 200 letters is cut into sentences
- "Onboarding" counts only when the line is about vendors

## Version 4.1 (v4.1.0), 29 Dec 2026

- One look for every resume. The plain page and its switch are gone, "Save as PDF" stays
- The ending is about this site only: four versions, and what changed in numbers
- The ending answers all five duties of the intern post. Internship work has no public page, so there it says "ask me"
- Every Yes for Pazy still needs a proof link, and a test checks it

## Version 4 (v4.0.0), 29 Dec 2026

It finds customers by itself, and shows how.

- A live engine on the companies page. Press "Find new companies" and watch it read, clean and add companies. It also runs every morning
- It reads every matching job post. Before, it stopped after the first 300
- Stricter cleaning: rivals, chartered accountant firms, shared service centres and customer payment jobs are dropped
- A first message for each company, with two lines in the company's own words and a copy button. The site never sends anything
- "See resume" on every row, "Next resume" on every company, search and filters
- "Good lead" and "Bad lead" are now one question: "Would you send it?"
- An architecture page, with the real matcher running on any line you type
- The ending is now two pages: both internships with before and after charts, how rare each award is, and six projects
- "Prepare invoices" no longer counts as vendor bill work
- Emails and phone numbers are removed from every post before it is saved

## Version 3.2 (v3.2.0), 29 Dec 2026

A resume that shows more and says less.

- The path of one bill in 7 steps. On a job resume, only the steps the post asks for are lit
- Work experience is now a chart: before and after for four customers, with proof links
- A ring for the match score, 200 dots for ₹200 crore, and small charts for the other numbers
- A "Book a call" button at the top, in place of the year
- Rows share the free space, so a short post has no empty area
- `npm run check:proof` now checks 51 quotes

## Version 3.1 (v3.1.0), 29 Dec 2026

Ready to put online.

- `OPEN_LIST=yes` shows the real list to everyone who has the address, with no private link. It is off by default
- `npm run upload` copies the companies from your computer to the online database, without the email addresses in the posts

## Version 3 (v3.0.0), 29 Dec 2026

A resume people want to open, and a list that learns what works.

- A colourful A4 resume with charts: a general one for Pazy, and one for each job
- Every number on it is a claim from Pazy's site, with a link. `npm run check:proof` now checks 49 quotes
- Contact links for Pazy: website, call, phone, LinkedIn, X, the founders and a podcast
- Companies are ranked, and each one shows why
- "Good lead" and "Bad lead" buttons, with the share of good leads on top
- A page of work that companies ask for and Pazy does not list
- Paste Pazy's own intern post to see the new ending
- The plain resume from version 1 is one click away
- A more exact reason is shown first beside each duty

## Version 2 (v2.0.0), 29 Dec 2026

From one post at a time to a list of companies.

- `npm run find`: a job finder with strict cleaning. In a test on 300 jobs from 30 days it kept 31 companies
- `/companies`: every company with its score, and a page with its resume
- `npm run import`: load a list checked by hand
- A private link. Without it, visitors see 12 made-up companies
- The database runs inside the site on your computer, and on any Postgres when hosted
- The AI reader now needs the private link too
- Safer headers, so the private link cannot leak to other sites

## Version 1 (v1.0.0), 29 Dec 2026

The smallest useful version: paste one job post, get one resume.

- Pazy's skill sheet: 31 skills, each with a link and the exact words from Pazy's site, and 14 kinds of work that stay with a person
- A reader that finds the duties in a pasted job post
- A matcher that marks each duty Yes, Partly or No. Without a proof link it can never say Yes
- A plain resume page that prints to one A4 PDF
- Paste Pazy's own intern post and the site suggests a person instead
- An optional AI reader, with the plain rules as the fallback
- `npm run score` and `npm run check:proof`
