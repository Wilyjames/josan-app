/* ---------- DIE BISHERIGE STADT (Ordre des Chefs, 24.12.: „alle Funktionen der Versionen 1 und 2 müssen da sein“) ----------
   Ein Teil der ersten beiden Fassungen lebt nur in der bisherigen Stadt der App: das Steuerpult je Ablauf, der Rundgang der Prüfungen, der Pilot, die Verdikte, die Quartiere,
   die Liste mit Sortieren, die Kennzahlen mit Nenner, Ergebnis und Lektion, Tausch und Erinnerungen, Josans Fragearten. Ihre einzige Tür war ein kleiner Knopf ganz unten in „Mein Überblick“.
   Hier steht jeder dieser Orte in „Betrieb“, eine Zeile je Ort. Ein Klick: Die App öffnet die bisherige Stadt genau dort (src/modules/planspielFassung/einstieg/bisher.js).
   Ohne die Marke der App (Schalter planspiel:bisher_orte_1224 aus, oder Datei ohne App) gibt es den Abschnitt nicht. Die Seite schreibt nichts. */
const BISHER = (() => {
  const MARKE = 'josan-planspiel-bisher-an', LT = { gf: 1, ad: 1 };
  const da = () => { try { return parent !== window && parent.location.origin === location.origin && sessionStorage.getItem(MARKE) === '1'; } catch (e) { return false; } };
  /* [Kennung wie in bisher.js, Zeichen, Name, was dort steht, nur Leitung] */
  const ORT = [
    ['steuerpult', 'hand', 'Steuerpult des Zwillings', 'Stopp je Bereich, Stufe und Signal je Ablauf'], ['motor', 'gear', 'Motor und Ketten einstellen', 'Höchste Stufe, Einspruchsfrist, Ketten'],
    ['verdikte', 'check', 'Verdikte dieser Woche', 'Jeder Einsatz mit Grund, dazu die Krise'], ['quartiere', 'city', 'Quartiere', 'Woche, Garage, Gästehäuser, Lager, Rathaus'],
    ['liste', 'menu', 'Alles als Liste', 'Baustellen, Abläufe und Signale, mit Sortieren'], ['kennzahlen', 'info', 'Kennzahlen mit Zähler und Nenner', 'Am Bahnhof Bilanz, auch zwei im Abgleich'],
    ['vergleich', 'route', 'Vergleich und Strategie', 'Wege nebeneinander, Krise mit drei Plänen', 1], ['abwaegen', 'route', 'Reihenfolge beim Abwägen', 'Was zuerst gilt, wenn nicht alles geht'], ['ergebnis', 'memo', 'Ergebnis, Beweise, Lektion', 'Was eine Entscheidung bewirkt hat', 1],
    ['tausch', 'user', 'Tausch und Erinnerungen', 'Vier Stände, was zurückgezogen ist'], ['josan', 'chat', 'Josan zur Woche fragen', 'Acht Fragearten, mit Quelle'],
    ['pruefungen', 'check', 'Rundgang der Prüfungen', 'Sechs Versuche, zwei alte Fälle, 60 Fälle', 1], ['pilot', 'route', 'Pilot der V2', 'Reihenfolge L0 bis L7, Phasen und Ablauf', 1],
    ['stadt', 'city', 'Die ganze bisherige Stadt', 'Mit Wochenwahl, Was läuft?, Was wäre, wenn?'],
  ];
  const meine = () => (S.profil === 'mi' || S.profil === 'sa' ? [] : ORT.filter(q => !q[4] || LT[S.profil]));
  const teilB = () => { if (!da()) return ''; const l = meine(); return l.length ? teil(`<h2 class="uebh">Aus der bisherigen Stadt</h2><div class="liste">${l.map(([k, i, n, u]) => `<button class="zeile folge" data-do="bisher:${k}">${sym(i, C.blau)}<strong>${n}<small>${u}</small></strong><span class="st">${ico('next')}</span></button>`).join('')}</div>`, 'eng uebt" id="ueb-bisher') : ''; };
  ACT.bisher = (n, v) => { const q = ORT.find(x => x[0] === v); if (q && da()) return GESTEN.hin(['/mein_zwilling', q[2], 0, null, 0, null, null, q[0]]); };
  { const alt = UEBER.tafel; UEBER.tafel = () => { const h = alt(), b = teilB(), w = h.indexOf('id="ueb-w"'), i = w > 0 ? h.lastIndexOf('<div class="teil', w) : h.lastIndexOf('<div class="fuell">'); return !b || i < 0 ? h : h.slice(0, i) + b + h.slice(i); }; }   /* gleich nach „Betrieb“ */
  /* auch in „Alles finden“ */
  if (typeof SUCHL !== 'undefined') ORT.forEach(q => { if (da()) { SUCHL.push([q[2], 'bisherige Stadt · ' + q[3], 'bisher:' + q[0], q[1], C.blau]); SUCHT.push((q[2] + ' ' + q[3]).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')); } });
  return { da, ORT, teil: teilB };
})();
