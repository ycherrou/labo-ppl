/* ===== Connaissance de l'aéronef ===== */
const mixc=(a,b,t)=>{const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=p(a),B=p(b);t=clamp(t,0,1);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const pt2=a=>n1(a[0])+' '+n1(a[1]);
const alongP=(P,f)=>{const sg=[];let Lt=0;for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);sg.push(l);Lt+=l}let d=clamp(f,0,1)*Lt;for(let i=0;i<sg.length;i++){if(d<=sg[i]){const u=d/(sg[i]||1);return [P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u]}d-=sg[i]}return P[P.length-1]};
/* noms des pièces : en clair si la place le permet, sinon pastilles numérotées et légende */
const callouts=(items,M,big,lx,rx)=>{let o='';const leg=[];items.forEach((it,i)=>{const [t,ax,ay,side,ly]=it,[sx,sy]=M(ax,ay);
  if(big){const yy=M(0,ly)[1],tx=side<0?lx:rx;o+=`<path d="M${n1(sx)} ${n1(sy)}L${n1(tx+(side<0?5:-5))} ${n1(yy-4)}" fill="none" stroke="var(--mut)" stroke-width="1"/>`+C(sx,sy,2.6,'fill="var(--ink)" stroke="var(--stage)" stroke-width="1"')+T(tx,yy,t,`text-anchor="${side<0?'end':'start'}" font-size="12.5" font-weight="600" class="halo"`)}
  else{o+=C(sx,sy,8.5,'fill="#ff5a1f" stroke="#fff" stroke-width="1.5"')+T(sx,sy+3.6,i+1,'text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff"');leg.push(t)}});
  return {o,leg:leg.length?`<h3 class="sub" style="margin-top:0">Pièces repérées</h3><ol class="lgd">${leg.map(x=>`<li>${x}</li>`).join('')}</ol>`:''}};
const tachG=(x,y,r,rpm)=>{const a=v=>-135+clamp(v,0,3000)/3000*270;let o=dial(x,y,r);for(let v=0;v<=3000;v+=500){const [x1,y1]=pol(x,y,r-2,a(v)),[x2,y2]=pol(x,y,r-11,a(v)),[x3,y3]=pol(x,y,r-24,a(v));o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="2"')+(r>=46?wtxt(x3,y3+5,v/100,Math.max(9,r*.13)):'')}
  return o+arc(x,y,r-6,a(2100),a(2700),'stroke="#3fae6a" stroke-width="5"')+needle(x,y,r*.84,a(rpm))+(r>=46?wtxt(x,y+r*.42,'tr/min ×100',Math.max(8,r*.11)):'')};

{ /* --- Moteur à 4 temps et magnétos --- */
const PH=[['Admission','La soupape d\'admission est ouverte : le piston descend et aspire le mélange air-essence venu du carburateur.','#8ec5f5'],['Compression','Les deux soupapes sont fermées : le piston remonte et comprime le mélange.','#3f86d4'],['Combustion et détente','Les bougies enflamment le mélange un peu avant le point mort haut : les gaz brûlés repoussent le piston, c\'est le seul temps moteur.','#ff7a2f'],['Échappement','La soupape d\'échappement s\'ouvre : le piston remonte et chasse les gaz brûlés.','#9aa2a9']];
const IO=705,EO=520,VL=215,SPK=340,CX=160,CY=470,R=45,LR=150,DK=226;
const lift=(cy,a)=>{const d=((cy-a)%720+720)%720;return d<VL?Math.sin(d/VL*Math.PI):0};
const INP=[[-30,152],[20,152],[62,153],[92,160],[112,174],[124,194],[134,218],[142,240]],EXP=INP.map(p=>[320-p[0],p[1]]).reverse();
const UI=[-Math.sin(16*DEG),-Math.cos(16*DEG)],UE=[Math.sin(16*DEG),-Math.cos(16*DEG)],SI=[124,196],SE=[196,196];
function valve(S0,u,Lf){const n=[-u[1],u[0]],H=[S0[0]-u[0]*Lf,S0[1]-u[1]*Lf],P=(k,m,B=H)=>[B[0]+u[0]*k+n[0]*m,B[1]+u[1]*k+n[1]*m];
  let s=`<path d="M${pt2(P(30,-6,S0))}L${pt2(P(30,6,S0))}L${pt2(P(54,6,S0))}L${pt2(P(54,-6,S0))}Z" fill="#b08d57" stroke="#6e5530"/>`;
  s+=`<path d="M${pt2(P(0,17))}L${pt2(P(0,-17))}L${pt2(P(4,-16))}Q${pt2(P(9,-6))} ${pt2(P(15,-2.8))}L${pt2(P(92,-2.8))}L${pt2(P(92,2.8))}L${pt2(P(15,2.8))}Q${pt2(P(9,6))} ${pt2(P(4,16))}Z" fill="url(#m4v)" stroke="#2c333a" stroke-width="1.2"/>`;
  const B=P(56,0,S0),Tp=P(84,0);let z='';for(let i=0;i<=9;i++){const f=i/9,m=i&&i<9?(i%2?-11:11):0;z+=(i?'L':'M')+pt2([B[0]+(Tp[0]-B[0])*f+n[0]*m,B[1]+(Tp[1]-B[1])*f+n[1]*m])}
  s+=`<path d="${z}" fill="none" stroke="#4f7fb5" stroke-width="2.4" stroke-linejoin="round"/><path d="M${pt2(P(85,-14))}L${pt2(P(85,14))}" stroke="#2c333a" stroke-width="4" stroke-linecap="round"/>`;
  return {s,tip:P(92,0)}}
const rocker=(pr,pv,tp)=>`<path d="M${pt2(pr)}L${pt2(pv)}L${pt2(tp)}" fill="none" stroke="#59636d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`+C(pv[0],pv[1],5,'fill="#2c333a"')+C(tp[0],tp[1],3.5,'fill="#2c333a"');
const plug=(x0,y,dir,dirty)=>{const R2=(a,b,hh,f,st='#3a4148')=>`<rect x="${n1(Math.min(x0+dir*a,x0+dir*b))}" y="${n1(y-hh/2)}" width="${n1(Math.abs(b-a))}" height="${hh}" rx="1.5" fill="${f}" stroke="${st}" stroke-width=".8"/>`;
  let s=R2(-3,4,3,'#59636d')+R2(4,20,10,'#a7b0b8')+R2(20,32,16,'#6b7580')+R2(32,50,11,'#f3f1e8','#9a978c');for(const k of [36,41,46])s+=L(x0+dir*k,y-5.5,x0+dir*k,y+5.5,'stroke="#c9c5b7" stroke-width="1"');
  return s+R2(50,58,6,'#9aa4ae')+(dirty?C(x0-dir*1,y,4.5,'fill="#1b1b1b"'):'')};
const zap=(x,y)=>`<circle cx="${x}" cy="${y}" r="12" fill="#ffe66d" opacity=".8"/><path d="M${x-1} ${y-9}L${x+4} ${y-2}L${x-3} ${y+1}L${x+3} ${y+9}" fill="none" stroke="#fff" stroke-width="2.2"/>`;
const camP=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${n1(a)})"><circle r="21" fill="none" stroke="#59636d" stroke-width="3" stroke-dasharray="3 3"/><path d="M-14 0A14 14 0 0 0 14 0L7 -20Q0 -26 -7 -20Z" fill="url(#m4v)" stroke="#2c333a"/><circle r="4" fill="#2c333a"/></g>`;
const keysw=(x,y,r,pos)=>{const P=[['off','OFF',-72],['d','R',-36],['g','L',0],['both','BOTH',36],['start','START',72]];let s=C(x,y,r,'fill="#1d2329" stroke="#5b6670" stroke-width="2"')+C(x,y,r*.5,'fill="#2c343c" stroke="#7a8590"');
  for(const [k,t,a] of P){const [tx,ty]=pol(x,y,r*.78,a),[x1,y1]=pol(x,y,r*.52,a),[x2,y2]=pol(x,y,r*.6,a);s+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="2"')+`<text x="${n1(tx)}" y="${n1(ty+4)}" text-anchor="middle" font-size="${n1(clamp(r*.19,8,12))}" font-weight="700" fill="${k===pos?'#ffcc00':'#e8ecef'}">${t}</text>`}
  const a=P.find(p=>p[0]===pos)[2];return s+`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${a})"><rect x="${n1(-r*.1)}" y="${n1(-r*.46)}" width="${n1(r*.2)}" height="${n1(r*.92)}" rx="${n1(r*.06)}" fill="#c9cfd6" stroke="#59636d"/><path d="M0 ${n1(-r*.46)}l${n1(-r*.08)} ${n1(r*.12)}h${n1(r*.16)}Z" fill="#ff5a1f"/></g>`};
const wheel=(x,y,r,cy)=>{const sec=(a1,a2)=>{const [x1,y1]=pol(x,y,r,a1),[x2,y2]=pol(x,y,r,a2);return `M${n1(x)} ${n1(y)}L${n1(x1)} ${n1(y1)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x2)} ${n1(y2)}Z`};let s='';
  PH.forEach((p,i)=>{s+=`<path d="${sec(i*90,i*90+90)}" fill="${p[2]}" stroke="var(--stage)" stroke-width="2"/>`;const [tx,ty]=pol(x,y,r*.6,i*90+45);s+=`<text x="${n1(tx)}" y="${n1(ty+4)}" text-anchor="middle" font-size="${n1(clamp(r*.2,9,12))}" font-weight="700" fill="#14202b">${['Adm.','Comp.','Dét.','Éch.'][i]}</text>`});
  s+=arc(x,y,r+6,IO/2,(IO+VL)/2,'stroke="#1f6fd1" stroke-width="4"')+arc(x,y,r+12,EO/2,(EO+VL)/2,'stroke="#6b7178" stroke-width="4"');const [sx,sy]=pol(x,y,r+6,SPK/2);s+=C(sx,sy,4.5,'fill="#ffcc00" stroke="#8a6d00"');
  const [px,py]=pol(x,y,r+3,cy/2);return s+L(x,y,px,py,'stroke="var(--ink)" stroke-width="3" stroke-linecap="round"')+C(x,y,4,'fill="var(--ink)"')};
reg({id:'moteur4t',grp:'aero',tab:'Moteur et magnétos',title:'Moteur à 4 temps et double allumage',
  lead:'Coupe d\'un cylindre de moteur d\'avion refroidi par air : le cycle à quatre temps en deux tours de vilebrequin, et l\'essai des magnétos fait avant chaque vol.',
  ctl:[{k:'mag',t:'s',l:'Contact magnétos',v:'both',o:[['both','LES DEUX (BOTH)'],['g','Gauche (L)'],['d','Droite (R)'],['off','Coupé (OFF)']]},{k:'enc',t:'c',l:'Bougie encrassée sur la magnéto gauche',v:false},{k:'vit',l:'Vitesse de l\'animation',min:.05,max:1,st:.05,v:.25,f:v=>v<.4?'lente':v<.75?'moyenne':'rapide'},{k:'lab',t:'c',l:'Afficher les noms des pièces',v:true},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['Quatre temps : admission, compression, combustion-détente, échappement ; un seul est moteur, et il faut deux tours de vilebrequin.','Détonation : le mélange explose au lieu de brûler progressivement (essence d\'indice d\'octane trop faible, mélange trop pauvre, moteur trop chaud) : chocs destructeurs pour pistons et soupapes. Auto-allumage : le mélange s\'enflamme tout seul sur un point chaud, avant l\'étincelle.','Le carburant prescrit (AVGAS 100LL, bleue) est indiqué près du bouchon de réservoir. Certains avions récents ont un moteur diesel qui consomme du kérosène (Jet A1) : ne jamais confondre les deux.','L\'arbre à cames tourne à demi-vitesse : chaque soupape s\'ouvre une fois par cycle. Les soupapes s\'ouvrent un peu avant et se ferment un peu après les points morts, et l\'étincelle jaillit avant le point mort haut (avance à l\'allumage).','Double allumage : deux magnétos indépendantes, chacune reliée à une bougie par cylindre, sans dépendre de la batterie.','Essai des magnétos : sur une seule magnéto, le régime baisse un peu. Pas de baisse du tout ? La masse est peut-être coupée : la magnéto reste « chaude », l\'hélice est dangereuse.','Une chute trop forte ou un moteur qui tourne mal sur une magnéto : bougie encrassée ou magnéto défaillante, on ne part pas.'],
  foot:'Coupe simplifiée d\'un cylindre, proportions adaptées à la lecture. Régimes à titre d\'exemple : les chutes admises sont dans le manuel de vol de ton avion.',
  init(c){c.st.t=0;c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const off=S.mag==='off',cy=((c.st.t||0)*720*S.vit)%720,ph=Math.floor(cy/180),P=PH[ph],th=cy*DEG,t=c.st.t||0;
    const colW=w<560?Math.max(112,w*.29):Math.min(210,w*.26),wE=w-colW,Lm=122,Rm=170,big=S.lab&&(wE-Lm-Rm)/440>=.55,aw=big?wE-Lm-Rm:wE-12,s=Math.min(aw/440,(h-60)/515),cl=(big?Lm:6)+(aw-440*s)/2,ox=cl+60*s,oy=30+(h-30-515*s)/2-55*s,M=(x,y)=>[ox+x*s,oy+y*s];
    const pinY=CY-(R*Math.cos(th)+Math.sqrt(LR*LR-(R*Math.sin(th))**2)),cpx=CX+R*Math.sin(th),cpy=CY-R*Math.cos(th),pT=pinY-38,pB=pinY+38,li=lift(cy,IO),le=lift(cy,EO);
    const gOn=!off&&(S.mag==='both'||S.mag==='g')&&!S.enc,dOn=!off&&(S.mag==='both'||S.mag==='d'),burn=gOn||dOn,spk=cy>=SPK&&cy<SPK+14;
    let gas=cy<180?mixc('#a49d95','#8ec5f5',cy/70):cy<SPK+6?mixc('#8ec5f5','#3f86d4',(cy-180)/165):cy<540?(burn?mixc('#a49d95','#ff7a2f',Math.exp(-(cy-350)/110)):'#3f86d4'):'#a49d95';if(off)gas='#cdd4da';
    const fire=!off&&burn&&cy>=SPK+4&&cy<560?Math.exp(-(cy-SPK-4)/95):0,fr0=clamp((cy-SPK)*1.3,8,170);
    let g=`<defs><linearGradient id="m4s" x1="0" x2="1"><stop offset="0" stop-color="#5f6973"/><stop offset=".45" stop-color="#c3cbd2"/><stop offset="1" stop-color="#5f6973"/></linearGradient><linearGradient id="m4a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e1e5e8"/><stop offset="1" stop-color="#9aa4ae"/></linearGradient><linearGradient id="m4p" x1="0" x2="1"><stop offset="0" stop-color="#8b959f"/><stop offset=".5" stop-color="#eef1f3"/><stop offset="1" stop-color="#8b959f"/></linearGradient><linearGradient id="m4v" x1="0" x2="1"><stop offset="0" stop-color="#7d8790"/><stop offset=".5" stop-color="#e3e6e9"/><stop offset="1" stop-color="#7d8790"/></linearGradient><linearGradient id="m4r" x1="0" x2="1"><stop offset="0" stop-color="#4b535b"/><stop offset=".5" stop-color="#a2abb3"/><stop offset="1" stop-color="#4b535b"/></linearGradient>`
      +[['m4fg',103,214],['m4fd',217,214]].map(([id,x,y])=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${n1(fr0)}"><stop offset="0" stop-color="#fff6c4" stop-opacity="${n1(fire)}"/><stop offset=".55" stop-color="#ffb04a" stop-opacity="${n1(fire*.85)}"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>`).join('')+'</defs>';
    // carter, huile, alésage, cylindre et ailettes
    g+=`<path d="M14 400H306Q318 400 318 412V540Q318 566 292 566H28Q2 566 2 540V412Q2 400 14 400Z" fill="#262c32" stroke="#8a96a3" stroke-width="9"/><path d="M7 548Q60 541 160 548T313 546V561H7Z" fill="#c98a2b" opacity=".8"/>`;
    g+=`<rect x="95" y="${DK}" width="130" height="186" fill="#30373e"/><rect x="83" y="${DK}" width="12" height="186" fill="url(#m4s)"/><rect x="225" y="${DK}" width="12" height="186" fill="url(#m4s)"/>`;
    for(let y=236;y<=394;y+=10)g+=`<rect x="50" y="${y}" width="34" height="5" rx="2" fill="url(#m4s)"/><rect x="236" y="${y}" width="34" height="5" rx="2" fill="url(#m4s)"/>`;
    // arbre à cames, poussoirs, tiges de culbuteur
    g+=camP(40,432,(cy-(IO+VL/2))/2)+camP(280,432,(cy-(EO+VL/2))/2);
    for(const [x,l] of [[40,li],[280,le]])g+=`<rect x="${x-6}" y="112" width="12" height="290" rx="4" fill="#c9d2da" fill-opacity=".22" stroke="#8a96a3"/>`+L(x,402-10*l,x,100-10*l,'stroke="#59636d" stroke-width="4"')+`<rect x="${x-8}" y="${n1(402-10*l)}" width="16" height="16" rx="2" fill="url(#m4v)" stroke="#2c333a"/>`;
    // vilebrequin, bielle, piston
    g+=`<g transform="translate(${CX} ${CY}) rotate(${n1(cy%360)})"><path d="M-44 6A44 44 0 0 0 44 6L17 -45A17 17 0 0 0 -17 -45Z" fill="url(#m4r)" stroke="#1f252b" stroke-width="1.5"/><circle r="13" fill="#9aa3ab" stroke="#1f252b"/><circle r="5" fill="#1f252b"/></g>`;
    const dx=cpx-CX,dy=cpy-pinY,dl=Math.hypot(dx,dy),nx=-dy/dl,ny=dx/dl;
    g+=`<path d="M${pt2([CX+nx*7,pinY+ny*7])}L${pt2([cpx+nx*11,cpy+ny*11])}L${pt2([cpx-nx*11,cpy-ny*11])}L${pt2([CX-nx*7,pinY-ny*7])}Z" fill="url(#m4r)" stroke="#1f252b"/>`+C(cpx,cpy,21,'fill="url(#m4r)" stroke="#1f252b"')+C(cpx,cpy,11,'fill="#9aa3ab" stroke="#1f252b"')+C(cpx+nx*15,cpy+ny*15,2.5,'fill="#1f252b"')+C(cpx-nx*15,cpy-ny*15,2.5,'fill="#1f252b"');
    g+=`<path d="M97 ${n1(pT+3)}Q97 ${n1(pT)} 100 ${n1(pT)}H220Q223 ${n1(pT)} 223 ${n1(pT+3)}V${n1(pB-8)}Q223 ${n1(pB)} 215 ${n1(pB)}H105Q97 ${n1(pB)} 97 ${n1(pB-8)}Z" fill="url(#m4p)" stroke="#4b535b" stroke-width="1.2"/>`;
    for(const k of [8,15,22])g+=L(97,pT+k,223,pT+k,'stroke="#3a4148" stroke-width="2.2"');g+=C(CX,pinY,10,'fill="#6b7580" stroke="#2c333a"')+C(CX,pinY,4,'fill="#2c333a"');
    // culasse et ailettes
    g+=`<path d="M68 ${DK}V128Q68 116 80 116H240Q252 116 252 128V${DK}Z" fill="url(#m4a)" stroke="#6b7580" stroke-width="1.2"/>`;for(let y=170;y<=198;y+=9)g+=`<rect x="46" y="${y}" width="23" height="4.5" rx="2" fill="url(#m4a)"/><rect x="251" y="${y}" width="23" height="4.5" rx="2" fill="url(#m4a)"/>`;
    // chambre de combustion et gaz
    const ch=`M95 ${DK}A65 36 0 0 1 225 ${DK}L225 ${n1(pT)}L95 ${n1(pT)}Z`;g+=`<path d="${ch}" fill="${gas}" stroke="#4b535b" stroke-width="1.2"/>`;if(fire>0){if(gOn)g+=`<path d="${ch}" fill="url(#m4fg)"/>`;if(dOn)g+=`<path d="${ch}" fill="url(#m4fd)"/>`}
    if(!off&&cy>20&&cy<SPK)for(let k=0;k<14;k++){const x=102+(k*41%116),yy=pT-5-((k*17+cy*.3)%Math.max(8,pT-DK+30));if(yy>DK||((x-160)/63)**2+((yy-DK)/34)**2<1)g+=C(x,yy,1.6,'fill="#1f5fa8" opacity=".55"')}
    // conduits d'admission et d'échappement
    const pth=Q=>'M'+Q.map(pt2).join('L'),ip=INP.slice(0,6),ep=EXP.slice(2);
    g+=`<path d="${pth(ip)}" fill="none" stroke="#3a4148" stroke-width="30" stroke-linejoin="round"/><path d="${pth(ip)}" fill="none" stroke="${!off&&li>.05?'#8ec5f5':'#bcd9f2'}" stroke-width="23" stroke-linejoin="round"/>`;
    g+=`<path d="${pth(ep)}" fill="none" stroke="#3a4148" stroke-width="30" stroke-linejoin="round"/><path d="${pth(ep)}" fill="none" stroke="${!off&&le>.05?(burn?'#c9a58a':'#b7aea4'):'#d3cdc7'}" stroke-width="23" stroke-linejoin="round"/>`;
    if(!off){const sp=t*1.1*S.vit/.25;if(li>.12)for(let k=0;k<9;k++){const p=alongP(INP,(sp+k/9)%1);if(p[1]<pT-3)g+=C(p[0],p[1],2.6,'fill="#1f6fd1"')}if(le>.12)for(let k=0;k<9;k++){const p=alongP(EXP,(sp+k/9)%1);if(p[1]<pT-3)g+=C(p[0],p[1],2.6,'fill="#5d646b"')}}
    // soupapes, culbuteurs, cache-culbuteurs
    const vi=valve(SI,UI,li*14),ve=valve(SE,UE,le*14);g+=vi.s+ve.s+rocker([40,100-10*li],[66,90],vi.tip)+rocker([280,100-10*le],[254,90],ve.tip);
    g+=`<path d="M28 116V74Q28 60 42 60H278Q292 60 292 74V116" fill="#9aa4ae" fill-opacity=".1" stroke="#8a96a3" stroke-width="2" stroke-dasharray="6 4"/>`;
    // bougies, faisceaux, magnétos
    const sg=spk&&gOn,sd=spk&&dOn;
    g+=`<path d="M45 214C10 214 -30 300 -30 505" fill="none" stroke="${sg?'#ffd84d':'#8b3a2b'}" stroke-width="${sg?5:3.5}"/><path d="M275 214C310 214 350 300 350 505" fill="none" stroke="${sd?'#ffd84d':'#8b3a2b'}" stroke-width="${sd?5:3.5}"/>`;
    g+=plug(103,214,-1,S.enc)+plug(217,214,1,false)+(sg?zap(103,214):'')+(sd?zap(217,214):'');
    for(const [x,lt,on] of [[-60,'G',!off&&(S.mag==='both'||S.mag==='g')],[320,'D',dOn]])g+=`<rect x="${x}" y="505" width="60" height="52" rx="8" fill="#2c333a" stroke="#59636d" stroke-width="2"/><rect x="${x+8}" y="513" width="44" height="8" rx="2" fill="#b3242c"/><text x="${x+30}" y="545" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${lt}</text>`+C(x+50,547,4,`fill="${on?'#3fd47a':'#59636d'}"`);
    let o=`<g transform="translate(${n1(ox)} ${n1(oy)}) scale(${n1(s*1000)/1000})">${g}</g>`;
    const items=[['culbuteur',66,90,-1,68],['soupape d\'admission',111,153,-1,120],['mélange air-essence',-24,152,-1,172],['bougie (magnéto G)',52,214,-1,222],['tige de culbuteur',40,300,-1,292],['arbre à cames',40,432,-1,420],['magnéto gauche',-58,522,-1,532],
      ['soupape d\'échappement',209,153,1,120],['vers l\'échappement',344,152,1,168],['bougie (magnéto D)',268,214,1,222],['ailettes de refroidissement',262,300,1,268],['piston',212,pT+28,1,326],['bielle',(CX+cpx)/2+8,(pinY+cpy)/2,1,388],['vilebrequin',CX+30,CY+30,1,456],['magnéto droite',378,522,1,532]];
    const cs=callouts(S.lab?items:[],M,big,M(-60,0)[0]-6,M(380,0)[0]+6);o+=cs.o;
    o+=T(wE/2,26,off?'Moteur arrêté':`${ph+1}. ${P[0]}`,'text-anchor="middle" font-weight="700" font-size="20" class="halo"');
    // colonne de droite : compte-tours, contact, cycle
    const drop={both:0,g:S.enc?260:75,d:60,off:1800}[S.mag]+(S.mag==='both'&&S.enc?25:0),rpm=1800-drop,xc=w-colW/2,rr=Math.min(colW*.34,h*.12);
    o+=L(wE,10,wE,h-10,'class="gl"')+tachG(xc,h*.2,rr,rpm+(S.enc&&S.mag==='g'?Math.sin(t*20)*40:0))+T(xc,h*.2+rr+20,`${fr(rpm)} tr/min`,'text-anchor="middle" font-weight="700" class="halo"');
    o+=keysw(xc,h*.52,rr*.95,S.mag)+T(xc,h*.52+rr+18,'contact magnétos','text-anchor="middle" class="tk halo"');
    o+=wheel(xc,h*.82,rr*.8,cy)+T(xc,h*.82+rr*.8+26,'1 cycle = 2 tours','text-anchor="middle" class="tk halo"');
    svgOut(c,o);
    const xk=cs.leg;if(c.st.xk!==xk){c.st.xk=xk;c.extra(xk)}
    c.note(off?'Contact coupé : plus d\'étincelle, le moteur s\'arrête.':S.mag==='both'?(S.enc?'Sur les deux magnétos, le moteur tourne presque normalement : seule la bougie D allume ce cylindre. C\'est l\'essai sur chaque magnéto qui révèle le problème.':`${P[1]}`):S.mag==='g'&&S.enc?`Chute de ${drop} tr/min et moteur qui vibre : la bougie encrassée n'allume plus, ce cylindre ne travaille plus. Vol à annuler (ou tentative de dégraissage selon la procédure de l'avion).`:`Sur une seule magnéto, chute de ${drop} tr/min : normal, une seule bougie par cylindre allume le mélange, la combustion est un peu plus lente.`,off?'warn':S.enc&&S.mag==='g'?'bad':'');
    c.figs([['Régime',fr(rpm),'tr/min',1],['Chute',fr(drop),'tr/min'],['Temps',off?'—':`${ph+1} / 4`,''],['Vilebrequin',fr(cy%360),'°']]);
    c.fx([['Cycle à quatre temps','1 cycle = 2 tours de vilebrequin','à 2 400 tr/min, chaque cylindre produit 1 200 combustions par minute'],['Essai des magnétos','régime d\'essai → L → BOTH → R → BOTH','on compare la chute sur chaque magnéto et l\'écart entre les deux']])},
  tick(c,dt){if(c.S.mag!=='off'&&advance(c,dt,1e6))this.up(c)}
});
}

{ /* --- Carburateur : givrage et mélange --- */
const X0=170,KP=[[470,56],[440,55],[345,26],[255,50],[150,50],[30,44]];
const hw=y=>{if(y>=KP[0][0])return KP[0][1];for(let i=1;i<KP.length;i++){const [y1,h1]=KP[i-1],[y2,h2]=KP[i];if(y>=y2){const e=(1-Math.cos((y1-y)/(y1-y2)*Math.PI))/2;return h1+(h2-h1)*e}}return KP[KP.length-1][1]};
const RHf=(T,Td)=>100*Math.exp(17.62*Td/(243.12+Td)-17.62*T/(243.12+T)),TDf=(T,rh)=>{const g=Math.log(rh/100)+17.62*T/(243.12+T);return 243.12*g/(17.62-g)};
const ZN=[['Pas de givrage attendu',null],['Givrage léger, en croisière ou en descente','#f6d860'],['Givrage sérieux en descente','#f2a33a'],['Givrage modéré en croisière, sérieux en descente','#e2622b'],['Givrage sérieux à toute puissance','#b3242c']];
const zone=(T,Td)=>{if(Td>T+.05)return -1;const dp=T-Td,m=clamp((Td+15)/25,0,1),ic=(D,k)=>T-D<=3&&dp<=D*k;if(ic(16,.35)&&m>.45)return 4;if(ic(22,.5)&&m>.35)return 3;if(ic(32,.7)&&m>.25)return 2;if(ic(32,.85))return 1;return 0};
const RT={4:[.07,.07,.07],3:[.07,.035,.012],2:[.07,.012,0],1:[.016,.016,0],0:[0,0,0]};
const tcol=T=>T<=-10?'#1d5fd6':T<=10?mixc('#1d5fd6','#7d8a97',(T+10)/20):mixc('#7d8a97','#e8742c',(T-10)/20);
const PW=pw=>pw<=45?0:pw<=85?1:2;
const sig1=z=>sigma(z),phiM=(m,z)=>(.55+.45*m)/sig1(z),powM=(m,z)=>{const p=phiM(m,z);return sig1(z)*Math.max(0,1-2.4*(p-1.12)**2)*(p<.82?Math.max(0,(p-.7)/.12):1)},egtM=(m,z)=>760-520*(phiM(m,z)-1)**2;
const knob=(x,y,r,lbl,pull,col)=>`<rect x="${n1(x-r*1.6)}" y="${n1(y-r*1.25)}" width="${n1(r*3.2)}" height="${n1(r*2.5+pull*r)}" rx="${n1(r*.3)}" fill="#1d2329" stroke="#5b6670"/><text x="${n1(x)}" y="${n1(y-r*.75)}" text-anchor="middle" font-size="${n1(clamp(r*.34,8,11))}" font-weight="700" fill="#e8ecef">${lbl}</text><rect x="${n1(x-r*.13)}" y="${n1(y-r*.1)}" width="${n1(r*.26)}" height="${n1(pull*r+r*.2)}" fill="#c9cfd6"/>`+C(x,y+pull*r+r*.35,r*.5,`fill="${col}" stroke="#0b0f13" stroke-width="1.5"`);
reg({id:'carbu',grp:'aero',tab:'Carburateur',title:'Carburateur : givrage et réglage du mélange',
  lead:'Coupe d\'un carburateur à flotteur, comme sur la plupart des avions école. Dans le venturi, l\'air accélère et se détend, et l\'essence s\'évapore : la température chute fortement. Avec de l\'humidité, la glace peut se former même par temps doux.',
  ctl:[{k:'m',t:'s',l:'Sujet',v:'givre',o:[['givre','Givrage du carburateur'],['mel','Réglage du mélange en altitude']]},
    {k:'t',l:'Température extérieure',min:-10,max:40,v:12,u:'°C',when:S=>S.m==='givre'},{k:'td',l:'Point de rosée',min:-20,max:30,v:8,when:S=>S.m==='givre',f:(v,S)=>v>S.t?`${fr(S.t)} °C (air saturé)`:`${fr(v)} °C`},
    {k:'pw',l:'Puissance (manette des gaz)',min:10,max:100,st:5,v:35,when:S=>S.m==='givre',f:v=>`${v} % · ${['descente','croisière','pleine puissance'][PW(v)]}`},{k:'rc',t:'c',l:'Réchauffage carburateur (tiré)',v:false,when:S=>S.m==='givre'},
    {k:'z',l:'Altitude',min:0,max:12000,st:500,v:7500,u:'ft',when:S=>S.m==='mel'},{k:'mx',l:'Manette de mélange',min:0,max:100,v:100,f:v=>v>=99?'plein riche':v<=1?'étouffoir':`${fr(v)} %`,when:S=>S.m==='mel'},
    {k:'lab',t:'c',l:'Afficher les noms des pièces',v:true},{t:'b',b:[['Recommencer',c=>{c.st.ice=0}]],when:S=>S.m==='givre'}],
  stage:'<svg class="full"></svg>',
  ret:['Givrage carburateur possible d\'environ −10 à +30 °C par air humide, et même au-delà de 25 °C avec une humidité de 30 % en descente : le risque est plus fort à puissance réduite.','Symptôme sur hélice à pas fixe : baisse progressive du régime, puis moteur qui tourne mal.','Réchauffage carburateur : le régime baisse d\'abord un peu (air chaud moins dense) et le moteur peut brouter pendant que la glace fond, puis il remonte.','En altitude, l\'air est moins dense : sans appauvrir, le mélange devient trop riche ; on règle le mélange selon le manuel de vol.'],
  foot:'Coupe simplifiée d\'un carburateur à flotteur. Les zones du tableau de risque sont approchées d\'après la forme des abaques publiés par la CAA britannique et l\'EASA : pour décider, utilise l\'abaque officiel et le manuel de vol.',
  init(c){c.st.ice=0;c.st.acc=0;c.st.fl=-1},
  calc(S){const td=Math.min(S.td,S.t),z=zone(S.t,td),pc=PW(S.pw),drop=12+22*(1-S.pw/100),tin=S.t+(S.rc?25:0),tv=tin-drop,rate=S.rc?0:RT[Math.max(0,z)][pc];return {td,z,pc,drop,tin,tv,rate,rh:RHf(S.t,td)}},
  chartG(S,k){const W=360,H=268,F=frame(44,12,W-60,H-52,[-10,40],[-20,30],[-10,0,10,20,30,40],[-20,-10,0,10,20,30],'température (°C)','point de rosée (°C)');let o='';
    const clip=(P,a,b,cc)=>{const out=[],f=p=>a*p[0]+b*p[1]+cc;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],fp=f(p),fq=f(q);if(fp>=0)out.push(p);if(fp*fq<0){const u=fp/(fp-fq);out.push([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u])}}return out};
    const rnd=(P,r)=>{let d='';const n=P.length;for(let i=0;i<n;i++){const a=P[(i-1+n)%n],p=P[i],q=P[(i+1)%n],la=Math.hypot(a[0]-p[0],a[1]-p[1]),lq=Math.hypot(q[0]-p[0],q[1]-p[1]),ra=Math.min(r,la/2),rq=Math.min(r,lq/2),s1=[p[0]+(a[0]-p[0])*ra/la,p[1]+(a[1]-p[1])*ra/la],s2=[p[0]+(q[0]-p[0])*rq/lq,p[1]+(q[1]-p[1])*rq/lq];d+=(i?'L':'M')+pt2(s1)+'Q'+pt2(p)+' '+pt2(s2)}return d+'Z'};
    for(const [zi,Tm,D,Tdm] of [[1,35,27.2,-20],[2,35,22.4,-8.75],[3,25,11,-6.25],[4,19,5.6,-3.75]]){let P=[[-10,-20],[40,-20],[40,30],[-10,30]];P=clip(P,-1,0,Tm);P=clip(P,-1,1,D);P=clip(P,0,1,-Tdm);P=clip(P,1,-1,0);if(P.length>2)o+=`<path d="${rnd(P.map(p=>[F.X(p[0]),F.Y(p[1])]),9)}" fill="${ZN[zi][1]}" stroke="var(--bg)" stroke-width="1.2"/>`}
    o+=`<path d="M${n1(F.X(-10))} ${n1(F.Y(-10))}L${n1(F.X(30))} ${n1(F.Y(30))}L${n1(F.X(-10))} ${n1(F.Y(30))}Z" fill="var(--line)" opacity=".55"/>`+F.o;
    for(const rh of [100,80,60,40,20]){const pts=[];for(let T=-10;T<=40;T+=.5){const d=TDf(T,rh);if(d>=-20&&d<=30)pts.push([F.X(T),F.Y(d)])}if(pts.length>1){o+=`<path d="${PL(pts)}" fill="none" stroke="var(--ink)" stroke-width="${rh===100?1.6:1}" stroke-dasharray="${rh===100?'':'4 3'}" opacity=".7"/>`;const e=pts[pts.length-1];o+=T(e[0]-3,e[1]+(rh===100?-4:12),rh+' %','text-anchor="end" font-size="11" class="halo"')}}
    o+=T(F.X(-8),F.Y(17),'zone impossible','font-size="11" class="tk halo"');
    const px=F.X(S.t),py=F.Y(k.td);o+=C(px,py,7,'fill="#1d5fd6" stroke="#fff" stroke-width="2.5"')+T(px+(S.t>30?-10:10),py+(k.td>24?14:-8),'conditions actuelles',`text-anchor="${S.t>30?'end':'start'}" font-size="12" font-weight="700" class="halo"`);
    return `<h3 class="sub" style="margin-top:0">Risque de givrage carburateur</h3><svg class="xsv" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tableau du risque de givrage selon la température et le point de rosée">${o}</svg><ul style="list-style:none;padding:0;margin:0 0 12px;font-size:14px;line-height:1.5">${ZN.slice(1).reverse().map(z=>`<li><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${z[1]};vertical-align:-2px;margin-right:8px"></span>${z[0]}</li>`).join('')}</ul>`},
  chartM(S){const W=360,H=250,m0=S.mx/100,F=frame(48,12,W-64,H-50,[1,0],[0,1.05],[1,.75,.5,.25,0],[0,.25,.5,.75,1],'manette de mélange (riche → pauvre)','puissance',v=>v===1?'riche':v===0?'pauvre':fr(v*100)+' %',v=>fr(v*100)+' %');let o=F.o;
    const ms=[];for(let m=0;m<=1;m+=.01)ms.push(m);o+=`<path d="${PL(ms.map(m=>[F.X(m),F.Y(powM(m,S.z))]))}" fill="none" stroke="#2563eb" stroke-width="3"/><path d="${PL(ms.map(m=>[F.X(m),F.Y(Math.max(0,egtM(m,S.z)-400)/400)]))}" fill="none" stroke="#e08a00" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    let best=0,bp=0,pk=0,pe=0;for(const m of ms){if(powM(m,S.z)>bp){bp=powM(m,S.z);best=m}if(egtM(m,S.z)>pe){pe=egtM(m,S.z);pk=m}}
    o+=L(F.X(pk),12,F.X(pk),H-38,'stroke="#e08a00" stroke-dasharray="2 4"')+T(F.X(pk)+4,30,'pic d\'EGT','font-size="12" class="tk halo"')+L(F.X(best),12,F.X(best),H-38,'stroke="#2563eb" stroke-dasharray="2 4"')+T(F.X(best)-4,48,'meilleure puissance','text-anchor="end" font-size="12" class="tk halo"')+C(F.X(m0),F.Y(powM(m0,S.z)),7,'fill="#ff5a1f" stroke="#fff" stroke-width="2"');
    return `<h3 class="sub" style="margin-top:0">Puissance et température des gaz (EGT)</h3><svg class="xsv" viewBox="0 0 ${W} ${H}" role="img" aria-label="Puissance et température des gaz d'échappement selon le réglage du mélange">${o}</svg><p class="tk" style="margin:0 0 12px;font-size:14px;color:var(--mut)">Trait plein : puissance. Pointillés : température des gaz d'échappement.</p>`},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const G=S.m==='givre',k=this.calc(S),ice=G?(c.st.ice||0):0,t=c.st.t||0,fl=c.st.fl??-1;
    const colW=w<560?Math.max(104,w*.27):Math.min(210,w*.25),wE=w-colW,Lm=150,Rm=168,big=S.lab&&(wE-Lm-Rm)/360>=.55,aw=big?wE-Lm-Rm:wE-12,s=Math.min(aw/360,(h-16)/598),ox=(big?Lm:6)+(aw-360*s)/2,oy=(h-598*s)/2-20*s,M=(x,y)=>[ox+x*s,oy+y*s];
    const thA=(G?6+S.pw*.82:62)*DEG,mxv=G?1:S.mx/100,flow=G?.45+.55*S.pw/100:(mxv>.01?.25+.75*mxv:0),th=y=>ice*20*Math.max(0,1-((y-312)/52)**2),tAt=y=>y>352?k.tin:y>300?k.tin+(k.tv-k.tin)*(352-y)/52:y>215?k.tv:k.tv-(G&&S.pw<50?3:0);
    const tin=G?k.tin:15,tv=G?k.tv:-2;
    let g=`<defs><linearGradient id="cba" x1="0" x2="1"><stop offset="0" stop-color="#9aa4ae"/><stop offset=".5" stop-color="#e3e7ea"/><stop offset="1" stop-color="#9aa4ae"/></linearGradient><linearGradient id="cbf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6aa8ea"/><stop offset="1" stop-color="#2f6fb8"/></linearGradient></defs>`;
    // conduits d'air, filtre, manchon d'échappement, boîte de réchauffage
    const cold=fl<0,act=a=>a?'#dbe8f3':'#c4ccd3';
    for(const [d,on,hot] of [['M100 548V589H-6',cold,false],['M240 548V589H366',!cold,true]])g+=`<path d="${d}" fill="none" stroke="#9aa4ae" stroke-width="52" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${on?(hot&&G?'#f6dccb':'#dbe8f3'):'#c4ccd3'}" stroke-width="42" stroke-linejoin="round"/>`;
    let zz='';for(let i=0;i<=8;i++)zz+=(i?'L':'M')+(i%2?22:8)+' '+n1(569+i*5);g+=`<rect x="4" y="566" width="22" height="46" fill="#efe3c4" stroke="#b49859"/><path d="${zz}" fill="none" stroke="#a5843f" stroke-width="2"/>`;
    g+=L(296,592,360,592,'stroke="#7a4b35" stroke-width="13" stroke-linecap="round"')+L(296,592,360,592,'stroke="#a2664a" stroke-width="5"');if(G)for(let i=0;i<3;i++){const x=306+i*18;g+=`<path d="M${x} 582q-4 -4 0 -8t0 -8" fill="none" stroke="#e8742c" stroke-width="1.8" opacity=".8"/>`}
    g+=`<path d="M48 486Q48 470 64 470H276Q292 470 292 486V542Q292 560 274 560H66Q48 560 48 542Z" fill="#dbe8f3" stroke="#9aa4ae" stroke-width="7"/>`;
    const fa=(fl<0?-1:1)*8*DEG,fx2=fl<0?170+100*Math.cos(fa):170-100*Math.cos(fa),fy2=556+100*Math.sin(Math.abs(fa))*-1;g+=L(170,556,fx2,fy2,'stroke="#59636d" stroke-width="6" stroke-linecap="round"')+C(170,556,5,'fill="#2c333a"');
    // corps du carburateur, collecteur, gorge
    g+=`<path d="M112 30V150H228V30Z" fill="url(#cba)" stroke="#6b7580"/><path d="M85 166Q85 154 97 154H243Q255 154 255 166V454Q255 466 243 466H97Q85 466 85 454Z" fill="url(#cba)" stroke="#6b7580" stroke-width="1.5"/>`;
    for(const [x1,x2,y] of [[98,242,144],[72,268,462],[104,236,22]])g+=`<rect x="${x1}" y="${y}" width="${x2-x1}" height="13" rx="3" fill="url(#cba)" stroke="#6b7580"/>`+C(x1+8,y+6.5,3.2,'fill="#59636d"')+C(x2-8,y+6.5,3.2,'fill="#59636d"');
    const wl=[],wr=[];for(let y=472;y>=22;y-=4){wl.push([X0-hw(y),y]);wr.push([X0+hw(y),y])}g+=`<path d="${PL(wl)}L${PL(wr.slice().reverse()).slice(1)}Z" fill="#d0dfec" stroke="#59636d" stroke-width="1.5"/>`;
    // cuve à niveau constant, flotteur, pointeau
    g+=`<rect x="250" y="300" width="92" height="142" rx="10" fill="url(#cba)" stroke="#6b7580"/><rect x="258" y="308" width="76" height="126" rx="6" fill="#eef2f5"/><path d="M258 375H334V428Q334 434 328 434H264Q258 434 258 428Z" fill="url(#cbf)" opacity="${mxv>.01||G?.9:.9}"/>`+L(258,375,334,375,'stroke="#1f5fa8" stroke-width="1.5"');
    g+=L(303,364,303,318,'stroke="#59636d" stroke-width="3"')+`<path d="M299 318L303 309L307 318Z" fill="#2c333a"/><rect x="278" y="364" width="50" height="20" rx="9" fill="#d8c27a" stroke="#8a7432"/>`;
    g+=`<path d="M303 309V272H360" fill="none" stroke="#3a4148" stroke-width="10"/><path d="M303 309V272H360" fill="none" stroke="#3f86d4" stroke-width="5"/>`+L(330,308,330,290,'stroke="#6b7580" stroke-width="6"');
    // passage d'essence, gicleur, commande de mélange, buse
    g+=`<path d="M262 428H216V358H${X0+hw(358)+2}" fill="none" stroke="#3a4148" stroke-width="10" stroke-linejoin="round"/><path d="M262 428H216V358H${X0+hw(358)+2}" fill="none" stroke="${flow>0?'#3f86d4':'#9fb6cc'}" stroke-width="5" stroke-linejoin="round"/>`+C(240,428,6.5,'fill="#b08d57" stroke="#6e5530"')+C(240,428,2,'fill="#2c333a"');
    const tipY=438-15*(1-mxv);g+=L(226,488,226,tipY+7,'stroke="#59636d" stroke-width="5"')+`<path d="M222 ${n1(tipY+7)}L226 ${n1(tipY)}L230 ${n1(tipY+7)}Z" fill="#2c333a"/>`+L(214,488,240,488,'stroke="#b3242c" stroke-width="5" stroke-linecap="round"');
    g+=`<path d="M${X0+hw(358)+2} 358H${X0}V340" fill="none" stroke="#7d8790" stroke-width="8"/><path d="M${X0+hw(358)+2} 358H${X0}V341" fill="none" stroke="${flow>0?'#3f86d4':'#9fb6cc'}" stroke-width="3.2"/>`;
    // glace sur les parois du venturi
    if(ice>.02){for(const sd of [-1,1]){const pts=[];for(let y=366;y>=258;y-=3){const tt=th(y)*(.72+.28*Math.sin(y*1.37)*Math.cos(y*.41));pts.push([X0+sd*(hw(y)-tt),y])}const back=[];for(let y=258;y<=366;y+=6)back.push([X0+sd*(hw(y)+1),y]);g+=`<path d="${PL(pts)}L${PL(back).slice(1)}Z" fill="#ffffff" stroke="#5ea6e3" stroke-width="1.6" stroke-linejoin="round"/>`;for(let y=350;y>=270;y-=9){const tt=th(y);if(tt>3)g+=L(X0+sd*(hw(y)-tt*.15),y,X0+sd*(hw(y)-tt*.85),y-3,'stroke="#9cc8ec" stroke-width="1"')}}g+=C(X0,340,ice*8,'fill="#ffffff" stroke="#5ea6e3" stroke-width="1.4"')}
    // écoulement de l'air (traits plus longs là où il accélère)
    const N=18,sp=G?.08+.14*S.pw/100:.16;for(let i=0;i<N;i++){const ln=((i*.618034)%1)*2-1,f=(t*sp+i/N)%1;let x,y;
      if(f<.22){const Pth=cold?[[8,590],[100,590],[100,560],[X0+ln*40,520]]:[[352,590],[240,590],[240,560],[X0+ln*40,520]];[x,y]=alongP(Pth,f/.22)}else{y=520-(f-.22)/.78*494;x=X0+ln*Math.max(4,hw(y)-th(y)-6)*.82}
      const len=Math.min(22,7*56/hw(y));g+=L(x,y,x,y+len,`stroke="${f<.22||y>470?tcol(tin):tcol(G?tAt(y):(y>352?tin:tv))}" stroke-width="2.6" stroke-linecap="round" opacity=".9"`)}
    // gouttelettes d'essence qui s'évaporent
    if(flow>0){const nD=Math.round(20*flow);for(let i=0;i<nD;i++){const f=(t*1.4+i/nD)%1,sx=(i%2?1:-1)*f*(10+(i*7)%22);g+=C(X0+sx,340-f*125,2.5*(1-f)**.8,`fill="#2f6fb8" opacity="${n1(.85*(1-f))}"`)}}
    // papillon des gaz (givre) et sa commande
    const bl=46,p1=[X0-bl*Math.cos(thA),200+bl*Math.sin(thA)],p2=[X0+bl*Math.cos(thA),200-bl*Math.sin(thA)];if(ice>.02)g+=`<path d="M${pt2(p1)}L${pt2(p2)}" stroke="#5ea6e3" stroke-width="${n1(9+ice*16)}" stroke-linecap="round"/><path d="M${pt2(p1)}L${pt2(p2)}" stroke="#ffffff" stroke-width="${n1(6.5+ice*13)}" stroke-linecap="round"/>`;
    g+=`<path d="M${pt2(p1)}L${pt2(p2)}" stroke="#59636d" stroke-width="6" stroke-linecap="round"/>`+C(X0,200,5,'fill="#2c333a"')+L(78,200,78-26*Math.cos(thA+.6),200+26*Math.sin(thA+.6),'stroke="#59636d" stroke-width="6" stroke-linecap="round"')+C(78,200,5,'fill="#2c333a"')+L(78-26*Math.cos(thA+.6),200+26*Math.sin(thA+.6),0,232,'stroke="#8a96a3" stroke-width="2"');
    let o=`<g transform="translate(${n1(ox)} ${n1(oy)}) scale(${n1(s*1000)/1000})">${g}</g>`;
    // étiquettes de température
    const badge=(x,y,T0,txt)=>{const [bx,by]=M(x,y),tx=`${txt?txt+' ':''}${fr(T0)} °C`,bw=tx.length*7+14;return `<rect x="${n1(bx-bw/2)}" y="${n1(by-12)}" width="${n1(bw)}" height="22" rx="11" fill="${tcol(T0)}" stroke="#fff" stroke-width="1.5"/>`+T(bx,by+4,tx,'text-anchor="middle" font-size="12" font-weight="700" fill="#fff"')};
    if(G)o+=badge(X0,505,tin,'air')+(big?'':badge(42,300,tv,''));
    const items=[['manette des gaz (câble)',40,214,-1,196],['papillon des gaz',X0-34,207,-1,232],[G?`venturi (${fr(tv)} °C)`:'venturi',X0-hw(345),345,-1,345],['volet de réchauffage',120,552,-1,520],['filtre à air',14,589,-1,590],
      ['vers les cylindres',X0+44,40,1,40],['arrivée d\'essence',350,272,1,262],['pointeau',303,318,1,296],['cuve à niveau constant',342,345,1,330],['flotteur',328,374,1,366],['buse d\'essence',X0+14,358,1,400],['gicleur principal',240,428,1,436],['commande de mélange',236,488,1,476],['air chaud (échappement)',336,600,1,598]];
    const cs=callouts(S.lab?items:[],M,big,M(0,0)[0]-8,M(360,0)[0]+8);o+=cs.o;
    // colonne de droite
    const rpm=G?Math.round((1000+1400*S.pw/100)*(1-ice*.35)-(S.rc?60:0)):(powM(mxv,S.z)>.05?Math.round(1900+500*powM(mxv,S.z)):0),xc=w-colW/2,rr=Math.min(colW*.34,h*.12);
    o+=L(wE,10,wE,h-10,'class="gl"')+tachG(xc,h*.2,rr,rpm+(G&&S.rc&&ice>.05?Math.sin(t*25)*50:0))+T(xc,h*.2+rr+20,`${fr(rpm)} tr/min`,'text-anchor="middle" font-weight="700" class="halo"');
    o+=G?knob(xc,h*.48,rr*.45,'CARB HEAT',S.rc?1:0,'#1b1f24')+T(xc,h*.48+rr*.95,S.rc?'tiré':'poussé','text-anchor="middle" class="tk halo"'):knob(xc,h*.48,rr*.45,'MIXTURE',1-mxv,'#c62828')+T(xc,h*.48+rr*.95,mxv>=.99?'plein riche':mxv<=.01?'étouffoir':'appauvri','text-anchor="middle" class="tk halo"');
    if(G){const gy0=h*.66,gh=h*.26,gx=xc,Yt=T0=>gy0+gh*(1-(clamp(T0,-20,30)+20)/50);o+=`<rect x="${n1(gx-7)}" y="${n1(gy0)}" width="14" height="${n1(gh)}" rx="7" fill="#1d2329" stroke="#5b6670"/><rect x="${n1(gx-5)}" y="${n1(Yt(5))}" width="10" height="${n1(Yt(-15)-Yt(5))}" fill="#e8b400"/>`;
    for(const v of [-20,-10,0,10,20,30])o+=L(gx+8,Yt(v),gx+13,Yt(v),'stroke="var(--mut)"')+T(gx+16,Yt(v)+4,(v>0?'+':'')+v,'font-size="11" class="tk"');o+=`<path d="M${n1(gx-9)} ${n1(Yt(tv))}l-9 -6v12z" fill="${tcol(tv)}" stroke="var(--ink)"/>`+T(xc,gy0+gh+20,'temp. au venturi','text-anchor="middle" class="tk halo"')}
    svgOut(c,o);
    const xk=(G?`${S.t}|${k.td}`:`${S.z}|${S.mx}`)+'|'+cs.leg;if(c.st.xk!==xk){c.st.xk=xk;c.extra((G?this.chartG(S,k):this.chartM(S))+cs.leg)}
    if(G){const sat=S.td>S.t;c.note((sat?'Air saturé (brouillard ou nuages). ':'')+(S.rc?(ice>.02?'Le réchauffage fait fondre la glace : le moteur broute un instant, puis le régime remonte.':'Réchauffage tiré : l\'air entre plus chaud, la glace ne peut pas se former ; le régime baisse un peu.'):k.rate>0?(ice>.3?'Givrage en cours : le régime chute. Tire le réchauffage carburateur !':`${ZN[k.z][0]} : la glace commence à se former au venturi et sur le papillon.`):k.z>0?`${ZN[k.z][0]} : à cette puissance la glace se forme peu, mais le risque revient dès que tu réduis.`:ice>.02?'La glace fond lentement.':'Pas de givrage attendu dans ces conditions.'),S.rc?(ice>.02?'warn':'ok'):k.rate>0?'bad':k.z>0?'warn':'ok');
      c.figs([['Air extérieur',fr(S.t),'°C'],['Point de rosée',fr(k.td),'°C'],['Humidité relative',fr(k.rh),'%'],['Venturi',fr(k.tv),'°C',1],['Glace',fr(ice*100),'%'],['Régime',fr(rpm),'tr/min']]);
      c.fx([['Refroidissement dans le carburateur','jusqu\'à une trentaine de degrés',`détente de l'air dans le venturi + évaporation de l'essence ; ici ${fr(k.drop)} °C à ${S.pw} % de puissance`],['Humidité relative','HR = 100 × e(Td) / e(T)',`T = ${S.t} °C, Td = ${fr(k.td)} °C → HR ≈ ${fr(k.rh)} %`]])}
    else{const sg=sigma(S.z),m0=mxv,p=phiM(m0,S.z),rich=p>1.25,lean=p<.92;
      c.note(S.mx<=1?'Étouffoir : le pointeau ferme le passage d\'essence, le moteur s\'arrête. C\'est ainsi qu\'on l\'arrête au parking.':rich?`Mélange trop riche pour ${fr(S.z)} ft : puissance perdue, consommation excessive, bougies encrassées. Appauvris.`:lean?'Mélange trop pauvre : perte de puissance et risque de surchauffe ou de détonation. Enrichis.':'Mélange bien réglé pour cette altitude.',rich||lean?'warn':'ok');
      c.figs([['Densité relative',fr(sg,2),''],['Richesse relative',fr(p,2),'',1],['Puissance',fr(powM(m0,S.z)*100),'%']]);
      c.fx([['Air plus rare en altitude','ρ = ρ0 · σ',`à ${fr(S.z)} ft : σ = ${fr(sg,2)}`],['Richesse','essence / air, rapportée au mélange idéal','sans appauvrir, la richesse augmente comme 1/σ']])}},
  tick(c,dt){const S=c.S;if(!RM)c.st.t=(c.st.t||0)+dt;if(S.m==='givre'){const k=this.calc(S);c.st.ice=clamp((c.st.ice||0)+(S.rc?-dt*.12:k.rate>0?dt*k.rate:-dt*.01),0,1)}
    const tg=S.m==='givre'&&S.rc?1:-1;c.st.fl=(c.st.fl??-1)+(tg-(c.st.fl??-1))*Math.min(1,dt*5);c.st.acc=(c.st.acc||0)+dt;if(c.st.acc>.05){c.st.acc=0;this.up(c)}}
});
}

{ /* --- Circuits électrique et carburant --- */
const LO=[['radio','Radio VHF et intercom',5],['xpdr','Transpondeur',2],['nav','Feux de navigation',3],['ldg','Phare d\'atterrissage',8],['pitot','Réchauffage Pitot',8]];
reg({id:'circuits',grp:'aero',tab:'Circuits électrique et carburant',title:'Circuits électrique et carburant',
  lead:'Le circuit électrique et le circuit carburant d\'un avion école à aile haute. Provoque une panne d\'alternateur ou ferme le robinet : observe les indications.',
  ctl:[{k:'m',t:'s',l:'Circuit',v:'elec',o:[['elec','Électrique'],['carb','Carburant']]},
    {k:'alt',t:'c',l:'Alternateur en panne',v:false,when:S=>S.m==='elec'},...LO.map(l=>({k:l[0],t:'c',l:`${l[1]} (${l[2]} A)`,v:l[0]!=='ldg'&&l[0]!=='pitot',when:S=>S.m==='elec'})),
    {k:'sel',t:'s',l:'Sélecteur carburant',v:'both',o:[['both','Les deux réservoirs'],['g','Gauche'],['d','Droit'],['off','Fermé']],when:S=>S.m==='carb'},{k:'qg',l:'Réservoir gauche',min:0,max:100,v:60,u:'L',when:S=>S.m==='carb'},{k:'qd',l:'Réservoir droit',min:0,max:100,v:5,u:'L',when:S=>S.m==='carb'},{k:'eau',t:'c',l:'Eau dans le carburant',v:false,when:S=>S.m==='carb'}],
  stage:'<svg class="full"></svg>',
  ret:['L\'alternateur, entraîné par le moteur, alimente le circuit et recharge la batterie ; l\'ampèremètre montre si la batterie se charge ou se décharge.','Panne d\'alternateur : la batterie seule tient peu de temps. On délest (on coupe ce qui n\'est pas indispensable) et on se pose dès que possible.','Les magnétos ne dépendent pas du circuit électrique : le moteur continue de tourner sans électricité.','Avant chaque vol : purger les réservoirs et le filtre pour éliminer l\'eau, vérifier les niveaux à vue.'],
  foot:'Circuit simplifié de 14 V et 24 Ah, consommations indicatives.',
  init(c){c.st.t=0},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;let o='';const t=c.st.t||0;
    const dots=(pts,dir,col)=>{let s='';const n=pts.length-1;for(let i=0;i<n;i++){const [a,b]=pts[i],[c2,d]=pts[i+1],len=Math.hypot(c2-a,d-b);for(let k=0;k<len;k+=26){const f=((k+((dir*t*40)%26+26)%26))/len;if(f>1)continue;s+=C(a+(c2-a)*f,b+(d-b)*f,3,`fill="${col}"`)}}return s};
    if(S.m==='elec'){const load=LO.reduce((a,l)=>a+(S[l[0]]?l[2]:0),0),amp=S.alt?-load:2,bx=w*.12,by=h*.62,bus=w*.42,ly=h*.12;
      o+=`<rect x="${n1(bx-40)}" y="${n1(by-30)}" width="80" height="60" rx="6" fill="#4a5560"/>`+T(bx,by+5,'Batterie','text-anchor="middle" fill="#fff" font-weight="700"')+T(bx,by+50,'24 Ah','text-anchor="middle" class="tk"');
      o+=C(bx,h*.2,32,`fill="${S.alt?'#c9cfd6':'#0b9a87'}"`)+T(bx,h*.2+5,'ALT','text-anchor="middle" fill="#fff" font-weight="700"')+T(bx,h*.2+50,S.alt?'en panne':'alternateur','text-anchor="middle" class="tk"');
      o+=L(bus,h*.1,bus,h*.9,'stroke="var(--ink)" stroke-width="8"')+T(bus,h*.95,'barre d\'alimentation','text-anchor="middle" class="tk"');
      const ax=w*.28,ay=by;o+=L(bx+40,by,bus,by,'stroke="var(--mut)" stroke-width="3"')+L(bx+32,h*.2,bus,h*.2,'stroke="var(--mut)" stroke-width="3"');
      o+=C(ax,ay,30,'fill="#0e1419"')+needle(ax,ay,24,clamp(amp,-30,30)*3,'#fff',2)+wtxt(ax,ay+18,'A',11)+wtxt(ax-18,ay-8,'−',13)+wtxt(ax+18,ay-8,'+',13)+T(ax,ay+48,`ampèremètre ${sg(amp)} A`,'text-anchor="middle" class="tk halo"');
      if(S.alt)o+=`<rect x="${n1(bx+50)}" y="${n1(h*.2-14)}" width="56" height="28" rx="5" fill="#d62f2f"/>`+T(bx+78,h*.2+5,'ALT','text-anchor="middle" fill="#fff" font-weight="700"');
      o+=S.alt?dots([[bx+40,by],[bus,by]],1,'#ffb000'):dots([[bx+32,h*.2],[bus,h*.2]],1,'#2fae5a')+dots([[bus,by],[bx+40,by]],1,'#2fae5a');
      LO.forEach((l,i)=>{const y=ly+i*(h*.78/LO.length)+20,on=S[l[0]];o+=L(bus,y,w*.62,y,`stroke="${on?'var(--ink)':'var(--line)'}" stroke-width="3"`)+`<rect x="${n1(w*.62)}" y="${n1(y-16)}" width="${n1(w*.34)}" height="32" rx="6" fill="${on?'var(--soft)':'var(--bg)'}" stroke="var(--line)"/>`+T(w*.63+8,y+5,`${l[1]} · ${l[2]} A`,`font-size="14" ${on?'font-weight="600"':'class="tk"'}`)+(on?dots([[bus,y],[w*.62,y]],1,S.alt?'#ffb000':'#2fae5a'):'')});
      svgOut(c,o);const end=load?.8*24/load*60:Infinity;
      c.note(S.alt?`Panne d'alternateur : la batterie fournit seule ${load} A. Autonomie électrique d'environ ${fr(end)} min. Délest et pose-toi dès que possible.`:'Alternateur en marche : il alimente les équipements et recharge la batterie.',S.alt?'bad':'ok');
      c.figs([['Consommation',fr(load),'A'],['Ampèremètre',sg(amp),'A',1],['Autonomie batterie',S.alt?fr(end):'—','min']]);
      c.fx([['Autonomie sur batterie','t ≈ capacité utilisable / consommation',`0,8 × 24 Ah / ${load} A ≈ ${S.alt&&load?fr(end):'—'} min`],['Puissance électrique','P = U × I',`14 V × ${load} A = ${fr(14*load)} W`]])}
    else{const feed=S.sel==='both'?S.qg+S.qd>0:S.sel==='g'?S.qg>0:S.sel==='d'?S.qd>0:false,tw=w*.3,ty=h*.12;
      for(const [x,q,n] of [[w*.06,S.qg,'gauche'],[w*.64,S.qd,'droit']]){o+=`<rect x="${n1(x)}" y="${n1(ty)}" width="${n1(tw)}" height="60" rx="10" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="${n1(x+2)}" y="${n1(ty+58-56*q/100)}" width="${n1(tw-4)}" height="${n1(56*q/100)}" rx="8" fill="#2a7fd6" opacity=".7"/>`+T(x+tw/2,ty-8,`réservoir ${n} : ${q} L`,'text-anchor="middle" font-weight="600" class="halo"')}
      const sx=w/2,sy=h*.45,ey=h*.82;o+=L(w*.06+tw/2,ty+60,w*.06+tw/2,sy,'stroke="var(--mut)" stroke-width="4"')+L(w*.64+tw/2,ty+60,w*.64+tw/2,sy,'stroke="var(--mut)" stroke-width="4"')+L(w*.06+tw/2,sy,sx-26,sy,'stroke="var(--mut)" stroke-width="4"')+L(w*.64+tw/2,sy,sx+26,sy,'stroke="var(--mut)" stroke-width="4"');
      const ang={both:0,g:-90,d:90,off:180}[S.sel];o+=C(sx,sy,26,'fill="var(--bg)" stroke="var(--ink)" stroke-width="3"')+`<path d="M${n1(sx)} ${n1(sy)}L${n1(pol(sx,sy,22,ang)[0])} ${n1(pol(sx,sy,22,ang)[1])}" stroke="#ff5a1f" stroke-width="6" stroke-linecap="round"/>`+T(sx+34,sy+5,'sélecteur','class="tk halo"');
      o+=L(sx,sy+26,sx,ey-40,'stroke="var(--mut)" stroke-width="4"')+`<rect x="${n1(sx-22)}" y="${n1(h*.6)}" width="44" height="40" rx="8" fill="none" stroke="var(--ink)" stroke-width="2"/>`+T(sx+30,h*.6+24,'filtre et purge','class="tk halo"');
      if(S.eau)o+=`<ellipse cx="${n1(sx)}" cy="${n1(h*.6+32)}" rx="16" ry="5" fill="#9fd8ff" stroke="#2a7fd6"/>`;
      o+=`<rect x="${n1(sx-60)}" y="${n1(ey-40)}" width="120" height="60" rx="10" fill="#4a5560"/>`+T(sx,ey-4,feed?'moteur':'moteur arrêté','text-anchor="middle" fill="#fff" font-weight="700"');
      if(feed&&!RM)o+=dots([[sx,sy+26],[sx,ey-40]],1,'#2a7fd6');
      svgOut(c,o);
      c.note(!feed?(S.sel==='off'?'Robinet fermé : le moteur s\'arrête au bout de quelques secondes.':'Le réservoir sélectionné est vide : le moteur s\'arrête. Change de réservoir.'):S.eau?'Eau dans le carburant : elle se dépose au fond (plus dense). Purge jusqu\'à obtenir une essence propre, sinon le moteur peut s\'arrêter.':'Alimentation normale, par gravité depuis les ailes.',!feed||S.eau?'bad':'ok');
      c.figs([['Carburant total',fr(S.qg+S.qd),'L'],['Alimenté',feed?'oui':'non','',1]]);c.fx([['Masse du carburant','m ≈ volume × 0,72 (AVGAS 100LL, bleue)',`${fr(S.qg+S.qd)} L ≈ ${fr((S.qg+S.qd)*.72)} kg`]])}},
  tick(c,dt){if(RM)return;c.st.t=(c.st.t||0)+dt;c.st.acc=(c.st.acc||0)+dt;if(c.st.acc>.08){c.st.acc=0;this.up(c)}}
});
}

{ /* --- Le gyroscope --- */
reg({id:'gyro',grp:'inst',o:50,tab:'Gyroscope',title:'Le gyroscope : rigidité et précession',
  lead:'Une toupie lancée garde son axe dans l\'espace (rigidité) ; poussée, elle réagit 90° plus loin dans le sens de rotation (précession). Les instruments gyroscopiques utilisent ces deux propriétés.',
  ctl:[{k:'m',t:'s',l:'Propriété',v:'rig',o:[['rig','Rigidité dans l\'espace'],['pre','Précession'],['der','Dérive du conservateur de cap']]},{k:'bk',l:'Inclinaison de l\'avion',min:-60,max:60,v:30,f:v=>sg(v)+'°',when:S=>S.m==='rig'},{k:'lat',l:'Latitude',min:0,max:60,v:34,f:v=>v+'° N',when:S=>S.m==='der'},{k:'min',l:'Temps écoulé depuis le recalage',min:0,max:60,st:5,v:15,u:'min',when:S=>S.m==='der'},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['Rigidité : l\'horizon artificiel et le conservateur de cap gardent une référence fixe pendant que l\'avion tourne autour.','Précession : une force sur le rotor agit 90° plus loin dans le sens de rotation ; c\'est ce qui fait réagir la bille-aiguille, et aussi l\'effet gyroscopique de l\'hélice.','Le conservateur de cap dérive (frottements, rotation de la Terre) : on le recale sur le compas au moins toutes les 15 minutes, en vol rectiligne stabilisé.','Les gyroscopes sont entraînés par dépression (pompe à vide) ou électriquement : surveille l\'indicateur de dépression.'],
  init(c){c.st.t=0;c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const t=c.st.t||0,cx=w*.5,cy=h*.5,R=Math.min(w,h)*.24;let o='';
    const rotor=(x,y,R,tilt,spin)=>{const th=R*.18,ry=R*.32;let s=`<g transform="rotate(${n1(tilt)} ${n1(x)} ${n1(y)})">`;
      s+=`<ellipse cx="${n1(x)}" cy="${n1(y+th/2)}" rx="${n1(R*.22)}" ry="${n1(R*1.28)}" fill="none" stroke="url(#g-gold)" stroke-width="${n1(R*.08)}"/>`;
      s+=`<path d="M${n1(x)} ${n1(y-R*1.3)}V${n1(y+R*1.3+th)}" stroke="url(#g-steel)" stroke-width="${n1(R*.07)}" stroke-linecap="round"/>`;
      s+=`<g filter="url(#f-sh)"><path d="M${n1(x-R)} ${n1(y)}L${n1(x-R)} ${n1(y+th)}A${n1(R)} ${n1(ry)} 0 0 0 ${n1(x+R)} ${n1(y+th)}L${n1(x+R)} ${n1(y)}Z" fill="url(#g-steel)" stroke="#2b3743" stroke-width="1.2"/><ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(R)}" ry="${n1(ry)}" fill="url(#g-disc)" stroke="#2b3743" stroke-width="1.2"/></g>`;
      for(let i=0;i<8;i++){const a=spin+i*45,ca=Math.cos(a*DEG),sa=Math.sin(a*DEG);s+=`<path d="M${n1(x+R*.35*ca)} ${n1(y+ry*.35*sa)}L${n1(x+R*.9*ca)} ${n1(y+ry*.9*sa)}" stroke="#7d8894" stroke-width="2" opacity=".55"/>`}
      s+=`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(R*.16)}" ry="${n1(ry*.16)}" fill="url(#g-steel)" stroke="#2b3743"/>`+L(x,y-R*1.15,x,y-ry*.2,'stroke="#ff5a1f" stroke-width="4" stroke-linecap="round"');
      return s+'</g>'};
    if(S.m==='rig'){o+=`<g transform="rotate(${n1(S.bk)} ${n1(cx)} ${n1(cy)})"><rect x="${n1(cx-R*1.5)}" y="${n1(cy-R*1.3)}" width="${n1(R*3)}" height="${n1(R*2.6)}" rx="14" fill="none" stroke="var(--skyi)" stroke-width="3" stroke-dasharray="8 6"/>${planeIcon(cx,cy+R*1.6,0,1.4,'var(--skyi)')}</g>`+rotor(cx,cy,R,0,t*900);
      o+=T(cx,24,'L\'avion s\'incline, l\'axe du gyroscope reste vertical','text-anchor="middle" font-weight="700" class="halo"');svgOut(c,o);c.note(`Avion incliné de ${Math.abs(S.bk)}° : le gyroscope de l'horizon artificiel garde son axe vertical, l'instrument mesure l'écart.`,'')}
    else if(S.m==='pre'){const k=Math.min(1,(t%6)/4),tilt=k*25;o+=rotor(cx,cy,R,tilt,t*900)+arr(cx+R*1.6,cy-R*1.3,cx+R*.3,cy-R*1.1,'#d62f2f',4,14)+T(cx+R*1.6,cy-R*1.3-10,'force appliquée en haut','text-anchor="middle" class="halo" fill="#c62828" font-weight="700"');
      o+=arc(cx,cy,R*1.25,-60,60,'stroke="#0b9a87" stroke-width="3"')+T(cx,cy+R*1.5,'le rotor bascule comme si on l\'avait poussé 90° plus loin, dans le sens de rotation','text-anchor="middle" class="tk halo"');svgOut(c,o);c.note('Précession : la réaction apparaît 90° plus loin dans le sens de rotation du rotor.','')}
    else{const rate=15*Math.sin(S.lat*DEG),d=rate*S.min/60;o+=dgi(cx-R*1.2,cy,R,d)+dgi(cx+R*1.2,cy,R,0)+T(cx-R*1.2,cy+R+28,`conservateur : ${hdg(d)}`,'text-anchor="middle" font-weight="700" class="halo"')+T(cx+R*1.2,cy+R+28,'cap réel : 000°','text-anchor="middle" font-weight="700" class="halo"');
      svgOut(c,o);c.note(`À ${S.lat}° N, la seule rotation de la Terre fait dériver le conservateur d'environ ${fr(rate,1)}° par heure, soit ${fr(d,1)}° après ${S.min} min, sans compter les frottements.`,'')}
    c.figs([]);c.fx([['Dérive due à la rotation de la Terre','≈ 15°/h × sin(latitude)',`à ${S.lat}° : ${fr(15*Math.sin(S.lat*DEG),1)}°/h`]])},
  tick(c,dt){if(advance(c,dt,1e6))this.up(c)}
});
}
