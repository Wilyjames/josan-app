// ============================================================
//  Planspiel 1215 · « Die Stadt des Zwillings » — le même modèle que zwilling.js, dessiné comme une ville vue d'en haut.
//  Ordre de profondeur = l'ordre du code : Regelkreis (place du Zwilling) → Kette der Stunde (chemin de fer, 7 gares)
//  → Bedingungen (rue de la Versorgung, 8 bâtiments) → Netz (quartier des 17 Funktionen, 53 Abläufe en traînées).
//  Remplace PlanspielZwilling.svg. Aucune donnée calculée ici.
// ============================================================
(() => {
  const Z = window.PlanspielZwilling, A = window.PlanspielAdapter;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const r1 = (v) => Math.round(v * 10) / 10;
  const ruhig = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SX = 21, KX = 8, SY = 17, ZH = 11, OX = 34, OY = 128;
  const W = 1560, H = 812;
  const pt = (x, y, z = 0) => [OX + x * SX + y * KX, OY + y * SY - z * ZH];
  const P = (pts) => pts.map((p) => p.map(r1).join(",")).join(" ");
  const pfad = (pts, z = 0) => "M" + pts.map((p) => pt(p[0], p[1], z).map(r1).join(" ")).join(" L");
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- primitives ----------
  function block(x, y, w, d, h, cls = "", fenster = true) {
    const ft = [pt(x, y, h), pt(x + w, y, h), pt(x + w, y + d, h), pt(x, y + d, h)];
    const fv = [pt(x, y + d, h), pt(x + w, y + d, h), pt(x + w, y + d, 0), pt(x, y + d, 0)];
    const fs = [pt(x, y, h), pt(x, y + d, h), pt(x, y + d, 0), pt(x, y, 0)];
    let fen = "";
    if (fenster && h >= 1.3) for (let z = 0.45; z < h - 0.35; z += 0.62) for (let t = 0.22; t < w - 0.2; t += 0.46) {
      if (rnd() < 0.4) continue; const [a, b] = pt(x + t, y + d, z + 0.3);
      fen += `<rect class="fe" x="${r1(a)}" y="${r1(b)}" width="5" height="3.2"/>`;
    }
    return `<g class="bl ${cls}"><polygon class="fl" points="${P(fs)}"/><polygon class="fv" points="${P(fv)}"/><polygon class="ft" points="${P(ft)}"/>${fen}</g>`;
  }
  const platte = (x, y, w, d, cls) => `<polygon class="platte ${cls}" points="${P([pt(x, y), pt(x + w, y), pt(x + w, y + d), pt(x, y + d)])}"/>`;
  const figur = (x, y, cls = "") => { const [px, py] = pt(x, y); return `<g class="figur ${cls}"><circle cx="${r1(px)}" cy="${r1(py - 11)}" r="2.4"/><rect x="${r1(px - 2.2)}" y="${r1(py - 8.5)}" width="4.4" height="8.5" rx="2"/></g>`; };
  const baum = (x, y) => { const [px, py] = pt(x, y); return `<g class="baum"><ellipse cx="${r1(px)}" cy="${r1(py)}" rx="5" ry="2.2"/><path d="M${r1(px - 5)} ${r1(py - 1)} L${r1(px)} ${r1(py - 15)} L${r1(px + 5)} ${r1(py - 1)} Z"/></g>`; };
  const kran = (x, y, h = 5.2) => { const f = pt(x, y), t = pt(x, y, h), a1 = pt(x - 2.1, y, h), a2 = pt(x + 0.9, y, h), h0 = pt(x - 1.6, y, h), hk = pt(x - 1.6, y, h - 2.2);
    return `<g class="kran"><line x1="${r1(f[0])}" y1="${r1(f[1])}" x2="${r1(t[0])}" y2="${r1(t[1])}"/><line x1="${r1(a1[0])}" y1="${r1(a1[1])}" x2="${r1(a2[0])}" y2="${r1(a2[1])}"/><line class="seil" x1="${r1(h0[0])}" y1="${r1(h0[1])}" x2="${r1(hk[0])}" y2="${r1(hk[1])}"/></g>`; };
  const gleis = (pts, cls = "", farbe = "") => { const d = pfad(pts); return `<g class="gl ${cls}"${farbe ? ` style="--c:${farbe}"` : ""}><path class="g-schotter" d="${d}"/><path class="g-schwelle" d="${d}"/><path class="g-schiene" d="${d}"/></g>`; };
  // anneau d'état posé au sol (forme = convention de l'app : rond gedeckt, losange zu bestätigen, carré Engpass, pointillé nicht gemessen)
  function ring(x, y, z, r = 1.7) {
    const k = z === "zb" ? [pt(x - r, y), pt(x, y - r * 0.62), pt(x + r, y), pt(x, y + r * 0.62)] : z === "eng" ? [pt(x - r, y - r * 0.55), pt(x + r, y - r * 0.55), pt(x + r, y + r * 0.55), pt(x - r, y + r * 0.55)] : null;
    if (k) return `<polygon class="ring z-${z}" points="${P(k)}"/>`;
    const [cx, cy] = pt(x, y); return `<ellipse class="ring z-${z}" cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(r * SX + 4)}" ry="${r1(r * SY * 0.62)}"/>`;
  }
  const lab = (x, y, z, t, cls = "", anchor = "middle") => { const [px, py] = pt(x, y, z); return `<text class="lab ${cls}" x="${r1(px)}" y="${r1(py)}" text-anchor="${anchor}">${t}</text>`; };
  const marke = (x, y, z, t, farbe, cls = "") => { const [px, py] = pt(x, y, z); return `<g class="marke ${cls}" style="--c:${farbe}"><circle cx="${r1(px)}" cy="${r1(py)}" r="10"/><text x="${r1(px)}" y="${r1(py + 4)}" text-anchor="middle">${t}</text></g>`; };

  // ---------- bâtiments par sorte ----------
  const BAU = {
    halle: (x, y) => block(x - 1.2, y - 2.1, 2.4, 1.2, 2.1) + block(x - 1.35, y - 2.25, 2.7, 1.5, 0.35, "dach", false),
    bank: (x, y) => block(x - 1.2, y - 2.1, 2.4, 1.2, 2) + block(x - 1.3, y - 2.2, 2.6, 1.4, 0.3, "dach", false) + [0, 1, 2].map((i) => block(x - 0.95 + i * 0.8, y - 0.85, 0.2, 0.2, 1.7, "saeule", false)).join(""),
    amt: (x, y) => block(x - 1.4, y - 1, 2.8, 1.6, 2.2) + block(x - 0.4, y - 0.6, 0.8, 0.8, 3.2, "dach"),
    pruef: (x, y) => block(x - 1.3, y - 1, 2.6, 1.6, 1.8) + block(x - 0.3, y - 0.5, 0.6, 0.6, 3.6, "akz", false),
    depot: (x, y) => block(x - 1.6, y - 1.1, 3.2, 1.6, 1.3) + [0, 1, 2].map((i) => block(x - 1.4 + i * 1.05, y + 0.85, 0.8, 0.45, 0.45, "auto", false)).join(""),
    bus: (x, y) => block(x - 1.9, y - 0.4, 1.7, 0.7, 0.9, "auto", false) + block(x + 0.2, y - 0.4, 1.7, 0.7, 0.9, "auto", false) + block(x - 2.1, y - 1.3, 4.2, 0.25, 1.5, "dach", false),
    hotel: (x, y) => block(x - 1.1, y - 1.1, 2.2, 1.5, 3.6) + block(x - 1.25, y - 1.25, 2.5, 1.8, 0.45, "dach", false),
    lager: (x, y) => block(x - 1.6, y - 1.1, 2.9, 1.7, 1.5) + block(x + 1.5, y - 0.6, 0.7, 0.7, 0.7, "auto", false) + block(x + 1.5, y + 0.3, 0.7, 0.5, 0.45, "auto", false),
    tank: (x, y) => block(x - 1.4, y - 0.9, 2.8, 1.5, 0.3, "dach", false) + block(x - 1.2, y - 0.7, 0.3, 0.3, 1.3, "saeule", false) + block(x + 0.9, y - 0.7, 0.3, 0.3, 1.3, "saeule", false) + block(x - 0.4, y - 0.4, 0.8, 0.6, 0.9, "auto", false),
    server: (x, y) => block(x - 1, y - 0.9, 2, 1.4, 2.6, "glas") + block(x - 1.1, y - 1, 2.2, 1.6, 0.3, "dach", false),
    buero: (x, y, h) => block(x - 0.8, y - 0.7, 1.6, 1.2, h) + block(x - 0.9, y - 0.8, 1.8, 1.4, 0.25, "dach", false),
  };
  const BED_FORM = { person_regel: "amt", einweisung: "pruef", fahrzeug: "depot", fahrt: "bus", unterkunft: "hotel", material: "lager", kraftstoff: "tank", system: "server" };
  const BED_HOEHE = { amt: 3.4, pruef: 3.8, depot: 1.5, bus: 1.7, hotel: 4.1, lager: 1.7, tank: 1.5, server: 3 };
  const FUNKTIONEN_REIHE = ["verwaltung", "steuer", "bilanz_eingang", "buchhaltung", "projekt_altlasten_steuer", "rechnungswesen", "ausschreibung_qm", "qm", "sicherung", "einsatzleitung", "fuhrpark_uebergabe", "lager_fuhrpark", "material_logistik", "rechnung_unterkunft", "tank_ln", "ln_ausgang", "personal_lohn"];

  // ---------- géométrie ----------
  const Y = { A: 3.6, B: 12, C: 20.6, D: 29.2 };
  const GXW = [8, 15.5, 23, 30.5, 38, 45.5, 53];
  const BXW = (i) => 7.5 + i * 6.6;
  const FXW = (i) => 3.2 + i * 3.1;
  const RK = { ziel: 9, vergleich: 18, zwilling: 28, hebel: 39 };
  const farbe = (p) => (p ? `var(--abt-${p})` : "var(--zw-ohne)");

  function svg(S) {
    const m = Z.modell(), k = m.k, eng = k.engpass;
    const licht = S.sel ? Z.bezug(S.sel) : S.zeit ? new Set(S.zeit.licht) : null;
    const an = (id) => (licht ? (licht.has(id) ? " an" : " aus") : "");
    const puls = new Set(S.zeit ? S.zeit.licht : S.sel ? [S.sel] : []);
    const ov = (S.zeit && S.zeit.zustand) || {};
    const pu = (id) => (puls.has(id) ? " puls" : "");
    const abh = S.ansicht === "abh";
    const fIdx = Object.fromEntries(FUNKTIONEN_REIHE.map((f, i) => [f, i]));
    seed = 11;
    const boden = [], wege = [], bauten = [], luft = [], texte = [];

    // ===== sols (quartiers) =====
    boden.push(platte(0.4, 0.3, 54.5, 7.6, "pl-rk"), platte(-1.2, 8.6, 57.6, 6.6, "pl-kette"), platte(2.4, 16.6, 54.4, 6.6, "pl-bed"), platte(0, 24.4, 56, 7.6, "pl-netz"));
    const reihe = (x, y, t, u) => { const [px, py] = pt(x, y); return `<g class="reihe"><text class="reihe-t" x="${r1(px)}" y="${r1(py)}">${t}</text><text class="reihe-u" x="${r1(px)}" y="${r1(py + 15)}">${u}</text></g>`; };
    texte.push(reihe(0.8, 0.1, "DER REGELKREIS", "der Zwilling schlägt vor, ein Mensch sagt Ja"), reihe(-1.2, 8.4, "DIE KETTE DER STUNDE", `vergangene Tage · ${esc(A.welt().kw)} · ${esc(A.welt().name)}`), reihe(2.4, 16.4, "DIE BEDINGUNGEN", "nächste 28 Tage · offene Fälle halten ein Glied fest"), reihe(0, 24.2, "DAS NETZ", "17 Funktionen · 53 Abläufe · Höhe und Zahl = Signale"));
    [[1.5, 6.6], [52.5, 1.2], [3.5, 15], [55.5, 14.6], [4, 22.6], [55.6, 22.4], [1, 31.2], [55, 31.4], [47.5, 1.4], [24.6, 6.8]].forEach(([x, y]) => bauten.push({ y, h: baum(x, y) }));

    // ===== A · Regelkreis =====
    const ya = Y.A, weg = ya + 1.6;
    wege.push(`<path class="rk-weg" d="${pfad([[RK.ziel, weg], [RK.hebel + 1.2, weg]])}"/>`);
    [[RK.ziel, RK.vergleich], [RK.vergleich, RK.zwilling], [RK.zwilling, RK.hebel]].forEach(([a, b]) => { const [px, py] = pt((a + b) / 2, weg); wege.push(`<path class="rk-pfeil" d="M${r1(px - 6)} ${r1(py - 5)} L${r1(px + 4)} ${r1(py)} L${r1(px - 6)} ${r1(py + 5)}"/>`); });
    // Ist zurück (Bilanz → Vergleich) et Hebel → Betrieb
    wege.push(`<path class="rk-ist${an("rk.ist")}" d="${pfad([[GXW[6], Y.B - 2.6], [GXW[6], 7.3], [RK.vergleich, 7.3], [RK.vergleich, weg + 0.6]])}"/>`);
    texte.push(lab(GXW[6] - 0.4, 7.0, 0, "Ist kommt zurück (Bilanz)", "klein", "end"));
    wege.push(`<path class="rk-ist hebel${an("rk.hebel")}" d="${pfad([[RK.hebel + 1.2, weg], [RK.hebel + 1.2, 6.2], [41.8, 6.2], [41.8, Y.B - 0.9]])}"/>`);
    texte.push(lab(42.2, 8.2, 0, "wirkt im Betrieb", "klein", "start"));
    const rkBau = (id, x, form, t, u) => {
      bauten.push({ y: ya, h: `<g class="rk-bau${an(id)}${pu(id)}" data-k="${id}" tabindex="0" role="button" aria-label="${esc(t)}">${ring(x, ya + 0.1, "gold", 1.5)}${form}</g>` });
      texte.push(`<g class="${an(id).trim()}" data-k="${id}">${lab(x, ya + 1.25, 0, t, "t")}${lab(x, ya + 2.05, 0, u, "klein")}</g>`);
    };
    rkBau("rk.ziel", RK.ziel, block(RK.ziel - 0.25, ya - 0.5, 0.18, 0.18, 3.2, "mast", false) + `<polygon class="fahne" points="${P([pt(RK.ziel - 0.1, ya - 0.45, 3.2), pt(RK.ziel + 1.3, ya - 0.45, 2.85), pt(RK.ziel - 0.1, ya - 0.45, 2.5)])}"/>` + block(RK.ziel - 0.9, ya - 0.7, 1.8, 1, 0.4, "gold", false), "Ziel", "Soll · 6 Quellen");
    rkBau("rk.vergleich", RK.vergleich, block(RK.vergleich - 1.1, ya - 0.8, 2.2, 1.2, 1.9, "gold") + block(RK.vergleich - 0.3, ya - 0.5, 0.6, 0.6, 2.9, "gold", false), "Vergleich", "Soll gegen Ist, je Glied");
    rkBau("rk.hebel", RK.hebel, block(RK.hebel - 1.2, ya - 0.8, 2.4, 1.3, 1.7, "gold") + block(RK.hebel - 0.9, ya - 0.6, 1.8, 0.9, 2.9, "glas") + block(RK.hebel - 1.05, ya - 0.7, 2.1, 1.1, 3.1, "dach", false), "Hebel", "1535 Zeilen · 10 Ketten · Stufe 1");
    // Tour du Zwilling + 7 organes
    const zx = RK.zwilling;
    bauten.push({ y: ya + 0.01, h: `<g class="turm${an("rk.zwilling")}${pu("rk.zwilling")}" data-k="rk.zwilling" tabindex="0" role="button" aria-label="Der Zwilling">${ring(zx, ya + 0.1, "gold", 3.3)}${block(zx - 1.4, ya - 1, 2.8, 1.8, 1.4, "sockel")}${block(zx - 0.95, ya - 0.7, 1.9, 1.2, 6.2, "glas")}${block(zx - 1.1, ya - 0.8, 2.2, 1.4, 6.5, "krone", false)}${block(zx - 0.25, ya - 0.3, 0.5, 0.5, 7.6, "krone", false)}</g>` });
    texte.push(`<g class="${an("rk.zwilling").trim()}" data-k="rk.zwilling">${lab(zx, ya + 1.25, 0, "Der Zwilling", "t gold")}</g>`);
    Z.ORGANE.forEach((o, i) => {
      const w = (o.w * Math.PI) / 180, ox = zx + Math.cos(w) * 3.4, oy = ya + 0.1 + Math.sin(w) * 1.9;
      bauten.push({ y: oy, h: `<g class="organ${o.an ? "" : " nein"}${an(o.id)}${pu(o.id)}" data-k="${o.id}" tabindex="0" role="button" aria-label="${esc(o.t)}">${block(ox - 0.35, oy - 0.3, 0.7, 0.6, o.an ? 0.8 : 0.5, o.an ? "gold" : "leer", false)}</g>` });
      const [lx, ly] = pt(ox, oy, 1.4); texte.push(`<text class="lab klein org${an(o.id)}" data-k="${o.id}" x="${r1(lx)}" y="${r1(ly)}" text-anchor="middle">${o.t}</text>`);
    });
    // Störungen : nuage bleu pointillé qui touche les Bedingungen
    { const [cx, cy] = pt(49.5, 2.4, 5.4); const [tx, ty] = pt(BXW(3), Y.C - 1.4, 2);
      luft.push(`<g class="blau stoer${an("rk.stoerung")}${pu("rk.stoerung")}" data-k="rk.stoerung" tabindex="0" role="button" aria-label="Störungen"><path class="wolke" d="M${r1(cx - 52)} ${r1(cy + 12)} q-4 -20 18 -20 q6 -16 26 -10 q14 -12 30 2 q20 -2 20 16 q6 12 -8 14 h-82 q-10 0 -4 -2z"/><text x="${r1(cx)}" y="${r1(cy + 2)}" text-anchor="middle" class="blau-t">Störungen</text><text x="${r1(cx)}" y="${r1(cy + 34)}" text-anchor="middle" class="lab klein">Krank · Panne · Nachweis läuft ab</text><path class="blitz" d="M${r1(cx - 10)} ${r1(cy + 40)} C${r1(cx - 40)} ${r1(cy + 140)} ${r1(tx + 60)} ${r1(ty - 120)} ${r1(tx)} ${r1(ty)}" marker-end="url(#stPfeilBlau)"/></g>`); }
    // Beobachter : arc bleu en l'air, Glied 5 → Vergleich
    { const [x1, y1] = pt(GXW[4], Y.B - 1.4, 3.5), [x2, y2] = pt(RK.vergleich + 0.8, ya, 3.4);
      luft.push(`<g class="blau${an("rk.beobachter")}${pu("rk.beobachter")}" data-k="rk.beobachter" tabindex="0" role="button" aria-label="Beobachter"><path d="M${r1(x1)} ${r1(y1)} Q${r1((x1 + x2) / 2)} ${r1(Math.min(y1, y2) - 70)} ${r1(x2)} ${r1(y2)}" marker-end="url(#stPfeilBlau)"/><text x="${r1((x1 + x2) / 2 + 40)}" y="${r1(Math.min(y1, y2) - 28)}" class="blau-t">Beobachter · „geschätzt“</text></g>`); }

    // ===== B · Kette der Stunde (chemin de fer) =====
    const yb = Y.B;
    m.baustellen.forEach((b, i) => {
      const by = 9.6 + i * 2.2, z = ov[b.id] || (b.luecke > 0 ? "zb" : "ok");
      wege.push(gleis([[2.8, by + 0.4], [4.6, by + 0.4], [GXW[0] - 2.4, yb]], "gl-bau"));
      bauten.push({ y: by, h: `<g class="baustelle${an(b.id)}${pu(b.id)}" data-k="${b.id}" tabindex="0" role="button" aria-label="${esc(b.name)}">${ring(1.6, by + 0.3, z, 1.5)}${block(0.4, by - 0.3, 2.4, 1.3, 0.2, "grube", false)}${block(0.8, by - 0.1, 1, 0.8, 1 + i * 0.45, "roh", false)}${kran(2.2, by + 0.3, 4.6 + i * 0.3)}${figur(2.6, by + 1)}${figur(0.6, by + 1.1, i === 1 ? "sakra" : "")}</g>` });
      texte.push(`<g class="${an(b.id).trim()}" data-k="${b.id}">${lab(-0.4, by + 0.6, 0, `Bst. ${b.id.slice(3)}`, "t", "end")}</g>`);
    });
    // voie principale, segments colorés
    for (let i = 0; i < 6; i += 1) {
      const g1 = k.glieder[i], g2 = k.glieder[i + 1], gem = g2.gemessen, rot = gem && g2.nr === eng;
      wege.push(gleis([[GXW[i], yb], [GXW[i + 1], yb]], `gl-haupt${gem ? "" : " nm"}${rot ? " rot" : ""}${an("g" + g2.nr)}`, farbe(g1.profil)));
      const mx = (GXW[i] + GXW[i + 1]) / 2, verl = gem ? (g2.verlust > 0 ? `−${A.zahl(g2.verlust)} Std.` : "kein Verlust") : "nicht gemessen";
      texte.push(lab(mx, yb + 1.35, 0, verl, `verlust${rot ? " rot" : gem && g2.verlust > 0 ? " warn" : ""}`));
      if (rot) texte.push(lab(mx, yb + 2.15, 0, "zu prüfen (Korrektur 13)", "klein"));
    }
    // trains (les heures qui avancent) sur les segments mesurés
    if (!ruhig()) for (let i = 0; i < 5; i += 1) {
      const g = k.glieder[i], [x0, y0] = pt(GXW[i] + 1.4, yb), [x1] = pt(GXW[i + 1] - 1.9, yb);
      luft.push(`<g class="zug" style="--c:${farbe(g.profil)}"><g>${block(GXW[i] + 1.4 - 0.05, yb - 0.32, 1.5, 0.64, 0.75, "wagen", false)}${block(GXW[i] + 1.4 + 1.55, yb - 0.32, 1.1, 0.64, 0.75, "wagen", false)}<animateTransform attributeName="transform" type="translate" values="0 0;${r1(x1 - x0 - 2.6 * SX)} 0;0 0" dur="${7 + i * 1.3}s" repeatCount="indefinite"/></g></g>`);
    }
    // gares
    k.glieder.forEach((g, i) => {
      const x = GXW[i], z = ov["g" + g.nr] || Z.zustandGlied(g, eng), lohn = g.profil === "lohn", id = "g" + g.nr;
      const zahl = g.gemessen ? `${A.zahl(g.stunden)} Std.` : "nicht gemessen";
      bauten.push({ y: yb - 1, h: `<g class="gare z-${z}${lohn ? " lohn" : ""}${an(id)}${pu(id)}" ${lohn ? 'aria-disabled="true"' : `data-k="${id}" tabindex="0" role="button"`} aria-label="Glied ${g.nr} ${esc(g.label)}: ${zahl}" style="--c:${farbe(g.profil)}">${ring(x, yb, z, 2.3)}${block(x - 1.7, yb + 0.45, 3.4, 0.6, 0.2, "bahnsteig", false)}${lohn ? BAU.bank(x, yb) : BAU.halle(x, yb)}${marke(x, yb - 1.6, 3.4, g.nr, farbe(g.profil), "nr")}</g>` });
      texte.push(`<g class="${an(id).trim()}${lohn ? " lohn" : ""}" ${lohn ? "" : `data-k="${id}"`}>${lab(x, yb + 2.6, 0, esc(g.label), "t")}${lab(x, yb + 3.45, 0, zahl, "zahl")}${lab(x, yb + 4.2, 0, lohn ? "Lohn · grau, ohne Link" : esc(A.profile()[g.profil] || ""), "klein")}</g>`);
    });

    // ===== C · Bedingungen =====
    const yc = Y.C;
    wege.push(`<path class="strasse" d="${pfad([[BXW(0) - 3, yc + 1.4], [BXW(7) + 2.5, yc + 1.4]])}"/>`);
    m.bed.forEach((b, i) => {
      const x = BXW(i), z = ov["bed." + b.key] || Z.zustandBed(b), id = "bed." + b.key, nr = Z.BED_GLIED(b), form = BED_FORM[b.key];
      // dépendance → gare : arc en l'air (Abhängigkeiten) ; au sol en pointillé (Netz)
      const [x1, y1] = pt(x, yc - 0.6, BED_HOEHE[form] + 0.4);
      if (nr) { const [x2, y2] = pt(GXW[nr - 1], yb + 0.2, 3.2); luft.push(`<path class="dep${an(id)}" style="--c:${farbe(b.profil)}" d="M${r1(x1)} ${r1(y1)} Q${r1((x1 + x2) / 2)} ${r1(Math.min(y1, y2) - 40)} ${r1(x2)} ${r1(y2)}" marker-end="url(#stPfeil)"/>`); }
      else luft.push(`<path class="dep nm${an(id)}" d="M${r1(x1)} ${r1(y1)} v-34"/><text class="lab klein dep-t${an(id)}" x="${r1(x1)}" y="${r1(y1 - 40)}" text-anchor="middle">kein Glied zugeordnet</text>`);
      bauten.push({ y: yc - 1, h: `<g class="bed z-${z}${an(id)}${pu(id)}" data-k="${id}" tabindex="0" role="button" aria-label="${esc(Z.BNAME[b.key])}" style="--c:${farbe(b.profil)}">${ring(x, yc, z, 2.2)}${BAU[form](x, yc)}</g>` });
      const wert = b.key === "system" ? "keine Regel" : `${b.offen} ${b.offen === 1 ? "Fall" : "Fälle"}`;
      texte.push(`<g class="${an(id).trim()}" data-k="${id}">${lab(x, yc + 2.2, 0, Z.BNAME[b.key], "t")}${lab(x, yc + 3.05, 0, wert, "zahl")}</g>`);
    });

    // ===== D · Netz =====
    const yd = Y.D, strasse = yd - 1.6;
    wege.push(`<path class="strasse" d="${pfad([[0, strasse], [55, strasse]])}"/>`);
    // dépendances Glied / Bedingung → Funktionen de la même Abteilung (en l'air)
    const depFn = [];
    k.glieder.forEach((g, i) => m.fn.filter((f) => f.abteilung === g.profil).forEach((f) => depFn.push(["g" + g.nr, f.id, GXW[i], yb + 0.4, 2.4, g.profil])));
    m.bed.forEach((b, i) => m.fn.filter((f) => f.abteilung === b.profil).forEach((f) => depFn.push(["bed." + b.key, f.id, BXW(i), yc + 0.4, 1.4, b.profil])));
    depFn.forEach(([von, f, x, y, z, p]) => {
      const [x1, y1] = pt(x, y, z), [x2, y2] = pt(FXW(fIdx[f]), yd - 0.4, 2.2);
      const da = licht ? (licht.has(von) && licht.has("fn." + f) ? " an" : " aus") : "";
      luft.push(`<path class="dep dep-fn${da}" style="--c:${farbe(p)}" d="M${r1(x1)} ${r1(y1)} Q${r1((x1 + x2) / 2)} ${r1(Math.min(y1, y2) - 30)} ${r1(x2)} ${r1(y2)}"/>`);
    });
    // Abläufe : traînées lumineuses dans la rue derrière les immeubles
    const ablD = (a) => {
      if (a.seq.length === 1) { const x = FXW(fIdx[a.seq[0]]); return pfad([[x - 0.5, strasse], [x - 0.6, strasse - 1.1 - (a.i % 3) * 0.3], [x + 0.6, strasse - 1.1 - (a.i % 3) * 0.3], [x + 0.5, strasse]]); }
      let d = "";
      for (let i = 1; i < a.seq.length; i += 1) {
        const xa = FXW(fIdx[a.seq[i - 1]]), xb = FXW(fIdx[a.seq[i]]), b = Math.min(4.2, 0.7 + Math.abs(xb - xa) * 0.09 + (a.i % 6) * 0.22);
        const [p0, p1] = [pt(xa, strasse), pt(xb, strasse)], [c0, c1] = [pt(xa, strasse - b * 1.25), pt(xb, strasse - b * 1.25)];
        d += `${i === 1 ? `M${r1(p0[0])} ${r1(p0[1])}` : ""} C${r1(c0[0])} ${r1(c0[1])} ${r1(c1[0])} ${r1(c1[1])} ${r1(p1[0])} ${r1(p1[1])} `;
      }
      return d.trim();
    };
    m.abl.forEach((a) => {
      const id = "abl." + a.id, lohn = ["abl.monatsabschluss_lohn", "abl.vorschuss"].includes(id);
      wege.push(`<path class="abl${lohn ? " lohn" : ""}${an(id)}${S.sel === id ? " gewaehlt" : ""}" data-k="${id}" data-abl="${a.id}" style="--c:${farbe(m.fAbt[a.seq[0]])}" d="${ablD(a)}"><title>${esc(a.id.replace(/_/g, " "))}</title></path>`);
    });
    [["wochenplan_bestaetigung", "ok"], ["ln_anforderung", "zb"], ["fahrgemeinschaft_ausfall", "zb"], ["problem_baustelle", "ok"], ["abwesenheit_ersatz", "eng"]].forEach(([aid, z], i) => {
      const a = m.abl.find((x) => x.id === aid); if (!a) return; const d = ablD(a);
      luft.push(`<g class="dossier z-${z}${an("abl." + aid)}" data-k="abl.${aid}">${ruhig() ? `<circle r="5" cx="${r1(pt(FXW(fIdx[a.seq[0]]), strasse)[0])}" cy="${r1(pt(FXW(fIdx[a.seq[0]]), strasse)[1])}"/>` : `<circle r="5"><animateMotion dur="${9 + i * 2}s" repeatCount="indefinite" path="${d}"/></circle>`}</g>`);
    });
    // immeubles des Funktionen
    FUNKTIONEN_REIHE.forEach((f, i) => {
      const x = FXW(i), p = m.fAbt[f], id = "fn." + f, lohn = f === "personal_lohn", n = (m.sigJe[f] || []).length, h = 1.4 + n * 0.32;
      bauten.push({ y: yd - 0.5, h: `<g class="fn${lohn ? " lohn" : ""}${p ? "" : " ohne"}${an(id)}${pu(id)}" ${lohn ? 'aria-disabled="true"' : `data-k="${id}" tabindex="0" role="button"`} aria-label="Funktion ${esc(Z.FNAME[f])}: ${n} Signale" data-signale="${n}" style="--c:${farbe(p)}">${ring(x, yd, "fn", 1.15)}${BAU.buero(x, yd, h)}${n ? marke(x, yd - 0.4, h + 1.3, n, farbe(p), "sig") : ""}</g>` });
      const [lx, ly] = pt(x + 0.1, yd + 1.1);
      texte.push(`<text class="lab fn-t${an(id)}${lohn ? " lohn" : ""}" ${lohn ? "" : `data-k="${id}"`} transform="translate(${r1(lx)} ${r1(ly)}) rotate(28)">${esc(Z.FNAME[f])}${lohn ? " · ohne Link" : ""}</text>`);
    });
    const nOhne = (m.sigJe.ohne || []).length;
    bauten.push({ y: yd - 3, h: `<g class="fn ohne${an("sig.ohne")}" data-k="sig.ohne" tabindex="0" role="button" aria-label="${nOhne} Signale ohne Funktion" data-signale="${nOhne}">${block(-0.9, yd - 3.6, 0.2, 0.2, 3.2, "mast", false)}${marke(-0.8, yd - 3.5, 4.4, nOhne, "var(--zw-ohne)", "sig")}</g>` });
    texte.push(`<g class="${an("sig.ohne").trim()}" data-k="sig.ohne">${lab(-0.8, yd - 2.5, 0, "Signale ohne", "klein")}${lab(-0.8, yd - 1.8, 0, "Funktion", "klein")}</g>`);

    bauten.sort((a, b) => a.y - b.y);
    return `<svg class="st-svg${abh ? " st-abh" : " st-netz"}${licht ? " st-fokus" : ""}" viewBox="0 0 ${W} ${H}" font-size="12" role="img" aria-label="Die Stadt des Zwillings: hinten der Regelkreis mit dem Turm des Zwillings, davor die Bahnlinie der Kette der Stunde mit 7 Bahnhöfen und 3 Baustellen, die Straße der 8 Bedingungen und das Viertel der 17 Funktionen mit 53 Abläufen. Ein Klick zeigt alles, was dazugehört.">
<defs>
 <radialGradient id="stHimmel" cx="45%" cy="0%" r="95%"><stop offset="0" class="st-h0"/><stop offset=".55" class="st-h1"/><stop offset="1" class="st-h2"/></radialGradient>
 <marker id="stPfeil" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="st-pfeil"/></marker>
 <marker id="stPfeilBlau" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="st-pfeil-blau"/></marker>
</defs>
<rect class="st-grund" width="${W}" height="${H}" rx="22" fill="url(#stHimmel)"/>
${boden.join("")}${wege.join("")}${bauten.map((b) => b.h).join("")}${luft.join("")}${texte.join("")}</svg>`;
  }

  Z.svg = svg;
})();
