/* ===== Performances : compléments ===== */
{ /* --- Lire un abaque --- */
const d1=(T,Z)=>280*(1+.1*Z/1000)*(1+.1*(T-(15-2*Z/1000))/10),fm=m=>(m/1043)**2,fw=v=>{const e=v>0?.5*v:1.5*v;return Math.pow(Math.max(.2,1-e/55),2)};
reg({id:'abaque',grp:'perf',tab:'Lire un abaque',title:'Lire un abaque de décollage',
  lead:'Les manuels de vol donnent les performances sous forme d\'abaques : on entre par la température, on suit les lignes de panneau en panneau. Abaque fictif, cohérent avec l\'onglet Décollage et atterrissage.',
  ctl:[{k:'T',l:'Température',min:-10,max:45,v:30,u:'°C'},{k:'Z',l:'Altitude pression',min:0,max:8000,st:500,v:2000,u:'ft'},{k:'m',l:'Masse',min:750,max:1043,st:5,v:950,u:'kg'},{k:'v',l:'Vent (− = arrière)',min:-5,max:20,v:10,f:v=>v<0?`${-v} kt arrière`:`${v} kt de face`}],
  stage:'<svg class="full"></svg>',
  ret:['Un abaque se lit de gauche à droite, en suivant les lignes guides de chaque panneau, sans jamais sauter de panneau.','Entre deux courbes, on interpole à vue ; en cas de doute, on prend la valeur la plus pénalisante.','Les abaques supposent un avion et un moteur en bon état, une piste en dur sèche et une technique d\'essai : on ajoute les corrections et les marges.','Les abaques intègrent souvent déjà la règle des 50 % du vent de face et 150 % du vent arrière : lis leurs notes.'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const pw=(w-90)/4,x0=60,y0=26,ph=h-80,Y=d=>y0+ph-(d/900)*ph,P=i=>x0+i*pw;let o='';
    const v1=d1(S.T,S.Z),v2=v1*fm(S.m),v3=v2*fw(S.v),v4=v3/.56;
    for(let i=0;i<4;i++)o+=`<rect x="${n1(P(i)+4)}" y="${y0}" width="${n1(pw-8)}" height="${n1(ph)}" fill="var(--bg)" stroke="var(--line)"/>`;
    for(let d=0;d<=900;d+=100)o+=L(x0,Y(d),x0+4*pw,Y(d),'class="gl"')+T(x0-6,Y(d)+4,fr(d),'text-anchor="end" class="tk"');
    const X1=tt=>P(0)+8+(tt+10)/55*(pw-16);for(let z=0;z<=8000;z+=2000){const pts=[];for(let tt=-10;tt<=45;tt+=5)pts.push([X1(tt),Y(d1(tt,z))]);o+=`<path d="${PL(pts)}" fill="none" stroke="var(--skyi)" stroke-width="1.5"/>`+T(X1(45)-2,Y(d1(45,z))-4,fr(z)+' ft','text-anchor="end" class="tk halo"')}
    for(const tt of [-10,0,10,20,30,40])o+=T(X1(tt),y0+ph+16,tt+'°','text-anchor="middle" class="tk"');
    const X2=m=>P(1)+8+(1043-m)/(1043-750)*(pw-16);for(let d=100;d<=900;d+=100){const pts=[];for(let m=1043;m>=750;m-=20)pts.push([X2(m),Y(d*fm(m))]);o+=`<path d="${PL(pts)}" fill="none" stroke="var(--line)"/>`}
    for(const m of [1043,950,850,750])o+=T(X2(m),y0+ph+16,fr(m),'text-anchor="middle" class="tk"');
    const X3=v=>P(2)+8+(v+5)/25*(pw-16);for(let d=100;d<=900;d+=100){const pts=[];for(let v=-5;v<=20;v++)pts.push([X3(v),Y(d*fw(v)/fw(0))]);o+=`<path d="${PL(pts)}" fill="none" stroke="var(--line)"/>`}
    for(const v of [-5,0,10,20])o+=T(X3(v),y0+ph+16,v+' kt','text-anchor="middle" class="tk"');o+=L(X3(0),y0,X3(0),y0+ph,'stroke="var(--mut)" stroke-dasharray="3 3"');
    const X4=f=>P(3)+8+f*(pw-16);for(let d=100;d<=900;d+=100)o+=L(X4(0),Y(d*.56),X4(1),Y(d),'stroke="var(--line)"');o+=T(X4(0),y0+ph+16,'sol','text-anchor="middle" class="tk"')+T(X4(1),y0+ph+16,'15 m','text-anchor="middle" class="tk"');
    ['Température et altitude','Masse','Vent','Passage des 15 m'].forEach((t,i)=>o+=T(P(i)+pw/2,y0-8,t,'text-anchor="middle" font-weight="600" font-size="13"'));
    const pth=[[X1(S.T),y0+ph],[X1(S.T),Y(v1)],[X2(1043),Y(v1)]];for(let m=1043;m>=S.m;m-=5)pth.push([X2(m),Y(v1*fm(m))]);pth.push([X2(S.m),Y(v2)],[X3(0),Y(v2)]);
    if(S.v>=0)for(let v=0;v<=S.v;v+=.5)pth.push([X3(v),Y(v2*fw(v)/fw(0))]);else for(let v=0;v>=S.v;v-=.5)pth.push([X3(v),Y(v2*fw(v)/fw(0))]);
    pth.push([X3(S.v),Y(v3)],[X4(0),Y(v3)],[X4(1),Y(v4)],[x0+4*pw,Y(v4)]);o+=`<path d="${PL(pth)}" fill="none" stroke="#ff5a1f" stroke-width="3"/>`+C(x0+4*pw,Y(v4),6,'fill="#ff5a1f"')+T(x0+4*pw-6,Y(v4)-10,`${fr(v4)} m`,'text-anchor="end" font-weight="700" class="halo"');
    svgOut(c,o);c.note(`Roulement ${fr(v3)} m, distance de décollage jusqu'à 15 m : <b>${fr(v4)} m</b> (avant marge de sécurité).`,'');
    c.figs([['Roulement (réf.)',fr(v1),'m'],['Après masse',fr(v2),'m'],['Après vent',fr(v3),'m'],['Passage 15 m',fr(v4),'m',1]]);
    c.fx([['Masse','distance ∝ (m / m réf.)²',`(${S.m} / 1 043)² = × ${fr(fm(S.m),2)}`],['Vent retenu','50 % du vent de face, 150 % du vent arrière',`× ${fr(fw(S.v)/fw(0),2)}`]])}
});
}

{ /* --- Carburant, autonomie et réserves --- */
reg({id:'carburant',grp:'perf',tab:'Carburant et réserves',title:'Carburant, autonomie et réserves',
  lead:'Combien d\'essence embarquer ? Roulage, trajet, dégagement, réserve finale et marge : chaque bloc s\'empile, et le total doit tenir dans les réservoirs.',
  ctl:[{k:'cs',l:'Consommation en croisière',min:20,max:45,v:30,u:'L/h'},{k:'tv',l:'Temps de vol prévu',min:10,max:240,st:5,v:75,u:'min'},{k:'td',l:'Temps vers le dégagement',min:0,max:90,st:5,v:20,u:'min'},{k:'nuit',t:'s',l:'Réserve finale',v:'30',o:[['30','Jour : 30 minutes'],['45','Nuit : 45 minutes']]},{k:'mg',l:'Marge supplémentaire',min:0,max:60,st:5,v:15,u:'min'},{k:'cap',l:'Carburant utilisable embarqué',min:40,max:200,st:5,v:120,u:'L'}],
  stage:'<svg class="full"></svg>',
  ret:['On embarque au moins : roulage + trajet + dégagement + réserve finale, plus une marge pour l\'imprévu (vent, attente, déroutement).','Réserve finale de l\'OACI pour les vols VFR de l\'aviation générale : 30 minutes de jour, 45 minutes de nuit, à la consommation de croisière.','On vérifie le carburant à vue avant le départ : les jauges d\'un avion léger sont peu précises.','Le carburant pèse : 0,72 kg par litre d\'AVGAS ; il entre dans le devis de masse et centrage.'],
  foot:'Réserve finale d\'après l\'Annexe 6 de l\'OACI (partie II, aviation générale). Vérifie les exigences marocaines et celles de ton aéroclub.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const cm=S.cs/60,B=[['Roulage',3,'#9aa2a9'],['Trajet',S.tv*cm,'#2563eb'],['Dégagement',S.td*cm,'#0b9a87'],['Réserve finale',+S.nuit*cm,'#e08a00'],['Marge',S.mg*cm,'#7c3aed']],tot=B.reduce((a,b)=>a+b[1],0),ok=tot<=S.cap,mx=Math.max(tot,S.cap)*1.1,bx=60,bw=w-120,by=h*.35,bh=60;
    let o='',x=bx;for(const [n,v,col] of B){const ww=v/mx*bw;o+=`<rect x="${n1(x)}" y="${n1(by)}" width="${n1(ww)}" height="${bh}" fill="${col}"/>`;if(ww>84)o+=T(x+ww/2,by+bh/2-2,n,'text-anchor="middle" fill="#fff" font-weight="600" font-size="13"')+T(x+ww/2,by+bh/2+16,`${fr(v)} L`,'text-anchor="middle" fill="#fff" font-size="13"');x+=ww}
    const cx2=bx+S.cap/mx*bw;o+=L(cx2,by-30,cx2,by+bh+30,'stroke="var(--ink)" stroke-width="3"')+T(cx2,by-36,`réservoirs : ${S.cap} L`,'text-anchor="middle" font-weight="700" class="halo"');
    o+=T(bx,by+bh+56,`Total nécessaire : ${fr(tot)} L (${fr(tot*.72)} kg)`,`font-weight="700" font-size="18" fill="${ok?'var(--ok)':'var(--bad)'}"`);
    const end=S.cap/cm;o+=T(bx,by+bh+84,`Autonomie avec ${S.cap} L : ${Math.floor(end/60)} h ${String(Math.round(end%60)).padStart(2,'0')} (case 19 du plan de vol : E/${String(Math.floor(end/60)).padStart(2,'0')}${String(Math.round(end%60)).padStart(2,'0')})`,'class="tk"');
    svgOut(c,o);c.note(ok?`Carburant suffisant : il reste ${fr(S.cap-tot)} L au-delà du minimum.`:`Carburant insuffisant : il manque ${fr(tot-S.cap)} L. Réduis l'étape, prévois une escale ou embarque plus.`,ok?'ok':'bad');
    c.figs([['Nécessaire',fr(tot),'L',1],['Embarqué',fr(S.cap),'L'],['Autonomie',`${Math.floor(end/60)} h ${String(Math.round(end%60)).padStart(2,'0')}`,'']]);
    c.fx([['Consommation','carburant = consommation × temps',`${S.cs} L/h × ${S.tv} min = ${fr(S.tv*cm)} L`],['Autonomie','t = carburant / consommation',`${S.cap} / ${S.cs} = ${fr(S.cap/S.cs,2)} h`],['Masse','m = L × 0,72',`${fr(tot)} L ≈ ${fr(tot*.72)} kg`]])}
});
}

{ /* --- Vitesse indiquée, propre et sol --- */
reg({id:'vitesses',grp:'perf',tab:'Vitesses Vi, Vp, Vs',title:'Vitesse indiquée, vitesse propre et vitesse sol',
  lead:'Le badin mesure la pression dynamique : en altitude, l\'air est moins dense et l\'avion vole plus vite qu\'il ne l\'indique. Le vent, lui, change la vitesse sol.',
  ctl:[{k:'vi',l:'Vitesse indiquée Vi',min:50,max:150,v:100,u:'kt'},{k:'z',l:'Altitude pression',min:0,max:12000,st:500,v:6000,u:'ft'},{k:'t',l:'Température',min:-20,max:40,v:15,u:'°C'},{k:'ve',l:'Vent effectif (− = arrière)',min:-30,max:30,v:10,f:v=>v<0?`${-v} kt arrière`:`${v} kt de face`}],
  stage:'<svg class="full"></svg>',
  ret:['Les vitesses limites du badin (décrochage, volets, VNO, VNE) sont des vitesses indiquées : elles ne changent pas avec l\'altitude.','Vitesse propre ≈ vitesse indiquée + 2 % par tranche de 1 000 ft ; plus il fait chaud, plus l\'écart grandit.','C\'est la vitesse propre qui sert au triangle des vitesses ; la vitesse sol sert à calculer les temps de vol.','Arcs du badin : blanc (volets sortis possibles), vert (utilisation normale), jaune (air calme seulement), trait rouge (VNE).'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const p=pISA(S.z),sig=(p/1013.25)*(288.15/(S.t+273.15)),vp=S.vi/Math.sqrt(sig),vs=vp-S.ve,ap=S.vi*(1+.02*S.z/1000),r=Math.min(w*.2,h*.34,140),cx=w*.28,cy=h*.48;
    let o=asi(cx,cy,r,S.vi)+T(cx,cy+r+26,'Badin : vitesse indiquée','text-anchor="middle" font-weight="700" class="halo"');
    const lab=[['VSO 40 kt','décrochage, volets sortis'],['VS1 48 kt','décrochage, lisse'],['VFE 85 kt','volets sortis max'],['VNO 127 kt','début de l\'arc jaune'],['VNE 160 kt','à ne jamais dépasser']];
    const bx=w*.56,bw=w*.38,mx=Math.max(vp,vs,S.vi)*1.15;[['Vi indiquée',S.vi,'var(--mut)'],['Vp propre',vp,'#2563eb'],['Vs sol',vs,'#0b9a87']].forEach(([n,v,col],i)=>{const y=h*.28+i*70;o+=T(bx,y-8,n,'font-weight="600"')+`<rect x="${n1(bx)}" y="${n1(y)}" width="${n1(Math.max(0,v)/mx*bw)}" height="26" rx="6" fill="${col}"/>`+T(bx+Math.max(0,v)/mx*bw+8,y+19,`${fr(v)} kt`,'font-weight="700"')});
    o+=T(bx,h*.28+3*70,lab.map(l=>l[0]).join(' · '),'class="tk"');svgOut(c,o);
    c.note(`À ${fr(S.z)} ft et ${S.t} °C, l'avion vole à ${fr(vp)} kt dans l'air pour ${S.vi} kt indiqués ; avec ${Math.abs(S.ve)} kt de vent ${S.ve>=0?'de face':'arrière'}, il avance à ${fr(vs)} kt par rapport au sol.`,'');
    c.extra(`<h3 class="sub" style="margin-top:0">Les vitesses caractéristiques</h3><ul class="lgd" style="columns:1;padding-left:1.1em">${VDEF.map(([a,b])=>`<li><b>${a}</b> : ${b}</li>`).join('')}</ul><p style="font-size:14px">Conversion : 1 kt = 1,852 km/h ; de tête, km/h ≈ kt × 2 − 10 %. Ici, ${fr(vp)} kt ≈ ${fr(vp*1.852)} km/h.</p>`);
    c.figs([['Vi',fr(S.vi),'kt'],['Vp',fr(vp),'kt',1],['Vs',fr(vs),'kt'],['Densité σ',fr(sig,3),''],['Règle des 2 %',fr(ap),'kt'],['Écart',sg(vp-S.vi),'kt']]);
    c.fx([['Vitesse propre','Vp = Vi / √σ',`${S.vi} / √${fr(sig,3)} = <b>${fr(vp)} kt</b>`],['Règle pratique','Vp ≈ Vi × (1 + 0,02 × altitude / 1 000 ft)',`${S.vi} × ${fr(1+.02*S.z/1000,2)} ≈ ${fr(ap)} kt`],['Vitesse sol','Vs = Vp − vent effectif',`${fr(vp)} − (${S.ve}) = <b>${fr(vs)} kt</b>`]])}
});
}
