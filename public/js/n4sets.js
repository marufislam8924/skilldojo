/* N4 words in sets of five. Data: window.N4S (js/n4s/<topic>.js). Best score out of 10 in mem.ns[set] */
(()=>{const el=document.getElementById('n4s');if(!el)return;const {say,spk,save,mark,streak,clip,quiet,slowB,mix,pick,opts,today,stamp}=SDK,S=window.N4S.sets,ALL=S.flatMap(s=>s[2]);
const rb=s=>s.replace(/([一-龯々ヶ]+)\[([ぁ-んー]+)\]/g,'<ruby>$1<rt>$2</rt></ruby>'),pl=s=>s.replace(/([一-龯々ヶ])\[[ぁ-んー]+\]/g,'$1');
const best=k=>(SDK.mem.ns||{})[k],fu=()=>document.body.classList.toggle('nofu',!!SDK.mem.nofu);
let E=null;
const list=()=>{const n=S.filter(s=>best(s[0])!=null).length;el.innerHTML=`<p class="soft">${n?`${n} of ${S.length} sets done.`:`${S.length} sets, about three minutes each.`}</p><div class="s5">${S.map((s,i)=>`<button class="up ${best(s[0])!=null?'ok':''}" data-s5="${i}"><b>${s[1]}</b><span lang="ja">${s[2].map(w=>w[0]).join('　')}</span><small>${best(s[0])!=null?`Best: ${best(s[0])} of 10`:'Start'}</small></button>`).join('')}</div>`};
/* never offer two words that mean the same */
const gl=w=>w[2].replace(' (something)','').split(/, (?![^(]*\))/),far=(a,b)=>!gl(a).some(x=>gl(b).includes(x));
/* five cards, then ten questions: hear it, then use it in a sentence */
const deck=i=>{const W=S[i][2],o=W.map(w=>({y:'w',w})),Q=x=>({...x,y:'q',ord:mix(x.o.length)}),oth=(w,f)=>pick([...new Map([...W,...pick(ALL,20)].filter(x=>f(x)!==f(w)&&far(x,w)).map(x=>[f(x),x])).values()],3);
 mix(5).forEach(k=>{const w=W[k];o.push(Q({w,ask:'Listen. What does it mean?',say:w[0],auto:1,o:[w[2],...oth(w,x=>x[2]).map(x=>x[2])]}))});
 mix(5).forEach((k,n)=>{const w=W[k],p=pl(w[3]),near=pick([...W,...pick(ALL,16)].filter((x,a,A)=>x[0]!==w[0]&&far(x,w)&&A.findIndex(y=>y[0]===x[0])===a),3),at=p.split(w[0]).length===2,kan=w[0]!==w[1]&&/[一-龯]/.test(w[0]);
  if(at)o.push(Q({w,ask:'Which word fits?',ja:p.replace(w[0],'（　）'),h:w[4],o:[w[0],...near.map(x=>x[0])],jo:1,full:w[3],after:p}));
  else if(kan&&n%2)o.push(Q({w,ask:'How do you read it?',big:w[0],h:w[2],o:[w[1],...pick(ALL.filter(x=>x[1]!==w[1]&&x[0]!==x[1]),3).map(x=>x[1])],jo:1,after:w[0]}));
  else o.push(Q({w,ask:'How do you say it in Japanese?',big2:w[2],o:[w[0],...near.map(x=>x[0])],jo:1,full:w[3],after:p}))});
 return o};
const go=t=>`<button class="go wide" data-s5="next">${t||'Next'}</button>`;
const body=still=>{document.body.classList.toggle('playing',!!E);if(!E){list();return}const s=S[E.i],c=E.d[E.n],bar=`<div class="ltop"><button class="lx" data-s5="x" aria-label="Back to all sets">✕</button><div><span>${s[1]}</span><i style="--p:${E.n/E.d.length}"></i></div>${slowB()}</div>`;let h='';
 if(!c){const nx=S[E.i+1];el.innerHTML=bar+`<div class="up ctr fin"><div class="stamp">${E.ok}/10</div><h2 style="margin:12px 0 4px">${E.ok===10?'All ten right':E.ok>6?'Nice work':'Good start'}</h2><p>These five will come back in your daily review. ${streak()}-day streak.</p><div class="mdone">${s[2].map(w=>`<div>${spk(w[0])}<span><b lang="ja">${rb(w[5])}</b><br>${w[2]}</span></div>`).join('')}</div>${nx?`<button class="go wide" data-s5="${E.i+1}">Next: ${nx[1]}</button>`:`<a class="btn go wide" href="${window.N4S.nx[0]}">Next topic: ${window.N4S.nx[1]}</a>`}<div class="row" style="justify-content:center;margin-top:14px"><button data-s5="${E.i}">Play again</button><button data-s5="x">All sets</button></div></div>`;return}
 if(c.y==='w'){const w=c.w;h=`<div class="up ctr wcard"><p class="gno">Word ${E.n+1} of 5</p><p class="huge rl" lang="ja">${rb(w[5])}</p><p class="ex">${w[2]}</p><button class="say2" data-say="${pl(w[3])}"><span class="pi">▶</span><span><b lang="ja">${rb(w[3])}</b><small>${w[4]}</small></span></button><div class="mrow">${spk(w[0],'lg')}${go(E.n===4?'Play':'')}</div></div>`}
 else{const d=c.a!=null,w=c.w;h=`<div class="up qcard"><p class="gno">${c.again?'One you missed':c.ask}</p>${c.big?`<p class="huge ctr" lang="ja">${c.big}</p>`:''}${c.big2?`<p class="ex">${c.big2}</p>`:''}${c.ja?`<p class="ja rl" lang="ja">${d?rb(c.full):c.ja}</p>`:''}${c.h?`<p class="soft${c.big?' ctr':''}">${c.h}</p>`:''}${c.say?`<div class="ctr" style="margin:6px 0 16px">${spk(c.say,'lg')}</div>`:''}<div ${c.jo?'lang="ja"':''}>${opts(c.o,c.ord,c.a,d,0)}</div>${d?`<div class="fb ${c.a===0?'good':'bad'}"><b>${c.a===0?pick(['Right','Yes','Exactly','Got it'],1)[0]+'.':'Not this time.'}</b> <span lang="ja">${rb(w[5])}</span> means “${w[2]}”.${c.big2?`<br><span lang="ja">${rb(c.full)}</span>`:''}</div>${go()}`:''}</div>`}
 el.innerHTML=bar+`<div class="deck${still?' still':''}">${h}</div><p class="fur"><button class="slow" data-s5="fu" aria-pressed="${!SDK.mem.nofu}">Small kana</button></p>`};
const auto=()=>{const c=E&&E.d[E.n];if(c&&(c.y==='w'||c.auto))say(c.w[0],el.querySelector('.sp'))};
const top=()=>{const y=el.getBoundingClientRect().top+scrollY-76;scrollTo(0,Math.max(0,y))};
const finish=()=>{const m=SDK.mem,k=S[E.i][0];m.r=m.r||{};S[E.i][2].forEach(w=>{if(E.miss[w[0]])m.r[w[0]]=[0,today()+1,stamp()];else if(!m.r[w[0]])m.r[w[0]]=[1,today()+1,stamp()]});m.ns=m.ns||{};m.ns[k]=Math.max(m.ns[k]||0,E.ok);mark();save();if(window.gtag)gtag('event','micro_complete',{set:'n4-'+k,score:E.ok})};
const start=i=>{E={i,n:0,ok:0,miss:{},d:deck(i)};history.replaceState(null,'','#'+S[i][0]);body();auto();top()};
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.s5,c=E&&E.d[E.n];
 if(a==='fu'){SDK.mem.nofu=SDK.mem.nofu?0:1;save();fu();b.setAttribute('aria-pressed',!SDK.mem.nofu)}
 else if(a==='x'){E=null;clip.pause();quiet();history.replaceState(null,'',location.pathname);body();top()}
 else if(a==='next'){clip.pause();quiet();E.n++;if(E.n>=E.d.length)finish();body();auto();top()}
 else if(a!=null){clip.pause();quiet();start(+a)}
 else if(b.dataset.q!=null&&c&&c.y==='q'&&c.a==null){c.a=+b.dataset.o;if(c.a===0){if(!c.again)E.ok++}else{E.miss[c.w[0]]=1;E.d.push({...c,a:null,again:1,ord:mix(c.o.length)})}body(1);say(c.after||c.w[0]);const f=el.querySelector('.fb');if(f&&f.getBoundingClientRect().bottom>innerHeight-150)f.scrollIntoView({block:'center',behavior:'smooth'})}});
fu();const h=S.findIndex(s=>'#'+s[0]===location.hash);if(h>=0)start(h);else body()})();
