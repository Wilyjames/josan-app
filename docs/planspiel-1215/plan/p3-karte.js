// ============================================================
//  Planspiel 1215 · V19 — LA CARTE : la ville du Zwilling, en isométrie, de nuit.
//  Rien n'est décor : chaque grand bâtiment est un lieu réel (profil, organe, gare, condition…),
//  chaque petite maison est un élément réel du relevé ou une ligne du catalogue (1 maison = 1 chose).
//  Le fleuve sépare le bureau (au nord) du terrain (au sud) : ses 8 ponts sont les 8 Bedingungen.
//  La voie en V est le chemin de l'heure (7 gares). L'anneau de service porte les dossiers (Abläufe).
//  En haut, l'anneau du Zwilling est le Regelkreis : messen → vergleichen → vorschlagen → handeln → merken.
//  Deux couches, une seule caméra : la ville (canvas) et les branchements du système (SVG).
// ============================================================
(() => {
  const PL = window.PL, A = PL.A, NS = "http://www.w3.org/2000/svg";
  const W = 2600, H = 1700, a = 26, b = 13, MX = 1300, MY = 130;
  const el = (tag, at, parent) => { const n = document.createElementNS(NS, tag); if (at) for (const k in at) if (at[k] != null) n.setAttribute(k, at[k]); if (parent) parent.appendChild(n); return n; }; const schnell1222 = () => typeof window.PL_SCHNELL_1222 === "function" && window.PL_SCHNELL_1222() === true; let RECHTECK_1222 = null;   // C2-VITESSE (perf:planspiel_schnell_1222) : pendant une repeinture, la taille de la scène lue une fois, AVANT d'écrire (AUS : null, toujours relue)
  const tx = (parent, x, y, s, cls, gr, at) => { const t = el("text", Object.assign({ x, y, class: cls, "font-size": gr }, at || {}), parent); t.textContent = s; return t; };
  const breite = (s, gr) => String(s).length * gr * 0.56;
  const f1 = (v) => Math.round(v * 10) / 10;
  const pt = (i, j) => [MX + (i - j) * a, MY + (i + j) * b];
  const gitter = (x, y) => { const u = (x - MX) / a, v = (y - MY) / b; return [(u + v) / 2, (v - u) / 2]; };
  const hash = (i, j, s = 0) => { let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
  // KORREKTUR 16.12 (INHALT) : dans l'app, la chaîne lue du Leitstand (p1b-app.js PL.appKette) ; hors app : null (la maquette telle quelle)
  const appK = () => (PL.appKette ? PL.appKette() : null);
  // HOTFIX 16.12 : dans l'app, un chantier n'existe que pour un vrai projet lu (false = rien à dessiner) ; hors app : undefined
  // BAUSTELLEN 1218 (clé planspiel:baustellen_1218) : dans l'app, clé AN, le quartier des Baustellen RÉELLES (une maison par
  // Baustelle de la KW choisie, p8-baustellen.js) remplace les chantiers A/B/C ; undefined (clé AUS, hors app) : rien ne change
  const appBauV = () => (PL.appBaustellen ? PL.appBaustellen() : undefined);
  const appBau = (o) => { if (appBauV() !== undefined) return false; if (!PL.appProjekte) return undefined; const P = PL.appProjekte(); if (P === undefined) return undefined; return !!(P && P["ABC".indexOf(o.id.slice(3))]); };
  // HOTFIX 16.12 : dans l'app, les ponts (conditions) ne montrent jamais l'« offen » de l'Übungswelt : la file du Kompass n'est
  // pas lue par le Planspiel → gris, « nicht gemessen »
  // A5 17.12. : dans l'app, un pont est gris (« nicht gemessen ») sauf s'il est lu dans la file (PL.appBruecke, clé planspiel:spiegel_1217)
  // PLAN 1222 : clé AN, le pont suit les cas et les heures bloquées de l'état commun ; pas lu là-bas : la lecture d'avant
  const PLAN = () => (PL.planStadt ? PL.planStadt() : null), planBed = (o) => { const P = PLAN(); return (P && o && P.bed[o.id]) || null; };
  const vorfall = (o) => (o && PL.vorfallOffen && PLAN() ? PL.vorfallOffen(o.id) : 0);   // PLAN 1222 (ville-propagation/) : un incident ouvert ferme la barrière, comme il change l'étiquette
  const appBed = (o) => !planBed(o) && !vorfall(o) && !!(PL.app && PL.app.an && PL.app.an()) && !(o && PL.appBruecke && PL.appBruecke(o.id));
  const bedOffen = (o) => { const q = planBed(o), v = vorfall(o); if (q || v) return Math.max(q ? q.offen : 0, v); const b = PL.appBruecke ? PL.appBruecke(o.id) : null; return b ? b.offen : o.offen; };
  const MINT = "#3FE0B0", GRAU = "#8FA6BC", ROT = "#FF5A4E", GELB = "#FFB547", GOLD = "#FFD27A", GLAS = "#9FEAFF", BLAU = "#7CC0FF", STAHL = "#7FA0B8";
  const FARBE = { chefin: "#E8C468", projektmanager: "#6FB7FF", einsatzleiter: "#56C2E6", teamleiter: "#9BD46A", mitarbeiter: "#FFD27A", sakra: "#F5A66B", lnb: "#B79CFF", lohn: "#7D8590", statistiker: "#7FD0FF", verwaltung: "#FF9EB5", qm: "#C9E265", fuhrpark: "#FFB36B", fahrgemeinschaft: "#8FE0A0", unterkunft: "#D6A5E8", material: "#E3B27A", kraftstoff: "#FF8F7A", master: "#9FB4C8" };
  const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

  // pictogrammes (24 × 24, trait) — un par sorte d'objet, toujours le même
  const BILD = {
    "org.sinne": '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    "org.voraus": '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M9.5 13.5l2.5 2-2.5 2M13.5 13.5l2.5 2-2.5 2"/>',
    "zw.tuerme": '<path d="M4.5 17a8 8 0 1 1 15 0M12 16.5 15.5 9"/><circle cx="12" cy="16.5" r="1.4"/><path d="M18.6 7.2l1.9-.3-.6 1.8z"/>',
    "org.vorschlag": '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 9h10M7 13h5M14.5 14.5l1.5 1.5 3-3"/>',
    "org.sim": '<rect x="3" y="3" width="18" height="18" rx="3" stroke-dasharray="3 2.5"/><path d="M10 8.5v7l6-3.5z"/>',
    "org.haende": '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5a1.5 1.5 0 0 1 3 0V11m0-4a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.9-2.6L4.6 15a1.5 1.5 0 0 1 2.4-1.8L8 14.5"/>',
    "org.stimme": '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/><circle cx="8.5" cy="11" r=".6"/><circle cx="12" cy="11" r=".6"/><circle cx="15.5" cy="11" r=".6"/>',
    "org.gedaechtnis": '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6"/>',
    person: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6"/>',
    schild: '<path d="M12 3l7 3v5.5c0 4.3-2.9 7.8-7 9.5-4.1-1.7-7-5.2-7-9.5V6zM9 12l2.2 2.2L15.5 10"/>',
    glocke: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
    chat: '<path d="M3 6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H8l-3 2.5V13H4a1 1 0 0 1-1-1ZM17 9h3a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1v2.5L16 17h-4"/>',
    josan: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    entscheid: '<path d="M12 21v-8M12 13c0-3.5-5-3-5-8M12 13c0-3.5 5-3 5-8M4.5 7.5 7 5l2.5 2.5M14.5 7.5 17 5l2.5 2.5"/>',
    lage: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.5 11h7M8.5 15h5"/>',
    schranke: '<path d="M6 20V8M3.5 20h5M6 10h14M10 10v3M14 10v3M18 10v3"/>',
    blitz: '<path d="M13 2 5 13.5h5.5L9.5 22 19 9.5h-6z"/>',
    schloss: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    netz: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.6 7.3l3.9 3.3M17.4 7.3l-3.9 3.3M6.6 16.7l3.9-3.3M17.4 16.7l-3.9-3.3"/>',
    kat: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14.5h18M9 4v16"/>',
    "ort.fenster": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5H21M6 6.3H6.01M8.5 6.3H8.51"/>',
    "ort.zeit": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    "ort.umsetzung": '<rect x="2.5" y="7" width="19" height="10" rx="5"/><circle cx="16.5" cy="12" r="3"/>',
    kran: '<path d="M7 21V4M7 4l13 3.2M7 4 3.5 7.5M17 6.5v6M15.4 12.5h3.2M3.5 21h8M7 9l4 4M7 13l4-4"/>',
    hand: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5a1.5 1.5 0 0 1 3 0V11m0-4a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.9-2.6L4.6 15a1.5 1.5 0 0 1 2.4-1.8L8 14.5"/>',
    karte: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 10h10M7 14h6"/>',
    lupe: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    spiel: '<path d="M8 5.5v13l10.5-6.5z"/>',
    regler: '<path d="M4 7h8M17 7h3M4 17h3M12 17h8"/><circle cx="14.5" cy="7" r="2.4"/><circle cx="9.5" cy="17" r="2.4"/>',
    stadt: '<path d="M2.5 20.5h19M4.5 20.5V11l4.5-2.5v12M9 20.5V4.5l6 2.5v13.5M15 20.5V11.5l4.5 2v7"/>',
  };
  const bild = (parent, name, x, y, gr, cls) => { const g = el("g", { class: `ic ${cls || ""}`, transform: `translate(${x - gr / 2} ${y - gr / 2}) scale(${gr / 24})` }, parent); g.innerHTML = BILD[name] || ""; return g; };

  // ---------- le plan de la ville (coordonnées de grille i, j) ----------
  const RING = { cx: MX, cy: MY + 260, rx: 330, ry: 165 };
  const ringPt = (grad, f = 1) => { const t = (grad * Math.PI) / 180; return [RING.cx + RING.rx * f * Math.sin(t), RING.cy - RING.ry * f * Math.cos(t)]; };
  const ORGAN_GRAD = { "org.stimme": 180, "org.sinne": 231.4, "org.voraus": 282.9, "org.gedaechtnis": 334.3, "org.vorschlag": 25.7, "org.sim": 77.1, "org.haende": 128.6 };
  const GP = {
    "zw.tuerme": [10, 10], "bed.gleis": [21.5, 21.5],
    "prof.chefin": [-8.5, 23.5], "prof.projektmanager": [-4.5, 37.5], "prof.einsatzleiter": [25.5, 45.5],
    "prof.verwaltung": [14.5, 27.5], "prof.qm": [7.5, 31.5], "prof.fuhrpark": [14.5, 35.5], "prof.fahrgemeinschaft": [7.5, 39.5],
    "prof.unterkunft": [27.5, 14.5], "prof.material": [31.5, 7.5], "prof.kraftstoff": [35.5, 14.5], "prof.master": [39.5, 7.5],
    "prof.statistiker": [37.5, -4.5], "prof.lohn": [48.5, 12.5], "prof.lnb": [45.5, 25.5],
    "ort.kanal": [25.5, 25.5], "prof.mitarbeiter": [31.5, 31.5], "prof.teamleiter": [27.5, 36.5], "prof.sakra": [36.5, 27.5],
    "bs.A": [36.5, 40.5], "bs.B": [39.5, 39.5], "bs.C": [40.5, 36.5],
    g1: [1.5, 42.5], g2: [12.5, 42.5], g3: [27.5, 42.5], g4: [42.5, 42.5], g5: [42.5, 27.5], g6: [42.5, 12.5], g7: [42.5, 1.5],
    "rk.stoerung": [26.5, 58.5],
    netz: [41, 69], kat: [48, 62], "ort.fenster": [55, 55], "ort.zeit": [62, 48], "ort.umsetzung": [69, 41],
  };
  const BRUECKE_REIHE = [27, 31, 35, 39];   // les 4 ponts de chaque bras du fleuve
  const LAGE = { "org.sinne": "l", "org.voraus": "l", "org.gedaechtnis": "o", "org.vorschlag": "o", "org.sim": "r", "org.haende": "r", "org.stimme": "r", "bed.gleis": "r", "ort.kanal": "o",
    g1: "u", g2: "u", g3: "u", g4: "u", g5: "u", g6: "u", g7: "u", "prof.teamleiter": "l", "prof.sakra": "r", "bs.A": "l", "bs.C": "r", "bs.B": "o", "prof.lohn": "r", "prof.einsatzleiter": "l", "prof.lnb": "r" };
  const BAND = [];   // (l'ancienne vue avait des bandes ; la ville a des quartiers, nommés sur le sol)
  const ORT = {}, POS = {};
  const R_PLATZ = { turm: 0, organ: 1.4, profil: 1.5, bahnhof: 1.3, mensch: 3.1, kanal: 1.5, baustelle: 1.8, aussen: 1.5, boden: 2.2, bedingung: 0, sammel: 0 };
  function planen() {
    const setze = (id, gi, gj, o) => { const info = PL.ORT.get(id) || {}, [x, y] = pt(gi, gj); ORT[id] = Object.assign({ id, i: gi, j: gj, x, y, art: info.typ, lage: LAGE[id] || "o" }, o); };
    for (const id in GP) if (PL.ORT.has(id)) setze(id, GP[id][0], GP[id][1], {});
    for (const id in ORGAN_GRAD) { const [x, y] = ringPt(ORGAN_GRAD[id]), [gi, gj] = gitter(x, y); setze(id, gi, gj, {}); ORT[id].x = f1(x); ORT[id].y = f1(y); }
    A.bedingungen().forEach((bd, n) => { const links = n < 4, r = BRUECKE_REIHE[n % 4] + 0.5; setze(`bed.${bd.key}`, links ? 21.5 : r, links ? r : 21.5, { links, reihe: r, offen: bd.offen || 0, profil: bd.profil || PL.BED_PROFIL[n], lage: "o" }); });
    const last = {}; PL.kat().forEach((z) => { const v = (z.v || [])[0]; if (v) last[v] = (last[v] || 0) + 1; }); last.chefin = (last.chefin || 0) + (last.cockpit || 0);
    for (const id in ORT) { const o = ORT[id], p = (PL.ORT.get(id) || {}).p; o.p = p || null; o.lohn = id === "prof.lohn";
      if (o.art === "turm") Object.assign(o, { aa: 46, hh: 232, farbe: GLAS });
      else if (o.art === "organ") { let n = 0; PL.bewohner(id).forEach((l) => { n += l.length; }); Object.assign(o, { aa: 21, hh: Math.round(34 + Math.min(34, Math.sqrt(n) * 2.6)), farbe: GLAS }); }
      else if (o.art === "profil") Object.assign(o, { aa: PL.ORT.get(id).unten ? 20 : 23, hh: Math.round(30 + Math.min(52, (last[p] || 0) / 4.2)), farbe: FARBE[p] || GRAU });
      else if (o.art === "mensch") Object.assign(o, id === "prof.mitarbeiter" ? { aa: 44, hh: 78, farbe: GOLD } : { aa: 18, hh: 28, farbe: FARBE.sakra });
      else if (o.art === "bahnhof") Object.assign(o, { aa: 40, hh: 14, farbe: MINT, n: +id.slice(1) });
      else if (o.art === "kanal") Object.assign(o, { aa: 16, hh: 118, farbe: "#BFE3F5" });
      else if (o.art === "baustelle") Object.assign(o, { aa: 44, hh: 84, farbe: "#F2A33A" });
      else if (o.art === "bedingung") Object.assign(o, { aa: 44, hh: 26, farbe: appBed(o) ? GRAU : bedOffen(o) > 0 ? GELB : MINT });
      else if (o.art === "aussen") Object.assign(o, { aa: 20, hh: 96, farbe: BLAU });
      else if (o.art === "boden") Object.assign(o, { aa: 78, hh: 18, farbe: STAHL });
      else Object.assign(o, { aa: 16, hh: 14, farbe: MINT });
      POS[id] = [o.x, f1(o.y - o.hh / 2), o.aa * 2 + 16, o.hh + o.aa];
    }
  }
  const pos = (id) => { const p = POS[id]; return p ? { x: p[0], y: p[1], w: p[2], h: p[3] } : null; };
  const ortVon = (id) => (POS[id] ? id : PL.gibt(id) ? PL.heim(id) : null);   // n'importe quel élément → son lieu dessiné
  const wo = (id) => { const o = ortVon(id); return o && POS[o] ? pos(o) : null; };

  // ---------- les cellules : fleuve, avenues, voies, places, maisons ----------
  const zkey = (i, j) => (i + 200) * 1000 + (j + 200);
  const imFluss = (i, j) => (i >= 20 && i < 23 && j >= 20) || (j >= 20 && j < 23 && i >= 20);
  const amKai = (i, j) => (i === 19 && j >= 19) || (j === 19 && i >= 19) || (i === 23 && j >= 23) || (j === 23 && i >= 23);
  const zone = (i, j) => (i >= 23 && j >= 23 ? "feld" : i < j ? "west" : "ost");
  const SPERRE = new Map();
  const sperren = (i, j, s) => { const k = zkey(i, j); if (SPERRE.get(k) !== "platz") SPERRE.set(k, s); };
  const sorte = (i, j) => (imFluss(i, j) ? "fluss" : SPERRE.get(zkey(i, j)) || (((i % 6) + 6) % 6 === 0 || ((j % 6) + 6) % 6 === 0 ? "strasse" : null));
  // les voies de service : l'anneau (autour de l'île), l'axe central, une antenne par bâtiment
  const RK = { T: [18.5, 18.5], L: [18.5, 48.5], B: [48.5, 48.5], R: [48.5, 18.5] };
  let STICHE = [];   // [[i0, j0], [i1, j1], id]
  let BAU_AN = false, BAU_ZELLEN = [], gBau = null, gBauNamen = null, BAU_K = 0; const BAU_HAUS = new Set(), BAU_NAMEN = [];   // BAUSTELLEN 1218 (clé AUS : jamais posé)
  function wegeAnlegen() {
    SPERRE.clear(); STICHE = [];
    for (const id in ORT) { const o = ORT[id]; if (o.art !== "profil" || PL.ORT.get(id).typ !== "profil") continue;
      if (id === "prof.einsatzleiter") STICHE.push([[o.i, o.j], [o.i, 48.5], id]); else if (id === "prof.lohn") STICHE.push([[o.i, o.j], RK.R, id]);
      else if (id === "prof.lnb") STICHE.push([[o.i, o.j], [48.5, o.j], id]);
      else if (o.i < 18.5 && o.j > 18.5 && o.j < 48.5) STICHE.push([[o.i, o.j], [18.5, o.j], id]);
      else if (o.j < 18.5 && o.i > 18.5 && o.i < 48.5) STICHE.push([[o.i, o.j], [o.i, 18.5], id]); }
    STICHE.push([[ORT["prof.teamleiter"].i, ORT["prof.teamleiter"].j], [27.5, 27.5], "prof.teamleiter"], [[ORT["prof.sakra"].i, ORT["prof.sakra"].j], [27.5, 27.5], "prof.sakra"]);
    STICHE.forEach(([p, q]) => { if (p[1] === q[1]) for (let i = Math.floor(Math.min(p[0], q[0])); i <= Math.floor(Math.max(p[0], q[0])); i += 1) sperren(i, Math.floor(p[1]), "weg"); else for (let j = Math.floor(Math.min(p[1], q[1])); j <= Math.floor(Math.max(p[1], q[1])); j += 1) sperren(Math.floor(p[0]), j, "weg"); });
    // le chemin de chaque pont : du fournisseur à l'île
    for (const id in ORT) { const o = ORT[id]; if (o.art !== "bedingung") continue; const r = Math.floor(o.reihe), s = ORT[`prof.${o.profil}`]; if (o.links) for (let i = Math.floor(s ? s.i : 17); i <= 24; i += 1) { if (!imFluss(i, r)) sperren(i, r, "weg"); } else for (let j = Math.floor(s ? s.j : 17); j <= 24; j += 1) { if (!imFluss(r, j)) sperren(r, j, "weg"); } }
    for (let c = 15; c <= 42; c += 1) if (!imFluss(c, c)) sperren(c, c, "weg");   // l'axe central
    // l'anneau du Zwilling et sa place
    for (let i = -6; i <= 26; i += 1) for (let j = -6; j <= 26; j += 1) { const [x, y] = pt(i + 0.5, j + 0.5), nr = Math.hypot((x - RING.cx) / RING.rx, (y - RING.cy) / RING.ry); if (Math.abs(nr - 1) < 0.075) sperren(i, j, "weg"); else if (nr < 0.34) sperren(i, j, "platz"); }
    // la place de chaque lieu
    for (const id in ORT) { const o = ORT[id], r = o.art === "baustelle" && BAU_AN ? 0 : R_PLATZ[o.art] || 0; if (!r) continue; const rund = o.art === "mensch" && id === "prof.mitarbeiter";
      for (let i = Math.floor(o.i - r - 2); i <= Math.ceil(o.i + r + 2); i += 1) for (let j = Math.floor(o.j - r - 2); j <= Math.ceil(o.j + r + 2); j += 1) { const di = Math.abs(i + 0.5 - o.i), dj = Math.abs(j + 0.5 - o.j); if (o.art === "boden" ? (di + dj < 3.3 && Math.abs(di - dj) < 1.7) : rund ? Math.hypot(di, dj) < r : Math.max(di, dj) < r) sperren(i, j, "platz"); } }
    // BAUSTELLEN 1218 : le quartier — les cellules libres du triangle entre l'île du Mitarbeiter et la gare 4 (rues et axe gardés)
    BAU_ZELLEN = [];
    if (BAU_AN) { for (let i = 33; i <= 41; i += 1) for (let j = 33; j <= 41; j += 1) { if (i === j || (i >= 40 && j >= 40) || SPERRE.has(zkey(i, j)) || sorte(i, j)) continue; BAU_ZELLEN.push([i, j]); }
      BAU_ZELLEN.sort((p, q) => Math.hypot(p[0] - 36.6, p[1] - 36.6) - Math.hypot(q[0] - 36.6, q[1] - 36.6) || p[0] - q[0]); BAU_ZELLEN.forEach(([i, j]) => sperren(i, j, "platz")); }
  }
  // chaque élément réel reçoit une maison, dans le quartier de son lieu ; chaque ligne du catalogue, dans le quartier du profil qui la reçoit en premier
  let ZELLEN = [], ZMAP = new Map(), HAUS = new Map(), ZHAUS = new Map(), VIERTEL = new Map(), FREI = 0, FREI_Z = {};
  function viertelBauen() {
    const B = new Map(), add = (ort, it) => { if (!ORT[ort]) ort = "kat"; if (!B.has(ort)) B.set(ort, []); B.get(ort).push(it); };
    for (const id of PL.ids()) { if (PL.ORT.has(id)) continue; const i = PL.info(id); if (!i) continue; const h = PL.heim(id); if (!h) continue; add(h, { id, n: PL.bezug(id).length, geist: i.programmiert === false, lohn: !!i.lohn, lf: 0 }); }
    PL.kat().forEach((z, n) => { const v = z.v || [], v0 = v[0]; add(v0 === "cockpit" ? "prof.chefin" : `prof.${v0}`, { zeile: n, n: v.length, lohn: v0 === "lohn" || /lohn/i.test(z.m || ""), lf: z.art === "entscheidung" ? 1 : z.art === "meldung" ? 2 : 0, kat: true }); });
    const frei = [];
    for (let i = -34; i <= 86; i += 1) for (let j = -34; j <= 86; j += 1) { const [x, y] = pt(i + 0.5, j + 0.5); if (x < 30 || x > W - 30 || y < 96 || y > H - 20) continue; if (sorte(i, j)) continue; frei.push({ i, j, x, y, z: zone(i, j), frei: true }); }
    const seeds = [...B.entries()].map(([ort, items]) => { const o = ORT[ort], mitte = o.art === "turm" || o.art === "organ" || o.art === "sammel" || o.art === "bedingung";
      items.forEach((it) => { it.h = it.kat ? 9 + it.n * 6.5 : 10 + Math.min(52, it.n * 3.4); }); items.sort((p, q) => q.h - p.h);
      return { ort, o, zonen: mitte ? ["west", "ost"] : [zone(Math.floor(o.i), Math.floor(o.j))], items, need: items.length, cells: [] }; });
    const paare = [];
    seeds.forEach((s, n) => { const r = Math.sqrt(s.need) * 1.7 + 6; frei.forEach((c, m) => { if (!s.zonen.includes(c.z)) return; const d = Math.hypot(c.i + 0.5 - s.o.i, c.j + 0.5 - s.o.j); if (d < r) paare.push([d, n, m]); }); });
    paare.sort((p, q) => p[0] - q[0]);
    for (const [, n, m] of paare) { const s = seeds[n], c = frei[m]; if (!c.frei || s.need <= 0) continue; c.frei = false; s.cells.push(c); s.need -= 1; }
    [true, false].forEach((streng) => seeds.filter((s) => s.need > 0).forEach((s) => { const kand = frei.filter((c) => c.frei && (!streng || s.zonen.includes(c.z))).map((c) => [Math.hypot(c.i + 0.5 - s.o.i, c.j + 0.5 - s.o.j), c]).sort((p, q) => p[0] - q[0]); for (const [, c] of kand) { if (s.need <= 0) break; c.frei = false; s.cells.push(c); s.need -= 1; } }));
    ZELLEN = []; ZMAP.clear(); HAUS.clear(); ZHAUS.clear(); VIERTEL.clear();
    seeds.forEach((s) => { const f = rgb(s.o.farbe || GRAU), dach = [Math.round(52 + (f[0] - 52) * 0.3), Math.round(84 + (f[1] - 84) * 0.3), Math.round(105 + (f[2] - 105) * 0.3)];
      VIERTEL.set(s.ort, { n: s.cells.length, fehlt: s.need });
      s.cells.forEach((c, n) => { const it = s.items[n], z = { i: c.i, j: c.j, x: c.x, y: c.y, ort: s.ort, id: it.id || null, zeile: it.zeile == null ? null : it.zeile, h: Math.round(it.h + hash(c.i, c.j, 7) * 3), geist: !!it.geist, lohn: !!it.lohn || s.ort === "prof.lohn", lf: it.lf,
        ton: it.lohn || s.ort === "prof.lohn" ? [[52, 56, 62], [36, 40, 46], [72, 77, 84]] : [[34, 58, 76], [19, 36, 50], dach], an: 0.2 + hash(c.i, c.j, 11) * 0.3 };
        ZELLEN.push(z); ZMAP.set(zkey(c.i, c.j), z); if (z.id) HAUS.set(z.id, z); else if (z.zeile != null) ZHAUS.set(z.zeile, z); }); });
    ZELLEN.sort((p, q) => (p.i + p.j) - (q.i + q.j)); FREI = frei.filter((c) => c.frei).length; FREI_Z = {}; frei.forEach((c) => { if (c.frei) FREI_Z[c.z] = (FREI_Z[c.z] || 0) + 1; });
  }
  const zeileVon = (z) => (z && z.zeile != null ? PL.kat()[z.zeile] : null);
  const hausName = (z) => { if (!z) return ""; if (z.id) return PL.name(z.id); const r = zeileVon(z); return r ? PL.klar(String(r.e || r.a || "").replace(/^[^\p{L}\p{N}]+/u, "")) : ""; };

  // ---------- la ville peinte (canvas) ----------
  const ton = (c, hell) => `rgb(${Math.round(c[0] * hell)},${Math.round(c[1] * hell)},${Math.round(c[2] * hell)})`;
  const KT = [[34, 58, 76], [19, 36, 50], [52, 84, 105]];
  // PLAN 1222 : la ville calme — le décor recule (maisons plus sombres, un tiers des fenêtres, eau sans reflets) et les bâtiments ont la
  // silhouette de leur métier (p3c-bauten.js). PL_APP.plan1222 est posé par la porte avant la première peinture : une seule image peinte.
  const PLAN_BILD = () => !!(window.PL_APP && window.PL_APP.plan1222 === true);
  function stadtMalen(g, S) {   // S : la partie visible { x0, y0, x1, y1 } ou rien (tout)
    const drin = (x, y, m) => !S || (x > S.x0 - m && x < S.x1 + m && y > S.y0 - m && y < S.y1 + m);
    const poly = (pts, f) => { g.beginPath(); for (let n = 0; n < pts.length; n += 1) { if (n) g.lineTo(pts[n][0], pts[n][1]); else g.moveTo(pts[n][0], pts[n][1]); } g.closePath(); g.fillStyle = f; g.fill(); };
    const kasten = (x, y, wa, wb, hh, hell, T) => { const F = T || KT;
      poly([[x - wa, y], [x, y + wb], [x, y + wb - hh], [x - wa, y - hh]], ton(F[0], hell)); poly([[x, y + wb], [x + wa, y], [x + wa, y - hh], [x, y + wb - hh]], ton(F[1], hell));
      if (hh > 8) { poly([[x - wa, y], [x, y + wb], [x, y + wb - 5], [x - wa, y - 5]], "rgba(3,10,16,.28)"); poly([[x, y + wb], [x + wa, y], [x + wa, y - 5], [x, y + wb - 5]], "rgba(3,10,16,.28)"); }
      poly([[x - wa, y - hh], [x, y - wb - hh], [x + wa, y - hh], [x, y + wb - hh]], ton(F[2], hell));
      g.strokeStyle = "rgba(170,225,245,.22)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - wa, y - hh); g.lineTo(x, y + wb - hh); g.lineTo(x + wa, y - hh); g.stroke(); g.strokeStyle = "rgba(170,225,245,.10)"; g.beginPath(); g.moveTo(x, y + wb - hh); g.lineTo(x, y + wb); g.stroke(); };
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0B2130"); bg.addColorStop(0.5, "#0C2231"); bg.addColorStop(1, "#071824"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // le terrain (au sud du fleuve) est un peu plus sombre ; l'île du Mitarbeiter un peu plus chaude
    poly([pt(23, 23), pt(23, 90), pt(90, 90), pt(90, 23)], "rgba(3,10,16,.22)"); poly([pt(23, 23), pt(23, 42), pt(42, 42), pt(42, 23)], "rgba(255,210,122,.035)");
    // le fleuve : une nappe en Λ, des reflets, les lumières des quais
    { const fl = g.createLinearGradient(0, 560, 0, 1400); fl.addColorStop(0, "#0D3D58"); fl.addColorStop(0.5, "#0A3148"); fl.addColorStop(1, "#082636"); poly([pt(20, 20), pt(20, 90), pt(23, 90), pt(23, 23), pt(90, 23), pt(90, 20)], fl);
      g.lineWidth = 1; for (let k = PLAN_BILD() ? 560 : 0; k < 640; k += 1) { const links = k % 2 === 0, s = 20.25 + hash(k, 1, 90) * 2.5, t = 20 + hash(k, 2, 91) * 64, [x, y] = links ? pt(s, t) : pt(t, s); if (!drin(x, y, 30)) continue; const l = 5 + hash(k, 3, 92) * 15; g.strokeStyle = `rgba(140,215,235,${(0.05 + hash(k, 4, 93) * 0.1).toFixed(3)})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (links ? -l : l), y + l / 2); g.stroke(); }
      for (let t = 20; t < 86; t += 1.5) [[20.1, 0, 1], [22.9, 0.7, -1]].forEach(([s, ver, dir]) => { if (dir < 0 && t + ver < 23) return; [pt(s, t + ver), pt(t + ver, s)].forEach(([x, y], arm) => { if (!drin(x, y, 20)) return; g.fillStyle = "rgba(255,205,140,.85)"; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); const dx = (arm ? -10 : 10) * dir, dy = 5 * dir, rf = g.createLinearGradient(x, y, x + dx, y + dy); rf.addColorStop(0, "rgba(255,200,130,.28)"); rf.addColorStop(1, "rgba(255,200,130,0)"); g.strokeStyle = rf; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke(); }); }); }
    // avenues, chemins, quais, places
    for (let i = -34; i <= 86; i += 1) for (let j = -34; j <= 86; j += 1) { const [x, y] = pt(i + 0.5, j + 0.5); if (x < -30 || x > W + 30 || y < -20 || y > H + 20 || !drin(x, y, 40)) continue; const s = sorte(i, j); if (!s || s === "fluss") continue;
      if (s === "platz") { poly([[x - a, y], [x, y - b], [x + a, y], [x, y + b]], "rgba(150,210,235,.075)"); continue; }
      if (s === "kai") { poly([[x - a, y], [x, y - b], [x + a, y], [x, y + b]], "rgba(150,210,235,.04)"); continue; }
      poly([[x - a, y], [x, y - b], [x + a, y], [x, y + b]], s === "weg" ? "rgba(5,16,24,.42)" : "rgba(5,16,24,.5)");
      if (s === "strasse" && (i + j) % 2 === 0) { g.fillStyle = "rgba(255,200,130,.14)"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = "rgba(255,214,160,.9)"; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); } }
    { const m = ORT["prof.mitarbeiter"]; if (m && drin(m.x, m.y, 260)) { g.globalCompositeOperation = "lighter"; const h = g.createRadialGradient(m.x, m.y, 0, m.x, m.y, 240); h.addColorStop(0, "rgba(255,200,110,.16)"); h.addColorStop(1, "rgba(255,200,110,0)"); g.save(); g.translate(m.x, m.y); g.scale(1, 0.5); g.translate(-m.x, -m.y); g.fillStyle = h; g.fillRect(m.x - 240, m.y - 240, 480, 480); g.restore(); g.globalCompositeOperation = "source-over"; } }
    // les maisons : de l'arrière vers l'avant
    const still0 = PLAN_BILD(); for (const z of ZELLEN) { if (!drin(z.x, z.y, 90)) continue; const { x, y, h, i, j } = z, r2 = hash(i, j, 1), r3 = hash(i, j, 2), fa = a * (0.7 + r3 * 0.12), fb = fa / 2, hell = (0.86 + r2 * 0.3) * (still0 ? 0.72 : 1), hell2 = still0 ? 0.6 : 1, an0 = still0 ? z.an * 0.36 : z.an;
      if (z.geist) { g.setLineDash([3, 3]); g.strokeStyle = "rgba(170,225,245,.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x - fa, y); g.lineTo(x, y + fb); g.lineTo(x + fa, y); g.lineTo(x + fa, y - h); g.lineTo(x, y - fb - h); g.lineTo(x - fa, y - h); g.closePath(); g.moveTo(x - fa, y - h); g.lineTo(x, y + fb - h); g.lineTo(x + fa, y - h); g.moveTo(x, y + fb - h); g.lineTo(x, y + fb); g.stroke(); g.setLineDash([]); poly([[x - fa, y - h], [x, y - fb - h], [x + fa, y - h], [x, y + fb - h]], "rgba(150,210,235,.07)"); continue; }
      g.fillStyle = "rgba(3,10,16,.5)"; g.beginPath(); g.ellipse(x + 4, y + 2.5, fa * 1.08, fb * 1.08, 0, 0, 7); g.fill();
      kasten(x, y, fa, fb, h, hell, z.ton);
      if (!z.lohn) for (let k = 5; k < h - 2.5; k += 5) for (let u = 0; u < 3; u += 1) { const t = 0.17 + u * 0.3; for (let seite = 0; seite < 2; seite += 1) { const q = hash(i * 7 + u, j * 5 + Math.round(k), seite + 3);
        if (q < an0) { const al = ((0.6 + (q / z.an) * 0.4) * hell2).toFixed(2); g.fillStyle = z.lf === 1 ? `rgba(214,238,255,${al})` : z.lf === 2 ? `rgba(120,228,205,${al})` : `rgba(255,${206 + (Math.round(q * 300) % 30)},${140 + (Math.round(q * 900) % 40)},${al})`; } else if (h > 22) g.fillStyle = "rgba(130,180,205,.11)"; else continue;
        const wx = seite ? x + t * fa : x - fa + t * fa, wy = seite ? y + fb - t * fb - k : y + t * fb - k, s = seite ? -0.5 : 0.5; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + 3, wy + 3 * s); g.lineTo(wx + 3, wy + 3 * s - 2.6); g.lineTo(wx, wy - 2.6); g.closePath(); g.fill(); } }
      if (h > 34) kasten(x - 2, y - h - 1, fa * 0.36, fb * 0.36, 4 + r3 * 5, hell, z.ton); else if (h > 16 && r3 < 0.45) kasten(x + 3, y - h, fa * 0.24, fb * 0.24, 2.6, hell, z.ton); }
    // la lumière de la ville : un halo chaud sur chaque quartier, la brume en haut, la vignette
    g.globalCompositeOperation = "lighter"; VIERTEL.forEach((v, ort) => { const o = ORT[ort]; if (!o || v.n < 8) return; const r = 70 + Math.sqrt(v.n) * 17; if (!drin(o.x, o.y, r)) return; const h = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, r); h.addColorStop(0, "rgba(255,190,120,.075)"); h.addColorStop(1, "rgba(255,190,120,0)"); g.fillStyle = h; g.fillRect(o.x - r, o.y - r, r * 2, r * 2); }); g.globalCompositeOperation = "source-over";
    // DESIGN PREMIUM 1218 (PL.design) : ni brume ni vignette — la ville nette jusqu'aux bords (le « voile » dont parlait le Chef)
    if (!PL.design) { const dunst = g.createLinearGradient(0, 0, 0, H * 0.2); dunst.addColorStop(0, "rgba(9,30,44,.55)"); dunst.addColorStop(1, "rgba(9,30,44,0)"); g.fillStyle = dunst; g.fillRect(0, 0, W, H * 0.2); }
    [[0, 0, 110, 0, 1], [W, 0, W - 110, 0, 1], [0, 0, 0, 80, 0], [0, H, 0, H - 80, 0]].forEach(([x0, y0, x1, y1, hor]) => { const r = g.createLinearGradient(x0, y0, x1, y1); r.addColorStop(0, "#050D14"); r.addColorStop(1, "rgba(5,13,20,0)"); g.fillStyle = r; if (hor) g.fillRect(Math.min(x0, x1), 0, 110, H); else g.fillRect(0, Math.min(y0, y1), W, 80); });
    if (!PL.design) { const v = g.createRadialGradient(W / 2, H * 0.5, 760, W / 2, H * 0.5, 1700); v.addColorStop(0, "rgba(5,14,21,0)"); v.addColorStop(1, "rgba(5,14,21,.82)"); g.fillStyle = v; g.fillRect(0, 0, W, H); }
  }

  // ---------- les branchements du système (SVG, par-dessus la ville) ----------
  const KNAPP = new Set(), WEG = new Set(); let entzerrNoetig = false;
  let DECKEN = [], SCHIRM = null;   // DESIGN PREMIUM 1218 : les panneaux de verre posés sur la ville (p9-design.js) ; clé AUS : vide
  let host, cv, cache = null, S0 = 1, svg, welt, gLinie, gWeg, gLicht, gKreis, gOrt, gHaus, gChip, gFx, cam = { x: W / 2, y: H / 2, k: 0.5 }, ziel = null, einsatz = { l: 0, r: 0, o: 0, u: 0 }, HOERER = {}, gewaehlt = null, fokusSet = null, LOD = "", SKAL = 0, PROBE = null, schmutz = true, scharfNoetig = false, ruhe = 0;
  const bereitOrt = new Map(), CHIP = new Map(), ZST = new Map(), MARKEN = new Map(), PZEILE = new Map(); let LINIEN = [], gBezug = null, BEZUG = [];
  const an = (name, fn) => { (HOERER[name] = HOERER[name] || []).push(fn); };
  const ruf = (name, ...arg) => (HOERER[name] || []).forEach((f) => { try { f(...arg); } catch (e) { console.error(e); } });
  const rund = (pts, r = 14) => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length - 1; i += 1) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const a = Math.min(r, Math.hypot(x1 - x0, y1 - y0) / 2), b = Math.min(r, Math.hypot(x2 - x1, y2 - y1) / 2); const ux = (x1 - x0) / (Math.hypot(x1 - x0, y1 - y0) || 1), uy = (y1 - y0) / (Math.hypot(x1 - x0, y1 - y0) || 1), vx = (x2 - x1) / (Math.hypot(x2 - x1, y2 - y1) || 1), vy = (y2 - y1) / (Math.hypot(x2 - x1, y2 - y1) || 1); d += ` L${(x1 - ux * a).toFixed(1)} ${(y1 - uy * a).toFixed(1)} Q${x1} ${y1} ${(x1 + vx * b).toFixed(1)} ${(y1 + vy * b).toFixed(1)}`; } const l = pts[pts.length - 1]; return `${d} L${l[0]} ${l[1]}`; };
  const rundZu = (pts, r) => { const n = pts.length, k = []; for (let i = 0; i < n; i += 1) { const p = pts[i], v = pts[(i - 1 + n) % n], w = pts[(i + 1) % n], lv = Math.hypot(v[0] - p[0], v[1] - p[1]), lw = Math.hypot(w[0] - p[0], w[1] - p[1]), rv = Math.min(r, lv / 2), rw = Math.min(r, lw / 2); k.push([[p[0] + ((v[0] - p[0]) / lv) * rv, p[1] + ((v[1] - p[1]) / lv) * rv], p, [p[0] + ((w[0] - p[0]) / lw) * rw, p[1] + ((w[1] - p[1]) / lw) * rw]]); }
    return `${k.map(([e, p, f], i) => `${i ? "L" : "M"}${f1(e[0])} ${f1(e[1])}Q${p[0]} ${p[1]} ${f1(f[0])} ${f1(f[1])}`).join("")}Z`; };
  // un bâtiment isométrique : deux façades, un toit, des fenêtres allumées, une arête lumineuse. p, q : demi-longueurs en cellules le long des deux axes
  function quader(x, y, p, q, h, o = {}) {
    const P1 = [x - (p + q) * a, y + (q - p) * b], P2 = [x + (p - q) * a, y + (p + q) * b], P3 = [x + (p + q) * a, y + (p - q) * b], P4 = [x + (q - p) * a, y - (p + q) * b];
    const saat = Math.round(o.saat || 1), anT = o.an == null ? 0.55 : o.an; let fen = "";
    if (o.fenster !== false && h > 9) { const nl = Math.max(1, Math.floor((P2[0] - P1[0]) / 7)), nr = Math.max(1, Math.floor((P3[0] - P2[0]) / 7));
      for (let k = 5; k < h - 3; k += 6.5) {
        for (let c = 0; c < nl; c += 1) { const t = (c + 0.5) / nl, r1 = hash(c, Math.round(k), saat); if (r1 < anT) fen += `<path d="M${f1(P1[0] + t * (P2[0] - P1[0]) - 1.8)} ${f1(P1[1] + t * (P2[1] - P1[1]) - k - 0.9)}l3.6 1.8v-3.2l-3.6 -1.8z" fill="${o.licht || "#FFE3AE"}" fill-opacity="${Math.min(1, 0.55 + r1 * 0.8).toFixed(2)}"/>`; }
        for (let c = 0; c < nr; c += 1) { const t = (c + 0.5) / nr, r2 = hash(c, Math.round(k), saat + 9); if (r2 < anT * 0.8) fen += `<path d="M${f1(P2[0] + t * (P3[0] - P2[0]) - 1.8)} ${f1(P2[1] + t * (P3[1] - P2[1]) - k + 0.9)}l3.6 -1.8v-3.2l-3.6 1.8z" fill="${o.licht2 || "#DDF3FF"}" fill-opacity="${Math.min(1, 0.35 + r2 * 0.6).toFixed(2)}"/>`; } } }
    return `<path d="M${f1(P1[0])} ${f1(P1[1])}L${f1(P2[0])} ${f1(P2[1])}V${f1(P2[1] - h)}L${f1(P1[0])} ${f1(P1[1] - h)}z" fill="${o.l || "#1F3D52"}"/><path d="M${f1(P2[0])} ${f1(P2[1])}L${f1(P3[0])} ${f1(P3[1])}V${f1(P3[1] - h)}L${f1(P2[0])} ${f1(P2[1] - h)}z" fill="${o.r || "#132A3B"}"/>${fen}<path d="M${f1(P1[0])} ${f1(P1[1] - h)}L${f1(P4[0])} ${f1(P4[1] - h)}L${f1(P3[0])} ${f1(P3[1] - h)}L${f1(P2[0])} ${f1(P2[1] - h)}z" fill="${o.t || "#2F5870"}"${o.tDeck != null ? ` fill-opacity="${o.tDeck}"` : ""}/>${o.kante ? `<path d="M${f1(P1[0])} ${f1(P1[1] - h)}L${f1(P2[0])} ${f1(P2[1] - h)}L${f1(P3[0])} ${f1(P3[1] - h)}" fill="none" stroke="${o.kante}" stroke-width="${o.kanteB || 1.6}" stroke-linejoin="round"${o.glut ? ' filter="url(#k-glut)"' : ""}/>` : ""}`;
  }
  const block = (x, y, aa, h, o) => quader(x, y, aa / (2 * a), aa / (2 * a), h, o);
  // une voie : lit sombre, lueur, deux rails, traverses
  const gleisStr = (d, o) => { const dk = o.deck == null ? 1 : o.deck; return `<path d="${d}" fill="none" stroke="#071620" stroke-opacity=".88" stroke-width="${o.b + 12}" stroke-linecap="round" stroke-linejoin="round"/>${o.glut ? `<path d="${d}" fill="none" stroke="${o.glut}" stroke-opacity=".26" stroke-width="${o.b + 9}" stroke-linecap="round" stroke-linejoin="round"/>` : ""}<path d="${d}" fill="none" stroke="${o.farbe}" stroke-opacity="${dk}" stroke-width="${o.b}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#0A1B27" stroke-width="${f1(o.b - 3.4)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${o.farbe}" stroke-opacity="${f1(dk * 0.45)}" stroke-width="${f1(o.b - 3.4)}" stroke-dasharray="1.6 7" stroke-linejoin="round"/>`; };
  const P = (g) => pt(g[0], g[1]), M_ = (p, q) => `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;
  const bogen = (p, q, hub) => { const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2 - (hub == null ? Math.min(160, Math.hypot(q.x - p.x, q.y - p.y) * 0.28) : hub); return `M${f1(p.x)} ${f1(p.y)}Q${f1(mx)} ${f1(my)} ${f1(q.x)} ${f1(q.y)}`; };

  // ---------- les lignes : l'anneau de service, les antennes, l'axe, l'anneau du Zwilling, qui tient quelle gare ----------
  function linienMalen() {
    const T = [], ln = (von, nach, cls, inner) => T.push(`<g class="ln ${cls || ""}" data-von="${von}" data-nach="${nach}">${inner}</g>`);
    ln("bus", "bus", "ln-dienst", gleisStr(rundZu([RK.T, RK.L, RK.B, RK.R].map(P), 34), { b: 7, farbe: STAHL, deck: 0.7 }));
    STICHE.forEach(([p, q, id]) => ln("bus", id, `ln-dienst${id === "prof.lohn" ? " ln-grau" : ""}`, gleisStr(M_(P(p), P(q)), { b: 6, farbe: STAHL, deck: 0.6 })));
    const o = (id) => ORT[id], st = o("org.stimme"), ka = o("ort.kanal"), ma = o("prof.mitarbeiter"), bB = o("bs.B"), t = P(RK.T);
    ln("org.stimme", "bus", "ln-dienst", gleisStr(M_([st.x, st.y], t), { b: 6, farbe: STAHL, deck: 0.7 }));
    ln("bus", "ort.kanal", "ln-dienst", gleisStr(M_(t, [ka.x, ka.y]), { b: 6, farbe: STAHL, deck: 0.7 }));
    ln("ort.kanal", "prof.mitarbeiter", "ln-dienst", gleisStr(M_([ka.x, ka.y], [ma.x, ma.y]), { b: 6, farbe: STAHL, deck: 0.7 }));
    ln("prof.mitarbeiter", "bs.B", "ln-dienst", gleisStr(M_([ma.x, ma.y], [bB.x, bB.y - 26]), { b: 6, farbe: STAHL, deck: 0.6 }));
    // l'anneau du Zwilling : c'est le Regelkreis, il tourne
    ln("zw.tuerme", "zw.tuerme", "ln-kreis", `<ellipse cx="${RING.cx}" cy="${RING.cy}" rx="${RING.rx}" ry="${RING.ry}" fill="none" stroke="#071620" stroke-opacity=".8" stroke-width="15"/><ellipse cx="${RING.cx}" cy="${RING.cy}" rx="${RING.rx}" ry="${RING.ry}" fill="none" stroke="${GLAS}" stroke-opacity=".16" stroke-width="9"/><ellipse cx="${RING.cx}" cy="${RING.cy}" rx="${RING.rx}" ry="${RING.ry}" fill="none" stroke="#BFF1FF" stroke-opacity=".5" stroke-width="1.4"/><ellipse class="dreh" cx="${RING.cx}" cy="${RING.cy}" rx="${RING.rx}" ry="${RING.ry}" fill="none" stroke="#E9FBFF" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="34 126"/>`);
    // qui tient quelle gare ; le Mitarbeiter et le Sakra font l'heure aux gares 3, 4 et 5
    const halt = (von, n, cls) => { const p = o(von), q = o(`g${n}`); if (!p || !q) return; ln(von, `g${n}`, `ln-halt ${cls || ""}`, `<path d="${bogen({ x: p.x, y: p.y - 4 }, { x: q.x, y: q.y - 12 }, 26)}" fill="none" stroke="${p.farbe}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>`); };
    halt("prof.projektmanager", 1); halt("prof.einsatzleiter", 2); halt("prof.einsatzleiter", 3, "l-b"); halt("prof.mitarbeiter", 3); halt("prof.mitarbeiter", 4); halt("prof.sakra", 4, "l-b"); halt("prof.sakra", 5); halt("prof.lnb", 5); halt("prof.lohn", 6, "ln-grau"); halt("prof.statistiker", 7); halt("prof.projektmanager", 7, "l-c");
    // la Geschäftsführung donne le Ziel au Regler
    { const c = o("prof.chefin"), z = o("zw.tuerme"); ln("prof.chefin", "zw.tuerme", "ln-ziel", `<path d="${bogen({ x: c.x, y: c.y - c.hh }, { x: z.x - 30, y: z.y - 120 }, 90)}" fill="none" stroke="#F4F8FB" stroke-opacity=".7" stroke-width="1.5" stroke-dasharray="1 6" stroke-linecap="round"/>`); }
    // une Störung frappe de l'extérieur ; l'avertissement monte à la Vorausschau
    { const ak = appK(), s = o("rk.stoerung"), e = PL.ohneFakezahlen && PL.ohneFakezahlen() && !(ak && ak.engpass) ? null : o(`g${ak ? ak.engpass || 1 : A.kette().engpass || 3}`), v = o("org.voraus"); if (e) ln("rk.stoerung", e.id, "ln-stoer", `<path d="${bogen({ x: s.x, y: s.y - s.hh }, { x: e.x, y: e.y - 14 }, 70)}" fill="none" stroke="${BLAU}" stroke-opacity=".7" stroke-width="1.5" stroke-dasharray="5 6"/>`); ln("rk.stoerung", "org.voraus", "ln-stoer l-b", `<path d="${bogen({ x: s.x, y: s.y - s.hh }, { x: v.x, y: v.y - v.hh }, 240)}" fill="none" stroke="${BLAU}" stroke-opacity=".4" stroke-width="1.2" stroke-dasharray="1 7" stroke-linecap="round"/>`); }
    // les noms des lieux écrits sur le sol
    const boden = (s, g, grad, cls) => { const [x, y] = P(g); T.push(`<text class="t-boden ${cls || ""}" font-size="17" transform="translate(${f1(x)} ${f1(y)}) rotate(${grad})">${PL.esc(s)}</text>`); };
    boden("DER WEG DER STUNDE", [4.2, 43.75], 26.57); boden("8 BEDINGUNGEN", [21.95, 47.9], -26.57); boden("8 BEDINGUNGEN", [43.3, 21.95], 26.57); boden("DRAUSSEN: MITARBEITER UND BAUSTELLEN", [23.95, 41.6], -26.57, "l-b"); T.push(`<text class="t-boden" font-size="17" text-anchor="middle" x="${W / 2}" y="${H - 26}">DAS FUNDAMENT · WORAUF ALLES LÄUFT</text>`);
    gLinie.innerHTML = T.join(""); LINIEN = [...gLinie.querySelectorAll("g.ln")];
    bodenSetzen();
  }
  // BODEN 1219 (clé fix:planspiel_boden_1219, PL.bodenFix) : les textes du sol (couche gLinie) sont peints PAR-DESSUS les maisons
  // du canvas ; relevé PLANSPIEL 19.12. (sonde boden-sonde-1219, carte de prod, 4 largeurs) : DER WEG DER STUNDE 77,6 %, 8 BEDINGUNGEN
  // ouest 69,7 %, DRAUSSEN 53,6 %, DAS FUNDAMENT 75,4 % de leur surface sur des maisons. Option A (COORD 09:29Z) : chacun glisse sur
  // la rue libre la plus proche, même angle, sans masque (19,6 / 0 / 19,5 / 8,1 %). 8 BEDINGUNGEN est (0 %), étiquettes et puces :
  // inchangés. Clé AUS : retour immédiat, le sol d'hier à l'octet. Appelée par linienMalen et par neuZeichnen (après les lectures).
  const BODEN_AN = [["DER WEG DER STUNDE", 26.57, [4.2, 42.45]], ["8 BEDINGUNGEN", -26.57, [21.15, 47.9]], ["DRAUSSEN: MITARBEITER UND BAUSTELLEN", -26.57, [24.45, 41.6]]];
  function bodenSetzen() {
    if (!(PL.bodenFix && PL.bodenFix()) || !gLinie) return;
    gLinie.querySelectorAll("text.t-boden").forEach((t) => {
      const s = t.textContent, tr = t.getAttribute("transform") || "";
      if (!tr) { if (s.startsWith("DAS FUNDAMENT")) t.setAttribute("y", String(H - 6)); return; }
      const r = BODEN_AN.find(([n, grad]) => n === s && tr.endsWith(`rotate(${grad})`)); if (!r) return;
      const [x, y] = P(r[2]); t.setAttribute("transform", `translate(${f1(x)} ${f1(y)}) rotate(${r[1]})`);
    });
  }

  // ---------- le petit réseau ferré : par où un train (un dossier) va d'un bâtiment à un autre ----------
  const KN = new Map(), ANKER = {};
  const kn = (x, y) => { const k = `${f1(x)},${f1(y)}`; if (!KN.has(k)) KN.set(k, { k, x: f1(x), y: f1(y), n: [] }); return KN.get(k); };
  const kante = (p, q) => { const A1 = kn(p[0], p[1]), B1 = kn(q[0], q[1]); if (A1 === B1) return; A1.n.push(B1.k); B1.n.push(A1.k); };
  function netzAnlegen() {
    KN.clear();
    // l'anneau, coupé à chaque antenne
    const seiten = [[RK.T, RK.L], [RK.L, RK.B], [RK.B, RK.R], [RK.R, RK.T]];
    seiten.forEach(([p, q]) => { const auf = STICHE.map((s) => s[1]).filter((s) => (p[0] === q[0] ? s[0] === p[0] && s[1] > Math.min(p[1], q[1]) && s[1] < Math.max(p[1], q[1]) : s[1] === p[1] && s[0] > Math.min(p[0], q[0]) && s[0] < Math.max(p[0], q[0])));
      const kette = [p, ...auf, q].sort((u, v) => (p[0] === q[0] ? u[1] - v[1] : u[0] - v[0])); for (let n = 1; n < kette.length; n += 1) kante(P(kette[n - 1]), P(kette[n])); });
    STICHE.forEach(([p, q, id]) => { kante(P(p), P(q)); ANKER[id] = kn(...P(p)).k; });
    const o = (id) => ORT[id], st = o("org.stimme"), ka = o("ort.kanal"), ma = o("prof.mitarbeiter"), bB = o("bs.B"), y27 = P([27.5, 27.5]);
    kante([st.x, st.y], P(RK.T)); kante(P(RK.T), [ka.x, ka.y]); kante([ka.x, ka.y], y27); kante(y27, [ma.x, ma.y]); kante([ma.x, ma.y], [bB.x, bB.y - 26]);
    ANKER["org.stimme"] = kn(st.x, st.y).k; ANKER["ort.kanal"] = kn(ka.x, ka.y).k; ANKER["prof.mitarbeiter"] = kn(ma.x, ma.y).k; ["bs.A", "bs.B", "bs.C"].forEach((id) => { ANKER[id] = kn(bB.x, bB.y - 26).k; });
    // l'anneau du Zwilling : les organes sont reliés entre eux le long de l'ellipse
    const grade = Object.entries(ORGAN_GRAD).sort((u, v) => u[1] - v[1]);
    grade.forEach(([id, g], n) => { const [nid, ng] = grade[(n + 1) % grade.length], bis = ng > g ? ng : ng + 360; let vor = [o(id).x, o(id).y]; for (let w = g + 12; w < bis - 4; w += 12) { const q = ringPt(w).map(f1); kante(vor, q); vor = q; } kante(vor, [o(nid).x, o(nid).y]); ANKER[id] = kn(o(id).x, o(id).y).k; });
    ANKER["zw.tuerme"] = ANKER["org.haende"]; ANKER["bed.gleis"] = ANKER["ort.kanal"]; ANKER["prof.chefin"] = ANKER["prof.chefin"] || ANKER["org.stimme"];
  }
  function gleisWeg(von, nach) {
    const s = ANKER[ortVon(von)], z = ANKER[ortVon(nach)]; if (!s || !z || s === z) return null;
    const D = new Map([[s, 0]]), V = new Map(), offen = new Set([s]);
    while (offen.size) { let u = null; offen.forEach((k) => { if (u == null || D.get(k) < D.get(u)) u = k; }); offen.delete(u); if (u === z) break; const U1 = KN.get(u); for (const nk of U1.n) { const N1 = KN.get(nk), d = D.get(u) + Math.hypot(N1.x - U1.x, N1.y - U1.y); if (!D.has(nk) || d < D.get(nk)) { D.set(nk, d); V.set(nk, u); offen.add(nk); } } }
    if (!V.has(z)) return null; const pts = []; for (let k = z; k; k = V.get(k)) pts.unshift([KN.get(k).x, KN.get(k).y]);
    return rund(pts, 16);
  }

  // ---------- le chemin de l'heure : la voie principale, ses lumières dorées ----------
  let SEGP = [], LICHTER = [];
  function wegMalen() {
    gWeg.textContent = ""; gLicht.textContent = ""; SEGP = []; LICHTER = [];
    const k = appK() || (PL.kette ? PL.kette() : null), G = (n) => (k ? k.glieder[n - 1] : A.glied(n)), std = (g) => (g.ist != null ? g.ist : g.stunden), basis = G(1).gemessen ? std(G(1)) : null;
    const HP = [pt(0.2, 42.5)]; for (let n = 1; n <= 7; n += 1) HP.push([ORT[`g${n}`].x, ORT[`g${n}`].y]); HP.push(pt(42.5, 0.2));
    let s = ""; for (let n = 0; n < 8; n += 1) { const gem = G(Math.max(1, n)).gemessen && G(Math.min(7, n + 1)).gemessen; s += gleisStr(M_(HP[n], HP[n + 1]), { b: 11, farbe: gem ? MINT : "#B4C6D4", deck: gem ? 1 : 0.85, glut: gem ? MINT : null }); }
    gWeg.innerHTML = s;
    for (let i = 0; i < 6; i += 1) { const ga = G(i + 1), gb = G(i + 2), gem = ga.gemessen && gb.gemessen, br = gem && basis ? (PLAN() ? 2.5 + 9.5 : 1.2 + 3.4) * (std(gb) / basis) : 0;
      const p = el("path", { d: M_(HP[i + 1], HP[i + 2]), class: gem ? "weg-voll" : "weg-leer", fill: "none", "stroke-width": br.toFixed(1) }, gWeg); SEGP.push(p);
      if (gem) { const n = Math.max(3, Math.round(9 * (std(ga) / basis))), fehlt = Math.max(0, std(ga) - std(gb)), nw = Math.round(n * (fehlt / (std(ga) || 1))); for (let j = 0; j < n; j += 1) LICHTER.push({ seg: i, t: j / n, v: 0.085 + (j % 3) * 0.006, wartet: j < nw, c: el("circle", { r: 4.2, class: j < nw ? "licht licht-w" : "licht" }, gLicht) }); }
      else for (let j = 0; j < 3; j += 1) LICHTER.push({ seg: i, t: j / 3, v: 0.07, leer: true, c: el("circle", { r: 3.4, class: "licht licht-leer" }, gLicht) }); }
  }

  // ---------- les grands bâtiments : un lieu réel chacun ----------
  // A62 (VISUEL 1219, TERRAIN : « un clic sur un bâtiment ouvre le VOISIN ») : la zone de clic d'un lieu suit son dessin isométrique
  // (le prisme : base en losange, toit en losange) au lieu du rectangle qui l'entourait — ses coins couvraient les bâtiments voisins,
  // et le dernier dessiné prenait le clic. Marge de 6 unités tout autour.
  const trefferOrt = (o) => { const m = 6, x = o.x, y = o.y, aa = o.aa, hh = o.hh; return `<polygon class="treffer" points="${[[x - aa - m, y], [x, y + aa / 2 + m], [x + aa + m, y], [x + aa + m, y - hh], [x, y - hh - aa / 2 - m], [x - aa - m, y - hh]].map(([u, v]) => `${f1(u)},${f1(v)}`).join(" ")}"/>`; };
  const ringe = (o) => `<ellipse cx="${o.x}" cy="${o.y}" rx="${f1(o.aa * 1.75)}" ry="${f1(o.aa * 0.875)}" fill="none" stroke="${o.farbe}" stroke-opacity=".22" stroke-width="1.5"/><ellipse cx="${o.x}" cy="${o.y}" rx="${f1(o.aa * 1.28)}" ry="${f1(o.aa * 0.64)}" fill="${o.farbe}" fill-opacity=".10" stroke="${o.farbe}" stroke-opacity=".5" stroke-width="1.5"/><ellipse cx="${o.x + 4}" cy="${o.y + 3}" rx="${f1(o.aa * 1.2)}" ry="${f1(o.aa * 0.6)}" fill="#02080D" fill-opacity=".45"/>`;
  function turmStr(o) {
    const x = o.x, y = o.y, h = o.hh, aa = 24, x2 = x + 50, y2 = y + 16, h2 = 150, a2 = 18;
    const glas = (gx, gy, ga, gh, saat) => { const gb = ga / 2; let fen = ""; for (let r = 0; r * 11.6 < gh - 22; r += 1) for (let c = 0; c < 3; c += 1) { const ky = gy - 14 - r * 11.6, t = 0.16 + c * 0.28; if (hash(r, c, saat) < 0.66) fen += `<path d="M${f1(gx - ga + t * ga)} ${f1(ky + t * gb)}l4.6 2.3v-6l-4.6 -2.3z" fill="#FFF1CC" fill-opacity="${(0.55 + hash(r, c, saat + 1) * 0.45).toFixed(2)}"/>`; if (hash(r, c, saat + 2) < 0.5) fen += `<path d="M${f1(gx + t * ga)} ${f1(ky + gb - t * gb)}l4.6 -2.3v-6l-4.6 2.3z" fill="#E9FBFF" fill-opacity="${(0.35 + hash(r, c, saat + 3) * 0.4).toFixed(2)}"/>`; }
      let etagen = ""; for (let k = 22; k < gh; k += 23.2) etagen += `<path d="M${gx - ga} ${f1(gy - k)}L${gx} ${f1(gy + gb - k)}L${gx + ga} ${f1(gy - k)}" fill="none" stroke="#06202E" stroke-opacity=".35" stroke-width="1"/>`;
      return `<path d="M${gx - ga} ${gy}L${gx} ${gy + gb}V${gy + gb - gh}L${gx - ga} ${gy - gh}z" fill="url(#k-glasL)" fill-opacity=".92"/><path d="M${gx} ${gy + gb}L${gx + ga} ${gy}V${gy - gh}L${gx} ${gy + gb - gh}z" fill="url(#k-glasR)" fill-opacity=".94"/>${etagen}${fen}<path d="M${gx - ga} ${gy - gh}L${gx} ${gy - gb - gh}L${gx + ga} ${gy - gh}L${gx} ${gy + gb - gh}z" fill="#E6FBFF"/><path d="M${gx - ga} ${gy - gh}L${gx} ${gy + gb - gh}L${gx + ga} ${gy - gh}" fill="none" stroke="#FFFFFF" stroke-width="1.6" filter="url(#k-glut)"/>`; };
    return `<ellipse cx="${x + 22}" cy="${y + 10}" rx="112" ry="56" fill="#7FE3FF" fill-opacity=".08"/><ellipse cx="${x + 22}" cy="${y + 10}" rx="84" ry="42" fill="none" stroke="#9FEAFF" stroke-opacity=".3"/><ellipse cx="${x + 26}" cy="${y + 14}" rx="64" ry="32" fill="#02080D" fill-opacity=".5"/><path d="M${x - 15} ${y - h}L${x - 38} ${y - h - 104}H${x + 38}L${x + 15} ${y - h}z" fill="url(#k-strahl)"/>
${glas(x2, y2, a2, h2, 31)}${[46, 84, 116].map((k) => `<path d="M${x + 6} ${y + 6 - k}L${x2 - 6} ${y2 - 4 - k}" stroke="#DFF8FF" stroke-width="3" stroke-linecap="round"/>`).join("")}${glas(x, y, aa, h, 77)}
<path d="M${x} ${y - h - 2}v-26" stroke="#DDF6FF" stroke-width="1.6"/><circle class="bake" cx="${x}" cy="${y - h - 30}" r="3.4" fill="#FFFFFF" filter="url(#k-glut)"/><path d="M${x2} ${y2 - h2 - 2}v-14" stroke="#DDF6FF" stroke-width="1.3"/><circle cx="${x2}" cy="${y2 - h2 - 17}" r="2.2" fill="#FF6A5E"/>`;
  }
  function bahnhofStr(o) {
    const n = o.n, p = n < 4 ? 1.3 : n > 4 ? 0.62 : 0.95, q = n < 4 ? 0.62 : n > 4 ? 1.3 : 0.95, ak = appK(), k = ak || (PL.kette ? PL.kette() : null), g = ak ? { ...A.glied(n), ...ak.glieder[n - 1] } : A.glied(n), eng = (k ? k.engpass : A.kette().engpass) === n;
    const f = n === 6 ? "#7D8590" : !g.gemessen ? GRAU : eng ? ROT : g.verlust > 0 ? GELB : MINT; o.zf = f; o.eng = eng; const matt = n === 6 || !g.gemessen, x = o.x, y = o.y, pp = p + 0.14, qq = q + 0.14, hd = 15.5;
    const D = [[x - (pp + qq) * a, y + (qq - pp) * b - hd], [x + (qq - pp) * a, y - (pp + qq) * b - hd], [x + (pp + qq) * a, y + (pp - qq) * b - hd], [x + (pp - qq) * a, y + (pp + qq) * b - hd]].map((c) => c.map(f1));
    return `${eng ? `<ellipse class="puls${ak ? " echt" : ""}" cx="${x}" cy="${y}" rx="58" ry="29" fill="none" stroke="${ROT}" stroke-width="2.6"/>` : ""}<ellipse cx="${x}" cy="${y}" rx="64" ry="32" fill="none" stroke="${f}" stroke-opacity=".22" stroke-width="1.5"/><ellipse cx="${x + 4}" cy="${y + 4}" rx="50" ry="25" fill="#02080D" fill-opacity=".45"/>${quader(x, y, p, q, 12, { saat: n, an: 0.75, l: "#22404F", r: "#152C3A", t: "#1A3443" })}<path d="M${D[0]}L${D[3]}L${D[2]}v2.4L${D[3][0]} ${D[3][1] + 2.4}L${D[0][0]} ${D[0][1] + 2.4}z" fill="#0A1B27" fill-opacity=".75"/><path d="M${D[0]}L${D[1]}L${D[2]}L${D[3]}z" fill="${f}" fill-opacity="${matt ? 0.45 : 0.94}"${matt ? "" : ' filter="url(#k-glut)"'}/>`;
  }
  function kanalStr(o) {
    const x = o.x, y = o.y, h = o.hh; let s = `${ringe(o)}${block(x, y, 15, 12, { saat: 3, an: 0.85, t: "#2F5870" })}<path d="M${x - 8} ${y - 12}L${x} ${y - h}L${x + 8} ${y - 12}" fill="none" stroke="#BFD8E6" stroke-width="1.6" stroke-linejoin="round"/>`;
    for (let k = 14; k < h - 22; k += 17) { const w1 = 8 * (1 - (k - 12) / (h - 12)), w2 = 8 * (1 - (k + 5) / (h - 12)); s += `<path d="M${f1(x - w1)} ${y - k}L${f1(x + w2)} ${y - k - 17}M${f1(x + w1)} ${y - k}L${f1(x - w2)} ${y - k - 17}" stroke="#8FB3C6" stroke-width="1" fill="none"/>`; }
    [13, 23, 33].forEach((r, n) => { const c = r * 0.72; s += `<path class="welle w${n}" d="M${f1(x + c)} ${f1(y - h - 3 - c)}A${r} ${r} 0 0 1 ${f1(x + c)} ${f1(y - h - 3 + c)}M${f1(x - c)} ${f1(y - h - 3 - c)}A${r} ${r} 0 0 0 ${f1(x - c)} ${f1(y - h - 3 + c)}" fill="none" stroke="#BFE3F5" stroke-opacity="${(0.8 - n * 0.22).toFixed(2)}" stroke-width="1.7" stroke-linecap="round"/>`; });
    return `${s}<circle class="bake" cx="${x}" cy="${y - h - 3}" r="3.6" fill="#FFFFFF" filter="url(#k-glut)"/>`;
  }
  function bauStr(o) {
    const cx = o.x, cy = o.y, la = 46, lb = 23, kx = cx - 20, ky = cy - 3, kh = 62, gi = []; for (let k = 0; k < kh - 6; k += 9) gi.push(`M${kx - 3} ${ky - k}L${kx + 3} ${ky - k - 9}M${kx + 3} ${ky - k}L${kx - 3} ${ky - k - 9}`);
    return `<path d="M${cx - la} ${cy}L${cx} ${cy - lb}L${cx + la} ${cy}L${cx} ${cy + lb}z" fill="#1B2A33"/><path d="M${cx - la + 8} ${cy}L${cx} ${cy - lb + 4}L${cx + la - 8} ${cy}L${cx} ${cy + lb - 4}z" fill="#24343D"/>
${block(cx + 20, cy - 3, 10, 8, { fenster: false, l: "#D9772B", r: "#A9571A", t: "#F29A4A" })}${block(cx + 7, cy + 7, 11, 8, { fenster: false, l: "#3B82B8", r: "#27608C", t: "#5BA3D6" })}${block(cx - 30, cy + 2, 9, 7, { an: 0.9, l: "#DCE3E8", r: "#AEB9C1", t: "#F1F5F7" })}<path d="M${cx - 9} ${cy + 14}l7 -11 8 11z" fill="#8C979F"/>
<path d="M${kx - 3} ${ky}V${ky - kh}M${kx + 3} ${ky}V${ky - kh}${gi.join("")}" stroke="#F2B632" stroke-width="1.4" fill="none"/><path d="M${kx - 22} ${ky - kh}L${kx} ${ky - kh - 14}L${kx + 60} ${ky - kh - 22}M${kx - 22} ${ky - kh}L${kx + 60} ${ky - kh - 22}" stroke="#F2B632" stroke-width="2.2" fill="none" stroke-linejoin="round"/><rect x="${kx - 28}" y="${ky - kh - 3}" width="9" height="7" fill="#55616B"/>
<path d="M${kx + 38} ${ky - kh - 16}v30" stroke="#C9D4DC" stroke-width="1"/><rect x="${kx + 34}" y="${ky - kh + 14}" width="8" height="6" rx="1" fill="#C9D4DC"/><circle class="bake" cx="${kx}" cy="${ky - kh - 16}" r="2.6" fill="#FF6A5E"/>
<path d="M${cx - la} ${cy}L${cx} ${cy + lb}L${cx + la} ${cy}" fill="none" stroke="#F4F4F0" stroke-width="2.6" stroke-dasharray="6 6"/><path d="M${cx - la} ${cy}L${cx} ${cy + lb}L${cx + la} ${cy}" fill="none" stroke="#E0342A" stroke-width="2.6" stroke-dasharray="6 6" stroke-dashoffset="6"/>`;
  }
  function brueckeStr(o) {
    const r = o.reihe, Q = (s, t) => (o.links ? pt(s, t) : pt(t, s)).map(f1), A1 = Q(19.7, r - 0.27), A2 = Q(23.3, r - 0.27), B2 = Q(23.3, r + 0.27), B1 = Q(19.7, r + 0.27), grau = appBed(o), ok = grau || !(bedOffen(o) > 0), f = grau ? GRAU : ok ? MINT : GELB, S1 = Q(19.9, r - 0.3), S2 = Q(19.9, r + 0.3), S = Q(19.9, r);
    const arm = ok ? `<path d="M${S1[0]} ${S1[1] - 11}L${f1(S1[0] + (S2[0] - S1[0]) * 0.35)} ${f1(S1[1] - 34)}" stroke="#F4F8FB" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M${S1[0]} ${S1[1] - 10}L${S2[0]} ${S2[1] - 10}" stroke="#F4F8FB" stroke-width="3" stroke-linecap="round"/><path d="M${S1[0]} ${S1[1] - 10}L${S2[0]} ${S2[1] - 10}" stroke="${ROT}" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="butt"/>`;
    return `<path d="M${A1}L${A2}L${B2}L${B1}z" fill="#21404F" stroke="rgba(200,235,250,.4)" stroke-width="1"/><path d="M${A1[0]} ${A1[1] - 5}L${A2[0]} ${A2[1] - 5}M${B1[0]} ${B1[1] - 5}L${B2[0]} ${B2[1] - 5}" stroke="#9FC3D6" stroke-opacity=".8" stroke-width="1.2"/><path d="M${S1[0]} ${S1[1]}v-13" stroke="#DDE9F0" stroke-width="2.4" stroke-linecap="round"/>${arm}<circle cx="${S[0]}" cy="${S[1] - 20}" r="10" fill="${f}" fill-opacity=".2"/><circle cx="${S[0]}" cy="${S[1] - 20}" r="3.6" fill="${f}"/>`;
  }
  const stoerStr = (o) => `<ellipse cx="${o.x}" cy="${o.y}" rx="52" ry="26" fill="${BLAU}" fill-opacity=".06" stroke="${BLAU}" stroke-opacity=".5" stroke-dasharray="4 5"/><ellipse cx="${o.x + 3}" cy="${o.y + 3}" rx="20" ry="10" fill="#02080D" fill-opacity=".45"/>${block(o.x, o.y, 13, 10, { fenster: false, l: "#1B3046", r: "#12233A", t: "#27466A" })}<path d="M${o.x} ${o.y - 10}V${o.y - 62}" stroke="#9CCBFF" stroke-width="2"/><g transform="translate(${o.x} ${o.y - 80})"><path d="M0 -22L20 0L0 22L-20 0z" fill="#0E2238" stroke="${BLAU}" stroke-width="2"/><g class="ic ic-blitz" transform="translate(-11 -11) scale(.92)">${BILD.blitz}</g></g>`;
  function hallStr(o) { let s = `<ellipse cx="${o.x + 5}" cy="${o.y + 5}" rx="92" ry="46" fill="#02080D" fill-opacity=".4"/>${quader(o.x, o.y, 2.1, 0.95, o.hh, { saat: o.x, an: 0.5, l: "#22323F", r: "#16242F", t: "#2B4254", kante: "#9FB6C6", kanteB: 1.1 })}`; for (let k = -3; k <= 3; k += 1) { const cx = f1(o.x + k * 0.52 * a), cy = f1(o.y + k * 0.52 * b - o.hh); s += `<path d="M${cx - 8} ${cy}L${cx} ${cy - 4}L${cx + 8} ${cy}L${cx} ${cy + 4}z" fill="#FFE3AE" fill-opacity="${(0.35 + hash(k, 3, Math.round(o.x)) * 0.5).toFixed(2)}"/>`; } return s; }
  function heldMalen(id) {
    const o = ORT[id], i = PL.info(id) || { name: id }, g = el("g", { class: `o o-${o.art}${o.lohn ? " o-lohn" : ""}`, tabindex: 0, role: "button", "aria-label": `${i.name}${i.kurz ? `: ${i.kurz}` : ""}` }, gOrt); g.dataset.o = id;
    let s = "";
    if (o.art === "turm") s = turmStr(o);
    else if (o.art === "organ") s = `${ringe(o)}${block(o.x, o.y, o.aa, o.hh, { saat: o.x, an: 0.72, l: "url(#k-glasL)", r: "url(#k-glasR)", t: "#E6FBFF", licht: "#FFF1CC", licht2: "#F4FDFF", kante: "#FFFFFF", kanteB: 1.4 })}`;
    else if (o.art === "profil" && PLAN_BILD() && PL.planBau && (s = PL.planBau(id.slice(5), { x: o.x, y: o.y, h: o.hh, f: o.farbe, a, b, quader }) || "")) s = `${ringe(o)}${s}`;
    else if (o.art === "profil") s = `${ringe(o)}${block(o.x, o.y, o.aa, o.hh, { saat: o.x + o.y, an: o.lohn ? 0.08 : 0.62, l: o.lohn ? "#2B3138" : "#1F3D52", r: o.lohn ? "#1D2228" : "#132A3B", t: o.farbe, tDeck: o.lohn ? 0.5 : 0.96, kante: o.lohn ? null : o.farbe, kanteB: 1.5 })}`;
    else if (o.art === "mensch" && id === "prof.mitarbeiter") s = `<ellipse cx="${o.x}" cy="${o.y}" rx="150" ry="75" fill="${GOLD}" fill-opacity=".07" stroke="${GOLD}" stroke-opacity=".5" stroke-width="1.6"/><ellipse cx="${o.x}" cy="${o.y}" rx="116" ry="58" fill="none" stroke="${GOLD}" stroke-opacity=".35" stroke-dasharray="2 7" stroke-linecap="round" stroke-width="1.6"/><ellipse cx="${o.x + 5}" cy="${o.y + 4}" rx="60" ry="30" fill="#02080D" fill-opacity=".5"/>${block(o.x, o.y, o.aa, o.hh, { saat: 5, an: 0.8, t: GOLD, tDeck: 0.97, kante: "#FFF1CC", kanteB: 1.8, glut: true })}`;
    else if (o.art === "mensch") s = `${ringe(o)}${block(o.x, o.y, o.aa, o.hh, { saat: 8, an: 0.7, t: o.farbe, tDeck: 0.96, kante: o.farbe, kanteB: 1.4 })}`;
    else if (o.art === "bahnhof") s = bahnhofStr(o);
    else if (o.art === "kanal") s = kanalStr(o);
    else if (o.art === "baustelle") s = appBau(o) === false ? "" : bauStr(o);   // HOTFIX 16.12 : dans l'app, un chantier seulement pour un vrai projet lu
    else if (o.art === "bedingung") s = brueckeStr(o);
    else if (o.art === "aussen") s = stoerStr(o);
    else if (o.art === "boden") s = hallStr(o);
    else if (o.art === "sammel") s = `<circle cx="${o.x}" cy="${o.y}" r="12" fill="#0A1B27" stroke="${MINT}" stroke-width="2"/><text x="${o.x}" y="${o.y + 4.6}" text-anchor="middle" font-size="13" class="chip-n">8</text>`;
    g.innerHTML = `${s}${trefferOrt(o)}`;
    if (o.art === "baustelle" && appBau(o) === false) g.style.display = "none";
    bereitOrt.set(id, [g]);
  }

  // ---------- les étiquettes : toujours lisibles (elles gardent leur taille à l'écran), leur contenu grandit avec le zoom ----------
  const ZWANG = new Set();
  function chipInhalt(id) {
    const o = ORT[id], i = PL.info(id) || { name: id }, fern = LOD === "0", weit = LOD !== "a" && !fern, zwN = ZWANG.has(id), zw = gewaehlt === id || PZEILE.has(id), Z = []; let marke = { b: "person" }, name = i.name, farbe = o.farbe;
    if (o.art === "bahnhof") { const n = o.n, k = PROBE || (PL.kette ? PL.kette() : null), G = k ? k.glieder[n - 1] : null, g = A.glied(n); marke = { t: String(n) }; name = g.label; farbe = o.zf;
      Z.push([g.gemessen ? `${PL.std(g.stunden)}${o.eng ? " · hier hakt es" : ""}` : "nicht gemessen", o.eng ? "z-rot" : g.gemessen ? "z-wert" : "z-leer"]);
      if ((weit || PROBE || zw) && G && G.zielAnteil != null) Z.push([`Ziel ${PL.zahl(Math.round(G.zielAnteil * 1000) / 10)} %${G.zielStd != null ? ` · ${PL.std(G.zielStd)}` : ""}${PROBE && G.gemessen && G.unterZiel != null ? (G.unterZiel > 0 ? ` · ${PL.zahl(G.unterZiel)} Std. darunter` : " · im Ziel") : ""}`, PROBE ? "z-probe" : "z-leise"]);
      if (n === 6 && weit) Z.push(["Lohn bleibt außen", "z-leer"]); }
    else if (o.art === "profil") { if (o.lohn) { marke = { b: "schloss" }; Z.push(["bleibt außen · ohne Link", "z-leer"]); } else if ((weit || zw) && i.kurz) Z.push([i.kurz, "z-leise"]); }
    else if (o.art === "organ") { marke = { b: id }; if ((weit || zw) && i.kurz) Z.push([i.kurz, "z-leise"]); if (id === "org.haende" && PL.motor && (weit || zw)) Z.push([`Stufe ${PL.motor.selbstGlobal()} von 5`, "z-wert"]); }
    else if (o.art === "turm") { marke = { t: "Z" }; name = "Der Zwilling"; Z.push(["Regler · vergleicht mit dem Ziel", "z-leise"]); }
    else if (o.art === "mensch") { marke = { b: id === "prof.sakra" ? "schild" : "person" }; if (id === "prof.mitarbeiter" || weit || zw) Z.push([id === "prof.sakra" ? "meldet das Team" : i.kurz, "z-leise"]); }
    else if (o.art === "kanal") { marke = { b: "glocke" }; if (weit || zw) Z.push([i.kurz, "z-leise"]); }
    else if (o.art === "baustelle" && appBauV() !== undefined) { if (id !== "bs.B") return null; const c = PL.bauChip ? PL.bauChip() : null; if (!c) return null; marke = { b: "kran" }; name = c.name; (c.zeilen || []).forEach((z) => Z.push(z)); farbe = "#F2A33A"; }   // BAUSTELLEN 1218
    else if (o.art === "baustelle" && PL.appProjekte && PL.appProjekte() !== undefined) { const P = PL.appProjekte(), i = "ABC".indexOf(id.slice(3)), pr = P ? P[i] : null;   // HOTFIX 16.12 : le vrai projet, ou « nicht gemessen »
      if (!P) { if (i !== 1) return null; marke = { b: "punkt" }; name = "Projekte der Woche"; Z.push(["nicht gemessen", "z-leer"]); } else if (!pr) return null; else { marke = { t: String(i + 1) }; name = pr.name; } }
    else if (o.art === "baustelle") { const bst = id.slice(3); marke = { t: bst }; if (!weit && !zw && !zwN) { if (bst !== "B") return null; name = "Baustellen A · B · C"; } Z.push(["(erfunden)", "z-leise"]); }
    else if (o.art === "bedingung" && appBed(o)) { marke = { b: "schranke" }; if (!weit && !zw && !zwN) name = ""; else Z.push(["nicht gemessen", "z-leer"]); }
    else if (o.art === "bedingung") { const of = bedOffen(o); marke = of > 0 ? { t: String(of) } : { b: "schranke" }; if (!weit && !zw && !zwN) name = ""; else if ((weit && LOD !== "b") || zw) Z.push(of > 0 ? [`${of} offen`, "z-gelb"] : ["in Ordnung", "z-leise"]); }
    else if (o.art === "aussen") { marke = { b: "blitz" }; if (weit || zw) Z.push([i.kurz, "z-leise"]); }
    else if (o.art === "boden") { marke = { b: BILD[id] ? id : "kat" }; if (weit || zw) Z.push([PL.kurz(i.kurz, 34), "z-leise"]); }
    else if (o.art === "sammel") { if (!zw && !zwN) return null; marke = { t: "8" }; name = "Die 8 Bedingungen"; Z.push(["geprüft für die nächsten 28 Tage", "z-leise"]); }
    if (fern && !zw) { Z.length = 0; if (!zwN && o.art !== "turm" && id !== "prof.mitarbeiter") name = ""; }   // de très loin : les signes seuls, deux noms
    if (MARKEN.has(id)) Z.push([MARKEN.get(id), "z-marke"]);
    if (PZEILE.has(id)) Z.push([PZEILE.get(id), "z-probe"]);
    return { marke, name, zeilen: Z, farbe };
  }
  const Z_ART = { ok: "z-ok", jetzt: "z-jetzt", kommt: "z-kommt", rot: "z-rot", gold: "z-gold", blau: "z-blau", probe: "z-probe" };
  function chipMalen(id) {
    if (PLAN_AN) { planChip(id); return; }
    const c = CHIP.get(id), o = ORT[id]; if (!c) return; const I = chipInhalt(id); if (I && PL.app && PL.app.an()) PL.app.chip(id, o, I); /* dans l'app : seulement ce que les lecteurs ont lu */ c.g.textContent = ""; c.stiel.style.display = I && !(o.art === "baustelle" && appBauV() !== undefined) /* BAUSTELLEN 1218 : l'étiquette nomme le quartier, sans tige vers une maison retirée */ ? "" : "none"; c.g.style.display = I ? "" : "none"; entzerrNoetig = true; wecken(); if (!I) { c.w = 0; c.wv = 0; return; }
    const gn = 14.5, gz = 12.2, lg = o.lage, mass = (name, zeilen) => { const w = name ? Math.ceil(Math.max(44 + breite(name, gn), ...zeilen.map((z) => 44 + breite(z[0], gz)))) : 34, h = 30 + zeilen.length * 15.5; return { w, h, x0: lg === "l" ? -w : lg === "r" ? 0 : -w / 2, y0: lg === "o" ? -h : lg === "u" ? 0 : -h / 2 }; };
    const voll = mass(I.name, I.zeilen); Object.assign(c, { wv: voll.w, hv: voll.h, x0v: voll.x0, y0v: voll.y0, namev: !!I.name });
    if (KNAPP.has(id)) { I.name = ""; I.zeilen = []; }
    const { w, h, x0, y0 } = mass(I.name, I.zeilen);
    el("rect", { x: x0, y: y0, width: w, height: h, rx: 10, class: "chip-r", stroke: I.farbe }, c.g); el("rect", { x: x0 + 7, y: y0 + 5, width: 20, height: 20, rx: 5.5, fill: I.farbe, class: "chip-m" }, c.g);
    if (I.marke.t) tx(c.g, x0 + 17, y0 + 19.6, I.marke.t, "chip-mt", 12.5, { "text-anchor": "middle" }); else bild(c.g, I.marke.b, x0 + 17, y0 + 15, 15, "ic-dunkel");
    if (I.name) tx(c.g, x0 + 34, y0 + 20, I.name, "chip-n", gn); I.zeilen.forEach((z, n) => tx(c.g, x0 + 34, y0 + 35.5 + n * 15.5, z[0], `chip-z ${z[1]}`, gz));
    Object.assign(c, { w, h, x0, y0 });
    c.pille = null; const z = ZST.get(id); if (z && !(PL.app && PL.app.an() && /\d/.test(z[0]))) { const s = PL.kurz(z[0], 34), zw = breite(s, 13) + 32, seit = o.art === "turm", y = seit ? y0 + h / 2 : lg === "u" ? y0 + h + 17 : y0 - 17, x = seit ? x0 + w + 8 : x0 + (lg === "l" ? w - zw : lg === "r" ? 0 : (w - zw) / 2), zg = el("g", { class: `zst ${Z_ART[z[1]] || "z-kommt"}` }, c.g); c.pille = { x, y: y - 12, w: zw, h: 24 }; el("rect", { x, y: y - 12, width: zw, height: 24, rx: 12 }, zg); el("circle", { cx: x + 12, cy: y, r: 4 }, zg); tx(zg, x + 22, y + 4.6, s, "t-zst", 13); }
  }
  function chipBauen(id) {
    const o = ORT[id], lg = o.lage, stiel = o.art === "turm" ? 34 : o.art === "kanal" ? 36 : o.art === "bahnhof" ? 30 : 20;
    const ax = lg === "l" ? o.x - o.aa - 18 : lg === "r" ? o.x + o.aa + 18 : o.x, ay = lg === "o" ? o.y - o.hh - (o.art === "turm" ? 30 : 0) - stiel : lg === "u" ? o.y + (o.art === "bahnhof" ? 34 : o.aa / 2 + 16) : o.y - Math.min(o.hh, 70) * 0.55;
    const sx = lg === "l" ? o.x - o.aa * 0.7 : lg === "r" ? o.x + o.aa * 0.7 : o.x, sy = lg === "o" ? o.y - o.hh - (o.art === "turm" ? 30 : 0) : lg === "u" ? o.y + (o.art === "bahnhof" ? 14 : o.aa / 2) : ay;
    const stielN = el("line", { x1: f1(sx), y1: f1(sy), x2: f1(ax), y2: f1(ay), class: "stiel", stroke: o.farbe }, gChip), g = el("g", { class: `o chip chip-${o.art}${o.lohn ? " o-lohn" : ""}` }, gChip); g.dataset.o = id;
    CHIP.set(id, { g, stiel: stielN, ax: f1(ax), ay: f1(ay), w: 0, h: 0 }); bereitOrt.get(id).push(g, stielN);
  }
  const chipsMalen = () => { KNAPP.clear(); CHIP.forEach((c, id) => chipMalen(id)); entzerren(); };
  // À la vue d'ensemble, deux étiquettes ne se recouvrent jamais : la moins importante ne garde que son signe.
  // Son nom revient dès qu'on approche, qu'on la choisit, ou qu'elle porte un état.
  const RANG = { turm: 1, bahnhof: 3, organ: 4, mensch: 5, kanal: 5, baustelle: 5, profil: 6 };
  const rangVon = (id) => (gewaehlt === id || ZWANG.has(id) || PZEILE.has(id) || ZST.has(id) || MARKEN.has(id) ? 0 : id === "prof.mitarbeiter" ? 2 : RANG[ORT[id].art] || 7);
  const LUFT = 3;
  function entzerren() {
    if (PLAN_AN) { planStellen(); return; }
    entzerrNoetig = false; const vor = new Set(KNAPP), vorWeg = new Set(WEG); KNAPP.clear(); WEG.clear();
    // O11 : dans l'app, la scène est plus basse que la page validée — la caméra d'ouverture tombe au niveau « b » ; l'écart y joue aussi
    if (LOD === "a" || LOD === "0" || svg.closest(".pl-in-app")) { const L = [...CHIP.entries()].filter(([, c]) => c.wv > 0).sort((p, q) => rangVon(p[0]) - rangVon(q[0]) || ORT[p[0]].y - ORT[q[0]].y), gesetzt = [];
      const box = (c, w, h, x0, y0) => ({ l: c.ax + x0 * SKAL, r: c.ax + (x0 + w) * SKAL, o: c.ay + y0 * SKAL, u: c.ay + (y0 + h) * SKAL }), trifft = (a) => gesetzt.some((b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > -LUFT && Math.min(a.u, b.u) - Math.max(a.o, b.o) > -LUFT);   // VISUEL 1219 : LUFT (3) d'écart entre deux étiquettes — la largeur du texte est estimée, deux étiquettes « juste jointives » se recouvraient de quelques px
      // dans l'app (O11) : seules l'étiquette choisie et les forcées gardent leur priorité ; une étiquette qui touche encore une autre
      //  une fois repliée se retire de la vue d'ensemble (WEG) — elle revient dès qu'on approche ou qu'on la choisit
      const app = !!svg.closest(".pl-in-app"), rang = (id) => (app ? (gewaehlt === id || ZWANG.has(id) ? 0 : id === "prof.mitarbeiter" ? 2 : RANG[ORT[id].art] || 7) : rangVon(id));
      if (app) L.sort((p, q) => rang(p[0]) - rang(q[0]) || ORT[p[0]].y - ORT[q[0]].y);
      for (const [id, c] of L) { let b = box(c, c.wv, c.hv, c.x0v, c.y0v); if (rang(id) > 0 && c.namev && trifft(b)) { KNAPP.add(id); const lg = ORT[id].lage; b = box(c, 34, 30, lg === "l" ? -34 : lg === "r" ? 0 : -17, lg === "o" ? -30 : lg === "u" ? 0 : -15); } if (app && rang(id) > 0 && trifft(b)) { WEG.add(id); continue; } gesetzt.push(b); if (c.pille && !KNAPP.has(id)) gesetzt.push(box(c, c.pille.w, c.pille.h, c.pille.x, c.pille.y)); } }
    CHIP.forEach((c, id) => { if (vor.has(id) !== KNAPP.has(id) || vorWeg.has(id) !== WEG.has(id)) chipMalen(id); if (WEG.has(id)) { c.g.style.display = "none"; if (c.stiel) c.stiel.style.display = "none"; } else if (vorWeg.has(id)) c.g.style.display = ""; }); entzerrNoetig = false;
    if (BAU_AN) bauNamenStellen();   // BAUSTELLEN 1218 : les noms se placent APRÈS les étiquettes (elles gardent la priorité)
    if (DECKEN.length) deckenPruefen();   // DESIGN PREMIUM 1218
  }
  // DESIGN PREMIUM 1218 : une étiquette (ou un nom de Baustelle) qu'un panneau de verre couvre, même en partie, s'efface tant qu'il la
  // couvre — jamais une étiquette coupée par le bord de l'en-tête, de la barre ou de la fiche ; elle revient dès qu'on la déplace.
  // Les cadres viennent de p9-design.js (PL.karte.decken), en coordonnées de la scène ; la caméra, de setzen (SCHIRM).
  function deckenPruefen() {
    if (!SCHIRM || PLAN_AN) return; const [tx, ty, k] = SCHIRM;
    const unter = (l, o, r, u) => DECKEN.some((d) => Math.min(tx + r * k, d.r) - Math.max(tx + l * k, d.l) > 0 && Math.min(ty + u * k, d.u) - Math.max(ty + o * k, d.o) > 0);
    CHIP.forEach((c) => {
      let l = c.ax + c.x0 * SKAL, o = c.ay + c.y0 * SKAL, r = c.ax + (c.x0 + c.w) * SKAL, u = c.ay + (c.y0 + c.h) * SKAL;
      if (c.pille) { l = Math.min(l, c.ax + c.pille.x * SKAL); o = Math.min(o, c.ay + c.pille.y * SKAL); r = Math.max(r, c.ax + (c.pille.x + c.pille.w) * SKAL); u = Math.max(u, c.ay + (c.pille.y + c.pille.h) * SKAL); }
      const weg = DECKEN.length > 0 && c.w > 0 && unter(l, o, r, u); c.g.classList.toggle("pl-unter", weg); if (c.stiel) c.stiel.classList.toggle("pl-unter", weg);
    });
    for (const n of BAU_NAMEN) n.g.classList.toggle("pl-unter", DECKEN.length > 0 && !!n.b && unter(n.b.l, n.b.o, n.b.r, n.b.u));
  }
  // ---------- PLAN 1222 (clé planspiel:plan_konzept_1222) : les mêmes étiquettes, lisibles et jamais l'une sur l'autre ----------
  // Chaque étiquette a plusieurs formes (tout · l'essentiel · le nom · la valeur · le signe) et plusieurs places autour de son
  // bâtiment ; p3a-platz.js choisit, la plus importante d'abord. Les panneaux posés sur la ville et les bords de l'écran sont des
  // obstacles. Pendant un geste rien ne saute : on replace quand la caméra s'arrête. Clé AUS : PLAN_AN reste faux, rien ici ne tourne.
  let PLAN_AN = false, stellNoetig = false, stellRuhe = 0, stellK = 0, stellZeit = 0, gPlan = null, messCtx = null;
  const P_GN = 15, P_GZ = 13, P_ZH = 17, P_RAND = 40;
  const planBreite = (s, gr, dick) => { const t = String(s); if (!messCtx) { messCtx = document.createElement("canvas").getContext("2d"); messCtx.__f = getComputedStyle(svg).fontFamily || "sans-serif"; } messCtx.font = `${dick} ${gr * 4}px ${messCtx.__f}`; return Math.max(messCtx.measureText(t).width / 4, t.length * gr * 0.5); };
  const planMass = (f) => (f.name || f.zeilen.length ? { w: Math.ceil(P_RAND + Math.max(f.name ? planBreite(f.name, P_GN, 700) : 0, ...f.zeilen.map((z) => planBreite(z[0], P_GZ, 600))) + 8), h: (f.name ? 31 : 13) + f.zeilen.length * P_ZH } : { w: 34, h: 31 });
  const planPille = (id) => { const z = ZST.get(id); return z && !/\d/.test(z[0]) ? { s: PL.kurz(z[0], 34), cls: Z_ART[z[1]] || "z-kommt", w: breite(PL.kurz(z[0], 34), 13) + 32 } : null; };
  // une Schicht choisie : ce que CHAQUE condition vaut pour elle ({ "bed.<key>": { wort, klasse, farbe } }) ; null : les valeurs de la semaine
  let BED_WAHL = null;
  function bedingungen(w) { if (w === BED_WAHL) return; BED_WAHL = w || null; if (PLAN_AN) for (const id in ORT) if (ORT[id].art === "bedingung") planChip(id); }
  function planChip(id) {
    const c = CHIP.get(id); if (!c) return; let I = chipInhalt(id); if (I) { PL.app.chip(id, ORT[id], I); if (I.farbe2) I.farbe = I.farbe2; } { const q = BED_WAHL && BED_WAHL[id]; if (I && q) I = { ...I, zeilen: [[q.wort, q.klasse]], knapp: I.knapp || I.name, kurz: `${I.knapp || I.name} · ${q.kurz || q.wort}`, farbe: q.farbe, art: q.klasse === "z-rot" ? "rot" : "wert" }; } entzerrNoetig = true; wecken(); c.I = I; c.neu = true;
    if (!I) { c.formen = null; c.w = 0; c.g.style.display = "none"; c.stiel.style.display = "none"; return; }
    const F = [{ name: I.name, zeilen: I.zeilen }]; { const ohne = I.zeilen.filter((z) => !/z-fuss/.test(z[1])); if (I.name && ohne.length > 1 && ohne.length < I.zeilen.length) F.push({ name: I.name, zeilen: ohne }); } if (I.name && I.zeilen.length > 1) F.push({ name: I.name, zeilen: [I.zeilen.find((z) => /z-(rot|gelb)/.test(z[1])) || I.zeilen[0]] });
    if (I.name && I.zeilen.length) F.push({ name: I.kurz || I.name, zeilen: [] }); if (I.knapp) F.push({ name: I.knapp, zeilen: [] }); if (I.name) F.push({ name: "", zeilen: [] });
    const p = planPille(id); c.formen = F.map((f) => { const m = planMass(f); return { ...f, bw: m.w, bh: m.h, w: Math.max(m.w, p ? p.w : 0), h: m.h + (p ? 28 : 0) }; });
    // le lecteur d'écran entend les mêmes valeurs que l'œil
    if (I.name) { const g = bereitOrt.get(id)[0]; g.setAttribute("aria-label", [I.name, ...I.zeilen.map((z) => z[0])].join(", ")); }
  }
  function planAnker(o, lg, weit) {
    const extra = weit * 40 * SKAL, turm = o.art === "turm" ? 34 : 0, spalt = (o.art === "bahnhof" ? 12 : 14) + extra;
    if (lg === "o") return { lg, ax: o.x, ay: o.y - o.hh - turm - spalt, sx: o.x, sy: o.y - o.hh - turm };
    if (lg === "u") { const f = o.art === "bahnhof" ? 14 : o.aa / 2; return { lg, ax: o.x, ay: o.y + f + spalt, sx: o.x, sy: o.y + f }; }
    const y = o.y - Math.min(o.hh, 70) * 0.55, v = lg === "l" ? -1 : 1, q = o.art === "bahnhof" ? 40 : o.aa; return { lg, ax: o.x + v * (q + spalt), ay: y, sx: o.x + v * q * 0.7, sy: y };
  }
  const planRang = (id) => { const o = ORT[id], I = CHIP.get(id).I || {}; if (gewaehlt === id) return 0; if (BED_WAHL && BED_WAHL[id]) return 2; if (BED_WAHL && o.art === "bahnhof") return 4;   /* une Schicht choisie : ses conditions d'abord */ if (I.art === "eng" || I.mein) return 1; if (ZWANG.has(id) || (BED_WAHL && BED_WAHL[id]) || PZEILE.has(id)) return 2; if (o.art === "turm") return 3; if (o.art === "bahnhof") return 4; if (I.art === "rot") return 5; if (I.art === "wert" || (o.art === "bedingung" && id !== "bed.gleis")) return 6; if (id === "prof.mitarbeiter") return 7; return 8 + (RANG[o.art] || 7); };
  function planStellen() {
    entzerrNoetig = false; stellNoetig = false; stellK = cam.k; stellZeit = performance.now(); if (!SCHIRM || !host) return;
    const [sx0, sy0, k] = SCHIRM, f = frei(), wx = (x) => (x - sx0) / k, wy = (y) => (y - sy0) / k;
    // téléphone, la ville entière : les huit conditions disent leur nom, les gares leur valeur ; le reste vient en s'approchant
    const schmal = f.W < 600, schirm = { l: wx(5), o: wy(5), r: wx(f.W - 5), u: wy(f.H - 5) }, hart = DECKEN.map((d) => ({ l: wx(d.l), r: wx(d.r), o: wy(d.o), u: wy(d.u) }));
    const drin = (o) => o.x > schirm.l && o.x < schirm.r && o.y > schirm.o && o.y - o.hh < schirm.u, L = [];
    CHIP.forEach((c, id) => { const o = ORT[id]; if (!c.formen || !drin(o)) return; const erst = o.lage || "o", seiten = [erst, ...["o", "u", "r", "l"].filter((s) => s !== erst)];
      const rang = schmal && cam.k < 0.3 && o.art === "bedingung" && id !== "bed.gleis" ? Math.min(3.5, planRang(id)) : planRang(id); c.stellen = (schmal && rang > 6 && o.art !== "organ" ? [0, 1] : [0, 1, 2, ...(schmal && o.art === "bedingung" ? [4, 5] : []), ...(o.art === "bedingung" || o.art === "bahnhof" || o.art === "organ" ? [3] : [])]).flatMap((w) => [0, -0.34, 0.34].flatMap((v) => seiten.filter((s) => !v || s === "o" || s === "u").map((s) => ({ ...planAnker(o, s, w), v, preis: w * 0.9 + (v ? 0.3 : 0) }))));
      // la ville entière au téléphone : le nom d'une condition peut aussi se poser dans une bande libre au-dessus ou au-dessous, relié par sa tige
      if (schmal && (cam.k < 0.3 || BED_WAHL) && o.art === "bedingung" && id !== "bed.gleis") for (let y = schirm.o; y < schirm.u; y += 17 / k) for (let x = 48; x < f.W; x += 22) { const ax = wx(x), d = Math.hypot(ax - o.x, y - o.y) * k; if (d > 40) c.stellen.push({ lg: "u", ax, ay: y, sx: o.x, sy: o.y, v: 0, preis: 1 + d / 60 }); }
      const pflicht = (o.art === "bedingung" && id !== "bed.gleis") || o.art === "bahnhof" || o.art === "organ" || o.art === "turm"; L.push({ id, rang, y: o.y, pflicht, fest: rang <= 1 ? 2 : o.art === "turm" ? 1 : 0, muss: rang <= 4, stellen: c.stellen, mind: o.art === "bedingung" && c.I.name ? c.formen.length - (BED_WAHL && BED_WAHL[id] ? 3 : 2) : undefined, ab: schmal && cam.k < 0.3 && id !== gewaehlt && (c.I.art === "eng" || c.I.mein) ? Math.max(0, c.formen.findIndex((q) => q.zeilen.length < 2)) : schmal && cam.k < 0.3 && o.art === "turm" && c.I.kurz ? c.formen.length - 2 : schmal && (cam.k < 0.3 || BED_WAHL) && o.art === "bedingung" && c.I.name ? c.formen.length - (BED_WAHL && BED_WAHL[id] ? 3 : 2) : schmal && cam.k < 0.3 && rang > 1 && o.art === "bahnhof" && c.I.kurz ? c.formen.length - 2 : schmal && rang > 1 && o.art === "bahnhof" ? Math.max(0, c.formen.findIndex((q) => q.zeilen.length < 2)) : 0, formen: c.formen.map((q) => ({ w: q.w * SKAL, h: q.h * SKAL })) }); });
    // les liaisons de la chaîne : combien d'heures passent d'une gare à la suivante ; elles prennent la place qui reste, jamais celle d'un nom
    const W = planWeiter(); W.forEach((w) => L.push({ id: w.id, rang: schmal ? 99 : 6.5, y: 0, stellen: WEITER_T.map((t, n) => ({ lg: "m", ax: w.p.x + (w.q.x - w.p.x) * t, ay: w.p.y + (w.q.y - w.p.y) * t, preis: n * 0.2 })), formen: w.formen.map((q) => ({ w: q.w * SKAL, h: q.h * SKAL })) }));
    L.sort((p, q) => p.rang - q.rang || p.y - q.y);
    const weich = Object.keys(ORT).filter((id) => CHIP.has(id) && CHIP.get(id).formen && drin(ORT[id]) && ORT[id].art !== "bedingung").map((id) => { const o = ORT[id], q = o.art === "bahnhof" ? 34 : o.aa * 0.9; return { id, n: o.art === "bahnhof" ? 3 : 1, l: o.x - q, r: o.x + q, o: o.y - o.hh - 6, u: o.y + q / 2 }; });
    const wahl = PL.platzWaehlen(L, { schirm, hart, weich, luft: 5 / k });
    planWeiterMalen(W, wahl);
    CHIP.forEach((c, id) => { const w = wahl.get(id); c.g.style.display = w ? "" : "none"; c.stiel.style.display = w && !(ORT[id].art === "baustelle" && appBauV() !== undefined) ? "" : "none"; if (!w) { c.w = 0; c.offen = !!c.formen; return; }
      const s = c.stellen[w.stelle], F = c.formen[w.form]; Object.assign(c, { ax: f1(s.ax), ay: f1(s.ay), offen: false }); planZeichne(id, c, F, s.lg, s.v);
      c.g.setAttribute("transform", `translate(${c.ax} ${c.ay}) scale(${SKAL.toFixed(3)})`); for (const [n, v] of [["x1", s.sx], ["y1", s.sy], ["x2", s.ax], ["y2", s.ay]]) c.stiel.setAttribute(n, f1(v)); });
    if (BAU_AN) { bauNamenStellen(); const zu = (b) => b.l < schirm.l || b.r > schirm.r || b.o < schirm.o || b.u > schirm.u || hart.some((d) => Math.min(b.r, d.r) > Math.max(b.l, d.l) && Math.min(b.u, d.u) > Math.max(b.o, d.o)); for (const n of BAU_NAMEN) n.g.classList.toggle("pl-unter", !!n.b && zu(n.b)); }
    bezuegeStellen(); NACH_STELLEN.forEach((fn) => { try { fn(); } catch (er) { /* la ville continue */ } });
  }
  // les écriteaux des autres morceaux (passations…) : la première place libre parmi `punkte` (unités de la ville), hors des étiquettes, des panneaux et du bord ; null = aucune
  const NACH_STELLEN = new Set();
  function planPlatz(punkte, w, h, belegt) {
    if (!PLAN_AN || !SCHIRM || !host) return null; const [sx0, sy0, k] = SCHIRM, f = frei(), wx = (x) => (x - sx0) / k, wy = (y) => (y - sy0) / k, W0 = w * SKAL / 2 + 4 / k, H0 = h * SKAL / 2 + 4 / k, voll = [...(belegt || [])];
    CHIP.forEach((c) => { if (c.w) voll.push({ l: c.ax + c.x0 * SKAL, r: c.ax + (c.x0 + c.w) * SKAL, o: c.ay + (c.y0 - (c.pille ? 28 : 0)) * SKAL, u: c.ay + (c.y0 + c.h) * SKAL }); });
    DECKEN.forEach((d) => voll.push({ l: wx(d.l), r: wx(d.r), o: wy(d.o), u: wy(d.u) }));
    for (const p of punkte) { const b = { l: p.x - W0, r: p.x + W0, o: p.y - H0, u: p.y + H0 }; if (b.l < wx(5) || b.r > wx(f.W - 5) || b.o < wy(5) || b.u > wy(f.H - 5) || voll.some((q) => b.l < q.r && b.r > q.l && b.o < q.u && b.u > q.o)) continue; return { x: p.x, y: p.y, skal: SKAL, kasten: b }; }
    return null;
  }
  function planZeichne(id, c, F, lg, v) {
    const merk = `${lg}${v}|${F.name}|${F.zeilen.map((z) => z.join("~")).join("|")}|${SKAL.toFixed(2)}`; if (!c.neu && c.merk === merk) return; c.neu = false; c.merk = merk;
    const I = c.I, w = F.bw, h = F.bh, p = planPille(id), x0 = lg === "l" ? -w : lg === "r" ? 0 : -w * (0.5 - v), y0 = (lg === "o" ? -F.h : lg === "u" ? 0 : -F.h / 2) + (p && lg !== "u" ? 28 : 0), yt = F.name ? 20.5 : 3;
    c.g.textContent = ""; c.g.classList.toggle("plan-eng", I.art === "eng"); c.g.classList.toggle("plan-rot", I.art === "rot");
    el("rect", { x: x0, y: y0, width: w, height: h, rx: 10, class: "chip-r", stroke: I.farbe }, c.g); el("rect", { x: x0 + 7, y: y0 + 5.5, width: 20, height: 20, rx: 5.5, fill: I.farbe, class: "chip-m" }, c.g);
    if (I.marke.t) tx(c.g, x0 + 17, y0 + 20.2, I.marke.t, "chip-mt", 13, { "text-anchor": "middle" }); else bild(c.g, I.marke.b, x0 + 17, y0 + 15.5, 15, "ic-dunkel");
    if (F.name) tx(c.g, x0 + 34, y0 + yt, F.name, "chip-n", P_GN); F.zeilen.forEach((z, n) => tx(c.g, x0 + 34, y0 + (F.name ? 37.5 : 20) + n * P_ZH, z[0], `chip-z ${z[1]}`, P_GZ));
    Object.assign(c, { w, h, x0, y0 }); c.pille = null;
    if (p) { const y = lg === "u" ? y0 + h + 16 : y0 - 16, x = lg === "l" ? -p.w : lg === "r" ? 0 : x0 + (w - p.w) / 2, zg = el("g", { class: `zst ${p.cls}` }, c.g); c.pille = { x, y: y - 12, w: p.w, h: 24 }; el("rect", { x, y: y - 12, width: p.w, height: 24, rx: 12 }, zg); el("circle", { cx: x + 12, cy: y, r: 4 }, zg); tx(zg, x + 22, y + 4.6, p.s, "t-zst", 13); }
  }
  let gWeiter = null; const WEITER_T = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74];
  function planWeiter() {
    const P = PLAN(), V = (P && P.weiter) || []; return V.map((v) => ({ id: `weiter.${v.von}`, p: ORT[`g${v.von}`], q: ORT[`g${v.nach}`], formen: v.texte.map((t) => ({ t, w: Math.ceil(planBreite(t, 12.5, 700) + 18), h: 21 })) })).filter((w) => w.p && w.q);
  }
  function planWeiterMalen(W, wahl) {
    if (!gWeiter) gWeiter = el("g", { class: "plan-weiter", "aria-hidden": "true" }); if (gWeiter.parentNode !== gChip) gChip.insertBefore(gWeiter, gChip.firstChild);
    gWeiter.textContent = ""; for (const w of W) { const s = wahl.get(w.id); if (!s) continue; const f = w.formen[s.form], t = WEITER_T[s.stelle], g = el("g", { transform: `translate(${f1(w.p.x + (w.q.x - w.p.x) * t)} ${f1(w.p.y + (w.q.y - w.p.y) * t)}) scale(${SKAL.toFixed(3)})`, "data-weiter": w.id.slice(7) }, gWeiter);
      el("rect", { x: -f.w / 2, y: -f.h / 2, width: f.w, height: f.h, rx: f.h / 2 }, g); tx(g, 0, 4.4, f.t, "plan-weiter-t", 12.5, { "text-anchor": "middle" }); }
  }
  // l'anneau du Regelkreis : le même anneau, plus net, avec le sens de la marche (messen → vergleichen → vorschlagen → handeln)
  function planRing() {
    if (!gPlan) { gPlan = el("g", { class: "plan-ring", "aria-hidden": "true" }); welt.insertBefore(gPlan, gOrt); }
    const G = Object.values(ORGAN_GRAD).sort((p, q) => p - q); let s = `<ellipse cx="${RING.cx}" cy="${RING.cy}" rx="${RING.rx}" ry="${RING.ry}" fill="none" stroke="#9FEAFF" stroke-opacity=".75" stroke-width="3"/>`;
    G.forEach((g, n) => { const m = (g + (n + 1 < G.length ? G[n + 1] : G[0] + 360)) / 2, [x, y] = ringPt(m), [u, v] = ringPt(m + 1), l = Math.hypot(u - x, v - y) || 1, dx = (u - x) / l, dy = (v - y) / l;
      s += `<path d="M${f1(x + dx * 13)} ${f1(y + dy * 13)}L${f1(x - dx * 10 - dy * 10)} ${f1(y - dy * 10 + dx * 10)}L${f1(x - dx * 10 + dy * 10)} ${f1(y - dy * 10 - dx * 10)}z" fill="#E9FBFF" stroke="#06141D" stroke-width="2"/>`; });
    gPlan.innerHTML = s;
  }
  const planSkal = () => Math.min(9, 0.94 / cam.k);   // au téléphone, la ville entière : les étiquettes gardent leur taille, les moins importantes ne montrent que leur signe
  function planMalen() {   // appelé par neuZeichnen : le premier état lu allume les étiquettes du plan ; les ponts suivent les heures bloquées
    if (!PLAN()) return;
    if (!PLAN_AN) { PLAN_AN = true; svg.classList.add("plan1222"); KNAPP.clear(); WEG.clear(); CHIP.forEach((c) => { c.g.classList.remove("pl-unter"); c.stiel.classList.remove("pl-unter"); }); planRing(); welt.insertBefore(gFx, gChip); /* ce qui roule passe sous les étiquettes, jamais devant un texte */ CHIP.forEach((c) => gChip.insertBefore(c.stiel, gChip.firstChild)); /* les tiges sous les étiquettes, jamais devant un texte */ if (flussLeg && flussLeg.parentElement === host) { flussLeg.remove(); flussLeg = null; } /* la légende des Flüsse dans le tiroir « Zeichen », hors de la carte */ SKAL = planSkal(); requestAnimationFrame(() => { if (PL.designPlan) PL.designPlan(); }); }
    Object.values(ORT).forEach((o) => { if (o.art === "bedingung") bereitOrt.get(o.id)[0].innerHTML = `${brueckeStr(o)}${trefferOrt(o)}`; });
  }
  const chipsStellen = () => CHIP.forEach((c) => c.g.setAttribute("transform", `translate(${c.ax} ${c.ay}) scale(${SKAL.toFixed(3)})`));

  function malen() {
    gLinie.textContent = ""; gOrt.textContent = ""; gChip.textContent = ""; gHaus.textContent = ""; bereitOrt.clear(); CHIP.clear(); LINIEN = [];
    linienMalen(); netzAnlegen(); wegMalen();
    Object.keys(ORT).sort((p, q) => ORT[p].y - ORT[q].y).forEach((id) => { heldMalen(id); chipBauen(id); });
    chipsMalen(); kreisBauen();
  }
  // après un réglage : les gares, la voie et les étiquettes disent le nouvel état
  function neuZeichnen() { if (!schnell1222() || !host) return neuZeichnen0(); if (!messCtx && svg) planBreite("", 1, 400); RECHTECK_1222 = host.getBoundingClientRect(); try { return neuZeichnen0(); } finally { RECHTECK_1222 = null; } }   // perf:planspiel_schnell_1222 : une lecture au début, au lieu d'un recalcul de la page entière après chaque écriture
  function neuZeichnen0() { bauPruefen(); bodenSetzen(); for (let n = 1; n <= 7; n += 1) { const id = `g${n}`, g = bereitOrt.get(id)[0], o = ORT[id]; g.innerHTML = `${bahnhofStr(o)}${trefferOrt(o)}`; CHIP.get(id).stiel.setAttribute("stroke", o.zf); }
    // HOTFIX 16.12 : les chantiers suivent les projets lus (un chantier par vrai projet, aucun sinon)
    for (const id of ["bs.A", "bs.B", "bs.C"]) { const b = bereitOrt.get(id), o = ORT[id]; if (!b || !o) continue; const an = appBau(o); b[0].style.display = an === false ? "none" : ""; { const P = PL.appProjekte ? PL.appProjekte() : null, pr = P ? P["ABC".indexOf(id.slice(3))] : null; if (pr) b[0].setAttribute("aria-label", `Projekt der Woche: ${pr.name}`); } if (an !== false) b[0].innerHTML = `${bauStr(o)}${trefferOrt(o)}`; }
    if (BAU_AN) bauMalen();   // BAUSTELLEN 1218
    planMalen();   // PLAN 1222
    wegMalen(); chipsMalen(); kreisBauen(); }
  // BAUSTELLEN 1218 : le quartier se pose UNE fois, à la première lecture clé AN (avant : la ville d'hier) — mêmes étapes qu'à la
  // construction (wegeAnlegen → viertelBauen → cacheBauen) ; les maisons du catalogue qui étaient dans le triangle déménagent
  function bauPruefen() { if (BAU_AN || appBauV() === undefined || !host) return; BAU_AN = true; wegeAnlegen(); viertelBauen(); cacheBauen(); schmutz = true; wecken(); }
  // une maison par Baustelle de la KW choisie (PL.bauHaeuser, p8-baustellen.js) ; au-delà d'une par cellule, quatre petites par cellule
  function bauMalen() {
    if (!BAU_AN || !welt) return;
    if (!gBau) { gBau = el("g", { class: "bau-viertel" }); welt.insertBefore(gBau, gOrt); }
    if (!gBauNamen) { gBauNamen = el("g", { class: "bau-namen" }); welt.insertBefore(gBauNamen, gChip); }
    gBau.textContent = ""; gBauNamen.textContent = ""; BAU_NAMEN.length = 0; BAU_HAUS.forEach((id) => HAUS.delete(id)); BAU_HAUS.clear();
    const L = PL.bauHaeuser ? PL.bauHaeuser() || [] : [], Z = BAU_ZELLEN; if (!L.length || !Z.length) return;
    const klein = L.length > Z.length, P = [];
    Z.forEach(([i, j]) => { if (!klein) P.push([i + 0.5, j + 0.5]); else [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]].forEach(([u, v]) => P.push([i + u, j + v])); });
    const n = Math.min(L.length, P.length), mehr = L.length - n, S = [];
    for (let k = 0; k < n; k += 1) S.push({ h: L[k], gi: P[k][0], gj: P[k][1], k });
    S.sort((p, q) => p.gi + p.gj - (q.gi + q.gj));   // de l'arrière vers l'avant
    const T = [];
    for (const { h, gi, gj, k: rang } of S) {
      const [x, y] = pt(gi, gj).map(f1), mit = h.art === "mit", hh = mit ? Math.round(Math.min(56, 12 + Math.sqrt(h.schichten || 1) * 6) * (klein ? 0.7 : 1)) : (klein ? 5 : 7), pq = klein ? 0.17 : 0.3;
      const haus = quader(x, y, pq, pq, hh, mit ? { saat: Math.round(x + y), an: 0.62, l: "#4A3416", r: "#33240F", t: "#F2A33A", tDeck: 0.96, kante: "#FFD9A0", kanteB: 1, licht: "#FFE3AE", licht2: "#FFF4DA" } : { fenster: false, l: "#1E2E3B", r: "#15222D", t: "#3E5568", kante: "#6E8BA0", kanteB: 0.8 });
      const zeichen = mit && !klein ? `<g class="bau-z bau-z-${h.zustand === "offen" ? "offen" : "ok"}" transform="translate(${x} ${f1(y - hh - 14)})"><circle r="6.5"/><text y="3.6" text-anchor="middle" font-size="9">${h.zustand === "offen" ? "!" : "✓"}</text></g>` : "";
      const w = Math.round(pq * 2 * a + 8);
      T.push(`<g class="o o-bau bau-${mit ? "mit" : "ohne"}${mit && h.zustand === "offen" ? " bau-offen" : ""}" data-o="${PL.esc(h.id)}" role="button" tabindex="-1" aria-label="${PL.esc(h.label || h.name || "")}">${haus}${zeichen}<rect class="treffer" x="${f1(x - w / 2)}" y="${f1(y - hh - (zeichen ? 22 : 8))}" width="${w}" height="${f1(hh + (zeichen ? 30 : 16))}"/></g>`);
      HAUS.set(h.id, { i: Math.floor(gi), j: Math.floor(gj), x, y, h: hh, id: h.id, ort: null, bau: true }); BAU_HAUS.add(h.id);
      { const t = PL.kurz(h.name || "", 28), w = Math.round(breite(t, 12) + 16), g = el("g", { class: `o bau-name bau-name-${mit ? "mit" : "ohne"}`, "data-o": h.id, "aria-hidden": "true" }, gBauNamen);
        g.innerHTML = `<rect x="${-w / 2}" y="-21" width="${w}" height="19" rx="9.5"/><text x="0" y="-7.6" text-anchor="middle" font-size="12">${PL.esc(t)}</text>`; BAU_NAMEN.push({ g, x, y: f1(y - hh - (zeichen ? 22 : 4)), w, k: rang }); }
    }
    if (mehr > 0) { const [x, y] = pt(Z[Z.length - 1][0] + 0.5, Z[Z.length - 1][1] + 0.5).map(f1); T.push(`<g class="bau-mehr" aria-hidden="true"><text x="${x}" y="${f1(y + 18)}" text-anchor="middle" font-size="12">+${mehr}</text></g>`); }
    gBau.innerHTML = T.join("");
    BAU_NAMEN.sort((p, q) => p.k - q.k);   // la plus chargée d'abord (ordre de PL.bauHaeuser), pas l'ordre du dessin
    bauNamenStellen();
  }
  // les noms des Baustellen : visibles dès qu'on s'approche (vue « b » et plus près), jamais l'un sur l'autre — la plus chargée
  // d'abord (ordre de PL.bauHaeuser) ; les autres apparaissent quand on s'approche encore. Taille constante À L'ÉCRAN (comme
  // les noms d'une carte) : de près, les maisons s'écartent et la place libérée laisse paraître les noms suivants
  function bauNamenStellen() {
    if (!BAU_AN || !gBauNamen) return; BAU_K = cam.k; const sk = 1 / Math.max(0.2, cam.k);
    const zeigen = LOD === "b" || LOD === "c" || LOD === "d"; gBauNamen.style.display = zeigen ? "" : "none"; if (!zeigen) return;
    // les étiquettes visibles de la ville (et leur pastille d'état) sont des obstacles : un nom ne passe jamais dessus
    const gesetzt = [], kasten = (c, x0, y0, w, h) => ({ l: c.ax + x0 * SKAL, r: c.ax + (x0 + w) * SKAL, o: c.ay + y0 * SKAL, u: c.ay + (y0 + h) * SKAL });
    CHIP.forEach((c) => { if (!c.w || c.g.style.display === "none") return; gesetzt.push(kasten(c, c.x0, c.y0, c.w, c.h)); if (c.pille) gesetzt.push(kasten(c, c.pille.x, c.pille.y, c.pille.w, c.pille.h)); });
    for (const n of BAU_NAMEN) {
      const w = n.w * sk, h = 21 * sk, y = n.y - 2 * sk, b = { l: n.x - w / 2, r: n.x + w / 2, o: y - h, u: y };
      const trifft = gesetzt.some((q) => Math.min(b.r, q.r) - Math.max(b.l, q.l) > 0 && Math.min(b.u, q.u) - Math.max(b.o, q.o) > 0);
      n.g.style.display = trifft ? "none" : ""; n.b = trifft ? null : b; if (trifft) continue;
      gesetzt.push(b); n.g.setAttribute("transform", `translate(${n.x} ${f1(y)}) scale(${sk.toFixed(4)})`);
    }
  }

  // ---------- caméra : une seule pour la ville (canvas) et les branchements (SVG) ----------
  const frei = () => { const r = RECHTECK_1222 || host.getBoundingClientRect(); return { w: Math.max(80, r.width - einsatz.l - einsatz.r), h: Math.max(80, r.height - einsatz.o - einsatz.u), W: r.width, H: r.height }; };
  const kMin = () => { const f = frei(); return Math.min(f.w / W, f.h / H) * 0.92; };
  function setzen() {
    const f = frei(), txx = einsatz.l + f.w / 2 - cam.x * cam.k, tyy = einsatz.o + f.h / 2 - cam.y * cam.k;
    welt.setAttribute("transform", `translate(${txx.toFixed(2)} ${tyy.toFixed(2)}) scale(${cam.k.toFixed(4)})`); SCHIRM = [txx, tyy, cam.k];
    const lod = cam.k < (svg.closest(".pl-in-app") ? 0.25 : 0.3) /* O12 : la scène de l'app est plus basse que la page validée, les noms restent jusqu'à 0,25 */ ? "0" : cam.k < 0.62 ? "a" : cam.k < 1.05 ? "b" : cam.k < 1.9 ? "c" : "d", neu = LOD !== lod; if (neu) { LOD = lod; svg.dataset.lod = lod; chipsMalen(); ruf("lod", lod); }
    const s = PLAN_AN ? planSkal() : Math.max(PL.design ? 0.2 : 1, Math.min(cam.k < 0.3 ? 4.4 : 2.4, 0.8 / cam.k));   /* DESIGN PREMIUM 1218 : de près, les étiquettes gardent leur taille à l'écran */ if (neu || Math.abs(s - SKAL) > 0.004) { SKAL = s; chipsStellen(); if (!PLAN_AN || neu) entzerren(); bezuegeStellen(); }
    if (PLAN_AN) { if (cam.k < stellK * 0.985) entzerren(); else { stellNoetig = true; stellRuhe = 0; } }   // PLAN 1222 : replacées quand la caméra s'arrête ; en s'éloignant, tout de suite (elles se toucheraient)
    if (BAU_AN && Math.abs(cam.k - BAU_K) > 0.002) bauNamenStellen();   // BAUSTELLEN 1218 : les noms gardent leur taille à l'écran
    if (DECKEN.length) deckenPruefen();   // DESIGN PREMIUM 1218
    schmutz = true; ruf("kamera", cam); wecken();
  }
  function grenzen(c) { const f = frei(), k = Math.max(kMin(), Math.min(4.2, c.k)), hw = f.w / 2 / k, hh = f.h / 2 / k; const x = W <= hw * 2 ? W / 2 : Math.max(hw - 60, Math.min(W - hw + 60, c.x)), y = H <= hh * 2 ? H / 2 : Math.max(hh - 60, Math.min(H - hh + 60, c.y)); return { x, y, k }; }
  // « rahmenArt » : la caméra montre la ville entière ("ganz"), ou le cadrage d'ouverture ("anfang") ; dès qu'on bouge, zoome ou vole vers un lieu : null.
  // Tant qu'il est posé, la ville se recadre toute seule quand la place libre change (une fiche s'ouvre, le lecteur apparaît, la fenêtre change).
  let rahmenArt = "anfang";
  function fliegen(c, ms) { rahmenArt = null; wecken(); const z = grenzen(Object.assign({}, cam, c)); if (PL.ruhig() || ms === 0) { cam = z; ziel = null; setzen(); if (PLAN_AN) entzerren(); return; } ziel = { von: Object.assign({}, cam), nach: z, t: 0, dauer: (ms || 620) / 1000 }; }
  // PLAN 1222 : la ville utile (de la gare 1 à la gare 7, de la pointe des tours aux halles du bas), sans la marge vide du dessin
  const NUTZ = { w: 2290, o: 90, h: 1530, eng: 1310 };
  const ganz = (ms) => { const f = frei(), P = PLAN_BILD(); fliegen(P ? { x: W / 2, y: NUTZ.o + NUTZ.h / 2, k: Math.min(f.w / NUTZ.w, f.h / NUTZ.h) } : { x: W / 2, y: H / 2, k: Math.min(f.w / W, f.h / H) * 0.985 }, ms); rahmenArt = "ganz"; };
  const istGanz = () => !!rahmenArt;
  // l'ouverture : sur un écran étroit on règle la ville sur la hauteur (le centre : Zwilling, île, gare 4), sinon on montre tout
  // HOTFIX 16.12 (Chefin, « l'image ne prend que très peu de place ») : dans l'app, sur un cadre large et bas, la ville remplit
  // 92 % de la largeur (le haut et le bas de l'île, vides, sortent du cadre ; on y glisse) au lieu de tenir entière en hauteur
  function anfang(ms) { const f = frei(), ganzK = Math.min(f.w / W, f.h / H) * 0.985, inApp = !!(svg && svg.closest(".pl-in-app")), schmal = f.w / f.h < (W / H) * 0.72, plan = PLAN_BILD() && !schmal, k = schmal ? (f.h / H) * 0.985 : inApp ? Math.max(ganzK, plan ? Math.min((f.w / W) * 0.92, f.h / NUTZ.eng) : (f.w / W) * 0.92) : ganzK, my = plan ? NUTZ.o + 60 + f.h / 2 / k : H / 2; /* PLAN 1222 : la pointe des tours reste sous l'en-tête, jamais derrière */ if (ms == null) { cam = grenzen({ x: W / 2, y: my, k }); ziel = null; setzen(); } else fliegen({ x: W / 2, y: my, k }, ms); rahmenArt = "anfang"; }
  const rahmen = (ms) => { if (rahmenArt === "ganz") ganz(ms); else if (rahmenArt === "anfang") anfang(ms == null ? 620 : ms); };
  function sichtbar(B, k) { const f = frei(), hw = f.w / 2 / cam.k, hh = f.h / 2 / cam.k; return cam.k >= Math.min(k, 0.62) * 0.9 && B.every((p) => p.x - p.w / 2 > cam.x - hw && p.x + p.w / 2 < cam.x + hw && p.y - p.h / 2 > cam.y - hh && p.y + p.h / 2 < cam.y + hh); }
  function zeigen(ids, o) {
    const B = (ids || []).map(wo).filter(Boolean); if (!B.length) return; const pad = (o && o.rand) || 110;
    const x0 = Math.min(...B.map((p) => p.x - p.w / 2)) - pad, x1 = Math.max(...B.map((p) => p.x + p.w / 2)) + pad, y0 = Math.min(...B.map((p) => p.y - p.h / 2)) - pad - 60, y1 = Math.max(...B.map((p) => p.y + p.h / 2)) + pad, f = frei();
    const k = Math.max(kMin(), Math.min((o && o.kMax) || 1.35, f.w / (x1 - x0), f.h / (y1 - y0))), bleib = o && o.nurWennNoetig && !ziel && sichtbar(B, k); if (bleib) return; fliegen({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, k }, o && o.ms);
  }
  const zuWelt = (cx, cy) => { const r = host.getBoundingClientRect(), f = frei(); return { x: (cx - r.left - einsatz.l - f.w / 2) / cam.k + cam.x, y: (cy - r.top - einsatz.o - f.h / 2) / cam.k + cam.y }; };
  const zuSchirm = (x, y) => { const f = frei(); return { x: einsatz.l + f.w / 2 + (x - cam.x) * cam.k, y: einsatz.o + f.h / 2 + (y - cam.y) * cam.k }; };
  function zoomAn(cx, cy, faktor) { const anschlag = cam.k >= 4.2 - 1e-6 && faktor > 1.02; rahmenArt = null; const vor = zuWelt(cx, cy), k = Math.max(kMin(), Math.min(4.2, cam.k * faktor)); cam.k = k; const nach = zuWelt(cx, cy); cam.x += vor.x - nach.x; cam.y += vor.y - nach.y; cam = grenzen(cam); ziel = null; setzen();
    // INTÉRIEURS 1218 : au zoom maximal, zoomer encore sur un élément « entre » dedans (p6 : son univers, clé AN ; AUS : personne n'agit)
    if (anschlag) { const t = document.elementFromPoint(cx, cy), o = t && t.closest ? t.closest(".o") : null; if (o && o.dataset.o) ruf("hinein", o.dataset.o); } }
  // la ville peinte : une image de toute la ville (faite une fois) suit la caméra ; dès qu'on s'arrête de près, la partie visible est repeinte nette
  function cacheBauen() { S0 = host.clientWidth < 700 ? 0.85 : 1.25; cache = document.createElement("canvas"); cache.width = Math.round(W * S0); cache.height = Math.round(H * S0); const g = cache.getContext("2d"); g.setTransform(S0, 0, 0, S0, 0, 0); stadtMalen(g, null); }   /* perf:planspiel_ouverture_1219 (AUS : rien ne change ; AN : l'image de toute la ville est peinte juste APRÈS le premier affichage, puis la même suite de repeintures que AUS) */ const SCHNELL_1219 = () => { try { return typeof window.PL_OUVERTURE_1219 === "function" && window.PL_OUVERTURE_1219() === true; } catch (e) { return false; } }; function cacheSpaeter() { const los = () => { if (cache || !host) return; cacheBauen(); schmutz = true; try { performance.mark("pl-stadt-gemalt-1219"); } catch (e) { /* sans performance */ } wecken(); }; requestAnimationFrame(() => setTimeout(() => { if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(los, { timeout: 1500 }); else los(); }, 0)); }
  function leinwand(scharf) {
    const r = host.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), bw = Math.max(1, Math.round(r.width * dpr)), bh = Math.max(1, Math.round(r.height * dpr)); if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
    const g = cv.getContext("2d"), f = frei(), txx = einsatz.l + f.w / 2 - cam.x * cam.k, tyy = einsatz.o + f.h / 2 - cam.y * cam.k;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#050D14"; g.fillRect(0, 0, bw, bh); g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * txx, dpr * tyy);
    if (scharf) { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); stadtMalen(g, { x0: -txx / cam.k, y0: -tyy / cam.k, x1: (r.width - txx) / cam.k, y1: (r.height - tyy) / cam.k }); g.restore(); }
    else if (cache) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(cache, 0, 0, W, H); }   // perf:planspiel_ouverture_1219 : AN, avant l'image, le fond seul (AUS : l'image est toujours là)
    scharfNoetig = !!cache && !scharf && cam.k * dpr > S0 * 1.1; ruhe = 0;
  }

  // ---------- les maisons : laquelle est sous le doigt ----------
  function zelleBei(cx, cy) { const w = zuWelt(cx, cy), [gi, gj] = gitter(w.x, w.y); let best = null; for (let di = -1; di <= 6; di += 1) for (let dj = -1; dj <= 6; dj += 1) { const z = ZMAP.get(zkey(Math.floor(gi) + di, Math.floor(gj) + dj)); if (!z) continue; const fa = a * 0.8, dx = Math.abs(w.x - z.x); if (dx <= fa && w.y <= z.y + fa / 2 - dx / 2 && w.y >= z.y - z.h - fa / 2 && (!best || z.i + z.j > best.i + best.j)) best = z; } return best; }
  function hausUmriss(z, cls) { const fa = a * (0.7 + hash(z.i, z.j, 2) * 0.12), fb = fa / 2, { x, y, h } = z; return el("path", { d: `M${f1(x - fa)} ${y}L${x} ${f1(y + fb)}L${f1(x + fa)} ${y}V${y - h}L${x} ${f1(y - fb - h)}L${f1(x - fa)} ${y - h}ZM${f1(x - fa)} ${y - h}L${x} ${f1(y + fb - h)}L${f1(x + fa)} ${y - h}M${x} ${f1(y + fb - h)}V${f1(y + fb)}`, class: `haus-umriss ${cls}` }, gHaus); }
  // KLICKZONEN 1219 (PLANSPIEL-2, ordre COORD : « chaque élément ouvre son intérieur ») — seulement quand la couche des intérieurs est
  // posée (PL_APP.innen, clé des intérieurs AN) ; sinon la résolution d'hier, à l'octet. 87 maisons n'étaient jamais atteignables : la
  // zone de clic d'une place (son rectangle .treffer, plus large que son dessin) ou la boîte approchée d'une maison voisine les couvrait.
  // Règle, sans rien changer au dessin : un point sur le DESSIN d'une place → la place ; sinon un point dans la FORME EXACTE d'une
  // maison (l'hexagone dessiné, hausUmriss) → la maison de devant ; sinon la marge de la place → la place ; sinon zelleBei d'hier.
  // Avant tout cela, le CŒUR d'une maison (un disque autour du milieu de son corps, 0,35 × sa demi-largeur ; deux cœurs : le plus
  // proche) est à elle : une maison cachée par une place ou par la maison de devant s'ouvre quand même, et le contour de survol
  // (hausUmriss, au-dessus de tout) montre laquelle avant le clic. Deux places l'une sur l'autre : la plus petite (aire de son
  // rectangle de clic) gagne — la grande garde tout le reste de sa surface.
  const klickNeu = () => !!(window.PL_APP && window.PL_APP.innen);
  function zelleExakt(cx, cy) { const w = zuWelt(cx, cy), [gi, gj] = gitter(w.x, w.y); let best = null; for (let di = -1; di <= 6; di += 1) for (let dj = -1; dj <= 6; dj += 1) { const z = ZMAP.get(zkey(Math.floor(gi) + di, Math.floor(gj) + dj)); if (!z) continue; const fa = a * (0.7 + hash(z.i, z.j, 2) * 0.12), dx = Math.abs(w.x - z.x); if (dx <= fa && w.y <= z.y + fa / 2 - dx / 2 && w.y >= z.y - z.h - fa / 2 + dx / 2 && (!best || z.i + z.j > best.i + best.j)) best = z; } return best; }
  function hausKern(cx, cy) { const w = zuWelt(cx, cy), [gi, gj] = gitter(w.x, w.y); let best = null, bd = Infinity; for (let di = -2; di <= 7; di += 1) for (let dj = -2; dj <= 7; dj += 1) { const z = ZMAP.get(zkey(Math.floor(gi) + di, Math.floor(gj) + dj)); if (!z) continue; const fa = a * (0.7 + hash(z.i, z.j, 2) * 0.12), d = Math.hypot(w.x - z.x, w.y - (z.y - z.h / 2)); if (d <= fa * 0.35 && d < bd) { best = z; bd = d; } } return best; }
  // le dessin exact de la place (le navigateur teste la forme réelle de chaque tracé ; le rectangle .treffer n'en fait pas partie)
  function aufDemBild(o, cx, cy) { const L = document.elementsFromPoint ? document.elementsFromPoint(cx, cy) : []; for (const k of L) { if (k === o || !o.contains(k)) continue; if (k.classList && k.classList.contains("treffer")) continue; return true; } return false; }
  // A62 (VISUEL 1219) : dans l'app, le corps PEINT prend le clic (plan-app.css). Un clic où rien n'est peint et où aucune maison
  // n'est dessinée : repli sur la zone .treffer qui contient le point — la plus petite gagne (le pont posé sur le canal). Hors app : inchangé.
  const genauer = (cx, cy, o) => { if (o || !svg.closest(".pl-in-app")) return o; let best = null, fl = Infinity;
    for (const t of svg.querySelectorAll("g.o:not(.chip) > .treffer")) { const g = t.parentNode; if (!g.dataset.o || g.style.display === "none") continue;
      let drin = false, f = Infinity; try { const m = t.getScreenCTM(); if (!m) continue; const p = svg.createSVGPoint(); p.x = cx; p.y = cy; drin = t.isPointInFill(p.matrixTransform(m.inverse())); if (drin) { const bb = t.getBBox(); f = bb.width * bb.height; } } catch (er) { drin = false; }
      if (drin && f < fl) { fl = f; best = g; } }
    return best; };
  // → { o } (une place) | { z } (une maison) | {} ; `ziel` = l'élément sous le pointeur
  function aufloesen(ziel, cx, cy) {
    const o = ziel && ziel.closest ? ziel.closest(".o") : null;
    if (!klickNeu()) {   // AUS : l'ordre A62 de PLANSPIEL-3, à l'octet — le lieu PEINT, sinon la maison (zelleBei), sinon le repli .treffer (seulement dans le vide)
      if (o) return { o };
      const zb = zelleBei(cx, cy); if (zb) return { z: zb };
      const g = genauer(cx, cy, null); return g ? { o: g } : {};
    }
    const k = hausKern(cx, cy);
    if (k) return { z: k };
    const P = []; for (const e of document.elementsFromPoint ? document.elementsFromPoint(cx, cy) : []) { const q = e.closest && e.closest(".o"); if (q && svg.contains(q) && !P.includes(q)) P.push(q); }
    if (P.length > 1) { const flaeche = (q) => { const t = q.querySelector(".treffer"), b = (t || q).getBoundingClientRect(); return b.width * b.height; }; return { o: P.reduce((m, q) => (flaeche(q) < flaeche(m) ? q : m)) }; }
    if (o && aufDemBild(o, cx, cy)) return { o };
    const z = zelleExakt(cx, cy);
    if (z) return { z };
    if (o) return { o };
    // AN : les maisons sont déjà traitées par leur forme EXACTE (cœur, hexagone) ; zelleBei n'ajoute que sa boîte approchée, qui
    // déborde de la maison — le repli .treffer (A62) passe donc avant elle (sinon une place posée sur sa maison, bau.*, est volée).
    const g = genauer(cx, cy, null); if (g) return { o: g };
    const zb = zelleBei(cx, cy); return zb ? { z: zb } : {};
  }
  let ueberHaus = null;
  function hausUeber(z) { if (z === ueberHaus) return; ueberHaus = z; gHaus.querySelectorAll(".ueber").forEach((n) => n.remove()); if (z) hausUmriss(z, "ueber"); }

  // ---------- gestes : glisser, molette, deux doigts, clic, clavier ----------
  function gesten() {
    const Z = new Map(); let start = null, weit = false, pinch = null;
    // A62 (VISUEL 1219) : dans l'app, le corps PEINT prend le clic (plan-app.css). Un clic où rien n'est peint et où aucune maison
    // n'est dessinée : repli sur la zone .treffer qui contient le point — la plus petite gagne (le pont posé sur le canal). Hors app : inchangé.
    const genauer = (cx, cy, o) => { if (o || !svg.closest(".pl-in-app")) return o; let best = null, fl = Infinity;
      for (const t of svg.querySelectorAll("g.o:not(.chip) > .treffer")) { const g = t.parentNode; if (!g.dataset.o || g.style.display === "none") continue;
        let drin = false, f = Infinity; try { const m = t.getScreenCTM(); if (!m) continue; const p = svg.createSVGPoint(); p.x = cx; p.y = cy; drin = t.isPointInFill(p.matrixTransform(m.inverse())); if (drin) { const bb = t.getBBox(); f = bb.width * bb.height; } } catch (er) { drin = false; }
        if (drin && f < fl) { fl = f; best = g; } }
      return best; };
    svg.addEventListener("wheel", (e) => { e.preventDefault(); zoomAn(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0016))); }, { passive: false });
    svg.addEventListener("pointerdown", (e) => { Z.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { svg.setPointerCapture(e.pointerId); } catch (er) { /* */ } if (Z.size === 1) { start = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, ziel: e.target }; weit = false; } else if (Z.size === 2) { const [p, q] = [...Z.values()]; pinch = { d: Math.hypot(p.x - q.x, p.y - q.y), k: cam.k }; weit = true; } ziel = null; });
    svg.addEventListener("pointermove", (e) => { if (!Z.has(e.pointerId)) { let o, z; if (klickNeu()) { const r = e.pointerType !== "mouse" ? { o: e.target.closest && e.target.closest(".o") } : aufloesen(e.target, e.clientX, e.clientY); o = r.o || null; z = r.z || null; } else { o = e.target.closest && e.target.closest(".o"); z = o || e.pointerType !== "mouse" ? null : zelleBei(e.clientX, e.clientY); } hausUeber(z); svg.classList.toggle("auf-haus", !!z); ruf("ueber", o ? o.dataset.o : null, e, z); return; } Z.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (Z.size === 2 && pinch) { const [p, q] = [...Z.values()], d = Math.hypot(p.x - q.x, p.y - q.y); zoomAn((p.x + q.x) / 2, (p.y + q.y) / 2, (pinch.k * (d / pinch.d)) / cam.k); return; }
      if (start && Z.size === 1) { const dx = e.clientX - start.x, dy = e.clientY - start.y; if (!weit && Math.hypot(dx, dy) > 6) { weit = true; rahmenArt = null; svg.classList.add("zieht"); hausUeber(null); } if (weit) { cam = grenzen({ x: start.cx - dx / cam.k, y: start.cy - dy / cam.k, k: cam.k }); setzen(); } } });
    const ende = (e) => { const war = Z.has(e.pointerId); Z.delete(e.pointerId); if (Z.size < 2) pinch = null; svg.classList.remove("zieht");
      if (war && start && !weit && Z.size === 0) { const { o, z } = aufloesen(start.ziel, e.clientX, e.clientY); const fw = sinnTrefferBei(start.ziel, e.clientX, e.clientY); if (fw) sinnSatz(fw); else if (o) ruf("klick", o.dataset.o, e); else if (z) ruf("haus", z, e); else ruf("leer", e); }   // A62 (PLANSPIEL-3) × KLICKZONEN (PLANSPIEL-2) : aufloesen
      if (Z.size === 0) start = null; else { const r = [...Z.values()][0]; start = { x: r.x, y: r.y, cx: cam.x, cy: cam.y, ziel: svg }; weit = true; } };
    svg.addEventListener("pointerup", ende); svg.addEventListener("pointercancel", ende); svg.addEventListener("pointerleave", () => { hausUeber(null); ruf("ueber", null); });
    svg.addEventListener("dblclick", (e) => { if (!(e.target.closest && e.target.closest(".o"))) zoomAn(e.clientX, e.clientY, 1.7); });
    svg.addEventListener("keydown", (e) => { const o = e.target.closest && e.target.closest(".o"); if (o && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ruf("klick", o.dataset.o, e); return; } const s = 80 / cam.k; if (e.key === "ArrowLeft") fliegen({ x: cam.x - s }, 160); else if (e.key === "ArrowRight") fliegen({ x: cam.x + s }, 160); else if (e.key === "ArrowUp") fliegen({ x: cam.x, y: cam.y - s }, 160); else if (e.key === "ArrowDown") fliegen({ x: cam.x, y: cam.y + s }, 160); else if (e.key === "+" || e.key === "=") fliegen({ k: cam.k * 1.3 }, 200); else if (e.key === "-") fliegen({ k: cam.k / 1.3 }, 200); else if (e.key === "0") ganz(); else return; e.preventDefault(); });
    svg.addEventListener("focusin", (e) => { const o = e.target.closest && e.target.closest(".o"); if (o && !svg.matches(":hover")) { const p = pos(o.dataset.o); if (p && !sichtbar([p], cam.k)) fliegen({ x: p.x, y: p.y }, 250); } });
  }

  // ---------- mise en lumière, sélection, états ----------
  function fokus(ids) {
    fokusSet = ids && ids.length ? new Set(ids.map(ortVon).filter(Boolean)) : null; svg.classList.toggle("fokus", !!fokusSet); cv.classList.toggle("fokus", !!fokusSet);
    bereitOrt.forEach((teile, id) => teile.forEach((g) => g.classList.toggle("aus", !!fokusSet && !fokusSet.has(id))));
    LINIEN.forEach((l) => { const p = l.dataset.von, q = l.dataset.nach; l.classList.toggle("aus", !!fokusSet && !((fokusSet.has(p) || p === "bus") && (fokusSet.has(q) || q === "bus") && (fokusSet.has(p) || fokusSet.has(q)))); });
    bezuegeStellen();
  }
  function waehlen(id, zelle) {
    const alt = gewaehlt; if (alt && bereitOrt.get(alt)) bereitOrt.get(alt).forEach((g) => g.classList.remove("gewaehlt")); gHaus.querySelectorAll(".gewaehlt").forEach((n) => n.remove());
    gewaehlt = zelle ? zelle.ort : id ? ortVon(id) : null; if (gewaehlt && bereitOrt.get(gewaehlt)) bereitOrt.get(gewaehlt).forEach((g) => g.classList.add("gewaehlt"));
    const z = zelle || (id && HAUS.get(id)); if (z) hausUmriss(z, "gewaehlt");
    if (alt !== gewaehlt) { if (alt && CHIP.has(alt)) chipMalen(alt); if (gewaehlt && CHIP.has(gewaehlt)) chipMalen(gewaehlt); }
  }
  function zustand(karte) { const alt = [...ZST.keys()]; ZST.clear(); ZWANG.clear(); Object.entries(karte || {}).forEach(([id, v]) => { const o = ortVon(id); if (o && CHIP.has(o)) { ZST.set(o, v); ZWANG.add(o); } }); new Set([...alt, ...ZST.keys()]).forEach((id) => chipMalen(id)); }
  // une marque qui reste sur l'objet après un réglage : « vorher → jetzt »
  function marke(id, text) { const o = ortVon(id); if (!o || !CHIP.has(o)) return; if (text) MARKEN.set(o, PL.kurz(text, 40)); else MARKEN.delete(o); chipMalen(o); }
  // un essai (Probe) : les gares montrent le Ziel essayé, rien n'est écrit
  function karteProbe(k) { PROBE = k || null; for (let n = 1; n <= 7; n += 1) chipMalen(`g${n}`); }
  // un essai sur un autre réglage : une ligne violette sur les lieux où il vit
  function probeZeilen(karte) { const alt = [...PZEILE.keys()]; PZEILE.clear(); Object.entries(karte || {}).forEach(([id, t]) => { const o = ortVon(id); if (o && CHIP.has(o) && t) PZEILE.set(o, PL.kurz(t, 46)); }); new Set([...alt, ...PZEILE.keys()]).forEach((id) => chipMalen(id)); }
  // un bâtiment choisi devient un schéma : ses liens réels sont tracés sur la ville (qui tient, qui livre, à qui il passe, d'où ça vient)
  const BZ_FARBE = { haelt: MINT, liefert: GELB, dossier: GOLD, meldung: "#BFE3F5", karte: "#F4F8FB", ziel: "#F4F8FB", misst: GLAS, vertritt: "#C9B8FF", stoerung: BLAU, kreis: GLAS, handelt: GOLD, fehlt: ROT, bezug: "#9FB6C6" };
  function bezuege(liste) {
    if (!gBezug) return; gBezug.textContent = ""; BEZUG = [];
    (liste || []).forEach((z, n) => { const p = wo(z.von), q = wo(z.nach); if (!p || !q || (p.x === q.x && p.y === q.y)) return;
      const P0 = { x: p.x, y: p.y - p.h * 0.2 }, Q0 = { x: q.x, y: q.y - q.h * 0.2 }, d = Math.hypot(Q0.x - P0.x, Q0.y - P0.y), hub = Math.min(130, d * 0.24) * (n % 2 ? 1 : 0.72), mx = (P0.x + Q0.x) / 2, my = (P0.y + Q0.y) / 2 - hub, f = BZ_FARBE[z.art] || BZ_FARBE.bezug;
      const tl = Math.hypot(Q0.x - mx, Q0.y - my) || 1, ux = (Q0.x - mx) / tl, uy = (Q0.y - my) / tl, ex = Q0.x - ux * 3, ey = Q0.y - uy * 3, weg = `M${f1(P0.x)} ${f1(P0.y)}Q${f1(mx)} ${f1(my)} ${f1(ex - ux * 8)} ${f1(ey - uy * 8)}`;
      const g = el("g", { class: `bz bz-${z.art}${z.leise ? " leise" : ""}` }, gBezug);
      el("path", { d: weg, class: "bz-schatten", fill: "none" }, g); el("path", { d: weg, class: "bz-linie", fill: "none", stroke: f }, g);
      el("path", { d: `M${f1(ex)} ${f1(ey)}L${f1(ex - ux * 12 - uy * 5.4)} ${f1(ey - uy * 12 + ux * 5.4)}L${f1(ex - ux * 12 + uy * 5.4)} ${f1(ey - uy * 12 - ux * 5.4)}z`, fill: f, class: "bz-pfeil" }, g);
      if (z.text) { const t = PL.kurz(z.text, 30), w = Math.ceil(breite(t, 12.5) + 20), gl = el("g", { class: "bz-schild" }, g);
        el("rect", { x: -w / 2, y: -11, width: w, height: 22, rx: 11, stroke: f }, gl); tx(gl, 0, 4.4, t, "bz-t", 12.5, { "text-anchor": "middle" }); BEZUG.push({ g: gl, w, P0, C: { x: mx, y: my }, Q0, d }); } });
    bezuegeStellen();
  }
  function bezuegeStellen() {
    if (!BEZUG.length) return; const belegt = [], trifft = (r) => belegt.some((o) => r[0] < o[0] + o[2] && r[0] + r[2] > o[0] && r[1] < o[1] + o[3] && r[1] + r[3] > o[1]);
    CHIP.forEach((c, id) => { if (c.w && (!fokusSet || fokusSet.has(id))) belegt.push([c.ax + c.x0 * SKAL, c.ay + c.y0 * SKAL, c.w * SKAL, c.h * SKAL]); });
    // HOTFIX 1219 (PLANSPIEL-3, COORD 09:19 ; clé fix:planspiel_texte_1219, AUS = comme avant) : l'écriteau d'un lien évite aussi les
    // TEXTES des lieux (titres et lignes sous le titre, ex. « nicht gemessen » / « Projekte der Woche » de bs.B), pas seulement les pastilles
    if (PL.textFix && PL.textFix() && gBezug.ownerSVGElement && gBezug.getScreenCTM) { const m = gBezug.getScreenCTM(); if (m) { const inv = m.inverse();
      gBezug.ownerSVGElement.querySelectorAll(".o text").forEach((t) => { const r = t.getBoundingClientRect(); if (!r.width || !r.height) return; const a1 = new DOMPoint(r.left, r.top).matrixTransform(inv), a2 = new DOMPoint(r.right, r.bottom).matrixTransform(inv); belegt.push([Math.min(a1.x, a2.x), Math.min(a1.y, a2.y), Math.abs(a2.x - a1.x), Math.abs(a2.y - a1.y)]); }); } }
    BEZUG.slice().sort((p, q) => q.d - p.d).forEach((z) => { const w = z.w * SKAL, h = 22 * SKAL; let ok = null;
      for (const t of [0.5, 0.38, 0.62, 0.27, 0.73, 0.18, 0.82]) { const u = 1 - t, x = u * u * z.P0.x + 2 * u * t * z.C.x + t * t * z.Q0.x, y = u * u * z.P0.y + 2 * u * t * z.C.y + t * t * z.Q0.y, r = [x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6]; if (!trifft(r)) { ok = [x, y, r]; break; } }
      if (!ok) { z.g.style.display = "none"; return; } belegt.push(ok[2]); z.g.style.display = ""; z.g.setAttribute("transform", `translate(${f1(ok[0])} ${f1(ok[1])}) scale(${SKAL.toFixed(3)})`); });
  }
  // les dossiers en route : un petit train posé devant le bâtiment où le dossier attend
  let gZuege = null;
  function zuege(liste) {
    if (!gZuege) return; gZuege.textContent = ""; const je = {};
    (liste || []).forEach((d) => { const o = ORT[ortVon(d.ort) || "netz"]; if (!o) return; const n = (je[o.id] = (je[o.id] || 0) + 1) - 1, x = f1(o.x + o.aa + 20 + n * 30), y = f1(o.y + 8 + n * 15), f = d.zustand === "eng" || /blockiert/.test(d.text || "") ? ROT : d.zustand === "zb" || /versp/.test(d.text || "") ? GELB : MINT;
      const g = el("g", { class: "o zug-o", tabindex: 0, role: "button", "aria-label": `Dossier: ${d.name} · ${d.text || ""}` }, gZuege); g.dataset.o = d.id; el("title", {}, g).textContent = `${d.name} · ${d.text || ""}`;
      g.innerHTML = `<ellipse cx="${x + 2}" cy="${y + 3}" rx="17" ry="8" fill="#02080D" fill-opacity=".5"/>${PL.appLeben && PL.appLeben() ? `<ellipse class="zug-puls" cx="${x}" cy="${y - 4}" rx="20" ry="10" fill="none" stroke="${f}" stroke-width="2"/>` : ""}${quader(x, y, 0.5, 0.2, 7.5, { saat: n + 3, an: 1, l: "#DCE7EE", r: "#9FB6C6", t: f, licht: "#0A1B27", licht2: "#0A1B27" })}<rect class="treffer" x="${x - 20}" y="${y - 18}" width="40" height="32"/>`; });
  }

  // ---------- les signes en mouvement (la grammaire) ----------
  let FX = [];
  const fxDazu = (f) => { FX.push(f); wecken(); };
  const fxLeeren = () => { FX = []; gFx.textContent = ""; };
  function lauf(d, bau, o) { const p = el("path", { d, class: `fx-spur ${(o && o.cls) || ""}`, fill: "none" }, gFx), L = p.getTotalLength(), g = el("g", { class: "fx-ding" }, gFx); bau(g); const dauer = (o && o.dauer) || 1.5; let t = -((o && o.spaeter) || 0);
    const stell = (q) => { const c = p.getPointAtLength(L * q); g.setAttribute("transform", `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`); };
    if (PL.ruhig()) { stell(1); return; } stell(0); g.style.opacity = 0;
    fxDazu((dt) => { t += dt; if (t < 0) return true; const q = Math.min(1, t / dauer), e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; g.style.opacity = 1; stell(e); if (q >= 1) { if (o && o.bleibt) return false; g.style.opacity = Math.max(0, 1 - (t - dauer) * 1.6); if (t > dauer + 0.7) { g.remove(); p.remove(); return false; } } return true; }); }
  function fxSignal(von, nach, o) { const p = wo(von), q = wo(nach || "zw.tuerme"); if (!p || !q || (p.x === q.x && p.y === q.y)) return; lauf(bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 4 }), (g) => { el("circle", { r: 15, class: "fx-hof" }, g); el("circle", { r: 6, class: "fx-signal" }, g); }, Object.assign({ cls: "sp-signal" }, o)); }
  function fxKarte(nach, o) { const p = wo((o && o.von) || "org.vorschlag"), q = wo(nach); if (!p || !q) return; lauf(bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 2 - 8 }, 60), (g) => { el("rect", { x: -15, y: -10, width: 30, height: 20, rx: 4, class: "fx-karte" }, g); el("path", { d: "M-9 -3h18M-9 3h11", class: "fx-karte-l" }, g); }, Object.assign({ cls: "sp-karte", dauer: 1.6 }, o)); }
  function fxHand(id, o) { const p = wo(id); if (!p) return; const hx = p.x + p.w / 2 - 2, hy = p.y - p.h / 2 + 4, g = el("g", { class: `fx-hand${o && o.gestrichelt ? " gestrichelt" : ""}`, transform: `translate(${hx} ${hy})` }, gFx); el("circle", { r: 19 }, g); bild(g, "hand", 0, 0, 24); if (PL.ruhig()) return; let t = 0; g.style.opacity = 0; fxDazu((dt) => { t += dt; g.style.opacity = Math.min(1, t * 3); g.setAttribute("transform", `translate(${hx} ${hy - Math.sin(Math.min(1, t) * Math.PI) * 8})`); return t < 60; }); }
  function fxBlitz(id) { const p = wo(id); if (!p) return; const x = p.x - 6, y = p.y - p.h / 2 - 4, g = el("g", { class: "fx-blitz" }, gFx); el("path", { d: `M${x - 34} ${y - 78}L${x - 6} ${y - 40}L${x - 22} ${y - 36}L${x + 8} ${y + 4}` }, g); el("circle", { cx: x + 8, cy: y + 4, r: 9, class: "fx-blitz-p" }, g); if (PL.ruhig()) return; let t = 0; fxDazu((dt) => { t += dt; g.style.opacity = t < 0.5 ? (Math.sin(t * 40) > 0 ? 1 : 0.35) : 0.95; return t < 60; }); }
  const zugBau = (g) => { g.innerHTML = `<ellipse cx="2" cy="4" rx="20" ry="9" fill="#02080D" fill-opacity=".5"/>${quader(0, 0, 0.58, 0.22, 8.5, { saat: 4, an: 1, l: "#F1F6F9", r: "#B9CBD7", t: GOLD, licht: "#0A1B27", licht2: "#0A1B27" })}`; };
  function fxZug(von, nach, o) { const p = wo(von), q = wo(nach); if (!q) return; const weg = gleisWeg(von || "org.haende", nach) || (p && p !== q ? gleisWeg("org.haende", nach) : null);
    if (!weg) { if (!p || (p.x === q.x && p.y === q.y)) { const g = el("g", { class: "fx-ding", transform: `translate(${q.x + q.w / 2 + 6} ${q.y + q.h / 2 - 6})` }, gFx); zugBau(g); return; } lauf(bogen({ x: p.x, y: p.y + p.h / 2 - 8 }, { x: q.x, y: q.y + q.h / 2 - 8 }, 46), zugBau, Object.assign({ cls: "sp-zug", dauer: 1.7, bleibt: true }, o)); return; }
    lauf(weg, zugBau, Object.assign({ cls: "sp-gleis", dauer: 2.3, bleibt: true }, o)); }
  function fxAlarm(von, nach) { const p = wo(von), q = wo(nach); if (!p || !q) return; const n = el("path", { d: bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 2 }, 120), class: "fx-alarm", fill: "none" }, gFx); if (PL.ruhig()) return; let t = 0; fxDazu((dt) => { t += dt; n.setAttribute("stroke-dashoffset", (-t * 60).toFixed(1)); return t < 60; }); }
  function fxFrist(id, text) { const p = wo(id); if (!p) return; const s = String(text), w = breite(s, 13) + 20, g = el("g", { class: "fx-frist" }, gFx); el("rect", { x: p.x + p.w / 2 - 6, y: p.y + p.h / 2 - 4, width: w, height: 22, rx: 11 }, g); tx(g, p.x + p.w / 2 + 4, p.y + p.h / 2 + 11.5, s, "t-zst", 13); }

  // ---------- l'horloge du dessin : seules les choses qui roulent bougent ----------
  let letzt = 0, zeit = 0, kreisP = null, kreisL = 0, kreisG = null, pausiert = false;
  function kreisBauen() {   // la lumière qui fait le tour du Regelkreis : la gare où ça coince → Sinne → autour de l'anneau → Stimme → le profil qui tient la gare → la gare
    const ak = appK(), eng = (ak ? ak.engpass || 1 : (PL.kette ? PL.kette().engpass : A.kette().engpass) || 3), e = ORT[`g${eng}`], si = ORT["org.sinne"], st = ORT["org.stimme"], h = A.glied(eng) ? A.glied(eng).profil : null, hp = h && ORT[`prof.${h}`] ? `prof.${h}` : "prof.einsatzleiter", w = gleisWeg("org.stimme", hp), p = ORT[hp];
    const d = `${bogen({ x: e.x, y: e.y - 16 }, { x: si.x, y: si.y - si.hh }, 150)} L${si.x} ${si.y} A${RING.rx} ${RING.ry} 0 1 1 ${st.x} ${st.y} ${w ? w.replace(/^M[^L]*L/, "L") : ""} ${bogen({ x: p.x, y: p.y - p.hh }, { x: e.x, y: e.y - 16 }, 40).replace(/^M/, "L")}`;
    gKreis.textContent = ""; const vor1222 = schnell1222(); kreisP = el("path", { d, fill: "none", stroke: "none" }, vor1222 ? null : gKreis); kreisL = kreisP.getTotalLength(); const anfang1222 = vor1222 && kreisL > 0 && appK() ? kreisP.getPointAtLength(0) : null; if (vor1222) { gKreis.appendChild(kreisP); if (!(kreisL > 0)) kreisL = kreisP.getTotalLength(); } /* perf:planspiel_schnell_1222 : mesuré avant d'être posé, la page n'est pas recalculée ; AUS : posé puis mesuré */ kreisG = el("g", { class: "kreis-licht" }, gKreis); el("circle", { r: 17, class: "fx-hof" }, kreisG); el("circle", { r: 5.5, class: "kreis-p" }, kreisG); if (appK()) { const c0 = anfang1222 || kreisP.getPointAtLength(0); kreisG.setAttribute("transform", `translate(${c0.x.toFixed(1)} ${c0.y.toFixed(1)})`); }   // VIVANT 21.12 (Chef) : la lumière fait le tour du Regelkreis aussi dans l'app (avant : cachée, FIDÉLITÉ 16.12) ; posée au départ de son tour (mouvement réduit : elle y reste)
  }
  // KORREKTUR 16.12 (audit 3 D1) : l'horloge ne tourne que s'il y a quelque chose à bouger. Elle s'arrête d'elle-même quand
  // la ville est quittée (hôte détaché ou caché), quand l'onglet est caché, et quand plus rien ne bouge : une caméra posée,
  // aucun effet en cours, et le décor (lumières des voies, tour du Kreislauf, pulsations) n'anime que STILL_NACH secondes
  // après le dernier geste — jamais avec prefers-reduced-motion. Tout geste, tout vol, tout effet la réveille (wecken).
  const STILL_NACH = 12;
  // HOTFIX 16.12 (Chefin) : dans l'app, la ville VIT tant qu'elle est à l'écran (onglet visible, ville affichée, sans
  // prefers-reduced-motion) : décor continu à 20 images/s, les dossiers lus roulent, l'autopilot allumé se voit agir.
  // Elle s'arrête toujours quand l'onglet est caché, quand on quitte la ville, et avec prefers-reduced-motion (état fixe lisible).
  // VIVANT 21.12 (Chef : « pourquoi la ville est-elle morte ? ») : le HOTFIX ci-dessus rétabli — FIDÉLITÉ 16.12 l'avait écrasé
  //  (stillNach = 0 : le décor ne tournait JAMAIS dans l'app). Dans l'app : Infinity, la ville vit tant qu'elle est à l'écran ;
  //  l'horloge s'arrête toujours d'elle-même (onglet caché, ville quittée) et PL.ruhig() (prefers-reduced-motion) la fige.
  //  « Dans l'app » = l'hôte est là (PL.app.an()), même avant la première lecture (sinon la ville restait 12 s puis morte).
  const stillNach = () => ((PL.app && PL.app.an && PL.app.an()) || (PL.appLeben && PL.appLeben()) ? Infinity : STILL_NACH);
  const ZUSTAND_FARBE = () => ({ ok: MINT, zb: GELB, eng: ROT });
  // VIVANT 21.12 : les dossiers LUS (« Was läuft? ») roulent de profil en profil, une pastille par Ablauf tour à tour, couleur par
  //  état ; l'autopilot allumé (lu) : la main dorée agit sur les Hände toutes les 7 s. Rien d'inventé : liste non lue → rien.
  let lebenT = 0, lebenI = 0, handT = 0;
  function lebenTakt(dt) {
    const L = PL.appLeben ? PL.appLeben() : null; if (!L) return;
    lebenT += dt; handT += dt;
    if (L.zuege.length && lebenT >= Math.max(1.1, 3.2 / Math.min(4, L.zuege.length))) { lebenT = 0; const d = L.zuege[lebenI++ % L.zuege.length], f = ZUSTAND_FARBE()[d.zustand] || MINT, von = `prof.${d.von}`, nach = d.nach ? `prof.${d.nach}` : "org.gedaechtnis";
      const weg = gleisWeg(von, nach), p = wo(von), q = wo(nach);
      if (p && q && (weg || p !== q)) lauf(weg || bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 2 }, 60), (g) => { el("circle", { r: 16, class: "fx-hof" }, g); el("circle", { r: 7.5, fill: f, stroke: "#06141D", "stroke-width": 2 }, g); }, { cls: "sp-gleis", dauer: 2.6 }); }
    if (L.autopilot === true && handT >= 7) { handT = 0; const p = wo("org.haende"); if (p) { const hx = p.x + p.w / 2 - 2, hy = p.y - p.h / 2 + 4, g = el("g", { class: "fx-hand", transform: `translate(${hx} ${hy})` }, gFx); el("circle", { r: 19 }, g); bild(g, "hand", 0, 0, 24); let t = 0;
      fxDazu((dt) => { t += dt; g.style.opacity = t < 0.4 ? t / 0.4 : t > 2.6 ? Math.max(0, (3.2 - t) / 0.6) : 1; g.setAttribute("transform", `translate(${hx} ${hy - Math.sin(Math.min(1, t / 1.6) * Math.PI) * 8})`); if (t > 3.2) { g.remove(); return false; } return true; }); } }
  }
  // FLUX 21.12 (Chef : « on ne voit aucune interaction entre les éléments ») : des flux de VRAIES données circulent SEULS
  //  entre les quartiers (PL.appFluss, host/fluss1221.js) :
  //   · fils continus : les Drähte vivants (cyan) et les liens configurés du catalogue 1217 (suites d'un domaine à l'autre,
  //     signaux vers les profils ; or pâle), épaisseur selon le nombre ; ils coulent tant que la ville vit (classe still : arrêt) ;
  //   · pastilles : chaque ligne du Verlauf du Netz (Vorschlag d'un Draht, Vorgang ouvert/fermé, Aktion exécutée) part du
  //     quartier qui émet vers celui qui reçoit, rejouée dans l'ordre réel en Zeitraffer, l'échelle et l'heure affichées.
  //  Rien d'inventé : source pas lue → rien ne circule et la légende le dit (« nicht gelesen »). Mouvement réduit : rien.
  // DIMENSIONS 21.12 (Chef : « on doit pouvoir sélectionner ce qu'on veut voir, par dimension ; on peut aussi tout voir ») :
  //  chaque sorte de flux est une dimension, avec sa couleur, sa forme (fil qui coule = lien ; point qui roule = ce qui s'est
  //  passé) et une phrase. La légende est un sélecteur : « Alle » montre tout ; un clic sur une dimension quand tout est
  //  montré ne garde qu'elle ; ensuite chaque clic l'ajoute ou la retire. Le choix vaut pour cette ville ouverte.
  const FL_DIM = [
    { k: "draht", gruppe: "linie", farbe: "#6FE3FF", name: "Drähte", satz: "Signal → Ablauf, den es startet" },
    { k: "folge", gruppe: "linie", farbe: "#F2C45A", name: "Folgen", satz: "Ablauf → nächster Ablauf in einem anderen Bereich" },
    { k: "signal", gruppe: "linie", farbe: "#D6A0FF", name: "Signale", satz: "Bereich → Profil, das das Signal bekommt" },
    { k: "vorschlag", gruppe: "punkt", farbe: "#5FA8FF", name: "Vorschläge", satz: "ein Draht hat ausgelöst" },
    { k: "vorgang", gruppe: "punkt", farbe: "#7FF0B4", name: "Vorgänge", satz: "das Netz öffnet einen Schritt" },
    { k: "erledigt", gruppe: "punkt", farbe: "#F4F7FA", name: "Erledigt", satz: "Schritt fertig → nächster Schritt" },
    { k: "aktion", gruppe: "punkt", farbe: "#FF9A5A", name: "Aktionen", satz: "die Hände haben ausgeführt" }];
  const FL_FARBE = Object.fromEntries(FL_DIM.map((d) => [d.k, d.farbe]));
  const FL_SPEICHER = "planspiel.fluss.dimensionen";   // le choix gardé dans ce navigateur (rien n'est envoyé) ; illisible → tout
  const FL_AN = (() => { try { const v = JSON.parse(localStorage.getItem(FL_SPEICHER) || "null"); const l = Array.isArray(v) ? v.filter((k) => FL_DIM.some((d) => d.k === k)) : []; if (l.length) return new Set(l); } catch (e) { /* stockage fermé : tout */ } return new Set(FL_DIM.map((d) => d.k)); })();
  let gFluss = null, flussLeg = null, flussVon = undefined, flussPruefT = 9, flussUhr = 0, flussI = 0, flussRunde = -1, flussLegT = 9;
  const DAT = (() => { try { return new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }); } catch (e) { return null; } })();
  const dat = (t) => (DAT ? DAT.format(new Date(t)).replace(",", "") : new Date(t).toISOString().slice(0, 16));   // TT.MM.JJJJ hh:mm, heure de Berlin
  const datTag = (t) => dat(t).slice(0, 10);   // SINN 21.12 : TT.MM.JJJJ
  function flussLaenge(N) { return Math.max(45, Math.min(600, N.ereignisse.length * 1.6)); }   // une pastille toutes les ≈ 1,6 s en moyenne, une boucle entre 45 s et 10 min
  function flussMassstab(N) { const s = (N.bis - N.von) / 1000 / flussLaenge(N), m = s / 60; return m >= 90 ? `${(m / 60).toFixed(1).replace(".", ",")} Std.` : `${Math.max(1, Math.round(m))} min`; }
  function flussZeigen() {   // la sélection appliquée : fils, points en vol, boutons
    if (flussVon && flussVon.betrieb) return sinnZeigen();   // SINN 21.12 (fix:planspiel_flux_sinn_1221) : par métier ; AUS : jamais posé
    // COORD2 21.12 : les dimensions non choisies restent visibles EN SOURDINE (pâles, immobiles), elles ne disparaissent pas
    if (gFluss) gFluss.querySelectorAll(".fluss-weg").forEach((p) => p.classList.toggle("fluss-leise", !FL_AN.has(p.dataset.dim)));
    gFx.querySelectorAll(".fluss-ding").forEach((g) => g.classList.toggle("fluss-leise", !FL_AN.has(g.dataset.dim)));
    if (flussLeg) { const alle = FL_AN.size === FL_DIM.length; flussLeg.querySelectorAll("button[data-k]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === "alle" ? alle : FL_AN.has(b.dataset.k)))); }
  }
  function flussWahl(k) {
    if (k === "alle") FL_DIM.forEach((d) => FL_AN.add(d.k));
    else if (FL_AN.size === FL_DIM.length) { FL_AN.clear(); FL_AN.add(k); }
    else { if (FL_AN.has(k)) FL_AN.delete(k); else FL_AN.add(k); if (!FL_AN.size) FL_DIM.forEach((d) => FL_AN.add(d.k)); }
    try { localStorage.setItem(FL_SPEICHER, JSON.stringify([...FL_AN])); } catch (e) { /* stockage fermé : le choix vaut pour cette ouverture */ }
    flussZeigen(); wecken();
  }
  function flussBauen(F) {
    if (!gFluss) { gFluss = el("g", { class: "fluss" }, null); welt.insertBefore(gFluss, gHaus); }
    gFluss.textContent = ""; const paare = new Map();
    const dazu = (liste, art) => (liste || []).forEach((w) => { const a = PL.flussOrt(w.von), b = PL.flussOrt(w.nach); if (!a || !b || a === b) return; const k = `${art}|${a}|${b}`; paare.set(k, (paare.get(k) || 0) + w.n); });
    if (F.katalog) { dazu(F.katalog.folgen, "folge"); dazu(F.katalog.signale, "signal"); }
    if (F.draehte) dazu(F.draehte.wege, "draht");
    const NAME = (k) => FL_DIM.find((d) => d.k === k);
    paare.forEach((n, k) => { const [art, a, b] = k.split("|"), p = wo(a), q = wo(b); if (!p || !q) return;
      const d = bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 4 }, art === "draht" ? null : 90);
      const pf = el("path", { d, class: `fluss-weg fluss-${art}`, fill: "none", "stroke-width": f1(Math.min(art === "draht" ? 8 : 6, 2.4 + Math.sqrt(n) * (art === "draht" ? 1.1 : 0.8))) }, gFluss); pf.dataset.n = n; pf.dataset.dim = art;
      el("title", {}, pf).textContent = `${NAME(art).name} (${NAME(art).satz}): ${(PL.info(a) || { name: a }).name} → ${(PL.info(b) || { name: b }).name} · ${n}`; if (F.betrieb) { pf.classList.add("fluss-technik"); pf.firstChild.textContent = `Technik (Verdrahtung, keine Aktivität): ${pf.firstChild.textContent}`; } });
    if (F.betrieb) sinnWege(F.betrieb);   // SINN 21.12 : les mouvements réels du Betrieb, chaque fil porte sa phrase métier
    flussZeigen();
  }
  // HOTFIX 21.12 (fix:planspiel_flux_lesen_1221, l'hôte pose F.stand ; AUS : jamais posé) : « nicht gelesen » seulement si la
  //  lecture est FINIE et que la source a échoué ; pendant la lecture : « wird gelesen … »
  const flussLiest = (F) => !!(F && F.stand && F.stand.fix && !F.stand.gelesen);
  function flussZahl(F, k) {
    const N = F.netz, D = F.draehte, K = F.katalog, s = (l) => (l || []).reduce((x, w) => x + w.n, 0);
    if (flussLiest(F) && (k === "draht" ? !D : k === "folge" || k === "signal" ? !K : !N)) return "wird gelesen …";
    if (k === "draht") return D ? `${D.lebend} lebend` : "nicht gelesen";
    if (k === "folge") return K ? String(s(K.folgen)) : "nicht gelesen";
    if (k === "signal") return K ? String(s(K.signale)) : "nicht gelesen";
    return N ? String(N.ereignisse.filter((e) => e.art === k).length) : "nicht gelesen";
  }
  function flussLegende(F) {
    if (!host) return;
    if (F && F.betrieb) return sinnLegende(F);   // SINN 21.12 (fix:planspiel_flux_sinn_1221) ; AUS : la légende d'hier
    if (!flussLeg) {
      // HOTFIX 21.12 (fix:planspiel_flux_lesen_1221 ; AUS : posée sur la carte, en haut à gauche, comme hier) : la légende va dans
      //  le tiroir du bas « Zeichen » (repliable) — elle ne recouvre plus le titre, la recherche, la semaine ni le journal
      const fix = !!(F && F.stand && F.stand.fix), tiroir = (fix || PLAN_AN) && host.parentElement ? host.parentElement.querySelector(".pl-zeichen") : null;
      flussLeg = document.createElement("div"); flussLeg.className = tiroir ? "pl-fluss-leg fx1221" : "pl-fluss-leg"; if (tiroir) { tiroir.setAttribute("data-fluss1221", ""); const sm = tiroir.querySelector("summary"); if (sm && !sm.querySelector(".fx1221-z")) { const z = document.createElement("span"); z.className = "fx1221-z"; z.textContent = "· Flüsse"; sm.appendChild(z); } tiroir.insertBefore(flussLeg, sm ? sm.nextSibling : tiroir.firstChild); } else host.appendChild(flussLeg);
      ["pointerdown", "wheel", "keydown", "dblclick"].forEach((n) => flussLeg.addEventListener(n, (ev) => ev.stopPropagation()));
      const kopf = document.createElement("button"); kopf.type = "button"; kopf.className = "pl-fluss-kopf"; kopf.textContent = tiroir ? "Flüsse" : "Flüsse: was fließt wohin";
      const eng = !tiroir && typeof matchMedia === "function" && matchMedia("(max-width:40rem)").matches; kopf.setAttribute("aria-expanded", String(!eng)); flussLeg.appendChild(kopf);
      const inhalt = document.createElement("div"); inhalt.className = "pl-fluss-inhalt"; inhalt.hidden = eng; flussLeg.appendChild(inhalt);
      kopf.addEventListener("click", () => { const auf = kopf.getAttribute("aria-expanded") !== "true"; kopf.setAttribute("aria-expanded", String(auf)); inhalt.hidden = !auf; });
      const knopf = (k, html, titel) => { const b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.className = "pl-fluss-dim"; b.innerHTML = html; if (titel) b.title = titel; b.addEventListener("click", () => flussWahl(k)); return b; };
      const alle = document.createElement("div"); alle.className = "pl-fluss-reihe"; alle.appendChild(knopf("alle", "<b>Alle zeigen</b>", "Alle Dimensionen gleichzeitig")); inhalt.appendChild(alle);
      for (const [gr, titel] of [["linie", "Verbindungen · fließen dauernd"], ["punkt", "Was passiert ist · Netz-Verlauf im Zeitraffer"]]) {
        const h = document.createElement("div"); h.className = "pl-fluss-gruppe"; h.textContent = titel; inhalt.appendChild(h);
        const r = document.createElement("div"); r.className = "pl-fluss-reihe"; inhalt.appendChild(r);
        for (const d of FL_DIM.filter((x) => x.gruppe === gr)) r.appendChild(knopf(d.k, `<i class="pl-fluss-sw ${gr}" style="--fl:${d.farbe}"></i><span><b>${d.name}</b> <em data-z="${d.k}"></em><small>${d.satz}</small></span>`, `${d.name}: ${d.satz}`));
      }
      const st = document.createElement("div"); st.className = "pl-fluss-stand"; inhalt.appendChild(st);
      flussZeigen();
    }
    flussLeg.querySelectorAll("em[data-z]").forEach((e) => { const t = flussZahl(F, e.dataset.z); if (e.textContent !== t) e.textContent = t; });
    const N = F.netz, st = flussLeg.querySelector(".pl-fluss-stand");
    const t = !N && flussLiest(F) ? "Netz-Verlauf: wird gelesen …" : N ? (N.ereignisse.length ? `Zeitraffer: 1 s = ${flussMassstab(N)} · ${N.tage} Tage · jetzt gezeigt: ${dat(N.von + ((flussUhr % flussLaenge(N)) / flussLaenge(N)) * (N.bis - N.von))}` : `Netz-Verlauf: in ${N.tage} Tagen nichts gelaufen`) : "Netz-Verlauf: nicht gelesen · keine Punkte";
    if (st && st.textContent !== t) st.textContent = t;
  }
  // ------------------------------------------------------------------------------------------------------------------------------
  // SINN 21.12 (Chef : « Qu'est-ce que ça veut dire ? Drähte, Folgen ? … savoir d'un coup d'œil ce qui se passe dans toute l'app »)
  //  clé fix:planspiel_flux_sinn_1221 — l'hôte (host/betrieb1221.js) pose F.betrieb seulement clé AN ; AUS : rien d'ici ne tourne.
  //  En tête « Was gerade im Betrieb läuft » : les mouvements RÉELS (journal de l'app, 24 h et 7 jours) par métier ; chaque ligne
  //  dit d'où vers où, combien, l'état, et ouvre l'écran de l'app. Les fils de la ville portent la même phrase (survol, toucher).
  //  « Seit deinem letzten Blick » : depuis la dernière fois que CE tiroir a été ouvert sur ce poste (rien n'est envoyé).
  //  Le catalogue (Drähte, Folgen, Signale) descend dans « Technik: wie die Module verbunden sind ». Rien n'est écrit.
  const BE_FARBE = { personal: "#7FF0B4", material: "#F2C45A", fahrzeuge: "#FF9A5A", unterkunft: "#D6A0FF", fristen: "#FF7A8A", freigaben: "#5FA8FF", auftraege: "#9FEAFF", projekte: "#C9E27A", autopilot: "#F4F7FA" };
  const ZUSTAND_WORT = { "läuft": "läuft", wartet: "wartet", erledigt: "erledigt", blockiert: "blockiert" };
  const BE_SPEICHER = "planspiel.betrieb.bereiche", BLICK_SPEICHER = "planspiel.betrieb.letzterBlick";
  let beWahl = (() => { try { const v = JSON.parse(localStorage.getItem(BE_SPEICHER) || "null"); if (Array.isArray(v) && v.length) return new Set(v.map(String)); } catch (e) { /* stockage fermé : tout */ } return null; })();   // null = tous les métiers
  const beAn = (k) => !beWahl || beWahl.has(k);
  let sinnSig = null, sinnNCache = null, sinnNVon = null, blickAlt = undefined, blickOffenSeit = null;
  const escH = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ortName = (b) => { const o = PL.flussOrt(b); const i = o && PL.info ? PL.info(o) : null; return i && i.name ? i.name : b === "@netz" ? "Netz" : b === "@haende" ? "Hände" : String(b || ""); };
  function blickLesen() { if (blickAlt !== undefined) return blickAlt; let t = null; try { const v = Number(localStorage.getItem(BLICK_SPEICHER)); t = Number.isFinite(v) && v > 0 ? v : null; } catch (e) { t = null; } blickAlt = t; return t; }
  function blickMerken(t) { try { localStorage.setItem(BLICK_SPEICHER, String(t)); } catch (e) { /* stockage fermé : le prochain regard repart de 24 h */ } }
  function appOeffnen(view) {   // l'écran de l'app par son adresse (la porte de navigation de l'app : /<écran> + Retour du navigateur) ; droits jugés par l'app
    if (!view || typeof history === "undefined") return;
    try { history.pushState(history.state, "", "/" + view); window.dispatchEvent(new PopStateEvent("popstate", { state: history.state })); } catch (e) { /* hors app */ }
  }
  function sinnN(B) {   // les événements du journal, rejoués en Zeitraffer (même horloge que le Netz-Verlauf d'hier)
    if (sinnNVon === B && sinnNCache) return sinnNCache;
    const Z = new Map(B.zeilen.map((z) => [z.k, z]));
    sinnNVon = B; sinnNCache = { von: B.von, bis: B.bis, tage: B.tage, ereignisse: B.ereignisse.map((e) => ({ t: e.t, art: e.bereich, von: e.von, nach: e.nach, sinn: true, wort: e.wort, satz: (Z.get(e.zeile) || {}).satz || "", zeile: e.zeile })) };
    return sinnNCache;
  }
  function sinnWege(B) {
    const paare = new Map();
    for (const z of B.zeilen) { if (!z.n) continue; const a = PL.flussOrt(z.von), b = PL.flussOrt(z.nach); if (!a || !b || a === b) continue; const k = `${a}|${b}`; if (!paare.has(k)) paare.set(k, []); paare.get(k).push(z); }
    paare.forEach((liste, k) => { const [a, b] = k.split("|"), p = wo(a), q = wo(b); if (!p || !q) return;
      liste.forEach((z, i) => {
        const d = bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 4 }, 70 + i * 34);
        const satz = `${z.satz} · ${ortName(z.von)} → ${ortName(z.nach)} · 7 Tage: ${z.n}${z.n24 ? ` · 24 Std.: ${z.n24}` : ""}${z.zustand ? ` · ${ZUSTAND_WORT[z.zustand] || z.zustand}` : ""}`;
        const pf = el("path", { d, class: `fluss-weg fluss-sinn fluss-z-${z.zustand || "leer"}`, fill: "none", stroke: BE_FARBE[z.bereich] || "#7FF0B4", "stroke-width": f1(Math.min(9, 2.6 + Math.sqrt(z.n) * 0.7)) }, gFluss);
        pf.dataset.dim = z.bereich; pf.dataset.zeile = z.k; el("title", {}, pf).textContent = satz;
        const hit = el("path", { d, class: "fluss-treffer", fill: "none" }, gFluss); hit.dataset.dim = z.bereich; hit.dataset.satz = satz; hit.dataset.view = z.view || ""; el("title", {}, hit).textContent = satz;
      }); });
  }
  // le doigt sur un fil métier (SINN 21.12) : la cible, ou — le téléphone « aimante » le toucher vers un bâtiment voisin — l'élément
  //  réellement sous le doigt ; un doigt posé sur un bâtiment ouvre le bâtiment. AUS : aucun fil métier, null.
  function sinnTrefferBei(ziel, cx, cy) {
    if (!gFluss) return null;
    let echt = null; try { echt = document.elementFromPoint(cx, cy); } catch (er) { echt = null; }   // ce qui est VRAIMENT sous le doigt
    for (const t of [ziel, echt]) { const h = t && t.closest ? t.closest(".fluss-treffer") : null; if (h && !h.classList.contains("fluss-leise")) return h; }
    return null;
  }
  function sinnSatz(hit) {   // toucher un fil : sa phrase métier, posée au milieu du fil quelques secondes
    const s = PL.kurz ? PL.kurz(hit.dataset.satz || "", 110) : String(hit.dataset.satz || "").slice(0, 110); if (!s) return;
    welt.querySelectorAll(".fluss-satz").forEach((g) => g.remove());
    let m = null; try { const L = hit.getTotalLength(); m = hit.getPointAtLength(L / 2); } catch (e) { m = null; } if (!m) return;
    // lisible à l'écran quel que soit le zoom, sur deux lignes (la phrase ; d'où → où, combien, état), gardée dans l'écran
    const teile = s.split(" · "), z1 = teile[0], z2 = teile.slice(1).join(" · ");
    let lw = -Infinity, rw = Infinity; try { const r = svg.getBoundingClientRect(), inv = gFx.getScreenCTM().inverse(), a = svg.createSVGPoint(), b = svg.createSVGPoint(); a.x = r.left + 8; a.y = r.top; b.x = r.right - 8; b.y = r.top; lw = a.matrixTransform(inv).x; rw = b.matrixTransform(inv).x; } catch (er) { /* */ }
    let k = Math.max(1, 1 / Math.max(0.05, cam.k)); const roh = Math.max(breite(z1, 13), breite(z2, 12)) + 20; if (Number.isFinite(rw - lw) && roh * k > rw - lw) k = (rw - lw) / roh;
    const w = roh * k, h = (z2 ? 40 : 24) * k, g = el("g", { class: "fx-frist fakt fluss-satz" }, PLAN_AN ? welt : gFx);   // PLAN 1222 : la réponse au clic reste au-dessus des étiquettes
    const x0 = Number.isFinite(lw) ? Math.min(Math.max(m.x - w / 2, lw), rw - w) : m.x - w / 2, y0 = m.y - h - 8 * k;
    el("rect", { x: x0, y: y0, width: w, height: h, rx: 11 * k }, g); tx(g, x0 + 10 * k, y0 + 16 * k, z1, "t-zst", 13 * k); if (z2) tx(g, x0 + 10 * k, y0 + 32 * k, z2, "t-zst", 12 * k);
    setTimeout(() => { g.style.transition = "opacity .8s"; g.style.opacity = 0; setTimeout(() => g.remove(), 900); }, 7000);
    wecken();
  }
  function sinnPastille(e, p, q) {
    if (gFx.querySelectorAll(".fluss-ding").length > 14) return;
    const f = BE_FARBE[e.art] || "#7FF0B4";
    lauf(bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 2 }), (g) => { g.classList.add("fluss-ding"); g.dataset.dim = e.art; if (!beAn(e.art)) g.classList.add("fluss-leise"); el("circle", { r: 22, fill: f, "fill-opacity": 0.22 }, g); el("circle", { r: 9.5, fill: f, stroke: "#06141D", "stroke-width": 2.5 }, g); el("title", {}, g).textContent = `${e.wort}${e.satz ? ` · ${e.satz}` : ""} · ${dat(e.t)}`; }, { cls: `sp-fluss sp-fluss-sinn`, dauer: 2.4 });
  }
  function sinnZeigen() {
    if (gFluss) gFluss.querySelectorAll(".fluss-sinn,.fluss-treffer").forEach((p) => p.classList.toggle("fluss-leise", !beAn(p.dataset.dim)));
    gFx.querySelectorAll(".fluss-ding").forEach((g) => g.classList.toggle("fluss-leise", !beAn(g.dataset.dim)));
    if (flussLeg) { flussLeg.querySelectorAll("button[data-be]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.be === "alle" ? !beWahl : beAn(b.dataset.be))));
      flussLeg.querySelectorAll("li[data-be]").forEach((li) => { li.hidden = !beAn(li.dataset.be); }); }
  }
  function sinnWahl(k, alle) {   // « Alle » : tout ; un clic quand tout est montré ne garde que ce métier ; ensuite chaque clic l'ajoute ou le retire
    if (k === "alle") beWahl = null;
    else if (!beWahl) beWahl = new Set([k]);
    else { if (beWahl.has(k)) beWahl.delete(k); else beWahl.add(k); if (!beWahl.size || beWahl.size === alle.length) beWahl = null; }
    try { if (beWahl) localStorage.setItem(BE_SPEICHER, JSON.stringify([...beWahl])); else localStorage.removeItem(BE_SPEICHER); } catch (e) { /* stockage fermé : le choix vaut pour cette ouverture */ }
  }
  function sinnLegende(F) {
    const B = F.betrieb;
    if (flussLeg && !flussLeg.classList.contains("pl-sinn")) { flussLeg.remove(); flussLeg = null; }
    if (!flussLeg) {
      const tiroir = host.parentElement ? host.parentElement.querySelector(".pl-zeichen") : null;
      flussLeg = document.createElement("div"); flussLeg.className = tiroir ? "pl-fluss-leg fx1221 pl-sinn" : "pl-fluss-leg pl-sinn";
      if (tiroir) { tiroir.setAttribute("data-fluss1221", ""); tiroir.setAttribute("data-sinn1221", ""); const sm = tiroir.querySelector("summary"); if (sm && !sm.querySelector(".fx1221-z")) { const z = document.createElement("span"); z.className = "fx1221-z"; z.textContent = "· Betrieb"; sm.appendChild(z); }
        tiroir.insertBefore(flussLeg, sm ? sm.nextSibling : tiroir.firstChild);
        tiroir.addEventListener("toggle", () => { const jetzt = Date.now(); if (tiroir.open) { blickOffenSeit = jetzt; } else if (blickOffenSeit) { blickMerken(jetzt); blickOffenSeit = null; } });
        if (tiroir.open) blickOffenSeit = Date.now();
      } else host.appendChild(flussLeg);
      window.addEventListener("pagehide", () => { if (blickOffenSeit) blickMerken(Date.now()); });
      ["pointerdown", "wheel", "keydown", "dblclick"].forEach((n) => flussLeg.addEventListener(n, (ev) => ev.stopPropagation()));
      flussLeg.addEventListener("click", (ev) => { const b = ev.target.closest && ev.target.closest("button"); if (!b) return;
        if (b.dataset.oeffnen) { appOeffnen(b.dataset.oeffnen); return; }
        if (b.dataset.be) { sinnWahl(b.dataset.be, (flussVon && flussVon.betrieb ? flussVon.betrieb.bereiche : []).map((x) => x.k)); sinnZeigen(); wecken(); } });
      sinnSig = null;
    }
    const t = Date.now(), alt = blickLesen(), seitT = alt != null ? alt : t - 86400000;
    const neu = (B.ereignisse || []).filter((e) => e.t > seitT);
    const sig = `${B.von}|${B.zeilen.map((z) => `${z.k}:${z.n}:${z.n24}:${z.zustand}:${z.satz}`).join(",")}|${neu.length}|${B.gelesen}|${B.liest}|${flussZahl(F, "draht")}|${F.netz ? F.netz.ereignisse.length : "x"}`;
    if (sig === sinnSig) return; sinnSig = sig;
    const zahl = (n) => (n == null ? "nicht gelesen" : String(n));
    const kopfTxt = `Letzte 24 Stunden und 7 Tage (${datTag(B.von)} – ${datTag(B.bis)}) · aus dem Verlauf der App`;
    // « Seit deinem letzten Blick » : la liste courte, groupée (même ligne, même geste), la plus récente d'abord, cliquable
    const gruppen = new Map(); for (const e of neu) { const k = `${e.zeile}|${e.wort}`; const g = gruppen.get(k) || { n: 0, t: 0, e }; g.n += 1; if (e.t > g.t) g.t = e.t; gruppen.set(k, g); }
    const zMap = new Map(B.zeilen.map((z) => [z.k, z]));
    const gl = [...gruppen.values()].sort((a, b) => b.t - a.t);
    const seitListe = gl.slice(0, 6).map((g) => { const z = zMap.get(g.e.zeile) || {}; return `<li><button type="button" class="pl-sinn-seit-z" ${z.view ? `data-oeffnen="${escH(z.view)}"` : "disabled"} title="${escH(z.satz || "")}"><b>${g.n}×</b> ${escH(g.e.wort)} <small>${escH(z.bereichName || "")} · zuletzt ${escH(dat(g.t))}</small></button></li>`; }).join("");
    const seitKopf = !B.gelesen ? (B.liest ? "wird gelesen …" : "nicht gelesen") : `${neu.length} ${neu.length === 1 ? "Ereignis" : "Ereignisse"}`;
    const seitWann = alt != null ? `seit ${dat(alt)}` : "noch kein letzter Blick auf diesem Gerät: die letzten 24 Stunden";
    const reihen = B.bereiche.map((b) => `<button type="button" class="pl-fluss-dim" data-be="${b.k}" aria-pressed="false"><i class="pl-fluss-sw punkt" style="--fl:${BE_FARBE[b.k]}"></i><span><b>${escH(b.name)}</b> <em>${zahl(b.n)}</em></span></button>`).join("");
    const zeilen = B.bereiche.map((b) => { const zs = b.zeilen.map((k) => zMap.get(k)).filter(Boolean); if (!zs.length) return "";
      return `<li data-be="${b.k}"><div class="pl-sinn-b" style="--fl:${BE_FARBE[b.k]}">${escH(b.name)}</div><ul>${zs.map((z) => `<li class="pl-sinn-z" data-zustand="${z.zustand || (z.n == null ? "ungelesen" : "leer")}"><p class="pl-sinn-satz">${escH(z.satz)}</p><p class="pl-sinn-meta">${escH(ortName(z.von))} → ${escH(ortName(z.nach))} · 7 Tage: <b>${zahl(z.n)}</b>${z.n ? ` · 24 Std.: <b>${z.n24}</b>` : ""}${z.zustand ? ` <span class="pl-sinn-zst" data-zustand="${z.zustand}">${ZUSTAND_WORT[z.zustand] || z.zustand}</span>` : ""}${z.view ? ` <button type="button" class="pl-sinn-auf" data-oeffnen="${escH(z.view)}">Öffnen</button>` : ""}</p></li>`).join("")}</ul></li>`; }).join("");
    const N = F.netz;
    const technik = `<details class="pl-sinn-technik"><summary>Technik: wie die Module verbunden sind</summary><p>Diese Zahlen beschreiben die <b>Verdrahtung</b> der App, nicht was passiert ist: sie sind jeden Tag gleich, solange niemand etwas umstellt. Drähte = welches Signal welchen Ablauf startet; Folgen = welcher Ablauf in einem anderen Bereich weitergeht; Signale = welcher Bereich welches Profil benachrichtigt. Auf der Karte: blasse Linien.</p><ul><li>Drähte: ${escH(flussZahl(F, "draht"))}</li><li>Folgen: ${escH(flussZahl(F, "folge"))}</li><li>Signale: ${escH(flussZahl(F, "signal"))}</li><li>Netz-Motor (automatische Vorgänge): ${N ? `${N.ereignisse.length} in ${N.tage} Tagen` : "nicht gelesen"}</li></ul></details>`;
    const techOffen = !!flussLeg.querySelector(".pl-sinn-technik[open]");   // le repli garde son état d'une relecture à l'autre
    flussLeg.innerHTML = `<div class="pl-sinn-kopf"><b>Was gerade im Betrieb läuft</b><small>${escH(kopfTxt)}</small></div>`
      + `<div class="pl-fluss-reihe pl-sinn-wahl"><button type="button" class="pl-fluss-dim" data-be="alle" aria-pressed="false"><b>Alle Bereiche</b></button>${reihen}</div>`
      + `<ul class="pl-sinn-liste">${zeilen}</ul>`
      + `<div class="pl-sinn-seit"><div class="pl-sinn-seit-k"><b>Seit deinem letzten Blick:</b> ${escH(seitKopf)} <small>${escH(seitWann)}</small></div>${seitListe ? `<ul>${seitListe}</ul>` : ""}${gl.length > 6 ? `<small>und ${gl.length - 6} weitere Arten</small>` : ""}</div>`
      + technik;
    if (techOffen) { const d = flussLeg.querySelector(".pl-sinn-technik"); if (d) d.open = true; }
    sinnZeigen();
  }
  function flussPastille(e) {
    const a = PL.flussOrt(e.von), b = PL.flussOrt(e.nach); if (!a || !b || a === b) return; const p = wo(a), q = wo(b); if (!p || !q) return;
    if (gFx.querySelectorAll(".fluss-ding").length > 14) return;   // au plus 14 en vol : un pic réel reste lisible
    if (e.sinn) return sinnPastille(e, p, q);   // SINN 21.12 : la pastille porte la phrase métier
    const f = FL_FARBE[e.art] || "#7FF0B4";   // l'arc direct (pas de recherche de voie à chaque départ : aucune saccade)
    lauf(bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 2 }), (g) => { g.classList.add("fluss-ding"); g.dataset.dim = e.art; if (!FL_AN.has(e.art)) g.classList.add("fluss-leise"); el("circle", { r: 22, fill: f, "fill-opacity": 0.22 }, g); el("circle", { r: 9.5, fill: f, stroke: "#06141D", "stroke-width": 2.5 }, g); const D = FL_DIM.find((x) => x.k === e.art); el("title", {}, g).textContent = `${D ? `${D.name}: ${D.satz}` : ""}${e.name ? ` · ${e.name}` : ""}${e.nr ? ` · Schritt ${e.nr}` : ""} · ${dat(e.t)}`; }, { cls: `sp-fluss sp-fluss-${e.art}`, dauer: 2.4 });
  }
  function flussTakt(dt) {
    flussPruefT += dt; if (flussPruefT >= 2) { flussPruefT = 0; const F = PL.appFluss ? PL.appFluss() : null; if (F !== flussVon) { flussVon = F; flussI = 0; flussUhr = 0; flussRunde = -1; if (F) flussBauen(F); else if (gFluss) gFluss.textContent = ""; } }
    const F = flussVon; if (!F) { if (flussLeg) { flussLeg.remove(); flussLeg = null; } return; }
    flussLegT += dt; if (flussLegT >= 1) { flussLegT = 0; flussLegende(F); }
    const N = F.betrieb ? sinnN(F.betrieb) : F.netz; if (!N || !N.ereignisse.length) return;
    flussUhr += dt; const L = flussLaenge(N), runde = Math.floor(flussUhr / L); if (runde !== flussRunde) { flussRunde = runde; flussI = 0; }
    const tv = N.von + ((flussUhr % L) / L) * (N.bis - N.von); let n = 0;
    while (flussI < N.ereignisse.length && N.ereignisse[flussI].t <= tv) { const e = N.ereignisse[flussI++]; if (n++ < 3) flussPastille(e); }   // plus de 3 dans la même image : comptées, pas dessinées
  }
  // FIDÉLITÉ 16.12 : un fait observé (p1b-app.js PL.appFakten) → une pastille glisse UNE fois du profil d'avant au profil qui a
  // le pas, et l'heure reste affichée quelques secondes. Rien d'autre ne bouge.
  function fakt(f) {
    const nach = f.nach ? `prof.${f.nach}` : "org.gedaechtnis", von = f.von ? `prof.${f.von}` : "org.haende", p = wo(von), q = wo(nach); if (!q) return;
    const farbe = ZUSTAND_FARBE()[(f.z && f.z.zustand) || "ok"] || MINT, weg = p && p !== q ? gleisWeg(von, nach) || bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 2 }, 60) : null;
    if (weg) lauf(weg, (g) => { el("circle", { r: 16, class: "fx-hof" }, g); el("circle", { r: 7.5, fill: farbe, stroke: "#06141D", "stroke-width": 2 }, g); }, { cls: "sp-gleis", dauer: 2.4 });
    const s = String(f.text || ""), w = breite(s, 13) + 20, g = el("g", { class: "fx-frist fakt" }, gFx); el("rect", { x: q.x + q.w / 2 - 6, y: q.y - q.h / 2 - 30, width: w, height: 22, rx: 11 }, g); tx(g, q.x + q.w / 2 + 4, q.y - q.h / 2 - 14.5, s, "t-zst", 13);
    setTimeout(() => { g.style.transition = "opacity .8s"; g.style.opacity = 0; setTimeout(() => g.remove(), 900); }, 9000);   // l'heure reste lisible 9 s, sans image calculée
  }
  let laeuft = false, wach = 0, dekorDt = 0;
  function wecken() { wach = 0; if (laeuft || !host) return; laeuft = true; letzt = 0; requestAnimationFrame(takt); }
  function still(an) { if (svg && svg.classList.contains("still") !== an) svg.classList.toggle("still", an); }
  function takt(t) {
    const dt = Math.min(0.1, (t - letzt) / 1000 || 0); letzt = t;
    if (!host || !host.isConnected || host.offsetParent === null || document.hidden) { laeuft = false; still(true); return; }
    if (entzerrNoetig) entzerren(); else if (stellNoetig && !ziel) { stellRuhe += dt; if (stellRuhe > 0.12) entzerren(); } else if (stellNoetig && t - stellZeit > 250) entzerren();   // PLAN 1222 : pendant un vol, quatre fois par seconde (téléphone lent : le vol dure)
    if (ziel) { ziel.t += dt; const q = Math.min(1, ziel.t / ziel.dauer), e = 1 - Math.pow(1 - q, 3), lk = Math.log(ziel.von.k) + (Math.log(ziel.nach.k) - Math.log(ziel.von.k)) * e; cam = { x: ziel.von.x + (ziel.nach.x - ziel.von.x) * e, y: ziel.von.y + (ziel.nach.y - ziel.von.y) * e, k: Math.exp(lk) }; if (q >= 1) { cam = ziel.nach; ziel = null; } setzen(); }
    if (schmutz) { leinwand(false); schmutz = false; } else if (scharfNoetig) { ruhe += dt; if (ruhe > 0.18) leinwand(true); }
    FX = FX.filter((f) => { try { return f(dt) !== false; } catch (er) { return false; } });
    ruf("takt", dt);
    const dekor = !PL.ruhig() && !pausiert && wach < stillNach() && !!cache; still(!dekor);   // perf:planspiel_ouverture_1219 : AN, le décor (longueurs des voies) attend l'image ; AUS : l'image est déjà là
    if (dekor) { wach += dt; zeit += dt; dekorDt += dt; lebenTakt(dt); }
    if (dekor) flussTakt(dt);   // FLUX 21.12 : les flux réels, seulement quand la ville vit
    if (dekor && dekorDt >= 0.05) { const dt = dekorDt; dekorDt = 0;   // le décor : 20 images par seconde suffisent (moitié moins de peinture)
      const lese1222 = typeof window.PL_SCHNELL_1222 === "function" && window.PL_SCHNELL_1222() === true, setz1222 = []; for (const l of LICHTER) { const p = SEGP[l.seg]; if (!p) continue; const L = p.__L || (p.__L = p.getTotalLength()); l.t += dt * l.v * (l.wartet ? 0.5 : 1); let q = l.t % 1; if (l.wartet) q = Math.min(q, 0.74 + (LICHTER.indexOf(l) % 5) * 0.035); const c = p.getPointAtLength(L * q); if (lese1222) { setz1222.push(l.c, c.x.toFixed(1), c.y.toFixed(1)); continue; } l.c.setAttribute("cx", c.x.toFixed(1)); l.c.setAttribute("cy", c.y.toFixed(1)); }
      if (kreisP) { const q = (zeit / 22) % 1, c = kreisP.getPointAtLength(kreisL * q); kreisG.setAttribute("transform", `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`); } for (let i = 0; i < setz1222.length; i += 3) { setz1222[i].setAttribute("cx", setz1222[i + 1]); setz1222[i].setAttribute("cy", setz1222[i + 2]); } }   // perf:planspiel_schnell_1222 : lire tout, puis écrire (AUS : l'ordre d'hier)
    if (dekor || ziel || schmutz || scharfNoetig || entzerrNoetig || stellNoetig || FX.length) requestAnimationFrame(takt); else laeuft = false;
  }

  function bauen(wirt) {
    host = wirt; host.textContent = "";
    cv = document.createElement("canvas"); cv.className = "pl-stadt"; cv.setAttribute("aria-hidden", "true"); host.appendChild(cv);
    svg = el("svg", { class: "pl-svg", role: "group", "aria-label": "Der Zwilling als Stadt bei Nacht: oben der Zwilling, am Fluss das Büro, auf der Insel der Mitarbeiter und die Baustellen, in V-Form der Weg der Stunde mit 7 Bahnhöfen", tabindex: -1 }, null); host.appendChild(svg);
    const defs = el("defs", null, svg); defs.innerHTML = '<filter id="k-glut" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="k-strahl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#BFF1FF" stop-opacity=".34"/><stop offset="1" stop-color="#BFF1FF" stop-opacity="0"/></linearGradient><linearGradient id="k-glasL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFF1FF"/><stop offset="1" stop-color="#2E7C9E"/></linearGradient><linearGradient id="k-glasR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FC6E6"/><stop offset="1" stop-color="#1B526E"/></linearGradient>';
    welt = el("g", { class: "welt" }, svg); gLinie = el("g", { class: "linien" }, welt); gWeg = el("g", { class: "weg" }, welt); gLicht = el("g", { class: "lichter" }, welt); gKreis = el("g", { class: "kreis-ebene" }, welt); gHaus = el("g", { class: "haeuser" }, welt); gOrt = el("g", { class: "orte" }, welt); gZuege = el("g", { class: "zuege" }, welt); gBezug = el("g", { class: "bezuege" }, welt); gChip = el("g", { class: "chips" }, welt); gFx = el("g", { class: "fx" }, welt);
    planen(); wegeAnlegen(); viertelBauen(); if (SCHNELL_1219()) cacheSpaeter(); else cacheBauen(); malen(); gesten(); anfang();
    new ResizeObserver(() => { if (rahmenArt) rahmen(0); else { cam = grenzen(cam); setzen(); } if (PLAN_AN) entzerren(); wecken(); }).observe(host);
    ["pointerdown", "pointermove", "wheel", "keydown", "focusin"].forEach((n) => host.addEventListener(n, wecken, { passive: true }));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) wecken(); });
    wecken();
  }

  PL.karte = { W, H, BAND, POS, ORT, BILD, FARBE, bauen, malen, neuZeichnen, an, pos, wo, ortVon, fliegen, bedingungen, planPlatz, /* ce que l'étiquette dit d'ouvert (rouge ou jaune) : la fiche le répète, jamais « nichts offen » à côté */ schild: (id) => { const c = CHIP.get(id); return PLAN_AN && !BED_WAHL && c && c.I ? c.I.zeilen.filter((z) => /z-(rot|gelb)/.test(z[1])).map((z) => z[0]) : []; }, nachStellen: (fn) => { NACH_STELLEN.add(fn); return () => NACH_STELLEN.delete(fn); }, ganz, istGanz, anfang, rahmen, zeigen, zoom: (f) => fliegen({ k: cam.k * f }, 220), kamera: () => cam, zuSchirm, zuWelt,
    einsatz: (e) => { const f0 = frei(), x0 = einsatz.l + f0.w / 2, y0 = einsatz.o + f0.h / 2; einsatz = Object.assign({ l: 0, r: 0, o: 0, u: 0 }, e); const fn = frei(), x1 = einsatz.l + fn.w / 2, y1 = einsatz.o + fn.h / 2; if (x0 === x1 && y0 === y1) return;
      const dx = (x1 - x0) / cam.k, dy = (y1 - y0) / cam.k; cam = { x: cam.x + dx, y: cam.y + dy, k: cam.k }; if (ziel) { ziel.von = { x: ziel.von.x + dx, y: ziel.von.y + dy, k: ziel.von.k }; ziel.nach = grenzen(ziel.nach); } setzen(); if (PLAN_AN && !ziel) entzerren(); },
    fokus, waehlen, zustand, marke, karteProbe, probeZeilen, bezuege, zuege, fakt, wecken: () => wecken(), gewaehlt: () => gewaehlt,
    decken: (l) => { const neu = Array.isArray(l) ? l : []; const anders = PLAN_AN && JSON.stringify(neu) !== JSON.stringify(DECKEN); DECKEN = neu; if (anders) entzerren(); /* tout de suite : un panneau qui grandit ne couvre jamais une étiquette, même une image */ deckenPruefen(); },   // DESIGN PREMIUM 1218 (p9-design.js)
    fxLeeren, fxSignal, fxKarte, fxHand, fxBlitz, fxZug, fxAlarm, fxFrist, gleisWeg, lauf, zugBau, ebeneFx: () => gFx, pause: (p) => { pausiert = !!p; wecken(); }, wecken,
    haus: (id) => HAUS.get(id) || null, hausName, zeileVon, viertel: (ort) => VIERTEL.get(ort) || { n: 0, fehlt: 0 }, haeuser: () => ZELLEN, frei: () => FREI, freiJe: () => FREI_Z,
    hausZeile: (n) => ZHAUS.get(n) || null,
    bauNeu: () => { if (BAU_AN) { bauMalen(); chipsMalen(); wecken(); } }, bauAn: () => BAU_AN,   // BAUSTELLEN 1218 (clé AUS : jamais appelé)
    hausZeigen: (id) => { const z = typeof id === "object" ? id : HAUS.get(id); if (!z) return false; fliegen({ x: z.x, y: z.y - z.h / 2, k: Math.max(cam.k, 2.2) }); return true; },
    bild: (name, gr) => `<svg class="pl-ic" viewBox="0 0 24 24" style="width:${(gr || 20) / 16}rem;height:${(gr || 20) / 16}rem" aria-hidden="true">${BILD[name] || ""}</svg>`, svg: () => svg };
})();
