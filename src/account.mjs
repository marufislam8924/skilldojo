// Optional Google sign-in. Progress always works on the device; signing in adds a copy in the account.
import * as fb from './fb.mjs';
const $ = i => document.getElementById(i), esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const app = window.skill, inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly/i.test(navigator.userAgent);
let user = null, ready = false, note = '', timer, job = Promise.resolve(), pulled = false, sent = '';

// Newest answer wins for each word; finished steps, study days and best scores are never lost.
export const merge = (a, b) => {
  if (!b) return a;
  const m = { ...b, ...a }, newer = (b.at || 0) > (a.at || 0) ? b : a;
  m.cl = {}; for (const c of new Set([...Object.keys(a.cl || {}), ...Object.keys(b.cl || {})])) { const x = (a.cl || {})[c] || [], y = (b.cl || {})[c] || []; m.cl[c] = Array.from({ length: Math.max(x.length, y.length) }, (_, i) => x[i] || y[i] ? 1 : 0); }
  m.r = { ...(b.r || {}) }; for (const [k, v] of Object.entries(a.r || {})) if (!m.r[k] || (v[2] || 0) >= (m.r[k][2] || 0)) m.r[k] = v;
  m.days = [...new Set([...(a.days || []), ...(b.days || [])])].sort((x, y) => x - y);
  m.tb = {}; for (const k of new Set([...Object.keys(a.tb || {}), ...Object.keys(b.tb || {})])) m.tb[k] = Math.max((a.tb || {})[k] || 0, (b.tb || {})[k] || 0);
  for (const k of ['from', 'rh']) { const v = b[k] ?? a[k]; if (v != null) m[k] = v; }
  m.ls = {}; for (const l of new Set([...Object.keys(a.ls || {}), ...Object.keys(b.ls || {})])) m.ls[l] = [0, 1, 2].map(i => Math.max(((a.ls || {})[l] || [])[i] || 0, ((b.ls || {})[l] || [])[i] || 0));
  m.kj = { ...(b.kj || {}) }; for (const [k, v] of Object.entries(a.kj || {})) m.kj[k] = Math.max(v, m.kj[k] || 0);
  m.mc = { ...(b.mc || {}) }; for (const [k, v] of Object.entries(a.mc || {})) m.mc[k] = Math.max(v, m.mc[k] ?? 0);
  m.sp = { ...(b.sp || {}) }; for (const [k, v] of Object.entries(a.sp || {})) m.sp[k] = Math.max(v, m.sp[k] ?? 0);
  m.wr = { ...(b.wr || {}) }; for (const [k, v] of Object.entries(a.wr || {})) m.wr[k] = Math.max(v, m.wr[k] ?? 0);
  m.n4 = { ...(b.n4 || {}) }; for (const [k, v] of Object.entries(a.n4 || {})) m.n4[k] = v.map((x, i) => Math.max(x, (m.n4[k] || [])[i] || 0)); if (!Object.keys(m.n4).length) delete m.n4;
  m.ns = { ...(b.ns || {}) }; for (const [k, v] of Object.entries(a.ns || {})) m.ns[k] = Math.max(v, m.ns[k] ?? 0); if (!Object.keys(m.ns).length) delete m.ns;
  if (newer.lv) m.lv = newer.lv;
  m.goal = newer.goal || a.goal || b.goal; if (!m.goal) delete m.goal;
  m.sq = { ...(b.sq || {}) }; for (const [k, v] of Object.entries(a.sq || {})) m.sq[k] = v.map((x, i) => Math.max(x, (m.sq[k] || [])[i] || 0));
  for (const k of ['best', 'hear']) { const v = Math.max(a[k] ?? -1, b[k] ?? -1); if (v >= 0) m[k] = v; }
  if (a.nw && b.nw) m.nw = a.nw[0] === b.nw[0] ? [a.nw[0], Math.max(a.nw[1], b.nw[1])] : a.nw[0] > b.nw[0] ? a.nw : b.nw;
  if (newer.exam) m.exam = newer.exam; m.slow = a.slow; m.at = Math.max(a.at || 0, b.at || 0);
  return m;
};
const once = async () => {
  if (!user) return false; clearTimeout(timer); timer = 0;
  try {
    if (!pulled) { const c = await fb.read(user.uid); sent = c ? JSON.stringify(c) : ''; app.set(merge(app.get(), c)); pulled = true; }
    const d = JSON.stringify(app.get()); if (d !== sent) { await fb.write(user.uid, app.get()); sent = d; }
    note = 'Saved to your account.'; return true;
  } catch (e) { console.error(e.code || e); note = /permission/.test(e.code) ? 'Your account couldn’t be updated. Your progress is still safe on this device.' : 'Not saved to your account yet. Check your connection. Your progress is still safe on this device.'; return false; }
  finally { draw(); }
};
const sync = () => (job = job.then(once));
app.onsave = () => { if (user && pulled) { clearTimeout(timer); timer = setTimeout(sync, 2500); } };
document.addEventListener('visibilitychange', () => { if (document.hidden && timer && user && pulled) sync(); });

const draw = () => {
  const l = $('acc'); if (l) { const m = app.get(); l.textContent = user ? (user.displayName || user.email || 'A').trim()[0].toUpperCase() : Object.keys({ ...m.r, ...m.cl, ...m.ls, ...m.sp, ...m.sq, ...m.wr, ...m.n4, ...m.ns }).length ? 'Progress' : 'Sign in'; l.classList.toggle('on', !!user); l.setAttribute('aria-label', user ? 'My progress' : l.textContent); }
  if ($('pname')) { $('pname').textContent = user && user.displayName ? user.displayName.trim().split(/\s+/)[0] + '’s progress' : 'My progress'; $('save').textContent = user ? 'Your account' : 'Save your progress'; }
  const el = $('account'); if (!el) return;
  if (!ready) return;
  el.innerHTML = user
    ? `<div class="up"><p class="ex" style="margin-bottom:4px">${esc(user.displayName) || 'Signed in'}</p><p class="soft">${esc(user.email)}</p><p role="status">${note}</p><div class="row"><a class="btn go" href="/review">Daily review</a><button data-ac="out">Sign out</button></div></div><details class="dn" style="margin-top:24px"><summary>Delete my account</summary><p>This removes your sign-in and the progress saved in your account, including progress from the older SkillDojo site. You can’t undo it.</p><button data-ac="del">Delete my account</button></details>`
    : `<div class="up"><p>Sign in and your classes, review words and streak are saved to your account, so you can carry on from another phone or computer.</p>${inApp ? '<p><b>Google sign-in doesn’t work inside this app’s browser.</b> Open skilldojojp.com/account in Chrome or Safari.</p>' : '<button class="go" data-ac="in" style="width:100%">Continue with Google</button>'}<p role="status" style="margin:14px 0 0">${note}</p></div><p class="soft" style="margin-top:20px">You don’t have to sign in. Everything works without an account, and your progress stays on this device. See the <a href="/privacy">privacy policy</a> for what we keep.</p>`;
};
const flag = v => { try { v ? localStorage.setItem('skilldojo-in', '1') : localStorage.removeItem('skilldojo-in'); } catch (e) {} };
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-ac]'); if (!b) return; const a = b.dataset.ac; b.disabled = true;
  try {
    if (a === 'in') { note = ''; await fb.login(); window.gtag && gtag('event', 'login', { method: 'Google' }); }
    if (a === 'out') { if (!await sync() && !confirm('Your latest progress isn’t saved to your account yet. Sign out anyway and lose it?')) { draw(); return; } await fb.logout(); app.clear(); note = 'You’re signed out. Your progress is in your account, and this device is clear.'; draw(); }
    if (a === 'del') { if (!confirm('Delete your account and all saved progress?')) { b.disabled = false; return; } clearTimeout(timer); await fb.erase(); app.clear(); note = 'Your account and progress are deleted.'; draw(); }
  } catch (x) {
    note = /popup-closed|cancelled-popup/.test(x.code) ? '' : /popup-blocked/.test(x.code) ? 'Your browser blocked the Google window. Allow pop-ups for this site and try again.' : /network/.test(x.code) ? 'No connection. Try again in a moment.' : a === 'del' ? 'Your account couldn’t be deleted. Try again, or email us.' : 'Google sign-in didn’t work. Try again in a moment.';
    console.error(x.code || x); draw();
  }
});
fb.start(window.FIREBASE, u => { ready = true; user = u; pulled = false; flag(!!u); if (u) { note = 'Loading your progress…'; draw(); sync(); } else draw(); });
