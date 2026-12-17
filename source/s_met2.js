/* ===== Météorologie : compléments ===== */
{ /* --- Décodeur METAR / TAF --- */
const SAMPLES=[['METAR GMMN 141000Z 33012KT 9999 FEW030 19/11 Q1018 NOSIG','Beau temps à Casablanca'],['METAR GMME 140700Z 00000KT 0800 FG VV002 12/12 Q1021 BECMG 3000 BR','Brouillard matinal à Rabat'],['METAR GMMX 141400Z 05008KT CAVOK 24/03 Q1015 NOSIG','CAVOK à Marrakech'],['METAR GMTT 141100Z 09025G38KT 6000 -SHRA BKN015 SCT025TCU 17/14 Q1009 TEMPO 3000 SHRA','Chergui et averses à Tanger'],['METAR GMAD 141200Z 09015KT 3000 DU SCT040 31/05 Q1010','Poussière à Agadir'],['METAR GMFF 141500Z 27014G26KT 8000 TSRA FEW025CB BKN030 22/17 Q1012','Orage à Fès'],['METAR GMMX 141300Z 36006KT 4000 HZ NSC 33/08 Q1012','Brume sèche à Marrakech'],['METAR GMML 141200Z 06030G40KT 1500 SA NSC 29/04 Q1008','Vent de sable à Laâyoune'],['METAR GMMN 140600Z 22008KT 4000 RA BKN008 OVC020 14/13 Q1004','Pluie et plafond bas à Casablanca'],['TAF GMMN 140500Z 1406/1506 33010KT 9999 FEW030 TEMPO 1406/1409 4000 BR BECMG 1412/1414 36015KT','Prévision (TAF) à Casablanca']];
const WXC={MI:'mince',BC:'en bancs',PR:'partiel',DR:'chasse basse',BL:'chasse haute',SH:'averses',TS:'orage',FZ:'se congelant',DZ:'bruine',RA:'pluie',SN:'neige',SG:'neige en grains',PL:'granules de glace',GR:'grêle',GS:'grésil',BR:'brume',FG:'brouillard',FU:'fumée',DU:'poussière',SA:'sable',HZ:'brume sèche',SQ:'grains',FC:'trombe',SS:'tempête de sable',DS:'tempête de poussière',VA:'cendres volcaniques',UP:'précipitation inconnue'};
const CL={FEW:'quelques nuages (1 à 2/8)',SCT:'épars (3 à 4/8)',BKN:'fragmentés (5 à 7/8)',OVC:'couvert (8/8)'};
function dec(tok,i,all){let m;
  if(/^(METAR|SPECI|TAF)$/.test(tok))return [tok==='TAF'?'Prévision d\'aérodrome (TAF)':tok==='SPECI'?'Observation spéciale':'Observation régulière (METAR)','type'];
  if(i<3&&/^[A-Z]{4}$/.test(tok))return [`Aérodrome ${tok}${tok.startsWith('GM')?' (Maroc)':''}`,'id'];
  if(m=tok.match(/^(\d\d)(\d\d)(\d\d)Z$/))return [`Le ${+m[1]} à ${m[2]}:${m[3]} UTC`,'time'];
  if(m=tok.match(/^(\d\d)(\d\d)\/(\d\d)(\d\d)$/))return [`Validité : du ${+m[1]} à ${m[2]} h au ${+m[3]} à ${m[4]} h UTC`,'time'];
  if(m=tok.match(/^(\d{3}|VRB)(\d\d)(?:G(\d\d))?KT$/))return [m[2]==='00'&&m[1]!=='VRB'?'Vent calme':`Vent du ${m[1]==='VRB'?'variable':m[1]+'°'} pour ${+m[2]} kt${m[3]?`, rafales ${+m[3]} kt`:''}`,'wind',{d:m[1]==='VRB'?null:+m[1],f:+m[2],g:m[3]?+m[3]:0}];
  if(m=tok.match(/^(\d{3})V(\d{3})$/))return [`Direction variable entre ${m[1]}° et ${m[2]}°`,'wind'];
  if(tok==='CAVOK')return ['CAVOK : visibilité ≥ 10 km, pas de nuage sous 5 000 ft ni de cumulonimbus, pas de temps significatif','vis',{v:10000,cavok:1}];
  if(m=tok.match(/^(\d{4})$/))return [+m[1]===9999?'Visibilité 10 km ou plus':`Visibilité ${fr(+m[1])} m`,'vis',{v:+m[1]===9999?10000:+m[1]}];
  if(m=tok.match(/^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?$/))return [`Nuages ${CL[m[1]]} à ${fr(+m[2]*100)} ft${m[3]==='CB'?', cumulonimbus':m[3]==='TCU'?', cumulus bourgeonnants':''}`,'cld',{t:m[1],z:+m[2]*100,x:m[3]||''}];
  if(m=tok.match(/^VV(\d{3})$/))return [`Ciel invisible, visibilité verticale ${fr(+m[1]*100)} ft`,'cld',{t:'VV',z:+m[1]*100}];
  if(/^(NSC|NCD|SKC)$/.test(tok))return ['Pas de nuage significatif','cld'];
  if(m=tok.match(/^(M?\d\d)\/(M?\d\d)$/)){const f=s=>+s.replace('M','-');return [`Température ${f(m[1])} °C, point de rosée ${f(m[2])} °C`,'temp',{t:f(m[1]),td:f(m[2])}]}
  if(m=tok.match(/^Q(\d{4})$/))return [`QNH ${+m[1]} hPa`,'qnh',{q:+m[1]}];
  if(tok==='AUTO')return ['Message produit automatiquement, sans observateur','type'];
  if(tok==='COR')return ['Message corrigé','type'];
  if(tok==='AMD')return ['Prévision amendée (TAF modifié)','type'];
  if(m=tok.match(/^RE([A-Z]{2,6})$/))return [`Temps récent (depuis le message précédent) : ${(m[1].match(/.{2}/g)||[]).map(p=>WXC[p]||p).join(' ').toLowerCase()}`,'wx'];
  if(m=tok.match(/^T(X|N)(M?\d\d)\/(\d\d)(\d\d)Z$/))return [`Température ${m[1]==='X'?'maximale':'minimale'} prévue ${+m[2].replace('M','-')} °C, le ${+m[3]} à ${m[4]} h UTC`,'temp'];
  if(m=tok.match(/^R(\d\d[LRC]?)\/(\d{4})([UDN])?$/))return [`Portée visuelle de piste ${m[1]} : ${+m[2]} m${m[3]?{U:', en hausse',D:', en baisse',N:', sans changement'}[m[3]]:''}`,'vis'];
  if(tok==='NOSIG')return ['Pas de changement significatif prévu dans les 2 heures','trend'];
  if(/^(BECMG|TEMPO|FM\d+|PROB\d\d)$/.test(tok))return [{BECMG:'Devenant (changement progressif)',TEMPO:'Temporairement (fluctuations de moins d\'une heure chacune)'}[tok]||(tok.startsWith('FM')?'À partir de':`Probabilité ${tok.slice(4)} %`),'trend'];
  if(m=tok.match(/^([+-]|VC)?([A-Z]{2})+$/)){const pre=tok.match(/^([+-]|VC)/),body=tok.replace(/^([+-]|VC)/,''),parts=body.match(/.{2}/g)||[];if(parts.every(p=>WXC[p]))return [`${pre?{'+':'Fort(e) ','-':'Faible ','VC':'Au voisinage : '}[pre[1]]:''}${parts.map(p=>WXC[p]).join(' de ')}`,'wx',{s:parts}]}
  return ['Groupe non décodé ici','?']}

function metarScene(c){const w=c.w,h=c.h*.6;if(!w||!h||!c.st.wxs)return;const {wind,v,clds,wx,ceil}=c.st.wxs,t=RM?0:(c.st.t||0),gy=h-34,has=k=>wx.includes(k),storm=has('TS')||(ceil!=null&&ceil<1000)||has('RA')&&ceil!=null,dusty=has('DU')||has('SA')||has('DS')||has('SS'),vis=v==null?10000:v;
  const zmax=6000,Y=z=>gy-Math.min(z,zmax)/zmax*(gy-30);let o=WX.sky(w,gy+2,storm?'storm':'day');if(!storm&&!(ceil!=null&&ceil<5000))o+=WX.sun(w*.86,h*.16,14);
  o+=`<g opacity="${n1(clamp(vis/8000,.08,1))}">${WX.atlas(-w*.05,w*.6,gy+1,h*.16,3,false)}${WX.atlas(w*.4,w*1.05,gy+1,h*.12,5,false)}</g>`+WX.ground(0,gy,w,h-gy,dusty?'desert':'grass')+WX.town(w*.08,gy,.9)+WX.runway(w*.3,w*.92,gy+2,6);
  const sorted=[...clds].sort((a,b)=>b.z-a.z);for(const k of sorted){const y=Y(k.z);if(k.t==='VV'){o+=WX.fog(0,w,y,gy+2,.9,t);continue}if(k.x==='CB'){o+=WX.cb(w*.62,y,h*.04,w*.22)+WX.rain(w*.52,w*.7,y+4,gy,t,1.4,'rain',3);continue}
    if(k.t==='OVC')o+=WX.band(-20,w+20,y,y-Math.max(16,h*.09),storm?2:1,3,.5);else if(k.t==='BKN'){for(let i=0;i<3;i++)o+=WX.band(w*(-.05+i*.36),w*(.27+i*.36),y,y-Math.max(14,h*.08),storm?2:1,5+i,.7)}
    else{const n=k.t==='FEW'?2:4;for(let i=0;i<n;i++){const x=w*((i+.5)/n)+Math.sin(i*2.3)*w*.05,ht=k.x==='TCU'?Math.min(y-14,h*.35):Math.max(18,h*.09);o+=cloud(x,y-ht/2,k.x==='TCU'?Math.max(w*.12,ht*.85):w*.09,ht)}}
    o+=WX.badge(w-8,y+16,`${k.t}${k.x||''} ${fr(k.z)} ft`,'#14202b','end',12)}
  const pr=has('SH')||has('RA')||has('DZ')||has('SN'),cb=ceil!=null?Y(ceil):Y(4000);if(pr&&!clds.some(k=>k.x==='CB'))o+=WX.rain(0,w,cb,gy,t,has('DZ')?.8:1.2,has('SN')?'snow':has('DZ')?'drizzle':'rain',has('DZ')?1:3);
  if(has('FG')||has('BR'))o+=WX.fog(0,w,gy-h*(has('FG')?.4:.2),gy+2,has('FG')?.95:.55,t);if(has('HZ'))o+=`<rect width="${n1(w)}" height="${n1(gy)}" fill="#d9b98a" opacity=".35"/>`;if(dusty)o+=WX.dust(0,w,h*.15,gy,has('SA')||has('DS')||has('SS')?.85:.55,t);
  if(has('TS')&&(t%3.2)<.15)o+=`<rect width="${n1(w)}" height="${n1(h)}" fill="#fff" opacity=".18"/>`;
  if(vis<5000)o+=`<rect width="${n1(w)}" height="${n1(gy)}" fill="${dusty||has('HZ')?'#d2b48a':'#e6eaee'}" opacity="${n1(clamp((1-vis/5000)*.6,0,.6))}"/>`;
  const sx=w*.27,f=wind?wind.f:0,inf=clamp(f/15,.15,1),dir=wind&&wind.d!=null?(Math.sin(wind.d*DEG)>0?-1:1):1;o+=`<path d="M${n1(sx)} ${n1(gy)}v-34" stroke="#59636d" stroke-width="2.5"/><path d="M${n1(sx)} ${n1(gy-34)}l${n1(26*dir*inf)} ${n1(3+(1-inf)*14)}v6l${n1(-26*dir*inf)} ${n1(-1)}z" fill="#ff7a1a" stroke="#c2410c" stroke-width=".8"/>`;
  if(wind&&wind.f){const x=46,y=50,a=wind.d??0;o+=C(x,y,28,'fill="#fff" opacity=".9"')+T(x,y-16,'N','text-anchor="middle" font-size="10" fill="#5a6b7c"')+arr(...pol(x,y,24,a),...pol(x,y,-18,a),'#d63a2f',3,9)+WX.badge(x,y+46,`${wind.d==null?'VRB':String(wind.d).padStart(3,'0')}° ${wind.f} kt${wind.g?' G'+wind.g:''}`,'#14202b','middle',12)}
  const vfr=(v==null||v>=5000)&&(ceil==null||ceil>=1500);o+=WX.badge(w/2,26,vfr?'VMC en CTR : vol VFR possible':'Sous 5 km ou 1 500 ft : VFR spécial nécessaire en CTR',vfr?'#14532d':'#b45309','middle',14)+WX.badge(w/2,52,`visibilité ${vis>=10000?'10 km ou plus':vis>=1000?fr(vis/1000,1)+' km':fr(vis)+' m'}`,'#14202b','middle',12);
  const svg=c.q('svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o}
reg({id:'metar',grp:'meteo',tab:'Décodeur METAR et TAF',title:'Décodeur METAR et TAF',
  lead:'Choisis un exemple ou colle un vrai message : chaque groupe est traduit, et le ciel correspondant se dessine. Clique sur un groupe pour le mettre en évidence.',
  ctl:[{k:'ex',t:'s',l:'Exemple (fictif)',v:'0',o:SAMPLES.map((s,i)=>[String(i),s[1]]),on:c=>{c.st.txt=SAMPLES[+c.S.ex][0];c.st.sel=-1;const ta=c.q('textarea');if(ta)ta.value=c.st.txt}}],
  stage:'<svg class="full" style="height:60%"></svg><div class="hst" style="position:absolute;left:0;right:0;bottom:0;height:40%;padding:12px 16px"><textarea class="in" aria-label="Message METAR ou TAF"></textarea><div class="metar"></div></div>',
  ret:['Les heures sont en UTC ; le vent est donné d\'où il vient, en degrés vrais, et en nœuds.','Hauteurs des nuages en centaines de pieds au-dessus de l\'aérodrome : BKN015 = fragmentés à 1 500 ft.','Plafond = la plus basse couche BKN ou OVC (ou VV). En CTR, sous 1 500 ft de plafond ou 5 km de visibilité, il faut un VFR spécial.','CAVOK n\'est pas « beau temps garanti » : c\'est une observation, et le TAF dit comment cela va évoluer.'],
  foot:'Exemples fictifs construits pour l\'exercice. Pour un vol, consulte les messages officiels du service météorologique.',
  init(c){c.st.txt=SAMPLES[+c.S.ex][0];c.st.sel=-1;const ta=c.q('textarea');ta.value=c.st.txt;ta.addEventListener('input',()=>{c.st.txt=ta.value.toUpperCase();c.st.sel=-1;this.up(c)});
    c.q('.metar').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){c.st.sel=+b.dataset.t;this.up(c)}})},
  up(c){const w=c.w,h=c.h*.6;if(!w||!h)return;c.st.t=c.st.t||0;const toks=c.st.txt.trim().split(/\s+/).filter(Boolean),D=toks.map((t,i)=>dec(t,i,toks));let cut=toks.findIndex(t=>/^(BECMG|TEMPO|FM\d+|PROB\d\d)$/.test(t));if(cut<0)cut=toks.length;
    const obs=D.slice(0,cut),get=k=>obs.filter(d=>d[1]===k&&d[2]).map(d=>d[2]),wind=get('wind')[0],vis=get('vis')[0],clds=get('cld'),tmp=get('temp')[0],wx=get('wx').flatMap(x=>x.s);
    const tk=toks.map((t,i)=>`<span class="tok${i===c.st.sel?' on':''}" data-t="${i}">${esc(t)}</span>`).join(' ');if(c.st.tk!==tk){c.q('.metar').innerHTML=tk;c.st.tk=tk}
    const ceil=clds.filter(x=>x.t==='BKN'||x.t==='OVC'||x.t==='VV').map(x=>x.z).sort((a,b)=>a-b)[0],v=vis?vis.v:null;
    c.st.wxs={wind,v,clds,wx,ceil};metarScene(c);const vfr=(v==null||v>=5000)&&(ceil==null||ceil>=1500);
    const sel=c.st.sel>=0&&D[c.st.sel];c.note(sel?`<b>${esc(toks[c.st.sel])}</b> · ${D[c.st.sel][0]}`:vfr?'Conditions compatibles avec le vol VFR (à confirmer avec le TAF et la route).':'Conditions marginales ou IMC pour le VFR.',sel?'':vfr?'ok':'warn');
    c.figs([['Visibilité',v==null?'—':v>=10000?'≥ 10':fr(v/1000,1),'km'],['Plafond',ceil==null?'aucun':fr(ceil),ceil==null?'':'ft',1],['Écart T − Td',tmp?fr(tmp.t-tmp.td):'—','°C']]);
    c.extra(`<table><tbody>${toks.map((t,i)=>`<tr${i===c.st.sel?' class="cur"':''}><td>${esc(t)}</td><td style="text-align:left">${D[i][0]}</td></tr>`).join('')}</tbody></table>`);
    c.fx([['Base des nuages convectifs','≈ 400 ft × (T − Td)',tmp?`400 × ${tmp.t-tmp.td} ≈ ${fr(400*(tmp.t-tmp.td))} ft`:'—'],['Risque de brouillard','écart T − Td faible (≤ 2 °C), vent faible, nuit claire',tmp&&tmp.t-tmp.td<=2?'<b>écart faible : brouillard possible</b>':'—']])},
  tick(c,dt){if(RM||!c.st.wxs)return;c.st.t=(c.st.t||0)+dt;c.st.acc=(c.st.acc||0)+dt;if(c.st.acc<1/30)return;c.st.acc=0;metarScene(c)}
});
}

{ /* --- Pression, isobares et vent --- */
const SYS=[[-.45,.05,-1,1],[.5,-.15,1,.9]];
function pfield(x,y,g){let p=1013;for(const [sx,sy,s,a] of SYS)p+=s*g*14*Math.exp(-((x-sx)**2/(.34*a)+(y-sy)**2/(.26*a)));return p}
function contours(F,nx,ny,lev){const segs=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const v=[F[i][j],F[i+1][j],F[i+1][j+1],F[i][j+1]],P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],pts=[];
  for(let k=0;k<4;k++){const a=v[k],b=v[(k+1)%4];if((a<lev)!==(b<lev)){const t=(lev-a)/(b-a),p1=P[k],p2=P[(k+1)%4];pts.push([p1[0]+(p2[0]-p1[0])*t,p1[1]+(p2[1]-p1[1])*t])}}
  if(pts.length===2)segs.push(pts);else if(pts.length===4){segs.push([pts[0],pts[1]]);segs.push([pts[2],pts[3]])}}return segs}
0&&reg({id:'isobares',grp:'meteo',tab:'Pression et vent',title:'Isobares, anticyclone, dépression et vent',
  lead:'Dans l\'hémisphère nord, le vent tourne dans le sens des aiguilles d\'une montre autour d\'un anticyclone, en sens inverse autour d\'une dépression. Près du sol, le frottement le fait converger vers la dépression.',
  ctl:[{k:'lv',t:'s',l:'Niveau',v:'sol',o:[['sol','Près du sol (frottement)'],['alt','En altitude (vent géostrophique)']]},{k:'g',l:'Creusement des systèmes',min:.4,max:1.6,st:.1,v:1,d:1,f:v=>v<.8?'faible':v<1.2?'moyen':'fort'}],
  stage:'<svg class="full"></svg>',
  ret:['Loi de Buys-Ballot (hémisphère nord) : dos au vent, la dépression est à gauche.','Isobares serrées : fort gradient de pression, vent fort.','En altitude, le vent suit les isobares ; près du sol, le frottement le ralentit et le dévie vers les basses pressions.','En allant vers une dépression sans recaler l\'altimètre, on vole plus bas que ce qu\'il indique.'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const nx=48,ny=Math.round(48*h/w),Xs=i=>i/nx*w,Ys=j=>j/ny*h,wx=i=>(i/nx-.5)*2,wy=j=>(j/ny-.5)*2*h/w,F=[];
    for(let i=0;i<=nx;i++){F[i]=[];for(let j=0;j<=ny;j++)F[i][j]=pfield(wx(i),wy(j),S.g)}
    let o=`<rect width="${w}" height="${h}" fill="var(--bg)"/>`;for(let lev=990;lev<=1036;lev+=4){const sg2=contours(F,nx,ny,lev);o+=`<path d="${sg2.map(s=>`M${n1(Xs(s[0][0]))} ${n1(Ys(s[0][1]))}L${n1(Xs(s[1][0]))} ${n1(Ys(s[1][1]))}`).join('')}" stroke="var(--mut)" stroke-width="1.2" fill="none"/>`}
    for(const [sx,sy,s] of SYS){const x=(sx/2+.5)*w,y=(sy/2*w/h+.5)*h;o+=T(x,y+12,s<0?'D':'A',`text-anchor="middle" font-size="36" font-weight="800" fill="${s<0?'#d62f2f':'#2563eb'}"`)}
    const e=.002;for(let i=3;i<nx;i+=5)for(let j=3;j<ny;j+=5){const x=wx(i),y=wy(j),dpx=(pfield(x+e,y,S.g)-pfield(x-e,y,S.g))/(2*e),dpy=(pfield(x,y+e,S.g)-pfield(x,y-e,S.g))/(2*e);
      let ux=-dpy,uy=dpx;if(S.lv==='sol'){const a=-25*DEG,cs=Math.cos(a),sn=Math.sin(a);[ux,uy]=[(ux*cs-uy*sn)*.7,(ux*sn+uy*cs)*.7]}
      const m=Math.hypot(ux,uy);if(m<1)continue;const L0=clamp(m/6,6,26),X0=Xs(i),Y0=Ys(j);o+=arr(X0,Y0,X0+ux/m*L0,Y0-uy/m*L0,'#0b9a87',2,7)}
    o+=T(14,h-14,'A : anticyclone · D : dépression · flèches : vent','class="tk halo"');svgOut(c,o);
    c.note(S.lv==='sol'?'Près du sol, le vent coupe les isobares en direction de la dépression (environ 20 à 30° sur terre).':'En altitude, le vent souffle parallèlement aux isobares, la dépression à sa gauche.','');c.figs([]);c.fx([['Buys-Ballot','dos au vent, dépression à gauche (hémisphère nord)','face au vent, la dépression est à droite']])}
});
}

{ /* --- Fronts et masses d'air --- */
const FR={froid:['Front froid','L\'air froid, plus dense, soulève brutalement l\'air chaud : nuages à fort développement (cumulonimbus), averses, orages, rafales. Derrière : ciel de traîne, bonne visibilité.'],chaud:['Front chaud','L\'air chaud glisse lentement sur l\'air froid : nuages en couches, de haut en bas (Ci, Cs, As, Ns), pluie continue, plafonds bas, visibilité réduite.'],occ:['Occlusion','Le front froid rattrape le front chaud : l\'air chaud est rejeté en altitude, le temps combine les deux.']};
0&&reg({id:'fronts',grp:'meteo',tab:'Fronts',title:'Fronts et masses d\'air',
  lead:'Coupe verticale d\'un front qui passe sur un aérodrome. Fais avancer le temps : regarde le ciel, la pression, le vent et la température changer au passage.',
  ctl:[{k:'f',t:'s',l:'Type de front',v:'froid',o:Object.entries(FR).map(([k,v])=>[k,v[0]])},{k:'x',l:'Position du front par rapport à l\'aérodrome',min:-100,max:100,v:-30,f:v=>v<0?`à ${-v*5} km`:v>0?`passé depuis ${v*5} km`:'au-dessus'}],
  stage:'<svg class="full"></svg>',
  ret:['Au passage d\'un front, le vent tourne (dans l\'hémisphère nord, il « vire » vers la droite), la pression change de tendance et la température varie.','Front chaud : dégradation lente et longue ; plafonds bas, pluie continue, visibilité réduite : mauvais pour le VFR.','Front froid : passage rapide et violent (orages, rafales, cisaillement), puis amélioration.','Au Maroc, les perturbations arrivent surtout de l\'Atlantique en hiver et au printemps.'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const gy=h*.78,ax=w*.5,fx=ax-S.x/100*w*.45,cold=S.f!=='chaud',Y=z=>gy-z/9000*(gy-30);
    let o=`<rect width="${w}" height="${h}" fill="#e8f1f8"/>`;
    if(S.f==='froid'){o+=`<path d="M${n1(fx)} ${n1(gy)}Q${n1(fx-30)} ${n1(Y(2000))} ${n1(fx-140)} ${n1(Y(6000))}L${n1(fx-w)} ${n1(Y(6000))}L${n1(fx-w)} ${n1(gy)}Z" fill="#2563eb" opacity=".16"/>`+T(fx-160,gy-30,'air froid','fill="#1d4ed8" font-weight="700"')+T(fx+120,gy-30,'air chaud','fill="#c2410c" font-weight="700"');
      o+=cloud(fx+10,Y(4500),170,Y(1000)-Y(8000),'#fff','#7d8fa3');for(let i=0;i<8;i++)o+=L(fx-20+i*7,Y(1200),fx-26+i*7,gy-2,'stroke="#2a7fd6" stroke-width="2" stroke-dasharray="5 5"');o+=cloud(fx-220,Y(3000),80,26)+cloud(fx-330,Y(3500),70,22)}
    else if(S.f==='chaud'){o+=`<path d="M${n1(fx)} ${n1(gy)}L${n1(fx+w)} ${n1(Y(7000))}L${n1(fx+w)} ${n1(gy)}Z" fill="#2563eb" opacity=".16"/>`+T(fx-140,gy-30,'air chaud','fill="#c2410c" font-weight="700"')+T(fx+160,gy-30,'air froid','fill="#1d4ed8" font-weight="700"');
      [[60,800,'Ns'],[220,2500,'As'],[380,4500,'Cs'],[540,6500,'Ci']].forEach(([d,z,n])=>{o+=`<rect x="${n1(fx+d-80)}" y="${n1(Y(z+600))}" width="160" height="${n1(Y(z)-Y(z+600)+(n==='Ns'?Y(z)-gy+gy-Y(z):0))}" rx="10" fill="#fff" stroke="#9fb0c0" opacity=".9"/>`+T(fx+d,Y(z+600)-6,n,'text-anchor="middle" font-weight="700" class="halo"')});
      for(let i=0;i<14;i++)o+=L(fx+i*10,Y(800),fx+i*10-5,gy-2,'stroke="#2a7fd6" stroke-width="2" stroke-dasharray="5 5"')}
    else{o+=`<path d="M${n1(fx-200)} ${n1(gy)}L${n1(fx)} ${n1(Y(3000))}L${n1(fx+200)} ${n1(gy)}Z" fill="#c2410c" opacity=".12"/>`+cloud(fx,Y(3000),260,Y(1000)-Y(6000))+T(fx,Y(3500)-50,'air chaud rejeté en altitude','text-anchor="middle" fill="#c2410c" font-weight="700" class="halo"')}
    o+=`<rect y="${n1(gy)}" width="${w}" height="${n1(h-gy)}" fill="url(#g-grass)"/><rect x="${n1(ax-30)}" y="${n1(gy-4)}" width="60" height="6" fill="#4a5560"/>`+T(ax,gy+24,'aérodrome','text-anchor="middle" font-weight="700" fill="#14240c"');
    const passed=S.x>0,wx=passed?(S.f==='chaud'?'230°':'300°'):'190°',tt=S.f==='froid'?(passed?'baisse':'stable'):S.f==='chaud'?(passed?'hausse':'stable'):'variable',pr=passed?'en hausse':'en baisse',wxn=Math.abs(S.x)<15?(S.f==='froid'?'averses, orages, rafales':'pluie continue, plafond bas'):passed?(S.f==='froid'?'éclaircies, bonne visibilité':'bruine, ciel couvert'):(S.f==='chaud'?'nuages élevés qui s\'épaississent':'ciel encore dégagé');
    svgOut(c,`<g style="--ink:#14202b;--stage:#f4f8fb;--mut:#4b5966;--line:#c9d3dc" fill="#14202b">${o}</g>`);c.note(`<b>${FR[S.f][0]}</b> · ${FR[S.f][1]}`,'');
    c.figs([['Pression',pr,''],['Vent',wx,''],['Température',tt,''],['Temps',wxn,'',1]]);c.fx([])}
});
}

{ /* --- Brises et vents locaux --- */
const BR={mer:['Brise de mer (jour)','Le jour, la terre chauffe plus vite que la mer : l\'air monte sur la terre et la brise souffle de la mer vers la terre au sol.'],terre:['Brise de terre (nuit)','La nuit, la terre refroidit plus vite : la brise s\'inverse et souffle de la terre vers la mer, plus faiblement.'],pente:['Vents de pente','Le jour, l\'air chauffé monte le long des pentes (vent anabatique) ; la nuit, l\'air refroidi descend vers les vallées (vent catabatique).'],chergui:['Chergui','Vent chaud et très sec venant du Sahara (secteur est à sud-est) : températures élevées, brume sèche ou de sable, visibilité réduite, performances dégradées.']};
0&&reg({id:'brises',grp:'meteo',tab:'Brises et vents locaux',title:'Brises, vents de pente et chergui',
  lead:'Des vents locaux créés par les différences de température entre la terre, la mer et les reliefs. Choisis une situation et regarde la circulation de l\'air.',
  ctl:[{k:'b',t:'s',l:'Situation',v:'mer',o:Object.entries(BR).map(([k,v])=>[k,v[0]])},playCtl()],
  stage:'<svg class="full"></svg>',
  ret:['La brise de mer peut faire tourner le vent sur un aérodrome côtier en début d\'après-midi : vérifie la piste en service.','Les vents de pente créent des ascendances et des descendances près du relief : garde de la marge, surtout l\'après-midi.','Le chergui et la brume de sable dégradent la visibilité et les performances (chaleur, altitude-densité).','En montagne, vole de façon à pouvoir faire demi-tour vers la vallée.'],
  init(c){c.st.t=0;c.st.play=!RM},
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const t=c.st.t||0,gy=h*.72;let o='';
    const loop=(p0,col)=>{const pts=[],m=p0.length;for(let i=0;i<m;i++){const P0=p0[(i-1+m)%m],P1=p0[i],P2=p0[(i+1)%m],P3=p0[(i+2)%m];for(let k=0;k<16;k++){const u=k/16,u2=u*u,u3=u2*u;pts.push([0,1].map(d=>.5*(2*P1[d]+(-P0[d]+P2[d])*u+(2*P0[d]-5*P1[d]+4*P2[d]-P3[d])*u2+(-P0[d]+3*P1[d]-3*P2[d]+P3[d])*u3)))}}let s=`<path d="${PL(pts)}Z" fill="none" stroke="${col}" stroke-width="3" opacity=".55"/>`;const n=pts.length;for(let i=0;i<m;i++){const a=pts[i*16+7],b2=pts[i*16+9],mx=pts[i*16+8],dl=Math.hypot(b2[0]-a[0],b2[1]-a[1])||1,dx=(b2[0]-a[0])/dl,dy=(b2[1]-a[1])/dl;s+=arr(mx[0]-dx*12,mx[1]-dy*12,mx[0]+dx*12,mx[1]+dy*12,col,3,14)}for(let k=0;k<8;k++){const f=((t*.12+k/8)%1)*n,i=Math.floor(f),a=pts[i],b=pts[(i+1)%n],u=f-i;s+=C(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,5,`fill="${col}"`)}return s};
    if(S.b==='mer'||S.b==='terre'){const day=S.b==='mer';o+=`<rect width="${w}" height="${n1(gy)}" fill="${day?'url(#g-sky)':'url(#g-dusk)'}"/><rect y="${n1(gy)}" width="${n1(w/2)}" height="${n1(h-gy)}" fill="url(#g-sea)"/><path d="M0 ${n1(gy+6)}Q${n1(w*.1)} ${n1(gy+2)} ${n1(w*.2)} ${n1(gy+6)}T${n1(w*.4)} ${n1(gy+6)}" stroke="#fff" stroke-opacity=".35" fill="none"/><path d="M${n1(w/2-14)} ${n1(h)}L${n1(w/2)} ${n1(gy)}L${n1(w)} ${n1(gy)}L${n1(w)} ${n1(h)}Z" fill="${day?'url(#g-earth)':'#55633f'}"/><rect x="${n1(w/2-10)}" y="${n1(gy)}" width="22" height="${n1(h-gy)}" fill="#e8d6a4" opacity=".8"/>`+T(w*.25,gy+30,'mer','text-anchor="middle" fill="#fff" font-weight="700"')+T(w*.75,gy+30,'terre','text-anchor="middle" fill="#fff" font-weight="700"');
      const pts=day?[[w*.2,gy-20],[w*.7,gy-20],[w*.72,gy*.35],[w*.22,gy*.35]]:[[w*.72,gy-20],[w*.22,gy-20],[w*.2,gy*.4],[w*.7,gy*.4]];o+=loop(pts,day?'#ff5a1f':'#9fd0ff');if(day)o+=cloud(w*.72,gy*.28,120,30);
      o+=(day?C(w*.85,gy*.15,60,'fill="url(#g-sun)"'):'')+C(day?w*.85:w*.15,gy*.15,day?22:14,`fill="${day?'#fff1a8':'#f4f4f4'}"`)}
    else if(S.b==='pente'){const day=Math.floor(t/8)%2===0;o+=`<rect width="${w}" height="${h}" fill="${day?'#8ec5f0':'#1b2a4a'}"/><path d="M0 ${h}L0 ${n1(gy)}L${n1(w*.3)} ${n1(gy)}L${n1(w*.7)} ${n1(h*.15)}L${w} ${n1(h*.15)}L${w} ${h}Z" fill="url(#g-grass)"/>`;
      const pts=[[w*.3,gy-12],[w*.68,h*.15-12],[w*.6,h*.08],[w*.25,gy-60]];o+=loop(day?pts:pts.slice().reverse(),day?'#ff5a1f':'#9fd0ff')+T(w*.4,h*.12,day?'jour : vent anabatique (montant)':'nuit : vent catabatique (descendant)','font-weight="700" class="halo"')}
    else{o+=`<rect width="${w}" height="${h}" fill="#e9c98b"/><rect y="${n1(gy)}" width="${w}" height="${n1(h-gy)}" fill="#c8a86b"/>`;for(let i=0;i<60;i++){const x=((i*83+t*120)%(w+40))-20,y=(i*37)%gy;o+=C(w-x,y,1.5,'fill="#b08a4a" opacity=".6"')}
      for(let i=0;i<5;i++)o+=arr(w-40,gy*.2+i*gy*.15,w-160,gy*.2+i*gy*.15,'#c2410c',3,10);o+=T(w-30,gy*.12,'Sahara → côte','text-anchor="end" font-weight="700" class="halo"')+T(30,gy-20,'visibilité réduite, 40 °C et plus','font-weight="700" class="halo"')}
    svgOut(c,o);c.note(`<b>${BR[S.b][0]}</b> · ${BR[S.b][1]}`,S.b==='chergui'?'warn':'');c.figs([]);c.fx([])},
  tick(c,dt){if(advance(c,dt,1e6))this.up(c)}
});
}

{ /* --- Brouillards --- */
0&&reg({id:'brouillard',grp:'meteo',tab:'Brouillards',title:'Brouillard de rayonnement et d\'advection',
  lead:'Le brouillard se forme quand l\'air se refroidit jusqu\'à son point de rosée. Fais avancer la nuit : la température baisse ; si elle rejoint le point de rosée, le brouillard apparaît.',
  ctl:[{k:'ty',t:'s',l:'Type',v:'ray',o:[['ray','Rayonnement (nuit claire, terre)'],['adv','Advection (air humide sur mer froide)']]},{k:'hr',l:'Heure locale',min:18,max:34,st:.5,v:28,f:v=>{const x=v%24;return `${String(Math.floor(x)).padStart(2,'0')}:${x%1?'30':'00'}`}},{k:'ciel',t:'s',l:'Ciel',v:'clair',o:[['clair','Clair'],['couv','Couvert']],when:S=>S.ty==='ray'},{k:'vt',l:'Vent',min:0,max:20,v:3,u:'kt',when:S=>S.ty==='ray'},{k:'sp',l:'Écart T − Td au coucher du soleil',min:2,max:14,v:6,u:'°C'}],
  stage:'<svg class="full"></svg>',
  ret:['Brouillard de rayonnement : nuit claire, vent faible (quelques nœuds), air humide ; il se forme en fin de nuit et se dissipe en général dans la matinée.','Brouillard d\'advection : air chaud et humide qui passe sur une surface froide (mer) ; il peut durer jour et nuit et entrer sur la côte.','Indice dans le METAR : écart température / point de rosée de 2 °C ou moins, et qui diminue.','Un ciel couvert ou un vent soutenu limite le refroidissement : moins de brouillard de rayonnement.'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const cool=S.ty==='adv'?0:S.ciel==='clair'?(S.vt<2?.6:S.vt<9?1:.4):.25,T0=18,Td=T0-S.sp,Tt=hh=>S.ty==='adv'?Td+Math.max(0,1.5-((hh-18)/16)*3):hh<=30?T0-cool*(hh-18):T0-cool*12+(hh-30)*2.2;
    let fogH=0;for(let x=18;x<=S.hr;x+=.5)if(Tt(x)<=Td+.3&&(S.ty==='adv'||S.vt<9))fogH=Math.min(200,fogH+20);else fogH=Math.max(0,fogH-25);
    const F=frame(60,26,w*.55,h-80,[18,34],[Td-4,T0+2],[18,22,26,30,34],[Math.ceil(Td-4),Math.round((Td+T0)/2),T0],'heure','°C',v=>String(v%24).padStart(2,'0')+' h',v=>fr(v));let o=F.o;
    const pts=[];for(let x=18;x<=34;x+=.5)pts.push([F.X(x),F.Y(Math.max(Tt(x),Td))]);o+=`<path d="${PL(pts)}" fill="none" stroke="#ff5a1f" stroke-width="3"/>`+L(F.X(18),F.Y(Td),F.X(34),F.Y(Td),'stroke="#0b9a87" stroke-width="2.5" stroke-dasharray="6 4"')+T(F.X(19),F.Y(Td)+18,'point de rosée','class="halo" fill="#0b9a87" font-weight="600"')+T(F.X(19),F.Y(T0)-6,'température','class="halo" fill="#c2410c" font-weight="600"')+L(F.X(S.hr),26,F.X(S.hr),h-54,'stroke="var(--skyi)" stroke-width="2"');
    const sx=w*.68,sw=w*.3,sy=40,sh=h-90,day=S.hr<19.5||S.hr>30.5;o+=`<rect x="${n1(sx)}" y="${sy}" width="${n1(sw)}" height="${n1(sh)}" fill="${day?'#8ec5f0':'#1b2a4a'}"/><rect x="${n1(sx)}" y="${n1(sy+sh*.75)}" width="${n1(sw)}" height="${n1(sh*.25)}" fill="${S.ty==='adv'?'#3f7fc8':'#8ea86c'}"/>`;
    if(fogH>0)o+=`<rect x="${n1(sx)}" y="${n1(sy+sh*.75-fogH/200*sh*.5)}" width="${n1(sw)}" height="${n1(fogH/200*sh*.5+sh*.25)}" fill="#e6eaee" opacity=".9"/>`;
    o+=T(sx+sw/2,sy+sh+22,fogH>0?`brouillard ≈ ${fr(fogH*3)} ft d'épaisseur`:'pas de brouillard','text-anchor="middle" font-weight="700" class="halo"');svgOut(c,o);
    c.note(fogH>0?'Brouillard : visibilité inférieure à 1 km, aérodrome fermé au VFR.':Tt(S.hr)-Td<2?'L\'écart se resserre : brouillard possible bientôt.':'Pas de brouillard pour l\'instant.',fogH>0?'bad':Tt(S.hr)-Td<2?'warn':'ok');
    c.figs([['Température',fr(Math.max(Tt(S.hr),Td),1),'°C'],['Point de rosée',fr(Td,1),'°C'],['Écart',fr(Math.max(0,Tt(S.hr)-Td),1),'°C',1]]);c.fx([])}
});
}

{ /* --- Orages et microrafales --- */
0&&reg({id:'orage',grp:'meteo',tab:'Orages',title:'Le cumulonimbus et la microrafale',
  lead:'Un orage naît, mûrit et meurt en moins d\'une heure. Fais avancer son cycle, puis regarde ce qu\'une microrafale fait à un avion en approche.',
  ctl:[{k:'m',t:'s',l:'Sujet',v:'cycle',o:[['cycle','Cycle de vie du cumulonimbus'],['micro','Microrafale en approche']]},{k:'t',l:'Temps',min:0,max:60,v:25,u:'min',when:S=>S.m==='cycle'},{k:'x',l:'Position de l\'avion sur la finale',min:0,max:100,v:40,u:'%',when:S=>S.m==='micro'}],
  stage:'<svg class="full"></svg>',
  ret:['Stade cumulus : ascendances. Stade de maturité : ascendances et descendances violentes, grêle, foudre, rafales. Dissipation : descendances, enclume qui s\'étale.','On contourne un orage d\'au moins 10 NM et on ne passe jamais dessous : grêle et rafales s\'étendent loin du nuage.','Microrafale : d\'abord du vent de face (la vitesse augmente), puis une forte descendance et du vent arrière (la vitesse chute) près du sol.','Remise de gaz immédiate si la vitesse varie brutalement en courte finale sous un nuage d\'orage.'],
  up(c){const S=c.S,w=c.w,h=c.h;if(!w||!h)return;const gy=h*.82;let o=`<rect width="${w}" height="${h}" fill="#dbe7f1"/><rect y="${n1(gy)}" width="${w}" height="${n1(h-gy)}" fill="url(#g-grass)"/>`,note='',cls='';
    if(S.m==='cycle'){const t=S.t,st=t<15?0:t<35?1:2,top=gy-(st===0?(t/15)*(gy*.5):gy*.85),cx=w/2,cw=w*.18;o+=cloud(cx,(top+gy*.55)/2,cw*2,Math.abs(gy*.55-top)+40,'#f4f6f8','#7d8fa3');
      if(st>=1)o+=`<path d="M${n1(cx-cw*1.6)} ${n1(top)}L${n1(cx+cw*1.8)} ${n1(top)}L${n1(cx+cw*.8)} ${n1(top+30)}L${n1(cx-cw*.6)} ${n1(top+30)}Z" fill="#f4f6f8" stroke="#7d8fa3"/>`;
      if(st<=1)for(let i=-1;i<=1;i++)o+=arr(cx+i*cw*.4,gy*.6,cx+i*cw*.4,top+60,'#d62f2f',3,10);
      if(st>=1)for(let i=0;i<5;i++){o+=L(cx-cw*.6+i*cw*.3,gy*.58,cx-cw*.6+i*cw*.3-6,gy-4,'stroke="#2a7fd6" stroke-width="2" stroke-dasharray="6 5"')}
      if(st>=1){o+=arr(cx+cw*.5,gy*.62,cx+cw*.5,gy-24,'#2563eb',4,12)+arr(cx+cw*.5,gy-12,cx+cw*2.4,gy-12,'#2563eb',3,10)+arr(cx-cw*.2,gy-12,cx-cw*2,gy-12,'#2563eb',3,10)+T(cx+cw*2.4,gy-22,'front de rafales','text-anchor="end" class="tk halo"')}
      if(st===1&&Math.floor(t)%3===0)o+=`<path d="M${n1(cx+20)} ${n1(gy*.5)}l-14 30h12l-16 34" fill="none" stroke="#ffcc00" stroke-width="3"/>`;
      o+=T(w/2,30,['Stade cumulus','Stade de maturité','Stade de dissipation'][st],'text-anchor="middle" font-weight="700" font-size="20" class="halo"');note=['Seulement des ascendances : le nuage grandit très vite.','Ascendances et descendances violentes, grêle, foudre, précipitations, rafales au sol : le plus dangereux.','Les descendances dominent, l\'orage s\'effondre ; l\'enclume s\'étale.'][st];cls=st===1?'bad':''}
    else{const cx=w*.55,X=p=>w*.08+p/100*w*.84,path=p=>gy-(1-p/100)*gy*.55,spd=p=>{const d=(X(p)-cx)/(w*.15);return 80+12*Math.exp(-((d+1)**2))-22*Math.exp(-((d-1)**2))};
      o+=cloud(cx,gy*.2,w*.4,90,'#c9cfd6','#7d8fa3')+arr(cx,gy*.3,cx,gy-20,'#2563eb',6,14)+arr(cx,gy-10,cx-w*.22,gy-10,'#2563eb',3,10)+arr(cx,gy-10,cx+w*.22,gy-10,'#2563eb',3,10);
      o+=L(X(0),path(0),X(100),path(100),'stroke="var(--mut)" stroke-dasharray="6 5"')+`<rect x="${n1(X(100)-30)}" y="${n1(gy-3)}" width="60" height="6" fill="#4a5560"/>`;
      const p=S.x,vs=spd(p);o+=sideplane(X(p),path(p)+(p>50&&p<75?(p-50)*1.2:0),-3,1.4,vs<70?'#c62828':'#ff5a1f')+T(X(p),path(p)-18,`${fr(vs)} kt`,'text-anchor="middle" font-weight="700" class="halo"');
      const F=frame(w*.62,h*.04+10,w*.34,h*.24,[0,100],[50,100],[0,50,100],[60,80,100],'position','Vi (kt)',v=>v+' %',v=>fr(v));o+=`<rect x="${n1(w*.62-40)}" y="${n1(h*.04)}" width="${n1(w*.38+30)}" height="${n1(h*.24+44)}" rx="8" fill="var(--bg)" opacity=".9"/>`+F.o;const ps=[];for(let q=0;q<=100;q+=2)ps.push([F.X(q),F.Y(spd(q))]);o+=`<path d="${PL(ps)}" fill="none" stroke="#ff5a1f" stroke-width="2.5"/>`+C(F.X(p),F.Y(vs),5,'fill="#ff5a1f"');
      note=vs>86?'Vent de face dans le front de rafales : la vitesse augmente, l\'avion passe au-dessus du plan. Ne réduis pas trop !':vs<70?'Descendance et vent arrière : la vitesse s\'effondre près du sol. Remise de gaz immédiate.':'Approche sous l\'orage : danger.';cls=vs<70?'bad':'warn'}
    svgOut(c,`<g style="--ink:#14202b;--stage:#f4f8fb;--mut:#4b5966;--line:#c9d3dc" fill="#14202b">${o}</g>`);c.note(note,cls);c.figs([]);c.fx([])}
});
}
