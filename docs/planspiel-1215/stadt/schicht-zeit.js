// ============================================================
//  Planspiel 1215 · Stadt 3D — Schicht ZEIT (die Zeit-Dimension und „Und wenn?“).
//  · Nordhimmel (x 0..100, y 16..25, z −4..−7) : das Zeitband — Historie 12 Wochen · Rückblick 4 Wochen · diese Woche ·
//    Jetzt · nächste 28 Tage · Vorschau bis 365 Tage · Monatsabschluss (Lohn, grau) · Zeitregler des Leitstands
//    (Vorwoche / diese Woche / nächste Woche) · Frische (veraltet ab 24 Std.) · die Zeitfenster, über die jede Zahl rechnet.
//  · Große Linie (Kette, z 22) : 4 Geisterzüge = der Rückblick über 4 Wochen (durchsichtig).
//  · Ostrand (x 106..118) : der Takt-Turm der 4 Geschwindigkeiten + die fünfte, langsame Schleife (lernt jeden Monat) ;
//    der Probebahnhof „Und wenn?“ : die 7 bestehenden Simulatoren, ihr gemeinsamer Simulator (Anschluss 4) ; ein Klick
//    legt eine Geisterstadt (durchsichtig, gestrichelt) über die echten Elemente, die der Simulator berührt.
//  Contrat : stadt/AGENTEN.md. Rien n'est calculé ici : chiffres = adaptateur + registre 1215 ; tables de code citées.
//  Pas de moteur de faisabilité, pas de « Auftrag annehmen? ». Lohn : gris, sans lien.
// ============================================================
(() => {
  const Z = window.ZS, esc = Z.esc, T = () => window.THREE;
  let A = null, S = null;

  // ---------- tables de code (copiées, citées) ----------
  // leitstand/ausnahmen.js:146 — ZEITRAEUME (le curseur du Leitstand)
  const ZEITRAEUME = [["vorwoche", "Vorwoche", "Die vergangene Woche, nachgespielt."], ["woche", "Diese Woche", "Diese Woche, nur die Tage bis heute."], ["naechste", "Nächste Woche", "Vorschau: geplant und bestätigt — noch nichts ist fällig."]];
  // q6/zeitraum.js:10 — ZURUECK 12, VOR 4, HISTORIE_WOCHEN 26 ; stundenKette.js:115 — FRISCH_STUNDEN 24 ;
  // lib/vorschauAblauf.js:162 — VORSCHAU_HORIZONT_MAX 365 ; leitstand/lernen.js:21 — LERNEN_WOCHEN 4, FAKTOR 0,5–1,5
  const C = { zurueck: 12, vor: 4, historie: 26, frisch: 24, horizont: 365, lernWochen: 4, fMin: "0,5", fMax: "1,5" };

  // ---------- l'échelle du temps (semaines depuis Mo 14.12.2026 = début de la KW 51) ----------
  // Rückblick et 28 jours sont dilatés, l'historique et la Vorschau comprimés (la Vorschau en logarithme jusqu'à 365 jours).
  const W_ENDE = 52.14;
  function X(w) {
    if (w <= -4) return 2 + (Math.max(-12, w) + 12) * 1.5;
    if (w <= 0) return 14 + (w + 4) * 11;
    if (w <= 1) return 58 + w * 10;
    if (w <= 5) return 68 + (w - 1) * 5;
    return 88 + 11 * Math.log(1 + Math.min(W_ENDE, w) - 5) / Math.log(1 + W_ENDE - 5);
  }
  const YB = 16.5, ZB = -11.0;                 // le faisceau de l'Zeitband
  const WOCHEN = [
    { id: "kw47", kw: "KW 47", w: -4, von: "16.11.", bis: "22.11.", art: "rb" },
    { id: "kw48", kw: "KW 48", w: -3, von: "23.11.", bis: "29.11.", art: "rb" },
    { id: "kw49", kw: "KW 49", w: -2, von: "30.11.", bis: "06.12.", art: "rb" },
    { id: "kw50", kw: "KW 50", w: -1, von: "07.12.", bis: "13.12.", art: "rb" },
    { id: "kw51", kw: "KW 51", w: 0, von: "14.12.", bis: "20.12.", art: "jetzt" },
    { id: "kw52", kw: "KW 52", w: 1, von: "21.12.", bis: "27.12.", art: "vor" },
    { id: "kw53", kw: "KW 53", w: 2, von: "28.12.", bis: "03.01.", art: "vor" },
    { id: "kw01", kw: "KW 1", w: 3, von: "04.01.", bis: "10.01.2027", art: "vor" },
    { id: "kw02", kw: "KW 2", w: 4, von: "11.01.", bis: "17.01.2027", art: "vor" },
  ];
  const wo = (id) => WOCHEN.find((w) => `zeit.${w.id}` === id);
  // Monatsanfänge der Vorschau (Wochen ab Mo 14.12.2026)
  const MONATE = [["Feb", 7], ["Mär", 11], ["Apr", 15.4], ["Mai", 19.7], ["Jun", 24.1], ["Jul", 28.4], ["Aug", 32.9], ["Sep", 37.3], ["Okt", 41.6], ["Nov", 46], ["Dez", 50.3]];
  // Monatsabschluss (Lohn-Monat) : fin novembre, fin décembre
  const MONATSENDE = [-1.857, 2.57];

  // Zeitfenster : über welches Fenster rechnet jede Zahl des Registers 1215 (Perioden aus zahlen-register.json)
  const FENSTER = [
    { id: "kette", t: "Kette · Ziele", w0: -2, w1: 0, reg: ["Z-KET-01", "Z-KET-08", "Z-KET-09", "Z-ZIE-01", "Z-ZIE-04"], farbe: "zw-gold", schirm: "Zwilling › Kette / Ziele", satz: "Die Kette und die Ziele der Kette rechnen über zwei geschlossene Wochen (KW 49–50)." },
    { id: "lage", t: "Lage · KW 50, nur geschlossene Tage", w0: -1, w1: -1 / 7, reg: ["Z-LEI-01", "Z-LEI-02", "Z-LEI-07", "Z-LEI-09", "Z-LEI-11", "Z-REG-04"], farbe: "z-zb", korr: 8, schirm: "Lage › Leitstand", satz: "Die Lage rechnet über eine Woche (KW 50, Mo–Sa, nur geschlossene Tage) — ein anderes Fenster als die Ziele: das ist Korrektur 8." },
    { id: "abl", t: "Abläufe · letzte 28 Tage", w0: -4, w1: 0, reg: ["Z-ABL-01", "Z-ABL-03", "Z-ABL-08", "Z-ABL-09", "Z-REG-03"], farbe: "teamleiter", schirm: "Regler › Ziele › Abläufe", satz: "Die Ziele der Abläufe (fristgerecht in %) rechnen über die letzten 28 Tage; die Frist-Probe spielt dieselben 28 Tage neu." },
    { id: "wirkung", t: "„hängt zusammen mit“ · 6 Wochen", w0: -6, w1: -1, reg: ["Z-WIR-01", "Z-WIR-02"], farbe: "statistiker", schirm: "Leitstand › Kette › „hängt zusammen mit“", satz: "Die Wirkung zwischen zwei Gliedern wird über 6 Wochen (02.11.–07.12.) nach Datum gepaart, nicht nach Position (Korrektur 4)." },
    { id: "team", t: "Kalender · Dezember bis heute", w0: -1.857, w1: 1 / 7, reg: ["Z-TEAM-01", "Z-TEAM-02", "Z-TEAM-03", "Z-TEAM-04"], farbe: "verwaltung", korr: 11, schirm: "Digitaler Zwilling › Kalender", satz: "Der Kalender der Berichte zählt den Monat Dezember vom 1. bis heute: Soll-Tage, erfasste Tage, offene Tage." },
    { id: "montag", t: "Lage am Montag · Mo 14.12.", w0: 0, w1: 1 / 7, reg: ["Z-MON-01", "Z-MON-02", "Z-MON-03", "Z-MON-04", "Z-MZ-01"], farbe: "einsatzleiter", korr: 13, schirm: "Leitstand › Lage (am Montag)", satz: "Am Montag gilt nur der geschlossene Montag: geplant, bestätigt, „zu prüfen“ — nichts davon ist schon „verloren“." },
    { id: "voraus", t: "Vorausblick · KW 52", w0: 1, w1: 2, reg: ["Z-ABD-01", "Z-ABD-02", "Z-VO2-01", "Z-KRA-01", "Z-MAB-01", "Z-MAB-09", "Z-NBS-01"], farbe: "projektmanager", korr: 9, schirm: "Zwilling › Vorausblick", satz: "Der Vorausblick rechnet die nächste Woche voraus (KW 52): Abdeckung je Funktion, Machbarkeit, Kraftstoff, eine neue Baustelle." },
    { id: "machbarkeit", t: "Unterkunft · Nächte 12.–16.10.", w0: -9.14, w1: -8.43, reg: ["Z-MAB-05", "Z-MAB-06", "Z-MAB-07"], farbe: "unterkunft", schirm: "Zwilling › Unterkunft und Material je Nacht", satz: "Unterkunft und Material werden Nacht für Nacht gezählt (12.–16.10.): eine reservierte Nacht deckt nicht den ganzen Aufenthalt (Korrektur 2)." },
    { id: "ruhezeit", t: "Ruhezeit · Zeitumstellung", w0: 1.86, w1: 2.0, w2: [-7.14, 14.86], reg: ["Z-MAB-08", "Z-DST-01"], farbe: "z-eng", korr: 15, schirm: "Einsatzsteuerung › Woche prüfen (Ruhezeit)", satz: "Ruhezeit Sonntag → Montag (27./28.12.) und die Nächte der Zeitumstellung (25.10.2026, 28.03.2027): hier rechnet der Code noch falsch (Korrektur 15)." },
  ];

  // Die 4 Geschwindigkeiten + die fünfte Schleife (Konzept Kap. 12 ; stadt.json konzept.geschwindigkeiten)
  const TAKT = {
    schicht: { y: 4.5, r: 1.5, grad: 14, tempo: 0.33, datei: "src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js", funktion: "ersatzNachWirkung · ersatzFuerAusfall", zoom: 5 },
    profil: { y: 7.5, r: 2.1, grad: 48, tempo: 0.11, datei: "src/modules/zwillingRegler/etape4/profilRegelkreis.js", funktion: "PROFIL_REGELKREISE (Mein Regelkreis)", zoom: 3 },
    projekt: { y: 10.5, r: 2.7, grad: 96, tempo: 0.045, datei: "src/modules/zwillingRegler/leitstand/kette.js", funktion: "verlusteJeGlied (Kette je Baustelle) · projekte/sollLvGruppen1212.js#LV_GRUPPEN", zoom: 2 },
    unternehmen: { y: 13.5, r: 3.3, grad: 150, tempo: 0.018, datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "ketteSumme (Gesamt-Soll der Kette)", zoom: 1 },
  };
  const TURM = { x: 116.4, z: -3.2 };

  // Die 7 bestehenden Simulatoren (Inventar 6 : P6, Z10, K2, FG2, N4, N5, Z23) — Anschluss = Verbindung zum gemeinsamen Simulator
  const SIM = [
    { n: 1, name: "Was wäre wenn? · Wochenplan", kurz: "Wochenplan", code: "P6", band: "iso", farbe: "einsatzleiter",
      satz: "Der Planungsassistent im Wochenplan spielt Ersatz, zwei Planvarianten und die Fairness durch — mit einem eigenen Rechner, nicht auf der gemeinsamen Kopie.",
      fakten: [["Was", "Ersatz mit Kosten · Variante A gegen B · Fairness-Balken"], ["Rechner", "eigener (isoliert, Anschluss 4 fehlt)"], ["Daneben", "„Zwilling starten“ des Plans ist ein Sandkasten gleichen Namens, nicht der Zwilling"]],
      beruehrt: ["g2", "g3", "bs.A", "bs.B", "bs.C", "bed.fahrt", "bed.unterkunft", "prof.einsatzleiter"], module: ["mod.plan", "mod.unbest", "mod.bestaetigungen", "mod.abwesenheiten", "mod.urlaubverw"] },
    { n: 2, name: "Vergleich · Zwilling-Steuerung", kurz: "Vergleich", code: "Z10", band: "ja", farbe: "chefin", reg: ["Z-NBS-01", "Z-NBS-02", "Z-NBS-03"],
      satz: "Der Vergleich im Regler legt „heute“ und „simuliert“ nebeneinander: Personal fällt aus, Baustelle fällt aus, Büro fehlt, Funktion fehlt, Fahrgemeinschaft, neue Baustelle — er zeigt Deckung, er entscheidet nie über einen Auftrag.",
      fakten: [["Arten", "Personal fällt aus · Baustelle fällt aus · Büro fehlt · Funktion im Ablauf fehlt · Fahrgemeinschaft · Neue Baustelle"], ["Form", "zwei Spalten „heute / simuliert“"], ["Rechner", "der gemeinsame Simulator (simulator.js)"]],
      beruehrt: ["g2", "g3", "g4", "bs.A", "bs.B", "bs.C", "bed.person_regel", "bed.fahrt", "bed.unterkunft", "prof.chefin", "prof.einsatzleiter"] },
    { n: 3, name: "Ersatz-Simulation · Kette Abwesenheit", kurz: "Ersatz-Simulation", code: "K2", band: "teil", farbe: "einsatzleiter",
      satz: "Bevor der Ersatz in der Kette „Abwesenheit“ ein Ja bekommt, zeigt die Ersatz-Simulation seine Konflikte auf dem Plan — sie rechnet noch mit eigener Kopie und liest nur die Lehren des Gedächtnisses.",
      fakten: [["Was", "„n Konflikte“ des Ersatzes auf dem Plan"], ["Rechner", "eigene Simulation (teilweise verbunden)"], ["Danach", "Ersatz einsetzen nur nach Ja"]],
      beruehrt: ["kette.abwesenheit", "g2", "g3", "bed.fahrt", "bed.unterkunft", "prof.einsatzleiter", "prof.mitarbeiter"] },
    { n: 4, name: "Szenarien A–D · Fahrgemeinschaft", kurz: "Szenarien A–D", code: "FG2", band: "ja", farbe: "fahrgemeinschaft",
      satz: "Für eine Fahrt spielt die Fahrgemeinschaft vier Szenarien A bis D durch; sie laufen als Art „Fahrgemeinschaft“ auf dem gemeinsamen Simulator und werden nur nach einem Ja übernommen.",
      fakten: [["Was", "Szenarien A, B, C, D je Fahrt"], ["Rechner", "gemeinsamer Simulator (Art „fahrgemeinschaft“)"], ["Übernehmen", "nur nach Ja"]],
      beruehrt: ["bed.fahrt", "bed.fahrzeug", "prof.fahrgemeinschaft", "prof.fuhrpark", "g2", "g4"], module: ["mod.fahrgemeinschaft"] },
    { n: 5, name: "Einstellung testen · 4 Wochen nachgespielt", kurz: "Einstellung testen", code: "N4", band: "teil", farbe: "master", reg: ["Z-REG-03", "Z-ABL-08"],
      satz: "„Einstellung testen“ spielt die echten Fälle der letzten 4 Wochen mit einem anderen Wert einer Stellschraube noch einmal — alter und neuer Wert laufen als zwei Geisterzüge nebeneinander, nichts wird übernommen ohne Ja.",
      fakten: [["Zeitraum", "die letzten 4 geschlossenen Wochen (KW 47–50)"], ["Stellschrauben", "Plan bestätigt · LN 3 Tage · Abwesenheit · Rücklauf 2 Tage · blockiert 2 Tage · Beleg 48 Std. · NK 5 Tage"], ["Rechner", "Rejeu des Netzes + Server-Rejeu (teilweise auf der Kopie)"]],
      beruehrt: ["g3", "g5", "g2", "zeit.rueckblick", "zeit.geist.kw47", "zeit.geist.kw48", "zeit.geist.kw49", "zeit.geist.kw50", "abl.wochenplan_bestaetigung", "abl.ln_anforderung", "abl.urlaub_antrag"] },
    { n: 6, name: "Was wäre, wenn? · Netz", kurz: "Was wäre, wenn? (Netz)", code: "N5", band: "ja", farbe: "teamleiter",
      satz: "Im Cockpit des Netzes zeigt „Was wäre, wenn?“, welche Abläufe stehen bleiben, wenn eine Funktion ausfällt, und wer sie über die Vertretung übernimmt.",
      fakten: [["Was", "Funktion fällt aus · Ereignis · mehrere Ausfälle (bis 60 Tage)"], ["Rechner", "gemeinsamer Simulator (Art „ablauf_ausfall“)"], ["Vertretung", "aus dem Katalog"]],
      beruehrt: ["fn.einsatzleitung", "fn.verwaltung", "fn.ln_ausgang", "fn.qm", "fn.lager_fuhrpark", "abl.abwesenheit_ersatz", "abl.ln_anforderung", "abl.wochenplan_bestaetigung"], module: ["mod.koord", "mod.cockpit", "mod.gfcockpit"] },
    { n: 7, name: "Übungswelt", kurz: "Übungswelt", code: "Z23", band: "ja", farbe: "zw-gold",
      satz: "In der Übungswelt des Tutorials rechnet der gemeinsame Simulator mit Beispieldaten im Modus „Übung“: alles lässt sich durchspielen, nichts lässt sich übernehmen.",
      fakten: [["Modus", "„training“ — annehmbar: nein"], ["Daten", "Beispieldaten (erfunden), Baustellen A–C"], ["Dazu", "Übung mit der Vorwoche (Fragen zur geschlossenen Woche)"]],
      beruehrt: ["bs.A", "bs.B", "bs.C", "g1", "g2", "g3", "g4", "g5", "luecke", "zeit.vorwoche"] },
  ];
  const SX = 115.4, SZ0 = 6.4, SDZ = 5.2;      // Probebahnhof : stations à x 115.4, z 6.4 … 37.6
  const GX = 112.4;                            // voie d'essai
  const HUB = { x: 115.6, z: 44.2 };
  const BAND = { ja: ["ok", "mit dem gemeinsamen Simulator verbunden"], teil: ["zb", "teilweise verbunden, rechnet noch selbst"], iso: ["nm", "isoliert, eigener Rechner"] };

  // ---------- helpers ----------
  const IDS = new Set();
  const P = (id, x, y, z) => { Z.platz(id, x, y, z); IDS.add(id); };
  const farbe = (c) => Z.farbe(c);
  const M = (c, o = {}) => Z.mat(typeof c === "string" ? farbe(c) : c, o);
  function box(w, h, d, c, o = {}) { return new (T().Mesh)(new (T().BoxGeometry)(w, h, d), M(c, o)); }
  function lmat(c, o = {}) { const col = typeof c === "string" ? farbe(c) : c; const m = o.gestrichelt ? new (T().LineDashedMaterial)({ color: col, transparent: true, opacity: o.deckkraft ?? 0.95, dashSize: o.strich ?? 0.6, gapSize: o.luecke ?? 0.45 }) : new (T().LineBasicMaterial)({ color: col, transparent: true, opacity: o.deckkraft ?? 0.95 }); m.userData.basis = m.opacity; return m; }
  function bogen(a, b, o = {}) { const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = Math.max(a.y, b.y) + (o.hoehe ?? a.distanceTo(b) * 0.3); const k = new (T().QuadraticBezierCurve3)(a, mid, b); const l = new (T().Line)(new (T().BufferGeometry)().setFromPoints(k.getPoints(40)), lmat(o.farbe || "zw-gold", o)); if (o.gestrichelt) l.computeLineDistances(); return l; }
  function linie(pts, c, o = {}) { const l = new (T().Line)(new (T().BufferGeometry)().setFromPoints(pts), lmat(c, o)); if (o.gestrichelt) l.computeLineDistances(); return l; }
  function kanten(geo, c, o = {}) { const l = new (T().LineSegments)(new (T().EdgesGeometry)(geo), lmat(c, o)); if (o.gestrichelt) l.computeLineDistances(); return l; }
  // InstancedMesh : une seule mesh pour n petites boîtes identiques (budget de la ville) ; p = [x, y, z, sy?]
  function inst(geo, mat, punkte) { const im = new (T().InstancedMesh)(geo, mat, punkte.length); const o = new (T().Object3D)(); punkte.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.scale.set(1, q[3] || 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; return im; }
  // fusion de segments de lignes en un seul LineSegments
  function segmente(paare, c, o = {}) { const pos = []; paare.forEach(([a, b]) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z)); const geo = new (T().BufferGeometry)(); geo.setAttribute("position", new (T().Float32BufferAttribute)(pos, 3)); const l = new (T().LineSegments)(geo, lmat(c, o)); if (o.gestrichelt) l.computeLineDistances(); return l; }
  const L = (gr, html, x, y, z, o) => { const l = Z.label(html, x, y, z, o); gr.add(l); return l; };
  const gold = (rid) => (A && A.goldwert ? A.goldwert(rid) : null);
  const periode = (rid) => { const g = gold(rid); return g ? g.periode : "nicht gelesen"; };
  const korr = (n) => { const k = A.korrektur(n); return k.fertig ? `Korrektur ${n}: ${k.stand}` : `Korrektur ${n}: ${k.stand}`; };
  const anschluss4 = () => { const k = A.stadt() && A.stadt().konzept; const a = k && (k.anschluesse || []).find((x) => x.nr === 4); return a ? a.status : "nein"; };
  const speed = (id) => { const k = A.stadt() && A.stadt().konzept; return ((k && k.geschwindigkeiten) || []).find((g) => g.id === id) || { t: id, takt: "", warte: "", hebel: "" }; };
  const da = (ids) => ids.filter((x) => IDS.has(x) || Z.wo(x));

  // ---------- 1er passage : les points d'ancrage (dans le plan 2D : x ≤ 105, z ≥ −6) ----------
  function plaetze(ctx) {
    const ZA = -5.8;   // ancres dans le plan 2D (z ≥ −6) ; le ruban 3D flotte à z −11
    A = ctx.A;
    P("zeit.band", 50, YB, ZA);
    P("zeit.historie", X(-8), YB, ZA);
    P("zeit.rueckblick", X(-2), YB + 1.6, ZA);
    WOCHEN.forEach((w) => P(`zeit.${w.id}`, (X(w.w) + X(w.w + 1)) / 2, YB + 0.8, ZA));
    P("zeit.jetzt", X(0.033), YB + 2.2, ZA);
    P("zeit.frische", X(0.033) + 2.4, YB + 3.4, ZA);
    P("zeit.28", X(3), YB + 1.6, ZA);
    P("zeit.vorschau", X(20), YB, ZA);
    P("zeit.monat", X(MONATSENDE[1]), YB + 1.4, ZA);
    P("zeit.regler", X(0.5), YB - 0.6, ZA);
    ZEITRAEUME.forEach(([k], i) => P(`zeit.${k}`, X(-0.5 + i), YB - 0.6, ZA));
    FENSTER.forEach((f, i) => P(`zeit.f.${f.id}`, X(f.w0), YB + 4.9 + i * 0.62, ZA));
    ["kw47", "kw48", "kw49", "kw50"].forEach((k, i) => P(`zeit.geist.${k}`, 17 + i * 20, 0.8, 22.9));
    // Takt-Turm (Ostrand) : ancres sur le bord du plan
    ["schicht", "profil", "projekt", "unternehmen"].forEach((k, i) => P(`zeit.v.${k}`, 104, TAKT[k].y, -5.6 + i * 1.1));
    P("uw.kopie", 104, 1.5, HUB.z);
    P("uw.geste", 104, 1, 0.9);
    SIM.forEach((s, i) => P(`uw.${s.n}`, 104, 1.2, SZ0 + i * SDZ));
    plaetzeV9();
  }

  // ---------- 2e passage : construction ----------
  const GEIST = new Map();      // uw.n → { gruppe, labels[] }
  let G = null;
  function mk(obj, id, o) { Z.kennung(obj, id, o); G.add(obj); return obj; }

  function bauen(ctx) {
    A = ctx.A; S = ctx.S; G = ctx.gruppe;
    zeitband();
    geisterzuege();
    taktTurm();
    probebahnhof();
    geisterstaedte();
    syncHook();
    try { v9Bauen(); } catch (e) { console.error("zeit V9", e); }
  }

  // ===== Das Zeitband (Nordhimmel) =====
  function zeitband() {
    const band = new (T().Group)();
    // le faisceau, segment par segment : Historie grau · Rückblick Geister · diese Woche Gold · 28 Tage Gold durchsichtig · Vorschau verblassend
    const seg = (x0, x1, c, o = {}) => { const b = box(x1 - x0 - 0.12, 0.3, 1.3, c, o); b.position.set((x0 + x1) / 2, YB, ZB); return b; };
    const hist = new (T().Group)(); hist.add(seg(X(-12), X(-4), "z-nm", { deckkraft: 0.55 }));
    { const pk = []; for (let w = -12; w < -4; w += 1) pk.push([X(w), YB + 0.3, ZB]); hist.add(inst(new (T().BoxGeometry)(0.08, 0.5, 1.0), M("z-nm", { deckkraft: 0.7 }), pk)); }
    mk(hist, "zeit.historie");
    L(G, "<b>Historie</b><br><span class=\"grau\">12 Wochen · nicht gelesen</span>", X(-8), YB + 2.0, ZB, { k: "zeit.historie", lod: 2, cls: "t" });

    // Rückblick + 28 Tage : une « voiture » par semaine
    WOCHEN.forEach((wk) => {
      const x0 = X(wk.w), x1 = X(wk.w + 1), id = `zeit.${wk.id}`, gr = new (T().Group)();
      if (wk.art === "rb") {
        gr.add(seg(x0, x1, "#C9D7EA", { deckkraft: 0.3, leucht: "#7F93AD", leuchtStaerke: 0.5 }));
        const w = box(x1 - x0 - 0.7, 0.95, 0.9, "#DDE6F2", { deckkraft: 0.22, leucht: "#AFC3DD", leuchtStaerke: 0.6 }); w.position.set((x0 + x1) / 2, YB + 0.72, ZB); gr.add(w);
        const e = kanten(new (T().BoxGeometry)(x1 - x0 - 0.7, 0.95, 0.9), "#E6EEF8", { deckkraft: 0.75 }); e.position.copy(w.position); gr.add(e);
        L(G, `${wk.kw}`, (x0 + x1) / 2, YB + 0.75, ZB + 0.5, { k: id, lod: 3, cls: "zahl" });
      } else if (wk.art === "jetzt") {
        gr.add(seg(x0, x1, "zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.9 }));
        const w = box(x1 - x0 - 0.6, 1.15, 1.05, "zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.55, metall: 0.5, rau: 0.35 }); w.position.set((x0 + x1) / 2, YB + 0.8, ZB); gr.add(w);
        L(G, `<b>${wk.kw} · diese Woche</b>`, (x0 + x1) / 2 + 1.2, YB + 0.8, ZB + 0.6, { k: id, lod: 2, cls: "t" });
      } else {
        const op = [0.5, 0.42, 0.34, 0.27][wk.w - 1];
        gr.add(seg(x0, x1, "zw-gold", { deckkraft: op, leucht: farbe("zw-gold"), leuchtStaerke: 0.6 }));
        const w = box(x1 - x0 - 0.7, 0.95, 0.9, "zw-gold", { deckkraft: op * 0.55, leucht: farbe("zw-gold"), leuchtStaerke: 0.45 }); w.position.set((x0 + x1) / 2, YB + 0.72, ZB); gr.add(w);
        const e = kanten(new (T().BoxGeometry)(x1 - x0 - 0.7, 0.95, 0.9), "zw-gold", { deckkraft: op + 0.2 }); e.position.copy(w.position); gr.add(e);
        L(G, `${wk.kw}`, (x0 + x1) / 2, YB + 0.75, ZB + 0.5, { k: id, lod: 3, cls: "zahl" });
      }
      mk(gr, id);
    });
    // accolades des deux fenêtres « Rückblick 4 Wochen » et « nächste 28 Tage »
    const klammer = (x0, x1, y, c, id, o = {}) => { const g = new (T().Group)(); g.add(linie([Z.V(x0, y - 0.35, ZB), Z.V(x0, y, ZB), Z.V(x1, y, ZB), Z.V(x1, y - 0.35, ZB)], c, { deckkraft: 0.9, ...o })); return mk(g, id); };
    klammer(X(-4) + 0.2, X(0) - 0.2, YB + 1.55, "#DDE6F2", "zeit.rueckblick");
    L(G, "<b>Rückblick · 4 Wochen</b><br><span class=\"klein\">nachgespielt · Geisterzüge auf der Kette</span>", X(-2), YB + 2.35, ZB, { k: "zeit.rueckblick", lod: 2, cls: "t" });
    klammer(X(1) + 0.2, X(5) - 0.2, YB + 1.55, "zw-gold", "zeit.28", { deckkraft: 0.7 });
    L(G, "<b>Nächste 28 Tage</b><br><span class=\"klein\">Vorausblick · geschätzt</span>", X(3), YB + 2.35, ZB, { k: "zeit.28", lod: 2, cls: "t" });

    // Vorschau bis 365 Tage : faisceau qui s'efface, une coche par semaine, les mois
    const vor = new (T().Group)();
    const stufen = 6; for (let i = 0; i < stufen; i += 1) { const a = 5 + ((W_ENDE - 5) * i) / stufen, b = 5 + ((W_ENDE - 5) * (i + 1)) / stufen; vor.add(seg(X(a), X(b), "zw-gold", { deckkraft: 0.26 - i * 0.035, leucht: farbe("zw-gold"), leuchtStaerke: 0.4 })); }
    const tickGeo = new (T().BoxGeometry)(0.05, 0.32, 0.8), tickMat = M("zw-gold", { deckkraft: 0.35, leucht: farbe("zw-gold"), leuchtStaerke: 0.4 });
    { const pk = []; for (let w = 6; w <= 52; w += 1) pk.push([X(w), YB + 0.3, ZB]); vor.add(inst(tickGeo, tickMat, pk)); }
    vor.add(inst(new (T().BoxGeometry)(0.07, 0.8, 1.1), M("zw-gold", { deckkraft: 0.55, leucht: farbe("zw-gold"), leuchtStaerke: 0.6 }), MONATE.map(([, w]) => [X(w), YB + 0.45, ZB])));
    const ende = box(0.14, 1.6, 1.3, "zw-gold", { deckkraft: 0.6, leucht: farbe("zw-gold"), leuchtStaerke: 0.8 }); ende.position.set(X(W_ENDE), YB + 0.6, ZB); vor.add(ende);
    mk(vor, "zeit.vorschau");
    [["Feb", 7], ["Apr", 15.4], ["Jul", 28.4], ["Okt", 41.6]].forEach(([m, w]) => L(G, m, X(w), YB + 1.15, ZB + 0.3, { k: "zeit.vorschau", lod: 5, cls: "klein" }));
    L(G, "<b>Vorschau bis 365 Tage</b><br><span class=\"klein\">Nachweise · TÜV · Führerschein</span>", X(20), YB + 2.35, ZB, { k: "zeit.vorschau", lod: 2, cls: "t" });
    L(G, "365 Tage", X(W_ENDE), YB - 0.8, ZB + 0.3, { k: "zeit.vorschau", lod: 4, cls: "zahl" });

    // Monatsabschluss : arches grises (Lohn-Monat, sans lien) avec cadenas
    MONATSENDE.forEach((w) => {
      const g = new (T().Group)(), x = X(w);
      const bogen = new (T().Mesh)(new (T().TorusGeometry)(0.95, 0.08, 8, 24, Math.PI), M("z-nm", { deckkraft: 0.9 })); bogen.position.set(x, YB, ZB); g.add(bogen);
      g.add(schloss(x, YB + 1.25, ZB + 0.05, 0.85));
      mk(g, "zeit.monat", { lohn: true });
    });
    L(G, "Monatsabschluss · Lohn, ohne Link", X(MONATSENDE[1]) + 1.5, YB - 1.7, ZB + 0.5, { k: "zeit.monat", lod: 3, cls: "lohn", lohn: true });

    // Jetzt : colonne de lumière dorée qui pulse
    const xj = X(0.033), jetzt = new (T().Group)();
    const saeule = new (T().Mesh)(new (T().CylinderGeometry)(0.09, 0.09, 4.4, 10), M("zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 2.2 })); saeule.position.set(xj, YB + 0.9, ZB + 0.4); jetzt.add(saeule);
    const halo = new (T().Mesh)(new (T().CylinderGeometry)(0.32, 0.32, 4.4, 16, 1, true), M("zw-gold", { deckkraft: 0.16, leucht: farbe("zw-gold"), leuchtStaerke: 1.2 })); halo.position.copy(saeule.position); jetzt.add(halo);
    const kopf = Z.kugel(xj, YB + 3.15, ZB + 0.4, 0.26, "zw-gold", { leuchtStaerke: 2.4 }); jetzt.add(kopf);
    mk(jetzt, "zeit.jetzt");
    if (!Z.ruhig()) Z.tick((dt, t) => { const s = 1 + 0.35 * Math.abs(Math.sin(t * 1.6)); halo.scale.set(s, 1, s); kopf.material.emissiveIntensity = 1.6 + Math.sin(t * 3.2); });
    L(G, `<b>Jetzt</b> · ${esc(A.welt().stand)}`, xj, YB + 3.9, ZB + 0.4, { k: "zeit.jetzt", lod: 2, cls: "t pill" });

    // Frische : horloge (veraltet ab 24 Std.)
    const fr = new (T().Group)(), fx = xj + 2.4, fy = YB + 2.4, fz = ZB + 0.5;
    const scheibe = new (T().Mesh)(new (T().CircleGeometry)(0.55, 32), M("#F3EEDD", { leucht: farbe("z-ok"), leuchtStaerke: 0.3 })); fr.add(scheibe);
    const rand = new (T().Mesh)(new (T().TorusGeometry)(0.58, 0.05, 8, 32), M("z-ok", { leucht: farbe("z-ok"), leuchtStaerke: 1.2 })); fr.add(rand);
    const zg1 = box(0.05, 0.34, 0.03, "#1A2028"); zg1.position.set(0, 0.14, 0.03); fr.add(zg1);
    const zg2 = box(0.26, 0.05, 0.03, "#1A2028"); zg2.position.set(0.1, 0, 0.03); fr.add(zg2);
    // le quart de cadran au-delà de 24 Std. : ambre
    const warn = new (T().Mesh)(new (T().RingGeometry)(0.62, 0.74, 24, 1, Math.PI * 0.5, Math.PI * 0.5), M("z-zb", { leucht: farbe("z-zb"), leuchtStaerke: 0.9, deckkraft: 0.8 })); fr.add(warn);
    fr.position.set(fx, fy, fz); fr.rotation.x = -0.45; mk(fr, "zeit.frische");
    L(G, `frisch · veraltet ab ${C.frisch} Std.`, fx + 5.2, fy, fz + 0.2, { k: "zeit.frische", lod: 4, cls: "ok" });

    // Zeitregler du Leitstand : Vorwoche · diese Woche · nächste Woche
    const rx0 = X(-0.5), rx1 = X(1.5), ry = YB - 0.55, rz = ZB + 1.05;
    const schiene = box(rx1 - rx0 + 0.8, 0.12, 0.22, "#3A4554", { metall: 0.5 }); schiene.position.set((rx0 + rx1) / 2, ry, rz); mk(schiene, "zeit.regler");
    const knopf = box(0.9, 0.42, 0.5, "zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.9, metall: 0.5 }); knopf.position.set(X(0.5), ry + 0.1, rz); mk(knopf, "zeit.woche");
    ZEITRAEUME.forEach(([k, t], i) => {
      const x = X(-0.5 + i); const n = Z.kugel(x, ry, rz, 0.17, i === 1 ? "zw-gold" : "#C9D2DE", { leuchtStaerke: 0.9 }); mk(n, `zeit.${k}`);
      if (i !== 1) L(G, t, x, ry - 0.55, rz + 0.25, { k: `zeit.${k}`, lod: 4, cls: "klein" });
    });

    L(G, "Zeitregler des Leitstands", X(0.5), ry - 0.6, rz + 0.25, { k: "zeit.regler", lod: 3, cls: "t" });
    // Zeitfenster : sur quel intervalle chaque chiffre du registre est calculé
    FENSTER.forEach((f, i) => {
      const y = YB + 4.9 + i * 0.62, z = ZB - 1.2, g = new (T().Group)();
      const strecke = (w0, w1) => { const x0 = X(w0), x1 = Math.max(X(w1), X(w0) + 0.35); g.add(linie([Z.V(x0, y - 0.22, z), Z.V(x0, y, z), Z.V(x1, y, z), Z.V(x1, y - 0.22, z)], f.farbe, { deckkraft: 0.95 })); const b = box(x1 - x0, 0.07, 0.07, f.farbe, { leucht: farbe(f.farbe), leuchtStaerke: 0.9 }); b.position.set((x0 + x1) / 2, y, z); g.add(b); };
      strecke(f.w0, f.w1); (f.w2 || []).forEach((w) => strecke(w, w + 0.14));
      mk(g, `zeit.f.${f.id}`);
      L(G, esc(f.t) + (f.korr && !A.korrektur(f.korr).fertig ? ` <span class="warn">· K${f.korr}</span>` : ""), X(f.w0) - 0.3, y, z, { k: `zeit.f.${f.id}`, lod: 4, cls: "klein" });
    });
    L(G, "<b>Zeitfenster der Zahlen</b>", X(-12) + 1, YB + 4.9 + FENSTER.length * 0.62 + 0.5, ZB - 1.2, { k: "zeit.band", lod: 3, cls: "t" });

    mk(band, "zeit.band");
    L(G, "Die Zeit", 102.5, YB + 0.9, ZB, { cls: "gross", lod: 1 });
  }

  // cadenas : garde-fou
  function schloss(x, y, z, s = 1) {
    const g = new (T().Group)();
    g.add(box(0.36 * s, 0.3 * s, 0.14 * s, "#9AA4B2", { metall: 0.6, rau: 0.35 }));
    const bug = new (T().Mesh)(new (T().TorusGeometry)(0.11 * s, 0.03 * s, 6, 12, Math.PI), M("#C9D2DE", { metall: 0.8, rau: 0.3 })); bug.position.y = 0.15 * s; g.add(bug);
    g.position.set(x, y, z); return g;
  }

  // ===== Rückblick : 4 Geisterzüge auf der großen Linie (positions ZS.wo("g1".."g7"), sinon rien) =====
  function geisterzuege() {
    const pts = []; for (let n = 1; n <= 7; n += 1) { const p = Z.wo(`g${n}`); if (p) pts.push(Z.V(p.x, 0.78, p.z)); }
    if (pts.length < 2) return;
    pts.unshift(Z.V(pts[0].x - 3, 0.78, pts[0].z)); pts.push(Z.V(pts[pts.length - 1].x + 3, 0.78, pts[pts.length - 1].z));
    const kurve = Z.polylinie(pts), len = kurve.getLength();
    const wagenGeo = new (T().BoxGeometry)(0.5, 0.42, 1.0), kantenGeo = new (T().EdgesGeometry)(wagenGeo);
    ["kw47", "kw48", "kw49", "kw50"].forEach((k, i) => {
      const id = `zeit.geist.${k}`, g = new (T().Group)(), wagen = [];
      const mat = M("#DDE6F2", { deckkraft: 0.26 + i * 0.05, leucht: "#AFC3DD", leuchtStaerke: 0.7 });
      for (let j = 0; j < 3; j += 1) {
        const w = new (T().Mesh)(wagenGeo, mat); const e = new (T().LineSegments)(kantenGeo, lmat("#E6EEF8", { deckkraft: 0.55 + i * 0.08 })); w.add(e); g.add(w); wagen.push(w);
      }
      const start = 0.04 + i * 0.235;
      const setz = (t) => wagen.forEach((w, j) => { const u = (((start + t * 0.012) - (j * 1.15) / len) % 1 + 1) % 1; const p = kurve.getPointAt(u), q = kurve.getPointAt(Math.min(0.999, u + 0.003)); w.position.set(p.x, p.y + 0.05 * Math.sin(t * 2 + i), p.z); w.lookAt(q.x, p.y, q.z); });
      setz(0); if (!Z.ruhig()) Z.tick((dt, t) => setz(t));
      mk(g, id);
    });
  }

  // ===== Der Takt-Turm : 4 Geschwindigkeiten + die fünfte Schleife =====
  function taktTurm() {
    const { x, z } = TURM;
    const sockel = box(2.6, 0.3, 2.6, "#2A3340", { metall: 0.3 }); sockel.position.set(x, 0.15, z); G.add(sockel);
    const mast = new (T().Mesh)(new (T().CylinderGeometry)(0.14, 0.2, 14.6, 10), M("#8A94A3", { metall: 0.6, rau: 0.4 })); mast.position.set(x, 7.3, z); G.add(mast);
    L(G, "<b>Takt · vier Geschwindigkeiten</b>", x, 15.6, z, { k: "zeit.achse", lod: 2, cls: "t pill" });
    Object.entries(TAKT).forEach(([key, d]) => {
      const id = `zeit.v.${key}`, sp = speed(key), g = new (T().Group)();
      const ring = new (T().Mesh)(new (T().TorusGeometry)(d.r, 0.08, 8, 64), M("#C9D2DE", { metall: 0.55, rau: 0.3, leucht: farbe("zw-gold"), leuchtStaerke: 0.12 })); ring.rotation.x = Math.PI / 2; ring.position.set(x, d.y, z); g.add(ring);
      // Totzeit : arc gris (nicht gemessen) — sa longueur suit la Wartezeit du concept (Minuten → Wochen)
      const tot = new (T().Mesh)(new (T().TorusGeometry)(d.r, 0.2, 8, 32, (d.grad * Math.PI) / 180), M("z-nm", { deckkraft: 0.6 })); tot.rotation.x = Math.PI / 2; tot.position.set(x, d.y, z); tot.rotation.z = Math.PI * 0.62; g.add(tot);
      const speiche = box(d.r, 0.05, 0.05, "#5B6676"); speiche.position.set(x - d.r / 2, d.y, z); g.add(speiche);
      const licht = Z.kugel(x + d.r, d.y, z, 0.17, "zw-gold", { leuchtStaerke: 2.2 }); g.add(licht);
      const setz = (t) => { const a = t * d.tempo * Math.PI * 2; licht.position.set(x + Math.cos(a) * d.r, d.y, z + Math.sin(a) * d.r); };
      setz(0.2); if (!Z.ruhig()) Z.tick((dt, t) => setz(t));
      mk(g, id);
      L(G, `<b>${esc(sp.t)} · ${esc(sp.takt)}</b> <span class="grau">· Totzeit ${esc(sp.warte)}</span>`, x + d.r + 2.6, d.y, z, { k: id, lod: 4, cls: "klein" });
    });
    // la cinquième boucle (lernt jeden Monat) est dessinée par la couche Kern (rk.lernen) : ici seulement bezug().
  }

  // ===== Der Probebahnhof „Und wenn?“ (Ostrand) =====
  const STATION = (s) => ({ x: SX, z: SZ0 + (s.n - 1) * SDZ });
  function probebahnhof() {
    // voie d'essai, du simulateur commun jusqu'au dernier atelier
    const gleis = Z.gleis([[GX, 2.4], [GX, HUB.z]], { farbe: "#C9D2DE" }); G.add(gleis);
    G.add(Z.boden(111.2, 1.2, 7.6, HUB.z + 1.8, "#151B23"));
    L(G, "Und wenn?", SX + 2.6, 10.5, 16, { cls: "gross", lod: 1 });
    // le simulateur commun (Anschluss 4) : coupole de verre ; couronne pointillée = « eine Kopie der Minute », pas programmée
    const a4 = anschluss4(), hub = new (T().Group)();
    const kuppel = new (T().Mesh)(new (T().SphereGeometry)(1.7, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M("#BDEBFF", { deckkraft: 0.28, leucht: "#7FB8D8", leuchtStaerke: 0.35, metall: 0.2, rau: 0.15 })); kuppel.position.set(HUB.x, 0.1, HUB.z); hub.add(kuppel);
    const sockelK = kanten(new (T().CylinderGeometry)(1.72, 1.72, 0.25, 28, 1, true), "#C9D2DE", { deckkraft: 0.8 }); sockelK.position.set(HUB.x, 0.2, HUB.z); hub.add(sockelK);
    { const pk = []; for (let i = 0; i < 5; i += 1) { const h = 0.2 + (i % 3) * 0.18; pk.push([HUB.x - 0.7 + (i % 3) * 0.7, 0.15 + h / 2, HUB.z - 0.4 + Math.floor(i / 3) * 0.8, h]); } hub.add(inst(new (T().BoxGeometry)(0.36, 1, 0.36), M("#DDE6F2", { deckkraft: 0.45, leucht: "#AFC3DD", leuchtStaerke: 0.4 }), pk)); }
    const krone = []; for (let i = 0; i <= 48; i += 1) { const a = (i / 48) * Math.PI * 2; krone.push(Z.V(HUB.x + Math.cos(a) * 2.3, 2.15, HUB.z + Math.sin(a) * 2.3)); }
    hub.add(linie(krone, a4 === "an" ? "zw-gold" : "#C9D2DE", { gestrichelt: a4 !== "an", deckkraft: 0.95 }));
    mk(hub, "uw.kopie");
    L(G, `<b>Ein Simulator · Anschluss 4</b><br><span class="${a4 === "an" ? "ok" : "grau"}">${a4 === "an" ? "eine Kopie" : "gleiche Kopie: noch nicht programmiert"}</span>`, HUB.x - 3.4, 1.0, HUB.z - 2.4, { k: "uw.kopie", lod: 4, cls: "t" });
    // la geste « Und wenn? » sur chaque bande de module : panneau au départ de la voie
    const geste = new (T().Group)(); geste.add(Z.mast(GX - 1.0, 1.3, 1.6, "#8A94A3"));
    const tafel = box(0.9, 0.5, 0.08, "zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.7 }); tafel.position.set(GX - 1.0, 1.75, 1.3); geste.add(tafel);
    mk(geste, "uw.geste");
    L(G, "Geste „Und wenn?“", GX + 2.0, 1.0, 1.3, { k: "uw.geste", lod: 5, cls: "klein" });

    const MINI_GEO = new (T().BoxGeometry)(0.36, 1, 0.36), MINI_MAT = M("#DDE6F2", { deckkraft: 0.5, leucht: "#AFC3DD", leuchtStaerke: 0.5 });
    SIM.forEach((s) => {
      const { x, z } = STATION(s), id = `uw.${s.n}`, gr = new (T().Group)();
      const [zst] = BAND[s.band];
      const steig = box(3.6, 0.28, 2.6, "#323B49"); steig.position.set(x, 0.14, z); gr.add(steig);
      const kante = box(0.08, 0.05, 2.6, "zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.7 }); kante.position.set(x - 1.8, 0.3, z); gr.add(kante);
      // pavillon de verre (simulation) ; à l'intérieur, une petite ville-maquette transparente
      const glas = Z.haus(x + 0.2, z, 2.6, 1.8, 1.7, { farbe: s.farbe, glas: true, deckkraft: 0.32 }); glas.position.y = 0.28; gr.add(glas);
      const rahmenK = kanten(new (T().BoxGeometry)(2.6, 1.7, 1.8), s.farbe, { deckkraft: 0.85 }); rahmenK.position.set(x + 0.2, 0.28 + 0.85, z); gr.add(rahmenK);
      gr.add(inst(MINI_GEO, MINI_MAT, [[-0.7, -0.4, 0.5], [0, 0.35, 0.8], [0.7, -0.3, 0.35], [0.35, 0.45, 0.6]].map(([dx, dz, h]) => [x + 0.2 + dx, 0.28 + h / 2, z + dz, h])));
      // lampe d'état : verbunden (grün) · teilweise (gelb) · isoliert (grau)
      gr.add(Z.mast(x + 1.65, z - 1.05, 2.4, "#8A94A3")); gr.add(Z.kugel(x + 1.65, 2.5, z - 1.05, 0.2, `z-${zst}`, { leuchtStaerke: zst === "nm" ? 0.5 : 1.8 }));
      mk(gr, id);
      // liaison au simulateur commun : pleine si verbunden, pointillée sinon (Anschluss 4)
      const arc = bogen(Z.V(x - 0.4, 2.0, z), Z.V(HUB.x, 1.9, HUB.z), { farbe: s.band === "ja" ? "zw-gold" : s.band === "teil" ? "z-zb" : "z-nm", gestrichelt: s.band !== "ja", hoehe: 1.2 + s.n * 0.35, deckkraft: s.band === "ja" ? 0.75 : 0.85 });
      mk(arc, id);
      L(G, `${s.n} · ${esc(s.kurz)} <span style="color:${zst === "ok" ? "#3DDC97" : zst === "zb" ? "#FFB547" : "#8A94A3"}">●</span>`, x + 2.2, 1.0, z, { k: id, lod: 4, cls: "klein" });
    });
  }

  // ===== Geisterstädte : au clic d'un simulateur, des bâtiments fantômes au-dessus des vrais éléments touchés =====
  function geisterstaedte() {
    SIM.forEach((s) => {
      const id = `uw.${s.n}`, g = new (T().Group)(), labels = [], { x, z } = STATION(s);
      g.visible = false;
      const ziele = s.beruehrt.map((k) => [k, Z.wo(k)]).filter(([, p]) => p);
      const kGeo = new (T().BoxGeometry)(3.0, 2.4, 3.0), kEdge = new (T().EdgesGeometry)(kGeo);
      const fill = M("zw-gold", { deckkraft: 0.1, leucht: farbe("zw-gold"), leuchtStaerke: 0.6 });
      const pk = [], rahmen = [], boegen = [];
      ziele.forEach(([k, p]) => {
        const cy = Math.max(1.2, p.y) + 1.8; pk.push([p.x, cy, p.z]);
        const e = kEdge.attributes.position.array; for (let i = 0; i < e.length; i += 6) rahmen.push([Z.V(e[i] + p.x, e[i + 1] + cy, e[i + 2] + p.z), Z.V(e[i + 3] + p.x, e[i + 4] + cy, e[i + 5] + p.z)]);
        const a0 = Z.V(x - 0.4, 2.2, z), b0 = Z.V(p.x, cy + 1.2, p.z), mid = a0.clone().add(b0).multiplyScalar(0.5); mid.y = Math.max(a0.y, b0.y) + 3;
        const kp = new (T().QuadraticBezierCurve3)(a0, mid, b0).getPoints(30); for (let i = 1; i < kp.length; i += 1) boegen.push([kp[i - 1], kp[i]]);
      });
      if (pk.length) { g.add(inst(kGeo, fill, pk)); g.add(segmente(rahmen, "#FFF4D6", { gestrichelt: true, deckkraft: 0.95, strich: 0.35, luecke: 0.25 })); g.add(segmente(boegen, "#FFF4D6", { gestrichelt: true, deckkraft: 0.55 })); }
      Z.kennung(g, id); G.add(g);
      const l1 = Z.label(`<b>Geisterstadt · ${esc(s.kurz)}</b><br><span class="klein">${ziele.length} Elemente berührt · nichts wird neu gerechnet</span>`, x - 1.0, 4.6, z, { k: id, lod: 2, cls: "t pill" });
      l1.visible = false; G.add(l1); labels.push(l1);
      GEIST.set(id, { g, labels });
    });
  }
  // position réelle d'un objet 3D (le ruban est à z −7, l'ancre du plan à −5,8)
  function OBJPOS(id) { const l = Z.OBJ.get(id); if (!l || !l.length) return Z.wo(id); const bb = new (T().Box3)().setFromObject(l[0]); return bb.isEmpty() ? Z.wo(id) : bb.getCenter(new (T().Vector3)()); }
  function geistSetzen(sel) {
    for (const [id, v] of GEIST) { const an = id === sel; v.g.visible = an; v.labels.forEach((l) => { l.visible = an; }); }
  }
  function syncHook() {
    const sync = () => setTimeout(() => geistSetzen(S && /^uw\.\d$/.test(S.sel || "") ? S.sel : null), 0);
    document.addEventListener("click", (e) => {
      const chip = e.target && e.target.closest && e.target.closest(".zw-chip[data-k]");
      sync();
      // un objet du ciel, ouvert depuis une puce : la caméra vise le point du sol derrière lui, pour qu'il soit au centre
      if (chip) setTimeout(() => { const id = S && S.sel; if (!id || !IDS.has(id)) return; const p = OBJPOS(id); if (p && p.y > 8 && S.modus === "3d") Z.zoom(Math.max(3, S.stufe || 3), Z.V(p.x, 0, p.z - p.y * 1.04)); }, 0);
    }, true);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") sync(); }, true);
    Z.tick(() => { const w = S && /^uw\.\d$/.test(S.sel || "") ? S.sel : null; for (const [id, v] of GEIST) if (v.g.visible !== (id === w)) { geistSetzen(w); break; } });
  }

  // ---------- info ----------
  const RB_SATZ = "In der Übungswelt nicht nachgespielt: der Zug zeigt den Weg, nicht die Zahl.";
  function infoAlt(id, ctx) {
    A = ctx.A;
    if (!IDS.has(id)) return null;
    let m;
    const welt = A.welt();
    if (id === "zeit.band") return { name: "Das Zeitband", art: "Zeit-Dimension", gruppe: "Zeit", zustand: "ok", zustandText: "programmiert", satz: "Das Zeitband über der Stadt ordnet alles, was der Zwilling über die Zeit weiß: was war (Rückblick), was jetzt ist, was kommt (28 Tage, Vorschau bis 365 Tage) — und über welches Fenster jede Zahl rechnet.", fakten: [["Zurück", `bis ${C.zurueck} Wochen (Server: ${C.historie} Wochen)`], ["Voraus", `${C.vor} Wochen im Zeitregler · Vorschau bis ${C.horizont} Tage`], ["Jetzt", welt.stand]], datei: "src/modules/zwillingRegler/q6/zeitraum.js", funktion: "versatz · fensterFrei · spanne" };
    if (id === "zeit.historie") return { name: "Historie · 12 Wochen", art: "Zeitband · Vergangenheit", gruppe: "Zeit", zustand: "nm", zustandText: "nicht gelesen", satz: "Die letzten 12 Wochen speisen das Soll vom Rang 5 „Historie“: der Median der 4 besten Wochen — unter 4 Wochen Verlauf gibt es kein solches Soll.", fakten: [["Soll Rang 5", "Median der 4 besten von 12 Wochen"], ["Übungswelt", "kein Verlauf · nicht gelesen"], ["Grenze des Servers", `${C.historie} Wochen`]], schluessel: "n3:q2_reste_1213", datei: "src/modules/zwillingRegler/q2rest/schwellenVorschlag.js", funktion: "Soll-Vorschlag (4 beste von 12 Wochen) · q6/zeitraum.js#HISTORIE_WOCHEN" };
    if (id === "zeit.rueckblick") return { name: "Rückblick · 4 Wochen", art: "Zeitband · nachgespielt", gruppe: "Zeit", zustand: "zb", zustandText: "teilweise", satz: "Die letzten 4 geschlossenen Wochen werden mit den echten Fällen noch einmal abgespielt, um eine Einstellung zu testen oder eine Schwelle vorzuschlagen — auf der Kette als 4 Geisterzüge.", fakten: [["Wochen", "KW 47 · KW 48 · KW 49 · KW 50"], ["Wer spielt nach", "Einstellung testen · Frist-Probe · Woche nachspielen · Schwellen-Vorschläge"], ["Übungswelt", "nicht nachgespielt"]], register: ["Z-REG-03", "Z-ABL-08"], schluessel: "zwilling:rejeu_reglage_1203", datei: "src/modules/tagesbericht/rejeuReglage.js", funktion: "rejeuVergleich · rejeuPlan (+ q2/wocheNachspielen.js#wocheSchritte)" };
    if ((m = wo(id))) {
      const datum = `${m.von}–${m.bis}`;
      if (m.art === "rb") return { name: `${m.kw} · nachgespielt`, art: "Woche im Rückblick", gruppe: "Rückblick", zustand: "nm", zustandText: "nicht gelesen", satz: `${m.kw} (${datum}) ist eine der 4 Wochen, die „Einstellung testen“ mit den echten Fällen noch einmal abspielt${m.id === "kw50" ? "; zugleich die „Vorwoche“ des Zeitreglers" : ""}. ${RB_SATZ}`, fakten: [["Zeitraum", datum], ["Fälle", "nicht gelesen (Übungswelt)"], ["Geisterzug", `zeit.geist.${m.id}`]], register: m.id === "kw50" ? ["Z-LEI-01", "Z-LEI-09"] : m.id === "kw49" ? ["Z-KET-08", "Z-LEI-09"] : [], datei: "src/modules/tagesbericht/rejeuReglage.js", funktion: "rejeuPlanSchritte (Woche für Woche)" };
      if (m.art === "jetzt") return { name: `Diese Woche · ${m.kw}`, art: "Zeitband · Gegenwart", gruppe: "Zeit", zustand: "ok", zustandText: "jetzt", satz: `Diese Woche (${welt.kw}, ${welt.von}–${welt.bis}) zählt nur die Tage bis gestern; am Montagmorgen ist darum noch nichts „verloren“.`, fakten: [["Woche", `${welt.kw} · ${welt.von}–${welt.bis}`], ["Stand", welt.stand], ["Regel", "nur geschlossene Tage (Hotfix 14.12)"]], register: ["Z-MON-01", "Z-MON-02", "Z-MON-04"], schluessel: "hotfix:anzeige_1214", datei: "src/modules/zwillingRegler/leitstand/ausnahmen.js", funktion: "zeitraumFenster(\"woche\")" };
      const reg = m.id === "kw52" ? ["Z-ABD-01", "Z-ABD-02", "Z-ABD-03", "Z-ABD-04", "Z-VO2-01", "Z-VO2-02", "Z-KRA-01", "Z-MAB-01", "Z-NBS-01"] : m.id === "kw53" ? ["Z-MAB-08", "Z-DST-01"] : [];
      return { name: `${m.kw} · Vorausblick`, art: "Woche der nächsten 28 Tage", gruppe: "Nächste 28 Tage", zustand: "zb", zustandText: "geschätzt", satz: `${m.kw} (${datum}) ist eine der 4 nächsten Wochen des Vorausblicks: Bedarf gegen Kapazität je Funktion, aus Plan und Bestätigungen geschätzt — darum durchsichtig.`, fakten: [["Zeitraum", datum], ["Rechnet", "Abdeckung je KW · Bedingungen auf 28 Tage · Machbarkeit · Kraftstoff"], ["Stand", m.id === "kw52" ? "Register 1215 (siehe unten)" : "nicht gelesen"]], register: reg, datei: "src/modules/zwillingRegler/etape6/vorausblick.js", funktion: "abdeckung4Wochen (+ lib/bedarfsprognose.js#bedarfsprognose)" };
    }
    if (id === "zeit.jetzt") return { name: "Jetzt", art: "Zeitband · Gegenwart", gruppe: "Zeit", zustand: "ok", zustandText: welt.stand, satz: `Die goldene Säule ist der Moment, in dem die Übungswelt gemessen wurde (${welt.stand}); links davon ist alles gemessen oder nachgespielt, rechts davon nur geplant oder geschätzt.`, fakten: [["Übungswelt", welt.stand], ["Register 1215", periode("Z-MON-01")], ["Netz-Motor", "alle 15 Minuten ein Durchgang"]], register: ["Z-KET-09"], datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "frische(stand, jetzt)" };
    if (id === "zeit.frische") return { name: "Frische · veraltet ab 24 Std.", art: "Uhr der Messung", gruppe: "Zeit", zustand: "ok", zustandText: "frisch", satz: `Jede Zahl trägt ihre Lesezeit: ist die Messung älter als ${C.frisch} Std., wird sie gelb „veraltet“ — die Grenze ist eine Frist im Regler, kein fester Wert.`, fakten: [["Grenze", `${C.frisch} Std. (Frist „veraltet · Messung“)`], ["Übungswelt", `gelesen ${welt.stand} · frisch`], ["Einstellbar", "Regler › Fristen"]], schluessel: "zwilling:fristen_wirken_1213", datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "frische · FRISCH_STUNDEN = 24 (q1FristWirkt „veraltet“)" };
    if (id === "zeit.28") return { name: "Nächste 28 Tage", art: "Zeitband · Vorausblick", gruppe: "Zeit", zustand: "zb", zustandText: "geschätzt", satz: "Die nächsten 28 Tage sind der Horizont des Vorausblicks und der 8 Bedingungen: was dort fehlt, hält künftige Stunden fest, bevor sie verloren gehen — alles geschätzt, darum durchsichtig.", fakten: [["Wochen", "KW 52 · KW 53 · KW 1 · KW 2"], ["Bedingungen", "heute + 1 bis heute + 28 Tage"], ["Prognose gegen Ist", "7 bis 28 Tage vorher aufgeschrieben"]], register: ["Z-ABD-01", "Z-VO2-01", "Z-BED-01"], schluessel: "zwilling:ablauf_kontrolle_1213", datei: "src/modules/zwillingRegler/etape6/vorausblick.js", funktion: "abdeckung4Wochen · q2rest/prognoseIst.js (VORLAUF 7–28)" };
    if (id === "zeit.vorschau") return { name: "Vorschau bis 365 Tage", art: "Zeitband · Vorschau", gruppe: "Zeit", zustand: "zb", zustandText: "geschätzt", satz: `Die Vorschau sieht bis ${C.horizont} Tage voraus, was abläuft — Nachweise, TÜV, Führerscheine, Material — und meldet es 30 Tage vorher; je weiter, desto blasser.`, fakten: [["Horizont", `1 bis ${C.horizont} Tage (in den Stammdaten einstellbar)`], ["Vorlauf", "Nachweis: 30 Tage vorher melden"], ["Übungswelt", "nicht gelesen"]], schluessel: "n3:q2_reste_1213", datei: "src/lib/vorschauAblauf.js", funktion: "ablaufVorschau · vorschauHorizont (VORSCHAU_HORIZONT_MAX = 365)" };
    if (id === "zeit.monat") return { name: "Monatsabschluss", art: "Zeitband · Monat (Lohn)", gruppe: "Zeit", zustand: "nm", zustandText: "Lohn · ohne Link", lohn: true, satz: "Am Monatsende schließt die Lohnbuchhaltung den Monat: der Zwilling sagt nur vorher, was den Abschluss blockieren wird — er rechnet nie Lohn, darum grau und ohne Link.", fakten: [["Monate", "Ende November · Ende Dezember"], ["Zwilling", "Abschluss-Hindernisse (nur Hinweis)"]], datei: "src/modules/abschluss/components/MonatsAbschluss.jsx", funktion: "MonatsAbschluss · q2/abschlussHindernisse.js#abschlussHindernisse" };
    if (id === "zeit.regler") return { name: "Zeitregler des Leitstands", art: "Regler · Zeitraum", gruppe: "Zeitregler", zustand: A.korrektur(14).fertig ? "ok" : "zb", zustandText: A.korrektur(14).fertig ? "programmiert" : "Korrektur 14 offen", satz: `Mit dem Zeitregler wählt der Leitstand Vorwoche, diese Woche oder nächste Woche (frei: ${C.zurueck} Wochen zurück, ${C.vor} voraus); wechselt man während der Rechnung, darf keine späte Antwort der alten Woche erscheinen.`, fakten: [["Stellungen", "Vorwoche · Diese Woche · Nächste Woche"], ["Frei", `w:−${C.zurueck} bis w:+${C.vor}`], ["Wochenwechsel", A.korrektur(14).text || "korrigiert"]], register: ["Z-ROB-14"], schluessel: "zwilling:q6_konzept_1213", datei: "src/modules/zwillingRegler/q6/zeitraum.js", funktion: "versatz · fensterFrei (Zeitregler.jsx)" };
    if ((m = /^zeit\.(vorwoche|woche|naechste)$/.exec(id))) {
      const z = ZEITRAEUME.find((r) => r[0] === m[1]);
      const ext = { vorwoche: { reg: ["Z-LEI-01", "Z-LEI-09"], f: [["Woche", "KW 50 · 07.–13.12."], ["Dazu", "Übung mit der Vorwoche · Woche nachspielen"]] }, woche: { reg: ["Z-MON-01", "Z-MON-02"], f: [["Woche", `${welt.kw} · ${welt.von}–${welt.bis}`], ["Regel", "nur Tage bis gestern"]] }, naechste: { reg: ["Z-ABD-01", "Z-MAB-01"], f: [["Woche", "KW 52 · 21.–27.12."], ["Regel", "geplant und bestätigt — nichts ist fällig"]] } }[m[1]];
      return { name: `Zeitregler · ${z[1]}`, art: "Stellung des Zeitreglers", gruppe: "Zeitregler", zustand: m[1] === "woche" ? "ok" : m[1] === "naechste" ? "zb" : "nm", zustandText: m[1] === "woche" ? "eingestellt" : m[1] === "naechste" ? "Vorschau" : "nachgespielt", satz: `Stellung „${z[1]}“ des Zeitreglers im Leitstand: ${z[2]}`, fakten: ext.f, register: ext.reg, datei: "src/modules/zwillingRegler/leitstand/ausnahmen.js", funktion: `ZEITRAEUME · zeitraumFenster("${m[1]}")` };
    }
    if ((m = /^zeit\.f\.([a-z]+)$/.exec(id))) {
      const f = FENSTER.find((x) => x.id === m[1]); if (!f) return null; const k = f.korr ? A.korrektur(f.korr) : null;
      return { name: `Zeitfenster · ${f.t}`, art: "Zeitfenster einer Zahl", gruppe: "Zeitfenster", zustand: k && !k.fertig ? "zb" : "ok", zustandText: k ? korr(f.korr) : "ein Fenster", satz: f.satz, fakten: [["Fenster", periode(f.reg[0])], ["Bildschirm", f.schirm], ...(k ? [["Korrektur", `${k.n} · ${k.stand}`]] : [])], register: f.reg, datei: "docs/planspiel-1215/zahlen-register.json", funktion: `periode der Zeilen ${f.reg[0]} …` };
    }
    if ((m = /^zeit\.geist\.(kw\d+)$/.exec(id))) {
      const w = WOCHEN.find((x) => x.id === m[1]);
      return { name: `Geisterzug · ${w.kw}`, art: "Rückblick (durchsichtig)", gruppe: "Rückblick", zustand: "nm", zustandText: "nicht gelesen", satz: `Geisterzug der ${w.kw} (${w.von}–${w.bis}): er fährt die Kette der Stunde mit den Fällen dieser Woche noch einmal ab, um zu zeigen, was ein anderer Wert geändert hätte. ${RB_SATZ}`, fakten: [["Woche", `${w.kw} · ${w.von}–${w.bis}`], ["Fährt über", "Bahnhof 1 → 7"], ["Ergebnis", "nicht gelesen"]], register: [], schluessel: "zwilling:rejeu_global_1204", datei: "src/modules/tagesbericht/rejeuReglage.js", funktion: "rejeuPlanSchritte · rejeuHistorieSchritte" };
    }
    if ((m = /^zeit\.v\.([a-z]+)$/.exec(id))) {
      const sp = speed(m[1]), d = TAKT[m[1]];
      const satzV = { schicht: `Die schnellste Schleife regelt eine Schicht Stunde um Stunde (Totzeit: ${sp.warte}): Ersatz, Nachfassen, Fahrzeug, Fahrgemeinschaft.`, profil: `Jedes Profil regelt sein Glied oder seine Bedingung Tag für Tag (Totzeit: ${sp.warte}) — „Mein Regelkreis“ mit seinen Aktionen.`, projekt: `Jede Baustelle wird Woche für Woche geregelt (Totzeit: ${sp.warte}): ihre Kette, ihre LV-Hülle, der Nachweis zur rechten Zeit.`, unternehmen: `Das Unternehmen regelt den Gesamt-Soll Monat für Monat (Totzeit: ${sp.warte}); weil die Glieder 6 und 7 nicht gemessen werden, ist dieser Takt noch nicht berechenbar.` }[m[1]];
      return { name: `${sp.t} · ${sp.takt}`, art: "Geschwindigkeit der Regelung", gruppe: "Vier Geschwindigkeiten", zustand: "zb", zustandText: "teilweise", satz: satzV, fakten: [["Takt", sp.takt], ["Totzeit", `${sp.warte} · nicht gemessen`], ["Hebel", sp.hebel], ["Zoom-Stufe", String(d.zoom)]], datei: d.datei, funktion: d.funktion };
    }
    if (id === "uw.kopie") { const a4 = anschluss4(); return { name: "Ein Simulator · Anschluss 4", art: "gemeinsamer Simulator", gruppe: "Und wenn?", zustand: a4 === "an" ? "ok" : "zb", zustandText: a4 === "an" ? "programmiert" : "teilweise", satz: "Der gemeinsame Simulator rechnet Ausfälle, Fahrgemeinschaft und neue Baustellen auf einer Kopie des Plans; dass alle sieben Simulatoren auf derselben Kopie der Minute rechnen, ist Konzept und noch nicht programmiert (gestrichelte Krone).", fakten: [["Verbunden", `${SIM.filter((s) => s.band === "ja").length} von 7`], ["Teilweise", `${SIM.filter((s) => s.band === "teil").length} von 7`], ["Isoliert", `${SIM.filter((s) => s.band === "iso").length} von 7`], ["Anschluss 4 (Konzept)", a4 === "an" ? "programmiert" : "nicht programmiert"], ["Nie", "kein Machbarkeits-Motor · keine Frage „Auftrag annehmen?“"]], schluessel: "zwilling:q6_konzept_1213", datei: "src/modules/zwillingRegler/leitstand/simulator.js", funktion: "simKopie · simulierenGemeinsam · simulierenQ6 (q6/simAbsicht.js#gemeinsamerSimulator)" }; }
    if (id === "uw.geste") return { name: "Geste „Und wenn?“", art: "Geste auf jedem Modul-Band", gruppe: "Und wenn?", zustand: "ok", zustandText: "programmiert", satz: "Auf dem Zwilling-Band jedes Moduls öffnet „Und wenn?“ den passenden Simulator direkt im Modul — gerechnet wird dort, die Stadt zeigt nur, was er berührt.", fakten: [["Wo", "Zwilling-Band · Was wäre wenn?"], ["Je Ansicht", "wasWaereJeAnsicht.js"]], schluessel: "zwilling:was_waere_ueberall_1213", datei: "src/modules/zwillingRegler/etape5/WasWaerePanel.jsx", funktion: "WasWaerePanel · wasWaereRechnen" };
    if ((m = /^uw\.(\d)$/.exec(id))) {
      const s = SIM[+m[1] - 1]; if (!s) return null; const [zst, txt] = BAND[s.band];
      return { name: `Und wenn? · ${s.name}`, art: `Simulator ${s.n} von 7 (${s.code})`, gruppe: "Und wenn?", zustand: zst, zustandText: txt, satz: s.satz, fakten: [...s.fakten, ["Geisterstadt", `${s.beruehrt.filter((k) => Z.wo(k)).length} berührte Elemente · nichts wird neu gerechnet`]], register: s.reg || [], datei: MOTOR[id] ? MOTOR[id].datei : "", funktion: MOTOR[id] ? MOTOR[id].funktion : "" };
    }
    return null;
  }
  // datei/funktion des simulateurs (copie de motor-zeit.json pour info())
  const MOTOR = {
    "uw.1": { datei: "src/lib/planung/wochenLots.js", funktion: "wasWaereWenn · ersatzVorschlag · variantenVergleich · fairness" },
    "uw.2": { datei: "src/modules/zwillingRegler/leitstand/simulator.js", funktion: "simulieren · simulierenQ6 · simulierenGemischt · vergleichen" },
    "uw.3": { datei: "src/modules/ketten/components/ErsatzSimulation.jsx", funktion: "ErsatzSimulation (Konflikte des Ersatzes) · lib/ketten/planErsatz.js" },
    "uw.4": { datei: "src/modules/fahrgemeinschaft/szenarien.js", funktion: "szenarienFuer · szenarioFakten" },
    "uw.5": { datei: "src/modules/tagesbericht/rejeuReglage.js", funktion: "rejeuVergleich · rejeuPlan (+ simulator.js#einstellungZeilen)" },
    "uw.6": { datei: "src/modules/tagesbericht/wasWaere.js", funktion: "ausfallSzenario · ereignisSzenario · mehrSzenario" },
    "uw.7": { datei: "src/modules/zwillingRegler/leitstand/uebungswelt.js", funktion: "uebungswelt · uebungsPorten · alsUebung (Modus „training“)" },
  };

  // ---------- bezug ----------
  const GEIST_IDS = ["zeit.geist.kw47", "zeit.geist.kw48", "zeit.geist.kw49", "zeit.geist.kw50"];
  const RB_IDS = ["zeit.kw47", "zeit.kw48", "zeit.kw49", "zeit.kw50"];
  const VOR_IDS = ["zeit.kw52", "zeit.kw53", "zeit.kw01", "zeit.kw02"];
  const KETTE = ["g1", "g2", "g3", "g4", "g5", "g6", "g7"];
  function bezugRoh(id) {
    let m;
    const SICHT = {
      "sicht.leitstand": ["zeit.regler", "zeit.vorwoche", "zeit.woche", "zeit.naechste", "zeit.frische", "zeit.jetzt", "zeit.f.lage", "zeit.f.montag"],
      "sicht.mein": ["zeit.v.profil", "zeit.f.team"],
      "sicht.regler": ["uw.kopie", ...SIM.map((s) => `uw.${s.n}`), "rk.lernen", "zeit.rueckblick", "zeit.f.kette", "zeit.f.abl"],
      "plan.stunde": ["zeit.band", "zeit.jetzt", "zeit.kw51", ...RB_IDS, ...GEIST_IDS, "zeit.v.schicht", "zeit.v.unternehmen", "rk.lernen"],
      "plan.organisation": ["zeit.v.profil", "zeit.v.projekt", "uw.6"],
      "plan.dinge": ["zeit.vorschau", "zeit.28", "uw.4"],
      "rk.lernen": ["zeit.v.unternehmen", "zeit.rueckblick", "zeit.historie"],
      "org.sim": ["uw.kopie", ...SIM.map((s) => `uw.${s.n}`)],
      "rk.ziel": ["rk.lernen", "zeit.historie"],
      "bed.gleis": ["zeit.28"],
    };
    if (SICHT[id]) return SICHT[id];
    if (id === "zeit.band") return ["zeit.historie", "zeit.rueckblick", "zeit.kw51", "zeit.jetzt", "zeit.28", "zeit.vorschau", "zeit.monat", "zeit.regler", "zeit.frische"];
    if (id === "zeit.historie") return ["zeit.band", "rk.ziel", "zeit.rueckblick", "zeit.f.wirkung", "zeit.f.machbarkeit"];
    if (id === "zeit.rueckblick") return [...RB_IDS, ...GEIST_IDS, "uw.5", "zeit.vorwoche", "zeit.f.abl", "rk.lernen"];
    if (RB_IDS.includes(id)) { const k = id.slice(5); return ["zeit.rueckblick", `zeit.geist.${k}`, "uw.5", ...(k === "kw50" ? ["zeit.vorwoche", "zeit.f.lage", "uw.7"] : []), ...KETTE]; }
    if (id === "zeit.kw51") return ["zeit.jetzt", "zeit.woche", "zeit.frische", "zeit.f.montag", "zeit.f.team", ...KETTE];
    if (VOR_IDS.includes(id)) return ["zeit.28", "bed.gleis", "zeit.naechste", ...(id === "zeit.kw52" ? ["zeit.f.voraus", "uw.2"] : []), ...(id === "zeit.kw53" ? ["zeit.f.ruhezeit", "zeit.monat"] : []), "g2", "g3"];
    if (id === "zeit.jetzt") return ["zeit.kw51", "zeit.frische", "zeit.woche", "zw.tuerme"];
    if (id === "zeit.frische") return ["zeit.jetzt", ...[1, 2, 3, 4, 5].map((n) => `g${n}.frische`), "rk.vergleich"];
    if (id === "zeit.28") return [...VOR_IDS, "bed.gleis", "zeit.naechste", "zeit.f.voraus", "bed.person_regel", "bed.einweisung", "bed.fahrzeug", "bed.fahrt", "bed.unterkunft", "bed.material", "bed.kraftstoff", "bed.system"];
    if (id === "zeit.vorschau") return ["zeit.28", "bed.person_regel", "bed.fahrzeug", "bed.material", "kette.erneuerung_nachweis", "kette.erneuerung_tuev", "kette.erneuerung_fuehrerschein", "kette.erneuerung_material", "prof.verwaltung", "prof.fuhrpark", "abl.nachweis_ablauf"];
    if (id === "zeit.monat") return ["g6", "prof.lohn", "zeit.v.unternehmen", "abl.monatsabschluss_lohn"];
    if (id === "zeit.regler") return ["zeit.vorwoche", "zeit.woche", "zeit.naechste", "sicht.leitstand", "rk.vergleich"];
    if ((m = /^zeit\.(vorwoche|woche|naechste)$/.exec(id))) return ["zeit.regler", ...({ vorwoche: ["zeit.kw50", "zeit.geist.kw50", "uw.7", "zeit.f.lage"], woche: ["zeit.kw51", "zeit.jetzt", "zeit.f.montag"], naechste: ["zeit.kw52", "zeit.28", "zeit.f.voraus"] }[m[1]]), ...KETTE.slice(0, 5)];
    if ((m = /^zeit\.f\.([a-z]+)$/.exec(id))) return ({
      kette: [...KETTE, "rk.ziel", "zeit.kw49", "zeit.kw50", "zeit.f.lage"], lage: ["rk.vergleich", "zeit.kw50", "zeit.f.kette", "zeit.vorwoche", "g4", "g7"], abl: ["zeit.rueckblick", ...RB_IDS, "uw.5", "abl.ln_anforderung", "abl.wochenplan_bestaetigung"],
      wirkung: ["g4", "g5", "zeit.historie"], team: ["prof.mitarbeiter", "zeit.kw51", "zeit.kw50"], montag: ["g1", "g2", "g3", "luecke.g3", "zeit.kw51", "zeit.woche"],
      voraus: ["zeit.kw52", "zeit.28", "uw.2", "bed.unterkunft", "bed.material", "bed.kraftstoff"], machbarkeit: ["bed.unterkunft", "bed.material", "prof.unterkunft", "prof.material", "zeit.historie"], ruhezeit: ["zeit.kw53", "bed.person_regel", "g2", "prof.einsatzleiter"],
    }[m[1]] || []);
    if ((m = /^zeit\.geist\.(kw\d+)$/.exec(id))) return [`zeit.${m[1]}`, "zeit.rueckblick", "uw.5", ...KETTE];
    if ((m = /^zeit\.v\.([a-z]+)$/.exec(id))) return ({ schicht: ["zeit.v.profil", "uw.3", "kette.abwesenheit", "g3", "bs.A", "bs.B", "bs.C"], profil: ["zeit.v.schicht", "zeit.v.projekt", "sicht.mein", ...Object.keys((A.stadt() && A.stadt().profile) || {}).map((p) => `prof.${p}`)], projekt: ["zeit.v.profil", "zeit.v.unternehmen", "bs.A", "bs.B", "bs.C", "lv"], unternehmen: ["zeit.v.projekt", "rk.lernen", "rk.ziel", "prof.chefin", "zeit.monat", "g7"] }[m[1]] || []);
    if (id === "uw.kopie") return [...SIM.map((s) => `uw.${s.n}`), "org.sim", "uw.geste", "zw.tuerme"];
    if (id === "uw.geste") return ["uw.kopie", "uw.1", "uw.6", ...SIM[0].module, ...SIM[5].module, ...SIM[3].module];
    if ((m = /^uw\.(\d)$/.exec(id))) { const s = SIM[+m[1] - 1]; return s ? ["uw.kopie", "org.sim", ...s.beruehrt, ...(s.module || [])] : []; }
    return [];
  }
  function bezugAlt(id, ctx) {
    A = ctx.A;
    if (/^uw\.\d$/.test(id)) geistSetzen(id); else if (!/^sicht\.|^plan\./.test(id)) geistSetzen(null);
    return da(bezugRoh(id));
  }

  // ---------- scénario : Rückblick 4 Wochen ----------
  const RB = (k) => [`zeit.${k}`, `zeit.geist.${k}`, "zeit.rueckblick", ...KETTE];
  Z.szenario({ id: "zeit.rueckblick4", titel: "Rückblick 4 Wochen", schritte: [
    { t: "KW 47", text: "Die erste der vier geschlossenen Wochen (16.–22.11.) wird mit ihren echten Fällen noch einmal abgespielt: ein Geisterzug fährt die Kette ab. In der Übungswelt nicht nachgespielt — der Zug zeigt den Weg, nicht die Zahl.", licht: RB("kw47"), effekte: [{ art: "stunden", von: "zeit.kw47", nach: "g1" }] },
    { t: "KW 48", text: "Zweite Woche (23.–29.11.): derselbe Weg, andere Fälle. Nichts in der Stadt wird neu gerechnet.", licht: RB("kw48"), effekte: [{ art: "stunden", von: "zeit.kw48", nach: "g1" }] },
    { t: "KW 49", text: "Dritte Woche (30.11.–06.12.): Ende November schließt die Lohnbuchhaltung den Monat — grau, ohne Link.", licht: [...RB("kw49"), "zeit.monat"], effekte: [{ art: "stunden", von: "zeit.kw49", nach: "g1" }] },
    { t: "KW 50", text: "Vierte Woche (07.–13.12.) = die Vorwoche des Zeitreglers: Übung mit der Vorwoche und „Woche nachspielen“ lesen genau diese Woche.", licht: [...RB("kw50"), "zeit.vorwoche", "zeit.regler", "uw.7"], effekte: [{ art: "stunden", von: "zeit.kw50", nach: "g1" }] },
    { t: "Vergleich", text: "„Einstellung testen“ legt den alten und den neuen Wert einer Stellschraube nebeneinander: vier Geisterzüge, Fall für Fall. Übernommen wird nur nach einem Ja.", licht: ["uw.5", "uw.kopie", "zeit.rueckblick", ...GEIST_IDS, ...RB_IDS, "g3", "g5"], effekte: [{ art: "signal", von: "uw.5" }] },
    { t: "Monat", text: "Die fünfte Schleife vergleicht einmal im Monat Prognose und Ist, korrigiert je Glied mit einem Faktor zwischen 0,5 und 1,5 und schlägt einen neuen Gesamt-Soll vor — die Leitung entscheidet.", licht: ["rk.lernen", "rk.ziel", "prof.chefin", "zeit.v.unternehmen", "zeit.rueckblick"], effekte: [{ art: "karte", von: "rk.lernen", nach: "prof.chefin" }] },
  ] });

  // ==================================================================================================================
  //  V9 (Agent D) — Konzept Kap. 12 (vier Geschwindigkeiten = vier Zooms, Soll-Pfeil, fünfte Schleife, Alarm),
  //  Kap. 15 (drei Blicke + die Einstellung auf einer Seite), Kap. 16 (der Montagmorgen, minutengenau), §F (Zeitpunkt).
  //  Dazu die Leiter der Etappen (Netz 0–8, Audits, Nachhol-Schichten, Planspiel 0–D, „später“) und fünf Szenarien
  //  des Inventars (S-011, S-015, S-017, S-019, S-021). Nichts wird gerechnet: Listen aus dem Code zitiert, Zahlen aus dem
  //  Adapter. Personen gezählt, nie genannt. Lohn grau, ohne Link.
  // ==================================================================================================================
  const TEMPO = ["unternehmen", "projekt", "profil", "schicht"];
  // alte Zoom-Stufen → Geschwindigkeit (Entscheid der Reprise : Stadt = Unternehmen, Baustelle = Projekt, Gebäude = Profil,
  // Zugfahrt und Stunde = Schicht)
  const TEMPO_STUFEN = { unternehmen: [1], projekt: [2], profil: [3], schicht: [4, 5] };
  // was jede Geschwindigkeit in der Stadt zeigt (Kap. 12) und wo ihr Rahmen liegt
  const TEMPO_BILD = {
    unternehmen: { was: "die ganze Stadt", ziel: () => Z.V(50, 0, 30), abstand: 128 },
    projekt: { was: "die Linie einer Baustelle (Baustelle B, erfunden)", ziel: () => Z.V(48, 0, 22), abstand: 70 },
    profil: { was: "ein Gebäude (Einsatzleitung)", ziel: () => Z.wo("prof.einsatzleiter") || Z.V(15, 0, 34.6), abstand: 24 },
    schicht: { was: "ein Zug: die Schicht einer Stunde", ziel: () => Z.wo("bs.B") || Z.V(2.6, 0, 21.9), abstand: 13 },
  };
  // src/modules/zwillingRegler/vertretungVorschlag.js — VERTRETUNG_VORSCHLAG (Vorschlag, erst ein Geste der Leitung setzt ihn)
  const VERTRETUNG = { master: "chefin", chefin: "teamleiter", teamleiter: "einsatzleiter", einsatzleiter: "teamleiter", statistiker: "projektmanager", kraftstoff: "fuhrpark", fuhrpark: "kraftstoff", verwaltung: "qm", lohn: "chefin", material: "fuhrpark", lnb: "projektmanager", projektmanager: "lnb", unterkunft: "fahrgemeinschaft", fahrgemeinschaft: "unterkunft", qm: "verwaltung" };
  const PROFILE = () => Object.keys((A && A.stadt() && A.stadt().profile) || {});
  const infoFremd = (id) => { for (const s of Z.SCHICHTEN) if (s.name !== "zeit" && s.info) { try { const r = s.info(id, { A, S, ZS: Z }); if (r) return r; } catch (e) { /* */ } } return null; };
  const pname = (p) => ((infoFremd(`prof.${p}`) || {}).name || p);
  // Stufe der Selbstständigkeit je Profil : nicht je Profil gespeichert, sondern je Katalogzeile (etape7/stand.js STUFEN,
  // Grenze zwilling_autonomie_grenze) — die Stadt nennt die Startregel, keine erfundene Zahl
  const stufeText = (p) => (p === "lohn" ? "Stufe 1 (Grenze Lohn)" : "Start 1–2, je Zeile");

  // Die Leiter der Etappen (inventar/7-ebenen-phasen.md, Phasen PH-…) : [id, Name, Text, Status, Leiter, Schlüssel, Elemente]
  const PHASEN = [
    ["PH-002", "30.11", "Entscheidungen Q-A…Q-R (Stufen 2/3 offen, Fusion Modelle/Ketten, Q-V)", "OK", "netz", "—", []],
    ["PH-037", "Netz-Etappe 0", "0 Kern (fertig)", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-038", "Netz-Etappe 1", "1 Signal-Register", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-039", "Netz-Etappe 2", "2 Verbindungen validiert", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-040", "Netz-Etappe 3", "3 einheitlicher Katalog", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-041", "Netz-Etappe 4", "4 Register/Routing Server", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-042", "Netz-Etappe 5", "5 Motor (beobachtetes Ende, Relais, Eskalation)", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-043", "Netz-Etappe 6", "6 Steuerung (Versionen, Simulation, Rückweg)", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-044", "Netz-Etappe 7", "7 Leitstand", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-045", "Netz-Etappe 8", "8 Zwilling (Einstellung testen, lernen)", "OK", "netz", "Schlüssel 1201–1208", []],
    ["PH-009", "13.12", "Audits A/B (217 + 180 Punkte) + Gegen-Audits Q1–Q6 + Fixes", "TEIL", "q", "siehe Audits", []],
    ["PH-020", "Audit A", "Kap. 1–8 + Auftrag: 25 FAIT · 130 PARTIEL · 48 MANQUE · 2 HP · 12 EC = 217 ; ‚der Zwilling misst und zeigt mehr, als er regelt‘", "TEIL", "q", "konzept-A-1213.md", []],
    ["PH-021", "Audit B", "Kap. 9–17, Profile, Katalog: 57 FAIT · 87 PARTIEL · 31 MANQUE · 3 HP · 2 EC = 180 ; Prod: alle Schlüssel AN, aber vertretung/fakten/autonomie/frist/soll = 0 Zeilen", "TEIL", "q", "konzept-B-1213.md", []],
    ["PH-051", "Nachhol-Schicht q1Konzept/", "Gegen-Audit Q1 (RegelSchleife, 4 MANQUE)", "OK", "q", "zwilling:q1_konzept_1213", []],
    ["PH-052", "Nachhol-Schicht q2/, q2rest/", "Q2 Kap. 5–6 (Neue Baustelle, Frist-Rejeu, Vergleich)", "OK", "q", "zwilling:q2_konzept_1213, n3:q2_reste_1213, hotfix:neue_baustelle_paar_1215", []],
    ["PH-054", "Nachhol-Schicht q5t7/", "Q5 Lot t7 (vier Geschwindigkeiten, Soll-Kaskade, Monatsschleife)", "OK", "q", "zwilling:q5_t7_1213", []],
    ["PH-056", "Nachhol-Schicht r36/", "Anschlüsse 3 und 6", "OK", "q", "zwilling:raccord_36_1213, ort_im_rang, bilanz_gemessen", []],
    ["PH-058", "Nachhol-Schicht leitstand/", "Korrekturen Audit B (Kap. 11–15)", "OK", "q", "zwilling:leitstand_voll_1213", []],
    ["PH-059", "Nachhol-Schicht leitstandPremium/", "Leitstand premium + Kette oben", "OK", "q", "zwilling:leitstand_premium_1213, leitstand_reste_1214, hotfix:kette_kopf_1215", []],
    ["PH-060", "Nachhol-Schicht kettePremium/, ketteReste1214/", "Kette premium, Reste", "OK", "q", "zwilling:kette_premium_1213, concept:leitstand_kette_reste_1214", []],
    ["PH-061", "Nachhol-Schicht messung/", "‚jedes Ziel gemessen‘ + Manifest 1019 Schalter", "OK", "q", "zwilling:messung_alles_1213", []],
    ["PH-062", "Nachhol-Schicht conceptReste/", "Lots C16 / C-reste", "OK", "q", "zwilling:concept_reste_1213, concept:faden_premium_1214", []],
    ["PH-063", "Nachhol-Schicht verhalten/", "Fix 5 Audit A Pkt 7", "OK", "q", "zwilling:modul_verhalten_1213, concept:verhalten_rest_1214", []],
    ["PH-066", "Nachhol-Schicht grenzenL7/", "Grenzen L7", "OK", "q", "zwilling:grenzen_l7_1213", []],
    ["PH-069", "Nachhol-Schicht eineSeite/, eineSeiteRueckbau/, ablaeufeNeu/, cockpitFuenf/", "Regler auf einer Seite, Netz-Einstellungen", "OK", "q", "zwilling:regler_eine_seite_1213, eine_seite_rueckbau_1213, ablaeufe_neu_1214, cockpit_fuenf_offen_1214", []],
    ["PH-046", "Planspiel 0", "15 Korrekturen + Langsamkeit", "TEIL", "planspiel", "—", ["E-0745"]],
    ["PH-047", "Planspiel A", "Maquette mit der Inhaberin, Validierung Zuordnung Ablauf → Glied (Maquette V2.1 ‚Eisenbahnkarte‘ ; COUVERTURE 24 grün)", "TEIL", "planspiel", "—", ["E-0753", "E-0760", "E-0761"]],
    ["PH-048", "Planspiel B", "Sockel: Schema, Zoom, 3 Pläne, Register Element → Motor, Bänke", "P", "planspiel", "—", ["E-0747", "E-0748", "E-0749", "E-0751", "I-0367"]],
    ["PH-049", "Planspiel C", "Gegenwart, Und wenn, Fähigkeiten, Organe, Module, Profile, Telefon", "P", "planspiel", "—", ["E-0754", "E-0755", "E-0756", "E-0757", "E-0758", "E-0759"]],
    ["PH-050", "Planspiel D", "Vergleich, Hell/Dunkel-Aufnahmen, Validierung, Schlüssel concept:planspiel_1215", "P", "planspiel", "concept:planspiel_1215", []],
    ["PH-070", "später", "Zurückgestellt (P §15): einziger Simulator auf Kopie · eine Hand · einzige Verteiltabelle · Ende ‚ein Zustand‘ · Rückbau · Abweichungen in Std. addiert · Querwirkungen · Sofort-Prognose · neue Erkennung · Optimierung · Empfehlung in freigegebenen Std. · Wirkung jeder Geste gemessen", "P", "spaeter", "—", []],
  ];
  const PH_TEXT = { "E-0745": "Planspiel = Reiter der Zwilling-Steuerung", "E-0747": "3 Pläne eines Graphen: Die Stunde · Die Organisation · Die Dinge", "E-0748": "Umschalter „Netz / Abhängigkeiten“", "E-0749": "Ansicht „Abläufe“ (dasselbe Bild, gefiltert)", "E-0751": "Register „Element → Motor“ und Bänke „nichts fehlt“", "I-0367": "Klick auf ein Element → öffnet den Schirm, wo es lebt (und zurück)", "E-0753": "Geteilte Ressourcen: eine Person einmal pro Tag gezählt (Korrekturen 1–3)", "E-0754": "Telefon 390 / Büro 1440, hell und dunkel, Inter", "E-0755": "5 Fragen auf jedem Punkt: vorgesehen · gemacht · Belege · fehlt · wer", "E-0756": "Lebendes Baustellen-Dossier: Auftrag → Planung → Konstat → LN → Freigabe → Rechnung → Zahlung", "E-0757": "LN-Zustände: Entwurf, zu ergänzen, gesendet, zurück erhalten, unterschrieben, abgelehnt", "E-0758": "3 Lesarten des Postfachs: Zu bearbeiten · Nach Zeitraum · Abdeckung", "E-0759": "Kompass je Rolle: Sakra, LN-Manager, Einsatzleitung, Verwaltung/Fuhrpark, Geschäftsführung", "E-0760": "Nachweis-Paket (friert Baustelle + Zeitraum ein)", "E-0761": "Regeln des lebenden Unternehmens: eine Autorität je Fakt ; Unwissen sichtbar" };
  // flach auf dem Boden, Südost-Ecke außerhalb der Viertel (x 107..127, z 76..), damit nichts den Kern überdeckt
  const LEITER = { netz: { cx: 108, i0: 0, kopf: "Netz 0–8" }, q: { cx: 115.5, i0: 0, kopf: "13.12 · Audits · Nachhol" }, planspiel: { cx: 123, i0: 0, kopf: "Planspiel 0–D" }, spaeter: { cx: 123, i0: 7, kopf: "später" } };
  const LZ0 = 77, LDZ = 0.95, LY = 0.15;
  const phId = (ph) => `zeit.ph.${ph.toLowerCase().replace("-", "")}`;
  const PH_POS = new Map();
  (() => { const n = {}; PHASEN.forEach((p) => { const L = LEITER[p[4]]; const i = (n[p[4]] = (n[p[4]] || 0) + 1) - 1; PH_POS.set(phId(p[0]), { x: L.cx, y: LY, z: LZ0 + (L.i0 + i) * LDZ, i, p }); }); })();

  // Inventar-Ids, die meine Elemente tragen (für den Prüfstand und für die Inhaberin) — nur wo das Element wirklich da ist
  const INV = {
    "zeit.jetzt": ["E-0774 Zeitfenster Jetzt (Minute: Netz-Motor, Fakten, Kette des Tages)"],
    "zeit.vorschau": ["E-0776 Zeitfenster Vorschau 1–365 T", "E-0787 Objekt Material / Artikel (Rückgabe, Ablauf)"],
    "zeit.band": ["E-0780 Zeitfenster Verlauf / Faden des Objekts (Geste „Verlauf“ jedes Elements)"],
    "zeit.montag": ["E-0781 Zeitfenster Montag 05:40 → 05:52 (Übungswelt, Schritt für Schritt)", "E-0786 Objekt Unterkunft / Bett (05:40 wird ein Bett frei)", "E-0767 Fähigkeit 6: Empfehlen (05:43 Option A, in freigegebenen Std. noch nicht)"],
    "zeit.montag.ersatz": ["E-0784 Objekt Person (gezählt, nie benannt): drei mögliche Ersatzleute"],
    "zeit.rueckblick": ["E-0771 Fähigkeit 10: Nachspielen und beweisen"],
    "zeit.lernband": ["E-0772 Fähigkeit 11: Lernen („Noch zu wenig Verlauf“)"],
    "zeit.28": ["E-0765 Fähigkeit 4: Vorhersehen (sofort: noch nicht programmiert)"],
    "uw.7": ["E-0773 Fähigkeit 12: Antworten und ausbilden (Übungswelt)"],
    "zeit.monat": ["E-0792 Objekt Monat — hängt an Glied 6 (Lohn, grau)"],
    "zeit.f.voraus": ["E-0789 Objekt Tankbeleg / Karte (Wochenprognose Kraftstoff)"],
    "uw.1": ["E-0790 Objekt Antrag (Abwesenheit, Urlaub) — Glied 2"],
    "zeit.zoom.projekt": ["E-0782 Objekt LV-Position — hängt an Glied 1 (die LV-Hülle der Baustelle)"],
    "matrix": ["E-0791 Objekt Konto / Rechte", "E-0794 Rechte: bestehende Rechte + RLS ; GF alles, EL Planung, jede Abteilung ihren Teil"],
    "zeit.soll.1": ["E-0005 Soll-Kaskade Monat → Projekt/Woche → Profil/Tag → Schicht/Stunde"],
    "zeit.v.unternehmen": ["E-0011 Strecke = Unternehmen (die ganze Stadt ist die Regelstrecke)"],
    "zeit.quer": ["E-0031 QUER-Wirkung je Domäne (hilft / belastet)"],
  };

  // ---------- Plätze ----------
  function plaetzeV9() {
    const ZA = -5.8;
    P("zeit.achse", 104, 15.6, -5.9);
    [1, 2, 3].forEach((n) => P(`zeit.soll.${n}`, 104.6, TAKT[TEMPO[n - 1]].y - 1.5, -4.6));
    P("zeit.lernband", 105, 2.0, -4.4);
    P("zeit.zoom.unternehmen", 104.5, 0.3, 69);
    P("zeit.zoom.projekt", 48, 0.3, 25.2);
    P("zeit.zoom.profil", 12, 0.3, 37.9);
    P("zeit.zoom.schicht", 2.6, 0.3, 24.4);
    P("zeit.quer", 44, 5.5, 25.5);
    P("zeit.montag", X(0.02), YB - 1.0, ZA);
    P("zeit.montag.ersatz", 15, 0.6, 30.6);
    P("matrix", 104.5, 0.4, 49.2);
    ["chefin", "teamleiter", "master", "einsatzleiter", "lohn", "verwaltung", "lnb", "projektmanager", "kraftstoff", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "qm", "statistiker"].forEach((p, i) => P(`matrix.${p}`, 104.5, 0.4, 50.6 + i * 1.18));
    // Plan 2D : die Leiter liegt außerhalb des Plans (z > 74) — Anker am Rand, eine Spalte je Leiter
    for (const [id, q] of PH_POS) P(id, 96 + (q.x - 108) * 0.6 + (q.z - LZ0) * 0.05, 0.2, 73.4);
    P("zeit.leiter", 104, 0.2, 73.4);
  }

  // ---------- Bau ----------
  let MONTAG_G = null;
  function v9Bauen() {
    const { x: tx, z: tz } = TURM;
    // (1) Kap. 12 · der Soll-Pfeil: jede Geschwindigkeit setzt das Soll der nächsten (q5t7/tempo.js#sollKaskade)
    const pfeilMat = M("zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 1.1, metall: 0.4 });
    [1, 2, 3].forEach((n) => {
      const oben = TAKT[TEMPO[n - 1]], unten = TAKT[TEMPO[n]], g = new (T().Group)(), px = tx - 4.1;
      g.add(linie([Z.V(px, oben.y - 0.15, tz), Z.V(px, unten.y + 0.45, tz)], "zw-gold", { deckkraft: 0.95 }));
      const kegel = new (T().Mesh)(new (T().ConeGeometry)(0.22, 0.45, 10), pfeilMat); kegel.rotation.x = Math.PI; kegel.position.set(px, unten.y + 0.3, tz); g.add(kegel);
      mk(g, `zeit.soll.${n}`);
      L(G, `Soll ↓ ${esc(speed(TEMPO[n - 1]).takt)} → ${esc(speed(TEMPO[n]).takt)}`, px - 2.2, (oben.y + unten.y) / 2, tz, { k: `zeit.soll.${n}`, lod: 4, cls: "klein" });
    });
    L(G, "Die Leitung setzt das Soll oben", tx - 4.1, 14.6, tz, { k: "zeit.soll.1", lod: 4, cls: "klein" });
    // (2) Alarm direkt zur GF: gezeichnet von der Schicht Kern (rk.alarm) — hier nur das Schild am Turm, kein zweiter Strich
    L(G, "Alarm direkt → Geschäftsführung (ohne Stufen)", tx - 0.8, 2.2, tz + 2.4, { k: "rk.alarm", lod: 4, cls: "rot" });
    // (3) die fünfte Schleife (rk.lernen, Schicht Kern): ein goldenes Band vom Monats-Ring hinunter zum Ring um die Stadt
    { const a = Z.V(tx - TAKT.unternehmen.r, TAKT.unternehmen.y, tz), b = Z.V(109.5, 0.3, 2.0);
      const bg = bogen(a, b, { farbe: "zw-gold", hoehe: 1.5, deckkraft: 0.8 }); const g = new (T().Group)(); g.add(bg);
      const k = new (T().QuadraticBezierCurve3)(a, (() => { const m = a.clone().add(b).multiplyScalar(0.5); m.y = Math.max(a.y, b.y) + 1.5; return m; })(), b);
      g.add(Z.lichter(k, { anzahl: 3, farbe: "zw-gold", tempo: 0.02, hebung: 0 }));
      mk(g, "zeit.lernband");
      L(G, "einmal im Monat → fünfte Schleife", 109.8, 6.5, 0.5, { k: "zeit.lernband", lod: 4, cls: "klein" }); }
    // (4) die vier Zoom-Rahmen in der Stadt: was jede Geschwindigkeit zeigt, ihr Rhythmus, ihre Totzeit
    const ecken = (x0, z0, x1, z1, y, l) => { const pr = []; [[x0, z0, 1, 1], [x1, z0, -1, 1], [x0, z1, 1, -1], [x1, z1, -1, -1]].forEach(([x, z, sx, sz]) => { pr.push([Z.V(x, y, z), Z.V(x + sx * l, y, z)], [Z.V(x, y, z), Z.V(x, y, z + sz * l)]); }); return pr; };
    const rahmen = (k, x0, z0, x1, z1, l, lx, lz) => { const sp = speed(k); const seg = segmente(ecken(x0, z0, x1, z1, 0.12, l), "zw-gold", { deckkraft: 0.85 }); mk(seg, `zeit.zoom.${k}`);
      L(G, `<b>Zoom ${esc(sp.t)}</b> · ${esc(sp.takt)} <span class="grau">· Totzeit ${esc(sp.warte)}</span>`, lx, 0.6, lz, { k: `zeit.zoom.${k}`, lod: 3, cls: "klein" }); };
    rahmen("unternehmen", -7.5, -7.5, 107.5, 72.5, 6, 98, 71.2);
    { const b = Z.wo("bs.B") || Z.V(2.6, 0, 21.9); rahmen("projekt", b.x - 2.2, b.z - 2.8, 97.5, b.z + 3.0, 2.5, 48, b.z + 3.6); }
    { const p = Z.wo("prof.einsatzleiter") || Z.V(15, 0, 34.6); rahmen("profil", p.x - 3.2, p.z - 3.2, p.x + 3.2, p.z + 3.2, 1.2, p.x, p.z + 3.8); }
    { const b = Z.wo("bs.B") || Z.V(2.6, 0, 21.9); rahmen("schicht", b.x - 1.6, b.z - 1.6, b.x + 1.6, b.z + 1.6, 0.6, b.x + 0.2, b.z + 2.2); }
    // (5) Kap. 15 · Regler: Querwirkungen vom Engpass zu den anderen Gliedern — gestrichelt (die Raten sind gemessen,
    //     lernen.js#querwirkung ; die Wirkung einer Einstellung auf die anderen Glieder ist nicht durchgerechnet)
    { let e = 3; try { e = A.kette().engpass || 3; } catch (err) { e = 3; }
      const a0 = Z.wo(`g${e}`), paare = [];
      const ziele = [`g${e + 1}`, `g${e + 2}`, "bed.unterkunft", "lv"].map((k) => Z.wo(k)).filter(Boolean);
      if (a0) ziele.forEach((b0) => { const a = a0.clone().setY(2.6), b = b0.clone().setY((b0.y || 0) + 1.6), m = a.clone().add(b).multiplyScalar(0.5); m.y = Math.max(a.y, b.y) + 3.5; const pts = new (T().QuadraticBezierCurve3)(a, m, b).getPoints(24); for (let i = 1; i < pts.length; i += 1) paare.push([pts[i - 1], pts[i]]); });
      if (paare.length) { const l = segmente(paare, "z-blau", { gestrichelt: true, deckkraft: 0.9 }); mk(l, "zeit.quer");
        L(G, "Querwirkung · noch nicht programmiert", a0.x + 6, 6.2, a0.z + 3.2, { k: "zeit.quer", lod: 4, cls: "klein grau" }); } }
    // (6) Kap. 15 · die Einstellung auf einer Seite: die Matrix (Regler › Übersicht), eine Zeile je Profil
    { const gx = 113, z0 = 50.6, n = 15;
      const brett = box(10.4, 0.16, n * 1.18 + 1.2, "#C9BFA6", { rau: 0.9, deckkraft: 0.45 }); brett.position.set(gx, 0.08, z0 + (n - 1) * 0.59); mk(brett, "matrix");
      const platten = inst(new (T().BoxGeometry)(9.6, 0.12, 0.9), M("zw-gold", { deckkraft: 0.22, leucht: farbe("zw-gold"), leuchtStaerke: 0.25 }), Array.from({ length: n }, (_, i) => [gx, 0.22, z0 + i * 1.18])); mk(platten, "matrix");
      L(G, "<b>Einstellung auf einer Seite</b><br><span class=\"klein\">Profil · Träger · Vertretung · Ziele · Stufe</span>", gx, 1.2, z0 - 1.6, { k: "matrix", lod: 2, cls: "t pill" });
      ["chefin", "teamleiter", "master", "einsatzleiter", "lohn", "verwaltung", "lnb", "projektmanager", "kraftstoff", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "qm", "statistiker"].forEach((p, i) => {
        const pr = (A.stadt().profile || {})[p]; if (!pr) return;
        L(G, `${esc(pname(p))} · ${pr.ziele.length} Ziele · Vertr. ${esc(pname(VERTRETUNG[p]))} · ${esc(stufeText(p))}`, gx, 0.45, z0 + i * 1.18, { k: `matrix.${p}`, lod: 5, cls: p === "lohn" ? "klein lohn" : "klein", lohn: p === "lohn" });
      }); }
    // (7) Kap. 16 · ▶ Montag auf dem Zeitband (Mo 14.12., 05:40) und die drei Geisterzüge am Bahnsteig der Einsatzleitung
    { const xm = X(0.02), g = new (T().Group)();
      const k = new (T().Mesh)(new (T().ConeGeometry)(0.42, 0.8, 3), M("zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 1.4, metall: 0.4 })); k.rotation.z = -Math.PI / 2; k.position.set(xm, YB - 1.0, ZB + 1.9); g.add(k);
      mk(g, "zeit.montag");
      L(G, "<b>▶ Montag 05:40 → 05:52</b><br><span class=\"klein\">Übungswelt · erfunden</span>", xm + 2.6, YB - 1.0, ZB + 1.9, { k: "zeit.montag", lod: 3, cls: "t pill" }); }
    { const p = Z.wo("prof.einsatzleiter") || Z.V(15, 0, 34.6), b = Z.wo("bs.B") || Z.V(2.6, 0, 21.9), g = new (T().Group)();
      const pk = []; [0, 1, 2].forEach((r) => [0, 1].forEach((j) => pk.push([p.x - 1.6 + j * 1.05 + r * 0.25, 0.4, p.z + 3.9 + r * 0.85])));
      const geo = new (T().BoxGeometry)(0.95, 0.42, 0.55); g.add(inst(geo, M("zw-gold", { deckkraft: 0.5, leucht: farbe("zw-gold"), leuchtStaerke: 0.5 }), pk));
      const kp = []; const e = new (T().EdgesGeometry)(geo).attributes.position.array; pk.forEach(([x, y, z]) => { for (let i = 0; i < e.length; i += 6) kp.push([Z.V(e[i] + x, e[i + 1] + y, e[i + 2] + z), Z.V(e[i + 3] + x, e[i + 4] + y, e[i + 5] + z)]); });
      g.add(segmente(kp, "#9A7426", { gestrichelt: true, deckkraft: 0.95, strich: 0.25, luecke: 0.18 }));
      g.add(schloss(b.x + 1.3, 1.5, b.z - 0.9, 1.1)); g.add(schloss(b.x + 1.3, 1.5, b.z + 0.9, 1.1));
      const l = Z.label("<b>3 mögliche Ersatzleute</b> · gezählt, nicht genannt<br><span class=\"klein\">bestätigte Schichten behalten ihr Schloss</span>", p.x + 5.2, 1.2, p.z + 4.8, { k: "zeit.montag.ersatz", lod: 2, cls: "t pill" }); G.add(l);
      g.visible = false; l.visible = false; mk(g, "zeit.montag.ersatz"); MONTAG_G = g;
      const sync = () => { const sz = S && Z.SZENARIEN[S.szen]; const an = !!(sz && sz.id === "montag" && (S.schritt === 2 || S.schritt === 3)); if (g.visible !== an) { g.visible = an; l.visible = an; } };
      setInterval(sync, 400); }
    // (8) Die Leiter der Etappen unter dem Zeitband (Stufe einer Leiter ; gestrichelt = Konzept, noch nicht programmiert)
    { const voll = [], punkt = [], holme = [];
      Object.entries(LEITER).forEach(([k, Lt]) => { const ps = [...PH_POS.values()].filter((q) => q.p[4] === k); if (!ps.length) return; const x = Lt.cx, z0 = ps[0].z - 0.6, z1 = ps[ps.length - 1].z + 0.5;
        holme.push([Z.V(x - 0.45, LY, z0), Z.V(x - 0.45, LY, z1)], [Z.V(x + 0.45, LY, z0), Z.V(x + 0.45, LY, z1)]);
        L(G, `<b>${esc(Lt.kopf)}</b>`, x + 2, LY + 0.4, z0 - 0.4, { k: ps[0] ? [...PH_POS.keys()].find((id) => PH_POS.get(id) === ps[0]) : null, lod: 4, cls: "t" }); });
      for (const [id, q] of PH_POS) { (q.p[3] === "P" ? punkt : voll).push(q); L(G, `${esc(q.p[1])}${q.p[3] === "P" ? " <span class=\"grau\">· geplant</span>" : q.p[3] === "TEIL" ? " <span class=\"warn\">· teilweise</span>" : ""}`, q.x + 3.1, q.y + 0.1, q.z, { k: id, lod: 5, cls: "klein" }); }
      const rGeo = new (T().BoxGeometry)(0.9, 0.08, 0.16);
      if (voll.length) { const im = inst(rGeo, M("zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.7, metall: 0.4 }), voll.map((q) => [q.x, q.y, q.z])); mk(im, "zeit.leiter"); }
      if (punkt.length) { const pp = []; punkt.forEach((q) => pp.push([Z.V(q.x - 0.45, q.y, q.z), Z.V(q.x + 0.45, q.y, q.z)])); mk(segmente(pp, "#C9D2DE", { gestrichelt: true, deckkraft: 0.9, strich: 0.18, luecke: 0.12 }), "zeit.leiter"); }
      if (holme.length) mk(segmente(holme, "#8A94A3", { deckkraft: 0.8 }), "zeit.leiter"); }
  }

  // ---------- Blicke (Kap. 15) : für die Knöpfe „Blick“ der Seite (Agent E) ----------
  const wo3 = (id, dy = 0) => { const p = Z.wo(id); return p ? [p.x, (p.y || 0) + dy, p.z] : null; };
  const kam = (ziel, abstand, hoehe = 0.62) => { const t = Array.isArray(ziel) ? ziel : [ziel.x, 0, ziel.z]; return { ziel: [t[0], 0, t[2]], pos: [t[0], abstand * hoehe, t[2] + abstand * 0.78] }; };
  const KETTE_IDS = () => [1, 2, 3, 4, 5, 6, 7].map((n) => `g${n}`);
  function leitstandLicht() {
    // die Kette der Woche und ihr Engpass, die vier Kacheln, die Ausnahmen MIT Optionen (aus.n hat Optionen aus.n.k),
    // geordnet wie im Code (ausnahmen.js: nach Stunden in Spiel) — eine Meldung ohne Aktion bekommt dort „In die Aufgabenliste“
    let e = 3; try { e = A.kette().engpass || 3; } catch (err) { e = 3; }
    const aus = [...Z.PLATZ.keys()].filter((k) => /^aus\.\d+$/.test(k) && Z.PLATZ.has(`${k}.1`));
    return da(["sicht.leitstand", "zw.leitstand", ...KETTE_IDS(), `g${e}`, "luecke", "kachel.luecke", "kachel.engpass", "kachel.bedingungen", "kachel.ausnahmen", "kachel.selbst", "aus", ...aus, ...aus.flatMap((k) => [`${k}.1`, `${k}.2`, `${k}.3`]), "zeit.regler", "zeit.vorwoche", "zeit.woche", "zeit.naechste", "zeit.frische", "zeit.v.unternehmen", "zeit.zoom.projekt"]);
  }
  function meinLicht(p = "einsatzleiter") {
    const pr = (A.stadt().profile || {})[p] || { ziele: [] };
    const ziele = pr.ziele.map((_, i) => `ziel.${p}.${i + 1}`), hebel = (pr.hebel || []).slice(0, 3).map((_, i) => `hebel.${p}.${i + 1}`);
    return da(["sicht.mein", `prof.${p}`, ...ziele, ...hebel, ...Object.keys(VERTRETUNG).filter((a) => a === p || VERTRETUNG[a] === p).map((a) => `ver.${a}.${VERTRETUNG[a]}`), `matrix.${p}`, "zeit.v.profil", "zeit.zoom.profil"]);
  }
  // Regler : man berührt ein Ziel (ein Glied gN, ein Profil-Ziel ziel.<p>.<n> oder rk.ziel) — alle Stellschrauben leuchten,
  // dazu die Wirkung auf 4 Wochen (Durchspielen: Geisterzüge KW 47–50, „Einstellung testen“) und die Querwirkung gestrichelt
  function reglerZiel(id = "g3") {
    let m, out = [id, "sicht.regler", "zw.regler", "regler.ziele", "regler.glieder", "regler.fristen", "rk.ziel", "rk.hebel", "zeit.rueckblick", ...GEIST_IDS, "uw.5", "zeit.quer"];
    if ((m = /^g(\d)$/.exec(id))) { const n = +m[1]; out.push(`soll.g${n}`, `totzeit.g${n}`, `frische.g${n}`, `luecke.g${n}`);
      const halter = PROFILE().filter((p) => { const g = (A.stadt().profile[p] || {}).glieder || []; const gl = A.glied(n); return gl && g.includes(gl.key); });
      halter.forEach((p) => (A.stadt().profile[p].hebel || []).forEach((_, i) => out.push(`hebel.${p}.${i + 1}`))); }
    if ((m = /^ziel\.([a-z]+)\.(\d+)$/.exec(id))) { const p = m[1], pr = (A.stadt().profile || {})[p]; const z = pr && pr.ziele[+m[2] - 1];
      if (z) z.hebel.forEach((h) => { const i = pr.hebel.indexOf(h); if (i >= 0) out.push(`hebel.${p}.${i + 1}`); }); out.push(`prof.${p}`); }
    if (id === "rk.ziel") out.push(...KETTE_IDS().map((g) => `soll.${g}`), "zeit.soll.1", "zeit.soll.2", "zeit.soll.3", "rk.lernen");
    return da(out);
  }
  const BLICKE = {
    leitstand: { id: "sicht.leitstand", titel: "Leitstand", satz: "Die Kette der Woche und ihr Engpass, vier Zustände, dann wenige Ausnahmen, nach Stunden geordnet, jede mit ihren Profilen, zwei bis drei Optionen und einem Knopf.", kamera: () => kam([48, 0, 16], 58, 0.6), licht: leitstandLicht, oeffnen: { label: "Lage › Leitstand", route: "/lage" } },
    mein: { id: "sicht.mein", titel: "Mein Zwilling", satz: "Die Kamera steht vor einem Gebäude: seine Ziele, ihr Gewicht, höchstens drei Aktionen.", kamera: (p = "einsatzleiter") => kam(Z.wo(`prof.${p}`) || Z.V(15, 0, 34.6), 22, 0.7), licht: meinLicht, oeffnen: { label: "Mein digitaler Zwilling", route: "/mein_zwilling" } },
    regler: { id: "sicht.regler", titel: "Regler", satz: "Ein Ziel berühren: alle Stellschrauben leuchten, die Wirkung läuft vier Wochen zurück (Durchspielen), die Querwirkung ist gestrichelt.", kamera: () => kam([40, 0, 18], 44, 0.62), licht: reglerZiel, oeffnen: { label: "Zwilling-Steuerung › Ziele", route: "/zwilling_regler" } },
    einstellung: { id: "matrix", titel: "Einstellung auf einer Seite", satz: "Im Zoom Unternehmen zeigt jedes Gebäude seinen Träger, seine Vertretung, seine Ziele und seine Stufe — gezählt, nie genannt.", kamera: () => kam([113, 0, 58], 30, 0.75), licht: () => da(["matrix", ...PROFILE().map((p) => `matrix.${p}`), ...PROFILE().map((p) => `prof.${p}`), "regler.uebersicht"]), oeffnen: { label: "Zwilling-Steuerung › Übersicht", route: "/zwilling_regler" } },
  };
  // die Zeile der Matrix für ein Gebäude (für den Hover im Zoom Unternehmen)
  function matrixZeile(p) {
    const pr = (A && A.stadt() && A.stadt().profile || {})[p]; if (!pr) return null;
    return { profil: pname(p), traeger: "gezählt im Regler › Übersicht (Übungswelt: nicht gelesen)", vertretung: `${pname(VERTRETUNG[p])} (Vorschlag)`, ziele: pr.ziele.length, messbar: pr.ziele.filter((z) => z.messbar).length, stufe: stufeText(p), lohn: p === "lohn" };
  }
  const ZEITPUNKTE = {
    vorwoche: { ids: () => da(["zeit.vorwoche", "zeit.kw50", "zeit.geist.kw50", "uw.7", "zeit.f.lage", ...KETTE_IDS()]), oeffnen: { label: "Leitstand › Übung mit der Vorwoche", route: "/lage" } },
    rueckblick: { ids: () => da(["zeit.rueckblick", ...RB_IDS, ...GEIST_IDS, "uw.5", ...KETTE_IDS()]), oeffnen: { label: "Zwilling-Steuerung › Ziele › Frist durchspielen", route: "/zwilling_regler" } },
    woche: { ids: () => da(["zeit.woche", "zeit.kw51", "zeit.jetzt", "zeit.f.montag", ...KETTE_IDS()]), oeffnen: { label: "Lage › Leitstand", route: "/lage" } },
    naechste: { ids: () => da(["zeit.naechste", "zeit.kw52", "zeit.28", "zeit.f.voraus"]), oeffnen: { label: "Lage › Vorausblick", route: "/lage" } },
    montag: { szenario: "montag" },
  };
  Z.BLICKE = BLICKE;
  Z.TEMPO = TEMPO.map((k) => ({ id: `zeit.v.${k}`, rahmen: `zeit.zoom.${k}`, stufen: TEMPO_STUFEN[k], titel: () => `${speed(k).t} · ${speed(k).takt}`, totzeit: () => speed(k).warte, was: TEMPO_BILD[k].was, kamera: () => kam(TEMPO_BILD[k].ziel(), TEMPO_BILD[k].abstand, k === "unternehmen" ? 0.6 : 0.66) }));
  Z.ZEITPUNKTE = ZEITPUNKTE;
  Z.matrixZeile = matrixZeile;
  Z.reglerZiel = (id) => { try { return reglerZiel(id); } catch (e) { return []; } };

  // ---------- Szenarien ----------
  const AW = (n) => `kette.abwesenheit.${n}`;
  // Kap. 16 — genau die Tabelle des Konzepts (05:40 ×2, 05:41, 05:43, 05:44, 05:52). „Ledermuseum“ → Baustelle B (erfunden).
  const MONTAG = [
    { t: "05:40", text: "Ein Punkt im Viertel Terrain leuchtet: eine Person (gezählt, nicht genannt) meldet sich in der Mitarbeiter-App krank für die Baustelle B (erfunden). Ein Blitz der Störung, dann steigt ein Licht zum Turm.", licht: ["prof.mitarbeiter", "kat.dom.terrain", "bs.B", "stoer.krank", "ev.krank", "rk.stoerung", "zw.tuerme", "mod.abwesenheiten", "zeit.montag"], zustand: { "prof.mitarbeiter": "eng" }, effekte: [{ art: "blitz", nach: "prof.mitarbeiter" }, { art: "signal", von: "prof.mitarbeiter" }] },
    { t: "05:40", text: "Die Wirkung: der Zug der Schicht wird rot vor „Bestätigt“, der LN-Wagen wird orange bei „Nachgewiesen“, die Linie der Fahrgemeinschaft blinkt, in der Unterkunft wird ein Bett frei, die Lohnbuchhaltung erhält die Abwesenheit (grau, ohne Link).", licht: ["bs.B", "g2", "g3", "luecke.g3", "g5", "bed.fahrt", "prof.fahrgemeinschaft", "mod.fahrgemeinschaft", "bed.unterkunft", "prof.unterkunft", "mod.unterkunft", "g6", "prof.lohn", "zeit.montag"], zustand: { g3: "eng", g5: "zb", "bed.fahrt": "zb", "bed.unterkunft": "zb" }, effekte: [{ art: "blitz", nach: "g3" }, { art: "blitz", nach: "g5" }, { art: "blitz", nach: "bed.fahrt" }, { art: "blitz", nach: "bed.unterkunft" }] },
    { t: "05:41", text: "Drei Geisterzüge kommen am Bahnsteig der Einsatzleitung an: drei mögliche Ersatzleute (gezählt, nicht genannt). Die schon bestätigten Schichten behalten ihr Schloss.", licht: ["zeit.montag.ersatz", "prof.einsatzleiter", "kette.abwesenheit", "rk.vorsteuerung", "uw.3", "bs.B", "g2", "zeit.montag"], effekte: [{ art: "stunden", von: "rk.vorsteuerung", nach: "kette.abwesenheit" }, { art: "signal", von: "kette.abwesenheit" }] },
    { t: "05:43", text: "Eine einzige Karte fliegt zur Einsatzleitung: Wirkung, Optionen nach Stunden geordnet, ein Knopf. Option A wird gewählt. (Im Code: eine Ausnahme mit zwei bis drei Optionen; die eine Karte ist Konzept.)", licht: ["prof.einsatzleiter", "zeit.montag.ersatz", "aus.1", "aus.1.1", "aus.1.2", "aus.1.3", "hebel.einsatzleiter.1", "zw.leitstand", "zeit.montag"], effekte: [{ art: "karte", von: "zw.tuerme", nach: "prof.einsatzleiter" }] },
    { t: "05:44", text: "Alles bewegt sich zusammen, jeder Schritt erst nach dem Ja: der Plan, die Nachricht an den Ersatz, die Fahrgemeinschaft, die Unterkunft, der LN (nur angezeigt, nicht selbst nachgetragen: gestrichelt), die Lohnbuchhaltung (grau).", licht: ["kette.abwesenheit", AW(1), AW(2), AW(3), AW(5), "g2", "bed.fahrt", "prof.fahrgemeinschaft", "bed.unterkunft", "prof.unterkunft", "g5", "prof.lnb", "prof.lohn", "zeit.montag"], effekte: [{ art: "hand", nach: AW(1) }, { art: "karte", von: AW(2), nach: "bs.B" }, { art: "karte", von: AW(5), nach: "prof.fahrgemeinschaft" }, { art: "karte", von: AW(5), nach: "prof.unterkunft" }, { art: "hand", nach: "g5", gestrichelt: true }] },
    { t: "05:52", text: "Der Ersatz bestätigt: ein Licht steigt. „Bestätigt“ wird bei der nächsten Messung wieder grün, das Ereignis geht ins Gedächtnis, und die fünfte Schleife nimmt die Woche für die nächsten Vorhersagen mit.", licht: ["g3", "g2", "bs.B", AW(2), "zw.leitstand", "kachel.engpass", "org.gedaechtnis", "rk.lernen", "zeit.lernband", "zeit.montag"], zustand: { g3: "ok" }, effekte: [{ art: "signal", von: AW(2) }, { art: "stunden", von: "g2", nach: "g3" }] },
  ];
  Z.szenario({ id: "montag", titel: "Montag 05:40 → 05:52 (Kap. 16)", schritte: MONTAG });
  Z.szenario({ id: "blicke", titel: "Drei Blicke und die Einstellung", schritte: [
    { t: "Leitstand", text: BLICKE.leitstand.satz, get licht() { try { return leitstandLicht(); } catch (e) { return []; } }, effekte: [] },
    { t: "Mein Zwilling", text: BLICKE.mein.satz + " Beispiel: die Einsatzleitung.", get licht() { try { return meinLicht(); } catch (e) { return []; } }, effekte: [] },
    { t: "Regler", text: BLICKE.regler.satz + " Beispiel: das Glied „Bestätigt“.", get licht() { try { return reglerZiel("g3"); } catch (e) { return []; } }, effekte: [{ art: "stunden", von: "zeit.kw47", nach: "g3" }] },
    { t: "Einstellung", text: BLICKE.einstellung.satz, get licht() { try { return BLICKE.einstellung.licht(); } catch (e) { return []; } }, effekte: [] },
  ] });
  // Inventar-Szenarien
  Z.szenario({ id: "s011", titel: "Variante ohne Verwaltung", schritte: [
    { t: "Etappe 3", text: "Ohne Verwaltung bleibt alles bei Etappe 3 von „Arbeitsunfall“ stehen (Unfallanzeige an die BG, unumkehrbar); nichts dahinter startet. (S-011, Netz §12)", licht: ["abl.arbeitsunfall", "dossier.arbeitsunfall", "fn.verwaltung", "prof.verwaltung", "uw.6"], effekte: [{ art: "blitz", nach: "fn.verwaltung" }] },
  ] });
  Z.szenario({ id: "s015", titel: "Frist im Regler ändern (Nachweis-Vorwarnung 30 → 45 T)", schritte: [
    { t: "Drehrad", text: "Im Regler wird die Vorwarnung für Nachweise von 30 auf 45 Tage gedreht (Firma, Projekt oder Profil: die genaueste Frist gewinnt).", licht: ["regler.fristen", "zeit.frische", "bed.person_regel", "kette.erneuerung_nachweis", "zeit.vorschau"], effekte: [] },
    { t: "Durchspielen", text: "Frist durchspielen: 4 Wochen werden nachgespielt — Warnungen mehr oder weniger, die Kette Woche für Woche alt gegen neu (Geisterzüge KW 47–50).", licht: ["zeit.rueckblick", ...GEIST_IDS, ...RB_IDS, "uw.5", "g2", "g3"], effekte: [{ art: "stunden", von: "zeit.kw47", nach: "g2" }] },
    { t: "Knopf", text: "Knopf „Frist einstellen“: erst jetzt gilt der neue Wert, mit Spur im Verlauf.", licht: ["regler.fristen", "regler.verlauf", "zeit.frische"], effekte: [{ art: "hand", nach: "regler.fristen", gestrichelt: false }] },
  ] });
  Z.szenario({ id: "s017", titel: "2. Testfall: neue Baustelle + 2 Ausfälle + Panne + fehlendes Bett (nur lesen, ohne Machbarkeits-Motor)", schritte: [
    { t: "lesen", text: "Neue Baustelle, zwei Ausfälle, eine Panne, ein fehlendes Bett: der Vergleich im Regler liest sie nebeneinander. Gelesen, nicht entschieden — es gibt keinen Machbarkeits-Motor und keine Frage „Auftrag annehmen?“.", licht: ["uw.2", "uw.kopie", "ev.auftrag", "stoer.krank", "stoer.panne", "bed.unterkunft", "bed.fahrzeug", "g2", "zeit.kw52"], effekte: [{ art: "blitz", nach: "bed.fahrzeug" }, { art: "blitz", nach: "bed.unterkunft" }] },
  ] });
  Z.szenario({ id: "s019", titel: "Störung melden: Sperrpause entfällt", schritte: [
    { t: "Geste", text: "Geste „Störung melden“ an einer Schicht: die Sperrpause entfällt.", licht: ["stoer.sperrpause", "rk.stoerung", "bs.A", "g2"], effekte: [{ art: "blitz", nach: "bs.A" }] },
    { t: "gemeldet", text: "„Gemeldet — die zuständigen Profile sehen es jetzt in ihrer Liste.“ → Einsatzleitung, Projektmanager, Fahrgemeinschaft, Unterkunft, LN-Management.", licht: ["prof.einsatzleiter", "prof.projektmanager", "prof.fahrgemeinschaft", "prof.unterkunft", "prof.lnb", "stoer.sperrpause"], effekte: [{ art: "karte", von: "stoer.sperrpause", nach: "prof.einsatzleiter" }, { art: "karte", von: "stoer.sperrpause", nach: "prof.projektmanager" }] },
  ] });
  Z.szenario({ id: "s021", titel: "Kleine tägliche Flüsse", schritte: [
    { t: "Fr 15:00", text: "Dauerauftrag „LN vorbereiten“ → „wartet auf Ja“.", licht: ["g5", "prof.lnb", "org.haende"], effekte: [{ art: "hand", nach: "g5" }] },
    { t: "Mo 08:00", text: "Geplanter LN-Versand (im Code nicht gefunden: gestrichelt).", licht: ["g5", "prof.lnb"], effekte: [{ art: "hand", nach: "g5", gestrichelt: true }] },
    { t: "3/7/14 T", text: "Erinnerung „AU fehlt“ (Stufe 4 im Konzept).", licht: ["prof.verwaltung", "bed.person_regel", "auto.4"], effekte: [{ art: "karte", von: "zw.tuerme", nach: "prof.verwaltung" }] },
    { t: "60/30/7", text: "Schwellen TÜV; Beleg 3/7/14; Rückgabe Material 7 Tage.", licht: ["bed.fahrzeug", "bed.kraftstoff", "bed.material", "zeit.vorschau"], effekte: [] },
    { t: "Fahrt", text: "Eine Person „Kann nicht mitfahren“ → die Fahrgemeinschaft bildet die Gruppe neu.", licht: ["prof.mitarbeiter", "mod.fahrgemeinschaft", "prof.fahrgemeinschaft", "bed.fahrt"], effekte: [{ art: "signal", von: "prof.mitarbeiter" }] },
    { t: "Krank", text: "Krankmeldung → „AU-Bescheinigung hochladen“ (Verwaltung) → Lohn frei (grau, ohne Link).", licht: ["prof.mitarbeiter", "prof.verwaltung", "prof.lohn", "mod.abwesenheiten"], effekte: [{ art: "karte", von: "prof.mitarbeiter", nach: "prof.verwaltung" }] },
  ] });

  // ---------- info V9 ----------
  const OEFF = (id) => { const mo = A && A.motor && A.motor(id); return mo && mo.schirm && mo.route && !mo.lohn ? { label: mo.schirm, route: mo.route } : null; };
  function meta(id) {
    let m;
    if (/^zeit\.ph\./.test(id)) { const q = PH_POS.get(id); return { kapitel: [17], ebene: "umsetzung", programmiert: q && q.p[3] !== "P" }; }
    if (/^zeit\.(soll\.\d|achse)$/.test(id)) return { kapitel: [12, 3], ebene: "kette", programmiert: true };
    if (/^zeit\.(v|zoom)\./.test(id)) return { kapitel: [12], ebene: "kette", programmiert: true };
    if (id === "zeit.lernband") return { kapitel: [12], ebene: "lernen", programmiert: true };
    if (id === "zeit.quer") return { kapitel: [15, 3], ebene: "kette", programmiert: false };
    if (/^matrix/.test(id)) return { kapitel: [15, 10, 14], ebene: "verteilung", programmiert: true };
    if (/^zeit\.montag/.test(id)) return { kapitel: [16], ebene: "kette", programmiert: true };
    if (id === "zeit.leiter") return { kapitel: [17], ebene: "umsetzung", programmiert: true };
    if ((m = /^uw\.(\d)$/.exec(id))) return { kapitel: [13, 5, 7], ebene: "organe", programmiert: true };
    if (id === "uw.kopie") return { kapitel: [13, 7], ebene: "organe", programmiert: anschluss4() === "an" };
    if (id === "uw.geste") return { kapitel: [5], ebene: "organe", programmiert: true };
    if (/^zeit\.(geist\.|rueckblick|kw4|kw50)/.test(id)) return { kapitel: [15, 5], ebene: "kette", programmiert: true };
    if (/^zeit\.(regler|vorwoche|woche|naechste|jetzt|kw51)/.test(id)) return { kapitel: [15, 4], ebene: "fristen", programmiert: true };
    return { kapitel: [4], ebene: "fristen", programmiert: true };
  }
  function infoNeu(id) {
    let m;
    const st = (t) => speed(t);
    if (id === "zeit.achse") return { name: "Vier Geschwindigkeiten · Organisationsachse", art: "Takt-Turm (Kap. 12)", gruppe: "Vier Geschwindigkeiten", zustand: "zb", zustandText: "hinter einem Schlüssel", satz: "Dieselbe Schleife läuft in vier Geschwindigkeiten: Unternehmen (Monat), Projekt (Woche), Profil (Tag), Schicht (Stunde). Jede setzt das Soll der nächsten; die Leitung setzt das oberste. Die vier Zoom-Stufen der Stadt sind diese vier Geschwindigkeiten — die Organisationsachse von der Stadt bis zur Stunde.", fakten: [["Zooms", "Stadt = Unternehmen · Baustelle = Projekt · Gebäude = Profil · Zugfahrt und Stunde = Schicht"], ["Organisationsachse", "Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal (EB-02)"], ["Alarm", "Arbeitsunfall, Sicherheitsrisiko: direkt zur Geschäftsführung, ohne Stufen (rk.alarm)"], ["Fünfte Schleife", "einmal im Monat (rk.lernen)"], ["Regelkreis-Zoom", "4 Geschwindigkeiten + langsame Schleife + Alarmkanal (EB-01)"]], schluessel: "zwilling:q5_t7_1213", datei: "src/modules/zwillingRegler/q5t7/tempo.js", funktion: "monatsTempo · sollKaskade · monatsLernen" };
    if ((m = /^zeit\.soll\.(\d)$/.exec(id))) { const a = TEMPO[+m[1] - 1], b = TEMPO[+m[1]]; return { name: `Soll-Kaskade · ${st(a).t} → ${st(b).t}`, art: "Soll-Pfeil (Kap. 12)", gruppe: "Vier Geschwindigkeiten", zustand: "zb", zustandText: "hinter einem Schlüssel", satz: `Die Geschwindigkeit ${st(a).t} (${st(a).takt}) setzt das Soll der Geschwindigkeit ${st(b).t} (${st(b).takt}): der Soll fällt von Gleis zu Gleis. Jede Stufe sagt, wovon sie abgeleitet ist. Soll-Kaskade (Abstieg) und Abweichung (Aufstieg): die Abweichung steigt auf demselben Weg zurück.`, fakten: [["Abstieg", "Gesamt-Soll → Monat → Woche je Projekt → Tag je Glied und Profil → Stunde: wie viele Schichten bestätigt sein müssen"], ["Aufstieg", "Aktion → Profil → Projekt → Glied → Gesamtabweichung (EB-04)"], ["Herkunft eines Soll (6 Ränge)", "1 Leitung · 2 Vertrag · 3 Fristen · 4 Gesamt-Soll · 5 Historie · 6 Startwert (EB-05, soll.rang.1–6)"], ["Schlüssel", "zwilling:q5_t7_1213 (AUS: nichts)"], ["Bildschirm", "Leitstand › Monat · Soll-Kaskade · Monatsschleife"]], schluessel: "zwilling:q5_t7_1213", datei: "src/modules/zwillingRegler/q5t7/tempo.js", funktion: "sollKaskade (Zeile 336 des Konzepts)" }; }
    if (id === "zeit.lernband") return { name: "Monat → fünfte Schleife", art: "Band zur langsamen Schleife (Kap. 12)", gruppe: "Vier Geschwindigkeiten", zustand: "zb", zustandText: "schlägt vor, entscheidet nicht", satz: `Einmal im Monat vergleicht der Zwilling seine Vorhersage mit dem Ist, korrigiert je Glied einen Faktor zwischen ${C.fMin} und ${C.fMax} und schlägt der Leitung einen neuen Gesamt-Soll vor. Die Schleife selbst ist der langsame Ring um die Stadt (Schicht Kern, rk.lernen); hier nur ihr Band vom Monats-Ring.`, fakten: [["Ring", "rk.lernen (Schicht Kern)"], ["Lernt aus", `${C.lernWochen} Wochen; unter 2 Wochen „Noch zu wenig Verlauf“`], ["Entscheidet", "die Leitung (Stufe 2)"]], schluessel: "zwilling:q5_t7_1213", datei: "src/modules/zwillingRegler/leitstand/lernen.js", funktion: "lernenMonat · q5t7/tempo.js#monatsLernen" };
    if ((m = /^zeit\.zoom\.([a-z]+)$/.exec(id))) { const k = m[1], sp = st(k); return { name: `Zoom ${sp.t} · ${sp.takt}`, art: "Zoom-Stufe = Geschwindigkeit (Kap. 12)", gruppe: "Vier Geschwindigkeiten", zustand: "zb", zustandText: `Totzeit ${sp.warte}`, satz: `Zoom ${sp.t}: ${TEMPO_BILD[k].was}. Rhythmus: ${sp.takt}; Totzeit: ${sp.warte} (nicht gemessen). Hebel: ${sp.hebel}.`, fakten: [["Zeigt", TEMPO_BILD[k].was], ["Rhythmus", sp.takt], ["Totzeit", `${sp.warte} · nicht gemessen`], ["Alte Zoom-Stufen", TEMPO_STUFEN[k].join(" und ")], ...(k === "schicht" ? [["Teilstufen eines Glieds (Beispiel LN, Glied 5)", "vorbereitet · Büro · freigegeben · versendet · Korrektur / abgelehnt · unterschrieben · akzeptiert (EB-08)"]] : [])], datei: TAKT[k].datei, funktion: TAKT[k].funktion }; }
    if (id === "zeit.quer") return { name: "Querwirkung auf die anderen Glieder", art: "Regler · Querwirkung (Kap. 15)", gruppe: "Regler", zustand: "nm", zustandText: "noch nicht programmiert", satz: "Was eine Stellschraube am Engpass auf die anderen Glieder, die Unterkunft und die LV-Hülle wirkt. Die Raten zwischen zwei Gliedern sind gemessen (nach Datum gepaart); die Wirkung einer Einstellung auf die anderen Glieder rechnet der Code nicht durch — darum gestrichelt.", fakten: [["Gemessen", "lernen.js#querwirkung (Raten, 6 Wochen)"], ["Fehlt", "Querwirkung einer Einstellung (P §15 „später“)"], ["Konzept", "Kap. 3 und Kap. 15"]], datei: "src/modules/zwillingRegler/leitstand/lernen.js", funktion: "querwirkung · querwirkungStunden (nur Raten)" };
    if (id === "matrix") return { name: "Einstellung auf einer Seite", art: "Matrix der Profile (Kap. 15)", gruppe: "Blicke", zustand: "ok", zustandText: "programmiert", satz: "Eine Zeile je Profil: Träger (gezählt, nie genannt), Vertretung, Ziele, Stufe der Selbstständigkeit — höchstens drei Einstellungen je Profil. In der App: Zwilling-Steuerung › Übersicht und „Einstellen“.", fakten: [["Profile", String(PROFILE().length)], ["Vertretung", "Vorschlag des Codes, erst eine Geste der Leitung setzt ihn"], ["Autonomie: zwei Skalen übereinander", "Zwilling 1–5 ↔ Netz 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch · 3 Auto (EB-07)"], ["Portées der Fristen und Schalter", "Unternehmen · Projekt · Profil: die genaueste gewinnt (EB-06)"]], schluessel: "zwilling:regler_eine_seite_1213", datei: "src/modules/zwillingRegler/etape7/ReglerSeite.jsx", funktion: "Uebersicht · eineSeite/EineSeite.jsx · vertretungVorschlag.js#VERTRETUNG_VORSCHLAG" };
    if ((m = /^matrix\.([a-z]+)$/.exec(id))) { const z = matrixZeile(m[1]); if (!z) return null; return { name: `Einstellung · ${z.profil}`, art: "Zeile der Matrix (Kap. 15)", gruppe: "Blicke", zustand: z.lohn ? "nm" : "ok", zustandText: z.lohn ? "Lohn · ohne Link" : "programmiert", lohn: z.lohn, satz: `${z.profil}: ${z.ziele} Ziele (${z.messbar} messbar), Vertretung ${z.vertretung}, Selbstständigkeit ${z.stufe}. Der Träger wird gezählt, nie genannt.`, fakten: [["Träger", z.traeger], ["Vertretung", z.vertretung], ["Ziele", `${z.ziele} (${z.messbar} messbar)`], ["Stufe", z.stufe]], datei: "src/modules/zwillingRegler/etape7/ReglerSeite.jsx", funktion: "Uebersicht (Träger, Vertretung, eigene Fristen, Stufen)" }; }
    if (id === "zeit.montag") return { name: "▶ Montag 05:40 → 05:52", art: "Der Montagmorgen (Kap. 16)", gruppe: "Zeit", zustand: "ok", zustandText: "Übungswelt · erfunden", satz: "Der Knopf spielt den Montagmorgen Minute für Minute in der Übungswelt: Krankmeldung, Wirkung, drei Ersatzleute, eine Karte, alles zugleich, Bestätigung. Nichts wird in echt berührt.", fakten: [["05:40", "Krankmeldung · Wirkung"], ["05:41", "drei Ersatzleute"], ["05:43", "eine Karte (Konzept; im Code: Ausnahme mit Optionen)"], ["05:44", "alles zugleich, erst nach Ja"], ["05:52", "Bestätigung · grün · Gedächtnis"], ["Baustelle", "Baustelle B (erfunden)"]], datei: "src/lib/impakt.js", funktion: "abwesenheitsImpakt · lib/ketten/abwesenheit.js · verhalten/ersatzNachWirkung.js#ersatzFuerAusfall" };
    if (id === "zeit.montag.ersatz") return { name: "Drei mögliche Ersatzleute", art: "Geisterzüge am Bahnsteig (Kap. 16, 05:41)", gruppe: "Montag", zustand: "zb", zustandText: "Vorschlag", satz: "Drei mögliche Ersatzleute (gezählt, nicht genannt) als durchsichtige Züge am Bahnsteig der Einsatzleitung. Die schon bestätigten Schichten behalten ihr Schloss. Nichts startet ohne Ja.", fakten: [["Ersatz", "höchstens 3 (impakt.js: ersatzKandidaten.slice(0, 3))"], ["Bestätigt", "bleibt fest (Schloss)"]], datei: "src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js", funktion: "ersatzFuerAusfall · ersatzZeilen" };
    if (id === "zeit.leiter") return { name: "Leiter der Etappen", art: "Umsetzung über die Zeit (Kap. 17)", gruppe: "Etappen", zustand: "zb", zustandText: "teilweise", satz: "In der Südost-Ecke liegen die Etappen als Leitern am Boden: Netz-Etappen 0–8, die Audits und Nachhol-Schichten vom 13.12., das Planspiel 0 bis D, und was auf „später“ verschoben ist. Gestrichelt = geplant, noch nicht programmiert.", fakten: [["Etappen", String(PHASEN.length)], ["Gestrichelt", String(PHASEN.filter((p) => p[3] === "P").length)]], datei: "docs/planspiel-1215/inventar/7-ebenen-phasen.md", funktion: "Phasen PH-…" };
    if (/^zeit\.ph\./.test(id)) { const q = PH_POS.get(id); if (!q) return null; const [ph, name, text, status, , key, el] = q.p;
      return { name: `${name}`, art: `Etappe · ${LEITER[q.p[4]].kopf}`, gruppe: "Etappen", zustand: status === "OK" ? "ok" : status === "TEIL" ? "zb" : "nm", zustandText: status === "OK" ? "fertig" : status === "TEIL" ? "teilweise" : "geplant, noch nicht programmiert", satz: `${name}: ${text}`, fakten: [["Inventar", ph], ["Schlüssel", key], ...el.map((e) => [e, PH_TEXT[e] || ""])], datei: "docs/planspiel-1215/inventar/7-ebenen-phasen.md", funktion: ph }; }
    return null;
  }
  function info(id, ctx) {
    A = ctx.A; if (ctx.S) S = ctx.S;
    if (!IDS.has(id)) return null;
    const i = infoNeu(id) || infoAlt(id, ctx); if (!i) return null;
    const mt = meta(id), oe = mt.programmiert && !i.lohn ? OEFF(id) : null;
    const inv = INV[id] || (/^matrix\./.test(id) ? [] : []);
    return { ...i, ...mt, ...(oe ? { oeffnen: oe } : {}), fakten: [...(i.fakten || []), ...inv.map((t) => ["Inventar", t]), ...(mt.programmiert ? [] : [["Stand", "noch nicht programmiert"]])] };
  }

  // ---------- bezug V9 ----------
  function bezugNeu(id) {
    let m;
    const PH_IDS = [...PH_POS.keys()];
    if (id === "sicht.leitstand") return leitstandLicht();
    if (id === "sicht.mein") return meinLicht();
    if (id === "sicht.regler") return reglerZiel("g3");
    if (id === "zeit.achse") return [...TEMPO.map((k) => `zeit.v.${k}`), ...TEMPO.map((k) => `zeit.zoom.${k}`), "zeit.soll.1", "zeit.soll.2", "zeit.soll.3", "zeit.lernband", "rk.lernen", "rk.alarm", "prof.chefin"];
    if ((m = /^zeit\.soll\.(\d)$/.exec(id))) { const n = +m[1]; return [`zeit.v.${TEMPO[n - 1]}`, `zeit.v.${TEMPO[n]}`, `zeit.zoom.${TEMPO[n - 1]}`, `zeit.zoom.${TEMPO[n]}`, "rk.ziel", ...(n === 1 ? ["prof.chefin", "soll.rang.1", "soll.rang.4"] : n === 2 ? ["bs.A", "bs.B", "bs.C", "lv"] : ["prof.einsatzleiter", "g3", "soll.g3"]), ...[1, 2, 3, 4, 5, 6].map((r) => `soll.rang.${r}`)]; }
    if (id === "zeit.lernband") return ["rk.lernen", "zeit.v.unternehmen", "rk.ziel", "prof.chefin", "zeit.rueckblick", "zeit.historie", "org.gedaechtnis"];
    if ((m = /^zeit\.zoom\.([a-z]+)$/.exec(id))) return [`zeit.v.${m[1]}`, "zeit.achse", ...({ unternehmen: ["rk.lernen", "zw.tuerme", "zeit.soll.1", "prof.chefin"], projekt: ["bs.B", ...KETTE_IDS(), "lv", "zeit.soll.1", "zeit.soll.2"], profil: ["prof.einsatzleiter", "zeit.soll.2", "zeit.soll.3", "matrix.einsatzleiter"], schicht: ["bs.B", "kette.abwesenheit", "g2", "g3", "zeit.soll.3", "zeit.montag"] }[m[1]] || [])];
    if (id === "zeit.quer") { let e = 3; try { e = A.kette().engpass || 3; } catch (err) { e = 3; } return [`g${e}`, `g${e + 1}`, `g${e + 2}`, "bed.unterkunft", "lv", "sicht.regler", "rk.hebel"]; }
    if (id === "matrix") return [...PROFILE().map((p) => `matrix.${p}`), "regler.uebersicht", "regler.einstellen", "regler.autonomie", "sicht.regler", "zeit.zoom.unternehmen"];
    if ((m = /^matrix\.([a-z]+)$/.exec(id))) return [`prof.${m[1]}`, `prof.${VERTRETUNG[m[1]]}`, `ver.${m[1]}.${VERTRETUNG[m[1]]}`, "matrix", "regler.uebersicht", ...(((A.stadt().profile || {})[m[1]] || { ziele: [] }).ziele.map((_, i) => `ziel.${m[1]}.${i + 1}`))];
    if ((m = /^prof\.([a-z]+)$/.exec(id)) && VERTRETUNG[m[1]]) return [`matrix.${m[1]}`];
    if (id === "zeit.montag") return [...new Set(MONTAG.flatMap((s) => s.licht))].filter((x) => x !== "zeit.montag");
    if (id === "zeit.montag.ersatz") return ["zeit.montag", "prof.einsatzleiter", "kette.abwesenheit", "bs.B", "uw.3"];
    if (id === "zeit.leiter") return PH_IDS;
    if (/^zeit\.ph\./.test(id)) { const q = PH_POS.get(id); const k = q && q.p[4]; return [...PH_IDS.filter((x) => PH_POS.get(x).p[4] === k && x !== id), "zeit.leiter", ...(k === "netz" ? ["fn.einsatzleitung", "zw.netz"] : k === "q" ? ["zw.regler", "zw.leitstand"] : k === "planspiel" ? ["zeit.band"] : ["uw.kopie", "zeit.quer"])]; }
    if (id === "rk.lernen") return ["zeit.lernband"];
    if (id === "rk.alarm") return ["zeit.achse"];
    if (id === "g3" || id === "kette.abwesenheit" || id === "bs.B") return ["zeit.montag"];
    return [];
  }
  function bezug(id, ctx) {
    A = ctx.A; if (ctx.S) S = ctx.S;
    let r = []; try { r = bezugAlt(id, ctx); } catch (e) { r = []; }
    let n = []; try { n = bezugNeu(id); } catch (e) { n = []; }
    return da([...new Set([...r, ...n])]);
  }

  // ---------- Gesten (V9) ----------
  function warum(id) {
    let m;
    if ((m = /^zeit\.soll\.(\d)$/.exec(id))) return da([id, ...[+m[1] - 1, +m[1] - 2].filter((n) => n >= 1).map((n) => `zeit.soll.${n}`), "rk.ziel", "soll.rang.1", "prof.chefin"]);
    if ((m = /^zeit\.(v|zoom)\.([a-z]+)$/.exec(id))) { const i = TEMPO.indexOf(m[2]); return da([id, ...TEMPO.slice(0, i).reverse().map((k) => `zeit.v.${k}`), "rk.ziel", "prof.chefin"]); }
    if (/^zeit\.montag/.test(id)) return da([id, "g3", "kette.abwesenheit", "bs.B", "prof.mitarbeiter", "stoer.krank"]);
    if (id === "zeit.quer") return da([id, "g3", "rk.hebel", "rk.ziel"]);
    if ((m = /^matrix\.([a-z]+)$/.exec(id))) return da([id, `prof.${m[1]}`, "regler.uebersicht", "prof.chefin"]);
    if (/^zeit\.geist\./.test(id)) return da([id, "zeit.rueckblick", "uw.5", "regler.fristen"]);
    return null;
  }
  function verlauf(id) {
    if (/^zeit\.montag/.test(id)) return MONTAG.map((s) => ({ t: `Mo ${s.t}`, text: s.text, ids: s.licht }));
    if (/^zeit\.ph\./.test(id) || id === "zeit.leiter") return PHASEN.map((p) => ({ t: p[1], text: p[2], ids: [phId(p[0])] }));
    if (/^zeit\.(kw\d+|geist\.kw\d+|rueckblick)$/.test(id)) return WOCHEN.filter((w) => w.art === "rb" || w.art === "jetzt").map((w) => ({ t: w.kw, text: `${w.von}–${w.bis}`, ids: [`zeit.${w.id}`] }));
    return null;
  }
  function undWenn(id) {
    if (/^zeit\.montag/.test(id)) return { text: "Und wenn kein Ersatz kommt? Der Vergleich im Regler legt „heute“ und „Personal fällt aus“ nebeneinander.", ids: da(["uw.2", "g2", "g3", "bs.B", "prof.einsatzleiter"]), simulator: "uw.2" };
    if (/^zeit\.(soll|v|zoom)\./.test(id) || id === "zeit.quer") return { text: "Und wenn das Soll enger wäre? „Einstellung testen“ spielt die letzten 4 Wochen mit dem neuen Wert nach.", ids: da(["uw.5", ...GEIST_IDS, "g3"]), simulator: "uw.5" };
    if (/^matrix\./.test(id)) return { text: "Und wenn dieses Profil fehlt? „Was wäre, wenn?“ im Netz zeigt, welche Abläufe stehen bleiben und wer über die Vertretung übernimmt.", ids: da(["uw.6", id.replace("matrix.", "prof.")]), simulator: "uw.6" };
    if (/^zeit\.(kw5[0-1]|vorwoche|rueckblick|geist\.)/.test(id)) return { text: "Und wenn die Vorwoche anders gelaufen wäre? Die Übungswelt spielt sie nach, ohne etwas zu übernehmen.", ids: da(["uw.7", "uw.5", "zeit.kw50"]), simulator: "uw.7" };
    return null;
  }
  // innen : beim ersten Klick die „Innenansicht“ im Gruppen-Objekt der Seite (wird beim Zurück geleert)
  function innen(id, gruppe) {
    if (!gruppe || !gruppe.add) return;
    let m;
    try {
      if ((m = /^zeit\.(v|zoom)\.([a-z]+)$/.exec(id))) { const d = TAKT[m[2]], sp = speed(m[2]);
        const r = new (T().Mesh)(new (T().TorusGeometry)(d.r + 0.6, 0.05, 6, 48), M("zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 1.6, deckkraft: 0.8 })); r.rotation.x = Math.PI / 2; r.position.set(TURM.x, d.y, TURM.z); gruppe.add(r);
        gruppe.add(Z.label(`<b>${esc(sp.t)}</b> · Rhythmus ${esc(sp.takt)} · Totzeit ${esc(sp.warte)}<br><span class="klein">Hebel: ${esc(sp.hebel)}</span>`, TURM.x - 6, d.y + 0.8, TURM.z + 1, { cls: "t pill", lod: 2 })); return; }
      if (/^zeit\.montag/.test(id)) { const y = YB - 2.4, z = ZB + 2.6, x0 = X(0.02) - 4; MONTAG.forEach((s, i) => { gruppe.add(Z.kugel(x0 + i * 1.7, y, z, 0.14, "zw-gold", { leuchtStaerke: 1.8 })); gruppe.add(Z.label(s.t, x0 + i * 1.7, y - 0.5, z, { cls: "zahl", lod: 3 })); }); return; }
      if ((m = /^matrix\.([a-z]+)$/.exec(id))) { const p = Z.wo(`prof.${m[1]}`), z = matrixZeile(m[1]); if (!p || !z) return;
        const b = box(4.2, 0.08, 1.4, "#2E3846", { leucht: farbe("zw-gold"), leuchtStaerke: 0.15, deckkraft: 0.9 }); b.position.set(p.x, 5.2, p.z); gruppe.add(b);
        gruppe.add(Z.label(`<b>${esc(z.profil)}</b><br>Träger: gezählt · Vertretung ${esc(z.vertretung)}<br>${z.ziele} Ziele · ${esc(z.stufe)}`, p.x, 5.8, p.z, { cls: z.lohn ? "t lohn" : "t pill", lod: 2 })); return; }
      if (id === "zeit.quer" || id === "sicht.regler") { GEIST_IDS.forEach((g, i) => { const p = Z.wo(g); if (p) gruppe.add(Z.label(`KW ${47 + i}`, p.x, 2.2, p.z, { cls: "zahl", lod: 3 })); }); }
    } catch (e) { /* die Innenansicht ist ein Zusatz : nie ein Fehler */ }
  }

  Z.schicht({ name: "zeit", plaetze, bauen, bezug, info, warum, verlauf, undWenn, innen });
})();
