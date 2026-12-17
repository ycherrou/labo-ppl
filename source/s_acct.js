/* ===== Comptes élèves : connexion, synchronisation de la progression, remise à zéro =====
   Serveur : Supabase (authentification + table ppl_progress protégée par RLS).
   Sans configuration ou sans réseau, le site fonctionne comme avant, progression sur l'appareil. */
const SB={url:'https://owrfumtgybvcosjvqhlv.supabase.co',key:'sb_publishable_LNoIyiYfbQp5wKQKKWc0FQ_GbRiUPDU'};
const ACCT_ON=!!(SB.url&&SB.key);
const BOOT_DIRTY=!!store._dirty;
let acctPushT=0,acctBusy=false,acctGen=0,acctState=AUTH?'idle':'out';
const idToEmail=id=>{id=String(id||'').trim().toLowerCase();return id.includes('@')?id:`${id}@eleves.labo-ppl.invalid`};
const PROG_KEYS=k=>k!=='_ver'&&k!=='_dirty'&&k!=='_tab'&&k!=='_mod';
function setAuth(a){AUTH=a;try{if(a)localStorage.setItem(AUTHK,JSON.stringify(a));else localStorage.removeItem(AUTHK)}catch(e){}}
async function sbFetch(path,opt={}){const h=Object.assign({apikey:SB.key},opt.headers||{});if(opt.auth){const t=await acctToken();if(!t)throw {code:'session'};h.Authorization='Bearer '+t}
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),15000);let r;try{r=await fetch(SB.url+path,{method:opt.method||'GET',headers:h,body:opt.body,keepalive:!!opt.keepalive,signal:ctl.signal})}catch(e){throw {code:'network'}}finally{clearTimeout(to)}
  const txt=await r.text();let j=null;try{j=txt?JSON.parse(txt):null}catch(e){}if(!r.ok)throw {code:(j&&(j.error_code||j.error||j.code))||('http_'+r.status),status:r.status,msg:j&&(j.msg||j.message||j.error_description)};return j}
async function acctToken(){if(!AUTH)return null;if(AUTH.exp-Date.now()>90000)return AUTH.at;
  try{const j=await fetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:AUTH.rt})});const d=await j.json();if(!j.ok||!d.access_token){if(j.status>=400&&j.status<500){acctState='expired';acctUI()}return null}setAuth(Object.assign({},AUTH,{at:d.access_token,rt:d.refresh_token,exp:Date.now()+d.expires_in*1000}));return AUTH.at}catch(e){acctState='offline';acctUI();return null}}
/* fusion de deux progressions : une remise à zéro plus récente l'emporte, sinon on additionne */
function mergeProg(a,b){const ra=a._resetAt||0,rb=b._resetAt||0;if(ra!==rb)return JSON.parse(JSON.stringify(ra>rb?a:b));const m=Object.assign({},b,a);
  m._done=Object.assign({},b._done||{},a._done||{});const qa=a._qs||{},qb=b._qs||{};m._qs=Object.assign({},qb);for(const k in qa){const x=qa[k],y=qb[k];m._qs[k]=!y||(x[1]+x[2])>=(y[1]+y[2])?x:y}return m}
const progSig=s=>JSON.stringify(Object.keys(s).filter(PROG_KEYS).sort().map(k=>[k,s[k]]));
async function acctPull(){if(!ACCT_ON||!AUTH)return;acctState='sync';acctUI();
  try{const rows=await sbFetch(`/rest/v1/ppl_progress?user_id=eq.${AUTH.uid}&select=data,updated_at,name`,{auth:true});const row=rows&&rows[0];
    if(!row){await acctPush(true);return}
    if(row.updated_at===store._ver){if(store._dirty)await acctPush(true);else{acctState='ok';acctUI()}return}
    const before=progSig(store),next=BOOT_DIRTY?mergeProg(store,row.data||{}):Object.assign({},row.data||{});next._tab=store._tab;next._ver=row.updated_at;next._dirty=BOOT_DIRTY?1:0;
    for(const k of Object.keys(store))delete store[k];Object.assign(store,next);try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}
    if(BOOT_DIRTY)await acctPush(true);else{acctState='ok';acctUI()}
    if(progSig(store)!==before){acctNotice('Ta progression a été mise à jour depuis ton compte.');setTimeout(()=>location.reload(),900)}}
  catch(e){acctState=e.code==='session'?'expired':'offline';acctUI()}}
async function acctPush(now){if(!ACCT_ON||!AUTH)return;clearTimeout(acctPushT);if(!now){acctPushT=setTimeout(()=>acctPush(true),4000);return}
  if(acctBusy){acctPushT=setTimeout(()=>acctPush(true),1500);return}acctBusy=true;acctState='sync';acctUI();
  const gen=acctGen,data=JSON.parse(JSON.stringify(store));delete data._ver;delete data._dirty;
  try{const r=await sbFetch('/rest/v1/ppl_progress?on_conflict=user_id',{method:'POST',auth:true,headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify({user_id:AUTH.uid,name:AUTH.name||'',data})});
    const row=r&&r[0];if(row){store._ver=row.updated_at;if(gen===acctGen)store._dirty=0;try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}}acctState='ok';AUTH.last=Date.now();setAuth(AUTH)}
  catch(e){acctState=e.code==='session'?'expired':'offline'}finally{acctBusy=false;acctUI()}}
function acctSaved(){acctGen++;if(ACCT_ON&&AUTH&&acctState!=='expired')acctPush(false)}
/* remise à zéro de la progression : leçons, QCM, réglages des simulateurs */
function resetProgress(scope='all',mod=null){const qsOf=m=>{const out=[];for(const q of QB)if(q[0]===m)out.push(qid(q));return out};
  if(scope==='all'){const keep={_zoom:store._zoom,_tab:store._tab,_ver:store._ver};for(const k of Object.keys(store))delete store[k];Object.assign(store,keep,{_done:{},_qs:{}})}
  else if(scope==='qcm'){store._qs={};delete store.quiz}
  else if(scope==='mod'&&mod){const ids=modIds(mod);store._done=Object.assign({},store._done||{});for(const id of ids){delete store._done[id];delete store[id]}if(mod[2]&&store._qs){store._qs=Object.assign({},store._qs);for(const k of qsOf(mod[2]))delete store._qs[k]}}
  store._resetAt=Date.now();save();try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}if(ACCT_ON&&AUTH){acctGen++;acctPush(true)}}
/* fenêtre « Remettre à zéro » : toute la formation, un module, ou seulement les QCM */
function resetDialog(){let m=document.querySelector('.rzm');if(!m){m=document.createElement('div');m.className='acm rzm';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Remettre à zéro');document.body.appendChild(m);
    m.addEventListener('click',e=>{if(e.target===m||e.target.closest('.x'))m.hidden=true});document.addEventListener('keydown',e=>{if(e.key==='Escape')m.hidden=true})}
  const dn=store._done||{},nD=Object.keys(dn).filter(k=>dn[k]).length,nQ=Object.keys(store._qs||{}).length,where=AUTH?'dans ton compte, sur tous tes appareils':'sur cet appareil (ce navigateur)';
  const mods=PLAN.map((M,i)=>{const ids=modIds(M),k=ids.filter(id=>dn[id]).length;return `<option value="${i}">${i+1}. ${esc(M[1])} (${k}/${ids.length})</option>`}).join('');
  m.hidden=false;m.innerHTML=`<div class="acd"><button class="x" aria-label="Fermer">×</button><h2>Remettre à zéro</h2><p>Actuellement ${where} : <b>${nD} leçon${nD>1?'s':''} terminée${nD>1?'s':''}</b> et <b>${nQ} question${nQ>1?'s':''} de QCM déjà vue${nQ>1?'s':''}</b>.</p>
    <div class="rzo"><label><input type="radio" name="rz" value="all" checked><span><b>Toute la formation</b><br>Leçons terminées, résultats et révisions des QCM, réglages des simulateurs.</span></label>
    <label><input type="radio" name="rz" value="mod"><span><b>Un seul module</b><br>Ses leçons redeviennent « à faire » et ses résultats de QCM sont effacés.<select class="rzs" aria-label="Module à remettre à zéro">${mods}</select></span></label>
    <label><input type="radio" name="rz" value="qcm"><span><b>Seulement les QCM</b><br>Résultats, révisions du jour et points faibles. Les leçons terminées sont gardées.</span></label></div>
    <p class="st">Cette action ne peut pas être annulée.${AUTH?'':' Si tu veux garder une copie, exporte d\'abord ta progression depuis le tableau de bord.'}</p>
    <div class="row"><button class="btn danger" data-a="go">Remettre à zéro</button><button class="btn" data-a="no">Annuler</button></div><p class="msg" role="status"></p></div>`;
  const sel=m.querySelector('.rzs');sel.addEventListener('focus',()=>{m.querySelector('input[value=mod]').checked=true});sel.addEventListener('change',()=>{m.querySelector('input[value=mod]').checked=true});
  m.querySelector('.acd').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='no'){m.hidden=true;return}
    const sc=m.querySelector('input[name=rz]:checked').value,M=PLAN[+sel.value],lab=sc==='all'?'toute la formation':sc==='qcm'?'les résultats des QCM':`le module « ${M[1]} »`,msg=m.querySelector('.msg');
    if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='Confirmer';msg.className='msg err';msg.textContent=`Clique sur « Confirmer » pour effacer ${lab}.`;return}
    resetProgress(sc,M);try{for(const x of SIMS){if(!x.c)continue;if(sc==='all'||(sc==='mod'&&modIds(M).includes(x.id))){for(const k of x.ctl)if(k.k)x.c.S[k.k]=k.v}if(x.c.st&&'set' in x.c.st)x.c.st.set=null}show(sc==='mod'?modIds(M)[0]:'formation')}catch(err){}b.disabled=true;msg.className='msg ok';msg.textContent=`C'est fait : ${lab} ${sc==='qcm'?'ont':'a'} été remis${sc==='qcm'?'':sc==='mod'?'':'e'} à zéro.`;setTimeout(()=>{location.hash=sc==='mod'?modIds(M)[0]:'formation';location.reload()},1100)});
  m.querySelector('.acd').addEventListener('change',e=>{const b=m.querySelector('[data-a=go]');if(b.dataset.arm==='1'){b.dataset.arm='';b.textContent='Remettre à zéro';m.querySelector('.msg').textContent=''}});
  setTimeout(()=>{const x=m.querySelector('input[name=rz]:checked');if(x)x.focus()},50)}
async function acctLogin(id,pw,importGuest){const email=idToEmail(id);
  const d=await sbFetch('/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pw})});
  const md=(d.user&&d.user.user_metadata)||{},a={uid:d.user.id,login:md.login||String(id).trim().toLowerCase(),name:md.name||'',at:d.access_token,rt:d.refresh_token,exp:Date.now()+d.expires_in*1000};
  setAuth(a);const uk='labo-ppl-u-'+a.uid;let row=null;try{const rows=await sbFetch(`/rest/v1/ppl_progress?user_id=eq.${a.uid}&select=data,updated_at`,{auth:true});row=rows&&rows[0]}catch(e){}
  let data=row?Object.assign({},row.data,{_ver:row.updated_at,_dirty:0}):{};
  if(importGuest){let g={};try{g=JSON.parse(localStorage.getItem('labo-ppl-v1')||'{}')||{}}catch(e){}data=row?mergeProg(g,data):Object.assign({},g);data._dirty=1;if(row)data._ver=row.updated_at;try{localStorage.removeItem('labo-ppl-v1')}catch(e){}}
  try{localStorage.setItem(uk,JSON.stringify(data))}catch(e){}return a}
async function acctSignup(id,pw,name){await sbFetch('/functions/v1/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,password:pw,name})});return acctLogin(id,pw,true)}
async function acctLogout(){if(AUTH){try{if(store._dirty)await acctPush(true)}catch(e){}try{await fetch(SB.url+'/auth/v1/logout',{method:'POST',headers:{apikey:SB.key,Authorization:'Bearer '+AUTH.at}})}catch(e){}try{localStorage.removeItem('labo-ppl-u-'+AUTH.uid)}catch(e){}}setAuth(null);location.hash='formation';location.reload()}
const ERRS={invalid_credentials:'Identifiant ou mot de passe incorrect.',exists:'Ce nom d\'utilisateur est déjà pris.',bad_id:'Identifiant non valide : 3 à 30 lettres minuscules, chiffres, points ou tirets, ou une adresse e-mail.',bad_password:'Le mot de passe doit contenir au moins 8 caractères.',network:'Pas de connexion au serveur. Vérifie ta connexion Internet ; si tu regardes un aperçu, ouvre le site publié : ycherrou.github.io/labo-ppl.',too_many:'Trop de tentatives : réessaie dans quelques minutes.',weak_password:'Mot de passe trop faible : choisis-en un plus long.',same_password:'Ce mot de passe est déjà le tien.',bad_name:'Indique ton prénom et ton nom.',session:'Ta session a expiré : reconnecte-toi.'};
const errTxt=e=>ERRS[e&&e.code]||(e&&e.status===429?ERRS.too_many:e&&e.status===400&&!e.code?ERRS.invalid_credentials:'Une erreur est survenue ('+((e&&e.code)||'inconnue')+').');
/* ---- interface ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#acct{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 12px 0 6px;border:0;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;font:600 14.5px/1 Barlow,sans-serif;cursor:pointer;white-space:nowrap;flex:none}
#acct:hover{background:rgba(255,255,255,.2)}#acct .av{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#ff7a3d;font:700 13px/1 'Barlow Condensed',sans-serif;letter-spacing:.02em}
#acct.out .av{background:rgba(255,255,255,.18)}#acct .dot{width:8px;height:8px;border-radius:50%;background:#7ee0a2;margin-left:-4px}#acct.sync .dot{background:#ffd166}#acct.offline .dot,#acct.expired .dot{background:#ff8f8f}
@media(max-width:900px){#acct .lb{display:none}#acct{padding:0 6px}}
.acm{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(6,18,32,.55);padding:16px}.acm[hidden]{display:none}
.acd{width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--bg,#fff);color:var(--ink);border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.35);padding:22px 22px 18px}
.acd h2{font-size:26px;margin:0 0 6px}.acd p{margin:6px 0 12px;color:var(--mut);font-size:15px;line-height:1.45}.acd label{display:block;font-weight:600;font-size:14.5px;margin:12px 0 5px}
.acd input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px 12px;border:1px solid var(--line2,#c7d0d9);border-radius:10px;background:var(--card,#fff);color:inherit}
.acd .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.acd .pri{background:#ff7a3d;color:#fff;border-color:#ff7a3d}.acd .tabs{display:flex;gap:6px;margin:6px 0 4px}.acd .tabs button{flex:1}.acd .tabs .on{background:var(--cur,#e6eef8);border-color:#1f6fd1;color:#1f5fa8}
.acd .err{color:#c62828;font-weight:600;font-size:14.5px;min-height:1px;margin:10px 0 0}.acd .ok{color:#1f8a4c;font-weight:600;font-size:14.5px;margin:10px 0 0}.acd .x{float:right;border:0;background:none;font-size:26px;line-height:1;color:var(--mut);cursor:pointer;padding:0 4px}
.acd .who{display:flex;align-items:center;gap:12px;margin:8px 0 6px}.acd .who .av{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#ff7a3d;color:#fff;font:700 18px/1 'Barlow Condensed',sans-serif}
.acd .st{font-size:14px;color:var(--mut)}.acd hr{border:0;border-top:1px solid var(--line);margin:16px 0}.acd .danger{border-color:#d64545;color:#b42318}
.rzo{display:grid;gap:8px;margin:10px 0}.rzo label{display:flex;gap:10px;align-items:flex-start;margin:0;padding:10px 12px;border:1px solid var(--line);border-radius:12px;font-weight:400;font-size:14.5px;line-height:1.4;cursor:pointer;color:var(--mut)}.rzo label b{color:var(--ink)}.rzo label:has(input:checked){border-color:#1f6fd1;background:var(--cur,#eef4fb)}.rzo input{width:auto;flex:none;padding:0;margin:3px 0 0;accent-color:#1f6fd1}.rzo label>span{flex:1}.acd .danger[data-arm="1"]{background:#c62828;color:#fff;border-color:#c62828}.rzo select{display:block;width:100%;margin-top:8px;font:inherit;font-size:15px;padding:8px 10px;border:1px solid var(--line2,#c7d0d9);border-radius:10px;background:var(--card,#fff);color:var(--ink)}
.acn{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:95;background:#14202b;color:#fff;padding:10px 16px;border-radius:12px;font-size:15px;box-shadow:0 8px 30px rgba(0,0,0,.3)}
</style>`);
const initials=a=>{const n=(a&&(a.name||a.login)||'?').replace(/@.*/,'').trim();const p=n.split(/[\s._-]+/).filter(Boolean);return ((p[0]||'?')[0]+(p[1]?p[1][0]:'')).toUpperCase()};
function acctNotice(t){const d=document.createElement('div');d.className='acn';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),3500)}
function acctUI(){const b=document.getElementById('acct');if(!b)return;b.className=AUTH?acctState:'out';b.innerHTML=AUTH?`<span class="av">${esc(initials(AUTH))}</span><span class="dot"></span><span class="lb">${esc((AUTH.name||AUTH.login||'').split(' ')[0])}</span>`:`<span class="av"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span><span class="lb">Se connecter</span>`;
  b.title=AUTH?{ok:'Progression synchronisée',sync:'Synchronisation…',offline:'Hors connexion : la progression sera envoyée plus tard',expired:'Session expirée : reconnecte-toi',idle:'Compte élève'}[acctState]||'Compte élève':'Se connecter ou créer un compte élève';const m=document.querySelector('.acm:not([hidden]) .sync');if(m)m.textContent=stTxt()}
const stTxt=()=>({ok:`Progression synchronisée${AUTH&&AUTH.last?' à '+new Date(AUTH.last).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''}.`,sync:'Synchronisation en cours…',offline:'Hors connexion : ta progression est gardée sur cet appareil et sera envoyée dès le retour du réseau.',expired:'Ta session a expiré : déconnecte-toi puis reconnecte-toi.',idle:'Connexion au serveur…'})[acctState]||'';
function acctOpen(mode){let m=document.querySelector('.acm');if(!m){m=document.createElement('div');m.className='acm';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Compte élève');document.body.appendChild(m);
    m.addEventListener('click',e=>{if(e.target===m||e.target.closest('.x'))acctClose()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden)acctClose()})}
  m.hidden=false;const guest=(()=>{try{const g=JSON.parse(localStorage.getItem('labo-ppl-v1')||'{}');return Object.keys(g._done||{}).length}catch(e){return 0}})();
  if(AUTH){m.innerHTML=`<div class="acd"><button class="x" aria-label="Fermer">×</button><h2>Mon compte</h2><div class="who"><span class="av">${esc(initials(AUTH))}</span><div><b>${esc(AUTH.name||AUTH.login)}</b><div class="st">${esc(AUTH.login)}</div></div></div><p class="st sync">${stTxt()}</p>
    <p>Ta progression (leçons terminées, résultats aux QCM, révisions) est enregistrée dans ton compte et retrouvée sur tous tes appareils.</p>
    <div class="row"><button class="btn" data-a="pw">Changer mon mot de passe</button><button class="btn" data-a="out">Se déconnecter</button></div>
    <div class="pwf" hidden><label for="acpw1">Nouveau mot de passe (8 caractères minimum)</label><input id="acpw1" type="password" autocomplete="new-password"><div class="row"><button class="btn pri" data-a="pwok">Enregistrer</button></div></div>
    <hr><b>Remettre ma progression à zéro</b><p>Toute la formation, un module ou seulement les QCM, sur tous tes appareils. Ton compte est conservé.</p><div class="row"><button class="btn danger" data-a="reset">Remettre à zéro…</button></div><p class="msg"></p>
    <p class="st">Sur un ordinateur partagé (club, école), pense à te déconnecter à la fin.</p></div>`}
  else{const su=mode==='signup';m.innerHTML=`<div class="acd"><button class="x" aria-label="Fermer">×</button><h2>Compte élève</h2><p>Avec un compte, ta progression est enregistrée en ligne et retrouvée sur ton téléphone, ta tablette ou l'ordinateur du club. Sans compte, elle reste sur cet appareil.</p>
    <div class="tabs"><button class="btn ${su?'':'on'}" data-a="tin">Se connecter</button><button class="btn ${su?'on':''}" data-a="tup">Créer mon compte</button></div>
    <form autocomplete="on">${su?`<label for="acnm">Prénom et nom</label><input id="acnm" autocomplete="name" maxlength="60">`:''}
    <label for="acid">Nom d'utilisateur ou e-mail</label><input id="acid" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="120">
    <label for="acpw">Mot de passe${su?' (8 caractères minimum)':''}</label><input id="acpw" type="password" autocomplete="${su?'new-password':'current-password'}">
    ${su&&guest?`<p class="st">Les ${guest} leçon${guest>1?'s':''} déjà faite${guest>1?'s':''} sur cet appareil seront ajoutées à ton compte.</p>`:''}
    <div class="row"><button class="btn pri" type="submit">${su?'Créer mon compte':'Se connecter'}</button></div><p class="err" role="alert"></p></form>
    ${su?'<p class="st">Le nom d\'utilisateur sert à te connecter (lettres minuscules, chiffres, points ou tirets). Aucun e-mail n\'est envoyé. Note bien ton mot de passe : en cas d\'oubli, demande à l\'aéroclub de le réinitialiser.</p>':''}</div>`;
    const f=m.querySelector('form');f.addEventListener('submit',async e=>{e.preventDefault();const er=m.querySelector('.err'),btn=f.querySelector('button[type=submit]'),id=m.querySelector('#acid').value.trim(),pw=m.querySelector('#acpw').value,nm=su?m.querySelector('#acnm').value.trim():'';er.textContent='';
      if(!id||!pw){er.textContent='Remplis l\'identifiant et le mot de passe.';return}if(su&&pw.length<8){er.textContent=ERRS.bad_password;return}if(su&&!nm){er.textContent='Indique ton prénom et ton nom.';return}
      btn.disabled=true;btn.textContent=su?'Création…':'Connexion…';try{if(su)await acctSignup(id,pw,nm);else await acctLogin(id,pw,false);location.reload()}catch(err){er.textContent=errTxt(err);btn.disabled=false;btn.textContent=su?'Créer mon compte':'Se connecter'}});
    setTimeout(()=>{const i=m.querySelector(su?'#acnm':'#acid');if(i)i.focus()},50)}
  m.querySelector('.acd').addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,msg=m.querySelector('.msg');
    if(a==='tin')acctOpen('login');else if(a==='tup')acctOpen('signup');else if(a==='out'){b.disabled=true;b.textContent='Déconnexion…';acctLogout()}
    else if(a==='pw'){m.querySelector('.pwf').hidden=false;m.querySelector('#acpw1').focus()}
    else if(a==='pwok'){const pw=m.querySelector('#acpw1').value;if(pw.length<8){msg.className='msg err';msg.textContent=ERRS.bad_password;return}b.disabled=true;try{await sbFetch('/auth/v1/user',{method:'PUT',auth:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pw})});msg.className='msg ok';msg.textContent='Mot de passe modifié.';m.querySelector('.pwf').hidden=true}catch(err){msg.className='msg err';msg.textContent=errTxt(err)}b.disabled=false}
    else if(a==='reset'){acctClose();resetDialog()}});
  acctUI()}
function acctClose(){const m=document.querySelector('.acm');if(m)m.hidden=true}
if(ACCT_ON){const pn=document.getElementById('pn'),b=document.createElement('button');b.id='acct';b.type='button';b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',()=>acctOpen('login'));pn.parentNode.insertBefore(b,pn);acctUI();if(AUTH)setTimeout(acctPull,300);
  window.addEventListener('pagehide',()=>{if(AUTH&&store._dirty&&AUTH.exp-Date.now()>60000){const data=Object.assign({},store);delete data._ver;delete data._dirty;try{fetch(SB.url+'/rest/v1/ppl_progress?on_conflict=user_id',{method:'POST',keepalive:true,headers:{apikey:SB.key,Authorization:'Bearer '+AUTH.at,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify({user_id:AUTH.uid,name:AUTH.name||'',data})})}catch(e){}}})}
