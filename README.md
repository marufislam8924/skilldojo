# SkillDojo

Japanese classes in English for beginners working towards JLPT N5. Each class and section is its own HTML page, written by a small script with no dependencies.

## Run it

```bash
node build.mjs
npx serve public
```

## Files

| Path | What it holds |
| --- | --- |
| `src/template.html` | Page structure and fixed text |
| `src/privacy.html` | Privacy policy |
| `src/guides.mjs` | Reading sections under the charts, words and test |
| `build.mjs` | Writes the pages and sitemap into `public/` |
| `public/css/style.css` | All styles, light and dark |
| `public/js/content.js` | Lessons, words, quizzes, practice and the N5 test |
| `public/js/strokes.js` | Stroke order for kana and 24 kanji |
| `public/js/app.js` | Classes, quizzes, audio and progress |
| `public/audio/` | Recorded audio |

## Add a recording

Put the MP3 in `public/audio/`, then add the exact Japanese text to `REC` in `public/js/content.js`:

```js
const REC = { "わたしはラナです。": "audio/rana.mp3" };
```

A recording plays instead of the device voice.

## Add a lesson

In `public/js/content.js`, add one entry to each of `LESSONS`, `RX`, `EX` and `PR`, in the same order. The three classes for that lesson are created when you run `node build.mjs`. Commit the pages it writes.

## Deploy

Import the repository in Vercel and choose "Other" as the framework. `vercel.json` covers the rest.

## Progress

Progress is kept in the visitor's browser (`localStorage`, key `skilldojo`). There are no accounts yet.

## Credits

Stroke order data comes from [KanjiVG](https://kanjivg.tagaini.net) by Ulrich Apel, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). `js/strokes.js` is shared under the same licence. Keep the credit in the site footer.
