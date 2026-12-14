/* ===== Connaissance de l'aéronef ===== */
{ /* --- Moteur à 4 temps et magnétos --- */
const PH=[['Admission','La soupape d\'admission est ouverte : le piston descend et aspire le mélange air-essence.','#9fd0ff'],['Compression','Les soupapes sont fermées : le piston remonte et comprime le mélange.','#5aa0e6'],['Combustion et détente','Les bougies enflamment le mélange : les gaz brûlés repoussent le piston, c\'est le seul temps moteur.','#ff8a3d'],['Échappement','La soupape d\'échappement s\'ouvre : le piston remonte et chasse les gaz brûlés.','#9aa2a9']];
reg({id:'moteur4t',grp:'aero',tab:'Moteur et magnétos',title:'Moteur à 4 temps et double allumage',
  lead:'Le cycle à quatre temps en deux tours de vilebrequin, et l\'essai des magnétos fait avant chaque vol : chaque magnéto alimente une bougie par cylindre.',
  ctl:[{k:'mag',t:'s',l:'Contact magnétos',v:'both',o:[['both','LES DEUX (BOTH)'],['g','Gauche (L)'],['d','Droite (R)'],['off','Coupé (OFF)']]},{k:'enc',t:'c',l:'Bougie encrassée sur la magnéto gauche',v:false},{k:'vit',l:'Vitesse de l\'animation',min:.1,max:1,st:.05,v:.3,f:v=>v<.4?'lente':v<.75?'moyenne':'rapide'},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['Quatre temps : admission, compression, combustion-détente, échappement ; un seul est moteur, et il faut deux tours de vilebrequin.','Double allumage : deux magnétos indépendantes, chacune reliée à une bougie par cylindre, sans dépendre de la batterie.','Essai des magnétos : sur une seule magnéto, le régime baisse un peu. Pas de baisse du tout ? La masse est peut-être coupée : la magnéto reste « chaude », l\'hélice est dangereuse.','Une chute trop forte ou un moteur qui tourne mal sur une magnéto : bougie encrassée ou magnéto défaillante, on ne part pas.'],
  foot:'Valeurs de régime à titre d\'exemple : les chutes maximales admises sont dans le manuel de vol de ton avion.',
  init(c){c.st.t=0;c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const off=S.mag==='off',cy=(c.st.t||0)*720*S.vit%720,ph=Math.floor(cy/180),th=cy%360*DEG,cx=w*.38,bw=Math.min(130,w*.2),st=Math.min(120,h*.2),r=st/2,l=st*1.8,yc=h*.78,yh=yc-r-l-st*.25;
    const yp=yc-(r*Math.cos(th)+Math.sqrt(l*l-(r*Math.sin(th))**2)),px=cx+r*Math.sin(th),py=yc-r*Math.cos(th),P=PH[ph];
    let o=`<rect x="${n1(cx-bw/2-14)}" y="${n1(yh-24)}" width="${n1(bw+28)}" height="${n1(yp-yh+24+st*.15)}" fill="#c9cfd6"/><rect x="${n1(cx-bw/2)}" y="${n1(yh)}" width="${n1(bw)}" height="${n1(yp-yh)}" fill="${off?'#d9dde1':P[2]}" opacity=".85"/>`;
    o+=`<rect x="${n1(cx-bw/2)}" y="${n1(yp)}" width="${n1(bw)}" height="${n1(st*.4)}" rx="4" fill="#8a96a3" stroke="#4a5560"/>`+L(cx,yp+st*.2,px,py,'stroke="#4a5560" stroke-width="10" stroke-linecap="round"')+C(cx,yc,r+14,'fill="none" stroke="#8a96a3" stroke-width="6"')+C(px,py,8,'fill="#4a5560"')+C(cx,yc,6,'fill="#4a5560"');
    const vo=(a,b)=>cy>=a&&cy<b?Math.sin((cy-a)/(b-a)*Math.PI)*14:0,vi=vo(0,180),ve=vo(540,720);
    for(const [x,d,col] of [[cx-bw*.28,vi,'#2a7fd6'],[cx+bw*.28,ve,'#666']])o+=L(x,yh-40,x,yh+d-4,`stroke="${col}" stroke-width="5"`)+`<rect x="${n1(x-14)}" y="${n1(yh+d-6)}" width="28" height="6" rx="2" fill="${col}"/>`;
    o+=T(cx-bw*.28,yh-46,'admission','text-anchor="middle" class="tk halo"')+T(cx+bw*.28,yh-46,'échappement','text-anchor="middle" class="tk halo"');
    const fire=!off&&cy>350&&cy<380;for(const [x,side] of [[cx-bw*.08,'g'],[cx+bw*.08,'d']]){const on=fire&&(S.mag==='both'||S.mag===side)&&!(side==='g'&&S.enc);o+=`<rect x="${n1(x-4)}" y="${n1(yh-30)}" width="8" height="30" fill="#ddd" stroke="#888"/>`+(on?C(x,yh+6,10,'fill="#ffe066"')+C(x,yh+6,4,'fill="#fff"'):'')}
    o+=T(cx,24,off?'Moteur arrêté':`${ph+1}. ${P[0]}`,'text-anchor="middle" font-weight="700" font-size="20" class="halo"');
    const drop={both:0,g:S.enc?260:75,d:60,off:1800}[S.mag]+(S.mag==='both'&&S.enc?25:0),rpm=1800-drop,tx=w*.78,ty=h*.4,tr=Math.min(w*.17,h*.26,110),a=v=>-135+clamp(v,0,3000)/3000*270;
    o+=dial(tx,ty,tr);for(let v=0;v<=3000;v+=500){const [x1,y1]=pol(tx,ty,tr-2,a(v)),[x2,y2]=pol(tx,ty,tr-12,a(v)),[x3,y3]=pol(tx,ty,tr-26,a(v));o+=L(x1,y1,x2,y2,'stroke="#fff" stroke-width="2"')+wtxt(x3,y3+5,v/100,12)}
    o+=arc(tx,ty,tr-6,a(2100),a(2700),'stroke="#3fae6a" stroke-width="6"')+needle(tx,ty,tr*.85,a(rpm+(S.enc&&S.mag==='g'?Math.sin((c.st.t||0)*20)*40:0)))+wtxt(tx,ty+tr*.45,'tr/min ×100',11)+T(tx,ty+tr+26,`${fr(rpm)} tr/min`,'text-anchor="middle" font-weight="700" class="halo"');
    svgOut(c,o);
    c.note(off?'Contact coupé : plus d\'étincelle, le moteur s\'arrête.':S.mag==='both'?(S.enc?'Sur les deux magnétos, le moteur tourne presque normalement : c\'est l\'essai sur chaque magnéto qui révèle le problème.':`${P[1]}`):S.mag==='g'&&S.enc?`Chute de ${drop} tr/min et moteur qui vibre : bougie encrassée, vol à annuler (ou tentative de dégraissage selon la procédure de l'avion).`:`Sur une seule magnéto, chute de ${drop} tr/min : normal, l'autre bougie de chaque cylindre ne fonctionne plus.`,off?'warn':S.enc&&S.mag==='g'?'bad':'');
    c.figs([['Régime',fr(rpm),'tr/min',1],['Chute',fr(drop),'tr/min'],['Temps',off?'—':`${ph+1} / 4`,'']]);
    c.fx([['Cycle à quatre temps','1 cycle = 2 tours de vilebrequin','à 2 400 tr/min, chaque cylindre produit 1 200 combustions par minute'],['Essai des magnétos','régime d\'essai → L → BOTH → R → BOTH','on compare la chute sur chaque magnéto et l\'écart entre les deux']])},
  tick(c,dt){if(c.S.mag!=='off'&&advance(c,dt,1e6))this.up(c)}
});
}

{ /* --- Carburateur : givrage et mélange --- */
reg({id:'carbu',grp:'aero',tab:'Carburateur',title:'Carburateur : givrage et réglage du mélange',
  lead:'Dans le venturi, l\'air se détend et l\'essence s\'évapore : la température chute fortement. Avec de l\'humidité, la glace peut se former même par temps chaud.',
  ctl:[{k:'m',t:'s',l:'Sujet',v:'givre',o:[['givre','Givrage du carburateur'],['mel','Réglage du mélange en altitude']]},
    {k:'t',l:'Température extérieure',min:-10,max:35,v:15,u:'°C',when:S=>S.m==='givre'},{k:'hr',l:'Humidité relative',min:20,max:100,st:5,v:85,u:'%',when:S=>S.m==='givre'},{k:'pw',l:'Puissance (manette des gaz)',min:10,max:100,st:5,v:35,u:'%',when:S=>S.m==='givre'},{k:'rc',t:'c',l:'Réchauffage carburateur',v:false,when:S=>S.m==='givre'},
    {k:'z',l:'Altitude',min:0,max:12000,st:500,v:7500,u:'ft',when:S=>S.m==='mel'},{k:'mx',l:'Manette de mélange',min:0,max:100,v:100,f:v=>v>=99?'plein riche':v<=1?'étouffoir':`${fr(v)} %`,when:S=>S.m==='mel'},{t:'b',b:[['Recommencer',c=>{c.st.ice=0}]],when:S=>S.m==='givre'}],
  stage:'<svg class="full"></svg>',
  ret:['Givrage carburateur possible entre environ −10 et +30 °C par air humide, surtout à puissance réduite (descente, approche).','Symptôme sur hélice à pas fixe : baisse progressive du régime, puis moteur qui tourne mal.','Réchauffage carburateur : le régime baisse d\'abord un peu (air chaud moins dense) et le moteur peut brouter pendant que la glace fond, puis il remonte.','En altitude, l\'air est moins dense : sans appauvrir, le mélange devient trop riche ; on règle le mélange selon le manuel de vol.'],
  init(c){c.st.ice=0;c.st.acc=0},
  calc(S,ice){const drop=12+22*(1-S.pw/100),Td=S.t-(100-S.hr)/5,tc=S.t+(S.rc?25:0)-drop,risk=tc<2&&tc>-15&&S.hr>=50&&(S.t-Td)<15;return {drop,Td,tc,risk}},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;let o='';
    if(S.m==='givre'){const k=this.calc(S),ice=c.st.ice||0,cx=w*.36,tw=Math.min(150,w*.2),vy=h*.5,top=h*.1,bot=h*.92,th=tw*.55;
      o+=`<path d="M${n1(cx-tw/2)} ${n1(bot)}L${n1(cx-tw/2)} ${n1(vy+70)}Q${n1(cx-th/2)} ${n1(vy)} ${n1(cx-tw/2)} ${n1(vy-70)}L${n1(cx-tw/2)} ${n1(top)}M${n1(cx+tw/2)} ${n1(bot)}L${n1(cx+tw/2)} ${n1(vy+70)}Q${n1(cx+th/2)} ${n1(vy)} ${n1(cx+tw/2)} ${n1(vy-70)}L${n1(cx+tw/2)} ${n1(top)}" fill="none" stroke="var(--ink)" stroke-width="4"/>`;
      const fl=(c.st.t||0)*80%60;for(let i=0;i<5;i++){const y=bot-((i*60+fl)%(bot-top));o+=arr(cx,y+16,cx,y,'#2a7fd6',2,7)}
      o+=`<rect x="${n1(cx+tw/2+20)}" y="${n1(vy+10)}" width="70" height="80" rx="6" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="${n1(cx+tw/2+22)}" y="${n1(vy+40)}" width="66" height="48" fill="#5b9bd5" opacity=".6"/>`+L(cx+tw/2+20,vy+60,cx+th/4,vy+2,'stroke="#5b9bd5" stroke-width="4"')+T(cx+tw/2+55,vy+108,'cuve','text-anchor="middle" class="tk"');
      const ang=S.pw*.85*DEG,bl=tw*.44,byy=vy-110;o+=L(cx-bl*Math.cos(ang),byy+bl*Math.sin(ang),cx+bl*Math.cos(ang),byy-bl*Math.sin(ang),'stroke="#4a5560" stroke-width="6" stroke-linecap="round"')+T(cx-tw/2-10,byy+4,'papillon des gaz','text-anchor="end" class="tk halo"');
      if(ice>.02){const s=ice*28;o+=`<path d="M${n1(cx-th/2-2)} ${n1(vy-30)}q${n1(s)} 30 0 60M${n1(cx+th/2+2)} ${n1(vy-30)}q${n1(-s)} 30 0 60" fill="#e6f4ff" stroke="#9cc7e8" stroke-width="${n1(2+s*.4)}"/>`+C(cx,byy,s*.5,'fill="#e6f4ff" stroke="#9cc7e8"')}
      o+=T(cx,bot+16,`air entrant ${fr(S.t+(S.rc?25:0))} °C`,'text-anchor="middle" class="tk halo"')+T(cx-th/2-14,vy+4,`venturi ${fr(k.tc)} °C`,`text-anchor="end" font-weight="700" fill="${k.tc<0?'#2563eb':'var(--ink)'}" class="halo"`)+T(cx,top-6,'vers les cylindres','text-anchor="middle" class="tk halo"');
      const rpm=Math.round((1000+1400*S.pw/100)*(1-ice*.35)-(S.rc?60:0)),tx=w*.78,ty=h*.42,tr=Math.min(w*.15,h*.24,100),a=v=>-135+clamp(v,0,3000)/3000*270;
      o+=dial(tx,ty,tr)+needle(tx,ty,tr*.85,a(rpm+(S.rc&&ice>.05?Math.sin((c.st.t||0)*25)*50:0)))+T(tx,ty+tr+26,`${fr(rpm)} tr/min`,'text-anchor="middle" font-weight="700" class="halo"');
      for(let v=0;v<=3000;v+=500){const [x3,y3]=pol(tx,ty,tr-22,a(v));o+=wtxt(x3,y3+5,v/100,11)}
      svgOut(c,o);
      c.note(k.risk?(ice>.3?'Givrage en cours : le régime chute. Tire le réchauffage carburateur !':'Conditions de givrage : la glace commence à se former au venturi et sur le papillon.'):(ice>.02?'Le réchauffage fait fondre la glace : le moteur broute un instant, puis le régime remonte.':'Pas de givrage dans ces conditions.'),k.risk?'bad':ice>.02?'warn':'ok');
      c.figs([['Air extérieur',fr(S.t),'°C'],['Point de rosée ≈',fr(k.Td),'°C'],['Venturi',fr(k.tc),'°C',1],['Chute de température',fr(k.drop),'°C'],['Glace',fr(ice*100),'%'],['Régime',fr(rpm),'tr/min']]);
      c.fx([['Refroidissement dans le carburateur','jusqu\'à une trentaine de degrés','détente de l\'air dans le venturi + évaporation de l\'essence ; plus fort gaz réduits'],['Point de rosée (approximation)','Td ≈ T − (100 − HR) / 5',`${S.t} − (100 − ${S.hr}) / 5 ≈ ${fr(k.Td)} °C`]])}
    else{const sig=sigma(S.z),phi=m=>(.55+.45*m)/sig*1.0,pow=m=>sig*Math.max(0,1-2.4*(phi(m)-1.12)**2)*(phi(m)<.82?Math.max(0,(phi(m)-.7)/.12):1),egt=m=>760-520*(phi(m)-1)**2,m0=S.mx/100;
      const F=frame(60,26,w-90,h-80,[1,0],[0,1.05],[1,.75,.5,.25,0],[0,.25,.5,.75,1],'Manette de mélange (riche → pauvre)','Puissance relative',v=>v===1?'riche':v===0?'pauvre':fr(v*100)+' %',v=>fr(v*100)+' %');o+=F.o;
      const ms=[];for(let m=0;m<=1;m+=.01)ms.push(m);o+=`<path d="${PL(ms.map(m=>[F.X(m),F.Y(pow(m))]))}" fill="none" stroke="#2563eb" stroke-width="3"/><path d="${PL(ms.map(m=>[F.X(m),F.Y(Math.max(0,egt(m)-400)/400)]))}" fill="none" stroke="#e08a00" stroke-width="2.5" stroke-dasharray="6 4"/>`;
      let best=0,bp=0,pk=0,pe=0;for(const m of ms){if(pow(m)>bp){bp=pow(m);best=m}if(egt(m)>pe){pe=egt(m);pk=m}}
      o+=L(F.X(pk),26,F.X(pk),h-54,'stroke="#e08a00" stroke-dasharray="2 4"')+T(F.X(pk)+4,44,'pic d\'EGT','class="tk halo"')+L(F.X(best),26,F.X(best),h-54,'stroke="#2563eb" stroke-dasharray="2 4"')+T(F.X(best)-4,62,'meilleure puissance','text-anchor="end" class="tk halo"');
      o+=C(F.X(m0),F.Y(pow(m0)),7,'fill="#ff5a1f" stroke="#fff" stroke-width="2"')+T(F.X(.98),F.Y(pow(.99))-10,'puissance','class="halo" fill="#2563eb" font-weight="700"');
      svgOut(c,o);const rich=phi(m0)>1.25,lean=phi(m0)<.92;
      c.note(S.mx<=1?'Étouffoir : plus d\'essence, le moteur s\'arrête. C\'est ainsi qu\'on l\'arrête au parking.':rich?`Mélange trop riche pour ${fr(S.z)} ft : puissance perdue, consommation excessive, bougies encrassées. Appauvris.`:lean?'Mélange trop pauvre : perte de puissance et risque de surchauffe ou de détonation. Enrichis.':'Mélange bien réglé pour cette altitude.',rich||lean?'warn':'ok');
      c.figs([['Densité relative',fr(sig,2),''],['Richesse relative',fr(phi(m0),2),'',1],['Puissance',fr(pow(m0)*100),'%']]);
      c.fx([['Air plus rare en altitude','ρ = ρ0 · σ',`à ${fr(S.z)} ft : σ = ${fr(sig,2)}`],['Richesse','essence / air, rapportée au mélange idéal','sans appauvrir, la richesse augmente comme 1/σ']])}},
  tick(c,dt){const S=c.S;if(S.m!=='givre')return;const k=this.calc(S,c.st.ice);if(!RM)c.st.t=(c.st.t||0)+dt;
    c.st.ice=clamp((c.st.ice||0)+(k.risk?dt*.05*(S.hr/100):-dt*(S.rc?.12:.02)),0,1);c.st.acc+=dt;if(c.st.acc>.1){c.st.acc=0;this.up(c)}}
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
reg({id:'gyro',grp:'aero',tab:'Gyroscope',title:'Le gyroscope : rigidité et précession',
  lead:'Une toupie lancée garde son axe dans l\'espace (rigidité) ; poussée, elle réagit 90° plus loin dans le sens de rotation (précession). Les instruments gyroscopiques utilisent ces deux propriétés.',
  ctl:[{k:'m',t:'s',l:'Propriété',v:'rig',o:[['rig','Rigidité dans l\'espace'],['pre','Précession'],['der','Dérive du conservateur de cap']]},{k:'bk',l:'Inclinaison de l\'avion',min:-60,max:60,v:30,f:v=>sg(v)+'°',when:S=>S.m==='rig'},{k:'lat',l:'Latitude',min:0,max:60,v:34,f:v=>v+'° N',when:S=>S.m==='der'},{k:'min',l:'Temps écoulé depuis le recalage',min:0,max:60,st:5,v:15,u:'min',when:S=>S.m==='der'},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['Rigidité : l\'horizon artificiel et le conservateur de cap gardent une référence fixe pendant que l\'avion tourne autour.','Précession : une force sur le rotor agit 90° plus loin dans le sens de rotation ; c\'est ce qui fait réagir la bille-aiguille, et aussi l\'effet gyroscopique de l\'hélice.','Le conservateur de cap dérive (frottements, rotation de la Terre) : on le recale sur le compas au moins toutes les 15 minutes, en vol rectiligne stabilisé.','Les gyroscopes sont entraînés par dépression (pompe à vide) ou électriquement : surveille l\'indicateur de dépression.'],
  init(c){c.st.t=0;c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const t=c.st.t||0,cx=w*.5,cy=h*.5,R=Math.min(w,h)*.24;let o='';
    const rotor=(x,y,R,tilt,spin)=>{let s=`<g transform="rotate(${n1(tilt)} ${n1(x)} ${n1(y)})"><ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(R)}" ry="${n1(R*.32)}" fill="#c9cfd6" stroke="#4a5560" stroke-width="3"/>`+L(x,y-R*1.1,x,y+R*1.1,'stroke="#ff5a1f" stroke-width="4"');
      for(let i=0;i<6;i++){const a=spin+i*60;s+=C(x+R*.85*Math.cos(a*DEG),y+R*.27*Math.sin(a*DEG),4,'fill="#2a333c"')}return s+'</g>'};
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
