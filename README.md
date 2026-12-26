# SkillDojo

Japanese classes in English for beginners working towards JLPT N5. It is a static site with no build step.

## Run it

```bash
npx serve .
```

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Page structure and fixed text |
| `css/style.css` | All styles, light and dark |
| `js/content.js` | Lessons, words, quizzes, practice and the N5 test |
| `js/strokes.js` | Stroke order for kana and 24 kanji |
| `js/app.js` | Classes, quizzes, audio and progress |
| `public/audio/` | Recorded audio |

## Add a recording

Put the MP3 in `public/audio/`, then add the exact Japanese text to `REC` in `js/content.js`:

```js
const REC = { "わたしはラナです。": "audio/rana.mp3" };
```

A recording plays instead of the device voice.

## Add a lesson

In `js/content.js`, add one entry to each of `LESSONS`, `RX`, `EX` and `PR`, in the same order. The three classes for that lesson are created automatically.

## Deploy

Import the repository in Vercel and choose "Other" as the framework. `vercel.json` covers the rest.

## Progress

Progress is kept in the visitor's browser (`localStorage`, key `skilldojo`). There are no accounts yet.

## Credits

Stroke order data comes from [KanjiVG](https://kanjivg.tagaini.net) by Ulrich Apel, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). `js/strokes.js` is shared under the same licence. Keep the credit in the site footer.
