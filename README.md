# Interactive Middle School Math

A free math workbook for middle school that runs in a browser. Students move the pieces of a model, see why an idea works, and then practice with new questions every time. There is no login, and it works on a phone.

**[Open the workbook](https://aryang11300.github.io/interactive-middle-school-math/)**

![The home page, with number rods and a staircase of eight chapters](docs/home.png)

## What is inside

| # | Chapter | Hands-on model | Skills |
|---|---|---|---|
| 1 | Fractions | Bars you cut into same-size pieces | Simplify, add and subtract, multiply, divide |
| 2 | Decimals and percents | A 100-square grid | Multiply decimals, change forms, percent of an amount, discounts |
| 3 | Ratios and rates | Two number lines that move together | Equivalent ratios, unit rates, scaling, maps |
| 4 | Negative numbers | Walking on a number line | Add, subtract, multiply and divide, mixed steps |
| 5 | Expressions | A rectangle in two parts | Powers, substitution, like terms, parentheses |
| 6 | Equations | A balanced scale | One step, two steps, x on both sides, word problems |
| 7 | Shapes and angles | Squares on a right triangle | Triangle area, circles, angles, Pythagorean theorem |
| 8 | Data and chance | A dot plot you can change | Mean, median, probability, predictions |

Each chapter has four steps: a **before quiz**, a **lesson**, **practice**, and an **after quiz** on the same skills with new numbers.

## What makes it different

**It responds to the mistake, not just the answer.** If a student types 2/5 for 1/2 + 1/3, it does not only say "wrong". It says: "It looks like you added the bottoms as well." Every question is generated together with the wrong answers that common misunderstandings lead to.

![A practice question with feedback on a specific mistake](docs/practice.png)

It also has:
- **Printable worksheets** with answer keys. Each has a sheet number, so the same sheet can be made again.
- **Offline use** after the first visit.
- **An impact page** built on anonymous counts, which says plainly what the numbers cannot show.
- **QR codes** for each chapter, in [`qr/`](qr/), to link a printed book to the site.

## Run it on your computer

You need Python 3 to serve the pages. To run the tests you also need Node.js 24 or newer. There is nothing to install.

```bash
git clone https://github.com/aryang11300/interactive-middle-school-math.git
cd interactive-middle-school-math
npm start        # then open http://localhost:8000
npm test
```

Opening `index.html` by double-clicking will not work, because browsers block JavaScript modules on `file://` pages.

## How it works

It is plain HTML, CSS and JavaScript, with no framework and no build step. Any page can be changed by editing one file.

```
js/engine.js        random numbers, exact fractions, reading and checking answers
js/chapters/        one file per chapter: the lesson and its question generators
js/models.js        the eight hands-on models
js/quiz.js          the before quiz, practice and after quiz
js/app.js           the pages
js/config.js        name, links and metrics address
metrics-worker/     the optional metrics service
tests/              checks 600 generated questions for every skill
```

Three design choices worth knowing:
1. **Exact fractions.** Values are stored as whole-number pairs, so 1/3 is exactly 1/3 and answers such as 2/6 or 0.5 are judged correctly.
2. **Seeded randomness.** One number recreates a whole set of questions. Worksheets and tests both depend on this.
3. **Fair comparison.** The after quiz uses the same mix of skills as the before quiz. Only the first after quiz is counted, so retakes cannot raise the averages.

## Guides

- [Metrics: what is measured, how to switch it on, and what it proves](docs/METRICS.md)
- [Privacy](docs/PRIVACY.md)
- [Adding or changing a topic](docs/ADDING-A-TOPIC.md)
- [Moving this to your organization](docs/HANDOVER.md)

## Status

This is version 1. It has not been used in a classroom yet, so there are no results to report. Feedback from teachers is very welcome: please open an issue.

## How this was made

The first draft of the code and lessons was written with the help of AI (Claude). Aryan Gupta runs the project, and reviews and develops it.

## License

[MIT](LICENSE). Use it, change it, teach with it. The Andika font is by SIL International, under the [Open Font License](fonts/OFL.txt).
