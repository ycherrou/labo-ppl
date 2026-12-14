/* ===== Procédures opérationnelles ===== */
{ /* --- Lire une carte VAC --- */
const VF=[['ad','Aérodrome','Altitude du terrain (ici 700 ft) et piste 09/27 de 900 m : à reporter dans la préparation du vol.'],['freq','Fréquences','Tour, sol et ATIS : à préafficher avant d\'entrer dans la CTR.'],['ctr','Limites de la CTR','Classe et limites verticales (ici sol à 2 000 ft) : clairance avant d\'entrer.'],['pts','Points de report','N, E et S : points obligatoires d\'entrée et de sortie, à annoncer à la radio.'],['circ','Tour de piste','Côté, sens et altitude (ici à gauche, 1 700 ft QNH, soit 1 000 ft au-dessus du terrain).'],['obs','Obstacles','Antennes et pylônes avec leur altitude : à respecter en arrivée et en départ.'],['zone','Zone à éviter','Zone réglementée proche : son survol demande une autorisation.'],['papi','Aides visuelles','PAPI 3° côté gauche de la piste 27.']];
reg({id:'vac',grp:'proc',tab:'Lire une carte VAC',title:'Lire une carte d\'approche à vue (VAC)',
  lead:'Une carte VAC imaginaire, construite comme celles du guide VFR. Clique sur un élément pour savoir ce qu\'il t\'apprend et comment l\'utiliser.',
  ctl:[{k:'f',t:'s',l:'Élément',v:'circ',o:VF.map(f=>[f[0],f[1]])}],
  stage:'<svg class="full"></svg>',
  ret:['La carte VAC se prépare au sol : fréquences, points de report, altitude du tour de piste, obstacles et consignes particulières.','Le guide VFR Maroc contient les cartes VAC des aérodromes ouverts au VFR, d\'Agadir à Zagora.','Sur la carte : altitude du terrain, limites de la CTR et de l\'ATZ, fréquences, zones interdites ou réglementées, obstacles, PAPI, déclinaison.','Toujours vérifier les NOTAM : une carte peut avoir été modifiée depuis la dernière édition.'],
  foot:'Carte imaginaire : ne l\'utilise jamais pour voler.',
  init(c){c.q('svg').addEventListener('click',e=>{const g=e.target.closest('[data-f]');if(g){c.S.f=g.dataset.f;c.update()}})},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const s=Math.min(w,h*1.3),ox=(w-s)/2,oy=(h-s/1.3)/2,P=(x,y)=>[ox+x*s,oy+y*s],on=k=>k===S.f,hl=k=>on(k)?'stroke="#ff5a1f" stroke-width="4"':'';
    let o=`<rect x="${n1(ox)}" y="${n1(oy)}" width="${n1(s)}" height="${n1(s/1.3)}" fill="#fbfbf4" stroke="var(--ink)"/>`;
    const [cx,cy]=P(.5,.4);o+=`<g data-f="ctr" style="cursor:pointer"><circle ${hl('ctr')} cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(.3*s)}" fill="#2563eb" fill-opacity=".04" stroke="#2563eb" stroke-dasharray="8 5" stroke-width="2"/></g>`+T(cx,cy-.3*s+16,'CTR classe D · SFC – 2 000 ft','text-anchor="middle" font-size="13" fill="#1d4ed8" font-weight="600"');
    const rl=.16*s;o+=`<g data-f="circ" style="cursor:pointer"><rect ${hl('circ')} x="${n1(cx-rl*.9)}" y="${n1(cy)}" width="${n1(rl*1.8)}" height="${n1(rl*.75)}" rx="${n1(rl*.2)}" fill="none" stroke="#e08a00" stroke-width="2.5" stroke-dasharray="10 5"/></g>`+T(cx,cy+rl*.75+18,'tour de piste à gauche · 1 700 ft','text-anchor="middle" font-size="13" fill="#b86e00" font-weight="600"');
    o+=`<g data-f="ad" style="cursor:pointer"><rect ${hl('ad')} x="${n1(cx-rl/2)}" y="${n1(cy-4)}" width="${n1(rl)}" height="8" fill="#4a5560"/></g>`+T(cx-rl/2-6,cy+4,'09','text-anchor="end" font-size="13" font-weight="700"')+T(cx+rl/2+6,cy+4,'27','font-size="13" font-weight="700"')+T(cx,cy-14,'EXEMPLE · ALT AD 700 ft','text-anchor="middle" font-size="13" font-weight="700"');
    for(const [n,x,y] of [['N',.5,.08],['E',.84,.4],['S',.5,.72]]){const [px,py]=P(x,y);o+=`<g data-f="pts" style="cursor:pointer"><path ${hl('pts')} d="M${n1(px)} ${n1(py-9)}L${n1(px+8)} ${n1(py+6)}L${n1(px-8)} ${n1(py+6)}Z" fill="#fff" stroke="#111" stroke-width="2"/></g>`+T(px+12,py+5,n,'font-weight="800"')+L(px,py,cx,cy,'stroke="#111" stroke-width="1" stroke-dasharray="2 5"')}
    const [ox1,oy1]=P(.68,.25);o+=`<g data-f="obs" style="cursor:pointer"><path ${hl('obs')} d="M${n1(ox1-7)} ${n1(oy1+8)}L${n1(ox1)} ${n1(oy1-10)}L${n1(ox1+7)} ${n1(oy1+8)}" fill="none" stroke="#111" stroke-width="2"/></g>`+T(ox1+10,oy1,'1 280 (580)','font-size="13"');
    const [zx,zy]=P(.15,.62);o+=`<g data-f="zone" style="cursor:pointer"><rect ${hl('zone')} x="${n1(zx-.08*s)}" y="${n1(zy-.06*s)}" width="${n1(.16*s)}" height="${n1(.12*s)}" fill="#d62f2f" fill-opacity=".08" stroke="#d62f2f" stroke-width="2" stroke-dasharray="3 3"/></g>`+T(zx,zy+4,'GMR 99','text-anchor="middle" font-size="13" fill="#c62828" font-weight="700"');
    const [fx,fy]=P(.04,.04);o+=`<g data-f="freq" style="cursor:pointer"><rect ${hl('freq')} x="${n1(fx)}" y="${n1(fy)}" width="${n1(.32*s)}" height="72" rx="6" fill="#fff" stroke="var(--line)"/></g>`+T(fx+10,fy+22,'TWR 118,xx (exemple)','font-size="13" font-weight="700"')+T(fx+10,fy+42,'GND 121,xx (exemple)','font-size="13"')+T(fx+10,fy+62,'ATIS 127,xx (exemple)','font-size="13"');
    const qx=cx+rl*.32,qy=cy+8;o+=`<g data-f="papi" style="cursor:pointer"><rect ${hl('papi')} x="${n1(qx-20)}" y="${n1(qy)}" width="40" height="14" rx="3" fill="#fff" stroke="#111"/></g>`+T(qx,qy+11,'PAPI 3°','text-anchor="middle" font-size="11" font-weight="700"');
    svgOut(c,`<g fill="#111" style="--ink:#111;--stage:#fbfbf4;--mut:#555;--line:#ccc">${o}</g>`);const F=VF.find(f=>f[0]===S.f);c.note(`<b>${F[1]}</b> · ${F[2]}`,'');c.figs([]);c.fx([])}
});
}

{ /* --- Le tour de piste en 3D --- */
const LEGS=[[0,'Décollage','Plein gaz, contrôle de l\'axe au palonnier, rotation vers 55 kt.'],[.1,'Montée initiale','Vitesse de meilleur taux, volets rentrés en sécurité, check-list après décollage.'],[.22,'Vent traversier','Virage à 90° vers 500 ft au-dessus du terrain, on continue la montée.'],[.33,'Vent arrière','1 000 ft au-dessus du terrain, puissance de croisière, check-list avant atterrissage, message radio « en vent arrière ».'],[.62,'Étape de base','Réduction, volets, début de descente, message radio si demandé.'],[.76,'Finale','Volets atterrissage, vitesse d\'approche (vers 65 kt), message « en finale », piste dégagée ?'],[.95,'Arrondi et toucher','Réduction complète, arrondi vers 15 ft, toucher sur les roues principales.']];
function circuit(sd){const pts=[],add=(x,z,y)=>pts.push([x,y,z*sd]);const D=1600,Lx=-1700,R=400;
  add(0,0,0);add(500,0,0);add(900,0,15);add(1800,0,150);add(2300,0,230);for(let a=0;a<=90;a+=10)add(2300+R*Math.sin(a*DEG),-R*(1-Math.cos(a*DEG)),230+a/90*60);
  add(2700,-D+R,305);for(let a=0;a<=90;a+=10)add(2700-R*(1-Math.cos(a*DEG)),-D+R-R*Math.sin(a*DEG),305-0);add(2300,-D,305);add(Lx+R,-D,305);
  for(let a=0;a<=90;a+=10)add(Lx+R-R*Math.sin(a*DEG),-D+R*(1-Math.cos(a*DEG)),305-a/90*60);add(Lx,-R,230);for(let a=0;a<=90;a+=10)add(Lx+R*(1-Math.cos(a*DEG)),-R+R*Math.sin(a*DEG),230-a/90*40);add(-400,0,30);add(0,0,8);add(250,0,0);add(500,0,0);return pts}
reg({id:'tdp',grp:'proc',tab:'Tour de piste 3D',title:'Le tour de piste en 3D',
  lead:'Un tour de piste complet à gauche, à 1 000 ft au-dessus du terrain. Laisse jouer l\'animation ou fais défiler les étapes ; glisse pour tourner la vue.',
  ctl:[{k:'ts',l:'Avancement',min:0,max:100,st:.5,v:0,f:v=>fr(v)+' %'},{k:'sd',t:'s',l:'Sens du tour de piste',v:'g',o:[['g','À gauche'],['d','À droite']],on:c=>{c.path=null}},{k:'cam',t:'s',l:'Caméra',v:'ens',o:[['ens','Vue d\'ensemble'],['pours','Poursuite']]},{t:'b',b:[['Lecture / pause',c=>{c.st.play=!c.st.play}],['Recommencer',c=>{c.S.ts=0;c.st.play=!RM}]]}],
  stage:'<canvas class="full"></canvas><div class="labs"></div><p class="nogl" hidden>La vue 3D n\'a pas pu démarrer sur cet appareil.</p>',bg:'skyb drag',
  ret:['Le tour de piste standard se fait à gauche, à environ 1 000 ft au-dessus du terrain, sauf indication contraire de la carte VAC.','Chaque branche a ses actions : vitesse, configuration, check-list et message radio.','En vent arrière, on se place à une distance qui permet de rejoindre la piste en plané en cas de panne.','Surveille les autres avions, surtout en entrée de vent arrière et en finale.'],
  init(c){c.st.play=!RM;const cv=c.q('canvas'),t=mk3(cv);if(!t){c.q('.nogl').hidden=false;return}c.t=t;const {T3,scene,ren,cam}=t;cam.near=5;cam.updateProjectionMatrix();
    scene.fog=new T3.Fog(0xcfe2f1,4000,20000);scene.add(new T3.HemisphereLight(0xeaf4ff,0x7d8f63,.95));const sun=new T3.DirectionalLight(0xffffff,.6);sun.position.set(-1,2,1);scene.add(sun);
    const ft=new T3.CanvasTexture(field());ft.wrapS=ft.wrapT=T3.RepeatWrapping;ft.repeat.set(26,26);ft.anisotropy=ren.capabilities.getMaxAnisotropy();const gg=new T3.PlaneGeometry(40000,40000);gg.rotateX(-Math.PI/2);scene.add(new T3.Mesh(gg,new T3.MeshLambertMaterial({map:ft,color:0xd2d9c6})));
    const rt=new T3.CanvasTexture(runwayTex());const rg=new T3.PlaneGeometry(900,70);rg.rotateX(-Math.PI/2);const rw=new T3.Mesh(rg,new T3.MeshBasicMaterial({map:rt}));rw.position.set(450,2,0);scene.add(rw);
    c.ac=new T3.Group();c.ac.rotation.order='YZX';c.P=plane3(T3);c.P.g.scale.setScalar(30);c.ac.add(c.P.g);scene.add(c.ac);c.lab=lab3(c.q('.labs'),'#ff5a1f');
    c.cs={th:-2.2,ph:.72,r:6200,tt:-2.2,tp:.72,tr:6200,min:200,max:14000};orbit(cv,c.cs)},
  resize(c){if(c.t)c.t.size(c.w,c.h)},
  up(c){const ts=c.S.ts/100,i=LEGS.reduce((a,l,j)=>ts>=l[0]?j:a,0),Lg=LEGS[i];c.note(`<b>${Lg[1]}</b> · ${Lg[2]}`,'');c.figs([['Étape',`${i+1} / ${LEGS.length}`,'']]);
    c.extra(`<ol class="steps">${LEGS.map((l,j)=>`<li class="${j<i?'done':j===i?'next':''}"><b>${l[1]}</b><span>${l[2]}</span></li>`).join('')}</ol>`);c.fx([['Hauteur du tour de piste','≈ 1 000 ft au-dessus du terrain','altitude QNH = altitude du terrain + 1 000 ft']])},
  tick(c,dt){const S=c.S;if(c.st.play&&!RM){S.ts=(S.ts+dt*3.2)%100;c.acc=(c.acc||0)+dt;if(c.acc>.2){c.acc=0;c.update()}}if(!c.t)return;const {T3,ren,scene,cam}=c.t;
    if(!c.path){const sd=S.sd==='g'?1:-1,pts=circuit(sd).map(p=>new T3.Vector3(p[0],p[1],p[2]));c.curve=new T3.CatmullRomCurve3(pts);if(c.line)scene.remove(c.line);c.line=new T3.Mesh(new T3.TubeGeometry(c.curve,400,14,6,false),new T3.MeshBasicMaterial({color:0xff5a1f,transparent:true,opacity:.85}));scene.add(c.line);c.path=1}
    const u=clamp(S.ts/100,0,.999),p=c.curve.getPointAt(u),q=c.curve.getPointAt(Math.min(.9999,u+.002)),d=q.clone().sub(p),yaw=Math.atan2(-d.z,d.x),pitch=Math.atan2(d.y,Math.hypot(d.x,d.z)),q2=c.curve.getPointAt(Math.min(.9999,u+.01)),d2=q2.clone().sub(q),turn=w180((Math.atan2(-d2.z,d2.x)-yaw)/DEG);
    c.ac.position.copy(p).add(new T3.Vector3(0,12,0));c.ac.rotation.set(clamp(-turn*1.5,-30,30)*DEG,yaw,pitch);if(!RM)c.P.prop.rotation.x+=dt*40;
    const tg=S.cam==='pours'?c.ac.position:new T3.Vector3(500,0,S.sd==='g'?-800:800);if(S.cam==='pours'&&c.cs.tr>2500){c.cs.tr=700}if(S.cam==='ens'&&c.cs.tr<2500){c.cs.tr=6200}
    orbitStep(c.cs,cam,dt,tg);ren.render(scene,cam);const i=LEGS.reduce((a,l,j)=>u>=l[0]?j:a,0);place3(c.lab,c.ac.position.clone().add(new T3.Vector3(0,80,0)),cam,c.w,c.h,`${LEGS[i][1]} · ${fr(Math.max(0,Math.round(p.y/FT/10)*10))} ft`)}
});
}

{ /* --- Panne moteur en campagne --- */
const FIELDS=[['A','Champ labouré, long, face au vent',.55,-.35,'bon'],['B','Prairie courte en pente',-.45,-.2,'moyen'],['C','Champ avec ligne électrique',.25,.5,'mauvais'],['D','Grand champ moissonné',-.6,.55,'bon']];
const STEPS=['Afficher la vitesse de finesse max (vers 68 kt) et compenser','Choisir un champ, de préférence face au vent, sans obstacle','Tenter un redémarrage : réservoir, réchauffage carburateur, mélange, magnétos','Message de détresse : MAYDAY sur la fréquence en cours ou 121,5 ; transpondeur 7700','Avant le toucher : carburant fermé, magnétos coupées, volets, batterie coupée, portes déverrouillées, ceintures serrées'];
reg({id:'pannemot',grp:'proc',tab:'Panne moteur',title:'Panne moteur en campagne',
  lead:'Le moteur s\'arrête. Le cercle montre jusqu\'où tu peux planer, déformé par le vent. Choisis un champ et suis les actions dans l\'ordre.',
  ctl:[{k:'hz',l:'Hauteur au moment de la panne',min:500,max:4000,st:100,v:2000,u:'ft'},{k:'wd',l:'Vent : direction',min:0,max:355,st:5,v:270,f:v=>hdg(v)},{k:'wv',l:'Vent : force',min:0,max:25,v:12,u:'kt'},{k:'ch',t:'s',l:'Champ choisi',v:'A',o:FIELDS.map(f=>[f[0],`${f[0]} : ${f[1]}`])}],
  stage:'<svg class="full"></svg>',
  ret:['Priorité : piloter. Vitesse de plané d\'abord, le reste ensuite.','Un champ face au vent réduit la vitesse sol au toucher ; on évite lignes électriques, fossés, cultures hautes et pentes fortes.','Avec du vent, on plane plus loin sous le vent et moins loin face au vent.','Les actions et vitesses exactes sont celles du manuel de vol de ton avion.'],
  foot:'Distances de plané pour une finesse de 9 (avion fictif) ; check-list générique.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const f=9,gl=S.hz*f/6076,vz=68*101.3/f,t=S.hz/vz,dr=S.wv*t/60,cx=w*.5,cy=h*.5,sc=Math.min(w,h)*.38/Math.max(gl+dr,.8),[dx,dy]=pol(0,0,dr*sc,S.wd+180);
    let o=`<rect width="${w}" height="${h}" fill="#9db37a"/>`+C(cx+dx,cy+dy,gl*sc,'fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 5"')+T(cx+dx,cy+dy-gl*sc-8,`portée en plané : ${fr(gl,1)} NM`,'text-anchor="middle" font-weight="700" class="halo"');
    const scale=sc*1.2/Math.max(1,gl);for(const [id,n,fx,fy,q] of FIELDS){const x=cx+fx*Math.min(w,h)*.42,y=cy+fy*Math.min(w,h)*.42,ok=Math.hypot(x-cx-dx,y-cy-dy)<=gl*sc;o+=`<rect x="${n1(x-36)}" y="${n1(y-18)}" width="72" height="36" rx="4" fill="${q==='bon'?'#d9c27a':q==='moyen'?'#b9c97a':'#c9b07a'}" stroke="${id===S.ch?'#ff5a1f':ok?'#fff':'#7a5'}" stroke-width="${id===S.ch?4:2}"/>`+T(x,y+6,id,'text-anchor="middle" font-weight="800" font-size="18"');if(id==='C')o+=L(x-50,y-30,x+50,y+30,'stroke="#7c3aed" stroke-width="2"')}
    o+=planeIcon(cx,cy,0,1.3,'#ff5a1f')+arr(...pol(w-50,50,30,S.wd),...pol(w-50,50,-20,S.wd),'#2563eb',3,10)+T(w-50,94,`vent ${S.wv} kt`,'text-anchor="middle" font-weight="700" fill="#fff"');
    const F=FIELDS.find(x=>x[0]===S.ch),fxp=cx+F[2]*Math.min(w,h)*.42,fyp=cy+F[3]*Math.min(w,h)*.42,ok=Math.hypot(fxp-cx-dx,fyp-cy-dy)<=gl*sc;svgOut(c,o);
    c.note(!ok?`Champ ${F[0]} hors de portée en plané : choisis-en un dans le cercle.`:F[4]==='mauvais'?`Champ ${F[0]} accessible mais dangereux (ligne électrique) : un autre choix est préférable.`:`Champ ${F[0]} accessible et ${F[4]==='bon'?'favorable':'acceptable'} : prépare ton approche.`,!ok||F[4]==='mauvais'?'bad':'ok');
    c.figs([['Portée sans vent',fr(gl,1),'NM'],['Temps de plané',fr(t,1),'min',1],['Décalage dû au vent',fr(dr,1),'NM']]);
    c.extra(`<ol class="steps">${STEPS.map(s=>`<li><span style="color:var(--ink)">${s}</span></li>`).join('')}</ol>`);
    c.fx([['Distance de plané','d = hauteur × finesse',`${fr(S.hz)} ft × 9 = ${fr(S.hz*9)} ft ≈ ${fr(gl,1)} NM`],['Temps de plané','t = hauteur / Vz',`${fr(S.hz)} / ${fr(vz)} ft/min ≈ ${fr(t,1)} min`]])}
});
}

{ /* --- Pannes et feu en vol --- */
const PN={feu:['Feu moteur en vol','Flammes ou fumée venant du capot, odeur de brûlé.',['Robinet carburant fermé','Mélange plein pauvre (étouffoir), plein gaz pour vider le circuit','Magnétos et batterie coupées (selon la procédure)','Chauffage et ventilation cabine fermés','Piquer pour tenter d\'éteindre, puis atterrissage forcé']],
  elec:['Feu électrique (fumée en cabine)','Odeur d\'isolant brûlé, fumée sans feu moteur.',['Batterie et alternateur coupés','Ventilation : fermer le chauffage, aérer','Extincteur si nécessaire','Se poser dès que possible']],
  huile:['Baisse de pression d\'huile','Pression d\'huile qui baisse, température d\'huile qui monte.',['Réduire la puissance au minimum nécessaire','Se dérouter vers le terrain le plus proche','Préparer une panne moteur (champ en vue)','Message radio d\'urgence (PAN PAN)']],
  porte:['Porte qui s\'ouvre en vol','Bruit, courant d\'air ; l\'avion reste pilotable.',['D\'abord piloter : ne pas se laisser distraire','Ralentir, ne pas tenter de la fermer à tout prix','Revenir se poser pour la fermer']]};
reg({id:'pannes',grp:'proc',tab:'Pannes en vol',title:'Pannes et feu en vol',
  lead:'Quelques situations anormales typiques : les signes qui les révèlent et les grandes lignes de la réponse. Les check-lists exactes sont celles du manuel de vol de ton avion.',
  ctl:[{k:'p',t:'s',l:'Situation',v:'huile',o:Object.entries(PN).map(([k,v])=>[k,v[0]])}],
  stage:'<svg class="full"></svg>',
  ret:['Piloter, naviguer, communiquer, dans cet ordre, quelle que soit la panne.','Les actions vitales d\'une check-list d\'urgence s\'apprennent par cœur ; on la relit ensuite si le temps le permet.','Une panne d\'alternateur se traite aussi : voir l\'onglet Circuits électrique et carburant.','Feu moteur : priorité absolue à couper l\'arrivée d\'essence et à se poser.'],
  foot:'Actions génériques d\'un monomoteur à pistons, à titre d\'exemple : suis toujours la check-list de ton avion.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const P=PN[S.p],r=Math.min(w/7,h/4.5,90),y=h*.3;let o='';
    const g=(x,lab,val,max,zones,unit)=>{const a=v=>-120+clamp(v,0,max)/max*240;let s=dial(x,y,r);for(const [z1,z2,col] of zones)s+=arc(x,y,r-6,a(z1),a(z2),`stroke="${col}" stroke-width="7"`);return s+needle(x,y,r*.8,a(val))+wtxt(x,y+r*.45,unit,12)+T(x,y+r+22,lab,'text-anchor="middle" font-weight="700" class="halo"')};
    const op=S.p==='huile'?18:60,ot=S.p==='huile'?240:180,amp=S.p==='elec'?-12:2;
    o+=g(w*.2,'Pression d\'huile',op,115,[[0,25,'#e0483e'],[25,60,'#e8b400'],[60,90,'#3fae6a']],'psi')+g(w*.5,'Température d\'huile',ot,260,[[0,75,'#e8b400'],[75,245,'#3fae6a'],[245,260,'#e0483e']],'°F')+g(w*.8,'Ampèremètre',amp+30,60,[[0,30,'#e8b400'],[30,60,'#3fae6a']],'A');
    if(S.p==='feu'||S.p==='elec')for(let i=0;i<14;i++){const x=w*.5+Math.sin(i*1.7)*w*.25,yy=h*.85-((i*37)%120);o+=C(x,yy,10+(i%4)*5,`fill="${S.p==='feu'?(i%3?'#ff8a3d':'#ffcc00'):'#9aa2a9'}" opacity=".5"`)}
    if(w>=560)o+=T(w/2,h*.62,P[1],'text-anchor="middle" font-weight="700" font-size="16" class="halo"');svgOut(c,o);
    c.note(`<b>${P[0]}</b> · ${P[1]}`,S.p==='porte'?'warn':'bad');c.figs([]);c.extra(`<h3 class="sub" style="margin-top:0">Grandes lignes de la réponse</h3><ol class="steps">${P[2].map(s=>`<li><span style="color:var(--ink)">${s}</span></li>`).join('')}</ol>`);c.fx([])}
});
}
