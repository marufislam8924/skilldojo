// Hiragana and katakana quiz: see a letter, pick its sound. Uses window.SDK from app.js.
(function () {
  const box = document.getElementById('kq'); if (!box) return;
  const { HI, KA, RO, say } = SDK;
  const k = +box.dataset.k, A = k ? KA : HI, all = [...A.keys()].filter(i => i < 51 && A[i] !== '-' && RO[i]);
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let list, at, bad;
  const start = l => { list = l; at = 0; bad = []; ask(); };
  const home = () => {
    box.innerHTML = `<div class="up ctr"><p>See a letter, then pick its sound. You hear the answer each time.</p><div class="row" style="justify-content:center"><button class="go" data-n="10">10 letters</button><button data-n="46">All 46 letters</button></div></div>`;
    box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => start(mix(all).slice(0, +b.dataset.n)));
  };
  const ask = () => {
    const i = list[at], opts = mix([i, ...mix(all.filter(x => RO[x] !== RO[i])).slice(0, 3)]);
    box.innerHTML = `<div class="up ctr"><p class="soft">${at + 1} of ${list.length}</p><p class="huge" lang="ja" style="margin:0 0 18px">${A[i]}</p><div class="opts kqo">${opts.map(o => `<button data-o="${o}">${RO[o]}</button>`).join('')}</div><div aria-live="polite" id="kqf"></div></div>`;
    box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.o === i; if (!ok) bad.push(i);
      box.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (+x.dataset.o === i) x.classList.add('ok'); });
      if (!ok) b.classList.add('no');
      say(HI[i]);
      document.getElementById('kqf').innerHTML = `<p style="margin:16px 0 10px">${ok ? 'Correct.' : 'Not quite.'} <span lang="ja">${A[i]}</span> is <b>${RO[i]}</b>.</p><button class="go" id="kqn">${at + 1 < list.length ? 'Next letter' : 'See my score'}</button>`;
      const n = document.getElementById('kqn'); n.onclick = () => ++at < list.length ? ask() : end(); n.focus({ preventScroll: true });
    });
  };
  const end = () => {
    box.innerHTML = `<div class="up ctr"><h2>${list.length - bad.length} out of ${list.length}</h2>${bad.length ? `<p>Look at these again:</p><div class="kana">${bad.map(i => `<button data-say="${HI[i]}"><span lang="ja">${A[i]}</span><small>${RO[i]}</small></button>`).join('')}</div>` : '<p>You got every letter right.</p>'}<div class="row" style="justify-content:center;margin-top:18px">${bad.length ? '<button class="go" id="kqb">Practise the ones I missed</button>' : ''}<button id="kqa">Start again</button></div></div>`;
    if (bad.length) { const b = bad; document.getElementById('kqb').onclick = () => start(mix(b)); }
    document.getElementById('kqa').onclick = home;
  };
  home();
})();
