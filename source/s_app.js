/* ===== Approche ===== */
{ /* --- Finale et PAPI (3D) --- */
const PAPI=[2.5,2+50/60,3+10/60,3.5];
const ideal=d=>(d*1852+300)*Math.tan(3*DEG)/FT;
const papi=(d,h)=>{const e=Math.atan2(h*FT,d*1852+300)/DEG;return {e,lights:PAPI.map(s=>e>s),W:PAPI.filter(s=>e>s).length}};
const PTXT=['4 rouges : beaucoup trop bas, danger','1 blanc, 3 rouges : un peu bas','2 blancs, 2 rouges : sur le plan','3 blancs, 1 rouge : un peu haut','4 blancs : trop haut'];
reg({id:'finale',grp:'pilot',tab:'Finale et PAPI',title:'Finale à 3° et PAPI',
  lead:'Vue du cockpit en finale (zoomée ×3 pour bien voir la piste). Règle la distance, la hauteur et le taux de descente, puis vole la finale : le PAPI et le profil montrent l\'écart au plan de 3°.',
  ctl:[{k:'d',l:'Distance du seuil',min:.1,max:6,st:.1,v:1.5,u:'NM',d:1},{k:'h',l:'Hauteur au-dessus de la piste',min:0,max:2500,st:10,v:580,u:'ft'},{k:'gs',l:'Vitesse sol',min:60,max:120,v:80,u:'kt'},{k:'vz',l:'Taux de descente',min:0,max:1200,st:10,v:420,u:'ft/min'},
    {k:'run',t:'c',l:'Voler la finale (temps accéléré ×3)',v:false},
    {t:'b',b:[['Se placer sur le plan',c=>{c.S.h=Math.round(ideal(c.S.d)/10)*10}],['Vz conseillée',c=>{c.S.vz=Math.round(c.S.gs*5.31/10)*10}],['Recommencer à 4 NM',c=>{c.S.d=4;c.S.h=Math.round(ideal(4)/10)*10+150;c.S.run=false}]]}],
  stage:'<canvas class="full"></canvas><div class="ovl papi" style="right:12px;top:12px"></div><svg class="prof" style="position:absolute;left:0;bottom:0;width:100%;height:118px"></svg><p class="nogl" hidden>La vue 3D n\'a pas pu démarrer sur cet appareil. Le profil et le PAPI restent affichés.</p>',bg:'skyb',
  ret:['Plan standard de 3° : environ 300 ft de hauteur par NM de distance. À 3 NM, on doit être vers 1 000 ft.','Taux de descente à tenir ≈ vitesse sol × 5 : à 80 kt, environ 400 ft/min. Avec du vent de face, la vitesse sol baisse, le taux aussi.','PAPI : deux blancs, deux rouges, on est sur le plan. Tout blanc : trop haut. Tout rouge : trop bas, danger d\'obstacles.','Trop haut, la piste paraît longue et étroite ; trop bas, elle paraît écrasée et large.'],
  init(c){
    const cv=c.q('canvas'),t=mk3(cv);if(!t){c.q('.nogl').hidden=false;return}c.t=t;const {T3,scene,cam,ren}=t;
    scene.fog=new T3.Fog(0xdbe7f0,3000,18000);cam.fov=14;cam.near=1;cam.far=30000;cam.updateProjectionMatrix();
    scene.add(new T3.HemisphereLight(0xeaf4ff,0x7d8f63,.95));const sun=new T3.DirectionalLight(0xffffff,.6);sun.position.set(-1,2,1);scene.add(sun);
    const ft=new T3.CanvasTexture(field());ft.wrapS=ft.wrapT=T3.RepeatWrapping;ft.repeat.set(120,120);ft.anisotropy=ren.capabilities.getMaxAnisotropy();
    const gg=new T3.PlaneGeometry(60000,60000);gg.rotateX(-Math.PI/2);scene.add(new T3.Mesh(gg,new T3.MeshLambertMaterial({map:ft,color:0xd2d9c6})));
    const rt=new T3.CanvasTexture(runwayTex());rt.anisotropy=ren.capabilities.getMaxAnisotropy();
    const rg=new T3.PlaneGeometry(900,30);rg.rotateX(-Math.PI/2);const rw=new T3.Mesh(rg,new T3.MeshBasicMaterial({map:rt}));rw.position.set(450,.3,0);scene.add(rw);
    const tw=new T3.PlaneGeometry(200,15);tw.rotateX(-Math.PI/2);const twy=new T3.Mesh(tw,new T3.MeshLambertMaterial({color:0x4a5058}));twy.position.set(700,.2,60);twy.rotation.y=0;scene.add(twy);
    const hm=new T3.MeshLambertMaterial({color:0xd8dde2});for(let i=0;i<3;i++){const b=new T3.Mesh(new T3.BoxGeometry(40,14,30),hm);b.position.set(620+i*55,7,110);scene.add(b)}
    const tm=new T3.MeshLambertMaterial({color:0x3e5f2e});for(let i=0;i<70;i++){const tr=new T3.Mesh(new T3.ConeGeometry(5,14,7),tm);let x=-2500+Math.random()*4500,z=(Math.random()<.5?-1:1)*(90+Math.random()*900);tr.position.set(x,7,z);scene.add(tr)}
    c.lights=[];for(let i=0;i<4;i++){const z=-(20+(3-i)*9),box=new T3.Mesh(new T3.BoxGeometry(2,1.2,2),new T3.MeshLambertMaterial({color:0x2a2f35}));box.position.set(300,.6,z);scene.add(box);
      const l=new T3.Mesh(new T3.SphereGeometry(1,12,8),new T3.MeshBasicMaterial({color:0xffffff,fog:false}));l.position.set(300,1.6,z);scene.add(l);c.lights.push(l)}
  },
  resize(c){if(c.t)c.t.size(c.w,c.h)},
  up(c){
    const S=c.S,p=papi(S.d,S.h),id=ideal(S.d),vzc=S.gs*5.31,tl=S.d/S.gs*60;
    c.q('.papi').innerHTML=`<div style="display:flex;gap:8px;margin-bottom:6px">${p.lights.map(w=>`<span style="width:20px;height:20px;border-radius:50%;background:${w?'#fff':'#ff3b30'};box-shadow:0 0 10px ${w?'#fff':'#ff3b30'}"></span>`).join('')}</div><b>PAPI</b> · ${PTXT[p.W]}`;
    const svg=c.q('.prof'),w=svg.clientWidth||c.w,h=118;if(w){svg.setAttribute('viewBox',`0 0 ${w} ${h}`);const X=d=>w-30-(d+.3)/6.5*(w-60),Y=f=>h-20-f/2500*(h-34);
      let o=`<rect width="${w}" height="${h}" fill="var(--bg)" opacity=".88"/>`;
      for(const [a,col] of [[2.5,'#ff3b30'],[3,'var(--ok)'],[3.5,'#9aa5b1']]){const f=d=>(d*1852+300)*Math.tan(a*DEG)/FT;o+=L(X(-.16),Y(0),X(6.2),Y(f(6.2)),`stroke="${col}" stroke-width="${a===3?2.5:1.2}" ${a===3?'':'stroke-dasharray="4 4"'}`)}
      o+=`<rect x="${n1(X(0))}" y="${n1(Y(0)-2)}" width="${n1(X(-.3)-X(0))}" height="5" fill="#4a5560"/>`+L(16,Y(0),w-10,Y(0),'class="ax"');
      for(let d=0;d<=6;d++)o+=L(X(d),Y(0),X(d),Y(0)+4,'class="ax"')+T(X(d),Y(0)+16,d+' NM','text-anchor="middle" class="tk"');
      o+=C(X(S.d),Y(Math.min(2500,S.h)),7,'fill="#ff5a1f" stroke="#fff" stroke-width="2"')+T(X(S.d)+(S.d>4?12:-12),Y(Math.min(2500,S.h))-8,`${fr(S.h)} ft (plan : ${fr(id)} ft)`,`text-anchor="${S.d>4?'start':'end'}" class="halo" font-weight="700"`);
      svg.innerHTML=o}
    const dev=S.h-id;
    c.note(`${PTXT[p.W]}.${S.run&&Math.abs(S.vz-vzc)>80?` Ton taux de ${S.vz} ft/min est ${S.vz>vzc?'trop fort':'trop faible'} : vise ${fr(Math.round(vzc/10)*10)} ft/min.`:''}`,p.W===2?'ok':p.W===0?'bad':'warn');
    c.figs([['Hauteur idéale',fr(id),'ft'],['Écart au plan',sg(dev),'ft',1],['Angle vu',fr(p.e,2),'°'],['Vz conseillée',fr(Math.round(vzc/10)*10),'ft/min'],['Temps restant',fr(Math.floor(tl))+' min '+String(Math.round((tl%1)*60)).padStart(2,'0'),'s'],['Règle 300 ft/NM',fr(S.d*300),'ft']]);
    c.fx([['Plan de descente de 3°','hauteur ≈ 300 ft par NM (318 ft exact)',`à ${fr(S.d,1)} NM du seuil (+ 300 m jusqu'au point d'aboutissement) : <b>${fr(id)} ft</b>`],
      ['Taux de descente','Vz ≈ Vs × 5 (Vs en kt)',`${S.gs} × 5 = ${S.gs*5} ft/min (exact : ${fr(vzc)})`],
      ['Angle vu depuis le cockpit','angle = arctan(hauteur / distance au PAPI)',`arctan(${fr(S.h)} ft / ${fr((S.d*1852+300)/FT)} ft) = <b>${fr(p.e,2)}°</b>`],
      ['Réglage du PAPI','2°30′, 2°50′, 3°10′, 3°30′ de l\'extérieur vers la piste','un feu est blanc si l\'angle vu dépasse son réglage, rouge sinon'],
      ['Temps jusqu\'au seuil','t = D / Vs × 60',`${fr(S.d,1)} / ${S.gs} × 60 = ${fr(tl,1)} min`]]);
  },
  tick(c,dt){
    const S=c.S;if(S.run&&!RM){S.d=Math.max(.1,S.d-S.gs/3600*dt*3);S.h=Math.max(0,S.h-S.vz/60*dt*3);if(S.d<=.1||S.h<=0)S.run=false;c.acc=(c.acc||0)+dt;if(c.acc>.15||!S.run){c.acc=0;c.update()}}
    if(!c.t)return;const {T3,ren,scene,cam}=c.t,x=-S.d*1852,y=Math.max(1.5,S.h*FT);cam.position.set(x,y,0);cam.lookAt(300,0,0);
    const p=papi(S.d,S.h);c.lights.forEach((l,i)=>{l.material.color.set(p.lights[i]?0xffffff:0xff3b30);l.scale.setScalar(Math.max(1,(S.d*1852+300)*.0016))});
    ren.render(scene,cam);
  }
});
}
