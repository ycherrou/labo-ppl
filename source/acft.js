/* ===== Illustrations d'avion réalistes (aile haute type avion école) : profil, dessus, face ===== */
const AC_ST='stroke="#2b3743" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
const AC_LN='fill="none" stroke="#2b3743" stroke-width=".7" opacity=".55" vector-effect="non-scaling-stroke"';
const acPart=(o,id,d,fill,extra='')=>{const on=o.hl&&o.hl.includes(id);return `<path ${o.data?`data-p="${id}" style="cursor:pointer"`:''} d="${d}" fill="${on?'#ff7a3d':fill}" ${AC_ST} ${on?'stroke-width="2"':''} ${extra}/>`};
const acAcc=o=>(!o.col||/^var\(/.test(o.col))?'#1f5fa8':o.col;

/* Vue de profil, nez vers la droite. Unités : x de −55 (queue) à +53 (cône d'hélice), y vers le bas. */
function acSide(x,y,s=1,o={}){const k=acAcc(o),P=(id,d,f,e)=>acPart(o,id,d,f,e);let g='';
  const prop=o.prop||'disc';
  if(prop==='disc')g+=`<ellipse cx="51.5" cy="1" rx="1.6" ry="27" fill="#46505a" opacity=".2"/>`;
  // dérive et gouverne de direction
  g+=P('derive','M-26 -8.5C-31 -10 -37 -15 -41 -26.5L-46.5 -27.2L-46 -5Z','url(#g-body)')+P('dir','M-46.5 -27.2L-51.2 -26.6C-51.8 -18 -51.4 -10 -50.2 -3.8L-46 -5Z','url(#g-body)');
  g+=`<path d="M-41.4 -26.2L-47 -27L-48 -20Z" fill="${k}"/>`;
  // stabilisateur et profondeur (vus par la tranche)
  g+=P('stab','M-33 -3.6C-37 -5 -43 -5.2 -47.4 -4.6L-47.4 -1.6C-43 -1.4 -37 -1.6 -33 -2.4Z','url(#g-wingt)')+P('prof','M-47.4 -4.6L-55 -3.6L-55 -2.4L-47.4 -1.6Z','url(#g-wingt)');
  // fuselage
  g+=P('fuselage','M50 2C49.6 -1.4 47 -3.4 43 -4.6L33 -8.2L21.5 -17L-6 -17.4L-17 -10.4L-45.5 -5.6L-46.6 .8L-12 6.6C0 8.4 18 8.8 30 8C40 7.3 47 5.6 50 2Z','url(#g-body)');
  g+=P('capot','M50 2C49.6 -1.4 47 -3.4 43 -4.6L33 -8.2L31.5 7.9C40 7.3 47 5.6 50 2Z','url(#g-body)');
  // cabine (vitres)
  g+=P('cabine','M31.6 -7.6L21.2 -16.2L18.6 -16.2L18.6 -8.4Z','url(#g-glass)')+P('cabine','M17 -16.2L5 -16.4L5 -9.4L17 -9Z','url(#g-glass)')+P('cabine','M3.4 -16.4L-5.6 -16.6L-14.4 -10.6L3.4 -9.6Z','url(#g-glass)');
  // livrée et détails
  g+=`<path d="M48.6 .6C38 1.8 14 2.2 -12 .9L-45.8 -3.2" fill="none" stroke="${k}" stroke-width="2.2" vector-effect="non-scaling-stroke"/><path d="M47.6 2.6C38 3.8 14 4.2 -12 3L-40 -.3" fill="none" stroke="${k}" stroke-width="1" opacity=".7" vector-effect="non-scaling-stroke"/>`;
  g+=`<path d="M18.6 -8.4L18.2 5.6M4.2 -9.4L4 6.4M31.8 -7.6L31.4 7.6" ${AC_LN}/><path d="M38 7.4L41.6 9.4L44 9" fill="none" stroke="#59636d" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`;
  if(o.reg!==false&&s>=1.2)g+=`<text x="-31" y="-2.6" font-size="4.6" font-weight="700" fill="#2b3743" font-family="Barlow Condensed,sans-serif" transform="skewX(-6)">CN-ABC</text>`;
  g+=P('statique','M12 -2.2a1 1 0 1 0 .01 0','#2b3743');
  // aile haute (profil d'emplanture), hauban, pitot
  if(!o.nowing){  g+=P('aile','M22 -17.6C21.4 -21.4 15 -23.4 6 -23C-1 -22.7 -5 -21.4 -7 -19.6L-7 -17.4L22 -17.4Z','url(#g-wingt)');
   g+=P('volet','M-1.4 -18.2L-7 -19.6L-7 -17.4L-1.4 -17.4Z','url(#g-wingt)');
   g+=P('hauban','M3.6 5.6L5.4 5.8L12.4 -17.2L10.6 -17.4Z','url(#g-steel)');
   g+=P('pitot','M15 -17.6L15.4 -15.8L20.6 -15.8L20.6 -16.6L15.6 -16.6L15.4 -17.6Z','#c9d1d9');}
  // train
  g+=`<path d="M-1.6 7.6L-5 14.8" stroke="#4a5560" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M40.4 7.4L40.4 13.6" stroke="#4a5560" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  g+=P('train','M-5.4 13.4a4.6 4.6 0 1 0 .01 0','#22272d')+`<path d="M-11.4 15.6C-11 11.6 -7 10.6 -2.6 11.4C1 12 1.6 14.6 1 16.2C-2.6 16.8 -8 17 -11.4 15.6Z" fill="${k}" ${AC_ST}/>`;
  g+=P('nez','M40.4 12.6a3.8 3.8 0 1 0 .01 0','#22272d')+`<path d="M35.6 15.2C35.8 12.2 38.4 11 41.6 11.4C44.6 11.8 45.4 14 44.8 15.6C41.8 16.2 38.2 16.3 35.6 15.2Z" fill="${k}" ${AC_ST}/>`;
  // hélice et cône
  if(prop==='blade')g+=P('helice','M50.6 1C49.6 -8 49.8 -20 51.2 -27C52.6 -20 52.6 -8 51.6 1C52.6 10 52.6 22 51.2 29C49.8 22 49.6 10 50.6 1Z','url(#g-steel)');
  else g+=P('helice','M51 -26.6C50 -26.6 50 27 51 27C52 27 52 -26.6 51 -26.6Z','rgba(70,80,90,.28)','stroke-opacity=".25"');
  g+=`<path d="M49.2 -2.6C52 -2.2 54.4 .2 54.6 1.4C54.4 2.6 52 4.8 49.2 5.2Z" fill="url(#g-steel)" ${AC_ST}/>`;
  if(o.feux)g+=`<circle cx="-51" cy="-4.4" r="1.3" fill="#fff" stroke="#999" vector-effect="non-scaling-stroke"/>`;
  return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(-(o.rot||0))}) scale(${s})" ${o.noshadow?'':'filter="url(#f-sh)"'}>${g}</g>`}

/* Vue de dessus, nez vers le haut. Envergure ±55, nez à y = −51, queue à y = +46. */
function acTop(x,y,s=1,o={}){const k=acAcc(o),P=(id,d,f,e)=>acPart(o,id,d,f,e);let g='';
  g+=`<ellipse cx="0" cy="-51.5" rx="27" ry="1.8" fill="#46505a" opacity=".22"/>`;
  // empennage horizontal
  g+=P('stab','M-19.4 34.6C-19.8 36.6 -19.6 39 -19 40L19 40C19.6 39 19.8 36.6 19.4 34.6L3 32.6L-3 32.6Z','url(#g-wingt)');
  g+=P('prof','M-19 40L-1.4 40L-1.4 44.6L-17.6 44.6C-18.6 43.4 -19 41.6 -19 40ZM19 40L1.4 40L1.4 44.6L17.6 44.6C18.6 43.4 19 41.6 19 40Z','url(#g-wingt)');
  g+=P('trim','M5 44.6L10 44.6L10 46.4L5 46.4Z','#c9d1d9');
  // fuselage
  g+=P('fuselage','M0 -49C4 -48.6 6.4 -45 6.6 -40L7.4 -26L7 -6C6 6 3.6 24 2.2 44L-2.2 44C-3.6 24 -6 6 -7 -6L-7.4 -26L-6.6 -40C-6.4 -45 -4 -48.6 0 -49Z','url(#g-bodyt)');
  g+=P('capot','M0 -49C4 -48.6 6.4 -45 6.6 -40L6.9 -33L-6.9 -33L-6.6 -40C-6.4 -45 -4 -48.6 0 -49Z','url(#g-bodyt)');
  g+=`<path d="M0 -44L0 -34M-3.2 -42L-3.6 -35M3.2 -42L3.6 -35" ${AC_LN}/>`;
  g+=P('cabine','M-6.2 -30C-4 -31.6 4 -31.6 6.2 -30L6.6 -16L-6.6 -16Z','url(#g-glass)')+P('cabine','M-5.4 3L5.4 3L4.8 9.6L-4.8 9.6Z','url(#g-glass)');
  g+=`<path d="M0 10L0 44" stroke="${k}" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`;
  g+=P('derive','M-1.1 28L1.1 28L1.4 41L-1.4 41Z',k)+P('dir','M-1.4 41L1.4 41L1 47L-1 47Z',k);
  // aile
  const wing='M-38 -16C-46 -15.6 -52 -14.6 -54.6 -12.6C-56.2 -10.4 -56 -4.6 -54.4 -2L-38 1.6L38 1.6L54.4 -2C56 -4.6 56.2 -10.4 54.6 -12.6C52 -14.6 46 -15.6 38 -16Z';
  g+=P('aile',wing,'url(#g-wingt)');
  g+=P('aileron','M-31 1.6L-51 -2.6L-51.6 -6.8L-31 -2.6ZM31 1.6L51 -2.6L51.6 -6.8L31 -2.6Z','url(#g-wingt)');
  g+=P('volet','M-7 1.6L-30 1.6L-30 -2.6L-7 -2.6ZM7 1.6L30 1.6L30 -2.6L7 -2.6Z','url(#g-wingt)');
  g+=P('reserv','M-12 -13.6L-26 -13.6L-26 -5L-12 -5ZM12 -13.6L26 -13.6L26 -5L12 -5Z','rgba(255,255,255,.01)','stroke-dasharray="3 2" stroke-opacity=".6"');
  g+=`<circle cx="-19" cy="-9.4" r="1.2" fill="#9aa6b2" stroke="#2b3743" stroke-width=".6" vector-effect="non-scaling-stroke"/><circle cx="19" cy="-9.4" r="1.2" fill="#9aa6b2" stroke="#2b3743" stroke-width=".6" vector-effect="non-scaling-stroke"/>`;
  g+=`<path d="M-54.6 -12.6C-56.2 -10.4 -56 -4.6 -54.4 -2L-51.6 -2.4L-51.6 -13.4Z" fill="${k}" opacity=".9"/><path d="M54.6 -12.6C56.2 -10.4 56 -4.6 54.4 -2L51.6 -2.4L51.6 -13.4Z" fill="${k}" opacity=".9"/>`;
  g+=P('feux','M-56.4 -9.6a1.6 1.6 0 1 0 .01 0','#e53935')+P('feux','M56.4 -9.6a1.6 1.6 0 1 0 .01 0','#2fbf5b')+P('feux','M0 47.4a1.3 1.3 0 1 0 .01 0','#ffffff');
  g+=P('pitot','M-33.2 -16L-33.2 -21L-32.2 -21L-32.2 -16Z','#c9d1d9');
  // hélice
  g+=o.prop==='blade'?P('helice','M0 -50.6C-8 -51.8 -20 -51.6 -26 -50.4C-20 -49.4 -8 -49.4 0 -50.6C8 -49.4 20 -49.4 26 -50.4C20 -51.6 8 -51.8 0 -50.6Z','url(#g-steel)'):P('helice','M-26.6 -51C-26.6 -52.2 26.6 -52.2 26.6 -51C26.6 -49.8 -26.6 -49.8 -26.6 -51Z','rgba(70,80,90,.3)','stroke-opacity=".25"');
  g+=`<path d="M-3 -49C-2.6 -52 2.6 -52 3 -49Z" fill="url(#g-steel)" ${AC_ST}/>`;
  return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(o.rot||0)}) scale(${s})" ${o.noshadow?'':'filter="url(#f-sh)"'}>${g}</g>`}

/* Vue de face. Centre du fuselage à (0,0), aile haute à y ≈ −20, roues à y ≈ +18. o.dih : dièdre en degrés, o.bank : inclinaison. */
function acFront(x,y,s=1,o={}){const k=acAcc(o),P=(id,d,f,e)=>acPart(o,id,d,f,e),t=Math.tan((o.dih==null?2:o.dih)*DEG);let g='';
  const tipY=-20-49*t;
  g+=P('stab','M-19.6 -3.6L19.6 -3.6L19.6 -1.8L-19.6 -1.8Z','url(#g-wingt)');
  g+=P('derive','M-1.2 -20L1.2 -20L.9 -35L-.9 -35Z',k);
  g+=P('hauban',`M-6.6 3L-5.6 4L-31.6 ${n1(-19.6-25.4*t)}L-32.8 ${n1(-20.4-25.4*t)}ZM6.6 3L5.6 4L31.6 ${n1(-19.6-25.4*t)}L32.8 ${n1(-20.4-25.4*t)}Z`,'url(#g-steel)');
  if(!o.nogear){  g+=`<path d="M-6 6L-15.6 14.6M6 6L15.6 14.6M0 8L0 14" stroke="#4a5560" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
   g+=P('train','M-17.6 13.6C-17.6 11.4 -13.6 11.4 -13.6 13.6L-13.6 19.6C-13.6 21.8 -17.6 21.8 -17.6 19.6ZM17.6 13.6C17.6 11.4 13.6 11.4 13.6 13.6L13.6 19.6C13.6 21.8 17.6 21.8 17.6 19.6Z','#22272d');
   g+=P('nez','M-1.6 13.6C-1.6 11.8 1.6 11.8 1.6 13.6L1.6 18.8C1.6 20.6 -1.6 20.6 -1.6 18.8Z','#22272d');}
  g+=P('fuselage','M0 -20.6C5.6 -20.6 7.6 -18 7.8 -12L7.4 2C7 6.6 4 8.4 0 8.4C-4 8.4 -7 6.6 -7.4 2L-7.8 -12C-7.6 -18 -5.6 -20.6 0 -20.6Z','url(#g-bodyt)');
  g+=P('cabine','M-6.4 -18.6C-3 -20 3 -20 6.4 -18.6L6.8 -11C3 -10 -3 -10 -6.8 -11Z','url(#g-glass)');
  g+=P('capot','M-5.6 -9C-3 -10.4 3 -10.4 5.6 -9L5.4 4.8C3 6.6 -3 6.6 -5.4 4.8Z','url(#g-bodyt)');
  g+=`<path d="M-4 1.6L-1.6 1.6M1.6 1.6L4 1.6" stroke="#2b3743" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`;
  g+=P('aile',`M-6 -22.4L-55 ${n1(tipY-2.4)}L-55.6 ${n1(tipY+.2)}L-6 -19.4ZM6 -22.4L55 ${n1(tipY-2.4)}L55.6 ${n1(tipY+.2)}L6 -19.4Z`,'url(#g-wingt)');
  g+=`<circle cx="-55.8" cy="${n1(tipY-1)}" r="1.4" fill="#e53935"/><circle cx="55.8" cy="${n1(tipY-1)}" r="1.4" fill="#2fbf5b"/>`;
  g+=o.prop==='blade'?P('helice','M0 -1.6C-1.6 -10 -1.4 -20 0 -27C1.4 -20 1.6 -10 0 -1.6C1.6 7 1.4 17 0 24C-1.4 17 -1.6 7 0 -1.6Z','url(#g-steel)'):P('helice','M0 -28.6A27 27 0 1 0 .01 -28.6Z','rgba(70,80,90,.14)','stroke-opacity=".2"');
  g+=`<circle cx="0" cy="-1.6" r="2.8" fill="url(#g-steel)" ${AC_ST}/>`;
  return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(o.bank||0)}) scale(${s})" ${o.noshadow?'':'filter="url(#f-sh)"'}>${g}</g>`}
