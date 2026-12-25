/* ---------- Geführte Tour: EINE Uhr ----------
   Eine Tour ist ein Fahrplan über der Szene. z = Zeit der Szene in Sekunden.
   · Unterwegs läuft die Szene wirklich: dieselben Figuren, dieselbe Bewegung wie beim normalen Abspielen (teile/c3-bild.js ruft tourTakt).
   · An jedem Halt bleibt die Uhr der Karte stehen, das Gebäude öffnet sich, der Halt zählt 5,5 Sekunden (bei Tempo 1), dann geht es am SELBEN Augenblick weiter.
   · Ein schnelleres Tempo überspringt keinen Halt: z läuft nie über die Schwelle hinweg.
   · Pause hält alles an. „Weiter“ schließt nur den Halt. „Beenden“ gibt Ansicht, Auswahl und Ausschnitt von vorher zurück.
   · Ohne Bewegung: von Halt zu Halt mit „Weiter“ und „Zurück“, die Karte zeigt den Zustand der Ankunft. */
const ALLE = ['g1', 'projektmanager', 'projekte', 'g2', 'einsatzleitung', 'wochenplan', 'g3', 'mitarbeiter', 'verwaltung', 'qm', 'fuhrpark', 'fahrgemeinschaft', 'unterkunft', 'material', 'kraftstoff', 'baustelle', 'g4', 'sakra', 'g5', 'berichte', 'g6', 'lohn', 'g7', 'finanzen', 'statistiker', 'chefin', 'teamleiter', 'antraege', 'kommunikation', 'signale', 'administrator', 'zwilling', 'netz', 'kat', 'ort.fenster', 'ort.zeit', 'ort.umsetzung'];
/* Name und Satz: MOTN (ruhe-grund.js) */
const MOTOR = [[MOTN[0][0], 'undo', 'ziel', () => { S.sim = 1; modus(2); }], [MOTN[1][0], 'cal', 'geht', () => { S.sim = 2; modus(2); }], [MOTN[2][0], 'route', 'folgen', () => { modus(0); act('folgen'); }], [MOTN[3][0], 'idea', 'plan', () => { S.sim = 3; modus(2); }], [MOTN[4][0], 'shield', 'halt', () => { S.sim = 4; modus(2); }], [MOTN[5][0], 'future', 'kommt', () => modus(3)], [MOTN[6][0], 'money', 'kosten', () => { S.sim = 5; modus(2); }], [MOTN[7][0], 'memo', 'gelernt', () => { S.verl = 2; modus(1); S.verl = 2; malen({ oben: true }); }], [MOTN[8][0], 'hand', 'selbst', () => { modus(0); S.auto = 1; tafelR(true); }]];
const HALTD = 5.5, ENDED = 3.2;
/* S.tour bleibt das Feld, das alle kennen. Setzt jemand von außen S.tour = null (Wechsel der Ansicht, des Falls, des Profils), räumt die Tour auf. */
let TR = null, FEST = 0;
Object.defineProperty(S, 'tour', { enumerable: true, configurable: true, get: () => TR, set: v => { if (v) { TR = v; return; } if (!TR || FEST) return; const T = TR; TR = null; tourAuf(T, true); } });

/* ---------- vorher merken, am Ende zurückgeben ---------- */
const MERK = ['modus', 'merk', 'fall', 't', 'haus', 'raum', 'nah', 'inh', 'ding', 'karte', 'seite', 'einst', 'auto', 'folgen', 'fz', 'sim', 'opt', 'wert', 'zi', 'zh', 'art4', 'schock', 'szen', 'sz', 'szp', 'hor', 'verl', 'tag', 'vf', 'ph', 'profil', 'bezug', 'tempo', 'zk', 'zd', 'fv'];
const tourMerken = () => { const v = {}; MERK.forEach(k => { v[k] = S[k]; }); v.hyp = Object.assign({}, S.hyp); v.live = S.live ? Object.assign({}, S.live, { halt: true }) : null; v.kam = kamMerken(); return v; };
function tourAuf(T, vonAussen) { const p = S.profil; if (T.aus) T.aus(); MERK.forEach(k => { S[k] = T.vor[k]; }); S.hyp = T.vor.hyp; S.live = T.vor.live; S.spielt = false; if (vonAussen && p !== T.prof) S.profil = p; kamSetzen(T.vor.kam); }

/* ---------- die Fahrpläne ---------- */
const TOUREN = {
  /* Dieser Fall: z ist die Zeit des Falls (S.t). Halt, sobald die Figur am Gebäude ankommt. */
  fall() {
    if (!hatFall()) S.profil = 'gf'; Object.assign(S, { modus: 0, live: null, folgen: 0, auto: 0, einst: '', haus: '', nah: 0, merk: null, bezug: null });
    const f = F(), l = []; f.s.forEach((s, i) => { const h = Object.keys(s.h || {})[0]; if (h && s.art !== 'echt' && HAUS[h]) l.push({ z: i * DAU + FAHRT, h, t: HAUS[h].n, s: s.l }); });
    return { n: f.n, kurz: 'Dieser Fall', l, z0: 0, ze: f.s.length * DAU - .02, zeit(z, neu) { const v = stufe(); S.t = z; if (neu || stufe() !== v) return true; stellen(); takt(); return false; } };
  },
  /* Alle Gebäude: Du gehst auf unseren Straßen von Gebäude zu Gebäude. z zählt nur die Wege, die Halte liegen dazwischen. */
  alle() {
    Object.assign(S, { modus: 0, live: null, folgen: 0, auto: 0, einst: '', haus: '', nah: 0, bezug: null });
    const l = []; let z = 0, von = O['zw.tuerme']; ALLE.filter(h => HAUS[h]).forEach(h => { const o = O[HAUS[h].o] || ort(HAUS[h].o), r = Wege.route(von, o), d = Math.max(.7, Math.min(2.8, r.ges / 430)); l.push({ z: z + d, h, t: HAUS[h].n, s: HAUS[h].q || '', r, t0: z, t1: z + d, von: von.id, nach: o.id }); z += d; von = o; });
    return { n: 'Alle Gebäude', kurz: 'Alle Gebäude', l, z0: 0, ze: z + .5, rund: 1, uz: () => TR.z, tafel: pRundgang,
      sz() { const x = TR.l[Math.min(TR.i, TR.l.length - 1)]; return { o: x.nach, c: C.mint, k: '0', b: {}, rund: 1, org: '', w: [{ von: x.von, nach: x.nach, r: x.r, fig: 'mensch', c: C.mint, a: 'm', t0: x.t0, t1: x.t1 }] }; },
      zeit(z, neu) { if (neu) return true; stellen(); return false; } };
  },
  /* Die neun Motoren: Jeder zeigt 4,4 Sekunden lang, was er auf der Karte rechnet, dann ein Halt zum Lesen seiner Tafel. */
  motoren() {
    const L = FAHRT + .1, l = MOTOR.map((m, i) => ({ z: (i + 1) * L, m: i, t: RE.m[m[2]].n, s: RE.m[m[2]].macht }));
    return { n: 'Die neun Motoren', kurz: 'Neun Motoren', l, z0: 0, ze: MOTOR.length * L + .5,
      zeit(z) { const i = Math.min(MOTOR.length - 1, TR.i); if (TR.mot !== i) { TR.mot = i; FEST++; try { S.haus = ''; S.auto = 0; MOTOR[i][3](); } finally { FEST--; } tourSpielt(); } const u = Math.max(0, Math.min(FAHRT + .05, z - i * L)); if (S.folgen) S.fz = u; else S.ph = u; stellen(); return false; } };
  },
};

/* ---------- starten, laufen, halten ---------- */
function tourStart(a) {
  zuF(); if (TR) tourEnde(true); const art = TOUREN[a] ? a : 'fall', vor = tourMerken(), T = TOUREN[art](); if (!T) return;
  Object.assign(T, { art, i: 0, z: T.z0, halt: false, in: null, fertig: 0, vor, prof: S.profil, dauer: T.ze - T.z0 + T.l.length * HALTD }); TR = T; S.spielt = false; kamNeu();   /* die Tour führt die Kamera selbst ; wie sie vorher stand, steht in vor.kam */
  kopf(); T.zeit(T.z, true); malen({ alles: true, oben: true }); kamAn(); tourSpielt(); if (S.ruhig) tourSprung(); wecken();
}
/* die Szene auf die Zeit z stellen ; ändert sich dabei das Bild (neuer Schritt), wird neu gezeichnet */
const tourZeit = neu => { const T = TR; if (T && T.zeit(T.z, neu)) malen({ innen: false }); };
/* Läuft die Karte gerade? Das zeigen auch der Knopf der Zeitleiste und die fließenden Striche. */
let tourSpielt = () => { const T = TR; S.spielt = !!(T && !T.halt && !T.in && !T.fertig && !S.haus && !S.ruhig); takt(); };
function tourTakt(dt) {
  const T = TR; if (!T || T.halt || S.ruhig) return false;
  if (T.in) { T.in.t += dt * S.tempo; if (T.in.t >= T.in.d) tourRaus(); else tourLinie(); return true; }   /* im Halt: nur der Halt zählt, die Karte steht */
  if (S.haus) return false;                                                                                   /* ein Gebäude ist von Hand offen: die Szene wartet */
  if (T.fertig) { T.fertig += dt; if (T.fertig > ENDED) tourEnde(); else tourLinie(); return true; }
  const x = T.l[T.i], z1 = T.z + dt * S.tempo;
  if (x && z1 >= x.z) { T.z = x.z; tourZeit(); tourRein(x); return true; }                                  /* nie über die Schwelle hinweg: kein Halt wird übersprungen */
  if (z1 >= T.ze) { T.z = T.ze; tourZeit(); T.fertig = .001; tourSpielt(); malen({ innen: false }); return true; }   /* Ende: Karte, Tafel und Leiste sagen es zugleich */
  T.z = z1; tourZeit(); tourLinie(); return true;
}
function tourRein(x) {
  const T = TR; T.in = { x, t: 0, d: HALTD }; S.spielt = false;
  if (x.h && HAUS[x.h]) { S.haus = x.h; S.ding = ''; S.karte = -1; S.nah = 0; S.inh = -1; S.einst = ''; S.auto = 0; S.seite = 0; const Z = hausZustand(x.h); S.raum = x.r != null ? x.r : Z.raum != null ? Z.raum : Math.max(0, HAUS[x.h].r.findIndex(r => r[3].length)); malen({ dach: true, oben: true }); }
  else malen({ oben: true });
}
/* den Halt schließen: Die Karte geht am selben Augenblick weiter (T.z hat sich im Halt nicht bewegt). */
function tourRaus() { const T = TR; if (!T || !T.in) return; T.in = null; T.i++; T.halt = false; if (S.haus) { S.haus = ''; S.nah = 0; S.ding = ''; S.karte = -1; S.einst = ''; } tourSpielt(); malen({ oben: true }); if (S.ruhig) kamSprung(); wecken(); }
/* ohne die Fahrt abzuwarten zum nächsten Halt: Der Zustand an dieser Stelle wird gesetzt, nichts dazwischen wird abgespielt. */
function tourSprung() {
  const T = TR; if (!T) return; if (S.haus) { S.haus = ''; S.nah = 0; } const x = T.l[T.i];
  if (!x) { T.z = T.ze; T.fertig = .001; tourZeit(true); tourSpielt(); malen({ innen: false, alles: true }); if (S.ruhig) kamSprung(); return wecken(); }
  T.z = x.z; tourZeit(true); if (S.ruhig) kamSprung(); tourRein(x); wecken();
}
/* „Weiter“: im Halt schließt es nur den Halt ; unterwegs geht es gleich zum nächsten Halt. */
function tourWeiter() { const T = TR; if (!T) return; T.halt = false; if (T.fertig) return tourEnde(); if (T.in) { tourRaus(); if (!S.ruhig) return; } tourSprung(); }
/* „Zurück“: einen Halt zurück (vor allem ohne Bewegung) */
function tourZur() { const T = TR; if (!T || !T.l.length) return; const k = Math.max(0, T.fertig ? T.l.length - 1 : T.i - 1); T.in = null; T.fertig = 0; T.halt = false; T.i = k; if (S.haus) { S.haus = ''; S.nah = 0; } T.z = T.l[k].z; tourZeit(true); if (S.ruhig) kamSprung(); tourRein(T.l[k]); wecken(); }
/* Pause und weiter. Nach der Pause läuft der Halt mit der Zeit weiter, die schon vergangen ist. */
function tourPause(an) { const T = TR; if (!T) return; T.halt = an == null ? !T.halt : !!an; if (!T.halt && S.haus && !T.in) { S.haus = ''; S.nah = 0; S.einst = ''; malen({ oben: true }); } tourSpielt(); tourKopf(); tafelR(); wecken(); }   /* die Tafel nennt den Knopf neu: „Pause“ oder „Weiter abspielen“ */
/* Die Tour loslassen, ohne zurückzustellen: Du hast den Regler selbst bewegt und bleibst, wo du bist. */
function tourLos() { const T = TR; if (!T) return; TR = null; kamAus(); if (T.los) T.los(T); else kamNeu(); S.spielt = false; tourKopf(); kopf(); }
function tourEnde(still) { const T = TR; if (!T) return; TR = null; tourAuf(T); if (still === true) return; kopf(); malen({ alles: true, oben: true }); }

/* ---------- die Leiste der Tour ---------- */
const mmss = s => { s = Math.max(0, s); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); }, tourKlein = () => $('stadt').clientWidth < 620, tourSteht = () => (tourKlein() ? 'Pause' : 'angehalten');   /* am Telefon kurz, damit Ort und Uhrzeit des Halts ganz zu lesen sind */
function tourKopf() {
  if (S.bezug) BEZUG.zahlen();   /* Bezugsminute: ihre drei Zahlen und ihre Zeile (malen ruft tourKopf zuletzt) */
  const T = TR, b = $('tourBar'), R = $('rahmen').classList; R.toggle('mitbezug', !!S.bezug); b.hidden = !T; R.toggle('mittour', !!T); R.toggle('imhalt', !!(T && T.in)); if (!T) { if (b.innerHTML) b.innerHTML = ''; return; }
  const kl = tourKlein(), n = T.l.length, x = T.in ? T.in.x : null, nr = Math.min(n, T.i + 1), gast = !T.in && !!S.haus;
  const wo = T.fertig ? 'Ende der Tour' : gast ? 'Die Tour wartet' : x ? `Halt ${nr} von ${n}` : T.i >= n ? 'Letztes Stück' : kl ? `Weiter zu Halt ${nr} von ${n}` : `Unterwegs zu Halt ${nr} von ${n}`;
  const was = T.fertig ? (S.ruhig ? 'Fertig' : 'gleich zurück zu deiner Ansicht') : gast ? 'bis du das Gebäude schließt' : x ? x.t + (x.uhr ? ' · ' + (kl ? x.uhr.replace(' Uhr', '') : x.uhr) : '') : T.i >= n ? T.n : (T.l[T.i] || {}).t || '';
  b.className = 'glas' + (x ? ' halt' : '') + (T.halt || gast ? ' steht' : '');
  b.innerHTML = `<div class="tk"><b>${kl ? '' : T.kurz + ' · '}${wo}</b><span>${was}</span></div><span class="tz" id="tourUhr"></span>`
    + (S.ruhig ? `<button data-do="tourZur" aria-label="Einen Halt zurück" title="Einen Halt zurück" ${T.i || T.fertig ? '' : 'disabled'}>${ico('prev')}</button>` : T.fertig ? `<button data-do="tourNeu" aria-label="Noch einmal" title="Noch einmal von vorn">${ico('undo')}</button>` : `<button data-do="tourHalt" aria-label="${T.halt || gast ? 'Weiter abspielen' : 'Pause'}" title="${T.halt || gast ? 'Weiter abspielen' : 'Pause'}">${ico(T.halt || gast ? 'play' : 'pause')}</button>`)
    + `<button data-do="tourVor" class="tx" title="${T.fertig ? 'Zurück zu deiner Ansicht' : x ? 'Nur diesen Halt schließen' : 'Gleich zum nächsten Halt'}">${T.fertig ? 'Fertig' : 'Weiter'}${ico('next')}</button><button data-do="tourEnde" class="tx zu" aria-label="Tour beenden" title="Tour beenden. Du bekommst deine Ansicht von vorher zurück.">${ico('close')}<span>Beenden</span></button><i id="tourLinie"></i>`;
  tourLinie();
}
/* der zweite Knopf der Tour in den Tafeln: ohne Bewegung „Einen Halt zurück“ (dort läuft nichts von selbst, also gibt es keine Pause), am Ende „Noch einmal“, sonst Pause oder Weiter abspielen */
function tourKnopf2() { const T = TR; if (!T) return ''; if (S.ruhig) return kn('tourZur', 'Einen Halt zurück', 'prev', 'neben', T.i || T.fertig ? '' : 'disabled'); if (T.fertig) return kn('tourNeu', 'Noch einmal', 'undo', 'neben'); return kn('tourHalt', T.halt ? 'Weiter abspielen' : 'Pause', T.halt ? 'play' : 'pause', 'neben'); }
/* Zähler und Balken, jedes Bild: im Halt die Sekunden des Halts, unterwegs die Zeit der ganzen Tour */
function tourLinie() {
  const T = TR, u = $('tourUhr'), l = $('tourLinie'); if (!T || !u || !l) return; let t, p;
  if (T.in) { p = T.in.t / T.in.d; t = S.ruhig ? '' : T.halt ? tourSteht() : 'noch ' + Math.max(1, Math.ceil((T.in.d - T.in.t) / S.tempo)) + ' s'; }
  else if (T.fertig) { p = 1; t = ''; }
  else { const v = T.z - T.z0 + T.i * HALTD; p = v / T.dauer; t = (T.halt ? tourSteht() + ' · ' : '') + mmss(v) + ' / ' + mmss(T.dauer); }
  if (u.textContent !== t) u.textContent = t; l.style.width = (Math.max(0, Math.min(1, p)) * 100).toFixed(1) + '%';
}
SIGX.push(() => TR ? TR.art + TR.i + (TR.in ? 'h' : '') + (TR.fertig ? 'f' : '') : '');

/* ---------- rechte Tafel beim Rundgang durch alle Gebäude ---------- */
TAFEL.unshift([() => !!(TR && TR.tafel) && !S.haus && !S.einst, () => TR.tafel()]);
function pRundgang() {
  const T = TR, n = T.l.length, x = T.l[Math.min(T.i, n - 1)];
  return teil(`<div class="split">${chip('Geführte Tour', C.mint)}<small>${Math.min(T.i + 1, n)} von ${n}</small></div><h2>${T.fertig ? 'Alle Gebäude gesehen' : x.t}</h2><p>${T.fertig ? 'Du bekommst gleich deine Ansicht von vorher zurück.' : x.s}</p><p class="kleinp">Du gehst auf den Straßen der Stadt von Gebäude zu Gebäude. An jedem Gebäude hält die Tour ${String(HALTD).replace('.', ',')} Sekunden. Tippe ein Gebäude an, wenn du länger bleiben willst: Die Tour wartet.</p>`)
    + teil('<h3 style="margin-bottom:8px">Der Weg</h3><div class="rundl">' + T.l.map((q, i) => `<button class="${i < T.i ? 'war' : i === T.i ? 'an' : ''}" data-do="haus:${q.h}"><span class="nrb">${i + 1}</span><span>${q.t}</span>${i < T.i ? ico('check') : ''}</button>`).join('') + '</div>', 'eng')
    + `<div class="tun">${kn('tourVor', 'Weiter zum nächsten Gebäude', 'next')}<div class="paar">${tourKnopf2()}${kn('tourEnde', 'Tour beenden', 'close', 'neben')}</div></div>`;
}
/* das Fenster „Geführte Tour“: vier Touren */
function tourMenue() {
  const B = typeof BEZUG !== 'undefined' && BEZUG.da;
  fenster('Geführte Tour', `<p>${typeof DOS !== 'undefined' && DOS.an ? 'An jedem Halt öffnet sich das Gebäude. Du kannst jederzeit anhalten, weitergehen oder beenden.' : 'Die Stadt führt dich. Unterwegs läuft die Szene wirklich weiter. An jedem Halt bleibt die Uhr stehen und das Gebäude öffnet sich, danach geht es am selben Augenblick weiter. Du kannst jederzeit anhalten, weitergehen oder beenden.'}</p><div class="pl"><button data-do="tourFall">${sym('play', C.mint)}<span>Dieser Fall<small>${hatFall() ? F().n + ', von Gebäude zu Gebäude' : 'der wichtigste Fall von heute'}</small></span></button><button data-do="tourAlle">${sym('city', C.blau)}<span>Alle Gebäude<small>${ALLE.length} Gebäude, in der Reihenfolge der Stunde</small></span></button><button data-do="tourMot">${sym('gear', C.lila)}<span>Die neun Fragen<small>einer nach dem anderen, mit den Zahlen von heute</small></span></button>${B ? `<button data-do="tourBezug">${sym('clock', C.lila)}<span>${BEZUG.titel()}<small>${BEZUG.kurz()}</small></span></button>` : ''}</div>${UNGELESEN.has('stück bew') ? '<p class="kleinp">Probetag: nicht gelesen.</p>' : ''}`, 'menue:tour');
}

/* ---------- Befehle (ACT entsteht erst in teile/d3-act.js, deshalb spät) ---------- */
/* einen Befehl der Hauptfenster-Fassung umhüllen: vor(…) === true → erledigt ; 'fest' → die Tour bleibt, auch wenn der Befehl sie sonst beendet.
   Erst in BEW benutzen (ACT gibt es beim Laden dieser Datei noch nicht). */
const befReich = (name, s) => { const f = ACT[name]; delete ACT[name]; try { return act(s); } finally { ACT[name] = f; } };
const befHuelle = (name, vor) => { const alt = ACT[name]; ACT[name] = (n, v, w, s) => { const r = vor(n, v, w, s); if (r === true) return; if (r === 'fest') FEST++; try { return alt ? alt(n, v, w, s) : befReich(name, s); } finally { if (r === 'fest') FEST--; } }; };
BEW.push(() => {
  const huelle = befHuelle;
  ACT.tour = () => TR ? tourEnde() : tourMenue();
  ACT.tourHalt = () => tourPause(); ACT.tourVor = () => tourWeiter(); ACT.tourEnde = () => tourEnde(); ACT.tourZur = () => tourZur();
  ACT.tourNeu = () => { const a = TR && TR.art; if (a) { tourEnde(true); tourStart(a); } };
  ACT.kamFolgen = () => kamAn();
  huelle('los', () => { if (TR) { TR.fertig ? ACT.tourNeu() : tourPause(); return true; } });                 /* Leertaste und Knopf der Zeitleiste: Pause der Tour */
  huelle('vonvorn', () => { if (TR) { ACT.tourNeu(); return true; } });
  huelle('raus', () => { if (!TR) return; if (TR.in) { tourRaus(); return true; } return 'fest'; });           /* „Ganze Stadt“ im Halt schließt nur den Halt */
  huelle('weiter', () => { if (TR) { tourWeiter(); return true; } });
  ['haus', 'organ', 'einst', 'raumWeiter', 'zeitR'].forEach(k => huelle(k, () => { if (!TR) return; if (TR.in) TR.halt = true; return 'fest'; }));   /* ein Gebäude von Hand: die Tour wartet */
  huelle('suche', () => TR ? 'fest' : undefined);
  ['plus', 'minus', 'mitte'].forEach(k => huelle(k, () => { kamAus(1); }));                                    /* du zoomst selbst: die Kamera lässt los */
  /* Befehle, die die Ansicht wechseln: Die Tour gibt erst deine Ansicht zurück, dann gilt der Befehl. Folgt die Kamera ohne Tour (beim Abspielen), gibt sie den Ausschnitt von vorher zurück. */
  ['modus', 'fall', 'fallId', 'profil', 'live', 'sim', 'sim2', 'folgen', 'mfolgen', 'mgelernt', 'mauto', 'motor', 'josanJa', 'josanF', 'fakt', 'tag', 'hor', 'verl'].forEach(k => huelle(k, () => { if (FEST) return; if (TR) tourEnde(true); if (!S.bezug) kamEnde(); }));
  /* Abspielen von Hand (Knopf oder Leertaste): Die Kamera folgt dem, was unterwegs ist. Ziehen, Zoomen oder „Ganze Stadt“ geben dir die Karte zurück. */
  { const alt = ACT.los; ACT.los = (n, v, w, s) => { const r = alt(n, v, w, s); if (!TR && !S.bezug && S.modus === 0 && !S.live && !S.folgen && S.spielt && !S.ruhig && !S.haus && S.eb.wege && SZ().w.length && !KAM.an) kamAn(); return r; }; }
  /* Vollbild stellt den Ausschnitt zurück: Folgt die Kamera, nimmt sie ihn gleich wieder auf. */
  { const alt = ACT.voll; ACT.voll = (n, v, w, s) => { const r = alt ? alt(n, v, w, s) : befReich('voll', s); if (KAM.an) kamAn(false); return r; }; }
});
