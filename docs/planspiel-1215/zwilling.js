// ============================================================
//  Planspiel 1215 · « Der Zwilling, lebendig » — UN schéma interactif du jumeau tel qu'il est programmé.
//  4 lignes, de haut en bas, comme le code les sépare :
//    A  Regelkreis  (Ziel → Vergleich → Zwilling → Hebel ; Ist remonte ; Beobachter et Störungen en bleu pointillé)
//    B  Kette der Stunde  (7 Glieder, passé, heures qui fuient : stundenKette / wahrheit.js)
//    C  Bedingungen  (8, avenir 28 jours, reliées à leur Glied par REGEL_GLIED)
//    D  Josan-Netz  (17 Funktionen ; les 53 Abläufe dessinés comme trajets de fonction en fonction)
//  Bascule Netz / Abhängigkeiten. Ligne du temps 16:00 → 17:00 (et Montag 05:40). Un clic allume tout ce qui correspond
//  et dit quel écran existant s'ouvre (route + composant, lus dans element-motor.json).
//  Ce module ne calcule AUCUN chiffre métier : il lit l'adaptateur. Pas de nom réel, « Std. », Lohn grisé sans lien.
// ============================================================
(() => {
  const A = window.PlanspielAdapter;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const r1 = (x) => Math.round(x * 10) / 10;
  const ruhig = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Géométrie ----------
  const W = 1440, H = 812;
  const Y = { A: 100, B: 296, C: 470, D: 652 };
  const GX = [262, 436, 610, 784, 958, 1132, 1306];
  const BX = (i) => 262 + i * 149;
  const FUNKTIONEN_REIHE = ["verwaltung", "steuer", "bilanz_eingang", "buchhaltung", "projekt_altlasten_steuer", "rechnungswesen", "ausschreibung_qm", "qm", "sicherung", "einsatzleitung", "fuhrpark_uebergabe", "lager_fuhrpark", "material_logistik", "rechnung_unterkunft", "tank_ln", "ln_ausgang", "personal_lohn"];
  const FX = (i) => 196 + i * 72.4;
  const RKX = { ziel: 300, vergleich: 520, zwilling: 760, hebel: 1010 };

  const FNAME = { buchhaltung: "Buchhaltung", ln_ausgang: "LN-Ausgang", einsatzleitung: "Einsatzleitung", personal_lohn: "Personal & Lohn", verwaltung: "Verwaltung", steuer: "Steuer", lager_fuhrpark: "Lager & Fuhrpark", rechnung_unterkunft: "Rechnung Unterkunft", qm: "QM", rechnungswesen: "Rechnungswesen", sicherung: "Sicherung", tank_ln: "Tank-LN", bilanz_eingang: "Bilanz Eingang", material_logistik: "Material-Logistik", fuhrpark_uebergabe: "Fuhrpark-Übergabe", projekt_altlasten_steuer: "Projekt-Altlasten", ausschreibung_qm: "Ausschreibung QM" };
  const BNAME = { person_regel: "Person in Regel", einweisung: "Eingewiesen", fahrzeug: "Fahrzeug & Fahrer", fahrt: "Fahrt", unterkunft: "Unterkunft", material: "Material", kraftstoff: "Kraftstoff", system: "System" };
  // REGEL_GLIED (src/modules/zwillingRegler/q1Konzept/q1Konzept.js:42) appliqué aux règles de chaque Bedingung.
  const REGEL_GLIED = { schicht_problem: 2, ma_nicht_planbar: 2, abwesenheit_offen: 2, pflicht_vor_einsatz: 2, nachweis_laeuft_ab: 2, unterkunft_fehlt: 2, fahrt_nach_planaenderung: 2, material_nicht_bereit: 2, fahrzeug_tuev_laeuft_ab: 2, fuehrerschein_laeuft_ab: 2, schicht_unbestaetigt: 3, konto_fehlt: 3, einweisung_fehlt: 4, ln_fehlt: 5, ln_abgelehnt: 5, lv_alarm: 7 };
  const BED_GLIED = (b) => { if (b.key === "system") return 3; const s = [...new Set(b.regeln.map((r) => REGEL_GLIED[r]).filter(Boolean))]; return s.length ? s[0] : null; };
  const RATT_KEY = { "1 Beauftragt": ["g1"], "2–3 Geplant / Bestätigt": ["g2", "g3"], "4 Durchgeführt": ["g4"], "5 Nachgewiesen": ["g5"], "6 Freigegeben": ["g6"], "7 Bilanz": ["g7"], "Person in Regel": ["bed.person_regel"], Eingewiesen: ["bed.einweisung"], "Fahrzeug & Fahrer": ["bed.fahrzeug"], Unterkunft: ["bed.unterkunft"], Material: ["bed.material"], Kraftstoff: ["bed.kraftstoff"] };
  const ORGANE = [
    { id: "org.sinne", t: "Sinne", s: "Kompass, Radar, LN-Prüfscore, Kraftstoff, LV-Wächter", an: true, w: -150 },
    { id: "org.voraus", t: "Vorausschau", s: "Bedarfsprognose, Vorschau, Abdeckung der KW", an: true, w: -108 },
    { id: "org.vorschlag", t: "Vorschläge", s: "Planungsassistent, Netz-Vorschläge, Besetzung, Vertretung", an: true, w: -66 },
    { id: "org.stimme", t: "Stimme", s: "Josan, Lage, Mein Zwilling", an: true, w: -24 },
    { id: "org.gedaechtnis", t: "Gedächtnis", s: "Erfahrung, Dossier, Bilanz", an: true, w: 40 },
    { id: "org.sim", t: "Simulation", s: "Was wäre wenn, Durchspielen, Übungswelt — noch kein gemeinsamer Simulator (Anschluss 4)", an: false, w: 90 },
    { id: "org.haende", t: "Hände", s: "Aufträge, Ketten, Netz-Stufen 0–3 — noch keine gemeinsame Hand (Anschluss 5)", an: false, w: 140 },
  ];

  // ---------- Modèle (lu une fois) ----------
  let M = null;
  function modell() {
    if (M) return M;
    const k = A.kette(), fn = A.funktionen(), ab = A.ablaeufe(), sig = A.signale(), bed = A.bedingungen(), prof = A.profile(), ratt = A.rattachement().tabelle;
    const fIdx = Object.fromEntries(FUNKTIONEN_REIHE.map((f, i) => [f, i]));
    const fAbt = Object.fromEntries(fn.map((f) => [f.id, f.abteilung]));
    const sigJe = {}; sig.forEach((s) => { const f = s.funktion_id || "ohne"; (sigJe[f] = sigJe[f] || []).push(s); });
    const ablZiel = {}; for (const [t, ids] of Object.entries(ratt)) for (const id of ids) ablZiel[id] = RATT_KEY[t] || [];
    const abl = ab.map((a, i) => { const seq = []; a.schritte.forEach((s) => { if (seq[seq.length - 1] !== s.f) seq.push(s.f); }); return { id: a.id, i, seq, schritte: a.schritte.length, ziel: ablZiel[a.id] || [] }; });
    const baustellen = k.projekte.map((p) => ({ id: "bs." + p.projekt.split(" ")[1], name: p.projekt, luecke: p.luecke, engpass: p.engpass, glieder: p.glieder }));
    M = { k, fn, abl, sig, sigJe, bed, prof, fIdx, fAbt, baustellen };
    return M;
  }
  const farbe = (profil) => (profil ? `var(--abt-${profil})` : "var(--zw-ohne)");

  // ---------- États (couleurs d'état : gedeckt / zu bestätigen / Engpass / nicht gemessen) ----------
  const zustandGlied = (g, eng) => (!g.gemessen ? "nm" : g.nr === eng ? "eng" : g.verlust > 0 ? "zb" : "ok");
  const zustandBed = (b) => (b.key === "system" ? "nm" : b.offen > 0 ? "zb" : "ok");
  const ZTEXT = { ok: "gedeckt", zb: "zu bestätigen", eng: "Engpass", nm: "nicht gemessen" };

  // ---------- Relations : « tout ce qui correspond » ----------
  function bezug(id) {
    const m = modell(), s = new Set([id]);
    const profilAlles = (p) => { m.k.glieder.filter((g) => g.profil === p).forEach((g) => s.add("g" + g.nr)); m.bed.filter((b) => b.profil === p).forEach((b) => s.add("bed." + b.key)); m.fn.filter((f) => f.abteilung === p).forEach((f) => s.add("fn." + f.id)); };
    const fnAbl = (f) => m.abl.filter((a) => a.seq.includes(f)).forEach((a) => s.add("abl." + a.id));
    if (/^g\d$/.test(id)) {
      const nr = +id[1], g = m.k.glieder[nr - 1];
      profilAlles(g.profil); s.add("prof." + g.profil);
      m.bed.forEach((b) => { if (BED_GLIED(b) === nr) s.add("bed." + b.key); });
      m.abl.forEach((a) => { if (a.ziel.includes(id)) { s.add("abl." + a.id); a.seq.forEach((f) => s.add("fn." + f)); } });
      m.baustellen.forEach((b) => { const x = b.glieder.find((q) => q.nr === nr); if (x && x.verlust > 0) s.add(b.id); });
      s.add("rk.vergleich"); if (nr === 7) s.add("rk.ist"); if (nr >= 4 && nr <= 6) s.add("rk.beobachter");
    } else if (id.startsWith("bed.")) {
      const b = m.bed.find((x) => "bed." + x.key === id), nr = BED_GLIED(b);
      if (nr) s.add("g" + nr); s.add("prof." + b.profil); profilAlles(b.profil);
      m.abl.forEach((a) => { if (a.ziel.includes(id)) { s.add("abl." + a.id); a.seq.forEach((f) => s.add("fn." + f)); } });
      s.add("rk.stoerung");
    } else if (id.startsWith("fn.")) {
      const f = id.slice(3), p = m.fAbt[f]; if (p) { s.add("prof." + p); profilAlles(p); }
      m.abl.forEach((a) => { if (a.seq.includes(f)) { s.add("abl." + a.id); a.seq.forEach((x) => s.add("fn." + x)); a.ziel.forEach((z) => s.add(z)); } });
    } else if (id.startsWith("abl.")) {
      const a = m.abl.find((x) => "abl." + x.id === id); a.seq.forEach((f) => { s.add("fn." + f); if (m.fAbt[f]) s.add("prof." + m.fAbt[f]); }); a.ziel.forEach((z) => s.add(z));
    } else if (id.startsWith("bs.")) {
      const b = m.baustellen.find((x) => x.id === id); b.glieder.forEach((q) => { if (q.verlust > 0) s.add("g" + q.nr); }); s.add("g1");
    } else if (id.startsWith("prof.")) {
      profilAlles(id.slice(5)); m.fn.filter((f) => f.abteilung === id.slice(5)).forEach((f) => fnAbl(f.id));
    } else if (id === "rk.ziel") { ["rk.vergleich", "g1", "g2", "g3", "g4", "g5"].forEach((x) => s.add(x)); }
    else if (id === "rk.vergleich") { ["rk.ziel", "rk.zwilling", "rk.ist", "rk.beobachter", "g1", "g2", "g3", "g4", "g5", "g6", "g7"].forEach((x) => s.add(x)); }
    else if (id === "rk.zwilling") { ["rk.vergleich", "rk.hebel", ...ORGANE.map((o) => o.id)].forEach((x) => s.add(x)); }
    else if (id === "rk.hebel") { ["rk.zwilling", "org.haende", "org.vorschlag"].forEach((x) => s.add(x)); m.abl.forEach((a) => s.add("abl." + a.id)); }
    else if (id === "rk.beobachter") { ["rk.vergleich", "g4", "g5", "g6"].forEach((x) => s.add(x)); }
    else if (id === "rk.stoerung") { m.bed.forEach((b) => s.add("bed." + b.key)); s.add("org.sinne"); }
    else if (id.startsWith("org.")) { s.add("rk.zwilling"); }
    else if (id === "sig.ohne") { /* allein */ }
    return s;
  }

  // ---------- Rendu SVG ----------
  function ablaufPfad(a) {
    const m = modell(), y0 = Y.D + 14;
    if (a.seq.length === 1) { const x = FX(m.fIdx[a.seq[0]]), r = 7 + (a.i % 4) * 2; return `M${r1(x - r)} ${y0} a${r} ${r + 4} 0 1 0 ${2 * r} 0`; }
    let d = "";
    for (let i = 1; i < a.seq.length; i += 1) {
      const x1 = FX(m.fIdx[a.seq[i - 1]]), x2 = FX(m.fIdx[a.seq[i]]), dist = Math.abs(x2 - x1);
      const h = Math.min(98, 12 + dist * 0.11 + (a.i % 6) * 3);
      d += `${i === 1 ? `M${r1(x1)} ${y0}` : ""} C${r1(x1)} ${r1(y0 + h * 1.3)} ${r1(x2)} ${r1(y0 + h * 1.3)} ${r1(x2)} ${y0} `;
    }
    return d.trim();
  }

  function svg(S) {
    const m = modell(), k = m.k, eng = k.engpass;
    const licht = S.sel ? bezug(S.sel) : S.zeit ? new Set(S.zeit.licht) : null;
    const an = (id) => (licht ? (licht.has(id) ? " an" : " aus") : "");
    const puls = new Set(S.zeit ? S.zeit.licht : S.sel ? [S.sel] : []);
    const ov = (S.zeit && S.zeit.zustand) || {};
    const abh = S.ansicht === "abh";
    let s = `<svg class="zw-svg${abh ? " zw-abh" : " zw-netz"}${licht ? " zw-fokus" : ""}" viewBox="0 0 ${W} ${H}" font-size="12" role="img" aria-label="Der Digitale Zwilling als Netz: oben der Regelkreis, darunter die Kette der Stunde mit 7 Gliedern, die 8 Bedingungen und das Netz der 17 Funktionen mit 53 Abläufen. Ein Klick zeigt alles, was dazugehört.">
<defs>
 <radialGradient id="zwGlow" cx="50%" cy="10%" r="80%"><stop offset="0" class="zw-g0"/><stop offset="1" class="zw-g1"/></radialGradient>
 <pattern id="zwRaster" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" class="zw-raster"/></pattern>
 <marker id="zwPfeil" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="zw-pfeil"/></marker>
 <marker id="zwPfeilBlau" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="zw-pfeil-blau"/></marker>
</defs>
<rect width="${W}" height="${H}" rx="22" fill="url(#zwGlow)"/><rect width="${W}" height="${H}" rx="22" fill="url(#zwRaster)"/>`;

    // — Titres des lignes
    const titel = (y, t, u) => `<g class="zw-reihe"><text x="40" y="${y}" class="zw-reihe-t">${t}</text><text x="40" y="${y + 17}" class="zw-reihe-u">${u}</text><line x1="40" x2="${W - 40}" y1="${y + 28}" y2="${y + 28}" class="zw-reihe-l"/></g>`;
    s += titel(30, "DER REGELKREIS", "Ziel · Vergleich · Zwilling · Hebel — er schlägt vor, ein Mensch sagt Ja");
    s += titel(214, "DIE KETTE DER STUNDE", `vergangene Tage · ${esc(A.welt().kw)} · ${esc(A.welt().name)}`);
    s += titel(398, "DIE BEDINGUNGEN", "nächste 28 Tage · offene Fälle halten ein Glied fest");
    s += titel(542, "DAS NETZ", "17 Funktionen · 53 Abläufe als Wege von Funktion zu Funktion · Zahl im Punkt = Signale");

    // ===== A · Regelkreis =====
    const ya = Y.A;
    s += `<path class="zw-rk-linie" d="M${RKX.ziel + 26} ${ya} H${RKX.vergleich - 26}" marker-end="url(#zwPfeil)"/>`;
    s += `<path class="zw-rk-linie" d="M${RKX.vergleich + 26} ${ya} H${RKX.zwilling - 40}" marker-end="url(#zwPfeil)"/>`;
    s += `<path class="zw-rk-linie" d="M${RKX.zwilling + 40} ${ya} H${RKX.hebel - 26}" marker-end="url(#zwPfeil)"/>`;
    s += `<path class="zw-rk-linie zw-rk-ab${an("rk.hebel")}" d="M${RKX.hebel + 35} ${ya + 64} C${RKX.hebel + 35} ${ya + 100} ${RKX.hebel + 35} ${Y.B - 90} ${RKX.hebel + 35} ${Y.B - 34}" marker-end="url(#zwPfeil)"/><text class="zw-klein" x="${RKX.hebel + 44}" y="${ya + 110}">wirkt im Betrieb</text>`;
    s += `<path class="zw-rk-ist${an("rk.ist")}" d="M${GX[6]} ${Y.B - 24} V${ya - 40} Q${GX[6]} ${ya - 48} ${GX[6] - 8} ${ya - 48} H${RKX.vergleich + 8} Q${RKX.vergleich} ${ya - 48} ${RKX.vergleich} ${ya - 40} V${ya - 26}" marker-end="url(#zwPfeil)"/><text class="zw-klein" x="${GX[6] - 10}" y="${ya - 54}" text-anchor="end">Ist kommt zurück (Bilanz)</text>`;
    // Beobachter (bleu pointillé) et Störungen
    s += `<g class="zw-blau${an("rk.beobachter")}" data-k="rk.beobachter" tabindex="0" role="button" aria-label="Beobachter"><path d="M${GX[4]} ${Y.B - 28} C${GX[4] - 60} ${ya + 110} ${RKX.vergleich + 160} ${ya + 70} ${RKX.vergleich + 18} ${ya + 22}" marker-end="url(#zwPfeilBlau)"/><text x="${GX[4] - 170}" y="${ya + 112}" class="zw-blau-t">Beobachter · „geschätzt“</text></g>`;
    s += `<g class="zw-blau zw-stoer${an("rk.stoerung")}" data-k="rk.stoerung" tabindex="0" role="button" aria-label="Störungen"><rect x="${W - 228}" y="${ya - 22}" width="190" height="44" rx="10"/><text x="${W - 133}" y="${ya - 3}" text-anchor="middle" class="zw-blau-t">Störungen</text><text x="${W - 133}" y="${ya + 13}" text-anchor="middle" class="zw-klein">Krank · Panne · Nachweis läuft ab</text><path d="M${W - 133} ${ya + 24} C${W - 133} ${ya + 160} ${BX(3) + 40} ${Y.C - 130} ${BX(3) + 20} ${Y.C - 26}" marker-end="url(#zwPfeilBlau)"/></g>`;
    // Knoten
    const rkKnoten = (id, x, t, u, r = 22) => `<g class="zw-rk${an(id)}${puls.has(id) ? " puls" : ""}" data-k="${id}" tabindex="0" role="button" aria-label="${esc(t)}"><circle cx="${x}" cy="${ya}" r="${r}" class="zw-rk-k"/><text x="${x}" y="${ya + r + 18}" text-anchor="middle" class="zw-t">${t}</text><text x="${x}" y="${ya + r + 33}" text-anchor="middle" class="zw-klein">${u}</text></g>`;
    s += rkKnoten("rk.ziel", RKX.ziel, "Ziel", "Soll · 6 Quellen");
    s += rkKnoten("rk.vergleich", RKX.vergleich, "Vergleich", "Soll gegen Ist, je Glied");
    s += rkKnoten("rk.hebel", RKX.hebel, "Hebel", "1535 Zeilen · 10 Ketten · Stufe 1");
    // Zwilling + organes
    const zx = RKX.zwilling;
    s += `<g class="zw-zwilling${an("rk.zwilling")}${puls.has("rk.zwilling") ? " puls" : ""}" data-k="rk.zwilling" tabindex="0" role="button" aria-label="Der Zwilling"><circle cx="${zx}" cy="${ya}" r="54" class="zw-orbit"/><circle cx="${zx}" cy="${ya}" r="34" class="zw-kern"/><text x="${zx}" y="${ya + 5}" text-anchor="middle" class="zw-kern-t">Zwilling</text></g>`;
    ORGANE.forEach((o) => {
      const w = (o.w * Math.PI) / 180, ox = zx + Math.cos(w) * 54, oy = ya + Math.sin(w) * 54, lx = zx + Math.cos(w) * 76, ly = ya + Math.sin(w) * 72;
      s += `<g class="zw-organ${o.an ? "" : " nein"}${an(o.id)}${puls.has(o.id) ? " puls" : ""}" data-k="${o.id}" tabindex="0" role="button" aria-label="${esc(o.t)}"><circle cx="${r1(ox)}" cy="${r1(oy)}" r="7"/><text x="${r1(lx)}" y="${r1(ly + 4)}" text-anchor="${Math.cos(w) > 0.3 ? "start" : Math.cos(w) < -0.3 ? "end" : "middle"}" class="zw-klein">${o.t}</text></g>`;
    });

    // ===== B · Kette der Stunde =====
    const yb = Y.B;
    // Baustellen (Übungswelt) → Glied 1
    m.baustellen.forEach((b, i) => {
      const by = yb - 46 + i * 46, z = ov[b.id] || (b.luecke > 0 ? "zb" : "ok");
      s += `<path class="zw-bs-linie${an(b.id)}" d="M${132} ${by} C${190} ${by} ${200} ${yb} ${GX[0] - 26} ${yb}"/>`;
      s += `<g class="zw-bs z-${z}${an(b.id)}${puls.has(b.id) ? " puls" : ""}" data-k="${b.id}" tabindex="0" role="button" aria-label="${esc(b.name)}"><rect x="${70}" y="${by - 15}" width="62" height="30" rx="8"/><text x="${101}" y="${by + 5}" text-anchor="middle" class="zw-bs-t">Bst. ${b.id.slice(3)}</text></g>`;
    });
    // segments colorés par profil + pertes
    for (let i = 0; i < 6; i += 1) {
      const g1 = k.glieder[i], g2 = k.glieder[i + 1], x1 = GX[i] + 26, x2 = GX[i + 1] - 26;
      const gem = g2.gemessen, rot = gem && g2.nr === eng;
      s += `<line x1="${x1}" x2="${x2}" y1="${yb}" y2="${yb}" class="zw-kette${gem ? "" : " nm"}${rot ? " rot" : ""}${an("g" + g2.nr)}" style="--c:${farbe(g1.profil)}"/>`;
      const verl = gem ? (g2.verlust > 0 ? `−${A.zahl(g2.verlust)} Std.` : "kein Verlust") : "nicht gemessen";
      const k13 = rot ? `<text x="${(x1 + x2) / 2}" y="${yb - 34}" text-anchor="middle" class="zw-klein">zu prüfen (Korrektur 13)</text>` : "";
      s += `<text x="${(x1 + x2) / 2}" y="${yb - 14}" text-anchor="middle" class="zw-verlust${rot ? " rot" : gem && g2.verlust > 0 ? " warn" : ""}">${verl}</text>${k13}`;
    }
    k.glieder.forEach((g, i) => {
      const x = GX[i], z = ov["g" + g.nr] || zustandGlied(g, eng), lohn = g.profil === "lohn", id = "g" + g.nr;
      const form = z === "eng" ? `<rect x="${x - 22}" y="${yb - 22}" width="44" height="44" rx="6" class="zw-st"/>` : z === "zb" ? `<rect x="${x - 19}" y="${yb - 19}" width="38" height="38" rx="5" transform="rotate(45 ${x} ${yb})" class="zw-st"/>` : `<circle cx="${x}" cy="${yb}" r="22" class="zw-st"/>`;
      const zahl = g.gemessen ? `${A.zahl(g.stunden)} Std.` : "nicht gemessen";
      s += `<g class="zw-glied z-${z}${lohn ? " lohn" : ""}${an(id)}${puls.has(id) ? " puls" : ""}" ${lohn ? 'aria-disabled="true"' : `data-k="${id}" tabindex="0" role="button"`} aria-label="Glied ${g.nr} ${esc(g.label)}: ${zahl}" style="--c:${farbe(g.profil)}">
${form}<circle cx="${x}" cy="${yb}" r="11" class="zw-st-in"/><text x="${x}" y="${yb + 4}" text-anchor="middle" class="zw-st-nr">${g.nr}</text>
<text x="${x}" y="${yb + 44}" text-anchor="middle" class="zw-t">${esc(g.label)}</text><text x="${x}" y="${yb + 61}" text-anchor="middle" class="zw-zahl">${zahl}</text>
<text x="${x}" y="${yb + 77}" text-anchor="middle" class="zw-klein">${lohn ? "Lohn · grau, ohne Link" : esc(A.profile()[g.profil] || "")}</text></g>`;
    });

    // ===== C · Bedingungen =====
    const yc = Y.C;
    s += `<line x1="${BX(0)}" x2="${BX(7)}" y1="${yc}" y2="${yc}" class="zw-bed-linie"/>`;
    m.bed.forEach((b, i) => {
      const x = BX(i), z = ov["bed." + b.key] || zustandBed(b), id = "bed." + b.key, nr = BED_GLIED(b);
      // dépendance vers le Glied
      if (nr) s += `<path class="zw-dep${an(id)}" data-dep="${id}" style="--c:${farbe(b.profil)}" d="M${x} ${yc - 20} C${x} ${yc - 110} ${GX[nr - 1]} ${yb + 160} ${GX[nr - 1]} ${yb + 86}" marker-end="url(#zwPfeil)"/>`;
      else s += `<path class="zw-dep nm${an(id)}" data-dep="${id}" d="M${x} ${yc - 20} V${yc - 64}"/><text class="zw-klein zw-dep-t" x="${x}" y="${yc - 70}" text-anchor="middle">kein Glied zugeordnet</text>`;
      const wert = b.key === "system" ? "keine Regel" : `${b.offen} ${b.key === "kraftstoff" ? "Fälle" : b.offen === 1 ? "Fall" : "Fälle"}`;
      s += `<g class="zw-bed z-${z}${an(id)}${puls.has(id) ? " puls" : ""}" data-k="${id}" tabindex="0" role="button" aria-label="${esc(BNAME[b.key])}: ${wert}" style="--c:${farbe(b.profil)}"><circle cx="${x}" cy="${yc}" r="17" class="zw-st"/><circle cx="${x}" cy="${yc}" r="8" class="zw-st-in"/>
<text x="${x}" y="${yc + 36}" text-anchor="middle" class="zw-t">${BNAME[b.key]}</text><text x="${x}" y="${yc + 52}" text-anchor="middle" class="zw-zahl">${wert}</text></g>`;
    });

    // ===== D · Netz =====
    const yd = Y.D;
    // dépendances Glied/Bedingung → Funktionen de leur Abteilung
    const depFn = [];
    k.glieder.forEach((g, i) => m.fn.filter((f) => f.abteilung === g.profil).forEach((f) => depFn.push(["g" + g.nr, f.id, GX[i], yb + 86, g.profil])));
    m.bed.forEach((b, i) => m.fn.filter((f) => f.abteilung === b.profil).forEach((f) => depFn.push(["bed." + b.key, f.id, BX(i), yc + 60, b.profil])));
    depFn.forEach(([von, f, x, y, p]) => { const fx = FX(m.fIdx[f]); const da = licht && licht.has(von) && licht.has("fn." + f) ? " an" : licht ? " aus" : ""; s += `<path class="zw-dep zw-dep-fn${da}" style="--c:${farbe(p)}" d="M${x} ${y} C${x} ${y + 60} ${fx} ${yd - 140} ${fx} ${yd - 18}"/>`; });
    s += `<line x1="${FX(0) - 20}" x2="${FX(16) + 20}" y1="${yd}" y2="${yd}" class="zw-netz-linie"/>`;
    // Abläufe (53 trajets)
    m.abl.forEach((a) => {
      const id = "abl." + a.id, p = m.fAbt[a.seq[0]], lohn = ["abl.monatsabschluss_lohn", "abl.vorschuss"].includes(id);
      s += `<path class="zw-abl${lohn ? " lohn" : ""}${an(id)}${S.sel === id ? " gewaehlt" : ""}" data-k="${id}" data-abl="${a.id}" style="--c:${farbe(p)}" d="${ablaufPfad(a)}"><title>${esc(a.id.replace(/_/g, " "))}</title></path>`;
    });
    // dossiers en cours (Übungswelt) — points qui avancent sur leur Ablauf
    const DOSSIERS = [["wochenplan_bestaetigung", "ok"], ["ln_anforderung", "zb"], ["fahrgemeinschaft_ausfall", "zb"], ["problem_baustelle", "ok"], ["abwesenheit_ersatz", "eng"]];
    DOSSIERS.forEach(([aid, z], i) => {
      const a = m.abl.find((x) => x.id === aid); if (!a) return;
      const d = ablaufPfad(a), bew = ruhig() ? "" : `<animateMotion dur="${9 + i * 2}s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/>`;
      s += `<g class="zw-dossier z-${z}${an("abl." + aid)}" data-k="abl.${aid}">${ruhig() ? `<circle r="5.5" cx="${FX(m.fIdx[a.seq[0]])}" cy="${yd + 14}"/>` : `<circle r="5.5">${bew}</circle>`}</g>`;
    });
    // Funktionen
    FUNKTIONEN_REIHE.forEach((f, i) => {
      const x = FX(i), p = m.fAbt[f], id = "fn." + f, lohn = f === "personal_lohn", n = (m.sigJe[f] || []).length;
      s += `<g class="zw-fn${lohn ? " lohn" : ""}${p ? "" : " ohne"}${an(id)}${puls.has(id) ? " puls" : ""}" ${lohn ? 'aria-disabled="true"' : `data-k="${id}" tabindex="0" role="button"`} aria-label="Funktion ${esc(FNAME[f])}: ${n} Signale" data-signale="${n}" style="--c:${farbe(p)}">
<circle cx="${x}" cy="${yd}" r="14" class="zw-st"/><text x="${x}" y="${yd + 4}" text-anchor="middle" class="zw-fn-n">${n || ""}</text>
<text transform="translate(${x + 4} ${yd - 22}) rotate(-38)" class="zw-fn-t">${esc(FNAME[f])}${lohn ? " · ohne Link" : ""}</text></g>`;
    });
    const nOhne = (m.sigJe.ohne || []).length;
    s += `<g class="zw-fn ohne${an("sig.ohne")}" data-k="sig.ohne" tabindex="0" role="button" aria-label="${nOhne} Signale ohne Funktion" data-signale="${nOhne}"><circle cx="${FX(0) - 74}" cy="${yd}" r="14" class="zw-st"/><text x="${FX(0) - 74}" y="${yd + 4}" text-anchor="middle" class="zw-fn-n">${nOhne}</text><text x="${FX(0) - 74}" y="${yd + 34}" text-anchor="middle" class="zw-klein">ohne</text><text x="${FX(0) - 74}" y="${yd + 48}" text-anchor="middle" class="zw-klein">Funktion</text></g>`;
    s += `</svg>`;
    return s;
  }

  // ---------- Ligne du temps (Übungswelt, erfunden) ----------
  const ZEITEN = {
    nachmittag: { titel: "Montag 16:00 → 17:00", schritte: [
      { t: "16:00", text: "Schichtende auf Baustelle A: 12 Std. warten auf die Meldung „durchgeführt“.", licht: ["bs.A", "g4", "fn.einsatzleitung"], zustand: { "bs.A": "zb" } },
      { t: "16:06", text: "Die Meldung kommt. Die 12 Std. sind gedeckt.", licht: ["bs.A", "g4"], zustand: { "bs.A": "ok" } },
      { t: "16:14", text: "Signal „LN fehlt“ → Funktion LN-Ausgang. Der Ablauf „LN-Anforderung“ beginnt.", licht: ["g5", "fn.ln_ausgang", "abl.ln_anforderung", "fn.tank_ln"] },
      { t: "16:22", text: "Plan für morgen geändert: eine Fahrt fehlt. Die Bedingung „Fahrt“ hält Glied 2 fest.", licht: ["bed.fahrt", "g2", "abl.fahrgemeinschaft_ausfall", "fn.einsatzleitung", "fn.fuhrpark_uebergabe"] },
      { t: "16:35", text: "Ein Nachweis läuft in 30 Tagen ab → Person in Regel, Funktion Verwaltung.", licht: ["rk.stoerung", "bed.person_regel", "fn.verwaltung", "abl.nachweis_ablauf", "g2"] },
      { t: "16:41", text: "Engpass Glied 3: die Einsatzleitung bestätigt die Schichten von morgen.", licht: ["g3", "fn.einsatzleitung", "abl.wochenplan_bestaetigung", "prof.einsatzleiter"] },
      { t: "16:50", text: "Der Zwilling schlägt vor (Stufe 1). Nichts startet allein: es wartet auf ein Ja.", licht: ["rk.zwilling", "org.vorschlag", "rk.hebel"] },
      { t: "17:00", text: "Lauf des Zwillings: Vergleich Soll gegen Ist, die Lage ist neu.", licht: ["rk.vergleich", "rk.ziel", "g1", "g2", "g3", "g4", "g5"] },
    ] },
    montag: { titel: "Montag 05:40", schritte: [
      { t: "05:40", text: "Eine Krankmeldung auf Baustelle B. Die Wirkung ist sofort da: Schicht, LN, Fahrt, Bett.", licht: ["rk.stoerung", "bs.B", "bed.person_regel", "g2", "g3", "g5", "bed.fahrt", "bed.unterkunft"], zustand: { "bs.B": "eng" } },
      { t: "05:41", text: "Drei Ersatzleute werden vorgeschlagen. Bestätigte Schichten bleiben fest.", licht: ["rk.zwilling", "org.vorschlag", "abl.abwesenheit_ersatz", "fn.verwaltung"] },
      { t: "05:43", text: "Eine einzige Karte erreicht die Einsatzleitung.", licht: ["fn.einsatzleitung", "prof.einsatzleiter", "abl.abwesenheit_ersatz"] },
      { t: "05:44", text: "Alles zieht gleichzeitig nach: Plan, Fahrt, Unterkunft.", licht: ["g2", "bed.fahrt", "bed.unterkunft", "fn.fuhrpark_uebergabe", "fn.rechnung_unterkunft"] },
      { t: "05:52", text: "Die Einsatzleitung sagt Ja. Baustelle B ist wieder gedeckt.", licht: ["bs.B", "g2", "g3"], zustand: { "bs.B": "ok" } },
    ] },
  };

  window.PlanspielZwilling = { svg, bezug, modell, ZEITEN, ORGANE, FNAME, BNAME, BED_GLIED, ZTEXT, zustandGlied, zustandBed };
})();
