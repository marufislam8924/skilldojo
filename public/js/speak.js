/* Speaking course player. Data: SPEAK (one unit), written into the page by build.mjs. Uses say, spk, mem, save, mark, streak, toast and mix from app.js. */
(()=>{const el=document.getElementById('spk');if(!el)return;const {say,spk,save,mark,streak,toast,mix,clip,quiet,slowB}=SDK,S=window.SPEAK,NAMES=['Listen and repeat','Build a sentence','Say it yourself','Have the conversation','On your own'];
let U=null,last=0,rec=null,mine={},take=0,clock=0;
const voice=new Audio(),mic=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
const key=t=>(t[0]==='a'?'@':'')+t[1],line=(x,s)=>`<button class="say2" data-say="${s||x[0]}"><span class="pi">▶</span><span><b lang="ja">${x[0]}</b><small>${x[1]}<br>${x[2]}</small></span></button>`;
const recB=id=>!mic()?'':`<div class="recd"><button data-sr="${id}" class="recb${rec&&rec.id===id?' on':''}" aria-pressed="${!!(rec&&rec.id===id)}"><i></i>${rec&&rec.id===id?'Stop':mine[id]?'Record again':'Record myself'}</button>${mine[id]&&!rec?`<button data-sv="${id}">Hear myself</button>`:''}</div>`;
const stopRec=()=>{if(rec&&rec.m&&rec.m.state!=='inactive')rec.m.stop()};
const start=async id=>{stopRec();clip.pause();voice.pause();const my=++take;let st;
 try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast('The microphone is off. Allow it in your browser settings, or just say the line aloud.');return}
 if(my!==take){st.getTracks().forEach(t=>t.stop());return}
 const m=new MediaRecorder(st),b=[];rec={id,m};m.ondataavailable=e=>e.data.size&&b.push(e.data);
 m.onstop=()=>{st.getTracks().forEach(t=>t.stop());if(mine[id])URL.revokeObjectURL(mine[id]);mine[id]=URL.createObjectURL(new Blob(b,{type:m.mimeType}));rec=null;clearTimeout(clock);if(U&&my===take){draw();hear(id)}};
 m.start();clock=setTimeout(stopRec,id==='own'?300000:20000);draw()};
const hear=id=>{clip.pause();voice.src=mine[id];voice.play().catch(()=>{})};
/* the order of cards in a unit */
const deal=()=>{const d=[];S.p.forEach(x=>d.push({s:0,y:'p',x}));d.push({s:1,y:'x'});
 const q=[...S.p,S.x[0],S.x[2]];mix(q.length).forEach(i=>d.push({s:2,y:'q',x:q[i]}));S.t.forEach((t,i)=>d.push({s:3,y:'t',i}));d.push({s:4,y:'o'});return d};
const parts=()=>{const n=SDK.mem.sp&&SDK.mem.sp[S.s];return `<ol class="path spp"><li><b>${NAMES[0]}</b><p>Six phrases you’ll use straight away.</p></li><li><b>${NAMES[1]}</b><p>${S.w}</p></li><li><b>${NAMES[2]}</b><p>You see the English and say the Japanese.</p></li><li><b>${NAMES[3]}</b><p>The other person talks, and you answer out loud.</p></li><li><b>${NAMES[4]}</b><p>One small speaking task with no script.</p></li></ol><button class="go wide" data-sgo="0">${n!=null?'Do this unit again':'Start speaking'}</button><p class="row spj">${NAMES.slice(1).map((x,i)=>`<button data-sgo="${i+1}">${x}</button>`).join('')}</p>${mic()?'<p class="soft">Recording is optional. Your voice stays on this device and is gone when you close the page.</p>':''}`};
const bar=()=>{const n=U.d.length;return `<div class="ltop"><button data-sx="1" aria-label="Close">✕</button><div><span>${NAMES[U.d[Math.min(U.i,n-1)].s]}</span><i style="--p:${U.i/n}"></i></div>${slowB()}</div>`};
const next=t=>`<button class="go" data-sn="1">${t||'Next'}</button>`;
const draw=()=>{if(!U){el.innerHTML=parts();return}
 const c=U.d[U.i];let h='';
 if(!c){const pc=Math.round(U.ok/U.n*100);h=`<div class="up ctr fin"><h2>You finished “${S.t0}”</h2><p>${U.n?`${U.ok} of ${U.n} said without help. `:''}${streak()}-day streak.</p>${pc<70&&U.n?'<p>Do “Say it yourself” once more tomorrow. The second time feels much easier.</p>':''}${S.nx?`<a class="btn go" href="/speaking/${S.nx[0]}">Next: ${S.nx[1]}</a>`:'<a class="btn go" href="/how-to-speak-japanese#after">What to do after the course</a>'}<div class="row" style="justify-content:center"><button data-sgo="3">Conversation again</button><a class="btn" href="/speaking">All units</a></div></div>`}
 else if(c.y==='p')h=`<div class="up ctr spc"><p class="gno">Phrase ${U.i+1} of ${S.p.length}</p><p class="jl" lang="ja">${c.x[0]}</p><p class="ro">${c.x[1]}</p><p class="soft">${c.x[2]}</p>${spk(c.x[0],'lg')}<p>Play it, then say it at the same speed.</p>${recB(c.x[0])}${next()}</div>`;
 else if(c.y==='x')h=`<div class="up"><p class="gno">Build a sentence</p><p class="ex">${S.w}</p><div class="says">${S.x.map(x=>line(x)).join('')}</div><p>Now make one more of your own, out loud.</p>${recB('x')}<div class="trick"><b>How it really sounds</b><p>${S.n}</p></div>${next()}</div>`;
 else if(c.y==='q')h=`<div class="up ctr spc"><p class="gno">${c.again?'Once more':'Say this in Japanese'}</p><p class="ex">${c.x[2]}</p>${c.show?`<p class="jl" lang="ja">${c.x[0]}</p><p class="ro">${c.x[1]}</p>${spk(c.x[0],'lg')}${recB(c.x[0]+'q')}<div class="two2"><button data-sk="0">Not yet</button><button class="go" data-sk="1">I said it</button></div>`:`${recB(c.x[0]+'q')}<button class="go" data-ss="1">Show me the Japanese</button>`}</div>`;
 else if(c.y==='t'){const L=S.t.slice(0,c.i+1),t=S.t[c.i],me=t[0]==='b';
  h=`<div class="up"><p class="gno">${me?'Your turn':'Listen'}</p><div class="chat">${L.map((x,i)=>{const hid=i===c.i&&me&&!c.show;return `<div class="${x[0]==='b'?'me':''}">${hid?`<div class="cue"><small>You say</small><b>${x[3]}</b></div>`:`<button data-say="${key(x)}"><b lang="ja">${x[1]}</b><small>${x[2]}</small></button><details><summary>English</summary>${x[3]}</details>`}</div>`}).join('')}</div>${me?recB('t'+c.i):''}${me&&!c.show?'<button class="go wide" data-ss="1">I’ve said it. Show me</button>':`<button class="go wide" data-sn="1">${c.i===S.t.length-1?'Finish the conversation':S.t[c.i+1][0]==='b'?'My turn':'Continue'}</button>`}</div>`}
 else h=`<div class="up"><p class="gno">On your own</p><p class="ex">${S.o}</p><p>Don’t write it first. Mistakes are fine, long silences too.</p>${recB('own')}<details class="notes"><summary>Show me the phrases</summary><div class="says">${S.p.map(x=>line(x)).join('')}</div></details>${next('I’ve done it')}</div>`;
 el.innerHTML=(c?bar():'')+`<div class="deck${last===c?' still':''}">${h}</div>`;last=c};
const auto=()=>{const c=U&&U.d[U.i];if(!c)return;const g=el.querySelector('.sp');if(c.y==='p')say(c.x[0],g);else if(c.y==='t'&&S.t[c.i][0]==='a'){const b=el.querySelectorAll('.chat button');say(key(S.t[c.i]),b[b.length-1])}};
const show=()=>{draw();const c=U&&U.d[U.i];if(c&&c.y==='t'){const g=el.querySelector('.go');g.scrollIntoView({block:'nearest'});if(el.querySelector('.chat').offsetHeight>innerHeight*.5)g.scrollIntoView({block:'end'});const r=g.getBoundingClientRect(),low=innerWidth<781?90:24;if(r.bottom>innerHeight-low)scrollBy(0,r.bottom-innerHeight+low)}else if(el.getBoundingClientRect().top<0||U)scrollTo(0,Math.max(0,el.getBoundingClientRect().top+scrollY-76))};
const end=()=>{SDK.mem.sp=SDK.mem.sp||{};SDK.mem.sp[S.s]=Math.max(SDK.mem.sp[S.s]||0,U.n?Math.round(U.ok/U.n*100):1);mark();save();if(window.gtag)gtag('event','speaking_complete',{unit:S.s})};
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.say!=null){voice.pause();return}
 if(D.sr){if(rec&&rec.id===D.sr)stopRec();else start(D.sr);return}
 if(D.sv){hear(D.sv);return}
 if(D.slow)return;
 take++;stopRec();rec=null;voice.pause();clip.pause();quiet();
 if(D.sgo){const d=deal(),s=+D.sgo;U={d,i:d.findIndex(c=>c.s===s),ok:0,n:0};show();auto()}
 else if(D.sx){U=null;draw()}
 else if(D.ss){const c=U.d[U.i];c.show=1;show();if(c.y==='q')say(c.x[0],el.querySelector('.sp'));else{const g=el.querySelectorAll('.chat button');say(key(S.t[c.i]),g[g.length-1])}}
 else if(D.sk){const c=U.d[U.i];if(!c.again){U.n++;if(D.sk==='1')U.ok++}
  if(D.sk==='0'){let j=U.i+1;while(U.d[j]&&U.d[j].y==='q')j++;U.d.splice(j,0,{s:2,y:'q',x:c.x,again:1})}
  U.i++;show();auto()}
 else if(D.sn){U.i++;if(U.i>=U.d.length)end();show();auto()}});
draw()})();
