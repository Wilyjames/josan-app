// ============================================================
//  PLANSPIEL · 19.12.2026 — SONDE BODEN (relais, hors banc) : la part de chaque texte du sol (t-boden, p3-karte.js linienMalen)
//  traversée par la silhouette des maisons du canvas (PL.karte.haeuser), position actuelle + recherche d'une rue libre au même angle.
//  Lancer DEPUIS l'arbre (vite y est résolu) : SONDE_OUT=/tmp/x.json SONDE_CAPS=/tmp/caps [SONDE_BREITEN=360,390,414,1280]
//  [SONDE_URL='/src/modules/planspiel1215/host/__tests__/browser/planspiel.html?p=chefin&an=1&prod=1&bau=1'] node --input-type=module -e "$(cat <ce fichier>)"
//  (paramètres par l'environnement : avec -e, process.argv[0] est le binaire de node). Lecture seule ; Vite + Chromium : jamais en même
//  temps qu'un banc navigateur d'un AUTRE arbre (node_modules/.vite partagé).
// ============================================================
// SONDE DRAUSSEN (PLANSPIEL, 19.12.2026) — hors dépôt, lecture seule.
// Le sol « DRAUSSEN: MITARBEITER UND BAUSTELLEN » (p3-karte.js l.266, couche gLinie) touche-t-il vraiment des étiquettes ?
// Lequel est peint au-dessus ? Mesure géométrique exacte (quadrilatère tourné du texte, pas la boîte englobante droite).
// Usage (depuis l'arbre) : SONDE_OUT=<sortie.json> SONDE_CAPS=<dossier> [SONDE_INNEN=1] [SONDE_BREITEN=360,390] node --input-type=module -e "$(cat sonde-draussen.mjs)"
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

// paramètres par l'environnement (jamais par argv : avec -e, argv[0] est le binaire de node)
const OUT = process.env.SONDE_OUT, CAPS = process.env.SONDE_CAPS, INNEN = process.env.SONDE_INNEN === "1", BREITEN = (process.env.SONDE_BREITEN || "360,390,414,1280").split(",").map(Number);
if (!OUT || !OUT.endsWith(".json") || !CAPS) { console.error("SONDE_OUT (fichier .json, hors dépôt) et SONDE_CAPS (dossier, hors dépôt) sont requis"); process.exit(2); }
fs.mkdirSync(CAPS, { recursive: true });
const WURZEL = process.cwd();

function messen() {
  const svg = document.querySelector(".ps1215 svg.pl-svg") || document.querySelector(".ps1215 svg");
  const boden = [...document.querySelectorAll(".ps1215 text.t-boden")];
  const t = boden.find((x) => x.textContent.startsWith("DRAUSSEN"));
  const quad = (el) => { const b = el.getBBox(), m = el.getScreenCTM(); if (!m) return null; const P = (x, y) => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }); return [P(b.x, b.y), P(b.x + b.width, b.y), P(b.x + b.width, b.y + b.height), P(b.x, b.y + b.height)]; };
  const rq = (r) => [{ x: r.left, y: r.top }, { x: r.right, y: r.top }, { x: r.right, y: r.bottom }, { x: r.left, y: r.bottom }];
  // aire d'intersection de deux polygones convexes (Sutherland–Hodgman)
  const clip = (subj, cl) => { let out = subj; for (let i = 0; i < cl.length; i++) { const A = cl[i], B = cl[(i + 1) % cl.length]; const inn = (p) => (B.x - A.x) * (p.y - A.y) - (B.y - A.y) * (p.x - A.x) >= 0; const X = (p, q) => { const a1 = B.y - A.y, b1 = A.x - B.x, c1 = a1 * A.x + b1 * A.y, a2 = q.y - p.y, b2 = p.x - q.x, c2 = a2 * p.x + b2 * p.y, d = a1 * b2 - a2 * b1; return { x: (b2 * c1 - b1 * c2) / d, y: (a1 * c2 - a2 * c1) / d }; }; const inp = out; out = []; if (!inp.length) break; for (let k = 0; k < inp.length; k++) { const P = inp[k], Q = inp[(k + 1) % inp.length]; if (inn(Q)) { if (!inn(P)) out.push(X(P, Q)); out.push(Q); } else if (inn(P)) out.push(X(P, Q)); } } return out; };
  const flaeche = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a.x * b.y - b.x * a.y; } return Math.abs(s) / 2; };
  const orient = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a.x * b.y - b.x * a.y; } return s < 0 ? [...p].reverse() : p; };
  const sicht = (el) => { for (let x = el; x && x.nodeType === 1; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; } return true; };
  const lod = svg ? svg.dataset.lod : null, cam = window.PL && window.PL.karte && window.PL.karte.kamera ? window.PL.karte.kamera() : null;
  if (!t) return { lod, cam, draussen: "absent" };
  const sichtbar = sicht(t), q0 = quad(t);
  const res = { lod, k: cam ? Math.round(cam.k * 1000) / 1000 : null, sichtbar, fillOpacity: getComputedStyle(t).fillOpacity, quad: q0 && q0.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })), treffer: [] };
  if (!sichtbar || !q0) return res;
  const Q = orient(q0);
  // les autres étiquettes : textes SVG visibles (sauf t-boden) + feuilles HTML porteuses de texte dans .ps1215
  const kand = [];
  for (const x of svg.querySelectorAll("text")) { if (x === t || !x.textContent.trim() || !sicht(x)) continue; const q = quad(x); if (q) kand.push({ el: x, q, art: x.classList.contains("t-boden") ? "boden" : "svg" }); }
  for (const x of document.querySelectorAll(".ps1215 *")) { if (x.closest("svg")) continue; if (![...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; if (!sicht(x)) continue; const r = x.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; kand.push({ el: x, q: rq(r), art: "html" }); }
  const tPos = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? "apres" : "avant");
  // pour le test « qui est dessus » : on rend le sol cliquable le temps de la mesure (pointer-events), puis on remet
  const alt = t.style.pointerEvents; t.style.pointerEvents = "auto";
  for (const k of kand) {
    const P = clip(orient(k.q), Q); const A = P.length >= 3 ? flaeche(P) : 0; if (A < 4) continue;
    const c = P.reduce((s, p) => ({ x: s.x + p.x / P.length, y: s.y + p.y / P.length }), { x: 0, y: 0 });
    let oben = null;
    if (k.art === "html") { const st = document.elementsFromPoint(c.x, c.y); const iT = st.indexOf(t), iK = st.findIndex((e) => e === k.el || k.el.contains(e) || e.contains(k.el)); oben = iT < 0 ? "sol absent au point" : iK < 0 ? "étiquette absente au point" : iT < iK ? "SOL DESSUS" : "étiquette dessus"; }
    else oben = tPos(t, k.el) === "apres" ? "étiquette dessus (peinte après)" : "SOL DESSUS (peint après)";
    const g = k.el.closest("g[data-o]"); const fond = k.art === "svg" && k.el.parentElement && [...k.el.parentElement.children].some((s) => s !== k.el && /^(rect|circle|path|ellipse)$/.test(s.tagName) && s.compareDocumentPosition(k.el) & Node.DOCUMENT_POSITION_FOLLOWING);
    res.treffer.push({ art: k.art, text: k.el.textContent.replace(/\s+/g, " ").trim().slice(0, 40), cls: (k.el.getAttribute("class") || "") + (k.el.parentElement ? ` < ${k.el.parentElement.getAttribute("class") || k.el.parentElement.tagName}` : ""), o: g ? g.dataset.o : null, px2: Math.round(A), oben, fond: k.art === "svg" ? !!fond : null });
  }
  t.style.pointerEvents = alt;
  // les autres textes du sol (même couche) : pour mémoire
  res.bodenAndere = boden.filter((x) => x !== t).map((x) => ({ text: x.textContent.slice(0, 30), sichtbar: sicht(x) }));
  return res;
}

// GARDE DE PAIE (A8, compte 3, 19.12 — REGLES-FENETRES-C3) : la page servie par vite atteint des modules de paie (lohnEntscheide1111,
// lohnGruppeQuelle, lohnKontoProfile…) ; sans garde, vite LES LIT. L'attrape commune (scripts/paie-attrappe/vite-plugin.mjs) sert à leur
// place un module généré depuis les noms de leurs importeurs : aucune lecture de paie. À lancer sous scripts/paie-garde.wache.mjs.
const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), plugins: [paieAttrappe()], server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
const ERG = [];
try {
  for (const breite of BREITEN) {
    const ctx = await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 }, colorScheme: "dark", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: breite <= 414, isMobile: breite <= 414, deviceScaleFactor: 1 });
    const page = await ctx.newPage(); const fehler = [], fremd = [];
    page.on("pageerror", (e) => fehler.push(e.message.slice(0, 160)));
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.host); return r.abort(); });
    await page.goto(process.env.SONDE_URL ? `${basis}${process.env.SONDE_URL}` : `${basis}/scripts/planspiel-1219/szene/visuel.html?p=chefin&dark=1${INNEN ? "&innen=1" : ""}`, { timeout: 180000 });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
    await page.waitForTimeout(1500);
    const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(300); }
    await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.lesen), null, { timeout: 120000 }).catch(() => {}); await page.waitForTimeout(1500);   // les lectures faites (le quartier des Baustellen se bâtit après)
    await page.evaluate(() => window.PL.karte.fliegen({ k: 0.8 }, 0)); await page.waitForTimeout(600);   // niveau b : tous les textes du sol affichés
    const R = await page.evaluate(() => {
      const K = window.PL.karte, A = 26, B = 13, MX = 1300, MY = 130, W = K.W, H = K.H, pt = (i, j) => [MX + (i - j) * A, MY + (i + j) * B];
      const hash = (i, j, s = 0) => { let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
      const SIL = K.haeuser().map((z) => { const fa = A * (0.7 + hash(z.i, z.j, 2) * 0.12), fb = fa / 2, { x, y, h } = z; return { bb: [x - fa, y - fb - h, x + fa, y + fb], p: [[x - fa, y], [x, y + fb], [x + fa, y], [x + fa, y - h], [x, y - fb - h], [x - fa, y - h]] }; });
      const G = 40, grid = new Map(); SIL.forEach((s, n) => { for (let gx = Math.floor(s.bb[0] / G); gx <= Math.floor(s.bb[2] / G); gx++) for (let gy = Math.floor(s.bb[1] / G); gy <= Math.floor(s.bb[3] / G); gy++) { const k = gx + ":" + gy; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(n); } });
      const inPoly = (P, x, y) => { let s = 0; for (let k = 0; k < P.length; k++) { const [x1, y1] = P[k], [x2, y2] = P[(k + 1) % P.length], c = (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1); if (c !== 0) { if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } } return true; };
      const bedeckt = (x, y) => { const L = grid.get(Math.floor(x / G) + ":" + Math.floor(y / G)); if (!L) return false; for (const n of L) { const s = SIL[n]; if (x >= s.bb[0] && x <= s.bb[2] && y >= s.bb[1] && y <= s.bb[3] && inPoly(s.p, x, y)) return true; } return false; };
      const anteil = (bb, M) => { let n = 0, d = 0; for (let u = 0; u <= 120; u++) for (let v = 0; v <= 6; v++) { const lx = bb.x + (bb.width * u) / 120, ly = bb.y + (bb.height * (0.2 + 0.6 * v / 6)); const x = M.a * lx + M.c * ly + M.e, y = M.b * lx + M.d * ly + M.f; if (x < 0 || x > W || y < 0 || y > H) return 999; n++; if (bedeckt(x, y)) d++; } return Math.round((d / n) * 1000) / 10; };
      const T = [...document.querySelectorAll(".ps1215 text.t-boden")];
      const out = [];
      for (const t of T) {
        const tr = t.getAttribute("transform"), m = tr && /translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/.exec(tr), bb = t.getBBox();
        if (!m) {   // horizontal (DAS FUNDAMENT : x, y, text-anchor middle) : même angle (0°) — glisser en x et en y
          const x0 = +t.getAttribute("x"), y0 = +t.getAttribute("y"), lb = { x: bb.x - x0, y: bb.y - y0, width: bb.width, height: bb.height };
          const jetzt = anteil(lb, new DOMMatrix([1, 0, 0, 1, x0, y0])), kand = [];
          for (let dy = -700; dy <= 20; dy += 5) for (let dx = -900; dx <= 900; dx += 25) { const c = anteil(lb, new DOMMatrix([1, 0, 0, 1, x0 + dx, y0 + dy])); if (c < 999) kand.push({ dx, dy, c, weg: Math.hypot(dx, dy) }); }
          const gut = kand.filter((k) => k.c < 25).sort((p, q) => p.weg - q.weg).slice(0, 5), best = [...kand].sort((p, q) => p.c - q.c || p.weg - q.weg).slice(0, 3);
          out.push({ text: t.textContent.slice(0, 34), art: "horizontal", x0, y0, jetzt, gut, best }); continue;
        }
        const x0 = +m[1], y0 = +m[2], th = +m[3], rad = th * Math.PI / 180;
        // l'ancre (i, j) actuelle : x = MX + (i - j) A, y = MY + (i + j) B
        const i0 = ((x0 - MX) / A + (y0 - MY) / B) / 2, j0 = ((y0 - MY) / B - (x0 - MX) / A) / 2;
        const M0 = (i, j) => { const [x, y] = pt(i, j); return new DOMMatrix([Math.cos(rad), Math.sin(rad), -Math.sin(rad), Math.cos(rad), x, y]); };
        const lb = { x: bb.x, y: bb.y, width: bb.width, height: bb.height }, jetzt = anteil(lb, M0(i0, j0));
        // th < 0 : le texte court le long de j (i constant) ; th > 0 : le long de i (j constant). On glisse « quer » (perpendiculaire) et « laengs ».
        const kand = [];
        for (let q = -6; q <= 6.001; q += 0.05) for (let l = -8; l <= 8.001; l += 0.5) { const [i, j] = th < 0 ? [i0 + q, j0 + l] : [i0 + l, j0 + q]; const c = anteil(lb, M0(i, j)); if (c < 999) kand.push({ quer: Math.round(q * 100) / 100, laengs: l, i: Math.round(i * 100) / 100, j: Math.round(j * 100) / 100, c, weg: Math.abs(q) + Math.abs(l) * 0.25 }); }
        const gut = kand.filter((k) => k.c < 25).sort((p, q) => p.weg - q.weg).slice(0, 6), best = [...kand].sort((p, q) => p.c - q.c || p.weg - q.weg).slice(0, 4);
        out.push({ text: t.textContent.slice(0, 34), art: th < 0 ? "i constant" : "j constant", th, i0: Math.round(i0 * 1000) / 1000, j0: Math.round(j0 * 1000) / 1000, bb: [Math.round(bb.x), Math.round(bb.y), Math.round(bb.width), Math.round(bb.height)], jetzt, gut, best });
      }
      return out;
    });
    const INFO = await page.evaluate(() => { const K = window.PL.karte, B = window.PL.appBaustellen ? window.PL.appBaustellen() : "fn?"; return { haeuser: K.haeuser().length, im33_41: K.haeuser().filter((z) => z.i >= 33 && z.i <= 41 && z.j >= 33 && z.j <= 41).length, baustellen: B === undefined ? "undefined" : B === null ? "null" : typeof B, bauNamen: document.querySelectorAll(".ps1215 .bau-name").length }; });
    console.log("INFO", JSON.stringify(INFO));
    ERG.push({ breite, zustand: "suche", R, INFO });
    for (const r of R) console.log(JSON.stringify(r));
    ERG.push({ breite, innen: INNEN, zustand: "seite", fehler, fremd: [...new Set(fremd)] });
    await ctx.close();
  }
} finally {
  await browser.close(); await server.close();
  fs.writeFileSync(OUT, JSON.stringify(ERG, null, 1));
}
const kurz = ERG.filter((e) => e.treffer).map((e) => `${e.breite} ${e.zustand} lod=${e.lod} k=${e.k} sichtbar=${e.sichtbar} treffer=${e.treffer.length}${e.treffer.length ? " : " + e.treffer.slice(0, 6).map((x) => `${x.art}「${x.text}」${x.px2}px² ${x.oben}${x.fond === false ? " (sans fond)" : ""}`).join(" | ") : ""}`);
console.log(kurz.join("\n"));
for (const e of ERG.filter((x) => x.zustand === "seite")) console.log(`${e.breite} erreurs=${e.fehler.length} fremd=${e.fremd.length}`);
