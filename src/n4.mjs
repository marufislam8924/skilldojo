// The N4 course. Content: src/n4/*.txt. Small kana (furigana) for every line: src/n4ruby.json, written by the reading script. Recordings: src/n4audio.json
import fs from 'node:fs';
export const load = (read, url, REC) => {
  const RUBY = JSON.parse(read('src/n4ruby.json')), AU = JSON.parse(read('src/n4audio.json')), KS = JSON.parse(read('src/n4-strokes.json')), strict = !process.env.NOREC, L = [];
  const plain = t => t.replace(/([一-龯々ヶ])\[[ぁ-んー]+\]/g, '$1');
  const R = t => { if (RUBY[t] == null) throw Error('no small kana for: ' + t); return RUBY[t]; };
  const need = k => { if (!AU[k] && !REC[k]) { if (strict) throw Error('no recording: ' + k); } return k; };
  const src = fs.readdirSync(new URL('src/n4/', url)).filter(f => f.endsWith('.txt')).sort().map(f => read('src/n4/' + f)).join('\n');
  for (const l of src.split('\n')) {
    if (!l || l[0] === '#') continue;
    const k = l[0], v = l.slice(2).split('|'), u = L.at(-1);
    if (k === '=') L.push({ n: L.length + 1, s: v[0], t: v[1], goal: v[2], can: v[3].split(';'), start: v[4], w: [], k: [], g: [], c: [], o: [], e: [], au: {} });
    else if (k === 'w') u.w.push([plain(v[0]), v[1], v[2], R(v[3]), v[4], R('w:' + plain(v[0]))]);
    else if (k === 'k') u.k.push({ k: v[0], m: v[1], ku: v[2], on: v[3], t: v[4], w: v[5].split(';').map(x => { const [a, b, ...c] = x.split(' '); return [a, b, c.join(' ')]; }), wr: v[6].split(' '), lk: v[7].split(' ') });
    else if (k === 'g') u.g.push({ n: v[0], h: v[1], d: v[2], c: v[3], x: [] });
    else if (k === 'x') u.g.at(-1).x.push([R(v[0]), v[1]]);
    else if (k === 'f') { const o = v[2].split(';'); u.g.at(-1).f = [R(v[0]), v[1], o.map(R), v[3], R(v[0].replace('（　）', o[0]))]; }
    else if (k === 'a' || k === 'b') u.c.push([k, R(v[0]), v[1]]);
    else if (k === 'q') u.q = [v[0], v[1].split(';'), v[2]];
    else if (k === 'o') u.o.push([v[0], v[1].split(' ').map(R), v[2] ? [plain(v[2])] : []]);
    else if (k === 'r') u.r = { t: v[0], p: R(v[1]), q: R(v[2]), o: v[3].split(';').map(R), why: v[4], en: v[5] };
    else if (k === 'e') { const o = v[2].split(';'); u.e.push([v[0], R(v[1]), /^(Grammar|Choosing the word|Same meaning|Usage)$/.test(v[0]) ? o.map(R) : o, v[3]]); }
    else throw Error('n4: ' + l);
  }
  const seenW = {}, seenK = {};
  for (const u of L) {
    if (u.w.length !== 12 || u.k.length < 8 || u.g.length !== 4 || u.g.some(g => g.x.length < 3 || !g.f) || u.c.length !== 6 || u.o.length !== 3 || u.e.length !== 5 || !u.q || !u.r || u.can.length !== 3) throw Error('check N4 lesson ' + u.n + ' ' + [u.w.length, u.k.length, u.g.length, u.c.length, u.o.length, u.e.length]);
    for (const e of u.e) if (e[2].length !== 4 || new Set(e[2]).size !== 4) throw Error('check question: ' + e[1]);
    for (const w of u.w) { if (seenW[w[0]]) throw Error('word twice: ' + w[0]); seenW[w[0]] = u.n; }
    for (const k of u.k) { if (seenK[k.k] || !KS[k.k]) throw Error('kanji: ' + k.k); seenK[k.k] = u.n; if (k.wr.length !== 3 || k.lk.length !== 3 || k.wr.includes(k.w[0][1]) || !k.w[0][0].includes(k.k)) throw Error('check kanji ' + k.k); }
    const keys = [...u.w.flatMap(w => [w[0], plain(w[3])]), ...u.k.flatMap(k => k.w.map(w => w[0])), ...u.g.flatMap(g => [...g.x.map(x => plain(x[0])), plain(g.f[4])]), ...u.c.map(c => (c[0] === 'a' ? '@' : '') + plain(c[1])), ...u.o.map(o => plain(o[1].join(''))), plain(u.r.p)];
    for (const k of keys) { need(k); if (AU[k] && !REC[k]) u.au[k] = AU[k]; }
    u.ks = Object.fromEntries(u.k.map(k => [k.k, KS[k.k]]));
  }
  return { L, AU, plain };
};
export const ruby = s => s.replace(/([一-龯々ヶ]+)\[([ぁ-んー]+)\]/g, '<ruby>$1<rt>$2</rt></ruby>');
// The mock exam: src/n4mock.txt. Small kana only on kanji that neither course teaches, like the real paper.
export const mock = (read, L, n5kanji) => {
  const RUBY = JSON.parse(read('src/n4ruby.json')), known = new Set([...n5kanji, ...L.flatMap(u => u.k.map(k => k.k)), '々']), need = [];
  const R = t => { if (RUBY[t] == null) throw Error('no small kana for: ' + t); return RUBY[t].replace(/([一-龯々ヶ]+)\[([ぁ-んー]+)\]/g, (m, k, r) => [...k].every(c => known.has(c)) ? k : `<ruby>${k}<rt>${r}</rt></ruby>`); };
  const plain = t => t.replace(/([一-龯々ヶ])\[[ぁ-んー]+\]/g, '$1'); let pass = 0, d = 0; const q = [];
  for (const l of read('src/n4mock.txt').split('\n')) {
    if (!l || l[0] === '#') continue; const [k, ...f] = l.split('|'), spell = k === 'V' && /<u>[ぁ-ん]+<\/u>/.test(f[0]);
    const op = a => { if (new Set(a).size !== a.length) throw Error('same answer twice: ' + l); return a.map(x => spell ? x : R(x)).map(x => x.includes('<ruby>') ? `<span>${x}</span>` : x); };
    if (k === 'P') pass = R(f[0]);
    else if ('VGTR'.includes(k)) { if (f.length !== 6) throw Error('mock: ' + l); q.push([{ V: 'Vocabulary', G: 'Grammar', T: 'Grammar', R: 'Reading' }[k], R(f[0]), op(f.slice(1, 5)), f[5], 'TR'.includes(k) ? pass : 0]); }
    else if (k === 'D') { const c = f[6].split(' / ').map(x => R(x.slice(2))), key = '#tmock4-' + ++d; need.push(key); q.push(['Listening', R(f[0]), op(f.slice(1, 5)), f[5] + '<br><span lang="ja">' + c.join('<br>') + '</span>', 0, key]); }
    else if (k === 'K') { need.push(plain(f[0])); q.push(['Listening', 'Choose the best reply.', op(f.slice(2, 5)), `You heard: <span lang="ja">${R(f[0])}</span> ${f[5]}`, 0, plain(f[0])]); }
    else throw Error('mock: ' + l);
  }
  return { q, need };
};
// Extra N4 words: src/n4sets.txt. Ten topics, ten sets each, five words a set.
export const sets = (read, { L, AU, plain }, REC) => {
  const RUBY = JSON.parse(read('src/n4ruby.json')), T = [], seen = new Set(L.flatMap(u => u.w.map(w => w[0]))), slugs = new Set();
  const R = t => { if (RUBY[t] == null) throw Error('no small kana for: ' + t); return RUBY[t]; };
  const need = k => { if (!AU[k] && !REC[k] && !process.env.NOREC) throw Error('no recording: ' + k); };
  for (const l of read('src/n4sets.txt').split('\n')) {
    if (!l || l[0] === '#') continue; const v = l.replace(/^(T|=) /, '').split('|');
    if (l.startsWith('T ')) T.push({ s: v[0], t: v[1], d: v[2], sets: [] });
    else if (l.startsWith('= ')) { if (slugs.has(v[0])) throw Error('set twice: ' + v[0]); slugs.add(v[0]); T.at(-1).sets.push([v[0], v[1], []]); }
    else { if (v.length !== 5 || seen.has(v[0])) throw Error('check word: ' + l); seen.add(v[0]); need(v[0]); need(plain(v[3])); T.at(-1).sets.at(-1)[2].push([v[0], v[1], v[2], R(v[3]), v[4], R('w:' + v[0])]); }
  }
  for (const t of T) for (const s of t.sets) if (s[2].length !== 5) throw Error('five words, please: ' + s[0]);
  return T;
};
