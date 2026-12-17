/* ===== Météo et altimétrie ===== */
{ /* --- Calages altimétriques --- */
0&&reg({id:'altimetrie',grp:'meteo',tab:'Calages altimétriques',title:'QNH, QFE, niveaux et pièges de l\'altimètre',
  lead:'L\'altimètre mesure une pression. Change le calage, le QNH réel et la température : compare l\'altitude que tu crois avoir et l\'altitude vraie au-dessus du relief.',
  ctl:[{k:'zt',l:'Altitude du terrain de départ',min:0,max:5000,st:50,v:1200,u:'ft'},{k:'qnh',l:'QNH réel dans la région survolée',min:980,max:1045,v:1003,u:'hPa'},{k:'qs',l:'Calage affiché à l\'altimètre',min:960,max:1045,v:1018,u:'hPa'},
    {t:'b',b:[['Caler le QNH',c=>{c.S.qs=c.S.qnh}],['Caler le QFE',c=>{c.S.qs=Math.round(c.S.qnh-c.S.zt/28)}],['Caler 1013',c=>{c.S.qs=1013}]]},
    {k:'hi',l:'Indication de l\'altimètre',min:0,max:10000,st:50,v:3500,u:'ft'},{k:'t',l:'Température au sol',min:-20,max:40,v:2,u:'°C'},{k:'ob',l:'Sommet du relief sous la route',min:0,max:8000,st:50,v:2800,u:'ft'}],
  stage:'<svg class="full"></svg>',
  ret:['QNH : l\'altimètre indique l\'altitude au-dessus du niveau de la mer. QFE : la hauteur au-dessus du terrain. 1013 : le niveau de vol.','1 hPa vaut environ 28 ft (8,5 m) près du sol.','Des hautes vers les basses pressions, du chaud vers le froid : l\'altimètre indique trop haut, attention en bas.','L\'air froid est plus dense : à indication égale, on est plus bas que prévu (environ 4 % par tranche de 10 °C d\'écart).'],
  up(c){
    const S=c.S,w=c.w,h=c.h;if(!w||!h)return;
    const qfe=S.qnh-S.zt/28,ref=Math.abs(S.qs-S.qnh)<.6?'QNH':Math.abs(S.qs-qfe)<.6?'QFE':Math.abs(S.qs-1013)<.6?'1013':'autre';
    const Zp=S.hi-(S.qs-1013.25)*28,hstd=S.hi+(S.qnh-S.qs)*28,Ti=15-2*S.zt/1000,dT=S.t-Ti,ht=S.zt+(hstd-S.zt)*(1+.004*dT),bel=ref==='QFE'?S.zt+S.hi:S.hi,mg=ht-S.ob,a13=(1013.25-S.qnh)*28,a0=(S.qnh-S.qs)*28;
    const top=Math.max(bel,ht,S.ob,S.zt)+1500,bot=Math.min(0,a13,a0)-600,Y=a=>30+(top-a)/(top-bot)*(h-60);
    const tint=dT<-3?'rgba(60,130,230,.10)':dT>3?'rgba(255,120,40,.10)':'none';
    let o=`<rect width="${w}" height="${h}" fill="${tint}"/>`;
    const tr=[[0,0],[w*.17,0],[w*.24,S.zt],[w*.44,S.zt],[w*.56,S.ob*.5],[w*.72,S.ob],[w*.86,S.ob*.45],[w,S.zt*.6]];
    o+=`<path d="M0 ${n1(h)}L${tr.map(p=>n1(p[0])+' '+n1(Y(p[1]))).join('L')}L${w} ${n1(h)}Z" fill="url(#g-grass)" stroke="#5d7a42" stroke-width="2"/><rect x="0" y="${n1(Y(0))}" width="${n1(w*.19)}" height="${n1(h-Y(0))}" fill="#5d97d3" opacity=".8"/>`;
    o+=`<rect x="${n1(w*.27)}" y="${n1(Y(S.zt)-4)}" width="${n1(w*.14)}" height="4" fill="#4a5560"/>`+T(w*.34,Y(S.zt)+20,`terrain ${fr(S.zt)} ft`,'text-anchor="middle" class="halo tk"');
    const line=(a,col,t,dash)=>L(0,Y(a),w,Y(a),`stroke="${col}" stroke-width="1.5" ${dash?'stroke-dasharray="7 5"':''}`)+T(8,Y(a)-6,t,`class="halo" fill="${col}" font-size="13" font-weight="600"`);
    o+=line(0,'#2a6fb0','niveau de la mer',0)+line(a13,'#7c3aed','surface 1013 hPa',1);
    if(Math.abs(a0)>20)o+=line(a0,'#c2410c',`zéro de l'altimètre (calage ${S.qs})`,1);
    const ax=w*.72;
    o+=`<g opacity=".45">${planeIcon(ax,Y(bel),90,1.2,'var(--mut)')}</g>`+T(ax+24,Y(bel)+5,`ce que tu crois : ${fr(bel)} ft`,'class="halo" fill="var(--mut)" font-weight="600"');
    o+=planeIcon(ax,Y(ht),90,1.3,mg<500?'#d62f2f':'var(--ink)')+T(ax-24,Y(ht)+5,`réel : ${fr(ht)} ft`,'text-anchor="end" class="halo" font-weight="700"');
    o+=L(ax,Y(ht)+14,ax,Y(S.ob),`stroke="${mg<500?'#d62f2f':'var(--ok)'}" stroke-width="2" stroke-dasharray="3 3"`)+T(ax+10,(Y(ht)+Y(S.ob))/2+5,`marge ${fr(mg)} ft`,`class="halo" font-weight="700" fill="${mg<500?'var(--bad)':'var(--ok)'}"`);
    const br=(x,a1,a2,t,col)=>L(x,Y(a1),x,Y(a2),`stroke="${col}" stroke-width="2"`)+L(x-5,Y(a1),x+5,Y(a1),`stroke="${col}" stroke-width="2"`)+L(x-5,Y(a2),x+5,Y(a2),`stroke="${col}" stroke-width="2"`)+`<text transform="translate(${n1(x-7)} ${n1((Y(a1)+Y(a2))/2)}) rotate(-90)" text-anchor="middle" class="halo" fill="${col}" font-size="13" font-weight="600">${t}</text>`;
    o+=br(w-70,0,ht,'altitude (QNH)','#2a6fb0')+br(w-40,S.zt,ht,'hauteur (QFE)','#0b9a87')+br(w-12,a13,ht,'niveau (1013)','#7c3aed');
    const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
    c.note(mg<0?`Collision avec le relief : tu crois être à ${fr(bel)} ft, tu es à ${fr(ht)} ft.`:mg<500?`Marge dangereuse : ${fr(mg)} ft au-dessus du relief.`:ref==='autre'?`Calage ${S.qs} hPa : ni le QNH (${S.qnh}), ni le QFE (${fr(qfe)}), ni 1013.`:`Calage ${ref} correct.`,mg<500?'bad':ref==='autre'?'warn':'ok');
    c.figs([['Altitude vraie',fr(ht),'ft',1],['Ce que tu crois',fr(bel),'ft'],['Écart',sg(ht-bel),'ft'],['Niveau de vol','FL'+String(Math.max(0,Math.round(Zp/100))).padStart(3,'0'),''],['QFE du terrain',fr(qfe),'hPa'],['Écart à l\'ISA',sg(dT,1),'°C']]);
    c.fx([['Correspondance pression / altitude','1 hPa ≈ 28 ft (8,5 m)',`${fr(S.qnh-S.qs)} hPa d'écart de calage = <b>${sg((S.qnh-S.qs)*28)} ft</b>`],
      ['QFE','QFE = QNH − Zt / 28',`${S.qnh} − ${fr(S.zt)} / 28 = <b>${fr(qfe,1)} hPa</b>`],
      ['Altitude pression (niveau)','Zp = indication + (1013 − calage) × 28',`${fr(S.hi)} + (1013 − ${S.qs}) × 28 = ${fr(Zp)} ft → FL${String(Math.max(0,Math.round(Zp/100))).padStart(3,'0')}`],
      ['Erreur de calage','altitude vraie = indication + (QNH réel − calage) × 28',`${fr(S.hi)} + (${S.qnh} − ${S.qs}) × 28 = ${fr(hstd)} ft`],
      ['Erreur de température','hauteur vraie ≈ hauteur × (1 + 0,004 × (T − T ISA))',`écart ${sg(dT,1)} °C → ${sg(.4*dT,1)} % sur ${fr(hstd-S.zt)} ft = <b>${fr(ht)} ft</b>`]]);
  }
});
}

{ /* --- Convection et foehn --- */
const gs=T=>.45+.5*(1-clamp((T+40)/70,0,1));
function conv(S){const zi=S.inv>=11000?11000:S.inv,env=z=>z<=zi?S.t-S.g*z/100:S.t-S.g*zi/100-(zi<11000?.2:0)*(Math.min(z,11000)-zi)/100;let Tp=S.t+S.su,Td=Math.min(S.td,S.t),base=null,top=0,pts=[[0,Tp]],dp=[[0,Td]];
  if(Tp<=env(0)+.01)return {env,pts,dp,base:125*(S.t-Td),top:0,real:null};
  for(let z=10;z<=13000;z+=10){if(base==null){Tp-=.1;Td-=.02;if(Tp<=Td){base=z;Td=Tp}}else{Tp-=gs(Tp)*.1;Td=Tp}
    if(z%100===0){pts.push([z,Tp]);if(base==null)dp.push([z,Td])}if(Tp<=env(z)){top=z;break}top=z}
  return {env,pts,dp,base:base??125*(S.t-Math.min(S.td,S.t)),top,real:base};}
function foehn(S){const Td0=Math.min(S.td,S.t),base=125*(S.t-Td0);let T=S.t,Td=Td0,cl=false;
  for(let z=10;z<=S.H;z+=10){if(!cl&&z>=base){cl=true;Td=T}if(cl){T-=gs(T)*.1;Td=T}else{T-=.1;Td-=.02}}
  return {base,cl,Ts:T,Tds:Td,Tl:T+S.H/100,Tdl:Td+.2*S.H/100};}
const RH=(T,Td)=>clamp(100-5*(T-Td),5,100);
0&&reg({id:'thermo',grp:'meteo',tab:'Convection et foehn',title:'Particule d\'air qui monte : nuages, stabilité, foehn',
  lead:'Une particule d\'air se refroidit en montant : à 1 °C par 100 m tant qu\'elle est sèche, moins vite une fois saturée. Selon l\'atmosphère qui l\'entoure, elle s\'arrête ou monte jusqu\'à l\'orage.',
  ctl:[{k:'mo',t:'s',l:'Situation',v:'conv',o:[['conv','Convection au-dessus d\'une plaine'],['foehn','Passage d\'une montagne (foehn)']]},
    {k:'t',l:'Température au sol',min:0,max:40,v:30,u:'°C'},{k:'td',l:'Point de rosée au sol',min:-10,max:30,v:20,u:'°C'},
    {k:'g',l:'Gradient de l\'atmosphère',min:.3,max:1.2,st:.05,v:.85,f:v=>fr(v,2)+' °C/100 m',when:S=>S.mo==='conv'},{k:'su',l:'Surchauffe de la particule au départ',min:0,max:4,st:.5,v:3,u:'°C',d:1,when:S=>S.mo==='conv'},{k:'inv',l:'Couche stable à partir de',min:1000,max:11000,st:250,v:3000,f:v=>v>=11000?'aucune':fr(v)+' m',when:S=>S.mo==='conv'},
    {k:'H',l:'Altitude du sommet',min:500,max:4000,st:100,v:2500,u:'m',when:S=>S.mo==='foehn'}],
  stage:'<svg class="full"></svg>',
  ret:['Air sec : 1 °C par 100 m. Air saturé : environ 0,5 °C par 100 m près du sol, davantage en altitude. Point de rosée : −0,2 °C par 100 m.','Base des cumulus ≈ 125 m × (T − Td), soit environ 400 ft par degré d\'écart.','Si l\'atmosphère se refroidit plus vite que la particule, celle-ci continue de monter : l\'air est instable, les nuages bourgeonnent.','Foehn : l\'air perd son humidité en pluie au vent du relief, puis redescend sec et se réchauffe à 1 °C par 100 m : il arrive plus chaud et plus sec.'],
  up(c){
    const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const Td0=Math.min(S.td,S.t);let o='';
    if(S.mo==='conv'){
      const r=conv(S),zmax=12000,cw=w*.7,F=frame(56,18,cw-70,h-66,[-50,45],[0,zmax],[-40,-20,0,20,40],[0,2000,4000,6000,8000,10000,12000],'Température (°C)','Altitude (m)',v=>fr(v),v=>fr(v));o+=F.o;
      for(let t0=-40;t0<=100;t0+=10)o+=L(F.X(t0),F.Y(0),F.X(t0-120),F.Y(12000),'stroke="var(--line)" stroke-dasharray="2 6"');
      o+=`<clipPath id="thc"><rect x="56" y="18" width="${cw-70}" height="${h-66}"/></clipPath><g clip-path="url(#thc)">`;
      const ev=[];for(let z=0;z<=zmax;z+=250)ev.push([F.X(r.env(z)),F.Y(z)]);
      o+=`<path d="${PL(ev)}" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="${PL(r.pts.map(p=>[F.X(p[1]),F.Y(p[0])]))}" fill="none" stroke="#ff5a1f" stroke-width="3"/><path d="${PL(r.dp.map(p=>[F.X(p[1]),F.Y(p[0])]))}" fill="none" stroke="#0b9a87" stroke-width="2" stroke-dasharray="6 4"/>`;
      if(r.real!=null)o+=L(56,F.Y(r.real),cw-14,F.Y(r.real),'stroke="var(--skyi)" stroke-dasharray="4 4"')+T(cw-18,F.Y(r.real)-6,`base ${fr(r.real)} m`,'text-anchor="end" class="halo" fill="var(--skyi)" font-weight="700"');
      if(r.top>0)o+=L(56,F.Y(r.top),cw-14,F.Y(r.top),'stroke="#ff5a1f" stroke-dasharray="2 4"')+T(cw-18,F.Y(r.top)-6,`sommet ${fr(r.top)} m`,'text-anchor="end" class="halo" fill="#c2410c" font-weight="700"');
      o+='</g>'+T(F.X(r.env(9000))+6,F.Y(9000),'atmosphère','class="halo" font-weight="600"')+T(F.X(-48),F.Y(11500),'orange : particule · pointillé vert : point de rosée','class="tk halo"');
      const kx=cw+(w-cw)/2,cl=r.real!=null&&r.top>r.real,dep=cl?r.top-r.real:0,ty=!r.top?'Pas d\'ascendance':!cl?'Thermiques sans nuage':dep<1500?'Cumulus de beau temps':(r.top<6000?'Cumulus bourgeonnant':'Cumulonimbus : orage');
      o+=`<rect x="${n1(cw)}" y="18" width="${n1(w-cw)}" height="${n1(F.Y(0)-18)}" fill="url(#g-sky)" opacity=".5"/><rect x="${n1(cw)}" y="${n1(F.Y(0))}" width="${n1(w-cw)}" height="${n1(h-F.Y(0))}" fill="url(#g-grass)"/>`;
      if(cl){const yb=F.Y(r.real),yt=F.Y(r.top),bw=Math.min((w-cw)*.42,40+dep/60);let p=`M${n1(kx-bw)} ${n1(yb)}`;const n=6;for(let i=0;i<=n;i++){const yy=yb+(yt-yb)*i/n,xx=kx-bw*(1-.25*i/n)-8*Math.sin(i*1.7);p+=`Q${n1(xx-14)} ${n1(yy+8)} ${n1(xx)} ${n1(yy)}`}
        p+=`L${n1(kx+bw*.75)} ${n1(yt)}`;for(let i=n;i>=0;i--){const yy=yb+(yt-yb)*i/n,xx=kx+bw*(1-.25*i/n)+8*Math.sin(i*1.3);p+=`Q${n1(xx+14)} ${n1(yy-8)} ${n1(xx)} ${n1(yy)}`}p+='Z';
        o+=(r.top>=6000?`<path d="M${n1(kx-bw*.6)} ${n1(yt+20)}L${n1(kx-bw*1.6)} ${n1(yt)}Q${n1(kx)} ${n1(yt-10)} ${n1(kx+bw*1.7)} ${n1(yt)}L${n1(kx+bw*.7)} ${n1(yt+20)}Z" fill="url(#g-cv0)" stroke="#b9c6d3" filter="url(#f-cl)"/>`:'')+cloud(kx,(yb+yt)/2,bw*2,yb-yt,'#fff');
        if(dep>4000)for(let i=-2;i<=2;i++)o+=L(kx+i*10,yb+6,kx+i*10-6,F.Y(0)-6,'stroke="#2a7fd6" stroke-width="2" stroke-dasharray="6 6"')}
      o+=T(kx,F.Y(0)+22,ty,'text-anchor="middle" font-weight="700" class="halo"');
      const stab=S.g>1?'absolument instable':S.g<.5?'stable':'instable seulement une fois saturée (instabilité conditionnelle)';
      c.note(`Atmosphère ${stab}. ${ty}.`,ty.startsWith('Cumulonimbus')?'bad':'');
      c.figs([['Base (règle)',fr(125*(S.t-Td0)),'m',1],['Base (règle)',fr(Math.round(125*(S.t-Td0)/FT/100)*100),'ft'],['Base de la particule',r.real!=null?fr(r.real):'—','m'],['Sommet',r.top?fr(r.top):'—','m'],['Nuage',cl?fr(dep):'0','m d\'épaisseur'],['Humidité ≈',fr(RH(S.t,Td0)),'%']]);
      c.fx([['Adiabatique sèche','−1 °C / 100 m',`au sol ${S.t} °C (+ ${fr(S.su,1)} de surchauffe)`],['Point de rosée de la particule','−0,2 °C / 100 m','la particule et son point de rosée se rapprochent de 0,8 °C par 100 m'],
        ['Base des cumulus','base ≈ 125 m × (T − Td) ≈ 400 ft × (T − Td)',`125 × (${S.t} − ${Td0}) = <b>${fr(125*(S.t-Td0))} m</b>`],['Adiabatique saturée','≈ 0,45 à 0,9 °C / 100 m selon la température','la vapeur qui condense libère de la chaleur'],
        ['Stabilité','comparer le gradient de l\'atmosphère à 1 et à ≈ 0,6 °C / 100 m',`gradient ${fr(S.g,2)} °C/100 m : ${stab}`]]);
    }else{
      const r=foehn(S),zmax=Math.max(S.H,r.base)+900,X0=40,X1=w-40,mx=(X0+X1)/2,Y=z=>h-46-(z/zmax)*(h-90),hw=(X1-X0)*.32;
      o+=`<rect width="${w}" height="${h}" fill="transparent"/>`;
      o+=`<path d="M0 ${n1(Y(0))}L${n1(mx-hw*1.3)} ${n1(Y(0))}C${n1(mx-hw*.6)} ${n1(Y(0))} ${n1(mx-hw*.3)} ${n1(Y(S.H))} ${n1(mx)} ${n1(Y(S.H))}C${n1(mx+hw*.3)} ${n1(Y(S.H))} ${n1(mx+hw*.6)} ${n1(Y(0))} ${n1(mx+hw*1.3)} ${n1(Y(0))}L${w} ${n1(Y(0))}L${w} ${h}L0 ${h}Z" fill="url(#g-grass)" stroke="#5d7a42" stroke-width="2"/>`;
      const fx=z=>{const f=Math.min(1,z/S.H);return mx-hw*1.3+(hw*1.3)*Math.pow(f,.7)};
      o+=`<path d="M${n1(X0)} ${n1(Y(0)-14)}L${n1(mx-hw*1.3)} ${n1(Y(0)-14)}Q${n1(mx-hw*.4)} ${n1(Y(S.H*.6))} ${n1(mx)} ${n1(Y(S.H)-24)}Q${n1(mx+hw*.4)} ${n1(Y(S.H*.6))} ${n1(mx+hw*1.3)} ${n1(Y(0)-14)}L${n1(X1)} ${n1(Y(0)-14)}" fill="none" stroke="#ff5a1f" stroke-width="3" stroke-dasharray="10 6"/>`;
      o+=arr(X1-60,Y(0)-14,X1,Y(0)-14,'#ff5a1f',3,12);
      if(r.cl){const yb=Y(r.base);o+=L(X0,yb,mx,yb,'stroke="var(--skyi)" stroke-dasharray="4 4"')+T(X0+4,yb-6,`condensation ${fr(r.base)} m`,'class="halo" fill="var(--skyi)" font-weight="600"');
        for(let i=0;i<5;i++){const z=r.base+(S.H-r.base)*(i+.5)/5+150,x=fx(Math.min(S.H,z))-20;o+=`<ellipse cx="${n1(x)}" cy="${n1(Y(z)-10)}" rx="${n1(26+i*3)}" ry="14" fill="#fff" stroke="#9fb0c0"/>`}
        for(let i=0;i<5;i++){const x=fx(r.base+(S.H-r.base)*i/5)-30;o+=L(x,Y(r.base)+6,x-8,Y(0)-30,'stroke="#2a7fd6" stroke-width="2" stroke-dasharray="6 6"')}}
      const tag=(x,z,t1,t2,anchor='middle')=>T(x,Y(z)-34,t1,`text-anchor="${anchor}" font-weight="700" class="halo"`)+T(x,Y(z)-16,t2,`text-anchor="${anchor}" class="tk halo"`);
      o+=tag(X0+4,0,`${fr(S.t,1)} °C`,`Td ${fr(Td0,1)} °C · HR ≈ ${fr(RH(S.t,Td0))} %`,'start')+tag(mx,S.H+250,`sommet ${fr(r.Ts,1)} °C`,r.cl?'saturé':`Td ${fr(r.Tds,1)} °C`)+tag(X1-4,0,`${fr(r.Tl,1)} °C`,`Td ${fr(r.Tdl,1)} °C · HR ≈ ${fr(RH(r.Tl,r.Tdl))} %`,'end');
      o+=T(X0+4,Y(0)+30,'au vent','class="tk"')+T(X1-4,Y(0)+30,'sous le vent : air chaud et sec','text-anchor="end" class="tk"');
      const svg0=c.q('svg');svg0.setAttribute('viewBox',`0 0 ${w} ${h}`);svg0.innerHTML=o;
      c.note(r.cl?`Effet de foehn : l'air arrive sous le vent ${fr(r.Tl-S.t,1)} °C plus chaud et beaucoup plus sec.`:'Pas de condensation au vent : l\'air redescend à la même température, pas d\'effet de foehn.',r.cl?'':'warn');
      c.figs([['T au vent',fr(S.t,1),'°C'],['T sous le vent',fr(r.Tl,1),'°C',1],['Gain',sg(r.Tl-S.t,1),'°C'],['Td sous le vent',fr(r.Tdl,1),'°C'],['HR sous le vent ≈',fr(RH(r.Tl,r.Tdl)),'%'],['Condensation',fr(r.base),'m']]);
      c.fx([['Montée au vent, air sec','−1 °C / 100 m',`jusqu'à ${fr(Math.min(r.base,S.H))} m`],['Montée au vent, air saturé','≈ −0,5 °C / 100 m',r.cl?`de ${fr(r.base)} à ${fr(S.H)} m : sommet à ${fr(r.Ts,1)} °C`:'pas de saturation'],
        ['Descente sous le vent','+1 °C / 100 m (air sec)',`${fr(r.Ts,1)} + ${fr(S.H/100,1)} = <b>${fr(r.Tl,1)} °C</b>`],['Humidité relative','HR ≈ 100 − 5 × (T − Td)',`sous le vent : ≈ ${fr(RH(r.Tl,r.Tdl))} %`]]);
      return;
    }
    const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
  }
});
}
