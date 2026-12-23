/* ---------- DIE STADT DES QUALITY MANAGERS (Chef, 23.12.2026, 18:59, Lot 2) ----------
   Farben: Grün = wie geplant (nur, wenn alles gelesen ist), Gelb = zu spät oder eine Kontrolle, ein Nachweis fehlt, Rot = Sicherheit, Grau gestrichelt = nicht gelesen. Grau ist der Anfang, nie Grün.
   Eine Baustelle bekommt die Farbe ihrer eigenen Sachen, ein Haus die Farbe der Sachen, die dort jemand erledigen muss. Was keinen Ort hat, färbt keine Baustelle (es steht auf der Tafel).
   Weg: Eine Sache geht von dort, wo sie entsteht, zum QM, zu dem, der dran ist, und zurück zum QM. Durchgezogen ist nur, was der Stand der Sache hergibt ; der Rest kommt noch.
   Quelle ist allein REST.qm, dieselben Fälle wie auf der Tafel. Hier wird nichts geschrieben. */
const QMSTADT = (() => {
  const Q = () => REST.qm || null, L = x => (Array.isArray(x) ? x : []), GRAU = '#8fa9bb', name = k => ohneZahl((O[k] || {}).name || ''), tsd = n => n.toLocaleString('de-DE'), HH = k => oid(PKEY[k] || k);
  const an = () => S.profil === 'qm' && S.modus === 0 && !S.live && !S.tour && !S.bezug && !(typeof WOCHE !== 'undefined' && WOCHE.an());
  /* alles gelesen: beide Hälften der Lesung da, jeder Teil gelesen */
  const ganz = () => { const q = Q(); return !!q && !q.ng && !BALD && !REST.wird && L(q.t).length > 0 && L(q.t2).length > 0 && [...q.t, ...q.t2].every(t => t.da); };
  const stufeV = l => (l.some(q => q.teil === 1 || q.z === 'x') ? 3 : l.some(q => q.ue || q.teil === 4 || q.teil === 6) ? 2 : 0), FARBE = [GRAU, C.mint, C.gelb, C.rot], WORT = ['nicht alles gelesen', 'wie geplant', 'zu spät oder unvollständig', 'Sicherheit'];
  /* ---------- je Ort: seine Sachen ---------- */
  let M = null, zu = null, zg = null;
  function orte() {
    const g = ganz(); if (M && zu === Q() && zg === g) return M; zu = Q(); zg = g; const m = new Map(), dazu = (k, q) => { if (!O[k]) return; if (!m.has(k)) m.set(k, []); m.get(k).push(q); };
    AKTIV.forEach(i => m.set('bs.' + i, [])); ['einsatzleiter', 'lnb', 'verwaltung', 'qm', 'fuhrpark', 'material', 'projektmanager'].forEach(k => O[HH(k)] && m.set(HH(k), []));
    if (Q() && !Q().ng) QMLEIT.alle().forEach((q, i) => { const x = { ...q, i }; if (q.b >= 0) dazu('bs.' + q.b, x); if (q.wer) dazu(HH(q.wer), x); });
    M = new Map([...m].map(([k, l]) => { const s = stufeV(l) || (g ? 1 : 0); return [k, { k, l, s, c: FARBE[s] }]; })); return M;
  }
  const farbe = k => (an() ? orte().get(k) || null : null);
  function ringe() { let a = ''; orte().forEach(({ k, s, c }) => { const o = O[k], b = o.art === 'baustelle', g = b ? 34 : 66; a += `<g transform="translate(${o.x} ${o.y})" class="qmr" data-ort="${k}" data-s="${s}"><ellipse rx="${g}" ry="${g * .5}" fill="${c}" fill-opacity="${s ? .2 : .06}" stroke="${c}" stroke-width="${b ? 3.4 : 5}"${s ? '' : ' stroke-dasharray="7 8"'}/></g>`; }); return a; }
  const satzV = x => (x.l.length ? `${zahl(x.l.length, 'Sache', 'Sachen')} offen, ${WORT[x.s]}` : WORT[x.s]);
  const legL = $('legL'), LEG0 = legL.innerHTML, LEGQ = [3, 2, 1, 0].map(s => `<span><i style="background:${FARBE[s]}"></i>${['nicht gelesen', 'wie geplant', 'zu spät', 'Sicherheit'][s]}</span>`).join(''); let legQ = false;
  const zeig = () => { const j = an(); if (j !== legQ) { legQ = j; legL.innerHTML = j ? LEGQ : LEG0; } if (j) $('boden').insertAdjacentHTML('afterbegin', ringe()); };
  const schildF = () => { if (!an()) return; document.querySelectorAll('#schilder button.s').forEach(b => { const x = orte().get(b.dataset.ort); if (!x) return; if (!b.classList.contains('h')) b.style.setProperty('--t', x.c); b.title = `${b.title.split(' · ')[0]} · ${satzV(x)}`; b.setAttribute('aria-label', b.title); }); };
  /* im Haus und auf der Baustelle: eine Zeile, die genau diese Sachen öffnet */
  const hier = () => (S.haus ? orte().get(/^bs\./.test(S.haus) ? S.haus : (HAUS[S.haus] || {}).o) : null);
  const zeileH = () => { const x = an() && hier(); return !x ? '' : teil(`<button class="zeile folge uebz qmz" ${x.l.length ? 'data-do="qmHier"' : 'disabled'} style="--t:${x.c}"><i class="pkt"></i><strong>${/^bs\./.test(x.k) ? 'Läuft hier alles, wie es soll?' : 'Was hier jemand erledigen muss'}<small>${WORT[x.s].replace(/^./, c => c.toUpperCase())}</small></strong><span class="st"><b>${x.l.length ? tsd(x.l.length) : x.s ? '0' : '–'}</b>${x.l.length ? ico('next') : ''}</span></button>`, 'eng uebt'); };
  /* ---------- der Weg einer Sache ---------- */
  const da = () => { if (S.qmw && (!an() || !QMLEIT.alle()[S.qmw.i])) S.qmw = null; return S.qmw && !S.haus && !S.einst && !S.auto ? S.qmw : null; };
  const woher = q => (q.b >= 0 ? 'bs.' + q.b : /^(fahrzeug_|fuehrerschein)/.test(q.r) ? HH('fuhrpark') : q.p >= 0 && O['ma.' + q.p] ? 'ma.' + q.p : /^(ln_|stunden_)/.test(q.r) ? HH('lnb') : HH(q.wer || 'qm'));
  function schritte(q) {
    const qm = HH('qm'), von = woher(q), wer = HH(q.wer || 'qm'), dran = q.wer && PN[PKEY[q.wer]] || 'nicht eingetragen', st = q.weg == null ? 1 : q.weg <= 1 ? 1 : q.weg === 2 ? 2 : 3, ziel = wer === qm ? (von === qm ? '' : von) : wer;
    /* s: 0 passiert, 1 jetzt, 2 kommt noch */ const l = [{ n: 'Entstanden', t: q.b < 0 && q.wo ? q.wo + ', nicht auf der Karte' : name(von), o: von }, { n: 'Beim QM', t: q.weg == null ? 'Du siehst sie hier' : q.weg ? 'Festgehalten und bewertet' : 'Festgehalten, noch nicht bewertet', o: qm, v: von, f: q.teil === 1 ? 'alarm' : 'blatt', c: q.teil === 1 || q.ue ? 'rot' : 'gelb' }, { n: wer === qm ? 'Du bist dran' : 'Dran: ' + dran, t: q.tun, o: ziel || qm, v: ziel ? qm : '', f: 'brief', c: 'gelb' }, { n: 'Zurück zum QM', t: 'Hat es geholfen?', o: qm, v: ziel, f: 'lupe', c: 'mint' }];
    return l.map((x, i) => ({ ...x, s: i < st + 1 ? 0 : i === st + 1 ? 1 : 2 }));
  }
  const los = i => { const q = QMLEIT.alle()[i]; if (!q) return; zuF(); S.haus = ''; S.ding = ''; S.karte = -1; S.spielt = false; S.qmw = { i, k: S.ruhig ? 3 : 1, z: S.ruhig ? 99 : 0 }; malen({ alles: true, oben: true }); };
  function szeneW() {
    const w = da(); if (!w) return null; const q = QMLEIT.alle()[w.i], l = schritte(q), k = l[w.k];
    const wege = l.map((x, i) => ({ x, i })).filter(({ x, i }) => i && i <= w.k && x.v && x.v !== x.o).map(({ x, i }) => ({ ...wegVon([x.v, x.o, x.f, x.c, 'm', x.s === 0 ? ['fest', i === w.k ? 'Passiert' : ''] : x.s === 1 ? ['fest', i === w.k ? 'Jetzt dran' : ''] : ['probe', i === w.k ? 'Kommt noch' : '']]), ...(i === w.k ? { haupt: true } : { ohne: 1, matt: 1 }) }));
    return { o: k.o, c: C[k.c || 'gelb'], w: wege, k: '0', b: {}, org: '', hell: [...new Set(l.slice(0, w.k + 1).map(x => x.o))] };
  }
  function tafelW() {
    const w = da(), q = QMLEIT.alle()[w.i], l = schritte(q);
    return `<div class="uebers ganz">${teil(`${chip('Weg dieser Sache', C.gelb)}<h2>${QMLEIT.titel(q)}</h2>${q.wo ? `<p class="kleinp">${q.wo}</p>` : ''}`, 't-kopf uebkopf')}${teil(`<div class="liste qmws">${l.map((x, i) => `<button class="zeile folge uebz qmz${i === w.k ? ' an' : ''}" data-do="qmSchritt:${i}" aria-current="${i === w.k ? 'step' : 'false'}" style="--t:${x.s === 0 ? C.mint : x.s === 1 ? C.gelb : C.blau}"><span class="nrb">${i + 1}</span><strong>${x.n}<small>${x.t}</small></strong><span class="st">${x.s === 0 ? 'passiert' : x.s === 1 ? 'jetzt' : 'kommt noch'}</span></button>`).join('')}</div>`, 'eng uebt')}<div class="fuell"></div><div class="tun t-tun"><div class="paar">${kn('qmF:' + w.i, 'Was zu tun ist', 'next')}${kn('qmWegZu', 'Übersicht', 'back', 'neben')}</div></div></div>`;
  }
  TAKTE.push((dt, frei) => { const w = S.qmw; if (!w || !da() || !frei) return false; const vor = w.z; w.z += dt; stellen(); if (w.z < FAHRT + 1.1) return true; if (vor < 90 && w.k < 3 && !w.halt) { w.k++; w.z = 0; malen({ innen: false }); return true; } w.z = 99; return false; });
  /* ---------- Vorschau: was für den QM in 7, 30 und 90 Tagen fällig wird ---------- */
  const TAGE = { 2: 7, 3: 30, 4: 90 };
  function faellig(h) {
    const T = ZUSATZ.kern.heute, bis = plusT(T, TAGE[h] || 7), fr = UNGELESEN.has('motor kommt') ? null : L(RE.m.kommt.k.fr).map(q => ({ q, s: VORAUSK.sorte(q), t: VORAUSK.tagF(q) })).filter(x => x.t >= T && x.t <= bis), t4 = L((Q() || {}).t2).find(t => t.t === 4), wann = t => (t === T ? 'heute' : VORAUSK.tagN(t));
    const von = re => fr && fr.filter(x => re.test(x.s)).sort((a, b) => a.t.localeCompare(b.t)).map(({ q, t }) => ({ t: KLAR.fkt(q[1]), u: `läuft ab: ${wann(t)}`, z: 'w', d: q[5] ? q[5][2] : -1, tag: t })), ko = t4 && t4.da ? QMLEIT.alle().map((q, i) => ({ q, i })).filter(x => x.q.teil === 4 && x.q.tag && x.q.tag >= T && x.q.tag <= bis).sort((a, b) => a.q.tag.localeCompare(b.q.tag)).map(({ q, i }) => ({ t: q.wo || q.a, u: `nächste Schicht ${wann(q.tag)}, noch ohne Kontrolle`, z: 'w', d: -1, do: 'qmF:' + i, tag: q.tag })) : null;
    return [['Nachweise', 'Nachweise laufen ab', von(/^(schein|nachweis)$/)], ['TÜV und Versicherung', 'TÜV und Versicherung laufen ab', von(/^(tuev|vers)$/)], ['Kontrollen', 'Baustellen ohne Kontrolle', ko]];
  }
  const vorschau = () => (S.profil !== 'qm' || !TAGE[S.hor] ? '' : `<div id="qmvor"><h3>Für dich fällig in ${TAGE[S.hor]} Tagen</h3><div class="liste">${faellig(S.hor).map(([n, , l], i) => `<button class="zeile folge uebz qmz" ${l && l.length ? `data-do="qmFaellig:${i}"` : 'disabled'} data-n="${l ? l.length : ''}"><strong>${n}<small>${!l ? NGW : l.length ? `zuerst: ${l[0].t}, ${l[0].tag === ZUSATZ.kern.heute ? 'heute' : VORAUSK.tagN(l[0].tag)}` : 'nichts fällig'}</small></strong><span class="st"><b>${l ? tsd(l.length) : '–'}</b>${l && l.length ? ico('next') : ''}</span></button>`).join('')}</div></div>`);
  /* ---------- Verlauf: Nur Abweichungen ---------- */
  const RX = /^(nichtkonformitaet_|problem_(gemeldet|wieder_geoeffnet)|arbeitsunfall|unfall_|notfall|ist_korrektur_nach_abschluss|freigabe_korrigiert|qm_freigabe_zurueckgezogen|einsatz_freigabe_(entfallen|zurueckgenommen)|schicht_abgelehnt|ln_(abgelehnt|korrektur)|tankbeleg_abgelehnt|doppelbeleg_abgelehnt)/;
  const abw = q => RX.test(q.a), nurAn = () => S.profil === 'qm' && S.modus === 1 && !!S.nurAb;
  const schalter = n => (S.profil !== 'qm' ? '' : `<button class="mini qmnur${S.nurAb ? ' an' : ''}" data-do="qmNurAb" aria-pressed="${!!S.nurAb}">${ico(S.nurAb ? 'check' : 'shield')}Nur Abweichungen <b>${tsd(n)}</b></button>`);
  /* ---------- die neun Motoren in seinen Worten: nur, was der Motor wirklich rechnet ---------- */
  const MOTW = [['Ein Ziel halten', 'Welche Schritte retten die offenen Stunden, und bis wann?'], ['Darf die Schicht so starten?', 'Nachweis, Ruhezeit, Fahrt und Material, für jede Schicht der Woche.'], ['Was zieht eine Sache nach sich?', 'Zum Beispiel ein Nachweis, der abläuft: welche Schicht und welche Stunden daran hängen.'], ['Der beste Weg für die Woche', 'Wer kann einspringen, ohne eine Regel zu verletzen?'], ['Die eine Person mit dem Schein', 'Wer darf nicht ausfallen, weil niemand sie ersetzen kann?'], ['Was wird fällig?', 'Nachweise, TÜV und Kontrollen in 7, 30 und 90 Tagen.'], ['Was kostet es?', 'Fahrt und Mehrkosten der Lösung, wenn dein Profil Beträge sehen darf.'], ['Was hat beim letzten Mal geholfen?', 'Entscheidungen, Antworten und was daraus wurde.'], ['Was der Zwilling selbst macht', 'Er erinnert und bereitet vor. Ein Mensch sagt Ja.']];
  const motorenT = () => fenster('Die neun Motoren', `<div class="liste">${MOTOR.map(([, i], k) => `<button class="zeile folge" data-do="motor:${k}">${sym(i, C.lila)}<strong>${MOTW[k][0]}<small>${MOTW[k][1]}</small></strong><span class="st">${ico('next')}</span></button>`).join('')}</div>`);
  const orteL = x => ZAHLEN.zeigen({ titel: `${name(x.k)}: ${tsd(x.l.length)}`, satz: `Stand ${UM} Uhr. Antippen öffnet die Sache.`, l: x.l.map(q => QMLEIT.lz({ q, i: q.i })), fest: 1, zusatz: kn('zu', 'Schließen', 'check') });
  Object.assign(ACT, {
    qmWeg: n => los(n), qmWegZu: () => { S.qmw = null; malen({ alles: true, oben: true }); }, qmSchritt: n => { if (!da()) return; S.qmw = { ...S.qmw, k: Math.max(0, Math.min(3, n)), z: S.ruhig ? 99 : 0, halt: 1 }; malen({ alles: true }); }, qmHier: () => { const x = hier(); return x && x.l.length && orteL(x); },
    qmFaellig: n => { const x = faellig(S.hor)[n]; return x && x[2] && x[2].length && ZAHLEN.zeigen({ titel: `${x[1]}: ${tsd(x[2].length)}`, satz: `In den nächsten ${TAGE[S.hor]} Tagen, das Nächste zuerst.`, l: x[2], fest: 1, zusatz: kn('zu', 'Schließen', 'check') }); },
    qmNurAb: () => { S.nurAb = S.nurAb ? 0 : 1; S.vzb = 0; return tafelR(true); },
  });
  return { an, ganz, orte, farbe, zeig, schildF, zeileH, da, szeneW, tafelW, schritte, vorschau, faellig, abw, nurAn, schalter, motorenT };
})();
window.QMSTADT = QMSTADT;
{ const a = szene, b = boden, c = schilder, d = pHaus, e = pVoraus, f = motoren, g = meldung, h = zeitleiste;
  /* solange ein Weg läuft, sprechen die Zeile unten und die Zeitleiste nicht von einem anderen Fall */
  meldung = () => { g(); const w = QMSTADT.da(); if (w) { const x = QMSTADT.schritte(QMLEIT.alle()[w.i])[w.k]; $('meldung').innerHTML = `${ico('route')}<span>${x.n}: ${x.t}</span>`; } }; zeitleiste = () => { h(); if (QMSTADT.da()) $('zeit').hidden = true; };
  szene = () => QMSTADT.szeneW() || a(); boden = (...x) => { b(...x); QMSTADT.zeig(); }; schilder = (...x) => { c(...x); QMSTADT.schildF(); }; pHaus = () => QMSTADT.zeileH() + d(); pVoraus = () => e().replace('<!--qmv-->', () => QMSTADT.vorschau()); motoren = () => (S.profil === 'qm' ? QMSTADT.motorenT() : f()); }
TAFEL.unshift([() => !!QMSTADT.da(), () => QMSTADT.tafelW()]);
SIGX.push(() => (S.profil === 'qm' ? `Q${QMSTADT.ganz() ? 1 : 0}${REST.qm ? REST.qm.n : ''}${S.qmw ? 'w' + S.qmw.i + '.' + S.qmw.k : ''}` : ''));
LEGX.push(({ pk }) => (S.profil !== 'qm' ? '' : `<h3 class="grp">Farben am Boden, für den Quality Manager</h3><div class="lg">${pk(C.mint, 'Wie geplant', 'Alles ist gelesen, nichts ist zu spät.')}${pk(C.gelb, 'Zu spät oder unvollständig', 'Eine Frist ist vorbei, eine Kontrolle oder ein Nachweis fehlt.')}${pk(C.rot, 'Sicherheit', 'Etwas zur Sicherheit ist offen.')}${pk('#8fa9bb', 'Nicht gelesen', 'Ob hier alles stimmt, ist nicht bekannt.')}</div>`));
