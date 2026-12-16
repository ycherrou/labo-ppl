/* ===== Mécanique du vol : compléments ===== */
{ /* --- Forces en vol (3D) --- */
const AC={S:16.2,CD0:.036,k:.06,CLa:.09,a0:-3,CLmax:1.6,T0:2400,cT:.335,Vno:127,Vne:160};
const CAT={normale:[3.8,-1.52],utilitaire:[4.4,-1.76],acrobatique:[6,-3]};
const COL={L:'#2563eb',P:'#d63a2f',T:'#0b9a87',X:'#e08a00',R:'#b81f8c'};
const drag=(qS,cl)=>qS*(AC.CD0+AC.k*cl*cl),Tav=V=>Math.max(0,AC.T0-AC.cT*(V*KT)**2),vst=m=>Math.sqrt(2*m*G/(RHO0*AC.S*AC.CLmax))/KT;
function steady(V,m,phi,T){const v=V*KT,W=m*G,qS=.5*RHO0*v*v*AC.S;let gam=0,L,CL,D;for(let i=0;i<16;i++){L=W*Math.cos(gam)/Math.cos(phi);CL=L/qS;D=drag(qS,CL);gam=Math.asin(clamp((T-D)/W,-.7,.7))}L=W*Math.cos(gam)/Math.cos(phi);CL=L/qS;D=drag(qS,CL);return {gam,L,CL,D}}
function solve(S){const md=S.mode,v=S.V*KT,W=S.m*G,qS=.5*RHO0*v*v*AC.S,phi=md==='virage'||md==='libre'?S.phi*DEG:0,Ta=Tav(S.V);let gam=0,L,CL,D,T,n,auto=false;
  if(md==='ressource'){n=1+v*v/(G*S.R);L=n*W;CL=L/qS;D=drag(qS,CL);T=D}
  else{if(md==='montee'||md==='descente'){auto=true;T=md==='montee'?Ta:0;({gam,L,CL,D}=steady(S.V,S.m,phi,T))}else{gam=(md==='libre'?S.gl:0)*DEG;L=W*Math.cos(gam)/Math.cos(phi);CL=L/qS;D=drag(qS,CL);T=D+W*Math.sin(gam)}n=L/W}
  const Vs=vst(S.m),[nmax]=CAT[S.cat];
  return {md,v,W,qS,phi,gam,L,CL,D,T,n,auto,Ta,Vs,nmax,Va:Vs*Math.sqrt(nmax),Vsn:n>0?Vs*Math.sqrt(n):NaN,alpha:CL/AC.CLa+AC.a0,stall:CL>AC.CLmax,
    R:phi>0?v*v*Math.cos(gam)/(G*Math.tan(phi)):md==='ressource'?S.R:Infinity,om:phi>0?G*Math.tan(phi)/v:0,Vz:v*Math.sin(gam)*FPM,f:L/D,
    Fc:md==='ressource'?(n-1)*W:W*Math.cos(gam)*Math.tan(phi),noPow:md!=='ressource'&&T>Ta*1.002,negT:T<-W*.002}}
const CAMS={cote:{tt:Math.PI/2,tp:1.5,tr:38},arr:{tt:Math.PI+.28,tp:1.42,tr:38},q:{tt:-2.55,tp:1.18,tr:36}},MC={palier:'cote',virage:'arr',montee:'cote',descente:'cote',ressource:'cote',libre:'q'};
const HEAD={palier:r=>`En palier, Rz = P et T = Rx : la résultante est nulle`,virage:r=>`À ${fr(r.phi/DEG)}° d'inclinaison, la portance vaut ${fr(r.n,2)} fois le poids`,montee:r=>r.gam>0?`En montée plein gaz à ${fr(r.gam/DEG,1)}°, la portance vaut P·cos γ et la traction porte une partie du poids`:'À cette vitesse, même plein gaz, l\'avion ne monte pas',descente:r=>`En plané à ${fr(-r.gam/DEG,1)}°, c'est le poids qui « tire » l'avion`,ressource:r=>`En ressource, n = ${fr(r.n,2)} : la portance fournit aussi la force centripète`,libre:r=>`Virage en montée : n = cos γ / cos φ = ${fr(r.n,2)}`};
reg({id:'forces',o:1,grp:'vol',tab:'Forces en vol',title:'Forces en vol et facteur de charge',
  lead:'Portance, poids, traction, traînée et résultante en 3D, avec le facteur de charge calculé en direct. Choisis la phase de vol ; glisse pour tourner la vue.',
  ctl:[{k:'mode',t:'s',l:'Phase de vol',v:'virage',o:[['palier','Palier'],['virage','Virage en palier'],['montee','Montée plein gaz'],['descente','Descente en plané'],['ressource','Ressource (sortie de piqué)'],['libre','Virage en montée']],on:c=>{if(c.cs)Object.assign(c.cs,CAMS[MC[c.S.mode]])}},
    {k:'V',l:'Vitesse',min:45,max:170,v:100,u:'kt'},{k:'m',l:'Masse',min:650,max:1100,st:10,v:1000,u:'kg'},{k:'phi',l:'Inclinaison',min:0,max:80,v:45,u:'°',when:S=>S.mode==='virage'||S.mode==='libre'},
    {t:'b',b:[['30°',c=>{c.S.phi=30}],['45°',c=>{c.S.phi=45}],['60°',c=>{c.S.phi=60}],['Taux standard',c=>{c.S.phi=Math.round(Math.atan(c.S.V*KT*3*DEG/G)/DEG)}]],when:S=>S.mode==='virage'||S.mode==='libre'},
    {k:'gl',l:'Pente',min:-15,max:15,st:.5,v:5,f:v=>sg(v,1)+'°',when:S=>S.mode==='libre'},{k:'R',l:'Rayon de la ressource',min:60,max:1500,st:10,v:400,u:'m',when:S=>S.mode==='ressource'},
    {k:'cat',t:'s',l:'Catégorie',v:'normale',o:[['normale','Normale (+3,8 / −1,52)'],['utilitaire','Utilitaire (+4,4 / −1,76)'],['acrobatique','Acrobatique (+6 / −3)']]},{k:'amp',t:'c',l:'Agrandir T et Rx ×5',v:true}],
  stage:'<canvas class="full"></canvas><div class="labs"></div><div class="ovl" style="left:10px;top:10px;padding:4px"><svg class="gz" viewBox="0 0 160 120" width="140" height="105"></svg></div><p class="nogl" hidden>La vue 3D n\'a pas pu démarrer sur cet appareil.</p>',bg:'skyb drag',
  ret:['En vol rectiligne stabilisé, les forces s\'équilibrent : Rz = P et T = Rx (palier), Rz = P·cos γ (montée ou descente).','En virage en palier, n = 1/cos φ : 30° → 1,15 ; 45° → 1,41 ; 60° → 2. La vitesse de décrochage augmente comme √n.','Rayon R = V² / (g·tan φ) et taux ω = g·tan φ / V : à inclinaison égale, plus vite donne un virage plus large et plus lent.','Va = Vs·√n max : sous Va, l\'avion décroche avant de dépasser le facteur de charge limite.'],
  foot:'Avion fictif proche d\'un avion école de 160 ch (S = 16,2 m², Cz max 1,6, Cx = 0,036 + 0,06·Cz²), atmosphère standard au niveau de la mer.',
  init(c){const cv=c.q('canvas'),t=mk3(cv);if(!t){c.q('.nogl').hidden=false;return}c.t=t;const {T3,scene,ren}=t;
    scene.fog=new T3.Fog(0xdbe7f0,300,2200);scene.add(new T3.HemisphereLight(0xe8f3ff,0x6e7f55,.75));const sun=new T3.DirectionalLight(0xffffff,.75);sun.position.set(-40,80,30);scene.add(sun);
    const tex=new T3.CanvasTexture(field());tex.wrapS=tex.wrapT=T3.RepeatWrapping;tex.repeat.set(20,20);tex.anisotropy=ren.capabilities.getMaxAnisotropy();
    const gg=new T3.PlaneGeometry(8000,8000);gg.rotateX(-Math.PI/2);c.gnd=new T3.Mesh(gg,new T3.MeshLambertMaterial({map:tex,color:0xcfd6c4}));c.gnd.position.y=-220;c.gp=new T3.Group();c.gp.add(c.gnd);scene.add(c.gp);
    c.wf=new T3.Object3D();c.wf.rotation.order='YZX';c.P=plane3(T3);c.wf.add(c.P.g);scene.add(c.wf);
    c.A={};c.LB={};const lay=c.q('.labs');for(const k of ['L','P','T','X','R']){c.A[k]=arrow3(T3,COL[k],k==='R'?.11:.14);scene.add(c.A[k]);c.LB[k]=lab3(lay,COL[k])}
    c.sim={x:0,z:0,psi:0};c.cs={th:0,ph:1.4,r:38,tt:0,tp:1.4,tr:38,min:9,max:400};Object.assign(c.cs,CAMS[MC[c.S.mode]]);c.cs.th=c.cs.tt;c.cs.ph=c.cs.tp;orbit(cv,c.cs)},
  resize(c){if(c.t)c.t.size(c.w,c.h)},
  up(c){const S=c.S,r=solve(S);c.r=r;
    if(c.t){const T3=c.t.T3;c.wf.rotation.set(r.phi,0,r.gam);c.wf.updateMatrixWorld(true);c.P.g.rotation.z=clamp(r.alpha,-6,24)*DEG;
      const q=c.wf.quaternion,ld=new T3.Vector3(0,1,0).applyQuaternion(q),vd=new T3.Vector3(1,0,0).applyQuaternion(q),Ls=7/r.W,k=S.amp?5:1,O=new T3.Vector3(),x5=k>1?' (×5)':'';
      const F=ld.clone().multiplyScalar(r.L).add(new T3.Vector3(0,-r.W,0)).add(vd.clone().multiplyScalar(r.T-r.D));
      const set=(key,v,txt)=>{c.A[key].set(O,v);c.A[key].txt=c.A[key].visible?txt:'';c.A[key].tip=v};
      set('L',ld.clone().multiplyScalar(r.L*Ls),`Portance Rz · ${fr(r.L/10)} daN`);set('P',new T3.Vector3(0,-7,0),`Poids P · ${fr(r.W/10)} daN`);
      set('T',vd.clone().multiplyScalar(Math.max(0,r.T)*Ls*k),r.T>0?`Traction T · ${fr(r.T/10)} daN${x5}`:'');set('X',vd.clone().multiplyScalar(-r.D*Ls*k),`Traînée Rx · ${fr(r.D/10)} daN${x5}`);
      set('R',F.length()>r.W*.01?F.clone().multiplyScalar(Ls):new T3.Vector3(),`${r.phi>0||r.md==='ressource'?'Force centripète':'Résultante'} · ${fr(F.length()/10)} daN`)}
    const a=n=>-120+(clamp(n,-3,7)+3)*24,pt=(n,q)=>pol(80,72,q,a(n)),[cp,cn]=[CAT[S.cat][0],CAT[S.cat][1]];let g=C(80,72,62,'fill="#0e1419"');
    for(const [p1,p2,col] of [[-3,cn,'#e0483e'],[cn,cp,'#3fae6a'],[cp,7,'#e0483e']])if(p2>p1)g+=arc(80,72,56,a(p1),a(p2),`stroke="${col}" stroke-width="7"`);
    for(let n=-2;n<=6;n+=2){const [x,y]=pt(n,36);g+=wtxt(x,y+5,n,13)}const [nx,ny]=pt(r.n,50);g+=L(80,72,nx,ny,'stroke="#ff5a1f" stroke-width="3.5" stroke-linecap="round"')+C(80,72,5,'fill="#ff5a1f"')+wtxt(80,113,'n = '+fr(r.n,2),18,'middle',700);
    c.q('.gz').innerHTML=g;
    const al=[];if(r.stall)al.push('décrochage : Cz demandé supérieur à 1,6');if(r.n>r.nmax)al.push(`facteur de charge limite dépassé (${fr(r.nmax,1)})`);if(r.noPow)al.push('puissance insuffisante pour tenir cette trajectoire');if(S.V>AC.Vne)al.push('VNE dépassée');
    c.note(HEAD[S.mode](r)+'.'+(al.length?'<br><b>Attention</b> : '+al.join(' ; ')+'.':''),al.length?'bad':'');
    c.figs([['Facteur de charge',fr(r.n,2),'',1],['Incidence',fr(r.alpha,1),'°'],['Vs × √n',fr(r.Vsn),'kt'],['Rayon',Number.isFinite(r.R)?fr(r.R):'∞','m'],['Vz',sg(r.Vz,0),'ft/min'],['Finesse',fr(r.f,1),'']]);
    const rows=[['Portance Rz',r.L,COL.L],['Poids P',r.W,COL.P],['Traction T',Math.max(0,r.T),COL.T],['Traînée Rx',r.D,COL.X]];if(r.Fc>r.W*.01)rows.push(['Force centripète',r.Fc,COL.R]);const mx=Math.max(...rows.map(x=>x[1]));
    c.extra(`<h3 class="sub" style="margin-top:0">Bilan des forces</h3>${rows.map(([nm,v,col])=>`<div class="bar"><span>${nm}</span><div><i style="width:${n1(v/mx*100)}%;background:${col}"></i></div><b>${fr(v/10)} daN</b></div>`).join('')}`);
    c.fx([['Facteur de charge','n = Rz / P = cos γ / cos φ',`<b>n = ${fr(r.n,2)}</b>`],['Décrochage','Vs (n) = Vs·√n',`${fr(r.Vs)} × √${fr(r.n,2)} = <b>${fr(r.Vsn)} kt</b>`],['Rayon et taux de virage','R = V²·cos γ / (g·tan φ) ; ω = g·tan φ / V',r.phi>0?`R = ${fr(r.R)} m ; ω = ${fr(r.om/DEG,1)} °/s`:'ailes à plat'],
      ['Ressource','n = 1 + V² / (g·R)',S.mode==='ressource'?`1 + ${fr(r.v,1)}² / (9,81 × ${S.R}) = <b>${fr(r.n,2)}</b>`:'—'],['Montée et descente','T = Rx + P·sin γ ; Rz = P·cos γ',`γ = ${sg(r.gam/DEG,1)}°, Vz = ${sg(r.Vz)} ft/min`],['Vitesse de manœuvre','Va = Vs·√n max',`${fr(r.Vs)} × √${fr(r.nmax,1)} = ${fr(r.Va)} kt`]])},
  tick(c,dt){if(!c.t||!c.r)return;const {T3,ren,scene,cam}=c.t,r=c.r,sm=c.sim;if(!RM){const vh=r.v*Math.cos(r.gam);sm.psi-=(r.md==='ressource'?0:r.om)*dt;sm.x+=Math.cos(sm.psi)*vh*dt;sm.z-=Math.sin(sm.psi)*vh*dt;c.P.prop.rotation.x+=dt*50}
    c.gp.rotation.y=-sm.psi;c.gnd.position.x=-(((sm.x%400)+400)%400);c.gnd.position.z=-(((sm.z%400)+400)%400);orbitStep(c.cs,cam,dt,new T3.Vector3());ren.render(scene,cam);
    for(const k in c.A){const a=c.A[k];place3(c.LB[k],a.visible&&a.tip?a.tip:null,cam,c.w,c.h,a.visible?a.txt:'')}}
});
}

{ /* --- Décrochage dissymétrique et vrille (3D) --- */
const PHS=[[0,'Approche du décrochage','Le pilote tire : l\'incidence augmente, la vitesse diminue, l\'avertisseur retentit.'],[3,'Décrochage dissymétrique','Une aile décroche avant l\'autre (dérapage, lacet) : elle tombe et l\'avion part en autorotation.'],[4.5,'Vrille établie','L\'avion tourne autour d\'un axe vertical, nez bas, à faible vitesse : une aile reste décrochée.'],[9,'Sortie : réduire, ailerons au neutre, pied opposé','Plein réduit, ailerons au neutre, palonnier à fond du côté opposé à la rotation : la rotation s\'arrête.'],[10.8,'Sortie : manche en avant, puis ressource','Rendre la main pour faire baisser l\'incidence, puis ailes horizontales et ressource douce, sans dépasser n max.']];
reg({id:'vrille',grp:'vol',tab:'Vrille',title:'Décrochage dissymétrique et vrille',
  lead:'Une vrille complète, du décrochage à la sortie, en 3D. Fais défiler la séquence ou laisse-la jouer, et suis les actions de sortie.',
  ctl:[{k:'ts',l:'Moment de la séquence',min:0,max:14,st:.1,v:0,f:v=>fr(v,1)+' s'},{k:'sens',t:'s',l:'Sens de rotation',v:'g',o:[['g','Vers la gauche'],['d','Vers la droite']]},{t:'b',b:[['Lecture / pause',c=>{c.st.play=!c.st.play}],['Recommencer',c=>{c.S.ts=0;c.st.play=!RM}]]}],
  stage:'<canvas class="full"></canvas><div class="labs"></div><p class="nogl" hidden>La vue 3D n\'a pas pu démarrer sur cet appareil.</p>',bg:'skyb drag',
  ret:['La vrille commence toujours par un décrochage : sans décrochage, pas de vrille.','Elle naît d\'un décrochage dissymétrique, souvent en virage ou en dérapage (pied mal dosé).','Sortie classique (à vérifier dans le manuel de vol) : réduire, ailerons au neutre, palonnier opposé à la rotation, manche en avant, puis ressource.','On perd beaucoup de hauteur : un décrochage près du sol, en dernier virage, est le cas le plus dangereux.'],
  init(c){c.st.play=!RM;const cv=c.q('canvas'),t=mk3(cv);if(!t){c.q('.nogl').hidden=false;return}c.t=t;const {T3,scene}=t;
    scene.add(new T3.HemisphereLight(0xeaf4ff,0x8a9a70,.85));const sun=new T3.DirectionalLight(0xffffff,.8);sun.position.set(-20,40,15);scene.add(sun);
    c.ac=new T3.Group();c.ac.rotation.order='YZX';c.P=plane3(T3);c.ac.add(c.P.g);scene.add(c.ac);
    const pts=[];for(let i=0;i<=200;i++){const a=i/200*Math.PI*8;pts.push(new T3.Vector3(Math.cos(a)*4,-i*.6,Math.sin(a)*4))}c.hel=new T3.Line(new T3.BufferGeometry().setFromPoints(pts),new T3.LineDashedMaterial({color:0xffffff,dashSize:1,gapSize:1}));c.hel.computeLineDistances();scene.add(c.hel);
    c.lab=lab3(c.q('.labs'),'#ff5a1f');c.cs={th:-2.2,ph:1.25,r:30,tt:-2.2,tp:1.25,tr:30,min:10,max:80};orbit(cv,c.cs)},
  resize(c){if(c.t)c.t.size(c.w,c.h)},
  up(c){const ts=c.S.ts,i=PHS.reduce((a,p,j)=>ts>=p[0]?j:a,0),P=PHS[i];c.note(`<b>${i+1}. ${P[1]}</b> · ${P[2]}`,i>=3?'ok':i>=1?'bad':'warn');c.figs([['Phase',`${i+1} / 5`,''],['Temps',fr(ts,1),'s']]);c.fx([])},
  tick(c,dt){const S=c.S;if(c.st.play&&!RM){S.ts=Math.min(14,S.ts+dt);if(S.ts>=14)c.st.play=false;c.acc=(c.acc||0)+dt;if(c.acc>.15){c.acc=0;c.update()}}
    if(!c.t)return;const {T3,ren,scene,cam}=c.t,t=S.ts,sg2=S.sens==='g'?1:-1;let pitch,roll,yaw,y=0,rad=0,ang=0;const sm=(a,b,x)=>clamp((x-a)/(b-a),0,1);
    pitch=t<3?sm(0,3,t)*16:t<4.5?16-sm(3,4.5,t)*66:t<10.8?-50:-50+sm(10.8,12.5,t)*30+sm(12.5,14,t)*20;
    roll=t<3?0:t<4.5?-sg2*sm(3,4.5,t)*60:t<9?-sg2*60:-sg2*60*(1-sm(9,12,t));
    const w=t<3?0:t<4.5?sm(3,4.5,t)*2.2:t<9?2.2:t<10.8?2.2*(1-sm(9,10.8,t)):0;c.yaw=(c.yaw||0);if(!RM&&c.st.play)c.yaw+=w*dt*sg2;else if(!c.st.play){}
    yaw=c.yaw;if(t<.05)c.yaw=0;
    y=-(t<3?0:(t-3)*1.6+(t>4.5?(Math.min(t,12)-4.5)*1.2:0));rad=t>=4.5&&t<10.8?3:t>=3&&t<4.5?3*sm(3,4.5,t):0;
    c.ac.position.set(Math.cos(yaw)*rad,y,-Math.sin(yaw)*rad);c.ac.rotation.set(roll*DEG,yaw,pitch*DEG);
    const spin=t>=3&&t<9;c.P.rud.rotation.y=t>=9&&t<11?sg2*.45:spin?-sg2*.25:0;c.P.elev.rotation.z=t<4.5?-.35:t<10.8?-.35*(t<9?1:0):t<12.5?.15:-.2;c.P.ail[0].rotation.z=0;c.P.ail[1].rotation.z=0;if(!RM)c.P.prop.rotation.x+=dt*(t>=9?8:40);
    c.hel.position.y=y+20;c.hel.visible=spin;orbitStep(c.cs,cam,dt,c.ac.position);ren.render(scene,cam);
    const i=PHS.reduce((a,p,j)=>t>=p[0]?j:a,0);place3(c.lab,c.ac.position.clone().add(new T3.Vector3(0,3,0)),cam,c.w,c.h,PHS[i][1])}
});
}

{ /* --- Effet de sol --- */
const phi=(h,b)=>{const x=16*h/b;return x*x/(1+x*x)};
reg({id:'effetsol',grp:'vol',tab:'Effet de sol',title:'Effet de sol',
  lead:'Près du sol, les tourbillons marginaux sont écrasés : la traînée induite diminue. Fais descendre l\'aile et regarde ce qu\'il en reste.',
  ctl:[{k:'h',l:'Hauteur de l\'aile au-dessus du sol',min:.5,max:12,st:.1,v:2,u:'m',d:1},{k:'b',l:'Envergure',min:8,max:14,st:.5,v:11,u:'m',d:1}],
  stage:'<svg class="full"></svg>',
  ret:['L\'effet de sol se fait sentir jusqu\'à une hauteur d\'environ une envergure, et fortement à moins d\'une demi-envergure.','À l\'arrondi, l\'avion « flotte » s\'il arrive trop vite : il faut être à la bonne vitesse en courte finale.','Au décollage, l\'avion peut quitter le sol sous sa vitesse normale grâce à l\'effet de sol, puis retomber en sortant de cette zone : piège des pistes courtes et des avions lourds.','Un avion à aile basse y est plus sensible qu\'un avion à aile haute, plus loin du sol.'],
  foot:'Réduction de la traînée induite estimée par la formule de McCormick, valeurs indicatives.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const f=phi(S.h,S.b),gy=h*.8,sc=Math.min((w-80)/(S.b*1.4),(gy-40)/14),cx=w/2,wy=gy-S.h*sc;
    const sa=S.b*sc/111.6;let o=`<rect width="${w}" height="${n1(gy)}" fill="url(#g-skyl)" opacity=".7"/><rect x="0" y="${n1(gy)}" width="${w}" height="${n1(h-gy)}" fill="url(#g-grass)"/><rect x="0" y="${n1(gy)}" width="${w}" height="${n1(Math.min(18,h-gy))}" fill="url(#g-runway)"/><clipPath id="cp-es"><rect width="${w}" height="${n1(gy)}"/></clipPath><g clip-path="url(#cp-es)">${acFront(cx,wy+20.9*sa,sa,{nogear:1,dih:3})}</g>`+L(cx,wy+12,cx,gy,'stroke="var(--mut)" stroke-dasharray="4 4"')+T(cx+8,(wy+gy)/2,`${fr(S.h,1)} m`,'font-weight="700" class="halo"');
    const vr=(1-f)*Math.min(46,S.b*sc*.12)+6;for(const s of [-1,1]){const x=cx+s*S.b/2*sc,y=Math.min(wy+vr*.6,gy-vr*.4);for(let i=0;i<3;i++)o+=`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(vr*(1-i*.28))}" ry="${n1(vr*(1-i*.28)*.8)}" fill="none" stroke="#2a7fd6" stroke-width="2" opacity="${1-i*.25}"/>`}
    for(let i=-3;i<=3;i++){const x=cx+i*S.b/8*sc;o+=arr(x,wy+10,x,wy+10+(1-f)*60+8,'#2a7fd6',2,8)}
    o+=T(cx,30,`Traînée induite réduite de ${fr(f*100)} %`,'text-anchor="middle" font-weight="700" font-size="20" class="halo"');svgOut(c,o);
    c.note(S.h<S.b/2?'Effet de sol marqué : l\'avion flotte, la portance semble augmenter à incidence égale.':S.h<S.b?'Effet de sol faible.':'Hors de l\'effet de sol.',S.h<S.b/2?'warn':'');
    c.figs([['Hauteur / envergure',fr(S.h/S.b,2),''],['Traînée induite restante',fr((1-f)*100),'%',1],['Réduction',fr(f*100),'%']]);
    c.fx([['Facteur de réduction (McCormick)','φ = (16·h/b)² / (1 + (16·h/b)²)',`(16 × ${fr(S.h,1)} / ${fr(S.b,1)})² … → traînée induite × ${fr(1-f,2)}`]])}
});
}

{ /* --- Turbulence de sillage --- */
reg({id:'sillage',grp:'vol',tab:'Turbulence de sillage',title:'Turbulence de sillage derrière un gros porteur',
  lead:'Un avion lourd laisse deux tourbillons qui descendent lentement et dérivent avec le vent. Place ton avion léger et règle le vent de travers.',
  ctl:[{k:'tm',l:'Temps écoulé depuis le passage du gros porteur',min:0,max:4,st:.25,v:1,u:'min',d:2},{k:'pos',t:'s',l:'Ta trajectoire',v:'dessous',o:[['dessous','Sous sa trajectoire'],['meme','Sur sa trajectoire'],['dessus','Au-dessus de sa trajectoire']]},{k:'xw',l:'Vent de travers',min:0,max:15,v:3,u:'kt'}],
  stage:'<svg class="full"></svg>',
  ret:['Les tourbillons naissent quand l\'avion porte : dès la rotation au décollage, jusqu\'au toucher à l\'atterrissage.','Ils descendent d\'environ 300 à 500 ft par minute et se stabilisent quelques centaines de pieds sous la trajectoire ; ils sont plus forts derrière un avion lourd, lent et lisse.','Restez au-dessus de la trajectoire du gros porteur, atterrissez après son point de toucher, décollez avant son point de rotation.','Un vent de travers faible (quelques nœuds) peut maintenir un tourbillon sur la piste : c\'est le cas le plus traître.','Catégories OACI de turbulence de sillage (masse maximale au décollage) : L léger ≤ 7 t, M moyen de 7 à 136 t, H lourd ≥ 136 t. Derrière un avion plus lourd, l\'espacement est de 2 à 3 minutes selon les cas : le contrôle l\'annonce, et on peut demander plus.'],
  foot:'Espacements radar OACI en approche, à titre d\'information : lourd devant léger 6 NM, moyen devant léger 5 NM ; au départ, 2 minutes derrière un lourd.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const desc=Math.min(S.tm*400,800),drift=S.xw*KT*60*S.tm,yH=h*.22,sc=(h*.5)/1200,yv=yH+desc*sc,tw=Math.min(w*.4,300);
    let o=`<rect width="${w}" height="${h}" fill="url(#g-sky)" opacity=".55"/>`+T(16,24,'Vue de côté','class="tk" font-weight="600"')+sideplane(w*.75,yH,0,3,'#4a5560')+L(16,yH,w*.68,yH,'stroke="#4a5560" stroke-dasharray="8 6"')+T(20,yH-8,'trajectoire du gros porteur','class="tk halo"');
    for(const dx of [0,26]){const x=w*.3+dx;for(let i=0;i<3;i++)o+=`<ellipse cx="${n1(x)}" cy="${n1(yv)}" rx="${n1(16-i*4)}" ry="${n1(12-i*3)}" fill="none" stroke="#7c3aed" stroke-width="2"/>`}
    o+=arr(w*.3+13,yH+10,w*.3+13,yv-18,'#7c3aed',2,8)+T(w*.3+40,yv+4,`tourbillons ${fr(desc)} ft plus bas`,'class="halo" fill="#7c3aed" font-weight="600"');
    const myY=S.pos==='dessus'?yH-60:S.pos==='meme'?yH:yH+400*sc;o+=sideplane(w*.3,myY,0,1.3,'#ff5a1f')+T(w*.3,myY-14,'toi','text-anchor="middle" class="halo" font-weight="700"');
    const ty=h*.82,ry=ty;o+=T(16,h*.66,'Vue de dessus, au-dessus de la piste','class="tk" font-weight="600"')+`<rect x="${n1(w/2-tw/2)}" y="${n1(ry-12)}" width="${n1(tw)}" height="24" fill="#4a5560"/>`;
    const dpx=clamp(drift*(tw/600),-w/2+20,w/2-20);for(const s of [-1,1])o+=C(w/2+dpx+s*14,ry-34,8,'fill="none" stroke="#7c3aed" stroke-width="2.5"');o+=T(w/2+dpx,ry-50,`dérive ${fr(drift)} m`,'text-anchor="middle" class="tk halo"');
    const danger=S.pos!=='dessus'&&Math.abs(myY-yv)<60;svgOut(c,o);
    c.note(S.pos==='dessus'?'Au-dessus de la trajectoire du gros porteur : tu restes hors de ses tourbillons, qui descendent.':danger?'Tu traverses ses tourbillons : roulis violent possible, parfois impossible à contrer. Écarte-toi et attends.':`Les tourbillons sont ${fr(desc)} ft sous sa trajectoire et ont dérivé de ${fr(drift)} m : reste vigilant.`,S.pos==='dessus'?'ok':danger?'bad':'warn');
    c.figs([['Descente des tourbillons',fr(desc),'ft'],['Dérive latérale',fr(drift),'m'],['Attente conseillée',S.tm>=2?'respectée':'≥ 2','min',1]]);
    c.fx([['Descente','≈ 300 à 500 ft/min, puis stabilisation sous la trajectoire',`après ${fr(S.tm,2)} min : ≈ ${fr(desc)} ft`],['Dérive avec le vent','d = vent × temps',`${S.xw} kt × ${fr(S.tm*60)} s ≈ ${fr(drift)} m`]])}
});
}

{ /* --- Compensateur de profondeur --- */
reg({id:'trim',grp:'vol',tab:'Compensateur (trim)',title:'Le compensateur de profondeur',
  lead:'Pour tenir une vitesse, la profondeur doit rester braquée et le pilote doit forcer sur le manche. Le compensateur, un petit volet braqué en sens inverse, tient la gouverne à sa place.',
  ctl:[{k:'V',l:'Vitesse à tenir',min:60,max:130,v:75,u:'kt'},{k:'tr',l:'Roulette de trim',min:-100,max:100,v:0,f:v=>v===0?'neutre':`${fr(Math.abs(v))} % ${v>0?'à cabrer':'à piquer'}`},{t:'b',b:[['Compenser',c=>{c.S.tr=Math.round(clamp((100-c.S.V)*2.2,-100,100))}]]}],
  stage:'<svg class="full"></svg>',
  ret:['Ordre à retenir : afficher l\'assiette et la puissance, attendre que la vitesse se stabilise, puis compenser pour annuler l\'effort.','Le compensateur ne pilote pas l\'avion : il supprime l\'effort au manche à une vitesse donnée.','Un avion bien compensé tient sa vitesse tout seul : le pilote peut regarder dehors et naviguer.','Le compensateur est braqué en sens inverse de la profondeur : volet vers le bas, il pousse la gouverne vers le haut.'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const de=clamp((100-S.V)*.25,-10,12),dt=-S.tr*.12,need=(100-S.V)*2.2,force=clamp((need-S.tr)*.12,-30,30),cx=w*.24,cy=h*.42,L0=Math.min(w*.28,240);
    const t0=L0*.07,seg=(x,y,len,ang,th,fill)=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(-ang/DEG)})"><path d="M0 ${n1(-th)}C${n1(len*.4)} ${n1(-th*.85)} ${n1(len*.8)} ${n1(-th*.3)} ${n1(len)} 0C${n1(len*.8)} ${n1(th*.3)} ${n1(len*.4)} ${n1(th*.85)} 0 ${n1(th)}Z" fill="${fill}" stroke="#2b3743" stroke-width="1.2"/></g>`;
    let o=`<rect width="${w}" height="${h}" fill="url(#g-skyl)" opacity=".5"/><g filter="url(#f-sh)"><path d="M${n1(cx-L0*.5)} ${n1(cy)}C${n1(cx-L0*.5)} ${n1(cy-t0*1.4)} ${n1(cx-L0*.3)} ${n1(cy-t0*1.6)} ${n1(cx)} ${n1(cy-t0*1.25)}L${n1(cx+L0*.5)} ${n1(cy-t0)}L${n1(cx+L0*.5)} ${n1(cy+t0)}L${n1(cx)} ${n1(cy+t0*1.25)}C${n1(cx-L0*.3)} ${n1(cy+t0*1.6)} ${n1(cx-L0*.5)} ${n1(cy+t0*1.4)} ${n1(cx-L0*.5)} ${n1(cy)}Z" fill="url(#g-foil)" stroke="#2b3743" stroke-width="1.2"/></g>`+T(cx-L0*.5,cy-18,'stabilisateur','class="tk halo"');
    const ex=cx+L0*.5,eL=L0*.35,ea=de*DEG,etx=ex+eL*Math.cos(ea),ety=cy-eL*Math.sin(ea);o+=`<g filter="url(#f-sh)">${seg(ex,cy,eL,ea,t0,'#ff7a3d')}</g>`+T(ex+eL*.5,cy-24,'profondeur','text-anchor="middle" class="halo" fill="#c2410c" font-weight="600"');
    const tL=eL*.35,ta=ea+dt*DEG;o+=seg(etx-Math.cos(ea)*tL*.15,ety+Math.sin(ea)*tL*.15,tL,ta,t0*.45,'#2f7be0')+T(etx+tL,ety+(dt>0?-14:24),'compensateur','class="halo" fill="#2563eb" font-weight="600"');
    for(let i=0;i<4;i++)o+=arr(40,cy-30+i*20,cx-L0*.55,cy-30+i*20,'var(--mut)',1.5,7);
    const gx=w*.78,gy=h*.42,gr=Math.min(w*.16,h*.24,100);o+=dial(gx,gy,gr)+needle(gx,gy,gr*.85,force*4)+wtxt(gx,gy+gr*.45,'effort au manche',11)+wtxt(gx-gr*.6,gy-gr*.2,'pousser',11)+wtxt(gx+gr*.6,gy-gr*.2,'tirer',11);
    o+=T(gx,gy+gr+26,Math.abs(force)<1.5?'aucun effort : avion compensé':`effort à ${force>0?'tirer':'pousser'} : ${fr(Math.abs(force))} daN`,'text-anchor="middle" font-weight="700" class="halo"');svgOut(c,o);
    c.note(Math.abs(force)<1.5?`À ${S.V} kt, l'avion est compensé : il tient sa vitesse sans effort.`:`À ${S.V} kt, il faut ${force>0?'tirer':'pousser'} sur le manche. Tourne la roulette ${force>0?'à cabrer':'à piquer'} jusqu'à annuler l'effort.`,Math.abs(force)<1.5?'ok':'warn');
    c.figs([['Profondeur',sg(de,1),'°'],['Effort',fr(Math.abs(force)),'daN',1]]);c.fx([])}
});
}
