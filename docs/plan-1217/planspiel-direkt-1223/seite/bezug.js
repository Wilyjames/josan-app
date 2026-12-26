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
/* Seit dem Audit vom 23.12.2026 (Priorität 2) gilt die feste Uhr nur bis zur Anfrage. Danach folgt der Ablauf aus den Bedingungen:
   · Zusage, Abfahrt und Stunden sind drei getrennte Dinge. Eine Zusage macht noch keine Abfahrt, eine Abfahrt noch keine geleistete Stunde.
   · Die Ankunft ist immer gerechnet (Abfahrt + Fahrt), nie gesetzt. Was eine späte Ankunft kostet, sagt die Tafel des Rechenkerns (ZUSATZ.bew.zeit.gerettet).
   · Zwei Varianten des Montags: Variante 1, so steht es in der App (keine Fahrt bestätigt) ; Variante 2 mit machbarer Fahrt (Probe).
   · Der Ausgang heißt gelungen, verspätet, Ausweichlösung oder gescheitert. Jede Annahme heißt „(Probe)“, steht im Protokoll und lässt sich lösen.
   · EINE Rechnung (rechne) und EIN Zustand je Sekunde (stand) speisen Karte, Gebäude, Zahlen, Tafel, Protokoll und Halte.
   Karte nach der Anfrage: Antwort bei 36 s (05:48 Uhr) · Kontrolle bei 45 s (05:52 Uhr) · danach die gerechneten Ereignisse in ihrer Reihenfolge:
   pünktlich Ankunft 49 s, Schichtbeginn 51,5 s · verspätet Schichtbeginn 48 s, Ankunft 51 s · ohne Ankunft Schichtbeginn 49 s · Ende 54 s · Nachweis 60 s. */
const BEZUG = (() => {
  const D = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ.bew : null;
  if (!D || !D.schicht || !D.uhr || !D.halte || !D.zeit || !D.zeit.gerettet || !D.kandidaten || !D.schichtBed || !MA[D.aus] || !BS[D.schicht.bs]) return { da: false };
  const T0 = 4.98, TE = 60, U = D.uhr, ST = U.map(q => q[0]), MARKEN = [0, 3, 5, 6, 8];
  const bsI = D.schicht.bs, opt = (D.optionen || [])[0] || null, ers = opt && opt.ma.length && MA[opt.ma[0]] ? opt.ma[0] : -1, fz = D.fahrzeug != null && OBJ[D.fahrzeug] ? D.fahrzeug : null;
  const EL = 'prof.einsatzleiter', MI = 'prof.mitarbeiter', UK = 'prof.unterkunft', MAT = 'prof.material', FP = 'prof.fuhrpark', LN = 'prof.lnb';
  const oAus = 'ma.' + D.aus, oErs = ers >= 0 ? 'ma.' + ers : MI, oBs = 'bs.' + bsI, oFz = fz != null ? ort(FZORT(fz)).id : FP;
  const nAus = () => MA[D.aus].n, nErs = () => (ers >= 0 ? MA[ers].n : 'eine Person'), nBs = () => BS[bsI].n;
  const txt = s => String(s).replace(/\{BS:(\d+)\}/g, (_, i) => (BS[+i] ? BS[+i].n : 'Baustelle')).replace(/\{MA:(\d+)\}/g, (_, i) => (MA[+i] ? MA[+i].n : 'Person')).replace(/Option (\d)/g, (_, d) => 'Vorschlag ' + ABC(d - 1));
  const de = v => Number(v).toLocaleString('de-DE');
  const ECHTENDE = D.uhr[7][1] === D.schicht.bis;   /* false: Die Probe hat die feste Uhr aus dem Heft, die echte Schicht endet zu einer anderen Zeit. Dann sagt es der Text. */
  const WT = String(D.schicht.wann || 'Mo').slice(0, 2), TAGN = { Mo: 'Montag', Di: 'Dienstag', Mi: 'Mittwoch', Do: 'Donnerstag', Fr: 'Freitag', Sa: 'Samstag', So: 'Sonntag' }[WT] || 'Tag';

  /* ---------- Annahmen der Probe ----------
     Der Stand der App ist Variante 1: Die Zusage kommt in der Probe, aber für die Schicht ist kein Fahrzeug eingetragen und keine Fahrzeit gelesen. */
  /* Das Urteil der App über die Abfahrt (Bauer « bew »): offen oder gesperrt, mit den Gründen ; daneben: offene Punkte, die das Team nicht halten (Projekt) ; fahrt: bestätigt oder geschätzt.
     Ist die Abfahrt offen, fährt schon Variante 1. Ohne dieses Urteil (ältere Daten) gilt wie bisher: keine Fahrt bestätigt. */
  const URT = D.abfahrt || null, FA = URT && URT.offen && URT.fahrt ? URT.fahrt : null, REGEL = D.fahrtRegel || null, PUFFER = REGEL ? REGEL.puffer : 0;   /* Der Puffer gehört zur empfohlenen Abfahrt, nicht zur Fahrt: Die Ankunft rechnet ohne ihn. */
  /* Ist eine Fahrt da, aber das nötige Bett nicht vergeben, ist das der Grund. */
  /* URT und D.bett beurteilen nur den ersten Weg. Für den zweiten (b) gilt, was der Rechenkern für diese Person gelesen hat, sonst „nicht gelesen“, nie der Wert der ersten. */
  const zuGrund = (L = lauf()) => (L.bettZu ? `Unterkunft: ${L.h.fahrt === 'fuss' ? 'Weg' : 'Fahrt'} ${L.N} Min., ein Bett ist nötig und nicht vergeben` : !L.b && URT && !URT.offen && (URT.gruende || []).length ? URT.gruende.map(([a, b]) => a + ': ' + txt(b)).join(' · ') : (fz != null ? '' : 'Für die Schicht ist kein Fahrzeug eingetragen, ') + (fz != null ? 'Eine' : 'eine') + ' Fahrt ist nicht bestätigt');
  const daneben = b => ((URT && URT.daneben) || []).filter(q => !b || !['Fahrt', 'Bett', 'Fahrzeug', 'Team'].includes(q[0])).map(([a, b]) => a + ': ' + txt(b)).join(' · '), S1W = FA ? 'Fahrt laut App' : 'ohne bestätigte Fahrt';
  const fahrtApp = b => { if (b) { const k = KA[1] && KA[1].fahrt; return k && k.minuten != null ? k.text : 'nicht gelesen'; } const q = URT && URT.fahrt; return q ? `${q.text}, ${de(q.minuten)} Min.${URT.empfohlen ? `; empfohlene Abfahrt ${URT.empfohlen} Uhr${q.km != null && REGEL ? ' (mit ' + PUFFER + ' Min. Puffer)' : ''}` : ''}` : URT || (D.nichtGelesen || []).includes('Fahrzeiten') ? 'nicht gelesen' : 'gelesen'; };
  const Zt = D.zeit, KA = D.kandidaten.filter(k => MA[k.ma]), HOF = D.hof || { bereit: [], frei: [], gesamt: 0 }, APP = { antwort: 'ja', fahrt: FA ? 'app' : 'ohne', km: 'kurz', min: null }, HY = Object.assign({}, APP);
  const zuMin = s => { const q = String(s).split(':'); return +q[0] * 60 + +q[1]; }, hm = m0 => { const m = ((m0 % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const nah = m => (m - Zt.von < -720 ? m + 1440 : m - Zt.von > 720 ? m - 1440 : m);   /* eine Uhrzeit rund um den Schichtbeginn, auch über Mitternacht */
  const stdK = m => String(Math.round(m / 6) / 10).replace('.', ',') + ' Std.';   /* Stunden der Woche, geschrieben wie der Rechenkern: 1068,8 Std. */
  const dauerT = m => (m < 60 ? m + ' Min.' : m % 60 ? Math.floor(m / 60) + ' Std. ' + (m % 60) + ' Min.' : m / 60 + ' Std.');   /* genau, ohne Runden: 12 Min. · 15 Std. 48 Min. · 16 Std. */
  const KONTROLLE = nah(zuMin(U[6][1])), ENDUHR = (m => (m <= Zt.von ? m + 1440 : m))(zuMin(U[7][1])), MIN = Zt.minuten, kmh = () => (typeof AN !== 'undefined' && AN.kmh ? AN.kmh : REGEL ? REGEL.kmh : null), kmT = v => (Math.round(v * 10) / 10).toLocaleString('de-DE') + ' km';
  const nMa = i => (MA[i] ? MA[i].n : 'eine Person'), ersB = KA[1] ? KA[1].ma : -1, LB = k => ((D.bruecken || []).find(q => q.key === k) || {}).label || (BRK[k] ? BRK[k][0] : k);
  /* Strecken zu dieser Baustelle (einfach): die gemeldeten Fahrten, als echte Sache in der Stadt, und der Wert, mit dem auch die Kosten rechnen */
  const FAHRTEN = ((D.bett && D.bett.fahrten) || []).map(q => ({ obj: q.obj, km: q.km / 2 })).sort((a, b) => a.km - b.km);
  const strecken = p => { const w = typeof KOSTEN !== 'undefined' && KOSTEN.strecke && p >= 0 ? KOSTEN.strecke(p, bsI) : { km: null }, l = [];
    if (FAHRTEN.length) l.push({ k: 'kurz', km: FAHRTEN[0].km, obj: FAHRTEN[0].obj, her: 'kürzeste gemeldete Fahrt zu dieser Baustelle' });
    if (w.km != null) l.push({ k: 'mittel', km: w.km, obj: null, her: w.art === 'annahme' ? 'deine Annahme bei den Kosten' : w.art === 'eigen' ? 'eigene gemeldete Fahrt der Person' : 'Mittel der gemeldeten Fahrten zu dieser Baustelle' });
    if (FAHRTEN.length > 1) l.push({ k: 'lang', km: FAHRTEN[FAHRTEN.length - 1].km, obj: FAHRTEN[FAHRTEN.length - 1].obj, her: 'längste gemeldete Fahrt zu dieser Baustelle' });
    return l; };
  const V2 = () => { const s = strecken(ers); return { antwort: 'ja', fahrt: 'auto', km: s.length ? s[0].k : 'kurz', min: s.length ? null : 10 }; };

  /* ---------- EINE Rechnung für alles ----------
     h = die Annahmen. Heraus kommt: wer zusagt und wann, ob jemand abfahren kann, wann er ankommt (Abfahrt + Fahrt), wie viele Minuten der Rechenkern
     dann noch rettet (seine Tafel: je Minute Verspätung ein Lauf), und bei welcher Sekunde der Karte was geschieht. Nichts davon ist gesetzt. */
  function rechne(h) {
    const b = h.antwort === 'b' && ersB >= 0 ? 1 : 0, p = b ? ersB : ers, S3 = strecken(p), wahl = h.fahrt === 'ohne' || h.fahrt === 'app' ? null : S3.find(q => q.k === h.km) || S3[0] || null, v = h.fahrt === 'fuss' ? Zt.fussKmh : kmh();
    const app = h.fahrt === 'app';
    const N = h.fahrt === 'ohne' ? null : app ? (b ? null : FA.minuten) : h.min != null ? h.min : wahl && v ? Math.max(1, Math.round(wahl.km / v * 60)) : null, fahrtDa = N != null, eigen = fahrtDa && !app && h.min != null;
    /* Die Fahrt allein genügt nicht: Braucht sie nach der Regel ein Bett und ist keines vergeben, fährt niemand ab. Das gilt auch, wenn die App die Abfahrt schon freigibt. */
    const bettZu = fahrtDa && bettNoetig({ N, app, eigen, wahl }) && !bettDa(b), machbar = fahrtDa && !bettZu;
    const zus = nah(zuMin(b ? Zt.antwortB : Zt.antwortA)), abf = machbar ? zus : null, ank = machbar ? abf + N : null, spaet = ank == null ? null : Math.max(0, ank - Zt.von), kommt = machbar && spaet < Zt.dauer && ank < ENDUHR;
    const gerettet = kommt ? Zt.gerettet[spaet] : 0, verloren = MIN - gerettet, ausgang = !kommt ? 'gescheitert' : b ? 'ausweich' : spaet > 0 ? 'verspaetet' : 'gelungen';
    /* die Karte: Sekunde der Zusage (Weg A 36 s, Weg B 45 s), der Ankunft, des Schichtbeginns und des Wechsels vom Auto auf die letzten Meter zu Fuß */
    const tZ = b ? ST[6] : ST[5], frueh = kommt && !b && ank <= KONTROLLE, tA = !kommt ? null : frueh ? 42 : spaet > 0 ? 51 : 49, tB = !kommt || frueh ? 49 : spaet > 0 ? 48 : 51.5, tG = tA == null ? null : tA - (tA - tZ > 6 ? 4 : 2);
    const mk = [...ST.map((t, i) => [t, U[i][1]]), [tB, hm(Zt.von)], ...(tA != null ? [[tA, hm(ank)]] : [])].sort((x, y) => x[0] - y[0]);
    return { h: Object.assign({}, h), b, p, wahl, S3, v, N, app, eigen, fahrtDa, bettZu, machbar, zus, abf, ank, spaet, kommt, gerettet, verloren, ausgang, tZ, tA, tB, tG, frueh, mk };
  }
  let LC = null;
  const kmVon = p => { const w = typeof KOSTEN !== 'undefined' && KOSTEN.strecke && p >= 0 ? KOSTEN.strecke(p, bsI) : null; return w && w.km != null ? w.km : ''; };
  const sig = () => [HY.antwort, HY.fahrt, HY.km, HY.min, kmh(), kmVon(ers), kmVon(ersB)].join('|');
  const lauf = () => { const k = sig(); if (!LC || LC.k !== k) { LC = rechne(HY); LC.k = k; } return LC; };
  const variante = () => { const z = V2(); return HY.antwort === 'ja' && HY.fahrt === APP.fahrt ? 1 : HY.antwort === 'ja' && HY.fahrt === 'auto' && HY.km === z.km && HY.min === z.min ? 2 : 0; };
  const AUSG = { gelungen: ['gelungen', 'mint'], verspaetet: ['verspätet', 'gelb'], ausweich: ['Ausweichlösung', 'blau'], gescheitert: ['gescheitert', 'rot'] };
  const artW = (L, gross) => (L.app ? (gross ? 'Fahrt laut App' : 'laut App') : L.h.fahrt === 'fuss' ? (gross ? 'Fußweg' : 'zu Fuß') : gross ? 'Fahrt mit dem Auto' : 'mit dem Auto');
  /* die Fahrt der Probe in Worten: Dauer UND Herkunft */
  const herkunft = L => (L.app ? FA.text : L.eigen ? 'eigene Dauer, von dir gesetzt' : L.wahl ? `${kmT(L.wahl.km)} einfach, ${L.wahl.her}, ${L.h.fahrt === 'auto' && REGEL && L.v === REGEL.kmh ? 'geschätzt nach der Regel der App: ' + L.v + ' km/h' : L.v + ' km/h angenommen'}` : 'keine Strecke bekannt');
  const fahrtWort = L => `${artW(L, 1)}${L.app ? '' : ' (Probe)'}: ${L.N} Min. (${herkunft(L)}). Abfahrt ${hm(L.abf)} Uhr, Ankunft geschätzt ${hm(L.ank)} Uhr.`;
  const fahrtKurz = L => `${artW(L)}, ${L.N} Min.${L.app ? '' : ' (Probe)'}`;
  const ausgangSatz = L => (!L.machbar ? `${URT || L.bettZu ? 'Die Abfahrt ist gesperrt (' + zuGrund(L) + ')' : 'Keine Fahrt ist bestätigt'}, niemand fährt ab. Um ${hm(Zt.von)} Uhr ist der Posten nicht besetzt: ${dauerT(MIN)} verloren.`
    : !L.kommt ? `Abfahrt um ${hm(L.abf)} Uhr, ${L.N} Min. unterwegs: Das ist zu spät für diese Schicht. ${dauerT(MIN)} verloren.`
    : `Abfahrt um ${hm(L.abf)} Uhr, ${L.h.fahrt === 'fuss' ? 'Weg' : 'Fahrt'} ${L.N} Min., Ankunft um ${hm(L.ank)} Uhr: ` + (L.spaet ? `${zahl(L.spaet, 'Minute', 'Minuten')} nach Schichtbeginn. Am Ende der Schicht: ${dauerT(L.gerettet)} geleistet, ${dauerT(L.verloren)} verloren.` : `${Zt.von - L.ank ? zahl(Zt.von - L.ank, 'Minute', 'Minuten') + ' vor' : 'genau zum'} Schichtbeginn. Am Ende der Schicht: ${dauerT(L.gerettet)} geleistet.`));

  /* ---------- die eine Uhr ---------- */
  const zeit = () => (S.bezug ? S.bezug.t : T0);
  const stufe = (t = zeit()) => { let i = 0; while (i < ST.length - 1 && t >= ST[i + 1] - 1e-9) i++; return i; };
  /* Die neun Schritte bleiben. Dazwischen liegen nach der Kontrolle die gerechneten Ereignisse (Schichtbeginn, Ankunft): Jedes hat seine eigene Uhrzeit. */
  const phase = (t = zeit()) => { const m = lauf().mk; let k = 0; while (k < m.length - 1 && t >= m[k + 1][0] - 1e-9) k++; return k; };
  const uhr = (t = zeit()) => lauf().mk[phase(t)][1];

  /* ---------- die neun Schritte (Heft D): Was passiert, wo, wie dringend (rot, gelb, grün). Ab Schritt 6 folgen Name und Farbe aus der Rechnung. ---------- */
  const stufen = L => { const nP = nMa(L.p), oP = wege(L.p).o; return [
    { n: 'Vor Schichtbeginn', wo: () => 'Der Zwilling', o: 'zw.tuerme', p: 'mint', k: '0' },
    { n: 'Ausfall', wo: () => 'Bahnhof 3 · ' + O.g3.name, o: 'g3', p: 'rot', k: '3!' },
    { n: 'Suche', wo: () => O[EL].name, o: EL, p: 'gelb', k: '3!' },
    { n: 'Vorschlag', wo: () => O[MI].name, o: MI, p: 'gelb', k: '3!' },
    { n: 'Zusage angefragt', wo: () => O[FP].name, o: FP, p: 'gelb', k: '3!' },
    L.b ? { n: 'Absage, Vorschlag B angefragt', wo: () => O[EL].name, o: EL, p: 'gelb', k: '3!' } : L.machbar ? { n: 'Abfahrt', wo: () => 'Bei ' + nP, o: oP, p: 'gelb', k: '3!' } : { n: 'Abfahrt gesperrt', wo: () => O[FP].name, o: FP, p: 'rot', k: '3!' },
    { n: L.kommt ? 'Ankunft' + (L.b ? ' über Vorschlag B' : '') + (L.spaet ? ', verspätet' : '') : 'Schichtbeginn ohne Ersatz', wo: () => 'Baustelle „' + nBs() + '“', o: oBs, p: L.kommt ? (L.spaet ? 'gelb' : 'mint') : 'rot', k: L.kommt ? '3' : '3!' },
    L.kommt ? { n: L.verloren ? 'Leistung gekürzt' : 'Leistung erbracht', wo: () => O[LN].name, o: LN, p: L.verloren ? 'gelb' : 'mint', k: '4' } : { n: 'Nicht geleistet', wo: () => 'Baustelle „' + nBs() + '“', o: oBs, p: 'rot', k: '3!' },
    L.kommt ? { n: 'Nachweis eingegangen', wo: () => 'Bahnhof 5 · ' + O.g5.name, o: 'g5', p: 'mint', k: '5' } : { n: 'Kein Nachweis', wo: () => O[LN].name, o: LN, p: 'rot', k: '3!' },
  ]; };
  const FZS = () => (fz != null ? 'Eingetragen ist das Fahrzeug ' + OBJ[fz].n + '.' : 'Für die Schicht ist kein Fahrzeug eingetragen.');
  const FUNKS = () => { const a = D.funk.baustelle.length, l = D.funk.lager.length; return (a ? zahl(a, 'Funkgerät ist', 'Funkgeräte sind') + ' schon auf der Baustelle' : 'Auf der Baustelle ist kein Funkgerät eingetragen') + (l ? ', ' + zahl(l, 'liegt', 'liegen') + ' im Lager bereit.' : ', im Lager liegt keins für sie bereit.'); };
  const bettNoetig = L => { const g = typeof KOSTEN !== 'undefined' && KOSTEN.bettRegel ? KOSTEN.bettRegel() : { km: 400, min: 180 }; return L.N >= g.min || (L.app && FA.km != null && FA.km >= g.km) || (!L.eigen && !!L.wahl && L.wahl.km >= g.km); };
  /* vergeben: vom Rechenkern belegt oder, für den ersten Weg, von der App nachgewiesen (D.bett.vergeben) */
  const bettDa = b => (!!KA[b] && !!KA[b].bett && KA[b].bett.art === 'belegt') || (!b && !!D.bett && D.bett.vergeben === true);
  const bettWort = b => { const L = lauf(); if (b && !L.fahrtDa) return bettDa(1) ? 'vergeben' : 'nicht gelesen'; if (!L.fahrtDa || !b !== !L.b) return D.bett.stand === 'pruefen' ? 'zu prüfen (' + D.bett.gruende.join(', ') + ')' : D.bett.kandidat ? 'nach der Regel der App nötig, ' + (D.bett.vergeben ? 'vergeben' : 'nicht vergeben') + ' (' + D.bett.gruende.join(', ') + ')' : 'nach der Regel der App nicht nötig';
    const g = typeof KOSTEN !== 'undefined' && KOSTEN.bettKurz ? KOSTEN.bettKurz() : 'Fahrt über 3 Std. oder 400 km'; return bettNoetig(L) ? (bettDa(L.b) ? `vergeben (nötig: ${g})` : `zu suchen, nötig (${g})`) : `nicht nötig (${L.h.fahrt === 'fuss' ? 'Weg' : 'Fahrt'} ${L.N} Min. in der Probe; ein Bett braucht es erst bei: ${g})`; };
  const stdA = () => dauerT(MIN);   /* die Stunden dieser Schicht, dieselben wie in der Zahl oben. Nicht die Änderung der Woche: Steht der Ausfall schon in der App, ist sie 0, und der Satz sagte „0 Std. bleiben in Gefahr“ */
  /* ausfallEcht: Die Abwesenheit steht schon in der App, sie ist keine Annahme. Die Verfügbarkeit kommt aus dem gerechneten Weg, nie aus einem festen Satz. */
  const ANN = D.ausfallEcht ? 'In der App steht schon: ' : 'Angenommen: ', verfOffen = b => { const o = D.optionen[b ? 1 : 0]; return !o || o.zuBestaetigen.some(x => String(x).includes('Verfügbarkeit nicht erklärt')); };

  /* ---------- der Zustand zu einer Sekunde der Karte: folgt allein aus der Rechnung und der Zeit ---------- */
  function stand(t = zeit()) {
    const L = lauf(), i = stufe(t), e = 1e-9, aus = t >= ST[1] - e, gefragt = t >= ST[4] - e, absage = !!L.b && t >= ST[5] - e, zus = t >= L.tZ - e, los = zus && L.machbar, da = L.tA != null && t >= L.tA - e, beg = t >= L.tB - e, ende = t >= ST[7] - e;
    const tot = !da && (ende ? !L.kommt : beg && !los);   /* der Schichtbeginn ist vorbei und niemand ist unterwegs (oder die Schicht ist zu Ende und niemand kam): Was fehlte, ist gescheitert */
    const nA = nMa(ers), nP = nMa(L.p), auto = L.h.fahrt === 'auto', kand = KA[L.b] || {};
    /* die Zahlen: gedeckt in der Woche ; in Gefahr, solange niemand am Posten ist (auch am Ende einer Schicht, die nie besetzt wurde) ; verloren, was eine späte Ankunft gekostet hat */
    const gedeckt = !aus ? D.lage.vor.gedeckt : D.lage.nach.gedeckt + (da ? L.gerettet : 0), offen = D.lage.vor.gefordert - gedeckt, gefahr = aus && !da ? MIN : 0, weg = da ? L.verloren : ende && !L.kommt ? MIN : 0, spaetW = da && weg > 0;
    const zn = spaetW ? 'Verloren' : 'In Gefahr', zv = spaetW ? dauerT(weg) : gefahr ? dauerT(gefahr) : '0 Std.', zc = spaetW ? 'gelb' : gefahr ? 'rot' : 'ink', ze = spaetW ? 'durch die Verspätung' : !gefahr ? '' : ende ? 'nicht geleistet' : tot ? 'Posten nicht besetzt' : 'eine Schicht';
    /* drei getrennte Dinge: die Zusage, die Abfahrt, die Stunden */
    const zs = !gefragt ? ['noch nicht angefragt', 'soft', ''] : zus ? ['da (Probe)', 'mint', (L.b ? 'Vorschlag B: ' : '') + nP + ', ' + hm(L.zus) + ' Uhr'] : absage ? ['Absage (Probe)', 'gelb', 'Vorschlag B ist angefragt: ' + nP] : ['angefragt', 'gelb', nA];
    const ab = !zus ? ['noch offen', 'soft', 'entscheidet sich mit der Zusage'] : L.machbar ? [L.app ? 'ja' : 'ja (Probe)', 'mint', `${artW(L)}, ${L.N} Min., ab ${hm(L.abf)} Uhr`] : ['nein', 'rot', L.bettZu ? 'Bett nötig, nicht vergeben' : URT && !L.b ? [...new Set(URT.gruende.map(q => q[0]))].join(', ') || 'keine Fahrt bestätigt' : 'keine Fahrt bestätigt'];
    const sd = !aus ? ['geplant', 'ink', dauerT(MIN)] : da ? [ende ? 'geleistet' : 'gesichert', L.verloren ? 'gelb' : 'mint', dauerT(L.gerettet) + (L.verloren ? ' · ' + dauerT(L.verloren) + ' verloren' : '')] : ende && !L.kommt ? ['nicht geleistet', 'rot', dauerT(MIN)] : tot ? ['zugesagt, nicht machbar', 'rot', dauerT(MIN)] : los ? ['zugesagt, unterwegs', 'gelb', dauerT(MIN)] : zus ? ['zugesagt, noch nicht machbar', 'gelb', dauerT(MIN)] : ['in Gefahr', 'rot', dauerT(MIN)];
    /* die Bedingungen DIESER Schicht: Zustand, Herkunft (App oder Probe), ein Satz dazu */
    const optP = D.optionen[L.b] || opt, zb = optP && optP.zuBestaetigen.length ? txt(optP.zuBestaetigen.join('; ')) : '', tr = L.app && L.machbar ? 'ok' : L.fahrtDa ? 'okP' : tot ? 'aus' : 'fehlt', nach = D.schichtBed.nach;
    const bed = [
      ['zusage', 'Zusage', zus ? 'okP' : 'offen', 'Probe', zus ? `${nP} sagt um ${hm(L.zus)} Uhr zu (Probe). ${verfOffen(L.b) ? 'In der App ist die Verfügbarkeit nicht erklärt.' : 'In der App ist zur Verfügbarkeit nichts offen.'}` : absage ? `${nA} hat abgesagt (Probe). ${nP} ist angefragt.` : gefragt ? 'Angefragt, die Antwort fehlt noch.' : 'Noch nicht angefragt.'],
      ['person_regel', LB('person_regel'), i >= 3 && zb ? 'offen' : 'ok', 'App', i >= 3 ? (zb ? zb + '.' : 'Hier ist nichts zu bestätigen.') : aus && nach && nach.gruende.length ? 'Die App rechnet: ' + nach.gruende.join('; ') + '.' : 'Für die geplante Schicht ist nichts offen.'],
      ['einweisung', LB('einweisung'), 'ng', 'App', 'Ob für diese Schicht eine Einweisung nötig ist, steht nicht in der App.'],
      ['fahrzeug', LB('fahrzeug'), tr, L.fahrtDa && !L.app ? 'Probe' : 'App', L.app && L.machbar ? 'Die App hat zum Fahrzeug nichts offen. ' + FZS() : L.fahrtDa ? (auto ? 'Eigenes Auto, Führerschein bestätigt (Probe). In der App ist für die Schicht kein Fahrzeug eingetragen.' : 'Zu Fuß: kein Fahrzeug nötig (Probe).') : `${FZS()} Führerschein von ${nP}: ${kand.schein === 'gueltig' ? 'gültig' : 'nicht eingetragen'}.`],
      ['fahrt', LB('fahrt'), tr, L.fahrtDa && !L.app ? 'Probe' : 'App', L.bettZu ? `${artW(L, 1)} (Probe): ${L.N} Min. (${herkunft(L)}). Die Abfahrt ist gesperrt: ${zuGrund(L)}.` : L.machbar ? fahrtWort(L) : URT && (L.b ? fahrtApp(1) !== 'nicht gelesen' : URT.fahrt) ? 'Fahrzeit: ' + fahrtApp(L.b) + '. Die Abfahrt ist trotzdem gesperrt: ' + zuGrund(L) + '.' : 'Die Fahrzeit ist nicht gelesen. Keine Fahrt ist bestätigt.'],
      ['unterkunft', LB('unterkunft'), L.bettZu ? (tot ? 'aus' : 'fehlt') : L.machbar ? (bettNoetig(L) ? 'ok' : 'okP') : 'offen', L.fahrtDa ? 'Probe' : 'App', 'Bett: ' + bettWort(L.b) + '.' + (kand.bett && kand.bett.art !== 'nicht_noetig' ? ' Die App rechnet: ' + kand.bett.text + '.' : '')],
      ['material', LB('material'), 'ng', 'App', 'Für diese Schicht ist in der App kein Material eingetragen. ' + FUNKS()],
    ];
    const br = {}; if (i >= 3) bed.forEach(([k, , w]) => { if (BRK[k]) { if (w === 'aus' || (w === 'fehlt' && zus)) br[k] = 'x'; else if (w === 'fehlt' || w === 'offen') br[k] = 'w'; } });
    /* Name, Farbe und Kennung des Schritts: in den Schritten 6 und 7 folgt der Name dem, was gerade geschehen ist */
    const X = Object.assign({}, stufen(L)[i]);
    if (i === 5 && da) Object.assign(X, { n: 'Ankunft', p: 'mint', k: '3' });
    if (i === 6) { const erst = Math.min(L.tB, L.tA == null || L.frueh ? 99 : L.tA);
      if (t < erst - e) Object.assign(X, { n: 'Kontrolle: ' + (da ? 'Ersatz ist da' : los ? (L.b ? 'Vorschlag B ist unterwegs' : 'Ersatz ist unterwegs') : 'niemand unterwegs'), p: da ? 'mint' : los ? 'gelb' : 'rot', k: da ? '3' : '3!' });
      else if (!da) Object.assign(X, { n: los ? 'Schichtbeginn, Ersatz unterwegs' : 'Schichtbeginn ohne Ersatz', p: los ? 'gelb' : 'rot', k: '3!' });
      else if (beg && (L.frueh || L.tB > L.tA)) Object.assign(X, { n: 'Schichtbeginn, Posten besetzt', p: 'mint', k: '3' }); }
    return { L, t, i, X, uhr: uhr(t), aus, gefragt, absage, zus, los, da, beg, ende, tot, gedeckt, offen, gefahr, weg, zn, zv, zc, ze, zs, ab, sd, bed, br };
  }
  /* ein Satz zur Lage nach der Anfrage: derselbe für Tafel, Gebäude und Halte */
  const lageKurz = Q => { const L = Q.L, nP = nMa(L.p);
    return Q.da ? `${nP} ist um ${hm(L.ank)} Uhr angekommen${L.spaet ? ', ' + zahl(L.spaet, 'Minute', 'Minuten') + ' nach Schichtbeginn' : ''}. Der Posten ${D.rolle} ist besetzt.`
      : Q.ende ? 'Die Schicht ist nicht geleistet worden.'
      : Q.tot ? `Schichtbeginn ${hm(Zt.von)} Uhr: Der Posten ${D.rolle} ist nicht besetzt, niemand ist unterwegs.`
      : Q.los ? `${nP} ist seit ${hm(L.abf)} Uhr unterwegs (Probe). Ankunft um ${hm(L.ank)} Uhr gerechnet.`
      : Q.zus ? `${nP} hat zugesagt (Probe). Abfahren kann niemand: ${zuGrund()}.`
      : `${nMa(ers)} hat abgesagt (Probe). Vorschlag B ist angefragt: ${nP}. Die Antwort kommt um ${Zt.antwortB} Uhr.`; };
  const kontrollSatz = Q => { const L = Q.L, nP = nMa(L.p), K = 'Kontrolle um ' + U[6][1] + ' Uhr: ';
    return Q.da ? `${K}${nP} ist seit ${hm(L.ank)} Uhr da. Nichts ist mehr in Gefahr.`
      : L.b ? K + (L.machbar ? `${nP} hat zugesagt (Probe) und ${L.h.fahrt === 'fuss' ? 'geht' : 'fährt'} jetzt los. Ankunft um ${hm(L.ank)} Uhr gerechnet${L.spaet ? ', ' + zahl(L.spaet, 'Minute', 'Minuten') + ' nach Schichtbeginn' : ''}.` : `${nP} hat zugesagt (Probe). Abfahren kann niemand: ${L.bettZu ? zuGrund(L) : 'keine Fahrt bestätigt'}.`) + ` ${stdA()} bleiben in Gefahr.`
      : L.machbar ? `${K}${nP} ist seit ${hm(L.abf)} Uhr unterwegs. Ankunft um ${hm(L.ank)} Uhr gerechnet. ${stdA()} bleiben bis dahin in Gefahr.`
      : `${K}Niemand ist unterwegs. Der Posten ${D.rolle} ist nicht besetzt. ${stdA()} bleiben in Gefahr.`; };
  const ankunftSatz = L => (L.spaet ? `Ankunft auf „${nBs()}“ um ${hm(L.ank)} Uhr, ${zahl(L.spaet, 'Minute', 'Minuten')} nach Schichtbeginn. Der Posten ${D.rolle} ist besetzt. ${dauerT(L.verloren)} sind verloren, ${dauerT(L.gerettet)} bleiben: In der Woche sind ${stdK(D.lage.nach.gedeckt + L.gerettet)} gedeckt.`
    : `Ankunft auf „${nBs()}“ um ${hm(L.ank)} Uhr, ${Zt.von - L.ank ? zahl(Zt.von - L.ank, 'Minute', 'Minuten') + ' vor' : 'genau zum'} Schichtbeginn. Der Posten ${D.rolle} ist besetzt: ${stdK(D.lage.nach.gedeckt + L.gerettet)} sind in der Woche wieder gedeckt.`);
  const endeNote = () => (ECHTENDE ? '' : ` Die Probe zeigt dafür immer ${U[7][1]} Uhr. Im Wochenplan endet diese Schicht um ${D.schicht.bis} Uhr.`);
  const satz = Q => { const L = Q.L, i = Q.i, nA = nMa(ers), nP = nMa(L.p);
    if (i === 0) return `Die Schicht auf „${nBs()}“ steht im Plan: ${D.schicht.wann}, ${zahl(D.schicht.personen.length, 'Person', 'Personen')} (Posten ${D.schicht.posten.map(q => q[0]).join(' und ')}). ${FZS()} ${FUNKS()}`;
    if (i === 1) return `${ANN}${nAus()} ist am ${TAGN} nicht einsetzbar. Am Bahnhof 3 „${O.g3.name}“ sind es ${D.summe.text}. Die Einsatzleitung muss handeln.`;
    if (i === 2) return `Die App sucht Ersatz für den Posten ${D.rolle}. ${zahl(D.optionen.length, 'Vorschlag ist', 'Vorschläge sind')} gerechnet${D.suche && D.suche.vollstaendig ? ', die Suche ist vollständig' : ''}. Noch ist keine Stunde gewonnen.`;
    if (i === 3) return `Vorschlag: ${nA} könnte einspringen. ${opt ? txt(opt.satz) : ''} Ein Vorschlag ist keine Zusage.`;
    if (i === 4) return `Die Zusage von ${nA} ist angefragt. ${fz != null ? 'Das Fahrzeug ist vorgemerkt.' : 'Für die Schicht ist kein Fahrzeug eingetragen.'} Die Fahrzeit: ${fahrtApp(0)}. ${D.funk.lager.length ? 'Im Lager wird das Funkgerät bereitgestellt.' : 'Im Lager liegt kein Funkgerät für diese Baustelle bereit.'}`;
    if (i === 5) return Q.da ? ankunftSatz(L) : L.b ? `${lageKurz(Q)} ${stdA()} bleiben in Gefahr.`
      : L.machbar ? `${nA} hat zugesagt (Probe) und ${L.h.fahrt === 'fuss' ? 'geht zu Fuß los' : 'fährt mit dem Auto los'}. ${fahrtWort(L)}${D.funk.lager.length ? ' Das Funkgerät rollt zur Baustelle.' : ''} Das Bett: ${bettWort(0)}.`
      : `${nA} hat zugesagt (Probe). Aber abfahren kann niemand: ${zuGrund()}. ${stdA()} sind zugesagt, noch nicht machbar.`;
    if (i === 6) return Q.da ? `${ankunftSatz(L)} Geleistet sind die Stunden erst am Ende der Schicht.` : Q.tot ? `Schichtbeginn ${hm(Zt.von)} Uhr: Der Posten ${D.rolle} ist nicht besetzt, niemand ist unterwegs. Die ${stdA()} dieser Schicht gehen verloren.`
      : Q.beg ? `Schichtbeginn ${hm(Zt.von)} Uhr: Der Posten ${D.rolle} ist noch nicht besetzt. ${nP} ist unterwegs, ` + (L.kommt ? `Ankunft um ${hm(L.ank)} Uhr gerechnet.` : 'kommt aber zu spät für diese Schicht.') : kontrollSatz(Q);
    if (i === 7) return (L.kommt ? `${ECHTENDE ? `Schichtende um ${D.schicht.bis} Uhr. ` : ''}In der Probe sind ${dauerT(L.gerettet)} geleistet${L.verloren ? ', ' + dauerT(L.verloren) + ' sind verloren' : ''}. Der Nachweis ist unterwegs zum LN-Management.` : `Die Schicht ist nicht geleistet worden: ${stdA()} sind verloren. Es gibt keinen Nachweis.`) + endeNote();
    return L.kommt ? `Ende der Probe: Der Nachweis über ${dauerT(L.gerettet)} ist eingegangen, geprüft ist er noch nicht.${D.ln.blatt.length ? '' : ' In der Kopie von heute gibt es für diese Schicht noch keinen Nachweis.'}` : `Ende der Probe: Es ist kein Nachweis eingegangen. Ausgang: gescheitert. ${ausgangSatz(L)}`;
  };
  /* das Protokoll: jede Zeile mit ihrer Sekunde ; die Uhr dazu kommt aus der Rechnung. Jede Änderung der Zahlen hat hier ihre Zeile. */
  const annahmen = () => { const L = lauf(); return [L.b ? `Absage von ${nMa(ers)}, Zusage von ${nMa(L.p)} (Vorschlag B)` : `Zusage von ${nMa(ers)}`, L.machbar ? fahrtKurz(L) : L.bettZu ? fahrtKurz(L) + ', kein Bett vergeben' : 'Fahrt nicht bestätigt (Stand der App)']; };
  const FAKTEN = () => { const L = lauf(), nA = nMa(ers), nP = nMa(L.p), fuss = L.h.fahrt === 'fuss', R = D.rolle;
    const zusS = (n, um) => `Zusage von ${n} um ${um} Uhr (Probe). ` + (L.machbar ? `${fuss ? 'Abmarsch zu Fuß' : L.app ? 'Abfahrt' : 'Abfahrt mit dem Auto'} um ${hm(L.abf)} Uhr (Probe). ${fuss ? 'Weg' : 'Fahrt'} ${L.N} Min.: Ankunft um ${hm(L.ank)} Uhr gerechnet.` : 'Abfahrt gesperrt: ' + zuGrund() + '.');
    const begS = `Schichtbeginn ${hm(Zt.von)} Uhr: ` + (L.tA != null && L.tA < L.tB ? `Der Posten ${R} ist besetzt, das Team arbeitet.` : L.machbar ? `Der Posten ${R} ist noch nicht besetzt. ${nP} ist unterwegs.` : `Der Posten ${R} ist nicht besetzt. Die App zählt die ganze Schicht als offen (${stdA()}).`);
    const f = [
      [0, `Die Woche steht: ${D.lage.vor.text.gedeckt} gedeckt, ${D.lage.vor.text.offen} offen.`],
      [0, `Annahmen dieser Probe: ${annahmen().join('; ')}.`],
      [5, `${ANN}${nAus()} ist am ${TAGN} nicht einsetzbar. ${D.summe.text} am Bahnhof „${O.g3.name}“.`],
      [9, 'Die Meldung ist bei der Einsatzleitung.'],
      [12, `Die Suche beginnt: Ersatz für den Posten ${R}.`],
      [18, `${zahl(D.optionen.length, 'Vorschlag', 'Vorschläge')} gerechnet. ${opt ? txt(opt.satz) : ''}`],
      [20, `Vorschlag: ${nA} könnte einspringen. Ein Vorschlag ist keine Zusage.`],
      [25.5, `Der Vorschlag ist bei ${nA}.`],
      ...(D.funk.lager.length ? [[27, 'Im Lager steht das Funkgerät bereit.']] : []),
      [28, 'Die Zusage ist angefragt. Das Bett wird geprüft.'],
      ...(D.funk.lager.length ? [[30, 'Das Funkgerät verlässt das Lager.']] : []),
      [34, 'Bett' + (L.b ? ' für ' + nA : '') + ': ' + bettWort(0) + '.'],
      [ST[5], L.b ? `Absage von ${nA} um ${U[5][1]} Uhr (Probe). Vorschlag B ist angefragt: ${nP}.` : zusS(nA, U[5][1])],
      ...(D.funk.lager.length ? [[42, 'Das Funkgerät ist auf der Baustelle.']] : []),
      [ST[6], L.b ? `Kontrolle um ${U[6][1]} Uhr: ${zusS(nP, U[6][1])} ${stdA()} bleiben in Gefahr.` : kontrollSatz(stand(ST[6]))],
      [L.tB, begS],
      ...(L.tA != null ? [[L.tA, ankunftSatz(L)]] : []),
      [ST[7], L.kommt ? `${ECHTENDE ? `Schichtende ${D.schicht.bis} Uhr. ` : 'In der Probe ist die Leistung erbracht. '}Geleistet sind ${dauerT(L.gerettet)}${L.verloren ? ', verloren sind ' + dauerT(L.verloren) : ''}, der Nachweis geht zum LN-Management.` : `Die Schicht ist nicht geleistet worden: ${stdA()} sind verloren. Es gibt keinen Nachweis.`],
      [ST[8], L.kommt ? `Der Nachweis über ${dauerT(L.gerettet)} ist eingegangen. Die Prüfung steht noch aus.` : 'Ende der Probe. Ausgang: gescheitert. Kein Nachweis.'],
    ];
    return f.map((q, k) => [q, k]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(q => q[0]); };

  /* ---------- die Wege auf unseren Straßen (je Person einmal gerechnet) ---------- */
  const RT = (a, b) => (O[a] && O[b] ? Wege.route(O[a], O[b]) : null), WG = {};
  const wege = p => { const k = p >= 0 && O['ma.' + p] ? p : -1; if (WG[k]) return WG[k]; const o = k >= 0 ? 'ma.' + k : MI, hin = RT(fz != null ? oFz : o, oBs), n = hin.pts.length, stub = n > 2 ? hin.ges - hin.len[n - 2] : 0, fuss = Math.min(84, Math.max(0, hin.ges - stub - 40)), q = hin.ges ? (hin.ges - stub - fuss) / hin.ges : 0;
    /* Die Fahrt endet kurz vor der Baustelle ; die letzten Meter sind ein Fußweg über drei Punkte: Straße, Ecke, Posten. */
    return (WG[k] = { o, hin, fahrt: Wege.stueck(hin, 0, q), gang: Wege.stueck(hin, q, 1), vorschlag: RT(EL, o), bett: RT(o, UK) }); };
  let W0 = null;
  const wege0 = () => W0 || (W0 = { alarm: RT(oAus, EL), suche: RT(EL, MI), funk: RT(MAT, oBs), hof: fz != null ? null : RT(FP, oBs), nachweis: RT(oBs, LN) });

  /* ---------- die Szene der Karte: folgt allein aus dem Zustand (Schritt, gerechnete Ereignisse, Annahmen) ---------- */
  let SZC = null;
  function szene() {
    const t = zeit(), L = lauf(), kl = $('stadt').clientWidth < 620, sk = phase(t) + (kl ? 'k' : 'g') + L.k; if (SZC && SZC.k === sk) return SZC.Z;
    const Q = stand(t), i = Q.i, X = Q.X, R = wege0(), RA = wege(ers), RP = wege(L.p), oA = RA.o, oP = RP.o, w = [], P = s => 'Probe · ' + s, auto = L.h.fahrt !== 'fuss', funk = D.funk.lager.length > 0;
    const weg = (r, von, nach, fig, c, st, o) => { if (r) w.push(Object.assign({ von, nach, r, fig, c: C[c], a: 'm', gang: 'weich', st, haupt: false }, o)); };
    const FUNK = (c, st, o) => { if (funk) weg(R.funk, MAT, oBs, 'funk', c, [st, ''], Object.assign({ t0: 30, t1: 42, ab: 27, weg: 52 }, o)); };
    const HOFW = () => weg(R.hof, FP, oBs, 'wagen', 'soft', ['wartet', kl ? 'kein Fahrzeug' : 'kein Fahrzeug eingetragen'], { ohne: 1 });
    /* die Anreise der Person, die zugesagt hat: mit dem Auto bis kurz vor die Baustelle und die letzten Meter zu Fuß, oder der ganze Weg zu Fuß.
       Sie beginnt mit der Zusage und endet mit der gerechneten Ankunft. Kommt die Person zu spät für die Schicht, erreicht sie das Ziel in der Probe nicht. */
    const reise = (RX, c, stil, wort, o) => { const von = RX.o, an = L.tA == null ? 400 : L.tA;
      if (auto && L.tA != null) { weg(RX.fahrt, von, oBs, 'wagen', c, [stil, wort], Object.assign({ t0: L.tZ, t1: L.tG, ab: L.tZ - 1, weg: ST[7] }, o)); weg(RX.gang, von, oBs, 'helm', c, [stil, wort], Object.assign({ gang: 'gang', t0: L.tG, t1: an, ab: L.tG, weg: ST[7] }, o)); }
      else weg(auto ? RX.fahrt : RX.hin, von, oBs, auto ? 'wagen' : 'helm', c, [stil, wort], Object.assign({ t0: L.tZ, t1: an, ab: L.tZ - 1, weg: ST[7] }, auto ? {} : { gang: 'gang' }, o)); };
    /* niemand fährt ab: Die Person wartet, ihr Weg ist gepunktet und sagt, warum */
    const wartet = (RX, wort, ab) => weg(RX.hin, RX.o, oBs, 'helm', 'rot', ['wartet', P(wort)], { haupt: true, t0: 990, t1: 999, ab });
    const plan = () => weg(L.machbar && !L.b ? (auto ? RA.fahrt : RA.hin) : RA.hin, oA, oBs, auto ? 'wagen' : 'helm', 'gelb', [L.machbar && !L.b ? 'probe' : 'wartet', ''], { matt: 1, ohne: 1 });
    if (i === 1) weg(R.alarm, oAus, EL, 'alarm', 'rot', ['probe', P('Meldung')], { haupt: true, t0: 5, t1: 9, ab: 5, weg: 12 });
    if (i === 2) { weg(R.suche, EL, MI, 'lupe', 'blau', ['probe', P('Suche')], { haupt: true, t0: 12, t1: 18, ab: 12, weg: 20 }); weg(R.alarm, oAus, EL, 'alarm', 'rot', ['probe', ''], { matt: 1, ohne: 1 }); }
    if (i === 3) { weg(RA.vorschlag, EL, oA, 'brief', 'gelb', ['fest', P('Vorschlag')], { haupt: true, t0: 20, t1: 25.5, ab: 20, weg: 28 }); weg(R.suche, EL, MI, 'lupe', 'blau', ['probe', ''], { matt: 1, ohne: 1 }); plan(); FUNK('blau', 'probe', { matt: 1 }); }
    if (i === 4) { weg(RA.bett, oA, UK, 'bett', 'lila', ['probe', P('Bett prüfen')], { haupt: true, t0: 28, t1: 34, ab: 28, weg: 36 }); FUNK('blau', 'probe'); if (L.machbar && !L.b) reise(RA, 'gelb', 'probe', '', { matt: 1 }); else plan();
      weg(RA.vorschlag, EL, oA, 'brief', 'gelb', ['fest', ''], { matt: 1, ohne: 1 }); weg(R.suche, EL, MI, 'lupe', 'mint', ['fest', ''], { matt: 1, ohne: 1 }); HOFW(); }
    if (i === 5) {
      if (L.b) { weg(RP.vorschlag, EL, oP, 'brief', 'gelb', ['fest', P('Anfrage an Vorschlag B')], { haupt: true, t0: 36, t1: 41, ab: 36, weg: 45 }); weg(RA.hin, oA, oBs, 'helm', 'rot', ['wartet', P('Absage')], { matt: 1, ohne: 1 }); if (L.machbar) reise(RP, 'gelb', 'probe', '', { matt: 1 }); }
      else if (L.machbar) reise(RA, 'mint', 'fest', P(Q.da ? 'Ankunft ' + hm(L.ank) : (auto ? 'Abfahrt ' : 'zu Fuß ab ') + hm(L.abf)), { haupt: true, still: Q.da ? 1 : 0 });
      else wartet(RA, kl ? 'gesperrt' : 'Abfahrt gesperrt', 36);
      FUNK('mint', 'fest'); weg(RA.bett, oA, UK, 'bett', 'lila', ['probe', ''], { matt: 1, ohne: 1 }); weg(R.suche, EL, MI, 'lupe', 'mint', ['fest', ''], { matt: 1, ohne: 1 }); HOFW(); }
    if (i === 6) { if (L.machbar) reise(RP, 'mint', 'fest', P(Q.da ? 'Ankunft ' + hm(L.ank) : L.kommt ? 'Ankunft ' + hm(L.ank) + ' gerechnet' : 'kommt zu spät'), { haupt: true, still: Q.da ? 1 : 0 }); else wartet(RP, Q.beg ? (kl ? 'nicht besetzt' : 'Posten nicht besetzt') : kl ? 'gesperrt' : 'Abfahrt gesperrt', L.tZ); FUNK('mint', 'fest', { matt: 1 }); }
    if (i >= 7) { if (L.kommt) weg(R.nachweis, oBs, LN, 'blatt', i === 7 ? 'gelb' : 'mint', ['fest', P('Nachweis')], Object.assign({ haupt: true, t0: 54, t1: 60, ab: 54 }, i === 8 ? { still: 1 } : {})); else weg(R.nachweis, oBs, LN, 'blatt', 'rot', ['wartet', P('kein Nachweis')], { haupt: true, ohne: 1 }); }
    const a0 = O[oAus], Z = { o: X.o, c: C.lila, k: X.k, b: Q.br, w, org: '', bezug: 1, nurHaupt: 1, hell: [oBs, ...(i <= 5 ? [oAus] : []), ...(i >= 3 ? [oA] : []), ...(L.b && i >= 5 ? [oP] : [])],
      ringe: [...(Q.aus && !Q.da ? [[oBs, C.rot, 48]] : []), ...(i >= 1 && i <= 5 ? [[oAus, C.gelb, 16]] : [])], kran: Q.da && i <= 7 ? [bsI] : [],
      kam: () => (i === 0 && zeit() >= 3.6 ? [a0.x, a0.y - 14] : null) };   /* kurz vor der Meldung wartet die Kamera schon dort, wo sie losgeht */
    SZC = { k: sk, Z }; return Z;
  }
  /* Der Kran der Baustelle arbeitet erst, wenn der Posten besetzt ist: von der gerechneten Ankunft bis 60 Sekunden hebt und senkt er die Last um 12, nach sin(1,4 t). Er läuft mit derselben Uhr und steht mit ihr. */
  function nach(t) {
    const g = $('kraene').querySelector('.last.js'); if (!g) return false; const tA = lauf().tA, dy = tA != null && t >= tA && t < TE && !S.ruhig ? Math.round(120 * Math.sin(1.4 * t)) / 10 : 0; if (g.dataset.dy === String(dy)) return false; g.dataset.dy = dy;
    g.innerHTML = `<path d="M-18 -47V${-26 + dy}" stroke="#dfe9f2" stroke-width="1.8"/><path transform="translate(0 ${dy})" d="M-25 -26L-18 -30 -11 -26V-18L-18 -14 -25 -18Z" fill="#d18e40" stroke="#152435"/>`; return false;
  }

  /* ---------- im Gebäude: derselbe Zustand, dieselbe Sache wie auf der Straße ---------- */
  const RM = (h, re, sonst = 0) => { const k = HAUS[h] ? HAUS[h].r.findIndex(r => re.test(r[0])) : -1; return k >= 0 ? k : sonst; };
  function haus(h) {
    const t = zeit(), Q = stand(t), L = Q.L, i = Q.i, z = (raum, vorher, fig, c, zu, key, mehr) => Object.assign({ raum, vorher, fig, farbe: C[c], zu: zu == null ? null : zu, key: key || 'b' + i }, mehr);
    /* nach der Anfrage: da (angekommen) · tot (Schichtbeginn ohne Ersatz) · los (unterwegs) · zu (Zusage, Abfahrt gesperrt) · ab (Absage, Weg B angefragt) */
    const lg = Q.da ? 'da' : Q.tot ? 'tot' : Q.los ? 'los' : Q.zus ? 'zu' : 'ab', fg = lg === 'los' && L.h.fahrt !== 'fuss' && (L.tG == null || t < L.tG) ? 'wagen' : 'helm', fertig = i >= 7 && L.kommt;
    if (h === 'einsatzleitung') { const B = RM(h, /^Bedarf/), E = RM(h, /^Besetzung/, 1), J = RM(h, /^Bestätigung/, 2), V = RM(h, /^Bereitstellung/, 3), Du = RM(h, /^Durchführung/, 4), N = RM(h, /^Nachweis/, 5);
      if (i <= 4) return [{}, z(B, -1, 'alarm', 'rot'), z(E, B, 'lupe', 'blau'), z(J, E, 'brief', 'gelb', J), z(J, J, 'brief', 'gelb', J)][i]; if (fertig) return i === 7 ? z(N, Du, 'blatt', 'gelb') : z(N, N, 'blatt', 'mint');
      return { da: z(Du, V, 'helm', 'mint', null, 'bda'), tot: z(Du, V, 'alarm', 'rot', Du, 'btot'), los: z(V, J, fg, 'mint', null, 'blos'), zu: z(V, J, 'helm', 'rot', V, 'bzu'), ab: z(J, J, 'brief', 'gelb', J, 'bab') }[lg]; }
    if (h === 'mitarbeiter') { const A = RM(h, /^Abwesend/), Ei = RM(h, /^Einteilung/, 2), J = RM(h, /^Bestätigung/, 3), Eb = RM(h, /^Einsatzbereit/, 4), He = RM(h, /im Einsatz/, 5), N = RM(h, /^Nachweis/, 6);
      if (i <= 4) return [{}, z(A, -1, 'mensch', 'gelb'), z(A, A, 'mensch', 'gelb'), z(J, Ei, 'brief', 'gelb', J), z(J, J, 'brief', 'gelb', J)][i]; if (fertig) return i === 7 ? z(He, He, 'helm', 'mint') : z(N, He, 'blatt', 'mint');
      return { da: z(He, Eb, 'helm', 'mint', null, 'bda'), tot: z(Eb, J, 'helm', 'rot', Eb, 'btot'), los: z(Eb, J, fg, 'mint', null, 'blos'), zu: z(Eb, J, 'helm', 'rot', Eb, 'bzu'), ab: z(J, J, 'brief', 'gelb', J, 'bab') }[lg]; }
    if (h === 'unterkunft') { const B = RM(h, /^Bedarf/); return i < 4 ? {} : t < 34 ? z(B, -1, 'bett', 'lila', B, 'bu1') : z(B, B, 'bett', 'lila', B, 'bu2'); }
    if (h === 'material') { if (!D.funk.lager.length || t < 27) return {}; const L = D.funk.lagerRaum != null ? D.funk.lagerRaum : RM(h, /Lager/, 2), Ue = RM(h, /^Übergabe/, L + 1), Bau = RM(h, /Baustelle/, L + 2); return t < 30 ? z(L, L, 'funk', 'blau', null, 'bm1') : t < 42 ? z(Ue, L, 'funk', i >= 5 ? 'mint' : 'blau', null, 'bm2') : z(Bau, Ue, 'funk', 'mint', null, 'bm3'); }
    if (h === 'fuhrpark') { if (fz == null || i < 4) return {}; const Be = RM(h, /^Bereit/, 1), Im = RM(h, /Einsatz/, 2); return i === 4 ? z(Be, Be, 'wagen', 'gelb') : z(Im, Be, 'wagen', 'mint', null, 'bf2'); }
    if (h === oBs) { const E = RM(h, /^Besetzung/, 1), J = RM(h, /^Bestätigung/, 2), Ab = RM(h, /Abfahrt/, 4), Ei = RM(h, /^Einsatz/, 5), N = RM(h, /^Nachweis/, 6), ruhe = { kran: false };   /* der Kran im Gebäude steht, bis der Posten besetzt ist */
      if (i <= 4) return [{}, z(E, -1, 'alarm', 'rot', E, 0, ruhe), z(E, E, 'alarm', 'rot', E, 0, ruhe), z(J, E, 'brief', 'gelb', J, 0, ruhe), z(J, J, 'brief', 'gelb', J, 0, ruhe)][i]; if (fertig) return i === 7 ? z(N, Ei, 'blatt', 'gelb') : z(N, N, 'blatt', 'mint');
      return { da: z(Ei, Ab, 'helm', 'mint', null, 'bda'), tot: z(Ei, Ab, 'alarm', 'rot', Ei, 'btot', ruhe), los: z(Ab, J, fg, 'mint', null, 'blos', ruhe), zu: z(Ab, J, 'helm', 'rot', Ab, 'bzu', ruhe), ab: z(J, J, 'brief', 'gelb', J, 'bab', ruhe) }[lg]; }
    if (h === 'berichte') { const E = D.ln.raum != null ? D.ln.raum : RM(h, /Nachweis einholen/, 3), M = RM(h, /^LN-Management/, E + 1); return !fertig ? {} : i === 7 ? z(E, -1, 'blatt', 'gelb') : z(M, E, 'blatt', 'mint', M); }
    return {};
  }
  /* Was in diesem Gebäude zu dieser Zeit der Probe passiert: [Satz, Einzelheiten] */
  const zeilen = l => `<div class="bzf">${l.filter(Boolean).map(([a, b]) => `<div><small>${a}</small><span>${b}</span></div>`).join('')}</div>`;
  const zumO = (d, t) => (OBJ[d] ? `<button class="mini" data-ziel="${d}">${ico(DI[OBJ[d].a] || 'doc')}${t}</button>` : '');
  const BW = { gut: ['erfüllt', 'mint'], achtung: ['offen', 'gelb'], rot: ['fehlt', 'rot'] }, WB = k => (D.wocheBed || []).find(q => q.key === k) || null;
  /* eine Bedingung über die ganze Woche: Zustand, in wie vielen Schichten, und ob diese Schicht dabei ist */
  const wocheWort = q => { const b = WB(q.key), w = (BW[q.danach] || ['nicht gelesen'])[0], n = b && q.danach !== 'gut' ? b[q.danach] : 0; return w + (n ? ' in ' + zahl(n, 'Schicht', 'Schichten') + (q.danach === 'rot' ? (b.diese === 'rot' ? ', auch in dieser' : ', nicht in dieser') : '') : ''); };
  const ausgangChip = L => chip(AUSG[L.ausgang][0], C[AUSG[L.ausgang][1]]);
  function hausText(h) {
    const t = zeit(), Q = stand(t), L = Q.L, i = Q.i, E = nMa(ers), nP = nMa(L.p);
    if (h === 'einsatzleitung') return [i <= 4 ? ['Noch ist nichts gemeldet. Die Schicht steht im Plan.', `Die Meldung ist da: Der Posten ${D.rolle} auf „${nBs()}“ ist offen.`, 'Die Suche läuft. Der Ersatz ist noch zu bestätigen.', `Der Vorschlag geht an ${E}. Ein Vorschlag ist keine Zusage.`, `Die Zusage von ${E} ist angefragt. Die Tür „Bestätigung“ bleibt zu, bis die Antwort da ist.`][i]
      : i >= 7 ? (L.kommt ? (i === 7 ? (ECHTENDE ? 'Die Schicht ist zu Ende.' : 'In der Probe ist die Leistung erbracht.') + ' Der Nachweis ist unterwegs.' : 'Der Nachweis ist eingegangen. Die Prüfung steht noch aus.') : 'Die Schicht ist nicht geleistet worden. Es gibt keinen Nachweis.')
      : lageKurz(Q) + (Q.da ? ' Die Schicht läuft.' : Q.los ? ' Die Schicht wird bereitgestellt.' : Q.zus && !Q.tot ? ' Die Tür „Bereitstellung“ bleibt zu.' : ''),
      i >= 2 && opt ? zeilen([['Gerechnet', zahl(D.optionen.length, 'Vorschlag', 'Vorschläge') + (D.suche && D.suche.vollstaendig ? ', Suche vollständig' : '')], ['Bester Vorschlag', txt(opt.satz)], opt.zuBestaetigen.length ? ['Noch zu bestätigen', txt(opt.zuBestaetigen.join('; '))] : null, i >= 5 ? ['Ausgang der Probe', ausgangChip(L) + ' ' + ausgangSatz(L)] : null]) : ''];
    if (h === 'mitarbeiter') return [i === 0 ? 'In der Probe ist hier noch nichts passiert.' : i <= 2 ? `${ANN}${nAus()} ist am ${TAGN} nicht einsetzbar. ${D.ausfallEcht ? 'Ein Grund wird nicht gezeigt.' : 'Das ist eine Annahme für die Probe, keine Meldung über diese Person.'}` : i <= 4 ? `${E} hat den Vorschlag. Die Antwort fehlt noch.` : lageKurz(Q), ''];
    if (h === 'unterkunft') { const r = D.bett.regel, s = D.bett.standard, wer = L.b && Q.absage ? 1 : 0; return [i < 4 ? 'In der Probe ist hier noch nichts angefragt.' : `Braucht ${wer ? nP : E} ein Bett für diese Nacht? Das Bett ist ${bettWort(wer)}.`,
      zeilen([r ? ['In der App eingestellt', `ab ${de(r.km)} km ${r.verkn === 'und' ? 'und' : 'oder'} ${de(r.min)} Minuten Fahrt, an ${zahl(r.tage, 'Tag', 'Tagen')} in Folge${r.bestaetigtAm ? ' (bestätigt am ' + r.bestaetigtAm + ')' : ''}`] : null, s ? ['Standard der App', `ab ${de(s.km)} km oder ${de(s.min)} Minuten Fahrt, an ${zahl(s.tage, 'Tag', 'Tagen')} in Folge`] : null, ['Fahrzeit', fahrtApp(wer)], ['Unterkünfte, mit denen die App rechnet', D.bett.quelle === 'gelesen' ? (D.bett.unterkuenfte ? de(D.bett.unterkuenfte) + ' eingetragen' : 'keine eingetragen') : 'nicht gelesen'], D.bett.fahrten.length ? ['Gemeldete Fahrten zu dieser Baustelle', D.bett.fahrten.map(q => zumO(q.obj, de(q.km) + ' km hin und zurück')).join(' ')] : null, L.bettZu ? ['Angenommen in der Probe', fahrtKurz(L) + '. Abfahrt gesperrt: ' + zuGrund(L)] : L.machbar ? ['Angenommen in der Probe', fahrtWort(L)] : null])]; }
    if (h === 'material') { const F = D.funk; return [!F.lager.length ? 'Im Lager liegt kein Funkgerät für diese Baustelle bereit.' : t < 27 ? 'In der Probe ist hier noch nichts angefragt.' : t < 30 ? 'Der Lagerist stellt das Funkgerät bereit.' : t < 42 ? 'Das Funkgerät verlässt das Lager und rollt zur Baustelle.' : 'Das Funkgerät ist auf der Baustelle.',
      zeilen([['Im Lager bereit für diese Baustelle', F.lager.length ? F.lager.map(d => zumO(d, OBJ[d] ? OBJ[d].n : 'Funkgerät')).join(' ') : 'nichts'], ['Schon auf der Baustelle', zahl(F.baustelle.length, 'Funkgerät', 'Funkgeräte')], F.bestand != null ? ['Bestand des Artikels', `${de(F.imLager)} von ${de(F.bestand)} im Lager`] : null, ['Für die Schicht reserviert', F.reserviert ? de(F.reserviert) : 'nichts']])]; }
    if (h === 'fuhrpark') { const kand = KA[L.b] || {}, wq = (D.bruecken || []).find(q => q.key === 'fahrzeug'), fr = HOF.frei || [];
      return [(fz != null ? (i < 5 ? 'Das Fahrzeug steht bereit.' : 'Nach der Zusage verlässt das Fahrzeug den Hof.') : 'Für diese Schicht ist kein Fahrzeug eingetragen. In der Probe fährt vom Hof nichts ab.') + (i >= 5 ? ' ' + (fz == null && Q.zus && !L.fahrtDa && !Q.tot && !Q.ende ? `${nP} hat zugesagt (Probe), aber eine Fahrt ist nicht bestätigt: Niemand fährt ab.` : lageKurz(Q)) : ''),
        zeilen([['Bereit zur Übergabe', D.fzBereit == null ? 'nicht gelesen' : `${de(D.fzBereit)} von ${de(D.fzGesamt)} Fahrzeugen` + ((HOF.bereit || []).length ? ' ' + HOF.bereit.map(d => zumO(d, OBJ[d] ? OBJ[d].n : 'Fahrzeug')).join(' ') : '')],
          HOF.gesamt ? ['In der Zeit der Schicht frei', fr.length ? `${de(fr.length)} von ${de(HOF.gesamt)}, davon bereit zur Übergabe: ${de(fr.filter(q => q.bereit).length)}` : 'keins'] : null,
          ['Für diese Schicht eingetragen', fz != null ? zumO(fz, OBJ[fz].n) : 'kein Fahrzeug'], ['Führerschein von ' + nP, kand.schein === 'gueltig' ? 'gültig' : 'nicht eingetragen'],
          ['Fahrzeit', fahrtApp(L.b)], ['Fahrgemeinschaften', HOF.fahrgemeinschaften || 'nicht gelesen'],
          L.bettZu ? ['Angenommen in der Probe', fahrtKurz(L) + '. Abfahrt gesperrt: ' + zuGrund(L)] : L.machbar ? ['Angenommen in der Probe', fahrtWort(L)] : ['Angenommen in der Probe', 'keine Fahrt (so steht es in der App)'],
          wq ? ['Bedingung „' + wq.label + '“ in der ganzen Woche', wocheWort(wq)] : null])]; }
    if (h === oBs) return [i <= 4 ? ['Die Schicht ist geplant.', `Der Posten ${D.rolle} ist offen. Die Tür „Besetzung“ bleibt zu.`, `Der Posten ${D.rolle} ist offen. Die Einsatzleitung sucht Ersatz.`, `Vorgeschlagen ist ${E}. Die Zusage fehlt noch.`, `Vorgeschlagen ist ${E}. Die Zusage ist angefragt.`][i]
      : i >= 7 ? (L.kommt ? (i === 7 ? (ECHTENDE ? 'Schichtende.' : 'In der Probe ist die Leistung erbracht.') + ' Der Nachweis geht zum LN-Management.' : 'Der Nachweis ist beim LN-Management eingegangen.') : 'Die Schicht ist nicht geleistet worden. Es gibt keinen Nachweis.')
      : i === 6 && !Q.da && !Q.beg ? kontrollSatz(Q) : lageKurz(Q) + (Q.da ? ' Das Team nimmt seinen Posten ein.' : ''),
      zeilen([['Schicht', D.schicht.wann], ['Posten', D.schicht.posten.map(q => q[1] + ' × ' + q[0]).join(', ')], i >= 1 ? ['Stunden dieser Schicht', `${Q.sd[0]}: ${Q.sd[2]}`] : null, ['In der Kopie von heute', (D.schicht.obj || []).filter(d => OBJ[d]).slice(0, 1).map(d => zumO(d, OBJ[d].k || 'die echte Schicht ansehen')).join('') || 'nicht gelesen']])];
    if (h === 'berichte') return [i < 7 ? 'In der Probe ist hier noch nichts eingegangen.' : !L.kommt ? `Für diese Schicht kommt kein Nachweis: Sie ist nicht geleistet worden. ${stdA()} sind verloren.` : i === 7 ? `Der Nachweis über ${dauerT(L.gerettet)} ist noch unterwegs. Der Eingang wird um ${U[8][1]} Uhr gezeigt.` : `Der Nachweis über ${dauerT(L.gerettet)} ist eingegangen. Geprüft ist er noch nicht.`, zeilen([['In der Kopie von heute', D.ln.blatt.length ? D.ln.blatt.map(d => zumO(d, 'das echte Blatt ansehen')).join(' ') : 'für diese Schicht noch kein Blatt']])];
    return [`In der Probe passiert hier um ${uhr(t)} Uhr nichts.`, ''];
  }
  /* über der Tafel eines Gebäudes, das du in der Probe von Hand öffnest */
  const hausTeil = h => { const [s, m] = hausText(h); return teil(`<div class="split">${chip('Probe · ' + uhr() + ' Uhr', C.lila)}<small>Probetag</small></div><h3>${stand().X.n}</h3><p>${s}</p>${m}`, 'eng halt'); };

  /* ---------- die sechs Halte der Tour (Heft G). Ort und Sekunde bleiben fest ; was der Halt sagt, folgt aus dem Zustand. ---------- */
  const HALTS = [
    () => 'Die Suche hat begonnen. Der Ersatz ist noch zu bestätigen.',
    () => `Das Bett für ${lauf().b ? nMa(ers) + ' in dieser Nacht' : 'diese Nacht'} ist ${bettWort(0)}.`,
    () => (D.funk.lager.length ? 'Der Lagerist stellt das Funkgerät bereit. Es rollt zur Baustelle.' : 'Im Lager liegt kein Funkgerät für diese Baustelle bereit.'),
    () => { const Q = stand(D.halte[3][0]), L = Q.L, nP = nMa(L.p); return Q.absage && !Q.zus ? lageKurz(Q) + ' ' + FZS()
      : L.machbar ? `${nP} hat zugesagt (Probe) und ${L.h.fahrt === 'fuss' ? 'geht um ' + hm(L.abf) + ' Uhr zu Fuß los' : 'fährt um ' + hm(L.abf) + ' Uhr ' + (L.app ? 'los' : 'mit dem eigenen Auto los')} (Probe): ${L.N} Min. bis zur Baustelle. ${fz != null ? FZS() : 'Vom Hof fährt nichts ab, für die Schicht ist kein Fahrzeug eingetragen.'}`
      : `${nP} hat zugesagt (Probe). Aber niemand fährt ab: ${zuGrund()}.`; },
    () => kontrollSatz(stand(D.halte[4][0])),
    () => { const L = lauf(); return L.kommt ? `Der Nachweis über ${dauerT(L.gerettet)} ist noch unterwegs. Der Eingang wird um ${U[8][1]} Uhr gezeigt.` : `Kein Nachweis: Die Schicht ist nicht geleistet worden. ${stdA()} sind verloren.`; },
  ];
  /* Uhr, Farbe und Satz eines Halts werden erst beim Lesen bestimmt: Ändert sich eine Annahme mitten in der Tour, stimmt der nächste Halt sofort. */
  const halte = () => D.halte.filter(q => HAUS[q[1]]).map(([z, h, r], k) => ({ z, h, r, t: HAUS[h].n, get uhr() { return uhr(z) + ' Uhr'; }, get c() { return C[stand(z).X.p]; }, get s() { return (HALTS[k] || (() => ''))(); }, mehr: () => hausText(h)[1] }));
  const dauer = () => Math.round(TE - T0 + halte().length * HALTD);
  const kurz = () => `${WT} ${D.schicht.tag} · ${dauer()} Sekunden · ${zahl(halte().length, 'Halt', 'Halte')}`, titel = () => `Probetag: der ${TAGN} als Probe`;
  const varName = () => ['Eigene Annahmen', 'Variante 1 · ' + S1W, 'Variante 2 · mit machbarer Fahrt'][variante()];

  /* ---------- hinein und hinaus ---------- */
  function an(t, vor) { Object.assign(S, { modus: 2, sim: 0, live: null, folgen: 0, auto: 0, einst: '', haus: '', nah: 0, ding: '', karte: -1, merk: null }); S.bezug = { t: t == null || isNaN(t) ? T0 : Math.max(0, Math.min(TE, t)), vor: vor || null }; S.spielt = false; SZC = null; }
  /* frei ansehen: ohne Tour, mit Regler, Marken und Abspielen. Deine Ansicht von vorher wird gemerkt. */
  function frei(t) { zuF(); if (S.tour) tourEnde(true); if (S.bezug) aus(true); const vor = tourMerken(); an(t, vor); kamNeu(); kopf(); malen({ alles: true, oben: true }); kamAn(); wecken(); }
  /* Probe beenden: Ansicht, Auswahl und Ausschnitt von vorher kommen zurück */
  function aus(still) { const B = S.bezug; if (!B) return; if (B.vor) tourAuf({ vor: B.vor, prof: B.vor.profil }, false); else { S.bezug = null; S.modus = 0; S.spielt = false; kamZurueck(); } if (still === true) return; kopf(); malen({ alles: true, oben: true }); }
  /* Regler und Marken: Der Zustand an dieser Stelle wird gesetzt, nichts dazwischen wird abgespielt. */
  function zug(v) { const B = S.bezug; if (!B) return; B.t = Math.max(0, Math.min(TE, +v || 0)); S.spielt = false; S.haus = ''; S.nah = 0; malen(); stellen(true); if (KAM.an && S.ruhig) kamSprung(); wecken(); }
  /* Abspielen und Pause, wenn keine Tour führt. Ohne Bewegung: von Ereignis zu Ereignis. */
  function spiel() { const B = S.bezug; if (!B) return; if (S.ruhig) { const m = lauf().mk; return zug(m[(phase() + 1) % m.length][0]); } if (B.t >= TE - .01) B.t = 0; S.spielt = !S.spielt; if (S.spielt) { S.haus = ''; S.nah = 0; } malen(); wecken(); }
  function takt(dt) { const B = S.bezug; if (!B || !S.spielt || S.haus || S.einst || S.ruhig) return false; const v = phase(); B.t = Math.min(TE, B.t + dt * S.tempo); if (B.t >= TE) S.spielt = false; if (phase() !== v || !S.spielt) { malen({ innen: false }); return S.spielt; } stellen(); uhrZeigen(); return true; }

  /* ---------- Annahmen setzen und lösen: Jede steht im Protokoll, nach jeder wird alles neu gezeichnet ---------- */
  function setze(neu, wort) {
    Object.assign(HY, neu); if (HY.fahrt === 'ohne' || HY.fahrt === 'app') HY.min = null; LC = null; SZC = null; const L = lauf();
    if (typeof PROT !== 'undefined') PROT.neu({ art: 'annahme', titel: `Probetag · ${wort}. Ausgang der Probe: ${AUSG[L.ausgang][0]}`, grund: ausgangSatz(L), wer: 'du' });
    if (S.bezug) { malen({ alles: true }); stellen(true); wecken(); } if ($('fenster').open && $('fenster').querySelector('[data-bz="alles"]')) alles(); }
  const variSetzen = n => { if (variante() === (n === 2 ? 2 : 1)) return; setze(n === 2 ? V2() : APP, n === 2 ? 'Variante 2 gesetzt: mit machbarer Fahrt (Probe)' : 'Variante 1 gesetzt: ' + S1W + ', so steht es in der App'); };
  const HWORT = { antwort: { ja: 'Vorschlag A sagt zu (Probe)', b: 'Vorschlag A sagt ab, Vorschlag B sagt zu (Probe)' }, fahrt: { app: 'Fahrt laut App', ohne: 'Fahrt nicht bestätigt' + (FA ? ' (Probe)' : ', so steht es in der App'), auto: 'mit dem Auto (Probe)', fuss: 'zu Fuß (Probe)' }, km: { kurz: 'kürzeste gemeldete Fahrt (Probe)', mittel: 'Mittel der gemeldeten Fahrten (Probe)', lang: 'längste gemeldete Fahrt (Probe)' } };
  function hSetzen(k, v) { if (!HWORT[k] || !HWORT[k][v] || HY[k] === v && !(k === 'km' && HY.min != null)) return; const neu = { [k]: v }; if (k === 'km') neu.min = null; if (k === 'fahrt' && v !== 'ohne' && v !== 'app' && !strecken(ers).length && HY.min == null) neu.min = 10;
    setze(neu, 'Annahme gesetzt: ' + (k === 'km' ? 'Strecke, ' : '') + HWORT[k][v]); }
  /* eigene Dauer: 1 bis 300 Minuten. „x“ löst sie, dann gilt wieder die gewählte Strecke. */
  function minSetzen(n, v) { if (HY.fahrt === 'ohne' || HY.fahrt === 'app') return; if (v === 'x') { if (HY.min != null && strecken(ers).length) setze({ min: null }, 'Annahme gelöst: eigene Dauer'); return; } const m = Math.max(1, Math.min(300, (HY.min != null ? HY.min : lauf().N) + (+n || 0))); if (m !== HY.min) setze({ min: m }, `Annahme gesetzt: eigene Dauer ${m} Min. (Probe)`); }
  /* die Ausgänge im Vergleich: dieselbe Rechnung mit anderen Annahmen, ohne sie zu setzen */
  const FAELLE = () => { const s = strecken(ers), z = V2(), l = [[{ antwort: 'ja', fahrt: APP.fahrt }, 'Variante 1 · ' + S1W, 'so steht es in der App']];
    s.forEach(q => l.push([{ antwort: 'ja', fahrt: 'auto', km: q.k }, (q.k === z.km ? 'Variante 2 · ' : '') + 'mit dem Auto, ' + kmT(q.km), q.her]));
    /* Kommt mit keiner gemeldeten Strecke jemand rechtzeitig an, steht hier, was dafür nötig wäre: höchstens die Zeit von der Zusage bis zum Beginn der Schicht */
    const noch = Zt.von - nah(zuMin(Zt.antwortA)); if (s.length && noch > 0 && !s.some(q => rechne(Object.assign({}, APP, { antwort: 'ja', fahrt: 'auto', km: q.k })).ausgang === 'gelungen')) l.push([{ antwort: 'ja', fahrt: 'auto', km: s[0].k, min: noch }, `mit dem Auto, höchstens ${noch} Min. Fahrt`, 'So gelingt es: Ankunft genau zum Schichtbeginn. Keine der gemeldeten Strecken ist so kurz']);
    if (s.length) l.push([{ antwort: 'ja', fahrt: 'fuss', km: s[0].k }, 'zu Fuß, ' + kmT(s[0].km), s[0].her]);
    if (ersB >= 0) { const sb = strecken(ersB); if (sb.length) l.push([{ antwort: 'b', fahrt: 'auto', km: sb[0].k }, 'Vorschlag B, mit dem Auto, ' + kmT(sb[0].km), 'Vorschlag A sagt ab; ' + sb[0].her]); l.push([{ antwort: 'b', fahrt: 'ohne' }, 'Vorschlag B, ohne bestätigte Fahrt', 'Vorschlag A sagt ab']); }
    return l.map(([h, n, her]) => { const hh = Object.assign({}, APP, h); return { h: hh, n, her, L: rechne(hh) }; }); };
  const gleichH = h => h.antwort === HY.antwort && h.fahrt === HY.fahrt && (h.fahrt === 'ohne' || h.fahrt === 'app' || (h.km === HY.km && (HY.min == null ? null : HY.min) === (h.min == null ? null : h.min)));

  /* ---------- Zeitleiste: 0 bis 60 Sekunden, Schritt 0,05, fünf Marken mit der Uhr des Montags ---------- */
  function leiste() {
    const z = $('zug'), SL = stufen(lauf()); z.min = 0; z.max = TE; z.step = .05;
    $('marken').innerHTML = MARKEN.map((i, k) => `<button data-do="bezugT:${ST[i]}" data-i="${i}" class="plan${k === 0 ? ' li' : k === MARKEN.length - 1 ? ' re' : ''}" style="left:${ST[i] / TE * 100}%" title="${i === 6 ? 'Kontrolle, dann: ' : ''}${SL[i].n}">${U[i][1]}</button>`).join('');
    $('jetztM').hidden = true; uhrZeigen();
  }
  function uhrZeigen() {
    const B = S.bezug; if (!B) return; const z = $('zug'), i = stufe(B.t), u = uhr(B.t), lf = S.spielt; z.value = B.t; $('gleis').style.setProperty('--pz', (B.t / TE) * 100 + '%'); if ($('uhrT').textContent !== 'Probe') $('uhrT').textContent = 'Probe'; if ($('uhrZ').textContent !== u) $('uhrZ').textContent = u;
    const m = MARKEN.filter(k => k <= i).pop(); for (const b of $('marken').children) b.classList.toggle('an', +b.dataset.i === m);
    $('los').innerHTML = ico(lf ? 'pause' : 'play'); $('los').setAttribute('aria-label', lf ? 'Pause' : 'Abspielen'); $('tempo').textContent = String(S.tempo).replace('.', ',') + '×'; $('tempo').hidden = false; $('rahmen').classList.toggle('steht', !lf);
  }
  /* die drei Zahlen oben links und die Zeile über der Zeitleiste (nach jedem Zeichnen, siehe tourKopf) */
  function zahlen() {
    const B = S.bezug; if (!B) return; const Q = stand(B.t), X = Q.X;
    $('werte').innerHTML = [['Gedeckt', stdK(Q.gedeckt), C.mint, 'diese Woche'], [Q.zn, Q.zv, C[Q.zc], Q.ze], ['Probe', Q.uhr + ' Uhr', C.lila, WT + ' ' + D.schicht.tag.slice(0, 6)]].map(([n, v, c, e]) => `<button class="wert" data-do="bezugAlles" title="Antippen zeigt die ganze Probe und woher sie kommt"><small>${n}</small><b style="color:${c}">${v}</b>${e ? `<em>${e}</em>` : ''}</button>`).join('');
    /* am Telefon ist wenig Platz: erst geht die Uhr (sie steht auch über der Zeitleiste), dann gehen die kleinen Zusätze. „Gedeckt“ und die zweite Zahl bleiben zusammen stehen. */
    { const Wd = $('werte'), Zd = $('werkzeug'), eng = () => werteEng(Wd, Zd);
      if (Wd.children.length > 2 && eng()) Wd.lastElementChild.remove();
      for (const b of Wd.children) { if (!eng()) break; const e = b.querySelector('em'); if (e) e.remove(); }
      while (Wd.children.length > 1 && eng()) Wd.lastElementChild.remove(); }
    const m = $('meldung'); m.style.setProperty('--t', C[X.p]); m.innerHTML = ico(X.p === 'rot' ? 'warn' : 'sim') + `<span>Probe · ${Q.uhr} Uhr · ${X.n}</span>`; m.style.bottom = '';
  }

  /* ---------- die rechte Tafel ---------- */
  const BEDW = { ok: ['erfüllt', 'mint'], okP: ['erfüllt (Probe)', 'mint'], offen: ['offen', 'gelb'], fehlt: ['fehlt', 'rot'], aus: ['gescheitert', 'rot'], ng: ['nicht gelesen', 'soft'] };
  const wk = (d, t, an, kl) => `<button class="${an ? 'an' : ''}" data-do="${d}" aria-pressed="${an ? 'true' : 'false'}">${t}${kl ? `<small>${kl}</small>` : ''}</button>`;
  const dreiTeil = Q => `<div class="bz3">${[['Zusage', Q.zs], ['Abfahrt machbar?', Q.ab], ['Stunden', Q.sd]].map(([n, q]) => `<span style="--t:${C[q[1]]}"><small>${n}</small><b>${q[0]}</b>${q[2] ? `<em>${q[2]}</em>` : ''}</span>`).join('')}</div>`;
  const ausgangTeil = L => `<div class="bza" style="--t:${C[AUSG[L.ausgang][1]]}" data-ausgang="${L.ausgang}"><small>Ausgang der Probe</small><b>${AUSG[L.ausgang][0]}</b><span>${ausgangSatz(L)}</span></div>`;
  function tafel() {
    const B = S.bezug, t = B.t, Q = stand(t), L = Q.L, i = Q.i, X = Q.X, T = S.tour, F = FAKTEN().filter(q => q[0] <= t + 1e-9).slice(-3).reverse(), vn = variante(), z2 = rechne(V2()), S3 = L.fahrtDa ? L.S3 : strecken(L.p);
    let h = teil(`<div class="split">${chip('Probe', C.lila)}<small>Probetag · ${WT} ${D.schicht.tag}</small></div><div class="split bzk"><h2>${X.n}</h2>${chip(Q.uhr + ' Uhr', C[X.p])}</div><p class="bzwo">${ico(icV(X.o))}<span>${X.wo()}</span><small>Schritt ${i + 1} von ${ST.length}</small></p><p>${satz(Q)}</p><div class="kv"><span><small>Gedeckt (Woche)</small><b style="color:${C.mint}">${stdK(Q.gedeckt)}</b></span><span><small>${Q.zn}</small><b style="color:${C[Q.zc]}">${Q.zv}</b></span><span><small>Offen (Woche)</small><b>${stdK(Q.offen)}</b></span></div>${dreiTeil(Q)}${ausgangTeil(L)}`);
    const tun = T && T.art === 'bezug'
      ? `<div class="tun">${kn('tourVor', T.fertig ? 'Fertig' : 'Weiter zum nächsten Halt', 'next')}<div class="paar">${tourKnopf2()}${kn('tourEnde', 'Tour beenden', 'close', 'neben')}</div></div>`
      : `<div class="tun">${kn('tourBezug', `Geführt ansehen (${dauer()} Sekunden)`, 'play')}<div class="paar">${kn('los', S.spielt ? 'Pause' : S.ruhig ? 'Nächster Schritt' : 'Abspielen', S.spielt ? 'pause' : S.ruhig ? 'next' : 'play', 'neben')}${kn('bezugEnde', 'Probe beenden', 'close', 'neben')}</div></div>`;
    /* woran die Probe hängt: zwei Varianten, die Bedingungen DIESER Schicht, die Annahmen */
    h += teil(`<div class="split"><h3>Woran die Probe hängt</h3>${vn ? '' : chip('Eigene Annahmen', C.lila)}</div><div class="chips bzvar">${wk('bezugVar:1', 'Variante 1 · ' + S1W, vn === 1, 'so steht es in der App')}${wk('bezugVar:2', 'Variante 2 · mit machbarer Fahrt', vn === 2, `Probe: ${artW(z2)}, ${z2.N} Min.`)}</div>
<div class="bzbed">${Q.bed.map(([k, n, w, her, d]) => `<div style="--t:${C[BEDW[w][1]]}" data-bed="${k}" data-st="${w}"><i></i><b>${n}</b><em>${BEDW[w][0]}</em><u>${her}</u><small>${d}</small></div>`).join('')}</div>
<div class="bzh"><small>Antwort der Person</small><div class="chips">${wk('bezugH:antwort:ja', 'Vorschlag A sagt zu', HY.antwort === 'ja', 'Probe')}${ersB >= 0 ? wk('bezugH:antwort:b', 'Vorschlag A sagt ab, Vorschlag B sagt zu', HY.antwort === 'b', 'Probe') : ''}</div>
<small>Fahrt zur Baustelle</small><div class="chips">${FA ? wk('bezugH:fahrt:app', 'laut App', HY.fahrt === 'app', 'so steht es in der App') : ''}${wk('bezugH:fahrt:ohne', 'nicht bestätigt', HY.fahrt === 'ohne', FA ? 'Probe' : 'so steht es in der App')}${wk('bezugH:fahrt:auto', 'mit dem Auto', HY.fahrt === 'auto', 'Probe')}${wk('bezugH:fahrt:fuss', 'zu Fuß', HY.fahrt === 'fuss', 'Probe')}</div>
${L.fahrtDa && !L.app ? `${S3.length ? `<small>Strecke, einfach (Probe)</small><div class="chips">${S3.map(q => wk('bezugH:km:' + q.k, kmT(q.km), !L.eigen && L.wahl && L.wahl.k === q.k, q.her)).join('')}</div>` : ''}<small>Dauer (Probe): ${L.N} Min. · ${herkunft(L)}</small><div class="bzmin">${wk('bezugMin:-10', '−10')}${wk('bezugMin:-1', '−1')}<b>${L.N} Min.</b>${wk('bezugMin:1', '+1')}${wk('bezugMin:10', '+10')}${L.eigen && S3.length ? wk('bezugMin:0:x', 'Eigene Dauer lösen') : ''}</div>${L.wahl && L.wahl.obj != null && !L.eigen ? `<p class="kleinp">${zumO(L.wahl.obj, 'die gemeldete Fahrt ansehen')}</p>` : ''}` : ''}</div>
${vn === 1 ? '' : `<div class="paar bzzur">${kn('bezugApp', 'Zurück auf den Stand der App', 'undo', 'neben')}</div>`}<p class="kleinp">Eine Fahrzeit ist immer geschätzt oder kommt aus einer bestätigten Fahrgemeinschaft. Jede Annahme heißt „(Probe)“ und steht im Protokoll.</p>`, 'eng');
    h += teil(`<div class="split"><h3>Protokoll der Probe</h3><button class="mini" data-do="bezugAlles">Alles zeigen${ico('next')}</button></div><div class="bzj">${F.map(q => `<div><time>${uhr(q[0])}</time><span>${q[1]}</span></div>`).join('')}</div>`, 'eng');
    h += teil('<h3>Was die App dazu weiß</h3>' + zeilen([['Schicht', `${D.schicht.wann}, Posten ${D.schicht.posten.map(q => q[0]).join(' und ')}`], ['Fahrzeug', (fz != null ? OBJ[fz].n : 'kein Fahrzeug eingetragen')], ['Fahrzeit' + (L.b ? ' von ' + nMa(L.p) : ''), fahrtApp(L.b)], URT ? ['Abfahrt laut App', L.b ? 'für Vorschlag B nicht gelesen' : URT.offen ? 'frei' : 'gesperrt: ' + zuGrund()] : null, daneben(L.b) ? ['Offen, hält die Abfahrt nicht auf', daneben(L.b)] : null, ['Funkgeräte', FUNKS()], ['Bett' + (L.b ? ' für ' + nMa(L.p) : ''), bettWort(L.b)], ['Nachweis', D.ln.blatt.length ? 'In der Kopie von heute liegt ein Blatt vor.' : 'In der Kopie von heute: noch kein Blatt für diese Schicht.']])
      + `<h3 class="bzwt">Die ganze Woche${WB('fahrzeug') ? ': ' + zahl(WB('fahrzeug').schichten, 'Schicht', 'Schichten') : ''}</h3><p class="kleinp">Hier zählt der schlechteste Zustand der Woche. Für diese Schicht gilt die Liste oben.</p><div class="bedl bzb">${(D.bruecken || []).map(q => `<span style="--t:${C[(BW[q.danach] || [0, 'soft'])[1]]}"><i></i>${q.label} <small>${wocheWort(q)}</small></span>`).join('')}</div>`, 'eng');
    h += teil(`<p class="kleinp">${ico('info')} Das ist eine Probe, nichts davon ist passiert und nichts wird gespeichert. ${D.ausfallEcht ? `Echt ist nur die Abwesenheit einer Person am ${TAGN}, sie steht so in der App.` : `Angenommen ist, dass eine Person am ${TAGN} nicht einsetzbar ist.`} Ein Grund wird nicht gezeigt. Die App rechnet, als wäre es ${TAGN}, ${D.schicht.tag}, ${D.quelle.um} Uhr. Die Ankunft ist immer Abfahrt plus Fahrt.</p>`, 'eng fuell');
    return h + tun;   /* die Knöpfe zuletzt: Sie bleiben am unteren Rand der Tafel stehen */
  }
  /* „Alles zeigen“: der Ausgang, die Varianten im Vergleich, die ganze Zeitfolge, die gerechneten Wege, die Quellen */
  function alles() {
    const t = zeit(), F = FAKTEN(), L = lauf(), Q = stand(t), SL = stufen(L), G = Zt.geprueft || [];
    fenster(titel(), `<p data-bz="alles">Ein fester Prüf-Fall: ${kurz()}. ${D.ausfallEcht ? `Echt ist nur die Abwesenheit von ${nAus()} am ${TAGN}, sie steht so in der App.` : `Angenommen ist, dass ${nAus()} am ${TAGN} nicht einsetzbar ist.`} Ein Grund wird nicht gezeigt. Bis zur Anfrage gilt die feste Uhr. Danach folgt alles aus den Bedingungen: Zusage, Abfahrt und Stunden sind drei getrennte Dinge.</p>
${ausgangTeil(L)}${dreiTeil(Q)}
<h3 class="grp">Die Ausgänge im Vergleich</h3><p class="kleinp">Dieselbe Rechnung mit anderen Annahmen. Antippen setzt die Annahmen in der Probe.</p>${FAELLE().map((f, k) => `<button class="wahl bzfall${gleichH(f.h) ? ' an' : ''}" data-do="bezugSetz:${k}"><span class="split"><strong>${f.n}</strong>${ausgangChip(f.L)}</span><p>${ausgangSatz(f.L)}</p><p class="kleinp">${f.her}${f.L.kommt ? ' · Woche gedeckt: ' + stdK(D.lage.nach.gedeckt + f.L.gerettet) : ' · Woche gedeckt: ' + stdK(D.lage.nach.gedeckt)}</p></button>`).join('')}
<h3 class="grp">Die neun Schritte</h3><div class="pl zwei">${SL.map((X, i) => `<button data-do="bezugT:${ST[i]}"><span class="nrb" style="--t:${C[X.p]}">${i + 1}</span><span>${X.n}<small>${U[i][1]} Uhr · ${X.wo()}</small></span></button>`).join('')}</div>
<h3 class="grp">Die ganze Zeitfolge</h3><div class="bzj gross">${F.map(q => `<div class="${q[0] > t + 1e-9 ? 'noch' : ''}"><time>${uhr(q[0])}</time><span>${q[1]}${q[0] > t + 1e-9 ? ' <small>kommt noch</small>' : ''}</span></div>`).join('')}</div>
<h3 class="grp">Was die App gerechnet hat</h3>${D.optionen.map((o, i) => `<div class="wahl${i === L.b ? ' an' : ''}"><strong>Vorschlag ${ABC(i)}: ${o.ma.map(m => (MA[m] ? MA[m].n : 'Person')).join(', ') || txt(o.titel)}</strong><p>${txt(o.satz)}</p>${o.handarbeit.length ? `<p>${txt(o.handarbeit.join(' '))}</p>` : ''}${o.warum.length ? `<p class="kleinp">${txt(o.warum.join(' '))}</p>` : ''}${o.effekte.length ? `<p class="kleinp">Nebenwirkung: ${txt(o.effekte.join(' '))}</p>` : ''}${KA[i] && KA[i].fahrt ? `<p class="kleinp">Fahrt, von der App gerechnet: ${KA[i].fahrt.text}. Fahrzeug in der Zeit der Schicht: ${KA[i].haelt.length ? 'eingetragen' : 'keins eingetragen'}. Führerschein: ${KA[i].schein === 'gueltig' ? 'gültig' : 'nicht eingetragen'}.</p>` : ''}</div>`).join('')}
<h3 class="grp">Woher das kommt</h3>${zeilen([['Gerechnet für', `${TAGN}, ${D.schicht.tag}, ${D.quelle.um} Uhr`], ['Schicht', `„${nBs()}“, ${D.schicht.wann}`], ['Daten', 'Kopie der App vom ' + DATUM + ', ' + UM + ' Uhr'], ['Festgehalten am', D.stand], ['Nicht gelesen', (D.nichtGelesen || []).join(', ') || 'nichts'],
  ['Antwort', `Vorschlag A um ${Zt.antwortA} Uhr, Vorschlag B um ${Zt.antwortB} Uhr: je ${zahl(Zt.antwort, 'Minute', 'Minuten')} nach der Anfrage, wie in der festen Uhr (Probe).`],
  ['Strecken', FAHRTEN.length ? FAHRTEN.map(q => zumO(q.obj, kmT(q.km) + ' einfach')).join(' ') + ' aus den gemeldeten Fahrten zu dieser Baustelle. Für die vorgeschlagenen Personen selbst ist keine Fahrt gemeldet.' : 'Zu dieser Baustelle ist keine Fahrt gemeldet.'],
  ['Fahrzeit', `mit dem Auto geschätzt: ${kmh() == null ? 'Regel nicht gelesen' : kmh() + ' km/h'}${REGEL && kmh() === REGEL.kmh ? ' (Regel der App)' : ' (Probe)'}, zu Fuß ${Zt.fussKmh} km/h (Probe).`],
  ['Ankunft', 'Abfahrt + Fahrt. Die Abfahrt ist frühestens die Minute der Zusage.'],
  ['Späte Ankunft', `Was dann noch gerettet wird, hat die App für jede Minute Verspätung gerechnet (${zahl(Zt.gerettet.length - 1, 'Lauf', 'Läufe')}). ${G.length ? zahl(G.length, 'Fall', 'Fälle') + ' der Probe sind vorher vollständig nachgerechnet, mit Ankunft, verlorenen Minuten und Stand der Woche.' : ''}`],
  ['Uhr', ECHTENDE ? `${U[0][1]} bis ${U[4][1]} Uhr: die feste Uhr bis zur Anfrage. ${U[5][1]} Uhr Antwort, ${U[6][1]} Uhr Kontrolle. Schichtbeginn und Ankunft sind gerechnet. ${U[7][1]} und ${U[8][1]} Uhr aus dem Schichtende ${D.schicht.bis} Uhr.` : `${U[0][1]} bis ${U[4][1]} Uhr: die feste Uhr bis zur Anfrage. ${U[5][1]} Uhr Antwort, ${U[6][1]} Uhr Kontrolle. Schichtbeginn und Ankunft sind gerechnet. ${U[7][1]} und ${U[8][1]} Uhr sind die festen Marken der Probe für Leistung und Nachweis. Im Wochenplan steht diese Schicht von ${D.schicht.von} bis ${D.schicht.bis} Uhr.`]])}
<p class="hinw">${ico('info')}${ENTW}</p><div class="paar" style="margin-top:14px">${S.bezug ? kn('zu', 'Schließen', 'check') : kn('tourBezug', 'Geführt ansehen', 'play')}</div>`);
  }
  return { da: true, appFahrt: APP.fahrt, D, T0, TE, kurz, titel, dauer, an, frei, aus, zug, spiel, takt, szene, stufe, phase, sig, uhr, nach, haus, hausTeil, halte, leiste, uhrZeigen, zahlen, tafel, alles, lauf, stand, rechne, variante, varName, variSetzen, hSetzen, minSetzen, FAELLE, gleichH, setze, annahmen: () => Object.assign({}, HY), fakten: () => FAKTEN().map(q => [q[0], uhr(q[0]), q[1]]),
    zurueck: still => { if (variante() === 1) return false; if (still === true) { Object.assign(HY, APP); LC = null; SZC = null; return true; } setze(APP, 'Annahmen gelöst: Es gilt wieder der Stand der App (Variante 1)'); return true; } };
})();
window.BEZUG = BEZUG;   /* für die Abnahme-Proben (abnahme/test-06.mjs, abnahme/test-12-bezug.mjs): Sie lesen den Zustand der Probe mit */

if (BEZUG.da) {
  /* die vierte Tour: von 4,98 bis 60 Sekunden mit sechs Halten zu je 5,5 Sekunden (zusammen 88 Sekunden) */
  TOUREN.bezug = () => {
    BEZUG.an(BEZUG.T0, null);
    return { n: 'Probetag', kurz: 'Probetag', l: BEZUG.halte(), z0: BEZUG.T0, ze: BEZUG.TE,
      zeit(z, neu) { const B = S.bezug, v = BEZUG.phase(B.t); B.t = z; if (neu || BEZUG.phase(z) !== v) return true; stellen(); BEZUG.uhrZeigen(); return false; },
      /* du bewegst den Regler selbst: Die Tour lässt los, du bleibst in der Probe ; „Probe beenden“ gibt später deine Ansicht von vorher zurück */
      los(T) { if (S.bezug) S.bezug.vor = T.vor; KAM.an = 1; folgKnopf(); } };
  };
  SIGX.push(() => (S.bezug ? 'B' + BEZUG.phase() + '|' + BEZUG.sig() : ''));
  TAFEL.unshift([() => !!S.bezug && !S.haus && !S.einst, () => BEZUG.tafel()]);
  BEW.push(() => {
    ACT.tourBezug = () => { zuF(); if (S.bezug && !S.tour) BEZUG.aus(true); tourStart('bezug'); };
    ACT.bezugEnde = () => (S.tour ? tourEnde() : BEZUG.aus());
    ACT.bezugAlles = () => BEZUG.alles();
    ACT.bezugFrei = n => BEZUG.frei(n);
    /* eine Marke oder ein Schritt: von Hand in der Zeit springen verlässt die Tour, du bleibst in der Probe */
    ACT.bezugT = n => { zuF(); if (S.tour) tourLos(); if (!S.bezug) return BEZUG.frei(n); BEZUG.zug(n); };
    /* die Annahmen der Probe: zwei Varianten, einzelne Annahmen, eigene Dauer, ein Fall aus dem Vergleich, zurück auf den Stand der App */
    ACT.bezugVar = n => BEZUG.variSetzen(n === 2 ? 2 : 1);
    ACT.bezugH = (n, v, w) => BEZUG.hSetzen(v, w);
    ACT.bezugMin = (n, v, w) => BEZUG.minSetzen(n, w);
    ACT.bezugSetz = n => { const f = BEZUG.FAELLE()[n]; if (f && !BEZUG.gleichH(f.h)) BEZUG.setze(f.h, 'Annahmen gesetzt: ' + f.n + (f.h.antwort === 'ja' && f.h.fahrt === BEZUG.appFahrt ? ', so steht es in der App' : ' (Probe)')); };
    ACT.bezugApp = () => { if (BEZUG.zurueck()) toast('Annahmen gelöst. Es gilt wieder der Stand der App.'); };
    /* „Zurücksetzen“ im Band der Annahmen löst auch die Annahmen der Bezugsminute */
    befHuelle('anleer', () => { BEZUG.zurueck(); });
    befHuelle('los', () => { if (S.bezug && !S.tour) { BEZUG.spiel(); return true; } });
    befHuelle('vonvorn', () => { if (S.bezug && !S.tour) { BEZUG.zug(0); return true; } });
    /* alles, was die Ansicht wechselt, verlässt die Probe: erst kommt deine Ansicht von vorher zurück, dann gilt der Befehl */
    ['modus', 'fall', 'fallId', 'stufe', 'profil', 'live', 'sim', 'sim2', 'folgen', 'mfolgen', 'mgelernt', 'mauto', 'motor', 'josanJa', 'josanF', 'fakt', 'tag', 'hor', 'verl', 'tourFall', 'tourAlle', 'tourMot'].forEach(k => befHuelle(k, () => { if (S.bezug && !S.tour) BEZUG.aus(true); }));
    PRUEF.push(['Bewegung, Touren und Probetag', [
      ['Probetag geführt: der Tag als Probe, ' + BEZUG.dauer() + ' Sekunden, ' + zahl(BEZUG.halte().length, 'Halt', 'Halte'), () => act('tourBezug')],
      ['Probetag frei: Regler auf ' + BEZUG.uhr(45) + ' Uhr, dann Fuhrpark und Lager von Hand öffnen', () => BEZUG.frei(45)],
      ['Probetag: alle Schritte, die Zeitfolge und woher die Zahlen kommen', () => { BEZUG.frei(BEZUG.T0); BEZUG.alles(); }],
      ['Probetag, Variante 1 (so steht es in der App): Kontrolle um ' + BEZUG.uhr(45) + ' Uhr', () => { BEZUG.variSetzen(1); BEZUG.frei(46); }],
      ['Probetag, Variante 2 (Probe): mit machbarer Fahrt, die Ankunft ist gerechnet', () => { BEZUG.variSetzen(2); BEZUG.frei(49); }],
      ['Tour „Dieser Fall“: Zähler und Dokument laufen mit derselben Uhr', () => { profil('gf'); tourStart('fall'); }],
      ['Tour „Alle Gebäude“: zu Fuß auf den Straßen von Gebäude zu Gebäude', () => { profil('gf'); tourStart('alle'); }],
      ['Tour „Die neun Motoren“: einer nach dem anderen', () => { profil('gf'); tourStart('motoren'); }],
    ]]);
  });
}
/* ---------- Legende: meine Zeichen ---------- */
BEW.push(() => {
  LEGX.push(({ li, bi }) => `<h3 class="grp">Wege lesen: passiert oder noch nicht</h3><div class="lg">${li(C.mint, '', 'Durchgezogener Weg', 'ist passiert oder passiert gerade. Am Weg steht „Jetzt“, „Passiert“ oder „' + WDG + '“.')}${li(C.lila, 'stroke-dasharray="13 14"', 'Gestrichelter Weg, der fließt', 'ist noch nicht passiert. Am Weg steht „Probe“, „Vorschau“ oder „Kommt noch“.')}${li(C.gelb, 'stroke-dasharray="4 15"', 'Gepunkteter Weg', 'wartet: Hier ist noch nichts losgegangen.')}${li(C.soft, 'opacity=".46"', 'Blasser Weg', 'gehört dazu, ist aber gerade nicht die Hauptsache.')}</div>
<h3 class="grp">Geführte Tour und Kamera</h3><div class="lg">${bi('<rect x="-20" y="-18" width="40" height="20" rx="6" fill="#102537" stroke="#61ebc5" stroke-width="2"/><path d="M-12 -8H4" stroke="#61ebc5" stroke-width="3" stroke-linecap="round"/><path d="M9 -12V-4M13 -12V-4" stroke="#eef7ff" stroke-width="2.4" stroke-linecap="round"/>', 'Halt', 'Die Uhr der Karte steht, das Gebäude ist offen, der Halt zählt ' + String(HALTD).replace('.', ',') + ' Sekunden. Danach geht es am selben Augenblick weiter.')}${bi('<circle cy="-8" r="11" fill="none" stroke="#eef7ff" stroke-width="2.2"/><circle cy="-8" r="3.4" fill="#61ebc5"/><path d="M0 -23V-19M0 3V-1M-15 -8H-11M15 -8H11" stroke="#eef7ff" stroke-width="2.2" stroke-linecap="round"/>', 'Folgen und „Wieder folgen“', 'Die Kamera folgt dem, was unterwegs ist. Ziehen oder Zoomen gibt dir die Karte zurück, der Knopf holt die Kamera wieder.')}${bi('<rect x="-21" y="-17" width="26" height="12" rx="4" fill="#102537" stroke="#61ebc5" stroke-width="2"/><rect x="-3" y="-4" width="24" height="10" rx="4" fill="#102537" stroke="#8aa2b6" stroke-width="1.6" opacity=".45"/>', 'Ruhige Schilder', 'Ist ein Weg zu sehen, treten die anderen Schilder zurück. Keines verschwindet: Zeige darauf, und es ist wieder klar.')}${BEZUG.da ? bi('<circle cy="-8" r="12" fill="#102537" stroke="#c7a6ff" stroke-width="2.4"/><path d="M0 -15V-8L5 -4" fill="none" stroke="#c7a6ff" stroke-width="2.4" stroke-linecap="round"/>', 'Probetag', 'Ein fester Tag als Probe, immer gleich: ' + BEZUG.kurz() + '. Gerechnet mit den echten Daten, nichts davon ist passiert.') : ''}</div>`);
  if (BEZUG.da) LEGX.push(({ pk }) => `<h3 class="grp">Probetag: Zusage, Abfahrt, Stunden</h3><div class="lg">${pk(C.mint, 'gelungen', 'Die Person kommt vor Schichtbeginn an. Die Ankunft ist gerechnet: Abfahrt plus Fahrt.')}${pk(C.gelb, 'verspätet', 'Die Person kommt nach Schichtbeginn an. Die verlorenen Minuten stehen dabei.')}${pk(C.blau, 'Ausweichlösung', 'Die erste Person sagt ab, eine andere springt ein.')}${pk(C.rot, 'gescheitert', 'Niemand kann abfahren oder niemand kommt rechtzeitig. Die Stunden der Schicht sind verloren.')}${pk(C.gelb, 'zugesagt, noch nicht machbar', 'Die Person hat Ja gesagt, aber eine Fahrt ist nicht bestätigt. Eine Zusage ist keine Abfahrt.')}${pk(C.mint, 'gesichert, dann geleistet', 'Gesichert: Der Posten ist besetzt. Geleistet: Die Schicht ist zu Ende.')}${pk(C.lila, '(Probe)', 'Eine Annahme der Probe. Sie steht im Protokoll und lässt sich lösen.')}${pk(C.soft, 'nicht gelesen', 'Die App hat dazu nichts gelesen. Das ist kein Ja und kein Nein.')}</div>`);
});
