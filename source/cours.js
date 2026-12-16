/* ===== Formation guidée : plan, moteur des leçons et onglet « La formation » ===== */
const PLAN=[
 ['deb','Premiers pas','',0,['parcours','avion','axes','tableau']],
 ['mdv','Principes du vol','mdv',10,['portance','polaire','trainees','forces','puissance','virage','stabilite','trim','moteur','decrochage','vrille','effetsol','sillage']],
 ['aero','Connaissance de l\'avion','aero',20,['geometrie','moteur4t','carbu','helice','circuits','pitot','anemo','altim','vario','gyro','gyroinst','compas','instmot']],
 ['perf','Performances et préparation du vol','perf',20,['centrage','vitesses','pistes','distances','abaque','montee','carburant']],
 ['met','Météorologie','met',20,['altimetrie','isobares','thermo','nuages','brouillard','brises','fronts','perturb','orage','metar','temsi']],
 ['nav','Navigation','nav',20,['carte','caps','triangle','travers','un60','lognav','transition','vor','adf']],
 ['regl','Réglementation','regl',20,['documents','espaces','vmc','niveaux','hauteurs','zones','pdv','jour','priorites','signaux','transpondeur','degradation']],
 ['fh','Performances humaines','fh',10,['vision','illusions','collision','oreille','hypoxie','decision']],
 ['proc','Procédures opérationnelles','proc',10,['avitaillement','vac','tdp','pannemot','pannes']],
 ['com','Communications','com',10,['vhf','phraseo','detresse']],
 ['vol','Le vol en pratique','',0,['finale','arrondi','ventravers','examen']],
 ['rev','Révision finale','',0,['calcul','fiches','lexique','quiz']]];
const LESSONS=PLAN.flatMap((m,mi)=>m[4].map((id,li)=>({id,mi,li})));
const doneMap=()=>store._done||(store._done={});
const simById=id=>SIMS.find(x=>x.id===id);
const nextTodo=()=>{const d=doneMap(),l=LESSONS.find(x=>!d[x.id]&&simById(x.id));return l?l.id:'quiz'};
const goQuiz=mat=>{const q=simById('quiz');if(!q)return;show('quiz');const c=q.c;if(!c)return;c.S.mat=mat;const ct=q.ctl.find(k=>k.k==='mat');if(ct&&ct.on)ct.on(c);c.update()};
document.head.insertAdjacentHTML('beforeend',`<style>
.crs{margin:0 0 14px;border:1px solid var(--line);border-radius:12px;background:var(--soft);overflow:hidden}
.crs>summary{cursor:pointer;padding:10px 14px;font-weight:700;color:var(--skyi);list-style:none;min-height:24px}
.crs>summary::-webkit-details-marker{display:none}
.crs>summary::before{content:'▸ '}.crs[open]>summary::before{content:'▾ '}
.crs .cbody{padding:0 14px 12px;font-size:15.5px;line-height:1.5}
.crs .cbody p{margin:0 0 8px}.crs .cbody ul{margin:0 0 10px;padding-left:1.2em}
.crs .ch{margin:12px 0 6px!important;font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.csteps{margin:0 0 6px;padding-left:1.4em}.csteps li{margin:0 0 7px}
.csteps .btn{text-align:left;min-height:36px;height:auto;padding:6px 12px;white-space:normal}
.csteps .cobs{display:block;font-size:14.5px;color:var(--mut);margin-top:3px}
.csteps li.on .btn{background:var(--skyi);color:#fff;border-color:var(--skyi)}
.cpiege{margin:10px 0;padding:8px 10px;border-left:4px solid #e08a00;background:var(--bg);border-radius:6px;font-size:15px}
.cq{margin:0 0 10px;padding:8px 10px;background:var(--bg);border-radius:8px}
.cq>p{margin:0 0 6px;font-weight:600}
.cop{display:block;width:100%;text-align:left;margin:0 0 5px;padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
.cop.ok{background:#d7f0de;border-color:#5aa86f;color:#14240c}.cop.ko{background:#fde3e1;border-color:#d86a60;color:#3a1310}
.cq .cex{font-weight:400!important;font-size:14.5px;color:var(--mut);margin:4px 0 0!important}
.cnav{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.cnav .btn{height:auto;min-height:40px;white-space:normal;text-align:left}
.cdone.is{background:#2f8f55;color:#fff;border-color:#2f8f55}
.ccap{position:absolute;left:10px;right:10px;bottom:10px;z-index:5;padding:9px 38px 9px 12px;border-radius:10px;background:rgba(20,32,43,.9);color:#fff;font-size:15px;line-height:1.4;box-shadow:0 4px 18px rgba(0,0,0,.25)}
.ccap button{position:absolute;right:4px;top:2px;border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer;min-width:32px;min-height:32px}
.fmod{margin:0 0 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg);overflow:hidden}
.fmod>summary{cursor:pointer;list-style:none;padding:12px 14px;display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center}
.fmod>summary::-webkit-details-marker{display:none}
.fmod .fbar{grid-column:1/-1;height:8px;border-radius:4px;background:var(--soft);overflow:hidden}.fmod .fbar i{display:block;height:100%;background:#2f8f55}
.fles{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;padding:0 14px 12px}
.fles button{display:flex;gap:8px;align-items:center;text-align:left;min-height:42px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
.fles button:hover{border-color:var(--skyi)}.fles .k{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;background:var(--soft);color:var(--mut)}
.fles button.d .k{background:#2f8f55;color:#fff}
</style>`);
function coursHook(s,c){
  const C=COURS[s.id],pos=LESSONS.find(l=>l.id===s.id);if(!C||!pos)return;
  const M=PLAN[pos.mi],n=M[4].length,gi=LESSONS.indexOf(pos),nx=LESSONS.slice(gi+1).find(l=>simById(l.id)),nxs=nx&&simById(nx.id);
  const qs=(typeof QB!=='undefined'?QB:[]).filter(q=>q[4]===s.id).slice(0,2);
  const mix=(a,seed)=>{const r=a.slice();let x=seed*7+3;for(let i=r.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=Math.floor(x/233280*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
  const box=document.createElement('details');box.className='crs';box.open=store._copen!==false;
  const isDone=()=>!!doneMap()[s.id];
  box.innerHTML=`<summary>Le cours · ${M[1]} · leçon ${pos.li+1} / ${n}</summary><div class="cbody">
    <p class="ch">Objectifs</p><ul>${C.o.map(x=>`<li>${x}</li>`).join('')}</ul>
    <p class="ch">L'essentiel</p>${C.c.map(p=>`<p>${p}</p>`).join('')}
    ${C.e.length?`<p class="ch">Manipule pas à pas</p><ol class="csteps">${C.e.map((e,i)=>`<li><button class="btn cgo" data-k="${i}">${e[0]}</button><span class="cobs" hidden>${e[2]||''}</span></li>`).join('')}</ol>`:''}
    ${C.p?`<div class="cpiege"><b>Piège d'examen</b> : ${C.p}</div>`:''}
    ${qs.length?`<p class="ch">Vérifie que tu as compris</p>`+qs.map((q,qi)=>`<div class="cq"><p>${q[1]}</p>${mix(q[2],qi+s.id.length).map(o=>`<button class="cop" data-ok="${o===q[2][0]?1:0}">${o}</button>`).join('')}<p class="cex" hidden>${q[3]}</p></div>`).join(''):''}
    <div class="cnav"><button class="btn cdone"></button>${nxs?`<button class="btn cnext">Leçon suivante : ${nxs.tab} →</button>`:''}<button class="btn cplan">Plan de la formation</button></div></div>`;
  const lead=$('.lead',c.el);lead.after(box);
  const sumUp=()=>{const d=isDone(),b=$('.cdone',box);b.textContent=d?'Leçon terminée ✓':'Marquer la leçon comme terminée';b.classList.toggle('is',d)};sumUp();
  box.addEventListener('toggle',()=>{store._copen=box.open;save()});
  let cap=null;const showCap=t=>{if(!cap){cap=document.createElement('div');cap.className='ccap';c.stage.appendChild(cap);cap.addEventListener('click',e=>{if(e.target.closest('button'))cap.hidden=true})}cap.hidden=false;cap.innerHTML=`${t}<button aria-label="Fermer">×</button>`};
  box.addEventListener('click',e=>{
    const g=e.target.closest('.cgo');
    if(g){const i=+g.dataset.k,[lab,st,obs]=C.e[i];for(const [k,v] of Object.entries(st||{}))if(k[0]!=='_'&&s.ctl.some(x=>x.k===k))c.S[k]=v;
      for(const ct of s.ctl)if(ct.k&&st&&(ct.k in st)&&ct.on)ct.on(c);
      if(st&&st._play!=null)c.st.play=st._play;
      if(st&&st._btn)for(const ct of s.ctl)if(ct.t==='b')for(const b of ct.b)if(b[0]===st._btn)b[1](c);
      c.update();$$('.csteps li',box).forEach((li,j)=>{li.classList.toggle('on',j===i);$('.cobs',li).hidden=j!==i});
      if(obs)showCap(`<b>${lab}</b> — ${obs}`);
      if(window.innerWidth<900)c.stage.scrollIntoView({behavior:'smooth',block:'start'});return}
    const o=e.target.closest('.cop');
    if(o){const q=o.closest('.cq');if(q.dataset.a)return;q.dataset.a=1;for(const b of $$('.cop',q)){if(b.dataset.ok==='1')b.classList.add('ok');else if(b===o)b.classList.add('ko')}$('.cex',q).hidden=false;return}
    if(e.target.closest('.cdone')){const d=doneMap();if(d[s.id])delete d[s.id];else d[s.id]=1;save();sumUp();return}
    if(e.target.closest('.cnext')&&nx){if(!isDone()){doneMap()[s.id]=1;save();sumUp()}show(nx.id);const t=simById(nx.id);if(t&&t.c){const sd=$('.side',t.c.el);if(sd)sd.scrollTop=0}window.scrollTo(0,0);return}
    if(e.target.closest('.cplan'))show('formation');
  });
}

reg({id:'formation',grp:'deb',o:0,tab:'La formation',title:'Ta formation théorique PPL, leçon par leçon',
  lead:'Une formation complète pour la théorie du PPL, rangée dans l\'ordre où un débutant apprend le mieux. Chaque leçon ouvre un simulateur avec son cours, des manipulations guidées et deux questions.',
  ctl:[{t:'b',b:[['Continuer là où j\'en suis',c=>{show(nextTodo())}],['Remettre la progression à zéro',c=>{if(c.st.arm){store._done={};save();c.st.arm=false}else c.st.arm=true}]]}],
  stage:'<div class="full hst fplan" style="overflow:auto"></div>',
  ret:['Méthode pour chaque leçon : lis l\'essentiel, fais les étapes « Manipule pas à pas », réponds aux deux questions, puis marque la leçon terminée.','À la fin de chaque module, fais le QCM de la matière ; refais-le plus tard jusqu\'à dépasser nettement le seuil de réussite de l\'examen.','Relis les fiches de révision des modules déjà faits chaque semaine : c\'est la répétition espacée qui fixe les connaissances.','Les heures indiquées sont la durée réglementaire de cours théorique par matière (140 h au total). Ce site est un support interactif : il complète ton instructeur, il ne le remplace pas.','Ta progression est enregistrée dans ce navigateur, sur cet appareil.'],
  foot:'Contenu pédagogique indépendant. Les références réglementaires marocaines (AIP, guide VFR, DGAC) font foi.',
  init(c){c.stage.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){show(b.dataset.go);return}const q=e.target.closest('[data-qz]');if(q)goQuiz(q.dataset.qz)})},
  up(c){const box=c.q('.fplan');if(!box)return;const d=doneMap(),av=LESSONS.filter(l=>simById(l.id)),nd=av.filter(l=>d[l.id]).length,nt=nextTodo(),ns=simById(nt);
    const open=PLAN.findIndex(m=>m[4].some(id=>!d[id]));
    box.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin:0 0 16px"><div style="flex:1 1 260px"><div style="font-size:15px;color:var(--mut)">Progression</div><div style="font-size:28px;font-weight:800">${nd} / ${av.length} leçons</div><div style="height:10px;border-radius:5px;background:var(--soft);overflow:hidden;margin-top:6px"><i style="display:block;height:100%;width:${nd/av.length*100}%;background:#2f8f55"></i></div></div><button class="btn" data-go="${nt}" style="min-height:52px;font-size:17px;padding:0 20px;background:var(--skyi);color:#fff;border-color:var(--skyi)">${nd?'Continuer':'Commencer'} : ${ns?ns.tab:''} →</button></div>`+
      PLAN.map((m,mi)=>{const ls=m[4].filter(id=>simById(id)),k=ls.filter(id=>d[id]).length;return `<details class="fmod" ${mi===open||(open<0&&mi===0)?'open':''}><summary><span><b style="font-size:17px">${mi?`Module ${mi} · `:''}${m[1]}</b>${m[3]?` <span style="color:var(--mut);font-size:14px">· ${m[3]} h de cours réglementaires</span>`:''}</span><span style="font-weight:700;color:${k===ls.length?'#2f8f55':'var(--mut)'}">${k} / ${ls.length}</span><span class="fbar"><i style="width:${k/ls.length*100}%"></i></span></summary><div class="fles">${ls.map((id,j)=>`<button data-go="${id}" class="${d[id]?'d':''}"><span class="k">${d[id]?'✓':j+1}</span><span>${simById(id).tab}</span></button>`).join('')}${m[2]?`<button data-qz="${m[2]}" style="border-style:dashed"><span class="k">?</span><span>Contrôle : QCM de la matière</span></button>`:''}</div></details>`}).join('');
    c.note(c.st.arm?'Clique encore une fois sur « Remettre la progression à zéro » pour confirmer.':'',c.st.arm?'warn':'');c.figs([['Leçons terminées',`${nd} / ${av.length}`,'',1],['Avancement',fr(nd/av.length*100),'%']]);c.fx([])}
});
