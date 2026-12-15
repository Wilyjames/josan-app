// ============================================================
//  Planspiel 1215 · PlanspielKarte — le Zwilling dessiné comme une ville sur un réseau ferré (vue isométrique).
//  · La ligne principale = la Kette der Stunde : 7 gares, de « Beauftragt » à « Bilanz ».
//  · Les Baustellen (erfunden) = les gares de la ligne des chantiers, là où l'heure est faite (maillon 4).
//  · Chaque Abteilung = son bâtiment, relié par sa voie : les conditions alimentent les chantiers.
//  · Les Abläufe = des trains qui roulent d'une fonction à l'autre ; leur couleur = leur état.
//  Tout chiffre vient de PlanspielAdapter. Rien n'est calculé ici, sauf la géométrie du dessin.
// ============================================================
window.PlanspielKarte = (() => {
  const S0 = 25, SY = 14.5, OX = 640, OY = 70;
  const iso = (x, y, z = 0) => [OX + (x - y) * S0, OY + (x + y) * SY - z * 15];
  const P = (pts) => pts.map((p) => p.map((v) => Math.round(v * 10) / 10).join(",")).join(" ");
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ——— Bauwerk: ein isometrischer Block ———
  function block(x, y, w, d, h, cls = "") {
    const a = iso(x, y, h), b = iso(x + w, y, h), c = iso(x + w, y + d, h), e = iso(x, y + d, h);
    const b0 = iso(x + w, y, 0), c0 = iso(x + w, y + d, 0), e0 = iso(x, y + d, 0);
    let fen = "";
    if (h >= 1.4) { // Fensterreihen (nachts erleuchtet)
      for (let z = 0.6; z < h - 0.3; z += 0.7) for (let t = 0.25; t < w - 0.1; t += 0.55) {
        if (rnd() < 0.45) continue;
        const p1 = iso(x + t, y + d, z), p2 = iso(x + t + 0.28, y + d, z), p3 = iso(x + t + 0.28, y + d, z + 0.32), p4 = iso(x + t, y + d, z + 0.32);
        fen += `<polygon class="fe" points="${P([p1, p2, p3, p4])}"/>`;
      }
    }
    return `<g class="bl ${cls}"><polygon class="fl" points="${P([e, c, c0, e0])}"/><polygon class="fr" points="${P([c, b, b0, c0])}"/><polygon class="ft" points="${P([a, b, c, e])}"/>${fen}</g>`;
  }
  const schatten = (x, y, w, d, h) => `<polygon class="sch" points="${P([iso(x + w, y, 0), iso(x + w + h * 0.5, y + h * 0.15, 0), iso(x + w + h * 0.5, y + d + h * 0.15, 0), iso(x + w, y + d, 0)])}"/>`;

  // ——— Die Welt: Linien, Gebäude, Baustellen ———
  const HAUPT = [[0, 11], [36, 11]];                    // ligne de la Kette (y = 11)
  const BAU = [[14, 11], [14, 18], [26, 18], [26, 11]];   // boucle des Baustellen
  const GLIED_X = [3, 8, 12.5, 20, 29, 32.5, 35.5];       // gares 1…7 sur la ligne principale
  const BAUSTELLEN = [{ id: "A", x: 17, y: 18 }, { id: "B", x: 20.5, y: 18 }, { id: "C", x: 24, y: 18 }];
  // Abteilungen : position, forme, voie de raccordement, condition / maillon portés
  const FARBE = {projektmanager: "var(--abt-projektmanager)", chefin: "var(--abt-chefin)", einsatzleiter: "var(--abt-einsatzleiter)", verwaltung: "var(--abt-verwaltung)", qm: "var(--abt-qm)", master: "var(--abt-master)", lnb: "var(--abt-lnb)", lohn: "var(--abt-lohn)", statistiker: "var(--abt-statistiker)", fuhrpark: "var(--abt-fuhrpark)", fahrgemeinschaft: "var(--abt-fahrgemeinschaft)", unterkunft: "var(--abt-unterkunft)", material: "var(--abt-material)", kraftstoff: "var(--abt-kraftstoff)", teamleiter: "var(--abt-teamleiter)"};
  const ABT = [
    { id: "projektmanager", t: "Projektmanager", x: 2, y: 6, form: "turm", an: [[3, 8.6], [3, 11]], halt: "Glied 1 und 7" },
    { id: "chefin", t: "Geschäftsführung", x: 6.5, y: 2.5, form: "hq", an: [[8, 5.2], [8, 11]], halt: "Alarm, Entscheidungen" },
    { id: "einsatzleiter", t: "Einsatzleitung", x: 9.5, y: 6.5, form: "stellwerk", an: [[11, 9], [11, 11]], halt: "Glied 2, 3, 4" },
    { id: "verwaltung", t: "Verwaltung", x: 15, y: 3, form: "amt", an: [[16.5, 5.5], [16.5, 11]], bed: "person_regel" },
    { id: "qm", t: "Qualität", x: 19.5, y: 2.5, form: "pruef", an: [[21, 5], [21, 11]], bed: "einweisung" },
    { id: "master", t: "Administrator", x: 24, y: 3, form: "werk", an: [[25.5, 5.5], [25.5, 11]], bed: "system" },
    { id: "lnb", t: "LN-Management", x: 28, y: 6, form: "archiv", an: [[29, 8.6], [29, 11]], halt: "Glied 5" },
    { id: "lohn", t: "Lohnbuchhaltung", x: 31.5, y: 6, form: "bank", an: [[32.5, 8.6], [32.5, 11]], halt: "Glied 6 · nur Fortschritt", gesperrt: true },
    { id: "statistiker", t: "Statistik", x: 34, y: 5, form: "turm2", an: [[35.5, 7.6], [35.5, 11]], halt: "Glied 7" },
    { id: "fuhrpark", t: "Fuhrpark", x: 11, y: 24, form: "depot", an: [[15, 24], [15, 18]], bed: "fahrzeug" },
    { id: "fahrgemeinschaft", t: "Fahrgemeinschaft", x: 16.5, y: 25, form: "bus", an: [[18, 25], [18, 18]], bed: "fahrt" },
    { id: "unterkunft", t: "Unterkunft", x: 20.5, y: 24, form: "hotel", an: [[21.5, 24], [21.5, 18]], bed: "unterkunft" },
    { id: "material", t: "Material", x: 24.5, y: 24, form: "lager", an: [[25, 24], [25, 18]], bed: "material" },
    { id: "kraftstoff", t: "Kraftstoff", x: 30, y: 21, form: "tank", an: [[30, 21.5], [26, 18]], bed: "kraftstoff" },
    { id: "teamleiter", t: "Teamleiter", x: 4, y: 17, form: "amt", an: [[6, 16], [6, 11]], halt: "Koordination, Abläufe" },
  ];
  const FORM = {
    turm: (x, y) => block(x, y, 1.6, 1.6, 4.4) + block(x + 0.3, y + 0.3, 1, 1, 5.2, "dach"),
    turm2: (x, y) => block(x, y, 1.4, 1.4, 3.6) + block(x + 0.35, y + 0.35, 0.7, 0.7, 4.6, "gold"),
    hq: (x, y) => block(x, y, 3, 2.2, 2.6) + block(x + 0.8, y + 0.4, 1.4, 1.4, 4.2) + block(x + 1.15, y + 0.75, 0.7, 0.7, 4.8, "gold"),
    stellwerk: (x, y) => block(x, y, 2.4, 2, 1.6) + block(x + 0.6, y + 0.5, 1.2, 1, 3.4, "glas") + block(x + 0.5, y + 0.4, 1.4, 1.2, 3.6, "dach"),
    amt: (x, y) => block(x, y, 3, 2, 2.2) + block(x + 1.1, y + 0.6, 0.8, 0.8, 3.2, "dach"),
    pruef: (x, y) => block(x, y, 2.4, 2, 1.8) + block(x + 0.9, y + 0.7, 0.6, 0.6, 3.6, "gold"),
    werk: (x, y) => block(x, y, 3, 2, 1.6) + block(x + 0.4, y + 0.4, 0.5, 0.5, 4) + block(x + 1.3, y + 0.4, 0.5, 0.5, 3.4),
    archiv: (x, y) => block(x, y, 2, 2, 2.6) + block(x + 0.2, y + 0.2, 1.6, 1.6, 2.9, "dach"),
    bank: (x, y) => block(x, y, 2.2, 1.8, 2.2, "grau") + block(x + 0.2, y + 0.2, 1.8, 1.4, 2.6, "grau"),
    depot: (x, y) => block(x, y, 3.4, 2.2, 1.4) + [0, 1, 2].map((i) => block(x + 0.3 + i * 1, y + 2.5, 0.7, 0.4, 0.4, "auto")).join(""),
    bus: (x, y) => block(x, y, 1.6, 0.6, 0.9, "gold") + block(x, y + 1.2, 1.8, 0.8, 0.25, "dach"),
    hotel: (x, y) => block(x, y, 2, 1.6, 3.6) + block(x - 0.2, y - 0.2, 2.4, 2, 0.6, "dach"),
    lager: (x, y) => block(x, y, 3, 2, 1.5) + block(x + 3.2, y + 0.3, 0.8, 0.8, 0.8, "gold") + block(x + 3.2, y + 1.2, 0.8, 0.6, 0.6, "gold"),
    tank: (x, y) => block(x, y, 2, 1.4, 0.3, "dach") + block(x + 0.2, y + 0.2, 0.3, 0.3, 1.2) + block(x + 1.4, y + 0.2, 0.3, 0.3, 1.2) + block(x + 0.6, y + 0.4, 0.6, 0.5, 0.8, "gold"),
  };
  const kran = (x, y) => {
    const f = iso(x, y, 0), t = iso(x, y, 5.6), a1 = iso(x - 2.6, y, 5.6), a2 = iso(x + 1, y, 5.6), h = iso(x - 2, y, 3.4);
    return `<g class="kran"><line x1="${f[0]}" y1="${f[1]}" x2="${t[0]}" y2="${t[1]}"/><line x1="${a1[0]}" y1="${a1[1]}" x2="${a2[0]}" y2="${a2[1]}"/><line class="seil" x1="${iso(x - 2, y, 5.6)[0]}" y1="${iso(x - 2, y, 5.6)[1]}" x2="${h[0]}" y2="${h[1]}"/></g>`;
  };

  // ——— Gleis: Schotter + Schwellen + zwei Schienen ———
  const pfad = (pts) => "M" + pts.map((p) => iso(p[0], p[1]).map((v) => Math.round(v * 10) / 10).join(" ")).join(" L");
  const gleis = (pts, cls = "", id = "", farbe = "") => { const d = pfad(pts); return `<g class="gl ${cls}"${farbe ? ` style="--c:${farbe}"` : ""}${id ? ` data-k="${id}"` : ""}><path class="g-schotter" d="${d}"/><path class="g-schwelle" d="${d}"/><path class="g-schiene" d="${d}"/>${id ? `<path class="g-treffer" d="${d}"/>` : ""}</g>`; };

  function stadt(belegt) { // Füllbebauung, deterministisch
    seed = 11; let s = "";
    const frei = (x, y, w, d) => { for (let i = Math.floor(x) - 1; i <= x + w + 1; i++) for (let j = Math.floor(y) - 1; j <= y + d + 1; j++) if (belegt.has(i + ":" + j)) return false; return true; };
    const liste = [];
    for (let y = -2; y < 27; y += 1.6) for (let x = -3; x < 40; x += 1.6) {
      if (rnd() < 0.42) continue;
      const w = 0.8 + rnd() * 0.6, d = 0.8 + rnd() * 0.6, h = 0.6 + rnd() * (y < 9 ? 2.4 : 1.6);
      if (!frei(x, y, w, d) || x - y > 26 || y - x > 20 || x + y < 0 || x + y > 62) continue;
      liste.push([x, y, w, d, h]);
    }
    liste.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
    for (const [x, y, w, d, h] of liste) s += block(x, y, w, d, h, "fuell");
    return s;
  }
  function belegung() {
    const b = new Set(); const mark = (x, y, r = 0) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) b.add(Math.round(x + i) + ":" + Math.round(y + j)); };
    for (let x = -3; x < 40; x++) { mark(x, 11, 1); }
    for (const [ax, ay] of [[14, 11], [14, 18], [26, 18], [26, 11]]) mark(ax, ay, 1);
    for (let x = 14; x <= 26; x++) mark(x, 18, 2);
    for (let y = 11; y <= 18; y++) { mark(14, y, 1); mark(26, y, 1); }
    for (const a of ABT) { for (let i = -1; i < 5; i++) for (let j = -1; j < 4; j++) b.add(Math.round(a.x + i) + ":" + Math.round(a.y + j)); for (const p of a.an) mark(p[0], p[1], 1); const [p0, p1] = a.an; for (let t = 0; t <= 1; t += 0.1) mark(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, 1); }
    for (let x = 19; x <= 23; x++) for (let y = -4; y < 30; y++) if (Math.abs(x - 21 - (y - 11) * 0.12) < 1.6) b.add(x + ":" + y);
    return b;
  }
  const fluss = () => { const pts = []; for (let y = -6; y <= 30; y += 2) pts.push(iso(20.2 + (y - 11) * 0.12, y)); const r = []; for (let y = 30; y >= -6; y -= 2) r.push(iso(22.6 + (y - 11) * 0.12, y)); return `<polygon class="wasser" points="${P([...pts, ...r])}"/>`; };

  // ——— Etiketten (Pins) wie in der Vorlage ———
  const pin = (x, y, z, buchst, t, sub, ton, id, extra = "", farbe = "") => {
    const [px, py] = iso(x, y, z); const w = Math.max(t.length, (sub || "").length) * 7 + 52;
    return `<g class="pin pin-${ton}"${farbe ? ` style="--c:${farbe}"` : ""} data-k="${id}" tabindex="0" role="button" aria-label="${esc(t)}">
      <line class="pin-stiel" x1="${px}" y1="${py}" x2="${px}" y2="${py - 34}"/>
      <circle class="pin-fuss" cx="${px}" cy="${py}" r="5"/>
      <g transform="translate(${px - w / 2} ${py - 34 - (sub ? 46 : 32)})"><rect class="pin-box" width="${w}" height="${sub ? 46 : 32}" rx="9"/>
      <rect class="pin-b" x="8" y="${sub ? 12 : 7}" width="20" height="20" rx="5"/><text class="pin-bt" x="18" y="${sub ? 27 : 22}" text-anchor="middle">${esc(buchst)}</text>
      <text class="pin-t" x="36" y="${sub ? 20 : 21}">${esc(t)}</text>${sub ? `<text class="pin-s" x="36" y="36">${esc(sub)}</text>` : ""}</g>${extra}</g>`;
  };
  const ring = (x, y, ton) => { const [px, py] = iso(x, y); return `<g class="ring ring-${ton}"><ellipse cx="${px}" cy="${py}" rx="26" ry="13"/><ellipse class="r2" cx="${px}" cy="${py}" rx="40" ry="20"/><circle cx="${px}" cy="${py}" r="7"/></g>`; };

  // ——— Züge (Abläufe) : Wege über Gleise ———
  const ZUEGE = [
    { id: "z1", ablauf: "abwesenheit_ersatz", ton: "gefahr", weg: [[16.5, 5.5], [16.5, 11], [11, 11], [11, 9]], text: "Abwesenheit · Ersatz", grund: "Wartet auf einen Menschen" },
    { id: "z2", ablauf: "wochenplan_bestaetigung", ton: "warn", weg: [[11, 11], [14, 11], [14, 18], [20.5, 18]], text: "Wochenplan bestätigen", grund: "1 Werktag verspätet" },
    { id: "z3", ablauf: "ln_anforderung", ton: "gefahr", weg: [[24, 18], [26, 18], [26, 11], [29, 11], [29, 8.6]], text: "LN anfordern", grund: "Heute kein Träger da" },
    { id: "z4", ablauf: "fahrzeug_nehmen", ton: "ok", weg: [[15, 24], [15, 18], [17, 18]], text: "Fahrzeug nehmen", grund: "Läuft" },
    { id: "z5", ablauf: "unterkunft_einzug", ton: "warn", weg: [[21.5, 24], [21.5, 18], [24, 18]], text: "Unterkunft Einzug", grund: "Wartet auf eine Tatsache" },
    { id: "z6", ablauf: "neue_baustelle", ton: "ok", weg: [[3, 8.6], [3, 11], [14, 11]], text: "Neue Baustelle", grund: "Läuft" },
    { id: "z7", ablauf: "tankbeleg", ton: "ok", weg: [[30, 21.5], [26, 18], [26, 11], [29, 11]], text: "Tankbeleg", grund: "Läuft" },
  ];

  function svg(A, S) {
    const K = A.kette(), bed = Object.fromEntries(A.bedingungen().map((b) => [b.key, b]));
    const abh = S.karte === "abh";
    let s = `<svg class="kt-svg ${abh ? "kt-abh" : ""}" viewBox="110 70 1360 870" role="img" aria-label="Karte des Zwillings: die Kette der Stunde als Hauptlinie, Baustellen als Bahnhöfe, jede Abteilung als Gebäude, Abläufe als Züge">
      <defs><radialGradient id="kt-licht" cx="45%" cy="35%" r="70%"><stop offset="0" class="kl0"/><stop offset="1" class="kl1"/></radialGradient>
      <filter id="kt-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>
      <rect class="kt-himmel" x="110" y="70" width="1360" height="870"/>
      <polygon class="boden" points="${P([iso(-4, -4), iso(40, -4), iso(40, 28), iso(-4, 28)])}"/>
      ${fluss()}`;
    // Füllstadt hinten (y klein zuerst, damit vorn deckt)
    s += `<g class="stadt">${stadt(belegung())}</g>`;
    // Gleise: Nebenlinien zuerst
    for (const a of ABT) {
      const b = a.bed ? bed[a.bed] : null;
      const ton = a.gesperrt ? "grau" : b ? (b.key === "system" ? "leer" : b.offen > 0 ? "warn" : "ok") : "neben";
      s += gleis(a.an, "gl-neben gl-" + ton, "abt." + a.id, FARBE[a.id]);
    }
    s += gleis(BAU, "gl-bau", "bau");
    // Hauptlinie in Abschnitten (Verlust je Abschnitt)
    for (let i = 0; i < 6; i++) {
      const n = K.glieder[i + 1], ton = !n.gemessen ? "leer" : n.nr === K.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok";
      s += gleis([[GLIED_X[i], 11], [GLIED_X[i + 1], 11]], "gl-haupt gl-" + ton, "g" + (i + 2));
    }
    s += gleis([[-4, 11], [GLIED_X[0], 11]], "gl-haupt gl-ok") + gleis([[GLIED_X[6], 11], [40, 11]], "gl-haupt gl-leer");
    // Gebäude der Abteilungen (nach Tiefe sortiert)
    const bauten = [...ABT.map((a) => ({ z: a.x + a.y, h: `<g class="abt ${a.gesperrt ? "abt-grau" : ""}" style="--c:${FARBE[a.id]}" data-k="abt.${a.id}">${schatten(a.x, a.y, 2.5, 2, 2.5)}${FORM[a.form](a.x, a.y)}</g>` })),
      ...BAUSTELLEN.map((b, i) => ({ z: b.x + b.y + 3, h: `<g class="baustelle" data-k="bs.${b.id}">${block(b.x - 1, b.y + 1.2, 2.2, 1.6, 0.2, "grube")}${block(b.x - 0.6, b.y + 1.5, 0.8, 0.6, 1.1 + i * 0.3, "roh")}${kran(b.x + 0.8, b.y + 2.2)}</g>` }))]
      .sort((a, b) => a.z - b.z);
    s += bauten.map((b) => b.h).join("");
    // Bahnhöfe der Kette: Ringe + Pins
    const k13 = A.korrektur(13);
    K.glieder.forEach((g, i) => {
      const ton = g.nr === 6 ? "grau" : !g.gemessen ? "leer" : g.nr === K.engpass ? "gefahr" : "gold";
      s += ring(GLIED_X[i], 11, ton);
    });
    // Verlust-Schilder auf den Abschnitten
    for (let i = 0; i < 6; i++) {
      const n = K.glieder[i + 1];
      const t = !n.gemessen ? "nicht gemessen" : n.verlust > 0 ? (n.nr === 3 && !k13.fertig ? `${A.zahl(n.verlust)} Std. zu prüfen` : `−${A.zahl(n.verlust)} Std.`) : "kein Verlust";
      const [px, py] = iso((GLIED_X[i] + GLIED_X[i + 1]) / 2, 11.9); const w = t.length * 6.6 + 16;
      const ton = !n.gemessen ? "leer" : n.nr === K.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok";
      s += `<g class="vs vs-${ton}" transform="translate(${px} ${py + 14})"><rect x="${-w / 2}" y="-11" width="${w}" height="22" rx="11"/><text y="4" text-anchor="middle">${esc(t)}</text></g>`;
    }
    // Baustellen-Ringe + Pins
    const bsTon = { A: "ok", B: "warn", C: "ok" };
    BAUSTELLEN.forEach((b) => { s += ring(b.x, b.y, bsTon[b.id]); });
    // Züge (Abläufe)
    if (!abh) s += `<g class="zuege">${ZUEGE.map((z) => `<path class="zug-weg" id="w-${z.id}" d="${pfad(z.weg)}"/><g class="zug zug-${z.ton}" data-k="zug.${z.id}" data-weg="w-${z.id}" tabindex="0" role="button" aria-label="${esc(z.text)}"><rect x="-13" y="-5" width="12" height="10" rx="3"/><rect x="1" y="-5" width="12" height="10" rx="3"/><circle class="zug-licht" cx="15" cy="0" r="2.2"/></g>`).join("")}</g>`;
    // Abhängigkeiten: Bögen vom Netz (startet / meldet / ergänzt)
    if (abh) {
      const bogen = (a, b, cls, t) => { const [x1, y1] = iso(a[0], a[1], 2), [x2, y2] = iso(b[0], b[1], 2); const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 90; return `<path class="bo ${cls}" d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}"/><text class="bo-t" x="${mx}" y="${my + 40}" text-anchor="middle">${t}</text>`; };
      s += `<g class="boegen">${bogen([16.5, 4], [11, 7.5], "bo-start", "startet")}${bogen([11, 7.5], [33, 7], "bo-start", "meldet")}${bogen([3, 7], [20.5, 18], "bo-erg", "ergänzt")}${bogen([29, 7], [24, 18], "bo-start", "startet")}${bogen([25, 22], [11, 7.5], "bo-meld", "meldet")}${bogen([12, 22], [20.5, 18], "bo-erg", "hängt an")}</g>`;
    }
    // Pins der Kette (über allem)
    K.glieder.forEach((g, i) => {
      const ton = g.nr === 6 ? "grau" : !g.gemessen ? "leer" : g.nr === K.engpass ? "gefahr" : "gold";
      const sub = g.nr === 6 ? "Lohn · kein Link" : g.gemessen ? `${A.zahl(g.stunden)} Std.` : "nicht gemessen";
      s += pin(GLIED_X[i], 11, 0.2, String(g.nr), g.label, sub, ton, "g" + g.nr);
    });
    BAUSTELLEN.forEach((b) => { s += pin(b.x, b.y, 0.2, b.id, `Baustelle ${b.id}`, bsTon[b.id] === "ok" ? "abgedeckt" : "zu bestätigen", bsTon[b.id], "bs." + b.id); });
    for (const a of ABT) {
      const b = a.bed ? bed[a.bed] : null;
      const ton = a.gesperrt ? "grau" : b ? (b.key === "system" ? "leer" : b.offen > 0 ? "warn" : "ok") : "neutral";
      const sub = a.gesperrt ? "nur Fortschritt" : b ? (b.key === "system" ? "nicht gemessen" : `${b.offen} ${b.einheit}`) : a.halt;
      s += pin(a.x + 1.2, a.y + 1, a.form === "turm" || a.form === "hotel" ? 5.4 : 3.8, (a.t[0] || "").toUpperCase(), a.t, sub, ton, "abt." + a.id, "", FARBE[a.id]);
    }
    // Montag / Und wenn: Pulse
    for (const p of S.pulse || []) { const [px, py] = iso(p[0], p[1]); s += `<g class="puls"><circle cx="${px}" cy="${py}" r="14"/><circle class="p2" cx="${px}" cy="${py}" r="14"/></g>`; }
    s += `</svg>`;
    return s;
  }

  // ——— Animation der Züge (rAF, ohne Filter) ———
  let raf = 0;
  function animieren(root) {
    cancelAnimationFrame(raf);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setze(root, 0.5); return; }
    const t0 = performance.now();
    const schritt = (t) => { setze(root, ((t - t0) / 9000) % 1); raf = requestAnimationFrame(schritt); };
    raf = requestAnimationFrame(schritt);
  }
  function setze(root, f) {
    root.querySelectorAll(".zug").forEach((z, i) => {
      const w = root.querySelector("#" + z.dataset.weg); if (!w) return;
      const L = w.getTotalLength(), q = (f + i * 0.17) % 1, s = L * q, p = w.getPointAtLength(s), p2 = w.getPointAtLength(Math.min(L, s + 1));
      const a = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI;
      z.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)})`);
    });
  }
  // Où vit chaque fonction et chaque signal sur la carte : la fonction dans le bâtiment de son Abteilung
  // (sans Abteilung dans le fichier → siège de la Geschäftsführung, dit tel quel), le signal chez sa fonction.
  const ABT_VON = { master: "master", lnb: "lnb", einsatzleiter: "einsatzleiter", lohn: "lohn", verwaltung: "verwaltung", material: "material", qm: "qm", projektmanager: "projektmanager", fuhrpark: "fuhrpark" };
  function zuhause(A) {
    const fn = {}, sig = {}, fnOrt = {};
    for (const f of A.funktionen()) { const b = ABT_VON[f.abteilung] || "chefin"; fnOrt[f.id] = b; (fn[b] = fn[b] || []).push({ id: f.id, ohne: !f.abteilung }); }
    for (const g of A.signale()) { const b = fnOrt[g.funktion_id] || "chefin"; (sig[b] = sig[b] || []).push(g.typ); }
    return { fn, sig };
  }
  return { svg, animieren, ABT, ZUEGE, BAUSTELLEN, GLIED_X, iso, FARBE, zuhause };
})();
