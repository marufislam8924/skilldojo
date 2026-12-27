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
| `src/tips.txt` | Memory tip and animation for each word |
| `src/sets.txt` | Micro course: sets of five words |
| `public/pics/` | Pictures for the animations, from Fluent Emoji (MIT) |
| `build.mjs` | Writes the pages and sitemap into `public/` |
| `public/css/style.css` | All styles, light and dark |
| `public/js/lessons.js` | Lessons 1 to 5: vocabulary, grammar and practice |
| `public/js/content.js` | Word list, kanji, listening and the N5 test |
| `public/js/strokes.js` | Stroke order for kana and 24 kanji |
| `public/js/app.js` | Classes, quizzes, daily review, listening, audio and progress |
| `public/audio/` | Recorded audio |

## Add a recording

Every Japanese text on the site has an MP3 in `public/audio/`. `public/js/audio.js` maps the text to its file name. To use your own voice, replace the MP3 and keep its name. For new text, add the MP3 and a line in `audio.js`. If a text has no file, the visitor’s device voice reads it.

Files that start with `m-` are SkillDojo’s own recordings. The other clips were made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0) and checked with two speech recognisers.

## Add a word animation

Put the file in `public/anim/` and name it after its word in Japanese or romaji: `水.mp4`, `みず.mp4` or `mizu.mp4`. MP4, WebM, GIF, WebP and SVG work. Then run `node build.mjs`. It stops if a name matches no word, and lists the micro course words that still have no file. Videos play without sound, because the word's recording plays with them. Keep each file under 1.5 MB. A word without a file keeps its moving pictures.

## Add a lesson

Add an entry to `LESSONS` in `public/js/lessons.js`. The comment at the top explains each field. New words also need a line in `src/tips.txt`. Then run `node build.mjs` and commit the pages it writes.

## Deploy

Import the repository in Vercel and choose "Other" as the framework. `vercel.json` covers the rest.

## Progress

Progress is kept in the visitor's browser (`localStorage`, key `skilldojo`). If a visitor signs in with Google, it also syncs to their account.

## Credits

Stroke order data comes from [KanjiVG](https://kanjivg.tagaini.net) by Ulrich Apel, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). `js/strokes.js` is shared under the same licence. Keep the credit in the site footer.

## Google sign-in

Sign-in is off until `src/firebase.json` exists. It holds the web app settings from the Firebase console (Project settings, Your apps). They are public by design. Then run `node build.mjs`.

After changing `src/account.mjs` or `src/fb.mjs`, rebuild the script:

    npm i --no-save firebase esbuild
    npx esbuild src/account.mjs --bundle --minify --format=iife --target=es2020 --outfile=public/js/account.js
