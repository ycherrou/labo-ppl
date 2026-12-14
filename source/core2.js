/* ===== Éléments partagés ===== */
function plane3(T3){
  const Wm=new T3.MeshStandardMaterial({color:0xf4f6f8,roughness:.45,metalness:.1}),Om=new T3.MeshStandardMaterial({color:0xff5a1f,roughness:.5}),
    Gm=new T3.MeshStandardMaterial({color:0x1d2a36,roughness:.15,metalness:.3}),Km=new T3.MeshStandardMaterial({color:0x2a2f35,roughness:.8});
  const g=new T3.Group(),add=(geo,m,x,y,z)=>{const o=new T3.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
  const cylX=(r1,r2,l)=>{const c=new T3.CylinderGeometry(r1,r2,l,24);c.rotateZ(-Math.PI/2);return c};
  const rod=(a,b,r,m)=>{const A=new T3.Vector3(...a),B=new T3.Vector3(...b),d=B.clone().sub(A),o=new T3.Mesh(new T3.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),d.normalize());g.add(o)};
  const pr=new T3.Shape();pr.moveTo(-.4,-.58);pr.lineTo(2.05,-.58);pr.lineTo(2.05,.45);pr.lineTo(1.45,.7);pr.lineTo(-.4,.7);pr.lineTo(-.4,-.58);
  const cab=new T3.ExtrudeGeometry(pr,{depth:1.15,bevelEnabled:false});cab.translate(0,0,-.575);add(cab,Wm,0,0,0);
  add(new T3.BoxGeometry(1.4,.42,1.17),Gm,.7,.42,0);const ws=add(new T3.BoxGeometry(.65,.03,1),Gm,1.758,.593,0);ws.rotation.z=-.394;
  add(new T3.BoxGeometry(2.45,.1,1.17),Om,.85,-.2,0);add(cylX(.46,.6,1.3),Wm,2.6,-.02,0);
  const sp=new T3.ConeGeometry(.22,.5,20);sp.rotateZ(-Math.PI/2);add(sp,Km,3.5,-.02,0);
  const prop=new T3.Group();prop.position.set(3.32,-.02,0);prop.add(new T3.Mesh(new T3.BoxGeometry(.05,2.1,.16),Km));g.add(prop);
  add(cylX(.58,.13,4.4),Wm,-2.6,.1,0);add(new T3.BoxGeometry(1.5,.12,11),Wm,.55,.76,0);
  for(const z of [1,-1]){rod([.7,-.45,.55*z],[.6,.7,3*z],.04,Km);rod([.25,-.55,.45*z],[.15,-1.25,1.25*z],.05,Km);const wh=new T3.CylinderGeometry(.27,.27,.16,20);wh.rotateX(Math.PI/2);add(wh,Km,.15,-1.3,1.3*z)}
  rod([2.45,-.55,0],[2.5,-1.3,0],.045,Km);const nw=new T3.CylinderGeometry(.22,.22,.14,20);nw.rotateX(Math.PI/2);add(nw,Km,2.5,-1.33,0);
  add(new T3.BoxGeometry(1,.07,3.8),Wm,-4.3,.2,0);
  const fin=new T3.Shape();fin.moveTo(-4.85,.1);fin.lineTo(-3.5,.1);fin.lineTo(-4.35,1.5);fin.lineTo(-4.95,1.5);fin.lineTo(-4.85,.1);
  const fg=new T3.ExtrudeGeometry(fin,{depth:.08,bevelEnabled:false});fg.translate(0,0,-.04);add(fg,Wm,0,0,0);
  const ail=[];for(const z of [1,-1]){const pv=new T3.Group();pv.position.set(-.2,.76,4.1*z);const m=new T3.Mesh(new T3.BoxGeometry(.42,.09,2.4),Om);m.position.set(-.21,0,0);pv.add(m);g.add(pv);ail.push(pv)}
  const elev=new T3.Group();elev.position.set(-4.8,.2,0);const em=new T3.Mesh(new T3.BoxGeometry(.42,.06,3.6),Om);em.position.set(-.21,0,0);elev.add(em);g.add(elev);
  const rud=new T3.Group();rud.position.set(-4.92,.1,0);const rm=new T3.Mesh(new T3.BoxGeometry(.36,1.38,.07),Om);rm.position.set(-.18,.72,0);rud.add(rm);g.add(rud);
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

function field(){const g=document.createElement('canvas');g.width=g.height=512;const x=g.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
  const pal=['#7ea35a','#93b360','#c8b56c','#a5a35d','#6e9350','#b7a46a','#89a967','#9fb878'];x.fillStyle='#6f8c4d';x.fillRect(0,0,512,512);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=pal[Math.floor(r()*pal.length)];x.fillRect(i*64+1,j*64+1,62,62)}
  x.fillStyle='#4d6b37';for(let i=0;i<60;i++){x.beginPath();x.arc(r()*512,r()*512,2+r()*3,0,7);x.fill()}return g}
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
const cloud=(x,y,w,h,fill='#fff',stroke='#9fb0c0')=>{w=Math.abs(w);h=Math.abs(h);const yb=y+h/2,yt=y-h/2,rr=Math.max(4,Math.min(w,h)*.32),cs=[];
  const rows=Math.max(1,Math.round((h-2*rr)/(rr*1.05))+1);
  for(let k=0;k<rows;k++){const cy=rows===1?yb-rr:yb-rr-(h-2*rr)*k/(rows-1),hw=Math.max(0,(w/2-rr)*(1-.3*k/Math.max(1,rows-1))),n=Math.max(1,Math.ceil(2*hw/(rr*1.1))+1);
    for(let i=0;i<n;i++){const cx=n===1?x:x-hw+2*hw*i/(n-1),j=Math.sin(i*12.9898+k*78.233)*43758.5453,r=rr*(.88+.24*(j-Math.floor(j)));cs.push([cx,Math.min(cy,yb-r),r])}}
  const base=`<rect x="${n1(x-w/2+rr)}" y="${n1(yb-rr)}" width="${n1(Math.max(0,w-2*rr))}" height="${n1(rr)}"/>`,cc=cs.map(([a,b,r])=>C(a,b,r)).join('');
  return `<g fill="${fill}" stroke="${stroke}" stroke-width="3">${base}${cc}</g><g fill="${fill}" stroke="none">${base}${cc}</g>`};
const sideplane=(x,y,a=0,s=1,col='var(--ink)')=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(-a)}) scale(${s})"><path d="M-22 -1L10 -4L19 0L10 4L-22 3Z" fill="${col}"/><path d="M-5 -3L1 -12L6 -12L4 -3Z" fill="${col}"/><path d="M-22 -1L-26 -11L-20 -11L-16 -1Z" fill="${col}"/></g>`;
