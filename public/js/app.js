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
const save=()=>{try{localStorage.setItem('skilldojo',JSON.stringify(mem))}catch(e){}course()};
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)};
const mix=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},pick=(a,n)=>mix(a.length).slice(0,n).map(i=>a[i]);
/* audio */
const syn=window.speechSynthesis;let player,lit;
const quiet=()=>{if(lit)lit.classList.remove('pl');lit=null};
const voice=()=>{const v=syn?syn.getVoices().filter(x=>/^ja/i.test(x.lang)):[];const score=x=>/natural|neural|premium|enhanced/i.test(x.name)?3:/google|siri|o-ren|nanami/i.test(x.name)?2:/compact|eloquence/i.test(x.voiceURI)?0:1;return v.sort((a,b)=>score(b)-score(a))[0]};
if(syn){try{syn.getVoices()}catch(e){}}
const say=(t,b)=>{if(player)player.pause();if(syn)syn.cancel();quiet();if(b){lit=b;b.classList.add('pl')}const mine=b,end=()=>{if(lit===mine)quiet()};
 if(REC[t]){player=new Audio(REC[t]);player.onended=end;player.play().catch(()=>{end();toast('The recording couldn’t play. Try again.')});return}
 if(!syn||!window.SpeechSynthesisUtterance){end();toast('This browser can’t play the audio. Open the page in Chrome or Safari.');return}
 const u=new SpeechSynthesisUtterance(t),v=voice();u.lang='ja-JP';if(v)u.voice=v;u.rate=.85;u.onend=end;
 u.onerror=e=>{end();if(!/interrupted|canceled/.test(e.error)&&!mem.told&&(mem.told=1))toast('No Japanese voice found. Add Japanese in your phone’s text-to-speech settings.')};syn.speak(u);setTimeout(end,9000)};
const spk=(t,c)=>`<button class="sp ${c||''}" data-say="${t}" aria-label="Play ${t}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5v15l13-7.5z"/></svg></button>`;
/* stroke-by-stroke drawing */
const ink=(c,go)=>`<svg class="sk" viewBox="0 0 109 109" role="img" aria-label="${c}">${SK[c].map(d=>`<path class="bgk" d="${d}"/>`).join('')}${SK[c].map((d,i)=>`<path d="${d}" ${go?`class="dr" pathLength="1" style="animation-delay:${.15+i*.6}s"`:''}/>`).join('')}</svg>`;


const opts=(o,ord,a,show,i)=>`<div class="opts">${ord.map(k=>`<button data-q="${i}" data-o="${k}" aria-pressed="${a===k}" class="${show?(k===0?'ok':a===k?'no':''):''}" ${show?'disabled':''}>${o[k]}${show&&k===0?' ✓':show&&a===k?' ✗':''}</button>`).join('')}</div>`;

/* course list */
let byLesson=false;
const done=(c,s)=>!!(mem.cl[c]&&mem.cl[c][s]),full=c=>CL[c-1].st.every((x,i)=>done(c,i)),mins=c=>CL[c-1].st.reduce((a,x)=>a+x.m,0);
const course=()=>{const ids=CL.map((x,i)=>i+1),n=ids.find(c=>!full(c)),d=ids.filter(full).length,txt=!n?'Take the practice test':d||mem.cl[n]?'Continue: class '+n:'Start class 1';
 ['cta','cta2'].forEach(i=>{$(i).href=n?'#class-'+n:'#mock-test';$(i).textContent=txt});$('cstat').textContent=CL.length+' classes'+(d?', '+d+' finished.':'.');
 const li=c=>{const x=CL[c-1];return `<li class="${full(c)?'ok':c===n?'now':''}"><i>${full(c)?'✓':c}</i><a class="up" href="#class-${c}"><span><em>Class ${c}</em><b>${x.t}</b><span class="soft">${x.sub?x.sub+' · ':''}${x.st.length} steps · ${mins(c)} min</span></span></a></li>`};
 $('clist').innerHTML=byLesson?['Letters',...LESSONS.map((l,i)=>`Lesson ${i+1}: ${l.t}`)].map((t,g)=>`<div class="up grp"><h3 style="margin:0 0 4px">${t}</h3><p class="soft" style="margin:0">${g?LESSONS[g-1].goal:'Hiragana, sound marks and katakana.'}</p><div class="row">${ids.filter(c=>CL[c-1].g===g).map(c=>`<a class="btn" href="#class-${c}">${full(c)?'✓ ':''}${g?CL[c-1].t.split(': ')[1].replace(/^./,m=>m.toUpperCase()):CL[c-1].t}</a>`).join('')}</div></div>`).join(''):`<ol class="tl">${ids.map(li).join('')}<li><i>試</i><a class="up" href="#mock-test"><span><em>Checkpoint</em><b>N5 practice test</b><span class="soft">20 questions · 20 min</span></span></a></li></ol>`};
$('mc').onclick=()=>{byLesson=false;seg()};$('ml').onclick=()=>{byLesson=true;seg()};const seg=()=>{$('mc').setAttribute('aria-pressed',!byLesson);$('ml').setAttribute('aria-pressed',byLesson);course()};
$('later').innerHTML=TOPICS.slice(LESSONS.length).map(t=>`<li>${t}</li>`).join('');

/* letters */
const padH=(k,i)=>`<div>${ink((k?KA:HI)[i],1)}</div><div><b>${RO[i]}</b><div class="row"><button class="go" data-say="${HI[i]}">Hear it</button><button data-re="${i}">Write again</button></div></div>`;
const lbox=(k,a,b)=>`<div class="lb" data-kt="${k?1:''}"><div class="pad dn">${padH(k,a)}</div><div class="kana">${(k?KA:HI).slice(a,b+1).map((x,j)=>x==='-'?'<span></span>':`<button data-k="${a+j}" aria-pressed="${!j}"><span lang="ja">${x}</span><small>${RO[a+j]}</small></button>`).join('')}</div></div>`;
const chart=k=>{$('hira').setAttribute('aria-pressed',!k);$('kata').setAttribute('aria-pressed',!!k);$('kbox').innerHTML=lbox(k,0,50)};$('hira').onclick=()=>chart(0);$('kata').onclick=()=>chart(1);

/* quizzes: {p question, h hint, s spoken text, o [right, wrong…], w reason} */
const pairs=(A,a,b)=>A.slice(a,b+1).map((x,i)=>[x,RO[a+i]]).filter(x=>x[0]!=='-');
const two=A=>{const r=[];for(let i=0;i<A.length;i+=2)r.push([A[i],A[i+1]]);return r};
const lq=(P,n)=>pick(P,n).map(([k,r])=>({p:k,big:1,s:k,o:[r,...pick([...new Set(P.map(x=>x[1]))].filter(x=>x!==r),2)],w:`${k} is ${r}.`}));
const wq=(i,n)=>pick(LESSONS[i].words,n).map((w,j)=>{const oth=pick(LESSONS[i].words.filter(x=>x!==w),2),sh=x=>`${x[1]} (${x[2]})`;return j%2?{p:`How do you say “${w[3]}”?`,o:[sh(w),...oth.map(sh)],w:`${w[1]} means “${w[3]}”.`}:{p:w[1],big:1,h:w[2],s:w[0]==='何'?'なに':w[0],o:[w[3],...oth.map(x=>x[3])],w:`${w[1]} means “${w[3]}”.`}});
const make=q=>{const h1=pairs(HI,0,24),h2=pairs(HI,25,50);if(q==='h1')return lq(h1,10);if(q==='h2')return lq(h2,10);if(q==='hall')return lq([...h1,...h2],10);if(q==='mk')return lq([...two(MARK).filter(x=>!'ぢづ'.includes(x[0])),...two(SMALL)],10);if(q==='k')return lq(pairs(KA,0,50),10);
 const i=+q.slice(1);if(q[0]==='w')return wq(i,8);const G=LESSONS[i].gram;
 return [...wq(i,3),...G.slice(0,3).map(g=>({p:'Listen. What does it mean?',s:g[2],o:[g[3],...pick(G.filter(x=>x!==g).map(x=>x[3]),2)],w:`You heard: ${g[2]}`})),...RX[i].q.map(x=>({p:x[0],h:x[1],o:x[2],w:x[3]}))]};
const newQuiz=q=>{const Q=make(q);return {q,Q:Q.map(x=>({...x,ord:mix(x.o.length)})),line:Q.map((x,i)=>i),i:0,a:null,ok:0,seen:0}};

/* class player. P: c class, s step, z state of the step */
let P={v:3,c:0,s:0,z:{}};
const step=()=>CL[P.c-1].st[P.s];
const open=(s,go)=>{P.s=s;const x=step();P.z=x.y==='quiz'?{on:0}:x.y==='order'?{i:0,got:[],ord:mix(PR[x.l].order[0].length-1)}:{i:0,show:0};draw();if(go)$('step').scrollIntoView({block:'start',behavior:'smooth'})};
const tick2=()=>{const c=P.c;(mem.cl[c]=mem.cl[c]||[])[P.s]=1;mem.cl[c]=CL[c-1].st.map((x,i)=>mem.cl[c][i]?1:0);save()};
const draw=()=>{const C=CL[P.c-1],n=C.st.length,end=P.s>=n,dn=C.st.filter((x,i)=>done(P.c,i)).length;
 $('cls').innerHTML=`<a class="btn" href="#courses" style="min-height:44px;padding:8px 16px">All classes</a><h1 style="font-size:clamp(28px,4.6vw,40px);margin:20px 0 8px">Class ${P.c}</h1><p><span class="tag" style="font-size:15.5px">${C.t}</span>${C.sub?` <span class="tag" style="font-size:15.5px">${C.sub}</span>`:''}</p>
 <div class="dn"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Today’s class</h3><span class="soft">${n} steps · about ${mins(P.c)} min</span></div><ol class="sl">${C.st.map((x,i)=>`<li><button data-st="${i}" ${i===P.s?'aria-current="step"':''} class="${done(P.c,i)?'ok':''}"><i>${done(P.c,i)?'✓':i+1}</i><span>${x.n}<small>${x.y==='quiz'?make(x.q).length+' questions · 70% to pass':x.d}</small></span><small>${x.m} min</small></button></li>`).join('')}</ol></div>
 <div class="pb"><div><span>${end?'Class finished':`Step ${P.s+1} of ${n}: ${step().n}`}</span><span class="soft">${dn}/${n} done</span></div><i style="--p:${dn/n}"></i></div><div id="step"></div>`;body()};
const nextBtn=(l)=>`<div class="nx"><span></span><button class="go" data-next="1">${l||(P.s<CL[P.c-1].st.length-1?'Next step: '+CL[P.c-1].st[P.s+1].n.replace(/^[A-Z](?=[a-z])/,m=>m.toLowerCase()):'Finish the class')}</button></div>`;
const body=still=>{const C=CL[P.c-1],z=P.z;let h='';
 if(P.s>=C.st.length){const nx=CL[P.c];h=`<div class="ctr" style="padding:16px 0 24px"><div class="stamp">${full(P.c)?'合格':'また'}</div><h2 style="margin:10px 0 0">${full(P.c)?'Class '+P.c+' done':'Nearly there'}</h2><p>${full(P.c)?'You finished every step.':'One or more steps isn’t ticked yet. You can go back to it from the list above.'}</p></div><div class="up" style="margin-bottom:20px"><h3>Homework</h3><p style="margin:0">${C.hw}</p></div><div class="up"><h3>Next class</h3><p style="margin:0">${nx?nx.t+(nx.sub?'. '+nx.sub:'')+'.':'You’ve reached the end of the open lessons. Try the N5 practice test.'}</p></div><div class="nx"><a class="btn" href="#courses">All classes</a><a class="btn go" href="${nx?'#class-'+(P.c+1):'#mock-test'}">${nx?'Start class '+(P.c+1):'Practice test'}</a></div>`}
 else{const x=step(),y=x.y;h=`<p class="how soft">${HOW[y]}</p>`;
 if(y==='letters')h+=lbox(x.k,x.a,x.b)+nextBtn();
 if(y==='marks'){h+=`<p>${x.s?'A small ゃ, ゅ or ょ joins the letter before it, and the two are said as one sound.':'Two small strokes make the sound heavier: k turns into g, s into z, t into d and h into b. A small circle turns h into p.'}</p><div class="kana" ${x.s?'style="grid-template-columns:repeat(3,minmax(0,1fr))"':''}>${two(x.s?SMALL:MARK).map(([k,r])=>`<button data-say="${k}"><span lang="ja">${k}</span><small>${r}</small></button>`).join('')}</div>`+nextBtn()}
 if(y==='words'){const W=LESSONS[x.l].words;h+=`<div class="seg" style="margin:0 0 22px"><button data-wm="0" aria-pressed="${!z.card}">List</button><button data-wm="1" aria-pressed="${!!z.card}">Flashcards</button></div>`;
  if(z.card){const w=W[z.i];h+=`<div class="up ctr" style="min-height:310px;align-content:center"><p class="soft">${z.i+1} of ${W.length}</p><p class="huge" lang="ja" style="font-size:clamp(36px,9vw,60px)">${w[1]}</p>${z.show?`<p class="soft">${w[2]}${w[0]!==w[1]?' · '+w[0]:''}</p><p class="ex">${w[3]}</p>`:'<button data-show="1">Show the meaning</button>'}${spk(w[0]==='何'?'なに':w[0],'lg')}</div><div class="nx" style="margin-top:20px"><button data-go="-1" ${z.i?'':'disabled'}>Back</button>${z.i<W.length-1?'<button data-go="1">Next word</button>':'<button data-go="0">Start again</button>'}</div>`}
  else h+=`<div class="wd">${W.map((w,i)=>{const e=EX[x.l][i];return `<div class="wc up"><div><strong lang="ja">${w[1]}</strong> ${w[0]!==w[1]?`<span class="soft" lang="ja">${w[0]}</span>`:''}<p class="soft">${w[2]}</p><p><b>${w[3]}</b></p></div>${spk(w[0]==='何'?'なに':w[0])}<details><summary>Example</summary><div class="exb dn"><div><p class="ex" lang="ja" style="font-size:20px">${e[0]}</p><p class="soft">${e[1]}</p><p>${e[2]}</p></div>${spk(e[0])}</div></details></div>`}).join('')}</div>`;h+=nextBtn()}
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
 else if(D.q){z.a=+D.o;const f=z.i<z.Q.length;if(z.a===0){if(f)z.ok++}else z.line.push(z.line[z.i]);body(1)}};

/* 30-second class on the home page */
const CAT=`<svg viewBox="0 0 150 140" aria-hidden="true"><g class="tail"><path d="M112 118q28-4 22-34" fill="none" stroke="#e08a3c" stroke-width="11" stroke-linecap="round"/></g><path fill="#e08a3c" d="M40 130q-4-46 34-48 40 2 38 48z"/><path fill="#c9732a" d="M94 92q18 12 18 38H92z"/><path fill="#e08a3c" d="m40 24 20 14h28l20-14 2 38q-2 30-36 30T38 62z"/><path fill="#f7c9a0" d="m46 34 10 8-9 9zM102 34l-10 8 9 9z"/><path fill="#fff4e4" d="M58 70q16-12 32 0-2 18-16 18T58 70zM60 130q0-26 14-28 14 2 14 28z"/><g class="eye" fill="#2b3042"><ellipse cx="60" cy="58" rx="4.5" ry="6"/><ellipse cx="88" cy="58" rx="4.5" ry="6"/></g><path fill="#cf3a2b" d="M70 70h8l-4 5z"/><path d="M50 74H34M50 79l-15 4M98 74h16M98 79l15 4M74 75v4q-5 5-9 1M74 79q5 5 9 1" fill="none" stroke="#2b3042" stroke-width="2" stroke-linecap="round"/></svg>`;
const DOG=`<svg viewBox="0 0 150 140" aria-hidden="true"><g class="wag2"><path d="M110 108q22-6 20-26" fill="none" stroke="#f4ead9" stroke-width="13" stroke-linecap="round"/></g><path fill="#f4ead9" d="M40 130q-4-46 34-48 40 2 38 48z"/><path fill="#ddcdb2" d="M94 92q18 12 18 38H92z"/><path fill="#cf3a2b" d="M50 86q24 14 48 0v9q-24 13-48 0z"/><circle cx="74" cy="100" r="6" fill="#e9b949"/><path fill="#f4ead9" d="M42 50q0-28 32-28t32 28q0 40-32 40T42 50z"/><path fill="#8a5a3a" d="M50 26q-22-2-24 24 0 18 12 20 10-14 14-36zM98 26q22-2 24 24 0 18-12 20-10-14-14-36z"/><g class="eye" fill="#2b3042"><circle cx="60" cy="55" r="5"/><circle cx="88" cy="55" r="5"/></g><ellipse cx="74" cy="68" rx="7" ry="5" fill="#2b3042"/><path d="M74 73v5q-6 6-11 1M74 78q6 6 11 1" fill="none" stroke="#2b3042" stroke-width="2.2" stroke-linecap="round"/><path fill="#ec8a86" d="M70 81h9q0 9-4.500 9T70 81z"/></svg>`;
let M={s:0,c:0,d:0,a:null};
const mini=()=>{const p=(k,r,m,s,id)=>`<button data-mi="${id}">${s}<span lang="ja">${k}</span><small>${r}</small><span class="${M[id]?'m':'soft'}" style="font-size:17px">${M[id]?m:'Tap'}</span></button>`;
 const H=[`<h3>Tap both animals</h3><p>Hear the word and see what it means.</p><div class="pics">${p('ねこ','neko','cat',CAT,'c')}${p('いぬ','inu','dog',DOG,'d')}</div>${M.c&&M.d?'<button class="go" data-ms="1" style="margin-top:20px;width:100%">Next</button>':''}`,
 `<h3>Now make a sentence</h3><p>Add です (desu) and you can say what something is.</p><div class="ctr up"><div style="width:120px">${CAT}</div><p class="ex" lang="ja" style="font-size:30px">ねこです。</p><p class="soft">Neko desu.</p><p>It’s a cat.</p>${spk('ねこです。','lg')}</div><button class="go" data-ms="2" style="margin-top:20px;width:100%">Next</button>`,
 `<h3>Your turn</h3><p>What do you say when you see this one?</p><div style="width:130px;margin:0 auto 14px">${DOG}</div><div class="opts">${[['ねこです。 (Neko desu)',0],['いぬです。 (Inu desu)',1]].map(([t,k])=>`<button data-ma="${k}" ${M.a!=null?'disabled':''} class="${M.a!=null?(k?'ok':M.a===k?'no':''):''}">${t}</button>`).join('')}</div>${M.a!=null?`<p class="why"><b>${M.a?'Right.':'That one means cat.'}</b> いぬです。 means “It’s a dog.” That’s how a class works.</p><a class="btn go" href="#class-1" style="width:100%">Start class 1</a>`:''}`];
 $('mini').innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="tag">30-second class</span><span class="soft" style="font-size:15px">Step ${M.s+1} of 3</span></div><div class="dots">${[0,1,2].map(i=>`<i class="${i<=M.s?'on':''}"></i>`).join('')}</div>${H[M.s]}`};

/* practice test */
let T=null,tick;
const left=()=>Math.max(0,Math.ceil((T.end-Date.now())/1000)),fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const mock=()=>{clearInterval(tick);
 if(!T){$('mock').innerHTML=`<div class="band"><div class="in two"><div><h1>N5 practice test</h1><p>20 questions, 20 minutes. This one has no romaji, so do the three lessons first. You’ll need sound for the last five questions.</p><button class="go" id="go">Start the test</button></div><div><h3>About the real exam</h3><p>This is a short practice test, so its score is only a guide. The full N5 is marked out of 180. You need 80 overall, with at least 38 of 120 in language and reading, and 19 of 60 in listening.</p><p><a href="https://www.jlpt.jp/e/">Check the format on the JLPT site</a></p></div></div></div>`;return}
 const secs=[...new Set(TEST.map(q=>q[0]))],right=s=>TEST.filter((q,i)=>(!s||q[0]===s)&&T.a[i]===0).length;
 const qs=secs.map(s=>`<h2 style="margin-top:34px">${s}</h2>`+TEST.map((q,i)=>q[0]!==s?'':`${q[4]&&TEST[i-1][4]!==q[4]?`<p class="pass" lang="ja">${q[4]}</p>`:''}<div class="q"><p>${i+1}. ${q[1]}</p>${q[5]?`<button data-say="${q[5]}" style="margin-bottom:12px">Play audio</button>`:''}${opts(q[2],T.ord[i],T.a[i],T.fin,i)}${T.fin?`<p class="why">${T.a[i]==null?'Not answered. ':''}${q[3]}</p>`:''}</div>`).join('')).join('');
 $('mock').innerHTML=T.fin?`<div class="band"><div class="in"><h1>You got ${right()} of ${TEST.length}</h1>${secs.map(s=>{const t=TEST.filter(q=>q[0]===s).length,r=right(s);return `<div class="res"><span>${s}</span><i style="--w:${r/t*100}%"></i><b>${r}/${t}</b></div>`}).join('')}<button class="go" id="redo" style="margin-top:14px">Take it again</button>${qs}</div></div>`
 :`<div class="bar"><span id="ans"></span><span id="clock" role="timer"></span></div><div class="band" style="padding-top:8px"><div class="in">${qs}<button class="go" id="fin" style="margin-top:20px">Finish and see my score</button></div></div>`;
 if(!T.fin){const up=()=>{$('ans').textContent=T.a.filter(x=>x!=null).length+' of '+TEST.length+' answered';if(!left()){finish();return}$('clock').textContent=fmt(left())+' left'};up();if(!T.fin)tick=setInterval(up,1000)}};
const finish=()=>{T.fin=true;mem.test=1;save();mock();if(location.hash==='#mock-test')scrollTo(0,0)};


/* words, kanji */
$('kj').innerHTML=KANJI.map(k=>`<div><button class="dk" data-ink="${k[0]}" data-mute="1" aria-label="Watch ${k[0]} being written">${ink(k[0])}</button><div><strong>${k[1]}</strong><small lang="ja">${k[2]} (${k[3]})</small><small>${k[4]}</small></div>${spk(k[3])}</div>`).join('');
const ALL=[...LESSONS.flatMap(l=>l.words),...MORE];let hid=false;
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC');
const vocab=()=>{const f=plain($('find').value.trim()),r=ALL.filter(w=>!f||w.some(x=>plain(x).includes(f)));$('count').textContent=r.length?r.length+(r.length===1?' word':' words'):'No match. Try another spelling.';$('vocab').innerHTML=r.map(w=>`<div class="w"><div><strong lang="ja">${w[0]}</strong><small>${w[1]===w[0]?'':w[1]+' · '}${w[2]}</small>${hid?'<span class="soft">…</span>':w[3]}</div>${spk(w[0]==='何'?'なに':w[0])}</div>`).join('')};
$('find').oninput=vocab;$('hide').onclick=()=>{hid=!hid;$('hide').setAttribute('aria-pressed',hid);$('hide').textContent=hid?'Show meanings':'Hide meanings';vocab()};


document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.say)say(D.say,b);
 else if(D.ink){b.innerHTML=ink(D.ink,1);if(!D.mute)say(D.ink)}
 else if(D.k||D.re){const x=b.closest('.lb'),i=+(D.k||D.re);if(D.k){x.querySelectorAll('[data-k]').forEach(y=>y.setAttribute('aria-pressed',y===b));say(HI[i])}const p=x.querySelector('.pad');p.innerHTML=padH(x.dataset.kt,i);if(D.k&&innerWidth<=700&&p.getBoundingClientRect().top<120)p.scrollIntoView({block:'center',behavior:'smooth'})}
 else if(D.mi){M[D.mi]=1;mini();say(D.mi==='c'?'ねこ':'いぬ')}
 else if(D.ms){M.s=+D.ms;mini();if(M.s===1)say('ねこです。')}
 else if(D.ma){M.a=+D.ma;mini();say('いぬです。')}
 else if(b.closest('#cls'))player2(b,D);
 else if(D.q&&T&&!T.fin){const i=+D.q;T.a[i]=+D.o;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('ans').textContent=T.a.filter(x=>x!=null).length+' of '+TEST.length+' answered'}
 else if(b.id==='go'||b.id==='redo'){T={end:Date.now()+12e5,ord:TEST.map(q=>mix(q[2].length)),a:Array(TEST.length).fill(null),fin:false};mock();scrollTo(0,0)}
 else if(b.id==='fin')finish()});

let first=true;
const route=()=>{const h=location.hash.slice(1)||'home',m=/^(class|lesson)-(\d+)$/.exec(h);let v=h;
 if(m){const c=m[1]==='class'?+m[2]:2+m[2]*3;if(CL[c-1]){v='class';if(P.c!==c||P.s>=CL[c-1].st.length){P.c=c;const f=CL[c-1].st.findIndex((x,i)=>!done(c,i));open(f<0?0:f)}else draw()}}
 if(!$('v-'+v))v='home';document.querySelectorAll('.view').forEach(s=>s.hidden=s.id!=='v-'+v);
 document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==='#'+(v==='class'?'courses':v==='kanji'?'vocabulary':v);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(syn)syn.cancel();quiet();if(!first)scrollTo(0,0);first=false};
addEventListener('hashchange',route);
const start=d=>{if(d&&d.T)T=d.T;if(d&&d.P&&d.P.v===3)P=d.P;if(d&&d.M)M=d.M;if(d&&d.f)$('find').value=d.f;course();chart(0);mini();vocab();mock();route()};
start({});
}
