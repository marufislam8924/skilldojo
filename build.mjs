// Writes one HTML page per class and section into public/. Run: node build.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as G from './src/guides.mjs';
import { GOALS, WRITE_MORE } from './src/goals.mjs';
import { make } from './src/pages.mjs';
const SITE = 'https://www.skilldojojp.com';
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const { LESSONS, TOPICS, MORE, TEST, TESTS } = new Function(read('public/js/lessons.js') + read('public/js/content.js') + read('public/js/tests.js') + ';return {LESSONS,TOPICS,MORE,TEST,TESTS}')();
const app = read('public/js/app.js');
const { RO, HI, KA, MARK, SMALL, CL } = new Function(app.slice(app.indexOf('const RO='), app.indexOf('const HOW=')) + ';return {RO,HI,KA,MARK,SMALL,CL}')();
const LOGO = read('src/logo.svg'), T = read('src/template.html').replace('<!--logo-->', () => LOGO.replace('aria-hidden="true">', 'aria-hidden="true"><g id="lgo">').replace('</svg>', '</g></svg>')).replace('<!--logo-->', () => LOGO.replace(/>.*/s, '><use href="#lgo"/></svg>'));
// Memory tips: src/tips.txt → public/js/tips.js
const TIPS = Object.fromEntries(read('src/tips.txt').split('\n').filter(l => l && l[0] !== '#').map(l => { const [w, cue, s, sc] = l.split('|'); return [w, [cue, s, sc]]; }));
const pic = w => w === '三' ? 'keycap-3' : TIPS[w][2].split(' ').map(x => x.split(':')[0]).pop(); // the picture that stands for a word
// Micro course: src/sets.txt → sets of five words
const SETS = read('src/sets.txt').split('\n').filter(l => l && l[0] !== '#').map(l => { const [slug, title, t] = l.split('|'), w = t.split(' '); return [slug, title, w, w.slice(0, 3).map(pic)]; });
{ const all = [...LESSONS.flatMap(l => l.words), ...MORE].map(w => w[0]), used = new Set(SETS.flatMap(x => x[2]));
  for (const x of SETS) if (x[2].length !== 5 || x[2].some(w => !all.includes(w) || !TIPS[w])) throw Error('check set ' + x[0]);
  const left = all.filter(w => !used.has(w)); if (left.length) console.log('not in any set:', left.join(' ')); }
fs.writeFileSync(new URL('public/js/tips.js', import.meta.url), '/* made from src/tips.txt and src/sets.txt by build.mjs */\nconst TIPS=' + JSON.stringify(TIPS) + ';\nconst SETS=' + JSON.stringify(SETS) + ';\n');
const tipText = w => TIPS[w] ? TIPS[w][1].replace(/\*([^*]+)\*/g, '<b>$1</b>') : '';
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const section = id => { const a = T.indexOf(`<section class="view`, T.lastIndexOf('\n', T.indexOf(`id="v-${id}"`))); return T.slice(a, T.indexOf('</section>', a) + 10); };
const fill = (html, id, inner) => { const re = new RegExp(`(<(\\w+)[^>]*id="${id}"[^>]*>)(</\\2>)`); if (!re.test(html)) throw Error('no #' + id); return html.replace(re, (m, a, t, z) => a + inner + z); };

const grid = (A, a, b) => `<div class="kana">${A.slice(a, b + 1).map((x, i) => x === '-' ? '<span></span>' : `<button><span lang="ja">${x}</span><small>${RO[a + i]}</small></button>`).join('')}</div>`;
const twos = A => `<div class="kana">${A.map((x, i) => i % 2 ? '' : `<button data-say="${x}"><span lang="ja">${x}</span><small>${A[i + 1]}</small></button>`).join('')}</div>`;
const toKata = x => x.replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
const list = r => `<ul class="ref">${r.map(([j, k, e]) => `<li><b lang="ja">${j}</b> <span class="soft">${k}</span><br>${e}</li>`).join('')}</ul>`;
const kanaOf = w => (w[1] === w[0] ? '' : w[1] + ' · ') + w[2];

// The written-out contents of a class: a reference for learners, and text that search engines can read.
const notes = c => CL[c - 1].st.map(x => {
  if (x.y === 'letters') return `<h3>${x.k ? 'Katakana' : 'Hiragana'} in this class</h3>` + grid(x.k ? KA : HI, x.a, x.b);
  if (x.y === 'marks') return `<h3>${x.n}</h3>` + twos(x.s ? SMALL : MARK);
  return '';
}).join('');

// Grammar sentences are stored in coloured pieces: “t 私 watashi/p は wa/…”
const bits = e => e.split('/').map(x => x.split(' '));
const jpOf = e => bits(e).map((x, i, a) => x[1] + (i === 0 && a[1][0] !== 'p' && /^(今|今日|毎日|昨日|明日|来週|日曜日)$/.test(x[1]) ? '、' : '')).join('').replace(/([^？])$/, '$1。');
const roOf = e => bits(e).map(x => x[2].replace(/~/g, ' ')).join(' ');
const lessonNotes = L => '<h3>Words and examples</h3>' + list(L.words.map((w, i) => [w[0], kanaOf(w), `${w[3]}. <span lang="ja">${L.ex[i][0]}</span> ${L.ex[i][2]}`]))
  + '<h3>Grammar</h3>' + L.gram.map(g => `<p><b lang="ja">${g.n}</b> <span class="soft">${g.r}</span><br>${g.rule}</p>` + list(g.ex.map(x => [jpOf(x[0]), roOf(x[0]), x[1]]))).join('')
  + '<h3>Conversation</h3>' + list(L.talk);

const ALL = (() => { const M = Object.fromEntries(MORE.map(w => [w[0], w])), seen = new Set(); return [...LESSONS.flatMap(l => l.words).map(w => M[w[0]] || w), ...MORE].filter(w => !seen.has(w[0]) && seen.add(w[0])); })();
const WORD = Object.fromEntries(ALL.map(w => [w[0], w]));
const SPEAKN = (read('src/speaking.txt').match(/^= /gm) || []).length;
const setCard = ([slug, title, w, pics]) => `<a class="up mcard" href="/micro/${slug}" data-mc="${slug}"><span class="mp">${pics.map(x => `<img src="/pics/${x}.svg" alt="" width="52" height="52" loading="lazy">`).join('')}</span><b>${title}</b><span class="soft">${w.map(x => WORD[x][2].split(' /')[0]).join(', ')}</span></a>`;
// Pages load a small list of lessons; a lesson page also loads its own full lesson.
fs.mkdirSync(new URL('public/js/lesson', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('public/js/course.js', import.meta.url), '/* made from lessons.js by build.mjs */\nconst LESSONS=' + JSON.stringify(LESSONS.map(l => ({ t: l.t, can: l.can, words: l.words }))) + ';\nconst SPN=' + SPEAKN + ',WRN=' + (read('src/writing.txt').match(/^= /gm) || []).length + ';\n');
const REC = new Function(read('public/js/audio.js') + ';return REC')();
const SKA = new Function(read('public/js/strokes.js') + ';return SK')()['あ'];
// Kanji: src/kanji.txt (four per lesson) and stroke paths from KanjiVG (CC BY-SA 3.0)
const KS = JSON.parse(read('src/kanji-strokes.json')), KJ = read('src/kanji.txt').split('\n').filter(l => l && l[0] !== '#').map(l => { const [n, k, m, ku, on, t, w, wr, lk] = l.split('|'); return { n: +n, k, m, ku, on, t, w: w.split('; ').map(x => { const [a, b, c, ...d] = x.split(' '); return [a, b, c, d.join(' ')]; }), wr: wr.split(' '), lk: lk.split(' ') }; });
const strokes = a => `Object.assign(SK,${JSON.stringify(Object.fromEntries(a.map(x => [x.k, KS[x.k]])))});\n`, SKN = '/* stroke paths from KanjiVG, CC BY-SA 3.0 */\n';
LESSONS.forEach((l, i) => { const a = KJ.filter(x => x.n === i + 1); fs.writeFileSync(new URL(`public/js/lesson/${i + 1}.js`, import.meta.url), SKN + `LESSONS[${i}]=${JSON.stringify({ ...l, kj: a })};\n` + strokes(a)); });
fs.writeFileSync(new URL('public/js/kanji.js', import.meta.url), SKN + 'const KJ=' + JSON.stringify(KJ.map(x => ({ n: x.n, k: x.k, w: x.w.map(y => y.slice(0, 2)) }))) + ';\n' + strokes(KJ));

// Speaking course: src/speaking.txt
const SPEAK = []; for (const l of read('src/speaking.txt').split('\n')) { if (!l || l[0] === '#') continue; const k = l[0], v = l.slice(2).split(' | '), u = SPEAK.at(-1);
  if (k === '=') SPEAK.push({ s: v[0], l: +v[1], t0: v[2], g: v[3], p: [], x: [], t: [] }); else if (k === 'p' || k === 'x') u[k].push(v); else if (k === 'a' || k === 'b') u.t.push([k, ...v]); else u[k === 't' ? 'o' : k] = v[0]; }
for (const u of SPEAK) { for (const j of [...u.p, ...u.x].map(x => x[0]).concat(u.t.map(t => (t[0] === 'a' ? '@' : '') + t[1]))) if (!REC[j] && !process.env.NOREC) throw Error('no recording: ' + j); if (u.p.length !== 6 || u.x.length !== 3 || u.t.length !== 6) throw Error('check speaking lesson ' + u.s); }
const MAIN = SPEAK.filter(u => u.l < 4), track = u => Object.values(GOALS).find(g => g.lv === u.l);
const LEVELS = [['Basic', 'Your first conversations. You can start here on day one, even if you can’t read a single letter yet.'], ['Everyday', 'Plans, stories, friends and favours. This is what most real conversations are made of.'], ['Advanced', 'Opinions, work, problems, and the things people hint at but don’t say.']];

const pages = [];
const add = (path, title, desc, main, nav = '', extra = '') => pages.push({ path, title, desc, main: main.replace(' hidden>', '>'), nav, extra });

add('/', 'Learn Japanese free online for beginners: hiragana to JLPT N5 | SkillDojo', 'Start Japanese from zero with free, short lessons. Hiragana and katakana with stroke order, then words with pictures, grammar and practice for JLPT N5.', section('home').replace('<!--sheet-->', () => {
  const L = LESSONS[0], W = L.words.slice(0, 3), steps = KS['学'], svg = n => `<svg class="sk" viewBox="0 0 109 109" aria-hidden="true">${steps.slice(0, n).map((d, i) => `<path${i === n - 1 ? ' class="nw"' : ''} d="${d}"/>`).join('')}</svg>`;
  return `<ul class="sheet"><li><h3>Words<small>with a picture for each</small></h3><div class="w3">${W.map(w => `<div><img src="/pics/${pic(w[0])}.svg" alt="" width="44" height="44"><b lang="ja">${w[0]}</b><span>${w[2]}, ${w[3]}</span></div>`).join('')}</div></li>
<li><h3>Kanji<small>four each time</small></h3><div><div class="st" role="img" aria-label="The kanji 学 being written">${[2, 5, 8].map(svg).join('')}</div><p class="pen">学, to study. A child under a roof.</p></div></li>
<li><h3>Grammar<small>one idea at a time</small></h3><div><p class="big" lang="ja">私<u>は</u>学生です。</p><p class="pen">Written “ha”, said “wa”. Everyone gets this wrong once.</p></div></li>
<li><h3>Practice<small>like the N5 paper</small></h3><div><p style="margin:0" lang="ja">私も会社員（　）。</p><ol lang="ja"><li>1 これ</li><li class="rt">2 です</li><li>3 も</li><li>4 は</li></ol></div></li></ul>`;
}).replace('<!--toc-->', () => LESSONS.map((l, i) => `<li><a href="/lesson-${i + 1}"><b>${i + 1}</b><span>${l.t}</span><i></i><small lang="ja">${l.gram[0].n}</small></a></li>`).join('')).replace('<!--a-->', () => `<svg class="sk" viewBox="0 0 109 109" aria-hidden="true">${SKA.map(d => `<path d="${d}"/>`).join('')}</svg>`).replace('<!--sets-->', () => SETS.slice(0, 4).map(([slug, title, w]) => `<li><a href="/micro/${slug}">${title}</a>: ${w.map(x => WORD[x][2].split(' /')[0]).join(', ')}</li>`).join('')) + G.home, '', `<script>${read('public/js/oldlinks.js')}</script>` + '\n<link rel="preload" href="/fonts/klee-600.woff2" as="font" type="font/woff2" crossorigin>');
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'][LESSONS.length] || LESSONS.length;
add('/classes', 'Free Japanese lessons for beginners (JLPT N5) | SkillDojo', `Free Japanese lessons in order: hiragana and katakana first, then ${NUM} JLPT N5 lessons with vocabulary, grammar and practice. No account needed.`,
  fill(section('courses'), 'clist', `<h2>First, the letters</h2><div class="cg">${CL.map((x, i) => `<a class="up cc" href="/class-${i + 1}" data-cl="${i + 1}"><i lang="ja">${['あ', 'は', 'が', 'ア'][i]}</i><span><em>Class ${i + 1}</em><b>${x.t}</b></span></a>`).join('')}</div><h2>Then the N5 lessons</h2><p>Each one has four sections: vocabulary, kanji, grammar and practice. Pass the practice with 70% to finish the lesson.</p><div class="lg">${LESSONS.map((L, i) => `<a class="up lc" href="/lesson-${i + 1}" data-ls="${i + 1}"><i>${i + 1}</i><span><em>Lesson ${i + 1}</em><b>${L.t}</b><span class="soft">${L.goal}</span><span class="lp"><i></i><i></i><i></i></span></span></a>`).join('')}</div>`), '/classes');

LESSONS.forEach((L, i) => {
  const n = i + 1;
  add('/lesson-' + n, `Lesson ${n}: ${L.t} in Japanese (JLPT N5) | SkillDojo`, `${L.goal} ${L.words.length} words with memory tricks, 4 kanji, 4 grammar patterns and N5-style practice, with audio.`,
    `<section class="view lesson"><div class="lhero" id="lhero"><div class="nar"><i class="wm" aria-hidden="true">${n}</i><p class="lk"><a href="/classes">All lessons</a> <span>JLPT N5</span></p><h1><small>Lesson ${n}</small>${L.t}</h1><p>${L.goal}</p><ul>${L.can.map(x => `<li>${x}</li>`).join('')}</ul></div></div><div class="nar lbody"><div id="les" data-n="${n}"><p>Loading the lesson…</p></div><details class="dn notes"><summary>Lesson notes</summary>${lessonNotes(L)}<h3>Kanji</h3>${list(KJ.filter(x => x.n === n).map(x => [x.k, x.w[0][1], `${x.m}. ${x.w.map(w => `<span lang="ja">${w[0]}</span> ${w[3]}`).join(', ')}`]))}</details><!--rel:${n}:0--><div class="nx">${i ? `<a class="btn" href="/lesson-${i}">Lesson ${i}</a>` : '<a class="btn" href="/class-4">Class 4</a>'}${n < LESSONS.length ? `<a class="btn" href="/lesson-${n + 1}">Lesson ${n + 1}</a>` : '<a class="btn" href="/n5-practice-test">Practice test</a>'}</div></div></section>`, '/classes');
});

add('/micro', `Learn 5 Japanese words in 2 minutes: ${SETS.length} micro lessons | SkillDojo`, `Short on time? Learn five beginner Japanese words in two minutes with pictures, memory tips and audio. ${SETS.length} free sets, no account needed.`,
  `<section class="view band"><div class="in"><h1>Five words, two minutes</h1><p>Pick a set. You see each word as a small moving scene with a sentence that helps you remember it, then play a quick game. The words go into your <a href="/review">daily review</a>, so you don’t lose them.</p><p class="soft" id="mstat"></p><div class="mgrid">${SETS.map(setCard).join('')}</div></div></section>`, '/words');
// Search titles for sets on a topic people look up. The others use their own name.
const FIND = { animals: 'Animals in Japanese: dog, cat, fish and more', drinks: 'Drinks in Japanese: water, tea, coffee, milk', people: 'Jobs in Japanese: student, teacher, doctor', 'this-and-that': 'This, that, what and who in Japanese', where: 'How to ask where the toilet is in Japanese', 'getting-around': 'Transport in Japanese: car, train, bus, plane', 'on-the-plate': 'Food in Japanese: rice, meat, eggs, vegetables', meals: 'Breakfast, lunch and dinner in Japanese', 'parts-of-the-day': 'Morning, noon and night in Japanese', today: 'Today, tomorrow and yesterday in Japanese', 'around-town': 'Places in Japanese: station, bank, hospital', school: 'School words in Japanese: library, homework', 'at-home': 'House words in Japanese: room, window, desk', directions: 'Left, right, front and behind in Japanese', clothes: 'Clothes in Japanese: shoes, hat, bag', weather: 'Weather in Japanese: rain, hot, cold', shopping: 'Shopping words in Japanese: buy, cheap, expensive', sizes: 'Big, small, long and short in Japanese', feelings: 'Good, bad, easy and difficult in Japanese', seasons: 'Seasons in Japanese: spring, summer, autumn, winter', 'feeling-ill': 'Illness in Japanese: cold, fever, sick', 'giving-directions': 'Directions in Japanese: turn, corner, bridge', hobbies: 'Hobbies in Japanese: piano, singing, collecting' };
const EX = Object.fromEntries(LESSONS.flatMap(l => l.words.map((w, i) => [w[0], l.ex[i]]))); // the example sentence for a word
const inLesson = w => { const n = LESSONS.map(l => l.words.filter(x => w.includes(x[0])).length), m = Math.max(...n); return m > 1 ? n.indexOf(m) + 1 : 0; };
const setDesc = w => { const s = w.map(x => `${WORD[x][2].split(' /')[0]} (${WORD[x][3].split(/[,;(]/)[0].trim()})`).join(', '); return [' in two minutes, with pictures, memory tips and audio.', ' in two minutes, with audio.', ', with audio.'].map(e => `Learn ${s}${e}`).find((d, i) => d.length <= 160 || i === 2); };
// Guides that go with a page: filled in below, once the guides exist
const REL = { 1: ['introduce-yourself-in-japanese', 'japanese-greetings'], 2: ['japanese-question-words', 'japanese-particles'], 3: ['japanese-question-words', 'japanese-numbers'], 4: ['telling-time-in-japanese', 'months-and-dates-in-japanese'], 5: ['days-of-the-week-in-japanese', 'japanese-particles'], 6: ['japanese-verbs', 'japanese-particles'], 7: ['japanese-particles', 'japanese-verbs'], 8: ['japanese-adjectives', 'japanese-colors'], 9: ['japanese-particles', 'japanese-adjectives'], 10: ['japanese-particles', 'counting-in-japanese'], 11: ['counting-in-japanese', 'japanese-numbers'], 12: ['japanese-adjectives', 'japanese-question-words'], 13: ['japanese-verbs', 'japanese-question-words'], 14: ['te-form', 'japanese-phrases-for-travel'], 15: ['te-form', 'japanese-verbs'], 16: ['te-form', 'japanese-adjectives'], 24: ['te-form', 'family-in-japanese'],
  'one-to-five': ['japanese-numbers'], 'six-to-ten': ['japanese-numbers'], money: ['japanese-numbers'], family: ['family-in-japanese'], 'brothers-and-sisters': ['family-in-japanese'], 'this-and-that': ['japanese-question-words'], where: ['japanese-question-words', 'japanese-phrases-for-travel'], 'asking-for-help': ['japanese-phrases-for-travel'], 'giving-directions': ['japanese-phrases-for-travel'], 'getting-around': ['japanese-phrases-for-travel'], 'trips-in-japan': ['japanese-phrases-for-travel'], 'which-one': ['japanese-question-words'], today: ['days-of-the-week-in-japanese'], weekdays: ['days-of-the-week-in-japanese'], weekend: ['days-of-the-week-in-japanese'], time: ['months-and-dates-in-japanese'], 'parts-of-the-day': ['telling-time-in-japanese'], colours: ['japanese-colors'], 'one-two-three-things': ['counting-in-japanese'], 'counting-people': ['counting-in-japanese'], sizes: ['japanese-adjectives'], feelings: ['japanese-adjectives'], shopping: ['japanese-adjectives'], 'near-and-far': ['japanese-adjectives'], weather: ['japanese-adjectives'], 'coming-and-going': ['japanese-verbs'], 'read-and-speak': ['japanese-verbs'], learning: ['japanese-verbs'], 'daily-routine': ['japanese-verbs'], moving: ['japanese-verbs'], doing: ['japanese-verbs'], meeting: ['japanese-verbs'], 'first-words': ['introduce-yourself-in-japanese'], people: ['introduce-yourself-in-japanese'] };
SETS.forEach(([slug, title, w], i) => add('/micro/' + slug, (FIND[slug] || `${title}: 5 Japanese words with audio`) + ' | SkillDojo', setDesc(w),
  `<section class="view band"><div class="nar"><h1 class="mh">${title}</h1><div id="mic" data-i="${i}"><div class="up"><p>Five words, about two minutes.</p></div></div><details class="dn notes"><summary>All five words</summary>${list(w.map(x => [x, kanaOf(WORD[x]), `${WORD[x][3]}. ${tipText(x)}${EX[x] ? `<br><span lang="ja">${EX[x][0]}</span> <span class="soft">${EX[x][1]}</span> ${EX[x][2]}` : ''}`]))}</details><!--rel:${slug}:${inLesson(w)}--><div class="nx">${i ? `<a class="btn" href="/micro/${SETS[i - 1][0]}">Back</a>` : '<span></span>'}<a class="btn" href="/micro">All sets</a></div></div></section>`, '/words'));
add('/speaking', `Speak Japanese without the exam: free speaking course, ${MAIN.length} lessons | SkillDojo`, `Learn to speak Japanese, not pass a test. ${MAIN.length} free speaking lessons from first hello to job interviews, with audio and role-play.`,
  `<section class="view band guide"><div class="nar"><h1>Speak Japanese, no exam needed</h1><p class="lead">This course is for people who just want to talk. There are no kanji tests and no grammar tables. Every lesson is one situation, and you talk out loud from the first minute.</p><p class="row"><a class="btn go" id="spgo" href="/speaking/${MAIN[0].s}">Start lesson 1</a><a class="btn" href="/how-to-speak-japanese">Read the speaking guide</a></p><p class="soft" id="spst"></p>${LEVELS.map(([n, d], i) => `<h2>${n}: lessons ${i * 6 + 1} to ${i * 6 + 6}</h2><p>${d}</p><ol class="toc spt">${MAIN.map((u, k) => u.l === i + 1 ? `<li><a href="/speaking/${u.s}" data-sp="${u.s}"><span><em>Lesson ${k + 1}</em>${u.t0}<small>${u.g}</small></span></a></li>` : '').join('')}</ol>`).join('')}
<h2>Lessons for one goal</h2><p>Going to Japan, working there or watching anime? These have their own lessons.</p><ul class="plain">${Object.values(GOALS).filter(g => g.lv).map(g => `<li><a href="${g.path}">${g.h1}</a>. ${g.line}</li>`).join('')}</ul><h2>What a lesson is like</h2><p>Every lesson has five short parts, about 15 minutes in all. You repeat six phrases, change one sentence to fit you, then say everything from the English alone. After that you have a conversation: the other person speaks, and you answer before you see the answer. Last, you say something of your own. Stop after any part and come back later.</p><h2>How far it takes you</h2><p>Finish all ${MAIN.length} and you’ll have a phrase ready for most daily situations, at work too. Speaking freely takes longer, and it needs real people. The <a href="/how-to-speak-japanese">speaking guide</a> shows when to find them and how.</p></div></section>`, '/speaking');
const SAY = { 'first-meeting': 'How to greet people in Japanese', 'when-youre-lost': 'How to say “I don’t understand” in Japanese', 'shops-and-food': 'How to order food and shop in Japanese', 'finding-your-way': 'How to ask for directions in Japanese', 'about-you': 'How to talk about yourself in Japanese', 'small-talk': 'Japanese small talk: how to react and keep talking', 'making-plans': 'How to invite someone out in Japanese', 'what-you-did': 'How to talk about your weekend in Japanese', 'with-friends': 'Casual Japanese: how to talk with friends', 'doctor-and-phone': 'Japanese phrases for the doctor and the phone', 'asking-favours': 'How to ask for a favour in Japanese', 'giving-reasons': 'How to give reasons and tell a story in Japanese', 'your-opinion': 'How to give your opinion in Japanese', 'polite-at-work': 'Business Japanese: polite phrases for work', 'job-interview': 'Japanese job interview: questions and answers', 'solving-problems': 'How to complain politely in Japanese', 'between-the-lines': 'How to say no politely in Japanese', 'keep-talking': 'How to keep a conversation going in Japanese' }; // search titles
const GSAY = { 'at-the-airport': 'Japanese for the airport: immigration, luggage, buses', 'at-the-hotel': 'Japanese for hotels: check in and fix a problem', 'trains-and-tickets': 'How to buy a train ticket in Japanese', 'something-goes-wrong': 'Emergency Japanese: lost things, police, ambulance', 'first-day-at-work': 'What to say on your first day at work in Japan', 'reporting-at-work': 'How to report to your boss in Japanese', 'in-a-meeting': 'Japanese phrases for meetings', 'in-the-classroom': 'Classroom Japanese: how to ask your teacher', 'room-and-city-office': 'Renting a room in Japan: Japanese you need', 'part-time-job': 'Part-time job interview in Japanese (baito)', 'sentence-endings': 'Zo, ze, na, yo: Japanese sentence endings in anime', 'i-and-you': 'Ore, boku, omae, kimi: I and you in anime Japanese', 'shortened-words': 'Chatta, teru, nakya: short Japanese words in anime', 'manga-sounds': 'Doki doki and other Japanese sound words in manga' };
SPEAK.forEach(u => { const G0 = track(u), set = G0 ? G0.steps.map(x => SPEAK.find(y => y.s === x)) : MAIN, i = set.indexOf(u), pv = set[i - 1], nx = set[i + 1], tr = t => t.map(x => [x[0], x[1], x[2]]), nm = G0 ? G0.lesson : 'Speaking lesson', up = G0 ? G0.path : '/speaking';
  add('/speaking/' + u.s, `${SAY[u.s] || GSAY[u.s] || u.t0 + ' in Japanese'} | SkillDojo`, `${u.g} Six phrases with audio and romaji, then a conversation where you answer out loud. Free.`,
    `<section class="view lesson"><div class="lhero"><div class="nar"><i class="wm" aria-hidden="true">${i + 1}</i><p class="lk"><a href="${up}">${G0 ? G0.h1 : 'All speaking lessons'}</a> <span>${G0 ? G0.lesson.split(' ')[0] : LEVELS[u.l - 1][0]}</span></p><h1><small>${nm} ${i + 1}</small>${u.t0}</h1><p>${u.g}</p></div></div><div class="nar lbody"><div id="spk"><p>Loading the lesson…</p></div><details class="dn notes"><summary>Everything in this lesson</summary><h3>Phrases</h3>${list(tr(u.p))}<h3>Pattern</h3><p>${u.w}</p>${list(tr(u.x))}<h3>Conversation</h3>${list(u.t.map(t => t.slice(1)))}<h3>How it really sounds</h3><p>${u.n}</p></details><div class="nx">${pv ? `<a class="btn" href="/speaking/${pv.s}">Lesson ${i}</a>` : '<span></span>'}${nx ? `<a class="btn" href="/speaking/${nx.s}">Lesson ${i + 2}</a>` : '<span></span>'}</div></div></section>`, '/speaking');
  pages.at(-1).speak = JSON.stringify({ ...u, no: i + 1, nx: nx && [nx.s, nx.t0], end: G0 && [G0.path, 'Back to the full path'] }).replace(/</g, '\\u003c'); });

// Writing course: src/writing.txt. Answers look like {kanji|kana}, and both are right.
const WRITE = []; for (const l of read('src/writing.txt').split('\n')) { if (!l || l[0] === '#') continue; const k = l[0], v = l.slice(2).split(' | '), u = WRITE.at(-1);
  if (k === '=') WRITE.push({ s: v[0], t: v[1], g: v[2], r: [], i: [] }); else if (k === 'r') u.r.push(v[0]); else if (k === 'i') u.i.push(v); else if (k === 'o') u.o = v[0]; else if (k === 'm') u.m = v; }
const plainJ = a => a.replace(/\{([^|}]*)\|[^}]*\}/g, '$1'), plainK = a => a.replace(/\{[^|}]*\|([^|}]*)[^}]*\}/g, '$1');
// kana to the keys you press
const KEY = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', を: 'wo', ん: 'n', ゃ: 'ya', ゅ: 'yu', ょ: 'yo', '、': ',', '。': '.', '？': '?', '！': '!', ー: '-', じ: 'ji', ぢ: 'di', づ: 'du', し: 'shi', ち: 'chi', つ: 'tsu', ふ: 'fu', や: 'ya', ゆ: 'yu', よ: 'yo', わ: 'wa' };
[['k', 'かきくけこ'], ['s', 'さ すせそ'], ['t', 'た  てと'], ['n', 'なにぬねの'], ['h', 'はひ へほ'], ['m', 'まみむめも'], ['r', 'らりるれろ'], ['g', 'がぎぐげご'], ['z', 'ざ ずぜぞ'], ['d', 'だ  でど'], ['b', 'ばびぶべぼ'], ['p', 'ぱぴぷぺぽ']].forEach(([c, r]) => [...r].forEach((k, i) => { if (k !== ' ') KEY[k] = c + 'aiueo'[i]; }));
const keys = a => { const h = [...plainK(a).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))]; let o = ''; h.forEach((c, i) => { const n = h[i + 1], k = KEY[c]; if (c === 'っ') { o += (KEY[n] || '')[0] || ''; return; } if (!k) throw Error('no key for ' + c + ' in ' + a); if ('ゃゅょ'.includes(c)) { const p = h[i - 1], b = KEY[p]; o = o.slice(0, -b.length) + (/^(shi|chi|ji)$/.test(b) ? b.slice(0, -1) + k[1] : b.slice(0, -1) + k); return; } o += c === 'ん' && (!n || /^[aiueoyn]/.test(KEY[n] || 'a')) ? 'nn' : k; }); return o; };
for (const w of WRITE) { if (w.i.length < 8 || !w.o || !w.m) throw Error('check writing lesson ' + w.s); for (const x of w.i) if (!REC[plainJ(x[1])] && !process.env.NOREC) throw Error('no recording: ' + plainJ(x[1])); }
add('/writing', `Learn to write in Japanese: ${WRITE.length} free typing lessons | SkillDojo`, 'Type Japanese from the first word: kana on an English keyboard, particles, messages to friends, polite emails and a diary. Free, with instant checking.',
  `<section class="view band guide"><div class="nar"><h1>Write in Japanese</h1><p class="lead">Five lessons where you type real Japanese and see at once if it’s right. You only need an English keyboard, and the page turns your letters into kana.</p><p class="row"><a class="btn go" id="spgo" href="/writing/${WRITE[0].s}">Start lesson 1</a></p><p class="soft" id="spst"></p><h2>The lessons</h2><ol class="toc spt">${WRITE.map((w, i) => `<li><a href="/writing/${w.s}" data-wr="${w.s}" data-l="lesson ${i + 1}"><span><em>Lesson ${i + 1}</em>${w.t}<small>${w.g}</small></span></a></li>`).join('')}</ol>${WRITE_MORE}</div></section>`, '/classes');
WRITE.forEach((w, i) => { const pv = WRITE[i - 1], nx = WRITE[i + 1];
  add('/writing/' + w.s, `${['How to type in Japanese: っ, ん and long sounds', 'How to type は, を and へ in Japanese sentences', 'How to text a friend in Japanese', 'How to write a polite email in Japanese', 'How to write a diary in Japanese'][i]} | SkillDojo`, `${w.g} Type ${w.i.length} answers, get checked at once, then write your own.`,
    `<section class="view lesson"><div class="lhero"><div class="nar"><i class="wm" aria-hidden="true">${i + 1}</i><p class="lk"><a href="/writing">All writing lessons</a> <span>Writing</span></p><h1><small>Writing lesson ${i + 1}</small>${w.t}</h1><p>${w.g}</p></div></div><div class="nar lbody"><div id="wrt"><p>Loading the lesson…</p></div><details class="dn notes"><summary>Everything in this lesson</summary><ul class="ref">${w.r.map(x => `<li>${x}</li>`).join('')}</ul><h3>What you’ll type</h3><ul class="ref">${w.i.map(x => `<li><b lang="ja">${plainJ(x[1])}</b> <span lang="ja" class="soft">${plainK(x[1]) === plainJ(x[1]) ? '' : plainK(x[1])}</span><br>${x[0]}</li>`).join('')}</ul></details><div class="nx">${pv ? `<a class="btn" href="/writing/${pv.s}">Lesson ${i}</a>` : '<span></span>'}${nx ? `<a class="btn" href="/writing/${nx.s}">Lesson ${i + 2}</a>` : '<span></span>'}</div></div></section>`, '/classes');
  pages.at(-1).write = JSON.stringify({ s: w.s, no: i + 1, t: w.t, r: w.r, o: w.o, m: w.m, i: w.i.map(x => [x[0], x[1], plainJ(x[1]), plainK(x[1]), keys(x[1])]), nx: nx && [nx.s, nx.t] }).replace(/</g, '\\u003c'); });

// Goals: one page for each, and the plan on /goals
const stepOf = (x, G0) => { if (x.startsWith('w:')) { const w = WRITE.find(y => y.s === x.slice(2)); return { k: 'w', s: w.s, t: w.t, g: w.g, h: '/writing/' + w.s }; } const u = SPEAK.find(y => y.s === x); if (!u) throw Error('no lesson ' + x); return { k: 's', s: u.s, t: u.t0, g: u.g, h: '/speaking/' + u.s }; };
for (const g of Object.values(GOALS)) g.list = (g.steps === 'main' ? MAIN.map(u => u.s) : g.steps === 'writing' ? WRITE.map(w => 'w:' + w.s) : g.steps).map(x => stepOf(x));
for (const u of SPEAK) if (u.l > 3 && !track(u).list.some(x => x.s === u.s)) throw Error('not on a path: ' + u.s);
for (const g of Object.values(GOALS)) if (g.lv) add(g.path, g.title + ' | SkillDojo', `${g.line} ${g.list.length} short free lessons with audio, romaji and role-play. No account needed.`,
  `<section class="view band guide"><div class="nar"><h1>${g.h1}</h1><p class="lead">${g.lead}</p><p class="row"><a class="btn go" id="spgo" href="${g.list[0].h}">Start lesson 1</a><a class="btn" href="/goals">Make my plan</a></p><p class="soft" id="spst"></p><h2>Your path</h2><ol class="toc spt">${g.list.map((x, i) => `<li><a href="${x.h}" data-${x.k === 'w' ? 'wr' : 'sp'}="${x.s}" data-l="lesson ${i + 1}"><span><em>Lesson ${i + 1}</em>${x.t}<small>${x.g}</small></span></a></li>`).join('')}</ol>${g.more}</div></section>`, '/speaking');
const glist = Object.values(GOALS).map(g => `<li><a href="${g.path}">${g.label}</a>. ${g.line}</li>`).join('');
pages[0].main = pages[0].main.replace('<!--goals-->', () => `<ul class="plain">${glist}<li><a href="/jlpt-levels">Pass the JLPT</a>. The full N5 course, the start of N4, and what each level asks for.</li></ul>`);
add('/goals', 'Learn Japanese for your goal: make a free study plan | SkillDojo', 'Travel, conversation, work, study, anime, writing or the JLPT: choose what you want Japanese for and get a free step-by-step plan.',
  `<section class="view band"><div class="nar"><h1>What do you want Japanese for?</h1><div id="goal"><p>Answer three quick questions and you’ll get a plan with the next lesson ready.</p></div><div class="notes"><h2>All the paths</h2><ul class="plain">${glist}<li><a href="/jlpt-levels">Pass the JLPT</a>. The full N5 course, the start of N4, and what each level asks for.</li></ul></div></div></section>`, '/classes');
pages.at(-1).goals = JSON.stringify(Object.fromEntries(Object.entries(GOALS).map(([k, g]) => [k, { n: g.label, h: g.path, d: g.line, l: g.list.map(x => [x.k, x.s, x.t, x.h]) }]))).replace(/</g, '\\u003c');

add('/credits', 'Credits | SkillDojo', 'The free resources SkillDojo is built with.', `<section class="view band"><div class="nar"><h1>Credits</h1><p>SkillDojo uses these free resources. Thank you to the people who made them.</p><ul class="ref"><li><b>Stroke order</b><br><a href="https://kanjivg.tagaini.net">KanjiVG</a> by Ulrich Apel, used under <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</li><li><b>Word recordings</b><br>Some were supplied by SkillDojo. The others are native Japanese speakers, from <a href="https://kanjialive.com">Kanji alive</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) and from <a href="https://www.tofugu.com">Tofugu</a> and <a href="https://www.wanikani.com">WaniKani</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>). We trimmed the clips and evened out the volume. <a href="https://github.com/marufislam8924/skilldojo/blob/main/public/audio/README.md">See which clip is from where</a>.</li><li><b>Letters, sentences and conversations</b><br>Computer voice made with <a href="https://huggingface.co/hexgrad/Kokoro-82M">Kokoro</a> (Apache 2.0). Its Japanese voices use <a href="https://github.com/koniwa/koniwa">Koniwa</a> recordings (CC BY). A few words still use it too.</li><li><b>Fonts</b><br>Zen Kaku Gothic New, Zen Maru Gothic and Klee One, from <a href="https://fonts.google.com">Google Fonts</a> (<a href="https://openfontlicense.org">SIL Open Font License 1.1</a>).</li><li><b>Pictures</b><br><a href="https://github.com/microsoft/fluentui-emoji">Fluent Emoji</a> by Microsoft (MIT).</li></ul></div></section>`);

const D = ['Learn the first 25 hiragana, あ to の, with stroke order and sound. Then take a 10-question quiz.', 'Learn the last 21 hiragana, は to ん, with stroke order and sound, and finish the hiragana chart.', 'Learn how small marks turn か into が, and how small ゃ, ゅ and ょ make sounds like きゃ.', 'Learn all 46 katakana with stroke order and sound, then test yourself with a quiz.'];
CL.forEach((x, i) => {
  const c = i + 1, title = ['Hiragana part 1: あ to の', 'Hiragana part 2: は to ん', 'Dakuten and small ゃ ゅ ょ', 'Katakana for beginners'][i] + ` (class ${c})`;
  const main = section('class').replace('id="cls">', `id="cls" data-c="${c}"><h1>Class ${c} <span class="ht"><span class="tag">${x.t}</span></span></h1>`)
    .replace('</section>', `<div class="nar"><details class="dn notes"><summary>Notes for this class</summary>${notes(c)}</details><div class="nx">${c > 1 ? `<a class="btn" href="/class-${c - 1}">Class ${c - 1}</a>` : '<span></span>'}${c < CL.length ? `<a class="btn" href="/class-${c + 1}">Class ${c + 1}</a>` : '<a class="btn" href="/lesson-1">Lesson 1</a>'}</div></div></section>`);
  add('/class-' + c, title + ' | SkillDojo', D[i], main, '/classes');
});

for (const [k, path, A, name, other] of [[0, '/hiragana', HI, 'Hiragana', 'Katakana'], [1, '/katakana', KA, 'Katakana', 'Hiragana']])
  add(path, `${name} chart with stroke order and sound | SkillDojo`, `All 46 ${name.toLowerCase()} letters with romaji. Tap a letter to hear it and watch it being written, stroke by stroke.`,
    section('kana').replace('<h1>Letters</h1>', `<h1>${name} chart</h1>`).replace('<a href="/class-1">classes 1 to 4</a>', k ? '<a href="/class-4">class 4</a>' : '<a href="/class-1">classes 1 to 3</a>')
      .replace(/<div class="seg"[\s\S]*?<\/div>/, `<div class="seg" style="max-width:420px"><a href="/hiragana"${k ? '' : ' aria-current="page"'}>Hiragana</a><a href="/katakana"${k ? ' aria-current="page"' : ''}>Katakana</a><a href="/kanji">Kanji</a></div>`)
      .replace('<div id="kbox"></div>', `<div id="kbox" data-k="${k}">${grid(A, 0, 50)}</div>`) + G.kana(k, twos(k ? MARK.map(toKata) : MARK), twos(k ? SMALL.map(toKata) : SMALL)), '/hiragana');

add('/words', `JLPT N5 vocabulary: ${ALL.length} words with memory tips | SkillDojo`, `${ALL.length} beginner Japanese words with audio, and an animated memory tip for each one. Search the list or hide the meanings to test yourself.`,
  fill(section('vocabulary').replace('<h1>Words</h1>', '<h1>Beginner Japanese words</h1>'), 'vocab', ALL.map(w => `<div class="w"><div><strong lang="ja">${w[0]}</strong><small>${kanaOf(w)}</small>${w[3]}<details class="tipd"><summary>Memory tip</summary><p>${tipText(w[0])}</p></details></div></div>`).join('')) + G.words, '/words');
add('/kanji', 'JLPT N5 kanji list: 100 kanji with stroke order and audio | SkillDojo', '100 kanji for JLPT N5 with meanings, readings, stroke order, picture tricks and example words with audio. Four new ones in each free lesson.',
  fill(section('kanji'), 'kj', LESSONS.map((L, i) => `<section class="kjs"><div class="row" style="justify-content:space-between"><h2 id="lesson-${i + 1}">${i + 1}. ${L.t}</h2><a href="/lesson-${i + 1}#kanji">Practise these four</a></div><div class="kj">${KJ.filter(x => x.n === i + 1).map(k => `<div class="kjc"><button class="dk" data-ink="${k.k}" data-mute="1" aria-label="Watch ${k.k} being written"><b lang="ja">${k.k}</b></button><div><strong>${k.m}</strong><small lang="ja">${[k.ku, k.on].filter(x => x !== '–').join(' · ')}</small><p>${k.t}</p>${k.w.map(w => `<button class="say2" data-say="${REC[w[0]] ? w[0] : w[1]}"><span class="pi">▶</span><span><b lang="ja">${w[0]}</b><small>${w[1]} · ${w[2]}<br>${w[3]}</small></span></button>`).join('')}</div></div>`).join('')}</div></section>`).join('')) + G.kanji, '/hiragana');
for (const k of KJ) for (const w of k.w) if (!REC[w[0]] && !REC[w[1]]) throw Error('no recording: ' + w[0]);
const MOCK = TESTS.find(t => t.id === 'mock');
add('/n5-practice-test', 'Free JLPT N5 practice tests with answers (5 tests) | SkillDojo', 'Five free JLPT N5 practice tests with audio: vocabulary, grammar, reading and listening. 20 questions each, scored by section, every answer explained.',
  fill(section('mock-test'), 'mock', `<div class="band"><div class="nar"><h1>N5 practice tests</h1><p>Five short tests with 20 questions each: vocabulary, grammar, reading and listening. Every answer is explained at the end.</p></div></div>`) + G.test, '/n5-practice-test');
add('/n5-mock-exam', `Free JLPT N5 mock exam online: ${MOCK.q.length} questions, full length | SkillDojo`, `A free full-length JLPT N5 mock exam with audio. ${MOCK.q.length} questions in ${MOCK.min} minutes, scored by section, with every answer explained. No sign-up.`,
  fill(section('mock-test'), 'mock', `<div class="band"><div class="nar"><h1>Full JLPT N5 mock exam</h1><p>${MOCK.q.length} questions in ${MOCK.min} minutes: vocabulary, grammar, reading and listening.</p></div></div>`).replace('id="mock"', 'id="mock" data-t="mock"') + G.test, '/n5-practice-test');
add('/start', 'Where should I start with Japanese? Free 1-minute level quiz | SkillDojo', 'Not sure what Japanese level you are? Answer up to ten quick questions and get the right free lesson to start with, from hiragana to JLPT N5.',
  `<section class="view band"><div class="nar"><h1>Where should I start?</h1><div id="start"><div class="up"><p>A few quick questions, from easy to hard. You’ll get the lesson that fits you.</p></div></div></div></section>`, '/classes');
// Daily reminders: one calendar file per hour, in the visitor’s own time zone
fs.mkdirSync(new URL('public/remind', import.meta.url), { recursive: true });
for (let h = 6; h < 24; h++) { const p = String(h).padStart(2, '0'); fs.writeFileSync(new URL(`public/remind/${h}.ics`, import.meta.url), ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SkillDojo//Daily reminder//EN', 'BEGIN:VEVENT', `UID:daily-${h}@skilldojojp.com`, 'DTSTAMP:20261229T000000Z', `DTSTART:20261229T${p}0000`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Japanese: 8 words are waiting', 'DESCRIPTION:https://www.skilldojojp.com/review', 'URL:https://www.skilldojojp.com/review', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Japanese: 8 words are waiting', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')); }
add('/review', 'JLPT N5 vocabulary: daily review with spaced repetition | SkillDojo', `Learn ${ALL.length} beginner Japanese words with audio, 8 a day. Words come back just before you forget them. Free, with an exam countdown.`,
  fill(section('review'), 'rev', '<div class="up"><p>Loading your words…</p></div>') + G.review, '/review');
add('/listening', 'JLPT N5 listening practice with audio and scripts | SkillDojo', 'Free JLPT N5 listening practice: 12 questions with audio, two-voice conversations, answers explained and a full script with English.',
  fill(section('listening'), 'lis', '<div class="up"><p>Listen to short conversations and answer as you would in the exam. Each one has a script and an explanation.</p></div>') + G.listening, '/n5-practice-test');
add('/live-classes', 'Live Japanese classes | SkillDojo', 'Small online Japanese groups with a teacher. Check here for open dates, and start with the free classes until then.', section('live-classes'));
add('/japan-guide', 'Studying or working in Japan: which Japanese level you need | SkillDojo', 'Student, Specified Skilled Worker or professional job: the three common routes to Japan and the Japanese level each one needs.', section('japan-guide'));
// Google sign-in is included only when src/firebase.json exists (the web app settings from the Firebase console).
const FB = fs.existsSync(new URL('src/firebase.json', import.meta.url)) ? JSON.parse(read('src/firebase.json')) : null;
if (FB) add('/account', 'My progress | SkillDojo', 'See the letters, words, grammar and test scores you have finished, and save them to a free account.', '<section class="view band"><div class="nar prof"><h1 id="pname">My progress</h1><div id="dash"></div><h2 id="save">Save your progress</h2><div id="account" aria-live="polite"><div class="up"><p>Loading…</p></div></div></div></section>');
const privacy = !FB ? read('src/privacy.html') : read('src/privacy.html')
  .replace('They aren’t sent to us.', 'They aren’t sent to us unless you sign in.')
  .replace('and we don’t ask for your name, email or phone number.', 'and we don’t ask for your phone number.')
  .replace('<h2>Google Analytics</h2>', '<h2>If you sign in with Google</h2><p>Signing in is optional. Google gives us your name, email address and profile picture, and we save your class progress, review words, study days and exam date to your account. We use them only to run your account and carry your progress between devices. They’re stored with Firebase, a Google service.</p><p>You can delete your account and its saved progress at any time on the <a href="/account">account page</a>.</p>\n<h2>Google Analytics</h2>')
  .replace('The new site doesn’t use them. Email us from the same address and we’ll delete them.', 'If you sign in here with the same Google account, deleting your account removes that older progress too. You can also email us from the same address and we’ll delete it.');
add('/privacy', 'Privacy policy | SkillDojo', 'What SkillDojo collects when you use the site, why, and how to turn it off.', `<section class="view band">${privacy}</section>`);
add('/404', 'Page not found | SkillDojo', 'This page has moved or no longer exists.', '<section class="view band"><div class="nar"><h1>This page isn’t here any more</h1><p>SkillDojo has a new set of classes, so some old pages are gone. Start with the first class, or look through the full list.</p><div class="row"><a class="btn go" href="/class-1">Start class 1</a><a class="btn" href="/classes">See all classes</a></div></div></section>');

// Search guides (src/pages.mjs)
const N4 = []; for (const l of read('src/n4.txt').split('\n')) { if (!l || l[0] === '#') continue; if (l[0] === '=') N4.push([l.slice(2), []]); else N4.at(-1)[1].push(l.split(' | ')); }
const GUIDES = make({ N4, LESSONS, WORD, REC, HI, KA, RO, bits, jpOf, roOf });
const glinks = not => GUIDES.filter(g => g.path !== not && g.path !== '/about').map(g => `<a href="${g.path}">${g.name}</a>`).join('');
pages[0].main = pages[0].main.replace('<!--guides-->', () => glinks());
for (const g of GUIDES) { add(g.path, g.title, g.desc, g.html + `<section class="band more"><div class="nar"><h2>More guides</h2><div class="gl">${glinks(g.path)}</div></div></section>`, g.nav); Object.assign(pages.at(-1), { name: g.name, guide: 1, kq: /-quiz$/.test(g.path), img: /printable/.test(g.path) ? '/print/hiragana-chart.png' : '' }); }

for (const p of pages) {
  p.main = p.main.replace(/<!--rel:([^:]+):(\d+)-->/, (m, k, n) => {
    const a = (REL[k] || (/^\d/.test(k) ? ['jlpt-n5-grammar'] : [])).map(x => { const g = GUIDES.find(y => y.path === '/' + x); if (!g) throw Error('no guide ' + x); return `<a href="${g.path}">${g.name}</a>`; });
    if (+n) a.push(`<a href="/lesson-${n}">Lesson ${n}: ${LESSONS[n - 1].t}</a>`);
    return a.length ? `<div class="notes rel"><h2>Learn more</h2><div class="gl">${a.join('')}</div></div>` : '';
  });
  if (p.path.startsWith('/micro/')) p.name = SETS.find(x => '/micro/' + x[0] === p.path)[1];
}

const [head0, rest] = T.split('<main>'), foot = rest.slice(rest.indexOf('</main>'));
// Structured data: tells search engines what each page is.
const org = { '@type': 'EducationalOrganization', '@id': SITE + '/#org', name: 'SkillDojo', url: SITE + '/', logo: SITE + '/icon-512.png', sameAs: ['https://www.youtube.com/@skilldojo-b2t'] };
const ld = p => {
  const g = [], c = +(/^\/class-(\d+)$/.exec(p.path) || [])[1], n = +(/^\/lesson-(\d+)$/.exec(p.path) || [])[1], url = SITE + p.path, crumbs = [['Home', '/']];
  if (p.path === '/') g.push({ '@type': 'WebSite', '@id': SITE + '/#site', name: 'SkillDojo', alternateName: 'SkillDojo Japanese', url: SITE + '/', inLanguage: 'en', publisher: { '@id': org['@id'] } }, org);
  if (p.path === '/classes') g.push({ '@type': 'Course', name: 'Japanese from zero (JLPT N5)', description: p.desc, url, inLanguage: 'en', isAccessibleForFree: true, educationalLevel: 'Beginner', provider: org, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT' + (CL.reduce((a, x) => a + x.st.reduce((b, y) => b + y.m, 0), 0) + LESSONS.length * 26) + 'M' } });
  if (c) { crumbs.push(['Classes', '/classes']); g.push({ '@type': 'LearningResource', name: `Class ${c}: ${CL[c - 1].t}`, description: p.desc, url, inLanguage: 'en', teaches: CL[c - 1].sub || CL[c - 1].t, educationalLevel: 'Beginner', learningResourceType: 'Lesson', isAccessibleForFree: true, timeRequired: 'PT' + CL[c - 1].st.reduce((b, y) => b + y.m, 0) + 'M', provider: org }); }
  if (n) { crumbs.push(['Classes', '/classes']); g.push({ '@type': 'LearningResource', name: `Lesson ${n}: ${LESSONS[n - 1].t}`, description: p.desc, url, inLanguage: 'en', teaches: LESSONS[n - 1].goal, educationalLevel: 'Beginner', learningResourceType: 'Lesson', isAccessibleForFree: true, timeRequired: 'PT26M', provider: org }); }
  if (p.speak) crumbs.push(['Speaking', '/speaking']);
  if (p.write) crumbs.push(['Writing', '/writing']);
  if (p.path.startsWith('/micro/')) crumbs.push(['Micro course', '/micro']);
  if (p.kq) g.push({ '@type': 'LearningResource', name: p.name, description: p.desc, url, inLanguage: 'en', learningResourceType: 'Quiz', educationalLevel: 'Beginner', isAccessibleForFree: true, provider: org });
  else if (p.guide && p.path !== '/about') { g.push({ '@type': 'Article', headline: p.title.replace(' | SkillDojo', ''), description: p.desc, url, inLanguage: 'en', image: SITE + (p.img || '/share.png'), dateModified: DATES[p.path].d, author: org, publisher: org }); }
  if (p.path !== '/') { crumbs.push([p.name ? p.name : c ? 'Class ' + c : n ? 'Lesson ' + n : p.title.split(/ \||:/)[0], p.path]); g.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, x], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + x })) }); }
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>\n`;
};
// Last real change of each page, for the sitemap: kept in src/dates.json
const DF = new URL('src/dates.json', import.meta.url), old = fs.existsSync(DF) ? JSON.parse(fs.readFileSync(DF)) : {}, DATES = {}, now = new Date().toISOString().slice(0, 10);
for (const p of pages) { const h = createHash('sha1').update(p.title + p.desc + p.main).digest('hex').slice(0, 10); DATES[p.path] = old[p.path]?.h === h ? old[p.path] : { h, d: now }; }
fs.writeFileSync(DF, JSON.stringify(DATES, null, 1) + '\n');
for (const p of pages) {
  const url = SITE + p.path, nf = p.path === '/404' || p.path === '/account';
  const head = head0.replace(/<title>[\s\S]*?(?=<meta name="theme-color")/, `<title>${attr(p.title)}</title>
<meta name="description" content="${attr(p.desc)}">
${nf ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">`}
<meta property="og:site_name" content="SkillDojo">
<meta property="og:type" content="website">
<meta property="og:title" content="${attr(p.title.replace(' | SkillDojo', ''))}">
<meta property="og:description" content="${attr(p.desc)}">
<meta property="og:image" content="${SITE}${p.img || '/share.png'}">
<meta property="og:image:width" content="${p.img ? 1000 : 1200}">
<meta property="og:image:height" content="${p.img ? 1414 : 630}">
<meta name="twitter:card" content="summary_large_image">
${nf ? '' : ld(p)}${p.extra ? p.extra + '\n' : ''}`).replace(p.nav ? `<a href="${p.nav}">` : /$^/, `<a href="${p.nav}" aria-current="page">`);
    if (/^\/n5-(practice-test|mock-exam)$/.test(p.path)) p.tests = 1;
    if (/^\/(words|review|lesson-\d+|micro\/.+)$/.test(p.path)) p.tips = 1;
  const out = head + '<main>\n' + p.main + '\n' + (p.tips ? foot.replace('<script defer src="/js/app.js">', '<script defer src="/js/tips.js"></script>\n<script defer src="/js/app.js">') : foot);
  const out3 = p.tests ? out.replace('<script defer src="/js/app.js">', '<script defer src="/js/tests.js"></script>\n<script defer src="/js/app.js">') : out;
  if (p.path === '/kanji') p.kj = 1;
  const ln = p.path.match(/^\/lesson-(\d+)$/), out4 = ln ? out3.replace('<script defer src="/js/course.js"></script>', `<script defer src="/js/course.js"></script>\n<script defer src="/js/lesson/${ln[1]}.js"></script>`) : p.kj ? out3.replace('<script defer src="/js/app.js">', '<script defer src="/js/kanji.js"></script>\n<script defer src="/js/app.js">') : out3;
  const own = p.speak ? ['SPEAK', p.speak, 'speak'] : p.write ? ['WRITE', p.write, 'write'] : p.goals ? ['GOALS', p.goals, 'goals'] : 0;
  const out5 = own ? out4.replace('<script defer src="/js/app.js"></script>', () => `<script>window.${own[0]}=${own[1]}</script>\n<script defer src="/js/app.js"></script>\n<script defer src="/js/${own[2]}.js"></script>`) : out4;
  const out6 = p.kq ? out5.replace('<script defer src="/js/app.js"></script>', '<script defer src="/js/app.js"></script>\n<script defer src="/js/kanaquiz.js"></script>') : out5;
  const signin = !FB ? out6 : out6.replace('</nav></header>', '</nav><a id="acc" href="/account">Sign in</a></header>').replace('</body>', `<script>window.FIREBASE=${JSON.stringify(FB)};if(${p.path === '/account'}||localStorage.getItem('skilldojo-in'))addEventListener('DOMContentLoaded',()=>{const s=document.createElement('script');s.src='/js/account.js';document.body.append(s)})</script>\n</body>`);
  if (p.path.lastIndexOf('/') > 0) fs.mkdirSync(new URL('public' + p.path.slice(0, p.path.lastIndexOf('/')), import.meta.url), { recursive: true });
  fs.writeFileSync(new URL('public' + (p.path === '/' ? '/index' : p.path) + '.html', import.meta.url), signin);
}
const live = pages.filter(p => p.path !== '/404' && p.path !== '/account');
fs.writeFileSync(new URL('public/sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${live.map(p => `<url><loc>${SITE}${p.path}</loc><lastmod>${DATES[p.path].d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(new URL('public/robots.txt', import.meta.url), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(pages.length + ' pages written');
