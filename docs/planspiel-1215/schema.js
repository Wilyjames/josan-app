// ============================================================
//  Planspiel 1215 · PlanspielSchema — LE schéma : un seul graphe, trois plans (A Stunde, B Organisation, C Dinge),
//  le Regelkreis au-dessus, les Abläufe et le Netz en dessous. Nœuds et liens construits depuis PlanspielAdapter.
//  Un clic allume un nœud et tous ses liens ; le lundi matin et « Und wenn » se jouent sur ce même dessin.
// ============================================================
window.PlanspielSchemaBau = (A) => {
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = A.profile();
  const pn = (p) => P[p] || { sakra: "Sakra vor Ort" }[p] || p;
  const N = {}, E = [];
  const knoten = (id, o) => (N[id] = { id, ...o });
  const kante = (von, nach, o = {}) => E.push({ von, nach, ...o });

  // — Regelkreis (oben) —
  const RY = 78;
  knoten("r.ziel", { x: 170, y: RY, w: 190, h: 64, art: "kreis", t: "Ziel", s: "aus Fristen und LV", woher: "planA.kreis", ebene: "regel" });
  knoten("r.sum", { x: 400, y: RY, r: 30, art: "sum", t: "Σ", s: "Ziel gegen Ist", woher: "planA.kreis", ebene: "regel" });
  knoten("r.steu", { x: 640, y: RY, w: 210, h: 64, art: "kreis", t: "Steuerung", s: "der Zwilling · alle 15 Min.", woher: "planA.kreis", ebene: "regel", gold: true });
  knoten("r.hebel", { x: 900, y: RY, w: 210, h: 64, art: "kreis", t: "Hebel", s: `${A.zaehler().katalog.ist} Katalog-Einträge`, woher: "katalog", ebene: "regel" });
  knoten("r.vor", { x: 1160, y: RY, w: 210, h: 64, art: "kreis", t: "Schon angestoßen", s: "Autopiloten · Netz", woher: "planA.vorsteuerung", ebene: "regel" });
  knoten("r.stoer", { x: 1420, y: RY, w: 200, h: 64, art: "stoer", t: "Störungen", s: "Signale des Tages", woher: "planB.link", ebene: "regel" });
  kante("r.ziel", "r.sum", { l: "Ziel", fest: true });
  kante("r.sum", "r.steu", { l: "Abstand", fest: true });
  kante("r.steu", "r.hebel", { l: "wählt", fest: true });
  kante("r.vor", "r.hebel", { l: "nutzt", strich: true });

  // — Profile, die die Glieder halten (Plan B) —
  const PY = 218, GY = 380, BY = 575, AY = 770, NY = 950;
  const gx = (nr) => 200 + (nr - 1) * 200;
  const halter = [["projektmanager", 200, [1, 7]], ["einsatzleiter", 500, [2, 3, 4]], ["sakra", 800, [4]], ["lnb", 1000, [5]], ["lohn", 1200, [6]], ["statistiker", 1400, [7]]];
  for (const [p, x, gl] of halter) {
    knoten("p." + p, { x, y: PY, w: 170, h: 40, art: "profil", t: pn(p), woher: "planB.profil", ebene: "orga", profil: p });
    for (const g of gl) kante("p." + p, "g" + g, { l: "hält", art: "orga" });
  }

  // — Kette der Stunde (Plan A, Mitte) —
  const K = A.kette();
  for (const g of K.glieder) {
    knoten("g" + g.nr, { x: gx(g.nr), y: GY, r: 40, art: "glied", t: g.label, nr: g.nr, std: g.stunden, gemessen: g.gemessen, bremst: g.nr === K.engpass, lohn: g.nr === 6, woher: "planA.glied", ebene: "stunde" });
  }
  const k13 = A.korrektur(13);
  for (let i = 1; i < 7; i++) {
    const n = K.glieder[i];
    const l = !n.gemessen ? "nicht gemessen" : n.verlust > 0 ? (n.nr === 3 && !k13.fertig ? `${A.zahl(n.verlust)} Std. zu prüfen` : `−${A.zahl(n.verlust)} Std.`) : "kein Verlust";
    kante("g" + i, "g" + (i + 1), { l, kette: true, ton: !n.gemessen ? "leer" : n.nr === K.engpass ? "bremst" : n.verlust > 0 ? "verlust" : "ok", fest: true });
  }
  kante("r.hebel", "g2", { l: "wirkt auf die Kette", fest: true, bogen: 0 });
  kante("g7", "r.sum", { l: "Ist (Messung)", fest: true, rueck: true });
  kante("r.stoer", "g4", { l: "stört", art: "stoer" });

  // — 8 Bedingungen (unter der Kette) —
  A.bedingungen().forEach((b, i) => {
    knoten("b." + b.key, { x: 120 + i * 194, y: BY, w: 176, h: 72, art: "bed", t: b.label, s: pn(b.profil), offen: b.key === "system" ? null : b.offen, einheit: b.einheit, woher: "planA.bedingung", ebene: "stunde", profil: b.profil, key: b.key });
    kante("b." + b.key, "g4", { l: "braucht jede Schicht", art: "bed" });
  });

  // — Abläufe, gebündelt unter ihrem Glied / ihrer Bedingung (Vorschlag §5) —
  const T = A.rattachement().tabelle;
  const ZIEL = { "1 Beauftragt": ["g1"], "2–3 Geplant / Bestätigt": ["g2", "g3"], "4 Durchgeführt": ["g4"], "5 Nachgewiesen": ["g5"], "6 Freigegeben": ["g6"], "7 Bilanz": ["g7"],
    "Person in Regel": ["b.person_regel"], "Eingewiesen": ["b.einweisung"], "Fahrzeug & Fahrer": ["b.fahrzeug"], "Unterkunft": ["b.unterkunft"], "Material": ["b.material"], "Kraftstoff": ["b.kraftstoff"] };
  const DOSS = { "2–3 Geplant / Bestätigt": ["gefahr", "warn"], "5 Nachgewiesen": ["gefahr"], "1 Beauftragt": ["ok"], "Fahrzeug & Fahrer": ["ok"], "Unterkunft": ["warn"], "Kraftstoff": ["ok"] };
  Object.keys(T).forEach((g, i) => {
    const id = "a." + i;
    knoten(id, { x: 72 + i * 132, y: AY, w: 120, h: 78, art: "ablauf", t: g.replace(/^\d(–\d)? /, ""), n: T[g].length, ids: T[g], dossiers: DOSS[g] || [], woher: "planB.ablauf", ebene: "ablauf", gruppe: g });
    for (const z of ZIEL[g]) kante(id, z, { l: "bringt voran", art: "ablauf" });
  });

  // — Netz (unten) —
  const st = A.starter(), erg = A.ablaeufe().filter((a) => a.ergaenzung).length;
  knoten("n.signale", { x: 200, y: NY, w: 230, h: 64, art: "netz", t: `${A.zaehler().signale.ist} Signale`, s: `${st.length} davon starten Abläufe`, woher: "planB.link", ebene: "ablauf" });
  knoten("n.ketten", { x: 1400, y: NY, w: 230, h: 64, art: "netz", t: `${A.zaehler().ketten.ist} Ketten`, s: "geben ein Ereignis weiter", woher: "ablaeufe.ketten", ebene: "ablauf" });
  for (const i of [1, 6, 7]) kante("n.signale", "a." + i, { l: "startet", art: "netz" });
  kante("a.0", "n.signale", { l: "meldet", art: "netz" });
  kante("a.1", "n.ketten", { l: `ergänzt (${erg})`, art: "netz" });
  kante("a.3", "n.ketten", { l: "ergänzt", art: "netz" });
  kante("r.stoer", "n.signale", { l: "kommen als", art: "stoer", aussen: true });

  // — Plan C: die Dinge (Ebene „Dinge“) —
  const DINGE = [["Baustellen", 3, ["g1", "g7"]], ["Schichten", 41, ["g2", "g3", "g4"]], ["Personen", 23, ["b.person_regel", "b.einweisung"]], ["Fahrzeuge", 6, ["b.fahrzeug"]],
    ["Unterkünfte", 4, ["b.unterkunft"]], ["Material", 38, ["b.material"]], ["Nachweise", 57, ["b.person_regel"]], ["LN", 12, ["g5"]]];
  DINGE.forEach(([t, n, ziele], i) => {
    knoten("d." + i, { x: 470 + i * 94, y: NY + 4, w: 86, h: 50, art: "ding", t, n, woher: "planC.dinge", ebene: "dinge" });
    for (const z of ziele) kante("d." + i, z, { l: "hängt an", art: "ding" });
  });

  return { N, E, W: 1560, H: 1010, Y: { RY, PY, GY, BY, AY, NY } };
};

window.PlanspielSchemaSVG = (A, G, S) => {
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const { N, E, W, H, Y } = G;
  const an = new Set(S.licht || []);
  const nachbarn = new Set();
  const kanteAn = (k) => an.has(k.von) && an.has(k.nach);
  if (S.sel) { nachbarn.add(S.sel); for (const k of E) { if (k.von === S.sel) nachbarn.add(k.nach); if (k.nach === S.sel) nachbarn.add(k.von); } }
  const fokus = S.sel ? nachbarn : an.size ? an : null;
  const ebeneAus = (n) => (n.ebene === "dinge" && !S.ebenen.dinge) || (n.ebene === "orga" && !S.ebenen.orga) || (n.ebene === "ablauf" && !S.ebenen.ablauf);
  const sichtbar = (id) => N[id] && !ebeneAus(N[id]);
  const dim = (id) => fokus && !fokus.has(id);
  const rand = (n, zu) => { // point au bord du nœud, en direction de « zu »
    const dx = zu.x - n.x, dy = zu.y - n.y, d = Math.hypot(dx, dy) || 1;
    if (n.r) return [n.x + (dx / d) * (n.r + 4), n.y + (dy / d) * (n.r + 4)];
    const sx = n.w / 2 / Math.abs(dx || 1e-6), sy = n.h / 2 / Math.abs(dy || 1e-6), s = Math.min(sx, sy);
    return [n.x + dx * s, n.y + dy * s];
  };
  // — Kanten —
  let kanten = "", labels = "";
  for (const k of E) {
    if (!sichtbar(k.von) || !sichtbar(k.nach)) continue;
    const a = N[k.von], b = N[k.nach];
    const hell = (S.sel && (k.von === S.sel || k.nach === S.sel)) || (an.size && kanteAn(k));
    const blass = fokus && !hell;
    let d, lx, ly;
    if (k.rueck) { // Ist zurück: rechts hoch, oben zurück zu Σ
      const x0 = a.x + 44, y0 = a.y, xr = W - 30, yt = 22;
      d = `M${x0} ${y0} H${xr - 16} Q${xr} ${y0} ${xr} ${y0 - 16} V${yt + 16} Q${xr} ${yt} ${xr - 16} ${yt} H${b.x + 16} Q${b.x} ${yt} ${b.x} ${yt + 16} V${b.y - 34}`;
      lx = W - 300; ly = yt - 4;
    } else if (k.aussen) {
      const x0 = a.x + a.w / 2, xr = W - 8;
      d = `M${x0} ${a.y} H${xr - 10} Q${xr} ${a.y} ${xr} ${a.y + 10} V${b.y - 10} Q${xr} ${b.y} ${xr - 10} ${b.y} H${b.x + b.w / 2 + 6}`;
      lx = xr - 40; ly = (a.y + b.y) / 2;
    } else if (k.von === "r.hebel" && k.nach === "g2") {
      d = `M${a.x} ${a.y + a.h / 2} V${(a.y + Y.PY) / 2 + 22} H${b.x + 24} V${b.y - 46}`; lx = (a.x + b.x) / 2 + 60; ly = (a.y + Y.PY) / 2 + 16;
    } else if (k.kette) {
      const [x1, y1] = rand(a, b), [x2, y2] = rand(b, a); d = `M${x1} ${y1} L${x2 - 6} ${y2}`; lx = (x1 + x2) / 2; ly = y1 - 18;
    } else {
      const [x1, y1] = rand(a, b), [x2, y2] = rand(b, a);
      const my = (y1 + y2) / 2;
      d = Math.abs(x1 - x2) < 4 ? `M${x1} ${y1} L${x2} ${y2}` : `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
      lx = (x1 + x2) / 2; ly = my;
    }
    const cls = ["k", k.art ? "k-" + k.art : "", k.kette ? "k-kette k-" + k.ton : "", k.strich ? "k-strich" : "", k.rueck ? "k-rueck" : "", hell ? "k-hell" : "", blass ? "k-blass" : ""].join(" ");
    const pfeil = k.kette && k.ton === "bremst" ? "url(#pfR)" : k.kette && k.ton === "leer" ? "url(#pfL)" : "url(#pf)";
    kanten += `<path class="${cls}" d="${d}" marker-end="${pfeil}"/>`;
    if (k.l && (k.fest || hell)) {
      const breit = k.l.length * 7.4 + 18;
      labels += `<g class="kl ${k.kette ? "kl-" + k.ton : ""} ${blass ? "k-blass" : ""}" transform="translate(${lx} ${ly})"><rect x="${-breit / 2}" y="-12" width="${breit}" height="24" rx="12"/><text y="5" text-anchor="middle">${esc(k.l)}</text></g>`;
    }
  }
  // — Knoten —
  let knoten = "";
  for (const n of Object.values(N)) {
    if (ebeneAus(n)) continue;
    const c = ["n", "n-" + n.art, dim(n.id) ? "n-dim" : "", S.sel === n.id ? "n-sel" : "", an.has(n.id) ? "n-an" : "", n.bremst ? "n-bremst" : "", n.gemessen === false ? "n-leer" : "", n.lohn ? "n-lohn" : "", n.gold ? "n-gold" : ""].join(" ");
    const badge = S.badges && S.badges[n.id] ? `<g class="badge" transform="translate(${n.x} ${n.y - (n.r || n.h / 2) - 20})"><rect x="-${S.badges[n.id].length * 3.9 + 12}" y="-13" width="${S.badges[n.id].length * 7.8 + 24}" height="26" rx="13"/><text y="5" text-anchor="middle">${esc(S.badges[n.id])}</text></g>` : "";
    let inner = "";
    if (n.art === "glied") {
      inner = `<circle class="halo" r="${n.r + 10}"/><circle class="kern" r="${n.r}"/><text class="nr" y="9" text-anchor="middle">${n.nr}</text>
        <text class="gt" y="${n.r + 26}" text-anchor="middle">${esc(n.t)}</text>
        <text class="gz" y="${n.r + 50}" text-anchor="middle">${n.gemessen ? `${A.zahl(n.std)} Std.` : "nicht gemessen"}</text>${n.lohn ? `<text class="gs" y="${n.r + 70}" text-anchor="middle">Lohn · kein Link</text>` : ""}`;
    } else if (n.art === "sum") {
      inner = `<circle class="kern" r="${n.r}"/><text class="nr" y="10" text-anchor="middle">Σ</text><text class="gs" y="${n.r + 22}" text-anchor="middle">${esc(n.s)}</text>`;
    } else if (n.art === "ablauf") {
      const dots = n.dossiers.map((t, i) => `<circle class="dot dot-${t}" cx="${-n.w / 2 + 16 + i * 14}" cy="${n.h / 2 - 14}" r="5"/>`).join("");
      inner = `<rect class="kern" x="${-n.w / 2}" y="${-n.h / 2}" width="${n.w}" height="${n.h}" rx="14"/><text class="az" x="${-n.w / 2 + 14}" y="-8">${n.n}</text><text class="as" x="${-n.w / 2 + 14}" y="12">${esc(n.t.length > 15 ? n.t.slice(0, 14) + "…" : n.t)}</text>${dots}`;
    } else if (n.art === "bed") {
      const ton = n.offen == null ? "" : n.offen > 0 ? "warn" : "ok";
      inner = `<rect class="kern bed-${ton}" x="${-n.w / 2}" y="${-n.h / 2}" width="${n.w}" height="${n.h}" rx="14"/><text class="bt" x="${-n.w / 2 + 14}" y="-10">${esc(n.t)}</text><text class="bs" x="${-n.w / 2 + 14}" y="10">${esc(n.s)}</text><text class="bz bz-${ton}" x="${n.w / 2 - 14}" y="-8" text-anchor="end">${n.offen == null ? "–" : n.offen}</text><text class="bs" x="${-n.w / 2 + 14}" y="28">${n.offen == null ? "nicht gemessen" : esc(n.einheit)}</text>`;
    } else if (n.art === "ding") {
      inner = `<rect class="kern" x="${-n.w / 2}" y="${-n.h / 2}" width="${n.w}" height="${n.h}" rx="25"/><text class="dz" y="-1" text-anchor="middle">${n.n}</text><text class="bs" y="15" text-anchor="middle">${esc(n.t)}</text>`;
    } else if (n.art === "profil") {
      inner = `<rect class="kern" x="${-n.w / 2}" y="${-n.h / 2}" width="${n.w}" height="${n.h}" rx="20"/><circle class="pdot" cx="${-n.w / 2 + 18}" cy="0" r="6"/><text class="pt" x="${-n.w / 2 + 32}" y="5">${esc(n.t)}</text>`;
    } else {
      inner = `<rect class="kern" x="${-n.w / 2}" y="${-n.h / 2}" width="${n.w}" height="${n.h}" rx="16"/><text class="kt" x="${-n.w / 2 + 16}" y="-4">${esc(n.t)}</text><text class="ks" x="${-n.w / 2 + 16}" y="16">${esc(n.s || "")}</text>`;
    }
    knoten += `<g class="${c}" data-k="${n.id}" transform="translate(${n.x} ${n.y})" tabindex="0" role="button" aria-label="${esc(n.t)}">${inner}${badge}</g>`;
  }
  const band = (y, h, t) => `<g class="band-g"><rect x="14" y="${y}" width="${W - 28}" height="${h}" rx="22"/><text x="34" y="${y + 24}">${t}</text></g>`;
  return `<svg class="ps-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Planspiel: Regelkreis, Kette der Stunde, Profile, Bedingungen, Abläufe, Netz und Dinge mit ihren Verbindungen">
    <defs>
      <marker id="pf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="mk"/></marker>
      <marker id="pfR" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="mk-r"/></marker>
      <marker id="pfL" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="mk-l"/></marker>
      <radialGradient id="glanz" cx="35%" cy="30%" r="75%"><stop offset="0" class="gl0"/><stop offset="1" class="gl1"/></radialGradient>
      <radialGradient id="glanzR" cx="35%" cy="30%" r="75%"><stop offset="0" class="gr0"/><stop offset="1" class="gr1"/></radialGradient>
    </defs>
    ${band(Y.RY - 46, 96, "Die Schleife")}${band(Y.GY - 72, 196, "Plan A · Die Stunde")}${band(Y.AY - 60, 120, "Abläufe · Vorschlag §5")}
    ${kanten}${labels}${knoten}
  </svg>`;
};
