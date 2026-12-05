// Шаг на нажатие стрелки. Само ничего не листается.
// → пробел PageDown клик = вперёд; ← PageUp = назад; N подсказка Владу; F на весь экран.
const S=[...document.querySelectorAll('.slide')];
let si=0, st=0;
const steps=s=>+s.dataset.steps||0;
const fmt=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const ROB=['../../a/gen-pin/sajty-stoit.webp','../../a/gen-pin/sajty-idet.webp','../../a/gen-pin/sajty-tyk.webp'];

/* счётчики */
function count(el,anim){
  el.querySelectorAll('b[data-to]').forEach(b=>{
    const to=+b.dataset.to; cancelAnimationFrame(b._r);
    if(!anim){b.textContent=fmt(to);return}
    const t0=performance.now(), d=1300;
    const f=t=>{const k=Math.min(1,(t-t0)/d), e=1-Math.pow(1-k,3); b.textContent=fmt(to*e); if(k<1) b._r=requestAnimationFrame(f)};
    b.textContent='0'; b._r=requestAnimationFrame(f);
  });
}

/* заголовок набирается по буквам, буквы перебираются (как CYBER SECURITY в пине) */
const POOL='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯабвгдежзиклмнопрстуфхцчшэюя0123456789$#%';
function textNodes(el){const a=[];const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()) a.push(n);return a}
function scramble(el,anim){
  if(!el._src){el._src=textNodes(el).map(n=>[n,n.nodeValue])}
  cancelAnimationFrame(el._r);
  if(!anim){el._src.forEach(([n,v])=>n.nodeValue=v);return}
  clearTimeout(el._dl);
  if(el.dataset.dl && !el._go){ el._src.forEach(([n,v])=>n.nodeValue=v.replace(/\S/g,' ')); el._dl=setTimeout(()=>{el._go=1; scramble(el,true); el._go=0}, +el.dataset.dl); return }
  const total=el._src.reduce((s,[,v])=>s+v.length,0), t0=performance.now(), d=Math.min(1600,350+total*28);
  const f=t=>{
    const k=Math.min(1,(t-t0)/d), shown=Math.floor(k*total); let i=0;
    el._src.forEach(([n,v])=>{let out='';for(const c of v){ if(i<shown||c===' '||c==='\n') out+=c; else if(i<shown+6) out+=POOL[(Math.random()*POOL.length)|0]; else out+=' '; i++} n.nodeValue=out});
    if(k<1) el._r=requestAnimationFrame(f); else el._src.forEach(([n,v])=>n.nodeValue=v);
  };
  el._r=requestAnimationFrame(f);
}

/* набор сообщения агенту */
function type(el,anim){
  const html=el.dataset.type; clearInterval(el._t);
  if(!anim){el.innerHTML=html;return}
  const tmp=document.createElement('div'); tmp.innerHTML=html; const plain=tmp.textContent; let i=0;
  el._t=setInterval(()=>{ i++; let left=i,out='';
    tmp.childNodes.forEach(n=>{const s=n.textContent; if(left<=0) return; const part=s.slice(0,left); left-=s.length;
      out+= n.nodeType===1?`<span class="${n.className}">${part}</span>`:part.replace(/</g,'&lt;')});
    el.innerHTML=out+'<span class="caret"></span>';
    if(i>=plain.length){clearInterval(el._t); el.innerHTML=html}
  },38);
}
function untype(el){clearInterval(el._t); el.innerHTML='<span class="ph">Напиши агенту…</span><span class="caret"></span>'}

/* картинка проявляется полосами пикселей сверху вниз (как карточки в пине) */
function loadImg(c){ if(c._img) return c._img; const im=new Image(); im.src=c.dataset.img; c._img=im; return im }
function pxReveal(c,anim){
  const im=loadImg(c); cancelAnimationFrame(c._r);
  const go=()=>{
    const W=im.naturalWidth,H=im.naturalHeight; c.width=W; c.height=H; const g=c.getContext('2d');
    if(!anim){g.clearRect(0,0,W,H); g.drawImage(im,0,0); return}
    const cols=48, cw=Math.ceil(W/cols), off=[...Array(cols)].map(()=>Math.random()*0.35), t0=performance.now(), d=1100;
    const f=t=>{const k=Math.min(1,(t-t0)/d), p=k*(1.35); g.clearRect(0,0,W,H);
      for(let i=0;i<cols;i++){const x=i*cw; let y=Math.max(0,Math.min(1,p-off[i]))*H|0;
        if(y>0) g.drawImage(im,x,0,cw,y,x,0,cw,y);
        if(y<H){const sy=Math.min(H-1,y); g.globalAlpha=.9; g.drawImage(im,x,sy,cw,1,x,y,cw,H-y); g.globalAlpha=1}}
      if(k<1) c._r=requestAnimationFrame(f); else {g.clearRect(0,0,W,H); g.drawImage(im,0,0)}};
    c._r=requestAnimationFrame(f);
  };
  im.complete&&im.naturalWidth?go():im.addEventListener('load',go,{once:true});
}

/* ролики сайтов: играют по шагу, само дальше не листается */
function seek(v,t){const go=()=>{v.currentTime=(t==null||t>=v.duration)?Math.max(0,v.duration-0.05):t}; v.readyState>=1?go():v.addEventListener('loadedmetadata',go,{once:true})}
function playSeg(v,from,to){cancelAnimationFrame(v._r); v.pause();
  const start=()=>{v.currentTime=from; v.play().catch(()=>{});
    const chk=()=>{ if(to!=null&&v.currentTime>=to){v.pause();return} if(!v.paused&&!v.ended) v._r=requestAnimationFrame(chk)}; v._r=requestAnimationFrame(chk)};
  v.readyState>=1?start():v.addEventListener('loadedmetadata',start,{once:true})}

/* робот-агент: идёт по сетке, тыкает в шаги */
function cqw(s){return s.getBoundingClientRect().width/100}
function tapPoint(s,sel){ // где встать ногами, чтобы палец попал в цель
  const t=s.querySelector(sel), r=t.getBoundingClientRect(), b=s.getBoundingClientRect(), u=cqw(s);
  const rob=s.querySelector('.rob'), H=rob.getBoundingClientRect().height/u;
  const tx=(r.left+r.width*0.5-b.left)/u, ty=(r.top+r.height*0.5-b.top)/u;
  return [tx-0.395*H, ty+0.779*H, t];
}
function robInit(s){const r=s.querySelector('.rob'); if(!r||r._init) return r; r._init=1; r.innerHTML=ROB.map((src,i)=>`<img class="p${i}" src="${src}" alt="">`).join(''); r.dataset.pose='0'; return r}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function place(r,x,y,dur){r.style.transitionDuration=(dur||0)+'ms'; r.style.left=x+'cqw'; r.style.top=y+'cqw'}
function robPlan(s){return JSON.parse(s.dataset.rob||'null')}
function robSet(s){ // мгновенно: позиция последнего шага ≤ st и все нажатия до него
  const r=robInit(s), plan=robPlan(s); if(!r||!plan) return;
  r._tok=(r._tok||0)+1; r.classList.remove('walk'); r.dataset.pose='0';
  Object.values(plan).flat().forEach(w=>{ if(typeof w[0]==='string'){const e=s.querySelector(w[0]); e&&e.classList.remove('hit')} });
  let last=null;
  Object.keys(plan).map(Number).sort((a,b)=>a-b).forEach(k=>{ if(k>st) return;
    plan[k].forEach(w=>{ if(typeof w[0]==='string'){const [x,y,t]=tapPoint(s,w[0]); t.classList.add('hit'); last=[x,y]} else last=w })});
  if(last) place(r,last[0],last[1],0);
}
async function robGo(s){
  const r=robInit(s), plan=robPlan(s); if(!r||!plan||!plan[st]) return;
  const tok=r._tok=(r._tok||0)+1;
  if(!r.style.left){ const w=plan[st][0]; const p=typeof w[0]==='string'?tapPoint(s,w[0]):w; place(r,p[0],p[1],0); await wait(30) }
  for(const w of plan[st]){
    if(r._tok!==tok) return;
    let x,y,t=null; if(typeof w[0]==='string'){[x,y,t]=tapPoint(s,w[0])} else [x,y]=w;
    const cx=parseFloat(r.style.left)||x, cy=parseFloat(r.style.top)||y, dist=Math.hypot(x-cx,y-cy);
    if(dist>0.5){const dur=Math.max(450,dist*55); r.classList.toggle('lf',x<cx); r.dataset.pose='1'; r.classList.add('walk'); place(r,x,y,dur); await wait(dur); if(r._tok!==tok) return; r.classList.remove('walk'); r.dataset.pose='0'}
    if(t){ r.dataset.pose='2'; await wait(230); if(r._tok!==tok) return; t.classList.add('hit'); await wait(420); if(r._tok!==tok) return; r.dataset.pose='0'; await wait(120)}
  }
}

/* шаг */
function apply(dir){
  const s=S[si];
  s.querySelectorAll('[data-s]').forEach(el=>{
    const a=+el.dataset.s, on= st>=a && (el.dataset.e===undefined || st<+el.dataset.e), first= on && dir>0 && st===a;
    el.classList.toggle('on',on);
    if(el.classList.contains('gl')){ el.classList.remove('go'); if(first){void el.offsetWidth; el.classList.add('go')} }
    if(el.classList.contains('scr')) scramble(el, first);
    if(el.querySelector('b[data-to]')) on && count(el, first);
    if(el.classList.contains('pxr')) on && pxReveal(el.querySelector('canvas'), first);
  });
  s.querySelectorAll('[data-x]').forEach(el=>el.classList.toggle('x', st>=+el.dataset.x));
  s.querySelectorAll('[data-lit]').forEach(el=>el.classList.toggle('hit', st>=+el.dataset.lit));
  s.querySelectorAll('[data-type]').forEach(el=>{const k=+el.dataset.ts; if(st>=k){(dir>0&&st===k)?type(el,true):type(el,false)} else untype(el)});
  s.querySelectorAll('video[data-seg]').forEach(v=>{
    const L=JSON.parse(v.dataset.seg); let seg=null; for(const x of L) if(x[0]<=st) seg=x;
    if(!seg){cancelAnimationFrame(v._r); v.pause(); seek(v,0); return}
    if(dir>0&&seg[0]===st) playSeg(v,seg[1],seg[2]); else if(dir<=0){cancelAnimationFrame(v._r); v.pause(); seek(v,seg[2])}
  });
  if(s.dataset.rob){ if(dir>0 && robPlan(s)[st]){ robSetBefore(s); robGo(s) } else robSet(s) }
  document.getElementById('notes').innerHTML=`<b>${si+1}/${S.length} · шаг ${st}/${steps(s)}</b> &nbsp; ${s.dataset.say||''}`;
  history.replaceState(null,'',`#${si+1}.${st}`);
  document.dispatchEvent(new CustomEvent('pin',{detail:{si,st,dir}}));   // для аватара Влада (avatar.js)
}
function robSetBefore(s){ // перед ходом: стоять там, где закончил прошлый шаг
  const keep=st; st=keep-1; robSet(s); st=keep;
}
/* ролики грузим только для текущего и следующего слайда, иначе 40 роликов грузятся разом */
function warm(s){ if(!s) return; s.querySelectorAll('video').forEach(v=>{ if(v.preload!=='auto'){ v.preload='auto'; v.load(); } }) }
function show(i,step,dir){
  S.forEach((s,k)=>{ if(k!==i){ s.classList.remove('cur'); s.querySelectorAll('video').forEach(v=>{cancelAnimationFrame(v._r);v.pause()}) } });
  si=i; st=step; warm(S[si]); warm(S[si+1]); S[si].classList.add('cur'); S[si].querySelectorAll('video[autoplay],video[data-autoplay]').forEach(v=>v.play().catch(()=>{})); apply(dir);
}
function next(){ if(st<steps(S[si])){st++; apply(1)} else if(si<S.length-1) show(si+1,0,1) }
function prev(){ if(st>0){st--; apply(-1)} else if(si>0) show(si-1,steps(S[si-1]),0) }
addEventListener('keydown',e=>{
  if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();next()}
  else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){e.preventDefault();prev()}
  else if('nNтТ'.includes(e.key)) document.body.classList.toggle('n');
  else if('fFаА'.includes(e.key)) (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});
  else if(e.key==='Home') show(0,0,0);
});
addEventListener('click',e=>{ if(e.target.closest('a')) return; (e.clientX<innerWidth*0.25)?prev():next() });  // кнопка в продукт открывает его, слайд не листается
const m=location.hash.match(/^#(\d+)(?:\.(\d+))?/);
const i0=m?Math.min(S.length-1,Math.max(0,+m[1]-1)):0, s0=m&&m[2]?Math.min(+m[2],steps(S[i0])):0;
S.forEach(s=>robInit(s));
document.fonts.ready.then(()=>show(i0,s0,0));
