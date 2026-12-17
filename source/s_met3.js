/* ===== Météo : les nuages, la perturbation, les cartes TEMSI et WINTEM ===== */
const barb=(x,y,dir,spd,len=60,col='var(--ink)',sw=2.5)=>{let o='';const [ex,ey]=pol(x,y,len,dir);o+=C(x,y,4,`fill="none" stroke="${col}" stroke-width="2"`);if(spd<3)return C(x,y,8,`fill="none" stroke="${col}" stroke-width="2"`)+o;o+=L(x,y,ex,ey,`stroke="${col}" stroke-width="${sw}" stroke-linecap="round"`);
  let s=Math.round(spd/5)*5,pos=len;const st=len*.14,bl=len*.38,put=(d,k)=>{const [px,py]=pol(x,y,d,dir),[ox,oy]=pol(px,py,bl*k,dir+70);return [px,py,ox,oy]};
  while(s>=50){const [px,py,ox,oy]=put(pos,1),[qx,qy]=pol(x,y,pos-st*1.3,dir);o+=`<path d="M${n1(px)} ${n1(py)}L${n1(ox)} ${n1(oy)}L${n1(qx)} ${n1(qy)}Z" fill="${col}"/>`;pos-=st*1.6;s-=50}
  while(s>=10){const [px,py,ox,oy]=put(pos,1);o+=L(px,py,ox,oy,`stroke="${col}" stroke-width="${sw}" stroke-linecap="round"`);pos-=st;s-=10}
  if(s>=5){if(pos===len)pos-=st;const [px,py,ox,oy]=put(pos,.5);o+=L(px,py,ox,oy,`stroke="${col}" stroke-width="${sw}" stroke-linecap="round"`)}return o};
const frontL=(pts,type,sz=9)=>{const col={froid:'#1f6fd1',chaud:'#d62f2f',occ:'#7c3aed'}[type];let o=`<path d="${PL(pts)}" fill="none" stroke="${col}" stroke-width="3"/>`;let acc=0,k=0;
  for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],d=Math.hypot(x1-x0,y1-y0);if(!d)continue;const ux=(x1-x0)/d,uy=(y1-y0)/d,nx=uy,ny=-ux;let p=acc?sz*2.6-acc:sz;while(p<d){const cx=x0+ux*p,cy=y0+uy*p,kind=type==='occ'?(k%2?'chaud':'froid'):type;
      if(kind==='froid')o+=`<path d="M${n1(cx-ux*sz*.8)} ${n1(cy-uy*sz*.8)}L${n1(cx+nx*sz*1.2)} ${n1(cy+ny*sz*1.2)}L${n1(cx+ux*sz*.8)} ${n1(cy+uy*sz*.8)}Z" fill="${col}"/>`;
      else o+=`<path d="M${n1(cx-ux*sz*.8)} ${n1(cy-uy*sz*.8)}A${n1(sz*.8)} ${n1(sz*.8)} 0 0 1 ${n1(cx+ux*sz*.8)} ${n1(cy+uy*sz*.8)}Z" fill="${col}" transform="rotate(0)"/>`;
      k++;p+=sz*2.6}acc=(p-d)>0?sz*2.6-(p-d):0}return o};

{ /* --- Les dix genres de nuages --- */
const GEN=[['Ci','Cirrus','sup','filaments blancs et soyeux, faits de cristaux de glace','aucune','beau temps sur le moment, mais ils précèdent souvent une perturbation'],
  ['Cc','Cirrocumulus','sup','petits flocons blancs alignés, « ciel pommelé »','aucune','sans danger pour l\'avion léger'],
  ['Cs','Cirrostratus','sup','voile laiteux qui dessine un halo autour du soleil','aucune','annonce souvent l\'arrivée d\'un front chaud'],
  ['Ac','Altocumulus','moy','bancs de galets ou de rouleaux blancs et gris','rare','des Ac en forme de tourelles le matin annoncent des orages l\'après-midi'],
  ['As','Altostratus','moy','nappe grise ; le soleil paraît comme à travers un verre dépoli','pluie faible possible','le plafond va baisser : la perturbation approche'],
  ['Ns','Nimbostratus','moy','couche sombre, épaisse, à base basse, aux contours flous','pluie ou neige continue','plafond bas, visibilité réduite, givrage : conditions incompatibles avec le vol VFR'],
  ['Sc','Stratocumulus','inf','couche de gros rouleaux gris ou blanchâtres','bruine faible, rarement','plafond parfois bas, givrage possible en hiver'],
  ['St','Stratus','inf','couche grise uniforme, très basse, parfois posée sur le relief','bruine','plafond et visibilité très faibles : relief masqué, grand danger en VFR'],
  ['Cu','Cumulus','dev','nuages en chou-fleur à base plate, bien séparés','averses s\'ils grossissent','turbulence sous la base et dans le nuage'],
  ['Cb','Cumulonimbus','dev','tour immense coiffée d\'une enclume, du bas jusqu\'au sommet de la troposphère','averses violentes, grêle','orage : turbulence extrême, givrage, foudre, cisaillement de vent. On le contourne largement']];
const ET={sup:'étage supérieur',moy:'étage moyen',inf:'étage inférieur',dev:'développement vertical'};
0&&reg({id:'nuages',grp:'meteo',o:5,tab:'Les nuages',title:'Les nuages : dix genres, trois étages',
  lead:'Un nuage naît quand de l\'air humide se refroidit jusqu\'à saturation. Sa forme dit comment : en couche (air stable, refroidi doucement) ou en tour (air instable, qui monte tout seul). Sa hauteur donne son étage.',
  ctl:[{k:'m',t:'s',l:'Thème',v:'gen',o:[['gen','Les dix genres'],['form','Comment se forment les nuages']]},{k:'g',t:'s',l:'Genre',v:'Cu',o:GEN.map(g=>[g[0],`${g[1]} (${g[0]})`]),when:S=>S.m==='gen'},
    {t:'b',b:[['Genre suivant',c=>{const i=GEN.findIndex(g=>g[0]===c.S.g);c.S.g=GEN[(i+1)%GEN.length][0];c.sync()}]],when:S=>S.m==='gen'}],
  stage:'<svg class="full"></svg>',
  ret:['Étage supérieur (glace) : cirrus, cirrocumulus, cirrostratus. Étage moyen : altocumulus, altostratus (le nimbostratus déborde souvent sur l\'étage inférieur). Étage inférieur : stratocumulus, stratus.','Cumulus et cumulonimbus se développent verticalement, de la base basse jusqu\'à très haut pour le Cb.','Nuages en couche (stratiformes) : air stable. Nuages en tour (cumuliformes) : air instable, turbulence.','Refroidissement par soulèvement (convection, relief, front), par contact avec un sol froid (brouillard, stratus) ou par mélange de deux masses d\'air.','Base d\'un cumulus ≈ (température − point de rosée) × 400 ft.'],
  foot:'Hauteurs typiques des latitudes moyennes ; les limites d\'étages varient avec la latitude et la saison.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;let o='';
    if(S.m==='gen'){const top=h*.05,bot=h*.95,Y=km=>bot-km/12.5*(bot-top),X=f=>w*(.06+f*.88),sel=S.g;
      o+=`<defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7fc6"/><stop offset="1" stop-color="#bcdaf2"/></linearGradient></defs><rect width="${w}" height="${n1(bot)}" fill="url(#nsky)"/><rect y="${n1(bot)}" width="${w}" height="${n1(h-bot)}" fill="url(#g-grass)"/>`;
      for(const [km,t] of [[2,'≈ 2 km (6 500 ft)'],[6,'≈ 6 km (20 000 ft)']])o+=L(0,Y(km),w,Y(km),'stroke="#fff" stroke-dasharray="6 6" opacity=".7"')+T(w-8,Y(km)-6,t,'text-anchor="end" fill="#fff" font-size="12.5"');
      for(const [a,b,t] of [[6,12.5,'étage supérieur'],[2,6,'étage moyen'],[0,2,'étage inférieur']]){const ym=(Y(a)+Y(b))/2;o+=`<text x="16" y="${n1(ym)}" transform="rotate(-90 16 ${n1(ym)})" text-anchor="middle" font-weight="700" font-size="13" fill="#fff" stroke="#1d2f40" stroke-width="2.5" paint-order="stroke">${t}</text>`}
      const P={Ci:[.14,10.6],Cc:[.4,8.6],Cs:[.62,9.6],Ac:[.16,4.4],As:[.42,5.6],Ns:[.68,2.9],Sc:[.45,1.35],St:[.25,.45],Cu:[.07,1.7],Cb:[.9,5.5]},sw=w*.88;
      const draw={Ci:(x,y)=>{let s='';for(let i=0;i<5;i++)s+=`<path d="M${n1(x-sw*.07+i*sw*.025)} ${n1(y+i*4)}q${n1(sw*.03)} ${n1(-14)} ${n1(sw*.07)} ${n1(-10)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>`;return s},
        Cc:(x,y)=>{let s='';for(let r=0;r<3;r++)for(let i=0;i<9;i++)s+=C(x-sw*.06+i*sw*.015+r*4,y-8+r*7,3.2,'fill="#fff" opacity=".9"');return s},
        Cs:(x,y)=>`<rect x="${n1(x-sw*.1)}" y="${n1(y-9)}" width="${n1(sw*.2)}" height="18" rx="9" fill="#fff" opacity=".45"/>`+C(x+sw*.05,y,7,'fill="#fff6c7"')+C(x+sw*.05,y,20,'fill="none" stroke="#fff" stroke-width="2" opacity=".8"'),
        Ac:(x,y)=>{let s='';for(let i=0;i<4;i++)s+=cloud(x-sw*.06+i*sw*.04,y+(i%2)*6,sw*.035,16,'#f4f6f8','#b9c4ce');return s},
        As:(x,y)=>`<rect x="${n1(x-sw*.1)}" y="${n1(y-12)}" width="${n1(sw*.2)}" height="24" rx="6" fill="#aab6c2"/>`+C(x-sw*.04,y,8,'fill="#fff" opacity=".55"'),
        Ns:(x,y)=>{let s=`<rect x="${n1(x-sw*.075)}" y="${n1(Y(4.2))}" width="${n1(sw*.15)}" height="${n1(Y(.8)-Y(4.2))}" rx="8" fill="url(#g-cv2)"/>`+cloud(x,(Y(5.1)+Y(3.6))/2,sw*.17,Y(3.6)-Y(5.1),'#8d98a3');for(let i=0;i<9;i++)s+=L(x-sw*.06+i*sw*.015,Y(.8),x-sw*.065+i*sw*.015,bot,'stroke="#7fa7cf" stroke-width="1.5"');return s},
        Sc:(x,y)=>{let s='';for(let i=0;i<5;i++)s+=cloud(x-sw*.08+i*sw*.04,y,sw*.045,22,'#d3d9df','#9aa6b2');return s},
        St:(x,y)=>`<rect x="${n1(x-sw*.08)}" y="${n1(y-8)}" width="${n1(sw*.16)}" height="16" fill="#b4bcc5"/>`,
        Cu:(x,y)=>cloud(x,y,sw*.08,Y(1)-Y(2.6),'#fff','#a9b6c3'),
        Cb:(x,y)=>`<path d="M${n1(x-sw*.03)} ${n1(Y(9.8))}C${n1(x-sw*.08)} ${n1(Y(10.2))} ${n1(x-sw*.11)} ${n1(Y(10.9))} ${n1(x-sw*.12)} ${n1(Y(11.3))}H${n1(x+sw*.07)}C${n1(x+sw*.06)} ${n1(Y(10.9))} ${n1(x+sw*.045)} ${n1(Y(10.2))} ${n1(x+sw*.03)} ${n1(Y(9.8))}Z" fill="#eef1f4" stroke="#a9b6c3"/>`+cloud(x,Y(7.4),sw*.075,Y(5.2)-Y(10),'#f4f6f8','#a9b6c3')+cloud(x,Y(3.3),sw*.1,Y(1)-Y(5.6),'#e9edf1','#a9b6c3')+`<rect x="${n1(x-sw*.045)}" y="${n1(Y(1.5))}" width="${n1(sw*.09)}" height="${n1(Y(1)-Y(1.5))}" fill="#59636d"/>`+[0,1,2,3,4].map(i=>L(x-sw*.04+i*sw*.02,Y(1),x-sw*.045+i*sw*.02,bot,'stroke="#7fa7cf" stroke-width="2"')).join('')};
      for(const g of GEN){const [f,km]=P[g[0]],x=X(f),y=Y(km),on=g[0]===sel;o+=`<g opacity="${on?1:.55}">${draw[g[0]](x,y)}</g>`;const ly=g[0]==='Cb'?Y(11.6):g[0]==='Ns'?Y(5.3):g[0]==='Cu'?Y(2.9):y-18;o+=T(x,ly,g[0],`text-anchor="middle" font-weight="800" font-size="${on?18:14}" fill="${on?'#ffcc00':'#fff'}" stroke="#1d2f40" stroke-width="${on?3:2}" paint-order="stroke"`)}
      svgOut(c,o);const g=GEN.find(x=>x[0]===sel);c.note(`<b>${g[1]} (${g[0]})</b> : ${g[3]}.<br><b>Étage</b> : ${ET[g[2]]}. <b>Précipitations</b> : ${g[4]}.<br><b>Pour le pilote</b> : ${g[5]}.`,g[0]==='Cb'||g[0]==='Ns'||g[0]==='St'?'warn':'');c.figs([]);c.fx([])}
    else{const pw=w/3,ph=h;const pan=[['Soulèvement','L\'air monte (convection, relief, front) et se détend : il se refroidit de 3 °C par 1000 ft jusqu\'à saturation.'],['Contact avec un sol froid','La nuit, le sol se refroidit et refroidit l\'air au-dessus : brouillard et stratus.'],['Mélange','Deux masses d\'air de températures différentes se mélangent et saturent.']];
      pan.forEach(([t,d],i)=>{const x0=i*pw,cx=x0+pw/2;o+=`<rect x="${n1(x0+6)}" y="6" width="${n1(pw-12)}" height="${n1(ph-12)}" rx="12" fill="${['#e3eef8','#e8e6f4','#e6f2ea'][i]}"/>`+T(cx,34,t,'text-anchor="middle" font-weight="700" font-size="17" fill="#1d2f40"');
        if(i===0){o+=`<path d="M${n1(x0+20)} ${n1(ph*.86)}L${n1(cx)} ${n1(ph*.5)}L${n1(x0+pw-20)} ${n1(ph*.86)}Z" fill="#8a7357"/>`+cloud(cx,ph*.42,pw*.35,ph*.1)+arr(x0+pw*.18,ph*.8,x0+pw*.36,ph*.56,'#1f6fd1',3,10)}
        else if(i===1){o+=`<rect x="${n1(x0+12)}" y="${n1(ph*.84)}" width="${n1(pw-24)}" height="${n1(ph*.1)}" fill="#55704a"/><rect x="${n1(x0+12)}" y="${n1(ph*.66)}" width="${n1(pw-24)}" height="${n1(ph*.18)}" fill="#d5dbe1" opacity=".85"/>`+C(x0+pw*.8,ph*.2,14,'fill="#f6f1d0"')+arr(cx,ph*.55,cx,ph*.7,'#7c3aed',3,10)}
        else{o+=arr(x0+pw*.15,ph*.5,cx-10,ph*.5,'#d62f2f',3,10)+arr(x0+pw*.85,ph*.5,cx+10,ph*.5,'#1f6fd1',3,10)+cloud(cx,ph*.5,pw*.25,ph*.08)}
        const words=d.split(' ');let line='',ly=ph*.9-48,out='';const mx=Math.floor((pw-30)/7.5);for(const wd of words){if((line+' '+wd).length>mx){out+=T(cx,ly,line.trim(),'text-anchor="middle" font-size="13" fill="#1d2f40"');ly+=17;line=wd}else line+=' '+wd}out+=T(cx,ly,line.trim(),'text-anchor="middle" font-size="13" fill="#1d2f40"');o+=out.replace(/y="([\d.]+)"/g,(m,v)=>`y="${n1(+v-ph*.62)}"`)});
      svgOut(c,o);c.note('Air stable : nuages en couches, peu de turbulence, mais plafonds bas et visibilité médiocre. Air instable : cumulus, averses, turbulence, mais bonne visibilité entre les nuages.','');c.figs([]);c.fx([['Base des cumulus','base (ft) ≈ (T − Td) × 400','ex. 25 °C et 15 °C → 4000 ft']])}}
});
}

{ /* --- La perturbation : passage d'un système complet --- */
const ZN=[['avant','Avant la perturbation','beau temps, quelques cirrus','normale, commence à baisser','sud-est faible','fraîche','bonne'],
  ['tete','Tête : cirrus puis cirrostratus','voile de plus en plus épais, halo autour du soleil','en baisse','sud, se renforce','fraîche','bonne'],
  ['as','Altostratus','nappe grise, le plafond baisse','en baisse','sud','se radoucit','moyenne'],
  ['corps','Corps : nimbostratus','pluie continue, plafond bas','en forte baisse','sud à sud-ouest, fort','se radoucit','mauvaise'],
  ['chaud','Secteur chaud','stratus, bruine, brumes','stable','sud-ouest','douce et humide','médiocre'],
  ['ff','Front froid : cumulonimbus','averses violentes, grains, orages possibles','minimale puis remonte brusquement','rafales, tourne au nord-ouest','chute brutalement','très variable'],
  ['traine','Traîne','cumulus et averses isolées, éclaircies','en hausse','nord-ouest, frais','froide','excellente hors averses']];
0&&reg({id:'perturb',grp:'meteo',o:45,tab:'La perturbation',title:'Une perturbation passe sur l\'aérodrome',
  lead:'Une dépression des latitudes moyennes entraîne un front chaud puis un front froid. En la faisant défiler au-dessus de l\'aérodrome, on retrouve toujours la même succession de ciels.',
  ctl:[{k:'t',l:'Temps écoulé',min:0,max:100,v:20,f:v=>`${fr(v*.72)} h`},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['Ordre de passage : tête (cirrus, cirrostratus), corps (altostratus puis nimbostratus et pluie continue), secteur chaud (stratus, bruine), front froid (cumulonimbus, averses), traîne (cumulus, averses, très bonne visibilité).','La pression baisse à l\'approche, se stabilise dans le secteur chaud, puis remonte après le front froid.','Le vent tourne vers la droite (sud, sud-ouest, puis nord-ouest) au passage des fronts, dans l\'hémisphère nord.','Front chaud : pente douce, nuages en couches sur des centaines de km. Front froid : pente forte, activité concentrée et violente.','Au Maroc, les perturbations atlantiques touchent surtout le nord et l\'ouest du pays en saison fraîche.'],
  foot:'Schéma idéalisé d\'une perturbation de l\'hémisphère nord.',
  init(c){c.st.play=false},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const mh=h*.58,pk=w/2600,Ox=w*.5,Oy=mh*.72,Ly=mh*.18,Lx=Ox+pk*(-1300+22*S.t);let o=`<rect width="${w}" height="${n1(mh)}" fill="#eef3e6"/>`;
    const wf=[],cf=[];for(let s=0;s<=1;s+=.05){wf.push([Lx+pk*(700*s+80*s*s),Ly+(Oy-Ly)*1.3*s]);cf.push([Lx+pk*(100*s-250*s*s),Ly+(Oy-Ly)*1.5*s])}
    const s0=1/1.3,s1=1/1.5,xw=Lx+pk*(700*s0+80*s0*s0),xc=Lx+pk*(100*s1-250*s1*s1),aW=(xw-Ox)/pk,aC=(xc-Ox)/pk;
    o+=`<path d="${PL(wf)}L${PL(cf.slice().reverse()).slice(1)}Z" fill="#f8d9c4" opacity=".7"/>`+frontL(wf,'chaud',8)+frontL(cf,'froid',8);
    for(let r=1;r<=4;r++)o+=`<ellipse cx="${n1(Lx)}" cy="${n1(Ly)}" rx="${n1(r*w*.07)}" ry="${n1(r*mh*.09)}" fill="none" stroke="#8a96a3" stroke-width="1.2"/>`;
    o+=T(Lx,Ly+8,'D','text-anchor="middle" font-size="24" font-weight="800" fill="#d62f2f"')+arr(Lx+20,Ly-28,Lx+70,Ly-28,'#59636d',2.5,9)+T(Lx+74,Ly-24,'déplacement','font-size="12" fill="#59636d"');
    o+=C(Ox,Oy,7,'fill="#ff5a1f" stroke="#fff" stroke-width="2"')+T(Ox+10,Oy+20,'ton aérodrome','font-weight="700" fill="#1d2f40"')+T((xw+xc)/2,Oy+40,'secteur chaud','text-anchor="middle" font-size="12.5" fill="#9a4b1f"');
    // coupe verticale
    const cy0=mh+8,ch=h-cy0-8,gy=cy0+ch*.92,Yk=km=>gy-km/9*(ch*.85);o+=`<rect y="${n1(cy0)}" width="${w}" height="${n1(ch)}" fill="#dfeaf5"/><rect y="${n1(gy)}" width="${w}" height="${n1(h-gy)}" fill="url(#g-grass)"/>`;
    o+=`<path d="M${n1(xw)} ${n1(gy)}L${n1(xw+pk*1100)} ${n1(Yk(8.5))}L${n1(xw+pk*1100)} ${n1(Yk(7.8))}L${n1(xw+pk*400)} ${n1(Yk(4))}L${n1(xw+pk*120)} ${n1(Yk(.9))}L${n1(xw-pk*40)} ${n1(Yk(.9))}Z" fill="#c4ccd4"/>`;
    o+=`<path d="M${n1(xw+pk*150)} ${n1(Yk(.9))}L${n1(xw+pk*450)} ${n1(Yk(4))}L${n1(xw+pk*80)} ${n1(Yk(4))}L${n1(xw-pk*20)} ${n1(Yk(.6))}Z" fill="#7d8894"/>`;for(let i=0;i<7;i++){const x=xw-pk*10+i*pk*28;o+=L(x,Yk(.7),x-4,gy,'stroke="#5b8fc7" stroke-width="1.5"')}
    o+=`<rect x="${n1(xc+pk*20)}" y="${n1(Yk(.6))}" width="${n1(xw-xc-pk*60)}" height="${n1(Yk(.3)-Yk(.6))}" fill="#b4bcc5"/>`;
    o+=`<path d="M${n1(xc-pk*30)} ${n1(Yk(7.6))}L${n1(xc-pk*60)} ${n1(Yk(8.3))}H${n1(xc+pk*150)}L${n1(xc+pk*40)} ${n1(Yk(7.6))}Z" fill="#eef1f4" stroke="#a9b6c3"/>`+cloud(xc,Yk(5.5),pk*110,Yk(3.6)-Yk(7.8),'#f4f6f8','#a9b6c3')+cloud(xc,Yk(2.4),pk*140,Yk(.8)-Yk(4.2),'#e3e8ed','#a9b6c3')+[0,1,2,3].map(i=>L(xc-pk*40+i*pk*25,Yk(.9),xc-pk*44+i*pk*25,gy,'stroke="#5b8fc7" stroke-width="2"')).join('');
    for(let i=0;i<4;i++)o+=cloud(xc-pk*(250+i*280),Yk(1.6),pk*110,Yk(.8)-Yk(2.6),'#fff','#a9b6c3');
    o+=L(xw,gy,xw+pk*900,Yk(7),'stroke="#d62f2f" stroke-width="2.5" stroke-dasharray="7 5"')+L(xc,gy,xc-pk*120,Yk(8),'stroke="#1f6fd1" stroke-width="2.5" stroke-dasharray="7 5"')+L(Ox,gy,Ox,cy0+4,'stroke="#ff5a1f" stroke-width="2"')+T(8,cy0+18,'Coupe ouest – est à la latitude de l\'aérodrome','font-size="12.5" font-weight="700" fill="#1d2f40"');
    const z=aW<-1100?0:aW<-650?1:aW<-300?2:aW<0?3:aC<-60?4:aC<70?5:6,Z=ZN[z];
    svgOut(c,o);c.note(`<b>${Z[1]}</b> : ${Z[2]}.`,z===3||z===5?'warn':z===6?'ok':'');c.figs([]);c.extra(`<div style="font-size:15px;line-height:1.5">${[['Pression',Z[3]],['Vent',Z[4]],['Température',Z[5]],['Visibilité',Z[6]]].map(([a,b])=>`<div><b>${a}</b> : ${b}</div>`).join('')}</div>`);c.fx([])},
  tick(c,dt){if(advance(c,dt,1e9)){c.S.t=c.S.t+dt*4;if(c.S.t>100)c.S.t=0;c.sync();this.up(c)}}
});
}

{ /* --- Cartes TEMSI et vents en altitude (WINTEM) --- */
const ZT={A:['Zone A','BKN SC 020/050, pluie et bruine, visibilité 3000 m','Plafond fragmenté de stratocumulus entre 2000 et 5000 ft, pluie et bruine, visibilité 3 km : marginal pour le VFR.'],
  B:['Zone B','ISOL EMBD CB 030/XXX, TURB et ICE MOD','Cumulonimbus isolés, noyés dans la masse nuageuse, base 3000 ft, sommet au-dessus de la carte ; turbulence et givrage modérés. À éviter.'],
  C:['Zone C','FEW CU 040/080','Quelques cumulus entre 4000 et 8000 ft : beau temps.'],
  D:['Zone D','OVC ST 005/015, brume 1500 m','Couvert de stratus très bas (500 ft) et visibilité 1500 m : impossible en VFR.']};
const SYM=[['froid','front froid'],['chaud','front chaud'],['occ','front occlus'],['tur','turbulence modérée'],['ice','givrage modéré'],['ts','orage'],['zero','isotherme 0 °C (centaines de ft)']];
const symG=(k,x,y,s=1)=>({tur:`<path d="M${x-10*s} ${y+6*s}L${x} ${y-6*s}L${x+10*s} ${y+6*s}" fill="none" stroke="#d62f2f" stroke-width="2.5"/>`,
  ice:`<path d="M${x-10*s} ${y-6*s}Q${x} ${y+14*s} ${x+10*s} ${y-6*s}" fill="none" stroke="#1f6fd1" stroke-width="2.5"/>`+L(x-3*s,y-4*s,x-3*s,y+5*s,'stroke="#1f6fd1" stroke-width="2.5"')+L(x+3*s,y-4*s,x+3*s,y+5*s,'stroke="#1f6fd1" stroke-width="2.5"'),
  ts:`<path d="M${x-9*s} ${y+9*s}V${y-9*s}H${x+8*s}M${x+1*s} ${y-9*s}L${x-2*s} ${y}L${x+5*s} ${y}L${x+1*s} ${y+10*s}" fill="none" stroke="#7c3aed" stroke-width="2.5"/>`,
  zero:`<rect x="${x-17*s}" y="${y-10*s}" width="${34*s}" height="${20*s}" rx="3" fill="#fff" stroke="#1d2f40"/><text x="${x}" y="${y+5*s}" text-anchor="middle" font-size="${12*s}" font-weight="700" fill="#1d2f40">0°:090</text>`})[k]||'';
const scal=(pts)=>{let d='';for(let i=0;i<pts.length;i++){const [x0,y0]=pts[i],[x1,y1]=pts[(i+1)%pts.length],mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=dy/l,ny=-dx/l,n=Math.max(1,Math.round(l/22));for(let k=0;k<n;k++){const ax=x0+dx*k/n,ay=y0+dy*k/n,bx=x0+dx*(k+1)/n,by=y0+dy*(k+1)/n,cx=(ax+bx)/2+nx*7,cy=(ay+by)/2+ny*7;d+=(i||k?'':`M${n1(ax)} ${n1(ay)}`)+`Q${n1(cx)} ${n1(cy)} ${n1(bx)} ${n1(by)}`}}return d+'Z'};
reg({id:'temsi',grp:'meteo',o:70,tab:'Cartes TEMSI et vents',title:'Lire une carte TEMSI et les vents en altitude',
  lead:'La carte TEMSI montre le temps significatif prévu : fronts, zones nuageuses, orages, turbulence, givrage, isotherme 0 °C. La carte des vents (WINTEM) donne vent et température par niveau, sous forme de barbules.',
  ctl:[{k:'m',t:'s',l:'Carte',v:'temsi',o:[['temsi','TEMSI (temps significatif)'],['barb','Barbules de vent']]},{k:'z',t:'s',l:'Zone à décoder',v:'B',o:Object.entries(ZT).map(([k,v])=>[k,v[0]]),when:S=>S.m==='temsi'},
    {k:'dir',l:'Direction d\'où vient le vent',min:0,max:350,st:10,v:270,u:'°',when:S=>S.m==='barb'},{k:'spd',l:'Force du vent',min:0,max:120,st:5,v:35,u:'kt',when:S=>S.m==='barb'},{k:'tp',l:'Température au niveau',min:-40,max:20,v:-5,u:'°C',when:S=>S.m==='barb'}],
  stage:'<svg class="full"></svg>',
  ret:['Sur une TEMSI, chaque zone festonnée est décrite : nébulosité, genre, base/sommet en centaines de ft (020/050 = 2000 à 5000 ft), phénomènes.','Les triangles ou demi-cercles d\'un front sont dessinés du côté vers lequel il avance.','ISOL = isolé, OCNL = occasionnel, FRQ = fréquent ; EMBD = noyé dans la masse nuageuse ; XXX = sommet au-dessus du haut de la carte.','Barbule : la hampe pointe vers l\'endroit d\'où vient le vent. Demi-barbe = 5 kt, barbe = 10 kt, fanion = 50 kt.','Sur les cartes de vent, les températures sont négatives sauf signe +, et le vent est donné par rapport au nord vrai.','Au Maroc, les produits de prévision aéronautique sont fournis par la Direction Générale de la Météorologie : vérifie leur forme exacte et leur disponibilité avant le vol.'],
  foot:'Carte d\'entraînement fictive, symboles simplifiés inspirés de la convention OACI. Ce n\'est pas une prévision réelle.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;let o='';
    if(S.m==='temsi'){const wide=w>=640,mw=wide?w*.66:w,mh=wide?h:h*.62,X=u=>u*mw,Y=v=>v*mh;o+=`<rect width="${n1(mw)}" height="${n1(mh)}" fill="#f6f3ea"/><path d="M${n1(X(.55))} 0C${n1(X(.5))} ${n1(Y(.2))} ${n1(X(.62))} ${n1(Y(.35))} ${n1(X(.5))} ${n1(Y(.55))}C${n1(X(.42))} ${n1(Y(.7))} ${n1(X(.3))} ${n1(Y(.85))} ${n1(X(.18))} ${n1(mh)}H${n1(mw)}V0Z" fill="#e6dcc3" stroke="#a89a78"/>`;
      o+=T(X(.25),Y(.3),'océan','text-anchor="middle" font-style="italic" fill="#7d9ab3"')+T(X(.8),Y(.12),'terre','text-anchor="middle" font-style="italic" fill="#a08a5a"');
      const ZP={A:[[.36,.06],[.62,.1],[.72,.34],[.52,.42],[.4,.28]],B:[[.14,.3],[.33,.27],[.36,.5],[.25,.72],[.07,.62]],C:[[.66,.55],[.92,.52],[.94,.85],[.7,.9]],D:[[.4,.52],[.56,.48],[.6,.7],[.43,.78]]};
      for(const [k,p] of Object.entries(ZP)){const pts=p.map(([u,v])=>[X(u),Y(v)]),on=S.z===k,cx=pts.reduce((a,b)=>a+b[0],0)/pts.length,cy=pts.reduce((a,b)=>a+b[1],0)/pts.length;o+=`<path d="${scal(pts)}" fill="${on?'#ffcc0033':'none'}" stroke="${on?'#ff5a1f':'#59636d'}" stroke-width="${on?3:2}"/>`+C(cx,cy,14,`fill="${on?'#ff5a1f':'#fff'}" stroke="#59636d"`)+T(cx,cy+5,k,`text-anchor="middle" font-weight="800" fill="${on?'#fff':'#1d2f40'}"`)}
      o+=frontL([[X(.3),Y(.2)],[X(.45),Y(.27)],[X(.6),Y(.4)]],'chaud',8)+frontL([[X(.3),Y(.2)],[X(.27),Y(.38)],[X(.2),Y(.56)],[X(.11),Y(.72)]],'froid',8)+T(X(.3),Y(.2)-12,'D','text-anchor="middle" font-size="22" font-weight="800" fill="#d62f2f"')+T(X(.3)+16,Y(.2)-12,'1002','font-size="12" fill="#1d2f40"');
      o+=symG('ts',X(.22),Y(.42))+symG('tur',X(.3),Y(.6))+symG('ice',X(.16),Y(.52))+symG('zero',X(.82),Y(.3))+symG('zero',X(.1),Y(.14)).replace('090','060');
      const bx=wide?mw+12:8,by=wide?14:mh+10,bw=wide?w-mw-20:w-16;o+=`<rect x="${n1(bx)}" y="${n1(by)}" width="${n1(bw)}" height="${n1(wide?h-28:h-mh-18)}" rx="8" fill="var(--soft)"/>`+T(bx+10,by+22,'Légende','font-weight="700"');
      SYM.forEach(([k,t],i)=>{const y=by+(wide?52+i*38:44+Math.floor(i/2)*30),x=bx+(wide?24:(i%2)*bw/2+24);o+=(k==='froid'||k==='chaud'||k==='occ'?frontL([[x-16,y],[x+16,y]],k,6):symG(k,x,y,.8))+T(x+30,y+5,wide?t:t.split(' (')[0],'font-size="12.5"')});
      svgOut(c,o);const zz=ZT[S.z];c.note(`<b>${zz[0]} : ${zz[1]}</b><br>${zz[2]}`,S.z==='B'||S.z==='D'?'bad':S.z==='A'?'warn':'ok');c.figs([]);c.fx([])}
    else{const cx=w*.4,cy=h*.5,R=Math.min(w*.3,h*.38);o+=rose(cx,cy,R)+barb(cx,cy,S.dir,S.spd,R*.9,'#1f6fd1',4)+arr(...pol(cx,cy,R*1.05,S.dir),...pol(cx,cy,R*.3,S.dir),'#ff5a1f',2,9).replace('stroke-width="2"','stroke-width="2" stroke-dasharray="6 5"');
      const tx=Math.min(w-110,cx+R+30);o+=T(tx,h*.2,'Lecture :','font-weight="700"')+T(tx,h*.2+24,`${String(S.dir).padStart(3,'0')}° / ${S.spd} kt`,'font-size="20" font-weight="800" fill="#1f6fd1"')+T(tx,h*.2+50,`température ${S.tp>0?'+':''}${S.tp} °C`,'font-size="14"');
      const p=[];let s=Math.round(S.spd/5)*5;const nf=Math.floor(s/50);s-=nf*50;const nb=Math.floor(s/10);s-=nb*10;if(nf)p.push(`${nf} fanion${nf>1?'s':''} (${nf*50} kt)`);if(nb)p.push(`${nb} barbe${nb>1?'s':''} (${nb*10} kt)`);if(s)p.push('1 demi-barbe (5 kt)');
      svgOut(c,o);c.note(S.spd<3?'Vent calme : un simple cercle.':`Vent du ${String(S.dir).padStart(3,'0')}° : la hampe pointe vers le ${String(S.dir).padStart(3,'0')}°, d'où vient le vent. ${p.join(' + ')} = ${Math.round(S.spd/5)*5} kt.`,'');c.figs([['Vent',`${String(S.dir).padStart(3,'0')}° / ${S.spd}`,'kt',1],['Température',(S.tp>0?'+':'')+S.tp,'°C']]);c.fx([])}}
});
}
