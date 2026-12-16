/* ===== Performances : distances déclarées, montée et plané ===== */
{ /* --- Les distances déclarées d'une piste --- */
const DD={tora:['TORA','Distance de roulement utilisable au décollage','#1f6fd1'],toda:['TODA','Distance utilisable au décollage','#0b9a87'],asda:['ASDA','Distance utilisable pour l\'accélération-arrêt','#e08a00'],lda:['LDA','Distance utilisable à l\'atterrissage','#7c3aed']};
reg({id:'pistes',grp:'perf',o:5,tab:'La piste et ses distances',title:'La piste : numéros, marques et distances déclarées',
  lead:'Une piste ne se résume pas à sa longueur. Le seuil peut être décalé, un prolongement d\'arrêt ou un prolongement dégagé peuvent s\'ajouter. Chaque distance publiée sert à une vérification différente.',
  ctl:[{k:'q',l:'Orientation magnétique (QFU)',min:10,max:180,st:1,v:94,u:'°'},{k:'L',l:'Longueur de la piste',min:600,max:2200,st:50,v:1200,u:'m'},{k:'dt',l:'Seuil décalé',min:0,max:400,st:10,v:150,u:'m'},
    {k:'sw',l:'Prolongement d\'arrêt (SWY)',min:0,max:300,st:10,v:100,u:'m'},{k:'cw',l:'Prolongement dégagé (CWY)',min:0,max:400,st:10,v:200,u:'m'},
    {k:'hl',t:'s',l:'Distance à mettre en évidence',v:'all',o:[['all','Toutes'],...Object.entries(DD).map(([k,v])=>[k,v[0]+' : '+v[1].toLowerCase()])]}],
  stage:'<svg class="full"></svg>',
  ret:['Numéro de piste : orientation magnétique arrondie à la dizaine, divisée par 10. QFU 094° → piste 09 ; l\'autre bout porte 27.','TORA = longueur de piste utilisable pour rouler. TODA = TORA + prolongement dégagé. ASDA = TORA + prolongement d\'arrêt.','LDA = distance utilisable à l\'atterrissage, à partir du seuil (décalé s\'il y en a un).','Avant un seuil décalé (flèches blanches), on peut rouler et décoller, mais pas toucher des roues à l\'atterrissage.','On compare la distance calculée (manuel de vol + corrections + marge) à la distance déclarée correspondante, publiée dans l\'AIP ou sur la carte de l\'aérodrome.'],
  foot:'Schéma de principe, échelle horizontale déformée pour la lisibilité. Les distances réelles d\'un aérodrome marocain se lisent sur sa carte (AIP Maroc, AD 2).',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const num=Math.round(S.q/10)%36||36,opp=((num+18-1)%36)+1,p2=n=>String(n).padStart(2,'0');
    const tot=S.L+Math.max(S.sw,S.cw),x0=w*.05,k=(w*.9)/tot,X=d=>x0+d*k,cy=h*.3,rw=Math.min(h*.16,70);let o='';
    o+=`<rect width="${w}" height="${n1(h*.62)}" fill="url(#g-grass)"/>`;
    if(S.cw)o+=`<rect x="${n1(X(S.L))}" y="${n1(cy-rw*1.3)}" width="${n1(S.cw*k)}" height="${n1(rw*2.6)}" fill="#9cbb7a" stroke="#fff" stroke-dasharray="6 5"/>`+T(X(S.L+S.cw/2),cy-rw*1.3-8,'CWY','text-anchor="middle" font-weight="700" fill="#fff"');
    if(S.sw){o+=`<rect x="${n1(X(S.L))}" y="${n1(cy-rw/2)}" width="${n1(S.sw*k)}" height="${n1(rw)}" fill="#8b8f94"/>`;for(let d=10;d<S.sw;d+=30)o+=`<path d="M${n1(X(S.L+d+18))} ${n1(cy-rw*.4)}L${n1(X(S.L+d))} ${n1(cy)}L${n1(X(S.L+d+18))} ${n1(cy+rw*.4)}" fill="none" stroke="#ffcc00" stroke-width="3"/>`;o+=T(X(S.L+S.sw/2),cy+rw/2+16,'SWY','text-anchor="middle" font-weight="700" fill="#fff"')}
    o+=`<rect x="${n1(X(0))}" y="${n1(cy-rw/2)}" width="${n1(S.L*k)}" height="${n1(rw)}" fill="#3d4247"/>`;
    for(let d=S.dt+60;d<S.L-60;d+=50)o+=`<rect x="${n1(X(d))}" y="${n1(cy-1.5)}" width="${n1(Math.max(4,25*k))}" height="3" fill="#fff"/>`;
    for(let d=10;d<S.dt-15;d+=40)o+=`<path d="M${n1(X(d))} ${n1(cy)}h${n1(Math.max(6,22*k))}m-6 -5l6 5l-6 5" stroke="#fff" stroke-width="2.5" fill="none"/>`;
    const thr=X(S.dt);o+=`<rect x="${n1(thr-3)}" y="${n1(cy-rw/2)}" width="6" height="${n1(rw)}" fill="#fff"/>`;for(let i=0;i<6;i++)o+=`<rect x="${n1(thr+6)}" y="${n1(cy-rw/2+4+i*(rw-8)/6)}" width="${n1(Math.max(10,28*k))}" height="${n1((rw-8)/6*.6)}" fill="#fff"/>`;
    const fs=Math.min(rw*.55,30);o+=`<text x="${n1(thr+Math.max(10,28*k)+14)}" y="${n1(cy)}" font-size="${n1(fs)}" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="middle" transform="rotate(90 ${n1(thr+Math.max(10,28*k)+14)} ${n1(cy)})">${p2(num)}</text>`;
    o+=`<text x="${n1(X(S.L)-22)}" y="${n1(cy)}" font-size="${n1(fs)}" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 ${n1(X(S.L)-22)} ${n1(cy)})">${p2(opp)}</text>`;
    o+=`<rect x="${n1(X(S.dt+300)-2)}" y="${n1(cy-rw*.38)}" width="${n1(Math.max(8,45*k))}" height="${n1(rw*.16)}" fill="#fff"/><rect x="${n1(X(S.dt+300)-2)}" y="${n1(cy+rw*.22)}" width="${n1(Math.max(8,45*k))}" height="${n1(rw*.16)}" fill="#fff"/>`;
    o+=arr(X(0)-6,cy+rw*1.9,X(0)+60,cy+rw*1.9,'#fff',2.5,9)+T(X(0)-6,cy+rw*1.9-8,`sens de décollage et d'atterrissage piste ${p2(num)}`,'fill="#fff" font-size="12.5"');
    const val={tora:[0,S.L],toda:[0,S.L+S.cw],asda:[0,S.L+S.sw],lda:[S.dt,S.L]},by=h*.66;let i=0;
    for(const [key,[a,b]] of Object.entries(val)){const [ab,nm,col]=DD[key],on=S.hl==='all'||S.hl===key,y=by+i*Math.min(32,(h-by-10)/4);i++;o+=`<g opacity="${on?1:.2}">`+L(X(a),y,X(b),y,`stroke="${col}" stroke-width="5" stroke-linecap="round"`)+L(X(a),y-8,X(a),y+8,`stroke="${col}" stroke-width="2"`)+L(X(b),y-8,X(b),y+8,`stroke="${col}" stroke-width="2"`)+T(X(a)+6,y-7,`${ab} ${fr(b-a)} m`,`font-weight="700" fill="${col}" class="halo"`)+'</g>'}
    o+=T(thr,cy-rw/2-10,S.dt?'seuil décalé':'seuil','text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff"');
    svgOut(c,o);c.figs(Object.entries(val).map(([k,[a,b]],j)=>[DD[k][0],fr(b-a),'m',j===0]));
    c.note(`QFU ${String(S.q).padStart(3,'0')}° → piste ${p2(num)}. Dans l'autre sens, QFU ${String((S.q+180)%360).padStart(3,'0')}° → piste ${p2(opp)}.`+(S.dt?` Le seuil est décalé de ${S.dt} m : à l'atterrissage, il reste ${fr(S.L-S.dt)} m.`:''),'');
    c.fx([['Numéro de piste','QFU arrondi à la dizaine ÷ 10',`${S.q}° → ${p2(num)}`],['Distances','TODA = TORA + CWY ; ASDA = TORA + SWY ; LDA = TORA − seuil décalé','']])}
});
}

{ /* --- Montée : Vx et Vy ; plané : finesse max et taux de chute mini --- */
const vzC=(V,za,m)=>{const f=(1-za/16000)*(1000/m)**1.5;return 760*f-.3*(V-74)**2-(1-f)*120},vzG=(V,m)=>-(620*Math.sqrt(m/1000)+.3*(V-55*Math.sqrt(m/1000))**2);
reg({id:'montee',grp:'perf',o:30,tab:'Montée et plané',title:'Montée et plané : la vitesse qui donne la meilleure pente',
  lead:'En montée, Vy donne le meilleur taux (le plus de pieds par minute) et Vx la meilleure pente (le plus de hauteur par mètre parcouru). En plané, c\'est pareil : finesse max pour aller loin, taux de chute mini pour durer.',
  ctl:[{k:'m',t:'s',l:'Phase',v:'mt',o:[['mt','Montée plein gaz'],['pl','Plané moteur réduit']]},{k:'W',l:'Vent',min:-15,max:25,v:0,u:'kt',f:v=>v?`${Math.abs(v)} kt ${v>0?'de face':'arrière'}`:'calme'},
    {k:'za',l:'Altitude densité',min:0,max:10000,st:500,v:2000,u:'ft',when:S=>S.m==='mt'},{k:'ms',l:'Masse',min:750,max:1050,st:10,v:1000,u:'kg'},{k:'V',l:'Vitesse choisie',min:50,max:115,v:74,u:'kt'}],
  stage:'<svg class="full"></svg>',
  ret:['Vx < Vy : la vitesse de meilleure pente est plus faible que la vitesse de meilleur taux. On prend Vx pour passer un obstacle proche, Vy pour gagner vite de la hauteur.','Le vent ne change pas le taux de montée (ft/min) : il change la pente par rapport au sol. Vent de face : pente sol meilleure.','Vz (ft/min) ≈ pente (%) × vitesse sol (kt). Exemple : 5 % à 100 kt ≈ 500 ft/min.','Altitude, chaleur et masse dégradent le taux de montée.','En plané : finesse max = distance la plus longue ; taux de chute mini = temps le plus long. Par vent de face, on augmente un peu la vitesse de plané.'],
  foot:'Courbes d\'un avion école fictif (Vx ≈ 60 kt, Vy ≈ 74 kt, finesse ≈ 10). Les vitesses de ton avion sont dans son manuel de vol.',
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const mt=S.m==='mt',f=V=>mt?vzC(V,S.za,S.ms):vzG(V,S.ms);
    let vy=50,vx=50,bt=-1e9,bg=-1e9,bg0=-1e9,vx0=50;for(let V=50;V<=115;V+=.5){const z=f(V);if(z>bt){bt=z;vy=V}const g=mt?z/(V-S.W):(V-S.W)/-z;if(V-S.W>5&&g>bg){bg=g;vx=V}const g0=mt?z/V:V/-z;if(g0>bg0){bg0=g0;vx0=V}}
    const wide=w>=640,gx=w*(wide?.09:.13),gy=h*.07,gw=wide?w*.55:w*.82,gh=wide?h*.76:h*.42,yr=mt?[-200,900]:[-1300,0],F=frame(gx,gy,gw,gh,[-20,120],yr,[-20,0,20,40,60,80,100,120],mt?[0,200,400,600,800]:[-1200,-900,-600,-300,0],'vitesse (kt)',mt?'taux de montée (ft/min)':'taux de chute (ft/min)');let o=F.o;
    const P=[];for(let V=50;V<=115;V++)P.push([F.X(V),F.Y(clamp(f(V),yr[0],yr[1]))]);o+=L(F.X(0),gy,F.X(0),gy+gh,'stroke="var(--mut)" stroke-dasharray="3 4"')+`<path d="${PL(P)}" fill="none" stroke="var(--ink)" stroke-width="3.5"/>`;
    const tan=(Vo,Vt,col,lab)=>{const z=f(Vt),k=z/(Vt-Vo),V2=mt?Math.min(120,Vt+25):Vt+30;return L(F.X(Vo),F.Y(0),F.X(V2),F.Y(clamp(k*(V2-Vo),yr[0],yr[1])),`stroke="${col}" stroke-width="2" stroke-dasharray="7 4"`)+C(F.X(Vt),F.Y(z),6,`fill="${col}"`)+T(F.X(Vt)+8,F.Y(z)+(mt?-10:18),lab,`font-weight="700" fill="${col}" class="halo"`)};
    o+=tan(0,vx0,'#1f6fd1',mt?`Vx ${fr(vx0)} kt`:`finesse max ${fr(vx0)} kt`);if(S.W)o+=tan(S.W,vx,'#0b9a87',`avec ce vent : ${fr(vx)} kt`).replace(/(<text[^>]*y=")([\d.]+)/,(m,a,b)=>a+(+b+20))+C(F.X(S.W),F.Y(0),4,'fill="#0b9a87"');
    o+=C(F.X(vy),F.Y(bt),6,'fill="#ff5a1f"')+T(F.X(vy)+8,F.Y(bt)+(mt?-26:-10),mt?`Vy ${fr(vy)} kt`:`chute mini ${fr(vy)} kt`,'font-weight="700" fill="#ff5a1f" class="halo"');
    const z=f(S.V),gs=S.V-S.W;o+=L(F.X(S.V),gy,F.X(S.V),gy+gh,'stroke="var(--mut)"')+C(F.X(S.V),F.Y(clamp(z,yr[0],yr[1])),7,'fill="none" stroke="var(--ink)" stroke-width="2.5"');
    // profil vertical
    const px=wide?w*.69:w*.08,pw=wide?w*.28:w*.84,py=wide?h*.12:h*.6,ph=wide?h*.7:h*.32,dist=6076*(mt?3:6),Hs=mt?1500:3000;let pr='';
    const sx=pw/dist,sy=ph/Hs;pr+=`<rect x="${n1(px)}" y="${n1(py)}" width="${n1(pw)}" height="${n1(ph)}" fill="var(--soft)" rx="6"/>`+L(px,py+ph,px+pw,py+ph,'stroke="#6b8a4a" stroke-width="4"');
    const line=(V,col,lab,dy)=>{const zz=f(V),gv=V-S.W;if(gv<=0)return'';const gr=zz/(gv*101.3);if(mt&&gr<=0)return'';const xe=Math.min(dist,Hs/Math.abs(gr)),x2=px+xe*sx,y1=mt?py+ph:py,y2=mt?py+ph-xe*gr*sy:py+xe*(-gr)*sy;return L(px,y1,x2,y2,`stroke="${col}" stroke-width="3"`)+T(Math.min(x2,px+pw-4),y2+dy,lab,`text-anchor="end" font-size="12.5" font-weight="700" fill="${col}" class="halo"`)};
    if(mt){const ob=py+ph-50*sy,ox=px+2500/3.28*3.28*sx;pr+=`<path d="M${n1(ox-10)} ${n1(py+ph)}V${n1(ob)}H${n1(ox+10)}V${n1(py+ph)}Z" fill="#3a4148"/>`+T(ox+14,ob-6,'obstacle 50 ft','font-size="11.5" class="tk halo"')}
    pr+=line(vx,'#1f6fd1','',0)+line(vy,'#ff5a1f','',0)+line(S.V,'var(--ink)','',0);[['#1f6fd1',mt?'à Vx':'finesse max'],['#ff5a1f',mt?'à Vy':'taux de chute mini'],['var(--ink)','ta vitesse']].forEach(([col,t],i)=>{const ly=py+ph-60+i*18;pr+=L(px+pw-118,ly-4,px+pw-96,ly-4,`stroke="${col}" stroke-width="3"`)+T(px+pw-90,ly,t,'font-size="12.5" class="halo"')});
    pr+=T(px+8,py+18,mt?'Profil de montée sur 3 NM (sol)':'Plané depuis 3000 ft sol, sur 6 NM',`font-weight="700" class="halo"`);o+=pr;
    svgOut(c,o);const g=gs>0?(mt?z/(gs*101.3)*100:-z/(gs*101.3)*100):NaN,fin=mt?NaN:gs*101.3/-z;
    if(mt)c.note(z<=0?'À cette vitesse, l\'avion ne monte plus.':Math.abs(S.V-vy)<2?'Tu es à Vy : meilleur taux de montée.':Math.abs(S.V-vx)<2?'Tu es à Vx : meilleure pente par rapport au sol.':S.V<vx?'Trop lent : sous Vx, la pente et le taux se dégradent, et la marge au décrochage diminue.':'Entre Vx et Vy ou au-dessus : bon compromis pour la montée en route (meilleur refroidissement et meilleure visibilité).',z<=0?'bad':'');
    else c.note(`À ${S.V} kt, l'avion descend à ${fr(-z)} ft/min. `+(S.W>0?'Vent de face : pour aller le plus loin possible, il faut planer un peu plus vite.':S.W<0?'Vent arrière : on peut planer un peu moins vite.':'Sans vent, la finesse max se lit à la tangente partant de l\'origine.'),'');
    c.figs(mt?[['Taux de montée',fr(z),'ft/min',1],['Pente sol',isNaN(g)?'—':fr(g,1),'%'],['Vy / Vx',`${fr(vy)} / ${fr(vx0)}`,'kt']]:[['Taux de chute',fr(-z),'ft/min',1],['Finesse sol',isNaN(fin)?'—':fr(fin,1),''],['Distance depuis 3000 ft',isNaN(fin)?'—':fr(3000*fin/6076,1),'NM']]);
    c.fx([['Taux et pente',mt?'Vz (ft/min) ≈ pente (%) × Vsol (kt)':'distance = hauteur × finesse',mt?(isNaN(g)?'':`${fr(g,1)} × ${fr(gs)} ≈ ${fr(g*gs)} ft/min`):`3000 ft × ${isNaN(fin)?'—':fr(fin,1)} = ${isNaN(fin)?'—':fr(3000*fin/6076,1)} NM`],['Tangente',mt?'Vx : tangente à la courbe issue de l\'origine (ou du vent)':'finesse max : tangente issue de l\'origine (ou du vent)','']])}
});
}
