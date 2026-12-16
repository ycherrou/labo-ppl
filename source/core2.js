/* ===== Éléments partagés ===== */
function liveryTex(){const g=document.createElement('canvas');g.width=1024;g.height=512;const x=g.getContext('2d'),W=1024,H=512,X0=-5.2,X1=3.75,V=xm=>(xm-X0)/(X1-X0),Y=xm=>(1-V(xm))*H;
  x.fillStyle='#f6f8fa';x.fillRect(0,0,W,H);const grd=x.createLinearGradient(0,0,0,H);
  // bande de livrée sur chaque flanc (u≈0.02 côté droit, u≈0.48 côté gauche) : dans la texture, u est l'axe horizontal
  for(const u of [.035,.465,.965]){x.fillStyle='#1f5fa8';x.fillRect(u*W-9,Y(3.2),18,Y(-5.1)-Y(3.2));x.fillStyle='#ff7a3d';x.fillRect(u*W+11,Y(2.9),5,Y(-4.8)-Y(2.9))}
  const win=(u0,u1,x0,x1)=>{const gr=x.createLinearGradient(u0*W,0,u1*W,0);gr.addColorStop(0,'#1b3048');gr.addColorStop(.5,'#3d6e9c');gr.addColorStop(1,'#1b3048');x.fillStyle=gr;x.beginPath();x.roundRect?x.roundRect(u0*W,Y(x1),(u1-u0)*W,Y(x0)-Y(x1),10):x.rect(u0*W,Y(x1),(u1-u0)*W,Y(x0)-Y(x1));x.fill()};
  for(const [a,b] of [[.82,.955],[.545,.68]]){win(a,b,.95,1.75);win(a,b,-.2,.85);win(a+.02,b-.01,-1.05,-.3)}
  win(.66,.84,1.75,2.15);
  x.fillStyle='#1d2a36';x.font='bold 46px Arial';x.save();x.translate(.04*W,Y(-3.4));x.rotate(-Math.PI/2);x.fillText('CN-ABC',-80,-6);x.restore();
  x.save();x.translate(.46*W,Y(-2.0));x.rotate(Math.PI/2);x.fillText('CN-ABC',-80,-6);x.restore();
  x.fillStyle='#c9d1d9';x.fillRect(0,Y(3.75),W,Y(3.35)-Y(3.75));return g}
function plane3(T3){
  const Wm=new T3.MeshStandardMaterial({color:0xf4f6f8,roughness:.42,metalness:.05}),Om=new T3.MeshStandardMaterial({color:0xff7a3d,roughness:.45}),Bm=new T3.MeshStandardMaterial({color:0x1f5fa8,roughness:.4}),
    Gm=new T3.MeshStandardMaterial({color:0x1d2a36,roughness:.12,metalness:.35}),Km=new T3.MeshStandardMaterial({color:0x2a2f35,roughness:.75}),Sm=new T3.MeshStandardMaterial({color:0xb9c2cb,roughness:.3,metalness:.6});
  const g=new T3.Group(),add=(geo,m,x,y,z)=>{const o=new T3.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
  const rod=(a,b,r,m)=>{const A=new T3.Vector3(...a),B=new T3.Vector3(...b),d=B.clone().sub(A),o=new T3.Mesh(new T3.CylinderGeometry(r,r,d.length(),10),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),d.normalize());g.add(o)};
  // fuselage : surface de révolution, section ovale, queue relevée, livrée peinte en texture
  const pts=[];const N=90,X0=-5.2,X1=3.75;for(let k=0;k<=N;k++){const xm=X0+(X1-X0)*k/N;let r;
    if(xm>3.35)r=.42*Math.sqrt(Math.max(0,1-Math.pow((xm-3.35)/.4,2)));else if(xm>2.2)r=.42+(.6-.42)*(3.35-xm)/1.15;else if(xm>-.6)r=.6+.04*Math.sin((xm+.6)/2.8*Math.PI);else r=.62-(.62-.12)*Math.pow((-.6-xm)/4.6,.85);
    pts.push(new T3.Vector2(Math.max(r,.001),xm))}
  const lg=new T3.LatheGeometry(pts,40);lg.rotateZ(-Math.PI/2);const pa=lg.attributes.position;for(let k=0;k<pa.count;k++){const xm=pa.getX(k);let y=pa.getY(k)*1.12,z=pa.getZ(k)*.9;if(xm<-.6)y+=(-.6-xm)*.075;if(xm>-.6&&xm<2.2&&y>0)y*=1.18;pa.setXYZ(k,xm,y,z)}lg.computeVertexNormals();
  const lt=new T3.CanvasTexture(liveryTex());const Fm=new T3.MeshStandardMaterial({map:lt,roughness:.4,metalness:.05});add(lg,Fm,0,0,0);
  // pare-brise
  const wsg=new T3.SphereGeometry(.62,24,12,0,Math.PI,0,Math.PI/2.6);wsg.rotateZ(-Math.PI/2);wsg.rotateY(Math.PI/2);wsg.scale(1.25,1.05,.98);const ws=add(wsg,Gm,1.55,.32,0);ws.rotation.z=-.55;
  // aile haute : profil extrudé, extrémités arrondies
  const af=new T3.Shape();af.moveTo(1.1,0);af.bezierCurveTo(1.1,.12,.75,.2,.3,.19);af.bezierCurveTo(-.2,.17,-.45,.06,-.5,.0);af.bezierCurveTo(-.2,-.02,.6,-.04,1.1,0);
  const wg=new T3.ExtrudeGeometry(af,{depth:10.6,bevelEnabled:true,bevelThickness:.12,bevelSize:.05,bevelSegments:3,curveSegments:10});wg.translate(0,0,-5.3);add(wg,Wm,.55,.86,0);
  for(const z of [1,-1]){const tip=new T3.Mesh(new T3.SphereGeometry(.16,10,8),Bm);tip.scale.set(4.6,.7,1);tip.position.set(.3,.94,5.45*z);g.add(tip);const nl=new T3.Mesh(new T3.SphereGeometry(.07,8,6),new T3.MeshBasicMaterial({color:z>0?0x2fbf5b:0xe53935}));nl.position.set(.75,.94,5.62*z);g.add(nl)}
  // haubans, train, carénages
  for(const z of [1,-1]){rod([.75,-.5,.5*z],[.65,.82,3*z],.045,Sm);rod([.25,-.55,.42*z],[.15,-1.12,1.25*z],.055,Km);const wh=new T3.CylinderGeometry(.27,.27,.16,22);wh.rotateX(Math.PI/2);add(wh,Km,.15,-1.3,1.3*z);const pant=new T3.Mesh(new T3.SphereGeometry(.3,18,12),Bm);pant.scale.set(1.9,.95,.75);pant.position.set(.2,-1.2,1.3*z);g.add(pant)}
  rod([2.45,-.5,0],[2.5,-1.15,0],.05,Sm);const nw=new T3.CylinderGeometry(.22,.22,.14,20);nw.rotateX(Math.PI/2);add(nw,Km,2.5,-1.33,0);const np=new T3.Mesh(new T3.SphereGeometry(.25,16,10),Bm);np.scale.set(1.7,.9,.7);np.position.set(2.55,-1.25,0);g.add(np);
  // cône et hélice
  const sp=new T3.SphereGeometry(.24,20,12);sp.scale(1.8,1,1);add(sp,Sm,3.55,-.02,0);
  const prop=new T3.Group();prop.position.set(3.62,-.02,0);for(const s of [1,-1]){const b=new T3.Mesh(new T3.BoxGeometry(.05,1.05,.15),Km);b.position.y=.55*s;b.rotation.y=.35*s;prop.add(b);const tp=new T3.Mesh(new T3.BoxGeometry(.055,.12,.155),new T3.MeshStandardMaterial({color:0xf2c200}));tp.position.y=1.02*s;tp.rotation.y=.35*s;prop.add(tp)}g.add(prop);
  // empennage horizontal (profil) et dérive arrondie
  const hs=new T3.Shape();hs.moveTo(.5,0);hs.bezierCurveTo(.5,.05,.3,.07,0,.07);hs.lineTo(-.42,.03);hs.lineTo(-.42,-.03);hs.lineTo(0,-.06);hs.bezierCurveTo(.3,-.06,.5,-.04,.5,0);
  const hg=new T3.ExtrudeGeometry(hs,{depth:3.6,bevelEnabled:true,bevelThickness:.05,bevelSize:.02,bevelSegments:2});hg.translate(0,0,-1.8);add(hg,Wm,-4.35,.35,0);
  const fin=new T3.Shape();fin.moveTo(-3.2,.3);fin.bezierCurveTo(-3.7,.45,-4.2,1.1,-4.45,1.62);fin.lineTo(-4.93,1.62);fin.lineTo(-4.93,.3);fin.lineTo(-3.2,.3);
  const fg=new T3.ExtrudeGeometry(fin,{depth:.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2});fg.translate(0,0,-.03);add(fg,Wm,0,0,0);
  const fs=new T3.Mesh(new T3.BoxGeometry(.5,.25,.08),Bm);fs.position.set(-4.62,1.5,0);fs.rotation.z=.15;g.add(fs);
  const ail=[];for(const z of [1,-1]){const pv=new T3.Group();pv.position.set(-.42,.88,4.1*z);const m=new T3.Mesh(new T3.BoxGeometry(.4,.07,2.3),Om);m.position.set(-.2,0,0);pv.add(m);g.add(pv);ail.push(pv)}
  const elev=new T3.Group();elev.position.set(-4.78,.35,0);const em=new T3.Mesh(new T3.BoxGeometry(.4,.05,3.5),Om);em.position.set(-.2,0,0);elev.add(em);g.add(elev);
  const rud=new T3.Group();rud.position.set(-4.95,.32,0);const rm=new T3.Mesh(new T3.BoxGeometry(.34,1.32,.07),Om);rm.position.set(-.17,.66,0);rud.add(rm);g.add(rud);
  return {g,prop,ail,elev,rud};
}

const dial=(cx,cy,r)=>C(cx,cy,r+5,'fill="#1b232b"')+C(cx,cy,r,'fill="#0e1419" stroke="#3a4651" stroke-width="2"');
const wtxt=(x,y,t,sz=13,a='middle',wt=500)=>`<text x="${n1(x)}" y="${n1(y)}" text-anchor="${a}" font-size="${sz}" font-weight="${wt}" fill="#fff" font-family="Barlow">${t}</text>`;
const needle=(cx,cy,r,a,col='#fff',wd=3)=>{const [x,y]=pol(cx,cy,r,a),[bx,by]=pol(cx,cy,r*.18,a+180);return L(bx,by,x,y,`stroke="${col}" stroke-width="${wd}" stroke-linecap="round"`)+C(cx,cy,wd+2,`fill="${col}"`)};
function asi(cx,cy,r,v){const a=x=>-150+clamp(x,0,200)/200*300;let o=dial(cx,cy,r);
  o+=arc(cx,cy,r*.86,a(40),a(85),'stroke="#fff" stroke-width="5"')+arc(cx,cy,r*.94,a(48),a(127),'stroke="#3fae6a" stroke-width="6"')+arc(cx,cy,r*.94,a(127),a(160),'stroke="#e8b400" stroke-width="6"');
  const [r1x,r1y]=pol(cx,cy,r*.99,a(160)),[r2x,r2y]=pol(cx,cy,r*.82,a(160));o+=L(r1x,r1y,r2x,r2y,'stroke="#e0483e" stroke-width="3"');
  for(let x=0;x<=200;x+=10){const [x1,y1]=pol(cx,cy,r*.98,a(x)),[x2,y2]=pol(cx,cy,r*(x%20?.9:.85),a(x));o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="1.5"');if(x%40===0&&x){const [tx,ty]=pol(cx,cy,r*.66,a(x));o+=wtxt(tx,ty+5,x,r>70?13:11)}}
  return o+wtxt(cx,cy+r*.42,'kt',12)+needle(cx,cy,r*.88,a(v))}
function alt(cx,cy,r,h){let o=dial(cx,cy,r);for(let i=0;i<50;i++){const [x1,y1]=pol(cx,cy,r*.98,i*7.2),[x2,y2]=pol(cx,cy,r*(i%5?.92:.84),i*7.2);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="1.5"')}
  for(let i=0;i<10;i++){const [tx,ty]=pol(cx,cy,r*.68,i*36);o+=wtxt(tx,ty+5,i,r>70?15:12,'middle',600)}
  o+=`<rect x="${n1(cx-20)}" y="${n1(cy+r*.3)}" width="40" height="17" rx="2" fill="#2a333c"/>`+wtxt(cx,cy+r*.3+13,'1013',12);
  const hh=Math.max(0,h);return o+needle(cx,cy,r*.5,(hh%10000)/10000*360,'#fff',5)+needle(cx,cy,r*.88,(hh%1000)/1000*360,'#fff',2.5)}
function vsi(cx,cy,r,v){const a=x=>-90+clamp(x,-2000,2000)/2000*170;let o=dial(cx,cy,r);
  for(let x=-2000;x<=2000;x+=100){const [x1,y1]=pol(cx,cy,r*.98,a(x)),[x2,y2]=pol(cx,cy,r*(x%500?.92:.84),a(x));o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="1.5"');if(x%500===0){const [tx,ty]=pol(cx,cy,r*.68,a(x));o+=wtxt(tx,ty+5,Math.abs(x/100),r>70?13:11)}}
  return o+wtxt(cx+r*.1,cy-r*.3,'MONTÉE',10)+wtxt(cx+r*.1,cy+r*.38,'DESCENTE',10)+wtxt(cx+r*.28,cy+5,'×100 ft/min',10,'start')+needle(cx,cy,r*.88,a(v))}

function field(){const g=document.createElement('canvas');g.width=g.height=1024;const x=g.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
  const pal=['#7f9d5c','#8ea86a','#a7ad74','#96a465','#738f52','#b3a979','#8aa36b','#9db27c','#a49c6e','#7a9759'];x.fillStyle='#71894f';x.fillRect(0,0,1024,1024);
  const cell=128;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const sx=i*cell,sy=j*cell,split=r()<.5;const parts=split?[[sx,sy,cell,cell*(.35+r()*.3)],[sx,0,cell,0]]:[[sx,sy,cell*(.35+r()*.3),cell],[0,sy,0,cell]];
    const a=parts[0];const rest=split?[sx,sy+a[3],cell,cell-a[3]]:[sx+a[2],sy,cell-a[2],cell];for(const q of [a,rest]){x.fillStyle=pal[Math.floor(r()*pal.length)];x.fillRect(q[0]+1.5,q[1]+1.5,q[2]-3,q[3]-3);
      x.globalAlpha=.18;x.strokeStyle='#5d7442';x.lineWidth=1;for(let k=q[0]+4;k<q[0]+q[2]-3;k+=5){x.beginPath();x.moveTo(k,q[1]+3);x.lineTo(k,q[1]+q[3]-3);x.stroke()}x.globalAlpha=1}}
  x.strokeStyle='#55703d';x.lineWidth=3;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*cell,0);x.lineTo(i*cell,1024);x.stroke();x.beginPath();x.moveTo(0,i*cell);x.lineTo(1024,i*cell);x.stroke()}
  for(let i=0;i<260;i++){x.fillStyle=r()<.5?'#4e6a37':'#5c7a41';x.beginPath();x.arc(r()*1024,r()*1024,2+r()*4,0,7);x.fill()}
  const id=x.getImageData(0,0,1024,1024),d=id.data;for(let k=0;k<d.length;k+=4){const n=(r()-.5)*18;d[k]+=n;d[k+1]+=n;d[k+2]+=n}x.putImageData(id,0,0);return g}
function runwayTex(){const g=document.createElement('canvas');g.width=2048;g.height=96;const x=g.getContext('2d');const px=2048/900;
  x.fillStyle='#3b4148';x.fillRect(0,0,2048,96);x.fillStyle='#f2f2f2';x.fillRect(0,4,2048,3);x.fillRect(0,89,2048,3);
  for(let i=0;i<8;i++){const y=10+i*(76/8)+(i>=4?6:0);x.fillRect(6*px,y,30*px,5)}
  x.save();x.translate(52*px,48);x.rotate(Math.PI/2);x.font='bold 40px Barlow,Arial';x.textAlign='center';x.fillText('09',0,14);x.restore();
  for(let m=80;m<880;m+=50)x.fillRect(m*px,46,30*px,4);
  x.fillRect(300*px,14,45*px,16);x.fillRect(300*px,66,45*px,16);
  for(const m of [150,450,600])for(const y of [18,70])x.fillRect(m*px,y,22*px,8);
  return g}

/* Cadrans supplémentaires */
function ai(cx,cy,r,pitch,bank){ // horizon artificiel
  const id='ai'+Math.round(cx)+'_'+Math.round(cy),p=clamp(pitch,-25,25)*r/30;let o=dial(cx,cy,r);
  o+=`<clipPath id="${id}"><circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r-3)}"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(${n1(-bank)} ${n1(cx)} ${n1(cy)}) translate(0 ${n1(p)})">`;
  o+=`<rect x="${n1(cx-2*r)}" y="${n1(cy-2*r)}" width="${n1(4*r)}" height="${n1(2*r)}" fill="#3a7fc8"/><rect x="${n1(cx-2*r)}" y="${n1(cy)}" width="${n1(4*r)}" height="${n1(2*r)}" fill="#8a5a2b"/>`+L(cx-2*r,cy,cx+2*r,cy,'stroke="#fff" stroke-width="2"');
  for(const d of [-20,-10,10,20]){const y=cy-d*r/30,w=r*(Math.abs(d)===10?.25:.4);o+=L(cx-w,y,cx+w,y,'stroke="#fff" stroke-width="1.5"')}
  o+='</g></g>';
  for(const a of [-60,-30,-20,-10,0,10,20,30,60]){const [x1,y1]=pol(cx,cy,r-3,a),[x2,y2]=pol(cx,cy,r-(a%30?9:14),a);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="2"')}
  const [bx,by]=pol(cx,cy,r-16,-bank);o+=`<path d="M${n1(bx)} ${n1(by)}l-6 10h12Z" fill="#ff5a1f" transform="rotate(${n1(-bank)} ${n1(bx)} ${n1(by)})"/>`;
  return o+`<path d="M${n1(cx-r*.55)} ${n1(cy)}h${n1(r*.3)}l${n1(r*.1)} ${n1(r*.1)}l${n1(r*.1)} ${n1(-r*.1)}h${n1(r*.3)}" fill="none" stroke="#ffcc00" stroke-width="4" stroke-linejoin="round"/>`+C(cx,cy,3,'fill="#ffcc00"');
}
function dgi(cx,cy,r,h){let o=dial(cx,cy,r);
  for(let a=0;a<360;a+=10){const an=a-h,[x1,y1]=pol(cx,cy,r-2,an),[x2,y2]=pol(cx,cy,r-(a%30?7:13),an);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="1.5"');if(a%30===0&&r>45){const [tx,ty]=pol(cx,cy,r-24,an);o+=wtxt(tx,ty+5,{0:'N',90:'E',180:'S',270:'O'}[a]??a/10,r>70?13:11,'middle',600)}}
  return o+`<path d="M${n1(cx)} ${n1(cy-r+2)}l-6 -9h12Z" fill="#ff5a1f"/><path d="M${n1(cx)} ${n1(cy-12)}L${n1(cx+3)} ${n1(cy)}L${n1(cx+12)} ${n1(cy+4)}L${n1(cx+3)} ${n1(cy+6)}L${n1(cx+3)} ${n1(cy+11)}L${n1(cx-3)} ${n1(cy+11)}L${n1(cx-3)} ${n1(cy+6)}L${n1(cx-12)} ${n1(cy+4)}L${n1(cx-3)} ${n1(cy)}Z" fill="#ff5a1f"/>`}
function tci(cx,cy,r,rate,ball){let o=dial(cx,cy,r);
  for(const s of [-1,1]){const [x1,y1]=pol(cx,cy,r-3,s*110),[x2,y2]=pol(cx,cy,r-14,s*110),[x3,y3]=pol(cx,cy,r-3,s*90),[x4,y4]=pol(cx,cy,r-14,s*90);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="3"')+L(x3,y3,x4,y4,'stroke="#fff" stroke-width="3"')+wtxt(cx+s*(r-24),cy+r*.48,s<0?'G':'D',13,'middle',700)}
  const ta=clamp(rate/3*20,-35,35);o+=`<g transform="rotate(${n1(ta)} ${n1(cx)} ${n1(cy)})">${L(cx-r*.72,cy,cx+r*.72,cy,'stroke="#fff" stroke-width="4" stroke-linecap="round"')}${C(cx,cy,5,'fill="#fff"')}</g>`;
  const ty=cy+r*.55,tw=r*.6;o+=`<path d="M${n1(cx-tw)} ${n1(ty-6)}Q${n1(cx)} ${n1(ty+10)} ${n1(cx+tw)} ${n1(ty-6)}" stroke="#d9dde1" stroke-width="15" stroke-linecap="round" fill="none" opacity=".25"/>`+L(cx-8,ty-6,cx-8,ty+13,'stroke="#fff" stroke-width="1.5"')+L(cx+8,ty-6,cx+8,ty+13,'stroke="#fff" stroke-width="1.5"');
  return o+C(cx+clamp(ball,-1,1)*tw*.85,ty+2-Math.abs(clamp(ball,-1,1))*6,6.5,'fill="#f4f4f4"')}
/* Lecture d'une animation pas à pas */
const playCtl=(label='Lecture / pause')=>({t:'b',b:[[label,c=>{c.st.play=!c.st.play}],['Recommencer',c=>{c.st.t=0;c.st.play=!RM}]]});
const advance=(c,dt,dur,loop=true)=>{if(!c.st.play)return false;c.st.t=(c.st.t||0)+dt;if(c.st.t>dur){if(loop)c.st.t=0;else{c.st.t=dur;c.st.play=false}}return true};
const svgOut=(c,o,sel='svg')=>{const s=c.q(sel);s.setAttribute('viewBox',`0 0 ${c.w} ${c.h}`);s.innerHTML=o};
const esc=t=>String(t).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const lumHex=f=>{const m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(f||'');if(!m)return 1;let h=m[1];if(h.length===3)h=h.split('').map(x=>x+x).join('');const v=[0,2,4].map(k=>parseInt(h.substr(k,2),16)/255);return .3*v[0]+.59*v[1]+.11*v[2]};
const cloud=(x,y,w,h,fill='#fff',stroke)=>{w=Math.abs(w);h=Math.abs(h);if(w<2||h<2)return'';const yb=y+h/2,L_=lumHex(fill),tone=L_>.86?0:L_>.6?1:2,R=(i)=>{const v=Math.sin((i+1)*12.9898+x*.0131+y*.0713)*43758.5453;return v-Math.floor(v)};
  const p=h/w<.35?.28:h/w<.8?.45:.6,env=u=>Math.pow(Math.max(0,Math.sin(Math.PI*u)),p),pts=[];let per=0,prev=null;const M=80;
  for(let i=0;i<=M;i++){const u=i/M,px=x-w/2+u*w,py=yb-h*env(u);if(prev)per+=Math.hypot(px-prev[0],py-prev[1]);pts.push([px,py,per]);prev=[px,py]}
  const bump=clamp(Math.max(Math.min(w,h)*.42,Math.max(w,h)*.17),7,80),N=Math.max(4,Math.round(per/bump)),sel=[];
  for(let k=0;k<=N;k++){const target=per*k/N;let a=pts.find(q=>q[2]>=target)||pts[pts.length-1];sel.push([a[0],a[1]])}
  let d=`M${n1(sel[0][0])} ${n1(yb)}`;
  for(let k=0;k<sel.length-1;k++){const [x0,y0]=sel[k],[x1,y1]=sel[k+1],ch=Math.hypot(x1-x0,y1-y0),r=ch*(.55+.18*R(k));d+=(k?'':`L${n1(x0)} ${n1(y0)}`)+`A${n1(r)} ${n1(r)} 0 0 1 ${n1(x1)} ${n1(y1)}`}
  d+=`L${n1(sel[sel.length-1][0])} ${n1(yb)}C${n1(x+w*.2)} ${n1(yb+h*.035)} ${n1(x-w*.2)} ${n1(yb+h*.035)} ${n1(sel[0][0])} ${n1(yb)}Z`;
  let hl='';for(let k=1;k<sel.length-1;k++){const [px,py]=sel[k];if(py>yb-h*.35)continue;const r=Math.min(bump*.55,h*.25);hl+=`<circle cx="${n1(px+(x-px)*.12)}" cy="${n1(py+r*.75)}" r="${n1(r)}"/>`}
  return `<g filter="url(#f-cl)"><path d="${d}" fill="url(#g-cv${tone})" stroke="${['#b9c6d3','#8e9aa6','#3e4852'][tone]}" stroke-width="1" stroke-opacity=".7"/><g fill="#fff" opacity="${[.55,.3,.12][tone]}">${hl}</g></g>`};
const sideplane=(x,y,a=0,s=1,col='var(--ink)')=>acSide(x,y,s*.46,{rot:a,col,reg:false});
const planeIcon=(x,y,a=0,s=1,col='var(--ink)')=>acTop(x,y,s*.3,{rot:a,col});

/* Paysage vu de dessus : parcelles, routes, rivière */
const fieldsBg=(w,h,seed=1,op=1,x0=0,y0=0)=>`<svg x="${n1(x0)}" y="${n1(y0)}" width="${n1(w)}" height="${n1(h)}" overflow="hidden">${fieldsIn(w,h,seed,op)}</svg>`,fieldsIn=(w,h,seed,op)=>{const R=i=>{const v=Math.sin((i+1)*12.9898+seed*78.233)*43758.5453;return v-Math.floor(v)},pal=['#a9c67c','#9dbd6c','#b8cf86','#c9d79a','#93b464','#d9d3a0','#b4c98a'];let o=`<g opacity="${op}"><rect width="${w}" height="${h}" fill="#a7c27a"/><g transform="rotate(-11 ${n1(w/2)} ${n1(h/2)})">`;
  const cw=Math.max(60,w/7),chh=Math.max(50,h/5);let k=0;for(let y=-h*.4;y<h*1.4;y+=chh)for(let x=-w*.4;x<w*1.4;x+=cw){k++;const jx=R(k)*cw*.25,jy=R(k+99)*chh*.2;o+=`<rect x="${n1(x+jx*.3)}" y="${n1(y+jy*.3)}" width="${n1(cw*(.9+R(k+7)*.12))}" height="${n1(chh*(.88+R(k+3)*.12))}" fill="${pal[Math.floor(R(k+5)*pal.length)]}" stroke="#87a35c" stroke-opacity=".45"/>`}
  o+=`</g><path d="M${n1(-20)} ${n1(h*.72)}C${n1(w*.3)} ${n1(h*.6)} ${n1(w*.55)} ${n1(h*.95)} ${n1(w+20)} ${n1(h*.8)}" fill="none" stroke="#6aa7d8" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M${n1(w*.15)} ${n1(-10)}L${n1(w*.32)} ${n1(h+10)}" stroke="#e9e4d4" stroke-width="5"/><path d="M${n1(-10)} ${n1(h*.3)}L${n1(w+10)} ${n1(h*.22)}" stroke="#e9e4d4" stroke-width="4"/></g>`;return o};
