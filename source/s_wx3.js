/* ===== Météo : brouillards, orages, perturbation (scènes animées) ===== */
const hhmm=v=>{const x=((v%24)+24)%24;return `${String(Math.floor(x)).padStart(2,'0')}:${x%1?'30':'00'}`};
const skyAt=hr=>{const x=((hr%24)+24)%24;return x>=7.5&&x<18.5?'day':(x>=6.5&&x<7.5)||(x>=18.5&&x<19.5)?'dusk':'night'};

{ /* ---------- Brouillards ---------- */
reg({id:'brouillard',grp:'meteo',tab:'Brouillards',title:'Brouillard de rayonnement et d\'advection',
  lead:'Le brouillard est un nuage posé au sol : l\'air s\'est refroidi jusqu\'à son point de rosée. Fais avancer la nuit : la température baisse ; si elle rejoint le point de rosée, le brouillard apparaît.',
  ctl:[{k:'ty',t:'s',l:'Type',v:'ray',o:[['ray','Rayonnement (nuit claire, intérieur des terres)'],['adv','Advection (air humide sur mer froide)']]},
    {k:'hr',l:'Heure locale',min:18,max:34,st:.5,v:28,f:hhmm},{t:'b',b:[['Faire avancer la nuit',c=>{c.st.play=!c.st.play;if(c.st.play&&c.S.hr>=33.5)c.S.hr=18}]]},
    {k:'ciel',t:'s',l:'Ciel la nuit',v:'clair',o:[['clair','Clair'],['couv','Couvert']],when:S=>S.ty==='ray'},{k:'vt',l:'Vent',min:0,max:20,v:3,u:'kt'},{k:'sp',l:'Écart T − Td au coucher du soleil',min:1,max:14,v:6,u:'°C'}],
  stage:'<svg class="full"></svg>',
  ret:['Brouillard : visibilité inférieure à 1 km due à des gouttelettes en suspension. Brume (BR) : de 1 à 5 km, air humide.','Brouillard de rayonnement : nuit claire, vent faible (2 à 7 kt environ), air humide. Il se forme en fin de nuit, souvent au lever du jour, et se dissipe en général dans la matinée.','Sans vent : rosée ou gelée blanche plutôt que brouillard. Vent plus fort : le mélange donne des stratus bas plutôt qu\'un brouillard au sol.','Brouillard d\'advection : air doux et humide qui passe sur une surface plus froide, la mer. Il peut durer jour et nuit et entrer sur la côte avec le vent : fréquent sur la côte atlantique marocaine (Casablanca, Rabat, Kénitra), surtout l\'été.','Indice dans le METAR du soir : écart température / point de rosée de 2 ou 3 °C et qui diminue.'],
  foot:'Modèle simplifié pour comprendre les tendances, pas pour prévoir.',
  init(c){c.st.t=0},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const t=RM?0:(c.st.t||0);
    if(c.st.play&&c.st.fdt){S.hr=Math.min(34,S.hr+c.st.fdt*1.4);if(S.hr>=34)c.st.play=false;c.sync()}
    const ray=S.ty==='ray',cool=ray?(S.ciel==='clair'?(S.vt<2?.75:S.vt<8?1:.45):.25):.2,T0=ray?16:21,Td=T0-S.sp,sea=17,
      Tt=x=>ray?(x<=30.5?T0-cool*(x-18)*.95:T0-cool*12*.95+(x-30.5)*2.4):Math.max(Td,T0-(x-18)*.15),
      fogAt=x=>{if(ray){if(S.vt>10)return 0;let f=0;for(let k=18;k<=x;k+=.25){if(Tt(k)<=Td+.2)f=Math.min(1,f+.07);else f=Math.max(0,f-.14)}return S.vt<1.5?f*.3:f}return T0-S.sp<=sea+1?clamp((x-18)/4,0,1)*(x>30.5?Math.max(.35,1-(x-30.5)*.25):1):0},
      fg=fogAt(S.hr),Tn=Math.max(Tt(S.hr),Td),spr=Tn-Td,vis=fg>.25?Math.round((1-fg)*800+150):spr<2?3000:spr<4?6000:10000,stratus=ray&&S.vt>10&&spr<1.5;
    const sk=skyAt(S.hr),gy=h*.8,wide=w>=640;let o=WX.sky(w,gy,sk==='day'?'day':sk);if(sk==='night'&&(!ray||S.ciel==='clair'))o+=WX.stars(w,gy*.6,50)+WX.moon(w*.84,h*.1,11);
    if(sk!=='night')o+=WX.sun(w*(((S.hr%24)>12)?.15:.85),gy*(sk==='dusk'?.85:.3),sk==='dusk'?18:14);
    if(ray){if(S.ciel==='couv')o+=WX.band(-20,w+20,h*.22,h*.12,1,3,.5);const terr=[[0,h*.26],[w*.15,h*.2],[w*.3,h*.06],[w*.45,h*.03],[w*.6,h*.05],[w*.78,h*.18],[w,h*.24]];o+=WX.ridge(terr,gy,'url(#g-mount)')+WX.ground(0,gy,w,h-gy,'grass')+WX.town(w*.3,gy,.9)+WX.runway(w*.5,w*.82,gy+1,6);
      for(let i=0;i<5;i++)o+=`<g><rect x="${n1(w*(.08+i*.2)-1.5)}" y="${n1(gy-22)}" width="3" height="16" fill="#5b4a33"/><circle cx="${n1(w*(.08+i*.2))}" cy="${n1(gy-26)}" r="9" fill="#3f6b35"/></g>`;
      if(sk==='night')o+=`<rect width="${n1(w)}" height="${n1(h)}" fill="#06122a" opacity=".32"/>`;else if(sk==='dusk')o+=`<rect width="${n1(w)}" height="${n1(h)}" fill="#40204a" opacity=".12"/>`;
      if(fg>0){const top=gy-h*.02-fg*h*.1;o+=`<defs>${NB.blur('bfb',5)}</defs><path d="M-20 ${n1(gy+30)}V${n1(top+6)}Q${n1(w*.25)} ${n1(top-4)} ${n1(w*.5)} ${n1(top+3)}T${n1(w+20)} ${n1(top)}V${n1(gy+30)}Z" fill="#eef2f5" opacity="${n1(.5+.45*fg)}" filter="url(#bfb)"/>`}
      if(stratus)o+=WX.band(-20,w+20,gy-h*.14,gy-h*.2,1,5,.3);if(S.vt<1.5&&Tt(S.hr)<=Td+.5&&sk!=='day')o+=WX.badge(w*.5,gy+26,'vent nul : rosée sur l\'herbe plutôt que brouillard','#1d4ed8','middle',12)}
    else{const xc=w*.42;o+=WX.sea(0,gy,xc,h-gy,t)+WX.ground(xc,gy,w-xc,h-gy,'grass')+WX.town(w*.46,gy,1.1)+WX.runway(w*.7,w*.95,gy+1,6);if(sk==='night')o+=`<rect width="${n1(w)}" height="${n1(h)}" fill="#06122a" opacity=".32"/>`;
      if(fg>0){const reach=xc+(w-xc)*clamp(fg*(.25+S.vt/18),0,1)*(S.hr>30.5?Math.max(.15,1-(S.hr-30.5)*.3):1),top=gy-h*.09*fg;o+=`<defs>${NB.blur('bfa',5)}</defs><path d="M-20 ${n1(gy+40)}V${n1(top)}Q${n1(xc*.5)} ${n1(top-6)} ${n1(xc)} ${n1(top+2)}Q${n1((xc+reach)/2)} ${n1(top+6)} ${n1(reach)} ${n1(gy-2)}V${n1(gy+40)}Z" fill="#eef2f5" opacity=".9" filter="url(#bfa)"/>`}
      o+=WX.thermo(w*.12,gy-20,46,sea,0,30,'#1f6fd1')+WX.badge(w*.12,gy-78,`mer ${sea} °C`,'#1d4ed8','middle',12)+WX.badge(w*.2,h*.1,`vent de mer ${S.vt} kt →`,'#14202b','middle',12)}
    if(wide){const gx=w-268,F=frame(gx,22,240,130,[18,34],[Math.min(Td,sea)-3,T0+2],[18,22,26,30,34],[Math.round(Math.min(Td,sea)-2),T0],'','°C',v=>String(v%24).padStart(2,'0')+'h',v=>fr(v));let pT=[];for(let x=18;x<=34;x+=.5)pT.push([F.X(x),F.Y(Math.max(Tt(x),Td))]);
      o+=`<rect x="${gx-46}" y="6" width="${n1(w-gx+40)}" height="176" rx="12" fill="#fff" opacity=".9"/>`+F.o+`<path d="${PL(pT)}" fill="none" stroke="#e0483e" stroke-width="2.5"/>`+L(F.X(18),F.Y(Td),F.X(34),F.Y(Td),'stroke="#0b9a87" stroke-width="2" stroke-dasharray="5 4"')+L(F.X(S.hr),F.Y(T0+2),F.X(S.hr),F.Y(Math.min(Td,sea)-3),'stroke="#1f6fd1" stroke-width="2"')+T(F.X(18)+4,F.Y(Td)-5,'point de rosée','font-size="11" fill="#0b7a6a"')+T(F.X(18)+4,F.Y(T0)+12,'température','font-size="11" fill="#c2410c"')}
    o+=WX.badge(w*.5,30,`${hhmm(S.hr)} · visibilité ${vis>=10000?'10 km ou plus':vis>=1000?fr(vis/1000,1)+' km':fr(vis)+' m'}`,vis<1000?'#c62828':vis<5000?'#b45309':'#14202b','middle',15);
    svgOut(c,o);c.note(fg>.25?`Brouillard : visibilité ${fr(vis)} m. L'aérodrome est fermé au vol VFR (il faut au moins 1500 m et le sol en vue, et 5 km en route).`:stratus?'Vent trop fort pour un brouillard au sol : l\'air se mélange et forme plutôt un stratus très bas.':spr<2?'L\'écart se resserre : brume, et brouillard possible très bientôt.':ray&&S.ciel==='couv'?'Le ciel couvert renvoie la chaleur vers le sol : la température baisse peu, pas de brouillard.':'Pas de brouillard pour l\'instant.',fg>.25||stratus?'bad':spr<2?'warn':'ok');
    c.figs([['Température',fr(Tn,1),'°C'],['Point de rosée',fr(Td,1),'°C'],['Écart',fr(spr,1),'°C',1]]);c.fx([])},
  tick:wxTick
});
}

{ /* ---------- Orages ---------- */
reg({id:'orage',grp:'meteo',tab:'Orages',title:'Le cumulonimbus et la microrafale',
  lead:'Un orage naît d\'un air chaud, humide et instable qui monte très haut. Sa vie dure environ une heure, en trois stades. Sous lui, l\'air froid qui tombe s\'étale au sol en rafales : en finale, c\'est la microrafale.',
  ctl:[{k:'m',t:'s',l:'Sujet',v:'cycle',o:[['cycle','Cycle de vie du cumulonimbus'],['micro','Microrafale en approche']],on:c=>{c.st.fp=null;c.st.play=false}},{k:'t',l:'Temps',min:0,max:60,v:25,u:'min',when:S=>S.m==='cycle'},{k:'x',l:'Position de l\'avion sur la finale',min:0,max:100,v:40,u:'%',when:S=>S.m==='micro'},
    {t:'b',b:[['Lecture',c=>{c.st.play=!c.st.play;if(c.st.play){if(c.S.m==='cycle'&&c.S.t>=59)c.S.t=0;if(c.S.m==='micro'&&c.S.x>=99)c.S.x=0}}]]}],
  stage:'<svg class="full"></svg>',
  ret:['Stade de développement (cumulus) : ascendances seules, le nuage grandit. Stade de maturité : ascendances et descendances côte à côte, pluie, grêle, foudre, rafales au sol. Stade de dissipation : descendances, pluie qui faiblit, l\'enclume reste.','Dangers du Cb : turbulence sévère, givrage fort, grêle, foudre, cisaillement de vent, rafales, visibilité nulle sous l\'averse.','On ne passe ni dessous, ni dedans : on contourne largement (au moins 10 NM) ou on attend qu\'il s\'éloigne.','Microrafale en finale : d\'abord un vent de face qui augmente la vitesse et fait monter l\'avion au-dessus du plan, puis une descendance et un vent arrière qui font chuter vitesse et hauteur. Ne pas réduire au début, remettre les gaz tôt.','Au Maroc, les orages sont fréquents l\'été sur le relief de l\'Atlas en fin de journée, et en automne et en hiver avec les perturbations sur le nord du pays.'],
  foot:'Schéma simplifié : un vrai cumulonimbus peut s\'étendre sur 10 à 20 km et monter à plus de 40 000 ft.',
  init(c){c.st.t=0},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const tt=RM?0:(c.st.t||0);let o='';
    if(S.m==='cycle'){if(c.st.play&&c.st.fdt){S.t=Math.min(60,S.t+c.st.fdt*4);if(S.t>=60)c.st.play=false;c.sync()}
      const T_=S.t,gy=h*.86,cx=w*.47,st=T_<15?0:T_<38?1:2,grow=clamp(T_/20,0,1),zt=h*.07+(1-grow)*h*.55,yb=gy-h*.16,anv=clamp((T_-16)/12,0,1),diss=clamp((T_-38)/22,0,1),wd=w*(.16+.08*grow);
      o+=WX.sky(w,gy,st===1?'storm':'day')+WX.ground(0,gy,w,h-gy,'grass')+WX.town(w*.75,gy,.9);
      const fld=(x,y)=>{const dx=(x-cx)/wd;if(y>yb){if(st===1&&Math.abs(dx)<2.5)return [Math.sign(dx||1)*120,0];return [0,0]}if(Math.abs(dx)>1.1)return [0,0];if(st===0)return [-dx*10,-140];if(st===1)return dx>0?[0,-170]:[0,160];return [0,90]};
      const P=WX.flow(c,'fp',st===1?90:60,i=>{const r=WX.rnd(i+tt,1);return st===0?[cx+(r-.5)*wd*1.6,yb-WX.rnd(i+tt,2)*(yb-zt)]:st===1?(r<.5?[cx+r*wd*1.8,yb+5-WX.rnd(i+tt,3)*(yb-zt)*.9]:[cx-(r-.5)*wd*1.8,zt+WX.rnd(i+tt,4)*(yb-zt)]):[cx+(r-.5)*wd*1.8,zt+WX.rnd(i+tt,5)*(yb-zt)]},fld,[1,3],(x,y)=>y<(st===0?zt+12:h*.07+(yb-h*.07)*.14)||y>gy);
      if(st===0)o+=cloud(cx,(yb+zt)/2,wd*1.1,yb-zt,'#fff');else{const top=h*.07;o+=`<g opacity="${n1(1-diss*.45)}">${WX.cb(cx,yb,top,w*(.2+.2*anv),false)}</g>`}
      if(st===1){o+=`<path d="M${n1(cx-wd*.9)} ${n1(yb)}L${n1(cx-wd*1.1)} ${n1(gy)}H${n1(cx+wd*.2)}L${n1(cx+wd*.1)} ${n1(yb)}Z" fill="#5c6c7c" opacity=".5"/>`+WX.rain(cx-wd*1.05,cx+wd*.15,yb,gy,tt,1.6,'rain',3)+WX.rain(cx-wd*.6,cx,yb,gy,tt*.7,.4,'hail',2);if((tt%3)<.15)o+=WX.bolt(cx-wd*.3,yb,gy-yb)+`<rect width="${n1(w)}" height="${n1(h)}" fill="#fff" opacity=".1"/>`;
        const gf=cx+wd*(1.2+((T_-15)/23)*1.2);o+=WX.band(gf-wd*1.1,gf+10,yb+26,yb+6,2,4,.6)+WX.dust(gf-wd*.8,gf+30,gy-22,gy,.6,tt)+WX.badge(gf,gy+22,'front de rafales','#c62828','middle',12)}
      if(st===2)o+=WX.rain(cx-wd*.8,cx+wd*.8,yb,gy,tt,.6,'rain',2);o+=WX.drawFlow(P,st===0?'#ff8a4c':'#ffffff',2.2,.18,.9);for(const p of P)if(p.vy<-40)o+='';
      o+=WX.badge(w*.5,24,['1. Développement (0 à 15 min)','2. Maturité (15 à 40 min)','3. Dissipation (40 à 60 min)'][st],['#b45309','#c62828','#1d4ed8'][st],'middle',15);
      svgOut(c,o);c.note(['Le cumulus grossit : uniquement des courants ascendants, qui peuvent dépasser 3000 ft/min. Pas encore de pluie au sol.','Le plus dangereux : ascendances et descendances côte à côte, averses, grêle, foudre. L\'air froid qui tombe s\'étale au sol en rafales, souvent plusieurs kilomètres en avant de l\'orage.','Les descendances l\'emportent, la pluie faiblit, le nuage se désagrège ; l\'enclume peut rester longtemps.'][st],['warn','bad','ok'][st]);
      c.figs([['Stade',['développement','maturité','dissipation'][st],''],['Temps',fr(T_),'min']]);c.fx([])}
    else{if(c.st.play&&c.st.fdt){S.x=Math.min(100,S.x+c.st.fdt*9);if(S.x>=100)c.st.play=false;c.sync()}
      const sh=h*.66,gy=sh-20,x0=w*.04,x1=w*.94,mc=w*.5,R=w*.13,u=S.x/100,X=v=>x0+(x1-x0)*v,glide=v=>gy-(1-v)*sh*.55,
        wind=v=>{const dx=(X(v)-mc)/R;const head=clamp(-dx,-1.2,1.2)*Math.exp(-dx*dx/3)*28,down=Math.exp(-dx*dx*1.6)*1100;return [head,down]},
        dev=v=>{let z=0,ias=0;for(let k=0;k<v;k+=.01){const [hw,dn]=wind(k),dh=wind(k+.01)[0]-hw;ias+=dh;z+=(ias*30-dn*.9)*.009}return z};
      o+=WX.sky(w,gy,'storm')+WX.cb(mc,gy-sh*.62,6,w*.28,true)+WX.ground(0,gy,w,sh-gy,'grass')+WX.runway(X(.86),X(1.02),gy+1,6);
      o+=`<path d="M${n1(mc-R*.5)} ${n1(gy-sh*.62)}L${n1(mc-R*.7)} ${n1(gy)}H${n1(mc+R*.7)}L${n1(mc+R*.5)} ${n1(gy-sh*.62)}Z" fill="#5c6c7c" opacity=".35"/>`+WX.rain(mc-R*.6,mc+R*.6,gy-sh*.6,gy,tt,1.6,'rain',0);
      const fld=(x,y)=>{const dx=(x-mc)/R;if(gy-y<sh*.12&&Math.abs(dx)>.35)return [Math.sign(dx)*200*Math.exp(-Math.abs(dx)*.25),0];if(Math.abs(dx)<.6)return [dx*60,220];return [Math.sign(dx)*120,60]};
      o+=WX.drawFlow(WX.flow(c,'fp',80,i=>[mc+(WX.rnd(i+tt,1)-.5)*R*1.1,gy-sh*.6+WX.rnd(i+tt,2)*sh*.2],fld,[1.5,3.5]),'#ffffff',2.2,.16,.9);
      let gp='',ap='';for(let k=0;k<=100;k++){const v=k/100;gp+=(k?'L':'M')+n1(X(v))+' '+n1(glide(v));if(v<=u)ap+=(k?'L':'M')+n1(X(v))+' '+n1(Math.min(gy-2,glide(v)-dev(v)/1000*sh*.55))}
      o+=`<path d="${gp}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="7 6" opacity=".8"/><path d="${ap}" fill="none" stroke="#ff5a1f" stroke-width="3"/>`;const py=Math.min(gy-2,glide(u)-dev(u)/1000*sh*.55),crash=py>=gy-3&&u<.85;o+=sideplane(X(u),py,8,1.2,'#1f5fa8')+T(X(.02),glide(0)-10,'plan d\'approche','font-size="12" fill="#fff" font-weight="700"');
      const gx=w*.08,gw=w*.84,gtop=sh+26,gh=h-sh-50,ias=v=>{let s=0;for(let k=0;k<=v;k+=.01)s+=wind(k+.01)[0]-wind(k)[0];return s},F=frame(gx,gtop,gw,gh,[0,100],[-30,30],[0,25,50,75,100],[-30,0,30],'position sur la finale (%)','écart de vitesse (kt)');o+=`<rect y="${n1(sh)}" width="${n1(w)}" height="${n1(h-sh)}" fill="#f4f7fa"/>`+F.o;
      let ip='';for(let k=0;k<=100;k++)ip+=(k?'L':'M')+n1(F.X(k))+' '+n1(F.Y(clamp(ias(k/100),-30,30)));o+=`<path d="${ip}" fill="none" stroke="#1f6fd1" stroke-width="2.5"/>`+C(F.X(S.x),F.Y(clamp(ias(u),-30,30)),6,'fill="#ff5a1f" stroke="#fff" stroke-width="2"');
      svgOut(c,o);const iv=ias(u),[hw,dn]=wind(u);c.note(u<.42?'Vent de face croissant : la vitesse et la hauteur augmentent. Piège : ne pas réduire la puissance !':u<.58?'Au cœur de la microrafale : forte descendance, l\'avion s\'enfonce.':crash?'Vent arrière : la vitesse chute, l\'avion passe sous le plan et touche avant la piste. Il fallait remettre les gaz dès les premiers signes.':'Vent arrière : la vitesse s\'effondre et l\'avion passe sous le plan. Remise de gaz plein pot.',u<.42?'warn':'bad');
      c.figs([['Écart de vitesse',sg(Math.round(iv)),'kt',1],['Descendance',fr(dn,0),'ft/min'],['Vent de face',fr(hw,0),'kt']]);c.fx([])}},
  tick:wxTick
});
}

{ /* ---------- La perturbation ---------- */
const ZN2=[['Avant la perturbation','beau temps, quelques cirrus','normale, commence à baisser','sud-est faible','fraîche','bonne','ok'],
  ['Tête : cirrus puis cirrostratus','voile de plus en plus épais, halo autour du soleil','en baisse','sud, se renforce','fraîche','bonne','ok'],
  ['Altostratus','nappe grise, le plafond baisse','en baisse','sud','se radoucit','moyenne','warn'],
  ['Corps : nimbostratus','pluie continue, plafond bas','en forte baisse','sud à sud-ouest, fort','se radoucit','mauvaise','bad'],
  ['Secteur chaud','stratus, bruine, brumes','stable','sud-ouest','douce et humide','médiocre','warn'],
  ['Front froid : cumulonimbus','averses violentes, grains, orages possibles','minimale puis remonte brusquement','rafales, tourne au nord-ouest','chute brutalement','très variable','bad'],
  ['Traîne','cumulus et averses isolées, éclaircies','en hausse','nord-ouest, frais','froide','excellente hors averses','ok']];
reg({id:'perturb',grp:'meteo',o:45,tab:'La perturbation',title:'Une perturbation passe sur l\'aérodrome',
  lead:'Une dépression des latitudes moyennes entraîne un front chaud puis un front froid, d\'ouest en est. Vue d\'en haut, sa bande nuageuse s\'enroule autour du centre ; vue en coupe, les ciels se succèdent toujours dans le même ordre.',
  ctl:[{k:'t',l:'Temps écoulé',min:0,max:100,v:20,f:v=>`${fr(v*.72)} h`},{t:'b',b:[['Lecture / pause',c=>{c.st.play=!c.st.play;if(c.st.play&&c.S.t>=99)c.S.t=0}]]}],
  stage:'<svg class="full"></svg>',
  ret:['Ordre des ciels : cirrus, cirrostratus (halo), altostratus, nimbostratus et pluie continue, secteur chaud (stratus, bruine), front froid (cumulonimbus, grains), traîne (averses, belle visibilité).','La pression baisse à l\'approche, se stabilise dans le secteur chaud et remonte après le front froid.','Le vent tourne à droite à chaque front : sud-est, sud, sud-ouest, puis nord-ouest.','Sur une image satellite, la bande nuageuse forme une virgule enroulée autour de la dépression.','Au Maroc, ces perturbations atlantiques touchent surtout le nord et l\'ouest du pays, d\'octobre à avril.'],
  foot:'Vue de dessus et coupe simplifiées ; pentes des fronts très exagérées.',
  init(c){c.st.t=0},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const tt=RM?0:(c.st.t||0);if(c.st.play&&c.st.fdt){S.t=Math.min(100,S.t+c.st.fdt*5);if(S.t>=100)c.st.play=false;c.sync()}
    const mh=h*.42,K=w/1900,X=km=>w*.5+km*K,xw=-1150+S.t*27,xc=xw-750,Lx=X(xw-520),Ly=mh*.2,ay=mh*.78;let o=`<rect width="${n1(w)}" height="${n1(mh)}" fill="#14273f"/>`;
    o+=`<path d="M0 ${n1(mh*.62)}C${n1(w*.2)} ${n1(mh*.55)} ${n1(w*.35)} ${n1(mh*.72)} ${n1(w*.55)} ${n1(mh*.66)}S${n1(w*.85)} ${n1(mh*.6)} ${n1(w)} ${n1(mh*.7)}V${n1(mh)}H0Z" fill="#3a4a35" opacity=".85"/>`;
    for(let k=1;k<=4;k++)o+=`<ellipse cx="${n1(Lx)}" cy="${n1(Ly)}" rx="${n1(k*w*.09)}" ry="${n1(k*mh*.13)}" fill="none" stroke="#9fb3c8" stroke-width="1" opacity=".45"/>`;
    const wfp=[[Lx,Ly],[X(xw-120),mh*.55],[X(xw),mh*1.05]],cfp=[[Lx,Ly],[X(xc+160),mh*.58],[X(xc),mh*1.05]];
    const y0f=Ly/mh,lerp=(a,b,u)=>a+(b-a)*u,xwf=y=>lerp(Lx,X(xw),clamp((y/mh-y0f)/(1.05-y0f),0,1)),xcf=y=>lerp(Lx,X(xc),clamp((y/mh-y0f)/(1.05-y0f),0,1));let cl='';
    for(let i=0;i<170;i++){const yf=y0f+(1-y0f)*WX.rnd(i,11),y=yf*mh,ahead=WX.rnd(i,13)*(120+560*Math.pow((yf-y0f)/(1-y0f),.6))*K,x=xwf(y)-30*K+ahead;cl+=C(x,y,(9+WX.rnd(i,17)*14)*Math.min(1.2,w/700),`fill="#f1f4f7" opacity="${n1(.45+.5*WX.rnd(i,19))}"`)}
    for(let i=0;i<70;i++){const y=mh*(y0f+(1.05-y0f)*WX.rnd(i,23)),x=xcf(y)+(WX.rnd(i,29)-.35)*70*K;cl+=C(x,y,7+WX.rnd(i,31)*9,`fill="#fbfcfd" opacity="${n1(.6+.4*WX.rnd(i,37))}"`)}
    for(let i=0;i<40;i++){const a=WX.rnd(i,41)*Math.PI*2,r=mh*(.05+WX.rnd(i,43)*.12);cl+=C(Lx-26+Math.cos(a)*r*1.4,Ly+6+Math.sin(a)*r,8+WX.rnd(i,47)*9,`fill="#e3e9ee" opacity="${n1(.5+.4*WX.rnd(i,53))}"`)}
    for(let i=0;i<14;i++){const y=mh*(.5+WX.rnd(i,59)*.5),x=xcf(y)-(60+WX.rnd(i,61)*480)*K;cl+=C(x,y,4+WX.rnd(i,67)*5,'fill="#f2f5f8" opacity=".8"')}
    o+=`<defs>${NB.blur('pbs',5)}<clipPath id="pmap"><rect width="${n1(w)}" height="${n1(mh)}"/></clipPath></defs><g clip-path="url(#pmap)"><g filter="url(#pbs)">${cl}</g>`;
    o+=frontL(wfp,'chaud',6)+frontL(cfp,'froid',6)+'</g>'+T(Lx,Ly+8,'D','text-anchor="middle" font-size="24" font-weight="800" fill="#ff6b6b" class="halo"')+C(X(0),ay,6,'fill="#ffcc00" stroke="#14202b" stroke-width="2"')+T(X(0)+10,ay-8,'aérodrome','font-size="12" font-weight="700" fill="#fff" class="halo"')+T(10,20,'vue de dessus, comme une image satellite','font-size="12" fill="#cfe0f1" font-weight="700"')+T(X(xc+40)-8,mh*.9,'secteur chaud','font-size="11.5" fill="#ffd9c2" text-anchor="end" opacity="'+(X(xw)-X(xc)>90?1:0)+'"');
    /* coupe */
    const sy=mh+8,gy=h-30,zk=(gy-sy-10)/10,Yz=km=>gy-km*zk,zs=d=>Math.max(0,d/180),zc=d=>d>0?0:Math.min(10,Math.pow(-d,.8)*.075),dW=x=>(x-X(xw))/K;o+=WX.sky(w,gy-sy,'day',0,sy);
    o+=WX.rain(X(xw+10),X(xw+300),Yz(.6),gy,tt,1,'rain',2)+WX.band(X(xw-30),X(xw+330),x=>Yz(Math.max(.5,zs(dW(x))*.3+.4)),x=>Yz(zs(dW(x))+3),2,3)+WX.band(X(xw+280),X(xw+640),x=>Yz(zs(dW(x))+.2),x=>Yz(zs(dW(x))+1.6),1,5,.5)+WX.band(X(xw+600),X(xw+920),x=>Yz(zs(dW(x))+.9),x=>Yz(zs(dW(x))+1.3),0,7,0);
    for(let i=0;i<4;i++){const x=X(xw+940+i*100),y=Yz(Math.min(9.3,zs(940+i*100)+2.2));o+=`<path d="M${n1(x)} ${n1(y)}c14 -3 26 -2 40 -10" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/>`}
    o+=WX.band(X(xc+120),X(xw-40),Yz(.4),Yz(1),1,9,.5)+WX.rain(X(xc+120),X(xw-60),Yz(.4),gy,tt,.4,'drizzle',1)+WX.cb(X(xc+25),Yz(.8),Yz(9.4),Math.max(80,(Yz(.8)-Yz(9.4))*.62))+WX.rain(X(xc-25),X(xc+70),Yz(.9),gy,tt,1.5,'rain',4);for(const d of [-300,-520,-740])o+=cloud(X(xc+d),Yz(1.8),48,Yz(1)-Yz(3),'#fff');
    o+=WX.ground(0,gy,w,h-gy,'grass')+frontL([[X(xw)-26,gy+8],[X(xw)+26,gy+8]],'chaud',6)+frontL([[X(xc)-26,gy+8],[X(xc)+26,gy+8]],'froid',6)+WX.runway(X(0)-26,X(0)+26,gy+1,5)+`<path d="M${n1(X(0))} ${n1(gy-2)}V${n1(sy+16)}" stroke="#ffcc00" stroke-width="2" stroke-dasharray="4 4"/>`+WX.badge(X(0),gy+20,'aérodrome','#14202b','middle',12)+T(10,sy+18,'vue en coupe, d\'ouest en est','font-size="12" fill="#0b2a4a" font-weight="700" class="halo"');
    const aw=-xw,ac=-xc,z=aw>900?0:aw>600?1:aw>300?2:aw>0?3:ac>60?4:ac>-80?5:6,Z=ZN2[z];
    svgOut(c,o);c.note(`<b>${Z[0]}</b> : ${Z[1]}. Pression ${Z[2]}, vent ${Z[3]}, température ${Z[4]}, visibilité ${Z[5]}.`,Z[6]);c.figs([['Temps écoulé',fr(S.t*.72),'h'],['Zone',Z[0].split(' :')[0],'']]);c.fx([])},
  tick:wxTick
});
}
