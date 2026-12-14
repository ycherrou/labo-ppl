/* ===== Communications ===== */
const ALPHA={A:'Alpha',B:'Bravo',C:'Charlie',D:'Delta',E:'Echo',F:'Foxtrot',G:'Golf',H:'Hotel',I:'India',J:'Juliett',K:'Kilo',L:'Lima',M:'Mike',N:'November',O:'Oscar',P:'Papa',Q:'Quebec',R:'Romeo',S:'Sierra',T:'Tango',U:'Uniform',V:'Victor',W:'Whiskey',X:'X-ray',Y:'Yankee',Z:'Zulu',0:'Zéro',1:'Un',2:'Deux',3:'Trois',4:'Quatre',5:'Cinq',6:'Six',7:'Sept',8:'Huit',9:'Neuf'};
const spell=s=>[...s.replace(/[^A-Z0-9]/gi,'').toUpperCase()].map(ch=>ALPHA[ch]||ch).join(' ');

{ /* --- Phraséologie d'un tour de piste --- */
const DLG=cs=>[[0,'pi',`Exemple Sol, ${cs}, bonjour, Cessna 172 au parking de l'aéroclub, avec l'information Alpha, pour un tour de piste, demandons le roulage.`,'premier contact : à qui, qui, où, avec quelle information, pour quoi faire'],[0,'at',`${cs}, Exemple Sol, roulez point d'arrêt piste 27 via Alpha, QNH 1018.`,'clairance de roulage'],[0,'pi',`Roulons point d'arrêt piste 27 via Alpha, QNH 1018, ${cs}.`,'collationnement : piste, cheminement, QNH'],
  [1,'pi',`Exemple Tour, ${cs}, point d'arrêt piste 27, prêts au départ.`,'changement de fréquence vers la tour'],[1,'at',`${cs}, alignez-vous et décollez piste 27, vent 270 degrés 8 nœuds.`,'autorisation de décollage'],[1,'pi',`Alignons et décollons piste 27, ${cs}.`,'collationnement obligatoire'],
  [2,'pi',`${cs}, vent arrière piste 27.`,'report de position'],[2,'at',`${cs}, rappelez en finale, numéro 2 derrière un Piper en étape de base.`,'information de trafic'],[2,'pi',`Rappellerons en finale, numéro 2, trafic en vue, ${cs}.`,'collationnement et confirmation du trafic'],
  [3,'pi',`${cs}, finale piste 27.`,'report en finale'],[3,'at',`${cs}, autorisé atterrissage piste 27, vent 260 degrés 10 nœuds.`,'autorisation d\'atterrissage'],[3,'pi',`Autorisés atterrissage piste 27, ${cs}.`,'collationnement'],
  [4,'at',`${cs}, dégagez par Bravo, contactez le Sol.`,'après l\'atterrissage'],[4,'pi',`Dégageons par Bravo, contactons le Sol, ${cs}.`,'collationnement']];
const POS=['Au parking','Au point d\'arrêt','En vent arrière','En finale','Piste dégagée'];
reg({id:'phraseo',grp:'radio',tab:'Phraséologie',title:'Phraséologie : un tour de piste à la radio',
  lead:'Un échange complet sur un aérodrome contrôlé imaginaire. Tape ton indicatif, puis avance message par message : chaque ligne indique ce qu\'elle contient et pourquoi.',
  ctl:[{k:'n',l:'Message',min:1,max:14,v:3,f:v=>`${v} / 14`},{t:'b',b:[['Précédent',c=>{c.S.n=Math.max(1,c.S.n-1)}],['Suivant',c=>{c.S.n=Math.min(14,c.S.n+1)}]]}],
  stage:'<div class="full hst"><label class="row" style="max-width:420px;margin:0 auto 12px"><span>Ton indicatif (immatriculation)</span><input type="text" class="cs in" style="grid-column:1/-1;height:44px;font-size:16px;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)" value="CN-ABC" maxlength="8"></label><p class="sp metar" style="max-width:760px;margin:0 auto 14px;font-size:16px"></p><div class="dlg"></div></div>',
  ret:['Structure d\'un message : à qui (station appelée), qui (indicatif), où (position), quoi (demande ou report).','On collationne toujours les autorisations et instructions : piste, cheminement, QNH, altitude ou niveau, cap, code transpondeur.','Indicatif abrégé : première lettre de l\'immatriculation et au moins les deux dernières, seulement après que le contrôleur l\'a utilisé.','Les chiffres et lettres s\'épellent avec l\'alphabet OACI ; au Maroc, les échanges se font en français ou en anglais.'],
  foot:'Aérodrome, fréquences et trafic imaginaires.',
  init(c){const inp=c.q('.cs');inp.addEventListener('input',()=>c.update())},
  up(c){const cs=(c.q('.cs').value||'CN-ABC').toUpperCase().slice(0,8),D=DLG(esc(cs)),n=c.S.n,ab=cs.replace(/[^A-Z0-9]/g,''),abr=ab.length>3?ab[0]+'-'+ab.slice(-2):ab;
    c.q('.sp').innerHTML=`${esc(cs)} se prononce : <b>${spell(cs)}</b><br><span class="tk">Indicatif abrégé possible : ${esc(abr)} (${spell(abr)})</span>`;
    c.q('.dlg').innerHTML=D.map((d,i)=>`<p class="${d[1]}${i>=n?' off':''}"><small>${d[1]==='pi'?'Pilote':'Contrôleur'} · ${POS[d[0]]}</small>${d[2]}${i===n-1?`<small style="color:var(--hi);margin-top:4px">${d[3]}</small>`:''}</p>`).join('');
    const cur=D[n-1];c.note(`<b>${cur[1]==='pi'?'Pilote':'Contrôleur'}</b> · ${cur[3]}.`,'');c.figs([['Position',POS[cur[0]],'']]);
    c.extra(`<h3 class="sub" style="margin-top:0">Alphabet OACI</h3><p style="columns:2;font-size:15px;margin:6px 0">${Object.entries(ALPHA).filter(([k])=>isNaN(k)).map(([k,v])=>`<b>${k}</b> ${v}`).join('<br>')}</p>`);c.fx([])}
});
}

{ /* --- Détresse, urgence et panne radio --- */
const NAT={moteur:'panne moteur',feu:'feu à bord',malaise:'passager malade',perdu:'désorienté, position incertaine',meteo:'piégé par la météo'};
reg({id:'detresse',grp:'radio',tab:'Détresse et panne radio',title:'Messages de détresse, d\'urgence et panne radio',
  lead:'Compose ton message : il se construit dans l\'ordre donné par le guide VFR. En panne radio, suis la procédure et surveille les signaux de la tour.',
  ctl:[{k:'m',t:'s',l:'Situation',v:'mayday',o:[['mayday','Détresse (MAYDAY)'],['pan','Urgence (PAN PAN)'],['radio','Panne radio']]},{k:'nat',t:'s',l:'Nature du problème',v:'moteur',o:Object.entries(NAT),when:S=>S.m!=='radio'},{k:'alt',l:'Altitude',min:500,max:9500,st:100,v:2500,u:'ft',when:S=>S.m!=='radio'},{k:'cap',l:'Cap',min:0,max:359,v:220,f:v=>hdg(v),when:S=>S.m!=='radio'}],
  stage:'<div class="full hst"><div class="dlg"></div></div>',
  ret:['Détresse (danger grave et imminent) : MAYDAY, MAYDAY, MAYDAY. Urgence (situation préoccupante) : PAN PAN, PAN PAN, PAN PAN.','Fréquence : celle en cours d\'abord, sinon 121,5 MHz ; transpondeur 7700.','Panne radio : transpondeur 7600, rester en conditions VMC, se poser sur l\'aérodrome approprié le plus proche et surveiller les signaux lumineux.','On peut aussi émettre « en aveugle » : l\'émetteur fonctionne peut-être même si l\'on n\'entend plus rien.'],
  foot:GVFR,
  up(c){const S=c.S;let h='';
    if(S.m==='radio')h=`<p class="pi"><small>1. Vérifier</small>Volume, fréquence, alternat, casque, disjoncteur, autre radio.</p><p class="pi"><small>2. Afficher</small>Transpondeur <b>7600</b>.</p><p class="pi"><small>3. Émettre en aveugle</small>« Transmission en aveugle, CN-ABC, panne radio, position…, intentions… »</p><p class="pi"><small>4. Continuer</small>En VMC, vers l'aérodrome approprié le plus proche ; s'intégrer en observant le trafic.</p><p class="at"><small>5. Surveiller la tour</small>Signaux lumineux : vert continu = atterrissage autorisé ; rouge continu = continuer à tourner.</p>`;
    else{const w=S.m==='mayday'?'MAYDAY, MAYDAY, MAYDAY':'PAN PAN, PAN PAN, PAN PAN',parts=[[w,'signal'],['Casablanca Information (station appelée, si le temps le permet)','station'],['CN-ABC','identification'],[NAT[S.nat],'nature'],[S.m==='mayday'?'j\'effectue un atterrissage forcé':'je me déroute vers le terrain le plus proche','intentions'],['10 nautiques au sud de Benslimane (exemple)','position'],[`${fr(S.alt)} pieds`,'altitude'],[`cap ${hdg(S.cap).replace('°','')}`,'cap']];
      h=parts.map(([t,k],i)=>`<p class="pi"><small>${i+1}. ${k}</small>${i?t:`<b>${t}</b>`}</p>`).join('')+`<p class="pi"><small>Et aussi</small>Transpondeur <b>7700</b>, fréquence en cours ou 121,5 MHz.</p>`}
    c.q('.dlg').innerHTML=h;c.note(S.m==='mayday'?'Détresse : menace grave et imminente, aide immédiate nécessaire.':S.m==='pan'?'Urgence : situation préoccupante, sans besoin d\'aide immédiate.':'Panne radio : on continue à piloter, en VMC, et on se fait voir.',S.m==='mayday'?'bad':'warn');c.figs([]);c.fx([])}
});
}
