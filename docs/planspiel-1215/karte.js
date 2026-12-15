// ============================================================
//  Planspiel 1215 · PlanspielKarte — le Zwilling vivant, en un seul schéma interactif (vue isométrique, le soir).
//  · Au centre : le Zwilling — sa tour (le Leitstand), l'anneau du Regelkreis (Ziel → Vergleich → Steuerung → Hebel)
//    et ses 7 organes, reliés en trait plein (raccordé) ou en pointillé (pas encore).
//  · Autour : la Kette der Stunde, ligne circulaire à 7 gares ; chaque gare est dans le quartier qui la mesure.
//  · Les quartiers = les domaines du concept §9 ; chaque Abteilung y a son siège, dans sa couleur.
//  · Les 8 conditions = des lignes d'approvisionnement vers la gare « Durchgeführt ».
//  · Les Abläufe = des trains et les 53 wagons du dépôt ; les signaux = des lumières qui montent vers la tour ;
//    l'Ist = des faisceaux des gares vers « Vergleich ».
//  Aucun écran n'est refait : un clic dit quel écran existant de l'app ouvre l'élément.
// ============================================================
window.PlanspielKarte = (() => {
  const S0 = 17, SY = 9.8, OX = 640, OY = 40, ZH = 11;
  const iso = (x, y, z = 0) => [OX + (x - y) * S0, OY + (x + y) * SY - z * ZH];
  const r1 = (v) => Math.round(v * 10) / 10;
  const P = (pts) => pts.map((p) => p.map(r1).join(",")).join(" ");
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const FARBE = Object.fromEntries(["projektmanager", "chefin", "einsatzleiter", "verwaltung", "qm", "master", "lnb", "lohn", "statistiker", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "teamleiter"].map((k) => [k, `var(--abt-${k})`]));

  function block(x, y, w, d, h, cls = "", fenster = true) {
    const a = iso(x, y, h), b = iso(x + w, y, h), c = iso(x + w, y + d, h), e = iso(x, y + d, h);
    const b0 = iso(x + w, y, 0), c0 = iso(x + w, y + d, 0), e0 = iso(x, y + d, 0);
    let fen = "";
    if (fenster && h >= 1.2) for (let z = 0.5; z < h - 0.3; z += 0.6) for (let t = 0.2; t < w - 0.15; t += 0.45) {
      if (rnd() < 0.5) continue;
      fen += `<polygon class="fe" points="${P([iso(x + t, y + d, z), iso(x + t + 0.22, y + d, z), iso(x + t + 0.22, y + d, z + 0.26), iso(x + t, y + d, z + 0.26)])}"/>`;
    }
    return `<g class="bl ${cls}"><polygon class="fl" points="${P([e, c, c0, e0])}"/><polygon class="fr" points="${P([c, b, b0, c0])}"/><polygon class="ft" points="${P([a, b, c, e])}"/>${fen}</g>`;
  }
  const platte = (x, y, w, d, cls, farbe) => `<polygon class="platte ${cls}" style="--c:${farbe}" points="${P([iso(x, y, 0.05), iso(x + w, y, 0.05), iso(x + w, y + d, 0.05), iso(x, y + d, 0.05)])}"/>`;
  const baum = (x, y) => { const [px, py] = iso(x, y); return `<g class="baum"><ellipse cx="${r1(px)}" cy="${r1(py)}" rx="5" ry="2.6"/><path d="M${r1(px - 5)} ${r1(py - 2)} L${r1(px)} ${r1(py - 17)} L${r1(px + 5)} ${r1(py - 2)} Z"/></g>`; };
  const figur = (x, y, cls = "") => { const [px, py] = iso(x, y); return `<g class="figur ${cls}"><circle cx="${r1(px)}" cy="${r1(py - 11)}" r="2.4"/><rect x="${r1(px - 2.2)}" y="${r1(py - 8.5)}" width="4.4" height="8.5" rx="2"/></g>`; };
  const kran = (x, y) => { const f = iso(x, y, 0), t = iso(x, y, 6), a1 = iso(x - 2.6, y, 6), a2 = iso(x + 1, y, 6), h = iso(x - 2, y, 3.6), h0 = iso(x - 2, y, 6);
    return `<g class="kran"><line x1="${f[0]}" y1="${f[1]}" x2="${t[0]}" y2="${t[1]}"/><line x1="${a1[0]}" y1="${a1[1]}" x2="${a2[0]}" y2="${a2[1]}"/><line class="seil" x1="${h0[0]}" y1="${h0[1]}" x2="${h[0]}" y2="${h[1]}"/></g>`; };

  const pfad = (pts, z = 0) => "M" + pts.map((p) => iso(p[0], p[1], z).map(r1).join(" ")).join(" L");
  const gleis = (pts, cls = "", id = "", farbe = "") => { const d = pfad(pts); return `<g class="gl ${cls}"${farbe ? ` style="--c:${farbe}"` : ""}${id ? ` data-k="${id}"` : ""}><path class="g-schotter" d="${d}"/><path class="g-schwelle" d="${d}"/><path class="g-schiene" d="${d}"/>${id ? `<path class="g-treffer" d="${d}"/>` : ""}</g>`; };

  // ——— Géographie ———
  const GARE = [[8, 17], [17, 8], [28, 8], [40, 13], [40, 22], [31, 26], [19, 26]];
  const ABSCHNITT = [[[8, 17], [8, 8], [17, 8]], [[17, 8], [28, 8]], [[28, 8], [40, 8], [40, 13]], [[40, 13], [40, 22]], [[40, 22], [40, 26], [31, 26]], [[31, 26], [19, 26]]];
  const RUECKWEG = [[19, 26], [8, 26], [8, 17]];
  const QUARTIERE = [
    { id: "projekte", t: "Projekte", x: 0, y: 12, w: 6, d: 10, c: "var(--bz-projekte)", schirm: "Projekte" },
    { id: "planung", t: "Planung", x: 12, y: 1, w: 22, d: 5, c: "var(--bz-planung)", schirm: "Wochenplan, Bestätigung, Durchführung, Abwesenheit, Anträge" },
    { id: "terrain", t: "Vor Ort", x: 42, y: 5, w: 8, d: 13, c: "var(--bz-terrain)", schirm: "Mitarbeiter-App, Durchführung" },
    { id: "ln", t: "Leistungsnachweise", x: 42, y: 19.5, w: 8, d: 8, c: "var(--bz-ln)", schirm: "Leistungsnachweise, LN-Postfach" },
    { id: "geld", t: "Geld", x: 14, y: 28, w: 24, d: 5, c: "var(--bz-geld)", schirm: "Lohn (nur Fortschritt), Statistik, Bilanz" },
    { id: "leitung", t: "Leitung", x: 0, y: 27, w: 9, d: 7, c: "var(--bz-leitung)", schirm: "Cockpit, Ziele" },
    { id: "konform", t: "Verwaltung & Konformität", x: 10, y: 13, w: 8, d: 10.5, c: "var(--bz-konform)", schirm: "Stammdaten, Pflichten, Schulungen, QM, Audit" },
    { id: "ressourcen", t: "Ressourcen", x: 30, y: 13, w: 8, d: 10.5, c: "var(--bz-ressourcen)", schirm: "Fuhrpark, Fahrgemeinschaft, Material, Unterkunft, Kraftstoff" },
    { id: "ablaeufe", t: "Abläufe & Koordination", x: 11, y: 9.4, w: 26, d: 2.4, c: "var(--bz-ablaeufe)", schirm: "Koordination, Aufgaben, Berichte" },
    { id: "komm", t: "Kommunikation & Smart", x: 19.5, y: 22.4, w: 9, d: 2.2, c: "var(--bz-komm)", schirm: "Diagnose, Chat, Mitteilungen" },
  ];
  const ABT = [
    { id: "projektmanager", t: "Projektmanager", x: 2, y: 14, form: "turm", halt: "Glied 1 · Beauftragt", schirm: "Projekte" },
    { id: "einsatzleiter", t: "Einsatzleitung", x: 21, y: 2, form: "stellwerk", halt: "Glied 2, 3, 4", schirm: "Wochenplan · Bestätigung · Durchführung" },
    { id: "lnb", t: "LN-Management", x: 45, y: 21, form: "archiv", halt: "Glied 5 · Nachgewiesen", schirm: "Leistungsnachweise" },
    { id: "lohn", t: "Lohnbuchhaltung", x: 34, y: 30, ph: 12, form: "bank", halt: "Glied 6 · nur Fortschritt", gesperrt: true, schirm: "kein Link (Lohn)" },
    { id: "statistiker", t: "Statistik", x: 14.5, y: 30.5, ph: 12, form: "turm2", halt: "Glied 7 · Bilanz", schirm: "Statistik · Bilanz" },
    { id: "chefin", t: "Geschäftsführung", x: 1.5, y: 28.5, form: "hq", halt: "Alarm, Entscheidungen", schirm: "Cockpit · Entscheidungscenter" },
    { id: "teamleiter", t: "Teamleiter", x: 5.5, y: 31, form: "amt", halt: "Koordination, Abläufe", schirm: "Koordination" },
    { id: "verwaltung", t: "Verwaltung", x: 11, y: 14, ph: 64, form: "amt", bed: "person_regel", schirm: "Stammdaten · Pflichten" },
    { id: "qm", t: "Qualität", x: 11.5, y: 19.5, form: "pruef", bed: "einweisung", schirm: "QM-Cockpit · Schulungen" },
    { id: "fuhrpark", t: "Fuhrpark", x: 31, y: 14, ph: 46, form: "depot", bed: "fahrzeug", schirm: "Fuhrpark" },
    { id: "material", t: "Material", x: 35, y: 14.5, ph: 14, form: "lager", bed: "material", schirm: "Material" },
    { id: "unterkunft", t: "Unterkunft", x: 31, y: 18.5, ph: 12, form: "hotel", bed: "unterkunft", schirm: "Unterkunft" },
    { id: "kraftstoff", t: "Kraftstoff", x: 35, y: 19.5, ph: 52, form: "tank", bed: "kraftstoff", schirm: "Kraftstoff" },
    { id: "fahrgemeinschaft", t: "Fahrgemeinschaft", x: 35.4, y: 22.6, ph: 12, form: "bus", bed: "fahrt", schirm: "Fahrgemeinschaft" },
    { id: "master", t: "Administrator", x: 20, y: 22.7, ph: 44, form: "werk", bed: "system", schirm: "Datencenter · Rechte" },
  ];
  const FORM = {
    turm: (x, y) => block(x, y, 1.6, 1.6, 4.4) + block(x + 0.3, y + 0.3, 1, 1, 5.2, "dach"),
    turm2: (x, y) => block(x, y, 1.4, 1.4, 3.6) + block(x + 0.35, y + 0.35, 0.7, 0.7, 4.6, "akz"),
    hq: (x, y) => block(x, y, 3, 2.2, 2.6) + block(x + 0.8, y + 0.4, 1.4, 1.4, 4.2) + block(x + 1.15, y + 0.75, 0.7, 0.7, 4.8, "akz"),
    stellwerk: (x, y) => block(x, y, 2.4, 2, 1.6) + block(x + 0.6, y + 0.5, 1.2, 1, 3.4, "glas") + block(x + 0.5, y + 0.4, 1.4, 1.2, 3.6, "dach"),
    amt: (x, y) => block(x, y, 2.6, 1.8, 2) + block(x + 0.9, y + 0.5, 0.8, 0.8, 3, "dach"),
    pruef: (x, y) => block(x, y, 2.2, 1.8, 1.7) + block(x + 0.8, y + 0.6, 0.6, 0.6, 3.6, "akz"),
    werk: (x, y) => block(x, y, 2.4, 1.6, 1.4) + block(x + 0.3, y + 0.3, 0.45, 0.45, 3.8) + block(x + 1.1, y + 0.3, 0.45, 0.45, 3.2),
    archiv: (x, y) => block(x, y, 2, 2, 2.6) + block(x + 0.2, y + 0.2, 1.6, 1.6, 2.9, "dach"),
    bank: (x, y) => block(x, y, 2.2, 1.8, 2.2) + block(x + 0.2, y + 0.2, 1.8, 1.4, 2.6, "dach"),
    depot: (x, y) => block(x, y, 3, 2, 1.3) + [0, 1, 2].map((i) => block(x + 0.3 + i * 0.9, y + 2.3, 0.6, 0.35, 0.35, "akz", false)).join(""),
    bus: (x, y) => block(x, y, 1.5, 0.6, 0.8, "akz", false) + block(x + 1.8, y, 1.5, 0.6, 0.8, "akz", false),
    hotel: (x, y) => block(x, y, 2, 1.6, 3.6) + block(x - 0.15, y - 0.15, 2.3, 1.9, 0.5, "dach", false),
    lager: (x, y) => block(x, y, 2.6, 1.8, 1.4) + block(x + 0.2, y + 2, 0.7, 0.7, 0.7, "akz", false) + block(x + 1.1, y + 2, 0.7, 0.6, 0.5, "akz", false),
    tank: (x, y) => block(x, y, 2, 1.4, 0.25, "dach", false) + block(x + 0.2, y + 0.2, 0.3, 0.3, 1.2, "", false) + block(x + 1.4, y + 0.2, 0.3, 0.3, 1.2, "", false) + block(x + 0.6, y + 0.4, 0.6, 0.5, 0.8, "akz", false),
  };
  const VERSORGUNG = {
    person_regel: [[12, 14], [12, 12.3], [39.2, 12.3], [40, 13]],
    einweisung: [[12.5, 19.5], [9.4, 19.5], [9.4, 12.6], [39.4, 12.6], [40, 13]],
    fahrzeug: [[32, 14], [32, 12.9], [39.6, 12.9], [40, 13]],
    material: [[36, 14.5], [36, 13.2], [39.8, 13.2], [40, 13]],
    unterkunft: [[32, 18.5], [38.6, 18.5], [38.6, 13.8], [40, 13]],
    kraftstoff: [[36, 19.5], [38.9, 19.5], [38.9, 14.2], [40, 13.2]],
    fahrt: [[37, 22.9], [39.2, 22.9], [39.2, 14.6], [40, 13.4]],
    system: [[21, 22.7], [21, 21.6], [29.4, 21.6], [29.4, 12], [39, 12], [40, 13]],
  };
  const RING = [[21, 14], [27, 14], [27, 20], [21, 20], [21, 14]];
  const RK = [{ id: "rk.ziel", t: "Ziel", s: "aus Fristen und LV-Soll", x: 21, y: 17 }, { id: "rk.vergleich", t: "Vergleich", s: "Ziel gegen Ist, je Glied", x: 24, y: 14 },
    { id: "rk.steuerung", t: "Steuerung", s: "der Zwilling, Lauf alle 15 Min.", x: 27, y: 17 }, { id: "rk.hebel", t: "Hebel", s: "1535 Einträge im Katalog", x: 24, y: 20 }];
  const ORGANE = [
    { id: "org.sinne", t: "Sinne", s: "Kompass, Radar, LN-Prüfscore, Lohn-Prüfassistent (nur Art), Kraftstoff, LV-Wächter", ra: "Anschluss 2 · Alle Sinne schreiben hinein", an: true, x: 22.3, y: 15.3 },
    { id: "org.voraus", t: "Vorausschau", s: "Bedarfsprognose, Vorschau, Abdeckung KW", ra: "eigenständig", an: true, x: 24, y: 15 },
    { id: "org.vorschlag", t: "Vorschläge", s: "Planungsassistent, Netz-Vorschläge, Besetzung, Vertretung", ra: "Anschluss 3 · Eine Reihung", an: true, x: 25.7, y: 15.3 },
    { id: "org.sim", t: "Simulation", s: "Was wäre wenn, Vergleich, Einstellung testen, Übungswelt", ra: "Anschluss 4 · Ein Simulator — noch nicht", an: false, x: 26, y: 17.6 },
    { id: "org.haende", t: "Hände", s: "Aufträge, Ketten, Daueraufträge, Netz-Stufen 0–3", ra: "Anschluss 5 · Eine Hand — noch nicht", an: false, x: 25.3, y: 19 },
    { id: "org.gedaechtnis", t: "Gedächtnis", s: "Erfahrung, Gedächtnis, Dossier, Bilanz", ra: "Anschluss 6 · Ein Gedächtnis", an: true, x: 22.7, y: 19 },
    { id: "org.stimme", t: "Stimme", s: "Josan, Frage an Josan, Lage, Mein Zwilling", ra: "Anschluss 7 · Eine Stimme", an: true, x: 22, y: 17.6 },
  ];
  const BAUSTELLEN = [{ id: "A", x: 44, y: 7 }, { id: "B", x: 47.5, y: 10 }, { id: "C", x: 44, y: 14 }];
  const ZUEGE = [
    { id: "z1", ablauf: "abwesenheit_ersatz", ton: "gefahr", weg: [[12, 14], [12, 12.3], [39.2, 12.3]], text: "Abwesenheit · Ersatz", grund: "Wartet auf einen Menschen" },
    { id: "z2", ablauf: "wochenplan_bestaetigung", ton: "warn", weg: [[17, 8], [28, 8], [40, 8], [40, 13]], text: "Wochenplan bestätigen", grund: "1 Werktag verspätet" },
    { id: "z3", ablauf: "ln_anforderung", ton: "gefahr", weg: [[40, 13], [40, 22]], text: "LN anfordern", grund: "Heute kein Träger da" },
    { id: "z4", ablauf: "fahrzeug_nehmen", ton: "ok", weg: [[32, 14], [32, 12.9], [39.6, 12.9]], text: "Fahrzeug nehmen", grund: "Läuft" },
    { id: "z5", ablauf: "unterkunft_einzug", ton: "warn", weg: [[32, 18.5], [38.6, 18.5], [38.6, 13.8]], text: "Unterkunft Einzug", grund: "Wartet auf eine Tatsache" },
    { id: "z6", ablauf: "neue_baustelle", ton: "ok", weg: [[8, 17], [8, 8], [17, 8]], text: "Neue Baustelle", grund: "Läuft" },
    { id: "z7", ablauf: "rechnung_verfolgung", ton: "ok", weg: [[31, 26], [19, 26]], text: "Rechnung verfolgen", grund: "Läuft" },
    { id: "z8", ablauf: "tankbeleg", ton: "ok", weg: [[36, 19.5], [38.9, 19.5], [38.9, 14.2]], text: "Tankbeleg", grund: "Läuft" },
    { id: "z9", ablauf: "unterweisung_schulung", ton: "warn", weg: [[12.5, 19.5], [9.4, 19.5], [9.4, 12.6], [20, 12.6]], text: "Unterweisung", grund: "1 Werktag verspätet" },
  ];
  function depot(A) {
    let s = "";
    Object.entries(A.rattachement().tabelle).forEach(([g, ids], gi) => {
      const x0 = 11.6 + gi * 2.1;
      ids.forEach((id, k) => { const [px, py] = iso(x0 + (k % 2) * 0.9, 10.25 + Math.floor(k / 2) * 0.42, 0.3);
        s += `<g class="wagen" data-k="abl.${id}"><title>${esc(id)} → ${esc(g)}</title><rect x="${r1(px - 6)}" y="${r1(py - 3.5)}" width="12" height="7" rx="2"/></g>`; });
    });
    return s;
  }

  function svg(A, S) {
    const K = A.kette(), bed = Object.fromEntries(A.bedingungen().map((b) => [b.key, b]));
    const abh = S.karte === "abh";
    const aktiv = new Set(S.licht || []);
    seed = 7;
    const E = S.ebenen || {}; let s = `<svg class="kt-svg ${abh ? "kt-abh" : ""} ${aktiv.size ? "kt-fokus" : ""} ${E.abt ? "" : "ohne-abt"} ${E.ablauf ? "" : "ohne-ablauf"} ${E.signal ? "" : "ohne-signal"}" viewBox="40 20 1500 900" role="img" aria-label="Der Digitale Zwilling als lebendiger Schaltplan: in der Mitte der Zwilling mit seiner Schleife und seinen Organen, ringsum die Kette der Stunde als Ringlinie, jede Abteilung mit ihrem Haus und ihrer Linie">
      <defs><radialGradient id="kt-licht" cx="50%" cy="48%" r="70%"><stop offset="0" class="kl0"/><stop offset="1" class="kl1"/></radialGradient></defs>
      <rect class="kt-himmel" x="40" y="20" width="1500" height="900"/>
      <polygon class="boden" points="${P([iso(-2, -1), iso(52, -1), iso(52, 36), iso(-2, 36)])}"/>`;
    const an = (id) => (aktiv.has(id) ? " an" : "");
    for (const q of QUARTIERE) s += `<g data-k="q.${q.id}" class="quartier${an("q." + q.id)}">${platte(q.x, q.y, q.w, q.d, "", q.c)}</g>`;
    s += platte(19.6, 12.6, 8.8, 8.8, "kern-platte", "var(--bz-zwilling)");
    for (let i = 0; i < 28; i++) { const x = -1 + rnd() * 52, y = rnd() * 35; if (x > 7 && x < 41 && y > 7 && y < 27) continue; if (QUARTIERE.some((q) => x > q.x - 0.6 && x < q.x + q.w + 0.6 && y > q.y - 0.6 && y < q.y + q.d + 0.6)) continue; s += baum(x, y); }
    for (const a of ABT.filter((x) => x.bed)) { const b = bed[a.bed], ton = b.key === "system" ? "leer" : b.offen > 0 ? "warn" : "ok"; s += gleis(VERSORGUNG[a.bed], `gl-neben gl-${ton}${an("abt." + a.id)}`, "abt." + a.id, FARBE[a.id]); }
    s += gleis(RUECKWEG, "gl-haupt gl-rueck");
    for (let i = 0; i < 6; i++) { const n = K.glieder[i + 1], ton = !n.gemessen ? "leer" : n.nr === K.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok"; s += gleis(ABSCHNITT[i], `gl-haupt gl-${ton}${an("g" + (i + 2))}`, "g" + (i + 2)); }
    s += gleis(RING, "gl-ring" + an("zw.turm"), "rk.ring");
    s += `<g class="depot${an("q.ablaeufe")}">${gleis([[11.2, 10.2], [36.8, 10.2]], "gl-depot")}${gleis([[11.2, 11.1], [36.8, 11.1]], "gl-depot")}${depot(A)}</g>`;
    if (!abh) K.glieder.forEach((g, i) => { if (!g.gemessen) return; const [x1, y1] = iso(GARE[i][0], GARE[i][1], 0.5), [x2, y2] = iso(24, 14, 6); s += `<path class="ist" d="M${r1(x1)} ${r1(y1)} Q${r1((x1 + x2) / 2)} ${r1(Math.min(y1, y2) - 60)} ${r1(x2)} ${r1(y2)}"/>`; });
    if (!abh) ABT.forEach((a, i) => { const [x1, y1] = iso(a.x + 1, a.y + 1, 3), [x2, y2] = iso(24, 17, 9); s += `<path class="signal" style="--c:${FARBE[a.id]};animation-delay:-${(i * 0.53).toFixed(2)}s" d="M${r1(x1)} ${r1(y1)} Q${r1((x1 + x2) / 2)} ${r1(Math.min(y1, y2) - 80)} ${r1(x2)} ${r1(y2)}"/>`; });
    const teile = [];
    for (const a of ABT) teile.push({ z: a.x + a.y, h: `<g class="abt ${a.gesperrt ? "abt-grau" : ""}${an("abt." + a.id)}" style="--c:${FARBE[a.id]}" data-k="abt.${a.id}">${FORM[a.form](a.x, a.y)}</g>` });
    BAUSTELLEN.forEach((b, i) => teile.push({ z: b.x + b.y, h: `<g class="baustelle${an("bs." + b.id)}" data-k="bs.${b.id}">${block(b.x - 1, b.y - 0.6, 2.4, 1.8, 0.2, "grube", false)}${block(b.x - 0.5, b.y - 0.3, 0.9, 0.7, 1.2 + i * 0.4, "roh")}${kran(b.x + 0.9, b.y + 0.9)}${figur(b.x + 1.4, b.y - 0.4, "ma")}${figur(b.x + 1.9, b.y, "ma")}${i === 1 ? figur(b.x - 1.4, b.y + 1.2, "sakra") : figur(b.x - 1.2, b.y + 1.4, "ma")}</g>` }));
    ORGANE.forEach((o) => teile.push({ z: o.x + o.y, h: `<g class="organ ${o.an ? "" : "organ-nein"}${an(o.id)}" data-k="${o.id}"><title>${esc(o.t)}</title>${block(o.x - 0.4, o.y - 0.4, 0.8, 0.8, 1.1, "", false)}</g>` }));
    teile.push({ z: 41, h: `<g class="turm-z${an("zw.turm")}" data-k="zw.turm">${block(23, 16, 2, 2, 1.2, "sockel", false)}${block(23.3, 16.3, 1.4, 1.4, 7.5, "glas")}${block(23.15, 16.15, 1.7, 1.7, 7.9, "krone", false)}${block(23.6, 16.6, 0.8, 0.8, 9.2, "spitze", false)}</g>` });
    teile.sort((a, b) => a.z - b.z); s += teile.map((t) => t.h).join("");
    ORGANE.forEach((o) => { const [x1, y1] = iso(24, 17, 6), [x2, y2] = iso(o.x, o.y, 1.2); s += `<line class="ra ${o.an ? "" : "ra-nein"}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`; });
    { const [cx, cy] = iso(24, 17, 1.3); s += `<ellipse class="zustand" cx="${r1(cx)}" cy="${r1(cy)}" rx="44" ry="25"/>`; }
    K.glieder.forEach((g, i) => { const ton = g.nr === 6 ? "grau" : !g.gemessen ? "leer" : g.nr === K.engpass ? "gefahr" : "gold"; const [px, py] = iso(GARE[i][0], GARE[i][1]); s += `<g class="ring ring-${ton}"><ellipse cx="${r1(px)}" cy="${r1(py)}" rx="22" ry="11"/><ellipse class="r2" cx="${r1(px)}" cy="${r1(py)}" rx="34" ry="17"/><circle cx="${r1(px)}" cy="${r1(py)}" r="6"/></g>`; });
    const k13 = A.korrektur(13);
    for (let i = 0; i < 6; i++) {
      const n = K.glieder[i + 1], seg = ABSCHNITT[i], j = Math.floor((seg.length - 1) / 2), m = seg[j], m2 = seg[j + 1];
      const t = !n.gemessen ? "nicht gemessen" : n.verlust > 0 ? (n.nr === 3 && !k13.fertig ? `${A.zahl(n.verlust)} Std. zu prüfen` : `−${A.zahl(n.verlust)} Std.`) : "kein Verlust";
      const ton = !n.gemessen ? "leer" : n.nr === K.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok";
      const [px, py] = iso(m[0] + (m2[0] - m[0]) * 0.34, m[1] + (m2[1] - m[1]) * 0.34); const w = t.length * 6.6 + 16;
      s += `<g class="vs vs-${ton}" transform="translate(${r1(px)} ${r1(py + 16)})"><rect x="${r1(-w / 2)}" y="-11" width="${r1(w)}" height="22" rx="11"/><text y="4" text-anchor="middle">${esc(t)}</text></g>`;
    }
    if (abh) {
      const bogen = (a, b, cls, t) => { const [x1, y1] = iso(a[0], a[1], 2), [x2, y2] = iso(b[0], b[1], 2); const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 90; return `<path class="bo ${cls}" d="M${r1(x1)} ${r1(y1)} Q${r1(mx)} ${r1(my)} ${r1(x2)} ${r1(y2)}"/><text class="bo-t" x="${r1(mx)}" y="${r1(my + 42)}" text-anchor="middle">${t}</text>`; };
      s += `<g class="boegen">${bogen([24, 20], [21, 3], "bo-hebel", "Hebel")}${bogen([24, 20], [33, 15], "bo-hebel", "Hebel")}${bogen([24, 20], [45, 22], "bo-hebel", "Hebel")}${bogen([12, 15], [21, 3], "bo-start", "startet")}${bogen([21, 3], [32, 30], "bo-meld", "meldet")}${bogen([2, 15], [44, 8], "bo-erg", "ergänzt")}${bogen([46, 22], [30, 30], "bo-start", "startet")}${bogen([36, 15], [46, 22], "bo-meld", "meldet")}</g>`;
    }
    s += `<g class="zuege">${ZUEGE.map((z) => `<path class="zug-weg" id="w-${z.id}" d="${pfad(z.weg)}"/><g class="zug zug-${z.ton}${an("zug." + z.id)}" data-k="zug.${z.id}" data-weg="w-${z.id}" tabindex="0" role="button" aria-label="${esc(z.text)}"><rect x="-12" y="-4.5" width="11" height="9" rx="3"/><rect x="1" y="-4.5" width="11" height="9" rx="3"/><circle class="zug-licht" cx="14" cy="0" r="2"/></g>`).join("")}</g>`;
    for (const q of QUARTIERE) { if (q.id === "ablaeufe" || q.id === "komm") continue; const [px, py] = iso(q.x + q.w / 2, q.y + q.d / 2); s += `<text class="q-name" style="--c:${q.c}" x="${r1(px)}" y="${r1(py + 34)}" text-anchor="middle">${esc(q.t)}</text>`; }
    { const [px, py] = iso(30, 10.4); s += `<text class="q-name q-klein" style="--c:var(--bz-ablaeufe)" x="${r1(px + 40)}" y="${r1(py - 10)}">Depot der Abläufe · ${A.zaehler().ablaeufe.ist} Wagen</text>`; }
    const pin = (px, py, h, badge, t, sub, ton, id, farbe, extra = "") => {
      const w = Math.max(t.length * 7.2, (sub || "").length * 6.3) + 46, hh = sub ? 42 : 28;
      return `<g class="pin pin-${ton}${an(id)} ${extra}"${farbe ? ` style="--c:${farbe}"` : ""} data-k="${id}" tabindex="0" role="button" aria-label="${esc(t)}"><line class="pin-stiel" x1="${r1(px)}" y1="${r1(py)}" x2="${r1(px)}" y2="${r1(py - h)}"/><circle class="pin-fuss" cx="${r1(px)}" cy="${r1(py)}" r="4"/>
        <g transform="translate(${r1(px - w / 2)} ${r1(py - h - hh)})"><rect class="pin-box" width="${r1(w)}" height="${hh}" rx="9"/><rect class="pin-b" x="7" y="${(hh - 18) / 2}" width="18" height="18" rx="5"/><text class="pin-bt" x="16" y="${(hh - 18) / 2 + 13}" text-anchor="middle">${esc(badge)}</text>
        <text class="pin-t" x="32" y="${sub ? 18 : 19}">${esc(t)}</text>${sub ? `<text class="pin-s" x="32" y="33">${esc(sub)}</text>` : ""}</g></g>`;
    };
    K.glieder.forEach((g, i) => { const ton = g.nr === 6 ? "grau" : !g.gemessen ? "leer" : g.nr === K.engpass ? "gefahr" : "gold"; const [px, py] = iso(GARE[i][0], GARE[i][1]);
      s += pin(px, py, g.nr === 1 || g.nr === 7 ? 6 : 30, String(g.nr), g.label, g.nr === 6 ? "Lohn · kein Link" : g.gemessen ? `${A.zahl(g.stunden)} Std.` : "nicht gemessen", ton, "g" + g.nr); });
    for (const a of ABT) {
      const b = a.bed ? bed[a.bed] : null, ton = a.gesperrt ? "grau" : b ? (b.key === "system" ? "leer" : b.offen > 0 ? "warn" : "ok") : "neutral";
      const sub = a.gesperrt ? "nur Fortschritt" : b ? (b.key === "system" ? "nicht gemessen" : `${b.offen} ${b.einheit}`) : a.halt;
      const badge = a.gesperrt ? "–" : b ? (b.key === "system" ? "?" : String(b.offen)) : a.t[0];
      const [px, py] = iso(a.x + 1, a.y + 1, a.form === "turm" || a.form === "hotel" || a.form === "hq" ? 4.8 : 3);
      s += pin(px, py, a.ph || 16, badge, a.t, aktiv.has("abt." + a.id) ? sub : "", ton, "abt." + a.id, FARBE[a.id], "pin-abt");
    }
    BAUSTELLEN.forEach((b) => { const ton = b.id === "B" ? "warn" : "ok"; const [px, py] = iso(b.x, b.y, 1.6); s += pin(px, py, 22, b.id, `Baustelle ${b.id}`, ton === "ok" ? "abgedeckt" : "zu bestätigen", ton, "bs." + b.id); });
    { const [px, py] = iso(24, 17, 9.4); s += pin(px, py, 18, "Z", "Der Zwilling", "Lauf alle 15 Min.", "zw", "zw.turm", "var(--bz-zwilling)"); }
    RK.forEach((r) => { const [px, py] = iso(r.x, r.y, 0.3); s += `<g class="rk${an(r.id)}" data-k="${r.id}" tabindex="0" role="button"><circle cx="${r1(px)}" cy="${r1(py)}" r="5"/><text x="${r1(px)}" y="${r1(py + 17)}" text-anchor="middle">${esc(r.t)}</text></g>`; });
    for (const p of S.pulse || []) { const [px, py] = iso(p[0], p[1]); s += `<g class="puls"><circle cx="${r1(px)}" cy="${r1(py)}" r="13"/><circle class="p2" cx="${r1(px)}" cy="${r1(py)}" r="13"/></g>`; }
    return s + `</svg>`;
  }

  let raf = 0;
  function animieren(root) {
    cancelAnimationFrame(raf);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setze(root, 0.5); return; }
    const t0 = performance.now(); const schritt = (t) => { setze(root, ((t - t0) / 11000) % 1); raf = requestAnimationFrame(schritt); }; raf = requestAnimationFrame(schritt);
  }
  function setze(root, f) {
    root.querySelectorAll(".zug").forEach((z, i) => {
      const w = root.querySelector("#" + z.dataset.weg); if (!w) return;
      const L = w.getTotalLength(), q = (f + i * 0.13) % 1, s = L * q, p = w.getPointAtLength(s), p2 = w.getPointAtLength(Math.min(L, s + 1));
      z.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI).toFixed(1)})`);
    });
  }
  const ABT_VON = { master: "master", lnb: "lnb", einsatzleiter: "einsatzleiter", lohn: "lohn", verwaltung: "verwaltung", material: "material", qm: "qm", projektmanager: "projektmanager", fuhrpark: "fuhrpark" };
  function zuhause(A) {
    const fn = {}, sig = {}, fnOrt = {};
    for (const f of A.funktionen()) { const b = ABT_VON[f.abteilung] || "chefin"; fnOrt[f.id] = b; (fn[b] = fn[b] || []).push({ id: f.id, ohne: !f.abteilung }); }
    for (const g of A.signale()) { const b = fnOrt[g.funktion_id] || "chefin"; (sig[b] = sig[b] || []).push(g.typ); }
    return { fn, sig };
  }
  return { svg, animieren, setze, ABT, ZUEGE, BAUSTELLEN, GARE, QUARTIERE, RK, ORGANE, FARBE, zuhause, iso };
})();
