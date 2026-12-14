/* ===== Instruments ===== */

{ /* --- Circuit Pitot-statique --- */
const qh=V=>.5*RHO0*(V*KT)**2/100,ias=q=>Math.sqrt(Math.max(0,q)*100*2/RHO0)/KT;
const PAN={ok:'Aucune panne',pitot:'Pitot bouché (entrée et purge)',entree:'Entrée du Pitot bouchée, purge libre',statique:'Prise statique bouchée',secours:'Prise statique de secours (cabine)'};
const VZ={monte:700,palier:0,desc:-700};
function cap(c){const st=c.st,Ps=pISA(st.h),Pt=Ps+qh(c.S.vi);st.Ptf=Pt;st.Psf=Ps;st.Ptm=Pt;st.pc=Ps}
function meas(c){const st=c.st,S=c.S,Ps=pISA(st.h),q=qh(S.vi),Pt=Ps+q;let Psm=Ps,Ptm=Pt;
  if(S.pan==='pitot')Ptm=st.Ptf;if(S.pan==='entree')Ptm=st.Ptm;if(S.pan==='statique')Psm=st.Psf;if(S.pan==='secours')Psm=Ps-(.8+.08*q);
  return {Ps,Pt,Psm,Ptm,q,ASI:ias(Ptm-Psm),ALT:hISA(Psm),VSI:(hISA(Psm)-hISA(st.pc))/3*60}}
function draw(c,m){
  const w=c.w,h=c.h;if(!w||!h)return;const S=c.S,gr=Math.min(w/7,h*.2,105),gy=h-gr-30,xs=[w/6,w/2,5*w/6],hy=h*.38;
  let o=`<path d="M${n1(w*.06)} ${n1(h*.12)}L${n1(w*.94)} ${n1(h*.12)}L${n1(w*.94)} ${n1(h*.3)}L${n1(w*.06)} ${n1(h*.3)}Z" fill="var(--soft)" stroke="var(--line)"/>`+T(w*.08,h*.12+18,'Fuselage et aile','class="tk"');
  const px=w*.16,py=h*.21,sx=w*.7,sy=h*.21;
  o+=`<rect x="${n1(px-38)}" y="${n1(py-5)}" width="60" height="10" rx="4" fill="#8a96a3" stroke="var(--ink)"/>`+L(px+22,py,px+22,py+14,'stroke="var(--ink)" stroke-width="2"');
  o+=T(px-40,py-12,'Prise Pitot : pression totale','class="halo" font-weight="600"');o+=C(px-6,py+7,2.5,'fill="var(--ink)"')+T(px-6,py+24,'purge','text-anchor="middle" class="tk"');
  o+=C(sx,sy,8,'fill="#8a96a3" stroke="var(--ink)" stroke-width="2"')+T(sx+14,sy-10,'Prise statique','class="halo" font-weight="600"');
  const X=(x,y)=>`<path d="M${n1(x-9)} ${n1(y-9)}L${n1(x+9)} ${n1(y+9)}M${n1(x+9)} ${n1(y-9)}L${n1(x-9)} ${n1(y+9)}" stroke="#d62f2f" stroke-width="4" stroke-linecap="round"/>`;
  if(S.pan==='pitot'||S.pan==='entree')o+=X(px-40,py);if(S.pan==='pitot')o+=X(px-6,py+7);if(S.pan==='statique')o+=X(sx,sy);
  const ptc=S.pan==='pitot'?'#d98200':'#ff7a29',stc='#2a7fd6';
  o+=`<path d="M${n1(px+22)} ${n1(py+14)}L${n1(px+22)} ${n1(hy)}L${n1(xs[0]-10)} ${n1(hy)}L${n1(xs[0]-10)} ${n1(gy-gr-6)}" fill="none" stroke="${ptc}" stroke-width="5" stroke-linejoin="round"/>`;
  o+=`<path d="M${n1(sx)} ${n1(sy+8)}L${n1(sx)} ${n1(hy+14)}M${n1(xs[0]+10)} ${n1(hy+14)}L${n1(xs[2])} ${n1(hy+14)}M${n1(xs[0]+10)} ${n1(hy+14)}L${n1(xs[0]+10)} ${n1(gy-gr-6)}M${n1(xs[1])} ${n1(hy+14)}L${n1(xs[1])} ${n1(gy-gr-6)}M${n1(xs[2])} ${n1(hy+14)}L${n1(xs[2])} ${n1(gy-gr-6)}" fill="none" stroke="${stc}" stroke-width="5" stroke-linejoin="round"/>`;
  if(S.pan==='secours'){const vx=w*.86,vy=hy+14;o+=`<rect x="${n1(vx-12)}" y="${n1(vy-30)}" width="24" height="18" rx="3" fill="${stc}"/>`+L(vx,vy-12,vx,vy,`stroke="${stc}" stroke-width="5"`)+T(vx,vy-36,'secours (cabine)','text-anchor="middle" class="halo" font-weight="600" fill="#2a7fd6"')}
  o+=T(w*.06,hy-8,'pression totale','fill="#d96a1a" class="halo tk"')+T(w*.06,hy+32,'pression statique','fill="#2a7fd6" class="halo tk"');
  o+=asi(xs[0],gy,gr,m.ASI)+alt(xs[1],gy,gr,m.ALT)+vsi(xs[2],gy,gr,m.VSI);
  const lab=[['Badin',`${fr(m.ASI)} kt (réel ${S.vi})`],['Altimètre',`${fr(m.ALT)} ft (réel ${fr(c.st.h)})`],['Variomètre',`${sg(m.VSI)} ft/min (réel ${sg(c.st.vz||0)})`]];
  lab.forEach(([t,v],i)=>{o+=T(xs[i],gy-gr-16,t,'text-anchor="middle" font-weight="700" class="halo"')+T(xs[i],gy+gr+22,v,'text-anchor="middle" class="tk halo"')});
  const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
}
const DIAG={ok:['Tout est normal : les trois instruments lisent juste.',''],pitot:['Pitot bouché, purge comprise : la pression totale est piégée. Le badin réagit comme un altimètre : il augmente en montée et diminue en descente.','bad'],
  entree:['Entrée bouchée, purge libre : la pression totale fuit par la purge. Le badin chute vers zéro.','bad'],statique:['Prise statique bouchée : altimètre figé, variomètre à zéro, badin faux (il sous-indique en montée et sur-indique en descente).','bad'],
  secours:['Prise de secours en cabine : la pression y est un peu plus basse. Altimètre et badin indiquent un peu trop, le variomètre fait un bref saut vers le haut.','warn']};
reg({id:'pitot',grp:'inst',o:10,tab:'Pitot-statique',title:'Circuit Pitot-statique et pannes',
  lead:'Choisis une panne puis fais monter ou descendre l\'avion : compare ce qu\'indiquent le badin, l\'altimètre et le variomètre avec les valeurs réelles. Temps accéléré ×3.',
  ctl:[{k:'pan',t:'s',l:'Panne',v:'pitot',o:Object.entries(PAN),on:c=>cap(c)},{k:'man',t:'s',l:'Manœuvre',v:'monte',o:[['monte','Monter à 700 ft/min'],['palier','Palier'],['desc','Descendre à 700 ft/min']]},
    {k:'vi',l:'Vitesse réelle tenue',min:60,max:150,v:90,u:'kt'},{t:'b',b:[['Recommencer à 3 000 ft',c=>{c.st.h=3000;cap(c)}]]}],
  stage:'<svg class="full"></svg>',
  ret:['Le badin compare la pression totale (Pitot) à la pression statique : c\'est le seul instrument relié aux deux.','L\'altimètre et le variomètre n\'utilisent que la pression statique.','Prise statique bouchée : altimètre figé, vario à zéro. On ouvre la prise de secours (ou on casse la vitre du vario sur certains avions).','Pitot bouché avec la purge : le badin devient un altimètre. Le réchauffage Pitot prévient le givrage.'],
  init(c){c.st.h=3000;c.st.vz=0;c.st.acc=0;cap(c)},
  up(c){
    const m=meas(c),S=c.S;draw(c,m);const D=DIAG[S.pan];c.note(D[0],D[1]);
    c.figs([['Badin',fr(m.ASI),'kt',1],['Altimètre',fr(m.ALT),'ft'],['Variomètre',sg(m.VSI),'ft/min'],['Vitesse réelle',fr(S.vi),'kt'],['Altitude réelle',fr(c.st.h),'ft'],['Vz réelle',sg(c.st.vz||0),'ft/min']]);
    c.extra(`<table><thead><tr><th>Panne</th><th>Badin</th><th>Altimètre</th><th>Vario</th></tr></thead><tbody>
      <tr${S.pan==='pitot'?' class="cur"':''}><td>Pitot + purge bouchés</td><td>comme un altimètre</td><td>juste</td><td>juste</td></tr>
      <tr${S.pan==='entree'?' class="cur"':''}><td>Entrée Pitot bouchée</td><td>tombe à 0</td><td>juste</td><td>juste</td></tr>
      <tr${S.pan==='statique'?' class="cur"':''}><td>Statique bouchée</td><td>faux</td><td>figé</td><td>zéro</td></tr>
      <tr${S.pan==='secours'?' class="cur"':''}><td>Statique de secours</td><td>un peu fort</td><td>un peu haut</td><td>bref saut</td></tr></tbody></table>`);
    c.fx([['Pression dynamique','q = Pt − Ps = ½·ρ0·Vi²',`à ${S.vi} kt : q = ${fr(m.q,1)} hPa`],
      ['Badin','Vi = √(2·(Pt − Ps) / ρ0)',`mesure : ${fr(m.Ptm-m.Psm,1)} hPa → <b>${fr(m.ASI)} kt</b>`],
      ['Altimètre','pression statique → altitude (1 hPa ≈ 28 ft)',`Ps mesurée ${fr(m.Psm,1)} hPa → <b>${fr(m.ALT)} ft</b>`],
      ['Variomètre','compare Ps à la pression retardée du boîtier (fuite calibrée)',`indique <b>${sg(m.VSI)} ft/min</b>`]]);
  },
  tick(c,dt){const st=c.st,S=c.S,dts=dt*3,vz=VZ[S.man];if(RM&&!dt)return;
    st.h=clamp(st.h+vz/60*dts,0,12000);st.vz=(st.h<=0&&vz<0)||(st.h>=12000&&vz>0)?0:vz;
    const Ps=pISA(st.h);if(S.pan==='entree')st.Ptm+=(Ps-st.Ptm)*(1-Math.exp(-dts/4));
    const m=meas(c);st.pc+=(m.Psm-st.pc)*(1-Math.exp(-dts/3));
    st.acc+=dt;if(st.acc>.12){st.acc=0;c.update()}}
});
}

{ /* --- Compas et bille-aiguille --- */
const V=100*KT;
reg({id:'compas',grp:'inst',o:70,tab:'Compas et bille',title:'Compas magnétique et bille-aiguille',
  lead:'Fais virer l\'avion : le compas retarde vers le nord et avance vers le sud, il s\'affole en accélération. La bille montre si le virage est symétrique.',
  ctl:[{k:'phi',l:'Inclinaison',min:-30,max:30,v:15,f:v=>v===0?'0°':`${Math.abs(v)}° ${v>0?'à droite':'à gauche'}`},{k:'rud',l:'Palonnier',min:-1,max:1,st:.05,v:0,f:v=>Math.abs(v)<.01?'neutre':`${fr(Math.abs(v)*100)} % ${v>0?'à droite':'à gauche'}`},
    {k:'acc',l:'Accélération',min:-3,max:3,st:.5,v:0,f:v=>v===0?'vitesse constante':`${v>0?'accélère':'décélère'} ${fr(Math.abs(v),1)} kt/s`},{k:'lat',l:'Latitude',min:0,max:60,v:34,f:v=>v+'° N'},
    {t:'b',b:[['Taux standard à droite',c=>Object.assign(c.S,{phi:15,rud:0,acc:0})],['À gauche',c=>Object.assign(c.S,{phi:-15,rud:0,acc:0})],['Ailes à plat',c=>Object.assign(c.S,{phi:0,rud:0})],['Cap Est et accélérer',c=>{c.st.psi=90;c.st.pc=90;Object.assign(c.S,{phi:0,rud:0,acc:2})}]]},
    {t:'b',b:[['Cap −30°',c=>{c.st.psi=w360(c.st.psi-30)}],['Cap +30°',c=>{c.st.psi=w360(c.st.psi+30)}]]}],
  stage:'<svg class="full"></svg>',
  ret:['Dans l\'hémisphère nord, en virage vers le nord le compas retarde : on sort du virage avant le cap affiché. Vers le sud il avance : on sort après (UNOS).','Cap Est ou Ouest : en accélérant, le compas indique un virage vers le nord ; en décélérant, vers le sud (ANDS).','Ces erreurs viennent de l\'inclinaison magnétique ; elles sont nulles à l\'équateur magnétique et augmentent avec la latitude.','Bille décentrée : « pied du côté de la bille ». Glissade : bille côté intérieur du virage ; dérapage : bille vers l\'extérieur.'],
  init(c){c.st.psi=330;c.st.pc=330;c.st.acc=0},
  calc(c){const S=c.S,st=c.st,ph=S.phi*DEG,wc=G*Math.tan(ph)/V/DEG,om=wc+S.rud*3,b=clamp(-(V*om*DEG-G*Math.tan(ph))/G*3.6,-1,1),
    Et=clamp(-S.lat*(Math.sin(ph)/Math.sin(15*DEG))*Math.cos(st.psi*DEG),-1.6*S.lat,1.6*S.lat),Ea=-S.acc*5*(S.lat/34)*Math.sin(st.psi*DEG);return {wc,om,b,E:Et+Ea}},
  up(c){
    const S=c.S,st=c.st,k=this.calc(c),w=c.w,h=c.h;if(!w||!h)return;
    const cw=w/2,chh=h/2,ir=Math.min(cw,chh)*.34,cell=(i)=>[(i%2+.5)*cw,(Math.floor(i/2)+.5)*chh+10];let o='';
    { const [cx,cy]=cell(0),ww=Math.min(cw*.86,280),hh=64,pp=ww/90;o+=T(cx,cy-hh/2-24,'Compas magnétique','text-anchor="middle" font-weight="700"');
      o+=`<clipPath id="cpc"><rect x="${n1(cx-ww/2)}" y="${n1(cy-hh/2)}" width="${n1(ww)}" height="${hh}" rx="10"/></clipPath><rect x="${n1(cx-ww/2-6)}" y="${n1(cy-hh/2-6)}" width="${n1(ww+12)}" height="${hh+12}" rx="14" fill="#1b232b"/><g clip-path="url(#cpc)"><rect x="${n1(cx-ww/2)}" y="${n1(cy-hh/2)}" width="${n1(ww)}" height="${hh}" fill="#0e1419"/>`;
      const b0=Math.floor((st.pc-60)/5)*5;for(let v=b0;v<=st.pc+60;v+=5){const x=cx-(v-st.pc)*pp,a=w360(v);o+=L(x,cy+hh/2-4,x,cy+hh/2-(a%30?10:18),'stroke="#fff" stroke-width="1.5"');if(a%30===0){const lab={0:'N',90:'E',180:'S',270:'O'}[a]??String(a/10);o+=wtxt(x,cy+4,lab,a%90?16:19,'middle',700)}}
      o+=`</g>`+L(cx,cy-hh/2-4,cx,cy+hh/2+4,'stroke="#ff5a1f" stroke-width="3"')+T(cx,cy+hh/2+26,`lit ${hdg(st.pc)}`,'text-anchor="middle" font-weight="700" fill="var(--hi)"')+T(cx,cy+hh/2+44,'lecture inversée : les caps croissent vers la gauche','text-anchor="middle" class="tk"');}
    { const [cx,cy]=cell(1);o+=T(cx,cy-ir-24,'Conservateur de cap (cap réel)','text-anchor="middle" font-weight="700"')+dial(cx,cy,ir);
      for(let a=0;a<360;a+=10){const an=a-st.psi,[x1,y1]=pol(cx,cy,ir-2,an),[x2,y2]=pol(cx,cy,ir-(a%30?7:13),an);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="1.5"');if(a%30===0&&ir>60){const [tx,ty]=pol(cx,cy,ir-24,an);o+=wtxt(tx,ty+5,{0:'N',90:'E',180:'S',270:'O'}[a]??a/10,13,'middle',600)}}
      o+=`<path d="M${n1(cx)} ${n1(cy-ir+2)}l-7 -10h14Z" fill="#ff5a1f"/>`+`<path d="M${n1(cx)} ${n1(cy-14)}L${n1(cx+3)} ${n1(cy)}L${n1(cx+14)} ${n1(cy+4)}L${n1(cx+3)} ${n1(cy+6)}L${n1(cx+3)} ${n1(cy+12)}L${n1(cx-3)} ${n1(cy+12)}L${n1(cx-3)} ${n1(cy+6)}L${n1(cx-14)} ${n1(cy+4)}L${n1(cx-3)} ${n1(cy)}Z" fill="#ff5a1f"/>`+T(cx,cy+ir+26,`cap ${hdg(st.psi)}`,'text-anchor="middle" font-weight="700"');}
    { const [cx,cy]=cell(2);o+=T(cx,cy-ir-24,'Bille-aiguille','text-anchor="middle" font-weight="700"')+dial(cx,cy,ir);
      for(const s of [-1,1]){const [x1,y1]=pol(cx,cy,ir-3,s*(90+20)),[x2,y2]=pol(cx,cy,ir-14,s*(90+20)),[x3,y3]=pol(cx,cy,ir-3,s*90),[x4,y4]=pol(cx,cy,ir-14,s*90);o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="3"')+L(x3,y3,x4,y4,'stroke="#fff" stroke-width="3"')+wtxt(cx+s*(ir-26),cy+ir*.48,s<0?'G':'D',14,'middle',700)}
      const ta=clamp(k.om/3*20,-35,35);o+=`<g transform="rotate(${n1(ta)} ${n1(cx)} ${n1(cy)})"><path d="M${n1(cx-ir*.74)} ${n1(cy)}L${n1(cx+ir*.74)} ${n1(cy)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${C(cx,cy,6,'fill="#fff"')}<path d="M${n1(cx)} ${n1(cy-6)}L${n1(cx)} ${n1(cy-16)}" stroke="#fff" stroke-width="3"/></g>`;
      const ty=cy+ir*.55,tw=ir*.62;o+=`<path d="M${n1(cx-tw)} ${n1(ty-6)}Q${n1(cx)} ${n1(ty+10)} ${n1(cx+tw)} ${n1(ty-6)}" stroke="#d9dde1" stroke-width="16" stroke-linecap="round" fill="none" opacity=".25"/>`+L(cx-9,ty-6,cx-9,ty+14,'stroke="#fff" stroke-width="1.5"')+L(cx+9,ty-6,cx+9,ty+14,'stroke="#fff" stroke-width="1.5"');
      const bx=cx+k.b*tw*.85,by=ty+2-Math.abs(k.b)*6;o+=C(bx,by,7,'fill="#f4f4f4"')+T(cx,cy+ir+26,`taux ${fr(Math.abs(k.om),1)} °/s`,'text-anchor="middle" font-weight="700"');}
    { const [cx,cy]=cell(3),bt=-k.b*15;o+=T(cx,cy-ir-24,'Vu de dessus : nez et trajectoire','text-anchor="middle" font-weight="700"');
      o+=arr(cx,cy+ir*.9,cx,cy-ir*1.05,'var(--mut)',2,10,'stroke-dasharray="5 5"')+T(cx+8,cy-ir*.9,'trajectoire','class="tk"');
      o+=planeIcon(cx,cy,bt,ir/18,'var(--skyi)');}
    const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
    const turn=Math.abs(k.om)>.3,dir=k.om>0?1:-1,ex=(V*k.om*DEG-G*Math.tan(S.phi*DEG)),sit=Math.abs(k.b)<.08?'Virage symétrique : bille centrée.':(ex*dir>0?'Dérapage : bille vers l\'extérieur, trop de pied.':'Glissade : bille côté intérieur, pas assez de pied.')+` Pied ${k.b>0?'à droite':'à gauche'} pour la centrer.`;
    let cmp='';const cn=Math.cos(st.psi*DEG),sn=Math.sin(st.psi*DEG);
    if(turn&&Math.abs(S.phi)>2){if(cn>.5)cmp=' Vers le nord, le compas retarde : sortir du virage avant le cap affiché.';else if(cn<-.5)cmp=' Vers le sud, le compas avance : sortir du virage après le cap affiché.'}
    if(S.acc&&Math.abs(sn)>.5)cmp+=` Cap ${sn>0?'Est':'Ouest'} : en ${S.acc>0?'accélérant':'décélérant'}, le compas indique un virage vers le ${S.acc>0?'nord':'sud'}.`;
    c.note((Math.abs(k.b)<.08&&!turn&&!S.rud?'Vol rectiligne symétrique.':sit)+cmp,Math.abs(k.b)<.08?'':'warn');
    c.figs([['Cap réel',hdg(st.psi)],['Cap compas',hdg(st.pc),'',1],['Erreur',sg(w180(st.pc-st.psi)),'°'],['Taux de virage',fr(Math.abs(k.om),1),'°/s'],['360° en',turn?fr(360/Math.abs(k.om)):'—','s'],['Bille',Math.abs(k.b)<.08?'centrée':k.b>0?'à droite':'à gauche','']]);
    c.fx([['Taux de virage','ω = g·tan φ / V',`à 100 kt et ${Math.abs(S.phi)}° : <b>${fr(Math.abs(k.wc),1)} °/s</b> (+ ${fr(Math.abs(S.rud*3),1)} °/s de palonnier)`],
      ['Inclinaison au taux standard','φ ≈ V(kt) / 10 + 7',`à 100 kt : 17° (calcul exact ${fr(Math.atan(V*3*DEG/G)/DEG)}°)`],
      ['Symétrie','bille centrée quand V·ω = g·tan φ','bille à droite → pied à droite, bille à gauche → pied à gauche'],
      ['Erreurs de virage du compas','UNOS : sortir avant le nord, après le sud',`ordre de grandeur au taux standard : la latitude, soit ≈ ${S.lat}°`],
      ['Erreurs d\'accélération','ANDS : accélérer → nord, décélérer → sud','maximales cap Est ou Ouest, nulles cap Nord ou Sud']]);
  },
  tick(c,dt){const st=c.st,k=this.calc(c);if(!RM)st.psi=w360(st.psi+k.om*dt*2);
    st.pc=w360(st.pc+w180(st.psi+k.E-st.pc)*(RM?1:1-Math.exp(-dt/.5)));st.acc+=dt;if(st.acc>.08){st.acc=0;this.up(c)}}
});
}
