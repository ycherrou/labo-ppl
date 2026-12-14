/* ===== Principes du vol ===== */
{ /* --- Profil et polaire --- */
const FL={'0':{a0:-2,cm:1.5,cx0:.03,m:.035},'10':{a0:-5,cm:1.75,cx0:.045,m:.085},'20':{a0:-7.5,cm:1.9,cx0:.065,m:.125},'30':{a0:-9,cm:2.0,cx0:.09,m:.16}};
const AL=.09,KI=.055,SW=16.2,MA=1000;
const acr=f=>f.cm/AL+f.a0;
const czf=(a,f)=>{const s=acr(f);return a<=s?AL*(a-f.a0):Math.max(f.cm*.55,f.cm*(1-.035*(a-s)))};
const cxf=(a,f)=>{const s=acr(f),z=czf(a,f);return f.cx0+KI*z*z+(a>s?.004*(a-s)**2:0)};
const fmx=f=>{let b={f:0,a:0};for(let a=f.a0+.5;a<=acr(f);a+=.1){const v=czf(a,f)/cxf(a,f);if(v>b.f)b={f:v,a}}return b};
const ca=(a,b)=>[a[0]+b[0],a[1]+b[1]],cs=(a,b)=>[a[0]-b[0],a[1]-b[1]],cm=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],
  cd=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return[(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]},ce=t=>[Math.cos(t),Math.sin(t)],
  csq=z=>{const r=Math.hypot(z[0],z[1]),re=Math.sqrt(Math.max(0,(r+z[0])/2)),im=Math.sqrt(Math.max(0,(r-z[0])/2));return[re,z[1]<0?-im:im]};
function flow(al,m){ // écoulement potentiel autour d'un profil de Joukowski, condition de Kutta
  const mu=[-.09,m],R=Math.hypot(1-mu[0],mu[1]),be=Math.atan2(mu[1],1-mu[0]),Gm=4*Math.PI*R*Math.sin(al+be),ea=ce(-al),eA=ce(al),RR=[R*R,0],k=[0,Gm/(2*Math.PI)];
  const vel=zt=>{const d=cs(zt,mu),dw=ca(cs(ea,cm(RR,cd(eA,cm(d,d)))),cd(k,d)),dz=cs([1,0],cd([1,0],cm(zt,zt))),q=cd(dw,dz);return[q[0],-q[1]]};
  const toZt=z=>{const s=csq(cs(cm(z,z),[4,0])),a=[(z[0]+s[0])/2,(z[1]+s[1])/2],b=[(z[0]-s[0])/2,(z[1]-s[1])/2];return Math.hypot(a[0]-mu[0],a[1]-mu[1])>=Math.hypot(b[0]-mu[0],b[1]-mu[1])?a:b};
  const rot=ce(-al),disp=z=>cm(z,rot),lines=[];
  for(let y0=-1.7;y0<=1.71;y0+=.2){
    let z=cm([-5.6,y0],eA);const pts=[],sp=[];
    for(let i=0;i<1400;i++){const v=vel(toZt(z)),s=Math.hypot(v[0],v[1]);if(!(s>1e-3))break;const d=disp(z);pts.push(d);sp.push(Math.min(s,2.5));if(d[0]>5.6)break;
      const h=.03,zm=[z[0]+v[0]/s*h/2,z[1]+v[1]/s*h/2],v2=vel(toZt(zm)),s2=Math.hypot(v2[0],v2[1])||1;z=[z[0]+v2[0]/s2*h,z[1]+v2[1]/s2*h]}
    if(pts.length<3)continue;
    const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    lines.push({pts,sp,cum});
  }
  const foil=[];for(let i=0;i<=140;i++){const zt=ca(mu,[R*Math.cos(i/140*2*Math.PI),R*Math.sin(i/140*2*Math.PI)]);foil.push(disp(ca(zt,cd([1,0],zt))))}
  const zl=ca(mu,[-R,0]),le=ca(zl,cd([1,0],zl)),qc=disp([le[0]+.25*(2-le[0]),m*.9]);
  return {lines,foil,qc};
}
function parts(c){const P=[];c.st.F.lines.forEach((l,li)=>{const end=l.cum[l.cum.length-1];for(let j=0;j<7;j++)P.push({li,s:(j+Math.random())/7*end,i:0})});c.st.P=P}
function drawFoil(c){
  const cv=c.q('.cvp'),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const dpr=Math.min(window.devicePixelRatio||1,2);
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
  const F=c.st.F,sc=Math.min(w/9.6,h/3.7),ox=w*.5,oy=h*.55,P=p=>[ox+p[0]*sc,oy-p[1]*sc],ink=getComputedStyle(c.stage).color;
  x.lineWidth=1.2;x.strokeStyle='rgba(95,125,160,.5)';
  for(const l of F.lines){x.beginPath();l.pts.forEach((p,i)=>{const [a,b]=P(p);i?x.lineTo(a,b):x.moveTo(a,b)});x.stroke()}
  x.beginPath();F.foil.forEach((p,i)=>{const [a,b]=P(p);i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath();x.fillStyle='#c5d0da';x.fill();x.strokeStyle='#2c3a47';x.lineWidth=1.6;x.stroke();
  if(c.st.stall){const t=F.foil.filter(p=>p[1]>-.2).sort((a,b)=>a[0]-b[0]);const x0=t[0][0]+1.2;
    x.fillStyle='rgba(214,47,47,.16)';x.beginPath();const top=t.filter(p=>p[0]>=x0);top.forEach((p,i)=>{const [a,b]=P([p[0],p[1]+.02]);i?x.lineTo(a,b):x.moveTo(a,b)});
    const e=top[top.length-1];x.lineTo(...P([e[0]+1.6,e[1]+.15]));x.lineTo(...P([e[0]+1.4,e[1]+.95]));x.lineTo(...P([x0+.3,top[0][1]+.55]));x.closePath();x.fill();
    x.strokeStyle='rgba(198,40,40,.75)';x.lineWidth=1.5;const tt=performance.now()/600;
    for(let i=0;i<6;i++){const p=top[Math.floor((i+.5)/6*top.length)]||e,[a,b]=P([p[0]+.25,p[1]+.3+.12*Math.sin(i*2.1)]);x.beginPath();x.arc(a,b,6+3*Math.sin(tt+i),0,5);x.stroke()}
    x.fillStyle='#c62828';x.font='600 14px Barlow,sans-serif';const [la,lb]=P([x0+.4,top[0][1]+1.15]);x.fillText('Décollement : décrochage',la,lb)}
  if(c.st.P)for(const p of c.st.P){const l=F.lines[p.li];if(!l)continue;while(p.i<l.cum.length-2&&l.cum[p.i+1]<p.s)p.i++;
    const i=p.i,t=clamp((p.s-l.cum[i])/((l.cum[i+1]-l.cum[i])||1),0,1),q=[l.pts[i][0]+t*(l.pts[i+1][0]-l.pts[i][0]),l.pts[i][1]+t*(l.pts[i+1][1]-l.pts[i][1])],v=l.sp[i],
      u=clamp((v-1)/.6,-1,1),col=u>0?[120+(37-120)*u,130+(99-130)*u,140+(235-140)*u]:[120+(214-120)*-u,130+(47-130)*-u,140+(47-140)*-u],[a,b]=P(q);
    x.fillStyle=`rgb(${col.map(Math.round).join(',')})`;x.beginPath();x.arc(a,b,2.6,0,7);x.fill()}
  const ar=(x1,y1,x2,y2,col)=>{const an=Math.atan2(y2-y1,x2-x1);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=3.5;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2-9*Math.cos(an),y2-9*Math.sin(an));x.stroke();x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-13*Math.cos(an)+6*Math.sin(an),y2-13*Math.sin(an)-6*Math.cos(an));x.lineTo(x2-13*Math.cos(an)-6*Math.sin(an),y2-13*Math.sin(an)+6*Math.cos(an));x.fill()};
  const [qx,qy]=P(F.qc),lz=c.st.cz*sc*.75,lx=c.st.cx*sc*.75*5;
  x.font='600 14px Barlow,sans-serif';
  if(lz>4){ar(qx,qy,qx,qy-lz,'#2563eb');x.fillStyle='#2563eb';x.fillText('Rz',qx+8,qy-lz+4)}
  ar(qx,qy,qx+lx,qy,'#d98200');x.fillStyle='#b86e00';x.fillText('Rx ×5',qx+lx+6,qy+16);
  ar(14,26,74,26,ink);x.fillStyle=ink;x.fillText('Vent relatif',80,31);
  x.fillStyle='#2563eb';x.fillText('Bleu : plus vite, dépression',w-210,22);x.fillStyle='#c62828';x.fillText('Rouge : moins vite, surpression',w-210,42);
}
function charts(c,f,a){
  const svg=c.q('.ch'),w=svg.clientWidth,h=svg.clientHeight;if(!w||!h)return;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const hw=w/2,ch=h-44,as=[];for(let v=-8;v<=24;v+=.25)as.push(v);let o='';
  const A=frame(46,12,hw-62,ch,[-8,24],[-.6,2.2],[-5,0,5,10,15,20],[0,.5,1,1.5,2],'α (°)','Cz',v=>fr(v),v=>fr(v,1));
  o+=`<clipPath id="pcA"><rect x="46" y="12" width="${hw-62}" height="${ch}"/></clipPath><clipPath id="pcB"><rect x="${hw+46}" y="12" width="${hw-62}" height="${ch}"/></clipPath>`+A.o;
  if(c.S.fl!=='0')o+=`<path clip-path="url(#pcA)" d="${PL(as.map(v=>[A.X(v),A.Y(czf(v,FL['0']))]))}" fill="none" stroke="var(--mut)" stroke-dasharray="5 4" stroke-width="1.5"/>`;
  o+=`<path clip-path="url(#pcA)" d="${PL(as.map(v=>[A.X(v),A.Y(czf(v,f))]))}" fill="none" stroke="var(--skyi)" stroke-width="2.5"/>`;
  const ac=acr(f);o+=L(A.X(ac),12,A.X(ac),12+ch,'stroke="var(--bad)" stroke-dasharray="4 4"')+T(A.X(ac)-4,30,'α crit '+fr(ac,1)+'°','text-anchor="end" class="tk halo"');
  o+=C(A.X(a),A.Y(czf(a,f)),6,'fill="#ff5a1f" stroke="#fff" stroke-width="2"');
  const B=frame(hw+46,12,hw-62,ch,[0,.3],[-.6,2.2],[0,.1,.2,.3],[0,.5,1,1.5,2],'Cx','Cz',v=>fr(v,1),v=>fr(v,1));o+=B.o;
  const pp=[];for(let v=f.a0-4;v<=24;v+=.25)pp.push([B.X(cxf(v,f)),B.Y(czf(v,f))]);
  o+=`<path clip-path="url(#pcB)" d="${PL(pp)}" fill="none" stroke="var(--skyi)" stroke-width="2.5"/>`;
  const fm=fmx(f),tx=cxf(fm.a,f),tz=czf(fm.a,f);
  o+=`<line clip-path="url(#pcB)" x1="${n1(B.X(0))}" y1="${n1(B.Y(0))}" x2="${n1(B.X(tx*2.2))}" y2="${n1(B.Y(tz*2.2))}" stroke="var(--ok)" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  o+=C(B.X(tx),B.Y(tz),4,'fill="var(--ok)"')+T(B.X(tx)+8,B.Y(tz)+16,'finesse max '+fr(fm.f,1),'class="tk halo"');
  o+=C(B.X(Math.min(.3,cxf(a,f))),B.Y(czf(a,f)),6,'fill="#ff5a1f" stroke="#fff" stroke-width="2"');
  svg.innerHTML=o;
}
reg({id:'polaire',grp:'vol',tab:'Profil et polaire',title:'Profil, incidence et polaire',
  lead:'Fais varier l\'incidence et les volets : l\'écoulement, le Cz, le Cx et la finesse réagissent. Les particules bleues accélèrent sur l\'extrados (dépression), les rouges ralentissent (surpression).',
  ctl:[{k:'a',l:'Incidence α',min:-6,max:22,st:.5,v:6,u:'°',d:1},{k:'fl',t:'s',l:'Volets',v:'0',o:[['0','Rentrés'],['10','10°'],['20','20°'],['30','30°']]},{k:'V',l:'Vitesse',min:40,max:140,v:80,u:'kt'},
    {t:'b',b:[['Finesse max',c=>{c.S.a=Math.round(fmx(FL[c.S.fl]).a*2)/2}],['Incidence critique',c=>{c.S.a=Math.floor(acr(FL[c.S.fl])*2)/2}],['Décrocher',c=>{c.S.a=Math.min(22,Math.round(acr(FL[c.S.fl])+3))}]]}],
  stage:'<canvas class="cvp" style="position:absolute;left:0;top:0;width:100%;height:56%"></canvas><svg class="ch" style="position:absolute;left:0;bottom:0;width:100%;height:44%"></svg>',
  ret:['Le décrochage est une affaire d\'incidence, pas de vitesse : il survient toujours au-delà de l\'incidence critique, à n\'importe quelle vitesse et n\'importe quelle assiette.','L\'extrados fournit la plus grande part de la portance : l\'air y accélère et la pression y baisse.','Les volets augmentent la cambrure : Cz max monte, Vs baisse, mais le Cx augmente et l\'incidence critique diminue un peu.','La finesse max se lit sur la polaire au point de tangence de la droite issue de l\'origine.'],
  up(c){
    const f=FL[c.S.fl],a=c.S.a,key=a+'|'+c.S.fl;
    if(c.st.key!==key){c.st.key=key;c.st.stall=a>acr(f);c.st.F=flow(Math.min(a,acr(f)+1)*DEG,f.m);parts(c)}
    const cz=czf(a,f),cx=cxf(a,f),v=c.S.V*KT,q=.5*RHO0*v*v*SW,fm=fmx(f),Vs=Math.sqrt(2*MA*G/(RHO0*SW*f.cm))/KT;
    c.st.cz=cz;c.st.cx=cx;drawFoil(c);charts(c,f,a);
    c.figs([['Cz',fr(cz,2),'',1],['Cx',fr(cx,3)],['Finesse',fr(cz/cx,1)],['Portance Rz',fr(q*cz/10),'daN'],['Traînée Rx',fr(q*cx/10),'daN'],['Vs à 1 000 kg',fr(Vs),'kt']]);
    const ac=acr(f);
    c.note(a>ac?`Décroché : α = ${fr(a,1)}° dépasse l'incidence critique (${fr(ac,1)}°). Le Cz chute et le Cx explose.`:a>ac-2?`Proche du décrochage : plus que ${fr(ac-a,1)}° de marge d'incidence.`:'',a>ac?'bad':'warn');
    c.fx([['Portance','Rz = ½·ρ·S·V²·Cz',`½ × 1,225 × 16,2 × ${fr(v,1)}² × ${fr(cz,2)} = <b>${fr(q*cz/10)} daN</b>`],
      ['Traînée','Rx = ½·ρ·S·V²·Cx',`½ × 1,225 × 16,2 × ${fr(v,1)}² × ${fr(cx,3)} = <b>${fr(q*cx/10)} daN</b>`],
      ['Coefficient de portance','Cz = a·(α − α0), jusqu\'à α crit',a>ac?`au-delà de ${fr(ac,1)}°, le Cz chute : <b>${fr(cz,2)}</b>`:`0,09 × (${fr(a,1)} − (${fr(f.a0,1)})) = <b>${fr(cz,2)}</b>`],
      ['Finesse','f = Rz / Rx = Cz / Cx',`${fr(cz,2)} / ${fr(cx,3)} = <b>${fr(cz/cx,1)}</b> (max ${fr(fm.f,1)} vers α = ${fr(fm.a,1)}°)`],
      ['Vitesse de décrochage','Vs = √(2·m·g / (ρ·S·Cz max))',`Cz max = ${fr(f.cm,2)} → <b>${fr(Vs)} kt</b> pour 1 000 kg`]]);
  },
  tick(c,dt){if(RM||!c.st.P)return;const F=c.st.F;for(const p of c.st.P){const l=F.lines[p.li],end=l.cum[l.cum.length-1];p.s+=(l.sp[p.i]||1)*1.3*dt;if(p.s>=end){p.s-=end;p.i=0}}drawFoil(c)}
});
}

{ /* --- Courbes de puissance --- */
const SW=16.2,CD0=.036,KI=.06,CLM=1.6,T0=2400,CT=.335;
function perf(S){
  const sig=sigma(S.z),rho=RHO0*sig,W=S.m*G,th=S.th/100;
  const at=V=>{const v=V*KT,qS=.5*rho*v*v*SW,Dp=qS*CD0,Di=KI*W*W/qS,D=Dp+Di,T=th*sig*Math.max(0,T0-CT*v*v);return {V,v,Dp,Di,D,T,Pn:D*v,Pp:Dp*v,Pi:Di*v,Pd:T*v}};
  const Vs=Math.sqrt(2*W/(rho*SW*CLM))/KT,arr=[];for(let V=Vs;V<=170;V+=.25)arr.push(at(V));
  let dm=arr[0],pm=arr[0],vy=arr[0],vx=arr[0],vmax=null,vmin=null;
  for(const p of arr){if(p.D<dm.D)dm=p;if(p.Pn<pm.Pn)pm=p;if(p.Pd-p.Pn>vy.Pd-vy.Pn)vy=p;if(p.T-p.D>vx.T-vx.D)vx=p;if(p.Pd>=p.Pn){if(!vmin)vmin=p;vmax=p}}
  return {sig,rho,W,Vs,at,arr,dm,pm,vy,vx,vmax,vmin};
}
reg({id:'puissance',grp:'vol',tab:'Courbes de puissance',title:'Puissance nécessaire et disponible',
  lead:'La courbe en U de la puissance nécessaire au palier, la puissance que fournit le moteur, et les vitesses caractéristiques qui en découlent. Vitesses en vitesse propre.',
  ctl:[{k:'vue',t:'s',l:'Courbes',v:'P',o:[['P','Puissance (kW)'],['D','Traînée et traction (daN)']]},{k:'m',l:'Masse',min:700,max:1100,st:10,v:1000,u:'kg'},{k:'z',l:'Altitude-densité',min:0,max:10000,st:500,v:0,u:'ft'},{k:'th',l:'Manette des gaz',min:0,max:100,v:100,u:'%'},{k:'V',l:'Vitesse lue sur le graphique',min:40,max:150,v:70,u:'kt'}],
  stage:'<svg class="full"></svg>',
  ret:['La traînée de profil croît avec V², la traînée induite décroît avec V² : leur somme est minimale à la vitesse de finesse max, là où elles sont égales.','À gauche du minimum de puissance, c\'est le second régime : pour voler plus lentement il faut plus de puissance, et la vitesse devient instable.','Vy (meilleur taux) correspond au plus grand écart de puissance, Vx (meilleure pente) au plus grand écart de traction : Vx est plus faible que Vy.','En altitude-densité, la puissance disponible baisse et les vitesses propres augmentent : la montée se dégrade, le plafond approche.'],
  up(c){
    const S=c.S,p=perf(S),P=S.vue==='P',w=c.w,h=c.h;if(!w||!h)return;
    const ym=P?120:450,xr=P?[0,165]:[30,165],F=frame(58,22,w-80,h-74,xr,[0,ym],P?[0,20,40,60,80,100,120,140,160]:[40,60,80,100,120,140,160],P?[0,20,40,60,80,100,120]:[0,100,200,300,400],'Vitesse propre (kt)',P?'Puissance (kW)':'Traînée et traction (daN)');
    const y=q=>F.Y(P?q[0]/1000:q[1]/10),cur=(k,kd)=>PL(p.arr.map(q=>[F.X(q.V),F.Y(P?q[k]/1000:q[kd]/10)]));
    let o=`<clipPath id="ppc"><rect x="58" y="22" width="${w-80}" height="${h-74}"/></clipPath>`+F.o;
    if(P&&p.pm.V>p.Vs)o+=`<rect x="${n1(F.X(p.Vs))}" y="22" width="${n1(F.X(p.pm.V)-F.X(p.Vs))}" height="${h-74}" fill="var(--bad)" opacity=".08"/>`+T(F.X(p.Vs)+6,h-62,'second régime','class="tk halo"');
    o+=`<g clip-path="url(#ppc)" fill="none"><path d="${cur('Pp','Dp')}" stroke="var(--skyi)" stroke-width="1.6" stroke-dasharray="6 4"/><path d="${cur('Pi','Di')}" stroke="#d98200" stroke-width="1.6" stroke-dasharray="6 4"/><path d="${cur('Pn','D')}" stroke="var(--ink)" stroke-width="3"/><path d="${cur('Pd','T')}" stroke="#0b9a87" stroke-width="3"/>`;
    if(P)o+=L(F.X(0),F.Y(0),F.X(p.dm.V*1.7),F.Y(p.dm.Pn/1000*1.7),'stroke="var(--ok)" stroke-dasharray="3 4" stroke-width="1.5"');
    o+='</g>';
    const upto=(k,kd,f)=>{let b=p.arr[0];for(const q of p.arr)if((P?q[k]/1000:q[kd]/10)<=ym*f)b=q;return b},lbl=(q,k,kd,t,col)=>{const yy=clamp(F.Y(P?q[k]/1000:q[kd]/10),30,h-60);return T(F.X(q.V)-4,yy-6,t,`text-anchor="end" class="halo" fill="${col}" font-weight="600"`)};
    o+=lbl(upto('Pn','D',.9),'Pn','D','nécessaire','var(--ink)')+lbl(p.arr[Math.floor(p.arr.length*.72)],'Pd','T','disponible','#0b9a87');
    o+=lbl(upto('Pp','Dp',.55),'Pp','Dp','profil','var(--skyi)')+lbl(p.arr[Math.min(8,p.arr.length-1)],'Pi','Di','induite','#d98200');
    const mk=[['Vs',p.Vs],['Vx',p.vx.V],['Vy',p.vy.V],['Vfmax',p.dm.V]];if(p.vmax)mk.push(['Vmax',p.vmax.V]);mk.sort((a,b)=>a[1]-b[1]);
    const rows=[];for(const [t,V] of mk){const X=F.X(V);let r=0;while(rows[r]!=null&&X-rows[r]<46)r++;rows[r]=X;o+=L(X,22,X,h-52,'stroke="var(--mut)" stroke-dasharray="2 4"')+T(X,40+r*17,t,'text-anchor="middle" font-weight="700" class="halo"')}
    const q=p.at(S.V),X=F.X(S.V);
    o+=L(X,22,X,h-52,'stroke="#ff5a1f" stroke-width="2"')+C(X,F.Y(P?q.Pn/1000:q.D/10),6,'fill="var(--ink)" stroke="#fff" stroke-width="2"')+C(X,F.Y(P?q.Pd/1000:q.T/10),6,'fill="#0b9a87" stroke="#fff" stroke-width="2"');
    c.q('svg').setAttribute('viewBox',`0 0 ${w} ${h}`);c.q('svg').innerHTML=o;
    const vz=(q.Pd-q.Pn)/p.W*FPM;
    c.figs([['Vs',fr(p.Vs),'kt'],['Vx',fr(p.vx.V),'kt'],['Vy',fr(p.vy.V),'kt',1],['Vfmax',fr(p.dm.V),'kt'],['Vmax',p.vmax?fr(p.vmax.V):'—','kt'],['Vz max',fr((p.vy.Pd-p.vy.Pn)/p.W*FPM),'ft/min']]);
    c.note(!p.vmax?'Puissance insuffisante pour tenir le palier à cette masse, cette altitude et cette manette.':S.V<p.Vs?'Sous Vs : l\'avion décroche.':S.V<p.pm.V?'Second régime : à cette vitesse, ralentir demande plus de puissance. La vitesse diverge si on ne la surveille pas.':'',!p.vmax||S.V<p.Vs?'bad':'warn');
    c.fx([['Traînée de profil (∝ V²)','Rx profil = ½·ρ·S·V²·Cx0',`à ${S.V} kt : <b>${fr(q.Dp/10)} daN</b>`],
      ['Traînée induite (∝ 1/V²)','Rx induite = k·(m·g)² / (½·ρ·S·V²)',`à ${S.V} kt : <b>${fr(q.Di/10)} daN</b>`],
      ['Puissance nécessaire','Pn = Rx·V',`(${fr(q.Dp/10)} + ${fr(q.Di/10)}) daN × ${fr(q.v,1)} m/s = <b>${fr(q.Pn/1000,1)} kW</b> ; disponible : ${fr(q.Pd/1000,1)} kW`],
      ['Vitesse verticale possible','Vz = (Pd − Pn) / (m·g)',`(${fr(q.Pd/1000,1)} − ${fr(q.Pn/1000,1)}) kW / ${fr(p.W)} N = <b>${sg(vz)} ft/min</b>`],
      ['Finesse max','Rx profil = Rx induite',`à ${fr(p.dm.V)} kt : ${fr(p.dm.Dp/10)} ≈ ${fr(p.dm.Di/10)} daN, finesse = ${fr(p.W/p.dm.D,1)}`],
      ['Masse volumique','ρ = ρ0·σ',`à ${fr(S.z)} ft : σ = ${fr(p.sig,3)}, ρ = ${fr(p.rho,3)} kg/m³`]]);
  }
});
}

{ /* --- Centrage et stabilité --- */
const CMA=1.5,SW=16.2,CM0=-.06,XAC=.25,XN=.45,LT=4.6,W0=1000*G;
const calc=(cg,V)=>{const q=.5*RHO0*(V*KT)**2,M0=q*SW*CMA*CM0,xc=cg/100*CMA,xa=XAC*CMA,xt=xa+LT,Lt=(W0*(xc-xa)+M0)/(xt-xa);return {q,M0,xc,xa,xt,Lt,Lw:W0-Lt,SM:XN*100-cg}};
function draw(c){
  const w=c.w,h=c.h;if(!w||!h)return;const S=c.S,k=calc(S.cg,S.V),s=Math.min(w/10.5,h/5.4),X0=w*.5+1.4*s,Y0=h*.42,P=(x,y)=>[X0-x*s,Y0-y*s],th=c.st.th||0;
  const fus=[[-2.35,0],[-2.25,.32],[-1.3,.48],[-.2,.86],[1.6,.86],[2.5,.45],[5.0,.22],[5.45,.3],[5.5,0],[5.3,-.06],[2.0,-.34],[.6,-.6],[-1.6,-.56],[-2.3,-.16]];
  const [cx,cy]=P(k.xc,0);let g=`<g transform="rotate(${n1(-th)} ${n1(cx)} ${n1(cy)})">`;
  g+=`<path d="${PL(fus.map(p=>P(...p)))}Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
  g+=`<path d="${PL([[0,.86],[1.5,.86],[1.5,.98],[0,.98]].map(p=>P(...p)))}Z" fill="#9fb4c8" stroke="var(--ink)"/>`;
  g+=`<path d="${PL([[4.6,.22],[5.45,.22],[5.45,.3],[4.6,.3]].map(p=>P(...p)))}Z" fill="#9fb4c8" stroke="var(--ink)"/>`;
  g+=`<path d="${PL([[4.75,.3],[5.3,1.45],[5.75,1.45],[5.6,.3]].map(p=>P(...p)))}Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
  g+=`<path d="${PL([[-1.2,.42],[-.25,.78],[.9,.78],[.9,.2],[-1.2,.2]].map(p=>P(...p)))}Z" fill="#2c3e50" opacity=".55"/>`;
  for(const xx of [-1.6,.8]){const [a,b]=P(xx,-1.0),[a2,b2]=P(xx*.8,-.5);g+=L(a,b,a2,b2,'stroke="var(--ink)" stroke-width="3"')+C(a,b,.22*s,'fill="var(--ink)"')}
  const [pa,pb]=P(-2.38,0);g+=`<rect x="${n1(pa-2)}" y="${n1(pb-.9*s)}" width="4" height="${n1(1.8*s)}" rx="2" fill="var(--ink)"/>`;
  const FS=1.5*s,[ax,ay]=P(k.xa,.98),[tx,ty]=P(k.xt,.3),lt=k.Lt/W0*FS*5;
  g+=arr(ax,ay,ax,ay-k.Lw/W0*FS,'#2563eb',4,14)+T(ax+8,ay-k.Lw/W0*FS+12,`Portance aile ${fr(k.Lw/10)} daN`,'class="halo" fill="#2563eb" font-weight="600"');
  g+=arr(tx,ty,tx,ty-lt,'#0b9a87',4,12)+T(tx+12,ty-lt+(lt<0?16:-4),`Empennage ${fr(k.Lt/10)} daN (×5)`,'class="halo" fill="#0b9a87" font-weight="600"');
  const [nx,ny]=P(XN*CMA,0);g+=`<path d="M${n1(nx)} ${n1(ny-9)}L${n1(nx+8)} ${n1(ny+6)}L${n1(nx-8)} ${n1(ny+6)}Z" fill="var(--skyi)"/>`+T(nx,ny+24,'Foyer','text-anchor="middle" class="halo" fill="var(--skyi)" font-weight="600"');
  g+='</g>';
  g+=arr(cx,cy,cx,cy+FS,'#d63a2f',4,14)+C(cx,cy,9,'fill="#fff" stroke="var(--ink)" stroke-width="2"')+`<path d="M${n1(cx)} ${n1(cy-9)}A9 9 0 0 1 ${n1(cx+9)} ${n1(cy)}L${n1(cx)} ${n1(cy)}ZM${n1(cx)} ${n1(cy+9)}A9 9 0 0 1 ${n1(cx-9)} ${n1(cy)}L${n1(cx)} ${n1(cy)}Z" fill="var(--ink)"/>`;
  g+=T(cx+12,cy+FS-4,`Poids ${fr(W0/10)} daN`,'class="halo" fill="#d63a2f" font-weight="600"')+T(cx-14,cy-12,'CG','text-anchor="end" class="halo" font-weight="700"');
  if(Math.abs(th)>.2)g+=T(16,26,`Assiette ${sg(th,1)}°`,'font-weight="700"');
  const bx=w*.07,bw=w*.86,by=h*.83,B=v=>bx+v/60*bw,Z=[[0,15,'var(--bad)','trop avant'],[15,32,'var(--ok)','limites certifiées'],[32,45,'var(--warn)','stabilité faible'],[45,60,'var(--bad)','instable']];
  for(const [a,b,col,t] of Z)g+=`<rect x="${n1(B(a))}" y="${n1(by)}" width="${n1(B(b)-B(a))}" height="12" fill="${col}" opacity=".35"/>`+T((B(a)+B(b))/2,by+32,t,'text-anchor="middle" class="tk"');
  for(const v of [0,15,25,32,45,60])g+=L(B(v),by,B(v),by+16,'class="ax"')+T(B(v),by-6,v+' %','text-anchor="middle" class="tk"');
  g+=`<path d="M${n1(B(S.cg))} ${n1(by+12)}l-8 -16h16Z" fill="#ff5a1f" stroke="#fff"/>`+T(B(S.cg),by-24,'CG '+fr(S.cg)+' %','text-anchor="middle" font-weight="700" class="halo"');
  g+=`<path d="M${n1(B(45))} ${n1(by+12)}l-7 14h14Z" fill="var(--skyi)"/>`+T(w-8,by+56,'Échelle en % de la corde moyenne aérodynamique (CMA)','text-anchor="end" class="tk"');
  const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=g;
}
reg({id:'stabilite',grp:'vol',tab:'Centrage et stabilité',title:'Centrage et stabilité longitudinale',
  lead:'Déplace le centre de gravité devant ou derrière le foyer, puis envoie une rafale : l\'avion revient seul, oscille ou diverge. L\'empennage équilibre les moments.',
  ctl:[{k:'cg',l:'Centrage',min:5,max:55,v:28,u:'% CMA'},{k:'V',l:'Vitesse',min:60,max:140,v:100,u:'kt'},{t:'b',b:[['Rafale à cabrer',c=>{c.st.dth=(c.st.dth||0)+9;c.st.run=1;c.st.div=0}],['Remettre à plat',c=>{c.st.th=0;c.st.dth=0;c.st.run=0;c.st.div=0}]]}],
  stage:'<svg class="full"></svg>',
  ret:['L\'avion est stable si le centre de gravité est devant le foyer : après une rafale, il revient de lui-même à son assiette.','Centrage avant : très stable mais lourd à la profondeur, Vs plus élevée (l\'empennage déporte vers le bas), arrondi difficile.','Centrage arrière : commandes légères, avion vif, risque de vrille difficile à récupérer. Au-delà du foyer, il devient instable.','Le centrage se vérifie avant chaque vol, au décollage et à l\'atterrissage : c\'est l\'objet du devis de masse et centrage.'],
  up(c){
    const k=calc(c.S.cg,c.S.V),Vs=48*Math.sqrt(k.Lw/W0),z=c.S.cg<15?['Trop avant : hors limites','bad']:c.S.cg<=32?['Dans les limites certifiées','ok']:c.S.cg<45?['Trop arrière : hors limites, stabilité faible','warn']:['Instable : centre de gravité derrière le foyer','bad'];
    draw(c);
    c.figs([['Marge statique',sg(k.SM),'%',1],['Empennage',sg(k.Lt/10),'daN'],['Portance aile',fr(k.Lw/10),'daN'],['Vs',fr(Vs,1),'kt'],['Bras empennage',fr(LT,1),'m'],['Assiette',sg(c.st.th||0,1),'°']]);
    c.note(z[0]+(c.st.div?' — l\'assiette diverge après la rafale.':''),z[1]);
    c.fx([['Charge sur l\'empennage','Rz emp = [P·(x CG − x aile) + M0] / bras',`[${fr(W0/10)} × ${fr(k.xc-k.xa,3)} + (${fr(k.M0/10)})] / ${fr(k.xt-k.xa,2)} = <b>${fr(k.Lt/10)} daN</b>`],
      ['Portance de l\'aile','Rz aile = P − Rz emp',`${fr(W0/10)} − (${fr(k.Lt/10)}) = <b>${fr(k.Lw/10)} daN</b>`],
      ['Moment de l\'aile','M0 = ½·ρ·V²·S·c·Cm0',`à ${c.S.V} kt : ${fr(k.M0/10)} daN·m (à piquer)`],
      ['Marge statique','MS = (x foyer − x CG) / CMA',`(45 − ${c.S.cg}) % = <b>${sg(k.SM)} %</b>`],
      ['Décrochage','Vs ∝ √(Rz aile)',`48 kt × √(${fr(k.Lw/10)} / ${fr(W0/10)}) = <b>${fr(Vs,1)} kt</b>`]]);
  },
  tick(c,dt){if(!c.st.run)return;if(RM){c.st.th=0;c.st.run=0;return}
    const SM=(XN*100-c.S.cg)/100,qr=(c.S.V/100)**2,acc=-20*SM*qr*c.st.th-1.6*Math.sqrt(qr)*c.st.dth;
    c.st.dth+=acc*dt;c.st.th=(c.st.th||0)+c.st.dth*dt;
    if(Math.abs(c.st.th)>22){c.st.th=Math.sign(c.st.th)*22;c.st.dth=0;c.st.run=0;c.st.div=1;c.update();return}
    if(Math.abs(c.st.th)<.02&&Math.abs(c.st.dth)<.05){c.st.th=0;c.st.run=0}
    draw(c)}
});
}

{ /* --- Effets moteur (3D) --- */
const CAMS={couple:{tt:Math.PI,tp:1.4,tr:20},souffle:{tt:-2.45,tp:1.12,tr:22},p:{tt:Math.PI+.25,tp:.62,tr:21},gyro:{tt:-2.3,tp:1.2,tr:21},lacet:{tt:Math.PI,tp:.8,tr:24}};
const TXT={
  couple:['Couple de renversement','L\'hélice tourne à droite (vue du pilote). Par réaction, la cellule tend à rouler à gauche : la roue gauche appuie plus au décollage.','roulis à gauche','manche légèrement à droite'],
  souffle:['Souffle hélicoïdal','L\'air brassé par l\'hélice s\'enroule autour du fuselage et frappe la dérive par la gauche : la queue part à droite, le nez à gauche.','lacet à gauche','pied à droite'],
  p:['Facteur P','À forte incidence, la pale descendante (côté droit) attaque l\'air avec plus d\'incidence que la pale montante : elle tire plus fort, le nez part à gauche.','lacet à gauche','pied à droite'],
  gyro:['Effet gyroscopique','L\'hélice est un gyroscope : un mouvement en tangage produit une réaction 90° plus loin dans le sens de rotation, c\'est-à-dire en lacet.','',''],
  lacet:['Lacet inverse','L\'aileron baissé (aile qui monte) crée plus de traînée induite que l\'aileron levé : le nez part du côté opposé au virage.','','']};
reg({id:'moteur',grp:'vol',tab:'Effets moteur',title:'Effets moteur et lacet inverse',
  lead:'Hélice qui tourne à droite vue du pilote, comme sur la plupart des avions école. Choisis un effet : la 3D montre sa cause et la tendance qui en résulte. Glisse pour tourner la vue.',
  ctl:[{k:'ef',t:'s',l:'Effet',v:'souffle',o:[['couple','Couple de renversement'],['souffle','Souffle hélicoïdal'],['p','Facteur P (dissymétrie des pales)'],['gyro','Effet gyroscopique'],['lacet','Lacet inverse (ailerons)']],on:c=>{Object.assign(c.cs||{},CAMS[c.S.ef]);c.T=0}},
    {k:'pw',l:'Puissance',min:0,max:100,v:100,u:'%',when:S=>S.ef!=='lacet'&&S.ef!=='gyro'},
    {k:'al',l:'Incidence',min:0,max:18,v:12,u:'°',when:S=>S.ef==='p'},
    {k:'gy',t:'s',l:'Mouvement en tangage',v:'pique',o:[['pique','Piquer (lever la queue au décollage)'],['cabre','Cabrer']],when:S=>S.ef==='gyro',on:c=>{c.T=0}},
    {k:'ai',t:'s',l:'Gauchissement',v:'d',o:[['d','Manche à droite'],['g','Manche à gauche']],when:S=>S.ef==='lacet',on:c=>{c.T=0}},
    {t:'b',b:[['Rejouer',c=>{c.T=0}]]}],
  stage:'<canvas class="full"></canvas><div class="labs"></div><p class="nogl" hidden>La vue 3D n\'a pas pu démarrer sur cet appareil. Les explications restent dans le panneau.</p>',bg:'skyb drag',
  ret:['Avec une hélice qui tourne à droite, presque tous les effets moteur font partir le nez à gauche : au décollage, on tient l\'axe au palonnier droit.','Ces effets sont maximaux à forte puissance et faible vitesse : décollage, remise de gaz, montée à Vx.','L\'effet gyroscopique est surtout sensible sur train classique, quand on lève la queue en début de roulage : le nez part à gauche.','Le lacet inverse se corrige en accompagnant le gauchissement au palonnier du même côté : c\'est la coordination, contrôlée à la bille.'],
  init(c){
    const cv=c.q('canvas'),t=mk3(cv);if(!t){c.q('.nogl').hidden=false;return}
    const {T3,scene}=t;c.t=t;c.T=0;
    scene.add(new T3.HemisphereLight(0xeaf4ff,0x8a9a70,.85));const sun=new T3.DirectionalLight(0xffffff,.8);sun.position.set(-20,40,15);scene.add(sun);
    const ac=new T3.Group();ac.rotation.order='YZX';scene.add(ac);const P=plane3(T3);ac.add(P.g);c.ac=ac;c.P=P;
    const E={};c.E=E;const grp=()=>{const g=new T3.Group();ac.add(g);return g};
    const mkYaw=(sense,col)=>{const g=curved3(T3,col,2.7,-.55,1.1,sense,.08);g.rotation.x=-Math.PI/2;g.position.y=2.3;return g};
    E.yawL=mkYaw(1,'#b81f8c');E.yawR=mkYaw(-1,'#b81f8c');ac.add(E.yawL,E.yawR);
    E.couple=grp();const pa=curved3(T3,'#2563eb',1.35,.3,4.4,1,.06);pa.rotation.y=Math.PI/2;pa.position.x=3.6;const ra=curved3(T3,'#b81f8c',1.7,.2,2.4,-1,.08);ra.rotation.y=Math.PI/2;ra.position.x=-2.8;E.couple.add(pa,ra);
    E.souffle=grp();const hp=[];for(let i=0;i<=220;i++){const x=3.5-i/220*8.3,a=(3.5-x)*1.55;hp.push(new T3.Vector3(x,.15+1.15*Math.cos(a),1.15*Math.sin(a)))}
    E.helix=new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(hp),300,.07,8,false),new T3.MeshStandardMaterial({color:0x2a9fd6,emissive:0x2a9fd6,emissiveIntensity:.35,transparent:true,opacity:.85}));
    const hg=new T3.Group();hg.add(E.helix);E.souffle.add(hg);E.hg=hg;const fa=arrow3(T3,'#2a9fd6',.1);fa.set(new T3.Vector3(-4.4,.9,-1.9),new T3.Vector3(0,0,1.55));E.souffle.add(fa);
    E.p=grp();const disc=new T3.Mesh(new T3.CircleGeometry(1.05,40),new T3.MeshBasicMaterial({color:0x2a2f35,transparent:true,opacity:.18,side:T3.DoubleSide}));disc.rotation.y=Math.PI/2;disc.position.x=3.34;E.p.add(disc);
    E.tR=arrow3(T3,'#0b9a87',.1);E.tL=arrow3(T3,'#0b9a87',.1);E.p.add(E.tR,E.tL);
    E.gyro=grp();const H=arrow3(T3,'#7c3aed',.12);H.set(new T3.Vector3(3.6,0,0),new T3.Vector3(2.3,0,0));E.gyro.add(H);
    E.pd=curved3(T3,'#2563eb',2.2,-.9,1.1,-1,.07);E.pd.position.z=-1.6;E.pu=curved3(T3,'#2563eb',2.2,-.2,1.1,1,.07);E.pu.position.z=-1.6;E.gyro.add(E.pd,E.pu);
    E.lacet=grp();E.dL=arrow3(T3,'#d98200',.1);E.dR=arrow3(T3,'#d98200',.1);E.lacet.add(E.dL,E.dR);
    const lay=c.q('.labs');c.L=[0,1,2].map(()=>lab3(lay,'#b81f8c'));
    c.cs={th:-2.45,ph:1.12,r:22,tt:-2.45,tp:1.12,tr:22,min:8,max:70};Object.assign(c.cs,CAMS[c.S.ef]);orbit(cv,c.cs);
  },
  resize(c){if(c.t)c.t.size(c.w,c.h)},
  up(c){
    const e=c.S.ef,X=TXT[e];
    let tend=X[2],corr=X[3];
    if(e==='gyro'){tend=c.S.gy==='pique'?'lacet à gauche':'lacet à droite';corr=c.S.gy==='pique'?'pied à droite':'pied à gauche'}
    if(e==='lacet'){tend=c.S.ai==='d'?'lacet à gauche':'lacet à droite';corr=c.S.ai==='d'?'pied à droite':'pied à gauche'}
    c.figs([]);c.note(`<b>${X[0]}</b> · ${X[1]}<br>Tendance : <b>${tend}</b> · correction : <b>${corr}</b>.`,'');
    c.fx([['Couple de renversement','couple moteur = P / ω, réaction égale et opposée',`à ${c.S.pw} % : couple ≈ ${fr(c.S.pw/100*118e3/(2500*2*Math.PI/60))} N·m à 2 500 tr/min`],
      ['Souffle hélicoïdal','proportionnel à la puissance, maximal à basse vitesse','l\'air tourne dans le sens de l\'hélice et frappe la dérive par la gauche'],
      ['Facteur P','traction d\'une pale ∝ ½·ρ·Vr²·Cz(i)',`à ${c.S.al}° d'incidence, la pale descendante gagne environ ${fr(c.S.al)}° d'incidence relative de plus que la montante`],
      ['Précession gyroscopique','la réaction apparaît 90° plus loin dans le sens de rotation','piquer → lacet à gauche ; cabrer → lacet à droite'],
      ['Lacet inverse','Rx induite ∝ Cz² : l\'aileron baissé augmente le Cz local','manche à droite → nez à gauche, à compenser au pied droit']]);
  },
  tick(c,dt){
    if(!c.t)return;const {T3,ren,scene,cam}=c.t,S=c.S,E=c.E,pw=S.ef==='lacet'||S.ef==='gyro'?.8:S.pw/100;c.T=(c.T||0)+dt;
    const tau=c.T%5,e=RM?1:1-Math.exp(-tau/1.1),e2=RM?1:Math.min(1,tau/1.5);let roll=0,yaw=0,pitch=0;
    for(const k of ['couple','souffle','p','gyro','lacet'])E[k].visible=S.ef===k;
    const ail=[0,0];
    if(S.ef==='couple')roll=-.1*pw*e;
    if(S.ef==='souffle')yaw=.08*pw*e;
    if(S.ef==='p'){pitch=S.al*DEG;yaw=.08*(S.al/18)*pw*e;const k=.035*S.al;E.tR.set(new T3.Vector3(3.4,-.02,.55),new T3.Vector3(2.4*(1+k)*Math.max(.15,pw),0,0));E.tL.set(new T3.Vector3(3.4,-.02,-.55),new T3.Vector3(2.4*(1-k*.8)*Math.max(.15,pw),0,0))}
    if(S.ef==='gyro'){const d=S.gy==='pique';pitch=(d?10*(1-e2):10*e2)*DEG;yaw=(d?.1:-.1)*e2;E.pd.visible=d;E.pu.visible=!d}
    if(S.ef==='lacet'){const s=S.ai==='d'?1:-1;roll=.22*s*e;yaw=.08*s*e;ail[0]=-.35*s;ail[1]=.35*s;
      E.dR.set(new T3.Vector3(-.3,.85,5.3),new T3.Vector3(-(s>0?.9:2.3),0,0));E.dL.set(new T3.Vector3(-.3,.85,-5.3),new T3.Vector3(-(s>0?2.3:.9),0,0))}
    c.P.ail[0].rotation.z=ail[0];c.P.ail[1].rotation.z=ail[1];
    const yl=yaw>.005,yr=yaw<-.005;E.yawL.visible=yl;E.yawR.visible=yr;
    c.ac.rotation.set(roll,yaw,pitch);
    if(!RM){c.P.prop.rotation.x+=dt*(6+48*pw);E.hg.rotation.x+=dt*(1.5+5*pw)}
    orbitStep(c.cs,cam,dt,new T3.Vector3(0,0,0));ren.render(scene,cam);
    const V=(x,y,z)=>c.ac.localToWorld(new T3.Vector3(x,y,z)),LB={
      couple:[[V(3.6,1.6,0),'Hélice : rotation à droite (vue du pilote)'],[V(-2.8,2.1,0),'Réaction : roulis à gauche']],
      souffle:[[V(.5,1.6,-1.3),'Souffle hélicoïdal'],[V(-4.4,1.4,-1.9),'Frappe la dérive par la gauche'],[V(2.6,2.6,-1.4),'Le nez part à gauche']],
      p:[[V(5.4,.3,.9),'Pale descendante : plus de traction'],[V(5,.3,-1.1),'Pale montante : moins de traction'],[V(2.6,2.6,-1.4),'Le nez part à gauche']],
      gyro:[[V(5.6,.4,0),'Moment cinétique H de l\'hélice'],[V(0,2.4,-1.6),S.gy==='pique'?'On pique…':'On cabre…'],[V(2.6,2.6,S.gy==='pique'?-1.4:1.4),S.gy==='pique'?'…le nez part à gauche':'…le nez part à droite']],
      lacet:[[V(-.6,1.1,-5.3),S.ai==='d'?'Aileron baissé : plus de traînée':'Aileron levé : moins de traînée'],[V(-.6,1.1,5.3),S.ai==='d'?'Aileron levé : moins de traînée':'Aileron baissé : plus de traînée'],[V(2.6,2.6,S.ai==='d'?-1.4:1.4),S.ai==='d'?'Le nez part à gauche, à l\'opposé du virage':'Le nez part à droite, à l\'opposé du virage']]}[S.ef];
    c.L.forEach((el,i)=>place3(el,LB[i]&&LB[i][0],cam,c.w,c.h,LB[i]&&LB[i][1]));
  }
});
}
