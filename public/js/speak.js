/* Speaking course player. Data: SPEAK (one lesson), written into the page by build.mjs. Uses say, spk, mem, save, mark, streak, toast and mix from app.js. */
(()=>{const el=document.getElementById('spk');if(!el)return;const {say,spk,save,mark,streak,mix,clip,quiet,slowB}=SDK,S=window.SPEAK,NAMES=['Listen and repeat','Build a sentence','Say it yourself','Have the conversation','On your own'];
let U=null,last=0;
const key=t=>(t[0]==='a'?'@':'')+t[1],line=(x,s)=>`<button class="say2" data-say="${s||x[0]}"><span class="pi">▶</span><span><b lang="ja">${x[0]}</b><small>${x[1]}<br>${x[2]}</small></span></button>`;
/* each lesson has five parts; a part is a short run of cards */
const deal=s=>{if(s===0)return S.p.map(x=>({s,y:'p',x}));if(s===1)return[{s,y:'x'}];if(s===3)return S.t.map((t,i)=>({s,y:'t',i}));if(s===4)return[{s,y:'o'}];
 const q=[...S.p,S.x[0],S.x[2]];return mix(q.length).map(i=>({s,y:'q',x:q[i]}))};
/* progress: mem.sq holds the parts, mem.sp the finished lessons */
const did=i=>{const m=SDK.mem;return m.sp&&m.sp[S.s]!=null||!!(m.sq&&m.sq[S.s]&&m.sq[S.s][i])},cur=()=>NAMES.findIndex((x,i)=>!did(i));
const ABOUT=[['聞','Six phrases you’ll use straight away.','3 min'],['文',S.w,'3 min'],['言','You see the English and say the Japanese.','4 min'],['話','The other person talks, and you answer out loud.','4 min'],['自','One small speaking task with no script.','2 min']];
const parts=()=>{const c=cur();return `<ol class="parts sps">${NAMES.map((x,i)=>{const ok=did(i),A=ABOUT[i];return `<li><button data-sgo="${i}" class="${ok?'ok':c===i?'now':''}"><i lang="ja" aria-hidden="true">${A[0]}</i><span><em>${i+1}. ${x}</em><small>${A[1]}</small></span><span class="pst">${ok?'✓':c===i?'Start':A[2]}</span></button></li>`}).join('')}</ol>${c<0?`<div class="up ctr"><h2>Lesson ${S.no} done</h2>${nextL()}</div>`:''}`};
const nextL=()=>(S.nx?`<a class="btn go" href="/speaking/${S.nx[0]}">Lesson ${S.no+1}: ${S.nx[1]}</a>`:S.end?`<a class="btn go" href="${S.end[0]}">${S.end[1]}</a>`:'<a class="btn go" href="/how-to-speak-japanese#after">What to do after the course</a>')+(SDK.mem.goal?' <a class="btn" href="/goals">My plan</a>':'');
const bar=()=>{const n=U.d.length;return `<div class="ltop"><button data-sx="1" aria-label="Close">✕</button><div><span>${NAMES[U.d[Math.min(U.i,n-1)].s]}</span><i style="--p:${U.i/n}"></i></div>${slowB()}</div>`};
const next=t=>`<button class="go" data-sn="1">${t||'Next'}</button>`;
const draw=()=>{if(!U){el.innerHTML=parts();return}
 const c=U.d[U.i];let h='';
 if(!c){const w=U.p,n=cur(),sc=U.n?`<p>${U.ok} of ${U.n} said without help.</p>${U.ok/U.n<.7?'<p>Do this part once more tomorrow. The second time feels much easier.</p>':''}`:'';
  h=`<div class="up ctr fin">${n<0?`<h2>Lesson ${S.no} done</h2>${sc}<p>${streak()}-day streak.</p>${nextL()}`:`<h2>Part ${w+1} done</h2>${sc}<button class="go" data-sgo="${n}">Part ${n+1}: ${NAMES[n]}</button>`}<div class="row" style="justify-content:center"><button data-sgo="${w}">Do it again</button><button data-sx="1">All parts</button></div></div>`}
 else if(c.y==='p')h=`<div class="up ctr spc"><p class="gno">Phrase ${U.i+1} of ${S.p.length}</p><p class="jl" lang="ja">${c.x[0]}</p><p class="ro">${c.x[1]}</p><p class="soft">${c.x[2]}</p>${spk(c.x[0],'lg')}<p>Play it, then say it at the same speed.</p>${next()}</div>`;
 else if(c.y==='x')h=`<div class="up"><p class="gno">Build a sentence</p><p class="ex">${S.w}</p><div class="says">${S.x.map(x=>line(x)).join('')}</div><p>Now make one more of your own, out loud.</p><div class="trick"><b>How it really sounds</b><p>${S.n}</p></div>${next()}</div>`;
 else if(c.y==='q')h=`<div class="up ctr spc"><p class="gno">${c.again?'Once more':'Say this in Japanese'}</p><p class="ex">${c.x[2]}</p>${c.show?`<p class="jl" lang="ja">${c.x[0]}</p><p class="ro">${c.x[1]}</p>${spk(c.x[0],'lg')}<div class="two2"><button data-sk="0">Not yet</button><button class="go" data-sk="1">I said it</button></div>`:`<button class="go" data-ss="1">Show me the Japanese</button>`}</div>`;
 else if(c.y==='t'){const L=S.t.slice(0,c.i+1),t=S.t[c.i],me=t[0]==='b';
  h=`<div class="up"><p class="gno">${me?'Your turn':'Listen'}</p><div class="chat">${L.map((x,i)=>{const hid=i===c.i&&me&&!c.show;return `<div class="${x[0]==='b'?'me':''}">${hid?`<div class="cue"><small>You say</small><b>${x[3]}</b></div>`:`<button data-say="${key(x)}"><b lang="ja">${x[1]}</b><small>${x[2]}</small></button><details><summary>English</summary>${x[3]}</details>`}</div>`}).join('')}</div>${me&&!c.show?'<button class="go wide" data-ss="1">I’ve said it. Show me</button>':`<button class="go wide" data-sn="1">${c.i===S.t.length-1?'Finish the conversation':S.t[c.i+1][0]==='b'?'My turn':'Continue'}</button>`}</div>`}
 else h=`<div class="up"><p class="gno">On your own</p><p class="ex">${S.o}</p><p>Don’t write it first. Mistakes are fine, long silences too.</p><details class="notes"><summary>Show me the phrases</summary><div class="says">${S.p.map(x=>line(x)).join('')}</div></details>${next('I’ve done it')}</div>`;
 el.innerHTML=(c?bar():'')+`<div class="deck${last===c?' still':''}">${h}</div>`;last=c};
const auto=()=>{const c=U&&U.d[U.i];if(!c)return;const g=el.querySelector('.sp');if(c.y==='p')say(c.x[0],g);else if(c.y==='t'&&S.t[c.i][0]==='a'){const b=el.querySelectorAll('.chat button');say(key(S.t[c.i]),b[b.length-1])}};
const show=()=>{draw();const c=U&&U.d[U.i];if(c&&c.y==='t'){const g=el.querySelector('.go');g.scrollIntoView({block:'nearest'});if(el.querySelector('.chat').offsetHeight>innerHeight*.5)g.scrollIntoView({block:'end'});const r=g.getBoundingClientRect(),low=innerWidth<781?90:24;if(r.bottom>innerHeight-low)scrollBy(0,r.bottom-innerHeight+low)}else if(el.getBoundingClientRect().top<0||U)scrollTo(0,Math.max(0,el.getBoundingClientRect().top+scrollY-76))};
const end=()=>{const m=SDK.mem,w=U.p,q=m.sq=m.sq||{},a=q[S.s]=q[S.s]||[0,0,0,0,0];a[w]=Math.max(a[w],w===2&&U.n?Math.max(1,Math.round(U.ok/U.n*100)):1);
 if(a.every(x=>x)&&!(m.sp&&m.sp[S.s]!=null)){m.sp=m.sp||{};m.sp[S.s]=a[2];if(window.gtag)gtag('event','speaking_complete',{unit:S.s})}mark();save()};
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.say!=null||D.slow)return;
 clip.pause();quiet();
 if(D.sgo){const p=+D.sgo;U={p,d:deal(p),i:0,ok:0,n:0};show();auto()}
 else if(D.sx){U=null;draw();scrollTo(0,Math.max(0,el.getBoundingClientRect().top+scrollY-76))}
 else if(D.ss){const c=U.d[U.i];c.show=1;show();if(c.y==='q')say(c.x[0],el.querySelector('.sp'));else{const g=el.querySelectorAll('.chat button');say(key(S.t[c.i]),g[g.length-1])}}
 else if(D.sk){const c=U.d[U.i];if(!c.again){U.n++;if(D.sk==='1')U.ok++}
  if(D.sk==='0'){let j=U.i+1;while(U.d[j]&&U.d[j].y==='q')j++;U.d.splice(j,0,{s:2,y:'q',x:c.x,again:1})}
  U.i++;if(U.i>=U.d.length)end();show();auto()}
 else if(D.sn){U.i++;if(U.i>=U.d.length)end();show();auto()}});
draw()})();
