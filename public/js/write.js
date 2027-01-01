/* Writing course player. Data: WRITE (one lesson), written into the page by build.mjs. Type with English letters, kana or a Japanese keyboard. */
(()=>{const el=document.getElementById('wrt');if(!el)return;const {say,spk,save,mark,streak,quiet,clip}=SDK,W=window.WRITE;
/* English letters to kana, the way a Japanese keyboard does it */
const T={};const row=(c,s)=>[...s].forEach((k,i)=>{if(k!==' ')T[c+'aiueo'[i]]=k});
[['','あいうえお'],['k','かきくけこ'],['s','さしすせそ'],['t','たちつてと'],['n','なにぬねの'],['h','はひふへほ'],['m','まみむめも'],['y','や ゆ よ'],['r','らりるれろ'],['l','らりるれろ'],['w','わ   を'],['g','がぎぐげご'],['z','ざじずぜぞ'],['d','だぢづでど'],['b','ばびぶべぼ'],['p','ぱぴぷぺぽ']].forEach(x=>row(...x));
Object.assign(T,{shi:'し',chi:'ち',tsu:'つ',fu:'ふ',ji:'じ','-':'ー',',':'、','.':'。','?':'？','!':'！',xtu:'っ',xtsu:'っ'});
for(const [c,k] of Object.entries({ky:'き',gy:'ぎ',sh:'し',sy:'し',j:'じ',jy:'じ',zy:'じ',ch:'ち',ty:'ち',cy:'ち',ny:'に',hy:'ひ',by:'び',py:'ぴ',my:'み',ry:'り'}))for(const [v,s] of [['a','ゃ'],['u','ゅ'],['o','ょ']])T[c+v]=k+s;
Object.assign(T,{fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ',she:'しぇ',che:'ちぇ',je:'じぇ',thi:'てぃ',dhi:'でぃ'});
const kana=(s,loose,end)=>{s=s.toLowerCase().replace(/[āīūēō]/g,c=>({'ā':'aa','ī':'ii','ū':'uu','ē':'ee','ō':'ou'})[c]);let o='',i=0;while(i<s.length){const c=s[i],n=s[i+1];
  if(c==='n'&&(n==="'"||n==='’')){o+='ん';i+=2;continue}
  if(c==='n'&&n==='n'){o+='ん';i+=loose?1:2;continue}
  if(c==='n'&&n&&!/[aiueoyn\s]/.test(n)){o+='ん';i++;continue}
  if(c===n&&/[bcdfghjklmpqrstvwxz]/.test(c)||c==='t'&&n==='c'){o+='っ';i++;continue}
  let k=0;for(const l of [4,3,2,1])if(T[s.substr(i,l)]&&(l>1||/[aiueo\-,.?!]/.test(c))){o+=T[s.substr(i,l)];i+=l;k=1;break}
  if(k)continue;if(c==='n'&&end&&(!n||/\s/.test(n))){o+='ん';i++;continue}o+=c;i++}return o};
/* compare without punctuation, and with katakana and hiragana as the same letters */
const V='あかさたなはまやらわがざだばぱゃぁ,いきしちにひみりぎじぢびぴぃ,うくすつぬふむゆるぐずづぶぷゅぅ,えけせてねへめれげぜでべぺぇ,おこそとのほもよろをごぞどぼぽょぉ'.split(',');
const fold=s=>{s=s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s　、。，．,.!?！？・「」（）()〜~]/g,'');let o='';for(const c of s){if(c==='ー'){const i=V.findIndex(v=>v.includes(o.slice(-1)));o+=i<0?'':'あいうえお'[i]}else o+=c}return o};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const rule=a=>new RegExp('^'+a.split(/(\{[^}]*\})/).map(p=>p[0]==='{'?'(?:'+p.slice(1,-1).split('|').map(x=>esc(fold(x))).join('|')+')':esc(fold(p))).join('')+'$');
const reads=s=>[fold(kana(s,0,1)),fold(kana(s,1,1))];
const soft=s=>s.replace(/わ/g,'は').replace(/お/g,'を').replace(/え/g,'へ'),short=s=>s.replace(/っ/g,''),flat=s=>s.replace(/([おこそとのほもよろごぞどぼぽょ])[うお]/g,'$1').replace(/([あかさたなはまやらわがざだばぱゃ])あ/g,'$1').replace(/([いきしちにひみりぎじびぴ])い/g,'$1').replace(/([うくすつぬふむゆるぐずぶぷゅ])う/g,'$1').replace(/([えけせてねへめれげぜでべぺ])[いえ]/g,'$1');
const hint=(v,a)=>{const k=fold(a[3]),r=reads(v);
  if(r.some(x=>x!==k&&soft(x)===soft(k)))return 'Very close. Check the particles: type <b>ha</b> for は, <b>wo</b> for を and <b>he</b> for へ.';
  if(r.some(x=>short(x)===short(k)))return 'Very close. Check the small っ: double the letter after it.';
  if(r.some(x=>flat(x)===flat(k)))return 'Very close. Check the long sounds: type every kana, like <b>ou</b> or <b>-</b>.';
  if(r.some(x=>x.replace(/ん/g,'')===k.replace(/ん/g,'')))return 'Very close. Check ん: type <b>nn</b>.';return 'Not yet. Say it aloud, then type what you hear.'};
const seen=()=>SDK.mem.wr&&SDK.mem.wr[W.s]!=null;
let Q=null;
const home=()=>{el.innerHTML=`<div class="up"><h2>How it works</h2><ul class="ref">${W.r.map(x=>`<li>${x}</li>`).join('')}</ul><button class="go wide" data-w="go">${seen()?'Do this lesson again':'Start typing'}</button></div>`};
const bar=()=>`<div class="ltop"><button data-w="x" aria-label="Close">✕</button><div><span>${Q.i<W.i.length?`${Q.i+1} of ${W.i.length}`:'Write your own'}</span><i style="--p:${Q.i/(W.i.length+1)}"></i></div></div>`;
const top=()=>{const y=el.getBoundingClientRect().top+scrollY-76;if(scrollY>y)scrollTo(0,Math.max(0,y))};
const ask=()=>{const a=W.i[Q.i];Q.st=0;Q.miss=0;el.innerHTML=bar()+`<div class="deck"><form class="up wq"><p class="gno">Type this in Japanese</p><p class="ex">${a[0]}</p><label class="sr" for="wi">Your answer</label><input id="wi" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><p class="wk" lang="ja" aria-hidden="true">&nbsp;</p><div aria-live="polite" id="wf"></div><div class="row" id="wb"><button class="go" type="submit">Check</button><button type="button" data-w="show">Show me</button></div></form></div>`;
  top();const f=document.getElementById('wi');f.focus({preventScroll:true});f.oninput=()=>{const v=f.value;el.querySelector('.wk').textContent=/[a-z]/i.test(v)?kana(v):'\u00a0'}};
const done=ok=>{const a=W.i[Q.i];Q.st=1;if(ok&&!Q.miss)Q.ok++;const f=document.getElementById('wi');f.readOnly=true;f.blur();el.querySelector('.wk').textContent='\u00a0';
  document.getElementById('wf').innerHTML=`<div class="fb ${ok?'good':''}"><b>${ok?'Right.':'Here it is.'}</b></div><p class="jl" lang="ja">${a[2]}</p>${a[3]!==a[2]?`<p class="wy" lang="ja">${a[3]}</p>`:''}<p class="soft">Keys: <b class="ky">${a[4]}</b></p>${spk(a[2],'lg')}`;
  document.getElementById('wb').innerHTML='<button class="go" type="submit">Next</button>';el.querySelector('#wb .go').focus({preventScroll:true});say(a[2],el.querySelector('.sp'));const r=el.querySelector('#wb').getBoundingClientRect(),low=innerWidth<781?90:24;if(r.bottom>innerHeight-low)scrollBy(0,r.bottom-innerHeight+low)};
const own=()=>{el.innerHTML=bar()+`<div class="deck"><div class="up wq"><p class="gno">Write your own</p><p class="ex">${W.o}</p><label class="sr" for="wo">Your text</label><textarea id="wo" rows="5" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><p class="wk" lang="ja">&nbsp;</p><details class="notes"><summary>Show me an example</summary><p class="jl wm2" lang="ja">${W.m[0]}</p><p>${W.m[1]}</p></details><button class="go wide" data-w="end">I’ve written it</button><p class="soft">Nobody checks this part. Your text stays on this page, so copy it if you want to keep it.</p></div></div>`;
  top();const f=document.getElementById('wo');f.oninput=()=>{el.querySelector('.wk').textContent=/[a-z]/i.test(f.value)?kana(f.value):'\u00a0'}};
const end=()=>{const m=SDK.mem,pc=Math.max(1,Math.round(Q.ok/W.i.length*100));m.wr=m.wr||{};m.wr[W.s]=Math.max(m.wr[W.s]||0,pc);mark();save();if(window.gtag)gtag('event','writing_complete',{lesson:W.s});
  el.innerHTML=`<div class="up ctr fin"><h2>Lesson ${W.no} done</h2><p>${Q.ok} of ${W.i.length} right the first time. ${streak()}-day streak.</p>${W.nx?`<a class="btn go" href="/writing/${W.nx[0]}">Lesson ${W.no+1}: ${W.nx[1]}</a>`:'<a class="btn go" href="/goals">Back to my plan</a>'}<div class="row" style="justify-content:center"><button data-w="go">Do it again</button><a class="btn" href="/writing">All lessons</a></div></div>`;top()};
el.addEventListener('submit',e=>{e.preventDefault();if(Q.st){clip.pause();Q.i++;Q.i<W.i.length?ask():own();return}
  const v=document.getElementById('wi').value.trim(),a=W.i[Q.i];if(!v)return;const R=rule(a[1]);if(reads(v).some(x=>R.test(x))){done(1);return}
  Q.miss=1;document.getElementById('wf').innerHTML=`<div class="fb bad">${hint(v,a)}</div>`;document.getElementById('wi').select()});
el.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=b.dataset.w;clip.pause();quiet();if(w==='go'){Q={i:0,ok:0};ask()}else if(w==='x'){Q=null;home()}else if(w==='show'){Q.miss=1;done(0)}else if(w==='end'){Q.i++;end()}});
window.WT={kana,reads,rule};home()})();
