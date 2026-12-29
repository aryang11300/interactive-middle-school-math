# Metrics

Metrics answer two questions: is anyone using this, and are scores going up? They are **off** until you follow the steps below. While `metricsUrl` in `js/config.js` is empty, the site sends nothing.

## What is measured

| Measure | How it is worked out |
|---|---|
| Chapters started | Before quizzes completed |
| Chapters finished | First after quiz completed, by someone who also did the before quiz |
| Average before and after score | Percent correct, over finished chapters only |
| Practice questions answered | The latest practice set in each finished chapter |
| Average minutes | From starting the before quiz to finishing the after quiz, capped at 180 |
| Country | Worked out by Cloudflare from the connection |

## Exactly what is sent

Two messages per chapter. This is all of it:

```json
{ "event": "start", "chapter": "fractions" }
```
```json
{ "event": "finish", "chapter": "fractions", "before": 2, "after": 4, "outOf": 5,
  "practiceRight": 7, "practiceTotal": 10, "minutes": 18 }
```

The service adds the date and the country, and saves one row. There is no session ID, so two rows from the same student cannot be linked.

## What you can honestly say

| Claim | Fine to say? |
|---|---|
| "Students finished 312 chapters in 6 countries" | Yes, if the Impact page shows it |
| "The average score went from 48% to 69% across 312 finished chapters" | Yes, if the Impact page shows it |
| "312 students used it" | **No.** One student can finish several chapters. Ask teachers for a headcount instead |
| "It improved math scores by 21%" | **No.** 48% to 69% is a rise of 21 percentage points on a short quiz, soon after the lesson |

Things that can make the numbers look better than they are:
- **People who give up are missing.** Always report started next to finished.
- **Two quizzes close together** measure short-term learning, and practice with the format helps too.
- **Five questions is a short quiz.** One student's change means little. Averages over many students mean more.
- **The service is public.** It rejects malformed messages, but someone determined could send fake ones. Look for sudden jumps.

## A small study that would show more

1. Agree with a teacher on one class and one chapter.
2. Students do the before quiz, lesson, practice and after quiz.
3. A week later, give a printed worksheet from the same chapter, with no warning.
4. The teacher shares only class totals, with no names.
5. If possible, a similar class learns the topic the usual way and takes the same worksheet.

Get the school's permission first, and parents' permission if the school asks for it.

## Switching it on

You need a free [Cloudflare](https://www.cloudflare.com/) account and Node.js. An adult should own the account.

```bash
cd metrics-worker
npx wrangler login
npx wrangler d1 create math-workbook-metrics
```

1. Copy the `database_id` it prints into `wrangler.toml`.
2. Check that `ALLOWED_ORIGIN` in `wrangler.toml` is your site's address, without a path or a final slash.
3. Create the table and publish:

```bash
npx wrangler d1 execute math-workbook-metrics --remote --file schema.sql
npx wrangler deploy
```

4. Paste the address it prints into `metricsUrl` in `js/config.js`, and push.
5. Finish a chapter yourself and check that the Impact page counts it. Then clear your test row:

```bash
npx wrangler d1 execute math-workbook-metrics --remote --command "DELETE FROM events"
```

To see the page before you have data, open `#/impact?example`. Those numbers are made up, and the page says so.
