/* ===== Réglementation (Guide VFR Maroc, édition 07, mars 2026) ===== */
const GVFR='D\'après le Guide VFR Maroc (SIA-ONDA, édition 07, mars 2026), qui reprend les règles de l\'air de l\'OACI. Vérifie toujours la dernière édition, les cartes et les NOTAM avant un vol.';

{ /* --- Suis-je en VMC ? --- */
function vmc(S){const top=S.base+S.ep,inCl=S.dx<=0&&S.alt>=S.base&&S.alt<=top,vs=S.alt<S.base?S.base-S.alt:S.alt>top?S.alt-top:0,Sv=Math.max(3000,S.ter+1000),below=S.alt<=Sv,
  box=S.dx>=1500||vs>=1000,G=S.cls==='G',vreq=S.alt>=10000?8:5,r=[];let ok=true;
  if(inCl){ok=false;r.push('dans le nuage : le VFR est impossible')}
  else if(G&&below){if(!S.surf){ok=false;r.push('sous la surface S en classe G : il faut voir le sol ou l\'eau')}else r.push('sous la surface S en classe G : hors des nuages et sol en vue, c\'est suffisant')}
  else if(!box){ok=false;r.push(`trop près du nuage : ${fr(Math.max(S.dx,0))} m horizontalement et ${fr(vs)} ft verticalement (il faut 1 500 m ou 1 000 ft)`)}
  else r.push(S.dx>=1500?'au moins 1 500 m horizontalement du nuage':'au moins 1 000 ft verticalement du nuage');
  if(S.vis<vreq){ok=false;r.push(`visibilité ${S.vis} km < ${vreq} km exigés ${S.alt>=10000?'au FL100 et au-dessus':'sous le FL100'}`)}else r.push(`visibilité ${S.vis} km ≥ ${vreq} km`);
  return {ok,r,top,vs,Sv,below,vreq}}
reg({id:'vmc',grp:'regl',tab:'Suis-je en VMC ?',title:'Conditions météorologiques de vol à vue (VMC)',
  lead:'Fais glisser l\'avion ou règle les curseurs : le cadre rouge montre la zone interdite autour du nuage, 1 500 m horizontalement et 1 000 ft verticalement.',
  ctl:[{k:'cls',t:'s',l:'Espace aérien',v:'D',o:[['D','Contrôlé (CTR ou TMA, classe C ou D)'],['G','Non contrôlé (classe G)']]},{k:'alt',l:'Altitude de l\'avion',min:500,max:12000,st:100,v:4500,u:'ft'},{k:'dx',l:'Distance horizontale au nuage',min:0,max:5000,st:100,v:1200,u:'m'},
    {k:'base',l:'Base du nuage',min:1000,max:9000,st:100,v:4000,u:'ft'},{k:'ep',l:'Épaisseur du nuage',min:500,max:4000,st:100,v:2000,u:'ft'},{k:'vis',l:'Visibilité en vol',min:1,max:10,v:6,u:'km'},{k:'ter',l:'Altitude du relief',min:0,max:4000,st:100,v:500,u:'ft'},{k:'surf',t:'c',l:'Sol ou eau en vue',v:true}],
  stage:'<svg class="full"></svg>',bg:'drag',
  ret:['Au-dessus de la surface S (la plus haute de 3 000 ft au-dessus de la mer ou 1 000 ft au-dessus du sol), et toujours en espace contrôlé : 1 500 m horizontalement et 1 000 ft verticalement des nuages.','Visibilité en vol : 5 km sous le FL100, 8 km au FL100 et au-dessus.','En classe G sous la surface S : hors des nuages et en vue du sol ou de l\'eau ; le tableau prévoit des réductions de visibilité (1 500 m, ou distance parcourue en 30 s).','Vitesse limitée à 250 kt indiqués sous le FL100.'],
  foot:GVFR,
  init(c){const svg=c.q('svg');let d=0;const mv=e=>{if(!c.st.X)return;const r=svg.getBoundingClientRect();c.S.dx=clamp(Math.round(-c.st.Xi(e.clientX-r.left)/100)*100,0,5000);c.S.alt=clamp(Math.round(c.st.Yi(e.clientY-r.top)/100)*100,500,12000);c.update()};
    svg.addEventListener('pointerdown',e=>{d=1;svg.setPointerCapture(e.pointerId);mv(e)});svg.addEventListener('pointermove',e=>{if(d)mv(e)});svg.addEventListener('pointerup',()=>d=0)},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const v=vmc(S),ymax=Math.max(9000,S.base+S.ep+2500,S.alt+1500),X=x=>40+(x+5600)/9600*(w-60),Y=a=>h-30-a/ymax*(h-50);
    c.st.X=X;c.st.Xi=px=>(px-40)/(w-60)*9600-5600;c.st.Yi=py=>(h-30-py)/(h-50)*ymax;
    let o=`<rect width="${w}" height="${n1(Y(S.ter))}" fill="url(#g-sky)" opacity=".75"/><rect x="0" y="${n1(Y(S.ter))}" width="${w}" height="${n1(h-Y(S.ter))}" fill="url(#g-grass)"/>`;
    if(S.cls!=='G'||!v.below||S.alt>v.Sv)o+=`<rect x="${n1(X(-1500))}" y="${n1(Y(v.top+1000))}" width="${n1(X(4000+1500)-X(-1500))}" height="${n1(Y(S.base-1000)-Y(v.top+1000))}" fill="#d62f2f" fill-opacity=".08" stroke="#d62f2f" stroke-dasharray="6 4" stroke-width="1.5"/>`+T(X(-1450),Y(v.top+1000)-6,'1 500 m / 1 000 ft','class="halo" fill="#c62828" font-weight="600"');
    if(S.cls==='G')o+=L(0,Y(v.Sv),w,Y(v.Sv),'stroke="#7c3aed" stroke-dasharray="8 5"')+T(w-8,Y(v.Sv)-6,`surface S : ${fr(v.Sv)} ft`,'text-anchor="end" class="halo" fill="#7c3aed" font-weight="600"');
    if(ymax>10000)o+=L(0,Y(10000),w,Y(10000),'stroke="var(--mut)" stroke-dasharray="3 5"')+T(8,Y(10000)-6,'FL100','class="tk halo"');
    const ch=Y(S.base)-Y(v.top);o+=cloud((X(0)+X(4000))/2,Y(v.top)+ch/2,X(4000)-X(0),ch,'#fff');
    o+=`<rect x="${n1(X(0))}" y="${n1(Y(v.top))}" width="${n1(X(4000)-X(0))}" height="${n1(ch)}" fill="none" stroke="#6b8db0" stroke-dasharray="3 4" opacity=".6"/>`+T(X(2000),Y(S.base)+18,`base ${fr(S.base)} ft`,'text-anchor="middle" class="tk halo"');
    o+=sideplane(X(-S.dx),Y(S.alt),0,1.3,v.ok?'#0b6e3a':'#c62828')+T(X(-S.dx),Y(S.alt)-18,`${fr(S.alt)} ft · ${fr(S.dx)} m`,'text-anchor="middle" class="halo" font-weight="700"');
    o+=T(12,24,'Glisse l\'avion','class="tk"');svgOut(c,o);
    c.note(`${v.ok?'VMC : le vol à vue est possible.':'Hors VMC : le vol à vue est interdit ici.'}<br>${v.r.join(' · ')}.`,v.ok?'ok':'bad');
    c.figs([['Écart vertical',fr(v.vs),'ft'],['Écart horizontal',fr(S.dx),'m'],['Surface S',fr(v.Sv),'ft'],['Visibilité exigée',v.vreq,'km'],['Espace',S.cls==='G'?'G':'C/D',''],['Verdict',v.ok?'VMC':'IMC','',1]]);
    c.fx([['Distance aux nuages','1 500 m horizontalement · 300 m (1 000 ft) verticalement','vaut partout en espace contrôlé, et au-dessus de S en classe G'],['Surface S','S = la plus haute de 3 000 ft AMSL ou 1 000 ft ASFC',`ici : max(3 000 ; ${fr(S.ter)} + 1 000) = <b>${fr(v.Sv)} ft</b>`],['Visibilité en vol','8 km au FL100 et au-dessus · 5 km en dessous',`à ${fr(S.alt)} ft : <b>${v.vreq} km</b>`]])}
});
}

{ /* --- Espaces aériens --- */
const VOL=[{n:'TMA 2',cls:'C',x1:18,x2:32,z1:5500,z2:11500},{n:'TMA 1',cls:'C',x1:10,x2:18,z1:3500,z2:11500},{n:'CTR',cls:'D',x1:0,x2:10,z1:0,z2:3500}];
const INFO={C:['Classe C (contrôlée)','Clairance obligatoire avant d\'entrer, contact radio permanent. Le contrôleur sépare les VFR des IFR et donne l\'information de trafic entre VFR.'],
  D:['Classe D (contrôlée)','Clairance obligatoire avant d\'entrer, contact radio permanent. Information de trafic sur tous les vols. Le guide impose un transpondeur mode A et C en classes D et E.'],
  G:['Classe G (non contrôlée)','Pas de clairance. Service d\'information de vol et d\'alerte. Sous la surface S : hors des nuages et sol en vue.'],
  R:['Zone réglementée (R)','Pénétration soumise à autorisation préalable (voir la carte et les NOTAM).']};
reg({id:'espaces',grp:'regl',tab:'Espaces aériens',title:'Espaces aériens : où suis-je ?',
  lead:'Coupe verticale d\'un aéroport contrôlé imaginaire, en « gâteau de mariage ». Fais glisser l\'avion : le panneau t\'indique la classe d\'espace et ce qu\'elle exige.',
  ctl:[{k:'x',l:'Distance de l\'aéroport',min:-34,max:34,v:14,u:'NM'},{k:'z',l:'Altitude',min:500,max:12000,st:100,v:4500,u:'ft'}],
  stage:'<svg class="full"></svg>',bg:'drag',
  ret:['Espace contrôlé (classes A à E) : le contrôle aérien fournit la séparation ou l\'information de trafic ; en C et D, il faut une clairance pour entrer.','Espace non contrôlé (F et G) : pas de clairance ; information de vol et alerte en G.','Au Maroc, les zones de contrôle (CTR) autour des grands aéroports sont classées C ou D à partir du sol.','Les limites, classes et fréquences se lisent sur la carte OACI au 1/1 000 000 et sur les cartes VAC du guide.'],
  foot:GVFR+' Espaces de cette coupe : exemple imaginaire.',
  init(c){const svg=c.q('svg');let d=0;const mv=e=>{if(!c.st.Xi)return;const r=svg.getBoundingClientRect();c.S.x=clamp(Math.round(c.st.Xi(e.clientX-r.left)),-34,34);c.S.z=clamp(Math.round(c.st.Yi(e.clientY-r.top)/100)*100,500,12000);c.update()};
    svg.addEventListener('pointerdown',e=>{d=1;svg.setPointerCapture(e.pointerId);mv(e)});svg.addEventListener('pointermove',e=>{if(d)mv(e)});svg.addEventListener('pointerup',()=>d=0)},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const X=x=>w/2+x/36*(w/2-14),Y=z=>h-34-z/13000*(h-60);c.st.Xi=px=>(px-w/2)/(w/2-14)*36;c.st.Yi=py=>(h-34-py)/(h-60)*13000;
    let o=`<rect width="${w}" height="${n1(Y(0))}" fill="url(#g-sky)" opacity=".55"/><rect x="0" y="${n1(Y(0))}" width="${w}" height="34" fill="url(#g-grass)"/>`;const col={C:'#2563eb',D:'#0b9a87'};
    for(const v of VOL)for(const sgn of [1,-1]){const a=X(sgn*v.x1),b=X(sgn*v.x2);o+=`<rect x="${n1(Math.min(a,b))}" y="${n1(Y(v.z2))}" width="${n1(Math.abs(b-a))}" height="${n1(Y(v.z1)-Y(v.z2))}" fill="${col[v.cls]}" fill-opacity=".14" stroke="${col[v.cls]}" stroke-width="1.5"/>`}
    for(const v of VOL)o+=T(X((v.x1+v.x2)/2),Y(v.z2)+18,`${v.n} · classe ${v.cls}`,'text-anchor="middle" class="halo" font-weight="700"')+T(X((v.x1+v.x2)/2),Y(v.z2)+34,v.z1?`${fr(v.z1)} ft → ${fr(v.z2)} ft`:`sol → ${fr(v.z2)} ft`,'text-anchor="middle" class="tk halo"');
    o+=`<rect x="${n1(X(-26))}" y="${n1(Y(4000))}" width="${n1(X(-20)-X(-26))}" height="${n1(Y(0)-Y(4000))}" fill="#e08a00" fill-opacity=".2" stroke="#e08a00" stroke-dasharray="5 4"/>`+T(X(-23),Y(4000)-6,'Zone R','text-anchor="middle" class="halo" fill="#b86e00" font-weight="700"');
    o+=T(X(28),Y(2200),'classe G','text-anchor="middle" font-weight="700" class="halo"')+T(X(-30),Y(2200),'classe G','text-anchor="middle" font-weight="700" class="halo"');
    o+=`<rect x="${n1(X(-.8))}" y="${n1(Y(0)-3)}" width="${n1(X(.8)-X(-.8))}" height="6" fill="#4a5560"/>`+T(X(0),Y(0)+22,'aéroport contrôlé','text-anchor="middle" class="tk"')+`<rect x="${n1(X(24))}" y="${n1(Y(0)-3)}" width="${n1(X(25)-X(24))}" height="6" fill="#4a5560"/>`+T(X(24.5),Y(0)+22,'terrain non contrôlé','text-anchor="middle" class="tk"');
    const ax=Math.abs(S.x),inR=S.x<=-20&&S.x>=-26&&S.z<=4000,v=VOL.find(q=>ax>=q.x1&&ax<q.x2&&S.z>=q.z1&&S.z<q.z2),cls=inR?'R':v?v.cls:'G';
    o+=sideplane(X(S.x),Y(S.z),0,1.3,'#ff5a1f')+T(X(S.x),Y(S.z)-16,`${fr(S.z)} ft`,'text-anchor="middle" class="halo" font-weight="700"');svgOut(c,o);
    const I=INFO[cls];c.note(`<b>${I[0]}${v&&!inR?` — ${v.n}`:''}</b> · ${I[1]}`,cls==='R'?'warn':'');
    c.figs([['Classe',cls==='R'?'R':cls,'',1],['Clairance',cls==='C'||cls==='D'?'oui':cls==='R'?'autorisation':'non',''],['Radio',cls==='C'||cls==='D'?'obligatoire':'recommandée',''],['Transpondeur',cls==='D'?'A + C':'voir guide',''],['Distance',fr(ax),'NM'],['Altitude',fr(S.z),'ft']]);
    c.fx([['Classes contrôlées','A, B, C, D, E','séparation ou information de trafic fournie par le contrôle'],['Classes non contrôlées','F (service consultatif), G (information de vol et alerte)','pas de clairance'],['Limitation de vitesse','250 kt indiqués sous le FL100','sauf classes A et B']])}
});
}

{ /* --- Niveaux de croisière VFR --- */
const lv=t=>{const odd=t>=90&&t<270,a=[];for(let z=odd?3500:4500;z<=19500;z+=2000)a.push(z);return a};
reg({id:'niveaux',grp:'regl',tab:'Niveaux de croisière',title:'Niveaux de croisière VFR au Maroc',
  lead:'En croisière, le niveau dépend de la route magnétique. Tourne la route et choisis un niveau : l\'animation dit s\'il est correct.',
  ctl:[{k:'rm',l:'Route magnétique',min:0,max:359,v:200,f:v=>hdg(v)},{k:'fl',l:'Niveau choisi',min:35,max:195,st:10,v:55,f:v=>'FL'+String(v).padStart(3,'0')}],
  stage:'<svg class="full"></svg>',
  ret:['Routes magnétiques de 090° à 269° : niveaux impairs plus 500 ft (FL35, FL55, FL75…).','Routes magnétiques de 270° à 089° : niveaux pairs plus 500 ft (FL45, FL65, FL85…).','Ce découpage du guide marocain (est-ouest) diffère du découpage OACI le plus courant (nord-sud, 000° à 179°) : ne mélange pas avec ce que tu lis dans des livres étrangers.','Les niveaux de vol se lisent avec l\'altimètre calé sur 1013 hPa.'],
  foot:GVFR,
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const odd=S.rm>=90&&S.rm<270,ok=lv(S.rm).includes(S.fl*100),R=Math.min(w*.32,h*.42),cx=w*.36,cy=h/2;
    let o=C(cx,cy,R,'fill="var(--bg)"')+`<path d="M${n1(cx)} ${n1(cy)}L${n1(cx+R)} ${n1(cy)}A${n1(R)} ${n1(R)} 0 0 1 ${n1(cx-R)} ${n1(cy)}Z" fill="#2563eb" fill-opacity=".14"/><path d="M${n1(cx)} ${n1(cy)}L${n1(cx-R)} ${n1(cy)}A${n1(R)} ${n1(R)} 0 0 1 ${n1(cx+R)} ${n1(cy)}Z" fill="#ff5a1f" fill-opacity=".14"/>`+rose(cx,cy,R);
    o+=T(cx,cy+R*.55,'090° à 269° : impairs + 500','text-anchor="middle" class="halo" fill="#1d4ed8" font-weight="700"')+T(cx,cy-R*.5,'270° à 089° : pairs + 500','text-anchor="middle" class="halo" fill="#c2410c" font-weight="700"');
    const [px,py]=pol(cx,cy,R*.8,S.rm);o+=arr(cx,cy,px,py,'var(--ink)',4,14)+planeIcon(cx,cy,S.rm,1.1,'var(--ink)');
    const sx=w*.78,Yl=z=>h-30-(z-2000)/18500*(h-60);o+=L(sx,Yl(2000),sx,Yl(20500),'class="ax"');
    for(let z=3500;z<=19500;z+=1000){const good=lv(S.rm).includes(z),sel=z===S.fl*100,y=Yl(z);o+=`<rect x="${n1(sx-6)}" y="${n1(y-7)}" width="${good?60:44}" height="14" rx="4" fill="${good?(odd?'#2563eb':'#ff5a1f'):'var(--line)'}" opacity="${good?.85:.6}"/>`+T(sx-12,y+5,'FL'+String(z/100).padStart(3,'0'),`text-anchor="end" font-weight="${sel?700:500}" ${sel?'':'class="tk"'}`);
      if(sel)o+=sideplane(sx+90,y,0,1.1,ok?'#0b6e3a':'#c62828')}
    svgOut(c,o);
    c.note(ok?`FL${String(S.fl).padStart(3,'0')} convient à une route de ${hdg(S.rm)}.`:`FL${String(S.fl).padStart(3,'0')} ne convient pas : pour une route de ${hdg(S.rm)}, choisis un niveau ${odd?'impair':'pair'} plus 500 ft (${lv(S.rm).slice(0,3).map(z=>'FL'+String(z/100).padStart(3,'0')).join(', ')}…).`,ok?'ok':'bad');
    c.figs([['Route',hdg(S.rm),''],['Règle',odd?'impair + 500':'pair + 500','',1],['Niveau',`FL${String(S.fl).padStart(3,'0')}`,'']]);
    c.fx([['Niveaux impairs + 500','routes 090° à 269°','FL35, FL55, FL75 … FL195'],['Niveaux pairs + 500','routes 270° à 089°','FL45, FL65, FL85 … FL185']])}
});
}

{ /* --- Hauteurs minimales de survol --- */
reg({id:'hauteurs',grp:'regl',tab:'Hauteurs minimales',title:'Hauteurs minimales de survol',
  lead:'Au-dessus d\'une ville, en campagne ou au large : quelle hauteur minimale, et jusqu\'où peut-on s\'éloigner de la côte ?',
  ctl:[{k:'m',t:'s',l:'Ce que tu survoles',v:'ville',o:[['ville','Ville ou rassemblement'],['camp','Campagne, personnes ou véhicules'],['mer','Mer, au large de la côte']]},
    {k:'hz',l:'Hauteur de l\'avion',min:200,max:4000,st:50,v:900,u:'ft'},{k:'ob',l:'Obstacle le plus haut (antenne, immeuble)',min:0,max:600,st:10,v:300,u:'ft',when:S=>S.m==='ville'},{k:'dc',l:'Distance à la côte',min:0,max:30,st:.5,v:8,u:'km',d:1,when:S=>S.m==='mer'}],
  stage:'<svg class="full"></svg>',
  ret:['Au-dessus des villes et des rassemblements : 1 000 ft au-dessus de l\'obstacle le plus haut situé à moins de 600 m de l\'avion.','Ailleurs : 500 ft au-dessus du sol ou de l\'eau, et 150 m de toute personne, véhicule, navire ou obstacle.','Au-dessus de la mer : pas plus loin de la côte que 15 fois l\'altitude, ou la distance qui permet de rejoindre la terre en cas de panne.','Exceptions : décollage, atterrissage et manœuvres qui s\'y rattachent. Le survol de la ville de Rabat est interdit.'],
  foot:GVFR,
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;let o=`<rect width="${w}" height="${h-40}" fill="url(#g-sky)" opacity=".45"/>`,ok,txt,req;const gy=h-40,Y=z=>gy-z/4500*(gy-30);
    if(S.m==='mer'){const X=k=>60+k/32*(w-90),lim=15*S.hz*FT/1000,gl=9*S.hz*FT/1000;ok=S.dc<=lim;req=lim;
      o+=`<rect x="0" y="${n1(gy)}" width="${n1(X(0))}" height="40" fill="url(#g-grass)"/><rect x="${n1(X(0))}" y="${n1(gy)}" width="${w}" height="40" fill="url(#g-sea)"/>`;
      o+=`<rect x="${n1(X(0))}" y="${n1(gy-6)}" width="${n1(Math.min(X(lim),w)-X(0))}" height="6" fill="var(--ok)"/>`+T(Math.min(X(lim),w-10),gy-12,`limite : ${fr(lim,1)} km`,'text-anchor="end" class="halo" fill="var(--ok)" font-weight="700"');
      o+=L(X(S.dc),Y(S.hz),X(Math.max(0,S.dc-gl)),gy,'stroke="var(--mut)" stroke-dasharray="5 5"')+T(X(S.dc)+10,Y(S.hz)+22,`plané : ${fr(gl,1)} km`,'class="tk halo"');
      o+=sideplane(X(S.dc),Y(S.hz),0,1.3,ok?'#0b6e3a':'#c62828')+T(X(S.dc),Y(S.hz)-16,`${fr(S.hz)} ft · ${fr(S.dc,1)} km`,'text-anchor="middle" class="halo" font-weight="700"')+T(X(0)-8,gy+24,'côte','text-anchor="end" class="tk"');
      txt=ok?`À ${fr(S.hz)} ft, tu peux t'éloigner jusqu'à ${fr(lim,1)} km de la côte.`:`Trop loin de la côte : à ${fr(S.hz)} ft, la limite est ${fr(lim,1)} km. Monte ou rapproche-toi.`}
    else{const ax=w*.5,sc=(w-80)/2400,Xm=m=>ax+m*sc;req=S.m==='ville'?S.ob+1000:500;ok=S.hz>=req;
      o+=`<rect x="0" y="${n1(gy)}" width="${w}" height="40" fill="url(#g-grass)"/>`;
      if(S.m==='ville'){for(let i=-10;i<=10;i++){const hh=60+((i*37)%5+5)%5*35,x=Xm(i*110);const fc=['#ece4d2','#dcd6c8','#cdd6de','#f1ebe0','#d8c9b0'][((i%5)+5)%5];o+=`<rect x="${n1(x-18)}" y="${n1(Y(hh))}" width="36" height="${n1(gy-Y(hh))}" fill="${fc}" stroke="#7d848b"/><rect x="${n1(x-18)}" y="${n1(Y(hh))}" width="8" height="${n1(gy-Y(hh))}" fill="#000" opacity=".08"/>`;for(let yy=Y(hh)+5;yy<gy-7;yy+=8)for(let xx=x-13;xx<x+14;xx+=8)o+=`<rect x="${n1(xx)}" y="${n1(yy)}" width="4" height="4" fill="#5b7a99" opacity=".7"/>`}
        o+=L(Xm(380),gy,Xm(380),Y(S.ob),'stroke="var(--ink)" stroke-width="3"')+C(Xm(380),Y(S.ob),4,'fill="#e0483e"')+T(Xm(380)+8,Y(S.ob)+4,`obstacle ${fr(S.ob)} ft`,'class="tk halo"');
        o+=`<rect x="${n1(Xm(-600))}" y="${n1(Y(4300))}" width="${n1(Xm(600)-Xm(-600))}" height="${n1(gy-Y(4300))}" fill="#2563eb" fill-opacity=".06" stroke="#2563eb" stroke-dasharray="5 5"/>`+T(Xm(0),Y(4300)+18,'rayon de 600 m autour de l\'avion','text-anchor="middle" class="tk halo"')}
      else{o+=`<rect x="${n1(Xm(-300))}" y="${n1(Y(25))}" width="40" height="${n1(gy-Y(25))}" fill="#c9cfd6" stroke="#8a96a3"/>`+C(Xm(200),gy-8,8,'fill="#2a7fd6"')+T(Xm(200),gy+26,'véhicule','text-anchor="middle" class="tk"')+T(Xm(-280),gy+26,'maison','text-anchor="middle" class="tk"')}
      o+=L(0,Y(req),w,Y(req),'stroke="#c62828" stroke-width="2" stroke-dasharray="8 5"')+T(10,Y(req)-6,`minimum : ${fr(req)} ft`,'class="halo" fill="#c62828" font-weight="700"');
      o+=sideplane(Xm(0),Y(S.hz),0,1.4,ok?'#0b6e3a':'#c62828')+T(Xm(0),Y(S.hz)-18,`${fr(S.hz)} ft`,'text-anchor="middle" class="halo" font-weight="700"');
      txt=ok?`${fr(S.hz)} ft : hauteur réglementaire respectée.`:`Trop bas : il faut au moins ${fr(req)} ft ici.`}
    svgOut(c,o);c.note(txt,ok?'ok':'bad');
    c.figs([['Hauteur',fr(S.hz),'ft'],[S.m==='mer'?'Distance max':'Minimum',S.m==='mer'?fr(req,1):fr(req),S.m==='mer'?'km':'ft',1],['Verdict',ok?'conforme':'non conforme','']]);
    c.fx([['Villes et rassemblements','hauteur ≥ obstacle le plus haut (rayon 600 m) + 1 000 ft',S.m==='ville'?`${fr(S.ob)} + 1 000 = <b>${fr(S.ob+1000)} ft</b>`:'—'],['Ailleurs','hauteur ≥ 500 ft et 150 m des personnes et obstacles','—'],['Survol maritime','distance à la côte ≤ 15 × altitude',S.m==='mer'?`15 × ${fr(S.hz*FT)} m = <b>${fr(15*S.hz*FT/1000,1)} km</b>`:'—']])}
});
}

{ /* --- Zones P, R, D --- */
const Z={P:['Zone interdite (P)','#d62f2f','Pénétration interdite. Au Maroc : indicatif GMP.'],R:['Zone réglementée (R)','#e08a00','Pénétration soumise à autorisation préalable. Au Maroc : indicatif GMR.'],D:['Zone dangereuse (D)','#c9a400','Activités dangereuses (tirs, exercices) quand elle est active ; l\'activité est annoncée par NOTAM. Au Maroc : indicatif GMD.']};
const EX=[['GMP 16','Mosquée Hassan II (Casablanca)','FL050','interdite'],['GMP 21','Port Tanger Med','FL240','interdite'],['GMP 11 et 14','Agadir','FL205','interdite'],['GMR 02','Meknès','FL195','réglementée'],['GMR 04A','Kénitra','3 500 ft','réglementée'],['GMD 01','El Hajeb','18 000 ft','dangereuse, sur NOTAM']];
reg({id:'zones',grp:'regl',tab:'Zones P, R, D',title:'Zones interdites, réglementées et dangereuses',
  lead:'Choisis un type de zone et sa situation, puis regarde l\'avion arriver. S\'il entre sans y être autorisé, le sol tire des signaux de mise en garde.',
  ctl:[{k:'z',t:'s',l:'Type de zone',v:'R',o:[['P','Interdite (GMP)'],['R','Réglementée (GMR)'],['D','Dangereuse (GMD)']]},{k:'aut',t:'c',l:'Autorisation obtenue',v:false,when:S=>S.z==='R'},{k:'act',t:'c',l:'Zone active (NOTAM publié)',v:true,when:S=>S.z==='D'},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['Zone P : on n\'y entre jamais. Zone R : seulement avec une autorisation. Zone D : se renseigner par NOTAM ; quand elle est active, on la contourne.','Limites et horaires se lisent sur la carte et dans le guide ; l\'activation se vérifie par NOTAM avant chaque vol.','Mise en garde : une série de tirs depuis le sol, à 10 secondes d\'intervalle, éclatant en étoiles rouges et vertes, signale à un avion qu\'il entre ou évolue sans autorisation dans une zone.','Le guide interdit aussi le survol de la ville de Rabat et de certains sites.'],
  foot:GVFR,
  init(c){c.st.t=0;c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const Zc=Z[S.z],bad=S.z==='P'||(S.z==='R'&&!S.aut)||(S.z==='D'&&S.act),t=c.st.t||0,cx=w*.58,cy=h*.5,rx=Math.min(w*.18,170),ry=rx*.32,zh=h*.42;
    let o=`<rect width="${w}" height="${n1(cy+zh/2)}" fill="url(#g-sky)" opacity=".5"/><rect y="${n1(cy+zh/2)}" width="${w}" height="${n1(h)}" fill="url(#g-grass)" opacity=".85"/>`+`<ellipse cx="${n1(cx)}" cy="${n1(cy+zh/2)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${Zc[1]}" fill-opacity=".2" stroke="${Zc[1]}"/><rect x="${n1(cx-rx)}" y="${n1(cy-zh/2)}" width="${n1(2*rx)}" height="${n1(zh)}" fill="${Zc[1]}" fill-opacity=".14"/>`+L(cx-rx,cy-zh/2,cx-rx,cy+zh/2,`stroke="${Zc[1]}" stroke-width="2"`)+L(cx+rx,cy-zh/2,cx+rx,cy+zh/2,`stroke="${Zc[1]}" stroke-width="2"`)+`<ellipse cx="${n1(cx)}" cy="${n1(cy-zh/2)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${Zc[1]}" fill-opacity=".28" stroke="${Zc[1]}" stroke-width="2"/>`;
    o+=T(cx,cy-zh/2-ry-10,Zc[0],`text-anchor="middle" font-weight="700" fill="${Zc[1]}" class="halo"`);
    const x0=30,xa=x0+(w-60)*Math.min(1,t/8),inZ=xa>cx-rx&&xa<cx+rx,stop=bad&&xa>cx-rx-60,px=bad?Math.min(xa,cx-rx-50+(t>6?-(t-6)*40:0)):xa;
    if(bad&&xa>cx-rx-140)for(let i=0;i<3;i++){const k=(t*1.6+i*.33)%1,bx=cx-rx-90+i*30,by=cy+zh/2-k*zh*.9;o+=L(bx,cy+zh/2,bx,by,'stroke="#999" stroke-dasharray="2 4"');if(k>.75)for(let j=0;j<8;j++){const a=j*45*DEG;o+=L(bx,by,bx+Math.cos(a)*12,by+Math.sin(a)*12,`stroke="${j%2?'#2fae5a':'#e0483e'}" stroke-width="2.5"`)}}
    o+=sideplane(px,cy,0,1.4,bad?'#c62828':'#0b6e3a')+L(x0,cy+22,w-30,cy+22,'stroke="var(--mut)" stroke-dasharray="3 6"');
    o+=T(px,cy-20,bad?(xa>cx-rx-60?'Demi-tour !':'route prévue'):(inZ?'traversée autorisée':'route prévue'),'text-anchor="middle" class="halo" font-weight="700"');
    svgOut(c,o);
    c.note(`<b>${Zc[0]}</b> · ${Zc[2]} ${bad?'Ici, l\'avion ne doit pas entrer : il faut contourner la zone ou faire demi-tour.':'Ici, la traversée est permise.'}`,bad?'bad':'ok');c.figs([]);
    c.extra(`<h3 class="sub" style="margin-top:0">Exemples relevés dans le guide 2026</h3><table><thead><tr><th>Zone</th><th>Lieu</th><th>Plafond</th></tr></thead><tbody>${EX.map(e=>`<tr><td>${e[0]}</td><td>${e[1]}</td><td>${e[2]}</td></tr>`).join('')}</tbody></table><p class="foot" style="margin-top:6px">Le guide recense 12 zones interdites, 7 réglementées et 26 dangereuses. Vérifie toujours la carte et les NOTAM.</p>`);
    c.fx([['Préfixes marocains','GMP = interdite · GMR = réglementée · GMD = dangereuse','le préfixe GM est celui des indicatifs OACI du Maroc']])},
  tick(c,dt){if(advance(c,dt,10))this.up(c)}
});
}

{ /* --- Plan de vol VFR --- */
const F=[['7','Identification','CNABC','L\'immatriculation de l\'avion, sans tiret.'],['8','Règles et type de vol','V G','V = VFR ; G = aviation générale.'],['9','Type d\'avion et turbulence de sillage','C172/L','Code OACI du type ; L = léger (moins de 7 t).'],['10','Équipement','V/C','Radio VHF ; C = transpondeur avec report d\'altitude.'],
  ['13','Aérodrome et heure de départ','GMMT0900','Code OACI du terrain et heure de départ estimée hors blocs (UTC).'],['15','Vitesse, niveau, route','N0100VFR DCT','Vitesse propre en nœuds (N0100 = 100 kt), niveau, puis la route (DCT = direct, ou points de report).'],
  ['16','Destination, durée, dégagement','GMMB0015 GMMN','Terrain d\'arrivée, durée estimée totale (15 min), terrain de dégagement.'],['18','Renseignements divers','DOF/261219','Date du vol (AAMMJJ) et autres remarques utiles.'],['19','Autonomie, personnes à bord','E/0330 P/002','Autonomie en carburant (3 h 30) et nombre de personnes à bord.']];
reg({id:'pdv',grp:'regl',tab:'Plan de vol',title:'Le plan de vol VFR',
  lead:'Un plan de vol déjà rempli (exemple fictif). Clique sur une case pour comprendre ce qu\'elle contient ; règle l\'heure de départ pour voir les délais à respecter.',
  ctl:[{k:'f',t:'s',l:'Case expliquée',v:'15',o:F.map(f=>[f[0],`Case ${f[0]} : ${f[1]}`])},{k:'dep',l:'Heure de départ prévue (UTC)',min:360,max:1080,st:15,v:540,f:v=>`${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`}],
  stage:'<div class="full hst"></div>',
  ret:['Selon le guide, le plan de vol est obligatoire pour tous les vols IFR et VFR dans l\'espace sous responsabilité marocaine.','Dépôt au moins 60 minutes avant le départ ; déposé en vol, il doit parvenir au moins 10 minutes avant le premier point de la route.','Après l\'atterrissage, on fait le compte rendu d\'arrivée au plus vite : c\'est lui qui clôt le plan de vol et évite le déclenchement des recherches.','Un vol qui franchit une frontière exige toujours un plan de vol.'],
  foot:GVFR,
  init(c){c.q('.hst').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){c.S.f=b.dataset.f;c.update()}})},
  up(c){const S=c.S,hm=m=>`${String(Math.floor(((m%1440)+1440)%1440/60)).padStart(2,'0')}:${String(((m%60)+60)%60).padStart(2,'0')}`,cur=F.find(f=>f[0]===S.f);
    c.q('.hst').innerHTML=`<p class="tk" style="margin:0 0 8px">Exemple fictif : Tit Mellil (GMMT) → Benslimane (GMMB)</p><div class="fpl">${F.map(f=>`<button data-f="${f[0]}" class="${f[0]===S.f?'on':''}"><small>${f[0]} · ${f[1]}</small><b>${f[2]}</b></button>`).join('')}</div>
      <div class="tl"><div class="tlb" style="left:0;width:40%;background:var(--soft)"><span>dépôt possible</span></div><div class="tlb" style="left:40%;width:10%;background:color-mix(in srgb,var(--bad) 20%,transparent)"><span>trop tard</span></div><div class="tlb" style="left:50%;width:30%;background:color-mix(in srgb,var(--ok) 18%,transparent)"><span>vol</span></div><div class="tlb" style="left:80%;width:20%;background:color-mix(in srgb,#e08a00 18%,transparent)"><span>compte rendu d'arrivée</span></div>
      <i style="left:40%">dépôt au plus tard ${hm(S.dep-60)}</i><i style="left:50%;top:58px">départ ${hm(S.dep)}</i><i style="left:80%">arrivée ≈ ${hm(S.dep+15)}</i></div>`;
    c.note(`<b>Case ${cur[0]} · ${cur[1]}</b> · ${cur[3]}`,'');c.figs([['Départ',hm(S.dep),'UTC'],['Dépôt au plus tard',hm(S.dep-60),'UTC',1],['Arrivée estimée',hm(S.dep+15),'UTC']]);
    c.fx([['Délai de dépôt','au moins 60 min avant le départ','si un service de contrôle ou consultatif est rendu'],['Dépôt en vol','reçu au moins 10 min avant le premier point','par radio à l\'organisme concerné'],['Clôture','compte rendu d\'arrivée dès que possible après l\'atterrissage','sinon, les services d\'alerte peuvent se déclencher']])}
});
}

{ /* --- La météo se dégrade --- */
const ACT={C:['Nouvelle clairance : continuer, se dérouter ou sortir','Ou demander un VFR spécial','Ou passer en IFR (si qualifié)'],D:['Prévenir le contrôle pour rester en VMC','Ou demander un VFR spécial','Ou passer en IFR (si qualifié)'],E:['Demander un VFR spécial','Ou passer en IFR (si qualifié)'],G:['Passer en IFR (si qualifié)','Sinon : demi-tour ou déroutement, avant les nuages']};
reg({id:'degradation',grp:'regl',tab:'Météo qui se dégrade',title:'Météo qui se dégrade : que faire ?',
  lead:'Le plafond baisse, la visibilité tombe. Selon l\'espace aérien, le guide prévoit des options différentes. Le VFR spécial permet d\'entrer dans une zone de contrôle quand les conditions sont réduites.',
  ctl:[{k:'cls',t:'s',l:'Espace aérien',v:'D',o:[['C','Classe B ou C'],['D','Classe D'],['E','Classe E'],['G','Classe F ou G']]},{k:'vis',l:'Visibilité au sol',min:.5,max:10,st:.5,v:4,u:'km',d:1},{k:'pl',l:'Plafond',min:300,max:4000,st:100,v:1200,u:'ft'},{k:'ctr',t:'c',l:'Je veux rejoindre un aérodrome contrôlé dans sa CTR',v:true}],
  stage:'<svg class="full"></svg>',
  ret:['Le meilleur réflexe VFR : faire demi-tour tôt, vers les conditions connues, avant d\'entrer dans les nuages.','VFR spécial : nécessaire pour entrer ou évoluer dans la circulation d\'un aérodrome contrôlé, en CTR, quand la visibilité au sol est inférieure à 5 km ou le plafond inférieur à 1 500 ft.','Sans autorisation du contrôle, décollage et atterrissage sont interdits avec un plafond inférieur à 1 500 ft ou une visibilité inférieure à 5 km.','En VFR spécial en espace contrôlé, la visibilité doit au moins égaler la distance parcourue en 30 secondes.'],
  foot:GVFR,
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const low=S.vis<5||S.pl<1500,gy=h*.62,Y=z=>gy-z/4500*(gy-30),fog=clamp(1-S.vis/10,0,.85);
    let o=`<defs><linearGradient id="dg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa9c0"/><stop offset="1" stop-color="#d9e3ec"/></linearGradient></defs><rect width="${w}" height="${n1(gy)}" fill="url(#dg1)"/><rect y="${n1(gy)}" width="${w}" height="${n1(h-gy)}" fill="url(#g-grass)"/>`;
    for(let i=0;i<7;i++)o+=cloud(i*w/6,Y(S.pl)-12,w/4,26,'#eef2f6','#aab6c2');
    o+=`<rect x="0" y="${n1(Y(S.pl)-8)}" width="${w}" height="${n1(Y(S.pl)+8>0?16:0)}" fill="#eef2f6"/>`+`<rect width="${w}" height="${n1(gy)}" fill="#dfe6ec" opacity="${n1(fog)}"/>`;
    o+=L(0,Y(1500),w,Y(1500),'stroke="#c62828" stroke-dasharray="6 5"')+T(w-8,Y(1500)-6,'1 500 ft','text-anchor="end" class="halo" fill="#c62828" font-weight="600"');
    o+=sideplane(w*.25,Math.min(Y(S.pl)+24,Y(700)),0,1.3,'#ff5a1f')+T(w*.25,gy+22,`plafond ${fr(S.pl)} ft · visibilité ${fr(S.vis,1)} km`,'text-anchor="middle" font-weight="700" fill="#14240c"');
    const opts=ACT[S.cls],bw=Math.min(w*.62,420),bx=w-bw-14;let by=gy+40;
    if(S.ctr&&low){o+=`<rect x="${n1(bx)}" y="${n1(by)}" width="${n1(bw)}" height="40" rx="8" fill="#e08a00" opacity=".9"/>`+T(bx+12,by+25,'Entrer en CTR : demander un VFR spécial','fill="#fff" font-weight="700"');by+=48}
    opts.forEach((t,i)=>{if(by+34>h)return;o+=`<rect x="${n1(bx)}" y="${n1(by)}" width="${n1(bw)}" height="34" rx="8" fill="var(--bg)" stroke="var(--line)"/>`+T(bx+12,by+22,`${i+1}. ${t}`,'font-size="14"');by+=40});
    svgOut(c,o);
    c.note(low?`Conditions sous 5 km ou 1 500 ft : ${S.ctr?'il faut un VFR spécial pour rejoindre l\'aérodrome contrôlé, et l\'accord du contrôle pour atterrir.':'reste en VMC, sinon applique les options ci-contre.'}`:'Conditions encore suffisantes : surveille l\'évolution et prépare ton plan B.',low?'warn':'ok');
    c.figs([['Visibilité',fr(S.vis,1),'km'],['Plafond',fr(S.pl),'ft'],['VFR spécial',S.ctr&&low?'nécessaire':'non','',1]]);
    c.fx([['Seuils du VFR spécial en CTR','visibilité au sol < 5 km ou plafond < 1 500 ft (450 m)','au-dessous, le VFR normal n\'est plus permis dans la circulation de l\'aérodrome'],['Visibilité minimale en VFR spécial','distance parcourue en 30 s',`à 90 kt : ${fr(90*KT*30)} m`]])}
});
}

{ /* --- Signaux lumineux, au sol, recherche et sauvetage --- */
const LS=[['vc','Vert continu','#2fae5a',0,'Autorisé à atterrir','Autorisé à décoller'],['rc','Rouge continu','#e0483e',0,'Céder le passage et continuer à tourner','Arrêtez'],['ve','Éclats verts','#2fae5a',1,'Revenez pour atterrir','Autorisé à circuler'],['re','Éclats rouges','#e0483e',1,'Aérodrome dangereux, n\'atterrissez pas','Dégagez l\'aire d\'atterrissage'],['be','Éclats blancs','#ffffff',1,'Atterrissez et rejoignez l\'aire de trafic','Retournez au point de départ'],['pr','Artifice rouge','#e0483e',2,'Ne pas atterrir pour le moment','—']];
const GS=[['Carré rouge à diagonales jaunes','Atterrissage interdit'],['Carré rouge à une diagonale jaune','Précautions spéciales en approche et à l\'atterrissage'],['Haltère blanc','Atterrir, décoller et circuler seulement sur pistes et voies de circulation'],['Haltère à bandes noires','Atterrir et décoller sur piste seulement ; circulation possible ailleurs'],['Croix blanches','Zone impropre aux mouvements d\'avions'],['T blanc ou orange','Sens d\'atterrissage et de décollage (vers la barre du T)'],['Nombre à deux chiffres','Direction de décollage en dizaines de degrés magnétiques'],['Flèche rouge et jaune','Tour de piste à droite'],['C noir sur fond jaune','Bureau de piste (ARO)']];
const SAR=[['V','Besoin d\'assistance'],['X','Besoin d\'assistance médicale'],['N','Non'],['Y','Oui'],['→','Nous partons dans cette direction']];
function gsym(i,x,y,s){const r=s/2;switch(i){
  case 0:return `<rect x="${n1(x-r)}" y="${n1(y-r)}" width="${s}" height="${s}" fill="#d62f2f"/>`+L(x-r,y-r,x+r,y+r,'stroke="#ffd400" stroke-width="5"')+L(x+r,y-r,x-r,y+r,'stroke="#ffd400" stroke-width="5"');
  case 1:return `<rect x="${n1(x-r)}" y="${n1(y-r)}" width="${s}" height="${s}" fill="#d62f2f"/>`+L(x-r,y-r,x+r,y+r,'stroke="#ffd400" stroke-width="5"');
  case 2:case 3:return `<g><rect x="${n1(x-r)}" y="${n1(y-r*.6)}" width="${n1(r*.6)}" height="${n1(r*1.2)}" fill="#fff" stroke="#999"/><rect x="${n1(x+r*.4)}" y="${n1(y-r*.6)}" width="${n1(r*.6)}" height="${n1(r*1.2)}" fill="#fff" stroke="#999"/><rect x="${n1(x-r*.4)}" y="${n1(y-r*.15)}" width="${n1(r*.8)}" height="${n1(r*.3)}" fill="#fff" stroke="#999"/>${i===3?`<rect x="${n1(x-r*.8)}" y="${n1(y-r*.6)}" width="${n1(r*.2)}" height="${n1(r*1.2)}" fill="#111"/><rect x="${n1(x+r*.6)}" y="${n1(y-r*.6)}" width="${n1(r*.2)}" height="${n1(r*1.2)}" fill="#111"/>`:''}</g>`;
  case 4:return L(x-r*.7,y-r*.7,x+r*.7,y+r*.7,'stroke="#fff" stroke-width="7"')+L(x+r*.7,y-r*.7,x-r*.7,y+r*.7,'stroke="#fff" stroke-width="7"');
  case 5:return `<rect x="${n1(x-r)}" y="${n1(y-r)}" width="${s}" height="${n1(s*.2)}" fill="#ff8a1f"/><rect x="${n1(x-s*.1)}" y="${n1(y-r)}" width="${n1(s*.2)}" height="${s}" fill="#ff8a1f"/>`;
  case 6:return `<text x="${n1(x)}" y="${n1(y+r*.45)}" text-anchor="middle" font-size="${n1(s*.8)}" font-weight="700" fill="#fff">27</text>`;
  case 7:return `<path d="M${n1(x-r)} ${n1(y-6)}h${n1(s*.6)}v-10l${n1(r*.8)} 16l${n1(-r*.8)} 16v-10h${n1(-s*.6)}Z" fill="#ffd400" stroke="#d62f2f" stroke-width="4"/>`;
  default:return `<rect x="${n1(x-r)}" y="${n1(y-r)}" width="${s}" height="${s}" fill="#ffd400"/><text x="${n1(x)}" y="${n1(y+r*.45)}" text-anchor="middle" font-size="${n1(s*.8)}" font-weight="700" fill="#111">C</text>`}}
reg({id:'signaux',grp:'regl',tab:'Signaux',title:'Signaux lumineux, au sol et de sauvetage',
  lead:'En cas de panne radio, la tour communique par signaux lumineux. Au sol, l\'aire à signaux et les signaux de recherche et sauvetage complètent le code.',
  ctl:[{k:'m',t:'s',l:'Famille de signaux',v:'tour',o:[['tour','Signaux lumineux de la tour'],['sol','Aire à signaux'],['sar','Recherche et sauvetage (sol-air)']]},{k:'sit',t:'s',l:'Ta situation',v:'vol',o:[['vol','En vol'],['sol','Au sol']],when:S=>S.m==='tour'},{k:'sg',t:'s',l:'Signal',v:'ve',o:LS.map(s=>[s[0],s[1]]),when:S=>S.m==='tour'},
    {t:'b',b:[['Teste-toi : signal au hasard',c=>{c.S.m='tour';c.st.q=LS[Math.floor(Math.random()*5)][0];c.st.ans=null;c.S.sg=c.st.q;c.S.sit=Math.random()<.5?'vol':'sol'}]],when:S=>S.m==='tour'}],
  stage:'<svg class="full"></svg>',
  ret:['Vert : autorisation (atterrir en vol, décoller au sol ; en éclats : revenir atterrir, ou circuler).','Rouge : arrêt (continu : céder le passage ou s\'arrêter ; éclats : ne pas atterrir, ou dégager la piste).','Accuser réception : de jour en vol, balancer les ailes (pas en étape de base ni en finale) ; de nuit, faire clignoter deux fois les phares ; au sol, bouger les ailerons ou la direction.','Au sol, en cas d\'accident : V = besoin d\'aide, X = besoin d\'aide médicale, N = non, Y = oui ; en cas de doute, SOS.'],
  foot:GVFR,
  init(c){c.st.t=0;c.q('svg').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){c.st.ans=+b.dataset.a;c.update()}})},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;let o='';
    if(S.m==='tour'){const s=LS.find(x=>x[0]===S.sg),on=s[3]===0||(s[3]===1?Math.floor((c.st.t||0)*2.5)%2===0:((c.st.t||0)%2)<1),tx=w*.25,ty=h*.6,ax=w*.72,ay=S.sit==='vol'?h*.28:h*.72;
      o+=`<rect width="${w}" height="${n1(h*.78)}" fill="url(#g-sky)" opacity=".6"/><rect x="0" y="${n1(h*.78)}" width="${w}" height="${n1(h*.22)}" fill="url(#g-grass)"/><rect x="0" y="${n1(h*.78)}" width="${w}" height="10" fill="url(#g-runway)"/><g filter="url(#f-sh2)"><path d="M${n1(tx-16)} ${n1(h*.78)}L${n1(tx-12)} ${n1(ty-36)}L${n1(tx+12)} ${n1(ty-36)}L${n1(tx+16)} ${n1(h*.78)}Z" fill="url(#g-steel)" stroke="#6f7a85"/><path d="M${n1(tx-26)} ${n1(ty-36)}L${n1(tx+26)} ${n1(ty-36)}L${n1(tx+22)} ${n1(ty-30)}L${n1(tx-22)} ${n1(ty-30)}Z" fill="#59636d"/><path d="M${n1(tx-30)} ${n1(ty-38)}L${n1(tx-38)} ${n1(ty-72)}L${n1(tx+38)} ${n1(ty-72)}L${n1(tx+30)} ${n1(ty-38)}Z" fill="url(#g-glass)" stroke="#2b3743"/>${[-24,-8,8,24].map(d=>`<path d="M${n1(tx+d)} ${n1(ty-38)}L${n1(tx+d*1.25)} ${n1(ty-72)}" stroke="#2b3743" stroke-width="2"/>`).join('')}<path d="M${n1(tx-42)} ${n1(ty-72)}L${n1(tx+42)} ${n1(ty-72)}L${n1(tx+36)} ${n1(ty-82)}L${n1(tx-36)} ${n1(ty-82)}Z" fill="#3a4148"/><path d="M${n1(tx+10)} ${n1(ty-82)}V${n1(ty-104)}" stroke="#59636d" stroke-width="2"/><circle cx="${n1(tx+10)}" cy="${n1(ty-105)}" r="3" fill="#d62f2f"/></g>`;
      if(on)o+=`<path d="M${n1(tx+30)} ${n1(ty-58)}L${n1(ax-30)} ${n1(ay-26)}L${n1(ax-30)} ${n1(ay+26)}Z" fill="${s[2]}" opacity=".35"/>`+C(tx+30,ty-58,9,`fill="${s[2]}" stroke="#333"`);
      if(s[3]===2&&on){const k=((c.st.t||0)%2);o+=C(tx+40+k*80,ty-90-k*60,6,'fill="#e0483e"')}
      o+=sideplane(ax,ay,0,1.6,'var(--ink)')+T(ax,ay+34,S.sit==='vol'?'toi, en vol':'toi, au sol','text-anchor="middle" class="tk halo"');
      if(c.st.q){const opts=[s[S.sit==='vol'?4:5]];const pool=LS.filter(x=>x[0]!==s[0]&&x[3]<2).map(x=>x[S.sit==='vol'?4:5]);while(opts.length<3){const p=pool[Math.floor(Math.random()*pool.length)];if(!opts.includes(p))opts.push(p)}
        if(!c.st.opts||c.st.qk!==s[0]+S.sit){c.st.opts=opts.sort(()=>Math.random()-.5);c.st.qk=s[0]+S.sit}
        c.st.opts.forEach((t,i)=>{const yy=18+i*44,good=t===s[S.sit==='vol'?4:5],an=c.st.ans;o+=`<g data-a="${i}" style="cursor:pointer"><rect x="14" y="${yy}" width="${n1(Math.min(w-28,420))}" height="36" rx="8" fill="${an==null?'var(--bg)':good?'color-mix(in srgb,var(--ok) 25%,var(--bg))':an===i?'color-mix(in srgb,var(--bad) 25%,var(--bg))':'var(--bg)'}" stroke="var(--line)"/>${T(28,yy+23,t,'font-size="14"')}</g>`})}
      svgOut(c,o);c.note(c.st.q&&c.st.ans==null?'Que signifie ce signal ? Choisis une réponse en haut de la figure.':`<b>${s[1]}</b> ${S.sit==='vol'?'en vol':'au sol'} : ${s[S.sit==='vol'?4:5]}.`,c.st.q&&c.st.ans!=null?(c.st.opts[c.st.ans]===s[S.sit==='vol'?4:5]?'ok':'bad'):'');
      c.extra(`<table><thead><tr><th>Signal</th><th>En vol</th><th>Au sol</th></tr></thead><tbody>${LS.map(x=>`<tr${x[0]===S.sg?' class="cur"':''}><td>${x[1]}</td><td>${x[4]}</td><td>${x[5]}</td></tr>`).join('')}</tbody></table>`)}
    else if(S.m==='sol'){const cols=w>620?3:2,cw=w/cols,rows=Math.ceil(GS.length/cols),rh=h/rows,s=Math.min(cw,rh)*.38;
      GS.forEach((g,i)=>{const x=(i%cols+.5)*cw,y=(Math.floor(i/cols)+.42)*rh;o+=`<rect x="${n1(x-s*.75)}" y="${n1(y-s*.75)}" width="${n1(s*1.5)}" height="${n1(s*1.5)}" rx="8" fill="#6f8c4d"/>`+gsym(i,x,y,s)+T(x,y+s*.75+18,g[0],'text-anchor="middle" font-weight="600" font-size="13" class="halo"')});
      svgOut(c,o);c.note('Ces panneaux sont disposés sur l\'aire à signaux, visible depuis le circuit d\'aérodrome.','');c.extra(`<table><tbody>${GS.map(g=>`<tr><td>${g[0]}</td><td style="text-align:left">${g[1]}</td></tr>`).join('')}</tbody></table>`)}
    else{const cw=w/SAR.length;o+=`<rect width="${w}" height="${h}" fill="#c8b57e"/>`;SAR.forEach((g,i)=>{const x=(i+.5)*cw,y=h*.45;o+=`<text x="${n1(x)}" y="${n1(y+30)}" text-anchor="middle" font-size="${n1(Math.min(cw*.7,110))}" font-weight="800" fill="#fff" stroke="#6b5a2e" stroke-width="2">${g[0]}</text>`+T(x,y+80,g[1],'text-anchor="middle" font-weight="700" font-size="13"')});
      svgOut(c,o);c.note('Signaux tracés au sol pour les avions de recherche : lettres d\'au moins 2,5 m, bien contrastées. En cas de doute, écris SOS.','');c.extra('')}
    c.figs([]);c.fx([])},
  tick(c,dt){if(c.S.m!=='tour'||RM)return;c.st.t=(c.st.t||0)+dt;c.st.acc=(c.st.acc||0)+dt;if(c.st.acc>.1){c.st.acc=0;this.up(c)}}
});
}

{ /* --- Transpondeur, détresse et interception --- */
const SC=[['7000','VFR sans instruction du contrôle','Code VFR par défaut.'],['7700','Urgence ou détresse','À afficher dès qu\'on déclare une urgence, et en cas d\'interception.'],['7600','Panne de radio','Le contrôle voit qu\'on ne peut plus communiquer.'],['7500','Intervention illicite','Prise de contrôle de l\'avion par la force.'],['2000','IFR sans instruction en entrant','Code des vols IFR arrivant d\'un espace sans consigne.']];
const INT=[['1','L\'intercepteur balance les ailes et fait clignoter ses feux, puis vire lentement','« Vous avez été intercepté, suivez-moi »','Balancer les ailes, faire clignoter les feux et suivre'],['2','L\'intercepteur s\'écarte en montée par un virage de 90° ou plus','« Vous pouvez continuer »','Balancer les ailes'],['3','L\'intercepteur sort le train, allume ses phares et survole la piste','« Atterrissez sur cet aérodrome »','Sortir le train, allumer les phares, suivre et atterrir si c\'est sûr']];
function rearJet(x,y,a,col){return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})"><path d="M-46 4L-8 -2L8 -2L46 4L8 4L-8 4Z" fill="${col}"/><path d="M-3 -2L0 -26L3 -2Z" fill="${col}"/><path d="M-18 2L0 -2L18 2" stroke="${col}" stroke-width="4" fill="none"/>${C(0,0,6,`fill="${col}"`)}</g>`}
function rearProp(x,y,a,col){return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})"><rect x="-60" y="-14" width="120" height="6" rx="3" fill="${col}"/>${C(0,0,11,`fill="${col}"`)}<path d="M-2 -10L0 -30L2 -10Z" fill="${col}"/><rect x="-22" y="-3" width="44" height="4" fill="${col}"/></g>`}
reg({id:'transpondeur',grp:'regl',tab:'Transpondeur et interception',title:'Transpondeur, détresse et interception',
  lead:'Affiche le bon code pour chaque situation, puis regarde une interception se dérouler : les signaux de l\'intercepteur et la réponse attendue.',
  ctl:[{k:'m',t:'s',l:'Partie',v:'code',o:[['code','Codes du transpondeur'],['int','Interception']]},{k:'sc',t:'s',l:'Situation',v:'7000',o:SC.map(s=>[s[0],s[1]]),when:S=>S.m==='code'},{k:'se',t:'s',l:'Série de signaux',v:'1',o:INT.map(s=>[s[0],`Série ${s[0]} : ${s[2]}`]),when:S=>S.m==='int'},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['7000 : VFR sans consigne ; 7700 : urgence ; 7600 : panne radio ; 7500 : intervention illicite.','Le guide impose un transpondeur mode A et C (report d\'altitude) aux VFR en classes D et E.','Intercepté : suivre les instructions de l\'intercepteur, appeler sur 121,5 MHz, afficher 7700 et prévenir l\'organisme de contrôle si possible.','Détresse : MAYDAY, MAYDAY, MAYDAY ; urgence : PAN PAN, PAN PAN, PAN PAN.'],
  foot:GVFR,
  init(c){c.st.t=0;c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;let o='';const t=c.st.t||0;
    if(S.m==='code'){const s=SC.find(x=>x[0]===S.sc),bw=Math.min(w*.8,520),bx=(w-bw)/2,by=h*.25,bh=Math.min(170,h*.45);
      o+=`<rect x="${n1(bx)}" y="${n1(by)}" width="${n1(bw)}" height="${n1(bh)}" rx="14" fill="#1b232b"/>`+wtxt(bx+20,by+30,'TRANSPONDEUR',13,'start',600)+wtxt(bx+bw-20,by+30,'ALT',13,'end',700);
      [...s[0]].forEach((d,i)=>{const x=bx+bw*.2+i*bw*.17;o+=`<rect x="${n1(x-bw*.065)}" y="${n1(by+bh*.32)}" width="${n1(bw*.13)}" height="${n1(bh*.5)}" rx="6" fill="#0e1419" stroke="#3a4651"/>`+wtxt(x,by+bh*.32+bh*.36,d,Math.min(48,bh*.35),'middle',700)});
      o+=T(w/2,by+bh+34,s[1],'text-anchor="middle" font-weight="700" font-size="18"')+T(w/2,by+bh+58,s[2],'text-anchor="middle" class="tk"');
      svgOut(c,o);c.note(`Affiche <b>${s[0]}</b> : ${s[1].toLowerCase()}.`,s[0]==='7000'?'':'warn')}
    else{const s=INT.find(x=>x[0]===S.se),cy=h*.45,ia=Math.sin(t*5)*16,phase=t%6;let ix=w*.32,iy=cy-40,ra=t>3?Math.sin(t*5)*14:0;
      if(S.se==='1'&&phase>3.5)ix-=(phase-3.5)*30;if(S.se==='2'){ix-=phase*40;iy-=phase*25}
      o+=`<rect width="${w}" height="${h}" fill="#bcd5ec"/>`+rearJet(ix,iy,S.se==='1'&&phase<3.5?ia:S.se==='2'?-35:0,'#4a5560')+rearProp(w*.62,cy+30,S.se==='1'?ra:S.se==='2'&&t>3?ra:0,'#f4f6f8');
      if((S.se==='1'||S.se==='3')&&Math.floor(t*3)%2)o+=C(ix-46,iy+4,5,'fill="#e0483e"')+C(ix+46,iy+4,5,'fill="#2fae5a"');
      if(S.se==='3')o+=L(ix-12,iy+6,ix-14,iy+22,'stroke="#4a5560" stroke-width="3"')+L(ix+12,iy+6,ix+14,iy+22,'stroke="#4a5560" stroke-width="3"')+C(ix,iy+8,5,'fill="#fff6b0"');
      o+=T(ix,iy-40,'intercepteur','text-anchor="middle" class="tk halo"')+T(w*.62,cy+80,'avion intercepté (toi)','text-anchor="middle" class="tk halo"');
      o+=T(16,h-48,`Signal : ${s[1]}`,'font-weight="600"')+T(16,h-24,`Ta réponse : ${s[3]}`,'font-weight="700" fill="#0b6e3a"');
      svgOut(c,o);c.note(`<b>Série ${s[0]}</b> : ${s[2]}. Réponse : ${s[3].toLowerCase()}. Appelle sur 121,5 MHz et affiche 7700.`,'warn')}
    c.figs([]);c.fx([['Message de détresse (dans l\'ordre)','MAYDAY ×3 · station appelée · indicatif · nature de la détresse · intentions · position · niveau · cap','urgence : PAN PAN ×3, même structure']])},
  tick(c,dt){if(c.S.m==='int'&&advance(c,dt,6))this.up(c)}
});
}

{ /* --- Règles de priorité --- */
const P={face:['Face à face','Les deux avions s\'écartent chacun vers leur droite.'],conv:['Routes convergentes','Celui qui voit l\'autre à sa droite lui cède le passage (priorité à droite) et passe derrière lui.'],dep:['Dépassement','L\'avion qui rattrape l\'autre s\'écarte vers la droite pour le dépasser.'],att:['À l\'atterrissage','L\'avion en finale ou en train d\'atterrir a la priorité ; entre deux avions en approche, le plus bas est prioritaire, sans couper la route de celui qui est déjà en finale.'],cat:['Entre catégories','Un avion à moteur cède le passage aux dirigeables, planeurs et ballons, et aux aéronefs qui remorquent.']};
reg({id:'priorites',grp:'regl',tab:'Priorités de passage',title:'Règles de priorité en vol',
  lead:'Choisis une situation : l\'animation montre qui a la priorité et comment l\'autre s\'écarte. Ces règles de l\'air de l\'OACI s\'appliquent au Maroc.',
  ctl:[{k:'s',t:'s',l:'Situation',v:'conv',o:Object.entries(P).map(([k,v])=>[k,v[0]])},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['Priorité à droite quand deux routes se croisent à peu près à la même altitude.','Face à face : chacun s\'écarte vers sa droite. On dépasse par la droite.','L\'avion en atterrissage est prioritaire ; un avion en urgence passe avant tous les autres.','Avoir la priorité n\'autorise pas à foncer : on surveille le ciel et on évite toujours la collision.'],
  foot:'D\'après les règles de l\'air de l\'OACI (Annexe 2), reprises par la réglementation marocaine.',
  init(c){c.st.t=0;c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const t=Math.min(c.st.t||0,7),k=t/7,cx=w/2,cy=h/2,R=Math.min(w,h)*.42;let o=fieldsBg(w,h,3,.55);
    const pl=(x,y,a,col,lab)=>planeIcon(x,y,a,1.5,col)+T(x,y+32,lab,'text-anchor="middle" class="halo tk" font-weight="600"');
    if(S.s==='face'){const d=R*(1-k*1.6),off=k>.3?(k-.3)*R*.5:0;o+=pl(cx-d,cy-off,90+(k>.3?20:0),'#2563eb','A')+pl(cx+d,cy+off,270+(k>.3?20:0),'#ff5a1f','B')}
    else if(S.s==='conv'){const a=pol(cx,cy,R*(1-k),270),b=pol(cx,cy,R*(1-k*.75),180);const dv=k>.4?(k-.4)*60:0;o+=pl(a[0],a[1]+(k>.4?(k-.4)*R*.2:0),90+dv,'#2563eb','A cède le passage')+pl(b[0],b[1],0,'#ff5a1f','B prioritaire (à droite de A)')}
    else if(S.s==='dep'){const yb=cy-R*.3,xb=cx-R+k*R*1.2,xa=cx-R*1.2+k*R*2,ya=yb+(k>.25&&k<.8?R*.3:k>=.8?R*.3*(1-(k-.8)*5):0);o+=pl(xb,yb,90,'#ff5a1f','B, plus lent')+pl(xa,ya,90+(k>.2&&k<.3?25:0),'#2563eb','A dépasse par la droite')}
    else if(S.s==='att'){o+=`<rect x="${n1(cx-R)}" y="${n1(cy+R*.55)}" width="${n1(2*R)}" height="16" fill="#4a5560"/>`;const ya=cy+R*.4-k*R*.1,xa=cx-R*1.1+k*R*1.4;o+=sideplane(xa,ya,-3,1.4,'#ff5a1f')+T(xa,ya-16,'en finale : prioritaire','text-anchor="middle" class="halo" font-weight="700"');
      const xb=cx-R*.9+k*R*.6,yb=cy-R*.2-(k>.35?(k-.35)*R*.4:0);o+=sideplane(xb,yb,k>.35?8:0,1.4,'#2563eb')+T(xb,yb-16,'remet les gaz / s\'écarte','text-anchor="middle" class="halo" font-weight="700"')}
    else{const items=[['Ballon','#e0483e'],['Planeur','#2fae5a'],['Dirigeable','#7c3aed'],['Remorqueur','#e08a00'],['Avion à moteur','#2563eb']];items.forEach((it,i)=>{const x=40+i*(w-80)/4,y=cy-20;o+=`<rect x="${n1(x-50)}" y="${n1(y-26)}" width="100" height="52" rx="10" fill="${it[1]}" fill-opacity=".18" stroke="${it[1]}"/>`+T(x,y+5,it[0],'text-anchor="middle" font-weight="700"');if(i<4)o+=T(x+(w-80)/8,y+50,'<','text-anchor="middle" font-size="26" font-weight="700" fill="var(--mut)"')});
      o+=T(cx,cy+70,'Priorité décroissante de gauche à droite (planeurs et ballons sont les moins manœuvrants)','text-anchor="middle" class="tk"')}
    svgOut(c,o);c.note(`<b>${P[S.s][0]}</b> · ${P[S.s][1]}`,'');c.figs([]);c.fx([])},
  tick(c,dt){if(advance(c,dt,8))this.up(c)}
});
}

{ /* --- Jour et nuit aéronautiques --- */
const CITY=[['Casablanca',33.57,-7.59],['Rabat',34.02,-6.84],['Tanger',35.77,-5.80],['Fès',34.03,-5.00],['Marrakech',31.63,-8.01],['Agadir',30.42,-9.60],['Ouarzazate',30.92,-6.91],['Laâyoune',27.15,-13.20],['Dakhla',23.68,-15.96]];
function sun(lat,lon,doy){const g=2*Math.PI/365*(doy-1),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
  d=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),
  ha=Math.acos(clamp(Math.cos(90.833*DEG)/(Math.cos(lat*DEG)*Math.cos(d))-Math.tan(lat*DEG)*Math.tan(d),-1,1))/DEG;return {sr:(720-4*(lon+ha)-eq)/60,ss:(720-4*(lon-ha)-eq)/60,noon:(720-4*lon-eq)/60,d}}
const MO=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'],ML=[31,28,31,30,31,30,31,31,30,31,30,31];
const ddate=n=>{let m=0;while(n>ML[m]){n-=ML[m];m++}return `${n} ${MO[m]}`};
const hh=x=>{const m=Math.round(((x%24)+24)%24*60);return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
reg({id:'jour',grp:'regl',tab:'Jour et nuit',title:'Jour aéronautique (HJ) et nuit (HN)',
  lead:'Le jour aéronautique commence 30 minutes avant le lever du soleil et finit 30 minutes après son coucher. Choisis une ville et une date : les heures sont en UTC, comme en aviation.',
  ctl:[{k:'ci',t:'s',l:'Ville',v:'0',o:CITY.map((x,i)=>[String(i),x[0]])},{k:'d',l:'Date',min:1,max:365,v:348,f:v=>ddate(v)}],
  stage:'<svg class="full"></svg>',
  ret:['HJ (jour) : de 30 minutes avant le lever à 30 minutes après le coucher du soleil ; HN (nuit) : le reste du temps.','En aviation, toutes les heures sont en UTC ; le guide indique que l\'heure légale du Maroc est UTC + 1.','Le vol de nuit demande une qualification et des équipements spécifiques : un élève PPL vole de jour.','Plus on va vers le sud et l\'ouest, plus le soleil se lève et se couche tard en heure UTC.'],
  foot:GVFR+' Heures calculées par une formule astronomique (précision de l\'ordre de la minute).',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const ci=CITY[+S.ci],s=sun(ci[1],ci[2],S.d),X=t=>30+t/24*(w-60),by=h*.72,top=h*.15,hjA=s.sr-.5,hjB=s.ss+.5;
    let o=`<rect x="${n1(X(0))}" y="${n1(top)}" width="${n1(X(24)-X(0))}" height="${n1(by-top)}" fill="#1b2a4a"/><rect x="${n1(X(hjA))}" y="${n1(top)}" width="${n1(X(hjB)-X(hjA))}" height="${n1(by-top)}" fill="#f6c15a" opacity=".35"/><rect x="${n1(X(s.sr))}" y="${n1(top)}" width="${n1(X(s.ss)-X(s.sr))}" height="${n1(by-top)}" fill="url(#g-sky)"/>`;
    const elev=Math.asin(Math.sin(ci[1]*DEG)*Math.sin(s.d)+Math.cos(ci[1]*DEG)*Math.cos(s.d))/DEG,pts=[];for(let t=s.sr;t<=s.ss;t+=.1){const f=(t-s.sr)/(s.ss-s.sr);pts.push([X(t),by-Math.sin(f*Math.PI)*(by-top)*.85*(elev/90+.2)])}
    o+=`<path d="${PL(pts)}" fill="none" stroke="#ffcc00" stroke-width="3"/>`;const nf=.5;o+=C(X(s.noon),by-Math.sin(nf*Math.PI)*(by-top)*.85*(elev/90+.2),14,'fill="#ffcc00"');
    for(let t=0;t<=24;t+=3)o+=L(X(t),by,X(t),by+6,'class="ax"')+T(X(t),by+22,String(t).padStart(2,'0')+' h','text-anchor="middle" class="tk"');
    o+=T(X(hjA),top-8,`début HJ ${hh(hjA)}`,'text-anchor="middle" font-weight="700" class="halo"')+T(X(hjB),top-8,`fin HJ ${hh(hjB)}`,'text-anchor="middle" font-weight="700" class="halo"')+T(X(1.5),top+22,'nuit (HN)','fill="#fff" font-weight="600"')+T(X(s.noon),by-12,'jour (HJ)','text-anchor="middle" font-weight="700"');
    o+=T(X(s.sr),by+44,`lever ${hh(s.sr)}`,'text-anchor="middle" class="tk halo"')+T(X(s.ss),by+44,`coucher ${hh(s.ss)}`,'text-anchor="middle" class="tk halo"');
    svgOut(c,o);c.note(`À ${ci[0]} le ${ddate(S.d)} : jour aéronautique de <b>${hh(hjA)}</b> à <b>${hh(hjB)}</b> UTC (de ${hh(hjA+1)} à ${hh(hjB+1)} en heure légale UTC + 1).`,'');
    c.figs([['Lever',hh(s.sr),'UTC'],['Coucher',hh(s.ss),'UTC'],['Début HJ',hh(hjA),'UTC',1],['Fin HJ',hh(hjB),'UTC',1],['Durée HJ',fr(hjB-hjA,1),'h'],['Midi solaire',hh(s.noon),'UTC']]);
    c.fx([['Jour aéronautique','HJ = lever − 30 min → coucher + 30 min',`${hh(s.sr)} − 0:30 → ${hh(s.ss)} + 0:30`]])}
});
}
