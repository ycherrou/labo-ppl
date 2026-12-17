/* ===== Formation guidée : plan, moteur des leçons et onglet « La formation » ===== */
const PLAN=[
 ['deb','Premiers pas','',0,[['Découvrir l\'avion',['parcours','avion','axes','tableau']]]],
 ['mdv','Principes du vol','mdv',10,[['Portance et traînée',['portance','polaire','trainees']],['Équilibre, puissance et virage',['forces','puissance','virage']],['Stabilité et commandes',['stabilite','trim','moteur']],['Les limites du domaine de vol',['decrochage','vrille','effetsol','sillage']]]],
 ['aero','Connaissance de l\'avion','aero',20,[['Cellule',['geometrie','cellule']],['Moteur et hélice',['moteur4t','carbu','helice']],['Circuits',['circuits']],['Instruments de pression',['pitot','anemo','altim','vario']],['Instruments gyroscopiques et compas',['gyro','gyroinst','compas']],['Instruments moteur',['instmot']]]],
 ['perf','Performances et préparation du vol','perf',20,[['Masse et centrage',['centrage']],['Les vitesses',['vitesses']],['Décollage et atterrissage',['pistes','distances','abaque']],['Montée et plané',['montee']],['Carburant',['carburant']]]],
 ['met','Météorologie','met',20,[['Atmosphère, pression et vent',['altimetrie','isobares']],['Température, nuages et visibilité',['thermo','nuages','brouillard','visibilite']],['Masses d\'air et vents locaux',['climat','brises']],['Fronts, perturbations et orages',['fronts','perturb','orage']],['Dangers pour l\'avion léger',['givrage','turbulence']],['Messages et cartes',['metar','temsi']]]],
 ['nav','Navigation','nav',20,[['Cartes et caps',['carte','caps']],['Le vent',['triangle','travers']],['Navigation à l\'estime',['un60','lognav']],['Altimétrie en route',['transition']],['Radionavigation',['vor','adf']]]],
 ['regl','Réglementation','regl',20,[['Licence et documents',['documents']],['Espaces aériens et VMC',['espaces','vmc','zones']],['Règles de l\'air',['niveaux','hauteurs','priorites','jour']],['Plan de vol et services',['pdv','transpondeur','signaux','degradation']]]],
 ['fh','Performances humaines','fh',10,[['Les sens et leurs pièges',['vision','illusions','collision','oreille']],['Physiologie',['hypoxie','sante']],['Psychologie',['decision']]]],
 ['proc','Procédures opérationnelles','proc',10,[['Au sol',['avitaillement','vac']],['En vol',['tdp','pannemot','pannes']]]],
 ['com','Communications','com',10,[['Radiotéléphonie',['alphabet','vhf','phraseo','detresse']]]],
 ['vol','Le vol en pratique','',0,[['Approche et atterrissage',['finale','arrondi','ventravers']],['Le test en vol',['examen']]]],
 ['rev','Révision finale','',0,[['Outils de révision',['calcul','fiches','lexique']],['QCM et examens blancs',['bilan','quiz']]]]];
const modIds=m=>m[4].flatMap(ch=>ch[1]);
const LESSONS=PLAN.flatMap((m,mi)=>{let li=0;return m[4].flatMap((ch,ci)=>ch[1].map(id=>({id,mi,ci,li:li++,num:`${mi+1}.${li}`})))});
const doneMap=()=>store._done||(store._done={});
const simById=id=>SIMS.find(x=>x.id===id);
const nextTodo=()=>{const d=doneMap(),l=LESSONS.find(x=>!d[x.id]&&simById(x.id));return l?l.id:'quiz'};
const goQuiz=mat=>{const q=simById('quiz');if(!q)return;show('quiz');const c=q.c;if(!c)return;c.S.mat=mat;if('md' in c.S)c.S.md='train';const ct=q.ctl.find(k=>k.k==='mat');if(ct&&ct.on)ct.on(c);c.update()};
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
.rm-hero{display:flex;align-items:center;gap:20px;flex-wrap:wrap;margin:0 0 22px;padding:18px 20px;border-radius:18px;color:#fff;background:linear-gradient(115deg,#0b2545,#1d5d9b);box-shadow:0 8px 24px rgba(11,37,69,.25)}
.rm-ring{position:relative;width:86px;height:86px;flex:none}.rm-ring svg{width:100%;height:100%;transform:rotate(-90deg)}.rm-ring svg circle:first-child{stroke:rgba(255,255,255,.18)}.rm-ring b{position:absolute;inset:0;display:grid;place-items:center;font:700 22px/1 'Barlow Condensed',sans-serif}
.rm-k{font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.75}.rm-t{font:700 30px/1.1 'Barlow Condensed',sans-serif;margin:2px 0 10px}
.rm-go{min-height:46px;padding:0 18px;border:0;border-radius:12px;background:#ff7a3d;color:#fff;font-weight:700;font-size:16px;box-shadow:0 3px 10px rgba(255,122,61,.4)}
.rm{list-style:none;margin:0;padding:0;position:relative}.rm::before{content:'';position:absolute;left:21px;top:10px;bottom:10px;width:3px;border-radius:2px;background:var(--line)}
.rm-m{position:relative;display:grid;grid-template-columns:44px minmax(0,1fr);gap:14px;margin:0 0 16px}
.rm-n{position:relative;z-index:1;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;font:700 20px/1 'Barlow Condensed',sans-serif;color:#fff;background:linear-gradient(145deg,#2f75c0,#174d87);box-shadow:0 0 0 5px var(--stage),0 3px 8px rgba(0,0,0,.15)}
.rm-m.mdone .rm-n{background:linear-gradient(145deg,#33b26b,#1b7d45)}.rm-m.part .rm-n{background:linear-gradient(145deg,#ff9a62,#ec5f1f)}
.rm-c{padding:12px 16px 14px;border:1px solid var(--line);border-radius:16px;background:var(--bg);box-shadow:0 2px 10px rgba(15,40,70,.06)}
.rm-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 12px}.rm-h b{font:700 22px/1.15 'Barlow Condensed',sans-serif}.rm-h span{font-size:13.5px;color:var(--mut)}
.rm-b{height:5px;border-radius:3px;background:var(--line);margin:8px 0 6px;overflow:hidden}.rm-b i{display:block;height:100%;background:#2f9d5d}
.rm-ch{margin:8px 0 0}.rm-ch small{display:block;margin:0 0 4px;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
.rm-ch div{display:flex;flex-wrap:wrap;gap:6px}
.rm-ch button{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 11px 0 6px;border:1px solid var(--line);border-radius:18px;background:var(--card);font-size:14.5px;color:var(--ink)}
.rm-ch button em{font-style:normal;display:inline-grid;place-items:center;min-width:30px;height:24px;padding:0 5px;border-radius:12px;background:var(--hov);font-size:12px;font-weight:700;color:var(--mut)}
.rm-ch button:hover{border-color:var(--skyi)}.rm-ch button.d em{background:#2f9d5d;color:#fff}.rm-ch button.nx{border-color:#ff7a3d;box-shadow:0 0 0 2px color-mix(in srgb,#ff7a3d 30%,transparent)}
.rm-q{margin-top:10px;min-height:36px;padding:0 12px;border:1px dashed var(--line2);border-radius:18px;background:transparent;font-weight:600;color:var(--skyi)}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>.cplus,.cref{margin:12px 0;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--card,#fff)}.cplus summary,.cref summary{cursor:pointer;font-weight:700}.cplus p{margin:8px 0 2px;line-height:1.55}.cref ul{margin:8px 0 4px 18px;font-size:14px}.cval{font-size:14px;margin:8px 0 2px;color:#8a4b00}</style>`);
function coursHook(s,c){
  const C=COURS[s.id],pos=LESSONS.find(l=>l.id===s.id);if(!C||!pos)return;
  const M=PLAN[pos.mi],n=modIds(M).length,gi=LESSONS.indexOf(pos),nx=LESSONS.slice(gi+1).find(l=>simById(l.id)),nxs=nx&&simById(nx.id);
  const qs=(typeof QB!=='undefined'?QB:[]).filter(q=>q[4]===s.id).slice(0,2);
  const mix=(a,seed)=>{const r=a.slice();let x=seed*7+3;for(let i=r.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=Math.floor(x/233280*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
  const box=document.createElement('details');box.className='crs';box.open=store._copen!==false;
  const isDone=()=>!!doneMap()[s.id];
  box.innerHTML=`<summary>Le cours · ${M[1]} · leçon ${pos.li+1} / ${n}</summary><div class="cbody">
    <p class="ch">Objectifs</p><ul>${C.o.map(x=>`<li>${x}</li>`).join('')}</ul>
    <p class="ch">L'essentiel</p>${C.c.map(p=>`<p>${p}</p>`).join('')}
    ${C.e.length?`<p class="ch">Manipule pas à pas</p><ol class="csteps">${C.e.map((e,i)=>`<li><button class="btn cgo" data-k="${i}">${e[0]}</button><span class="cobs" hidden>${e[2]||''}</span></li>`).join('')}</ol>`:''}
    ${C.p?`<div class="cpiege"><b>Piège d'examen</b> : ${C.p}</div>`:''}
    ${C.x?`<details class="cplus"><summary>Pour aller plus loin · exemple chiffré</summary><p>${C.x}</p></details>`:''}
    ${(()=>{const R=(C.r||[]).concat(REFS[M[0]]||[]);return R.length?`<details class="cref"><summary>Sources et références</summary><ul>${R.map(x=>`<li>${x}</li>`).join('')}</ul>${(AVAL[s.id]||[]).length?`<p class="cval"><b>À faire valider par un instructeur :</b> ${AVAL[s.id].join(' ; ')}</p>`:''}</details>`:''})()}
    ${qs.length?`<p class="ch">Vérifie que tu as compris</p>`+qs.map((q,qi)=>`<div class="cq"><p>${q[1]}</p>${mix(q[2],qi+s.id.length).map(o=>`<button class="cop" data-ok="${o===q[2][0]?1:0}">${o}</button>`).join('')}<p class="cex" hidden>${q[3]}</p></div>`).join(''):''}
    <div class="cnav"><button class="btn cdone"></button>${nxs?`<button class="btn cnext">Leçon suivante : ${nxs.tab} →</button>`:''}<button class="btn cplan">Plan de la formation</button></div></div>`;
  const lead=$('.lead',c.el);lead.after(box);
  $('h2',c.el).insertAdjacentHTML('beforebegin',`<p class="kick"><b>${pos.num}</b>Module ${pos.mi+1} · ${M[1]}</p>`);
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
    if(e.target.closest('.cdone')){const d=doneMap();if(d[s.id])delete d[s.id];else d[s.id]=1;save();sumUp();navHook(s);return}
    if(e.target.closest('.cnext')&&nx){if(!isDone()){doneMap()[s.id]=1;save();sumUp()}show(nx.id);const t=simById(nx.id);if(t&&t.c){const sd=$('.side',t.c.el);if(sd)sd.scrollTop=0}window.scrollTo(0,0);return}
    if(e.target.closest('.cplan'))show('formation');
  });
}

/* ----- Arbre de navigation et en-tête ----- */
const SEQ=()=>['formation',...LESSONS.filter(l=>simById(l.id)).map(l=>l.id)];
const ring=(p,col='#46c37b')=>`<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="5"/><circle cx="18" cy="18" r="15" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(p*94.25).toFixed(1)} 94.25"/></svg>`;
let treeOK=false;
const app=$('#app'),narrow=()=>window.innerWidth<=1180;
try{if(store._tc)app.classList.add('tc')}catch(e){}
$('#tgl').addEventListener('click',()=>{if(narrow()){app.classList.toggle('open')}else{app.classList.toggle('tc');store._tc=app.classList.contains('tc')?1:0;save();if(cur&&cur.c){requestAnimationFrame(()=>{cur.c.w=cur.c.stage.clientWidth;cur.c.h=cur.c.stage.clientHeight;cur.c.update()})}}});
$('#scrim').addEventListener('click',()=>app.classList.remove('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')app.classList.remove('open')});
const markGo=dir=>{const q=SEQ(),i=q.indexOf(cur?cur.id:'formation');if(dir>0&&cur&&cur.id!=='formation'&&!doneMap()[cur.id]){doneMap()[cur.id]=1;save()}const t=dir>0?(cur&&cur.id==='formation'?nextTodo():q[i+1]):q[i-1];if(t){show(t);window.scrollTo(0,0);const sd=$('.side',simById(t).c.el);if(sd)sd.scrollTop=0}};
$('#prev').addEventListener('click',()=>markGo(-1));$('#next').addEventListener('click',()=>markGo(1));
function navHook(s){const tree=$('#tree');if(!tree)return;const d=doneMap(),pos=LESSONS.find(l=>l.id===s.id),av=LESSONS.filter(l=>simById(l.id)),nd=av.filter(l=>d[l.id]).length;
  if(!treeOK){treeOK=true;tree.innerHTML=`<div class="tw-h"><b>Plan du cours</b><span class="tw-c"></span><button class="tw-r" type="button" title="Remettre à zéro" aria-label="Remettre la formation à zéro"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button></div><div class="tw-p"><i></i></div><input class="tw-s" type="search" placeholder="Chercher une leçon…" aria-label="Chercher une leçon"><button class="t-home" data-s="formation"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>Vue d'ensemble de la formation</button>`+
    PLAN.map((m,mi)=>`<details class="tm" data-m="${mi}"><summary><span class="mn">${mi+1}</span><span class="mt">${m[1]}</span><span class="mc"></span><span class="mb"><i></i></span></summary>`+m[4].map(ch=>{const ids=ch[1].filter(id=>simById(id));return ids.length?`<div class="tch">${ch[0]}</div><div class="tls">${ids.map(id=>`<button class="tn" data-s="${id}"><span class="n">${LESSONS.find(l=>l.id===id).num}</span><span class="t">${simById(id).tab}</span></button>`).join('')}</div>`:''}).join('')+(m[2]?`<div class="tls"><button class="tn qz" data-qz="${m[2]}"><span class="n">QCM</span><span class="t">Contrôle de la matière</span></button></div>`:'')+`</details>`).join('')+'<p class="nomatch" hidden>Aucune leçon trouvée.</p>';
    tree.addEventListener('click',e=>{if(e.target.closest('.tw-r')){app.classList.remove('open');resetDialog();return}const b=e.target.closest('[data-s]');if(b){show(b.dataset.s);app.classList.remove('open');window.scrollTo(0,0);return}const q=e.target.closest('[data-qz]');if(q){goQuiz(q.dataset.qz);app.classList.remove('open')}});
    const inp=$('.tw-s',tree),norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    inp.addEventListener('input',()=>{const q=norm(inp.value.trim());let any=0;for(const dm of $$('.tm',tree)){let hit=0;for(const b of $$('.tn',dm)){const ok=!q||norm(b.textContent).includes(q);b.hidden=!ok;if(ok)hit++}for(const h of $$('.tch',dm)){const nx=h.nextElementSibling;h.hidden=!!q&&!$$('.tn:not([hidden])',nx).length}dm.hidden=!!q&&!hit;if(q&&hit)dm.open=true;any+=hit}$('.nomatch',tree).hidden=!!any})}
  for(const b of $$('.tn[data-s]',tree)){const id=b.dataset.s;b.classList.toggle('d',!!d[id]);b.classList.toggle('cur',id===s.id);if(id===s.id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
  $('.t-home',tree).classList.toggle('cur',s.id==='formation');
  PLAN.forEach((m,mi)=>{const dm=$(`.tm[data-m="${mi}"]`,tree),ids=modIds(m).filter(id=>simById(id)),k=ids.filter(id=>d[id]).length;$('.mc',dm).textContent=`${k}/${ids.length}`;$('.mb i',dm).style.width=`${k/ids.length*100}%`;dm.classList.toggle('mdone',k===ids.length)});
  $('.tw-c',tree).textContent=`${nd} / ${av.length}`;$('.tw-p i',tree).style.width=`${nd/av.length*100}%`;
  if(pos){const dm=$(`.tm[data-m="${pos.mi}"]`,tree);if(!dm.open)dm.open=true;const b=$(`.tn[data-s="${s.id}"]`,tree);if(b&&!narrow()){const r=b.getBoundingClientRect(),tr=tree.getBoundingClientRect();if(r.top<tr.top+60||r.bottom>tr.bottom-20)tree.scrollTop+=r.top-tr.top-tr.height/3}}
  const M=pos&&PLAN[pos.mi];$('#crumb').innerHTML=pos?`<span>Module ${pos.mi+1} · ${M[1]}</span><i>›</i><span>${M[4][pos.ci][0]}</span><i>›</i><b><span class="nm">${pos.num}</span>${s.tab}</b>`:`<b>${s.id==='formation'?'Plan de la formation':s.tab}</b>`;
  $('#pos').innerHTML=`${ring(nd/av.length)}${nd} / ${av.length} leçons`;
  const q=SEQ(),i=q.indexOf(s.id);$('#prev').disabled=i<=0;$('#prev').style.visibility=i<=0?'hidden':'visible';const nb=$('#next');nb.hidden=i===q.length-1;nb.textContent=s.id==='formation'?(nd?'Continuer ›':'Commencer ›'):'Suivante ›'}

reg({id:'formation',grp:'deb',o:0,tab:'La formation',title:'Ta formation théorique PPL',
  lead:'Douze modules, dans l\'ordre où un débutant apprend le mieux. Chaque leçon ouvre un simulateur avec son cours, des manipulations guidées et deux questions. Suis l\'arbre de gauche, ou le bouton « Suivante » en haut à droite.',
  ctl:[{t:'b',b:[['Continuer là où j\'en suis',c=>{show(nextTodo())}],['Remettre à zéro…',c=>{resetDialog()}]]}],
  stage:'<div class="full hst fplan" style="overflow:auto"></div>',
  ret:['Méthode pour chaque leçon : lis l\'essentiel, fais les étapes « Manipule pas à pas », réponds aux deux questions, puis passe à la leçon suivante.','À la fin de chaque module, fais le QCM de la matière ; refais-le plus tard jusqu\'à dépasser nettement le seuil de réussite de l\'examen.','Chaque jour, quelques minutes de « Révisions du jour » (module 12, QCM) suffisent : les questions ratées reviennent, celles qui sont sues s\'espacent.','Relis les fiches de révision des modules déjà faits chaque semaine : c\'est la répétition espacée qui fixe les connaissances.','Les heures indiquées sont la durée réglementaire de cours théorique par matière (140 h au total). Ce site est un support interactif : il complète ton instructeur, il ne le remplace pas.','Ta progression est enregistrée dans ce navigateur, sur cet appareil.'],
  foot:'Contenu pédagogique indépendant. Les références réglementaires marocaines (AIP, guide VFR, DGAC) font foi.',
  init(c){c.stage.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){show(b.dataset.go);return}const q=e.target.closest('[data-qz]');if(q)goQuiz(q.dataset.qz)})},
  up(c){const box=c.q('.fplan');if(!box)return;const d=doneMap(),av=LESSONS.filter(l=>simById(l.id)),nd=av.filter(l=>d[l.id]).length,nt=nextTodo(),ns=simById(nt),nl=LESSONS.find(l=>l.id===nt);
    box.innerHTML=`<div class="rm-hero"><div class="rm-ring">${ring(nd/av.length,'#2f9d5d').replace('rgba(255,255,255,.2)','var(--line)')}<b>${fr(nd/av.length*100)} %</b></div><div><div class="rm-k">Ta progression</div><div class="rm-t">${nd} leçon${nd>1?'s':''} sur ${av.length}</div><button class="rm-go" data-go="${nt}">${nd?'Continuer':'Commencer'} · ${nl?nl.num+' ':''}${ns?ns.tab:''} →</button></div></div><ol class="rm">`+
      PLAN.map((m,mi)=>{const ids=modIds(m).filter(id=>simById(id)),k=ids.filter(id=>d[id]).length,st=k===ids.length?'mdone':k?'part':'';return `<li class="rm-m ${st}"><span class="rm-n">${k===ids.length?'✓':mi+1}</span><div class="rm-c"><div class="rm-h"><b>${m[1]}</b><span>${m[3]?m[3]+' h de cours · ':''}${k}/${ids.length} leçons</span></div><div class="rm-b"><i style="width:${k/ids.length*100}%"></i></div>`+
        m[4].map(ch=>{const cs=ch[1].filter(id=>simById(id));return cs.length?`<div class="rm-ch"><small>${ch[0]}</small><div>${cs.map(id=>{const L=LESSONS.find(l=>l.id===id);return `<button data-go="${id}" class="${d[id]?'d':''}${id===nt?' nx':''}"><em>${L.num}</em>${simById(id).tab}</button>`}).join('')}</div></div>`:''}).join('')+(m[2]?`<button class="rm-q" data-qz="${m[2]}">QCM de la matière →</button>`:'')+`</div></li>`}).join('')+'</ol>';
    c.note('','');c.figs([['Leçons terminées',`${nd} / ${av.length}`,'',1],['Avancement',fr(nd/av.length*100),'%']]);c.fx([])}
});
