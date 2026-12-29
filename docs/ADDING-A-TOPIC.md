# Adding or changing a topic

## Change some text

Open the chapter in `js/chapters/`. Lessons are plain text with a few marks:

| You write | Students see |
|---|---|
| `{3/4}` | a stacked fraction |
| `**word**` | bold |
| `x` | an italic letter x |
| `5 - 3`, `-4` | proper minus signs |

## Add a skill to a chapter

A skill is a function that makes one random question. This is a complete one:

```js
{ id: 'double', title: 'Doubling', standard: '3.OA.A.1', make(r) {
  const n = r.int(3, 20);                       // a random whole number
  return {
    ask: `What is double ${n}?`,
    answer: { value: val(2 * n) },
    hint: 'Double means two lots of it.',
    steps: [`2 × ${n} = ${2 * n}`],             // the last step shows the answer
    mistakes: [
      { value: val(n + 2), say: 'It looks like you added 2. Double means multiply by 2.' },
    ],
  };
} }
```

- `val(3, 4)` is the fraction 3/4. Use it for every value, so nothing is rounded.
- Optional parts: `unit: 'cm'`, `prefix: '$'`, `before: 'x ='`, and `figure` for an SVG drawing.
- For an answer such as 5x + 3, use `answer: { kind: 'linear', a: 5, b: 3 }`.

**The mistakes matter most.** For each one, ask: what would a student be thinking to get this number? Then write one or two sentences to that student. Say what it looks like they did, and what to do instead. Do not guess at feelings, and do not give away the answer.

Quizzes have 5 questions, so keep to 4 skills in a chapter. With more, the before quiz would be longer than the metrics service accepts.

## Add a chapter

1. Copy a chapter file and change its `id`, `title`, `color` and content.
2. Add it to `js/chapters/index.js`.
3. Pick a `model` from `js/models.js`, or write a new one.
4. Add the file to the list in `sw.js`, and the `id` to `CHAPTERS` in `metrics-worker/src/rules.js`.
5. Run `python tools/make_qr.py` for its QR code.

## Check it

Run `npm test`. For every skill, it makes 600 questions and checks that the right answer is accepted, each mistake gets its own message, the steps end at the answer, and nothing shows as `NaN` or `undefined`. If you forgot step 4, a test will tell you.
