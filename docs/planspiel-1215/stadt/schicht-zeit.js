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
    if (w <= -4) return 2 + (Math.max(-12, w) + 12) * 1.75;
    if (w <= 0) return 16 + (w + 4) * 6;
    if (w <= 1) return 40 + w * 8;
    if (w <= 5) return 48 + (w - 1) * 6;
    return 72 + 26 * Math.log(1 + Math.min(W_ENDE, w) - 5) / Math.log(1 + W_ENDE - 5);
  }
  const YB = 16.9, ZB = -4.8;                 // le faisceau de l'Zeitband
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
    schicht: { y: 3.1, r: 1.5, grad: 14, tempo: 0.33, datei: "src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js", funktion: "ersatzNachWirkung · ersatzFuerAusfall", zoom: 5 },
    profil: { y: 6.1, r: 2.1, grad: 48, tempo: 0.11, datei: "src/modules/zwillingRegler/etape4/profilRegelkreis.js", funktion: "PROFIL_REGELKREISE (Mein Regelkreis)", zoom: 3 },
    projekt: { y: 9.1, r: 2.7, grad: 96, tempo: 0.045, datei: "src/modules/zwillingRegler/leitstand/kette.js", funktion: "verlusteJeGlied (Kette je Baustelle) · projekte/sollLvGruppen1212.js#LV_GRUPPEN", zoom: 2 },
    unternehmen: { y: 12.1, r: 3.3, grad: 150, tempo: 0.018, datei: "src/modules/zwillingRegler/stundenKette.js", funktion: "ketteSumme (Gesamt-Soll der Kette)", zoom: 1 },
  };
  const TURM = { x: 113.2, z: -1.6 };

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
  const SX = 110.4, SZ0 = 11.5, SDZ = 6.4;     // Probebahnhof : stations à x 110.4, z 11.5 … 49.9
  const HUB = { x: 110.6, z: 4.6 };
  const BAND = { ja: ["ok", "mit dem gemeinsamen Simulator verbunden"], teil: ["zb", "teilweise verbunden, rechnet noch selbst"], iso: ["nm", "isoliert, eigener Rechner"] };

  // ---------- helpers ----------
  const IDS = new Set();
  const P = (id, x, y, z) => { Z.platz(id, x, y, z); IDS.add(id); };
  const farbe = (c) => Z.farbe(c);
  const M = (c, o = {}) => Z.mat(typeof c === "string" ? farbe(c) : c, o);
  function box(w, h, d, c, o = {}) { return new (T().Mesh)(new (T().BoxGeometry)(w, h, d), M(c, o)); }
  function linie(pts, c, o = {}) { const l = new (T().Line)(new (T().BufferGeometry)().setFromPoints(pts), Z.linienMat(farbe(c), o)); if (o.gestrichelt) l.computeLineDistances(); return l; }
  function kanten(geo, c, o = {}) { const l = new (T().LineSegments)(new (T().EdgesGeometry)(geo), Z.linienMat(farbe(c), o)); if (o.gestrichelt) l.computeLineDistances(); return l; }
  const L = (gr, html, x, y, z, o) => { const l = Z.label(html, x, y, z, o); gr.add(l); return l; };
  const gold = (rid) => (A && A.goldwert ? A.goldwert(rid) : null);
  const periode = (rid) => { const g = gold(rid); return g ? g.periode : "nicht gelesen"; };
  const korr = (n) => { const k = A.korrektur(n); return k.fertig ? `Korrektur ${n}: ${k.stand}` : `Korrektur ${n}: ${k.stand}`; };
  const anschluss4 = () => { const k = A.stadt() && A.stadt().konzept; const a = k && (k.anschluesse || []).find((x) => x.nr === 4); return a ? a.status : "nein"; };
  const speed = (id) => { const k = A.stadt() && A.stadt().konzept; return ((k && k.geschwindigkeiten) || []).find((g) => g.id === id) || { t: id, takt: "", warte: "", hebel: "" }; };
  const da = (ids) => ids.filter((x) => IDS.has(x) || Z.wo(x));

  // ---------- 1er passage : les points d'ancrage (dans le plan 2D : x ≤ 105, z ≥ −6) ----------
  function plaetze(ctx) {
    A = ctx.A;
    P("zeit.band", 50, YB, ZB);
    P("zeit.historie", X(-8), YB, ZB);
    P("zeit.rueckblick", X(-2), YB + 1.6, ZB);
    WOCHEN.forEach((w) => P(`zeit.${w.id}`, (X(w.w) + X(w.w + 1)) / 2, YB + 0.8, ZB));
    P("zeit.jetzt", X(0.033), YB + 2.2, ZB + 0.4);
    P("zeit.frische", X(0.033) + 2.4, YB + 3.4, ZB + 0.5);
    P("zeit.28", X(3), YB + 1.6, ZB);
    P("zeit.vorschau", X(20), YB, ZB);
    P("zeit.monat", X(MONATSENDE[1]), YB + 1.4, ZB);
    P("zeit.regler", X(0.5), YB - 0.6, ZB + 1.0);
    ZEITRAEUME.forEach(([k], i) => P(`zeit.${k}`, X(-0.5 + i), YB - 0.6, ZB + 1.0));
    FENSTER.forEach((f, i) => P(`zeit.f.${f.id}`, X(f.w0), YB + 4.2 + i * 0.62, ZB - 1.2));
    ["kw47", "kw48", "kw49", "kw50"].forEach((k, i) => P(`zeit.geist.${k}`, 17 + i * 20, 0.8, 22.9));
    // Takt-Turm (Ostrand) : ancres sur le bord du plan
    ["schicht", "profil", "projekt", "unternehmen"].forEach((k, i) => P(`zeit.v.${k}`, 105, TAKT[k].y, -5.6 + i * 1.1));
    P("zeit.lernen", 105, 15.2, -1.2);
    P("uw.kopie", 105, 1.5, HUB.z);
    P("uw.geste", 105, 1, 1.4);
    SIM.forEach((s, i) => P(`uw.${s.n}`, 105, 1.2, SZ0 + i * SDZ));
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
  }

  // ===== Das Zeitband (Nordhimmel) =====
  function zeitband() {
    const band = new (T().Group)();
    // le faisceau, segment par segment : Historie grau · Rückblick Geister · diese Woche Gold · 28 Tage Gold durchsichtig · Vorschau verblassend
    const seg = (x0, x1, c, o = {}) => { const b = box(x1 - x0 - 0.12, 0.3, 1.3, c, o); b.position.set((x0 + x1) / 2, YB, ZB); return b; };
    const hist = new (T().Group)(); hist.add(seg(X(-12), X(-4), "z-nm", { deckkraft: 0.55 }));
    for (let w = -12; w < -4; w += 1) { const t = box(0.08, 0.5, 1.0, "z-nm", { deckkraft: 0.7 }); t.position.set(X(w), YB + 0.3, ZB); hist.add(t); }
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
        L(G, `<b>${wk.kw}</b>`, (x0 + x1) / 2 + 1.4, YB + 0.8, ZB + 0.6, { k: id, lod: 3, cls: "t" });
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
    L(G, `<b>Diese Woche</b><br><span class="klein">${esc(A.welt().kw)} · ${esc(A.welt().von)}–${esc(A.welt().bis)}</span>`, X(0.5), YB + 3.2, ZB - 0.2, { k: "zeit.kw51", lod: 2, cls: "t" });

    // Vorschau bis 365 Tage : faisceau qui s'efface, une coche par semaine, les mois
    const vor = new (T().Group)();
    const stufen = 6; for (let i = 0; i < stufen; i += 1) { const a = 5 + ((W_ENDE - 5) * i) / stufen, b = 5 + ((W_ENDE - 5) * (i + 1)) / stufen; vor.add(seg(X(a), X(b), "zw-gold", { deckkraft: 0.26 - i * 0.035, leucht: farbe("zw-gold"), leuchtStaerke: 0.4 })); }
    const tickGeo = new (T().BoxGeometry)(0.05, 0.32, 0.8), tickMat = M("zw-gold", { deckkraft: 0.35, leucht: farbe("zw-gold"), leuchtStaerke: 0.4 });
    for (let w = 6; w <= 52; w += 1) { const t = new (T().Mesh)(tickGeo, tickMat); t.position.set(X(w), YB + 0.3, ZB); vor.add(t); }
    MONATE.forEach(([m, w]) => { const t = box(0.07, 0.8, 1.1, "zw-gold", { deckkraft: 0.55, leucht: farbe("zw-gold"), leuchtStaerke: 0.6 }); t.position.set(X(w), YB + 0.45, ZB); vor.add(t); });
    const ende = box(0.14, 1.6, 1.3, "zw-gold", { deckkraft: 0.6, leucht: farbe("zw-gold"), leuchtStaerke: 0.8 }); ende.position.set(X(W_ENDE), YB + 0.6, ZB); vor.add(ende);
    mk(vor, "zeit.vorschau");
    [["Feb", 7], ["Apr", 15.4], ["Jul", 28.4], ["Okt", 41.6]].forEach(([m, w]) => L(G, m, X(w), YB + 1.15, ZB + 0.3, { k: "zeit.vorschau", lod: 5, cls: "klein" }));
    L(G, "<b>Vorschau bis 365 Tage</b><br><span class=\"klein\">Nachweise · TÜV · Führerschein · Material, die ablaufen</span>", X(24), YB + 2.35, ZB, { k: "zeit.vorschau", lod: 2, cls: "t" });
    L(G, "365 Tage", X(W_ENDE), YB + 1.75, ZB + 0.3, { k: "zeit.vorschau", lod: 4, cls: "zahl" });

    // Monatsabschluss : arches grises (Lohn-Monat, sans lien) avec cadenas
    MONATSENDE.forEach((w) => {
      const g = new (T().Group)(), x = X(w);
      const bogen = new (T().Mesh)(new (T().TorusGeometry)(0.95, 0.08, 8, 24, Math.PI), M("z-nm", { deckkraft: 0.9 })); bogen.position.set(x, YB, ZB); g.add(bogen);
      g.add(schloss(x, YB + 1.25, ZB + 0.05, 0.85));
      mk(g, "zeit.monat", { lohn: true });
    });
    L(G, "<b>Monatsabschluss</b><br><span class=\"lohn\">Lohn · grau, ohne Link</span>", X(MONATSENDE[1]), YB + 3.15, ZB + 0.2, { k: "zeit.monat", lod: 3, cls: "lohn", lohn: true });

    // Jetzt : colonne de lumière dorée qui pulse
    const xj = X(0.033), jetzt = new (T().Group)();
    const saeule = new (T().Mesh)(new (T().CylinderGeometry)(0.09, 0.09, 6.4, 10), M("zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 2.2 })); saeule.position.set(xj, YB + 1.1, ZB + 0.4); jetzt.add(saeule);
    const halo = new (T().Mesh)(new (T().CylinderGeometry)(0.32, 0.32, 6.4, 16, 1, true), M("zw-gold", { deckkraft: 0.16, leucht: farbe("zw-gold"), leuchtStaerke: 1.2 })); halo.position.copy(saeule.position); jetzt.add(halo);
    const kopf = Z.kugel(xj, YB + 4.35, ZB + 0.4, 0.26, "zw-gold", { leuchtStaerke: 2.4 }); jetzt.add(kopf);
    mk(jetzt, "zeit.jetzt");
    if (!Z.ruhig()) Z.tick((dt, t) => { const s = 1 + 0.35 * Math.abs(Math.sin(t * 1.6)); halo.scale.set(s, 1, s); kopf.material.emissiveIntensity = 1.6 + Math.sin(t * 3.2); });
    L(G, `<b>Jetzt</b> · ${esc(A.welt().stand)}`, xj, YB + 5.0, ZB + 0.4, { k: "zeit.jetzt", lod: 2, cls: "t pill" });

    // Frische : horloge (veraltet ab 24 Std.)
    const fr = new (T().Group)(), fx = xj + 2.4, fy = YB + 3.4, fz = ZB + 0.5;
    const scheibe = new (T().Mesh)(new (T().CircleGeometry)(0.55, 32), M("#F3EEDD", { leucht: farbe("z-ok"), leuchtStaerke: 0.3 })); fr.add(scheibe);
    const rand = new (T().Mesh)(new (T().TorusGeometry)(0.58, 0.05, 8, 32), M("z-ok", { leucht: farbe("z-ok"), leuchtStaerke: 1.2 })); fr.add(rand);
    const zg1 = box(0.05, 0.34, 0.03, "#1A2028"); zg1.position.set(0, 0.14, 0.03); fr.add(zg1);
    const zg2 = box(0.26, 0.05, 0.03, "#1A2028"); zg2.position.set(0.1, 0, 0.03); fr.add(zg2);
    // le quart de cadran au-delà de 24 Std. : ambre
    const warn = new (T().Mesh)(new (T().RingGeometry)(0.62, 0.74, 24, 1, Math.PI * 0.5, Math.PI * 0.5), M("z-zb", { leucht: farbe("z-zb"), leuchtStaerke: 0.9, deckkraft: 0.8 })); fr.add(warn);
    fr.position.set(fx, fy, fz); fr.rotation.x = -0.45; mk(fr, "zeit.frische");
    L(G, `frisch · veraltet ab ${C.frisch} Std.`, fx + 0.2, fy - 1.0, fz + 0.2, { k: "zeit.frische", lod: 4, cls: "ok" });

    // Zeitregler du Leitstand : Vorwoche · diese Woche · nächste Woche
    const rx0 = X(-0.5), rx1 = X(1.5), ry = YB - 0.55, rz = ZB + 1.05;
    const schiene = box(rx1 - rx0 + 0.8, 0.12, 0.22, "#3A4554", { metall: 0.5 }); schiene.position.set((rx0 + rx1) / 2, ry, rz); mk(schiene, "zeit.regler");
    const knopf = box(0.9, 0.42, 0.5, "zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.9, metall: 0.5 }); knopf.position.set(X(0.5), ry + 0.1, rz); mk(knopf, "zeit.woche");
    ZEITRAEUME.forEach(([k, t], i) => {
      const x = X(-0.5 + i); const n = Z.kugel(x, ry, rz, 0.17, i === 1 ? "zw-gold" : "#C9D2DE", { leuchtStaerke: 0.9 }); mk(n, `zeit.${k}`);
      L(G, t, x, ry - 0.55, rz + 0.25, { k: `zeit.${k}`, lod: 3, cls: i === 1 ? "t" : "klein" });
    });

    // Zeitfenster : sur quel intervalle chaque chiffre du registre est calculé
    FENSTER.forEach((f, i) => {
      const y = YB + 4.2 + i * 0.62, z = ZB - 1.2, g = new (T().Group)();
      const strecke = (w0, w1) => { const x0 = X(w0), x1 = Math.max(X(w1), X(w0) + 0.35); g.add(linie([Z.V(x0, y - 0.22, z), Z.V(x0, y, z), Z.V(x1, y, z), Z.V(x1, y - 0.22, z)], f.farbe, { deckkraft: 0.95 })); const b = box(x1 - x0, 0.07, 0.07, f.farbe, { leucht: farbe(f.farbe), leuchtStaerke: 0.9 }); b.position.set((x0 + x1) / 2, y, z); g.add(b); };
      strecke(f.w0, f.w1); (f.w2 || []).forEach((w) => strecke(w, w + 0.14));
      mk(g, `zeit.f.${f.id}`);
      L(G, esc(f.t) + (f.korr && !A.korrektur(f.korr).fertig ? ` <span class="warn">· K${f.korr}</span>` : ""), X(f.w0) - 0.3, y, z, { k: `zeit.f.${f.id}`, lod: 4, cls: "klein" });
    });
    L(G, "<b>Zeitfenster der Zahlen</b>", X(-12) + 1, YB + 4.2 + FENSTER.length * 0.62 + 0.5, ZB - 1.2, { k: "zeit.band", lod: 3, cls: "t" });

    mk(band, "zeit.band");
    L(G, "Die Zeit", X(-12) + 1.5, YB + 3.4, ZB, { cls: "gross", lod: 1 });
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
        const w = new (T().Mesh)(wagenGeo, mat); const e = new (T().LineSegments)(kantenGeo, Z.linienMat(farbe("#E6EEF8"), { deckkraft: 0.55 + i * 0.08 })); w.add(e); g.add(w); wagen.push(w);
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
    const mast = new (T().Mesh)(new (T().CylinderGeometry)(0.14, 0.2, 15.6, 10), M("#8A94A3", { metall: 0.6, rau: 0.4 })); mast.position.set(x, 7.8, z); G.add(mast);
    L(G, "<b>Takt · vier Geschwindigkeiten</b>", x - 4.6, 16.6, z + 1.2, { k: "zeit.v.unternehmen", lod: 2, cls: "t pill" });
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
      L(G, `<b>${esc(sp.t)} · ${esc(sp.takt)}</b><br><span class="grau">Totzeit ${esc(sp.warte)}</span>`, x - d.r - 2.6, d.y + 0.2, z + 0.6, { k: id, lod: 3, cls: "t" });
    });
    // la cinquième boucle : lente, dorée ; cadran du facteur 0,5–1,5 ; carte « neuer Gesamt-Soll · Vorschlag »
    const g = new (T().Group)(), yl = 15.2, rl = 4.0;
    const ring = new (T().Mesh)(new (T().TorusGeometry)(rl, 0.1, 8, 72), M("zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.7, metall: 0.6, rau: 0.3 })); ring.rotation.x = Math.PI / 2; ring.position.set(x, yl, z); g.add(ring);
    const licht = Z.kugel(x + rl, yl, z, 0.22, "zw-gold", { leuchtStaerke: 2.6 }); g.add(licht);
    if (!Z.ruhig()) Z.tick((dt, t) => { const a = t * 0.008 * Math.PI * 2; licht.position.set(x + Math.cos(a) * rl, yl, z + Math.sin(a) * rl); });
    // cadran : demi-cercle 0,5 → 1,5 ; aiguille grise (Übungswelt : zu wenig Verlauf, nicht gelesen)
    const dial = new (T().Group)(); dial.position.set(x, yl + 1.25, z + 0.3); dial.rotation.x = -0.35;
    dial.add(new (T().Mesh)(new (T().RingGeometry)(0.7, 0.95, 32, 1, 0, Math.PI), M("#2A3340", { deckkraft: 0.9 })));
    dial.add(new (T().Mesh)(new (T().RingGeometry)(0.95, 1.02, 32, 1, 0, Math.PI), M("zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.8 })));
    [0, 0.5, 1].forEach((f) => { const a = Math.PI * f, t = box(0.04, 0.26, 0.02, "zw-gold"); t.position.set(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0.02); t.rotation.z = a - Math.PI / 2; dial.add(t); });
    const nadel = box(0.05, 0.78, 0.03, "z-nm", { deckkraft: 0.8 }); nadel.position.set(0, 0.39, 0.04); dial.add(nadel);
    g.add(dial);
    const karte = box(1.3, 0.05, 0.9, "#FFF4D6", { leucht: "#FFE6A8", leuchtStaerke: 0.6 }); karte.position.set(x - rl - 0.4, yl + 0.4, z + 1.2); karte.rotation.set(-0.9, 0.2, 0.1); g.add(karte);
    g.add(schloss(x - rl + 0.35, yl + 0.55, z + 1.3, 0.75));
    mk(g, "zeit.lernen");
    L(G, `<b>Fünfte Schleife · lernt jeden Monat</b><br><span class="klein">Faktor ${C.fMin}–${C.fMax} · <span class="grau">nicht gelesen</span></span>`, x + 0.4, yl + 2.6, z + 0.3, { k: "zeit.lernen", lod: 2, cls: "t" });
    L(G, "neuer Gesamt-Soll · nur Vorschlag", x - rl - 0.6, yl - 0.35, z + 1.4, { k: "zeit.lernen", lod: 4, cls: "warn" });
  }

  // ===== Der Probebahnhof „Und wenn?“ (Ostrand) =====
  const STATION = (s) => ({ x: SX, z: SZ0 + (s.n - 1) * SDZ });
  function probebahnhof() {
    // voie d'essai, du simulateur commun jusqu'au dernier atelier
    const gleis = Z.gleis([[107.7, HUB.z + 0.6], [107.7, SZ0 + 6 * SDZ + 2.4]], { farbe: "#C9D2DE" }); G.add(gleis);
    G.add(Z.boden(106.6, 2.2, 6.4, 51.6, "#151B23"));
    L(G, "Und wenn?", SX - 1.2, 9.2, 30, { cls: "gross", lod: 1 });
    // le simulateur commun (Anschluss 4) : coupole de verre ; couronne pointillée = « eine Kopie der Minute », pas programmée
    const a4 = anschluss4(), hub = new (T().Group)();
    const kuppel = new (T().Mesh)(new (T().SphereGeometry)(1.7, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M("#BDEBFF", { deckkraft: 0.28, leucht: "#7FB8D8", leuchtStaerke: 0.35, metall: 0.2, rau: 0.15 })); kuppel.position.set(HUB.x, 0.1, HUB.z); hub.add(kuppel);
    const sockelK = kanten(new (T().CylinderGeometry)(1.72, 1.72, 0.25, 28, 1, true), "#C9D2DE", { deckkraft: 0.8 }); sockelK.position.set(HUB.x, 0.2, HUB.z); hub.add(sockelK);
    for (let i = 0; i < 5; i += 1) { const m = box(0.36, 0.2 + (i % 3) * 0.18, 0.36, "#DDE6F2", { deckkraft: 0.45, leucht: "#AFC3DD", leuchtStaerke: 0.4 }); m.position.set(HUB.x - 0.7 + (i % 3) * 0.7, 0.25, HUB.z - 0.4 + Math.floor(i / 3) * 0.8); hub.add(m); }
    const krone = []; for (let i = 0; i <= 48; i += 1) { const a = (i / 48) * Math.PI * 2; krone.push(Z.V(HUB.x + Math.cos(a) * 2.3, 2.15, HUB.z + Math.sin(a) * 2.3)); }
    hub.add(linie(krone, a4 === "an" ? "zw-gold" : "#C9D2DE", { gestrichelt: a4 !== "an", deckkraft: 0.95 }));
    mk(hub, "uw.kopie");
    L(G, `<b>Ein Simulator · Anschluss 4</b><br><span class="${a4 === "an" ? "ok" : "grau"}">${a4 === "an" ? "eine Kopie" : "gleiche Kopie: noch nicht programmiert"}</span>`, HUB.x - 0.6, 3.4, HUB.z, { k: "uw.kopie", lod: 2, cls: "t" });
    // la geste « Und wenn? » sur chaque bande de module : panneau au départ de la voie
    const geste = new (T().Group)(); geste.add(Z.mast(107.7 - 1.0, 1.3, 1.6, "#8A94A3"));
    const tafel = box(0.9, 0.5, 0.08, "zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.7 }); tafel.position.set(107.7 - 1.0, 1.75, 1.3); geste.add(tafel);
    mk(geste, "uw.geste");
    L(G, "Geste „Und wenn?“", 107.7 - 1.6, 2.5, 1.3, { k: "uw.geste", lod: 4, cls: "klein" });

    SIM.forEach((s) => {
      const { x, z } = STATION(s), id = `uw.${s.n}`, gr = new (T().Group)();
      const [zst] = BAND[s.band];
      const steig = box(3.6, 0.28, 2.6, "#323B49"); steig.position.set(x, 0.14, z); gr.add(steig);
      const kante = box(0.08, 0.05, 2.6, "zw-gold", { leucht: farbe("zw-gold"), leuchtStaerke: 0.7 }); kante.position.set(x - 1.8, 0.3, z); gr.add(kante);
      // pavillon de verre (simulation) ; à l'intérieur, une petite ville-maquette transparente
      const glas = Z.haus(x + 0.2, z, 2.6, 1.8, 1.7, { farbe: s.farbe, glas: true, deckkraft: 0.32 }); glas.position.y = 0.28; gr.add(glas);
      const rahmenK = kanten(new (T().BoxGeometry)(2.6, 1.7, 1.8), s.farbe, { deckkraft: 0.85 }); rahmenK.position.set(x + 0.2, 0.28 + 0.85, z); gr.add(rahmenK);
      [[-0.7, -0.4, 0.5], [0, 0.35, 0.8], [0.7, -0.3, 0.35], [0.35, 0.45, 0.6]].forEach(([dx, dz, h]) => { const m = box(0.36, h, 0.36, "#DDE6F2", { deckkraft: 0.5, leucht: "#AFC3DD", leuchtStaerke: 0.5 }); m.position.set(x + 0.2 + dx, 0.28 + h / 2, z + dz); gr.add(m); });
      // lampe d'état : verbunden (grün) · teilweise (gelb) · isoliert (grau)
      gr.add(Z.mast(x + 1.65, z - 1.05, 2.4, "#8A94A3")); gr.add(Z.kugel(x + 1.65, 2.5, z - 1.05, 0.2, `z-${zst}`, { leuchtStaerke: zst === "nm" ? 0.5 : 1.8 }));
      mk(gr, id);
      // liaison au simulateur commun : pleine si verbunden, pointillée sinon (Anschluss 4)
      const arc = Z.bogen(Z.V(x - 0.4, 2.0, z), Z.V(HUB.x, 1.9, HUB.z), { farbe: s.band === "ja" ? "zw-gold" : s.band === "teil" ? "z-zb" : "z-nm", gestrichelt: s.band !== "ja", hoehe: 1.2 + s.n * 0.35, deckkraft: s.band === "ja" ? 0.75 : 0.85 });
      mk(arc, id);
      L(G, `<b>${s.n} · ${esc(s.kurz)}</b>`, x - 0.2, 3.25, z, { k: id, lod: 2, cls: "t" });
      L(G, esc(BAND[s.band][1]), x - 0.2, 2.65, z + 0.2, { k: id, lod: 4, cls: zst === "ok" ? "ok" : zst === "zb" ? "warn" : "grau" });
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
      ziele.forEach(([k, p]) => {
        const cy = Math.max(1.2, p.y) + 1.8;
        const geist = new (T().Mesh)(kGeo, fill); geist.position.set(p.x, cy, p.z); g.add(geist);
        const rahmen = new (T().LineSegments)(kEdge, Z.linienMat(farbe("#FFF4D6"), { gestrichelt: true, deckkraft: 0.95, strich: 0.35, luecke: 0.25 })); rahmen.computeLineDistances(); rahmen.position.copy(geist.position); g.add(rahmen);
        g.add(Z.bogen(Z.V(x - 0.4, 2.2, z), Z.V(p.x, cy + 1.2, p.z), { farbe: "#FFF4D6", gestrichelt: true, deckkraft: 0.55, hoehe: 3 }));
      });
      Z.kennung(g, id); G.add(g);
      const l1 = Z.label(`<b>Geisterstadt · ${esc(s.kurz)}</b><br><span class="klein">${ziele.length} Elemente berührt · nichts wird neu gerechnet</span>`, x - 1.0, 4.6, z, { k: id, lod: 2, cls: "t pill" });
      l1.visible = false; G.add(l1); labels.push(l1);
      GEIST.set(id, { g, labels });
    });
  }
  function geistSetzen(sel) {
    for (const [id, v] of GEIST) { const an = id === sel; v.g.visible = an; v.labels.forEach((l) => { l.visible = an; }); }
  }
  function syncHook() {
    const sync = () => setTimeout(() => geistSetzen(S && /^uw\.\d$/.test(S.sel || "") ? S.sel : null), 0);
    document.addEventListener("click", sync, true);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") sync(); }, true);
    Z.tick(() => { const w = S && /^uw\.\d$/.test(S.sel || "") ? S.sel : null; for (const [id, v] of GEIST) if (v.g.visible !== (id === w)) { geistSetzen(w); break; } });
  }

  // ---------- info ----------
  const RB_SATZ = "In der Übungswelt nicht nachgespielt: der Zug zeigt den Weg, nicht die Zahl.";
  function info(id, ctx) {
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
    if (id === "zeit.lernen") return { name: "Fünfte Schleife · lernt jeden Monat", art: "langsame Lernschleife", gruppe: "Vier Geschwindigkeiten", zustand: "zb", zustandText: "nur Vorschlag", satz: `Einmal im Monat vergleicht der Zwilling seine Prognosen mit dem Ist der letzten ${C.lernWochen} Wochen, berechnet je Glied einen Korrekturfaktor zwischen ${C.fMin} und ${C.fMax} und schlägt einen neuen Gesamt-Soll vor — angewendet wird nie allein, sondern nur nach dem Ja der Leitung.`, fakten: [["Vergleich", `Prognose gegen Ist · ${C.lernWochen} Wochen`], ["Korrekturfaktor", `${C.fMin} bis ${C.fMax} (ab 2 Wochen)`], ["Neuer Gesamt-Soll", "Vorschlag · Ja der Leitung"], ["Übungswelt", "zu wenig Verlauf · nicht gelesen"]], schluessel: "zwilling:leitstand_voll_1213", datei: "src/modules/zwillingRegler/leitstand/lernen.js", funktion: "lernenMonat · prognoseKorrigiert (FAKTOR_MIN 0,5 · FAKTOR_MAX 1,5)" };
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
      "sicht.regler": ["uw.kopie", ...SIM.map((s) => `uw.${s.n}`), "zeit.lernen", "zeit.rueckblick", "zeit.f.kette", "zeit.f.abl"],
      "plan.stunde": ["zeit.band", "zeit.jetzt", "zeit.kw51", ...RB_IDS, ...GEIST_IDS, "zeit.v.schicht", "zeit.v.unternehmen", "zeit.lernen"],
      "plan.organisation": ["zeit.v.profil", "zeit.v.projekt", "uw.6"],
      "plan.dinge": ["zeit.vorschau", "zeit.28", "uw.4"],
      "rk.lernen": ["zeit.lernen", "zeit.v.unternehmen"],
      "org.sim": ["uw.kopie", ...SIM.map((s) => `uw.${s.n}`)],
      "rk.ziel": ["zeit.lernen", "zeit.historie"],
      "bed.gleis": ["zeit.28"],
    };
    if (SICHT[id]) return SICHT[id];
    if (id === "zeit.band") return ["zeit.historie", "zeit.rueckblick", "zeit.kw51", "zeit.jetzt", "zeit.28", "zeit.vorschau", "zeit.monat", "zeit.regler", "zeit.frische"];
    if (id === "zeit.historie") return ["zeit.band", "rk.ziel", "zeit.rueckblick", "zeit.f.wirkung", "zeit.f.machbarkeit"];
    if (id === "zeit.rueckblick") return [...RB_IDS, ...GEIST_IDS, "uw.5", "zeit.vorwoche", "zeit.f.abl", "zeit.lernen"];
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
    if ((m = /^zeit\.v\.([a-z]+)$/.exec(id))) return ({ schicht: ["zeit.v.profil", "uw.3", "kette.abwesenheit", "g3", "bs.A", "bs.B", "bs.C"], profil: ["zeit.v.schicht", "zeit.v.projekt", "sicht.mein", ...Object.keys((A.stadt() && A.stadt().profile) || {}).map((p) => `prof.${p}`)], projekt: ["zeit.v.profil", "zeit.v.unternehmen", "bs.A", "bs.B", "bs.C", "lv"], unternehmen: ["zeit.v.projekt", "zeit.lernen", "rk.ziel", "prof.chefin", "zeit.monat", "g7"] }[m[1]] || []);
    if (id === "zeit.lernen") return ["rk.lernen", "rk.ziel", "prof.chefin", "zeit.v.unternehmen", "zeit.rueckblick", "zeit.28", "g1", "g2", "g3"];
    if (id === "uw.kopie") return [...SIM.map((s) => `uw.${s.n}`), "org.sim", "uw.geste", "zw.tuerme"];
    if (id === "uw.geste") return ["uw.kopie", "uw.1", "uw.6", ...SIM[0].module, ...SIM[5].module, ...SIM[3].module];
    if ((m = /^uw\.(\d)$/.exec(id))) { const s = SIM[+m[1] - 1]; return s ? ["uw.kopie", "org.sim", ...s.beruehrt, ...(s.module || [])] : []; }
    return [];
  }
  function bezug(id, ctx) {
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
    { t: "Monat", text: "Die fünfte Schleife vergleicht einmal im Monat Prognose und Ist, korrigiert je Glied mit einem Faktor zwischen 0,5 und 1,5 und schlägt einen neuen Gesamt-Soll vor — die Leitung entscheidet.", licht: ["zeit.lernen", "rk.lernen", "rk.ziel", "prof.chefin", "zeit.v.unternehmen", "zeit.rueckblick"], effekte: [{ art: "karte", von: "zeit.lernen", nach: "prof.chefin" }] },
  ] });

  Z.schicht({ name: "zeit", plaetze, bauen, bezug, info });
})();
