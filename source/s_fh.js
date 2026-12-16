/* ===== Facteurs humains ===== */
{ /* --- Hypoxie --- */
const SP=[[0,98],[5000,95],[8000,93],[10000,90],[12500,87],[15000,82],[18000,75],[20000,70],[25000,60]],TUC=[[18000,'20 à 30 min'],[22000,'5 à 10 min'],[25000,'3 à 5 min'],[30000,'1 à 2 min'],[35000,'30 à 60 s']];
const spo=z=>{for(let i=1;i<SP.length;i++)if(z<=SP[i][0]){const [a,b]=SP[i-1],[c2,d]=SP[i];return b+(d-b)*(z-a)/(c2-a)}return 60};
reg({id:'hypoxie',grp:'fh',tab:'Hypoxie',title:'Hypoxie : le manque d\'oxygène en altitude',
  lead:'L\'air contient toujours 21 % d\'oxygène, mais sa pression baisse avec l\'altitude : le sang se charge moins bien en oxygène, sans que l\'on s\'en rende compte.',
  ctl:[{k:'z',l:'Altitude',min:0,max:25000,st:500,v:12000,u:'ft'}],
  stage:'<svg class="full"></svg>',
  ret:['L\'hypoxie est insidieuse : euphorie, excès de confiance, erreurs de jugement arrivent avant la gêne.','La vision de nuit se dégrade dès quelques milliers de pieds ; le tabac, la fatigue et l\'alcool aggravent l\'hypoxie.','Le guide VFR marocain impose à l\'équipage de disposer d\'oxygène au-dessus du FL125.','Au moindre doute : redescendre. Le temps de conscience utile se réduit très vite au-dessus du FL200.'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const s=spo(S.z),p=pISA(S.z),po2=.2095*p,k=clamp((98-s)/38,0,1);
    let o=`<defs><radialGradient id="hx"><stop offset="${n1(1-k*.55)}" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${n1(.2+k*.75)}"/></radialGradient></defs><rect width="${w}" height="${n1(h*.62)}" fill="#7fb0e0"/><rect y="${n1(h*.62)}" width="${w}" height="${n1(h*.38)}" fill="url(#g-grass)"/>`;
    o+=cloud(w*.3,h*.3,180,40)+cloud(w*.72,h*.22,140,34)+`<rect width="${w}" height="${h}" fill="#808080" opacity="${n1(k*.5)}"/><rect width="${w}" height="${h}" fill="url(#hx)"/>`;
    const sy=[['Aucun symptôme',0],['Vision de nuit dégradée',5000],['Fatigue, maux de tête, euphorie',10000],['Erreurs de jugement, lenteur',12500],['Cyanose, confusion, vision en tunnel',15000],['Perte de conscience imminente',20000]];
    sy.forEach(([t,z0],i)=>{const on=S.z>=z0;o+=T(20,30+i*24,(on?'● ':'○ ')+t,`font-weight="${on?700:400}" fill="${on?'#fff':'rgba(255,255,255,.5)'}" font-size="15"`)});
    svgOut(c,o);const tuc=TUC.slice().reverse().find(t=>S.z>=t[0]);
    c.note(S.z>12500?`Au-dessus du FL125 : oxygène obligatoire pour l'équipage selon le guide VFR. Saturation estimée ${fr(s)} %.`:`Saturation en oxygène estimée : ${fr(s)} %.`,S.z>12500?'bad':S.z>=10000?'warn':'');
    c.figs([['Pression',fr(p),'hPa'],['Pression d\'O₂',fr(po2),'hPa'],['Saturation ≈',fr(s),'%',1],['Conscience utile',tuc?tuc[1]:'—','']]);
    c.fx([['Pression partielle d\'oxygène','pO₂ = 21 % × pression',`0,21 × ${fr(p)} = ${fr(po2)} hPa (212 hPa au niveau de la mer)`],['Temps de conscience utile','valeurs moyennes au repos','FL180 : 20 à 30 min · FL250 : 3 à 5 min · FL300 : 1 à 2 min']])}
});
}

{ /* --- Oreille interne et désorientation --- */
reg({id:'oreille',grp:'fh',tab:'Oreille interne',title:'Oreille interne et désorientation',
  lead:'Les canaux semi-circulaires ne sentent que les changements de rotation. Dans un virage prolongé sans repère extérieur, la sensation s\'efface ; à la sortie, on croit tourner dans l\'autre sens.',
  ctl:[{k:'ts',l:'Moment',min:0,max:45,st:.5,v:0,f:v=>fr(v)+' s'},{t:'b',b:[['Lecture / pause',c=>{c.st.play=!c.st.play}],['Recommencer',c=>{c.S.ts=0;c.st.play=!RM}]]}],
  stage:'<svg class="full"></svg>',
  ret:['L\'oreille interne détecte les accélérations de rotation, pas une rotation constante : au bout de 10 à 20 s de virage régulier, on ne sent plus que l\'on tourne.','Sortie de virage : sensation de virer en sens inverse ; le pilote réincline sans le savoir, l\'avion part en spirale.','En nuages ou de nuit sans horizon, on fait confiance aux instruments, jamais aux sensations.','Pour un pilote VFR, la meilleure parade reste d\'éviter d\'entrer dans les nuages.'],
  init(c){c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const t=S.ts,real=tt=>tt<5?0:tt<25?3:tt<26?3*(26-tt):0,tau=8;
    const perc=tt=>{let p=0,last=0;for(let x=0;x<=tt;x+=.25){const r=real(x);p+=(r-last);last=r;p-=p*.25/tau}return p};
    const F=frame(60,30,w-90,h*.48,[0,45],[-3.5,3.5],[0,10,20,30,40],[-3,0,3],'temps (s)','rotation (°/s)',v=>fr(v),v=>fr(v));let o=F.o;
    const rs=[],ps=[];for(let x=0;x<=45;x+=.5){rs.push([F.X(x),F.Y(real(x))]);ps.push([F.X(x),F.Y(perc(x))])}
    o+=`<path d="${PL(rs)}" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="${PL(ps)}" fill="none" stroke="#ff5a1f" stroke-width="3" stroke-dasharray="7 4"/>`+L(F.X(t),30,F.X(t),30+h*.48,'stroke="var(--skyi)" stroke-width="2"');
    o+=T(F.X(14),F.Y(3)-8,'rotation réelle','class="halo" font-weight="700"')+T(F.X(30),F.Y(-1.4)+18,'ce que ressent le pilote','class="halo" fill="#c2410c" font-weight="700"');
    const cx=w*.28,cy=h*.8,R=Math.min(w*.1,h*.12),cup=clamp(-perc(t)*8,-30,30);o+=C(cx,cy,R,'fill="none" stroke="#9fd0ff" stroke-width="14"')+`<g transform="rotate(${n1(cup)} ${n1(cx)} ${n1(cy+R)})"><path d="M${n1(cx)} ${n1(cy+R-12)}L${n1(cx)} ${n1(cy+R+12)}" stroke="#2563eb" stroke-width="6"/></g>`+T(cx,cy-R-14,'canal semi-circulaire et cupule','text-anchor="middle" class="tk halo"');
    o+=planeIcon(w*.68,cy,real(t)>0?20:0,1.6,'var(--skyi)')+T(w*.68,cy+40,real(t)>0?'l\'avion vire':'l\'avion vole droit','text-anchor="middle" class="tk halo"');
    svgOut(c,o);const ph=t<5?['Vol rectiligne','Pas de rotation, pas de sensation.','']:t<12?['Mise en virage','Le liquide en retard fait pencher la cupule : on sent la rotation.','']:t<25?['Virage stabilisé','Le liquide rattrape le canal : la sensation disparaît alors que l\'avion tourne toujours.','warn']:t<34?['Sortie de virage','Le liquide continue sur sa lancée : on croit tourner en sens inverse.','bad']:['Retour au calme','La fausse sensation s\'efface en quelques secondes.',''];
    c.note(`<b>${ph[0]}</b> · ${ph[1]}`,ph[2]);c.figs([['Rotation réelle',fr(real(t),1),'°/s'],['Sensation',fr(perc(t),1),'°/s',1]]);c.fx([])},
  tick(c,dt){if(c.st.play&&!RM){c.S.ts=Math.min(45,c.S.ts+dt);if(c.S.ts>=45)c.st.play=false;c.acc=(c.acc||0)+dt;if(c.acc>.12){c.acc=0;c.update()}}}
});
}

{ /* --- Illusions visuelles en approche --- */
const CASES={norm:['Piste habituelle',30,0,'Référence : piste de 30 m de large, horizontale.'],up:['Piste en montée',30,2,'La piste paraît plus longue : on se croit trop haut et on descend sous le plan.'],down:['Piste en descente',30,-2,'La piste paraît plus courte : on se croit trop bas et on arrive trop haut.'],narrow:['Piste étroite',18,0,'Une piste plus étroite donne l\'impression d\'être trop haut : risque d\'approche basse.'],wide:['Piste large',45,0,'Une piste plus large donne l\'impression d\'être trop bas : risque d\'approche haute.']};
function rw(cx,cy,f,W,sl,d,hh){const L0=900,pts=[[0,-W/2],[0,W/2],[L0,W/2],[L0,-W/2]].map(([x,z])=>{const X=d+x,Yh=hh-x*sl/100;return [cx+f*z/X,cy+f*Yh/X]});return pts}
reg({id:'illusions',grp:'fh',tab:'Illusions visuelles',title:'Illusions visuelles en approche',
  lead:'Le cerveau juge la hauteur d\'après la forme de la piste. Sur une piste différente de celle dont on a l\'habitude, l\'image trompe : compare les deux vues, prises au même point d\'un plan de 3°.',
  ctl:[{k:'c',t:'s',l:'Situation',v:'up',o:Object.entries(CASES).filter(([k])=>k!=='norm').map(([k,v])=>[k,v[0]])},{k:'d',l:'Distance du seuil',min:.4,max:2,st:.1,v:.8,u:'NM',d:1}],
  stage:'<svg class="full"></svg>',
  ret:['Piste en montée ou étroite : on se croit trop haut, on descend trop bas.','Piste en descente ou large : on se croit trop bas, on arrive trop haut.','Parade : PAPI ou VASI quand il y en a, et contrôle de la hauteur par rapport à la distance (environ 300 ft par NM).','De nuit, sur une approche sans éclairage au sol (« trou noir »), on a tendance à descendre trop bas.'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const d=S.d*1852,hh=d*Math.tan(3*DEG),cw=w/2,f=Math.min(cw,h)*9,K=CASES[S.c];let o='';
    for(const [i,k] of [[0,CASES.norm],[1,K]]){const cx=cw*i+cw/2,cy=h*.3,p=rw(cx,cy,f,k[1],k[2],d,hh);o+=`<rect x="${n1(cw*i)}" y="0" width="${n1(cw)}" height="${n1(cy)}" fill="url(#g-sky)"/><rect x="${n1(cw*i)}" y="${n1(cy)}" width="${n1(cw)}" height="${n1(h-cy)}" fill="url(#g-grass)"/><path d="${PL(p)}Z" fill="url(#g-runway)" stroke="#f3f3f3" stroke-width="1.5"/>`+(()=>{const lp=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],m0=lp(p[0],p[1],.5),m1=lp(p[3],p[2],.5);let r=`<path d="M${n1(m0[0])} ${n1(m0[1])}L${n1(m1[0])} ${n1(m1[1])}" stroke="#fff" stroke-width="1.4" stroke-dasharray="10 8"/>`;for(let i=0;i<8;i++){if(i===3||i===4)continue;const a0=lp(p[0],p[1],(i+.5)/8),a1=lp(lp(p[0],p[3],.06),lp(p[1],p[2],.06),(i+.5)/8);r+=`<path d="M${n1(a0[0])} ${n1(a0[1])}L${n1(a1[0])} ${n1(a1[1])}" stroke="#fff" stroke-width="2.2"/>`}return r})()+T(cx,h-20,k[0],'text-anchor="middle" font-weight="700" fill="#14240c"')}
    o+=L(cw,0,cw,h,'stroke="var(--bg)" stroke-width="4"');svgOut(c,o);c.note(`<b>${K[0]}</b> · ${K[3]}`,'warn');c.figs([['Hauteur réelle',fr(hh/FT),'ft'],['Sur le plan de 3°','oui','']]);c.fx([['Repère de hauteur','≈ 300 ft par NM du seuil',`à ${fr(S.d,1)} NM : ${fr(S.d*300)} ft`]])}
});
}

{ /* --- Voir et éviter --- */
reg({id:'collision',grp:'fh',tab:'Voir et éviter',title:'Voir et éviter : la route de collision',
  lead:'Un avion en route de collision ne bouge pas sur le pare-brise : il grossit seulement, et très tard. Règle la vitesse de rapprochement pour voir le temps qu\'il te reste.',
  ctl:[{k:'vr',l:'Vitesse de rapprochement',min:60,max:400,st:10,v:220,u:'kt'},{k:'d',l:'Distance de l\'autre avion',min:.2,max:5,st:.1,v:2,u:'NM',d:1},{t:'b',b:[['Lecture / pause',c=>{c.st.play=!c.st.play}],['Recommencer',c=>{c.S.d=2;c.st.play=!RM}]]}],
  stage:'<svg class="full"></svg>',
  ret:['Un point qui reste immobile sur le pare-brise et grossit : route de collision. Il faut manœuvrer tout de suite.','Il faut environ 12,5 secondes pour voir un avion, comprendre, décider et que l\'avion réagisse.','Balayage efficace : secteurs d\'environ 10°, en s\'arrêtant une seconde sur chacun ; l\'œil ne détecte pas un objet pendant qu\'il bouge.','Montants, ailes, soleil et nez haut en montée masquent des secteurs : bouge la tête, fais des virages de dégagement.'],
  init(c){c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const tc=S.d/S.vr*3600,cx=w/2,cy=h*.42,sz=clamp(22/S.d,4,200);
    let o=`<rect width="${w}" height="${n1(h*.55)}" fill="url(#g-sky)"/><rect y="${n1(h*.55)}" width="${w}" height="${n1(h*.45)}" fill="url(#g-grass)"/>${fieldsBg(w,h*.45,5,.9,0,h*.55)}<path d="M0 0L${n1(w*.12)} ${h}M${w} 0L${n1(w*.88)} ${h}" stroke="#2a3138" stroke-width="${n1(w*.06)}"/><rect x="0" y="${n1(h*.82)}" width="${w}" height="${n1(h*.18)}" fill="#2a3138"/><rect x="0" y="${n1(h*.82)}" width="${w}" height="6" fill="#3d464f"/>`;
    o+=acFront(cx+w*.12,cy,2*sz/112,{noshadow:sz<20});
    o+=T(cx,h*.9,`Temps avant collision : ${fr(tc)} s`,`text-anchor="middle" font-weight="700" font-size="20" fill="${tc<12.5?'#ff7070':'#fff'}"`);svgOut(c,o);
    c.note(tc<12.5?`Moins de 12,5 s : il est probablement trop tard pour voir, décider et réagir.`:`Il reste ${fr(tc)} s : le temps de voir et d'éviter, à condition de regarder dehors.`,tc<12.5?'bad':'warn');
    c.figs([['Distance',fr(S.d,1),'NM'],['Rapprochement',S.vr,'kt'],['Temps',fr(tc),'s',1]]);c.fx([['Temps avant collision','t = distance / vitesse de rapprochement',`${fr(S.d,1)} NM / ${S.vr} kt × 3 600 = ${fr(tc)} s`]])},
  tick(c,dt){if(c.st.play&&!RM){c.S.d=Math.max(.2,c.S.d-c.S.vr/3600*dt);if(c.S.d<=.2)c.st.play=false;c.acc=(c.acc||0)+dt;if(c.acc>.1){c.acc=0;c.update()}}}
});
}
