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
{t:'Katakana',g:0,hw:'Find three katakana words on food packets or menus and read them.',st:[{y:'letters',n:'Learn the katakana letters',d:'The same 46 sounds',m:30,a:0,b:50,k:1},{y:'quiz',q:'k',n:'Katakana quiz',m:5}]},
...LESSONS.flatMap((l,i)=>[
{t:`Lesson ${i+1}: new words`,sub:l.t,g:i+1,hw:'Go through the flashcards once more before you sleep.',st:[{y:'quiz',q:i?'g'+(i-1):'hall',n:i?`Revise lesson ${i}`:'Revise hiragana',m:5},{y:'words',l:i,n:'Learn the new words',d:l.words.length+' words',m:15}]},
{t:`Lesson ${i+1}: sentences`,sub:l.t,g:i+1,hw:'Say each example aloud three times without reading the romaji.',st:[{y:'quiz',q:'w'+i,n:'Word quiz',m:5},{y:'gram',l:i,n:'How the sentences work',d:l.gram.length+' patterns',m:15},{y:'talk',l:i,n:'Listen to a conversation',d:'Listen, then repeat',m:5}]},
{t:`Lesson ${i+1}: practice`,sub:l.t,g:i+1,hw:'Say the whole conversation from memory, playing both people.',st:[{y:'say',l:i,n:'Say it yourself',d:'Speak, then check',m:10},{y:'order',l:i,n:'Put the words in order',d:'3 sentences',m:5},{y:'quiz',q:'g'+i,n:`Lesson ${i+1} quiz`,m:10}]}])];
const HOW={letters:'Tap a letter, listen, and copy the strokes on paper. Go row by row.',marks:'Tap each one to hear it. Listen for the difference.',quiz:'Pick the right answer. Anything you miss comes back at the end.',words:'Listen and repeat each word. Then switch to flashcards and test yourself.',gram:'Read the rule, play the example and say it aloud.',talk:'Listen once without reading. Then play each line and repeat it.',say:'Say your answer out loud first. Then check it.',order:'Tap the words to build the sentence. Tap one in the box to take it back.'};

let mem={done:[]};try{const m=JSON.parse(localStorage.getItem('skilldojo')||'null');if(m&&Array.isArray(m.done))mem=m}catch(e){}
if(!mem.cl){mem.cl={};mem.done.forEach(n=>[1,2,3].forEach(k=>{const c=1+n*3+k-0;if(CL[c-1])mem.cl[c]=CL[c-1].st.map(()=>1)}))}
const store=()=>{mem.at=Date.now();try{localStorage.setItem('skilldojo',JSON.stringify(mem))}catch(e){}if(window.skill.onsave)window.skill.onsave()};
const save=()=>{store();course()},stamp=()=>Math.floor(Date.now()/6e4);
/* used by the sign-in script */
window.skill={get:()=>mem,set:m=>{mem=m;try{localStorage.setItem('skilldojo',JSON.stringify(mem))}catch(e){}course();mdone();if($('rev')&&!R)rev()},clear:()=>{mem={done:[],cl:{}};try{localStorage.removeItem('skilldojo')}catch(e){}course()}};
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const mark=()=>{const t=today();mem.days=(mem.days||[]).filter(d=>d>t-400&&d!==t);mem.days.push(t)};
const streak=()=>{const D=new Set(mem.days||[]),t=today();let d=D.has(t)?t:t-1,n=0;while(D.has(d)){n++;d--}return n};
const dueN=()=>Object.values(mem.r||{}).filter(x=>x[1]<=today()).length;
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)};
const mix=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},pick=(a,n)=>mix(a.length).slice(0,n).map(i=>a[i]);
/* audio: recorded clips first (js/audio.js), the device voice only if a clip is missing */
const syn=window.speechSynthesis,clip=new Audio();let lit;clip.preload='auto';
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
const seg=()=>{$('mc').setAttribute('aria-pressed',!byLesson);$('ml').setAttribute('aria-pressed',byLesson);course()};
let byLesson=false;
const done=(c,s)=>!!(mem.cl[c]&&mem.cl[c][s]),full=c=>CL[c-1].st.every((x,i)=>done(c,i)),mins=c=>CL[c-1].st.reduce((a,x)=>a+x.m,0);
const course=()=>{if($('hi')){const k=streak(),u=dueN();$('hi').hidden=!k&&!u;$('hi').innerHTML=`<b>${k?k+'-day streak':'Welcome back'}</b> <span class="soft">${u?u+(u===1?' word':' words')+' to review':'Nothing due right now'}</span> <a href="/review">${u?'Start':'Learn new words'}</a>`}const ids=CL.map((x,i)=>i+1),n=ids.find(c=>!full(c)),d=ids.filter(full).length,txt=!n?'Take the practice test':d||mem.cl[n]?'Continue: class '+n:'Start class 1';
 ['cta','cta2'].forEach(i=>{if(!$(i))return;$(i).href=n?'/class-'+n:'/n5-practice-test';$(i).textContent=txt});if(!$('clist'))return;$('cstat').textContent=CL.length+' classes'+(d?', '+d+' finished.':'.');
 const li=c=>{const x=CL[c-1];return `<li class="${full(c)?'ok':c===n?'now':''}"><i>${full(c)?'✓':c}</i><a class="up" href="/class-${c}"><span><em>Class ${c}</em><b>${x.t}</b><span class="soft">${x.sub?x.sub+' · ':''}${x.st.length} steps · ${mins(c)} min</span></span></a></li>`};
 $('clist').innerHTML=byLesson?['Letters',...LESSONS.map((l,i)=>`Lesson ${i+1}: ${l.t}`)].map((t,g)=>`<div class="up grp"><h3 style="margin:0 0 4px">${t}</h3><p class="soft" style="margin:0">${g?LESSONS[g-1].goal:'Hiragana, sound marks and katakana.'}</p><div class="row">${ids.filter(c=>CL[c-1].g===g).map(c=>`<a class="btn" href="/class-${c}">${full(c)?'✓ ':''}${g?CL[c-1].t.split(': ')[1].replace(/^./,m=>m.toUpperCase()):CL[c-1].t}</a>`).join('')}</div></div>`).join(''):`<ol class="tl">${ids.map(li).join('')}<li><i>試</i><a class="up" href="/n5-practice-test"><span><em>Checkpoint</em><b>N5 practice test</b><span class="soft">20 questions · 20 min</span></span></a></li></ol>`};
if($('mc')){$('mc').onclick=()=>{byLesson=false;seg()};$('ml').onclick=()=>{byLesson=true;seg()};}

/* letters */
const padH=(k,i)=>`<div>${ink((k?KA:HI)[i],1)}</div><div><b>${RO[i]}</b><div class="row"><button class="go" data-say="${HI[i]}">Hear it</button><button data-re="${i}">Write again</button></div></div>`;
const lbox=(k,a,b)=>`<div class="lb" data-kt="${k?1:''}"><div class="pad dn">${padH(k,a)}</div><div class="kana">${(k?KA:HI).slice(a,b+1).map((x,j)=>x==='-'?'<span></span>':`<button data-k="${a+j}" aria-pressed="${!j}"><span lang="ja">${x}</span><small>${RO[a+j]}</small></button>`).join('')}</div></div>`;
if($('kbox'))$('kbox').innerHTML=lbox(+$('kbox').dataset.k,0,50);

/* quizzes: {p question, h hint, s spoken text, o [right, wrong…], w reason} */
const pairs=(A,a,b)=>A.slice(a,b+1).map((x,i)=>[x,RO[a+i]]).filter(x=>x[0]!=='-');
const two=A=>{const r=[];for(let i=0;i<A.length;i+=2)r.push([A[i],A[i+1]]);return r};
const lq=(P,n)=>pick(P,n).map(([k,r])=>({p:k,big:1,s:k,o:[r,...pick([...new Set(P.map(x=>x[1]))].filter(x=>x!==r),2)],w:`${k} is ${r}.`}));
const wq=(i,n)=>pick(LESSONS[i].words,n).map((w,j)=>{const oth=pick(LESSONS[i].words.filter(x=>x!==w),2),sh=x=>`${x[1]} (${x[2]})`;return j%2?{k:w[0],p:`How do you say “${w[3]}”?`,o:[sh(w),...oth.map(sh)],w:`${w[1]} means “${w[3]}”.`}:{k:w[0],p:w[1],big:1,h:w[2],s:w[0]==='何'?'なに':w[0],o:[w[3],...oth.map(x=>x[3])],w:`${w[1]} means “${w[3]}”.`}});
const make=q=>{const h1=pairs(HI,0,24),h2=pairs(HI,25,50);if(q==='h1')return lq(h1,10);if(q==='h2')return lq(h2,10);if(q==='hall')return lq([...h1,...h2],10);if(q==='mk')return lq([...two(MARK).filter(x=>!'ぢづ'.includes(x[0])),...two(SMALL)],10);if(q==='k')return lq(pairs(KA,0,50),10);
 const i=+q.slice(1);if(q[0]==='w')return wq(i,8);const G=LESSONS[i].gram;
 return [...wq(i,3),...G.slice(0,3).map(g=>({p:'Listen. What does it mean?',s:g[2],o:[g[3],...pick(G.filter(x=>x!==g).map(x=>x[3]),2)],w:`You heard: ${g[2]}`})),...RX[i].q.map(x=>({p:x[0],h:x[1],o:x[2],w:x[3]}))]};
const newQuiz=q=>{const Q=make(q);return {q,Q:Q.map(x=>({...x,ord:mix(x.o.length)})),line:Q.map((x,i)=>i),i:0,a:null,ok:0,seen:0}};

/* class player. P: c class, s step, z state of the step */
let P={v:3,c:0,s:0,z:{}};
const step=()=>CL[P.c-1].st[P.s];
const open=(s,go)=>{P.s=s;const x=step();P.z=x.y==='quiz'?{on:0}:x.y==='order'?{i:0,got:[],ord:mix(PR[x.l].order[0].length-1)}:{i:0,show:0};draw();if(go)$('step').scrollIntoView({block:'start',behavior:'smooth'})};
const tick2=()=>{const c=P.c,was=full(c);(mem.cl[c]=mem.cl[c]||[])[P.s]=1;mem.cl[c]=CL[c-1].st.map((x,i)=>mem.cl[c][i]?1:0);save();mark();if(step().y==='words'){mem.r=mem.r||{};LESSONS[step().l].words.forEach(w=>{if(!mem.r[w[0]])mem.r[w[0]]=[0,today(),stamp()]})}store();if(!was&&full(c)&&window.gtag)gtag('event','class_complete',{class_number:c})};
const draw=()=>{const C=CL[P.c-1],n=C.st.length,end=P.s>=n,dn=C.st.filter((x,i)=>done(P.c,i)).length;
 $('cls').innerHTML=`<a class="btn" href="/classes" style="min-height:44px;padding:8px 16px">All classes</a> ${slowB()}<h1 style="font-size:clamp(28px,4.6vw,40px);margin:20px 0 16px">Class ${P.c} <span class="ht"><span class="tag">${C.t}</span>${C.sub?` <span class="tag">${C.sub}</span>`:''}</span></h1>
 <div class="dn"><div class="row" style="justify-content:space-between"><h2 class="h3" style="margin:0">Today’s class</h2><span class="soft">${n} steps · about ${mins(P.c)} min</span></div><ol class="sl">${C.st.map((x,i)=>`<li><button data-st="${i}" ${i===P.s?'aria-current="step"':''} class="${done(P.c,i)?'ok':''}"><i>${done(P.c,i)?'✓':i+1}</i><span>${x.n}<small>${x.y==='quiz'?make(x.q).length+' questions · 70% to pass':x.d}</small></span><small>${x.m} min</small></button></li>`).join('')}</ol></div>
 <div class="pb"><div><span>${end?'Class finished':`Step ${P.s+1} of ${n}: ${step().n}`}</span><span class="soft">${dn}/${n} done</span></div><i style="--p:${dn/n}"></i></div><div id="step"></div>`;body()};
const nextBtn=(l)=>`<div class="nx"><span></span><button class="go" data-next="1">${l||(P.s<CL[P.c-1].st.length-1?'Next step: '+CL[P.c-1].st[P.s+1].n.replace(/^[A-Z](?=[a-z])/,m=>m.toLowerCase()):'Finish the class')}</button></div>`;
const body=still=>{const C=CL[P.c-1],z=P.z;let h='';
 if(P.s>=C.st.length){const nx=CL[P.c];h=`<div class="ctr" style="padding:16px 0 24px"><div class="stamp">${full(P.c)?'合格':'また'}</div><h2 style="margin:10px 0 0">${full(P.c)?'Class '+P.c+' done':'Nearly there'}</h2><p>${full(P.c)?'You finished every step.':'One or more steps isn’t ticked yet. You can go back to it from the list above.'}</p></div><div class="up" style="margin-bottom:20px"><h3>Homework</h3><p style="margin:0">${C.hw}</p></div><div class="up"><h3>Next class</h3><p style="margin:0">${nx?nx.t+(nx.sub?'. '+nx.sub:'')+'.':'You’ve reached the end of the open lessons. Try the N5 practice test.'}</p></div><div class="nx"><a class="btn" href="/classes">All classes</a><a class="btn go" href="${nx?'/class-'+(P.c+1):'/n5-practice-test'}">${nx?'Start class '+(P.c+1):'Practice test'}</a></div>`}
 else{const x=step(),y=x.y;h=`<p class="how soft">${HOW[y]}</p>`;
 if(y==='letters')h+=lbox(x.k,x.a,x.b)+nextBtn();
 if(y==='marks'){h+=`<p>${x.s?'A small ゃ, ゅ or ょ joins the letter before it, and the two are said as one sound.':'Two small strokes make the sound heavier: k turns into g, s into z, t into d and h into b. A small circle turns h into p.'}</p><div class="kana" ${x.s?'style="grid-template-columns:repeat(3,minmax(0,1fr))"':''}>${two(x.s?SMALL:MARK).map(([k,r])=>`<button data-say="${k}"><span lang="ja">${k}</span><small>${r}</small></button>`).join('')}</div>`+nextBtn()}
 if(y==='words'){const W=LESSONS[x.l].words;h+=`<div class="seg" style="margin:0 0 22px"><button data-wm="0" aria-pressed="${!z.card}">List</button><button data-wm="1" aria-pressed="${!!z.card}">Flashcards</button></div>`;
  if(z.card){const w=W[z.i];h+=`<div class="up ctr" style="min-height:310px;align-content:center"><p class="soft">${z.i+1} of ${W.length}</p><p class="huge" lang="ja" style="font-size:clamp(36px,9vw,60px)">${w[1]}</p>${z.show?`<p class="soft">${w[2]}${w[0]!==w[1]?' · '+w[0]:''}</p><p class="ex">${w[3]}</p>${tip(w[0])}`:'<button data-show="1">Show the meaning</button>'}${spk(w[0]==='何'?'なに':w[0],'lg')}</div><div class="nx" style="margin-top:20px"><button data-go="-1" ${z.i?'':'disabled'}>Back</button>${z.i<W.length-1?'<button data-go="1">Next word</button>':'<button data-go="0">Start again</button>'}</div>`}
  else h+=`<div class="wd">${W.map((w,i)=>{const e=EX[x.l][i];return `<div class="wc up"><div><strong lang="ja">${w[1]}</strong> ${w[0]!==w[1]?`<span class="soft" lang="ja">${w[0]}</span>`:''}<p class="soft">${w[2]}</p><p><b>${w[3]}</b></p></div>${spk(w[0]==='何'?'なに':w[0])}<details><summary>Example</summary><div class="exb dn"><div><p class="ex" lang="ja" style="font-size:20px">${e[0]}</p><p class="soft">${e[1]}</p><p>${e[2]}</p></div>${spk(e[0])}</div></details>${tipD(w[0])}</div>`}).join('')}</div>`;h+=nextBtn()}
 if(y==='gram'){h+=LESSONS[x.l].gram.map((g,i)=>{const r=RX[x.l].g[i];return `<div class="gc up"><h3 lang="ja" style="font-size:25px;margin:0">${g[0]}</h3><p class="soft">${r[0]}</p><p>${g[1]}</p><div class="exb dn"><div><p class="ex" lang="ja">${g[2]}</p><p class="soft">${r[1]}</p><p>${g[3]}</p></div>${spk(g[2])}</div></div>`}).join('')+nextBtn()}
 if(y==='talk'){const L=LESSONS[x.l];h+=`<button class="go" data-say="${L.talk.map(t=>t[0]).join('')}">Play the whole conversation</button><div class="up" style="margin-top:20px">${L.talk.map((t,j)=>`<div class="line">${spk(t[0])}<div><b lang="ja">${t[0]}</b><p class="soft">${RX[x.l].t[j]}</p><p>${t[1]}</p></div></div>`).join('')}</div>`+nextBtn()}
 if(y==='say'){const S=PR[x.l].say,t=S[z.i];h+=t?`<div class="up"><p class="soft">${z.i+1} of ${S.length}</p><p class="ex">${t[0]}</p>${z.show?`<div class="exb dn"><div><p class="ex" lang="ja">${t[1]}</p><p class="soft">${t[2]}</p></div>${spk(t[1])}</div><div class="nx"><button data-got="0">Not quite, ask me later</button><button class="go" data-got="1">I said it right</button></div>`:'<button class="go" data-show="1">I’ve said it. Check</button>'}</div>`:`<div class="up ctr"><h2 style="margin:0">All five said</h2><p>${z.late&&z.late.length?'Go over these again: '+z.late.map(i=>S[i][1]).join(' '):'You got every sentence.'}</p></div>`+nextBtn()}
 if(y==='order'){const O=PR[x.l].order,t=O[z.i];if(!t)h+=`<div class="up ctr"><h2 style="margin:0">Sentences built</h2><p>Now try the quiz for the whole lesson.</p></div>`+nextBtn();else{const T2=t.slice(1),fullT=z.got.length===T2.length,ok=fullT&&z.got.every((g,i)=>T2[g][0]===T2[i][0]),b=(g,k)=>`<button data-${k}="${g}" ${ok?'disabled':''}><span lang="ja">${T2[g][0]}</span><small>${T2[g][1]}</small></button>`;h+=`<div class="up"><p class="soft">${z.i+1} of ${O.length}</p><p class="ex">${t[0]}</p><div class="tiles slot dn">${z.got.map(g=>b(g,'un')).join('')||'<span class="soft">Tap the first word below</span>'}</div>${fullT?`<p><b style="color:var(--${ok?'good':'bad'})">${ok?'Right.':'Not in that order. Tap a word to take it back.'}</b></p>${ok?`<div class="row">${spk(T2.map(a=>a[0]).join(''))}<button class="go" data-on="1">Next sentence</button></div>`:''}`:`<div class="tiles">${z.ord.filter(g=>!z.got.includes(g)).map(g=>b(g,'tl')).join('')}</div>`}</div>`}}
 if(y==='quiz'){if(!z.Q)h+=`<div class="up ctr" style="padding:34px 20px"><p class="ex">${make(x.q).length} questions</p><p>You need 70% to pass this step.</p><button class="go" data-qs="1">Start the quiz</button></div>`+(done(P.c,P.s)?nextBtn():'');
  else if(z.i<z.line.length){const q=z.Q[z.line[z.i]],again=z.i>=z.Q.length,sh=z.a!=null;h+=`<div class="up"><p class="soft">${again?'One you missed':`Question ${z.i+1} of ${z.Q.length}`}</p><div class="${q.big?'ctr':''}" style="margin-bottom:18px"><p class="${q.big?'huge':'ex'}" ${q.big?'lang="ja"':''}>${q.p}</p>${q.h?`<p class="soft">${q.h}</p>`:''}${q.s&&(!q.big||sh)?spk(q.s,q.big?'':'lg'):''}</div>${opts(q.o,q.ord,z.a,sh,0)}${sh?`<p class="why"><b>${z.a===0?'Right.':'Not this time.'}</b> ${q.w}</p><div class="nx"><span></span><button class="go" data-qn="1">${z.i<z.line.length-1?'Next question':'See my score'}</button></div>`:''}</div>`}
  else{const pc=Math.round(z.ok/z.Q.length*100),ps=pc>=70;h+=`<div class="up ctr" style="padding:30px 20px"><div class="stamp">${pc}%</div><h2 style="margin:10px 0 0">${ps?'Passed':'Not yet'}</h2><p>${z.ok} of ${z.Q.length} right the first time.${ps?'':' You need 70%. Look over the step before this one and try again.'}</p><button data-qs="1">Take it again</button></div>`+nextBtn(ps?'':'Go on anyway')}}
 }
 $('step').innerHTML=`<div class="${still?'still':''}">${h}</div>`};
const player2=(b,D)=>{const z=P.z,x=step();
 if(D.st)open(+D.st,1);
 else if(D.next){if(x.y!=='quiz')tick2();P.s++;if(P.s<CL[P.c-1].st.length)open(P.s,1);else{draw();$('step').scrollIntoView({block:'start',behavior:'smooth'})}}
 else if(D.wm){P.z={card:+D.wm,i:0,show:0};body(1)}
 else if(D.show){z.show=1;body(1);const s=$('step').querySelector('.exb [data-say],.ctr [data-say]');if(s)say(s.dataset.say,s)}
 else if(D.go){z.i=D.go==='0'?0:z.i+ +D.go;z.show=0;body()}
 else if(D.got){if(D.got==='0')(z.late=z.late||[]).push(z.i);z.i++;z.show=0;body()}
 else if(D.tl){z.got.push(+D.tl);body(1)}
 else if(D.un){z.got=z.got.filter(g=>g!==+D.un);body(1)}
 else if(D.on){z.i++;z.got=[];const o=PR[x.l].order[z.i];if(o)z.ord=mix(o.length-1);body()}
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

/* practice test */
let T=null,tick;
const left=()=>Math.max(0,Math.ceil((T.end-Date.now())/1000)),fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const advice=(secs,right)=>{const L={Vocabulary:['/review','Do the daily review'],Grammar:['/classes','Go back over the sentence classes'],Reading:['/words','Look through the word list'],Listening:['/listening','Try the listening practice']},b=secs.filter(s=>right(s)/TEST.filter(q=>q[0]===s).length<.7);return b.length?`<h2 class="h3" style="margin-top:24px">Work on this next</h2><ul class="ref">${b.map(s=>`<li><b>${s}</b><br><a href="${L[s][0]}">${L[s][1]}</a></li>`).join('')}</ul>`:'<p><b>No weak section this time.</b> Keep your words fresh with the <a href="/review">daily review</a>.</p>'};
const mock=()=>{clearInterval(tick);if($('about'))$('about').hidden=!!T&&!T.fin;
 if(!T){$('mock').innerHTML=`<div class="band"><div class="in two"><div><h1>N5 practice test</h1><p>20 questions, 20 minutes. This one has no romaji, so do the three lessons first. You’ll need sound for the last five questions.</p><button class="go" id="go">Start the test</button></div><div><h2 class="h3">About the real exam</h2><p>This is a short practice test, so its score is only a guide. The full N5 is marked out of 180. You need 80 overall, with at least 38 of 120 in language and reading, and 19 of 60 in listening.</p><p><a href="https://www.jlpt.jp/e/">Check the format on the JLPT site</a></p></div></div></div>`;return}
 const secs=[...new Set(TEST.map(q=>q[0]))],right=s=>TEST.filter((q,i)=>(!s||q[0]===s)&&T.a[i]===0).length;
 const qs=secs.map(s=>`<h2 style="margin-top:34px">${s}</h2>`+TEST.map((q,i)=>q[0]!==s?'':`${q[4]&&TEST[i-1][4]!==q[4]?`<p class="pass" lang="ja">${q[4]}</p>`:''}<div class="q"><p>${i+1}. ${q[1]}</p>${q[5]?`<button data-say="${q[5]}" style="margin-bottom:12px">Play audio</button>`:''}${opts(q[2],T.ord[i],T.a[i],T.fin,i)}${T.fin?`<p class="why">${T.a[i]==null?'Not answered. ':''}${q[3]}</p>`:''}</div>`).join('')).join('');
 $('mock').innerHTML=T.fin?`<div class="band"><div class="in"><h1>You got ${right()} of ${TEST.length}</h1>${secs.map(s=>{const t=TEST.filter(q=>q[0]===s).length,r=right(s);return `<div class="res"><span>${s}</span><i style="--w:${r/t*100}%"></i><b>${r}/${t}</b></div>`}).join('')}${mem.best!=null?`<p class="soft" style="margin-top:16px">Your best so far: ${mem.best} of ${TEST.length}.</p>`:''}${advice(secs,right)}<button class="go" id="redo" style="margin-top:14px">Take it again</button>${qs}</div></div>`
 :`<div class="bar"><span id="ans"></span><span id="clock" role="timer"></span></div><div class="band" style="padding-top:8px"><div class="in">${qs}<button class="go" id="fin" style="margin-top:20px">Finish and see my score</button></div></div>`;
 if(!T.fin){const up=()=>{$('ans').textContent=T.a.filter(x=>x!=null).length+' of '+TEST.length+' answered';if(!left()){finish();return}$('clock').textContent=fmt(left())+' left'};up();if(!T.fin)tick=setInterval(up,1000)}};
const finish=()=>{T.fin=true;mem.test=1;mark();mem.best=Math.max(mem.best||0,TEST.filter((q,i)=>T.a[i]===0).length);save();mock();scrollTo(0,0)};


/* words, kanji */
if($('kj'))$('kj').innerHTML=KANJI.map(k=>`<div><button class="dk" data-ink="${k[0]}" data-mute="1" aria-label="Watch ${k[0]} being written">${ink(k[0])}</button><div><strong>${k[1]}</strong><small lang="ja">${k[2]} (${k[3]})</small><small>${k[4]}</small></div>${spk(k[3])}</div>`).join('');
const ALL=[...LESSONS.flatMap(l=>l.words),...MORE];let hid=false;
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC');
const vocab=()=>{const f=plain($('find').value.trim()),r=ALL.filter(w=>!f||w.some(x=>plain(x).includes(f)));$('count').textContent=r.length?r.length+(r.length===1?' word':' words'):'No match. Try another spelling.';$('vocab').innerHTML=r.map(w=>`<div class="w"><div><strong lang="ja">${w[0]}</strong><small>${w[1]===w[0]?'':w[1]+' · '}${w[2]}</small>${hid?'<span class="soft">…</span>':w[3]}${hid?'':tipD(w[0])}</div>${spk(w[0]==='何'?'なに':w[0])}</div>`).join('')};
if($('find')){$('find').oninput=vocab;$('hide').onclick=()=>{hid=!hid;$('hide').setAttribute('aria-pressed',hid);$('hide').textContent=hid?'Show meanings':'Hide meanings';vocab()};vocab()}


/* daily review. mem.r: word → [box, day it is due]. Each right answer moves a word up a box and pushes it further away. */
const GAP=[1,2,4,8,16,35],NEW=8,key=w=>w[0],wsay=w=>w[0]==='何'?'なに':w[0];let R=null;
const seen=()=>Object.keys(mem.r||{}).length,known=()=>Object.values(mem.r||{}).filter(x=>x[0]>=3).length;
const nextExam=()=>{const n=new Date();for(let y=n.getFullYear();;y++)for(const m of[6,11]){const d=new Date(y,m,1);d.setDate(1+(7-d.getDay())%7);if(d>n)return d}};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const nice=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const card=(w,t)=>{const b=(mem.r[key(w)]||[0])[0],ka=w[0]!==w[1];t=t||(b===0?'mean':b===1?'hear':b===2&&ka?'read':'word');
 const col={mean:3,hear:3,read:1,word:0}[t],pool=ALL.filter(x=>x!==w&&x[col]!==w[col]&&x[3]!==w[3]),same=pool.filter(x=>x[4]&&x[4]===w[4]);
 const o=[w[col]];for(const x of pick(same.length>=3?same:pool,60)){if(!o.includes(x[col]))o.push(x[col]);if(o.length===4)break}
 return {w,t,o,ord:mix(o.length)}};
const plan=extra=>{mem.r=mem.r||{};const t=today(),nw=mem.nw&&mem.nw[0]===t?mem.nw[1]:0,due=ALL.filter(w=>mem.r[key(w)]&&mem.r[key(w)][1]<=t).slice(0,30),fresh=ALL.filter(w=>!mem.r[key(w)]).slice(0,extra||Math.max(0,NEW-nw)),Q=due.map(w=>({w}));
 for(let i=0;i<fresh.length;i+=4){const g=fresh.slice(i,i+4);g.forEach(w=>Q.push({w,intro:1}));mix(g.length).forEach(k=>Q.push({w:g[k]}))}return Q};
const rev=()=>{const el=$('rev');mem.r=mem.r||{};el.previousElementSibling.hidden=el.previousElementSibling.previousElementSibling.hidden=!!R;
 if(!R){const Q=plan(),u=dueN(),f=Q.filter(q=>q.intro).length,k=streak(),D=new Set(mem.days||[]),t=today(),ex=mem.exam&&new Date(mem.exam+'T00:00'),left=ex?Math.ceil((ex-new Date())/864e5):0,rest=ALL.length-seen();
  el.innerHTML=`<div class="two rv"><div class="up ctr"><p class="huge" style="font-size:52px;margin:0">${Q.length?u+f:'✓'}</p><h2 class="h3">${Q.length?'words for today':'Done for today'}</h2><p class="soft">${Q.length?[u?u+' to review':'',f?f+' new':''].filter(Boolean).join(', ')+'. About '+Math.max(2,Math.ceil((u+f*2.5)/6))+' minutes.':rest?'Come back tomorrow, or learn a few more now.':'You’ve met every word on the list.'}</p>${Q.length?'<button class="go" data-rs="1" style="width:100%">Start</button>':rest?'<button data-rs="8" style="width:100%">Learn 8 more</button>':''}</div>
  <div><div class="dn"><div class="row" style="justify-content:space-between"><h2 class="h3" style="margin:0">${k?k+'-day streak':'Start a streak today'}</h2>${slowB()}</div><div class="wk" aria-label="Last seven days">${[6,5,4,3,2,1,0].map(n=>`<span class="${D.has(t-n)?'on':''}">${'SMTWTFS'[new Date(Date.now()-n*864e5).getDay()]}</span>`).join('')}</div><p class="soft" style="margin:0">${seen()} of ${ALL.length} words started, ${known()} known well.</p></div>
  <div class="dn" style="margin-top:20px"><h2 class="h3">${ex&&left>0?left+(left===1?' day':' days')+' to your exam':'When is your exam?'}</h2>${ex&&left>0?`<p class="soft">${nice(ex)}. ${rest?`At 8 new words a day, you’ll have met this whole list by ${nice(new Date(Date.now()+Math.ceil(rest/NEW)*864e5))}.`:'You’ve met the whole list, so keep reviewing.'}</p>`:`<p class="soft">The JLPT is usually on the first Sunday of July and December. Check the date with your test centre.</p><button data-ex="${iso(nextExam())}">Use ${nice(nextExam())}</button>`}<label class="soft" style="display:block;margin-top:12px">${ex&&left>0?'Change the date':'Or choose another date'} <input type="date" id="exd" value="${mem.exam||''}" min="${iso(new Date())}"></label></div></div></div>`;return}
 if(R.i>=R.Q.length){el.innerHTML=`<div class="up ctr" style="padding:34px 20px"><div class="stamp">合格</div><h2 style="margin:12px 0 0">Finished for today</h2><p>${R.n?`${R.ok} of ${R.n} right the first time. `:''}${streak()}-day streak.</p><p class="soft">Words you know well come back later. Words you missed come back tomorrow.</p><div class="row" style="justify-content:center"><a class="btn go" href="/listening">Listening practice</a><button data-rh="1">Back to my review</button></div></div>`;return}
 const q=R.Q[R.i],w=q.w,ka=w[0]!==w[1],bar=`<div class="pb"><div><span>${q.intro?'New word':q.again?'One you missed':'Review'}</span><span class="soft">${R.i+1} of ${R.Q.length}</span></div><i style="--p:${R.i/R.Q.length}"></i></div>`;
 if(q.intro){el.innerHTML=bar+`<div class="up ctr"><p class="huge" lang="ja" style="font-size:clamp(40px,11vw,66px)">${w[0]}</p><p class="soft">${ka?w[1]+' · ':''}${w[2]}</p><p class="ex">${w[3]}</p>${spk(wsay(w),'lg')}${tip(w[0])}<button class="go" data-rn="1" style="width:100%;margin-top:18px">Next</button></div><p style="margin-top:14px;text-align:center">${slowB()}</p>`;return}
 if(!q.c)q.c=card(w,q.again);const c=q.c,sh=q.a!=null,ja=c.t==='read'||c.t==='word';
 el.innerHTML=bar+`<div class="up"><div class="ctr" style="margin-bottom:18px"><p class="soft">${{mean:'What does it mean?',hear:'Listen. What does it mean?',read:'How do you read it?',word:'Which word is it?'}[c.t]}</p>${c.t==='hear'&&!sh?'':c.t==='word'?`<p class="ex">${w[3]}</p>`:`<p class="huge" lang="ja" style="font-size:clamp(36px,10vw,60px)">${w[0]}</p>`}${sh?`<p class="soft">${ka?w[1]+' · ':''}${w[2]}</p>`:c.t==='mean'&&ka?`<p class="soft">${w[1]}</p>`:''}${sh||c.t==='hear'||c.t==='mean'?spk(wsay(w),'lg'):''}</div><div ${ja?'lang="ja"':''}>${opts(c.o,c.ord,q.a,sh,0)}</div>${sh?`<p class="why"><b>${q.a===0?'Right.':'Not this time.'}</b> <span lang="ja">${w[0]}</span> means “${w[3]}”.</p>${q.a!==0?tip(w[0]):''}<div class="nx"><span></span><button class="go" data-rn="1">Next</button></div>`:''}</div>`};
const auto=()=>{const q=R&&R.Q[R.i];if(q&&(q.intro||(q.c&&(q.c.t==='hear'||q.c.t==='mean'))))say(wsay(q.w))};
const revTap=(b,D)=>{const t=today();
 if(D.rs){R={Q:plan(+D.rs>1?+D.rs:0),i:0,ok:0,n:0};rev();auto();scrollTo(0,0)}
 else if(D.rh){R=null;rev()}
 else if(D.ex){mem.exam=D.ex;save();rev()}
 else if(D.rn){const q=R.Q[R.i];if(q.intro){mem.r[key(q.w)]=[0,t,stamp()];mem.nw=mem.nw&&mem.nw[0]===t?[t,mem.nw[1]+1]:[t,1];save()}R.i++;if(R.i>=R.Q.length&&window.gtag)gtag('event','review_complete',{words:R.n});rev();auto()}
 else if(D.q&&R){const q=R.Q[R.i],k=key(q.w),x=mem.r[k]||[0,t];q.a=+D.o;mark();
  if(q.a===0){if(q.again)mem.r[k]=[0,t+1,stamp()];else{R.ok++;mem.r[k]=[Math.min(x[0]+1,5),t+GAP[Math.min(x[0],5)],stamp()]}}else{mem.r[k]=[0,t,stamp()];R.Q.push({w:q.w,again:q.c.t})}
  if(!q.again)R.n++;save();rev();say(wsay(q.w))}};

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
const mdone=()=>{const c=document.querySelectorAll('[data-mc]');c.forEach(x=>x.classList.toggle('ok',!!(mem.mc&&mem.mc[x.dataset.mc]!=null)));if($('mstat')){const n=Object.keys(mem.mc||{}).length;$('mstat').textContent=n?`${n} of ${c.length} sets done.`:''}};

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
 else if(b.closest('#rev'))revTap(b,D);
 else if(b.closest('#lis'))lisTap(b,D);
 else if(b.closest('#mic'))micTap(b,D);
 else if(D.ink){b.innerHTML=ink(D.ink,1);if(!D.mute)say(D.ink)}
 else if(D.k||D.re){const x=b.closest('.lb'),i=+(D.k||D.re);if(D.k){x.querySelectorAll('[data-k]').forEach(y=>y.setAttribute('aria-pressed',y===b));say(HI[i])}const p=x.querySelector('.pad');p.innerHTML=padH(x.dataset.kt,i);if(D.k&&innerWidth<=700&&p.getBoundingClientRect().top<120)p.scrollIntoView({block:'center',behavior:'smooth'})}
 else if(D.mi){M[D.mi]=1;mini();say(D.mi==='c'?'ねこ':'いぬ')}
 else if(D.ms){M.s=+D.ms;mini();if(M.s===1)say('ねこです。')}
 else if(D.ma){M.a=+D.ma;mini();say('いぬです。')}
 else if(b.closest('#cls'))player2(b,D);
 else if(D.q&&T&&!T.fin){const i=+D.q;T.a[i]=+D.o;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('ans').textContent=T.a.filter(x=>x!=null).length+' of '+TEST.length+' answered'}
 else if(b.id==='go'||b.id==='redo'){T={end:Date.now()+12e5,ord:TEST.map(q=>mix(q[2].length)),a:Array(TEST.length).fill(null),fin:false};mock();scrollTo(0,0)}
 else if(b.id==='fin')finish()});

/* start whatever this page holds */
course();
if($('mini'))mini();
if($('mock'))mock();
if($('rev')){rev();$('rev').addEventListener('change',e=>{if(e.target.id==='exd'&&e.target.value){mem.exam=e.target.value;save();rev()}})}
if($('lis'))lis();
if($('mic'))micro();
mdone();
if($('cls')){const c=+$('cls').dataset.c,f=CL[c-1].st.findIndex((x,i)=>!done(c,i));P.c=c;open(f<0?0:f)}
}
