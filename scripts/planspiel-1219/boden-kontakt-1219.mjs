// ============================================================
//  PLANSPIEL · 19.12.2026 — SONDE BODEN (relais, hors banc) : //  quelles étiquettes le texte DRAUSSEN touche vraiment (quadrilatère tourné exact, pas la boîte droite) et laquelle est peinte dessus.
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
    await page.goto(`${basis}/scripts/planspiel-1219/szene/visuel.html?p=chefin&dark=1${INNEN ? "&innen=1" : ""}`, { timeout: 180000 });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
    await page.waitForTimeout(1500);
    const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(300); }
    const zustand = async (name) => {
      await page.waitForTimeout(1600);
      await page.evaluate(() => { const b = document.querySelector(".ps1215 .pl-karte, .ps1215 #pl-buehne"); if (b) b.scrollIntoView({ block: "center" }); });
      await page.waitForTimeout(200);
      const r = await page.evaluate(messen);
      let bild = null;
      if (r.quad && r.sichtbar) { const xs = r.quad.map((p) => p.x), ys = r.quad.map((p) => p.y); const x0 = Math.max(0, Math.min(...xs) - 30), y0 = Math.max(0, Math.min(...ys) - 30), x1 = Math.min(breite, Math.max(...xs) + 30), y1 = Math.min(breite <= 414 ? 844 : 900, Math.max(...ys) + 30); if (x1 - x0 > 10 && y1 - y0 > 10) { bild = path.join(CAPS, `${INNEN ? "innen-" : ""}${breite}-${name}.png`); await page.screenshot({ path: bild, clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } }); } }
      ERG.push({ breite, innen: INNEN, zustand: name, bild, ...r });
    };
    await zustand("start");
    // les gestes du relevé de PLANSPIEL-2 : Fahrgemeinschaft (bed.fahrt, Platz) ; Anträge (abl.auslagen)
    for (const id of ["bed.fahrt", "abl.auslagen", "prof.mitarbeiter"]) {
      const ok = await page.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false; for (const ty of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(ty, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
      if (!ok) { ERG.push({ breite, innen: INNEN, zustand: id, fehlt: true }); continue; }
      await zustand(id);
      await page.keyboard.press("Escape"); await page.waitForTimeout(400);
    }
    // la caméra posée sur le texte du sol, aux trois niveaux où il est visible (b, c, d)
    // la caméra posée sur le texte du sol (centre lu à l'écran puis converti par PL.karte.zuWelt), aux trois niveaux où il est visible (b, c, d)
    for (const k of [0.8, 1.4, 2.2]) {
      for (let n = 0; n < 3; n++) {
        await page.evaluate((kk) => { const t = [...document.querySelectorAll(".ps1215 text.t-boden")].find((x) => x.textContent.startsWith("DRAUSSEN")); const r = t ? t.getBoundingClientRect() : null; const K = window.PL.karte; if (!r || r.width < 1) { K.fliegen({ k: kk }, 0); return; } const w = K.zuWelt(r.left + r.width / 2, r.top + r.height / 2); K.fliegen({ x: w.x, y: w.y, k: kk }, 0); }, k);
        await page.waitForTimeout(250);
      }
      await zustand(`kamera-${k}`);
    }
    // les ids cliquables proches des gestes du relevé (Anträge, Fahrgemeinschaft)
    ERG.push({ breite, innen: INNEN, zustand: "ids", ids: await page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 [data-o]")].map((g) => g.dataset.o).filter((i) => /antr|auslag|fahrt|fahrgem/i.test(i)))].slice(0, 30)) });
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
