{
const $=i=>document.getElementById(i),app=$('app'),L=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
const css=n=>{const e=document.createElement('i');e.style.color=`var(${n})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};
const DAY=864e5,STEP=[1,3,7,21,60];
/* ---- saved progress, this browser only ---- */
const KEY='lead12course';let S={a:{},rv:{},les:{},t:{}};
try{S={...S,...JSON.parse(localStorage[KEY]||'{}')}}catch(e){}
const save=()=>{try{localStorage[KEY]=JSON.stringify(S)}catch(e){}};
/* ---- tracings ---- */
let IX={};const cache={};
const load=id=>cache[id]??=fetch(`data/${id}.json`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(d=>{
  const b=Uint8Array.from(atob(d.x),c=>c.charCodeAt(0)),q=new Int16Array(b.buffer),n=d.n,g=k=>Float32Array.from({length:n},(_,i)=>q[i*8+k]*.005),I=g(0),II=g(1),f=h=>I.map((v,i)=>h(v,II[i]));
  d.v=[I,II,f((a,b)=>b-a),f((a,b)=>-(a+b)/2),f((a,b)=>a-b/2),f((a,b)=>b-a/2),g(2),g(3),g(4),g(5),g(6),g(7)];return d}).catch(e=>{delete cache[id];throw e});
const fit=(c,w,h)=>{const r=Math.min(2,devicePixelRatio||1);c.width=Math.round(w*r);c.height=Math.round(h*r);c.style.width=w+'px';c.style.height=h+'px';const x=c.getContext('2d');x.scale(r,r);x.lineJoin='round';return x};
function grid(x,w,h,mm){for(const[s,n]of[[mm,'--fine'],[mm*5,'--bold']]){if(s<2.6)continue;x.strokeStyle=css(n);x.lineWidth=s==mm?.6:.8;x.beginPath();for(let i=0;i<=w;i+=s){x.moveTo(i,0);x.lineTo(i,h)}for(let i=0;i<=h;i+=s){x.moveTo(0,i);x.lineTo(w,i)}x.stroke()}}
/* 25 mm a second, 10 mm a millivolt, 250 points a second */
function wave(x,v,a,b,x0,y0,mm,col,lw){x.strokeStyle=col||css('--ink');x.lineWidth=lw||Math.max(1.1,mm*.3);x.beginPath();for(let i=a;i<b;i++){const X=x0+(i-a)*.1*mm,Y=y0-v[i]*10*mm;i==a?x.moveTo(X,Y):x.lineTo(X,Y)}x.stroke()}
/* a full 12-lead page. mode: mark (tap toggles), zoom (tap opens close up) */
function sheet(el,d,o){
  let W=0;const box=document.createElement('div');box.className='ecg';el.replaceChildren(box);
  const draw=()=>{const w=Math.floor(box.clientWidth);if(!w)return;W=w;box.textContent='';
    const wide=w>=640,cols=wide?4:2,mm=w/(cols*62.5),rh=21*mm,rows=12/cols,H=rows*rh+5*mm,c=document.createElement('canvas'),x=fit(c,w,H);box.append(c);grid(x,w,H,mm);
    const put=(p,l,X,Y,cw,ex=0)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<b>${l=='strip'?(wide?'II, rhythm strip':'II, rhythm strip. Swipe'):l}</b>`;b.dataset.l=l;b.style.cssText=`left:${X}px;top:${Y}px;width:${cw}px;height:${rh+ex}px`;
      b.setAttribute('aria-label',(o.mode=='mark'?'Mark ':'Enlarge ')+(l=='strip'?'the rhythm strip':'lead '+l));
      if(o.mode=='mark')b.setAttribute('aria-pressed',o.marks.has(l));else if(o.lit?.includes(l))b.className='lit';
      b.onclick=()=>{if(o.mode=='mark'){o.marks.has(l)?o.marks.delete(l):o.marks.add(l);b.setAttribute('aria-pressed',o.marks.has(l));o.on?.()}else zoom(d,l)};p.append(b)};
    const cw=62.5*mm;L.forEach((l,k)=>{const seg=Math.floor(k/3),C=wide?seg:Math.floor(k/6),R=wide?k%3:k%6,X=C*cw,Y=R*rh;x.save();x.beginPath();x.rect(X,0,cw,H);x.clip();wave(x,d.v[k],seg*625,Math.min(d.n,seg*625+625),X,Y+rh*.62,mm);x.restore();if(C){x.fillStyle=css('--ink');x.fillRect(X-.5,Y+rh*.5,1,rh*.24)}put(box,l,X,Y,cw,R==rows-1?5*mm:0)});
    const s=document.createElement('div');s.className='st';const c2=document.createElement('canvas'),sw=Math.max(w,wide?w:250*mm),x2=fit(c2,sw,rh);grid(x2,sw,rh,mm);wave(x2,d.v[1],0,d.n,0,rh*.62,mm);s.append(c2);box.append(s);put(s,'strip',0,0,sw);
    box.classList.toggle('dim',!!o.lit?.length)};
  const ro=new ResizeObserver(()=>{if(Math.floor(box.clientWidth)!=W)draw()});ro.observe(box);draw();redraw.push(draw);return draw}
let redraw=[];
function mini(c,id,k,sec){const go=async()=>{const d=await load(id),w=c.clientWidth,h=c.clientHeight;if(!w)return;const mm=Math.max(3,Math.min(5,w/(sec*25))),x=fit(c,w,h);c.style.width='100%';x.fillStyle=css('--paper');x.fillRect(0,0,w,h);grid(x,w,h,mm);wave(x,d.v[k],0,Math.min(d.n,Math.ceil(w/mm*10)),0,h*.66,mm)};go().catch(()=>{});redraw.push(go)}
/* average beat of this patient over the average beat of a normal ECG */
async function beats(c,d){const n=await load(42),go=()=>{const w=c.clientWidth,h=c.clientHeight,x=fit(c,w,h);c.style.width='100%';const cw=w/4,ch=h/3,mm=Math.min(cw/21,ch/24);grid(x,w,h,mm);x.font='600 13px Archivo,Arial';L.forEach((l,k)=>{const X=Math.floor(k/3)*cw,Y=k%3*ch;x.save();x.beginPath();x.rect(X,Y,cw,ch);x.clip();const p=(b,col,lw)=>{x.strokeStyle=col;x.lineWidth=lw;x.beginPath();b[k].forEach((v,i)=>x.lineTo(X+4+i*.2*mm,Y+ch*.62-v*10*mm));x.stroke()};p(n.beat,css('--ghost'),2.4);p(d.beat,css('--ink'),1.7);x.fillStyle=css('--ink');x.fillText(l,X+6,Y+16);x.restore()})};go();redraw.push(go)}
/* ---- close up with calipers ---- */
let Z={d:null,l:'II',a:0,b:0,mm:8};
function zoom(d,l){Z.d=d;$('zl').innerHTML=L.map(x=>`<button data-z="${x}">${x}</button>`).join('');if(!$('zoom').open)$('zoom').showModal();const r=$('zs');zdraw(l=='strip'?'II':l);Z.a=r.scrollLeft+r.clientWidth*.3;Z.b=Z.a+25*Z.mm*.8;cal()}
function zdraw(l){Z.l=l;const k=L.indexOf(l),w=Z.d.n*.1*Z.mm,v=Z.d.v[k],hi=Math.max(1.2,...v)+.2,lo=Math.min(-.8,...v)-.2,h=Math.min(innerHeight*.6,(hi-lo)*10*Z.mm),x=fit($('zc'),w,h);grid(x,w,h,Z.mm);const y=h*hi/(hi-lo);wave(x,v,0,Z.d.n,0,y,Z.mm,null,2);$('zn').textContent='Lead '+l;document.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z==l))}
function cal(){$('h0').style.left=Z.a+'px';$('h1').style.left=Z.b+'px';const p=Math.min(Z.a,Z.b),q=Math.abs(Z.b-Z.a);$('zb').style.cssText=`left:${p}px;width:${q}px`;const ms=Math.round(q/Z.mm*40);$('zo').textContent=`${ms} ms`+(ms>=200?`. As a beat-to-beat gap: ${Math.round(6e4/ms)} a minute`:'')}
for(const[i,k]of[['h0','a'],['h1','b']]){const e=$(i),lim=v=>Math.max(0,Math.min($('zc').clientWidth,v));e.onpointerdown=v=>e.setPointerCapture(v.pointerId);e.onpointermove=v=>{if(e.hasPointerCapture(v.pointerId)){Z[k]=lim(v.clientX-$('zi').getBoundingClientRect().left);cal()}};e.onkeydown=v=>{const s={ArrowLeft:-1,ArrowRight:1}[v.key];if(s){Z[k]=lim(Z[k]+s*Z.mm*(v.shiftKey?5:.5));cal();v.preventDefault()}}}
$('zl').onclick=e=>{const l=e.target.dataset.z;if(l)zdraw(l)};$('zx').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target==$('zoom'))$('zoom').close()};
/* ---- helpers ---- */
const who=id=>{const i=IX[id],a=i.age>89?'A person of 90 or older':`${/^(8|11$|18$)/.test(i.age)?'An':'A'} ${i.age}-year-old`;return i.age>89?a+(i.sex=='F'?', female':', male'):a+(i.sex=='F'?' woman':' man')};
const seed=id=>{let s=id*2654435761>>>0;return()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9>>>0)/2**32},shuf=(a,r)=>a.map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const unitOf={};UN.forEach(u=>[u.w,...u.p,...u.x].forEach(i=>unitOf[CS[i].d]??=u));unitOf.post=UN[4];
const POOL=UN.flatMap(u=>[...u.p,...u.x]),tried=i=>S.a[i]?.length,doneIn=u=>u.p.filter(tried).length,uDone=u=>S.les[u.id]&&doneIn(u)==u.p.length;
const due=()=>Object.entries(S.rv).filter(([d,r])=>r.due<=Date.now()).sort((a,b)=>a[1].due-b[1].due).map(x=>x[0]);
const pickFor=dx=>POOL.filter(i=>CS[i].d==dx).sort((a,b)=>(S.a[a]?.at(-1).at||0)-(S.a[b]?.at(-1).at||0))[0];
function evidence(d,m){const D=DX[d];if(!D.lead.length)return{ok:!m.size,t:m.size?'There was nothing abnormal to mark here.':'You marked nothing, and nothing was wrong.'};
  if(!m.size)return{ok:false,t:`You marked nothing. Best seen in ${list(D.lead.slice(0,4))}.`};const hit=D.lead.filter(l=>m.has(l)),off=D.ok=='all'?[]:[...m].filter(l=>!D.lead.includes(l)&&!(D.ok||[]).includes(l)),ok=hit.length>=D.need;
  return{ok,t:(ok?`Yes: ${list(hit.slice(0,6))} ${hit.length>1?'show':'shows'} it.`:`Best seen in ${list(D.lead.slice(0,4))}. ${hit.length?`You found ${list(hit)}.`:'You marked other leads.'}`)+(off.length?` Not part of the proof: ${list(off)}.`:'')}}
const low=d=>DX[d].n[0].toLowerCase()+DX[d].n.slice(1);
const nm=l=>l=='strip'?'the rhythm strip':l,list=a=>{a=a.map(nm);return a.length<2?a[0]||'':a.slice(0,-1).join(', ')+' and '+a.at(-1)};
function record(id,r){(S.a[id]??=[]).push(r);const d=CS[id].d,v=S.rv[d]||{s:-1};if(!r.n)S.rv[d]={s:-1,due:Date.now()+4*36e5};else if(r.c==0)S.rv[d]={s:0,due:Date.now()+DAY};else{const s=Math.min(STEP.length-1,v.s+1);S.rv[d]={s,due:Date.now()+STEP[s]*DAY}}}
/* what to do next, and why */
function next(){const q=due();if(q.length&&pickFor(q[0]))return{h:`#case-${pickFor(q[0])}`,t:`Review: ${q.length} ${q.length>1?'findings are':'finding is'} due`,w:'A new patient where we have one, so you learn the finding and not the picture.',b:'Start review'};
  const miss=u=>S.t.before?BASE.filter(i=>unitOf[CS[i].d]==u&&!S.t.before.r[i]?.n):[],open=UN.filter(u=>!uDone(u)).sort((a,b)=>miss(b).length-miss(a).length);
  if(open.length){const u=open[0],m=miss(u);return{h:S.les[u.id]?`#case-${u.p.find(i=>!tried(i))}`:`#unit-${u.id}`,t:u.n,w:m.length?`Chosen because the first test caught you on ${low(CS[m[0]].d)}.`:u.b,b:S.les[u.id]?'Continue unit':'Start unit'}}
  if(!S.t.after)return{h:'#after',t:'The final test',w:'Eight new patients, matched to your first test.',b:'Start test'};
  return{h:'#shift',t:'Keep it fresh',w:'You finished the course. Five mixed patients now and then will keep it.',b:'Start a round'}}
/* ---- pages ---- */
const page=h=>{redraw=[];app.innerHTML=h};
const other=()=>{try{return JSON.parse(localStorage.lead12||'{}')}catch(e){return{}}},seen=()=>{try{return JSON.parse(localStorage.lead12seen||'[]')}catch(e){return[]}};
const started=()=>S.t.before||Object.keys(S.a).length||Object.keys(S.les).length;
async function home(){const N=next(),st=started();
  page(`<section class="band doors"><a href="lab.html#bedside"><b>I have an ECG in my hand</b><span>Say what you see. Get what it could be, urgent first.</span></a><a href="#shift"><b>I have five minutes</b><span>Five real patients, one round.</span></a><a href="${st?N.h:'#course'}"><b>${st?'Carry on learning':'I want to learn ECG'}</b><span>${st?`Next: ${N.t}.`:'From zero to advanced, one clear path.'}</span></a></section>
<section class="band ask"><div><h1>She is 67, with chest pressure for an hour.</h1><p id="hq">This is her real ECG. Tap the leads that worry you.</p></div><div class="row"><button class="b go" id="hc" disabled>Check</button></div></section><div id="hs"></div>
<section class="band" id="hr" hidden></section>
<section class="band two" style="align-items:end"><div><h2>Look up any finding</h2><p style="margin-top:8px">81 of them, each running live on 12 leads, with what to do first.</p></div><div id="hf"></div></section>
<section class="band" style="background:var(--paper)"><h2>Why it works</h2><ol class="how"><li><h3>Real patients</h3><p>${Object.keys(CS).length} tracings from real people, some of them messy, because yours will be too.</p></li><li><h3>You commit first</h3><p>Mark the proof, name it, decide. Only then do you see the answer.</p></li><li><h3>It counts false confidence</h3><p>Sure and wrong is the mistake that hurts patients. You see how often it happens.</p></li><li><h3>It remembers for you</h3><p>What you miss comes back later, on a different patient where there is one.</p></li></ol></section>`);
  finder($('hf'));
  const d=await load(12899),o={mode:'mark',marks:new Set(),on(){$('hc').disabled=!o.marks.size}};if(!$('hs'))return;const dr=sheet($('hs'),d,o);
  $('hc').onclick=()=>{const e=evidence('inf',o.marks);o.mode='zoom';o.lit=['II','III','aVF'];dr();$('hc').hidden=true;$('hq').textContent=e.ok?'You just found an acute infarct.':'This is an acute infarct. Look at the three outlined leads.';$('hr').hidden=false;$('hr').innerHTML=`<div class="row" style="justify-content:space-between"><p style="font-size:18px">In II, III and aVF the ST segment is lifted. All three look at the bottom of the heart. aVL looks from the other side and dips, like a mirror. She needs the cath lab now.</p><a class="b go" href="#shift">Try five more patients</a></div>`}}
/* ---- the whole path ---- */
const DANGER=['vt','vf','tdp','hk2','preaf','brug','dew','wel','lm','sgar','digtox','pe'];
function course(){const L=other(),N=started()||(L.sd||[]).length>9?next():{h:'lab.html#start',t:'Start from zero',w:'Ten short steps, one idea each. Already read ECGs? Scroll down and take the first test.',b:'Begin step 1'},sn=seen(),nm2=i=>NAMES.find(n=>n[0]==i)[1],step=(L.sd||[]).length,row=(h,t,s,c='')=>`<li><a href="${h}"><span>${t}</span><span>${s}</span></a></li>`;
  page(`<section class="band next"><div class="row"><div><h1>${N.t}</h1><p style="margin-top:6px">${N.w}</p></div><a class="b" href="${N.h}">${N.b}</a></div></section>
<section class="band two"><div><h2>New to ECGs? Begin here</h2><p style="margin-top:8px">No experience needed. Each part takes a few minutes.</p></div><ul class="cases" style="margin:0">${row('lab.html#start','Ten first steps: what the waves mean',`${step} of 10`)}${row('lab.html#v3d','The 12 leads in 3D: who looks where','Open')}${row('lab.html#walls','Heart walls and their arteries','Open')}${row('lab.html#axis','The axis, by turning an arrow','Open')}${row('lab.html#learn','Short lessons, basic to advanced',`${(L.done||[]).length} read`)}</ul></section>
<section class="band" style="background:var(--paper)"><h2>Read real patients</h2><div class="row" style="margin-top:10px;justify-content:space-between"><p>Six units. In each one, watch an ECG read step by step, then read your own.</p><a class="b" href="#before">${S.t.before?`First test: ${score(S.t.before)} of 8`:'Skip ahead: take the first test'}</a></div><ul class="units">${UN.map(u=>`<li><a href="#unit-${u.id}"><div><h3>${u.n}</h3><p>${u.b}</p><p class="soft">${uDone(u)?'Done':S.les[u.id]||doneIn(u)?`${doneIn(u)} of ${u.p.length} patients seen`:`One worked example, ${u.p.length} patients`}</p></div><canvas data-mini="${u.w}" data-k="${u.id=='wide'?6:1}" aria-hidden="true"></canvas></a></li>`).join('')}</ul></section>
<section class="band two"><div><h2>The ones you must never miss</h2><p style="margin-top:8px">Rare and deadly. The real-patient set does not hold clear examples of these, so they are drawn. Open each one, then test yourself.</p><a class="b" style="margin-top:16px" href="lab.html#quiz">Name the trace quiz</a></div><ul class="cases" style="margin:0">${DANGER.map(i=>row('lab.html#'+i,nm2(i),sn.includes(i)?'Seen':'Open')).join('')}</ul></section>
<section class="band" style="background:var(--paper)"><div class="row" style="justify-content:space-between"><div><h2>Final test</h2><p style="margin-top:8px">Eight new patients, matched to the first test, so you can see what changed.</p></div><a class="b go" href="#after">${S.t.after?`${score(S.t.after)} of 8. See it`:'Take the final test'}</a></div></section>`);
  document.querySelectorAll('[data-mini]').forEach(c=>mini(c,c.dataset.mini,+c.dataset.k,7))}
function practice(){const q=due().filter(pickFor),sh=S.sh&&Object.keys(S.sh.r).length<S.sh.ids.length;
  page(`<section class="band next"><div class="row"><div><h1>Five patients</h1><p style="margin-top:6px">${q.length?`Includes ${q.length>1?`${Math.min(5,q.length)} findings`:'one finding'} due for review.`:'Mixed on purpose, so you never know what comes next. That is how the ward works.'}</p></div><a class="b" href="#shift">${sh?'Finish your round':'Start a round'}</a></div></section>
<section class="band two"><div><h2>Look-alikes</h2><p style="margin:8px 0 16px">The pairs people mix up most, side by side, with the one question that splits them.</p><a class="b" href="lab.html#pairs">Compare pairs</a></div><div><h2>Name the trace</h2><p style="margin:8px 0 16px">A quick quiz across the whole library, including the rare and deadly ones.</p><a class="b" href="lab.html#quiz">Start the quiz</a></div></section>
<section class="band" style="background:var(--paper)"><h2>Patients you have met</h2>${POOL.some(tried)?`<ul class="cases">${POOL.filter(tried).map(i=>`<li><a href="#case-${i}"><span>${who(i)}. ${CS[i].s}</span><span>${mark(i)}</span></a></li>`).join('')}</ul>`:'<p style="margin-top:8px">None yet. Your first round takes about five minutes.</p>'}</section>`)}
/* a round: due findings first, then the least recently seen, never the same finding twice */
function shift(){const s=S.sh;if(s&&Object.keys(s.r).length<s.ids.length)return location.replace('#case-'+s.ids.find(i=>!(i in s.r)));
  if(s&&!s.shown){s.shown=1;save();const n=Object.values(s.r).filter(Boolean).length;return page(`<section class="band"><h1>Round finished</h1><p class="big" style="margin:12px 0 6px">${n} of 5</p><p style="font-size:19px">${n==5?'All five named correctly.':'What you missed will come back.'}</p><ul class="cases" style="margin-top:20px">${s.ids.map(i=>`<li><a href="#case-${i}"><span><b>${DX[CS[i].d].n}</b><br><span class="soft">${who(i)}. ${CS[i].s}</span></span><span>${s.r[i]?'Right':'Missed'}</span></a></li>`).join('')}</ul><div class="row" style="margin-top:22px"><button class="b go" id="mr">Another five</button><a class="b" href="#progress">See progress</a></div></section>`),void($('mr').onclick=shift)}
  const ids=due().map(pickFor).filter(Boolean).slice(0,5),has=new Set(ids.map(i=>CS[i].d));for(const i of POOL.map(i=>[(S.a[i]?.at(-1).at||0)+Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])){if(ids.length>4)break;if(!has.has(CS[i].d)){has.add(CS[i].d);ids.push(i)}}
  S.sh={ids,r:{}};save();location.replace('#case-'+ids[0])}
const score=t=>Object.values(t.r).filter(x=>x.n).length;
async function unit(u){let k=0;const d=await load(u.w);
  page(`<section class="band stem"><div><p>${u.n}: worked example</p><h1>${who(u.w)}. ${CS[u.w].s}</h1></div><p>Tap any lead to enlarge and measure.</p></section><div id="sh"></div><section class="band les" aria-live="polite"><div id="lt"></div><div><div class="dots" id="ld"></div></div></section>
<section class="band" style="background:var(--paper)"><h2>Now your patients</h2><ul class="cases">${u.p.map(i=>`<li><a href="#case-${i}"><span>${who(i)}. ${CS[i].s}</span><span>${mark(i)}</span></a></li>`).join('')}</ul></section>`);
  const o={mode:'zoom',lit:[]},dr=sheet($('sh'),d,o),show=()=>{const s=u.st[k],end=k==u.st.length-1;o.lit=s[1];dr();$('lt').innerHTML=`<h2>${s[0]}</h2><p>${s[2]}</p><div class="row" style="margin-top:18px">${k?'<button class="b" data-k="-1">Back</button>':''}${end?`<a class="b go" href="#case-${u.p.find(i=>!tried(i))||u.p[0]}">Meet the first patient</a>`:'<button class="b go" data-k="1">Next step</button>'}</div>`;$('ld').innerHTML=u.st.map((x,i)=>`<button data-j="${i}"${i==k?' aria-current="step"':''}>${x[0]}</button>`).join('');if(end){S.les[u.id]=1;save()}};
  app.onclick=e=>{const b=e.target.closest('[data-k],[data-j]');if(!b)return;k=b.dataset.j?+b.dataset.j:k+ +b.dataset.k;show()};show()}
const mark=i=>{const r=S.a[i]?.at(-1);return r?(r.n?'Right':'Missed'):'New'};
/* one patient. ex: {title, done(result)} when inside a test */
async function patient(id,ex){const c=CS[id],D=DX[c.d],r=seed(+id),T=Date.now(),d=await load(id),u=unitOf[c.d],names=shuf([c.d,...D.like],r),acts=shuf([[D.do,1],...D.no.map(x=>[x,0])],r);let n=null,a=null,none=false;
  page(`<section class="band stem"><div><p>${ex?ex.title:S.sh&&!S.sh.shown&&S.sh.ids.includes(+id)?`Round of five: patient ${S.sh.ids.indexOf(+id)+1}`:'Practice patient'}</p><h1>${who(id)}. ${c.s}</h1></div><button class="b" id="zz">Enlarge and measure</button></section><div id="sh"></div>
<section class="band" id="qa"><div class="qs"><fieldset><legend>Mark the proof</legend><p id="ms"></p><button class="o" id="no" aria-pressed="false" style="margin-top:10px">Nothing abnormal to mark</button></fieldset><fieldset><legend>Name it</legend>${names.map(x=>`<button class="o" data-n="${x}" aria-pressed="false">${DX[x].n}</button>`).join('')}</fieldset><fieldset><legend>What next?</legend>${acts.map((x,i)=>`<button class="o" data-a="${i}" aria-pressed="false">${x[0]}</button>`).join('')}</fieldset><div class="sure"><b id="sl">How sure are you?</b><button class="b" data-c="2" disabled>Sure</button><button class="b" data-c="1" disabled>Fairly sure</button><button class="b" data-c="0" disabled>Guessing</button></div></div></section>`);
  const o={mode:'mark',marks:new Set(),on(){if(o.marks.size)none=false;upd()}},dr=sheet($('sh'),d,o);
  const upd=()=>{$('ms').textContent=o.marks.size?`Marked: ${list([...o.marks])}.`:'Tap the leads on the tracing.';$('no').setAttribute('aria-pressed',none);const ok=(o.marks.size||none)&&n&&a!=null;document.querySelectorAll('[data-c]').forEach(b=>b.disabled=!ok);$('sl').textContent=ok?'How sure are you?':'Answer all three, then say how sure you are'};upd();
  $('zz').onclick=()=>zoom(d,'II');
  app.onclick=e=>{const b=e.target.closest('#no,[data-n],[data-a],[data-c]');if(!b)return;const g=k=>document.querySelectorAll(`[data-${k}]`).forEach(x=>x.setAttribute('aria-pressed',x==b));
    if(b.id=='no'){none=!none;if(none){o.marks.clear();dr()}}else if(b.dataset.n){n=b.dataset.n;g('n')}else if(b.dataset.a){a=+b.dataset.a;g('a')}
    else{const ev=evidence(c.d,o.marks),R={n:+(n==c.d),e:+ev.ok,d:acts[a][1],c:+b.dataset.c,w:n,s:Math.round((Date.now()-T)/1e3),at:Date.now()};app.onclick=null;if(ex)return ex.done(R);record(id,R);if(S.sh&&S.sh.ids.includes(+id)&&!(id in S.sh.r))S.sh.r[id]=R.n;save();o.mode='zoom';o.lit=D.lead.length>8?[]:D.lead;dr();reveal(id,d,R,ev,acts[a][0]);return}upd()}}
function reveal(id,d,R,ev,act){const c=CS[id],D=DX[c.d],u=unitOf[c.d],sh=S.sh&&!S.sh.shown&&S.sh.ids.includes(+id)&&S.sh,left=sh&&sh.ids.find(i=>!(i in sh.r)),q=u.p.find(i=>!tried(i)),N=next(),eg=!R.n&&[UN.map(x=>x.w).find(i=>CS[i].d==R.w)||Object.keys(CS).find(i=>CS[i].d==R.w)][0],k={rbbb:6,lbbb:6,wpw:8,ant:8,lvh:10,inf:2}[R.w]??1;
  const go=sh?(left?[`#case-${left}`,`Next patient, ${Object.keys(sh.r).length+1} of 5`]:['#shift','See your round']):q?[`#case-${q}`,'Next patient']:[N.h,N.b];
  $('qa').innerHTML=`<div class="verdict"><div><p class="soft">${R.n?(R.c==0?'Right, but you were guessing. It will come back tomorrow.':'Right.'):`Not this time. You chose ${low(R.w)}.`}</p><h2 id="vh" tabindex="-1">${D.n}</h2><p style="font-size:18px">${c.y||D.key}</p>
${!R.n&&R.c==2?'<p class="warn">You were sure and wrong. That is the mistake that hurts patients, so this one comes back soon.</p>':''}
<dl><div><dt>Proof</dt><dd>${ev.t}</dd></div><div><dt>Rule</dt><dd>${D.key}</dd></div><div><dt>Next step</dt><dd>${D.do}.${R.d?'':`<small>You chose: ${act}.</small>`}</dd></div><div><dt>Rate</dt><dd>${d.hr} a minute, measured from this tracing</dd></div></dl>
<div class="row" style="margin-top:20px"><a class="b go" href="${go[0]}">${go[1]}</a><a class="b" href="#unit-${u.id}">Back to the unit</a><a href="lab.html#${D.lab}">See it run live</a></div></div>
<div>${eg?`<h3>What ${low(R.w)} really looks like</h3><canvas class="cmp" id="cm" role="img" aria-label="Lead ${L[k]} from a real patient with ${DX[R.w].n}"></canvas><p>${DX[R.w].key}</p><p class="soft" style="margin:4px 0 22px">Lead ${L[k]}, another real patient.</p>`:''}<h3>This heart beside a normal one</h3><canvas class="beats" id="bt" role="img" aria-label="Average beat in all 12 leads, drawn over a normal beat"></canvas><p class="soft" style="margin-top:6px">Strong line: this patient’s average beat. Pale line: a normal beat.</p></div></div>`;
  beats($('bt'),d);if(eg)mini($('cm'),eg,k,4);$('vh').focus({preventScroll:true});$('qa').scrollIntoView({block:'nearest',behavior:'smooth'})}
/* ---- tests ---- */
let X=null;
function test(w){const ids=w=='before'?BASE:FINAL,name=w=='before'?'First test':'Final test';
  if(S.t[w])return result(w,ids,name);if(X?.w!=w)X={w,r:{}};const i=ids.findIndex(x=>!X.r[x]);
  if(i<0){S.t[w]={r:X.r,at:Date.now()};for(const x of ids)if(!X.r[x].n)S.rv[CS[x].d]={s:-1,due:Date.now()+DAY};save();X=null;return test(w)}
  if(!i&&!X.go){page(`<section class="band"><h1>${name}</h1><p style="font-size:19px;margin:14px 0 8px">Eight patients, one at a time. You see the answers at the end.</p><p class="soft">${w=='before'?'Expect to miss some. The misses decide where you start.':'The same kinds of finding as your first test, in different people.'} Leaving the page starts the test again.</p><div class="row" style="margin-top:22px"><button class="b go" id="tg">Start</button><a class="b" href="#home">Not now</a></div></section>`);$('tg').onclick=()=>{X.go=1;test(w)};return}
  patient(ids[i],{title:`${name}: patient ${i+1} of 8`,done(R){X.r[ids[i]]=R;test(w);scrollTo(0,0);app.focus({preventScroll:true})}}).catch(oops)}
function result(w,ids,name){const t=S.t[w],N=next(),bad=ids.filter(i=>!t.r[i].n&&t.r[i].c==2).length,o=S.t.before,both=w=='after'&&o;
  page(`<section class="band"><h1>${name}</h1><p class="big" style="margin:12px 0 6px">${score(t)} of 8</p><p style="font-size:19px">${both?`Your first test was ${score(o)} of 8, on eight other people.`:'Findings named correctly.'} ${bad?`${bad} ${bad>1?'answers were':'answer was'} sure and wrong.`:'No answer was sure and wrong.'}</p><ul class="cases" style="margin-top:22px">${ids.map(i=>`<li><a href="#look-${i}"><span><b>${DX[CS[i].d].n}</b><br><span class="soft">${who(i)}. ${t.r[i].n?'':`You chose ${low(t.r[i].w)}.`}</span></span><span>${t.r[i].n?'Right':t.r[i].c==2?'Sure and wrong':'Missed'}</span></a></li>`).join('')}</ul><div class="row" style="margin-top:22px"><a class="b go" href="${N.h}">${N.b}: ${N.t}</a><button class="b" id="again">Take it again</button></div></section>`);
  $('again').onclick=()=>{delete S.t[w];save();X=null;test(w);scrollTo(0,0)}}
async function look(id){const c=CS[id],D=DX[c.d],w=BASE.includes(+id)?'before':'after';if(!S.t[w])return void(location.hash=w);const d=await load(id),R=S.t[w].r[id];
  page(`<section class="band stem"><div><p>${w=='before'?'First test':'Final test'}</p><h1>${who(id)}. ${c.s}</h1></div><a class="b" href="#${w}">Back to the test</a></section><div id="sh"></div><section class="band" id="qa"></section>`);
  sheet($('sh'),d,{mode:'zoom',lit:D.lead.length>8?[]:D.lead});
  reveal(id,d,R,{t:D.lead.length?`Best seen in ${list(D.lead.slice(0,4))}.`:'Nothing abnormal to mark.'},'another step');scrollTo(0,0)}
/* ---- progress ---- */
function progress(){const all=[...Object.entries(S.a).flatMap(([i,r])=>r.map(x=>[i,x])),...Object.values(S.t).flatMap(t=>Object.entries(t.r))],n=f=>all.filter(x=>f(x[1])).length,by={};all.forEach(([i,x])=>{const b=by[CS[i].d]??=[0,0];b[0]+=x.n;b[1]++});const N=next(),q=due();
  const when=t=>{const k=Math.ceil((t-Date.now())/DAY);return t<=Date.now()?'Review due':k<2?'Within a day':`In ${k} days`};
  page(`<section class="band"><h1>Your progress</h1><div class="two" style="margin-top:18px"><div><p class="big">${S.t.before?score(S.t.before)+' of 8':'–'}</p><p>First test. ${S.t.before?'':'<a href="#before">Take it now</a>'}</p></div><div><p class="big">${S.t.after?score(S.t.after)+' of 8':'–'}</p><p>Final test. ${S.t.after?'':'<a href="#after">Open when you finish the units</a>'}</p></div></div></section>
<section class="band" style="background:var(--paper)"><h2>Do you know what you know?</h2><div class="cal"><div><b>${n(x=>x.n&&x.c==2)}</b>Sure and right</div><div class="${n(x=>!x.n&&x.c==2)?'bad':''}"><b>${n(x=>!x.n&&x.c==2)}</b>Sure and wrong</div><div><b>${n(x=>x.n&&x.c<2)}</b>Unsure and right</div><div><b>${n(x=>!x.n&&x.c<2)}</b>Unsure and wrong</div></div><p style="margin-top:14px">Aim for zero in “sure and wrong”. Being unsure is safe when you ask someone.</p></section>
<section class="band"><h2>Finding by finding</h2>${Object.keys(by).length?`<div class="bars">${Object.entries(by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([d,[a,b]])=>`<div><span>${DX[d].n}<br><small class="soft">${S.rv[d]?when(S.rv[d].due):''}</small></span><i style="--v:${a/b*100}%"></i><b>${a} of ${b}</b></div>`).join('')}</div>`:'<p style="margin-top:10px">Nothing here yet. Read one ECG and this page starts to fill.</p>'}
<div class="row" style="margin-top:24px"><a class="b go" href="${N.h}">${N.b}</a><button class="b" id="rs">Clear my progress</button><span class="soft">Saved only in this browser.</span></div></section>`);
  $('rs').onclick=e=>{if(e.target.dataset.y){S={a:{},rv:{},les:{},t:{}};X=null;save();progress()}else{e.target.dataset.y=1;e.target.textContent='Tap again to clear everything'}}}
/* ---- router ---- */
const oops=e=>{console.error(e);page('<section class="band"><h1>This ECG did not load</h1><p style="margin:12px 0 18px">Check the connection and try again. If you opened the file directly from a folder, open the published site instead.</p><button class="b go" onclick="location.reload()">Try again</button></section>')};
async function go(first){const h=location.hash.slice(1),[a,b]=h.split('-');app.onclick=null;if($('zoom').open)$('zoom').close();if(h!=X?.w)X=null;
  if(!h||h=='home')await home();else if(a=='unit'&&UN.find(u=>u.id==b))await unit(UN.find(u=>u.id==b));else if(a=='case'&&POOL.includes(+b))await patient(b);else if(a=='look'&&[...BASE,...FINAL].includes(+b))await look(b);else if(h=='before'||h=='after')test(h);else if(h=='progress')progress();else if(h=='course')course();else if(h=='practice')practice();else if(h=='shift')shift();
  else return location.replace('lab.html#'+encodeURIComponent(h)); /* not a course page: hand over to the main site */
  if(first!==true){scrollTo(0,0);app.focus({preventScroll:true})}}
$('src').innerHTML=SRC.map(s=>`<li><a href="${s[1]}">${s[0]}</a></li>`).join('');
addEventListener('hashchange',()=>go().catch(oops));
const again=()=>redraw.forEach(f=>f()),mo=new MutationObserver(again);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',again);
fetch('data/index.json').then(r=>r.json()).then(j=>{IX=j;return go(true)}).catch(oops);
}
