/* ---------- Bezugsminute: der Montag als Probe ----------
   Ein fester Prüf-Fall, der gleich bleibt, auch wenn sich die Daten des Tages ändern.
   · Nichts ist erfunden: Der Rechenkern der App hat den Montag, 21.12.2026, 05:40 Uhr gerechnet (echt/bezug-bauen.mjs → ZUSATZ.bew).
     Angenommen wird nur EIN Ereignis: Die Person auf dem ersten Posten der Frühschicht ist nicht einsetzbar. Ein Grund wird nie gezeigt.
   · Es ist eine PROBE: lila, überall so genannt. Was noch offen ist, läuft gestrichelt ; was in der Probe feststeht, ist durchgezogen.
   · EINE Uhr: S.bezug.t (0 bis 60 Sekunden). Tour, Abspielen, Regler und Marken stellen nur diese Zeit ; jede Lage folgt allein aus ihr
     (ein Sprung baut den Zustand, nichts dazwischen wird abgespielt).
   · Die Wege liegen auf unseren Straßen (Wege.route) zwischen unseren echten Gebäuden, Personen und der echten Baustelle.
   Zeiten der Figuren (Heft E2): Meldung 5–9 (wartet bis 12) · Suche 12–18 (bleibt bis 20) · Vorschlag 20–25,5 (bleibt bis 28) ·
   Bett 28–34 (zu sehen bis 36) · Funkgerät erscheint 27, rollt 30–42, bleibt bis 52 · Fahrt erscheint 35, läuft 36–45, bleibt bis 54 ·
   Fußweg 45–49, weg bei 54 · Kran 45–60 · Nachweis 54–60. Alles gleitet mit u² × (3 − 2u) ; der Fußweg geht gleichmäßig. */
const BEZUG = (() => {
  const D = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ.bew : null;
  if (!D || !D.schicht || !D.uhr || !D.halte || !MA[D.aus] || !BS[D.schicht.bs]) return { da: false };
  const T0 = 4.98, TE = 60, U = D.uhr, ST = U.map(q => q[0]), MARKEN = [0, 3, 5, 6, 8];
  const bsI = D.schicht.bs, opt = (D.optionen || [])[0] || null, ers = opt && opt.ma.length && MA[opt.ma[0]] ? opt.ma[0] : -1, fz = D.fahrzeug != null && OBJ[D.fahrzeug] ? D.fahrzeug : null;
  const EL = 'prof.einsatzleiter', MI = 'prof.mitarbeiter', UK = 'prof.unterkunft', MAT = 'prof.material', FP = 'prof.fuhrpark', LN = 'prof.lnb';
  const oAus = 'ma.' + D.aus, oErs = ers >= 0 ? 'ma.' + ers : MI, oBs = 'bs.' + bsI, oFz = fz != null ? ort(FZORT(fz)).id : FP;
  const nAus = () => MA[D.aus].n, nErs = () => (ers >= 0 ? MA[ers].n : 'eine Person'), nBs = () => BS[bsI].n;
  const txt = s => String(s).replace(/\{BS:(\d+)\}/g, (_, i) => (BS[+i] ? BS[+i].n : 'Baustelle')).replace(/\{MA:(\d+)\}/g, (_, i) => (MA[+i] ? MA[+i].n : 'Person')).replace(/Option (\d)/g, (_, d) => 'Weg ' + ABC(d - 1));
  const de = v => Number(v).toLocaleString('de-DE');
  /* Eine Zusage ist keine Abfahrt: Losgefahren wird nur, wenn alles bereit ist. Das Urteil kommt aus der App (D.abfahrt) ; ohne es zählt, was die Probe selbst weiß.
     GRUND : [[Gebiet, Satz]] ; leer = die Abfahrt ist frei. ZU : Ab dem Schritt „Abfahrt“ bewegt sich niemand, und keine Stunde kommt zurück. */
  const GRUND = (() => {
    const A = D.abfahrt; if (A) return A.offen ? [] : A.gruende && A.gruende.length ? A.gruende : [['Prüfung', 'nicht gelesen']];
    const l = [], br = k => ((D.bruecken || []).find(q => q.key === k) || {}).danach, W = { rot: 'blockiert', achtung: 'noch zu bestätigen' }, B = D.bett || {};
    if (!opt) l.push(['Team', 'kein Ersatz gefunden']); else if (opt.zuBestaetigen.length) l.push(['Team', opt.zuBestaetigen.join('; ')]);
    if (fz == null || W[br('fahrzeug')]) l.push(['Fahrzeug', [fz == null ? 'keins eingetragen' : '', W[br('fahrzeug')] || ''].filter(Boolean).join(', ')]);
    if (B.stand === 'pruefen' || B.kandidat || W[br('unterkunft')]) l.push(['Bett', B.stand === 'pruefen' ? 'noch zu prüfen' : B.kandidat ? 'nötig, aber nicht vergeben' : W[br('unterkunft')]]);
    if (W[br('material')]) l.push(['Material', W[br('material')]]);
    if ((D.nichtGelesen || []).includes('Fahrzeiten')) l.push(['Fahrt', 'Fahrzeit nicht gelesen']); else if (W[br('fahrt')]) l.push(['Fahrt', W[br('fahrt')]]);
    return l;
  })(), ZU = GRUND.length > 0;
  const grundT = (n = 9) => GRUND.slice(0, n).map(([a, b]) => a + ': ' + txt(b)).join(' · ') + (GRUND.length > n ? ' · und ' + (GRUND.length - n) + ' weitere' : ''), GEBIETE = [...new Set(GRUND.map(q => q[0]))].join(', ');
  const ECHTENDE = D.uhr[7][1] === D.schicht.bis;   /* false: Die Probe hat die feste Uhr aus dem Heft, die echte Schicht endet zu einer anderen Zeit. Dann sagt es der Text. */
  const WT = String(D.schicht.wann || 'Mo').slice(0, 2), TAGN = { Mo: 'Montag', Di: 'Dienstag', Mi: 'Mittwoch', Do: 'Donnerstag', Fr: 'Freitag', Sa: 'Samstag', So: 'Sonntag' }[WT] || 'Tag';

  /* ---------- die eine Uhr ---------- */
  const zeit = () => (S.bezug ? S.bezug.t : T0);
  const stufe = (t = zeit()) => { let i = 0; while (i < ST.length - 1 && t >= ST[i + 1] - 1e-9) i++; return i; };
  const uhr = (t = zeit()) => U[stufe(t)][1];

  /* ---------- die neun Schritte (Heft D): Was passiert, wo, wie dringend (rot, gelb, grün) ---------- */
  const STUFE = [
    { n: 'Vor Schichtbeginn', wo: () => 'Der Zwilling', o: 'zw.tuerme', p: 'mint', k: '0' },
    { n: 'Ausfall', wo: () => 'Bahnhof 3 · ' + O.g3.name, o: 'g3', p: 'rot', k: '3!' },
    { n: 'Suche', wo: () => O[EL].name, o: EL, p: 'gelb', k: '3!' },
    { n: 'Vorschlag', wo: () => O[MI].name, o: MI, p: 'gelb', k: '3!' },
    { n: 'Zusage angefragt', wo: () => O[FP].name, o: FP, p: 'gelb', k: '3!' },
    { n: 'Abfahrt', wo: () => O[UK].name, o: UK, p: 'gelb', k: '3!' },
    { n: 'Ankunft', wo: () => 'Baustelle „' + nBs() + '“', o: oBs, p: 'mint', k: '3' },
    { n: 'Leistung erbracht', wo: () => O[LN].name, o: LN, p: 'mint', k: '4' },
    { n: 'Nachweis eingegangen', wo: () => 'Bahnhof 5 · ' + O.g5.name, o: 'g5', p: 'mint', k: '5' },
  ];
  if (ZU) [['Abfahrt gesperrt', 'rot'], ['Keine Ankunft', 'rot'], ['Keine Leistung', 'rot'], ['Kein Nachweis', 'rot']].forEach(([n, p], k) => Object.assign(STUFE[5 + k], { n, p, k: '3!', o: k ? oBs : EL, wo: k < 1 ? () => O[EL].name : () => 'Baustelle „' + nBs() + '“' }));
  /* in Gefahr: vom Ausfall bis zur Ankunft ; ohne Abfahrt bis zum Ende */
  const gefahr = i => i >= 1 && (ZU || i <= 5);
  const FZS = () => (fz != null ? 'Eingetragen ist das Fahrzeug ' + OBJ[fz].n + '.' : 'Für die Schicht ist kein Fahrzeug eingetragen.');
  const FUNKS = () => { const a = D.funk.baustelle.length, l = D.funk.lager.length; return (a ? zahl(a, 'Funkgerät ist', 'Funkgeräte sind') + ' schon auf der Baustelle' : 'Auf der Baustelle ist kein Funkgerät eingetragen') + (l ? ', ' + zahl(l, 'liegt', 'liegen') + ' im Lager bereit.' : ', im Lager liegt keins für sie bereit.'); };
  const bettWort = () => (D.bett.stand === 'pruefen' ? 'zu prüfen (' + D.bett.gruende.join(', ') + ')' : D.bett.kandidat ? 'nach der Regel der App nötig' : 'nach der Regel der App nicht nötig');
  const stdA = () => stdM(D.summe.minuten);
  const satzZu = i => [
    () => `In der Probe ist die Zusage da. Die Abfahrt bleibt gesperrt. ${grundT()}.`,
    () => `${nErs()} ist nicht losgefahren. Die Abfahrt bleibt gesperrt (${GEBIETE}). Der Posten ${D.rolle} ist offen, ${stdA()} fehlen weiter.`,
    () => `Ohne Abfahrt keine Leistung: Die ${stdA()} sind nicht geleistet. Die Abfahrt bleibt gesperrt (${GEBIETE}).`,
    () => `Ende der Probe: Es gibt keinen Nachweis, denn die Abfahrt blieb gesperrt (${GEBIETE}).`,
  ][i - 5]();
  const satz = i => ZU && i >= 5 ? satzZu(i) : [
    () => `Die Schicht auf „${nBs()}“ steht im Plan: ${D.schicht.wann}, ${zahl(D.schicht.personen.length, 'Person', 'Personen')} (Posten ${D.schicht.posten.map(q => q[0]).join(' und ')}). ${FZS()} ${FUNKS()}`,
    () => `Angenommen: ${nAus()} ist am ${TAGN} nicht einsetzbar. Am Bahnhof 3 „${O.g3.name}“ sind es ${D.summe.text}. Die Einsatzleitung muss handeln.`,
    () => `Der Rechenkern sucht Ersatz für den Posten ${D.rolle}. ${zahl(D.optionen.length, 'Weg ist', 'Wege sind')} gerechnet${D.suche && D.suche.vollstaendig ? ', die Suche ist vollständig' : ''}. Noch ist keine Stunde gewonnen.`,
    () => `Vorschlag: ${nErs()} springt ein. ${opt ? txt(opt.satz) : ''} Ein Vorschlag ist keine Zusage.`,
    () => `Die Zusage von ${nErs()} ist angefragt. ${fz != null ? 'Das Fahrzeug ist vorgemerkt.' : 'Für die Schicht ist kein Fahrzeug eingetragen, die Fahrzeiten sind nicht gelesen.'} ${D.funk.lager.length ? 'Im Lager wird das Funkgerät bereitgestellt.' : 'Im Lager liegt kein Funkgerät für diese Baustelle bereit.'}`,
    () => `In der Probe ist die Zusage da: ${fz != null ? 'Das Fahrzeug verlässt den Hof' : nErs() + ' macht sich auf den Weg'}${D.funk.lager.length ? ', das Funkgerät rollt zur Baustelle' : ''}. Das Bett: ${bettWort()}.`,
    () => `${nErs()} ist auf „${nBs()}“ angekommen, der Posten ${D.rolle} ist besetzt. ${stdA()} sind wieder gedeckt. Wie viele Stunden wirklich geleistet werden, steht noch nicht fest.`,
    () => (ECHTENDE ? `Schichtende um ${D.schicht.bis} Uhr. In der Probe sind die ${stdA()} geleistet. Der Nachweis ist unterwegs zum LN-Management.` : `In der Probe ist die Leistung erbracht: Die ${stdA()} sind geleistet, der Nachweis ist unterwegs zum LN-Management. Die Probe zeigt dafür immer ${D.uhr[7][1]} Uhr. Im Wochenplan endet diese Schicht um ${D.schicht.bis} Uhr.`),
    () => `Ende der Probe: Der Nachweis ist eingegangen, geprüft ist er noch nicht.${D.ln.blatt.length ? '' : ' In der Kopie von heute gibt es für diese Schicht noch keinen Nachweis.'}`,
  ][i]();
  /* das Protokoll: jede Zeile mit ihrer Sekunde ; die Uhr dazu kommt aus der Tabelle */
  const FAKTEN = () => [
    [0, `Die Woche steht: ${D.lage.vor.text.gedeckt} gedeckt, ${D.lage.vor.text.offen} offen.`],
    [5, `Angenommen: ${nAus()} ist am ${TAGN} nicht einsetzbar. ${D.summe.text} am Bahnhof „${O.g3.name}“.`],
    [9, 'Die Meldung ist bei der Einsatzleitung.'],
    [12, `Die Suche beginnt: Ersatz für den Posten ${D.rolle}.`],
    [18, `${zahl(D.optionen.length, 'Weg', 'Wege')} gerechnet. ${opt ? txt(opt.satz) : ''}`],
    [20, `Vorschlag: ${nErs()} springt ein. Ein Vorschlag ist keine Zusage.`],
    [25.5, `Der Vorschlag ist bei ${nErs()}.`],
    ...(D.funk.lager.length ? [[27, 'Im Lager steht das Funkgerät bereit.']] : []),
    [28, 'Die Zusage ist angefragt. Das Bett wird geprüft.'],
    ...(D.funk.lager.length && !ZU ? [[30, 'Das Funkgerät verlässt das Lager.']] : []),
    [34, 'Bett: ' + bettWort() + '.'],
    ...(ZU ? [[36, 'Zusage da (in der Probe). Die Abfahrt bleibt gesperrt. ' + grundT() + '.'], [45, 'Keine Ankunft: Es ist niemand losgefahren.'], [54, `Keine Leistung: ${stdA()} fehlen weiter.`], [60, 'Kein Nachweis.']] : [
    [36, 'Zusage da (in der Probe). ' + (fz != null ? 'Das Fahrzeug verlässt den Hof.' : nErs() + ' macht sich auf den Weg. Kein Fahrzeug eingetragen.')],
    ...(D.funk.lager.length ? [[42, 'Das Funkgerät ist auf der Baustelle.']] : []),
    [45, `Ankunft auf „${nBs()}“.`],
    [49, `Der Posten ${D.rolle} ist besetzt: ${D.lage.mit.text.gedeckt} sind wieder gedeckt.`],
    [54, ECHTENDE ? `Schichtende ${D.schicht.bis} Uhr. Der Nachweis geht zum LN-Management.` : 'In der Probe ist die Leistung erbracht. Der Nachweis geht zum LN-Management.'],
    [60, 'Der Nachweis ist eingegangen. Die Prüfung steht noch aus.']]),
  ];

  /* ---------- die Wege auf unseren Straßen (einmal gerechnet) ---------- */
  let W = null;
  const wege = () => {
    if (W) return W; const RT = (a, b) => Wege.route(O[a], O[b]), hin = RT(fz != null ? oFz : oErs, oBs), n = hin.pts.length, stub = n > 2 ? hin.ges - hin.len[n - 2] : 0, fuss = Math.min(84, Math.max(0, hin.ges - stub - 40)), q = hin.ges ? (hin.ges - stub - fuss) / hin.ges : 0;
    /* Die Fahrt endet kurz vor der Baustelle ; die letzten Meter sind ein Fußweg über drei Punkte: Straße, Ecke, Posten. */
    W = { alarm: RT(oAus, EL), suche: RT(EL, MI), vorschlag: RT(EL, oErs), bett: RT(oErs, UK), funk: RT(MAT, oBs), fahrt: Wege.stueck(hin, 0, q), gang: Wege.stueck(hin, q, 1), hof: fz != null ? null : RT(FP, oBs), nachweis: RT(oBs, LN) };
    return W;
  };

  /* ---------- die Szene der Karte: folgt allein aus dem Schritt ---------- */
  const BRUECKEN = () => { const b = {}; (D.bruecken || []).forEach(q => { if (BRK[q.key] && (q.danach === 'rot' || q.danach === 'achtung')) b[q.key] = q.danach === 'rot' ? 'x' : 'w'; }); return b; };
  let SZC = null;
  function szene() {
    const i = stufe(), kl = $('stadt').clientWidth < 620, sk = i + (kl ? 'k' : 'g'); if (SZC && SZC.k === sk) return SZC.Z;
    const X = STUFE[i], R = wege(), w = [], P = t => 'Probe · ' + t;
    const weg = (k, von, nach, fig, c, st, o) => { if (R[k]) w.push(Object.assign({ von, nach, r: R[k], fig, c: C[c], a: 'm', gang: 'weich', st, haupt: false }, o)); };
    const figF = fz != null ? 'wagen' : 'helm', vonF = fz != null ? oFz : oErs, funk = D.funk.lager.length > 0 && !ZU;
    if (i === 1) weg('alarm', oAus, EL, 'alarm', 'rot', ['probe', P('Meldung')], { haupt: true, t0: 5, t1: 9, ab: 5, weg: 12 });
    if (i === 2) { weg('suche', EL, MI, 'lupe', 'blau', ['probe', P('Suche')], { haupt: true, t0: 12, t1: 18, ab: 12, weg: 20 }); weg('alarm', oAus, EL, 'alarm', 'rot', ['probe', ''], { matt: 1, ohne: 1 }); }
    if (i === 3) { weg('vorschlag', EL, oErs, 'brief', 'gelb', ['fest', P('Vorschlag')], { haupt: true, t0: 20, t1: 25.5, ab: 20, weg: 28 }); weg('suche', EL, MI, 'lupe', 'blau', ['probe', ''], { matt: 1, ohne: 1 }); weg('fahrt', vonF, oBs, figF, 'gelb', ['probe', ''], { matt: 1, ohne: 1 }); if (funk) weg('funk', MAT, oBs, 'funk', 'blau', ['probe', ''], { matt: 1, t0: 30, t1: 42, ab: 27, weg: 52 }); }
    if (i === 4) { weg('bett', oErs, UK, 'bett', 'lila', ['probe', P('Bett prüfen')], { haupt: true, t0: 28, t1: 34, ab: 28, weg: 36 }); if (funk) weg('funk', MAT, oBs, 'funk', 'blau', ['probe', ''], { t0: 30, t1: 42, ab: 27, weg: 52 }); weg('fahrt', vonF, oBs, figF, 'gelb', ['probe', ''], { matt: 1, t0: 36, t1: 45, ab: 35, weg: fz != null ? 54 : 45 }); weg('vorschlag', EL, oErs, 'brief', 'gelb', ['fest', ''], { matt: 1, ohne: 1 }); weg('suche', EL, MI, 'lupe', 'mint', ['fest', ''], { matt: 1, ohne: 1 }); weg('hof', FP, oBs, 'wagen', 'soft', ['wartet', kl ? 'kein Fahrzeug' : 'kein Fahrzeug eingetragen'], { ohne: 1 }); }
    if (ZU && i >= 5) { weg('fahrt', vonF, oBs, figF, 'rot', ['wartet', P('Abfahrt gesperrt')], { haupt: true, ohne: 1 }); weg('hof', FP, oBs, 'wagen', 'soft', ['wartet', kl ? 'kein Fahrzeug' : 'kein Fahrzeug eingetragen'], { ohne: 1 }); }
    else if (i === 5) { weg('fahrt', vonF, oBs, figF, 'mint', ['fest', P(fz != null ? 'Abfahrt' : 'Ersatz unterwegs')], { haupt: true, t0: 36, t1: 45, ab: 35, weg: fz != null ? 54 : 45 }); if (funk) weg('funk', MAT, oBs, 'funk', 'mint', ['fest', ''], { t0: 30, t1: 42, ab: 27, weg: 52 }); weg('bett', oErs, UK, 'bett', 'lila', ['probe', ''], { matt: 1, ohne: 1 }); weg('suche', EL, MI, 'lupe', 'mint', ['fest', ''], { matt: 1, ohne: 1 }); weg('hof', FP, oBs, 'wagen', 'soft', ['wartet', kl ? 'kein Fahrzeug' : 'kein Fahrzeug eingetragen'], { ohne: 1 }); }
    else if (i === 6) { weg('gang', vonF, oBs, 'helm', 'mint', ['fest', P('Ankunft')], { haupt: true, gang: 'gang', t0: 45, t1: 49, ab: 45, weg: 54 }); weg('fahrt', vonF, oBs, figF, 'mint', ['fest', ''], fz != null ? { matt: 1, t0: 36, t1: 45, ab: 35, weg: 54 } : { matt: 1, ohne: 1 }); if (funk) weg('funk', MAT, oBs, 'funk', 'mint', ['fest', ''], { matt: 1, t0: 30, t1: 42, ab: 27, weg: 52 }); }
    else if (i === 7) weg('nachweis', oBs, LN, 'blatt', 'gelb', ['fest', P('Nachweis')], { haupt: true, t0: 54, t1: 60, ab: 54 });
    else if (i === 8) weg('nachweis', oBs, LN, 'blatt', 'mint', ['fest', P('Nachweis')], { haupt: true, still: 1, t0: 54, t1: 60, ab: 54 });
    const a0 = O[oAus], Z = { o: X.o, c: C.lila, k: X.k, b: BRUECKEN(), w, org: '', bezug: 1, nurHaupt: 1, hell: [oBs, ...(i <= 5 ? [oAus] : []), ...(i >= 3 ? [oErs] : [])], ringe: gefahr(i) ? [[oBs, C.rot, 48], [oAus, C.gelb, 16]] : [], kran: !ZU && (i === 6 || i === 7) ? [bsI] : [],
      kam: () => (i === 0 && zeit() >= 3.6 ? [a0.x, a0.y - 14] : null) };   /* kurz vor der Meldung wartet die Kamera schon dort, wo sie losgeht */
    SZC = { k: sk, Z }; return Z;
  }
  /* Der Kran der Baustelle: von 45 bis 60 Sekunden hebt und senkt er die Last um 12, nach sin(1,4 t). Er läuft mit derselben Uhr und steht mit ihr. */
  function nach(t) {
    const g = $('kraene').querySelector('.last.js'); if (!g || ZU) return false; const dy = t >= 45 && t < TE && !S.ruhig ? Math.round(120 * Math.sin(1.4 * t)) / 10 : 0; if (g.dataset.dy === String(dy)) return false; g.dataset.dy = dy;
    g.innerHTML = `<path d="M-18 -47V${-26 + dy}" stroke="#dfe9f2" stroke-width="1.8"/><path transform="translate(0 ${dy})" d="M-25 -26L-18 -30 -11 -26V-18L-18 -14 -25 -18Z" fill="#d18e40" stroke="#152435"/>`; return false;
  }

  /* ---------- im Gebäude: derselbe Zustand, dieselbe Sache wie auf der Straße ---------- */
  const RM = (h, re, sonst = 0) => { const k = HAUS[h] ? HAUS[h].r.findIndex(r => re.test(r[0])) : -1; return k >= 0 ? k : sonst; };
  function haus(h) {
    const t = zeit(), i = stufe(t), z = (raum, vorher, fig, c, zu, key, mehr) => Object.assign({ raum, vorher, fig, farbe: C[c], zu: zu == null ? null : zu, key: key || 'b' + i }, mehr);
    if (ZU && i >= 5) {   /* gesperrt: Die Sache bleibt vor der Tür, durch die sie nicht kommt */
      if (h === 'einsatzleitung') { const J = RM(h, /^Bestätigung/, 2), V = RM(h, /^Bereitstellung/, 3); return z(J, J, 'helm', 'rot', V, 'bz'); }
      if (h === 'mitarbeiter') { const J = RM(h, /^Bestätigung/, 3); return z(J, J, 'helm', 'rot', RM(h, /^Einsatzbereit/, 4), 'bz'); }
      if (h === oBs) { const J = RM(h, /^Bestätigung/, 2); return z(J, J, 'helm', 'rot', RM(h, /Abfahrt/, 4), 'bz', { kran: false }); }
      if (h === 'fuhrpark') { if (fz == null) return {}; const Be = RM(h, /^Bereit/, 1); return z(Be, Be, 'wagen', 'rot', RM(h, /Einsatz/, 2), 'bz'); }
      if (h === 'berichte') return {};
    }
    if (h === 'einsatzleitung') { const B = RM(h, /^Bedarf/), E = RM(h, /^Besetzung/, 1), J = RM(h, /^Bestätigung/, 2), V = RM(h, /^Bereitstellung/, 3), Du = RM(h, /^Durchführung/, 4), N = RM(h, /^Nachweis/, 5); return [{}, z(B, -1, 'alarm', 'rot'), z(E, B, 'lupe', 'blau'), z(J, E, 'brief', 'gelb', J), z(J, J, 'brief', 'gelb', J), z(V, J, 'helm', 'mint'), z(Du, V, 'helm', 'mint'), z(N, Du, 'blatt', 'gelb'), z(N, N, 'blatt', 'mint')][i]; }
    if (h === 'mitarbeiter') { const A = RM(h, /^Abwesend/), Ei = RM(h, /^Einteilung/, 2), J = RM(h, /^Bestätigung/, 3), Eb = RM(h, /^Einsatzbereit/, 4), He = RM(h, /im Einsatz/, 5), N = RM(h, /^Nachweis/, 6); return [{}, z(A, -1, 'mensch', 'gelb'), z(A, A, 'mensch', 'gelb'), z(J, Ei, 'brief', 'gelb', J), z(J, J, 'brief', 'gelb', J), z(Eb, J, 'helm', 'mint'), z(He, Eb, 'helm', 'mint'), z(He, He, 'helm', 'mint'), z(N, He, 'blatt', 'mint')][i]; }
    if (h === 'unterkunft') { const B = RM(h, /^Bedarf/); return i < 4 ? {} : t < 34 ? z(B, -1, 'bett', 'lila', B, 'bu1') : z(B, B, 'bett', 'lila', B, 'bu2'); }
    if (h === 'material') { if (!D.funk.lager.length || t < 27) return {}; const L = D.funk.lagerRaum != null ? D.funk.lagerRaum : RM(h, /Lager/, 2), Ue = RM(h, /^Übergabe/, L + 1), Bau = RM(h, /Baustelle/, L + 2); return t < 30 || ZU ? z(L, L, 'funk', 'blau', null, 'bm1') : t < 42 ? z(Ue, L, 'funk', i >= 5 ? 'mint' : 'blau', null, 'bm2') : z(Bau, Ue, 'funk', 'mint', null, 'bm3'); }
    if (h === 'fuhrpark') { if (fz == null || i < 4) return {}; const Be = RM(h, /^Bereit/, 1), Im = RM(h, /Einsatz/, 2); return i === 4 ? z(Be, Be, 'wagen', 'gelb') : z(Im, Be, 'wagen', 'mint', null, 'bf2'); }
    if (h === oBs) { const E = RM(h, /^Besetzung/, 1), J = RM(h, /^Bestätigung/, 2), Ab = RM(h, /Abfahrt/, 4), Ei = RM(h, /^Einsatz/, 5), N = RM(h, /^Nachweis/, 6), ruhe = { kran: false }; return [{}, z(E, -1, 'alarm', 'rot', E, 0, ruhe), z(E, E, 'alarm', 'rot', E, 0, ruhe), z(J, E, 'brief', 'gelb', J, 0, ruhe), z(J, J, 'brief', 'gelb', J, 0, ruhe), z(Ab, J, 'helm', 'mint'), z(Ei, Ab, 'helm', 'mint'), z(N, Ei, 'blatt', 'gelb'), z(N, N, 'blatt', 'mint')][i]; }
    if (h === 'berichte') { const E = D.ln.raum != null ? D.ln.raum : RM(h, /Nachweis einholen/, 3), M = RM(h, /^LN-Management/, E + 1); return i < 7 ? {} : i === 7 ? z(E, -1, 'blatt', 'gelb') : z(M, E, 'blatt', 'mint', M); }
    return {};
  }
  /* Was in diesem Gebäude zu dieser Zeit der Probe passiert: [Satz, Einzelheiten] */
  const zeilen = l => `<div class="bzf">${l.filter(Boolean).map(([a, b]) => `<div><small>${a}</small><span>${b}</span></div>`).join('')}</div>`;
  const zumO = (d, t) => (OBJ[d] ? `<button class="mini" data-ziel="${d}">${ico(DI[OBJ[d].a] || 'doc')}${t}</button>` : '');
  function hausText(h) {
    const t = zeit(), i = stufe(t), E = nErs();
    if (ZU && i >= 5) {
      const g = zeilen(GRUND.map(([a, b]) => [a, txt(b)]));
      if (h === 'einsatzleitung') return ['In der Probe ist die Zusage da. Die Abfahrt bleibt gesperrt, bis alles geklärt ist.', g];
      if (h === 'mitarbeiter') return [`${E} hat in der Probe zugesagt. Die Abfahrt bleibt gesperrt: Es fehlt noch etwas.`, g];
      if (h === 'fuhrpark') return [`Die Abfahrt bleibt gesperrt. ${fz != null ? 'Das Fahrzeug bleibt auf dem Hof.' : 'Für diese Schicht ist kein Fahrzeug eingetragen.'}`, g];
      if (h === oBs) return [`Die Abfahrt bleibt gesperrt. Niemand ist angekommen, der Posten ${D.rolle} ist offen.`, g];
      if (h === 'berichte') return ['Ohne Abfahrt gibt es keine Leistung und keinen Nachweis.', g];
    }
    if (h === 'einsatzleitung') return [['Noch ist nichts gemeldet. Die Schicht steht im Plan.', `Die Meldung ist da: Der Posten ${D.rolle} auf „${nBs()}“ ist offen.`, 'Die Suche läuft. Der Ersatz ist noch zu bestätigen.', `Der Vorschlag geht an ${E}. Ein Vorschlag ist keine Zusage.`, `Die Zusage von ${E} ist angefragt. Die Tür „Bestätigung“ bleibt zu, bis die Antwort da ist.`, 'In der Probe ist die Zusage da. Die Schicht wird bereitgestellt.', 'Die Schicht läuft: Der Posten ist wieder besetzt.', (ECHTENDE ? 'Die Schicht ist zu Ende.' : 'In der Probe ist die Leistung erbracht.') + ' Der Nachweis ist unterwegs.', 'Der Nachweis ist eingegangen. Die Prüfung steht noch aus.'][i],
      i >= 2 && opt ? zeilen([['Gerechnet', zahl(D.optionen.length, 'Weg', 'Wege') + (D.suche && D.suche.vollstaendig ? ', Suche vollständig' : '')], ['Bester Weg', txt(opt.satz)], opt.zuBestaetigen.length ? ['Noch zu bestätigen', txt(opt.zuBestaetigen.join('; '))] : null]) : ''];
    if (h === 'mitarbeiter') return [i === 0 ? 'In der Probe ist hier noch nichts passiert.' : i <= 2 ? `Angenommen: ${nAus()} ist am ${TAGN} nicht einsetzbar. Das ist eine Annahme für die Probe, keine Meldung über diese Person.` : i <= 4 ? `${E} hat den Vorschlag. Die Antwort fehlt noch.` : `${E} hat in der Probe zugesagt.`, ''];
    if (h === 'unterkunft') { const r = D.bett.regel, s = D.bett.standard; return [i < 4 ? 'In der Probe ist hier noch nichts angefragt.' : `Braucht ${E} ein Bett für diese Nacht? Das Bett ist ${bettWort()}.`,
      zeilen([r ? ['In der App eingestellt', `ab ${de(r.km)} km ${r.verkn === 'und' ? 'und' : 'oder'} ${de(r.min)} Minuten Fahrt, an ${zahl(r.tage, 'Tag', 'Tagen')} in Folge${r.bestaetigtAm ? ' (bestätigt am ' + r.bestaetigtAm + ')' : ''}`] : null, s ? ['Standard der App', `ab ${de(s.km)} km oder ${de(s.min)} Minuten Fahrt, an ${zahl(s.tage, 'Tag', 'Tagen')} in Folge`] : null, ['Fahrzeiten', (D.nichtGelesen || []).includes('Fahrzeiten') ? 'nicht gelesen' : 'gelesen'], ['Unterkünfte im Rechenkern', D.bett.quelle === 'gelesen' ? (D.bett.unterkuenfte ? de(D.bett.unterkuenfte) + ' eingetragen' : 'keine eingetragen') : 'nicht gelesen'], D.bett.fahrten.length ? ['Gemeldete Fahrten zu dieser Baustelle', D.bett.fahrten.map(q => zumO(q.obj, de(q.km) + ' km hin und zurück')).join(' ')] : null])]; }
    if (h === 'material') { const F = D.funk; return [!F.lager.length ? 'Im Lager liegt kein Funkgerät für diese Baustelle bereit.' : t < 27 ? 'In der Probe ist hier noch nichts angefragt.' : t < 30 ? 'Der Lagerist stellt das Funkgerät bereit.' : ZU ? 'Das Funkgerät liegt bereit. Es bleibt im Lager, denn die Abfahrt ist gesperrt.' : t < 42 ? 'Das Funkgerät verlässt das Lager und rollt zur Baustelle.' : 'Das Funkgerät ist auf der Baustelle angekommen.',
      zeilen([['Im Lager bereit für diese Baustelle', F.lager.length ? F.lager.map(d => zumO(d, OBJ[d] ? OBJ[d].n : 'Funkgerät')).join(' ') : 'nichts'], ['Schon auf der Baustelle', zahl(F.baustelle.length, 'Funkgerät', 'Funkgeräte')], F.bestand != null ? ['Bestand des Artikels', `${de(F.imLager)} von ${de(F.bestand)} im Lager`] : null, ['Für die Schicht reserviert', F.reserviert ? de(F.reserviert) : 'nichts']])]; }
    if (h === 'fuhrpark') return [fz != null ? (i < 5 ? 'Das Fahrzeug steht bereit.' : 'Nach der Zusage verlässt das Fahrzeug den Hof.') : 'Für diese Schicht ist kein Fahrzeug eingetragen. In der Probe fährt vom Hof nichts ab.',
      zeilen([['Bereit zur Übergabe', D.fzBereit == null ? 'nicht gelesen' : `${de(D.fzBereit)} von ${de(D.fzGesamt)} Fahrzeugen`], ['Fahrzeiten', (D.nichtGelesen || []).includes('Fahrzeiten') ? 'nicht gelesen' : 'gelesen'], (() => { const b = (D.bruecken || []).find(q => q.key === 'fahrzeug'); return b && b.danach ? ['Rechenkern, Bedingung „' + b.label + '“', { rot: 'blockiert', achtung: 'fehlt noch', gut: 'erfüllt' }[b.danach] || b.danach] : null; })()])];
    if (h === oBs) return [['Die Schicht ist geplant.', `Der Posten ${D.rolle} ist offen. Die Tür „Besetzung“ bleibt zu.`, `Der Posten ${D.rolle} ist offen. Die Einsatzleitung sucht Ersatz.`, `Vorgeschlagen ist ${E}. Die Zusage fehlt noch.`, `Vorgeschlagen ist ${E}. Die Zusage ist angefragt.`, `${fz != null ? 'Das Fahrzeug' : E} ist unterwegs.`, fz != null ? 'Das Fahrzeug kommt an. Das Team nimmt seinen Posten ein.' : `${E} kommt an. Das Team nimmt seinen Posten ein.`, (ECHTENDE ? 'Schichtende.' : 'In der Probe ist die Leistung erbracht.') + ' Der Nachweis geht zum LN-Management.', 'Der Nachweis ist beim LN-Management eingegangen.'][i],
      zeilen([['Schicht', D.schicht.wann], ['Posten', D.schicht.posten.map(q => q[1] + ' × ' + q[0]).join(', ')], ['In der Kopie von heute', (D.schicht.obj || []).filter(d => OBJ[d]).slice(0, 1).map(d => zumO(d, OBJ[d].k || 'die echte Schicht ansehen')).join('') || 'nicht gelesen']])];
    if (h === 'berichte') return [i < 7 ? 'In der Probe ist hier noch nichts angekommen.' : i === 7 ? `Der Nachweis ist noch unterwegs. Der Eingang wird um ${U[8][1]} Uhr gezeigt.` : 'Der Nachweis ist eingegangen. Geprüft ist er noch nicht.', zeilen([['In der Kopie von heute', D.ln.blatt.length ? D.ln.blatt.map(d => zumO(d, 'das echte Blatt ansehen')).join(' ') : 'für diese Schicht noch kein Blatt']])];
    return [`In der Probe passiert hier um ${uhr(t)} Uhr nichts.`, ''];
  }
  /* über der Tafel eines Gebäudes, das du in der Probe von Hand öffnest */
  const hausTeil = h => { const [s, m] = hausText(h); return teil(`<div class="split">${chip('Probe · ' + uhr() + ' Uhr', C.lila)}<small>Bezugsminute</small></div><h3>${STUFE[stufe()].n}</h3><p>${s}</p>${m}`, 'eng halt'); };

  /* ---------- die sechs Halte der Tour (Heft G) ---------- */
  const HALTS = [
    () => 'Die Suche hat begonnen. Der Ersatz ist noch zu bestätigen.',
    () => `Das Bett für diese Nacht ist ${bettWort()}.`,
    () => (D.funk.lager.length ? 'Der Lagerist stellt das Funkgerät bereit. ' + (ZU ? 'Es bleibt im Lager, denn die Abfahrt ist gesperrt.' : 'Es rollt zur Baustelle.') : 'Im Lager liegt kein Funkgerät für diese Baustelle bereit.'),
    () => (ZU ? `Die Zusage ist da. Die Abfahrt bleibt gesperrt. ${grundT(3)}.` : fz != null ? 'Die Zusage ist da. Das Fahrzeug verlässt den Hof.' : 'Die Zusage ist da. Für diese Schicht ist kein Fahrzeug eingetragen: Vom Hof fährt nichts ab.'),
    () => (ZU ? `Es ist niemand losgefahren. Der Posten ${D.rolle} bleibt offen.` : fz != null ? 'Das Fahrzeug kommt an. Das Team nimmt seinen Posten ein.' : 'Der Ersatz kommt an. Das Team nimmt seinen Posten ein.'),
    () => (ZU ? 'Ohne Abfahrt gibt es keinen Nachweis.' : `Der Nachweis ist noch unterwegs. Der Eingang wird um ${U[8][1]} Uhr gezeigt.`),
  ];
  const halte = () => D.halte.filter(q => HAUS[q[1]]).map(([z, h, r], k) => ({ z, h, r, t: HAUS[h].n, uhr: uhr(z) + ' Uhr', c: C[STUFE[stufe(z)].p], s: (HALTS[k] || (() => ''))(), mehr: () => hausText(h)[1] }));
  const dauer = () => Math.round(TE - T0 + halte().length * HALTD);
  const kurz = () => `${WT} ${D.schicht.tag} · ${dauer()} Sekunden · ${zahl(halte().length, 'Halt', 'Halte')}`, titel = () => `Bezugsminute: der ${TAGN} als Probe`;

  /* ---------- hinein und hinaus ---------- */
  function an(t, vor) { Object.assign(S, { modus: 2, sim: 0, live: null, folgen: 0, auto: 0, einst: '', haus: '', nah: 0, ding: '', karte: -1, merk: null }); S.bezug = { t: t == null || isNaN(t) ? T0 : Math.max(0, Math.min(TE, t)), vor: vor || null }; S.spielt = false; SZC = null; }
  /* frei ansehen: ohne Tour, mit Regler, Marken und Abspielen. Deine Ansicht von vorher wird gemerkt. */
  function frei(t) { zuF(); if (S.tour) tourEnde(true); if (S.bezug) aus(true); const vor = tourMerken(); an(t, vor); kamNeu(); kopf(); malen({ alles: true, oben: true }); kamAn(); wecken(); }
  /* Probe beenden: Ansicht, Auswahl und Ausschnitt von vorher kommen zurück */
  function aus(still) { const B = S.bezug; if (!B) return; if (B.vor) tourAuf({ vor: B.vor, prof: B.vor.profil }, false); else { S.bezug = null; S.modus = 0; S.spielt = false; kamZurueck(); } if (still === true) return; kopf(); malen({ alles: true, oben: true }); }
  /* Regler und Marken: Der Zustand an dieser Stelle wird gesetzt, nichts dazwischen wird abgespielt. */
  function zug(v) { const B = S.bezug; if (!B) return; B.t = Math.max(0, Math.min(TE, +v || 0)); S.spielt = false; S.haus = ''; S.nah = 0; malen(); stellen(true); if (KAM.an && S.ruhig) kamSprung(); wecken(); }
  /* Abspielen und Pause, wenn keine Tour führt */
  function spiel() { const B = S.bezug; if (!B) return; if (S.ruhig) { const i = stufe(); return zug(ST[(i + 1) % ST.length]); } if (B.t >= TE - .01) B.t = 0; S.spielt = !S.spielt; if (S.spielt) { S.haus = ''; S.nah = 0; } malen(); wecken(); }
  function takt(dt) { const B = S.bezug; if (!B || !S.spielt || S.haus || S.einst || S.ruhig) return false; const v = stufe(); B.t = Math.min(TE, B.t + dt * S.tempo); if (B.t >= TE) S.spielt = false; if (stufe() !== v || !S.spielt) { malen({ innen: false }); return S.spielt; } stellen(); uhrZeigen(); return true; }

  /* ---------- Zeitleiste: 0 bis 60 Sekunden, Schritt 0,05, fünf Marken mit der Uhr des Montags ---------- */
  function leiste() {
    const z = $('zug'); z.min = 0; z.max = TE; z.step = .05;
    $('marken').innerHTML = MARKEN.map((i, k) => `<button data-do="bezugT:${ST[i]}" data-i="${i}" class="plan${k === 0 ? ' li' : k === MARKEN.length - 1 ? ' re' : ''}" style="left:${ST[i] / TE * 100}%" title="${STUFE[i].n}">${U[i][1]}</button>`).join('');
    $('jetztM').hidden = true; uhrZeigen();
  }
  function uhrZeigen() {
    const B = S.bezug; if (!B) return; const z = $('zug'), i = stufe(B.t), lf = S.spielt; z.value = B.t; $('gleis').style.setProperty('--pz', (B.t / TE) * 100 + '%'); if ($('uhrT').textContent !== 'Probe') $('uhrT').textContent = 'Probe'; if ($('uhrZ').textContent !== U[i][1]) $('uhrZ').textContent = U[i][1];
    const m = MARKEN.filter(k => k <= i).pop(); for (const b of $('marken').children) b.classList.toggle('an', +b.dataset.i === m);
    $('los').innerHTML = ico(lf ? 'pause' : 'play'); $('los').setAttribute('aria-label', lf ? 'Pause' : 'Abspielen'); $('tempo').textContent = String(S.tempo).replace('.', ',') + '×'; $('tempo').hidden = false; $('rahmen').classList.toggle('steht', !lf);
  }
  /* die drei Zahlen oben links und die Zeile über der Zeitleiste (nach jedem Zeichnen, siehe tourKopf) */
  function zahlen() {
    const B = S.bezug; if (!B) return; const i = stufe(B.t), X = STUFE[i], g = gefahr(i);
    $('werte').innerHTML = [['Gedeckt', g ? D.lage.nach.text.gedeckt : D.lage.vor.text.gedeckt, C.mint, 'diese Woche'], ['In Gefahr', g ? stdA() : '0 Std.', g ? C.rot : C.ink, g ? 'eine Schicht' : ''], ['Probe', U[i][1] + ' Uhr', C.lila, WT + ' ' + D.schicht.tag.slice(0, 6)]].map(([n, v, c, e]) => `<button class="wert" data-do="bezugAlles" title="Antippen zeigt die ganze Probe und woher sie kommt"><small>${n}</small><b style="color:${c}">${v}</b>${e ? `<em>${e}</em>` : ''}</button>`).join('');
    { const Wd = $('werte'), Zd = $('werkzeug'); while (Wd.children.length > 1 && Wd.offsetLeft + Wd.offsetWidth > Zd.offsetLeft - 4) Wd.lastElementChild.remove(); }
    const m = $('meldung'); m.style.setProperty('--t', C[X.p]); m.innerHTML = ico(X.p === 'rot' ? 'warn' : 'sim') + `<span>Probe · ${U[i][1]} Uhr · ${X.n}</span>`; m.style.bottom = '';
  }

  /* ---------- die rechte Tafel ---------- */
  const BW = { gut: ['erfüllt', 'mint'], achtung: ['fehlt noch', 'gelb'], rot: ['blockiert', 'rot'] };
  function tafel() {
    const B = S.bezug, t = B.t, i = stufe(t), X = STUFE[i], T = S.tour, g = gefahr(i), L = FAKTEN().filter(q => q[0] <= t + 1e-9).slice(-3).reverse();
    let h = teil(`<div class="split">${chip('Probe', C.lila)}<small>Bezugsminute · ${WT} ${D.schicht.tag}</small></div><div class="split bzk"><h2>${X.n}</h2>${chip(U[i][1] + ' Uhr', C[X.p])}</div><p class="bzwo">${ico(icV(X.o))}<span>${X.wo()}</span><small>Schritt ${i + 1} von ${STUFE.length}</small></p><p>${satz(i)}</p><div class="kv"><span><small>Gedeckt (Woche)</small><b style="color:${C.mint}">${g ? D.lage.nach.text.gedeckt : D.lage.vor.text.gedeckt}</b></span><span><small>In Gefahr</small><b style="color:${g ? C.rot : C.ink}">${g ? stdA() : '0 Std.'}</b></span><span><small>Offen (Woche)</small><b>${g ? D.lage.nach.text.offen : D.lage.vor.text.offen}</b></span></div>`);
    const tun = T && T.art === 'bezug'
      ? `<div class="tun">${kn('tourVor', T.fertig ? 'Fertig' : 'Weiter zum nächsten Halt', 'next')}<div class="paar">${tourKnopf2()}${kn('tourEnde', 'Tour beenden', 'close', 'neben')}</div></div>`
      : `<div class="tun">${kn('tourBezug', `Geführt ansehen (${dauer()} Sekunden)`, 'play')}<div class="paar">${kn('los', S.spielt ? 'Pause' : S.ruhig ? 'Nächster Schritt' : 'Abspielen', S.spielt ? 'pause' : S.ruhig ? 'next' : 'play', 'neben')}${kn('bezugEnde', 'Probe beenden', 'close', 'neben')}</div></div>`;
    h += teil(`<div class="split"><h3>Protokoll der Probe</h3><button class="mini" data-do="bezugAlles">Alles zeigen${ico('next')}</button></div><div class="bzj">${L.map(q => `<div><time>${uhr(q[0])}</time><span>${q[1]}</span></div>`).join('')}</div>`, 'eng');
    h += teil('<h3>Was die App dazu weiß</h3>' + zeilen([['Schicht', `${D.schicht.wann}, Posten ${D.schicht.posten.map(q => q[0]).join(' und ')}`], ['Fahrzeug', (fz != null ? OBJ[fz].n : 'kein Fahrzeug eingetragen') + ((D.nichtGelesen || []).includes('Fahrzeiten') ? ' · Fahrzeiten nicht gelesen' : '')], ['Funkgeräte', FUNKS()], ['Bett', bettWort()], ['Abfahrt', ZU ? 'gesperrt: ' + grundT() : 'frei: Alles ist bereit'], ['Nachweis', D.ln.blatt.length ? 'In der Kopie von heute liegt ein Blatt vor.' : 'In der Kopie von heute: noch kein Blatt für diese Schicht.']])
      + `<div class="bedl bzb">${(D.bruecken || []).map(q => { const [w, c] = BW[q.danach] || ['nichts eingetragen', 'soft']; return `<span style="--t:${C[c]}"><i></i>${q.label} <small>${w}</small></span>`; }).join('')}</div>`, 'eng');
    h += teil(`<p class="kleinp">${ico('info')} Das ist eine Probe, nichts davon ist passiert und nichts wird gespeichert. Angenommen ist nur, dass eine Person am ${TAGN} nicht einsetzbar ist. Ein Grund wird nicht gezeigt. Gerechnet hat der Rechenkern der App, als wäre es ${TAGN}, ${D.schicht.tag}, ${D.quelle.um} Uhr.</p>`, 'eng fuell');
    return h + tun;   /* die Knöpfe zuletzt: Sie bleiben am unteren Rand der Tafel stehen */
  }
  /* „Alles zeigen“: die ganze Zeitfolge, die gerechneten Wege, die Quellen */
  function alles() {
    const t = zeit(), F = FAKTEN();
    fenster(titel(), `<p>Ein Prüf-Fall: ${kurz()}. Angenommen ist nur, dass ${nAus()} am ${TAGN} nicht einsetzbar ist. Ein Grund wird nicht gezeigt. Alles andere kommt aus den Daten der App.</p>
<h3 class="grp">Die neun Schritte</h3><div class="pl zwei">${STUFE.map((X, i) => `<button data-do="bezugT:${ST[i]}"><span class="nrb" style="--t:${C[X.p]}">${i + 1}</span><span>${X.n}<small>${U[i][1]} Uhr · ${X.wo()}</small></span></button>`).join('')}</div>
<h3 class="grp">Die ganze Zeitfolge</h3><div class="bzj gross">${F.map(q => `<div class="${q[0] > t + 1e-9 ? 'noch' : ''}"><time>${uhr(q[0])}</time><span>${q[1]}${q[0] > t + 1e-9 ? ' <small>kommt noch</small>' : ''}</span></div>`).join('')}</div>
${ZU ? '<h3 class="grp">Warum die Abfahrt gesperrt ist</h3>' + zeilen(GRUND.map(([a, b]) => [a, txt(b)])) : ''}
<h3 class="grp">Was der Rechenkern gerechnet hat</h3>${D.optionen.map((o, i) => `<div class="wahl${i ? '' : ' an'}"><strong>Weg ${ABC(i)}: ${o.ma.map(m => (MA[m] ? MA[m].n : 'Person')).join(', ') || txt(o.titel)}</strong><p>${txt(o.satz)}</p>${o.handarbeit.length ? `<p>${txt(o.handarbeit.join(' '))}</p>` : ''}${o.warum.length ? `<p class="kleinp">${txt(o.warum.join(' '))}</p>` : ''}${o.effekte.length ? `<p class="kleinp">Nebenwirkung: ${txt(o.effekte.join(' '))}</p>` : ''}</div>`).join('')}
<h3 class="grp">Woher das kommt</h3>${zeilen([['Gerechnet für', `${TAGN}, ${D.schicht.tag}, ${D.quelle.um} Uhr`], ['Schicht', `„${nBs()}“, ${D.schicht.wann}`], ['Daten', D.quelle.kopie ? 'Stand der App vom ' + new Date(D.quelle.kopie).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Uhr' : 'nicht gelesen'], ['Festgehalten am', D.stand], ['Nicht gelesen', (D.nichtGelesen || []).join(', ') || 'nichts'], ['Uhr', ECHTENDE ? `${U[0][1]} bis ${U[6][1]} Uhr vor Schichtbeginn, ${U[7][1]} und ${U[8][1]} Uhr aus dem Schichtende ${D.schicht.bis} Uhr` : `${U[0][1]} bis ${U[8][1]} Uhr: die feste Uhr der Probe, Im Wochenplan steht diese Schicht von ${D.schicht.von} bis ${D.schicht.bis} Uhr.`]])}
<p class="hinw">${ico('info')}${ENTW}</p><div class="paar" style="margin-top:14px">${S.bezug ? kn('zu', 'Schließen', 'check') : kn('tourBezug', 'Geführt ansehen', 'play')}</div>`);
  }
  return { da: true, D, T0, TE, kurz, titel, dauer, an, frei, aus, zug, spiel, takt, szene, stufe, uhr, nach, haus, hausTeil, halte, leiste, uhrZeigen, zahlen, tafel, alles };
})();

if (BEZUG.da) {
  /* die vierte Tour: von 4,98 bis 60 Sekunden mit sechs Halten zu je 5,5 Sekunden (zusammen 88 Sekunden) */
  TOUREN.bezug = () => {
    BEZUG.an(BEZUG.T0, null);
    return { n: 'Bezugsminute', kurz: 'Bezugsminute', l: BEZUG.halte(), z0: BEZUG.T0, ze: BEZUG.TE,
      zeit(z, neu) { const B = S.bezug, v = BEZUG.stufe(B.t); B.t = z; if (neu || BEZUG.stufe(z) !== v) return true; stellen(); BEZUG.uhrZeigen(); return false; },
      /* du bewegst den Regler selbst: Die Tour lässt los, du bleibst in der Probe ; „Probe beenden“ gibt später deine Ansicht von vorher zurück */
      los(T) { if (S.bezug) S.bezug.vor = T.vor; KAM.an = 1; folgKnopf(); } };
  };
  SIGX.push(() => (S.bezug ? 'B' + BEZUG.stufe() : ''));
  TAFEL.unshift([() => !!S.bezug && !S.haus && !S.einst, () => BEZUG.tafel()]);
  BEW.push(() => {
    ACT.tourBezug = () => { zuF(); if (S.bezug && !S.tour) BEZUG.aus(true); tourStart('bezug'); };
    ACT.bezugEnde = () => (S.tour ? tourEnde() : BEZUG.aus());
    ACT.bezugAlles = () => BEZUG.alles();
    ACT.bezugFrei = n => BEZUG.frei(n);
    /* eine Marke oder ein Schritt: von Hand in der Zeit springen verlässt die Tour, du bleibst in der Probe */
    ACT.bezugT = n => { zuF(); if (S.tour) tourLos(); if (!S.bezug) return BEZUG.frei(n); BEZUG.zug(n); };
    befHuelle('los', () => { if (S.bezug && !S.tour) { BEZUG.spiel(); return true; } });
    befHuelle('vonvorn', () => { if (S.bezug && !S.tour) { BEZUG.zug(0); return true; } });
    /* alles, was die Ansicht wechselt, verlässt die Probe: erst kommt deine Ansicht von vorher zurück, dann gilt der Befehl */
    ['modus', 'fall', 'fallId', 'stufe', 'profil', 'live', 'sim', 'sim2', 'folgen', 'mfolgen', 'mgelernt', 'mauto', 'motor', 'josanJa', 'josanF', 'fakt', 'tag', 'hor', 'verl', 'tourFall', 'tourAlle', 'tourMot'].forEach(k => befHuelle(k, () => { if (S.bezug && !S.tour) BEZUG.aus(true); }));
    PRUEF.push(['Bewegung, Touren und Bezugsminute', [
      ['Bezugsminute geführt: der Tag als Probe, ' + BEZUG.dauer() + ' Sekunden, ' + zahl(BEZUG.halte().length, 'Halt', 'Halte'), () => act('tourBezug')],
      ['Bezugsminute frei: Regler auf ' + BEZUG.uhr(45) + ' Uhr, dann Fuhrpark und Lager von Hand öffnen', () => BEZUG.frei(45)],
      ['Bezugsminute: alle Schritte, die Zeitfolge und woher die Zahlen kommen', () => { BEZUG.frei(BEZUG.T0); BEZUG.alles(); }],
      ['Tour „Dieser Fall“: Zähler und Dokument laufen mit derselben Uhr', () => { profil('gf'); tourStart('fall'); }],
      ['Tour „Alle Gebäude“: zu Fuß auf den Straßen von Gebäude zu Gebäude', () => { profil('gf'); tourStart('alle'); }],
      ['Tour „Die neun Motoren“: einer nach dem anderen', () => { profil('gf'); tourStart('motoren'); }],
    ]]);
  });
}
/* ---------- Legende: meine Zeichen ---------- */
BEW.push(() => {
  LEGX.push(({ li, bi }) => `<h3 class="grp">Wege lesen: passiert oder noch nicht</h3><div class="lg">${li(C.mint, '', 'Durchgezogener Weg', 'ist passiert oder passiert gerade. Am Weg steht „Jetzt“, „Passiert“ oder „' + WDG + '“.')}${li(C.lila, 'stroke-dasharray="13 14"', 'Gestrichelter Weg, der fließt', 'ist noch nicht passiert. Am Weg steht „Probe“, „Vorschau“ oder „Kommt noch“.')}${li(C.gelb, 'stroke-dasharray="4 15"', 'Gepunkteter Weg', 'wartet: Hier ist noch nichts losgegangen.')}${li(C.soft, 'opacity=".46"', 'Blasser Weg', 'gehört dazu, ist aber gerade nicht die Hauptsache.')}</div>
<h3 class="grp">Geführte Tour und Kamera</h3><div class="lg">${bi('<rect x="-20" y="-18" width="40" height="20" rx="6" fill="#102537" stroke="#61ebc5" stroke-width="2"/><path d="M-12 -8H4" stroke="#61ebc5" stroke-width="3" stroke-linecap="round"/><path d="M9 -12V-4M13 -12V-4" stroke="#eef7ff" stroke-width="2.4" stroke-linecap="round"/>', 'Halt', 'Die Uhr der Karte steht, das Gebäude ist offen, der Halt zählt ' + String(HALTD).replace('.', ',') + ' Sekunden. Danach geht es am selben Augenblick weiter.')}${bi('<circle cy="-8" r="11" fill="none" stroke="#eef7ff" stroke-width="2.2"/><circle cy="-8" r="3.4" fill="#61ebc5"/><path d="M0 -23V-19M0 3V-1M-15 -8H-11M15 -8H11" stroke="#eef7ff" stroke-width="2.2" stroke-linecap="round"/>', 'Folgen und „Wieder folgen“', 'Die Kamera folgt dem, was unterwegs ist. Ziehen oder Zoomen gibt dir die Karte zurück, der Knopf holt die Kamera wieder.')}${bi('<rect x="-21" y="-17" width="26" height="12" rx="4" fill="#102537" stroke="#61ebc5" stroke-width="2"/><rect x="-3" y="-4" width="24" height="10" rx="4" fill="#102537" stroke="#8aa2b6" stroke-width="1.6" opacity=".45"/>', 'Blasse Schilder', 'Ist ein Weg zu sehen, treten die anderen Schilder zurück. Keines verschwindet: Zeige darauf, und es ist wieder klar.')}${BEZUG.da ? bi('<circle cy="-8" r="12" fill="#102537" stroke="#c7a6ff" stroke-width="2.4"/><path d="M0 -15V-8L5 -4" fill="none" stroke="#c7a6ff" stroke-width="2.4" stroke-linecap="round"/>', 'Bezugsminute', 'Eine echte Schicht als Probe: ' + BEZUG.kurz() + '. Gerechnet mit den echten Daten, nichts davon ist passiert.') : ''}</div>`);
});
