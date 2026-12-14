/* ===== Fonctionnement des instruments de bord ===== */
/* Géométrie commune des mécanismes à capsule : levier pivotant en P, secteur denté, pignon en Q (axe de l'aiguille) */
const IG={P:[105,212],AR:100,Q:[205,195],PR:12};IG.SR=Math.hypot(IG.Q[0]-IG.P[0],IG.Q[1]-IG.P[1])-IG.PR;IG.K=IG.SR/IG.PR;IG.B=Math.atan2(IG.Q[0]-IG.P[0],-(IG.Q[1]-IG.P[1]))/DEG;
const capsule=(cx,yb,wd,hh,fill,st='#8a6a2a')=>{const N=96,top=[],bot=[],mid=yb-hh/2,amp=Math.min(3.2,hh*.09),tri=x=>2*Math.abs(2*(x-Math.floor(x+.5)))-1;for(let i=0;i<=N;i++){const u=-1+2*i/N,env=Math.pow(1-Math.pow(Math.abs(u),8),1/8),wv=amp*(Math.abs(u)<.93?tri(u*5.5):0);top.push([cx+u*wd/2,mid-hh/2*env+wv]);bot.push([cx+u*wd/2,mid+hh/2*env-wv])}
  return `<path d="${PL(top)}L${PL(bot.reverse()).slice(1)}Z" fill="${fill}" stroke="${st}" stroke-width="2.2" stroke-linejoin="round"/>`+L(cx-wd/2-4,mid,cx+wd/2+4,mid,`stroke="${st}" stroke-width="3" stroke-linecap="round"`)+`<rect x="${n1(cx-9)}" y="${n1(yb-hh-5)}" width="18" height="7" rx="2" fill="#b08d57" stroke="#6e5530"/>`};
const gear=(x,y,r,a,n,fill='#c9a24a',st='#7a5f22')=>{let t='';for(let k=0;k<n;k++){const [x1,y1]=pol(x,y,r-1,a+k*360/n),[x2,y2]=pol(x,y,r+3.5,a+k*360/n);t+=L(x1,y1,x2,y2,`stroke="${st}" stroke-width="3.2" stroke-linecap="round"`)}return t+C(x,y,r,`fill="${fill}" stroke="${st}" stroke-width="1.5"`)+C(x,y,r*.28,'fill="#2c333a"')};
function mech(d,pinDeg,opt={}){const [px,py]=IG.P,[qx,qy]=IG.Q,ax=px+IG.AR*Math.cos(d*DEG),ay=py-IG.AR*Math.sin(d*DEG),a1=IG.B-16-d,a2=IG.B+52-d,sr=IG.SR;let s='';
  const [s1x,s1y]=pol(px,py,sr,a1),[s2x,s2y]=pol(px,py,sr,a2);s+=`<path d="M${n1(px)} ${n1(py)}L${n1(s1x)} ${n1(s1y)}A${n1(sr)} ${n1(sr)} 0 0 1 ${n1(s2x)} ${n1(s2y)}Z" fill="#d8b45a" fill-opacity=".85" stroke="#7a5f22" stroke-width="1.5"/>`;
  for(let a=a1+2;a<a2-1;a+=4.2){const [x1,y1]=pol(px,py,sr-1,a),[x2,y2]=pol(px,py,sr+3.5,a);s+=L(x1,y1,x2,y2,'stroke="#7a5f22" stroke-width="2.6"')}
  s+=L(px,py,ax,ay,'stroke="#59636d" stroke-width="9" stroke-linecap="round"')+C(px,py,9,'fill="#2c333a" stroke="#9aa4ae" stroke-width="2"')+C(ax,ay,4,'fill="#2c333a"');
  let sp='';for(let i=0;i<=72;i++){const f=i/72,[x,y]=pol(qx,qy,15+f*9,pinDeg*.15+f*900);sp+=(i?'L':'M')+n1(x)+' '+n1(y)}s+=`<path d="${sp}" fill="none" stroke="#3d6fa8" stroke-width="1.4"/>`;
  s+=gear(qx,qy,IG.PR,pinDeg,10);
  return {s,A:[ax,ay]}}
const rodL=(A,top)=>L(top[0],top[1],A[0],A[1],'stroke="#59636d" stroke-width="4" stroke-linecap="round"')+C(top[0],top[1],3.5,'fill="#2c333a"');
const pipe=(d,col,w=9)=>`<path d="${d}" fill="none" stroke="#2c333a" stroke-width="${w+5}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const caseC=tint=>`<circle cx="200" cy="205" r="188" fill="#262c32"/><circle cx="200" cy="205" r="178" fill="${tint}" stroke="#6b7580" stroke-width="3"/>`+[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>C(200+a*150,205+b*150,7,'fill="#59636d" stroke="#8a96a3"')).join('');
/* mise en page : mécanisme à gauche (ou en haut), cadran à droite (ou en bas) */
function lay(c,Lm=132,Rm=132,lw=420,lh=430){const w=c.w,h=c.h,wide=w>=h*1.1&&w>=600;
  if(wide){const wM=w*.69,big=c.S.lab&&(wM-Lm-Rm)/lw>=.5,aw=big?wM-Lm-Rm:wM-12,s=Math.min(aw/lw,(h-30)/lh),ox=(big?Lm:6)+(aw-lw*s)/2+10*s,oy=(h-lh*s)/2+12*s;
    return {wide,big,s,M:(x,y)=>[ox+x*s,oy+y*s],ox,oy,L:ox-10*s-6,R:ox+(lw-10)*s+6,fx:wM+(w-wM)/2,fy:h*.36,fr:Math.min((w-wM)*.38,h*.25),wM}}
  const hM=h*.6,s=Math.min((w-12)/lw,(hM-10)/lh),ox=(w-lw*s)/2+10*s,oy=6+12*s;return {wide,big:false,s,M:(x,y)=>[ox+x*s,oy+y*s],ox,oy,fx:w/2,fy:hM+(h-hM)*.47,fr:Math.min(w*.28,(h-hM)*.4),wM:w}}
const key=(Ly,K)=>{let [x,y]=Ly.wide?Ly.M(-10,440):[8,16];x=Math.max(8,x);let o='';for(const [col,t] of K){o+=`<rect x="${n1(x)}" y="${n1(y-9)}" width="22" height="10" rx="3" fill="${col}" stroke="#2c333a"/>`+T(x+28,y,t,'font-size="12.5" class="tk halo"');if(Ly.wide)x+=40+t.length*6.6;else y+=18}return o};
const grp=(Ly,g)=>`<g transform="translate(${n1(Ly.ox)} ${n1(Ly.oy)}) scale(${n1(Ly.s*1000)/1000})">${g}</g>`;
const legOut=(c,html)=>{if(c.st.xk!==html){c.st.xk=html;c.extra(html)}};

{ /* --- Anémomètre --- */
const VS0=40,VS1=48,VFE=85,VNO=127,VNE=160,qh=V=>.5*RHO0*(V*KT)**2/100,av=v=>-150+clamp(v,0,200)/200*300;
const ARCS=[['Arc blanc','de VS0 à VFE','plage d\'utilisation des volets ; son début est la vitesse de décrochage volets sortis'],['Arc vert','de VS1 à VNO','utilisation normale ; son début est la vitesse de décrochage en lisse'],['Arc jaune','de VNO à VNE','air calme uniquement, manœuvres douces'],['Trait rouge','VNE','vitesse à ne jamais dépasser']];
reg({id:'anemo',grp:'inst',o:20,tab:'Anémomètre',title:'L\'anémomètre (badin) : comment il fonctionne',
  lead:'Une capsule reçoit la pression totale du tube de Pitot ; le boîtier étanche qui l\'entoure reçoit la pression statique. La différence, la pression dynamique, gonfle la capsule. Une tige, un secteur denté et un pignon transforment ce petit mouvement en rotation de l\'aiguille.',
  ctl:[{k:'v',l:'Vitesse indiquée',min:0,max:180,v:95,u:'kt'},{k:'z',l:'Altitude',min:0,max:12000,st:500,v:4500,u:'ft'},{k:'lab',t:'c',l:'Afficher les noms des pièces',v:true}],
  stage:'<svg class="full"></svg>',
  ret:['L\'anémomètre est le seul instrument relié à la fois au Pitot (pression totale) et à la prise statique.','Il mesure la pression dynamique ½ ρ V² : il indique la vitesse indiquée (Vi), étalonnée pour l\'air standard au niveau de la mer.','En altitude, l\'air est moins dense : pour la même Vi, la vitesse propre (Vp) est plus grande, d\'environ 2 % par 1 000 ft.','Les décrochages et les limites de structure dépendent de la Vi : les arcs colorés restent valables à toutes les altitudes.','Pitot bouché avec sa purge : le badin réagit comme un altimètre. Statique bouchée : il sous-indique en montée et sur-indique en descente.'],
  foot:'Vitesses de l\'avion école d\'exemple : VS0 40 kt, VS1 48 kt, VFE 85 kt, VNO 127 kt, VNE 160 kt. Celles de ton avion sont dans son manuel de vol. Mouvements de la capsule exagérés pour la lecture.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const Ly=lay(c),q=qh(S.v),Ps=pISA(S.z),Pt=Ps+q,sw=av(S.v)+150,d=sw/IG.K,sg_=sigma(S.z),tas=S.v/Math.sqrt(sg_);
    const m=mech(d,sw),top=[205,m.A[1]+75],yb=315;let g=caseC('#d6e6f5');
    g+=pipe('M205 425V319','#f28c38')+pipe('M420 336H360','#3f86d4')+`<path d="M360 326v20l-10 -4v-12z" fill="#2c333a"/>`;
    g+=capsule(205,yb,180,yb-top[1],'#f6b878')+`<rect x="191" y="${yb-1}" width="28" height="9" rx="2" fill="#8a96a3" stroke="#59636d"/>`;
    g+=rodL(m.A,top)+m.s;
    
    let o=grp(Ly,g)+key(Ly,[['#f28c38','pression totale (Pitot)'],['#3f86d4','pression statique']]);
    const items=[['boîtier étanche',62,120,-1,96],['capsule',118,yb-14,-1,300],['tige',(m.A[0]+top[0])/2,(m.A[1]+top[1])/2,-1,236],['levier',140,195,-1,170],['prise Pitot',205,404,-1,404],['secteur denté',172,140,1,96],['pignon de l\'aiguille',215,190,1,150],['ressort spiral',222,214,1,206],['prise statique',372,336,1,336]];
    const cs=callouts(S.lab?items:[],Ly.M,Ly.big,Ly.L,Ly.R);o+=cs.o;
    const {fx,fy,fr:r}=Ly;o+=asi(fx,fy,r,S.v);for(const [t,v] of [['VS0',VS0],['VS1',VS1],['VFE',VFE],['VNO',VNO],['VNE',VNE]]){const [x,y]=pol(fx,fy,r+17,av(v));o+=T(x,y+4,t,'text-anchor="middle" font-size="11" font-weight="700" class="halo"')}
    o+=T(fx,fy+r+42,`Vi ${fr(S.v)} kt · Vp ${fr(tas)} kt`,'text-anchor="middle" font-weight="700" class="halo"')+T(fx,fy+r+62,`à ${fr(S.z)} ft`,'text-anchor="middle" class="tk halo"');
    svgOut(c,o);
    const zi=S.v>=VNE?3:S.v>VNO?2:S.v>=VS1?1:S.v>=VS0?0:-1;legOut(c,`<h3 class="sub" style="margin-top:0">Les arcs du badin</h3><table><tbody>${ARCS.map((a,i)=>`<tr${i===zi?' class="cur"':''}><td><b>${a[0]}</b><br><span class="tk">${a[1]}</span></td><td>${a[2]}</td></tr>`).join('')}</tbody></table>`+cs.leg);
    c.note(S.v<VS0?'Sous VS0 : l\'avion ne vole pas (ou il est au sol).':S.v>=VNE?'Au-delà de VNE : risque de rupture ou de flottement des gouvernes. Réduis immédiatement.':S.v>VNO?'Arc jaune : seulement en air calme, sans manœuvre brusque.':S.v<VS1?'Arc blanc seul : en dessous du décrochage en lisse, volets sortis obligatoires.':S.v<=VFE?'Arcs blanc et vert : volets autorisés.':'Arc vert : utilisation normale, volets rentrés.',S.v>=VNE?'bad':S.v>VNO||S.v<VS1?'warn':'ok');
    c.figs([['Vitesse indiquée',fr(S.v),'kt',1],['Vitesse propre',fr(tas),'kt'],['Pression dynamique',fr(q,1),'hPa'],['Pression totale',fr(Pt,1),'hPa'],['Pression statique',fr(Ps,1),'hPa']]);
    c.fx([['Pression dynamique','q = Pt − Ps = ½ ρ0 Vi²',`à ${S.v} kt : ${fr(q,1)} hPa`],['Vitesse propre','Vp = Vi / √σ ≈ Vi × (1 + 2 % par 1 000 ft)',`σ = ${fr(sg_,2)} → Vp ≈ ${fr(tas)} kt (règle : ${fr(S.v*(1+.02*S.z/1000))} kt)`]])}
});
}

{ /* --- Altimètre --- */
const ELEV=700,pAt=(z,qnh)=>qnh*Math.pow(1-6.8756e-6*z,5.2559),zInd=(p,cal)=>(1-Math.pow(p/cal,1/5.2559))/6.8756e-6,md=(x,m)=>((x%m)+m)%m;
function alt3(cx,cy,r,h,cal){let o=dial(cx,cy,r);for(let i=0;i<50;i++){const [x1,y1]=pol(cx,cy,r*.98,i*7.2),[x2,y2]=pol(cx,cy,r*(i%5?.92:.84),i*7.2);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="1.6"')}
  for(let i=0;i<10;i++){const [tx,ty]=pol(cx,cy,r*.7,i*36);o+=wtxt(tx,ty+r*.07,i,Math.max(11,r*.17),'middle',700)}
  const wx=cx+r*.36,wy=cy+r*.02;o+=`<rect x="${n1(wx-r*.2)}" y="${n1(wy-r*.1)}" width="${n1(r*.4)}" height="${n1(r*.2)}" rx="3" fill="#05080b" stroke="#5b6670"/>`+wtxt(wx,wy+r*.065,String(Math.round(cal)),Math.max(10,r*.15),'middle',700)+wtxt(wx,wy+r*.22,'hPa',Math.max(8,r*.09));
  if(h<10000){const id='hz'+Math.round(cx);o+=`<clipPath id="${id}"><rect x="${n1(cx-r*.13)}" y="${n1(cy-r*.5)}" width="${n1(r*.26)}" height="${n1(r*.13)}" rx="2"/></clipPath><rect x="${n1(cx-r*.13)}" y="${n1(cy-r*.5)}" width="${n1(r*.26)}" height="${n1(r*.13)}" fill="#fff"/><g clip-path="url(#${id})">`;for(let k=-6;k<8;k++)o+=L(cx-r*.13+k*r*.05,cy-r*.37,cx-r*.13+k*r*.05+r*.13,cy-r*.5,'stroke="#111" stroke-width="'+n1(r*.022)+'"');o+='</g>'}
  const hh=Math.max(-1000,h),a1=md(hh,1000)/1000*360,a2=md(hh,10000)/10000*360,a3=md(hh,100000)/100000*360;
  { const [x,y]=pol(cx,cy,r*.93,a3),[bx,by]=pol(cx,cy,r*.1,a3+180);o+=L(bx,by,x,y,'stroke="#e8ecef" stroke-width="1.6"');const [t1x,t1y]=pol(cx,cy,r*.97,a3),[t2x,t2y]=pol(cx,cy,r*.86,a3-4),[t3x,t3y]=pol(cx,cy,r*.86,a3+4);o+=`<path d="M${n1(t1x)} ${n1(t1y)}L${n1(t2x)} ${n1(t2y)}L${n1(t3x)} ${n1(t3y)}Z" fill="#fff"/>`}
  { const n=(len,wd,a)=>{const [x,y]=pol(cx,cy,len,a),[lx,ly]=pol(cx,cy,wd,a-90),[rx,ry]=pol(cx,cy,wd,a+90),[sx,sy]=pol(cx,cy,len*.78,a-6),[ux,uy]=pol(cx,cy,len*.78,a+6);return `<path d="M${n1(lx)} ${n1(ly)}L${n1(sx)} ${n1(sy)}L${n1(x)} ${n1(y)}L${n1(ux)} ${n1(uy)}L${n1(rx)} ${n1(ry)}Z" fill="#fff" stroke="#0e1419" stroke-width="1"/>`};o+=n(r*.52,r*.07,a2)+n(r*.86,r*.035,a1)}
  const [kx,ky]=pol(cx,cy,r*1.02,225);o+=C(kx,ky,r*.15,'fill="#1b232b" stroke="#5b6670" stroke-width="2"');for(let k=0;k<12;k++){const [x1,y1]=pol(kx,ky,r*.1,k*30),[x2,y2]=pol(kx,ky,r*.15,k*30);o+=L(x1,y1,x2,y2,'stroke="#8a96a3" stroke-width="1.5"')}
  return o+C(cx,cy,r*.05,'fill="#e8ecef"')}
reg({id:'altim',grp:'inst',o:30,tab:'Altimètre',title:'L\'altimètre : capsules anéroïdes et calage',
  lead:'L\'altimètre est un baromètre : des capsules vidées d\'air, enfermées dans un boîtier relié à la prise statique, se dilatent quand la pression baisse en montée. Le calage affiché dans la fenêtre fixe la pression de référence du zéro.',
  ctl:[{k:'z',l:'Altitude réelle de l\'avion',min:0,max:12000,st:10,v:3450,u:'ft'},{k:'qnh',l:'QNH du jour',min:990,max:1035,v:1006,u:'hPa'},{k:'cal',l:'Calage affiché',min:980,max:1040,v:1006,u:'hPa'},
    {t:'b',b:[['Caler le QNH',c=>{c.S.cal=c.S.qnh}],['Caler 1013',c=>{c.S.cal=1013}],['Caler le QFE',c=>{c.S.cal=Math.round(pAt(ELEV,c.S.qnh))}]]},
    {t:'b',b:[['Exercice de lecture',c=>{c.S.z=Math.round((300+Math.random()*11500)/10)*10;c.S.cal=c.S.qnh;c.st.hide=true}],['Voir la réponse',c=>{c.st.hide=false}]]},{k:'lab',t:'c',l:'Afficher les noms des pièces',v:true}],
  stage:'<svg class="full"></svg>',
  ret:['Les capsules anéroïdes sont vides d\'air et scellées ; seul le boîtier est relié à la prise statique.','Lecture : la grande aiguille compte les centaines de pieds, la petite les milliers, la fine (avec un triangle) les dizaines de milliers. Une zone hachurée apparaît sous 10 000 ft.','Calage QNH : altitude au-dessus du niveau de la mer. QFE : hauteur au-dessus du terrain. 1013 : niveau de vol.','1 hPa vaut environ 28 ft près du sol : augmenter le calage de 1 hPa fait monter l\'altitude affichée d\'environ 28 ft.','Vers une basse pression ou de l\'air plus froid sans recaler, l\'avion est plus bas qu\'indiqué : « des hautes vers les basses, gare en bas ».'],
  foot:'Terrain de départ fictif à 700 ft. Atmosphère standard, sans erreur de température. Mouvements des capsules exagérés pour la lecture.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const Ly=lay(c),Ps=pAt(S.z,S.qnh),ind=zInd(Ps,S.cal),qfe=pAt(ELEV,S.qnh),d=clamp(ind,-1000,13000)/13000*38+3,pin=md(ind,1000)/1000*360;
    const m=mech(d,pin),top=[205,m.A[1]+75],yb=330;let g=caseC('#d6e6f5');
    g+=pipe('M420 336H360','#3f86d4')+`<path d="M360 326v20l-10 -4v-12z" fill="#2c333a"/>`;
    const tot=yb-top[1],h1=tot/2;g+=`<rect x="113" y="${yb}" width="184" height="12" rx="3" fill="#8a96a3" stroke="#59636d"/>`+capsule(205,yb,165,h1-2,'#5d6670','#2c333a')+capsule(205,yb-h1,165,h1-2,'#5d6670','#2c333a')+T(205,yb-h1/2+5,'vide','text-anchor="middle" font-size="13" font-weight="700" fill="#e8ecef"')+T(205,yb-h1*1.5+5,'vide','text-anchor="middle" font-size="13" font-weight="700" fill="#e8ecef"');
    g+=rodL(m.A,top)+m.s+gear(272,150,22,-pin*.45,16,'#d8b45a')+gear(296,108,11,pin*.9,8,'#d8b45a');
    const kg=-(S.cal-1013)*12;g+=gear(92,318,18,kg,14,'#b9c2cb','#59636d')+L(92,336,92,392,'stroke="#59636d" stroke-width="7"');
    let o=grp(Ly,g)+key(Ly,[['#3f86d4','pression statique']]);
    const items=[['boîtier (statique)',60,140,-1,100],['capsules vides',124,yb-tot*.6,-1,262],['tige',(m.A[0]+top[0])/2,(m.A[1]+top[1])/2,-1,214],['bouton de calage',92,350,-1,360],['secteur denté',172,140,1,70],['engrenages',272,150,1,124],['pignon de l\'aiguille',215,190,1,176],['prise statique',372,336,1,336]];
    const cs=callouts(S.lab?items:[],Ly.M,Ly.big,Ly.L,Ly.R);o+=cs.o;
    const {fx,fy,fr:r}=Ly;o+=alt3(fx,fy,r,ind,S.cal);o+=T(fx,fy+r+42,c.st.hide?'Lis l\'altimètre…':`indique ${fr(Math.round(ind/10)*10)} ft`,'text-anchor="middle" font-weight="700" class="halo"')+T(fx,fy+r+62,`calage ${Math.round(S.cal)} hPa`,'text-anchor="middle" class="tk halo"');
    svgOut(c,o);legOut(c,cs.leg);
    const err=ind-S.z,isQ=Math.abs(S.cal-S.qnh)<.5,isF=Math.abs(S.cal-qfe)<.6,is13=Math.abs(S.cal-1013)<.5;
    c.note(c.st.hide?'Exercice : lis l\'altitude avec les trois aiguilles, puis touche « Voir la réponse ».':isQ?'Calage QNH : l\'altimètre indique l\'altitude au-dessus du niveau de la mer.':isF?`Calage QFE : l'altimètre indique la hauteur au-dessus du terrain (${fr(S.z-ELEV)} ft).`:is13?`Calage standard 1013 : l'altimètre indique le niveau de vol, ici FL${String(Math.max(0,Math.round(ind/100))).padStart(3,'0')}.`:`Calage différent du QNH : l'altimètre se trompe de ${fr(Math.abs(err))} ft, ${err>0?'il indique trop haut : l\'avion est plus bas qu\'il ne le croit !':'il indique trop bas.'}`,isQ||isF||is13||c.st.hide?'':err>0?'bad':'warn');
    c.figs(c.st.hide?[['Altitude réelle','?',''],['Lecture','?','']]:[['Altitude réelle',fr(S.z),'ft'],['Lecture',fr(Math.round(ind/10)*10),'ft',1],['Écart',sg(Math.round(err)),'ft'],['Pression statique',fr(Ps,1),'hPa'],['QFE du terrain',fr(qfe,1),'hPa']]);
    c.fx([['Effet du calage','≈ 28 ft par hPa près du sol',`(${Math.round(S.cal)} − ${S.qnh}) × 28 ≈ ${sg(Math.round((S.cal-S.qnh)*28))} ft`],['Trois aiguilles','grande : centaines · petite : milliers · fine : dizaines de milliers',c.st.hide?'à toi de lire !':`${fr(Math.floor(Math.max(0,ind)/1000))} × 1 000 + ${fr(Math.floor(md(ind,1000)/100))} × 100 ft`]])}
});
}

{ /* --- Variomètre --- */
const TAU=5,PRE=[['Palier',0],['Montée 500',500],['Montée 1 000',1000],['Descente 700',-700]];
reg({id:'vario',grp:'inst',o:40,tab:'Variomètre',title:'Le variomètre : la fuite calibrée',
  lead:'La capsule reçoit directement la pression statique ; le boîtier la reçoit à travers une fuite calibrée, un trou minuscule qui la retarde. En montée, la pression baisse plus vite dans la capsule que dans le boîtier : la capsule s\'écrase et l\'aiguille indique la montée.',
  ctl:[{k:'cmd',l:'Vitesse verticale réelle demandée',min:-1500,max:1500,st:50,v:500,f:v=>`${sg(v)} ft/min`},{t:'b',b:PRE.map(([l,v])=>[l,c=>{c.S.cmd=v}])},{k:'blk',t:'c',l:'Prise statique bouchée',v:false},{k:'lab',t:'c',l:'Afficher les noms des pièces',v:true}],
  stage:'<svg class="full"></svg>',
  ret:['Le variomètre n\'utilise que la pression statique : il mesure la vitesse à laquelle elle change.','La fuite calibrée crée un retard de quelques secondes : l\'aiguille suit la vraie vitesse verticale avec un décalage. On ne pilote pas « au vario » en courte période.','Au palier stabilisé, les deux pressions s\'égalisent : l\'aiguille revient à zéro.','Prise statique bouchée : plus de changement de pression, le variomètre reste à zéro.'],
  foot:'Différence de pression exagérée sur le dessin. Le retard réel dépend de l\'instrument (quelques secondes).',
  init(c){c.st.h=3000;c.st.vz=c.S.cmd;c.st.pc=pISA(3000-c.S.cmd/60*TAU);c.st.ps=pISA(3000);c.st.hist=[];c.st.tt=0;c.st.acc=0;c.st.hk=0},
  up(c){const S=c.S,st=c.st,w=c.w,h=c.h;if(!w||!h)return;const Ly=lay(c),vi=(hISA(st.ps)-hISA(st.pc))*60/TAU,sw=clamp(vi,-2000,2000)/2000*170,d=-sw/170*24,dp=st.pc-st.ps;
    const m=mech(d+12,sw*1.4),top=[205,m.A[1]+75],yb=322,t=st.tt||0;let g=caseC(mixc('#d6e6f5','#a9c9ec',clamp(dp*.15+.5,0,1)));
    g+=pipe('M420 380H300V336','#3f86d4')+pipe('M300 380H205V328','#3f86d4')+`<rect x="292" y="322" width="16" height="16" rx="3" fill="#2c333a"/>`+C(300,330,2,'fill="#fff"');
    if(Math.abs(dp)>.0005){const dir=dp>0?-1:1;for(let k=0;k<4;k++){const f=((t*.9+k/4)%1),y=dir>0?345-f*45:300+f*45;g+=C(300,y,2.6,`fill="#1d4ed8" opacity="${n1(1-f)}"`)}}
    g+=capsule(205,yb,170,yb-top[1],mixc('#7fb0e8','#3f86d4',clamp(-dp*.15+.5,0,1)),'#2c4f7a')+`<rect x="191" y="${yb-1}" width="28" height="9" rx="2" fill="#8a96a3" stroke="#59636d"/>`;
    g+=rodL(m.A,top)+m.s;
    let o=grp(Ly,g)+key(Ly,[['#3f86d4','pression statique (capsule)'],['#a9c9ec','pression retardée (boîtier)']]);
    const items=[['boîtier (en retard)',62,120,-1,96],['capsule (statique)',122,yb-14,-1,300],['tige',(m.A[0]+top[0])/2,(m.A[1]+top[1])/2,-1,226],['secteur denté',172,140,1,96],['pignon de l\'aiguille',215,190,1,160],['fuite calibrée',300,330,1,290],['prise statique',380,380,1,380]];
    const cs=callouts(S.lab?items:[],Ly.M,Ly.big,Ly.L,Ly.R);o+=cs.o;
    const {fx,fy}=Ly,r=Ly.wide?Math.min(Ly.fr,h*.2):Ly.fr,fyy=Ly.wide?h*.25:fy;o+=vsi(fx,fyy,r,vi)+T(fx,fyy+r+30,`indique ${sg(Math.round(vi/10)*10)} ft/min`,'text-anchor="middle" font-weight="700" class="halo"');
    // historique : vraie vitesse verticale et indication
    const H=st.hist,chart=(x,y,cw,ch)=>{let s=`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(cw)}" height="${n1(ch)}" rx="8" fill="var(--soft)" stroke="var(--line)"/>`;const Y=v=>y+ch/2-v/1600*ch*.45,X=tt=>x+cw-(t-tt)/40*cw;s+=L(x,Y(0),x+cw,Y(0),'class="gl"');
      const ln=(k,col,da)=>{const p=H.filter(e=>t-e[0]<=40).map(e=>[X(e[0]),Y(e[k])]);return p.length>1?`<path d="${PL(p)}" fill="none" stroke="${col}" stroke-width="2.5" ${da?'stroke-dasharray="6 4"':''}/>`:''};
      return s+ln(1,'var(--mut)',true)+ln(2,'#ff5a1f')+T(x+8,y+16,'vraie Vz (tirets) et indication (orange), 40 s','font-size="12" class="tk"')};
    if(Ly.wide){const cw=w-Ly.wM-24,ch=Math.min(150,h*.28);o+=chart(Ly.wM+12,h-ch-16,cw,ch)}
    svgOut(c,o);
    if(!Ly.wide){const cw=340,ch=150;const html=`<h3 class="sub" style="margin-top:0">Retard de l'indication</h3><svg class="xsv" viewBox="0 0 ${cw} ${ch}">${chart(0,0,cw,ch)}</svg>`+cs.leg;if((st.hk=(st.hk||0)+1)%4===0||c.st.xk===undefined){c.st.xk=html;c.extra(html)}}else legOut(c,cs.leg);
    c.note(S.blk?'Prise statique bouchée : la pression ne change plus nulle part, le variomètre reste à zéro alors que l\'avion monte ou descend.':Math.abs(vi-st.vz)>120?'L\'aiguille rattrape la vraie vitesse verticale : la pression du boîtier s\'équilibre lentement à travers la fuite calibrée.':Math.abs(st.vz)<30?'Palier : les deux pressions sont égales, l\'aiguille est à zéro.':`${st.vz>0?'Montée':'Descente'} stabilisée : l'écart de pression entre boîtier et capsule reste constant, l'aiguille aussi.`,S.blk?'bad':'');
    c.figs([['Vz réelle',sg(Math.round(st.vz/10)*10),'ft/min'],['Indication',sg(Math.round(vi/10)*10),'ft/min',1],['Boîtier − capsule',fr(dp*100,1),'Pa'],['Altitude',fr(st.h),'ft']]);
    c.fx([['Principe','indication ∝ pression du boîtier − pression de la capsule','cet écart vient du retard imposé par la fuite calibrée'],['Retard','constante de temps de quelques secondes',`ici ${TAU} s : l'aiguille atteint 63 % d'un changement en ${TAU} s`]])},
  tick(c,dt){const S=c.S,st=c.st;if(RM&&!dt)return;st.tt=(st.tt||0)+dt;st.vz+=(S.cmd-st.vz)*(1-Math.exp(-dt/1.2));st.h=clamp(st.h+st.vz/60*dt,0,15000);if(!S.blk)st.ps=pISA(st.h);st.pc+=(st.ps-st.pc)*(1-Math.exp(-dt/TAU));
    const vi=(hISA(st.ps)-hISA(st.pc))*60/TAU;st.hist.push([st.tt,st.vz,vi]);while(st.hist.length&&st.tt-st.hist[0][0]>41)st.hist.shift();st.acc+=dt;if(st.acc>.06){st.acc=0;this.up(c)}}
});
}

{ /* --- Instruments gyroscopiques en 3D --- */
const MODES={ai:'Horizon artificiel',dg:'Conservateur de cap',tc:'Indicateur de virage'};
const DRIFT=15*Math.sin(34*DEG)+6;
function roseTex(T3){const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');x.fillStyle='#10161c';x.beginPath();x.arc(256,256,255,0,7);x.fill();x.translate(256,256);x.fillStyle='#fff';x.strokeStyle='#fff';x.textAlign='center';x.textBaseline='middle';
  for(let a=0;a<360;a+=5){x.save();x.rotate(a*DEG);x.lineWidth=a%30?3:6;x.beginPath();x.moveTo(0,-250);x.lineTo(0,a%10?-232:-212);x.stroke();if(a%30===0){x.font=`bold ${a%90?44:62}px Barlow,Arial`;x.fillText({0:'N',90:'E',180:'S',270:'O'}[a]??String(a/10),0,-168)}x.restore()}return new T3.CanvasTexture(cv)}
reg({id:'gyroinst',grp:'inst',o:60,tab:'Instruments gyroscopiques',title:'Horizon, conservateur de cap, indicateur de virage : les gyroscopes à l\'intérieur',
  lead:'Chaque instrument gyroscopique contient une toupie qui tourne très vite, montée sur des cardans. Le boîtier (gris) est lié à l\'avion ; le rotor garde sa direction dans l\'espace (rigidité) ou réagit par précession. Glisse pour tourner la vue.',
  ctl:[{k:'m',t:'s',l:'Instrument',v:'ai',o:Object.entries(MODES),on:c=>{c.st.rb=1}},
    {k:'bk',l:'Inclinaison de l\'avion',min:-60,max:60,v:25,f:v=>v?`${Math.abs(v)}° ${v>0?'à droite':'à gauche'}`:'0°',when:S=>S.m==='ai'},{k:'pt',l:'Assiette',min:-20,max:20,v:8,f:v=>v?`${Math.abs(v)}° ${v>0?'à cabrer':'à piquer'}`:'0°',when:S=>S.m==='ai'},
    {k:'hd',l:'Cap de l\'avion',min:0,max:355,st:5,v:60,f:v=>hdg(v),when:S=>S.m==='dg'},{k:'auto',t:'c',l:'Faire virer l\'avion en continu',v:false,when:S=>S.m==='dg'},{k:'min',l:'Temps depuis le recalage',min:0,max:60,st:5,v:0,u:'min',when:S=>S.m==='dg'},
    {k:'rt',l:'Taux de virage',min:-6,max:6,st:.5,v:3,f:v=>v?`${fr(Math.abs(v),1)} °/s ${v>0?'à droite':'à gauche'}${Math.abs(v)===3?' (taux standard)':''}`:'ligne droite',when:S=>S.m==='tc'},{k:'tt',t:'s',l:'Modèle',v:'tc',o:[['tc','Coordinateur de virage (maquette d\'avion)'],['ti','Indicateur de virage (aiguille)']],when:S=>S.m==='tc'},
    {k:'lab',t:'c',l:'Afficher les noms des pièces',v:true}],
  stage:'<canvas class="full"></canvas><div class="labs"></div><div class="ovl" style="right:10px;top:10px;padding:6px"><svg class="gz" viewBox="0 0 180 180" width="150" height="150"></svg></div><p class="nogl" hidden>La vue 3D n\'a pas pu démarrer sur cet appareil.</p>',bg:'drag',
  ret:['Horizon artificiel : rotor à axe vertical sur deux cardans ; il reste vertical pendant que l\'avion s\'incline ou cabre autour de lui.','Conservateur de cap : rotor à axe horizontal ; la rose liée au cardan extérieur reste fixe pendant que l\'avion tourne. Il dérive : recalage sur le compas toutes les 15 minutes environ.','Indicateur de virage : un seul cardan retenu par un ressort ; en virage, la précession le fait basculer proportionnellement au taux de virage. Le coordinateur, au cardan incliné d\'environ 30°, réagit aussi au roulis.','Souvent, horizon et conservateur sont entraînés par une pompe à dépression (surveiller le dépressiomètre), l\'indicateur de virage par un moteur électrique : une panne n\'emporte pas tout.'],
  foot:'Proportions simplifiées. Dérive du conservateur à titre d\'exemple : environ 8°/h dus à la rotation de la Terre au Maroc, plus les frottements.',
  init(c){c.st.psi=c.S.hd;c.st.tcpsi=0;c.st.phi=0;c.st.beta=0;c.st.acc=1;c.st.rb=1;const cv=c.q('canvas'),t=mk3(cv);if(!t){c.q('.nogl').hidden=false;return}c.t=t;const {T3,scene}=t;
    scene.add(new T3.HemisphereLight(0xf2f6fb,0x5b6672,1.0));const sun=new T3.DirectionalLight(0xffffff,.75);sun.position.set(-3,6,4);scene.add(sun);
    c.cs={th:2.5,ph:1.2,r:15.5,tt:2.5,tp:1.2,tr:15.5,min:7,max:30};orbit(cv,c.cs);c.labs=[]},
  build(c){const {T3,scene}=c.t,S=c.S,m=S.m;if(c.root){scene.remove(c.root)}c.labs.forEach(l=>l.remove());c.labs=[];const root=new T3.Group();c.root=root;scene.add(root);
    const M=(col,o={})=>new T3.MeshStandardMaterial(Object.assign({color:col,roughness:.42,metalness:.35},o)),mk=(geo,mat,p)=>{const me=new T3.Mesh(geo,mat);if(p)me.position.set(...p);return me};
    const kase=new T3.Group();kase.rotation.order='YZX';root.add(kase);c.kase=kase;
    const bx=new T3.BoxGeometry(4.8,4.6,4.8);kase.add(new T3.Mesh(bx,new T3.MeshBasicMaterial({color:0x9aa4ae,transparent:true,opacity:.07,depthWrite:false})));kase.add(new T3.LineSegments(new T3.EdgesGeometry(bx),new T3.LineBasicMaterial({color:0x8a96a3})));
    const P=plane3(T3),bb=new T3.Box3().setFromObject(P.g),sz=new T3.Vector3();bb.getSize(sz);P.g.scale.setScalar(2.6/Math.max(sz.x,sz.z));P.g.position.y=3.3;kase.add(P.g);c.P=P;
    const rotor=(buckets)=>{const g=new T3.Group(),sp=new T3.Group();g.add(sp);sp.add(mk(new T3.CylinderGeometry(1.1,1.1,.42,56),M(0xc3cbd2,{metalness:.7,roughness:.3})));sp.add(mk(new T3.CylinderGeometry(.14,.14,3.1,16),M(0x59636d)));
      if(buckets)for(let k=0;k<16;k++){const b=mk(new T3.BoxGeometry(.1,.3,.16),M(0x8a96a3));const a=k/16*Math.PI*2;b.position.set(Math.cos(a)*1.13,0,Math.sin(a)*1.13);b.rotation.y=-a+.5;sp.add(b)}
      sp.add(mk(new T3.BoxGeometry(.5,.08,.12),M(0xe0483e,{metalness:0}),[.75,.23,0]));c.spin=sp;return g};
    const ring=(R,col)=>mk(new T3.TorusGeometry(R,.075,14,80),M(col,{metalness:.2}));
    const pin=(a,b)=>{const v=new T3.Vector3(...b).sub(new T3.Vector3(...a)),me=mk(new T3.CylinderGeometry(.07,.07,v.length(),12),M(0x2c333a));me.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);me.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),v.normalize());return me};
    const mark=(par,p)=>{const o=new T3.Object3D();o.position.set(...p);par.add(o);return o},lb=(o,t)=>{const el=lab3(c.q('.labs'),'#ff5a1f');c.labs.push(el);el._o=o;el._t=t};
    lb(mark(kase,[2.4,-2.3,2.4]),'boîtier lié à l\'avion');
    if(m==='ai'){const outer=new T3.Group();kase.add(outer);c.outer=outer;const ro=ring(1.95,0x3b82f6);ro.rotation.y=Math.PI/2;outer.add(ro,pin([1.95,0,0],[2.4,0,0]),pin([-1.95,0,0],[-2.4,0,0]));
      const inner=new T3.Group();outer.add(inner);c.inner=inner;inner.add(ring(1.55,0xf08a3c),pin([0,0,1.55],[0,0,1.95]),pin([0,0,-1.55],[0,0,-1.95]));const r=rotor(true);inner.add(r);
      const sky=mk(new T3.CircleGeometry(.95,40,0,Math.PI),new T3.MeshBasicMaterial({color:0x3a7fc8,side:T3.DoubleSide})),gnd=mk(new T3.CircleGeometry(.95,40,Math.PI,Math.PI),new T3.MeshBasicMaterial({color:0x8a5a2b,side:T3.DoubleSide}));for(const d of [sky,gnd]){d.position.x=-2.12;d.rotation.y=-Math.PI/2;inner.add(d)}
      inner.add(mk(new T3.BoxGeometry(.04,.04,2.3),new T3.MeshBasicMaterial({color:0xffffff}),[-2.14,0,0]));
      const sym=new T3.MeshBasicMaterial({color:0xffcc00});kase.add(mk(new T3.BoxGeometry(.05,.07,.7),sym,[-2.3,0,.55]),mk(new T3.BoxGeometry(.05,.07,.7),sym,[-2.3,0,-.55]),mk(new T3.SphereGeometry(.08,12,8),sym,[-2.3,0,0]));
      lb(mark(r,[0,.6,0]),'rotor (axe vertical)');lb(mark(inner,[1.55,0,0]),'cardan intérieur : tangage');lb(mark(outer,[0,1.95,0]),'cardan extérieur : roulis');lb(mark(inner,[-2.14,.8,-.6]),'horizon lié au rotor');lb(mark(kase,[-2.3,-.1,.9]),'maquette liée au boîtier')}
    else if(m==='dg'){const outer=new T3.Group();kase.add(outer);c.outer=outer;const ro=ring(1.95,0x3b82f6);ro.rotation.y=Math.PI/2;outer.add(ro,pin([0,1.95,0],[0,2.3,0]),pin([0,-1.95,0],[0,-2.3,0]));
      const inner=new T3.Group();outer.add(inner);const ri=ring(1.55,0xf08a3c);ri.rotation.x=Math.PI/2;inner.add(ri,pin([0,0,1.55],[0,0,1.95]),pin([0,0,-1.55],[0,0,-1.95]));const r=rotor(true);r.rotation.z=-Math.PI/2;inner.add(r);
      const rg=new T3.CircleGeometry(1.5,64);rg.rotateX(-Math.PI/2);const rose=mk(rg,new T3.MeshBasicMaterial({map:roseTex(T3)}));rose.rotation.y=-Math.PI/2;rose.position.y=2.32;outer.add(rose);
      const lub=mk(new T3.ConeGeometry(.12,.35,12),new T3.MeshBasicMaterial({color:0xff5a1f}));lub.rotation.z=Math.PI/2;lub.position.set(1.72,2.36,0);kase.add(lub);
      lb(mark(r,[0,.0,0]),'rotor (axe horizontal)');lb(mark(inner,[0,0,1.55]),'cardan intérieur');lb(mark(outer,[0,-1.95,0]),'cardan extérieur : axe vertical');lb(mark(outer,[-1.2,2.32,0]),'rose liée au cardan');lb(mark(kase,[1.72,2.5,0]),'repère fixe')}
    else{const piv=new T3.Group();kase.add(piv);c.piv=piv;const gim=new T3.Group();piv.add(gim);c.gim=gim;const ri=ring(1.55,0xf08a3c);ri.rotation.x=Math.PI/2;gim.add(ri,pin([1.55,0,0],[2.4,0,0]),pin([-1.55,0,0],[-2.4,0,0]));
      const r=rotor(false);r.rotation.x=Math.PI/2;gim.add(r);const sp=new T3.Line(new T3.BufferGeometry().setFromPoints(Array.from({length:60},()=>new T3.Vector3())),new T3.LineBasicMaterial({color:0x2a7fd6}));kase.add(sp);c.spring=sp;c.sAnc=mark(gim,[0,0,1.55]);
      lb(mark(r,[0,1.15,0]),'rotor (axe transversal, moteur électrique)');lb(mark(gim,[1.55,0,0]),'cardan unique');lb(mark(kase,[0,-1.9,1.55]),'ressort de rappel')}
    c.st.rb=0},
  resize(c){if(c.t)c.t.size(c.w,c.h)},
  up(c){const S=c.S,st=c.st;let ov='';
    if(S.m==='ai'){ov=ai(90,90,82,S.pt,S.bk);c.note(`L'avion s'incline de ${Math.abs(S.bk)}° et ${S.pt>=0?'cabre':'pique'} de ${Math.abs(S.pt)}° : le boîtier et la maquette jaune suivent l'avion, le rotor et l'horizon restent à plat. L'instrument montre l'écart entre les deux.`,'')}
    else if(S.m==='dg'){const dr=DRIFT*S.min/60,rd=w360((st.psi||0)-dr);ov=dgi(90,90,82,rd);c.note(S.min?`Après ${S.min} min sans recalage, le conservateur s'est décalé d'environ ${fr(dr,1)}° : il faut le recaler sur le compas, en vol rectiligne stabilisé.`:'Recalé sur le compas : la rose reste fixe dans l\'espace pendant que l\'avion tourne autour d\'elle.',S.min>=15?'warn':'');c.figs([['Cap réel',hdg(st.psi||0)],['Conservateur',hdg(rd),'',1],['Dérive',fr(dr,1),'°']])}
    else{ov=tci(90,90,82,S.rt,0);if(S.tt==='tc')ov+=`<text x="90" y="40" text-anchor="middle" font-size="11" fill="#fff" font-family="Barlow">COORDINATEUR</text>`;const ph=Math.atan(100*KT*Math.abs(S.rt)*DEG/G)/DEG;c.note(S.rt?`Virage à ${fr(Math.abs(S.rt),1)} °/s : la précession fait basculer le cardan contre son ressort, d'autant plus que le virage est rapide. Inclinaison nécessaire à 100 kt : ${fr(ph)}°.`:'Ligne droite : pas de précession, le ressort tient le cardan au neutre.','');c.figs([['Taux de virage',fr(Math.abs(S.rt),1),'°/s',1],['Tour complet en',S.rt?fr(360/Math.abs(S.rt)):'—','s'],['Inclinaison à 100 kt',fr(ph),'°']])}
    c.q('.gz').innerHTML=ov;if(S.m==='ai')c.figs([['Inclinaison',fr(Math.abs(S.bk)),'°'],['Assiette',sg(S.pt),'°']]);
    c.fx(S.m==='tc'?[['Taux standard','3 °/s : 360° en 2 minutes','inclinaison ≈ Vp(kt)/10 + 7'],['Précession','le basculement apparaît 90° plus loin dans le sens de rotation','cardan unique : l\'angle est proportionnel au taux de virage']]:S.m==='dg'?[['Dérive due à la Terre','≈ 15°/h × sin(latitude)','au Maroc (≈ 34° N) : ≈ 8°/h'],['Recalage','toutes les 15 min environ','en vol rectiligne, stabilisé, à vitesse constante']]:[['Rigidité','plus le rotor tourne vite et lourd, plus il garde sa direction','environ 10 000 à 20 000 tr/min'],['Alimentation','souvent pneumatique (dépression)','dépressiomètre : de l\'ordre de 4,5 à 5,5 inHg']])},
  tick(c,dt){if(!c.t)return;const S=c.S,st=c.st;if(st.rb)this.build(c);const {T3,ren,scene,cam}=c.t,k=1-Math.exp(-dt*5);if(c.spin&&!RM)c.spin.rotation.y+=dt*14;
    if(S.m==='ai'){st.phi+=(S.bk-st.phi)*k;st.th=(st.th||0)+(S.pt-(st.th||0))*k;c.kase.rotation.set(st.phi*DEG,0,st.th*DEG);c.outer.rotation.x=-st.phi*DEG;c.inner.rotation.z=-st.th*DEG}
    else if(S.m==='dg'){if(S.auto&&!RM)st.psi=w360(st.psi+9*dt);else st.psi=w360(st.psi+w180(S.hd-st.psi)*k);c.kase.rotation.set(0,-st.psi*DEG,0);c.outer.rotation.y=(st.psi+DRIFT*S.min/60)*DEG}
    else{if(!RM)st.tcpsi+=S.rt*dt*3;const ph=Math.atan(100*KT*S.rt*DEG/G),rr=(ph-st.phi)/Math.max(dt,1e-3);st.phi+=(ph-st.phi)*k;c.kase.rotation.set(st.phi,-st.tcpsi*DEG,0);c.piv.rotation.z=S.tt==='tc'?30*DEG:0;
      const tgt=clamp(-S.rt*6-(S.tt==='tc'?rr/DEG*.6:0),-32,32);st.beta+=(tgt-st.beta)*k;c.gim.rotation.x=st.beta*DEG;
      const a=new T3.Vector3();c.sAnc.getWorldPosition(a);c.kase.worldToLocal(a);const b=new T3.Vector3(0,-2.3,1.55),pos=c.spring.geometry.attributes.position;for(let i=0;i<60;i++){const f=i/59,an=f*Math.PI*2*9;pos.setXYZ(i,a.x+(b.x-a.x)*f+.15*Math.cos(an),a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f+.15*Math.sin(an))}pos.needsUpdate=true}
    orbitStep(c.cs,cam,dt,new T3.Vector3(0,1,0));ren.render(scene,cam);const v=new T3.Vector3();c.labs.forEach(el=>{el._o.getWorldPosition(v);place3(el,S.lab?v:null,cam,c.w,c.h,el._t)});
    st.acc+=dt;if(st.acc>.15){st.acc=0;this.up(c)}}
});
}

{ /* --- Instruments moteur --- */
const IM={huile:'Pression d\'huile : tube de Bourdon',egt:'Température des gaz : thermocouple',carb:'Jauge à carburant : flotteur',tours:'Compte-tours : aimant et cloche'};
const arcG=(cx,cy,r,v,mn,mx,zones,step,labf,unit,title)=>{const a=x=>-120+clamp((x-mn)/(mx-mn),0,1)*240;let o=dial(cx,cy,r);for(const [z1,z2,col] of zones)o+=arc(cx,cy,r*.9,a(z1),a(z2),`stroke="${col}" stroke-width="${n1(r*.08)}"`);
  for(let x=mn;x<=mx+1e-6;x+=step){const [x1,y1]=pol(cx,cy,r*.98,a(x)),[x2,y2]=pol(cx,cy,r*.83,a(x)),t=labf(x);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="2"');if(t!==''&&r>=46){const [tx,ty]=pol(cx,cy,r*.64,a(x));o+=wtxt(tx,ty+5,t,Math.max(10,r*.14),'middle',600)}}
  return o+wtxt(cx,cy+r*.42,unit,Math.max(9,r*.12))+wtxt(cx,cy-r*.3,title,Math.max(9,r*.12),'middle',700)+needle(cx,cy,r*.84,a(v))};
const clipP=(P,a,b,cc)=>{const out=[],f=p=>a*p[0]+b*p[1]+cc;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],fp=f(p),fq=f(q);if(fp>=0)out.push(p);if(fp*fq<0){const u=fp/(fp-fq);out.push([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u])}}return out};
reg({id:'instmot',grp:'inst',o:80,tab:'Instruments moteur',title:'Les instruments moteur : comment ils mesurent',
  lead:'Pression d\'huile, température des gaz, quantité de carburant, régime : chaque mesure repose sur un principe physique simple. Choisis un instrument et fais varier la valeur mesurée.',
  ctl:[{k:'m',t:'s',l:'Instrument',v:'huile',o:Object.entries(IM)},{k:'p',l:'Pression d\'huile',min:0,max:115,v:70,u:'psi',when:S=>S.m==='huile'},{k:'te',l:'Température des gaz',min:20,max:900,st:10,v:650,u:'°C',when:S=>S.m==='egt'},
    {k:'q',l:'Carburant dans le réservoir',min:0,max:100,v:60,u:'%',when:S=>S.m==='carb'},{k:'tk',l:'Inclinaison du réservoir (virage, glissade)',min:-25,max:25,v:0,u:'°',when:S=>S.m==='carb'},{k:'rpm',l:'Régime moteur',min:0,max:2800,st:50,v:2300,u:'tr/min',when:S=>S.m==='tours'},{k:'lab',t:'c',l:'Afficher les noms des pièces',v:true}],
  stage:'<svg class="full"></svg>',
  ret:['Pression d\'huile : tube de Bourdon, un tube aplati et cintré qui se redresse quand la pression monte. À vérifier dans les 30 secondes après la mise en route (selon le manuel de vol).','EGT et CHT : thermocouple, deux métaux différents soudés qui produisent une petite tension selon la température. L\'EGT sert à régler le mélange.','Jauge à carburant : flotteur et résistance variable. Elle est peu précise, surtout en virage ou au sol en pente : on vérifie à vue avant le vol et on compte le carburant au temps de vol.','Compte-tours mécanique : un aimant entraîné par le moteur fait tourner une cloche en aluminium par courants de Foucault, retenue par un ressort.'],
  foot:'Dessins simplifiés ; plages colorées et limites d\'un avion école fictif. Les limites de ton avion sont dans son manuel de vol.',
  init(c){c.st.t=0;c.st.acc=0},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const Ly=lay(c),t=c.st.t||0;let g='',items=[],face='',note='',cls='',figs=[],fx=[];const {fx:cx,fy:cy,fr:r}=Ly;
    if(S.m==='huile'){const k=S.p/115,sw=260-16*k,R=108+8*k,a0=230,pts=[];for(let i=0;i<=60;i++)pts.push(pol(200,215,R,a0+sw*i/60));const tip=pts[60];
      const nsw=clamp(S.p/115,0,1)*240,m=mech(8+nsw/IG.K*.9,nsw*1.2);g=caseC('#eef1f3')+pipe('M117 425V300','#d99a2b')+`<rect x="103" y="282" width="30" height="24" rx="4" fill="#8a96a3" stroke="#59636d"/>`;
      g+=`<path d="${PL(pts)}" fill="none" stroke="#6e5530" stroke-width="19" stroke-linecap="round"/><path d="${PL(pts)}" fill="none" stroke="#d8b45a" stroke-width="14" stroke-linecap="round"/><path d="${PL(pts)}" fill="none" stroke="#d99a2b" stroke-width="${n1(2+4*k)}" stroke-linecap="round"/>`+C(tip[0],tip[1],9,'fill="#b08d57" stroke="#6e5530" stroke-width="2"');
      g+=L(tip[0],tip[1],m.A[0],m.A[1],'stroke="#59636d" stroke-width="4" stroke-linecap="round"')+m.s+T(126,415,'huile sous pression','font-size="13" font-weight="700" fill="#b45309"');
      items=[['tube de Bourdon',92,170,-1,140],['arrivée d\'huile',117,400,-1,400],['bout fermé du tube',tip[0],tip[1],1,300],['biellette',(tip[0]+m.A[0])/2,(tip[1]+m.A[1])/2,1,250],['secteur et pignon',190,180,1,120]];
      face=arcG(cx,cy,r,S.p,0,115,[[0,25,'#e0483e'],[60,90,'#3fae6a'],[113,115,'#e0483e']],5,x=>x%20===0?x:'','psi','HUILE');
      note=S.p<25?'Pression trop basse : risque de casse moteur. Au sol, on coupe le moteur ; en vol, on prépare un atterrissage.':S.p>90?'Pression au-dessus de l\'arc vert : à surveiller (huile froide, régulateur).':'Pression dans l\'arc vert.';cls=S.p<25?'bad':S.p>90?'warn':'ok';figs=[['Pression',fr(S.p),'psi',1],['Pression',fr(S.p*.0689,2),'bar']];fx=[['Principe','une pression interne tend à redresser un tube aplati et cintré','le bout libre se déplace, une biellette et un secteur denté font tourner l\'aiguille']]}
    else if(S.m==='egt'){const k=(S.te-20)/880,mv=.041*(S.te-20),glow=mixc('#6b4a3a','#ffb347',k);
      g=`<defs><linearGradient id="egp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8a6a5a"/><stop offset=".5" stop-color="#4a3328"/><stop offset="1" stop-color="#2c1d16"/></linearGradient></defs><rect x="-10" y="40" width="260" height="84" rx="10" fill="url(#egp)"/><rect x="-10" y="54" width="260" height="56" fill="${glow}" opacity="${n1(.35+.6*k)}"/>`;
      for(let i=0;i<5;i++){const x=((t*120+i*60)%280)-20;g+=`<path d="M${n1(x)} 82q10 -8 20 0t20 0" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>`}
      g+=`<rect x="140" y="60" width="10" height="120" rx="4" fill="#b9c2cb" stroke="#59636d"/>`+C(145,72,6.5,`fill="${mixc('#ffcc00','#ffffff',k)}" stroke="#8a6a00"`)+T(-6,34,'gaz d\'échappement','font-size="13" font-weight="700" fill="var(--ink)"');
      g+=`<path d="M142 180C142 240 170 250 238 270" fill="none" stroke="#c0392b" stroke-width="4.5"/><path d="M148 180C148 232 176 242 238 286" fill="none" stroke="#9aa4ae" stroke-width="4.5"/>`;
      g+=`<circle cx="300" cy="300" r="108" fill="#262c32"/><circle cx="300" cy="300" r="100" fill="#eef1f3" stroke="#6b7580" stroke-width="3"/>`+C(238,270,4,'fill="#c0392b"')+C(238,286,4,'fill="#9aa4ae"');
      g+=`<path d="M250 250h22a8 8 0 0 1 8 8v84a8 8 0 0 1 -8 8h-22z" fill="#c0392b"/><path d="M350 250h-22a8 8 0 0 0 -8 8v84a8 8 0 0 0 8 8h22z" fill="#2a63c4"/><path d="M250 250Q240 300 250 350L350 350Q360 300 350 250" fill="none" stroke="#59636d" stroke-width="10" opacity=".5"/>`+T(262,305,'N','text-anchor="middle" font-weight="800" fill="#fff"')+T(338,305,'S','text-anchor="middle" font-weight="800" fill="#fff"');
      const ca=-50+k*100;g+=C(300,300,16,'fill="#8a96a3" stroke="#59636d"')+`<g transform="rotate(${n1(ca)} 300 300)"><rect x="283" y="262" width="34" height="76" rx="4" fill="none" stroke="#b87333" stroke-width="7"/></g>`+needle(300,300,85,ca,'#2c333a',3);
      items=[['soudure chaude',145,72,-1,60],['deux métaux',150,215,-1,230],['soudure froide',238,278,-1,300],['aimant permanent',262,330,1,370],['bobine mobile',300,262,1,215]];
      face=arcG(cx,cy,r,S.te,0,900,[],50,x=>x%300===0?x:'','°C','EGT');note=`La soudure chaude produit environ ${fr(mv,1)} mV : le courant fait tourner la bobine entre les pôles de l'aimant, contre un ressort.`;figs=[['Température',fr(S.te),'°C',1],['Tension',fr(mv,1),'mV']];fx=[['Effet thermoélectrique','tension ≈ 41 µV par °C d\'écart (type K)',`${fr(S.te-20)} °C d'écart → ${fr(mv,1)} mV`]]}
    else if(S.m==='carb'){const tk=S.tk*DEG,cxT=170,cyT=170,Wd=280,Ht=170,rot=p=>{const dx=p[0]-cxT,dy=p[1]-cyT;return [cxT+dx*Math.cos(tk)-dy*Math.sin(tk),cyT+dx*Math.sin(tk)+dy*Math.cos(tk)]};
      const tank=[[cxT-Wd/2,cyT-Ht/2],[cxT+Wd/2,cyT-Ht/2],[cxT+Wd/2,cyT+Ht/2],[cxT-Wd/2,cyT+Ht/2]].map(rot),lev=cyT+(.5-S.q/100)*Ht*Math.cos(tk),fuel=clipP(tank,0,1,-lev);
      const pv=rot([cxT+Wd/2-30,cyT-Ht/2+18]),AL=150;let fy=clamp(lev-4,pv[1]-AL*.98,pv[1]+AL*.98);const fxp=pv[0]-Math.sqrt(Math.max(0,AL*AL-(fy-pv[1])**2)),arm=Math.atan2(fy-pv[1],pv[0]-fxp)/DEG,read=clamp(1-(AL*Math.sin((arm+S.tk)*DEG)+22)/Ht,0,1);
      g=`<path d="${PL(tank)}Z" fill="#eef2f5" stroke="#6b7580" stroke-width="7" stroke-linejoin="round"/>`+(fuel.length>2?`<path d="${PL(fuel)}Z" fill="#4a90d9" opacity=".85"/>`:'')+L(pv[0],pv[1],fxp,fy,'stroke="#59636d" stroke-width="4"')+`<rect x="${n1(fxp-26)}" y="${n1(fy-10)}" width="52" height="18" rx="8" fill="#d8c27a" stroke="#8a7432"/>`;
      const [rx,ry]=pv;let zz='';for(let i=0;i<=14;i++){const a=5+S.tk+i*7,[x,y]=pol(rx,ry,26+(i%2?4:-4),a);zz+=(i?'L':'M')+n1(x)+' '+n1(y)}g+=`<path d="${zz}" fill="none" stroke="#b87333" stroke-width="2.5"/>`+C(rx,ry,7,'fill="#2c333a"');const [wx,wy]=pol(rx,ry,30,90-arm);g+=L(rx,ry,wx,wy,'stroke="#e0483e" stroke-width="3.5" stroke-linecap="round"');
      g+=`<path d="M${n1(rx)} ${n1(ry)}C${n1(rx+60)} ${n1(ry-60)} 330 300 300 360" fill="none" stroke="#c0392b" stroke-width="3"/><rect x="240" y="360" width="120" height="56" rx="8" fill="#2c333a"/>`+T(300,393,'vers la jauge','text-anchor="middle" font-size="13" font-weight="700" fill="#fff"')+`<rect x="40" y="370" width="60" height="34" rx="4" fill="#59636d"/><rect x="48" y="363" width="10" height="7" fill="#59636d"/><rect x="82" y="363" width="10" height="7" fill="#59636d"/>`+T(70,392,'batterie','text-anchor="middle" font-size="11" font-weight="700" fill="#fff"')+L(100,387,240,387,'stroke="#c0392b" stroke-width="3"');
      items=[['réservoir',tank[0][0]+20,tank[0][1]+10,-1,60],['flotteur',fxp-26,fy,-1,lev-10],['bras',(pv[0]+fxp)/2,(pv[1]+fy)/2,1,90],['résistance variable',rx+26,ry,1,140]];
      face=arcG(cx,cy,r,read*4,0,4,[[0,.35,'#e0483e']],1,x=>['V','¼','½','¾','P'][Math.round(x)],'','CARBURANT');const err=Math.round(read*100-S.q);
      note=Math.abs(S.tk)>3?`Réservoir incliné : l'essence se déplace, le flotteur ment. La jauge lit environ ${fr(read*100)} % pour ${S.q} % réels (${sg(err)} %).`:'Le flotteur suit la surface de l\'essence et déplace le curseur sur la résistance : le courant varie, l\'aiguille aussi.';cls=Math.abs(err)>8?'warn':'';figs=[['Carburant réel',fr(S.q),'%'],['Lecture',fr(read*100),'%',1],['Écart',sg(err),'%']];fx=[['Prudence','jauge = indication approximative','vérification à vue avant le vol, et carburant compté au temps de vol']]}
    else{const k=S.rpm/3000,sp=S.rpm/2800,ph=(t*sp*6)%1;g=`<rect x="120" y="120" width="250" height="260" rx="40" fill="#262c32"/><rect x="130" y="130" width="230" height="240" rx="32" fill="#eef1f3" stroke="#6b7580" stroke-width="3"/><rect x="366" y="140" width="10" height="220" rx="3" fill="#0e1419"/>`;
      let cb='';for(let i=0;i<=40;i++){const x=i*3.2,y=250+Math.sin(i*1.2+t*sp*30)*2;cb+=(i?'L':'M')+n1(x)+' '+n1(y)}g+=`<path d="M0 250H128" stroke="#2c333a" stroke-width="16"/><path d="${cb}" fill="none" stroke="#b9c2cb" stroke-width="4"/>`+T(4,228,'câble entraîné par le moteur','font-size="12" font-weight="700" fill="var(--ink)"');
      g+=L(128,250,215,250,'stroke="#59636d" stroke-width="8"');const up=Math.cos(ph*Math.PI*2)>0;g+=`<rect x="200" y="205" width="44" height="45" fill="${up?'#c0392b':'#2a63c4'}"/><rect x="200" y="250" width="44" height="45" fill="${up?'#2a63c4':'#c0392b'}"/>`+T(222,232,up?'N':'S','text-anchor="middle" font-weight="800" fill="#fff"')+T(222,278,up?'S':'N','text-anchor="middle" font-weight="800" fill="#fff"');
      g+=`<path d="M190 190H268V310H190" fill="none" stroke="#b9c2cb" stroke-width="9"/>`+L(268,250,366,250,'stroke="#59636d" stroke-width="6"');const ca=k*.9;
      const my=250-Math.sin(ca*2.2)*55;g+=L(190,my,268,my,'stroke="#ff5a1f" stroke-width="3"');if(S.rpm>100)for(let i=0;i<3;i++){const y=200+i*40;g+=`<path d="M276 ${y}a8 8 0 1 1 0 16" fill="none" stroke="#e8742c" stroke-width="2" opacity=".8"/>`}
      let zs='';for(let i=0;i<=10;i++)zs+=(i?'L':'M')+n1(300+i*5)+' '+n1(250+(i%2?-14:14)*(i&&i<10?1:0));g+=`<path d="${zs}" fill="none" stroke="#3d6fa8" stroke-width="2"/>`;
      items=[['câble souple',60,250,-1,300],['aimant tournant',222,230,-1,170],['cloche en aluminium',229,190,1,150],['ressort de rappel',325,250,1,220],['axe de l\'aiguille',366,250,1,300]];
      face=tachG(cx,cy,r,S.rpm);note='L\'aimant qui tourne crée des courants de Foucault dans la cloche : elle est entraînée d\'autant plus fort que le régime est élevé, et le ressort la retient. Aucun contact mécanique entre les deux.';figs=[['Régime',fr(S.rpm),'tr/min',1]];fx=[['Principe','couple d\'entraînement ∝ régime ; ressort de rappel','angle de l\'aiguille proportionnel au régime']]}
    let o=grp(Ly,g);const cs=callouts(S.lab?items:[],Ly.M,Ly.big,Ly.L,Ly.R);o+=cs.o+face+T(cx,cy+r+34,IM[S.m].split(' : ')[0],'text-anchor="middle" font-weight="700" class="halo"');svgOut(c,o);legOut(c,cs.leg);c.note(note,cls);c.figs(figs);c.fx(fx)},
  tick(c,dt){if(RM)return;c.st.t=(c.st.t||0)+dt;c.st.acc+=dt;if(c.st.acc>.05&&(c.S.m==='egt'||c.S.m==='tours')){c.st.acc=0;this.up(c)}}
});
}
