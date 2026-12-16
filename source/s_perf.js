/* ===== Performances ===== */
{ /* --- Masse et centrage --- */
const MTOW=1043,DENS=.72,ARM={av:.94,ar:1.85,bg:2.41,fu:1.22};
const fwd=m=>m<=885?.89:.89+(m-885)/(MTOW-885)*(.978-.89),AFT=1.201;
const inside=(x,m)=>m>=600&&m<=MTOW+1e-6&&x>=fwd(m)-1e-6&&x<=AFT+1e-6;
function calc(S){
  const fuK=S.fu*DENS,burn=Math.min(S.burn,S.fu),ldK=(S.fu-burn)*DENS;
  const rows=[['Avion à vide',680,.98],['Avant (pilote + passager)',S.av,ARM.av],['Arrière',S.ar,ARM.ar],['Bagages',S.bg,ARM.bg],[`Carburant ${fr(S.fu)} L`,fuK,ARM.fu]];
  const m=rows.reduce((a,r)=>a+r[1],0),M=rows.reduce((a,r)=>a+r[1]*r[2],0),mL=m-fuK+ldK,ML=M-(fuK-ldK)*ARM.fu,mZ=m-fuK,MZ=M-fuK*ARM.fu;
  return {rows,m,M,x:M/m,mL,ML,xL:ML/mL,mZ,xZ:MZ/mZ,fuK,ldK,burn};
}
reg({id:'centrage',grp:'perf',tab:'Masse et centrage',title:'Devis de masse et centrage',
  lead:'Charge l\'avion, place le carburant : le centre de gravité doit rester dans l\'enveloppe au décollage et à l\'atterrissage. Avion fictif de type quadriplace école, bras en mètres derrière la référence.',
  ctl:[{k:'av',l:'Pilote et passager avant',min:50,max:220,v:160,u:'kg'},{k:'ar',l:'Passagers arrière',min:0,max:220,v:70,u:'kg'},{k:'bg',l:'Bagages',min:0,max:80,v:20,u:'kg'},{k:'fu',l:'Carburant au départ',min:0,max:200,st:5,v:150,u:'L'},{k:'burn',l:'Carburant consommé en vol',min:0,max:200,st:5,v:60,u:'L'},
    {t:'b',b:[['Seul à bord, pleins faits',c=>Object.assign(c.S,{av:85,ar:0,bg:5,fu:200,burn:60})],['Quatre adultes',c=>Object.assign(c.S,{av:170,ar:160,bg:30,fu:120,burn:50})]]}],
  stage:'<svg class="full"></svg>',
  ret:['Moment = masse × bras ; centre de gravité = somme des moments / masse totale.','Vérifier le centrage au décollage et à l\'atterrissage : le carburant consommé déplace le centre de gravité.','Des bagages ou des passagers à l\'arrière reculent le centre de gravité ; au-delà de la limite arrière, l\'avion devient instable.','La masse maximale au décollage est une limite structurale et de performances : la dépasser n\'est jamais acceptable.'],
  foot:'Avion et données fictifs à but pédagogique (masse à vide 680 kg, MTOW 1 043 kg, AVGAS 0,72 kg/L). Pour un vol réel, utilise le manuel de vol et la fiche de pesée de ton avion.',
  up(c){
    const S=c.S,r=calc(S),w=c.w,h=c.h;if(!w||!h)return;
    const hs=Math.max(110,h*.28),ax0=40,ax1=w-30,AX=v=>ax0+(v+.4)/3.4*(ax1-ax0),yb=hs*.58;
    const FP=p=>[AX(p[0]),p[1]];let o=`<g filter="url(#f-sh2)"><path d="${PL([[-.4,yb+22],[-.4,yb-26],[.25,yb-30],[.6,yb-52],[2.4,yb-52],[3.0,yb-30],[3.0,yb+22]].map(FP))}" fill="url(#g-body)" fill-opacity=".75" stroke="#2b3743" stroke-width="1.5"/></g><path d="${PL([[.32,yb-31],[.62,yb-49],[.95,yb-49],[.95,yb-31]].map(FP))}Z" fill="url(#g-glass)" opacity=".8"/><path d="${PL([[1.05,yb-49],[1.75,yb-49],[1.75,yb-33],[1.05,yb-33]].map(FP))}Z" fill="url(#g-glass)" opacity=".8"/><path d="${PL([[1.85,yb-49],[2.35,yb-49],[2.7,yb-33],[1.85,yb-33]].map(FP))}Z" fill="url(#g-glass)" opacity=".8"/><path d="${PL([[-.4,yb+4],[3,yb+4]].map(FP))}" stroke="#2b3743" stroke-width="1" opacity=".4"/>`;
    o+=L(AX(-.4),yb+34,AX(3),yb+34,'class="ax"');for(let v=0;v<=3;v+=.5)o+=L(AX(v),yb+34,AX(v),yb+39,'class="ax"')+T(AX(v),yb+54,fr(v,1)+' m','text-anchor="middle" class="tk"');
    o+=`<rect x="${n1(AX(fwd(r.m)))}" y="${n1(yb+30)}" width="${n1(AX(AFT)-AX(fwd(r.m)))}" height="8" fill="var(--ok)" opacity=".45"/>`;
    const st=[['Avant',S.av,ARM.av],['Arrière',S.ar,ARM.ar],['Bagages',S.bg,ARM.bg],['Carbu.',r.fuK,ARM.fu]];
    st.forEach(([n,m,a],i)=>{const X=AX(a),rr=4+Math.sqrt(m)*1.1,yy=yb-6+(i===3?18:0);o+=C(X,yy,rr,`fill="${i===3?'#e0a100':'var(--skyi)'}" opacity=".75"`)+T(X+(i===3?rr+6:0),i===3?yy+5:yy-rr-6,`${n} ${fr(m)}`,`text-anchor="${i===3?'start':'middle'}" class="tk halo"`)});
    o+=`<path d="M${n1(AX(r.x))} ${n1(yb+28)}l-8 -14h16Z" fill="#ff5a1f" stroke="#fff"/>`+T(AX(r.x),yb-62,'CG '+fr(r.x,3)+' m','text-anchor="middle" font-weight="700" class="halo"');
    const F=frame(64,hs+16,w-96,h-hs-66,[.85,1.25],[650,1100],[.9,1,1.1,1.2],[700,800,900,1000,1100],'Centrage (m)','Masse (kg)',v=>fr(v,1),v=>fr(v));
    o+=F.o+`<path d="${PL([[.89,650],[.89,885],[.978,MTOW],[AFT,MTOW],[AFT,650]].map(p=>[F.X(p[0]),F.Y(p[1])]))}" fill="var(--ok)" fill-opacity=".12" stroke="var(--ok)" stroke-width="2"/>`;
    o+=T(F.X(1.04),F.Y(MTOW)-8,'MTOW 1 043 kg','text-anchor="middle" class="tk halo"');
    const pts=[[r.x,r.m,'Décollage','#ff5a1f'],[r.xL,r.mL,'Atterrissage','#0b9a87'],[r.xZ,r.mZ,'Sans carburant','var(--mut)']];
    o+=`<path d="${PL(pts.map(p=>[F.X(clamp(p[0],.85,1.25)),F.Y(clamp(p[1],650,1100))]))}" fill="none" stroke="var(--mut)" stroke-dasharray="4 4"/>`;
    pts.forEach(([x,m,t,col],i)=>{const X=F.X(clamp(x,.85,1.25)),Y=F.Y(clamp(m,650,1100)),ok=inside(x,m);o+=C(X,Y,i===2?5:7,`fill="${ok?col:'var(--bad)'}" stroke="#fff" stroke-width="2"`)+T(X+11,Y+(i===1?16:i===2?16:-6),t,`class="halo" font-weight="600" fill="${ok?'var(--ink)':'var(--bad)'}"`)});
    const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
    const pb=[];if(r.m>MTOW)pb.push(`masse au décollage ${fr(r.m)} kg > MTOW (${fr(r.m-MTOW)} kg de trop)`);
    if(!inside(r.x,Math.min(r.m,MTOW)))pb.push(`centrage au décollage hors limites (${r.x<fwd(r.m)?'trop avant':'trop arrière'})`);
    if(!inside(r.xL,r.mL))pb.push('centrage à l\'atterrissage hors limites');
    if(S.bg>54)pb.push('bagages > 54 kg');if(S.burn>S.fu)pb.push('consommation supérieure au carburant embarqué');
    c.note(pb.length?'Vol impossible en l\'état : '+pb.join(' ; ')+'.':'Dans l\'enveloppe au décollage et à l\'atterrissage.',pb.length?'bad':'ok');
    c.figs([['Masse décollage',fr(r.m),'kg',1],['Centrage décollage',fr(r.x,3),'m'],['Marge sous MTOW',fr(MTOW-r.m),'kg'],['Masse atterrissage',fr(r.mL),'kg'],['Centrage atterrissage',fr(r.xL,3),'m'],['Carburant',fr(r.fuK),'kg']]);
    c.extra(`<table><thead><tr><th>Poste</th><th>Masse (kg)</th><th>Bras (m)</th><th>Moment (m·kg)</th></tr></thead><tbody>${r.rows.map(([n,m,a])=>`<tr><td>${n}</td><td>${fr(m)}</td><td>${fr(a,2)}</td><td>${fr(m*a)}</td></tr>`).join('')}<tr class="tot"><td>Total décollage</td><td>${fr(r.m)}</td><td>${fr(r.x,3)}</td><td>${fr(r.M)}</td></tr><tr><td>Atterrissage (−${fr(r.burn)} L)</td><td>${fr(r.mL)}</td><td>${fr(r.xL,3)}</td><td>${fr(r.ML)}</td></tr></tbody></table>`);
    c.fx([['Masse du carburant','m = volume × 0,72',`${fr(S.fu)} L × 0,72 = <b>${fr(r.fuK)} kg</b>`],
      ['Moment','M = masse × bras',`par exemple bagages : ${fr(S.bg)} × 2,41 = ${fr(S.bg*2.41)} m·kg`],
      ['Centre de gravité','x CG = Σ moments / Σ masses',`${fr(r.M)} / ${fr(r.m)} = <b>${fr(r.x,3)} m</b>`],
      ['Limite avant à cette masse','interpolée entre 0,89 m (885 kg) et 0,978 m (1 043 kg)',`à ${fr(r.m)} kg : ${fr(fwd(r.m),3)} m ; limite arrière : 1,201 m`]]);
  }
});
}

{ /* --- Distances de décollage et d'atterrissage --- */
const SURF={dur:['Piste en dur sèche',1,1],herbe:['Herbe courte sèche',1.2,1.15],herbem:['Herbe mouillée',1.3,1.35],mou:['Sol mou ou neige',1.25,1.25]};
function calc(S){
  const to=S.ph==='to',Zp=S.zt+(1013.25-S.qnh)*28,Ti=15-2*Zp/1000,DA=Zp+120*(S.t-Ti),V=to?55:65,base=to?500:400,roll=to?.56:.45;
  const Ve=S.v>0?.5*S.v:1.5*S.v,fw=Math.pow(Math.max(.2,1-Ve/V),2);
  const st=[['Base du manuel (1 043 kg, niveau de la mer, ISA)',1,base],['Masse',to?(S.m/1043)**2:S.m/1043],['Altitude pression',1+(to?.1:.05)*Zp/1000],['Température',Math.max(.6,1+(to?.1:.05)*(S.t-Ti)/10)],['Surface',SURF[S.sol][to?1:2]],['Pente',Math.max(.8,to?1+.05*S.pe:1-.05*S.pe)],['Vent',fw]];
  let d=base;for(const s of st){if(s[2]==null){d*=s[1];s[2]=d}}
  const brute=d,fin=S.mg?brute*(to?1.33:1.43):brute;if(S.mg)st.push([`Marge de sécurité ×${to?'1,33':'1,43'}`,to?1.33:1.43,fin]);
  return {to,Zp,Ti,DA,V,Ve,fw,st,brute,fin,roll};
}
reg({id:'distances',grp:'perf',tab:'Décollage et atterrissage',title:'Distances de décollage et d\'atterrissage',
  lead:'Pars de la distance du manuel et applique les corrections : masse, altitude, température, surface, pente et vent. Coefficients de type « règles du pouce », pour un avion fictif.',
  ctl:[{k:'ph',t:'s',l:'Phase',v:'to',o:[['to','Décollage (jusqu\'au passage des 15 m)'],['ld','Atterrissage (depuis 15 m jusqu\'à l\'arrêt)']]},
    {k:'m',l:'Masse',min:750,max:1043,v:1000,u:'kg'},{k:'zt',l:'Altitude du terrain',min:0,max:8000,st:100,v:1500,u:'ft'},{k:'qnh',l:'QNH',min:980,max:1040,v:1008,u:'hPa'},
    {k:'t',l:'Température',min:-10,max:45,v:32,u:'°C'},{k:'v',l:'Vent (− = arrière)',min:-10,max:25,v:6,u:'kt',f:v=>v<0?`${-v} kt arrière`:`${v} kt de face`},
    {k:'pe',l:'Pente (+ = montante)',min:-3,max:3,st:.5,v:0,u:'%',d:1},{k:'sol',t:'s',l:'Surface',v:'herbe',o:Object.entries(SURF).map(([k,v])=>[k,v[0]])},
    {k:'piste',l:'Longueur de piste disponible',min:300,max:1500,st:10,v:750,u:'m'},{k:'mg',t:'c',l:'Appliquer la marge de sécurité',v:true}],
  stage:'<svg class="full"></svg>',
  ret:['Chaud, haut et lourd : les trois allongent fortement les distances, et ils s\'additionnent.','L\'herbe mouillée et le sol mou sont pénalisants, surtout à l\'atterrissage où les freins perdent leur efficacité.','On ne compte que la moitié du vent de face, mais une fois et demie le vent arrière : un vent arrière de 10 % de la vitesse allonge la distance d\'environ 20 %.','Les chiffres du manuel sont obtenus avec un avion neuf et un pilote d\'essai : d\'où les marges de 1,33 au décollage et 1,43 à l\'atterrissage.'],
  foot:'Corrections inspirées des tableaux de facteurs publiés pour l\'aviation légère (type CAA Safety Sense 7). Valeurs indicatives : pour un vol réel, les abaques du manuel de vol font foi.',
  up(c){
    const S=c.S,r=calc(S),w=c.w,h=c.h;if(!w||!h)return;
    const span=Math.max(S.piste,r.fin)*1.1,x0=28,k=(w-56)/span,gy=h*.66,h15=Math.min(120,h*.3),X=d=>x0+d*k;
    let o=`<defs><linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb0e0"/><stop offset="1" stop-color="#dcebf6"/></linearGradient><pattern id="dhat" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="#ff5a1f" opacity=".45"/></pattern></defs>`;
    o+=`<rect width="${w}" height="${n1(gy)}" fill="url(#g-sky)" opacity=".85"/><rect y="${n1(gy)}" width="${w}" height="${n1(h-gy)}" fill="url(#g-grass)"/>`;
    o+=`<rect x="${n1(X(0))}" y="${n1(gy-4)}" width="${n1(S.piste*k)}" height="10" fill="${S.sol==='dur'?'#4a5560':'#5f8a45'}" stroke="#2d3740"/>`;
    if(r.fin>S.piste)o+=`<rect x="${n1(X(S.piste))}" y="${n1(gy-4)}" width="${n1((r.fin-S.piste)*k)}" height="10" fill="#d62f2f" opacity=".55"/>`;
    o+=L(X(0),gy-h15,X(span),gy-h15,'stroke="#fff" stroke-dasharray="6 6" stroke-width="1.5"')+T(10,gy-h15-8,'hauteur 15 m (exagérée)','fill="#1d2f40" font-size="13"');
    const b=r.brute,rl=b*r.roll;
    if(S.mg&&r.fin>b)o+=`<rect x="${n1(X(b))}" y="${n1(gy-14)}" width="${n1((r.fin-b)*k)}" height="12" fill="url(#dhat)"/>`+T(X((b+r.fin)/2),gy-20,'marge','text-anchor="middle" fill="#1d2f40" font-size="13" font-weight="600"');
    if(r.to)o+=`<path d="M${n1(X(0))} ${n1(gy-6)}L${n1(X(rl))} ${n1(gy-6)}Q${n1(X(rl+(b-rl)*.55))} ${n1(gy-6)} ${n1(X(b))} ${n1(gy-h15)}" fill="none" stroke="#ff5a1f" stroke-width="4"/>`;
    else o+=`<path d="M${n1(X(0))} ${n1(gy-h15)}Q${n1(X((b-rl)*.7))} ${n1(gy-10)} ${n1(X(b-rl))} ${n1(gy-6)}L${n1(X(b))} ${n1(gy-6)}" fill="none" stroke="#ff5a1f" stroke-width="4"/>`;
    const px=r.to?X(b):X(b),py=r.to?gy-h15:gy-6,dir=r.to?-.35:0;
    o+=`<g transform="translate(${n1(px)} ${n1(py)}) rotate(${n1(dir*30)})"><path d="M-22 -2L12 -4L20 0L12 4L-22 3Z" fill="#fff" stroke="#1d2f40"/><path d="M-4 -3L2 -14L6 -14L4 -3Z" fill="#fff" stroke="#1d2f40"/><path d="M-22 -2L-26 -12L-20 -12L-16 -2Z" fill="#fff" stroke="#1d2f40"/></g>`;
    o+=T(X(rl/2),gy+28,r.to?`roulage ${fr(rl)} m`:'',`text-anchor="middle" fill="#14240c" font-size="13" font-weight="600"`);
    o+=T(X(0),gy+48,`piste disponible ${fr(S.piste)} m`,'fill="#14240c" font-weight="700"');
    o+=L(X(S.piste),gy-30,X(S.piste),gy+12,'stroke="#14240c" stroke-width="2"');
    o+=T(X(Math.min(r.fin,span*.97)),gy-h15-26,`${r.to?'décollage':'atterrissage'} ${fr(r.fin)} m`,`text-anchor="end" font-weight="700" fill="${r.fin>S.piste?'#a51d1d':'#1d2f40'}"`);
    const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
    const mx=Math.max(S.piste,...r.st.map(s=>s[2]));
    c.extra(`<h3 class="sub" style="margin-top:0">Corrections successives</h3>${r.st.map(([n,f,d],i)=>`<div class="bar"><span>${n}<small>${i?'× '+fr(f,2):'manuel'}</small></span><div><i style="width:${n1(d/mx*100)}%;background:${i===r.st.length-1?'#ff5a1f':'var(--skyi)'}"></i></div><b>${fr(d)} m</b></div>`).join('')}<div class="bar"><span>Piste disponible</span><div><i style="width:${n1(S.piste/mx*100)}%;background:var(--ok)"></i></div><b>${fr(S.piste)} m</b></div>`);
    const mg=S.piste-r.fin;
    c.note(mg>=0?`Faisable : il reste ${fr(mg)} m de piste.`:`Piste trop courte : il manque ${fr(-mg)} m.`,mg>=0?(mg<100?'warn':'ok'):'bad');
    c.figs([['Altitude pression',fr(r.Zp),'ft'],['Température ISA',fr(r.Ti,1),'°C'],['Altitude-densité',fr(r.DA),'ft'],['Distance brute',fr(r.brute),'m'],['Avec marge',fr(r.fin),'m',1],['Reste',sg(mg),'m']]);
    c.fx([['Altitude pression','Zp = Zt + (1013 − QNH) × 28 ft',`${fr(S.zt)} + (1013 − ${S.qnh}) × 28 = <b>${fr(r.Zp)} ft</b>`],
      ['Température standard','T ISA = 15 − 2 × Zp / 1 000',`15 − 2 × ${fr(r.Zp/1000,2)} = <b>${fr(r.Ti,1)} °C</b> (écart ${sg(S.t-r.Ti,1)} °C)`],
      ['Altitude-densité','Zd ≈ Zp + 120 × (T − T ISA)',`${fr(r.Zp)} + 120 × ${fr(S.t-r.Ti,1)} = <b>${fr(r.DA)} ft</b>`],
      ['Vent','facteur = (1 − V vent retenu / V)²',`vent retenu ${sg(r.Ve,1)} kt sur ${r.V} kt → × ${fr(r.fw,2)}`],
      [r.to?'Coefficients au décollage':'Coefficients à l\'atterrissage',r.to?'+20 % par 10 % de masse · +10 % par 1 000 ft · +10 % par 10 °C':'+10 % par 10 % de masse · +5 % par 1 000 ft · +5 % par 10 °C',r.to?'herbe sèche +20 %, mouillée +30 %, pente montante +5 % par %':'herbe sèche +15 %, mouillée +35 %, pente descendante +5 % par %']]);
  }
});
}
