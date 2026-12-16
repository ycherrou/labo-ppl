/* ===== Pilotage : décrochage, arrondi, vent traversier ===== */
{ /* --- Décrochage et récupération --- */
const PH=[[0,'Vol normal','Incidence faible, filets d\'air collés à l\'aile.'],[5,'Approche du décrochage','La vitesse baisse, on cabre pour garder l\'altitude : l\'incidence augmente.'],[7,'Avertisseur','L\'avertisseur de décrochage retentit, les commandes deviennent molles, des vibrations apparaissent.'],[8.5,'Décrochage','L\'écoulement décolle sur l\'extrados, la portance chute : le nez s\'abaisse.'],[9.5,'Récupération','Manche en avant pour diminuer l\'incidence, ailes à plat, pleine puissance.'],[11.5,'Retour au vol normal','Reprise du palier ou de la montée à une vitesse sûre, sans redécrocher.']];
const alSeq=t=>t<5?4+t*1.3:t<8.5?10.5+(t-5)*2.1:t<9.5?17.8-(t-8.5)*6:t<11.5?11.8-(t-9.5)*3:Math.max(4,5.8-(t-11.5)*.5);
reg({id:'decrochage',grp:'pilot',tab:'Décrochage',title:'Décrochage et récupération',
  lead:'L\'aile décroche quand l\'incidence dépasse sa valeur critique, quelle que soit la vitesse. Fais varier l\'incidence ou lance la séquence complète.',
  ctl:[{k:'al',l:'Incidence',min:0,max:20,st:.5,v:6,d:1,u:'°'},{k:'vo',t:'s',l:'Volets',v:'0',o:[['0','Rentrés'],['30','Sortis (atterrissage)']]},{k:'inc',l:'Inclinaison',min:0,max:60,v:0,u:'°'},{t:'b',b:[['Séquence complète',c=>{c.st.t=0;c.st.play=true}],['Arrêter',c=>{c.st.play=false}]]}],
  stage:'<svg class="full"></svg>',
  ret:['Le décrochage est lié à l\'incidence, pas directement à la vitesse : on peut décrocher à n\'importe quelle vitesse en tirant trop fort.','La vitesse de décrochage augmente avec la masse et le facteur de charge : Vs en virage = Vs × √n.','Signes : avertisseur, commandes molles, vibrations (buffeting), nez qui s\'abaisse, parfois une aile qui tombe.','Vs varie comme la racine carrée de la masse : 20 % plus lourd, environ 10 % de vitesse de décrochage en plus. En approche, on vole vers 1,3 × Vs0.','Récupération : diminuer l\'incidence d\'abord, puis ailes à plat et puissance. Garder le palonnier neutre ou contre l\'aile qui tombe, jamais les ailerons pour la relever en limite de décrochage.'],
  foot:'Valeurs d\'un avion école fictif : Vs volets rentrés 48 kt, volets sortis 41 kt. Les vitesses de ton avion sont dans son manuel de vol.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const fl=S.vo==='30',ac=fl?15:16.5,aw=ac-2.5,al=c.st.play?alSeq(c.st.t||0):S.al,stall=al>=ac,warn=al>=aw;
    const cz=a=>{const k=fl?.45:0;return a<=ac?.25+k+.085*a:Math.max(.6+k,.25+k+.085*ac-(a-ac)*.18)},n=1/Math.cos(S.inc*DEG),vs=(fl?41:48)*Math.sqrt(n);
    const cx=w*.5,cy=h*.3,ch=Math.min(w*.5,h*.5,380),rot=al;let o='';
    // filets d'air
    for(let i=-3;i<=3;i++){const y0=cy+i*ch*.11;let p=`M${n1(cx-ch*.95)} ${n1(y0)}`;const up=i<0,near=Math.abs(i)<=1;
      if(stall&&up&&i>=-2){p+=` C${n1(cx-ch*.5)} ${n1(y0-ch*.04)} ${n1(cx-ch*.3)} ${n1(y0-ch*.12)} ${n1(cx-ch*.15)} ${n1(y0-ch*.12)}`;o+=`<path d="${p}" fill="none" stroke="#2563eb" stroke-width="2" opacity=".75"/>`;
        for(let k=0;k<4;k++){const sx=cx-ch*.05+k*ch*.14,sy=cy-ch*.06-((k+i)%2)*ch*.05+Math.sin((c.st.t||0)*6+k)*3;o+=`<path d="M${n1(sx-9)} ${n1(sy)}a9 9 0 1 1 9 9" fill="none" stroke="#e0483e" stroke-width="2"/>`}continue}
      const bump=(up?-1:1)*(near?ch*.06:ch*.03)*(1+al/10)*(up?1:.4);p+=` C${n1(cx-ch*.45)} ${n1(y0+bump*.2)} ${n1(cx-ch*.25)} ${n1(y0+bump)} ${n1(cx)} ${n1(y0+bump)} S${n1(cx+ch*.5)} ${n1(y0+bump*.2)} ${n1(cx+ch*.95)} ${n1(y0+(up?al*1.2:al*.6))}`;
      o+=`<path d="${p}" fill="none" stroke="#2563eb" stroke-width="2" opacity=".75"/>`}
    o+=arr(cx-ch*.95,cy+ch*.42,cx-ch*.6,cy+ch*.42,'var(--mut)',2.5,9)+T(cx-ch*.95,cy+ch*.42-8,'vent relatif','class="tk halo"');
    o+=`<g transform="translate(${n1(cx)} ${n1(cy)}) rotate(${n1(rot)})"><path d="M${n1(-ch/2)} 0C${n1(-ch/2)} ${n1(-ch*.07)} ${n1(-ch*.3)} ${n1(-ch*.1)} ${n1(-ch*.1)} ${n1(-ch*.09)}C${n1(ch*.15)} ${n1(-ch*.07)} ${n1(ch*.4)} ${n1(-ch*.02)} ${n1(ch/2)} 0C${n1(ch*.3)} ${n1(ch*.02)} ${n1(-ch*.2)} ${n1(ch*.035)} ${n1(-ch*.4)} ${n1(ch*.03)}C${n1(-ch*.48)} ${n1(ch*.025)} ${n1(-ch/2)} ${n1(ch*.01)} ${n1(-ch/2)} 0Z" fill="url(#g-foil)" stroke="#2b3743" stroke-width="1.5" filter="url(#f-sh)"/>`+L(-ch*.6,0,ch*.6,0,'stroke="var(--mut)" stroke-dasharray="5 4"')+`</g>`;
    o+=L(cx-ch*.62,cy,cx,cy,'stroke="#ff5a1f" stroke-dasharray="4 4"')+arc(cx,cy,ch*.58,270,270+Math.max(al,.01),'stroke="#ff5a1f" stroke-width="3"')+T(cx-ch*.62,cy-ch*.06,`α = ${fr(al,1)}°`,'text-anchor="end" font-weight="700" fill="#ff5a1f" class="halo"');
    if(warn)o+=`<g><rect x="${n1(cx-80)}" y="${n1(cy+ch*.28)}" width="160" height="32" rx="6" fill="${stall?'#e0483e':'#e8b400'}"/>`+T(cx,cy+ch*.28+21,stall?'DÉCROCHAGE':'AVERTISSEUR','text-anchor="middle" font-weight="800" fill="#fff"')+'</g>';
    // courbe Cz(α)
    const gx=Math.max(60,w*.2),gy=h*.62,gw=w-2*gx,gh=h*.28,F=frame(gx,gy,gw,gh,[0,20],[0,2.2],[0,5,10,15,20],[0,1,2],'α (°)','Cz');o+=F.o;
    let pp=[];for(let a=0;a<=20;a+=.25)pp.push([F.X(a),F.Y(cz(a))]);o+=`<path d="${PL(pp)}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`+L(F.X(ac),gy,F.X(ac),gy+gh,'stroke="#e0483e" stroke-dasharray="4 4"')+T(F.X(ac)+4,gy+12,'incidence critique','class="tk" fill="#e0483e"')+C(F.X(al),F.Y(cz(al)),7,'fill="#ff5a1f" stroke="#fff" stroke-width="2"');
    svgOut(c,o);
    const ph=c.st.play?PH.reduce((a,p)=>(c.st.t||0)>=p[0]?p:a,PH[0]):stall?PH[3]:warn?PH[2]:al>10?PH[1]:PH[0];c.note(`<b>${ph[1]}</b> · ${ph[2]}`,stall?'bad':warn?'warn':'ok');
    c.figs([['Facteur de charge',fr(n,2),''],['Vs (volets '+(fl?'sortis':'rentrés')+')',fr(vs),'kt',1],['Cz',fr(cz(al),2),'']]);
    c.extra(`<h3 class="sub" style="margin-top:0">Récupération (générique)</h3><ol class="steps"><li><b>Diminuer l'incidence</b><span>Manche en avant jusqu'à disparition des signes du décrochage.</span></li><li><b>Ailes à plat</b><span>Palonnier pour contrer une aile qui tombe, ailerons au neutre.</span></li><li><b>Puissance</b><span>Pleine puissance pour limiter la perte d'altitude.</span></li><li><b>Reprendre</b><span>Remontée progressive, sans tirer trop fort pour ne pas redécrocher.</span></li></ol>`);
    c.fx([['Vitesse de décrochage en virage','Vs virage = Vs × √n',`${fr(fl?41:48)} × √${fr(n,2)} = ${fr(vs)} kt`],['Facteur de charge','n = 1 / cos φ',`1 / cos ${S.inc}° = ${fr(n,2)}`]])},
  tick(c,dt){if(c.st.play&&!RM){advance(c,dt,14,false);c.acc=(c.acc||0)+dt;if(c.acc>.05){c.acc=0;this.up(c)}if(!c.st.play){c.S.al=Math.round(alSeq(14)*2)/2;c.update()}}}
});
}

{ /* --- L'arrondi --- */
function traj(hf,mode){const pts=[],dt=.05,v0=65,vz0=8.3;let t=0,h=80,x=0,v=v0,vz=-vz0,ph='app',out=null,vzT=0,tf=null;
  while(t<40){if(ph==='app'&&h<=hf){ph=mode==='rg'?'rg':'fl';tf=t}
    if(ph==='fl'){vz=-vz0*Math.exp(-(t-tf)/2.4);v=Math.max(40,v0-4*(t-tf));if(v<=46&&h>.5){ph='st';out='haut'}}
    if(ph==='st'){vz-=32*dt*.5;v=Math.max(40,v-1*dt)}
    if(ph==='rg'){vz=Math.min(8.3,vz+6*dt);v=Math.min(70,v+2*dt)}
    h+=vz*dt;x+=v*1.688*dt;pts.push([t,x,Math.max(0,h),vz,v,ph]);
    if(h<=0){vzT=-vz*60;if(!out)out=vzT>360?'bas':'bon';break}if(ph==='rg'&&h>120)break;t+=dt}
  return {pts,out:mode==='rg'?'rg':out,vzT}}
reg({id:'arrondi',grp:'pilot',tab:'Arrondi',title:'L\'arrondi et la remise de gaz',
  lead:'En courte finale, l\'arrondi transforme la descente en un palier juste au-dessus de la piste. Choisis la hauteur à laquelle tu commences l\'arrondi et regarde le résultat.',
  ctl:[{k:'hf',l:'Hauteur de début d\'arrondi',min:2,max:40,v:14,u:'ft'},{k:'m',t:'s',l:'Manœuvre',v:'at',o:[['at','Atterrissage'],['rg','Remise de gaz']]},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['L\'arrondi commence à quelques mètres du sol : le regard se porte loin devant, en bout de piste, pour juger la hauteur.','Trop tôt : l\'avion « flotte » haut, perd sa vitesse et peut tomber sur la piste. Trop tard : toucher dur, rebond, risque de toucher sur la roue avant.','En cas de doute (rebond, trop long, trop haut, piste occupée) : remise de gaz, sans hésiter.','Remise de gaz : plein gaz, assiette de montée, volets rentrés par crans, vario positif, puis message radio.'],
  foot:'Modèle simplifié, avion école fictif : approche à 65 kt et 500 ft/min, décrochage vers 46 kt.',
  init(c){c.st.play=!RM;c.st.t=0},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const R=traj(S.hf,S.m);c.R=R;const P=R.pts,xmax=P[P.length-1][1]+300,g=h*.8,ky=h*.6/90,kx=(w-60)/Math.max(xmax,1200),X=x=>30+x*kx,Y=v=>g-v*ky;
    let o=`<rect width="${w}" height="${n1(g)}" fill="url(#g-sky)" opacity=".6"/><rect x="0" y="${n1(g)}" width="${w}" height="${n1(h-g)}" fill="url(#g-grass)"/><rect x="${n1(X(P.find(p=>p[2]<20)?.[1]||0)-30)}" y="${n1(g)}" width="${n1(w)}" height="10" fill="url(#g-runway)"/>`;
    for(const ft of [10,20,50]){o+=L(0,Y(ft),w,Y(ft),'class="gl"')+T(6,Y(ft)-4,ft+' ft','class="tk halo"')}
    o+=`<path d="${PL(P.map(p=>[X(p[1]),Y(p[2])]))}" fill="none" stroke="#ff5a1f" stroke-width="2.5" stroke-dasharray="7 5"/>`;
    const i=Math.min(P.length-1,Math.floor((c.st.t||0)/.05)),p=P[i],pitch=p[5]==='app'?-2:p[5]==='rg'?8:p[5]==='st'?-4:clamp(2+(8.3+p[3])*.9,0,10);o+=sideplane(X(p[1]),Y(p[2])-10,pitch,1.6,'var(--ink)');
    const fp=P.find(q=>q[5]!=='app');if(fp)o+=C(X(fp[1]),Y(fp[2]),6,'fill="#2563eb"')+T(X(fp[1]),Y(fp[2])-14,S.m==='rg'?'remise de gaz':'début de l\'arrondi','text-anchor="middle" class="tk halo" fill="#1d4ed8"');
    svgOut(c,o);
    const msg={bon:['Bon arrondi : l\'avion touche doucement, à faible vitesse verticale.','ok'],bas:['Arrondi trop tardif : toucher dur, risque de rebond ou de toucher sur la roue avant.','bad'],haut:['Arrondi trop haut : l\'avion s\'arrête de descendre loin du sol, perd sa vitesse et tombe sur la piste.','bad'],rg:['Remise de gaz : plein gaz, assiette de montée, volets par crans, vario positif.','ok']}[R.out||'bon'];
    c.note(msg[0],msg[1]);c.figs([['Hauteur',fr(p[2]),'ft'],['Vitesse',fr(p[4]),'kt'],['Vz',fr(p[3]*60),'ft/min'],...(S.m==='at'?[['Vz au toucher',fr(R.vzT),'ft/min',1]]:[])]);
    c.fx([['Taux de descente sur un plan de 3°','Vz (ft/min) ≈ 5 × vitesse sol (kt)','65 kt → ≈ 325 ft/min ; ici l\'approche est plus pentue (500 ft/min)']])},
  tick(c,dt){if(!c.R||RM)return;const dur=c.R.pts.length*.05+1.2;if(advance(c,dt,dur,true)){c.acc=(c.acc||0)+dt;if(c.acc>.04){c.acc=0;this.up(c)}}}
});
}

{ /* --- Atterrissage par vent de travers --- */
reg({id:'ventravers',grp:'pilot',tab:'Vent de travers',title:'Atterrissage par vent de travers',
  lead:'La composante traversière pousse l\'avion hors de l\'axe. Compare les deux techniques : l\'approche en crabe puis le décrabage, ou l\'aile basse.',
  ctl:[{k:'wd',l:'Vent : direction',min:180,max:360,st:5,v:310,f:v=>hdg(v)},{k:'wv',l:'Vent : force',min:0,max:30,v:15,u:'kt'},{k:'m',t:'s',l:'Technique',v:'cr',o:[['cr','Crabe puis décrabage'],['ab','Aile basse']]},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['Composante traversière = vent × sin(angle entre le vent et la piste) ; composante de face = vent × cos(angle).','Règle pratique : 30° donne 50 % du vent en travers, 45° environ 70 %, 60° environ 90 %.','Crabe : l\'avion garde un cap décalé vers le vent pour suivre l\'axe, puis s\'aligne au palonnier juste avant le toucher.','Aile basse : on incline l\'avion du côté du vent et on garde l\'axe au palonnier opposé ; on touche d\'abord sur la roue au vent.','Ne dépasse pas le vent traversier maximal démontré indiqué dans le manuel de vol.'],
  foot:'Piste 27 imaginaire, approche à 65 kt. Le Cessna 172, par exemple, annonce 15 kt de vent traversier démontré.',
  init(c){c.st.play=!RM;c.st.t=0},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const rel=(S.wd-270)*DEG,xw=S.wv*Math.sin(rel),hw=S.wv*Math.cos(rel),dr=Math.asin(clamp(xw/65,-1,1))/DEG,u=clamp((c.st.t||0)/8,0,1);
    const rx=w*.5,rw=Math.min(w*.12,70),top=h*.06,thr=h*.5;let o=fieldsBg(w,h,11,.95)+`<rect x="${n1(rx-rw/2-10)}" y="${n1(top-10)}" width="${n1(rw+20)}" height="${n1(thr-top+20)}" fill="#9fb27f" opacity=".9"/><rect x="${n1(rx-rw/2)}" y="${n1(top)}" width="${n1(rw)}" height="${n1(thr-top)}" fill="url(#g-runway)" stroke="#e8e8e8" stroke-width="1.5"/>`;
    for(let y=top+20;y<thr-30;y+=40)o+=L(rx,y,rx,y+20,'stroke="#fff" stroke-width="3"');o+=T(rx,thr-10,'27','text-anchor="middle" font-weight="800" fill="#fff" font-size="20"')+L(rx,thr,rx,h,'stroke="#fff" stroke-dasharray="4 8" opacity=".6"');
    const ay=h-(h-thr*.6)*u-30,dec=S.m==='cr'?(ay<thr+20?dr*clamp((thr+20-ay)/60,0,1):0):0,hd=S.m==='cr'?dr-dec:0;
    o+=planeIcon(rx,ay,hd,1.8,'#ff5a1f');
    const wx=w-70,wy=70,[ax,ay2]=pol(wx,wy,40,S.wd-270),[bx,by]=pol(wx,wy,-28,S.wd-270);o+=C(wx,wy,48,'fill="#fff" fill-opacity=".85" stroke="var(--line)"')+arr(ax,ay2,bx,by,'#2563eb',3,10)+T(wx,wy+68,`${hdg(S.wd)} / ${S.wv} kt`,'text-anchor="middle" font-weight="700" fill="#fff"');
    if(S.m==='ab'){const bk=clamp(Math.abs(dr)*.8,0,15)*Math.sign(xw),fx=w*.16,fy=h*.72;o+=`<rect x="${n1(fx-80)}" y="${n1(fy-60)}" width="160" height="120" rx="10" fill="#fff" stroke="var(--line)"/><g transform="translate(${n1(fx)} ${n1(fy)}) rotate(${n1(bk)})"><rect x="-60" y="-3" width="120" height="6" rx="3" fill="var(--ink)"/><circle r="10" fill="var(--ink)"/><rect x="-2" y="-28" width="4" height="22" fill="var(--ink)"/></g>`+T(fx,fy+52,'vue de face : aile au vent basse','text-anchor="middle" font-size="12" fill="#111"')}
    else o+=T(rx+rw/2+12,ay+4,Math.abs(hd)>.5?`cap décalé de ${fr(Math.abs(hd))}°`:'aligné sur l\'axe','font-weight="700" fill="#fff"');
    svgOut(c,o);const lim=Math.abs(xw)>15;
    c.note(lim?`Vent traversier de ${fr(Math.abs(xw))} kt : au-delà de ce que démontre l'avion d'exemple (15 kt). Choisis une autre piste ou un autre terrain.`:S.m==='cr'?'En crabe, l\'avion suit l\'axe nez décalé vers le vent ; juste avant le toucher, le palonnier l\'aligne sur la piste.':'En aile basse, l\'avion reste aligné : l\'inclinaison compense la dérive et le palonnier opposé garde l\'axe.',lim?'bad':'ok');
    c.figs([['Vent traversier',fr(Math.abs(xw)),'kt',1],['Vent de face',fr(hw),'kt'],['Dérive',fr(Math.abs(dr)),'°']]);
    c.fx([['Composante traversière','Xw = V × sin θ',`${S.wv} × sin ${fr(Math.abs(w180(S.wd-270)))}° = ${fr(Math.abs(xw),1)} kt`],['Dérive','sin X = Xw / Vp',`X ≈ ${fr(Math.abs(dr),1)}°`]])},
  tick(c,dt){if(RM)return;if(advance(c,dt,9.5,true)){c.acc=(c.acc||0)+dt;if(c.acc>.04){c.acc=0;this.up(c)}}}
});
}
