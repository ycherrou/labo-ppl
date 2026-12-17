/* ===== Outils communs ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const DEG=Math.PI/180,G=9.81,KT=0.514444,FT=0.3048,FPM=196.85,RHO0=1.225;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const w360=a=>((a%360)+360)%360,w180=a=>{a=w360(a);return a>180?a-360:a};
const n1=v=>(+v).toFixed(1);
const fr=(x,d=0)=>{if(!Number.isFinite(x))return '—';const p=10**d;x=Math.round(x*p)/p;if(x===0)x=0;return x.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d})};
const sg=(x,d=0)=>{const s=fr(x,d);return x>0&&s!==fr(0,d)?'+'+s:s};
const hdg=a=>String(Math.round(w360(a))%360).padStart(3,'0')+'°';
const L=(x1,y1,x2,y2,a='')=>`<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" ${a}/>`;
const T=(x,y,t,a='')=>`<text x="${n1(x)}" y="${n1(y)}" ${a}>${t}</text>`;
const C=(x,y,r,a='')=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(Math.max(0,r))}" ${a}/>`;
const PL=pts=>pts.map((p,i)=>(i?'L':'M')+n1(p[0])+' '+n1(p[1])).join('');
const pol=(cx,cy,r,a)=>[cx+r*Math.sin(a*DEG),cy-r*Math.cos(a*DEG)];
function arr(x1,y1,x2,y2,col,w=3,hs=11,extra=''){
  const a=Math.atan2(y2-y1,x2-x1),len=Math.hypot(x2-x1,y2-y1);if(len<2)return '';
  hs=Math.min(hs,len*.6);const bx=x2-hs*Math.cos(a),by=y2-hs*Math.sin(a),px=Math.sin(a)*hs*.5,py=-Math.cos(a)*hs*.5;
  return `<g ${extra}><line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(bx)}" y2="${n1(by)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${n1(x2)} ${n1(y2)}L${n1(bx+px)} ${n1(by+py)}L${n1(bx-px)} ${n1(by-py)}Z" fill="${col}"/></g>`;
}
function arc(cx,cy,r,a1,a2,a=''){ // angles en degrés, comptés depuis le haut, sens horaire
  const [x1,y1]=pol(cx,cy,r,a1),[x2,y2]=pol(cx,cy,r,a2),d=w360(a2-a1);
  return `<path d="M${n1(x1)} ${n1(y1)}A${n1(r)} ${n1(r)} 0 ${d>180?1:0} 1 ${n1(x2)} ${n1(y2)}" fill="none" ${a}/>`;
}
function frame(x,y,w,h,xr,yr,xt,yt,xl,yl,fx=v=>fr(v),fy=v=>fr(v)){
  const X=v=>x+(v-xr[0])/(xr[1]-xr[0])*w,Y=v=>y+h-(v-yr[0])/(yr[1]-yr[0])*h;let o='';
  for(const t of yt)o+=L(x,Y(t),x+w,Y(t),'class="gl"')+T(x-6,Y(t)+4,fy(t),'text-anchor="end" class="tk"');
  for(const t of xt)o+=L(X(t),y+h,X(t),y+h+4,'class="ax"')+T(X(t),y+h+18,fx(t),'text-anchor="middle" class="tk"');
  o+=L(x,y+h,x+w,y+h,'class="ax"')+L(x,y,x,y+h,'class="ax"');
  o+=T(x+w,y+h-6,xl,'text-anchor="end" class="al halo"')+T(x+6,y+14,yl,'class="al halo"');
  return {X,Y,o};
}
function rose(cx,cy,r,rot=0,o={}){
  let s=C(cx,cy,r,`fill="${o.fill||'none'}" stroke="var(--line)" stroke-width="2"`);
  for(let a=0;a<360;a+=5){const big=a%30===0,mid=a%10===0,an=a+rot,[x1,y1]=pol(cx,cy,r,an),[x2,y2]=pol(cx,cy,r-(big?14:mid?9:5),an);
    s+=L(x1,y1,x2,y2,`stroke="var(--mut)" stroke-width="${big?2:1}"`);
    if(big&&r>90){const lab={0:'N',90:'E',180:'S',270:'O'}[a]??String(a/10),[tx,ty]=pol(cx,cy,r-28,an);s+=T(tx,ty+5,lab,`text-anchor="middle" font-weight="${a%90?500:700}" class="${a%90?'tk':''}"`)}}
  return s;
}
// Atmosphère standard
const pISA=hft=>1013.25*Math.pow(1-6.8756e-6*hft,5.2559);
const hISA=p=>(1-Math.pow(p/1013.25,1/5.2559))/6.8756e-6;
const sigma=hft=>Math.pow(1-6.8756e-6*hft,4.2559);

/* ===== 3D commune ===== */
function mk3(cv){
  const T3=window.THREE;if(!T3)return null;
  const ren=new T3.WebGLRenderer({canvas:cv,antialias:true,alpha:true});ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(42,1,.1,40000);
  return {T3,ren,scene,cam,size(w,h){if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}};
}
const mat3=(T3,col,o={})=>new T3.MeshStandardMaterial(Object.assign({color:col,emissive:col,emissiveIntensity:.3,roughness:.5},o));
function arrow3(T3,col,rad=.12){
  const m=mat3(T3,col,{depthTest:false,transparent:true}),g=new T3.Group(),sh=new T3.Mesh(new T3.CylinderGeometry(rad,rad,1,12),m),hd=new T3.Mesh(new T3.ConeGeometry(rad*2.8,1,16),m);
  sh.renderOrder=hd.renderOrder=10;g.add(sh,hd);
  g.set=(o,v)=>{const l=v.length();g.visible=l>.05;if(!g.visible)return g;const hl=Math.min(.9,l*.4),sl=l-hl;sh.scale.y=sl;sh.position.y=sl/2;hd.scale.y=hl;hd.position.y=sl+hl/2;g.position.copy(o);g.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),v.clone().normalize());return g};
  return g;
}
function curved3(T3,col,r,start,arcA,sense,tube=.07){
  const m=mat3(T3,col,{depthTest:false,transparent:true}),g=new T3.Group(),t=new T3.Mesh(new T3.TorusGeometry(r,tube,8,40,arcA),m);t.rotation.z=start;t.renderOrder=10;g.add(t);
  const a=sense>0?start+arcA:start,cone=new T3.Mesh(new T3.ConeGeometry(tube*3.2,tube*9,14),m);cone.renderOrder=10;cone.position.set(r*Math.cos(a),r*Math.sin(a),0);
  const tg=sense>0?new T3.Vector3(-Math.sin(a),Math.cos(a),0):new T3.Vector3(Math.sin(a),-Math.cos(a),0);cone.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),tg);g.add(cone);return g;
}
function orbit(el,st){
  const pts=new Map();let pin=0;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])});
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const [x,y]=pts.get(e.pointerId);
    if(pts.size===1){st.tt+=(e.clientX-x)*.008;st.tp=clamp(st.tp-(e.clientY-y)*.008,st.pmin||.05,st.pmax||3.05)}
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin&&d)st.tr=clamp(st.tr*pin/d,st.min||4,st.max||200);pin=d}});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pin=0};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();st.tr=clamp(st.tr*Math.exp(e.deltaY*.0012),st.min||4,st.max||200)},{passive:false});
}
function orbitStep(st,cam,dt,tg){
  const k=RM?1:1-Math.exp(-dt*6);st.r+=(st.tr-st.r)*k;st.ph+=(st.tp-st.ph)*k;st.th+=((((st.tt-st.th+Math.PI)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)-Math.PI)*k;
  cam.position.set(tg.x+st.r*Math.sin(st.ph)*Math.cos(st.th),tg.y+st.r*Math.cos(st.ph),tg.z+st.r*Math.sin(st.ph)*Math.sin(st.th));cam.lookAt(tg);
}
function lab3(layer,col){const el=document.createElement('div');el.className='lab';el.innerHTML=`<i style="background:${col}"></i><span></span>`;layer.appendChild(el);el.style.display='none';return el}
function place3(el,p,cam,w,h,txt){
  if(!txt||!p){el.style.display='none';return}
  const v=p.clone().project(cam);if(v.z>1){el.style.display='none';return}
  el.style.display='';if(el.lastChild.textContent!==txt)el.lastChild.textContent=txt;
  const ew=el.offsetWidth,eh=el.offsetHeight,x=clamp((v.x+1)/2*w-ew/2,4,w-ew-4),y=clamp((1-v.y)/2*h-eh-8,4,h-eh-4);
  el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;
}

/* ===== Cadre des simulateurs ===== */
const GROUPS=[['deb','Débuter'],['regl','Réglementation'],['aero','Aéronef'],['inst','Instruments'],['vol','Mécanique du vol'],['perf','Performances'],['fh','Facteurs humains'],['meteo','Météo'],['nav','Navigation'],['proc','Procédures'],['radio','Radio'],['pilot','En vol'],['rev','Révision']];
const SIMS=[];const reg=s=>SIMS.push(s);
const AUTHK='labo-ppl-auth';let AUTH=null;try{AUTH=JSON.parse(localStorage.getItem(AUTHK)||'null')}catch(e){AUTH=null}if(!AUTH||!AUTH.uid)AUTH=null;
const KEY=AUTH?'labo-ppl-u-'+AUTH.uid:'labo-ppl-v1';let store={};
try{store=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){store={}}
/* plusieurs onglets ouverts : chacun reprend la progression écrite par les autres, pour qu'un onglet resté ouvert n'écrase pas une remise à zéro */
window.addEventListener('storage',e=>{if(e.key!==KEY||e.newValue==null)return;let n;try{n=JSON.parse(e.newValue)||{}}catch(err){return}const keepTab=store._tab;for(const k of Object.keys(store))delete store[k];Object.assign(store,n);store._tab=keepTab;
  try{if(typeof cur!=='undefined'&&cur&&cur.c){if(typeof navHook==='function')navHook(cur);cur.up(cur.c)}}catch(err){}});
let saveT=0;const save=()=>{store._dirty=1;clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}try{acctSaved()}catch(e){}},300)};

function build(s){
  const sec=document.createElement('section');sec.className='sim';sec.id='s-'+s.id;sec.setAttribute('role','tabpanel');
  sec.innerHTML=`<div class="stage ${s.bg||''}">${s.stage}</div><div class="side"><h2>${s.title}</h2><p class="lead">${s.lead}</p><div class="ctls"></div><div class="note" hidden></div><div class="figs"></div><div class="extra"></div><h3 class="h3 fxh">Formules</h3><div class="fxs"></div><h3 class="h3">À retenir</h3><ul class="ret">${s.ret.map(x=>`<li>${x}</li>`).join('')}</ul>${s.foot?`<p class="foot">${s.foot}</p>`:''}</div>`;
  for(const sv of $$('.stage svg',sec)){sv.setAttribute('role','img');sv.setAttribute('aria-label',s.title.replace(/<[^>]+>/g,''))}
  $('#main').appendChild(sec);
  const S={};for(const k of s.ctl)if(k.k)S[k.k]=k.v;
  const saved=store[s.id]||{};for(const k in saved)if(k in S&&typeof saved[k]===typeof S[k])S[k]=saved[k];
  const c={s,S,el:sec,stage:$('.stage',sec),q:x=>$(x,sec),w:0,h:0,st:{}};
  const box=$('.ctls',sec);
  box.innerHTML=s.ctl.map((k,i)=>{
    const id=`${s.id}-${k.k||i}`;
    if(k.t==='h')return `<h3 class="sub" data-i="${i}">${k.l}</h3>`;
    if(k.t==='b')return `<div class="pre" data-i="${i}">${k.b.map((b,j)=>`<button class="btn" data-j="${j}">${b[0]}</button>`).join('')}</div>`;
    if(k.t==='c')return `<label class="chk" data-i="${i}"><input type="checkbox" id="${id}"><span>${k.l}</span></label>`;
    if(k.t==='s')return `<label class="row" data-i="${i}"><span>${k.l}</span><select id="${id}">${k.o.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></label>`;
    return `<label class="row" data-i="${i}"><span>${k.l}</span><output></output><input type="range" id="${id}" min="${k.min}" max="${k.max}" step="${k.st||1}"></label>`;
  }).join('');
  const onIn=e=>{const r=e.target.closest('[data-i]');if(!r||e.target.tagName==='BUTTON')return;const k=s.ctl[+r.dataset.i];if(!k.k)return;
    const t=e.target;S[k.k]=k.t==='c'?t.checked:k.t==='s'?t.value:+t.value;if(k.on)k.on(c);c.update()};
  box.addEventListener('input',onIn);box.addEventListener('change',onIn);
  box.addEventListener('click',e=>{const b=e.target.closest('button[data-j]');if(!b)return;const k=s.ctl[+b.closest('[data-i]').dataset.i];k.b[+b.dataset.j][1](c);c.update()});
  c.sync=()=>{for(const r of $$('[data-i]',box)){const k=s.ctl[+r.dataset.i];r.hidden=!!(k.when&&!k.when(S));if(!k.k)continue;const inp=$('input,select',r);
      if(k.t==='c')inp.checked=!!S[k.k];else if(document.activeElement!==inp||k.t==='s')inp.value=S[k.k];
      const out=$('output',r);if(out)out.textContent=k.f?k.f(S[k.k],S):fr(S[k.k],k.d||0)+(k.u?(k.u==='°'?'°':' '+k.u):'')}};
  const _ch={};const setH=(k,el,h)=>{if(_ch[k]===h)return false;_ch[k]=h;el.innerHTML=h;return true};
  c.figs=a=>{setH('f',$('.figs',sec),a.map(([l,v,u,key])=>`<div class="fig${key?' key':''}"><small>${l}</small><b>${v}</b><em>${u||''}</em></div>`).join(''))};
  c.fx=a=>{$('.fxh',sec).hidden=!a.length;setH('x',$('.fxs',sec),a.map(([t,e,n])=>`<div class="fx"><h4>${t}</h4><p class="eq">${e}</p><p class="num">${n}</p></div>`).join(''))};
  c.note=(h,cls='')=>{const n=$('.note',sec);if(_ch.n===h+'|'+cls)return;_ch.n=h+'|'+cls;n.hidden=!h;n.className='note '+cls;n.innerHTML=h||''};
  c.extra=h=>{setH('e',$('.extra',sec),h)};
  c.update=()=>{c.sync();s.up(c);store[s.id]=Object.assign({},S);save()};
  c.w=c.stage.clientWidth;c.h=c.stage.clientHeight;
  if(s.init)s.init(c);
  if(typeof coursHook==='function')coursHook(s,c);
  const ro=new ResizeObserver(()=>{const w=c.stage.clientWidth,h=c.stage.clientHeight;if(!w||!h||(w===c.w&&h===c.h&&c.ok))return;c.w=w;c.h=h;c.ok=1;if(s.resize)s.resize(c);s.up(c)});
  ro.observe(c.stage);c.ro=ro;
  return c;
}
let cur=null;
function show(id){
  const s=SIMS.find(x=>x.id===id)||SIMS[0];
  for(const x of SIMS)if(x.c)x.c.el.hidden=x!==s;
  if(!s.c)s.c=build(s);
  cur=s;store._tab=s.id;store['_g'+s.grp]=s.id;save();
  try{history.replaceState(null,'','#'+s.id)}catch(e){}
  if(typeof navHook==='function')navHook(s);
  s.c.w=s.c.stage.clientWidth;s.c.h=s.c.stage.clientHeight;if(s.resize)s.resize(s.c);
  s.c.update();
}
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h&&(!cur||h!==cur.id)&&SIMS.some(x=>x.id===h))show(h)});
let lastT=0;
function loop(t){const dt=lastT?Math.min(.05,(t-lastT)/1000):0;lastT=t;if(cur&&cur.c&&cur.tick&&!document.hidden){try{cur.tick(cur.c,dt)}catch(e){console.error(e)}}requestAnimationFrame(loop)}
