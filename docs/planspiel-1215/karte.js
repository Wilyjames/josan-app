// ============================================================
//  Planspiel 1215 · PlanspielKarte — le Zwilling vivant, rangé en bandes (vue oblique 3D, le soir).
//  Bandes, de haut en bas (concept §2) :
//   1. Die Schleife : le Zwilling (tour, Regelkreis Ziel → Vergleich → Steuerung → Hebel, 7 organes), la Leitung, la Koordination.
//   2. Wer hält : le siège de chaque Abteilung, au-dessus de la gare qu'elle tient.
//   3. Kette der Stunde : ligne droite, 7 gares, la perte sur chaque tronçon ; les Baustellen à la gare 4.
//   4. Bedingungen : les 8 conditions, reliées par un rail à la gare « Durchgeführt ».
//   5. Abläufe : les 53 wagons, rangés sous leur maillon ou leur condition (Vorschlag §5).
//  Un clic allume tout ce qui correspond à l'élément (bezug) ; aucun écran n'est refait : le panneau dit quel écran l'ouvre.
// ============================================================
window.PlanspielKarte = (() => {
  const SX = 21, KX = 7, SY = 20, ZH = 10, OX = 150, OY = 40;
  const pt = (x, y, z = 0) => [OX + x * SX + y * KX, OY + y * SY - z * ZH];
  const r1 = (v) => Math.round(v * 10) / 10;
  const P = (pts) => pts.map((p) => p.map(r1).join(",")).join(" ");
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const FARBE = Object.fromEntries(["projektmanager", "chefin", "einsatzleiter", "verwaltung", "qm", "master", "lnb", "lohn", "statistiker", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "teamleiter"].map((k) => [k, `var(--abt-${k})`]));

  function block(x, y, w, d, h, cls = "", fenster = true) {
    const ft = [pt(x, y, h), pt(x + w, y, h), pt(x + w, y + d, h), pt(x, y + d, h)];
    const fv = [pt(x, y + d, h), pt(x + w, y + d, h), pt(x + w, y + d, 0), pt(x, y + d, 0)];
    const fs = [pt(x + w, y, h), pt(x + w, y + d, h), pt(x + w, y + d, 0), pt(x + w, y, 0)];
    let fen = "";
    if (fenster && h >= 1.4) for (let z = 0.5; z < h - 0.4; z += 0.7) for (let t = 0.25; t < w - 0.2; t += 0.5) {
      if (rnd() < 0.45) continue; const [a, b] = pt(x + t, y + d, z + 0.35);
      fen += `<rect class="fe" x="${r1(a)}" y="${r1(b)}" width="${r1(SX * 0.24)}" height="${r1(ZH * 0.3)}"/>`;
    }
    return `<g class="bl ${cls}"><polygon class="fr" points="${P(fs)}"/><polygon class="fl" points="${P(fv)}"/><polygon class="ft" points="${P(ft)}"/>${fen}</g>`;
  }
  const platte = (x, y, w, d, cls, farbe) => `<polygon class="platte ${cls}" style="--c:${farbe}" points="${P([pt(x, y), pt(x + w, y), pt(x + w, y + d), pt(x, y + d)])}"/>`;
  const baum = (x, y) => { const [px, py] = pt(x, y); return `<g class="baum"><ellipse cx="${r1(px)}" cy="${r1(py)}" rx="5" ry="2.4"/><path d="M${r1(px - 5)} ${r1(py - 1)} L${r1(px)} ${r1(py - 16)} L${r1(px + 5)} ${r1(py - 1)} Z"/></g>`; };
  const figur = (x, y, cls = "") => { const [px, py] = pt(x, y); return `<g class="figur ${cls}"><circle cx="${r1(px)}" cy="${r1(py - 11)}" r="2.4"/><rect x="${r1(px - 2.2)}" y="${r1(py - 8.5)}" width="4.4" height="8.5" rx="2"/></g>`; };
  const kran = (x, y) => { const f = pt(x, y), t = pt(x, y, 5.5), a1 = pt(x - 2.2, y, 5.5), a2 = pt(x + 0.9, y, 5.5), h0 = pt(x - 1.7, y, 5.5), h = pt(x - 1.7, y, 3.2);
    return `<g class="kran"><line x1="${r1(f[0])}" y1="${r1(f[1])}" x2="${r1(t[0])}" y2="${r1(t[1])}"/><line x1="${r1(a1[0])}" y1="${r1(a1[1])}" x2="${r1(a2[0])}" y2="${r1(a2[1])}"/><line class="seil" x1="${r1(h0[0])}" y1="${r1(h0[1])}" x2="${r1(h[0])}" y2="${r1(h[1])}"/></g>`; };
  const pfad = (pts, z = 0) => "M" + pts.map((p) => pt(p[0], p[1], z).map(r1).join(" ")).join(" L");
  const gleis = (pts, cls = "", id = "", farbe = "") => { const d = pfad(pts); return `<g class="gl ${cls}"${farbe ? ` style="--c:${farbe}"` : ""}${id ? ` data-k="${id}"` : ""}><path class="g-schotter" d="${d}"/><path class="g-schwelle" d="${d}"/><path class="g-schiene" d="${d}"/>${id ? `<path class="g-treffer" d="${d}"/>` : ""}</g>`; };

  // ——— Bandes ———
  const B = { schleife: [0.5, 9.5], halt: [10, 15.2], kette: [15.2, 20.2], bed: [20.8, 27.4], abl: [27.8, 33.6] };
  const LY = 18;
  const GX = [5, 13.5, 21.5, 31, 41, 48.5, 56];
  const GARE = GX.map((x) => [x, LY]);
  const ABSCHNITT = GX.slice(0, 6).map((x, i) => [[x, LY], [GX[i + 1], LY]]);
  const QUARTIERE = [
    { id: "leitung", t: "Leitung", x: 0.5, y: 1, w: 13, d: 8, c: "var(--bz-leitung)", schirm: "Cockpit, Ziele, Entscheidungscenter", abt: ["chefin"] },
    { id: "ablaeufe", t: "Abläufe & Koordination", x: 46, y: 1, w: 15, d: 8, c: "var(--bz-ablaeufe)", schirm: "Koordination, Aufgaben, Berichte", abt: ["teamleiter"] },
    { id: "projekte", t: "Projekte", x: 1, y: 10.4, w: 8, d: 9.4, c: "var(--bz-projekte)", schirm: "Projekte", abt: ["projektmanager"] },
    { id: "planung", t: "Planung", x: 9.6, y: 10.4, w: 16, d: 9.4, c: "var(--bz-planung)", schirm: "Wochenplan, Bestätigung, Durchführung, Abwesenheit, Anträge", abt: ["einsatzleiter"] },
    { id: "terrain", t: "Vor Ort", x: 26.2, y: 10.4, w: 10.6, d: 9.4, c: "var(--bz-terrain)", schirm: "Mitarbeiter-App, Durchführung", abt: [] },
    { id: "ln", t: "Leistungsnachweise", x: 37.4, y: 10.4, w: 7.6, d: 9.4, c: "var(--bz-ln)", schirm: "Leistungsnachweise, LN-Postfach", abt: ["lnb"] },
    { id: "geld", t: "Geld", x: 45.6, y: 10.4, w: 15.4, d: 9.4, c: "var(--bz-geld)", schirm: "Lohn (nur Fortschritt), Statistik, Bilanz", abt: ["lohn", "statistiker"] },
    { id: "konform", t: "Verwaltung & Konformität", x: 1, y: 21.2, w: 15, d: 6, c: "var(--bz-konform)", schirm: "Stammdaten, Pflichten, Schulungen, QM, Audit", abt: ["verwaltung", "qm"] },
    { id: "ressourcen", t: "Ressourcen", x: 16.6, y: 21.2, w: 34.4, d: 6, c: "var(--bz-ressourcen)", schirm: "Fuhrpark, Fahrgemeinschaft, Unterkunft, Material, Kraftstoff", abt: ["fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff"] },
    { id: "komm", t: "System & Kommunikation", x: 51.6, y: 21.2, w: 9.4, d: 6, c: "var(--bz-komm)", schirm: "Datencenter, Diagnose, Chat", abt: ["master"] },
  ];
  const ABT = [
    { id: "chefin", t: "Geschäftsführung", x: 3, y: 3.5, form: "hq", halt: "Alarm, Entscheidungen", schirm: "Cockpit · Entscheidungscenter", gl: [] },
    { id: "teamleiter", t: "Teamleiter", x: 50.5, y: 3.5, form: "amt", halt: "Koordination, Abläufe", schirm: "Koordination", gl: [] },
    { id: "projektmanager", t: "Projektmanager", x: 4, y: 11.5, form: "turm", halt: "Glied 1 und 7", schirm: "Projekte", gl: [1, 7] },
    { id: "einsatzleiter", t: "Einsatzleitung", x: 16.2, y: 11.5, form: "stellwerk", halt: "Glied 2, 3, 4", schirm: "Wochenplan · Bestätigung · Durchführung", gl: [2, 3, 4] },
    { id: "lnb", t: "LN-Management", x: 40, y: 11.5, form: "archiv", halt: "Glied 5 · Nachgewiesen", schirm: "Leistungsnachweise", gl: [5] },
    { id: "lohn", t: "Lohnbuchhaltung", x: 47.4, y: 11.5, form: "bank", halt: "Glied 6 · nur Fortschritt", gesperrt: true, schirm: "kein Link (Lohn)", gl: [6] },
    { id: "statistiker", t: "Statistik", x: 55, y: 11.5, form: "turm2", halt: "Glied 7 · Bilanz", schirm: "Statistik · Bilanz", gl: [7] },
    { id: "verwaltung", t: "Verwaltung", x: 3, y: 22.6, form: "amt", bed: "person_regel", schirm: "Stammdaten · Pflichten", gl: [4] },
    { id: "qm", t: "Qualität", x: 10, y: 22.6, form: "pruef", bed: "einweisung", schirm: "QM-Cockpit · Schulungen", gl: [4] },
    { id: "fuhrpark", t: "Fuhrpark", x: 18.5, y: 22.6, form: "depot", bed: "fahrzeug", schirm: "Fuhrpark", gl: [4] },
    { id: "fahrgemeinschaft", t: "Fahrgemeinschaft", x: 25.5, y: 23.2, form: "bus", bed: "fahrt", schirm: "Fahrgemeinschaft", gl: [4] },
    { id: "unterkunft", t: "Unterkunft", x: 32.5, y: 22.6, form: "hotel", bed: "unterkunft", schirm: "Unterkunft", gl: [4] },
    { id: "material", t: "Material", x: 38.5, y: 22.6, form: "lager", bed: "material", schirm: "Material", gl: [4] },
    { id: "kraftstoff", t: "Kraftstoff", x: 45.5, y: 22.6, form: "tank", bed: "kraftstoff", schirm: "Kraftstoff", gl: [4] },
    { id: "master", t: "Administrator", x: 54.5, y: 22.6, form: "werk", bed: "system", schirm: "Datencenter · Rechte", gl: [4] },
  ];
  const FORM = {
    turm: (x, y) => block(x, y, 1.8, 1.6, 4.6) + block(x + 0.35, y + 0.3, 1.1, 1, 5.4, "dach"),
    turm2: (x, y) => block(x, y, 1.6, 1.4, 3.8) + block(x + 0.4, y + 0.35, 0.8, 0.7, 4.8, "akz"),
    hq: (x, y) => block(x, y, 4, 2.4, 2.8) + block(x + 1.1, y + 0.4, 1.8, 1.4, 4.6) + block(x + 1.5, y + 0.7, 1, 0.8, 5.2, "akz"),
    stellwerk: (x, y) => block(x, y, 3, 2, 1.8) + block(x + 0.7, y + 0.5, 1.6, 1, 3.6, "glas") + block(x + 0.55, y + 0.4, 1.9, 1.2, 3.8, "dach"),
    amt: (x, y) => block(x, y, 3.2, 1.9, 2.2) + block(x + 1.2, y + 0.5, 0.8, 0.8, 3.2, "dach"),
    pruef: (x, y) => block(x, y, 2.8, 1.9, 1.8) + block(x + 1.1, y + 0.6, 0.6, 0.6, 3.8, "akz"),
    werk: (x, y) => block(x, y, 3, 1.8, 1.5) + block(x + 0.4, y + 0.3, 0.5, 0.5, 4) + block(x + 1.4, y + 0.3, 0.5, 0.5, 3.3),
    archiv: (x, y) => block(x, y, 2.4, 2, 2.8) + block(x + 0.2, y + 0.2, 2, 1.6, 3.1, "dach"),
    bank: (x, y) => block(x, y, 2.6, 1.9, 2.4) + block(x + 0.2, y + 0.2, 2.2, 1.5, 2.8, "dach"),
    depot: (x, y) => block(x, y, 3.6, 2, 1.4) + [0, 1, 2].map((i) => block(x + 0.3 + i * 1.1, y + 2.4, 0.8, 0.4, 0.45, "akz", false)).join(""),
    bus: (x, y) => block(x, y, 1.8, 0.7, 0.9, "akz", false) + block(x + 2.3, y, 1.8, 0.7, 0.9, "akz", false),
    hotel: (x, y) => block(x, y, 2.4, 1.6, 3.8) + block(x - 0.15, y - 0.15, 2.7, 1.9, 0.5, "dach", false),
    lager: (x, y) => block(x, y, 3.2, 2, 1.5) + block(x + 3.5, y + 0.4, 0.8, 0.8, 0.8, "akz", false) + block(x + 3.5, y + 1.4, 0.8, 0.6, 0.5, "akz", false),
    tank: (x, y) => block(x, y, 2.6, 1.6, 0.3, "dach", false) + block(x + 0.2, y + 0.2, 0.35, 0.35, 1.3, "", false) + block(x + 2, y + 0.2, 0.35, 0.35, 1.3, "", false) + block(x + 0.9, y + 0.5, 0.8, 0.6, 0.9, "akz", false),
  };
  const BUS = 20.4;
  const versorgung = (a) => { const sx = a.x + 1.2; return [[sx, a.y], [sx, BUS], [GX[3] + (sx < GX[3] ? -0.6 : 0.6), BUS], [GX[3], LY + 0.3]]; };
  const KERN = { x: 20, y: 1, w: 22, d: 8.2 };
  const RING = [[23, 2.2], [39, 2.2], [39, 8.2], [23, 8.2], [23, 2.2]];
  const RK = [{ id: "rk.ziel", t: "Ziel", s: "aus Fristen und LV-Soll", x: 23, y: 5.2 }, { id: "rk.vergleich", t: "Vergleich", s: "Ziel gegen Ist, je Glied", x: 31, y: 8.2 },
    { id: "rk.steuerung", t: "Steuerung", s: "der Zwilling, Lauf alle 15 Min.", x: 39, y: 5.2 }, { id: "rk.hebel", t: "Hebel", s: "1535 Einträge im Katalog", x: 31, y: 2.2 }];
  const ORGANE = [
    { id: "org.sinne", t: "Sinne", s: "Kompass, Radar, LN-Prüfscore, Lohn-Prüfassistent (nur Art), Kraftstoff, LV-Wächter", ra: "Anschluss 2 · Alle Sinne schreiben hinein", an: true, x: 25.4, y: 4.2 },
    { id: "org.voraus", t: "Vorausschau", s: "Bedarfsprognose, Vorschau, Abdeckung KW", ra: "eigenständig", an: true, x: 25.4, y: 6.6 },
    { id: "org.vorschlag", t: "Vorschläge", s: "Planungsassistent, Netz-Vorschläge, Besetzung, Vertretung", ra: "Anschluss 3 · Eine Reihung", an: true, x: 28, y: 6.8 },
    { id: "org.sim", t: "Simulation", s: "Was wäre wenn, Vergleich, Einstellung testen, Übungswelt", ra: "Anschluss 4 · Ein Simulator — noch nicht", an: false, x: 34.6, y: 6.8 },
    { id: "org.haende", t: "Hände", s: "Aufträge, Ketten, Daueraufträge, Netz-Stufen 0–3", ra: "Anschluss 5 · Eine Hand — noch nicht", an: false, x: 37, y: 6.6 },
    { id: "org.gedaechtnis", t: "Gedächtnis", s: "Erfahrung, Gedächtnis, Dossier, Bilanz", ra: "Anschluss 6 · Ein Gedächtnis", an: true, x: 37, y: 4.2 },
    { id: "org.stimme", t: "Stimme", s: "Josan, Frage an Josan, Lage, Mein Zwilling", ra: "Anschluss 7 · Eine Stimme", an: true, x: 34.6, y: 3.6 },
  ];
  const TURM = { x: 30, y: 4.2 };
  const BAUSTELLEN = [{ id: "A", x: 28, y: 12.6 }, { id: "B", x: 31.6, y: 12.6 }, { id: "C", x: 35.2, y: 12.6 }];
  const ABL_X = { "1 Beauftragt": 2, "2–3 Geplant / Bestätigt": 7, "4 Durchgeführt": 12, "5 Nachgewiesen": 17, "6 Freigegeben": 21, "7 Bilanz": 25,
    "Person in Regel": 31, "Eingewiesen": 36, "Fahrzeug & Fahrer": 40.5, "Unterkunft": 45, "Material": 49.5, "Kraftstoff": 54.5 };
  const GRUPPE_ZIEL = { "1 Beauftragt": ["g1"], "2–3 Geplant / Bestätigt": ["g2", "g3"], "4 Durchgeführt": ["g4"], "5 Nachgewiesen": ["g5"], "6 Freigegeben": ["g6"], "7 Bilanz": ["g7"],
    "Person in Regel": ["abt.verwaltung"], "Eingewiesen": ["abt.qm"], "Fahrzeug & Fahrer": ["abt.fuhrpark"], "Unterkunft": ["abt.unterkunft"], "Material": ["abt.material"], "Kraftstoff": ["abt.kraftstoff"] };
  const ZUEGE = [
    { id: "z1", ablauf: "abwesenheit_ersatz", ton: "gefahr", weg: [[GX[1], LY], [GX[2], LY]], text: "Abwesenheit · Ersatz", grund: "Wartet auf einen Menschen" },
    { id: "z2", ablauf: "wochenplan_bestaetigung", ton: "warn", weg: [[GX[2], LY], [GX[3], LY]], text: "Wochenplan bestätigen", grund: "1 Werktag verspätet" },
    { id: "z3", ablauf: "ln_anforderung", ton: "gefahr", weg: [[GX[3], LY], [GX[4], LY]], text: "LN anfordern", grund: "Heute kein Träger da" },
    { id: "z4", ablauf: "fahrzeug_nehmen", ton: "ok", weg: [[19.7, 22.6], [19.7, BUS], [30.4, BUS]], text: "Fahrzeug nehmen", grund: "Läuft" },
    { id: "z5", ablauf: "unterkunft_einzug", ton: "warn", weg: [[33.7, 22.6], [33.7, BUS], [31.6, BUS]], text: "Unterkunft Einzug", grund: "Wartet auf eine Tatsache" },
    { id: "z6", ablauf: "neue_baustelle", ton: "ok", weg: [[GX[0], LY], [GX[1], LY]], text: "Neue Baustelle", grund: "Läuft" },
    { id: "z7", ablauf: "rechnung_verfolgung", ton: "ok", weg: [[GX[5], LY], [GX[6], LY]], text: "Rechnung verfolgen", grund: "Läuft" },
    { id: "z8", ablauf: "tankbeleg", ton: "ok", weg: [[46.7, 22.6], [46.7, BUS], [31.6, BUS]], text: "Tankbeleg", grund: "Läuft" },
    { id: "z9", ablauf: "unterweisung_schulung", ton: "warn", weg: [[11.2, 22.6], [11.2, BUS], [30.4, BUS]], text: "Unterweisung", grund: "1 Werktag verspätet" },
  ];
  const ABT_VON = { master: "master", lnb: "lnb", einsatzleiter: "einsatzleiter", lohn: "lohn", verwaltung: "verwaltung", material: "material", qm: "qm", projektmanager: "projektmanager", fuhrpark: "fuhrpark" };
  const fnAbt = (f, A) => { const x = A.funktionen().find((y) => y.id === f); return ABT_VON[x && x.abteilung] || "chefin"; };

  // ——— Tout ce qui correspond à un élément (le clic allume ce graphe) ———
  function bezug(A, id) {
    const T = A.rattachement().tabelle, out = new Set([id]);
    const gruppeVon = (abl) => Object.keys(T).find((g) => T[g].includes(abl));
    const ablaeufeVon = (ziel) => Object.entries(GRUPPE_ZIEL).filter(([, z]) => z.includes(ziel)).flatMap(([g]) => T[g] || []);
    const add = (...xs) => xs.flat().forEach((x) => x && out.add(x));
    const zuegeVon = (abls) => ZUEGE.filter((z) => abls.includes(z.ablauf)).map((z) => "zug." + z.id);
    if (/^g\d$/.test(id)) {
      const nr = +id[1]; const abl = ablaeufeVon(id);
      add(ABT.filter((a) => (a.gl || []).includes(nr) && !a.bed).map((a) => "abt." + a.id), abl.map((x) => "abl." + x), zuegeVon(abl), "rk.vergleich", "sig." + id);
      if (nr === 4) add(ABT.filter((a) => a.bed).map((a) => "abt." + a.id), BAUSTELLEN.map((b) => "bs." + b.id));
      if (nr > 1) add("g" + (nr - 1)); if (nr < 7) add("g" + (nr + 1));
    } else if (id.startsWith("abt.")) {
      const a = ABT.find((x) => "abt." + x.id === id); const abl = ablaeufeVon(id);
      add((a.gl || []).map((n) => "g" + n), abl.map((x) => "abl." + x), zuegeVon(abl), "zw.turm", "org.sinne", "q." + (QUARTIERE.find((q) => q.abt.includes(a.id)) || {}).id);
      for (const ab of A.ablaeufe()) if (ab.schritte.some((st) => fnAbt(st.f, A) === a.id)) add("abl." + ab.id);
      if (a.id === "einsatzleiter" || a.id === "projektmanager") add(ablaeufeVon("g" + a.gl[0]).map((x) => "abl." + x));
    } else if (id.startsWith("abl.")) {
      const ab = id.slice(4), g = gruppeVon(ab), m = A.ablaeufe().find((x) => x.id === ab);
      add(GRUPPE_ZIEL[g] || [], zuegeVon([ab]), m ? m.schritte.map((st) => "abt." + fnAbt(st.f, A)) : []);
    } else if (id.startsWith("zug.")) {
      const z = ZUEGE.find((x) => "zug." + x.id === id); add(bezug(A, "abl." + z.ablauf));
    } else if (id.startsWith("bs.")) {
      add("g4", "abt.einsatzleiter", ABT.filter((a) => a.bed).map((a) => "abt." + a.id), ablaeufeVon("g4").map((x) => "abl." + x));
    } else if (id.startsWith("q.")) {
      const q = QUARTIERE.find((x) => "q." + x.id === id); for (const a of q.abt) add(bezug(A, "abt." + a)); if (q.id === "terrain") add(BAUSTELLEN.map((b) => "bs." + b.id), "g4"); if (q.id === "ablaeufe") add(Object.values(T).flat().map((x) => "abl." + x));
    } else if (id.startsWith("rk.") || id === "zw.turm") {
      add(RK.map((r) => r.id), ORGANE.map((o) => o.id), "zw.turm");
      if (id === "rk.vergleich" || id === "zw.turm") add(GARE.map((_, i) => "g" + (i + 1)));
      if (id === "rk.hebel") add(ZUEGE.map((z) => "zug." + z.id));
      if (id === "zw.turm") add(ABT.map((a) => "abt." + a.id));
    } else if (id.startsWith("org.")) {
      add("zw.turm"); if (id === "org.sinne") add(ABT.map((a) => "abt." + a.id)); if (id === "org.haende") add(ZUEGE.map((z) => "zug." + z.id)); if (id === "org.vorschlag") add("abt.einsatzleiter", "bs.B");
    }
    return [...out];
  }
  function pos(id) {
    if (/^g\d$/.test(id)) return GARE[+id[1] - 1];
    if (id.startsWith("abt.")) { const a = ABT.find((x) => "abt." + x.id === id); return a && [a.x + 1.2, a.y + 1.6]; }
    if (id.startsWith("bs.")) { const b = BAUSTELLEN.find((x) => "bs." + x.id === id); return b && [b.x, b.y + 1]; }
    if (id.startsWith("rk.")) { const r = RK.find((x) => x.id === id); return r && [r.x, r.y]; }
    if (id.startsWith("org.")) { const o = ORGANE.find((x) => x.id === id); return o && [o.x, o.y]; }
    if (id === "zw.turm") return [TURM.x + 1, TURM.y + 1.5];
    return null;
  }

  function svg(A, S) {
    const K = A.kette(), bed = Object.fromEntries(A.bedingungen().map((b) => [b.key, b]));
    const abh = S.karte === "abh", aktiv = new Set(S.licht || []);
    const an = (id) => (aktiv.has(id) ? " an" : "");
    seed = 7;
    const [vx0] = pt(-6, 0), [vx1] = pt(63, 34), VW = r1(vx1 - vx0 + 20);
    let s = `<svg class="kt-svg ${abh ? "kt-abh" : ""} ${aktiv.size ? "kt-fokus" : ""}" viewBox="${r1(vx0)} 0 ${VW} 740" role="img" aria-label="Der Digitale Zwilling in fünf Bändern: oben die Schleife mit dem Zwilling, darunter wer hält, die Kette der Stunde, die Bedingungen und die Abläufe">
      <defs><radialGradient id="kt-licht" cx="50%" cy="35%" r="75%"><stop offset="0" class="kl0"/><stop offset="1" class="kl1"/></radialGradient></defs>
      <rect class="kt-himmel" x="${r1(vx0)}" y="0" width="${VW}" height="740"/>`;
    const BAND = [["schleife", "Die Schleife"], ["halt", "Wer hält"], ["kette", "Kette der Stunde"], ["bed", "Bedingungen"], ["abl", "Abläufe"]];
    for (const [k, t] of BAND) { const [y0, y1] = B[k]; s += `<polygon class="bandf band-${k}" points="${P([pt(-5.5, y0), pt(62, y0), pt(62, y1), pt(-5.5, y1)])}"/>`; const [lx, ly] = pt(-5.2, (y0 + y1) / 2); s += `<text class="band-t" x="${r1(lx)}" y="${r1(ly + 4)}">${t}</text>`; }
    for (const q of QUARTIERE) s += `<g data-k="q.${q.id}" class="quartier${an("q." + q.id)}">${platte(q.x, q.y, q.w, q.d, "", q.c)}</g>`;
    s += platte(KERN.x, KERN.y, KERN.w, KERN.d, "kern-platte", "var(--bz-zwilling)");
    for (let i = 0; i < 8; i++) { s += baum(14.5 + rnd() * 4.5, 1.6 + rnd() * 7); s += baum(42.6 + rnd() * 2.8, 1.6 + rnd() * 7); }
    for (const a of ABT.filter((x) => x.bed)) { const b = bed[a.bed], ton = b.key === "system" ? "leer" : b.offen > 0 ? "warn" : "ok"; s += gleis(versorgung(a), `gl-neben gl-${ton}${an("abt." + a.id)}`, "abt." + a.id, FARBE[a.id]); }
    for (let i = 0; i < 6; i++) { const n = K.glieder[i + 1], ton = !n.gemessen ? "leer" : n.nr === K.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok"; s += gleis(ABSCHNITT[i], `gl-haupt gl-${ton}${an("g" + (i + 2))}`, "g" + (i + 2)); }
    s += gleis([[-3, LY], [GX[0], LY]], "gl-haupt gl-rueck") + gleis([[GX[6], LY], [61.5, LY]], "gl-haupt gl-rueck");
    s += gleis(RING, "gl-ring" + an("zw.turm"), "rk.ring");
    // Abläufe
    const T = A.rattachement().tabelle;
    s += `<g class="depot">`;
    for (const [g, ids] of Object.entries(T)) {
      const x0 = ABL_X[g], y0 = 29.2;
      s += gleis([[x0 - 0.3, y0 + 0.9], [x0 + 3.9, y0 + 0.9]], "gl-depot") + gleis([[x0 - 0.3, y0 + 2.3], [x0 + 3.9, y0 + 2.3]], "gl-depot");
      ids.forEach((id, k) => { const [px, py] = pt(x0 + (k % 4) * 0.95, y0 + 0.9 + Math.floor(k / 4) * 1.4, 0.3); s += `<g class="wagen${an("abl." + id)}" data-k="abl.${id}"><title>${esc(id)}</title><rect x="${r1(px - 2)}" y="${r1(py - 4)}" width="${r1(SX * 0.8)}" height="8" rx="2"/></g>`; });
      const [lx, ly] = pt(x0 - 0.3, y0 + 4.1); s += `<text class="abl-t" x="${r1(lx)}" y="${r1(ly)}">${esc(g.replace(/^\d(–\d)? /, ""))} · ${ids.length}</text>`;
      const zid = GRUPPE_ZIEL[g][0]; const zp = /^g/.test(zid) ? [GX[+zid[1] - 1], LY + 0.4] : (() => { const a = ABT.find((x) => "abt." + x.id === zid); return [a.x + 1.2, a.y + 2.6]; })();
      const [x1, y1] = pt(x0 + 1.8, y0 + 0.4), [x2, y2] = pt(zp[0], zp[1]);
      s += `<path class="abl-link${ids.some((x) => aktiv.has("abl." + x)) ? " an" : ""}" d="M${r1(x1)} ${r1(y1)} C${r1(x1)} ${r1((y1 + y2) / 2)} ${r1(x2)} ${r1((y1 + y2) / 2)} ${r1(x2)} ${r1(y2)}"/>`;
    }
    s += `</g>`;
    const [vgx, vgy] = pt(31, 8.2, 0.4), [tx, ty] = pt(TURM.x + 1, TURM.y + 1, 9.5);
    K.glieder.forEach((g, i) => { if (!g.gemessen) return; const [x1, y1] = pt(GARE[i][0], LY - 0.4, 0.4); s += `<path class="ist${an("g" + g.nr)}" d="M${r1(x1)} ${r1(y1)} C${r1(x1)} ${r1(y1 - 60)} ${r1(vgx)} ${r1(vgy + 60)} ${r1(vgx)} ${r1(vgy)}"/>`; });
    ABT.forEach((a, i) => { const [x1, y1] = pt(a.x + 1.2, a.y, 3); s += `<path class="signal${an("abt." + a.id)}" style="--c:${FARBE[a.id]};animation-delay:-${(i * 0.53).toFixed(2)}s" d="M${r1(x1)} ${r1(y1)} Q${r1((x1 + tx) / 2)} ${r1(Math.min(y1, ty) - 40)} ${r1(tx)} ${r1(ty)}"/>`; });
    const teile = [];
    for (const a of ABT) teile.push({ z: a.y, h: `<g class="abt ${a.gesperrt ? "abt-grau" : ""}${an("abt." + a.id)}" style="--c:${FARBE[a.id]}" data-k="abt.${a.id}">${FORM[a.form](a.x, a.y)}</g>` });
    BAUSTELLEN.forEach((b, i) => teile.push({ z: b.y, h: `<g class="baustelle${an("bs." + b.id)}" data-k="bs.${b.id}">${block(b.x - 1, b.y, 2.6, 1.6, 0.2, "grube", false)}${block(b.x - 0.6, b.y + 0.2, 1, 0.8, 1.2 + i * 0.4, "roh")}${kran(b.x + 1, b.y + 0.8)}${figur(b.x + 1.2, b.y + 1.8, "ma")}${figur(b.x + 1.8, b.y + 1.9, "ma")}${i === 1 ? figur(b.x - 1.2, b.y + 1.9, "sakra") : figur(b.x - 1, b.y + 1.9, "ma")}</g>` }));
    ORGANE.forEach((o) => teile.push({ z: o.y, h: `<g class="organ ${o.an ? "" : "organ-nein"}${an(o.id)}" data-k="${o.id}"><title>${esc(o.t)}</title>${block(o.x - 0.5, o.y - 0.4, 1, 0.8, 1.2, "", false)}</g>` }));
    teile.push({ z: TURM.y + 1, h: `<g class="turm-z${an("zw.turm")}" data-k="zw.turm">${block(TURM.x - 0.3, TURM.y, 2.6, 2.2, 1.2, "sockel", false)}${block(TURM.x + 0.1, TURM.y + 0.3, 1.8, 1.6, 8, "glas")}${block(TURM.x - 0.05, TURM.y + 0.15, 2.1, 1.9, 8.4, "krone", false)}${block(TURM.x + 0.55, TURM.y + 0.6, 0.9, 1, 9.6, "spitze", false)}</g>` });
    teile.sort((a, b) => a.z - b.z); s += teile.map((t) => t.h).join("");
    ORGANE.forEach((o) => { const [x1, y1] = pt(TURM.x + 1, TURM.y + 1, 5), [x2, y2] = pt(o.x, o.y, 1.2); s += `<line class="ra ${o.an ? "" : "ra-nein"}${an(o.id)}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`; });
    { const [cx, cy] = pt(TURM.x + 1, TURM.y + 1.1, 0.3); s += `<ellipse class="zustand" cx="${r1(cx)}" cy="${r1(cy)}" rx="40" ry="20"/>`; }
    const k13 = A.korrektur(13);
    K.glieder.forEach((g, i) => {
      const ton = g.nr === 6 ? "grau" : !g.gemessen ? "leer" : g.nr === K.engpass ? "gefahr" : "gold"; const [px, py] = pt(GARE[i][0], LY);
      const sub = g.nr === 6 ? "Lohn · kein Link" : g.gemessen ? `${A.zahl(g.stunden)} Std.` : "nicht gemessen";
      const w = Math.max(g.label.length * 7.6, sub.length * 6.4) + 44;
      s += `<g class="gare pin pin-${ton}${an("g" + g.nr)}" data-k="g${g.nr}" tabindex="0" role="button" aria-label="${esc(g.label)}"><ellipse class="g-ring" cx="${r1(px)}" cy="${r1(py)}" rx="20" ry="9"/><circle class="g-punkt" cx="${r1(px)}" cy="${r1(py)}" r="6"/>
        <g transform="translate(${r1(px - w / 2)} ${r1(py + 14)})"><rect class="pin-box" width="${r1(w)}" height="40" rx="9"/><rect class="pin-b" x="7" y="11" width="18" height="18" rx="5"/><text class="pin-bt" x="16" y="24" text-anchor="middle">${g.nr}</text><text class="pin-t" x="32" y="17">${esc(g.label)}</text><text class="pin-s" x="32" y="32">${esc(sub)}</text></g></g>`;
    });
    for (let i = 0; i < 6; i++) {
      const n = K.glieder[i + 1];
      const t = !n.gemessen ? "nicht gemessen" : n.verlust > 0 ? (n.nr === 3 && !k13.fertig ? `${A.zahl(n.verlust)} Std. zu prüfen` : `−${A.zahl(n.verlust)} Std.`) : "kein Verlust";
      const ton = !n.gemessen ? "leer" : n.nr === K.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok";
      const [px, py] = pt((GX[i] + GX[i + 1]) / 2, LY); const w = t.length * 6.6 + 16;
      s += `<g class="vs vs-${ton}" transform="translate(${r1(px)} ${r1(py - 20)})"><rect x="${r1(-w / 2)}" y="-11" width="${r1(w)}" height="22" rx="11"/><text y="4" text-anchor="middle">${esc(t)}</text></g>`;
    }
    if (abh) {
      const bogen = (a, b, cls, t) => { const [x1, y1] = pt(a[0], a[1], 2), [x2, y2] = pt(b[0], b[1], 2); const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 70; return `<path class="bo ${cls}" d="M${r1(x1)} ${r1(y1)} Q${r1(mx)} ${r1(my)} ${r1(x2)} ${r1(y2)}"/><text class="bo-t" x="${r1(mx)}" y="${r1(my + 32)}" text-anchor="middle">${t}</text>`; };
      s += `<g class="boegen">${bogen([31, 2.2], [17.5, 12], "bo-hebel", "Hebel")}${bogen([31, 2.2], [41, 12], "bo-hebel", "Hebel")}${bogen([4, 23], [17.5, 12], "bo-start", "startet")}${bogen([17.5, 12], [48.5, 12], "bo-meld", "meldet")}${bogen([5, 12], [31, 13], "bo-erg", "ergänzt")}${bogen([40, 23], [41, 12], "bo-start", "startet")}</g>`;
    }
    s += `<g class="zuege">${ZUEGE.map((z) => `<path class="zug-weg" id="w-${z.id}" d="${pfad(z.weg)}"/><g class="zug zug-${z.ton}${an("zug." + z.id)}" data-k="zug.${z.id}" data-weg="w-${z.id}" tabindex="0" role="button" aria-label="${esc(z.text)}"><rect x="-12" y="-4.5" width="11" height="9" rx="3"/><rect x="1" y="-4.5" width="11" height="9" rx="3"/><circle class="zug-licht" cx="14" cy="0" r="2"/></g>`).join("")}</g>`;
    for (const q of QUARTIERE) { const [px, py] = pt(q.x + 0.3, q.y + q.d - 0.3); s += `<text class="q-name" style="--c:${q.c}" x="${r1(px + 4)}" y="${r1(py - 4)}">${esc(q.t)}</text>`; }
    const pin = (px, py, h, badge, t, sub, ton, id, farbe, extra = "") => {
      const w = Math.max(t.length * 7.2, (sub || "").length * 6.2) + 44, hh = sub ? 40 : 28;
      return `<g class="pin pin-${ton}${an(id)} ${extra}"${farbe ? ` style="--c:${farbe}"` : ""} data-k="${id}" tabindex="0" role="button" aria-label="${esc(t)}"><line class="pin-stiel" x1="${r1(px)}" y1="${r1(py)}" x2="${r1(px)}" y2="${r1(py - h)}"/>
        <g transform="translate(${r1(px - w / 2)} ${r1(py - h - hh)})"><rect class="pin-box" width="${r1(w)}" height="${hh}" rx="9"/><rect class="pin-b" x="7" y="${(hh - 18) / 2}" width="18" height="18" rx="5"/><text class="pin-bt" x="16" y="${(hh - 18) / 2 + 13}" text-anchor="middle">${esc(badge)}</text>
        <text class="pin-t" x="32" y="${sub ? 17 : 19}">${esc(t)}</text>${sub ? `<text class="pin-s" x="32" y="32">${esc(sub)}</text>` : ""}</g></g>`;
    };
    const hoehe = { turm: 5.6, hq: 5.4, hotel: 4, stellwerk: 4, turm2: 5, archiv: 3.2, bank: 3, amt: 3.3, pruef: 3.9, werk: 4.1, depot: 1.6, bus: 1.1, lager: 1.7, tank: 1.4 };
    for (const a of ABT) {
      const b = a.bed ? bed[a.bed] : null, ton = a.gesperrt ? "grau" : b ? (b.key === "system" ? "leer" : b.offen > 0 ? "warn" : "ok") : "neutral";
      const sub = a.gesperrt ? "nur Fortschritt" : b ? (b.key === "system" ? "nicht gemessen" : `${b.offen} ${b.einheit}`) : a.halt;
      const badge = a.gesperrt ? "–" : b ? (b.key === "system" ? "?" : String(b.offen)) : a.t[0];
      const [px, py] = pt(a.x + 1.4, a.y + 0.6, hoehe[a.form]);
      s += pin(px, py, 6, badge, a.t, sub, ton, "abt." + a.id, FARBE[a.id], "pin-abt");
    }
    BAUSTELLEN.forEach((b) => { const ton = b.id === "B" ? "warn" : "ok"; const [px, py] = pt(b.x + 0.3, b.y + 0.4, 1.8); s += pin(px, py, 6, b.id, `Baustelle ${b.id}`, ton === "ok" ? "abgedeckt" : "zu bestätigen", ton, "bs." + b.id); });
    { const [px, py] = pt(TURM.x + 1, TURM.y + 0.6, 9.8); s += pin(px, py, 8, "Z", "Der Zwilling", "Lauf alle 15 Min.", "zw", "zw.turm", "var(--bz-zwilling)"); }
    RK.forEach((r) => { const [px, py] = pt(r.x, r.y, 0.3); s += `<g class="rk${an(r.id)}" data-k="${r.id}" tabindex="0" role="button"><circle cx="${r1(px)}" cy="${r1(py)}" r="5"/><text x="${r1(px)}" y="${r1(py + 17)}" text-anchor="middle">${esc(r.t)}</text></g>`; });
    ORGANE.forEach((o) => { const [px, py] = pt(o.x, o.y + 0.5); s += `<text class="org-t${o.an ? "" : " org-nein"}${an(o.id)}" data-k="${o.id}" x="${r1(px)}" y="${r1(py + 10)}" text-anchor="middle">${esc(o.t)}</text>`; });
    for (const id of S.pulse || []) { const p = pos(id); if (!p) continue; const [px, py] = pt(p[0], p[1]); s += `<g class="puls"><circle cx="${r1(px)}" cy="${r1(py)}" r="13"/><circle class="p2" cx="${r1(px)}" cy="${r1(py)}" r="13"/></g>`; }
    return s + `</svg>`;
  }

  let raf = 0;
  function animieren(root) {
    cancelAnimationFrame(raf);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setze(root, 0.5); return; }
    const t0 = performance.now(); const schritt = (t) => { setze(root, ((t - t0) / 8000) % 1); raf = requestAnimationFrame(schritt); }; raf = requestAnimationFrame(schritt);
  }
  function setze(root, f) {
    root.querySelectorAll(".zug").forEach((z, i) => {
      const w = root.querySelector("#" + z.dataset.weg); if (!w) return;
      const L = w.getTotalLength(), q = (f + i * 0.13) % 1, s = L * q, p = w.getPointAtLength(s), p2 = w.getPointAtLength(Math.min(L, s + 1));
      z.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI).toFixed(1)})`);
    });
  }
  function zuhause(A) {
    const fn = {}, sig = {}, fnOrt = {};
    for (const f of A.funktionen()) { const b = ABT_VON[f.abteilung] || "chefin"; fnOrt[f.id] = b; (fn[b] = fn[b] || []).push({ id: f.id, ohne: !f.abteilung }); }
    for (const g of A.signale()) { const b = fnOrt[g.funktion_id] || "chefin"; (sig[b] = sig[b] || []).push(g.typ); }
    return { fn, sig };
  }
  return { svg, animieren, setze, ABT, ZUEGE, BAUSTELLEN, GARE, QUARTIERE, RK, ORGANE, FARBE, zuhause, pos, bezug };
})();
