{
const $=i=>document.getElementById(i);
const RO='a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya - yu - yo ra ri ru re ro wa - - - o n'.split(' ');
const HI=[...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもや-ゆ-よらりるれろわ---をん'],KA=[...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤ-ユ-ヨラリルレロワ---ヲン'];

const MARK='が ga ぎ gi ぐ gu げ ge ご go ざ za じ ji ず zu ぜ ze ぞ zo だ da ぢ ji づ zu で de ど do ば ba び bi ぶ bu べ be ぼ bo ぱ pa ぴ pi ぷ pu ぺ pe ぽ po'.split(' ');
const SMALL='きゃ kya きゅ kyu きょ kyo しゃ sha しゅ shu しょ sho ちゃ cha ちゅ chu ちょ cho にゃ nya にゅ nyu にょ nyo ひゃ hya ひゅ hyu ひょ hyo りゃ rya りゅ ryu りょ ryo ぎゃ gya ぎゅ gyu ぎょ gyo じゃ ja じゅ ju じょ jo びゃ bya びゅ byu びょ byo'.split(' ');

/* classes: y = step type, m = minutes */
const CL=[
{t:'Hiragana, part 1',g:0,hw:'Write each row three times on paper, saying the sound as you write.',st:[{y:'letters',n:'Learn 25 letters',d:'あ to の',m:20,a:0,b:24},{y:'quiz',q:'h1',n:'Letter quiz',m:5}]},
{t:'Hiragana, part 2',g:0,hw:'Write your own name in hiragana, as close as the sounds allow.',st:[{y:'quiz',q:'h1',n:'Revise part 1',m:5},{y:'letters',n:'Learn 21 letters',d:'は to ん',m:20,a:25,b:50},{y:'quiz',q:'h2',n:'Letter quiz',m:5}]},
{t:'Marks and small letters',g:0,hw:'Read the か row and the が row aloud, one after the other.',st:[{y:'quiz',q:'h2',n:'Revise part 2',m:5},{y:'marks',n:'Marks that change the sound',d:'か becomes が',m:15,s:0},{y:'marks',n:'Small ゃ, ゅ and ょ',d:'き and ゃ make きゃ',m:10,s:1},{y:'quiz',q:'mk',n:'Sound quiz',m:5}]},
{t:'Katakana',g:0,hw:'Find three katakana words on food packets or menus and read them.',st:[{y:'letters',n:'Learn the katakana letters',d:'The same 46 sounds',m:30,a:0,b:50,k:1},{y:'quiz',q:'k',n:'Katakana quiz',m:5}]}];
const HOW={letters:'Tap a letter, listen, and copy the strokes on paper. Go row by row.',marks:'Tap each one to hear it. Listen for the difference.',quiz:'Pick the right answer. Anything you miss comes back at the end.',};

let go1=0,mem={done:[]};try{const m=JSON.parse(localStorage.getItem('skilldojo')||'null');if(m&&Array.isArray(m.done))mem=m}catch(e){}
if(!mem.cl){mem.cl={};mem.done.forEach(n=>[1,2,3].forEach(k=>{const c=1+n*3+k-0;if(CL[c-1])mem.cl[c]=CL[c-1].st.map(()=>1)}))}
const store=()=>{mem.at=Date.now();try{localStorage.setItem('skilldojo',JSON.stringify(mem))}catch(e){}if(window.skill.onsave)window.skill.onsave()};
const save=()=>{store();course()},stamp=()=>Math.floor(Date.now()/6e4);
/* used by the sign-in script */
window.skill={get:()=>mem,set:m=>{mem=upgrade(m);try{localStorage.setItem('skilldojo',JSON.stringify(mem))}catch(e){}course();mdone();if($('les')&&!E)lesson();if($('rev')&&!R)rev()},clear:()=>{mem={done:[],cl:{},ls:{}};try{localStorage.removeItem('skilldojo')}catch(e){}course()}};
const upgrade=m=>{m.cl=m.cl||{};m.ls=m.ls||{};for(let c=5;c<14;c++){const a=m.cl[c];if(!a)continue;const l=Math.floor((c-5)/3)+1,k=(c-5)%3,x=m.ls[l]=m.ls[l]||[0,0,0];if(a.length&&a.every(v=>v))x[k]=Math.max(x[k],k===2?70:1);delete m.cl[c]}return m};
upgrade(mem);
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const mark=()=>{const t=today();mem.days=(mem.days||[]).filter(d=>d>t-400&&d!==t);mem.days.push(t)};
const streak=()=>{const D=new Set(mem.days||[]),t=today();let d=D.has(t)?t:t-1,n=0;while(D.has(d)){n++;d--}return n};
const dueN=()=>Object.values(mem.r||{}).filter(x=>x[1]<=today()).length;
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)};
const mix=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},pick=(a,n)=>mix(a.length).slice(0,n).map(i=>a[i]);
/* audio: recorded clips first (js/audio.js), the device voice only if a clip is missing */
const syn=window.speechSynthesis,clip=new Audio();let lit;clip.preload='auto';
if(window.RX)Object.assign(REC,RX);
const quiet=()=>{if(lit)lit.classList.remove('pl');lit=null};
const kata2=t=>t.length>2?t:t.replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const file=t=>{const f=REC[t]||REC[kata2(t)];return f?'/audio/'+f+'.mp3':''};
const say=(t,b)=>{clip.pause();if(syn)syn.cancel();quiet();if(b){lit=b;b.classList.add('pl')}const mine=b,end=()=>{if(lit===mine)quiet()},f=file(t);
 if(f){clip.src=f;clip.playbackRate=clip.defaultPlaybackRate=mem.slow?.7:1;clip.onended=end;const pr=clip.play();if(pr)pr.catch(e=>{end();if(e.name!=='AbortError'&&e.name!=='NotAllowedError')toast('The sound didn’t load. Check your connection and tap again.')});return}
 const v=syn?syn.getVoices().find(x=>/^ja/i.test(x.lang)):0;if(!syn||!window.SpeechSynthesisUtterance){end();return}
 const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';if(v)u.voice=v;u.rate=mem.slow?.6:.85;u.onend=u.onerror=end;syn.speak(u);setTimeout(end,9000)};
const slowB=()=>`<button class="slow" data-slow="1" aria-pressed="${!!mem.slow}">Slow audio</button>`;
const spk=(t,c)=>`<button class="sp ${c||''}" data-say="${t}" aria-label="Play ${t}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5v15l13-7.5z"/></svg></button>`;
/* memory tips: a sentence that sounds like the word, and a small scene of moving pictures */
const tipOf=w=>typeof TIPS==='undefined'?0:TIPS[w];
const scene=c=>{const a=c.split(' ');return `<button class="sc n${a.length}" data-replay="1" aria-label="Play the animation again">${a.map((x,i)=>{const [p,m]=x.split(':');return `<span class="in ${m==='run'?(/right/.test(p)?'fl':'fr'):m==='drop'||m==='fly'?'ft':'fz'}" style="--d:${.15+i*.7}s"><img class="mv ${m}" src="/pics/${p}.svg" alt="" width="96" height="96"></span>`}).join('')}</button>`};
const tip=(w,open)=>{const t=tipOf(w);return t?`<div class="tip">${scene(t[2])}<p><span class="soft">Sounds like: ${t[0]}</span><br>${t[1].replace(/\*([^*]+)\*/g,'<b>$1</b>')}</p></div>`:''};
const tipD=w=>tipOf(w)?`<details class="tipd" data-tip="${w}"><summary>Memory tip</summary><div></div></details>`:'';
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.tip)d.lastElementChild.innerHTML=d.open?tip(d.dataset.tip):''},true);
/* stroke-by-stroke drawing */
const ink=(c,go)=>`<svg class="sk" viewBox="0 0 109 109" role="img" aria-label="${c}">${SK[c].map(d=>`<path class="bgk" d="${d}"/>`).join('')}${SK[c].map((d,i)=>`<path d="${d}" ${go?`class="dr" pathLength="1" style="animation-delay:${.15+i*.6}s"`:''}/>`).join('')}</svg>`;


const opts=(o,ord,a,show,i)=>`<div class="opts">${ord.map(k=>`<button data-q="${i}" data-o="${k}" aria-pressed="${a===k}" class="${show?(k===0?'ok':a===k?'no':''):''}" ${show?'disabled':''}>${o[k]}${show&&k===0?' ✓':show&&a===k?' ✗':''}</button>`).join('')}</div>`;

/* course list */
const done=(c,s)=>!!(mem.cl[c]&&mem.cl[c][s]),full=c=>CL[c-1].st.every((x,i)=>done(c,i)),mins=c=>CL[c-1].st.reduce((a,x)=>a+x.m,0);
const LS=l=>mem.ls[l]||[0,0,0],lparts=l=>LS(l).map((v,i)=>i===2?v>=70:!!v),lfull=l=>lparts(l).every(x=>x);
const n4d=n=>{const a=(mem.n4||{})[n];return !!a&&!!a[0]&&a[1]>=70&&!!a[2]&&a[3]>=70},n4p=n=>{const a=(mem.n4||{})[n]||[0,0,0,0];return [!!a[0],a[1]>=70,!!a[2],a[3]>=70]},n4up=()=>{for(let i=1;i<=N4N;i++)if(!n4d(i))return ['/n4-lesson-'+i,'N4 lesson '+i,1];return 0};
const nextUp=()=>{if(mem.lv===4&&mem.n4){return n4up()||['/n4-mock-exam','the N4 mock exam',1]}const F=mem.from||0,c=CL.findIndex((x,i)=>i>=F&&!full(i+1))+1;if(c)return ['/class-'+c,'class '+c,!!mem.cl[c]||c>1];const l=LESSONS.findIndex((x,i)=>i>=F-CL.length&&!lfull(i+1))+1;return l?['/lesson-'+l,'lesson '+l,1]:0};
const course=()=>{if($('dash')&&go1)dash();if($('acc')&&!$('acc').classList.contains('on')&&(Object.keys(mem.r||{}).length||Object.keys(mem.cl).length||Object.keys(mem.ls).length||mem.sp||mem.sq||mem.wr||mem.n4||mem.ns))$('acc').textContent='Progress';const n=nextUp(),any=Object.keys(mem.cl).length||Object.keys(mem.ls).length||mem.n4,txt=!n?'Take the practice test':any||n[2]?'Continue: '+n[1]:'Start class 1';
 if($('hi')){const k=streak(),u=dueN();$('hi').hidden=!k&&!u;$('hi').innerHTML=`<b>${k?k+'-day streak':'Welcome back'}</b> <span class="soft">${u?u+(u===1?' word':' words')+' to review':'Nothing due right now'}</span> <a href="/account">My progress</a> <a href="/review">${u?'Start':'Learn new words'}</a>`}
 ['cta','cta2'].forEach(i=>{if(!$(i))return;$(i).href=n?n[0]:'/n5-practice-test';$(i).textContent=txt});
 document.querySelectorAll('[data-cl]').forEach(x=>x.classList.toggle('ok',full(+x.dataset.cl)));
 document.querySelectorAll('[data-ls]').forEach(x=>{const p=lparts(+x.dataset.ls);x.classList.toggle('ok',p.every(v=>v));x.querySelectorAll('.lp i').forEach((e,i)=>e.classList.toggle('on',p[i]))});
 document.querySelectorAll('[data-cl],[data-ls]').forEach(x=>x.classList.toggle('now',!!n&&x.getAttribute('href')===n[0]))};

/* letters */
const padH=(k,i)=>`<div>${ink((k?KA:HI)[i],1)}</div><div><b>${RO[i]}</b><div class="row"><button class="go" data-say="${HI[i]}">Hear it</button><button data-re="${i}">Write again</button></div></div>`;
const lbox=(k,a,b)=>`<div class="lb" data-kt="${k?1:''}"><div class="pad dn">${padH(k,a)}</div><div class="kana">${(k?KA:HI).slice(a,b+1).map((x,j)=>x==='-'?'<span></span>':`<button data-k="${a+j}" aria-pressed="${!j}"><span lang="ja">${x}</span><small>${RO[a+j]}</small></button>`).join('')}</div></div>`;
if($('kbox'))$('kbox').innerHTML=lbox(+$('kbox').dataset.k,0,50);

/* quizzes: {p question, h hint, s spoken text, o [right, wrong…], w reason} */
const pairs=(A,a,b)=>A.slice(a,b+1).map((x,i)=>[x,RO[a+i]]).filter(x=>x[0]!=='-');
const two=A=>{const r=[];for(let i=0;i<A.length;i+=2)r.push([A[i],A[i+1]]);return r};
const lq=(P,n)=>pick(P,n).map(([k,r])=>({p:k,big:1,s:k,o:[r,...pick([...new Set(P.map(x=>x[1]))].filter(x=>x!==r),2)],w:`${k} is ${r}.`}));
const make=q=>{const h1=pairs(HI,0,24),h2=pairs(HI,25,50);if(q==='h1')return lq(h1,10);if(q==='h2')return lq(h2,10);if(q==='mk')return lq([...two(MARK).filter(x=>!'ぢづ'.includes(x[0])),...two(SMALL)],10);return lq(pairs(KA,0,50),10)};
const newQuiz=q=>{const Q=make(q);return {q,Q:Q.map(x=>({...x,ord:mix(x.o.length)})),line:Q.map((x,i)=>i),i:0,a:null,ok:0,seen:0}};

/* class player. P: c class, s step, z state of the step */
let P={v:3,c:0,s:0,z:{}};
const step=()=>CL[P.c-1].st[P.s];
const open=(s,go)=>{P.s=s;const x=step();P.z=x.y==='quiz'?{on:0}:{i:0,show:0};draw();if(go)$('step').scrollIntoView({block:'start',behavior:'smooth'})};
const tick2=()=>{const c=P.c,was=full(c);(mem.cl[c]=mem.cl[c]||[])[P.s]=1;mem.cl[c]=CL[c-1].st.map((x,i)=>mem.cl[c][i]?1:0);save();mark();store();if(!was&&full(c)&&window.gtag)gtag('event','class_complete',{class_number:c})};
const draw=()=>{const C=CL[P.c-1],n=C.st.length,end=P.s>=n,dn=C.st.filter((x,i)=>done(P.c,i)).length;
 $('cls').innerHTML=`<a class="btn" href="/classes" style="min-height:44px;padding:8px 16px">All classes</a> ${slowB()}<h1 style="font-size:clamp(28px,4.6vw,40px);margin:20px 0 16px">Class ${P.c} <span class="ht"><span class="tag">${C.t}</span>${C.sub?` <span class="tag">${C.sub}</span>`:''}</span></h1>
 <div class="dn"><div class="row" style="justify-content:space-between"><h2 class="h3" style="margin:0">Today’s class</h2><span class="soft">${n} steps · about ${mins(P.c)} min</span></div><ol class="sl">${C.st.map((x,i)=>`<li><button data-st="${i}" ${i===P.s?'aria-current="step"':''} class="${done(P.c,i)?'ok':''}"><i>${done(P.c,i)?'✓':i+1}</i><span>${x.n}<small>${x.y==='quiz'?make(x.q).length+' questions · 70% to pass':x.d}</small></span><small>${x.m} min</small></button></li>`).join('')}</ol></div>
 <div class="pb"><div><span>${end?'Class finished':`Step ${P.s+1} of ${n}: ${step().n}`}</span><span class="soft">${dn}/${n} done</span></div><i style="--p:${dn/n}"></i></div><div id="step"></div>`;body()};
const nextBtn=(l)=>`<div class="nx"><span></span><button class="go" data-next="1">${l||(P.s<CL[P.c-1].st.length-1?'Next step: '+CL[P.c-1].st[P.s+1].n.replace(/^[A-Z](?=[a-z])/,m=>m.toLowerCase()):'Finish the class')}</button></div>`;
const body=still=>{const C=CL[P.c-1],z=P.z;let h='';
 if(P.s>=C.st.length){const nx=CL[P.c];h=`<div class="ctr" style="padding:16px 0 24px"><div class="stamp">${full(P.c)?'合格':'また'}</div><h2 style="margin:10px 0 0">${full(P.c)?'Class '+P.c+' done':'Nearly there'}</h2><p>${full(P.c)?'You finished every step.':'One or more steps isn’t ticked yet. You can go back to it from the list above.'}</p></div><div class="up" style="margin-bottom:20px"><h3>Homework</h3><p style="margin:0">${C.hw}</p></div><div class="up"><h3>Next class</h3><p style="margin:0">${nx?nx.t+'.':'You know the letters. Now for lesson 1: '+LESSONS[0].t.toLowerCase()+'.'}</p></div><div class="nx"><a class="btn" href="/classes">All classes</a><a class="btn go" href="${nx?'/class-'+(P.c+1):'/lesson-1'}">${nx?'Start class '+(P.c+1):'Start lesson 1'}</a></div>`}
 else{const x=step(),y=x.y;h=`<p class="how soft">${HOW[y]}</p>`;
 if(y==='letters')h+=lbox(x.k,x.a,x.b)+nextBtn();
 if(y==='marks'){h+=`<p>${x.s?'A small ゃ, ゅ or ょ joins the letter before it, and the two are said as one sound.':'Two small strokes make the sound heavier: k turns into g, s into z, t into d and h into b. A small circle turns h into p.'}</p><div class="kana" ${x.s?'style="grid-template-columns:repeat(3,minmax(0,1fr))"':''}>${two(x.s?SMALL:MARK).map(([k,r])=>`<button data-say="${k}"><span lang="ja">${k}</span><small>${r}</small></button>`).join('')}</div>`+nextBtn()}
 if(y==='quiz'){if(!z.Q)h+=`<div class="up ctr" style="padding:34px 20px"><p class="ex">${make(x.q).length} questions</p><p>You need 70% to pass this step.</p><button class="go" data-qs="1">Start the quiz</button></div>`+(done(P.c,P.s)?nextBtn():'');
  else if(z.i<z.line.length){const q=z.Q[z.line[z.i]],again=z.i>=z.Q.length,sh=z.a!=null;h+=`<div class="up"><p class="soft">${again?'One you missed':`Question ${z.i+1} of ${z.Q.length}`}</p><div class="${q.big?'ctr':''}" style="margin-bottom:18px"><p class="${q.big?'huge':'ex'}" ${q.big?'lang="ja"':''}>${q.p}</p>${q.h?`<p class="soft">${q.h}</p>`:''}${q.s&&(!q.big||sh)?spk(q.s,q.big?'':'lg'):''}</div>${opts(q.o,q.ord,z.a,sh,0)}${sh?`<p class="why"><b>${z.a===0?'Right.':'Not this time.'}</b> ${q.w}</p><div class="nx"><span></span><button class="go" data-qn="1">${z.i<z.line.length-1?'Next question':'See my score'}</button></div>`:''}</div>`}
  else{const pc=Math.round(z.ok/z.Q.length*100),ps=pc>=70;h+=`<div class="up ctr" style="padding:30px 20px"><div class="stamp">${pc}%</div><h2 style="margin:10px 0 0">${ps?'Passed':'Not yet'}</h2><p>${z.ok} of ${z.Q.length} right the first time.${ps?'':' You need 70%. Look over the step before this one and try again.'}</p><button data-qs="1">Take it again</button></div>`+nextBtn(ps?'':'Go on anyway')}}
 }
 $('step').innerHTML=`<div class="${still?'still':''}">${h}</div>`};
const player2=(b,D)=>{const z=P.z,x=step();
 if(D.st)open(+D.st,1);
 else if(D.next){if(x.y!=='quiz')tick2();P.s++;if(P.s<CL[P.c-1].st.length)open(P.s,1);else{draw();$('step').scrollIntoView({block:'start',behavior:'smooth'})}}
 else if(D.qs){P.z=newQuiz(x.q);body()}
 else if(D.qn){z.i++;z.a=null;if(z.i>=z.line.length&&z.ok/z.Q.length>=.7){tick2();const k=P.z;draw();P.z=k}body()}
 else if(D.q){z.a=+D.o;const f=z.i<z.Q.length;if(z.a===0){if(f)z.ok++}else{z.line.push(z.line[z.i]);const k=z.Q[z.line[z.i]].k;if(k){mem.r=mem.r||{};mem.r[k]=[0,today(),stamp()];save()}}body(1)}};

/* 30-second class on the home page */
const CAT=`<svg viewBox="0 0 150 140" aria-hidden="true"><g class="tail"><path d="M112 118q28-4 22-34" fill="none" stroke="#e08a3c" stroke-width="11" stroke-linecap="round"/></g><path fill="#e08a3c" d="M40 130q-4-46 34-48 40 2 38 48z"/><path fill="#c9732a" d="M94 92q18 12 18 38H92z"/><path fill="#e08a3c" d="m40 24 20 14h28l20-14 2 38q-2 30-36 30T38 62z"/><path fill="#f7c9a0" d="m46 34 10 8-9 9zM102 34l-10 8 9 9z"/><path fill="#fff4e4" d="M58 70q16-12 32 0-2 18-16 18T58 70zM60 130q0-26 14-28 14 2 14 28z"/><g class="eye" fill="#2b3042"><ellipse cx="60" cy="58" rx="4.5" ry="6"/><ellipse cx="88" cy="58" rx="4.5" ry="6"/></g><path fill="#cf3a2b" d="M70 70h8l-4 5z"/><path d="M50 74H34M50 79l-15 4M98 74h16M98 79l15 4M74 75v4q-5 5-9 1M74 79q5 5 9 1" fill="none" stroke="#2b3042" stroke-width="2" stroke-linecap="round"/></svg>`;
const DOG=`<svg viewBox="0 0 150 140" aria-hidden="true"><g class="wag2"><path d="M110 108q22-6 20-26" fill="none" stroke="#f4ead9" stroke-width="13" stroke-linecap="round"/></g><path fill="#f4ead9" d="M40 130q-4-46 34-48 40 2 38 48z"/><path fill="#ddcdb2" d="M94 92q18 12 18 38H92z"/><path fill="#cf3a2b" d="M50 86q24 14 48 0v9q-24 13-48 0z"/><circle cx="74" cy="100" r="6" fill="#e9b949"/><path fill="#f4ead9" d="M42 50q0-28 32-28t32 28q0 40-32 40T42 50z"/><path fill="#8a5a3a" d="M50 26q-22-2-24 24 0 18 12 20 10-14 14-36zM98 26q22-2 24 24 0 18-12 20-10-14-14-36z"/><g class="eye" fill="#2b3042"><circle cx="60" cy="55" r="5"/><circle cx="88" cy="55" r="5"/></g><ellipse cx="74" cy="68" rx="7" ry="5" fill="#2b3042"/><path d="M74 73v5q-6 6-11 1M74 78q6 6 11 1" fill="none" stroke="#2b3042" stroke-width="2.2" stroke-linecap="round"/><path fill="#ec8a86" d="M70 81h9q0 9-4.500 9T70 81z"/></svg>`;
let M={s:0,c:0,d:0,a:null};
const mini=()=>{const p=(k,r,m,s,id)=>`<button data-mi="${id}">${s}<span lang="ja">${k}</span><small>${r}</small><span class="${M[id]?'m':'soft'}" style="font-size:17px">${M[id]?m:'Tap'}</span></button>`;
 const H=[`<h2 class="h3">Tap both animals</h2><p>Hear the word and see what it means.</p><div class="pics">${p('ねこ','neko','cat',CAT,'c')}${p('いぬ','inu','dog',DOG,'d')}</div>${M.c&&M.d?'<button class="go" data-ms="1" style="margin-top:20px;width:100%">Next</button>':''}`,
 `<h2 class="h3">Now make a sentence</h2><p>Add です (desu) and you can say what something is.</p><div class="ctr up"><div style="width:120px">${CAT}</div><p class="ex" lang="ja" style="font-size:30px">ねこです。</p><p class="soft">Neko desu.</p><p>It’s a cat.</p>${spk('ねこです。','lg')}</div><button class="go" data-ms="2" style="margin-top:20px;width:100%">Next</button>`,
 `<h2 class="h3">Your turn</h2><p>What do you say when you see this one?</p><div style="width:130px;margin:0 auto 14px">${DOG}</div><div class="opts">${[['ねこです。 (Neko desu)',0],['いぬです。 (Inu desu)',1]].map(([t,k])=>`<button data-ma="${k}" ${M.a!=null?'disabled':''} class="${M.a!=null?(k?'ok':M.a===k?'no':''):''}">${t}</button>`).join('')}</div>${M.a!=null?`<p class="why"><b>${M.a?'Right.':'That one means cat.'}</b> いぬです。 means “It’s a dog.” That’s how a class works.</p><a class="btn go" href="/class-1" style="width:100%">Start class 1</a>`:''}`];
 $('mini').innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="tag">30-second class</span><span class="soft" style="font-size:15px">Step ${M.s+1} of 3</span></div><div class="dots">${[0,1,2].map(i=>`<i class="${i<=M.s?'on':''}"></i>`).join('')}</div>${H[M.s]}`};

/* practice tests. mem.tb: test id → best score */
let T=null,tick;
const left=()=>Math.max(0,Math.ceil((T.end-Date.now())/1000)),fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const tb=()=>{mem.tb=mem.tb||{};if(mem.best!=null&&mem.tb['1']==null)mem.tb['1']=mem.best;return mem.tb};
const advice=(Q,secs,right)=>{const L=T.t.lv==='N4'?{Vocabulary:['/jlpt-n4-vocabulary','Go through the N4 word list'],Grammar:['/jlpt-n4','Go back over the N4 grammar'],Reading:['/n4','Read the texts in the lessons again'],Listening:['/n4','Play the conversations in the lessons']}:{Vocabulary:['/review','Do the daily review'],Grammar:['/classes','Go back over the grammar sections'],Reading:['/words','Look through the word list'],Listening:['/listening','Try the listening practice']},b=secs.filter(s=>right(s)/Q.filter(q=>q[0]===s).length<.7);return b.length?`<h2 class="h3" style="margin-top:24px">Work on this next</h2><ul class="ref">${b.map(s=>`<li><b>${s}</b><br><a href="${L[s][0]}">${L[s][1]}</a></li>`).join('')}</ul>`:'<p><b>No weak section this time.</b> Keep your words fresh with the <a href="/review">daily review</a>.</p>'};
const tcard=t=>{const b=tb()[t.id];return `<button class="tcard" data-test="${t.id}"><span><em>${t.s}</em><b>${t.t}</b><small>${t.q.length} questions, ${t.min} minutes</small></span><span class="pst">${b!=null?'Best '+b+'/'+t.q.length:'Start'}</span></button>`};
const mock=()=>{clearInterval(tick);const el=$('mock'),only=el.dataset.t;if($('about'))$('about').hidden=!!T&&!T.fin;
 if(!T){const L=TESTS.filter(t=>t.id!=='mock'),M=TESTS.find(t=>t.id===(only||'mock')),lv=M.lv||'N5';
  el.innerHTML=only?`<div class="band"><div class="nar"><h1>Full JLPT ${lv} mock exam</h1><p>${M.q.length} questions in ${M.min} minutes: vocabulary, grammar, reading and listening, ${lv==='N5'?'in the same proportions as':'in the style of'} the real paper. There’s no romaji. Use headphones for the listening part, and give yourself ${lv==='N5'?'a quiet hour and a half':'two quiet hours'}.</p>${tcard(M)}<p class="soft" style="margin-top:16px">${lv==='N5'?'Short on time? Try a <a href="/n5-practice-test">20-question test</a>.':'Not there yet? Go through the <a href="/n4">N4 lessons</a> first.'}</p></div></div>`
  :`<div class="band"><div class="nar"><h1>N5 practice tests</h1><p>Five short tests, from easy to exam level. They have no romaji, so do the lessons first. You’ll need sound for the last five questions of each.</p><div class="tl2">${L.map(tcard).join('')}</div><a class="stop tfull" href="/n5-mock-exam"><b>Full mock exam</b><span>${M.q.length} questions, ${M.min} minutes, the length of the real N5</span></a><p style="margin-top:22px">The real N5 is marked out of 180. You need 80 overall, with at least 38 of 120 in language and reading, and 19 of 60 in listening. <a href="https://www.jlpt.jp/e/">Check the format on the JLPT site</a>.</p></div></div>`;return}
 const Q=T.t.q,secs=[...new Set(Q.map(q=>q[0]))],right=s=>Q.filter((q,i)=>(!s||q[0]===s)&&T.a[i]===0).length;
 const qs=secs.map(s=>`<h2 style="margin-top:34px">${s}</h2>`+Q.map((q,i)=>q[0]!==s?'':`${q[4]&&Q[i-1][4]!==q[4]?`<p class="pass" lang="ja">${q[4]}</p>`:''}<div class="q"><p>${i+1}. ${q[1].replace(/＿＿/g,'<span class="bk"></span>').replace('★','<span class="bk">★</span>')}</p>${q[5]?`<button data-say="${q[5]}" style="margin-bottom:12px">Play audio</button>`:''}${opts(q[2],T.ord[i],T.a[i],T.fin,i)}${T.fin?`<p class="why">${T.a[i]==null?'Not answered. ':''}${q[3]}</p>`:''}</div>`).join('')).join('');
 el.innerHTML=T.fin?`<div class="band"><div class="nar"><p class="gno">${T.t.t}</p><h1>You got ${right()} of ${Q.length}</h1>${secs.map(s=>{const t=Q.filter(q=>q[0]===s).length,r=right(s);return `<div class="res"><span>${s}</span><i style="--w:${r/t*100}%"></i><b>${r}/${t}</b></div>`}).join('')}<p class="soft" style="margin-top:16px">Your best so far: ${tb()[T.t.id]} of ${Q.length}.${/mock/.test(T.t.id)?' The real exam scales its marks, so treat this as a guide and aim for 70% or more in every section.':''}</p><div class="row"><button class="go" data-share="1">Share my score</button><button id="redo">Take it again</button>${T.t.lv==='N4'?'<a class="btn" href="/n4">N4 lessons</a>':'<button data-tq="1">All tests</button>'}</div>${advice(Q,secs,right)}${qs}</div></div>`
 :`<div class="bar"><span id="ans"></span><span id="clock" role="timer"></span></div><div class="band" style="padding-top:8px"><div class="nar">${qs}<button class="go" id="fin" style="margin-top:20px">Finish and see my score</button></div></div>`;
 if(!T.fin){const up=()=>{$('ans').textContent=T.a.filter(x=>x!=null).length+' of '+Q.length+' answered';if(!left()){finish();return}$('clock').textContent=fmt(left())+' left'};up();if(!T.fin)tick=setInterval(up,1000)}};
const startT=t=>{T={t,a:[],ord:t.q.map(q=>mix(q[2].length)),end:Date.now()+t.min*6e4};mock();scrollTo(0,0)};
const finish=()=>{T.fin=true;mem.test=1;mark();const n=T.t.q.filter((q,i)=>T.a[i]===0).length,b=tb();b[T.t.id]=Math.max(b[T.t.id]||0,n);if(T.t.id==='1')mem.best=b['1'];save();if(window.gtag)gtag('event','test_complete',{test:T.t.id,score:n});mock();scrollTo(0,0)};

/* score card: a square picture to share */
const shareCard=async o=>{const c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d'),F='"Zen Maru Gothic",sans-serif';try{await Promise.all([document.fonts.load('900 60px "Zen Maru Gothic"'),document.fonts.load('900 60px "Zen Maru Gothic"','道')])}catch(e){}
 x.fillStyle='#a9794a';x.fillRect(0,0,1080,1080);x.fillStyle='#235343';x.fillRect(24,24,1032,1032);
 const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};const lg=new Image();lg.src='/logo.svg';try{await lg.decode();x.drawImage(lg,80,80,426,108)}catch(e){}x.textAlign='left';x.fillStyle='#fff';
 x.font='700 46px '+F;x.fillStyle='#f3dc82';x.fillText(o.top,80,320);x.fillStyle='#fff';let z=250;do{x.font='800 '+z+'px '+F;z-=10}while(x.measureText(o.big).width>920);x.fillText(o.big,72,550);x.font='700 46px '+F;x.fillText(o.sub,80,640);
 (o.bars||[]).forEach(([n,p],i)=>{const y=720+i*56;x.font='600 32px '+F;x.fillStyle='#dcebe3';x.fillText(n,80,y+22);x.fillStyle='#ffffff33';rr(330,y,670,24,12);if(p){x.fillStyle='#f3dc82';rr(330,y,Math.max(24,670*p),24,12)}});
 x.fillStyle='#fff';x.font='800 40px '+F;x.fillText('Try it free: skilldojojp.com',80,1005);
 const b=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([b],'skilldojo-score.png',{type:'image/png'}),text=o.text+' '+location.origin+o.url;
 if(window.gtag)gtag('event','share',{method:'score_card'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text})}catch(e){}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='skilldojo-score.png';a.click();try{await navigator.clipboard.writeText(text)}catch(e){}toast('Picture saved. Your text and link are copied, ready to paste.')};
const shareNow=()=>{if(T&&T.fin){const Q=T.t.q,n=Q.filter((q,i)=>T.a[i]===0).length;shareCard({top:'JLPT '+(T.t.lv||'N5')+': '+T.t.t.toLowerCase(),big:n+'/'+Q.length,sub:'Can you beat my score?',bars:[...new Set(Q.map(q=>q[0]))].map(s=>[s,Q.filter((q,i)=>q[0]===s&&T.a[i]===0).length/Q.filter(q=>q[0]===s).length]),text:`I got ${n} of ${Q.length} on a JLPT ${T.t.lv||'N5'} practice test. Can you beat it?`,url:T.t.lv==='N4'?'/n4-mock-exam':T.t.id==='mock'?'/n5-mock-exam':'/n5-practice-test'})}
 else if($('dash')){const [w,p,bars]=JSON.parse($('dash').dataset.s||'[0,0,[]]');shareCard({top:'My Japanese so far',big:w+(w===1?' word':' words'),sub:p+'% of the N5 course done',bars,text:`I’ve started ${w} Japanese words and finished ${p}% of the free N5 course on SkillDojo.`,url:'/'})}
 else if($('les')){const n=+$('les').dataset.n,L=LESSONS[n-1];shareCard({top:'I finished lesson '+n,big:LS(n)[2]+'%',sub:L.t,text:`I just finished lesson ${n} of the free Japanese course on SkillDojo.`,url:'/lesson-'+n})}};

/* where should I start? One question per stage, from easy to hard. The first miss is where you begin. */
const START=[['How do you say this letter?','き',['ki','sa','ma','chi'],0],['How do you say this letter?','ほ',['ho','ha','ma','nu'],1],['How do you say this?','ぎゃ',['gya','kya','gi','ja'],2],['What does this word say?','コーヒー',['coffee','cake','copy','cola'],3],
 ['Which sentence means “Mina is a student too”?','',['ミナさんも学生です。','ミナさんは学生ですか。','ミナさんの学生です。','ミナさんは学生じゃありません。'],4],['Which means “How much is this umbrella?”','',['この傘はいくらですか。','これ傘はどこですか。','この傘はだれのですか。','傘のこれはいくらですか。'],5],['“I didn’t study yesterday.”','昨日、（　）。',['勉強しませんでした','勉強しません','勉強しました','勉強します'],7],
 ['“I drink tea at the shop.”','店（　）お茶（　）飲みます。',['で・を','に・が','へ・を','を・で'],9],['Which is right?','この町は（　）町です。',['静かな','静か','静かい','静かの'],11],['“There’s a cat under the chair.”','いすの下に猫が（　）。',['います','あります','です','いません'],13],['“Two coffees, please.”','コーヒーを（　）ください。',['二つ','二人','二枚','二台'],14],['“Please wait.”','（　）ください。',['待って','待ちます','待つ','待ち'],17],
 ['“I have to take my medicine.”','薬を（　）なりません。',['飲まなければ','飲んでは','飲まない','飲むこと'],20],['“I’ve been to Japan.”','日本へ（　）ことがあります。',['行った','行く','行って','行きます'],22],['“This is the cake my mother made.”','これは母が（　）ケーキです。',['作った','作りました','作って','作ったの'],25],['“I’ll buy it if it’s cheap.”','（　）、買います。',['安かったら','安いたら','安くても','安いだったら'],28]];
let Z=null;const place=()=>{const el=$('start');
 if(!Z){el.innerHTML=`<div class="up ctr"><h2 class="h3">Up to ${START.length} quick questions</h2><p>Answer until something is new to you. If you don’t know, say so, because guessing puts you in the wrong place.</p><button class="go wide" data-z="go">Find my level</button><p class="soft"><a href="/class-1">I’m a complete beginner</a></p></div>`;return}
 if(Z.to!=null){const k=Z.to,c=CL.length,all=k>=c+LESSONS.length,u=all?'/n5-practice-test':k<c?'/class-'+(k+1):'/lesson-'+(k-c+1),n=all?'N5 practice tests':k<c?'Class '+(k+1)+': '+CL[k].t:'Lesson '+(k-c+1)+': '+LESSONS[k-c].t;
  el.innerHTML=`<div class="up ctr"><div class="stamp">${Z.i}/${START.length}</div><h2 style="margin:12px 0 0">Start here</h2><p class="ex">${n}</p><p class="soft">${k===0?'You’re at the very beginning, and that’s a fine place to be.':all?'You know the basics. A test will show what’s still weak.':'You can skip what comes before. It stays open if you want to check it.'}</p><a class="btn go wide" href="${u}">${all?'Take a test':'Start'}</a><button data-z="go">Do the quiz again</button></div>`;return}
 const q=START[Z.i];el.innerHTML=`<div class="dots" style="grid-template-columns:repeat(${START.length},1fr)">${START.map((_,i)=>`<i class="${i<=Z.i?'on':''}"></i>`).join('')}</div><div class="up"><p class="gno">Question ${Z.i+1}</p><p class="ex">${q[0]}</p>${q[1]?`<p class="${Z.i<4?'huge ctr':'ja'}" lang="ja">${q[1]}</p>`:''}<div class="opts">${Z.ord.map(k=>`<button data-z="${k}" ${/[ぁ-ん]/.test(q[2][k])?'lang="ja"':''}>${q[2][k]}</button>`).join('')}<button data-z="no" class="soft">I don’t know this yet</button></div></div>`};
const zTap=v=>{if(v==='go')Z={i:0,ord:mix(4)};else if(v==='0'){Z.i++;if(Z.i>=START.length)Z.to=CL.length+LESSONS.length;else Z.ord=mix(4)}else Z.to=START[Z.i][3];if(Z.to!=null){mem.from=Z.to;save();if(window.gtag)gtag('event','placement',{level:Z.to})}place();scrollTo(0,0)};

/* daily reminder, through the phone's own calendar */
const remind=()=>{const h=mem.rh||20,p=n=>String(n).padStart(2,'0'),d=iso(new Date()).replace(/-/g,''),t=h<12?h+' a.m.':(h===12?12:h-12)+' p.m.';return `<div class="dn" id="rem"><h2 class="h3">Daily reminder</h2><p>Your phone’s calendar can remind you every day, so your streak doesn’t break.</p><label>Remind me at <select id="rh">${Array.from({length:18},(_,i)=>i+6).map(x=>`<option value="${x}" ${x===h?'selected':''}>${x<12?x+' a.m.':(x===12?12:x-12)+' p.m.'}</option>`).join('')}</select></label><div class="row" style="margin-top:14px"><a class="btn go" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Japanese: 8 words are waiting')}&dates=${d}T${p(h)}0000/${d}T${p(h)}1000&recur=${encodeURIComponent('RRULE:FREQ=DAILY')}&details=${encodeURIComponent('https://www.skilldojojp.com/review')}">Google Calendar</a><a class="btn" href="/remind/${h}.ics">iPhone or other calendar</a></div></div>`};

/* words, kanji */
if($('kj'))document.querySelectorAll('#kj [data-ink]').forEach(b=>b.innerHTML=ink(b.dataset.ink));
const ALL=(()=>{const M=Object.fromEntries(MORE.map(w=>[w[0],w])),o=[],seen={};[...LESSONS.flatMap(l=>l.words).map(w=>M[w[0]]||w),...MORE].forEach(w=>{if(!seen[w[0]]){seen[w[0]]=1;o.push(w)}});return o})(),sense=w=>w[3].replace(/ \(polite\)/,'');let hid=false;
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC');
const vocab=()=>{const f=plain($('find').value.trim()),r=ALL.filter(w=>!f||w.some(x=>plain(x).includes(f)));$('count').textContent=r.length?r.length+(r.length===1?' word':' words'):'No match. Try another spelling.';$('vocab').innerHTML=r.map(w=>`<div class="w"><div><strong lang="ja">${w[0]}</strong><small>${w[1]===w[0]?'':w[1]+' · '}${w[2]}</small>${hid?'<span class="soft">…</span>':w[3]}${hid?'':tipD(w[0])}</div>${spk(w[0]==='何'?'なに':w[0])}</div>`).join('')};
if($('find')){$('find').oninput=vocab;$('hide').onclick=()=>{hid=!hid;$('hide').setAttribute('aria-pressed',hid);$('hide').textContent=hid?'Show meanings':'Hide meanings';vocab()};vocab()}


/* daily review. mem.r: word → [box, day it is due]. Each right answer moves a word up a box and pushes it further away. */
const GAP=[1,2,4,8,16,35],NEW=8,key=w=>w[0],wsay=w=>w[0]==='何'?'なに':w[0];let R=null;
const W4=typeof N4W==='undefined'?[]:N4W,RW=[...ALL,...W4],ro=w=>[w[0]!==w[1]?w[1]:'',w[2]].filter(x=>x).join(' · ');
const seen=()=>ALL.filter(w=>(mem.r||{})[w[0]]).length,known=()=>Object.values(mem.r||{}).filter(x=>x[0]>=3).length;
const nextExam=()=>{const n=new Date();for(let y=n.getFullYear();;y++)for(const m of[6,11]){const d=new Date(y,m,1);d.setDate(1+(7-d.getDay())%7);if(d>n)return d}};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const nice=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const card=(w,t)=>{const b=(mem.r[key(w)]||[0])[0],ka=w[0]!==w[1];t=t||(b===0?'mean':b===1?'hear':b===2&&ka?'read':'word');
 const col={mean:3,hear:3,read:1,word:0}[t],pool=(W4.includes(w)?W4:ALL).filter(x=>x!==w&&x[col]!==w[col]&&sense(x)!==sense(w)),same=pool.filter(x=>x[4]&&x[4]===w[4]);
 const o=[w[col]];for(const x of pick(same.length>=3?same:pool,60)){if(!o.includes(x[col]))o.push(x[col]);if(o.length===4)break}
 return {w,t,o,ord:mix(o.length)}};
const plan=extra=>{mem.r=mem.r||{};const t=today(),nw=mem.nw&&mem.nw[0]===t?mem.nw[1]:0,due=RW.filter(w=>mem.r[key(w)]&&mem.r[key(w)][1]<=t).slice(0,30),fresh=ALL.filter(w=>!mem.r[key(w)]).slice(0,extra||(mem.lv===4?0:Math.max(0,NEW-nw))),Q=due.map(w=>({w}));
 for(let i=0;i<fresh.length;i+=4){const g=fresh.slice(i,i+4);g.forEach(w=>Q.push({w,intro:1}));mix(g.length).forEach(k=>Q.push({w:g[k]}))}return Q};
const rev=()=>{const el=$('rev');mem.r=mem.r||{};el.previousElementSibling.hidden=el.previousElementSibling.previousElementSibling.hidden=!!R;
 if(!R){const Q=plan(),u=dueN(),f=Q.filter(q=>q.intro).length,k=streak(),D=new Set(mem.days||[]),t=today(),ex=mem.exam&&new Date(mem.exam+'T00:00'),left=ex?Math.ceil((ex-new Date())/864e5):0,rest=ALL.length-seen();
  el.innerHTML=`<div class="two rv"><div class="up ctr"><p class="huge" style="font-size:52px;margin:0">${Q.length?u+f:'✓'}</p><h2 class="h3">${Q.length?'words for today':'Done for today'}</h2><p class="soft">${Q.length?[u?u+' to review':'',f?f+' new':''].filter(Boolean).join(', ')+'. About '+Math.max(2,Math.ceil((u+f*2.5)/6))+' minutes.':rest?'Come back tomorrow, or learn a few more now.':'You’ve met every word on the list.'}</p>${Q.length?'<button class="go" data-rs="1" style="width:100%">Start</button>':rest?'<button data-rs="8" style="width:100%">Learn 8 more</button>':''}</div>
  <div><div class="dn"><div class="row" style="justify-content:space-between"><h2 class="h3" style="margin:0">${k?k+'-day streak':'Start a streak today'}</h2>${slowB()}</div><div class="wk" aria-label="Last seven days">${[6,5,4,3,2,1,0].map(n=>`<span class="${D.has(t-n)?'on':''}">${'SMTWTFS'[new Date(Date.now()-n*864e5).getDay()]}</span>`).join('')}</div><p class="soft" style="margin:0">${seen()} of ${ALL.length} N5 words started${mem.n4?' and '+W4.filter(w=>mem.r[w[0]]).length+' N4 words':''}, ${known()} known well. <a href="/account">See all my progress</a></p></div>
  ${remind().replace('class="dn"','class="dn" style="margin-top:20px"')}<div class="dn" style="margin-top:20px"><h2 class="h3">${ex&&left>0?left+(left===1?' day':' days')+' to your exam':'When is your exam?'}</h2>${ex&&left>0?`<p class="soft">${nice(ex)}. ${rest?`At 8 new words a day, you’ll have met this whole list by ${nice(new Date(Date.now()+Math.ceil(rest/NEW)*864e5))}.`:'You’ve met the whole list, so keep reviewing.'}</p>`:`<p class="soft">The JLPT is usually on the first Sunday of July and December. Check the date with your test centre.</p><button data-ex="${iso(nextExam())}">Use ${nice(nextExam())}</button>`}<label class="soft" style="display:block;margin-top:12px">${ex&&left>0?'Change the date':'Or choose another date'} <input type="date" id="exd" value="${mem.exam||''}" min="${iso(new Date())}"></label></div></div></div>`;return}
 if(R.i>=R.Q.length){el.innerHTML=`<div class="up ctr" style="padding:34px 20px"><div class="stamp">合格</div><h2 style="margin:12px 0 0">Finished for today</h2><p>${R.n?`${R.ok} of ${R.n} right the first time. `:''}${streak()}-day streak.</p><p class="soft">Words you know well come back later. Words you missed come back tomorrow.</p><div class="row" style="justify-content:center"><a class="btn go" href="/listening">Listening practice</a><button data-rh="1">Back to my review</button></div></div>`;return}
 const q=R.Q[R.i],w=q.w,ka=w[0]!==w[1],bar=`<div class="pb"><div><span>${q.intro?'New word':q.again?'One you missed':'Review'}</span><span class="soft">${R.i+1} of ${R.Q.length}</span></div><i style="--p:${R.i/R.Q.length}"></i></div>`;
 if(q.intro){el.innerHTML=bar+`<div class="up ctr"><p class="huge" lang="ja" style="font-size:clamp(40px,11vw,66px)">${w[0]}</p><p class="soft">${ro(w)}</p><p class="ex">${w[3]}</p>${spk(wsay(w),'lg')}${tip(w[0])}<button class="go" data-rn="1" style="width:100%;margin-top:18px">Next</button></div><p style="margin-top:14px;text-align:center">${slowB()}</p>`;return}
 if(!q.c)q.c=card(w,q.again);const c=q.c,sh=q.a!=null,ja=c.t==='read'||c.t==='word';
 el.innerHTML=bar+`<div class="up"><div class="ctr" style="margin-bottom:18px"><p class="soft">${{mean:'What does it mean?',hear:'Listen. What does it mean?',read:'How do you read it?',word:'Which word is it?'}[c.t]}</p>${c.t==='hear'&&!sh?'':c.t==='word'?`<p class="ex">${w[3]}</p>`:`<p class="huge" lang="ja" style="font-size:clamp(36px,10vw,60px)">${w[0]}</p>`}${sh?`<p class="soft">${ro(w)}</p>`:c.t==='mean'&&ka?`<p class="soft">${w[1]}</p>`:''}${sh||c.t==='hear'||c.t==='mean'?spk(wsay(w),'lg'):''}</div><div ${ja?'lang="ja"':''}>${opts(c.o,c.ord,q.a,sh,0)}</div>${sh?`<p class="why"><b>${q.a===0?'Right.':'Not this time.'}</b> <span lang="ja">${w[0]}</span> means “${w[3]}”.</p>${q.a!==0?tip(w[0]):''}<div class="nx"><span></span><button class="go" data-rn="1">Next</button></div>`:''}</div>`};
const auto=()=>{const q=R&&R.Q[R.i];if(q&&(q.intro||(q.c&&(q.c.t==='hear'||q.c.t==='mean'))))say(wsay(q.w))};
const revTap=(b,D)=>{const t=today();
 if(D.rs){R={Q:plan(+D.rs>1?+D.rs:0),i:0,ok:0,n:0};rev();auto();scrollTo(0,0)}
 else if(D.rh){R=null;rev()}
 else if(D.ex){mem.exam=D.ex;save();rev()}
 else if(D.rn){const q=R.Q[R.i];if(q.intro){mem.r[key(q.w)]=[0,t,stamp()];mem.nw=mem.nw&&mem.nw[0]===t?[t,mem.nw[1]+1]:[t,1];save()}R.i++;if(R.i>=R.Q.length&&window.gtag)gtag('event','review_complete',{words:R.n});rev();auto()}
 else if(D.q&&R){const q=R.Q[R.i],k=key(q.w),x=mem.r[k]||[0,t];q.a=+D.o;mark();
  if(q.a===0){if(q.again)mem.r[k]=[0,t+1,stamp()];else{R.ok++;mem.r[k]=[Math.min(x[0]+1,5),t+GAP[Math.min(x[0],5)],stamp()]}}else{mem.r[k]=[0,t,stamp()];R.Q.push({w:q.w,again:q.c.t})}
  if(!q.again)R.n++;save();rev();say(wsay(q.w))}};

/* lessons: a cover page, then one section at a time as a deck of cards */
let E=null;
const LT=['Vocabulary','Grammar','Practice'];LT.k='Kanji';
/* kanji is an extra section: mem.kj holds the best score, so lessons finished earlier stay finished */
const ORD=[0,'k',1,2],kjd=n=>((mem.kj||{})[n]||0)>=70,sdone=(n,t)=>t==='k'?kjd(n):lparts(n)[t],kword=w=>REC[w[0]]?w[0]:w[1];
const blocks=(ex,small)=>`<div class="bl${small?' sm':''}" lang="ja">${ex.split('/').map(x=>{const [a,b,c]=x.split(' ');return `<span class="b-${a}"><b>${b}</b><small>${c.replace(/~/g,' ')}</small></span>`}).join('')}</div>`;
const jp=ex=>{const a=ex.split('/').map(x=>x.split(' ')),t=/^(今|今日|毎日|昨日|明日|来週|日曜日)$/;return a.map((x,i)=>x[1]+(i===0&&t.test(x[1])&&a[1]&&a[1][0]!=='p'?'、':'')).join('').replace(/([^？])$/,'$1。')};
const chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};
const face=w=>{const a=(tipOf(w[0])||['','',''])[2].split(' ').map(x=>x.split(':')[0]);return w[0]==='三'?'keycap-3':a[a.length-1]};
const deck=(n,t)=>{const L=LESSONS[n-1],o=[];
 if(t===0){chunk(L.words,L.words.length%4===1?3:4).forEach(g=>{g.forEach(w=>o.push({y:'w',w}));pick(g,2).forEach((w,i)=>{const rest=pick(L.words.filter(x=>x!==w),3);o.push(i?{y:'q',ask:'What does this mean?',big:w[1],say:wsay(w),o:[w[3],...rest.map(x=>x[3])],why:`${w[1]} (${w[2]}) means “${w[3]}”.`,k:w[0],tip:w[0]}:{y:'q',ask:'Listen, then tap the right picture.',say:wsay(w),auto:1,pics:[w,...rest].map(face),o:[w,...rest].map(x=>x[3]),why:`${w[1]} (${w[2]}) means “${w[3]}”.`,k:w[0],tip:w[0]})})});
  chunk(mix(L.words.length).map(i=>L.words[i]),6).forEach(g=>{if(g.length<4)g=[...g,...pick(L.words.filter(x=>!g.includes(x)),5-g.length)];o.push({y:'m',g:g.slice(0,6)})})}
 if(t==='k'){const K=L.kj,Q=[],all=K.map(x=>x.m);
  chunk(K,2).forEach(g=>{g.forEach(k=>o.push({y:'k',k}));g.forEach(k=>o.push({y:'q',ask:'What does this kanji mean?',big:k.k,o:[k.m,...all.filter(m=>m!==k.m)],why:`${k.k} means “${k.m}”. ${k.t}`}))});
  K.forEach(k=>{const w=k.w[0];Q.push({y:'q',n5:'Reading kanji',ja:`<u>${w[0]}</u><br><span class="soft">${w[3]}. How do you read it?</span>`,o:[w[1],...k.wr],why:`${w[0]} is ${w[1]} (${w[2]}), “${w[3]}”.`,ds:kword(w)},{y:'q',n5:'Choosing the kanji',ja:`<u>${w[1]}</u><br><span class="soft">${w[3]}. Which spelling is right?</span>`,o:[w[0],...k.lk.map(c=>w[0].replace(k.k,c))],why:`${w[1]} is written ${w[0]}. ${k.t}`,ds:kword(w)})});
  mix(8).forEach((x,i)=>o.push({...Q[x],ask:'JLPT N5 style · '+(i+1)+' of 8',pt:1,jo:1}))}
 if(t===1)L.gram.forEach((g,i)=>{o.push({y:'g',g,i:0,no:i+1});o.push({y:'q',ask:'Fill the gap.',ja:g.gap[0],h:g.gap[1],o:g.gap[2],why:g.gap[3],full:(g.ex.find(x=>g.gap[0].replace('（　）',g.gap[2][0].split(' (')[0]).replace(/、/g,'').endsWith(jp(x[0]).replace(/、/g,'')))||[0])[0]})});
 if(t===2){o.push({y:'t'});o.push({y:'q',ask:'About the conversation',big2:L.tq[0],o:L.tq[1],why:L.tq[2],pt:1});
  L.order.forEach(x=>o.push({y:'o',x,got:[],ord:mix(x[1].length),pt:1}));
  const S=pick(L.gram.map(g=>g.ex[Math.floor(Math.random()*g.ex.length)]),4);S.slice(0,2).forEach(x=>o.push({y:'q',ask:'Listen. What does it mean?',say:jp(x[0]),auto:1,o:[x[1],...S.filter(z=>z!==x).slice(0,2).map(z=>z[1])],why:'',full:x[0],pt:1}));
  L.say.forEach(x=>o.push({y:'s',x}));
  L.n5.forEach((x,i)=>o.push({y:'q',n5:x[0],ask:'JLPT N5 style · '+(i+1)+' of '+L.n5.length,ja:x[1],o:x[2],why:x[3],pt:1,jo:1}))}
 return o};
const lesson=()=>{const el=$('les'),n=+el.dataset.n,L=LESSONS[n-1],p=lparts(n);
 $('lhero').hidden=!!E;document.body.classList.toggle('playing',!!E);
 if(!E){const cur=ORD.find(t=>!sdone(n,t)),PT={0:['語','Meet '+L.words.length+' words with pictures and memory tricks, then play two games.','8 min'],k:['字','Four kanji: '+L.kj.map(x=>x.k).join(' ')+'. See how to write them, then read them in words.','5 min'],1:['文','Four patterns in coloured blocks. Tap to change each sentence.','8 min'],2:['話','A conversation, sentence building, speaking and '+L.n5.length+' N5-style questions.','10 min']};el.innerHTML=`<ol class="parts">${ORD.map((t,i)=>{const x=PT[t],ok=sdone(n,t);return `<li><button data-lt="${t}" class="${ok?'ok':cur===t?'now':''}"><i lang="ja" aria-hidden="true">${x[0]}</i><span><em>${i+1}. ${LT[t]}</em><small>${x[1]}</small></span><span class="pst">${ok?(t===2?LS(n)[2]+'%':t==='k'?mem.kj[n]+'%':'✓'):cur===t?'Start':x[2]}</span></button></li>`}).join('')}</ol><div class="trick"><b>Before you start</b><p>${L.start}</p></div>${p.every(x=>x)?`<div class="up ctr" style="margin-top:22px"><div class="stamp">合格</div><h2 style="margin:10px 0 0">Lesson ${n} done</h2><a class="btn go" href="${n<LESSONS.length?'/lesson-'+(n+1):'/n5-practice-test'}">${n<LESSONS.length?'Start lesson '+(n+1):'Take the N5 practice test'}</a></div>`:''}`;return}
 const D=E.d,c=D[E.i],top=`<div class="ltop"><button class="lx" data-lq="1" aria-label="Back to the lesson">✕</button><div><span>${LT[E.t]}</span><i style="--p:${E.i/D.length}"></i></div>${slowB()}</div>`;
 if(!c){const last=E.t===2||E.t==='k',pc=last?Math.round(E.ok/E.n*100):100,ps=pc>=70,nt=ORD.find(t=>!sdone(n,t));
  el.innerHTML=top+`<div class="up ctr fin"><div class="stamp">${last?pc+'%':'✓'}</div><h2 style="margin:12px 0 0">${last?(ps?'You passed':'Nearly there'):LT[E.t]+' done'}</h2><p>${last?`${E.ok} of ${E.n} right the first time.${ps?'':' You need 70%. Look over the '+(E.t==='k'?'kanji':'grammar')+' and try again.'}`:E.t?'Now use the patterns in real sentences.':L.words.length+' words are now in your daily review.'} ${streak()}-day streak.</p>${last&&!ps?`<button class="go" data-lt="${E.t}" style="width:100%">Try again</button>`:nt!=null?`<button class="go" data-lt="${nt}" style="width:100%">Next: ${LT[nt]}</button>`:`<a class="btn go" style="width:100%" href="${n<LESSONS.length?'/lesson-'+(n+1):'/n5-practice-test'}">${n<LESSONS.length?'Lesson '+(n+1)+': '+LESSONS[n].t:'N5 practice test'}</a>`}${E.t===2&&ps?'<button data-share="1">Share your result</button>':''}<a class="btn" href="/account">See my progress</a><button data-lq="1">Back to lesson ${n}</button><p class="soft"><a href="/review#rem">Set a daily reminder</a></p></div>`;return}
 let h='';const next=(l,x)=>`<button class="go wide" data-ln="1" ${x||''}>${l||'Next'}</button>`;
 if(c.y==='w'){const w=c.w,e=L.ex[L.words.indexOf(w)];h=`<div class="up ctr wcard">${scene(tipOf(w[0])[2])}<p class="huge" lang="ja">${w[1]}</p><p class="soft">${w[2]}${w[0]!==w[1]?` · <span lang="ja">${w[0]}</span>`:''}</p><p class="ex">${w[3]}</p><div class="trick"><b>Trick</b><p>${tipOf(w[0])[1].replace(/\*([^*]+)\*/g,'<b>$1</b>')}</p></div><button class="say2" data-say="${e[0]}"><span class="pi">▶</span><span><b lang="ja">${e[0]}</b><small>${e[1]}<br>${e[2]}</small></span></button><div class="mrow">${spk(wsay(w),'lg')}${next()}</div></div>`}
 if(c.y==='k'){const k=c.k;h=`<div class="up kcard"><p class="gno">New kanji</p><div class="kbig"><button class="dk" data-ink="${k.k}" data-mute="1" aria-label="Watch ${k.k} being written again">${ink(k.k,1)}</button><div><p class="ex">${k.m}</p><p class="soft" lang="ja">${[k.ku,k.on].filter(x=>x!=='–').join('<br>')}</p><p class="soft">${SK[k.k].length} ${SK[k.k].length===1?'stroke':'strokes'}. Tap to watch again.</p></div></div><div class="trick"><b>Picture</b><p>${k.t}</p></div>${k.w.map(w=>`<button class="say2" data-say="${kword(w)}"><span class="pi">▶</span><span><b lang="ja">${w[0]}</b><small>${w[1]} · ${w[2]}<br>${w[3]}</small></span></button>`).join('')}${next()}</div>`}
 if(c.y==='g'){const g=c.g,x=g.ex[c.i];h=`<div class="up gcard"><p class="gno">Pattern ${c.no} of 4</p><h2 lang="ja">${g.n}</h2><p class="soft" style="margin-top:-6px">${g.r}</p><p>${g.rule}</p><div class="play">${blocks(x[0])}<p class="ex">${x[1]}</p>${spk(jp(x[0]),'lg')}<p class="lgd"><span class="b-t">Topic</span><span class="b-p">Particle</span><span class="b-n">Word</span><span class="b-v">Ending</span></p></div><p class="swl">Tap to change the sentence</p><div class="sw">${g.ex.map((y,i)=>`<button data-lw="${i}" aria-pressed="${i===c.i}">${y[1]}</button>`).join('')}</div><div class="trick"><b>Trick</b><p>${g.trick}</p></div><div class="exam"><b>N5 exam tip</b><p>${g.exam}</p></div>${next('Try it')}</div>`}
 if(c.y==='q'){const sh=c.a!=null;h=`<div class="up qcard${c.n5?' n5':''}"><p class="gno">${c.again?'One you missed':c.ask}</p>${c.n5?`<p class="soft" style="margin:-4px 0 8px">${c.n5}</p>`:''}${c.big?`<p class="huge ctr" lang="ja">${c.big}</p>`:''}${c.big2?`<p class="ex">${c.big2}</p>`:''}${c.ja?`<p class="ja" lang="ja">${c.n5?c.ja.replace(/＿＿/g,'<span class="bk"></span>').replace('★','<span class="bk">★</span>'):sh?c.ja.replace('（　）',`<mark>${c.o[0].split(' (')[0]}</mark>`):c.ja}</p>`:''}${c.h?`<p class="soft">${c.h}</p>`:''}${c.say?`<div class="ctr" style="margin:6px 0 16px">${spk(c.say,'lg')}</div>`:''}${c.pics?`<div class="pq">${c.ord.map(k=>`<button data-q="0" data-o="${k}" class="${sh?(k===0?'ok':c.a===k?'no':''):''}" ${sh?'disabled':''}><img src="/pics/${c.pics[k]}.svg" alt=""><span>${c.o[k]}</span></button>`).join('')}</div>`:`<div ${c.jo?'lang="ja"':''}>${opts(c.o,c.ord,c.a,sh,0)}</div>`}${sh?`<div class="fb ${c.a===0?'good':'bad'}"><b>${c.a===0?pick(['Right','Yes','Exactly','Got it'],1)[0]+'.':'Not this time.'}</b> ${c.why}${c.full?blocks(c.full,1):''}${c.a&&c.tip?`<p style="margin:8px 0 0">${tipOf(c.tip)[1].replace(/\*([^*]+)\*/g,'<b>$1</b>')}</p>`:''}</div>${next()}`:''}</div>`}
 if(c.y==='m'){c.l=c.l||mix(c.g.length);c.r=c.r||mix(c.g.length);c.f=c.f||[];const b=(k,sd)=>`<button data-lm="${sd}${k}" class="${c.f.includes(k)?'hit':c.s===sd+k?'sel':c.x&&c.x.includes(sd+k)?'miss':''}" ${c.f.includes(k)?'disabled':''}>${sd==='l'?`<span lang="ja">${c.g[k][1]}</span>`:c.g[k][3]}</button>`,all=c.f.length===c.g.length;h=`<div class="up"><p class="gno">Matching game</p><p>Tap a word, then its meaning.</p><div class="mt">${c.l.map((k,i)=>b(k,'l')+b(c.r[i],'r')).join('')}</div>${all?`<div class="fb good"><b>All matched.</b> ${c.bad?c.bad+(c.bad===1?' miss':' misses')+' on the way.':'No mistakes.'}</div>${next()}`:''}</div>`}
 if(c.y==='t')h=`<div class="up"><p class="gno">Conversation</p><p>Listen once with your eyes closed. Then tap a line to hear it, and tap the English to check it.</p><button class="go wide" data-say="${L.talk.map(t=>t[0]).join('')}" style="margin:0 0 20px">Play the conversation</button><div class="chat">${L.talk.map((t,i)=>`<div class="${i%2?'me':''}"><button data-say="${t[0]}"><b lang="ja">${t[0]}</b><small>${t[1]}</small></button><details><summary>English</summary>${t[2]}</details></div>`).join('')}</div>${next('Answer a question')}</div>`;
 if(c.y==='o'){const T=c.x[1],F=c.got.length===T.length,str=c.got.map(g=>T[g][0]).join(''),ok=F&&(str===T.map(a=>a[0]).join('')||(c.x[2]||[]).includes(str)),bt=(g,k)=>`<button data-${k}="${g}" ${ok?'disabled':''}><span lang="ja">${T[g][0]}</span><small>${T[g][1]}</small></button>`;h=`<div class="up"><p class="gno">Build the sentence</p><p class="ex">${c.x[0]}</p><div class="tiles slot dn">${c.got.map(g=>bt(g,'un')).join('')||'<span class="soft">Tap the first word below</span>'}</div>${F?`<div class="fb ${ok?'good':'bad'}"><b>${ok?'Right.':'Not in that order.'}</b> ${ok?'Say it aloud with the recording.':'Tap a word to take it back.'}</div>${ok?`<div class="mrow">${spk(T.map(a=>a[0]).join(''),'lg')}${next()}</div>`:''}`:`<div class="tiles">${c.ord.filter(g=>!c.got.includes(g)).map(g=>bt(g,'tl')).join('')}</div>`}</div>`}
 if(c.y==='s')h=`<div class="up"><p class="gno">Say it aloud</p><p class="ex">${c.x[0]}</p>${c.show?`<div class="play"><p class="ja" lang="ja" style="margin:0">${c.x[1]}</p><p class="soft">${c.x[2]}</p>${spk(c.x[1],'lg')}</div><p>Repeat it with the recording until it feels easy.</p>${next()}`:'<button class="go wide" data-lh="1">I’ve said it. Show me</button>'}</div>`;
 el.innerHTML=top+`<div class="deck">${h}</div>`};
const lauto=()=>{const c=E&&E.d[E.i];if(c&&(c.y==='w'||c.auto))say(c.y==='w'?wsay(c.w):c.say,$('les').querySelector('.sp'))};
const still=()=>{const d=$('les').querySelector('.deck');if(d)d.classList.add('still')};
const lesTap=(b,D)=>{const n=+$('les').dataset.n,c=E&&E.d[E.i];
 if(D.lt){const t=D.lt==='k'?'k':+D.lt,d=deck(n,t);d.forEach(x=>{if(x.o)x.ord=mix(x.o.length)});E={t,d,i:0,ok:0,n:d.filter(x=>x.pt).length};lesson();lauto();scrollTo(0,0)}
 else if(D.lq){E=null;clip.pause();lesson();scrollTo(0,0)}
 else if(D.ln){E.i++;if(E.i>=E.d.length&&E.t==='k'){mem.kj=mem.kj||{};mem.kj[n]=Math.max(mem.kj[n]||0,Math.round(E.ok/E.n*100));mark();save();if(window.gtag)gtag('event','section_complete',{lesson:n,section:'Kanji'})}
  else if(E.i>=E.d.length){const x=mem.ls[n]=(mem.ls[n]||[0,0,0]).slice(),was=lfull(n);mem.lv=5;x[E.t]=E.t===2?Math.max(x[2]||0,Math.round(E.ok/E.n*100)):1;mark();if(E.t===0){mem.r=mem.r||{};LESSONS[n-1].words.forEach(w=>{if(!mem.r[w[0]])mem.r[w[0]]=[1,today()+1,stamp()]})}save();if(window.gtag){gtag('event','section_complete',{lesson:n,section:LT[E.t]});if(!was&&lfull(n))gtag('event','lesson_complete',{lesson:n})}}lesson();lauto();scrollTo(0,0)}
 else if(D.lw){c.i=+D.lw;lesson();still();say(jp(c.g.ex[c.i][0]),$('les').querySelector('.play .sp'))}
 else if(D.lh){c.show=1;lesson();still();say(c.x[1],$('les').querySelector('.play .sp'))}
 else if(D.tl){c.got.push(+D.tl);const T=c.x[1];if(c.got.length===T.length){const str=c.got.map(g=>T[g][0]).join(''),ok=str===T.map(a=>a[0]).join('')||(c.x[2]||[]).includes(str);if(ok&&!c.bad)E.ok++;if(!ok)c.bad=1;lesson();still();if(ok)say(T.map(a=>a[0]).join(''),$('les').querySelector('.sp'))}else{lesson();still()}}
 else if(D.un){c.got=c.got.filter(g=>g!==+D.un);lesson();still()}
 else if(D.lm){const sd=D.lm[0],k=+D.lm.slice(1);c.x=0;if(sd==='l')say(wsay(c.g[k]));if(!c.s||c.s[0]===sd)c.s=D.lm;else{const o=+c.s.slice(1);if(o===k)c.f.push(k);else{c.x=[c.s,D.lm];c.bad=(c.bad||0)+1}c.s=0}lesson();still()}
 else if(D.q&&c.a==null){c.a=+D.o;if(c.a===0){if(c.pt&&!c.again)E.ok++}else{if(c.k){mem.r=mem.r||{};mem.r[c.k]=[0,today()+1,stamp()];save()}if(!c.n5&&!c.pt)E.d.push({...c,a:null,again:1,ord:mix(c.o.length)})}lesson();still();const v=c.say||c.ds||(c.full&&jp(c.full));if(v)say(v);const f=$('les').querySelector('.fb');if(f&&f.getBoundingClientRect().bottom>innerHeight-90)f.scrollIntoView({block:'center',behavior:'smooth'})}};

/* micro course: five words, then a quick game. mem.mc: set → best score */
let U=null;
const mset=()=>SETS[+$('mic').dataset.i],mword=k=>ALL.find(w=>w[0]===k),rom=w=>`${w[1]} (${w[2]})`;
const micro=()=>{const el=$('mic'),[slug,,ks]=mset();
 if(!U){el.innerHTML=`<div class="up ctr"><div class="mp big">${mset()[3].map(x=>`<img src="/pics/${x}.svg" alt="">`).join('')}</div><p class="ex">Five words, about two minutes</p><p class="soft">Turn your sound on.${mem.mc&&mem.mc[slug]!=null?` Your best: ${mem.mc[slug]} of 5.`:''}</p><button class="go" data-ug="1" style="width:100%">Start</button></div>`;return}
 const dots=`<div class="dots" aria-label="Progress">${Array.from({length:10},(_,i)=>`<i class="${i<(U.q?5+Math.min(U.i,5):U.i+1)?'on':''}"></i>`).join('')}</div>`;
 if(!U.q){const w=mword(ks[U.i]);el.innerHTML=dots+`<div class="up ctr">${scene(TIPS[w[0]][2])}<p class="huge" lang="ja" style="font-size:clamp(38px,11vw,60px);margin:14px 0 0">${w[1]}</p><p class="soft" style="margin:0">${w[2]}${w[0]!==w[1]?` · <span lang="ja">${w[0]}</span>`:''}</p><p class="ex" style="margin:4px 0 10px">${w[3]}</p><div class="tip" style="margin:0"><p style="margin-top:0">${TIPS[w[0]][1].replace(/\*([^*]+)\*/g,'<b>$1</b>')}</p></div><div class="mrow">${spk(wsay(w),'lg')}<button class="go" data-un="1">${U.i<4?'Next word':'Play the game'}</button></div></div>`;return}
 if(U.i>=U.q.length){const nx=SETS[(+el.dataset.i+1)%SETS.length];el.innerHTML=`<div class="up ctr"><div class="stamp">${U.ok}/5</div><h2 style="margin:12px 0 4px">${U.ok===5?'All five':U.ok>2?'Nice work':'Good start'}</h2><p>They’ll come back in your daily review tomorrow. ${streak()}-day streak.</p><div class="mdone">${ks.map(k=>{const w=mword(k);return `<div>${spk(wsay(w))}<span><b lang="ja">${w[1]}</b> <span class="soft">${w[2]}</span><br>${w[3]}</span></div>`}).join('')}</div><a class="btn go" href="/micro/${nx[0]}" style="width:100%">Next: ${nx[1]}</a><div class="row" style="justify-content:center;margin-top:14px"><button data-ug="1">Play again</button><a class="btn" href="/micro">All sets</a></div></div>`;return}
 const q=U.q[U.i],w=mword(q.k),sh=q.a!=null;
 el.innerHTML=dots+`<div class="up"><p class="soft ctr">${q.pic?'Which word is this?':'Listen. What does it mean?'}</p>${q.pic||sh?scene(TIPS[q.k][2]):''}${q.pic&&!sh?'':`<div class="ctr" style="margin:10px 0">${spk(wsay(w),'lg')}</div>`}<div style="margin-top:14px">${opts(q.o,q.ord,q.a,sh,0)}</div>${sh?`<p class="why"><b>${q.a===0?'Right.':'Not this time.'}</b> ${rom(w)}: ${w[3]}. ${q.a?TIPS[q.k][1].replace(/\*([^*]+)\*/g,'<b>$1</b>'):''}</p><div class="nx"><span></span><button class="go" data-un="1">${U.i<U.q.length-1?'Next':'See my score'}</button></div>`:''}</div>`};
const usay=()=>{const ks=mset()[2],q=U.q&&U.q[U.i];if(!U.q)say(wsay(mword(ks[U.i])));else if(q&&!q.pic)say(wsay(mword(q.k)),$('mic').querySelector('.sp'))};
const micTap=(b,D)=>{const [slug,,ks]=mset(),t=today();
 if(D.ug){U={i:0,ok:0,miss:{}};micro();usay();$('mic').scrollIntoView({block:'center'})}
 else if(D.un){U.i++;
  if(!U.q&&U.i>4){U.i=0;U.q=mix(5).map((n,i)=>{const w=mword(ks[n]),p=i%2===0,o=[n,...mix(5).filter(x=>x!==n).slice(0,3)].map(x=>p?rom(mword(ks[x])):mword(ks[x])[3]);return {k:ks[n],pic:p,o,ord:mix(4)}})}
  if(U.q&&U.i>=U.q.length){mem.r=mem.r||{};ks.forEach(k=>{if(U.miss[k])mem.r[k]=[0,t+1,stamp()];else if(!mem.r[k])mem.r[k]=[1,t+1,stamp()]});mem.mc=mem.mc||{};mem.mc[slug]=Math.max(mem.mc[slug]||0,U.ok);mark();save();if(window.gtag)gtag('event','micro_complete',{set:slug,score:U.ok})}
  micro();usay()}
 else if(D.q){const q=U.q[U.i];q.a=+D.o;if(q.a===0){if(!q.again)U.ok++}else{U.miss[q.k]=1;U.q.push({...q,a:null,again:1,ord:mix(4)})}micro();say(wsay(mword(q.k)))}};
const mdone=()=>{const nl=document.querySelectorAll('[data-ns]');if(nl.length){let k=0;nl.forEach(x=>{const a=x.dataset.ns.split(' '),d=a.filter(y=>(mem.ns||{})[y]!=null).length;k+=d;x.classList.toggle('ok',d===a.length);if(d)x.querySelector('small').textContent=`${d} of ${a.length} sets done`});if(k)$('nsst').textContent=`${k} of ${N4SN} sets done.`}document.querySelectorAll('[data-l4]').forEach(x=>{const p=n4p(+x.dataset.l4);x.classList.toggle('ok',p.every(v=>v));x.querySelectorAll('.lp i').forEach((e,i)=>e.classList.toggle('on',p[i]))});if($('n4go')&&mem.n4){const x=n4up();$('n4go').textContent=x?'Continue: '+x[1]:'Take the mock exam';$('n4go').href=x?x[0]:'/n4-mock-exam';const k=Object.keys(mem.n4).filter(n4d).length;if(k)$('n4st').textContent=`${k} of ${N4N} lessons done.`}const c=document.querySelectorAll('[data-mc]');c.forEach(x=>x.classList.toggle('ok',!!(mem.mc&&mem.mc[x.dataset.mc]!=null)));const sl=[...document.querySelectorAll('[data-sp],[data-wr]')],dn=x=>x.dataset.sp?(mem.sp||{})[x.dataset.sp]!=null:(mem.wr||{})[x.dataset.wr]!=null;sl.forEach(x=>x.classList.toggle('ok',dn(x)));if($('spgo')){const n=sl.findIndex(x=>!dn(x)),k=sl.filter(dn).length;if(k){$('spgo').textContent=n<0?'Practise lesson 1 again':'Continue: lesson '+(n+1);$('spgo').href=sl[Math.max(0,n)].getAttribute('href');$('spst').textContent=`${k} of ${sl.length} lessons done.`}}if($('myplan')&&mem.goal)$('myplan').textContent='Open my plan';if($('mstat')){const n=Object.keys(mem.mc||{}).length;$('mstat').textContent=n?`${n} of ${c.length} sets done.`:''}};

/* listening practice */
let H=null;
const lis=()=>{const el=$('lis');
 if(!H){el.innerHTML=`<div class="up"><p>${HEAR.length} questions. Listen once, like in the exam, and answer. Then read the script and play each line.</p>${mem.hear!=null?`<p class="soft">Your best so far: ${mem.hear} of ${HEAR.length}.</p>`:''}<button class="go" data-hs="1">Start listening</button></div>`;return}
 if(H.i>=HEAR.length){el.innerHTML=`<div class="up ctr" style="padding:34px 20px"><div class="stamp">${H.ok}/${HEAR.length}</div><h2 style="margin:12px 0 0">${H.ok>=HEAR.length*.7?'Well done':'Keep listening'}</h2><p>${H.ok>=HEAR.length*.7?'Try it again tomorrow without reading the script.':'Go through it again and read each script while you listen.'}</p><div class="row" style="justify-content:center"><button data-hs="1">Start again</button><a class="btn go" href="/n5-practice-test">Practice test</a></div></div>`;return}
 const h=HEAR[H.i],sh=H.a!=null,main=h.n?'#hear'+(H.i+1):h.c[0][1];
 el.innerHTML=`<div class="pb"><div><span>Question ${H.i+1}</span><span class="soft">${H.i+1} of ${HEAR.length}</span></div><i style="--p:${H.i/HEAR.length}"></i></div><div class="up"><div class="ctr" style="margin-bottom:18px"><p class="soft">${h.n?'Listen to the question, then the conversation. You’ll hear the question again at the end.':'Someone speaks to you. Choose the best reply.'}</p>${spk(main,'lg')}<p style="margin:12px 0 0">${slowB()}</p></div><div lang="ja">${opts(h.o,H.ord,H.a,sh,0)}</div>${sh?`<p class="why"><b>${H.a===0?'Right.':'Not this time.'}</b> ${h.w}</p><h2 class="h3" style="margin-top:22px">Script</h2>${h.n?`<div class="line">${spk(h.n[0])}<div><b lang="ja">${h.n[0]}</b><p>${h.n[1]}</p></div></div>`:''}${h.c.map(l=>`<div class="line">${spk(l[1])}<div><b lang="ja">${l[1]}</b><p>${l[2]}</p></div></div>`).join('')}<div class="nx"><span></span><button class="go" data-hn="1">${H.i<HEAR.length-1?'Next question':'See my score'}</button></div>`:''}</div>`};
const hplay=()=>{const h=HEAR[H.i];if(h)say(h.n?'#hear'+(H.i+1):h.c[0][1],$('lis').querySelector('.sp'))};
const lisTap=(b,D)=>{const go=()=>{H.a=null;const h=HEAR[H.i];if(h)H.ord=mix(h.o.length);lis();hplay();scrollTo(0,0)};
 if(D.hs){H={i:0,ok:0};go()}
 else if(D.hn){H.i++;if(H.i>=HEAR.length){mem.hear=Math.max(mem.hear||0,H.ok);mark();save();if(window.gtag)gtag('event','listening_complete',{score:H.ok})}go()}
 else if(D.q){H.a=+D.o;clip.pause();quiet();if(H.a===0)H.ok++;lis()}};

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.say)say(D.say,b);
 else if(D.replay){const n=b.cloneNode(true);b.replaceWith(n);n.focus({preventScroll:true})}
 else if(D.slow){mem.slow=mem.slow?0:1;document.querySelectorAll('[data-slow]').forEach(x=>x.setAttribute('aria-pressed',!!mem.slow));save()}
 else if(D.share)shareNow();
 else if(D.z)zTap(D.z);
 else if(b.closest('#rev'))revTap(b,D);
 else if(b.closest('#lis'))lisTap(b,D);
 else if(b.closest('#mic'))micTap(b,D);
 else if(b.closest('#les'))lesTap(b,D);
 else if(D.ink){b.innerHTML=ink(D.ink,1);if(!D.mute)say(D.ink)}
 else if(D.k||D.re){const x=b.closest('.lb'),i=+(D.k||D.re);if(D.k){x.querySelectorAll('[data-k]').forEach(y=>y.setAttribute('aria-pressed',y===b));say(HI[i])}const p=x.querySelector('.pad');p.innerHTML=padH(x.dataset.kt,i);if(D.k&&innerWidth<=700&&p.getBoundingClientRect().top<120)p.scrollIntoView({block:'center',behavior:'smooth'})}
 else if(D.mi){M[D.mi]=1;mini();say(D.mi==='c'?'ねこ':'いぬ')}
 else if(D.ms){M.s=+D.ms;mini();if(M.s===1)say('ねこです。')}
 else if(D.ma){M.a=+D.ma;mini();say('いぬです。')}
 else if(b.closest('#cls'))player2(b,D);
 else if(D.q&&T&&!T.fin){const i=+D.q;T.a[i]=+D.o;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('ans').textContent=T.a.filter(x=>x!=null).length+' of '+T.t.q.length+' answered'}
 else if(D.test)startT(TESTS.find(t=>t.id===D.test));
 else if(b.id==='redo')startT(T.t);
 else if(D.tq){if($('mock').dataset.t)location.href='/n5-practice-test';else{T=null;mock();scrollTo(0,0)}}
 else if(b.id==='fin')finish()});

/* my progress (/account): everything a student has done, with or without an account */
const dash=()=>{const el=$('dash');if(!el)return;
 const t=today(),r=mem.r||{},sn=seen(),kn=known(),st=streak(),days=mem.days||[],DS=new Set(days),LN=LESSONS.length,b=tb();
 const steps=CL.reduce((a,c)=>a+c.st.length,0),sd=CL.reduce((a,c,i)=>a+c.st.filter((x,j)=>done(i+1,j)).length,0),pd=LESSONS.reduce((a,l,i)=>a+lparts(i+1).filter(x=>x).length,0),pct=Math.round((sd+pd)/(steps+LN*3)*100);
 const ld=LESSONS.filter((l,i)=>lfull(i+1)).length,gr=LESSONS.filter((l,i)=>lparts(i+1)[1]).length*4,lt=(done(1,0)?25:0)+(done(2,1)?21:0)+(done(4,0)?46:0),any=sn||sd||pd||mem.n4||mem.ns||days.length||Object.keys(b).length;
 let best=0,run=0;[...DS].sort((x,y)=>x-y).forEach((d,i,a)=>{run=i&&a[i-1]===d-1?run+1:1;best=Math.max(best,run)});
 const q4=mem.lv===4&&mem.n4,l4=Array.from({length:N4N},(_,i)=>n4d(i+1)).filter(x=>x).length,p4=Math.round(Array.from({length:N4N},(_,i)=>n4p(i+1).filter(x=>x).length).reduce((a,x)=>a+x,0)/N4N/4*100);
 const n=nextUp(),u=dueN(),go=n?`<a class="btn go" href="${n[0]}">${any?'Continue: ':'Start '}${n[1]}</a>`:'<a class="btn go" href="/n5-mock-exam">Take the mock exam</a>';
 if(!any){el.innerHTML=`<div class="up"><h2>Nothing here yet</h2><p>Finish your first class and this page starts to fill up: letters, words, grammar, test scores and study days.</p><div class="row">${go}<a class="btn" href="/goals">${mem.goal?'My plan':'Choose my goal'}</a></div></div>`;return}
 const bar=(l,v,m,h)=>`<a class="pbar" href="${h}"><span>${l}</span><i style="--w:${v/m*100}%"></i><b>${v}<small> of ${m}</small></b></a>`;
 const can=LESSONS.flatMap((l,i)=>lfull(i+1)?l.can.map(c=>[c,i+1]):[]).reverse(),weak=ALL.filter(w=>r[key(w)]&&r[key(w)][0]===0).slice(0,6);
 const wd=(new Date().getDay()),cells=Array.from({length:84},(_,i)=>{const d=t-(83-i)+(6-wd);return `<i class="${d>t?'f':DS.has(d)?'on':''}${d===t?' td':''}"></i>`}).join(''),recent=days.filter(d=>d>t-7).length;
 const TT=[['1','Test 1',20],['2','Test 2',20],['3','Test 3',20],['4','Test 4',20],['5','Test 5',20],['mock','Full mock exam',67],['mock4','N4 mock exam',N4Q]],tk=TT.filter(x=>b[x[0]]!=null);
 el.innerHTML=`<div class="phero"><div class="ringp" style="--p:${q4?p4:pct}" role="img" aria-label="${q4?p4:pct}% of the course done"><b>${q4?p4:pct}%</b></div><div><h2>${q4?(p4>=100?'You finished the N4 course':'of the N4 course done'):pct>=100?'You finished the course':'of the N5 course done'}</h2><p>${q4?`${l4} of ${N4N} lessons finished`:`${ld} of ${LN} lessons finished`}${!q4&&mem.from>4&&ld<mem.from-4?`. You started from lesson ${Math.min(LN,mem.from-3)}`:''}.</p></div><div class="row">${go}${u?`<a class="btn" href="/review">Review ${u} ${u===1?'word':'words'}</a>`:''}<a class="btn" href="/goals">${mem.goal?'My plan':'Choose my goal'}</a></div></div>
 <dl class="pst4"><div><dt>Words started</dt><dd>${Object.keys(r).length}</dd></div><div><dt>Known well</dt><dd>${kn}</dd></div><div><dt>Day streak</dt><dd>${st}</dd></div><div><dt>Days studied</dt><dd>${days.length}</dd></div></dl>
 <h2>What you’ve learned</h2><div class="up pbars">${bar('Letters',lt,92,'/hiragana')}${bar('Words',sn,ALL.length,'/words')}${bar('Kanji',LESSONS.filter((l,i)=>kjd(i+1)).length*4,LN*4,'/kanji')}${bar('Grammar patterns',gr,LN*4,'/jlpt-n5-grammar')}${bar('Lessons',ld,LN,'/classes')}${mem.n4?bar('N4 lessons',Object.keys(mem.n4).filter(n4d).length,N4N,'/n4'):''}${mem.ns?bar('N4 word sets',Object.keys(mem.ns).length,N4SN,'/n4-words'):''}${mem.sp?bar('Speaking lessons',Object.keys(mem.sp).length,SPN,'/speaking'):''}${mem.wr?bar('Writing lessons',Object.keys(mem.wr).length,WRN,'/writing'):''}</div>
 ${can.length?`<h2>You can now</h2><ul class="cank">${can.slice(0,6).map(c=>`<li>${c[0]} <a href="/lesson-${c[1]}">Lesson ${c[1]}</a></li>`).join('')}</ul>${can.length>6?`<details class="tipd"><summary>Show all ${can.length}</summary><ul class="cank">${can.slice(6).map(c=>`<li>${c[0]} <a href="/lesson-${c[1]}">Lesson ${c[1]}</a></li>`).join('')}</ul></details>`:''}`:''}
 <h2>Your lessons</h2><p>Each bar is one section: vocabulary, grammar, practice.</p><div class="lmap">${LESSONS.map((l,i)=>{const p=lparts(i+1),s=LS(i+1)[2];return `<a href="/lesson-${i+1}" class="${p.every(x=>x)?'ok':p.some(x=>x)?'half':''}" title="${l.t}" aria-label="Lesson ${i+1}, ${l.t}, ${p.filter(x=>x).length} of 3 sections done"><b>${i+1}</b><span class="lp">${p.map(x=>`<i class="${x?'on':''}"></i>`).join('')}</span><small>${s?s+'%':'&nbsp;'}</small></a>`}).join('')}</div>
 <h2>Study days</h2><div class="up"><div class="heat" role="img" aria-label="${recent} of the last 7 days studied">${cells}</div><p style="margin:14px 0 0"><b>${recent} of the last 7 days.</b> <span class="soft">The grid shows the last 12 weeks. Your longest streak is ${best} ${best===1?'day':'days'}.</span></p></div>
 <h2>Test scores</h2>${tk.length||mem.hear!=null?`<div class="up pbars">${tk.map(x=>bar(x[1],b[x[0]],x[2],x[0]==='mock4'?'/n4-mock-exam':x[0]==='mock'?'/n5-mock-exam':'/n5-practice-test')).join('')}${mem.hear!=null?bar('Listening practice',mem.hear,HEAR.length,'/listening'):''}</div><p class="soft" style="margin-top:12px">These are your best scores. Aim for 70% or more before the real exam.</p>`:'<p>You haven’t taken a test yet. <a href="/n5-practice-test">Try the first one</a> after lesson 3.</p>'}
 ${weak.length?`<h2>Words to practise</h2><p>These are new, or you missed them last time.</p><div class="wkw">${weak.map(w=>`<div class="w"><div><strong lang="ja">${w[0]}</strong><small>${w[1]===w[0]?'':w[1]+' · '}${w[2]}</small>${w[3]}</div>${spk(w[0]==='何'?'なに':w[0])}</div>`).join('')}</div>`:''}
 <div class="row" style="margin-top:28px"><button data-share="1">Share my progress</button></div>`;
 el.dataset.s=JSON.stringify([sn,pct,[['Letters',lt/92],['Words',sn/ALL.length],['Grammar',gr/LN/4],['Lessons',ld/LN]]])};

/* start whatever this page holds */
go1=1;course();
if($('mini'))mini();
if($('mock'))mock();
if($('start'))place();
if($('rev')){rev();$('rev').addEventListener('change',e=>{if(e.target.id==='exd'&&e.target.value){mem.exam=e.target.value;save();rev()}if(e.target.id==='rh'){mem.rh=+e.target.value;save();$('rem').outerHTML=remind()}})}
if($('lis'))lis();
if($('mic'))micro();
if($('les')){lesson();if(location.hash==='#kanji')$('les').querySelector('[data-lt=k]').click()}
mdone();
if($('cls')){const c=+$('cls').dataset.c,f=CL[c-1].st.findIndex((x,i)=>!done(c,i));P.c=c;open(f<0?0:f)}
window.SDK={get mem(){return mem},CL,ink,opts,pick,today,stamp,n4d,HI,KA,RO,say,spk,save,mark,streak,toast,mix,clip,quiet,slowB};
}
