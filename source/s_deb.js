/* ===== Débuter ===== */
{ /* --- L'avion et ses éléments --- */
const PARTS={
  fuselage:['Fuselage','Le corps de l\'avion : il porte le moteur, la cabine et l\'empennage, et relie tous les éléments entre eux.'],
  cabine:['Cabine','L\'habitacle : sièges, tableau de bord, manche, palonnier et radio.'],
  aile:['Aile','Elle crée la portance. Sur cet avion à aile haute, elle est tenue par des haubans et contient les réservoirs.'],
  aileron:['Ailerons','Gouvernes au bout des ailes, braquées en sens opposé l\'une de l\'autre : elles commandent le roulis (manche à gauche ou à droite).'],
  volet:['Volets','Au bord de fuite, près du fuselage : sortis, ils augmentent la portance et la traînée pour voler plus lentement au décollage et à l\'atterrissage.'],
  stab:['Stabilisateur','Plan fixe horizontal de l\'empennage : il stabilise l\'avion en tangage.'],
  prof:['Gouverne de profondeur','Commandée par le manche avant/arrière, elle fait piquer ou cabrer l\'avion (tangage).'],
  trim:['Compensateur (trim)','Petit volet sur la profondeur, réglé par la roulette de trim : il annule l\'effort à tenir au manche.'],
  derive:['Dérive','Plan fixe vertical : il stabilise l\'avion en lacet, comme les plumes d\'une flèche.'],
  dir:['Gouverne de direction','Commandée par le palonnier, elle fait tourner le nez à gauche ou à droite (lacet).'],
  helice:['Hélice','Entraînée par le moteur, elle transforme la puissance en traction.'],
  capot:['Capot moteur','Il protège le moteur à pistons et canalise l\'air qui le refroidit.'],
  train:['Train principal','Deux roues fixes avec des freins, commandés en appuyant sur le haut des palonniers.'],
  nez:['Roulette de nez','Orientable au palonnier, elle dirige l\'avion au roulage.'],
  hauban:['Hauban','La barre qui relie l\'aile au fuselage et reprend les efforts de l\'aile haute.'],
  pitot:['Tube Pitot','Sous l\'aile, face au vent : il capte la pression totale pour l\'anémomètre (badin).'],
  statique:['Prise statique','Un petit orifice sur le flanc : il capte la pression de l\'air ambiant pour l\'altimètre, le variomètre et le badin.'],
  reserv:['Réservoirs','Dans les ailes : sur un avion à aile haute, l\'essence descend vers le moteur par gravité.'],
  feux:['Feux de navigation','Rouge à gauche, vert à droite, blanc à l\'arrière : ils permettent de savoir dans quel sens vole un autre avion.']};
const TOPV=['fuselage','cabine','aile','aileron','volet','stab','prof','trim','derive','dir','helice','capot','pitot','reserv','feux'],SIDEV=['fuselage','cabine','aile','volet','hauban','derive','dir','stab','prof','helice','capot','pitot','statique','train','nez','feux'];
const ANC_T={fuselage:[0,22],cabine:[0,-24],aile:[42,-8],aileron:[-43,-1.5],volet:[19,-.5],stab:[-13,36.5],prof:[12,42.5],trim:[7.5,45.6],derive:[0,32],dir:[0,45],helice:[-20,-51],capot:[0,-42],pitot:[-32.7,-20],reserv:[19,-9.6],feux:[56.4,-9.6]};
const ANC_S={fuselage:[-26,-4.5],cabine:[11,-13],aile:[6,-21.6],volet:[-4.4,-18.4],hauban:[8.2,-6],derive:[-37,-15],dir:[-49.5,-14],stab:[-40,-3],prof:[-52,-3],helice:[51,-20],capot:[42,-1],pitot:[18.6,-16.2],statique:[12,-2.2],train:[-5.4,18],nez:[40.4,16.4],feux:[-51,-4.4]};
function draw(c){
  const w=c.w,h=c.h;if(!w||!h)return;const S=c.S,sel=S.p,all=S.all,top=S.v==='dessus';
  const mx=all?Math.min(200,w*.28):Math.min(160,w*.22),s=top?Math.min((w-2*mx)/116,(h-50)/104):Math.min((w-2*mx)/114,(h-60)/58),cx=w/2,cy=top?h/2+4:h/2-2;
  let o=T(16,24,top?'Vue de dessus':'Vue de côté','class="tk" font-weight="600"');
  if(!top){const gy=cy+20.8*s;o+=`<rect width="${w}" height="${n1(gy)}" fill="url(#g-skyl)" opacity=".55"/><rect x="0" y="${n1(gy)}" width="${w}" height="${n1(Math.min(h-gy,4*s))}" fill="url(#g-runway)"/><rect x="0" y="${n1(gy+4*s)}" width="${w}" height="${n1(Math.max(0,h-gy-4*s))}" fill="url(#g-grass)"/><ellipse cx="${n1(cx-2*s)}" cy="${n1(gy+2)}" rx="${n1(46*s)}" ry="${n1(2.4*s)}" fill="#000" opacity=".22"/>`}
  else o+=`<ellipse cx="${n1(cx+4*s)}" cy="${n1(cy+8*s)}" rx="${n1(54*s)}" ry="${n1(10*s)}" fill="#000" opacity=".07"/>`;
  o+=top?acTop(cx,cy,s,{hl:[sel],data:1,col:'#1f5fa8'}):acSide(cx,cy,s,{hl:[sel],data:1,col:'#1f5fa8',feux:1});
  const anc=top?ANC_T:ANC_S,keys=(all?Object.keys(PARTS):[sel]).filter(k=>(top?TOPV:SIDEV).includes(k)&&anc[k]);
  const items=keys.map(k=>{const [ux,uy]=anc[k];return {k,x:cx+ux*s,y:cy+uy*s,side:ux<0||(ux===0&&uy>0)?-1:1}});
  for(const sd of [-1,1]){const L_=items.filter(i=>i.side===sd).sort((a,b)=>a.y-b.y);let last=-1e9;for(const it of L_){it.ly=Math.max(it.y,last+(all?21:28));last=it.ly}const over=last-(h-14);if(over>0)for(const it of L_)it.ly-=over;}
  for(const it of items){const lx=it.side<0?cx-58*s-10:cx+58*s+10,on=it.k===sel,nm=PARTS[it.k][0];
    o+=`<path d="M${n1(it.x)} ${n1(it.y)}L${n1(lx-it.side*-0)} ${n1(it.ly)}" stroke="${on?'#ff5a1f':'var(--mut)'}" stroke-width="${on?2:1.2}" fill="none"/>`+C(it.x,it.y,on?4:3,`fill="${on?'#ff5a1f':'var(--ink)'}" stroke="#fff" stroke-width="1.5"`)+T(lx+it.side*6,it.ly+4,nm,`text-anchor="${it.side<0?'end':'start'}" class="halo" font-weight="${on?700:500}" ${on?'fill="var(--hi)"':''} font-size="${all&&!on?13.5:15.5}"`)}
  svgOut(c,o);
}
reg({id:'avion',grp:'deb',tab:'L\'avion',title:'L\'avion et ses éléments',
  lead:'Un avion école à aile haute, vu de dessus et de côté. Clique sur une pièce de l\'avion, ou choisis-la dans la liste, pour savoir à quoi elle sert.',
  ctl:[{k:'p',t:'s',l:'Élément',v:'aileron',o:Object.entries(PARTS).map(([k,v])=>[k,v[0]]),on:c=>{if(!(c.S.v==='dessus'?TOPV:SIDEV).includes(c.S.p))c.S.v=c.S.v==='dessus'?'cote':'dessus'}},{k:'v',t:'s',l:'Vue',v:'dessus',o:[['dessus','De dessus'],['cote','De côté']],on:c=>{const l=c.S.v==='dessus'?TOPV:SIDEV;if(!l.includes(c.S.p))c.S.p=l[0]}},{k:'all',t:'c',l:'Afficher tous les noms',v:false}],
  stage:'<svg class="full"></svg>',
  ret:['Trois gouvernes mobiles pilotent l\'avion : ailerons (roulis), profondeur (tangage), direction (lacet).','Les plans fixes, stabilisateur et dérive, rendent l\'avion stable, comme l\'empennage d\'une flèche.','Les volets servent au décollage et à l\'atterrissage : plus de portance, mais aussi plus de traînée.','Feux de navigation : rouge à gauche, vert à droite, blanc à l\'arrière.'],
  init(c){c.q('svg').addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p){c.S.p=p.dataset.p;c.update()}})},
  up(c){draw(c);const P=PARTS[c.S.p];c.note(`<b>${P[0]}</b> · ${P[1]}`,'');c.figs([]);c.fx([])}
});
}

{ /* --- Les trois axes et les commandes (3D) --- */
reg({id:'axes',grp:'deb',tab:'Les trois axes',title:'Les trois axes et les commandes',
  lead:'Le manche commande les ailerons et la profondeur, le palonnier la gouverne de direction. Bouge-les et regarde l\'avion tourner autour de ses trois axes. Glisse pour tourner la vue.',
  ctl:[{k:'lat',l:'Manche à gauche / à droite',min:-1,max:1,st:.05,v:.5,f:v=>Math.abs(v)<.01?'au neutre':`${fr(Math.abs(v)*100)} % à ${v>0?'droite':'gauche'}`},
    {k:'lon',l:'Manche avant / arrière',min:-1,max:1,st:.05,v:0,f:v=>Math.abs(v)<.01?'au neutre':`${fr(Math.abs(v)*100)} % ${v>0?'tiré (cabrer)':'poussé (piquer)'}`},
    {k:'pal',l:'Palonnier',min:-1,max:1,st:.05,v:0,f:v=>Math.abs(v)<.01?'au neutre':`pied ${v>0?'droit':'gauche'} ${fr(Math.abs(v)*100)} %`},
    {k:'sec',t:'c',l:'Montrer les effets secondaires (lacet inverse, roulis induit)',v:true},
    {t:'b',b:[['Tout au neutre',c=>Object.assign(c.S,{lat:0,lon:0,pal:0})],['Virage à droite coordonné',c=>Object.assign(c.S,{lat:.5,lon:.2,pal:.35})]]}],
  stage:'<canvas class="full"></canvas><div class="labs"></div><p class="nogl" hidden>La vue 3D n\'a pas pu démarrer sur cet appareil.</p>',bg:'skyb drag',
  ret:['Roulis : rotation autour de l\'axe longitudinal, par les ailerons (manche à gauche ou à droite).','Tangage : rotation autour de l\'axe transversal, par la profondeur (manche avant ou arrière).','Lacet : rotation autour de l\'axe vertical, par la direction (palonnier).','Chaque gouverne a un effet secondaire : le gauchissement crée un lacet inverse, le palonnier un roulis induit. On les coordonne pour garder la bille au centre.'],
  init(c){const cv=c.q('canvas'),t=mk3(cv);if(!t){c.q('.nogl').hidden=false;return}c.t=t;const {T3,scene}=t;
    scene.add(new T3.HemisphereLight(0xeaf4ff,0x8a9a70,.85));const sun=new T3.DirectionalLight(0xffffff,.8);sun.position.set(-20,40,15);scene.add(sun);
    const ac=new T3.Group();ac.rotation.order='YZX';scene.add(ac);c.P=plane3(T3);ac.add(c.P.g);c.ac=ac;c.att={r:0,p:0,y:0};
    const ax=(col,len,rx,rz)=>{const m=new T3.Mesh(new T3.CylinderGeometry(.04,.04,len,8),new T3.MeshBasicMaterial({color:col,depthTest:false,transparent:true,opacity:.9}));m.renderOrder=9;m.rotation.set(rx,0,rz);ac.add(m);return m};
    ax(0xff5a1f,13,0,Math.PI/2);ax(0x2563eb,14,Math.PI/2,0);ax(0xb81f8c,6,0,0);
    c.cR=curved3(T3,'#ff5a1f',1.2,0,4.5,1,.06);c.cR.rotation.y=Math.PI/2;c.cR.position.x=-5.8;ac.add(c.cR);
    c.cP=curved3(T3,'#2563eb',1.2,0,4.5,1,.06);c.cP.position.z=6.4;ac.add(c.cP);
    c.cY=curved3(T3,'#b81f8c',1.2,0,4.5,1,.06);c.cY.rotation.x=-Math.PI/2;c.cY.position.y=3.2;ac.add(c.cY);
    const lay=c.q('.labs');c.L=[lab3(lay,'#ff5a1f'),lab3(lay,'#2563eb'),lab3(lay,'#b81f8c')];
    c.cs={th:-2.35,ph:1.05,r:24,tt:-2.35,tp:1.05,tr:24,min:8,max:60};orbit(cv,c.cs)},
  resize(c){if(c.t)c.t.size(c.w,c.h)},
  up(c){const S=c.S,sec=S.sec,d=[];
    if(Math.abs(S.lat)>.02)d.push(`Manche à ${S.lat>0?'droite':'gauche'} : aileron ${S.lat>0?'droit levé, gauche baissé':'gauche levé, droit baissé'}, l'avion s'incline à ${S.lat>0?'droite':'gauche'} (roulis)${sec?`, avec un léger lacet inverse vers la ${S.lat>0?'gauche':'droite'}`:''}.`);
    if(Math.abs(S.lon)>.02)d.push(`Manche ${S.lon>0?'tiré : profondeur levée, le nez monte':'poussé : profondeur baissée, le nez descend'} (tangage).`);
    if(Math.abs(S.pal)>.02)d.push(`Pied ${S.pal>0?'droit':'gauche'} : direction braquée, le nez part à ${S.pal>0?'droite':'gauche'} (lacet)${sec?`, puis l'avion s'incline du même côté (roulis induit)`:''}.`);
    c.note(d.join('<br>')||'Toutes les commandes au neutre : l\'avion garde son attitude.','');c.figs([]);
    c.fx([['Roulis','axe longitudinal ← ailerons','manche à droite → aile droite qui descend'],['Tangage','axe transversal ← profondeur','manche tiré → nez qui monte'],['Lacet','axe vertical ← direction','pied droit → nez à droite']])},
  tick(c,dt){if(!c.t)return;const {T3,ren,scene,cam}=c.t,S=c.S,sec=S.sec?1:0,k=RM?1:1-Math.exp(-dt*3);
    const tr=(30*S.lat+12*S.pal*sec)*DEG,tp=15*S.lon*DEG,ty=(20*S.pal-8*S.lat*sec)*DEG;c.att.r+=(tr-c.att.r)*k;c.att.p+=(tp-c.att.p)*k;c.att.y+=(ty-c.att.y)*k;
    c.ac.rotation.set(c.att.r,c.att.y,c.att.p);c.P.ail[0].rotation.z=-.35*S.lat;c.P.ail[1].rotation.z=.35*S.lat;c.P.elev.rotation.z=-.35*S.lon;c.P.rud.rotation.y=.45*S.pal;
    if(!RM)c.P.prop.rotation.x+=dt*40;
    c.cR.visible=Math.abs(S.lat)>.02;c.cR.scale.set(1,S.lat>=0?1:-1,1);c.cP.visible=Math.abs(S.lon)>.02;c.cP.scale.set(1,S.lon>=0?1:-1,1);c.cY.visible=Math.abs(S.pal)>.02;c.cY.scale.set(1,S.pal>=0?-1:1,1);
    orbitStep(c.cs,cam,dt,new T3.Vector3(0,0,0));ren.render(scene,cam);
    const V=(x,y,z)=>c.ac.localToWorld(new T3.Vector3(x,y,z));
    place3(c.L[0],V(-6.4,.4,0),cam,c.w,c.h,'Roulis : axe longitudinal');place3(c.L[1],V(0,.4,6.9),cam,c.w,c.h,'Tangage : axe transversal');place3(c.L[2],V(0,3.6,0),cam,c.w,c.h,'Lacet : axe vertical')}
});
}

{ /* --- Le tableau de bord --- */
const INS={asi:['Anémomètre (badin)','Vitesse indiquée en nœuds. Arc blanc : volets ; arc vert : utilisation normale ; arc jaune : air calme seulement ; trait rouge : VNE.'],
  ai:['Horizon artificiel','L\'assiette (nez haut ou bas) et l\'inclinaison des ailes, grâce à un gyroscope. Indispensable sans repère extérieur.'],
  alt:['Altimètre','L\'altitude en pieds : grande aiguille = centaines, petite aiguille = milliers. Calé au QNH, il indique l\'altitude au-dessus de la mer.'],
  tc:['Bille-aiguille','La maquette indique le taux de virage (repère = 3°/s), la bille la symétrie du vol.'],
  dg:['Conservateur de cap','Le cap, grâce à un gyroscope stable en virage ; on le recale régulièrement sur le compas.'],
  vsi:['Variomètre','La vitesse verticale en centaines de pieds par minute : en haut on monte, en bas on descend.']};
const SC={palier:{V:100,pi:2,bk:0,vz:0},montee:{V:75,pi:8,bk:0,vz:700},virage:{V:95,pi:3,bk:20,vz:0},descente:{V:90,pi:-3,bk:0,vz:-500}};
reg({id:'tableau',grp:'deb',tab:'Le tableau de bord',title:'Les six instruments de base',
  lead:'Le « T de base » : vitesse, assiette, altitude en haut, virage, cap, vitesse verticale en bas. Choisis une phase de vol ou règle chaque paramètre, puis clique sur un instrument.',
  ctl:[{k:'sc',t:'s',l:'Phase de vol',v:'virage',o:[['palier','Palier'],['montee','Montée'],['virage','Virage à droite'],['descente','Descente']],on:c=>Object.assign(c.S,SC[c.S.sc])},
    {k:'V',l:'Vitesse',min:40,max:160,v:95,u:'kt'},{k:'pi',l:'Assiette',min:-15,max:20,v:3,f:v=>sg(v)+'°'},{k:'bk',l:'Inclinaison',min:-45,max:45,v:20,f:v=>v?`${Math.abs(v)}° ${v>0?'à droite':'à gauche'}`:'ailes à plat'},{k:'vz',l:'Vitesse verticale',min:-1500,max:1500,st:50,v:0,f:v=>sg(v)+' ft/min'},
    {k:'ins',t:'s',l:'Instrument expliqué',v:'ai',o:Object.entries(INS).map(([k,v])=>[k,v[0]])}],
  stage:'<svg class="full"></svg>',
  ret:['Le pilote regarde d\'abord dehors : les instruments confirment ce que montre l\'horizon.','L\'horizon artificiel est au centre du T : c\'est l\'instrument de référence pour l\'assiette et l\'inclinaison.','Anémomètre, altimètre et variomètre dépendent des prises Pitot et statique ; horizon, conservateur de cap et bille-aiguille de gyroscopes.','Le compas magnétique, hors du T, sert à recaler le conservateur de cap.'],
  init(c){c.st.alt=2500;c.st.hd=60;c.st.acc=0;c.q('svg').addEventListener('click',e=>{const g=e.target.closest('[data-i]');if(g){c.S.ins=g.dataset.i;c.update()}})},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const r=Math.min(w/7.2,h/5,120),gx=[w/2-2.2*r,w/2,w/2+2.2*r],gy=[h/2-1.15*r,h/2+1.15*r],rate=G*Math.tan(S.bk*DEG)/(Math.max(S.V,40)*KT)/DEG;
    const g=[['asi',asi(gx[0],gy[0],r,S.V)],['ai',ai(gx[1],gy[0],r,S.pi,S.bk)],['alt',alt(gx[2],gy[0],r,c.st.alt)],['tc',tci(gx[0],gy[1],r,rate,0)],['dg',dgi(gx[1],gy[1],r,c.st.hd)],['vsi',vsi(gx[2],gy[1],r,S.vz)]];
    let o=`<rect x="${n1(gx[0]-1.2*r)}" y="${n1(gy[0]-1.2*r)}" width="${n1(6.8*r)}" height="${n1(4.9*r)}" rx="18" fill="#2a3138"/>`;
    g.forEach(([k,s],i)=>{const x=gx[i%3],y=gy[Math.floor(i/3)];o+=`<g data-i="${k}" style="cursor:pointer">${s}</g>`+(k===S.ins?C(x,y,r+9,'fill="none" stroke="#ff5a1f" stroke-width="3"'):'')+wtxt(x,y+r+(i<3?20:22),INS[k][0],13,'middle',600)});
    svgOut(c,o);c.note(`<b>${INS[S.ins][0]}</b> · ${INS[S.ins][1]}`,'');
    c.figs([['Vitesse',fr(S.V),'kt'],['Altitude',fr(c.st.alt),'ft'],['Cap',hdg(c.st.hd),''],['Vz',sg(S.vz),'ft/min'],['Taux de virage',fr(Math.abs(rate),1),'°/s'],['Assiette',sg(S.pi)+'°','']]);
    c.fx([['Taux de virage','ω = g·tan φ / V',`à ${S.V} kt et ${Math.abs(S.bk)}° : <b>${fr(Math.abs(rate),1)} °/s</b>`],['Altimètre','1 tour de grande aiguille = 1 000 ft','lecture : petite aiguille (milliers) puis grande (centaines)']])},
  tick(c,dt){if(RM)return;const S=c.S,rate=G*Math.tan(S.bk*DEG)/(Math.max(S.V,40)*KT)/DEG;c.st.alt=clamp(c.st.alt+S.vz/60*dt,0,15000);c.st.hd=w360(c.st.hd+rate*dt);c.st.acc+=dt;if(c.st.acc>.1){c.st.acc=0;this.up(c)}}
});
}

{ /* --- Ton parcours PPL au Maroc --- */
const STEPS=[['Inscription dans un aéroclub ou une école agréée','On y trouve les instructeurs, les avions et le cours théorique.',null],
  ['Certificat médical de classe 2','Visite chez un médecin agréé par l\'aviation civile, à faire tôt : sans lui, pas de solo ni de licence.',null],
  ['Formation théorique : 140 h sur 9 matières','Réglementation, aéronef, performances, météo, navigation (20 h chacune) ; facteurs humains, procédures, mécanique du vol, communications (10 h chacune).','vmc'],
  ['Vols en double commande','Effets des commandes, palier, virages, montée, descente, décrochage, tour de piste.','axes'],
  ['Premier vol solo (le « lâcher »)','Un tour de piste seul à bord, quand l\'instructeur juge que tu es prêt.','finale'],
  ['Navigation en double puis en solo','Au moins 5 h de navigation solo, dont un vol d\'au moins 150 NM avec un arrêt complet sur deux autres aérodromes.','lognav'],
  ['Examen théorique','Questions sur les 9 matières : entraîne-toi dans l\'onglet Révision.','quiz'],
  ['40 h de vol au total','Ou 35 h dans un cours homologué, dont au moins 10 h en solo supervisé.',null],
  ['Test pratique avec un examinateur','Préparation, vol local et navigation, situations anormales, tour de piste et atterrissages.','examen'],
  ['Délivrance de la licence par la DGAC','Tu peux emmener des passagers, sans rémunération.',null]];
reg({id:'parcours',grp:'deb',tab:'Ton parcours PPL',title:'Ton parcours vers la PPL au Maroc',
  lead:'Les grandes étapes, de l\'inscription à la licence. Coche ce que tu as déjà fait : la prochaine étape s\'affiche, avec un lien vers les simulateurs utiles.',
  ctl:STEPS.map((s,i)=>({k:'s'+i,t:'c',l:s[0],v:false})),
  stage:'<div class="full hst"></div>',
  ret:['Programme et heures minimales d\'après l\'arrêté marocain n° 1363-12 sur les licences : 140 h de théorie, 40 h de vol (35 h en cours homologué), 10 h de solo dont 5 h de navigation.','Ce texte date de 2012 : vérifie auprès de la DGAC ou de ton école les exigences en vigueur (âge minimal, examen, radiotéléphonie).','Dans la réalité, la plupart des élèves dépassent largement les 40 h minimales.','Ce recueil t\'aide à comprendre ; il ne remplace ni l\'instructeur, ni le manuel de vol, ni le guide VFR officiel.'],
  foot:'Sources : arrêté n° 1363-12 relatif aux licences (programme PPL avion) ; Guide VFR Maroc, SIA-ONDA, édition 07 de mars 2026. Recueil pédagogique non officiel.',
  init(c){c.q('.hst').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)show(b.dataset.go)})},
  up(c){const done=STEPS.map((s,i)=>c.S['s'+i]),n=done.filter(Boolean).length,next=done.indexOf(false);
    const H=[['Réglementation',20],['Aéronef',20],['Performances',20],['Météorologie',20],['Navigation',20],['Facteurs humains',10],['Procédures',10],['Mécanique du vol',10],['Communications',10]];
    c.q('.hst').innerHTML=`<div class="prog"><div style="width:${n/STEPS.length*100}%"></div></div><p class="pt">${n} étape${n>1?'s':''} sur ${STEPS.length}</p><ol class="steps">${STEPS.map((s,i)=>`<li class="${done[i]?'done':i===next?'next':''}"><b>${s[0]}</b><span>${s[1]}</span>${s[2]&&i===next?`<button class="btn" data-go="${s[2]}">Ouvrir le simulateur utile</button>`:''}</li>`).join('')}</ol>
      <h3 class="sub">Heures minimales de théorie (140 h)</h3>${H.map(([m,hh])=>`<div class="bar"><span>${m}</span><div><i style="width:${hh*5}%;background:var(--skyi)"></i></div><b>${hh} h</b></div>`).join('')}
      <h3 class="sub">Expérience de vol minimale</h3><div class="bar"><span>Total</span><div><i style="width:100%;background:var(--skyi)"></i></div><b>40 h</b></div><div class="bar"><span>Dont solo</span><div><i style="width:25%;background:#ff5a1f"></i></div><b>10 h</b></div><div class="bar"><span>Dont navigation solo</span><div><i style="width:12.5%;background:#0b9a87"></i></div><b>5 h</b></div>`;
    c.note(next<0?'Toutes les étapes sont cochées : bons vols !':`Prochaine étape : <b>${STEPS[next][0]}</b>.`,next<0?'ok':'');c.figs([]);c.fx([])}
});
}
