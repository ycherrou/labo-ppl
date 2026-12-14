/* ===== Navigation : compléments ===== */
{ /* --- Lire une carte aéronautique --- */
const FT2=[['ad_c','Aérodrome contrôlé','Cercle bleu avec la piste dessinée : aérodrome avec tour de contrôle et CTR. Clairance obligatoire.'],['ad_n','Aérodrome non contrôlé','Symbole magenta : pas de contrôle, auto-information sur la fréquence publiée.'],['vor','Balise VOR','Hexagone avec rose graduée : radiobalise VHF, on y lit son radial.'],['ndb','Balise NDB','Cercle pointillé : radiobalise MF, utilisée avec l\'ADF.'],['obs','Obstacle','Antenne ou pylône : le premier nombre est son altitude au sommet (ft au-dessus de la mer), le second, entre parenthèses, sa hauteur.'],['ctr','Limite de CTR','Trait pointillé bleu, avec la classe et les limites verticales.'],['zr','Zone réglementée','Limite hachurée rouge et indicatif (GMR…) : entrée soumise à autorisation.'],['pt','Point de report','Triangle : point où l\'on donne sa position au contrôle (N, S, E, O…).'],['ville','Ville','Surface jaune : agglomération, à survoler à la hauteur réglementaire.'],['route','Route et voie ferrée','Repères au sol faciles à suivre ; la voie ferrée est hachurée.'],['ligne','Ligne à haute tension','Danger à basse hauteur, pylônes peu visibles.'],['relief','Point coté','Altitude d\'un sommet en pieds ; la couleur de fond indique les tranches d\'altitude.'],['iso','Isogone','Ligne d\'égale déclinaison magnétique (ici 1° W).']];
reg({id:'carte',grp:'nav',tab:'Lire une carte',title:'Lire une carte aéronautique',
  lead:'Une carte imaginaire avec les symboles des cartes OACI. Clique sur un symbole pour l\'expliquer, et déplace les points A et B pour mesurer une route et une distance.',
  ctl:[{k:'f',t:'s',l:'Symbole expliqué',v:'ad_c',o:FT2.map(f=>[f[0],f[1]])}],
  stage:'<svg class="full"></svg>',bg:'drag',
  ret:['Route vraie : mesurée au rapporteur depuis le nord vrai (méridien) ; distance : à l\'échelle de la carte, ou sur les graduations des méridiens (1 minute de latitude = 1 NM).','Altitudes des obstacles et du relief en pieds au-dessus de la mer : on garde la marge réglementaire.','Le guide VFR marocain fournit en annexe des cartes OACI au 1/1 000 000 (Rabat, Marrakech, Laâyoune, Dakhla, Errachidia).','Prépare sur la carte : route, repères au sol, points tournants, altitudes de sécurité, fréquences, zones à éviter.'],
  foot:'Carte imaginaire à but pédagogique : ne l\'utilise jamais pour naviguer.',
  init(c){c.st.A=[.25,.72];c.st.B=[.78,.3];const svg=c.q('svg');let drag=null;
    const pos=e=>{const r=svg.getBoundingClientRect(),m=c.st.m;return [(e.clientX-r.left-m.ox)/m.s,(e.clientY-r.top-m.oy)/m.s]};
    svg.addEventListener('pointerdown',e=>{const f=e.target.closest('[data-f]');if(f){c.S.f=f.dataset.f;c.update();return}const p=pos(e);for(const k of ['A','B'])if(Math.hypot(p[0]-c.st[k][0],p[1]-c.st[k][1])<.06){drag=k;svg.setPointerCapture(e.pointerId)}});
    svg.addEventListener('pointermove',e=>{if(!drag)return;const p=pos(e);c.st[drag]=[clamp(p[0],0,1.6),clamp(p[1],0,1)];this.up(c)});svg.addEventListener('pointerup',()=>drag=null)},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const s=Math.min(w/1.6,h),ox=(w-1.6*s)/2,oy=(h-s)/2,P=(x,y)=>[ox+x*s,oy+y*s];c.st.m={s,ox,oy};const hi=k=>k===S.f?'stroke="#ff5a1f" stroke-width="3"':'';
    let o=`<rect x="${n1(ox)}" y="${n1(oy)}" width="${n1(1.6*s)}" height="${n1(s)}" fill="#eef3e2"/><path d="M${n1(P(1.1,0)[0])} ${n1(oy)}Q${n1(P(1.3,.3)[0])} ${n1(P(1.3,.3)[1])} ${n1(P(1.6,.45)[0])} ${n1(P(1.6,.45)[1])}L${n1(ox+1.6*s)} ${n1(oy)}Z" fill="#e2d6b8"/>`;
    o+=`<path d="M${n1(ox)} ${n1(P(0,.15)[1])}Q${n1(P(.3,.3)[0])} ${n1(P(.3,.3)[1])} ${n1(P(.2,1)[0])} ${n1(oy+s)}L${n1(ox)} ${n1(oy+s)}Z" fill="#a9cfe8"/>`;
    o+=`<g data-f="ville" style="cursor:pointer"><ellipse cx="${n1(P(.55,.62)[0])}" cy="${n1(P(.55,.62)[1])}" rx="${n1(.07*s)}" ry="${n1(.05*s)}" ${hi('ville')} fill="#f5d04a"/></g>`+T(...P(.55,.7),'Ville-Exemple','text-anchor="middle" font-size="13" font-weight="600"');
    o+=`<g data-f="route" style="cursor:pointer"><path d="${PL([P(.1,.95),P(.55,.62),P(1.0,.55),P(1.55,.2)])}" fill="none" stroke="#d62f2f" stroke-width="2.5" ${S.f==='route'?'stroke-width="5"':''}/><path d="${PL([P(.2,.1),P(.55,.62),P(.9,.95)])}" fill="none" stroke="#333" stroke-width="2" stroke-dasharray="8 4"/></g>`;
    o+=`<g data-f="ligne" style="cursor:pointer"><path d="${PL([P(.35,0),P(.75,1)])}" stroke="#7c3aed" stroke-width="${S.f==='ligne'?4:1.5}"/>`;for(let i=1;i<6;i++){const [x,y]=P(.35+.4*i/6,i/6);o+=`<path d="M${n1(x-5)} ${n1(y+5)}L${n1(x)} ${n1(y-6)}L${n1(x+5)} ${n1(y+5)}" fill="none" stroke="#7c3aed" stroke-width="1.5"/>`}o+='</g>';
    const [cx,cy]=P(.95,.6);o+=`<g data-f="ctr" style="cursor:pointer"><ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(.18*s)}" ry="${n1(.15*s)}" fill="#2563eb" fill-opacity=".05" stroke="#2563eb" stroke-dasharray="8 5" ${S.f==='ctr'?'stroke-width="4"':'stroke-width="2"'}/></g>`+T(cx,cy-.15*s+16,'CTR D · SFC-2000','text-anchor="middle" font-size="13" fill="#1d4ed8" font-weight="600"');
    o+=`<g data-f="ad_c" style="cursor:pointer">${C(cx,cy,14,`${hi('ad_c')} fill="#fff" stroke="#2563eb" stroke-width="3"`)}${L(cx-9,cy+6,cx+9,cy-6,'stroke="#2563eb" stroke-width="4"')}</g>`;
    const [nx,ny]=P(.3,.35);o+=`<g data-f="ad_n" style="cursor:pointer">${C(nx,ny,12,`${hi('ad_n')} fill="#fff" stroke="#b81f8c" stroke-width="3"`)}${L(nx-7,ny,nx+7,ny,'stroke="#b81f8c" stroke-width="4"')}</g>`+T(nx,ny+28,'Terrain B','text-anchor="middle" font-size="13"');
    const [vx,vy]=P(1.3,.75);o+=`<g data-f="vor" style="cursor:pointer">${C(vx,vy,.08*s,'fill="none" stroke="#2563eb" stroke-width="1"')}<path ${hi('vor')} d="M${n1(vx-8)} ${n1(vy-5)}L${n1(vx)} ${n1(vy-10)}L${n1(vx+8)} ${n1(vy-5)}L${n1(vx+8)} ${n1(vy+5)}L${n1(vx)} ${n1(vy+10)}L${n1(vx-8)} ${n1(vy+5)}Z" fill="#fff" stroke="#2563eb" stroke-width="2"/></g>`+T(vx,vy+.08*s+16,'VOR XYZ 113.0','text-anchor="middle" font-size="13" fill="#1d4ed8"');
    const [bx,by]=P(.75,.18);o+=`<g data-f="ndb" style="cursor:pointer">${C(bx,by,14,`${hi('ndb')} fill="none" stroke="#b81f8c" stroke-dasharray="2 3" stroke-width="2"`)}${C(bx,by,3,'fill="#b81f8c"')}</g>`+T(bx,by+28,'NDB AB 345','text-anchor="middle" font-size="13" fill="#b81f8c"');
    const [ob1,ob2]=P(.45,.45);o+=`<g data-f="obs" style="cursor:pointer"><path ${hi('obs')} d="M${n1(ob1-7)} ${n1(ob2+8)}L${n1(ob1)} ${n1(ob2-10)}L${n1(ob1+7)} ${n1(ob2+8)}" fill="none" stroke="#111" stroke-width="2"/>${C(ob1,ob2-10,2,'fill="#111"')}</g>`+T(ob1+10,ob2,'1 840 (520)','font-size="13"');
    const [zx,zy]=P(1.35,.2);o+=`<g data-f="zr" style="cursor:pointer"><rect x="${n1(zx-.1*s)}" y="${n1(zy-.08*s)}" width="${n1(.2*s)}" height="${n1(.16*s)}" fill="#d62f2f" fill-opacity=".08" stroke="#d62f2f" stroke-width="${S.f==='zr'?4:2}" stroke-dasharray="3 3"/></g>`+T(zx,zy+4,'GMR 99','text-anchor="middle" font-size="13" fill="#c62828" font-weight="700"');
    const [px,py]=P(.8,.78);o+=`<g data-f="pt" style="cursor:pointer"><path ${hi('pt')} d="M${n1(px)} ${n1(py-9)}L${n1(px+8)} ${n1(py+6)}L${n1(px-8)} ${n1(py+6)}Z" fill="#fff" stroke="#111" stroke-width="2"/></g>`+T(px+12,py+4,'S','font-size="13" font-weight="700"');
    const [rx,ry]=P(1.25,.12);o+=`<g data-f="relief" style="cursor:pointer">${C(rx,ry,3,'fill="#111"')}</g>`+T(rx+6,ry+4,'4 230',`font-size="13" font-weight="${S.f==='relief'?800:600}"`);
    o+=`<g data-f="iso" style="cursor:pointer"><path d="${PL([P(.05,0),P(.12,1)])}" stroke="#7c3aed" stroke-width="${S.f==='iso'?3:1.5}" stroke-dasharray="10 4 2 4"/></g>`+T(...P(.07,.06),'1° W','font-size="13" fill="#7c3aed"');
    const A=P(...c.st.A),B=P(...c.st.B),dx=c.st.B[0]-c.st.A[0],dy=c.st.B[1]-c.st.A[1],rv=w360(Math.atan2(dx,-dy)/DEG),dist=Math.hypot(dx,dy)*40;
    o+=L(A[0],A[1],B[0],B[1],'stroke="#ff5a1f" stroke-width="3"')+C(A[0],A[1],9,'fill="#ff5a1f" stroke="#fff" stroke-width="2"')+C(B[0],B[1],9,'fill="#ff5a1f" stroke="#fff" stroke-width="2"')+T(A[0]-14,A[1]+4,'A','text-anchor="end" font-weight="800"')+T(B[0]+14,B[1]+4,'B','font-weight="800"');
    o+=T((A[0]+B[0])/2+10,(A[1]+B[1])/2-10,`Rv ${hdg(rv)} · ${fr(dist,1)} NM`,'font-weight="700" class="halo"');
    o+=arr(ox+1.6*s-26,oy+60,ox+1.6*s-26,oy+16,'#111',2,8)+T(ox+1.6*s-26,oy+76,'Nv','text-anchor="middle" font-size="13" font-weight="700"')+L(ox+14,oy+s-14,ox+14+s/4,oy+s-14,'stroke="#111" stroke-width="3"')+T(ox+14,oy+s-22,'10 NM','font-size="13" font-weight="600"');
    svgOut(c,o);const F=FT2.find(f=>f[0]===S.f);c.note(`<b>${F[1]}</b> · ${F[2]}`,'');c.figs([['Route vraie A → B',hdg(rv),'',1],['Distance',fr(dist,1),'NM'],['À 100 kt',fr(dist/100*60),'min']]);c.fx([])}
});
}

{ /* --- Log de navigation --- */
const LEGS=[['Départ → Pont',45,18],['Pont → Village',110,22],['Village → Arrivée',200,15]];
reg({id:'lognav',grp:'nav',tab:'Log de navigation',title:'Préparer une navigation : le log',
  lead:'Une navigation imaginaire en trois branches. Règle la vitesse, le vent et la déclinaison : le log calcule le cap à afficher, la vitesse sol, le temps et le carburant de chaque branche.',
  ctl:[{k:'vp',l:'Vitesse propre',min:80,max:130,v:100,u:'kt'},{k:'wd',l:'Vent : direction',min:0,max:355,st:5,v:300,f:v=>hdg(v)},{k:'wv',l:'Vent : force',min:0,max:35,v:15,u:'kt'},{k:'dm',l:'Déclinaison',min:-5,max:5,st:.5,v:-1,f:v=>v===0?'0°':v>0?`${fr(v,1)}° E`:`${fr(-v,1)}° W`},{k:'cs',l:'Consommation',min:20,max:40,v:28,u:'L/h'},{k:'t',l:'Avancement',min:0,max:100,v:35,u:'%'}],
  stage:'<svg class="full"></svg>',
  ret:['Pour chaque branche : route vraie et distance sur la carte, puis dérive et vitesse sol avec le vent prévu, puis cap magnétique.','En vol, on compare l\'heure réelle à l\'heure estimée à chaque point : l\'écart révèle un vent différent de la prévision.','Repères au sol : choisis-les gros, uniques et faciles à reconnaître (fleuve, autoroute, barrage, ville).','Le total du carburant se compare à l\'onglet Carburant et réserves.'],
  foot:'Navigation imaginaire, distances et routes fictives.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const R=LEGS.map(([n,rv,d])=>{const th=w180(S.wd-rv),sx=S.wv*Math.sin(th*DEG)/S.vp,X=Math.asin(clamp(sx,-1,1))/DEG,Cv=w360(rv+X),Vs=S.vp*Math.cos(X*DEG)-S.wv*Math.cos(th*DEG),t=d/Vs*60;return {n,rv,d,X,Cv,Cm:w360(Cv-S.dm),Vs,t,f:t/60*S.cs}});
    const tot=R.reduce((a,r)=>a+r.t,0),fuel=R.reduce((a,r)=>a+r.f,0);let pts=[[0,0]];R.forEach(r=>{const p=pts[pts.length-1];pts.push([p[0]+r.d*Math.sin(r.rv*DEG),p[1]+r.d*Math.cos(r.rv*DEG)])});
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys),sc=Math.min((w-100)/(mxx-mnx||1),(h-100)/(mxy-mny||1)),P=p=>[50+(p[0]-mnx)*sc,h-50-(p[1]-mny)*sc];
    let o=`<path d="${PL(pts.map(P))}" fill="none" stroke="var(--skyi)" stroke-width="3"/>`;pts.forEach((p,i)=>{const [x,y]=P(p);o+=C(x,y,7,'fill="var(--bg)" stroke="var(--ink)" stroke-width="2"')+T(x+10,y-8,['Départ','Pont','Village','Arrivée'][i],'font-weight="700" class="halo"')});
    R.forEach((r,i)=>{const [x1,y1]=P(pts[i]),[x2,y2]=P(pts[i+1]);o+=T((x1+x2)/2+8,(y1+y2)/2+18,`Cm ${hdg(r.Cm)} · ${fr(r.t)} min`,'class="tk halo"')});
    let tt=S.t/100*tot,i=0;while(i<R.length-1&&tt>R[i].t){tt-=R[i].t;i++}const f=clamp(tt/R[i].t,0,1),a=pts[i],b=pts[i+1],cur=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],[cx,cy]=P(cur);o+=planeIcon(cx,cy,R[i].Cv,1.1,'#ff5a1f');
    o+=arr(w-50,40,...pol(w-50,40,-30,S.wd),'#d63a2f',3,10)+T(w-50,84,`vent ${hdg(S.wd)} / ${S.wv} kt`,'text-anchor="middle" class="tk halo"');
    svgOut(c,o);c.note(`Temps total ${fr(tot)} min, carburant consommé ${fr(fuel)} L. Avion sur la branche « ${R[i].n} ».`,'');
    c.figs([['Temps total',fr(tot),'min',1],['Carburant',fr(fuel),'L'],['Distance',fr(R.reduce((a,r)=>a+r.d,0)),'NM']]);
    c.extra(`<table><thead><tr><th>Branche</th><th>Cm</th><th>NM</th><th>Vs</th><th>min</th></tr></thead><tbody>${R.map((r,j)=>`<tr${j===i?' class="cur"':''}><td>${r.n}</td><td>${hdg(r.Cm)}</td><td>${r.d}</td><td>${fr(r.Vs)}</td><td>${fr(r.t)}</td></tr>`).join('')}</tbody></table>`);
    c.fx([['Pour chaque branche','Rv → dérive X → Cv → déclinaison → Cm','Vs = Vp·cos X − vent·cos(angle au vent)'],['Temps et carburant','t = D / Vs × 60 ; carburant = t × consommation',`total ${fr(tot)} min × ${S.cs} L/h = ${fr(fuel)} L`]])}
});
}

{ /* --- Règle du 1 sur 60 --- */
reg({id:'un60',grp:'nav',tab:'Règle du 1 sur 60',title:'Écart de route et règle du 1 sur 60',
  lead:'À 60 NM, un écart de 1 NM correspond à 1°. Tu constates un écart sur un repère : la règle donne l\'erreur de cap et la correction pour rejoindre la destination.',
  ctl:[{k:'d1',l:'Distance parcourue depuis le départ',min:5,max:60,v:20,u:'NM'},{k:'e',l:'Écart constaté (+ à droite)',min:-6,max:6,st:.5,v:2,f:v=>v===0?'sur la route':`${fr(Math.abs(v),1)} NM à ${v>0?'droite':'gauche'}`},{k:'d2',l:'Distance restante',min:5,max:60,v:30,u:'NM'}],
  stage:'<svg class="full"></svg>',
  ret:['Erreur de cap = 60 × écart / distance parcourue.','Angle de convergence = 60 × écart / distance restante.','Pour rejoindre directement la destination, on corrige de la somme des deux angles, du côté opposé à l\'écart.','Méthode rapide et fiable en vol, sans calculatrice ; elle vaut pour les petits angles (moins d\'une vingtaine de degrés).'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const tot=S.d1+S.d2,sc=(w-100)/tot,ys=Math.min(14,(h*.35)/Math.max(1,Math.abs(S.e))),A=[50,h/2],B=[50+tot*sc,h/2],Pp=[50+S.d1*sc,h/2-S.e*ys],e1=60*S.e/S.d1,e2=60*S.e/S.d2,corr=e1+e2;
    let o=L(...A,...B,'stroke="var(--mut)" stroke-width="2" stroke-dasharray="8 5"')+L(...A,...Pp,'stroke="#d63a2f" stroke-width="3"')+L(...Pp,...B,'stroke="#0b9a87" stroke-width="3"')+L(Pp[0],h/2,...Pp,'stroke="var(--ink)" stroke-dasharray="3 3"');
    o+=C(...A,8,'fill="var(--ink)"')+C(...B,8,'fill="var(--ink)"')+T(A[0],A[1]+26,'Départ','text-anchor="middle" font-weight="700"')+T(B[0],B[1]+26,'Destination','text-anchor="end" font-weight="700"')+planeIcon(...Pp,90-Math.atan2(-(Pp[1]-A[1]),Pp[0]-A[0])/DEG+0,1.1,'#ff5a1f');
    o+=T(Pp[0]+8,(h/2+Pp[1])/2,`écart ${fr(Math.abs(S.e),1)} NM`,'class="halo" font-weight="600"')+T((A[0]+Pp[0])/2,Pp[1]+(S.e>0?-18:28),`erreur ${fr(Math.abs(e1),1)}°`,'text-anchor="middle" class="halo" fill="#c62828" font-weight="700"')+T((Pp[0]+B[0])/2,Pp[1]+(S.e>0?-18:28),`convergence ${fr(Math.abs(e2),1)}°`,'text-anchor="middle" class="halo" fill="#0b9a87" font-weight="700"');
    svgOut(c,o);c.note(S.e===0?'Sur la route : aucune correction.':`Corrige de ${fr(Math.abs(corr),1)}° vers la ${S.e>0?'gauche':'droite'} pour rejoindre directement la destination (et de ${fr(Math.abs(e1),1)}° pour suivre ensuite une route parallèle).`,'');
    c.figs([['Erreur de cap',fr(Math.abs(e1),1),'°'],['Convergence',fr(Math.abs(e2),1),'°'],['Correction',fr(Math.abs(corr),1),'°',1]]);
    c.fx([['Erreur de cap','60 × écart / distance parcourue',`60 × ${fr(Math.abs(S.e),1)} / ${S.d1} = ${fr(Math.abs(e1),1)}°`],['Convergence','60 × écart / distance restante',`60 × ${fr(Math.abs(S.e),1)} / ${S.d2} = ${fr(Math.abs(e2),1)}°`]])}
});
}

{ /* --- ADF et NDB --- */
reg({id:'adf',grp:'nav',tab:'ADF et NDB',title:'ADF : gisement, QDM et QDR',
  lead:'L\'aiguille de l\'ADF pointe vers la balise NDB. Sur un cadran fixe, elle donne le gisement ; on en déduit le QDM en ajoutant le cap. Glisse l\'avion sur la carte.',
  ctl:[{k:'hd',l:'Cap magnétique',min:0,max:359,v:30,f:v=>hdg(v)},{k:'rmi',t:'c',l:'Cadran mobile (RMI) : l\'aiguille indique directement le QDM',v:false}],
  stage:'<svg class="full"></svg>',bg:'drag',
  ret:['Gisement : angle entre l\'axe de l\'avion et la direction de la balise, compté dans le sens horaire depuis le nez.','QDM (route magnétique pour rejoindre la balise) = cap magnétique + gisement.','QDR (radial, en s\'éloignant) = QDM ± 180°.','Pour rejoindre la balise sans vent : virer jusqu\'à gisement zéro. Avec du vent, on corrige de la dérive.'],
  init(c){c.st.ax=-10;c.st.ay=-12;const svg=c.q('svg');let d=0;const mv=e=>{const m=c.st.m;if(!m)return;const r=svg.getBoundingClientRect();c.st.ax=(e.clientX-r.left-m.mx)/m.sc;c.st.ay=-(e.clientY-r.top-m.my)/m.sc;this.up(c)};
    svg.addEventListener('pointerdown',e=>{d=1;svg.setPointerCapture(e.pointerId);mv(e)});svg.addEventListener('pointermove',e=>{if(d)mv(e)});svg.addEventListener('pointerup',()=>d=0)},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const nar=w<560,mx=nar?w/2:w*.4,my=nar?h*.38:h/2,sc=Math.min(nar?w:w*.75,nar?h*.7:h)/2/22;c.st.m={mx,my,sc};
    const qdm=w360(Math.atan2(-c.st.ax,-c.st.ay)/DEG),gis=w360(qdm-S.hd),qdr=w360(qdm+180),[px,py]=[mx+c.st.ax*sc,my-c.st.ay*sc];
    let o=rose(mx,my,20*sc,0,{fill:'var(--bg)'})+C(mx,my,14,'fill="none" stroke="#b81f8c" stroke-dasharray="2 3" stroke-width="2"')+C(mx,my,3,'fill="#b81f8c"')+T(mx+18,my-10,'NDB','fill="#b81f8c" font-weight="700"');
    o+=L(px,py,mx,my,'stroke="#b81f8c" stroke-dasharray="4 4"')+planeIcon(px,py,S.hd,1.1,'var(--skyi)');
    const r2=nar?62:80,cx=w-r2-16,cy=h-r2-16,card=S.rmi?-S.hd:0;o+=dial(cx,cy,r2);for(let a=0;a<360;a+=30){const [tx,ty]=pol(cx,cy,r2-20,a+card);o+=wtxt(tx,ty+5,{0:'N',90:'E',180:'S',270:'O'}[a]&&S.rmi?{0:'N',90:'E',180:'S',270:'O'}[a]:a/10,12,'middle',600);const [x1,y1]=pol(cx,cy,r2-2,a+card),[x2,y2]=pol(cx,cy,r2-9,a+card);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="2"')}
    o+=needle(cx,cy,r2*.8,gis,'#ffcc00',4)+`<path d="M${n1(cx)} ${n1(cy-r2+2)}l-6 -9h12Z" fill="#ff5a1f"/>`+T(cx,cy-r2-16,S.rmi?'RMI':'ADF (cadran fixe)','text-anchor="middle" font-weight="700" class="halo"');
    svgOut(c,o);c.note(S.rmi?`L'aiguille indique le QDM : ${hdg(qdm)}.`:`Gisement ${hdg(gis)} ; QDM = ${hdg(S.hd)} + ${hdg(gis)} = ${hdg(qdm)}.`,'');
    c.figs([['Gisement',hdg(gis),''],['QDM',hdg(qdm),'',1],['QDR',hdg(qdr),'']]);c.fx([['QDM','QDM = cap magnétique + gisement',`${hdg(S.hd)} + ${hdg(gis)} = <b>${hdg(qdm)}</b>`],['QDR','QDR = QDM ± 180°',hdg(qdr)]])}
});
}
