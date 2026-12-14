/* ===== Navigation ===== */
const planeIcon=(x,y,a,s=1,col='var(--ink)')=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)}) scale(${s})"><path d="M0 -16L2.5 -10L2.5 -3L16 3L16 6L2.5 4L2 11L6 14L6 16L0 15L-6 16L-6 14L-2 11L-2.5 4L-16 6L-16 3L-2.5 -3L-2.5 -10Z" fill="${col}" stroke="var(--stage)" stroke-width="1.2"/></g>`;
const side=t=>Math.abs(t)<15?'de face':Math.abs(t)>165?'arrière':Math.abs(t)<60?`de trois-quarts avant ${t>0?'droit':'gauche'}`:Math.abs(t)<=120?`de travers, de la ${t>0?'droite':'gauche'}`:`de trois-quarts arrière ${t>0?'droit':'gauche'}`;

{ /* --- Triangle des vitesses --- */
reg({id:'triangle',grp:'nav',tab:'Triangle des vitesses',title:'Triangle des vitesses',
  lead:'Route à suivre, vitesse propre et vent : le triangle donne le cap à prendre, la dérive et la vitesse sol, comme un computeur de navigation.',
  ctl:[{k:'rv',l:'Route vraie Rv',min:0,max:359,v:60,f:v=>hdg(v)},{k:'vp',l:'Vitesse propre Vp',min:60,max:200,v:100,u:'kt'},{k:'wd',l:'Vent : direction d\'où il vient',min:0,max:355,st:5,v:330,f:v=>hdg(v)},{k:'wv',l:'Vent : force',min:0,max:50,v:20,u:'kt'},{k:'ds',l:'Longueur de la branche',min:5,max:200,v:45,u:'NM'}],
  stage:'<svg class="full"></svg>',
  ret:['On prend un cap décalé du côté d\'où vient le vent : c\'est la correction de dérive.','Dérive maximale ≈ 60 × vent / Vp, atteinte vent de travers ; la dérive vaut environ Xmax × sinus de l\'angle au vent.','La vitesse sol vaut environ Vp moins le vent effectif (vent × cosinus de l\'angle au vent).','Le vent vient d\'une direction (météo) ; sur le triangle, il pousse l\'avion dans la direction opposée.'],
  up(c){
    const S=c.S,w=c.w,h=c.h;if(!w||!h)return;
    const th=w180(S.wd-S.rv),sx=S.wv*Math.sin(th*DEG)/S.vp,imp=Math.abs(sx)>=1,X=imp?0:Math.asin(sx)/DEG,Cv=w360(S.rv+X),Vs=S.vp*Math.cos(X*DEG)-S.wv*Math.cos(th*DEG),
      Xm=60*S.wv/S.vp,Ve=S.wv*Math.cos(th*DEG),Fb=60/S.vp,t=S.ds/Vs*60,Xf=-X;
    const cx=w/2,cy=h/2,R=Math.min(w,h)/2-16,s=R*.78/Math.max(S.vp,Vs,1);
    let o=rose(cx,cy,R,0,{fill:'var(--bg)'});
    const [ex,ey]=pol(cx,cy,R-34,S.rv),[hx,hy]=pol(cx,cy,R-34,Cv);
    o+=L(cx,cy,ex,ey,'stroke="#0b9a87" stroke-width="1.5" stroke-dasharray="6 5"')+L(cx,cy,hx,hy,'stroke="#2563eb" stroke-width="1.5" stroke-dasharray="2 5"');
    const A=pol(cx,cy,S.vp*s,Cv),B=pol(A[0],A[1],S.wv*s,S.wd+180);
    o+=arr(cx,cy,A[0],A[1],'#2563eb',4,14)+arr(A[0],A[1],B[0],B[1],'#d63a2f',4,13)+arr(cx,cy,B[0],B[1],'#0b9a87',4,14);
    const gx=(cx+A[0]+B[0])/3,gy=(cy+A[1]+B[1])/3,lab=(p,q,t,col)=>{const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,a=Math.atan2(q[1]-p[1],q[0]-p[0]);let nx=-Math.sin(a),ny=Math.cos(a);if(nx*(mx-gx)+ny*(my-gy)<0){nx=-nx;ny=-ny}return T(mx+nx*24,my+ny*24+5,t,`text-anchor="middle" class="halo" fill="${col}" font-weight="700"`)};
        o+=lab([cx,cy],A,`Vp ${S.vp} kt`,'#2563eb')+lab(A,B,`vent ${S.wv} kt`,'#d63a2f')+lab([cx,cy],B,`Vs ${fr(Vs)} kt`,'#0b9a87');
    if(Math.abs(X)>.5)o+=arc(cx,cy,62,X<0?Cv:S.rv,X<0?S.rv:Cv,'stroke="var(--hi)" stroke-width="2.5"')+T(...pol(cx,cy,80,S.rv+X/2),'X','text-anchor="middle" font-weight="700" class="halo" fill="var(--hi)"');
    const [w1x,w1y]=pol(cx,cy,R-6,S.wd),[w2x,w2y]=pol(cx,cy,R-58,S.wd);o+=arr(w1x,w1y,w2x,w2y,'#d63a2f',3,11);
    o+=T(ex,ey-8,'Rv '+hdg(S.rv),'text-anchor="middle" class="halo" fill="#0b9a87" font-weight="700"')+T(hx,hy+18,'Cv '+hdg(Cv),'text-anchor="middle" class="halo" fill="#2563eb" font-weight="700"');
    o+=planeIcon(cx,cy,Cv,1,'var(--ink)');
    const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
    c.note(imp?'Vent trop fort pour tenir cette route : la correction de dérive est impossible.':`Vent ${side(th)} : l'avion est déporté vers la ${Xf>0?'droite':'gauche'}, on corrige en prenant un cap ${Xf>0?'à gauche':'à droite'} de la route.`,imp?'bad':'');
    c.figs([['Cap vrai Cv',hdg(Cv),'',1],['Dérive X',sg(Xf,1),'°'],['Vitesse sol',fr(Vs),'kt'],['Temps',fr(t),'min'],['Dérive max',fr(Xm,1),'°'],['Facteur de base',fr(Fb,2),'min/NM']]);
    c.fx([['Facteur de base','Fb = 60 / Vp',`60 / ${S.vp} = <b>${fr(Fb,2)}</b> min par NM`],
      ['Dérive maximale','Xmax = 60 × Vw / Vp',`60 × ${S.wv} / ${S.vp} = <b>${fr(Xm,1)}°</b>`],
      ['Dérive','X ≈ Xmax × sin(angle au vent)',`${fr(Xm,1)} × sin ${fr(Math.abs(th))}° ≈ ${fr(Xm*Math.abs(Math.sin(th*DEG)),1)}° (exact : <b>${fr(Math.abs(X),1)}°</b>)`],
      ['Cap vrai','Cv = Rv − X',`${hdg(S.rv)} − (${sg(Xf,1)}°) = <b>${hdg(Cv)}</b>`],
      ['Vent effectif','Ve = Vw × cos(angle au vent)',`${S.wv} × cos ${fr(Math.abs(th))}° = ${fr(Math.abs(Ve),1)} kt ${Ve>=0?'de face':'arrière'}`],
      ['Vitesse sol','Vs ≈ Vp − Ve',`${S.vp} − (${fr(Ve,1)}) ≈ ${fr(S.vp-Ve)} kt (exact : <b>${fr(Vs)} kt</b>)`],
      ['Temps de vol','t = D × 60 / Vs',`${S.ds} × 60 / ${fr(Vs)} = <b>${fr(t)} min</b>`]]);
  }
});
}

{ /* --- Vent de travers --- */
reg({id:'travers',grp:'nav',tab:'Vent de travers',title:'Composantes du vent sur la piste',
  lead:'Choisis la piste et le vent : on décompose en vent de face et vent de travers, à comparer à la limite démontrée de l\'avion.',
  ctl:[{k:'rw',l:'Piste en service',min:1,max:36,v:27,f:v=>`${String(v).padStart(2,'0')} (QFU ${String(v*10).padStart(3,'0')}°)`},{k:'wd',l:'Vent : direction',min:0,max:355,st:5,v:300,f:v=>hdg(v)},{k:'wv',l:'Vent moyen',min:0,max:40,v:15,u:'kt'},{k:'gu',l:'Rafales',min:0,max:45,v:22,f:v=>v?v+' kt':'aucune'},{k:'xm',l:'Vent de travers max démontré',min:10,max:25,v:15,u:'kt'},{t:'b',b:[['Piste dans l\'autre sens',c=>{c.S.rw=((c.S.rw+17)%36)+1}]]}],
  stage:'<svg class="full"></svg>',
  ret:['Vent de face = vent × cos θ ; vent de travers = vent × sin θ, θ étant l\'angle entre le vent et l\'axe de piste.','Règle de l\'horloge : 15° donne un quart du vent en travers, 30° la moitié, 45° les trois quarts, 60° et plus la totalité.','On vérifie aussi les rafales : c\'est la composante en rafale qui doit rester sous la limite démontrée.','On décolle et on atterrit face au vent : la vitesse sol et les distances diminuent.'],
  up(c){
    const S=c.S,w=c.w,h=c.h;if(!w||!h)return;
    const q=S.rw*10,th=w180(S.wd-q),hd=S.wv*Math.cos(th*DEG),cr=S.wv*Math.sin(th*DEG),Gu=Math.max(S.gu,S.wv),ang=Math.min(Math.abs(th),180-Math.abs(th)),crG=Gu*Math.sin(ang*DEG),clk=Math.min(1,ang/60)*S.wv,opp=((S.rw+17)%36)+1;
    const cx=w/2,cy=h/2,rl=h*.84,rwd=Math.min(56,w*.12),y0=cy-rl/2,y1=cy+rl/2;
    let o=`<rect x="${n1(cx-rwd/2)}" y="${n1(y0)}" width="${n1(rwd)}" height="${n1(rl)}" fill="#4a5560" stroke="#2d3740"/>`;
    for(let y=y0+70;y<y1-70;y+=34)o+=L(cx,y,cx,y+18,'stroke="#fff" stroke-width="2"');
    for(let i=0;i<4;i++){const xx=cx-rwd/2+5+i*(rwd-10)/3.2;o+=`<rect x="${n1(xx)}" y="${n1(y1-14)}" width="4" height="10" fill="#fff"/><rect x="${n1(xx)}" y="${n1(y0+4)}" width="4" height="10" fill="#fff"/>`}
    o+=T(cx,y1-24,String(S.rw).padStart(2,'0'),'text-anchor="middle" fill="#fff" font-weight="700" font-size="18"')+`<text x="${n1(cx)}" y="${n1(y0+24)}" text-anchor="middle" fill="#fff" font-weight="700" font-size="18" transform="rotate(180 ${n1(cx)} ${n1(y0+18)})">${String(opp).padStart(2,'0')}</text>`;
    const Rw=Math.min(w,h)*.44,k=Rw*.62/Math.max(S.wv,Gu,1),[sx,sy]=pol(cx,cy,Rw,th),[tx,ty]=pol(cx,cy,Rw-S.wv*k,th);
    o+=arr(sx,sy,tx,ty,'#d63a2f',5,16)+T(...pol(cx,cy,Rw+14,th),`${hdg(S.wd)} · ${S.wv} kt`,'text-anchor="middle" class="halo" fill="#d63a2f" font-weight="700"');
    const vx=-Math.sin(th*DEG)*S.wv*k,vy=Math.cos(th*DEG)*S.wv*k;
    o+=arr(cx,cy,cx+vx,cy+vy,'#d63a2f',3,11)+L(cx+vx,cy,cx+vx,cy+vy,'stroke="var(--mut)" stroke-dasharray="4 4"')+L(cx,cy+vy,cx+vx,cy+vy,'stroke="var(--mut)" stroke-dasharray="4 4"');
    o+=arr(cx,cy,cx,cy+vy,'#2563eb',4,12)+arr(cx,cy,cx+vx,cy,'#e08a00',4,12);
    o+=T(cx+(vx>0?-10:10)+(vx>0?0:0),cy+vy/2,`${hd>=0?'face':'arrière'} ${fr(Math.abs(hd),1)} kt`,`text-anchor="${vx>0?'end':'start'}" class="halo" fill="#2563eb" font-weight="700"`);
    o+=T(cx+vx/2,cy-10,`travers ${fr(Math.abs(cr),1)} kt`,'text-anchor="middle" class="halo" fill="#c26a00" font-weight="700"');
    const mx=cx+rwd/2+Math.min(90,w*.16),my=cy-rl*.32,fill=Math.min(1,S.wv/15),[dx,dy]=[Math.sin((th+180)*DEG),-Math.cos((th+180)*DEG)];
    o+=L(mx,my,mx,my+46,'stroke="var(--ink)" stroke-width="3"');
    for(let i=0;i<5;i++){if(i/5>=fill+.01)break;const a=i*9*fill,b=(i+1)*9*fill,sz=(1-i*.12)*8;o+=`<path d="M${n1(mx+dx*a-dy*sz)} ${n1(my+dy*a+dx*sz)}L${n1(mx+dx*b-dy*sz*.9)} ${n1(my+dy*b+dx*sz*.9)}L${n1(mx+dx*b+dy*sz*.9)} ${n1(my+dy*b-dx*sz*.9)}L${n1(mx+dx*a+dy*sz)} ${n1(my+dy*a-dx*sz)}Z" fill="${i%2?'#fff':'#ff5a1f'}" stroke="#a33"/>`}
    o+=T(mx,my+64,'manche à air','text-anchor="middle" class="tk halo"');
    o+=arc(cx,cy,Rw*.3,Math.min(0,th),Math.max(0,th),'stroke="var(--mut)" stroke-width="1.5"');
    const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
    const bad=crG>S.xm;
    c.note(bad?`Composante de travers en rafales ${fr(crG,1)} kt > ${S.xm} kt démontrés : atterrissage déconseillé sur cette piste.`:hd<0?`Vent arrière de ${fr(-hd,1)} kt : préfère la piste ${String(opp).padStart(2,'0')}.`:`Dans les limites : ${fr(crG,1)} kt de travers en rafales pour ${S.xm} kt démontrés.`,bad?'bad':hd<0?'warn':'ok');
    c.figs([['Vent de face',sg(hd,1),'kt',1],['Vent de travers',fr(Math.abs(cr),1),'kt'],['Travers en rafales',fr(crG,1),'kt'],['Horloge',fr(clk,1),'kt'],['Angle',fr(ang),'°'],['Piste conseillée',String(hd>=0?S.rw:opp).padStart(2,'0'),'']]);
    c.fx([['Angle entre vent et piste','θ = direction du vent − QFU',`${hdg(S.wd)} − ${String(q).padStart(3,'0')}° = ${sg(th)}°`],
      ['Vent de face','Vf = V × cos θ',`${S.wv} × cos ${fr(Math.abs(th))}° = <b>${fr(hd,1)} kt</b>`],
      ['Vent de travers','Vt = V × sin θ',`${S.wv} × sin ${fr(Math.abs(th))}° = <b>${fr(Math.abs(cr),1)} kt</b>, venant de la ${cr>=0?'droite':'gauche'}`],
      ['Règle de l\'horloge','Vt ≈ V × (θ / 60), plafonné à V',`${S.wv} × ${fr(Math.min(1,ang/60),2)} = ${fr(clk,1)} kt`],
      ['En rafales','Vt rafale = V rafale × sin θ',`${Gu} × sin ${fr(ang)}° = <b>${fr(crG,1)} kt</b>`]]);
  }
});
}

{ /* --- Du cap vrai au cap compas --- */
const DEV=[[0,1],[30,2],[60,3],[90,2],[120,0],[150,-1],[180,-2],[210,-2],[240,-1],[270,0],[300,1],[330,1]];
const dev=cm=>{const a=w360(cm),i=Math.floor(a/30)%12,j=(i+1)%12,t=(a-i*30)/30;return DEV[i][1]*(1-t)+DEV[j][1]*t};
const ew=v=>v===0?'0°':v>0?`${fr(v,1)}° E`:`${fr(-v,1)}° W`;
reg({id:'caps',grp:'nav',tab:'Cap vrai → cap compas',title:'De la route vraie au cap compas',
  lead:'Route vraie, dérive due au vent, déclinaison magnétique, déviation du compas : chaque correction fait tourner une référence nord différente.',
  ctl:[{k:'rv',l:'Route vraie Rv',min:0,max:359,v:45,f:v=>hdg(v)},{k:'x',l:'Dérive X (+ = déporté à droite)',min:-20,max:20,v:6,u:'°',f:v=>sg(v)+'°'},{k:'dm',l:'Déclinaison magnétique Dm',min:-20,max:20,st:.5,v:-1,f:ew}],
  stage:'<svg class="full"></svg>',
  ret:['Vrai → magnétique : « Est moins, Ouest plus » ; on retranche une déclinaison Est, on ajoute une déclinaison Ouest.','La déclinaison se lit sur la carte (isogones) ; elle change selon le lieu et lentement avec les années.','La déviation est propre à chaque avion : elle se lit sur la carte de déviation placée près du compas, au cap magnétique.','Ordre de calcul : Rv → (dérive) → Cv → (déclinaison) → Cm → (déviation) → Cc.'],
  up(c){
    const S=c.S,w=c.w,h=c.h;if(!w||!h)return;
    const Cv=w360(S.rv-S.x),Cm=w360(Cv-S.dm),d=dev(Cm),Cc=w360(Cm-d);
    const cx=w/2,cy=h/2+8,R=Math.min(w,h)/2-18;let o=rose(cx,cy,R,0,{fill:'var(--bg)'});
    const ray=(a,r,col,t,dash='',lw=2.5)=>{const [x,y]=pol(cx,cy,r,a);return L(cx,cy,x,y,`stroke="${col}" stroke-width="${lw}" ${dash}`)+(t?T(...pol(cx,cy,r+16,a),t,`text-anchor="middle" class="halo" fill="${col}" font-weight="700"`):'')};
    o+=ray(S.rv,R*.86,'#0b9a87','Rv','stroke-dasharray="6 5"')+ray(Cv,R*.7,'#2563eb','Cv');
    o+=arr(cx,cy-R*.18,cx,cy-R*.58,'var(--ink)',3,12)+T(cx,cy-R*.6-6,'Nv','text-anchor="middle" font-weight="700" class="halo"');
    const nm=(a,r1,r2,col,t)=>{const [x1,y1]=pol(cx,cy,r1,a),[x2,y2]=pol(cx,cy,r2,a);return arr(x1,y1,x2,y2,col,3,12)+T(...pol(cx,cy,r2+14,a),t,`text-anchor="middle" font-weight="700" class="halo" fill="${col}"`)};
    o+=nm(S.dm,R*.18,R*.46,'var(--skyi)','Nm')+nm(S.dm+d,R*.18,R*.34,'#ff5a1f','Nc');
    if(Math.abs(S.dm)>.2)o+=arc(cx,cy,R*.52,Math.min(0,S.dm),Math.max(0,S.dm),'stroke="var(--skyi)" stroke-width="2"');
    if(Math.abs(S.x)>.2)o+=arc(cx,cy,R*.62,Math.min(S.rv,Cv),Math.max(S.rv,Cv),'stroke="var(--hi)" stroke-width="2"')+T(...pol(cx,cy,R*.62+16,(S.rv+Cv)/2),'X','text-anchor="middle" class="halo" fill="var(--hi)" font-weight="700"');
    o+=planeIcon(cx,cy,Cv,1.1,'var(--ink)');
    o+=T(12,24,`Nv : nord vrai · Nm : nord magnétique (${ew(S.dm)}) · Nc : nord compas`,'class="tk"');
    const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
    c.note('');
    c.figs([['Cap vrai Cv',hdg(Cv)],['Cap magnétique Cm',hdg(Cm)],['Cap compas Cc',hdg(Cc),'',1],['Dérive X',sg(S.x)+'°'],['Déclinaison',ew(S.dm)],['Déviation d',sg(d,1)+'°']]);
    const cur=Math.round(w360(Cm)/30)%12;
    c.extra(`<div class="chain"><span>Rv ${hdg(S.rv)}</span><em>− X</em><span>Cv ${hdg(Cv)}</span><em>− Dm</em><span>Cm ${hdg(Cm)}</span><em>− d</em><span>Cc ${hdg(Cc)}</span></div>
      <h3 class="sub">Carte de déviation de cet avion (exemple)</h3><table><thead><tr><th>Cm</th><th>d</th><th>Cm</th><th>d</th><th>Cm</th><th>d</th></tr></thead><tbody>${[0,1,2,3].map(r=>`<tr>${[0,4,8].map(cc=>{const i=r+cc,[a,v]=DEV[i];return `<td${i===cur?' style="background:var(--soft);font-weight:700"':''}>${String(a).padStart(3,'0')}°</td><td${i===cur?' style="background:var(--soft);font-weight:700"':''}>${sg(v)}°</td>`}).join('')}</tr>`).join('')}</tbody></table>`);
    c.fx([['Correction de dérive','Cv = Rv − X',`${hdg(S.rv)} − (${sg(S.x)}°) = <b>${hdg(Cv)}</b>`],
      ['Déclinaison (Est +, Ouest −)','Cm = Cv − Dm',`${hdg(Cv)} − (${sg(S.dm,1)}°) = <b>${hdg(Cm)}</b>`],
      ['Déviation (carte du compas)','Cc = Cm − d',`${hdg(Cm)} − (${sg(d,1)}°) = <b>${hdg(Cc)}</b>`],
      ['Retour au vrai','Cv = Cc + d + Dm',`${hdg(Cc)} + (${sg(d,1)}) + (${sg(S.dm,1)}) = ${hdg(Cc+d+S.dm)}`]]);
  }
});
}

{ /* --- VOR --- */
const cdi=(R,obs)=>{const d=w180(R-obs);if(Math.abs(d)<90)return{fl:'FROM',dv:-d};const d2=w180(R-obs-180);return{fl:'TO',dv:d2}};
function draw(c){
  const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const st=c.st,narrow=w<560,r2=narrow?60:78;
  const mx=narrow?w/2:w*.44,my=narrow?h*.4:h/2,sc=Math.min(narrow?w:w*.8,narrow?h*.8:h)/2/(narrow?26:23),Pm=(x,y)=>[mx+x*sc,my-y*sc];c.st.map={mx,my,sc};
  let o=rose(mx,my,20*sc,0,{fill:'var(--bg)'})+C(mx,my,10*sc,'fill="none" stroke="var(--line)" stroke-dasharray="4 4"')+T(mx+10*sc+4,my-4,'10 NM','class="tk"');
  const [a1,b1]=pol(mx,my,26*sc,S.obs),[a2,b2]=pol(mx,my,26*sc,S.obs+180);
  o+=L(a2,b2,a1,b1,'stroke="#ff5a1f" stroke-width="2.5" stroke-dasharray="10 6"')+T(...pol(mx,my,21.5*sc,S.obs+8),`OBS ${hdg(S.obs)}`,'class="halo" fill="#c2410c" font-weight="700" text-anchor="middle"');
  const R=w360(Math.atan2(st.ax,st.ay)/DEG),D=Math.hypot(st.ax,st.ay),[px,py]=Pm(st.ax,st.ay);
  if(st.tr.length>1)o+=`<path d="${PL(st.tr.map(p=>Pm(p[0],p[1])))}" fill="none" stroke="var(--skyi)" stroke-width="2" opacity=".6"/>`;
  o+=L(mx,my,px,py,'stroke="var(--skyi)" stroke-dasharray="3 4" stroke-width="1.5"');
  o+=`<path d="M${n1(mx)} ${n1(my-11)}L${n1(mx+9.5)} ${n1(my-5.5)}L${n1(mx+9.5)} ${n1(my+5.5)}L${n1(mx)} ${n1(my+11)}L${n1(mx-9.5)} ${n1(my+5.5)}L${n1(mx-9.5)} ${n1(my-5.5)}Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`+C(mx,my,2.5,'fill="var(--ink)"');
  o+=planeIcon(px,py,S.hd,1,'var(--skyi)')+T(px+18,py+4,`radial ${hdg(R)}`,'class="halo" font-weight="600"');
  const k=cdi(R,S.obs),amb=Math.abs(Math.abs(w180(R-S.obs))-90)<4,cone=D<1,flag=cone||amb?'OFF':k.fl==='TO'?'TO':'FR',dvc=clamp(k.dv,-10,10);
  const cx=w-r2-14,cy=h-r2-14;o+=C(cx,cy,r2+6,'fill="#1b232b"')+C(cx,cy,r2,'fill="#0e1419" stroke="#3a4651" stroke-width="2"');
  for(let a=0;a<360;a+=10){const big=a%30===0,an=a-S.obs,[x1,y1]=pol(cx,cy,r2-2,an),[x2,y2]=pol(cx,cy,r2-(big?11:6),an);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="1.5"');if(big){const [tx,ty]=pol(cx,cy,r2-21,an);o+=`<text x="${n1(tx)}" y="${n1(ty+5)}" text-anchor="middle" font-size="13" fill="#fff" font-family="Barlow">${a/10}</text>`}}
  o+=`<path d="M${n1(cx)} ${n1(cy-r2+1)}l-7 -9h14Z" fill="#ff5a1f"/>`;
  for(let i=-5;i<=5;i++)if(i)o+=C(cx+i*r2*.11,cy,3,'fill="none" stroke="#fff" stroke-width="1.5"');
  o+=C(cx,cy,6,'fill="none" stroke="#fff" stroke-width="1.5"');
  const nx=cx+dvc/2*r2*.11;o+=L(nx,cy-r2*.55,nx,cy+r2*.55,'stroke="#f5f5f5" stroke-width="3.5" stroke-linecap="round"');
  o+=`<rect x="${n1(cx+r2*.3)}" y="${n1(cy-r2*.48)}" width="34" height="20" rx="3" fill="${flag==='OFF'?'#d62f2f':'#fff'}"/><text x="${n1(cx+r2*.3+17)}" y="${n1(cy-r2*.48+15)}" text-anchor="middle" font-size="14" font-weight="700" fill="${flag==='OFF'?'#fff':'#121a22'}" font-family="Barlow">${flag}</text>`;
  const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
  return {R,D,k,flag,dvc,amb,cone};
}
reg({id:'vor',grp:'nav',tab:'VOR',title:'VOR : OBS, aiguille et TO/FROM',
  lead:'Clique ou glisse sur la carte pour placer l\'avion, tourne l\'OBS : l\'aiguille et l\'indicateur TO/FROM ne dépendent que de la position, jamais du cap.',
  ctl:[{k:'obs',l:'OBS (route sélectionnée)',min:0,max:359,v:60,f:v=>hdg(v)},{k:'hd',l:'Cap de l\'avion',min:0,max:359,v:60,f:v=>hdg(v)},{k:'run',t:'c',l:'Faire avancer l\'avion (temps accéléré)',v:false},
    {t:'b',b:[['Centrer l\'aiguille (OBS sur ma position)',c=>{const R=w360(Math.atan2(c.st.ax,c.st.ay)/DEG);c.S.obs=Math.round(w360(R+180))%360}],['Replacer l\'avion',c=>{c.st.ax=-12;c.st.ay=-7;c.st.tr=[]}]]}],
  stage:'<svg class="full"></svg>',bg:'drag',
  ret:['L\'indication du VOR ne dépend que de la position de l\'avion par rapport à la station, pas de son cap.','TO : la route sélectionnée mène vers la station ; FROM : elle s\'en éloigne. Au travers de la station, le drapeau passe à OFF.','Chaque point de déviation vaut 2°, la pleine échelle 10°. Si le cap est proche de l\'OBS, on suit l\'aiguille : aiguille à droite, on corrige à droite.','Si l\'on vole à l\'opposé de l\'OBS, l\'aiguille est inversée : on affiche toujours l\'OBS proche du cap à suivre.'],
  init(c){Object.assign(c.st,{ax:-12,ay:-7,tr:[],acc:0});
    const svg=c.q('svg');let down=false;
    const mv=e=>{const m=c.st.map;if(!m)return;const r=svg.getBoundingClientRect(),x=(e.clientX-r.left-m.mx)/m.sc,y=-(e.clientY-r.top-m.my)/m.sc;if(Math.hypot(x,y)>28)return;c.st.ax=x;c.st.ay=y;c.st.tr=[];c.update()};
    svg.addEventListener('pointerdown',e=>{down=true;svg.setPointerCapture(e.pointerId);mv(e)});svg.addEventListener('pointermove',e=>{if(down)mv(e)});
    svg.addEventListener('pointerup',()=>{down=false});svg.addEventListener('pointercancel',()=>{down=false});},
  up(c){
    const S=c.S,r=draw(c);if(!r)return;const qdm=w360(r.R+180),rev=Math.abs(w180(S.hd-S.obs))>90;
    const corr=Math.abs(r.dvc)<.5?'sur la route':`route à ${r.k.dv>0?'droite':'gauche'}`;
    c.note(r.cone?'Cône de silence au-dessus de la station : indication instable.':r.amb?'Zone d\'ambiguïté (au travers de la station) : drapeau OFF.':rev?'Ton cap est opposé à l\'OBS : l\'aiguille est inversée par rapport à la correction à faire.':`Indication ${r.flag==='TO'?'TO':'FROM'}, ${corr}${Math.abs(r.k.dv)>10?' (aiguille en butée)':''}.`,r.cone||r.amb?'warn':rev?'warn':'');
    c.figs([['Radial QDR',hdg(r.R),'',1],['QDM',hdg(qdm)],['Distance',fr(r.D,1),'NM'],['Drapeau',r.flag],['Écart',fr(Math.abs(r.k.dv),1),'°'],['Points',fr(Math.min(5,Math.abs(r.k.dv)/2),1),'']]);
    c.fx([['Radial et QDM','QDR : relèvement depuis la station ; QDM = QDR ± 180°',`QDR ${hdg(r.R)} → QDM ${hdg(qdm)}`],
      ['Écart au radial','FROM : QDR − OBS ; TO : QDR − (OBS + 180°)',`écart = <b>${sg(r.k.fl==='FROM'?w180(r.R-S.obs):w180(r.R-S.obs-180),1)}°</b>`],
      ['Sensibilité','1 point = 2° ; pleine échelle = 10°',`${fr(Math.abs(r.k.dv),1)}° → ${fr(Math.min(5,Math.abs(r.k.dv)/2),1)} point(s)`],
      ['Distance latérale','≈ écart (°) × distance (NM) / 60',`${fr(Math.abs(r.k.dv),1)} × ${fr(r.D,1)} / 60 ≈ ${fr(Math.abs(r.k.dv)*r.D/60,2)} NM`]]);
  },
  tick(c,dt){const S=c.S;if(!S.run||RM)return;const st=c.st,v=120*20/3600;
    st.ax+=Math.sin(S.hd*DEG)*v*dt;st.ay+=Math.cos(S.hd*DEG)*v*dt;st.acc+=dt;
    if(st.acc>.15){st.acc=0;st.tr.push([st.ax,st.ay]);if(st.tr.length>400)st.tr.shift();c.update()}
    if(Math.hypot(st.ax,st.ay)>27){S.run=false;c.update()}}
});
}
