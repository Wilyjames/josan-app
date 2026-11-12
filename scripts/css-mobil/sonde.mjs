// ============================================================
//  06.11.2026 · LOT css-mobile — LA SONDE DU TÉLÉPHONE.
//
//  Ordre de le propriétaire (21:14Z, message A 20261106T211436Z-A-B-3hr1) : l'écran
//  Mitteilungen de la Dispo à 412 px montre six défauts (titre coupé, barre
//  KW qui recouvre, double défilement, badges irréguliers, bas sous la barre
//  de navigation, « 99+ » qui déborde), puis tour de tous les écrans
//  principaux de tous les rôles, à 360 / 390 / 412 px, clair et sombre.
//
//  JAMAIS EN PROD NI EN STAGING : la sonde parle à un serveur de dev local
//  (`npx vite`, harnais `?demo=dispo` / `?demo=ma`, données démo locales).
//
//  Mesures (au navigateur, Playwright) :
//   kopf-wort      un mot du titre de l'en-tête coupé sur deux lignes (césure)
//   kopf-zeile     titre d'un seul mot sur plus d'une ligne
//   kopf-deckung   titre recouvert par les gestes (chevauchement des rects)
//   abgeschnitten  texte tronqué dans une barre (en-tête, KW, barre du bas)
//   zaehler        pastille (« 99+ » simulé) hors de son bouton ou tronquée
//   quer           scrollWidth > largeur (défilement horizontal de la page)
//   ueberlappung   deux frères dans le flux qui se chevauchent
//   doppelt        liste qui défile dans la page (Mitteilungen › Anfragen)
//   klebend        un libellé amené en haut (scrollIntoView) reste caché
//                  sous l'en-tête collant (elementFromPoint)
//   unten          le bas du contenu passe sous la barre du bas
//   reihe          badges d'une carte qui passent à la ligne alors qu'ils
//                  tiennent sur une ligne
//
//  Usage : node scripts/css-mobil/sonde.mjs [--url http://localhost:5199]
//          [--breiten 360,390,412] [--themen hell,dunkel] [--tour]
//          [--json sortie.json] [--bilder dossier] [--rollen MA,Teamleiter]
//          [--titel]  (titres de toutes les vues du menu, 360 à 620 px, clair)
//  Code de sortie : 0 = vert, 1 = au moins un rouge, 2 = sonde cassée.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = (await import("../lib/playwright-garde.mjs"));

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true); };
const BASIS = arg("url", "http://localhost:5199");
const BREITEN = String(arg("breiten", process.argv.includes("--titel") ? "360,390,412,431,480,560,620" : "360,390,412")).split(",").map(Number);
const THEMEN = String(arg("themen", "hell,dunkel")).split(",");
const TOUR = !!arg("tour", false);
const TITEL = !!arg("titel", false);   // --titel : le titre de l'en-tête de CHAQUE vue du menu (Administrator), sur toute la plage téléphone
const JSON_AUS = arg("json", null);
const BILDER = arg("bilder", null);
const NUR = arg("rollen", null) ? String(arg("rollen")).split(",") : null;   // --rollen MA,Teamleiter : seulement ces rôles

// Les rôles de l'écran de choix (démo Dispo) ; le portail Mitarbeiter à part.
const ROLLEN = ["Administrator", "Geschäftsführung", "Teamleiter", "Einsatzleitung", "Unterkunft", "Fahrgemeinschaft",
  "Lohnbuchhaltung", "Verwaltung", "LN-Management", "Statistiker", "Projektmanager", "Kraftstoff", "Fuhrpark", "Materialwirtschaft"];

// ---- les mesures, dans la page ----
function messen(opt) {
  const R = [];
  const rot = (art, wo, was) => R.push({ art, wo, was });
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05; };
  const name = (e) => { if (!e) return "?"; const a = e.getAttribute && (e.getAttribute("data-anker")); return e.tagName.toLowerCase() + (a ? `[${a}]` : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""); };
  const schnitt = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const W = innerWidth, H = innerHeight;
  const inhalt = document.querySelector(".content") || document.querySelector(".macontent");
  scrollTo({ top: 0, behavior: "instant" });

  // 1. le titre de l'en-tête
  const t = document.querySelector(".mainbar .mainbar-t, .mahead .mahead-t");
  if (vis(t)) {
    const txt = t.textContent.trim();
    const tn = [...t.childNodes].find((n) => n.nodeType === 3);
    if (tn) {
      const re = /\S+/g; let m;
      while ((m = re.exec(tn.textContent))) {
        const rg = document.createRange(); rg.setStart(tn, m.index); rg.setEnd(tn, m.index + m[0].length);
        const tops = new Set([...rg.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
        if (tops.size > 1) rot("kopf-wort", name(t), `« ${m[0]} » coupé sur ${tops.size} lignes`);
      }
    }
    const lh = parseFloat(getComputedStyle(t).lineHeight) || parseFloat(getComputedStyle(t).fontSize) * 1.3;
    const zeilen = Math.round(t.getBoundingClientRect().height / lh);
    if (!/\s/.test(txt) && zeilen > 1) rot("kopf-zeile", name(t), `« ${txt} » sur ${zeilen} lignes`);
    if (t.scrollWidth > t.clientWidth + 1) rot("kopf-zeile", name(t), `« ${txt} » tronqué (${t.scrollWidth} > ${t.clientWidth})`);
    const tr = t.getBoundingClientRect();
    for (const g of document.querySelectorAll(".mainbar .mainbar-tools > *")) {
      if (!vis(g)) continue;
      if (schnitt(tr, g.getBoundingClientRect()) > 4) rot("kopf-deckung", name(t), `recouvert par ${name(g)}`);
    }
  }

  // 1b. aucun texte tronqué dans les barres (en-tête, sélecteur KW, barre du bas)
  for (const e of document.querySelectorAll(".mainbar *, .mobbar *, .mahead *, .tabbar *")) {
    if (!vis(e) || e.children.length || !e.textContent.trim()) continue;
    const cs = getComputedStyle(e);
    if (/hidden|clip/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1) rot("abgeschnitten", name(e), `« ${e.textContent.trim().slice(0, 30)} » tronqué (${e.scrollWidth} > ${e.clientWidth})`);
  }
  if (opt.nurKopf) return R;
  // 2. les pastilles des gestes (le « 99+ » est simulé : la démo n'a pas 100 avis)
  for (const p of document.querySelectorAll(".mainbar .nbell-badge, .mainbar .tut-anstoss-stand, .mahead .nbell-badge")) {
    if (!vis(p)) continue;
    if (opt.neunundneunzig && p.closest(".nbell")) p.textContent = "99+";
    const k = p.closest("button, .nbell-wrap"); const kr = k.getBoundingClientRect(); const pr = p.getBoundingClientRect();
    if (pr.top < kr.top - 0.5 || pr.right > kr.right + 0.5 || pr.left < kr.left - 0.5 || pr.top < 0)
      rot("zaehler", name(k), `pastille « ${p.textContent} » hors du bouton (${Math.round(pr.top - kr.top)} px en haut, ${Math.round(pr.right - kr.right)} px à droite)`);
    if (p.scrollWidth > p.clientWidth + 1) rot("zaehler", name(k), `« ${p.textContent} » tronqué`);
  }

  // 3. défilement horizontal
  const sw = document.documentElement.scrollWidth;
  if (sw > W + 1) {
    const schuld = [...(inhalt || document.body).querySelectorAll("*")].filter((e) => vis(e) && e.getBoundingClientRect().right > W + 1 && !e.closest("[style*=overflow], .table-scroll, .tbl-wrap") && ![...e.parentElement ? [e.parentElement] : []].some((pp) => /auto|scroll|hidden|clip/.test(getComputedStyle(pp).overflowX))).slice(0, 3).map(name);
    rot("quer", "html", `scrollWidth ${sw} > ${W} (${schuld.join(", ")})`);
  }

  if (!inhalt) return R;
  // 4. chevauchement de deux frères dans le flux
  const imFluss = (e) => { const cs = getComputedStyle(e); return vis(e) && (cs.position === "static" || cs.position === "relative") && cs.float === "none" && !/^inline$|^contents$/.test(cs.display); };   // une boîte inline sur deux lignes a un rect qui en recouvre d'autres sans rien cacher
  let n = 0;
  for (const el of inhalt.querySelectorAll("*")) {
    if (el.children.length < 2 || !vis(el) || el.closest("svg")) continue;
    const csE = getComputedStyle(el); if (csE.display === "grid" && /\//.test(csE.gridTemplateAreas || "")) continue;
    const k = [...el.children].filter(imFluss);
    for (let i = 0; i < k.length && n < 12; i++) for (let j = i + 1; j < k.length && n < 12; j++) {
      const a = k[i].getBoundingClientRect(), b = k[j].getBoundingClientRect();
      const ih = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top), iw = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      if (ih > 2 && iw > 2) { rot("ueberlappung", name(el), `${name(k[i])} × ${name(k[j])} (${Math.round(iw)}×${Math.round(ih)})`); n++; }
    }
  }
  // 5. la liste qui défile dans la page (Mitteilungen › Anfragen, ordre du 06.11)
  for (const l of inhalt.querySelectorAll(".mz-schlange .mz-liste")) {
    if (vis(l) && /auto|scroll/.test(getComputedStyle(l).overflowY) && l.scrollHeight > l.clientHeight + 2)
      rot("doppelt", name(l), `défile dans la page (${l.clientHeight} sur ${l.scrollHeight})`);
  }
  // 6. badges d'une carte : une rangée qui va à la ligne proprement. La démo
  //  n'a que des noms courts ; un nom long (fictif) est simulé sur la 1re carte,
  //  comme le « 99+ » : c'est la longueur qui révélait le défaut.
  const koepfe = [...inhalt.querySelectorAll(".mz-zeile-kopf")].filter(vis);
  if (opt.neunundneunzig && koepfe[0] && koepfe[0].querySelector(".mz-name")) koepfe[0].querySelector(".mz-name").textContent = "Maximilian Mustermann-Beispiel";
  const lage = new Set();
  for (const kopf of koepfe) {
    const nm = kopf.querySelector(".mz-name"); const b1 = kopf.querySelector(".mz-chip");
    if (nm && b1) lage.add(Math.abs(nm.getBoundingClientRect().top - b1.getBoundingClientRect().top) < 4 ? "neben" : "unter");
  }
  if (lage.size > 1) rot("reihe", ".mz-liste", "les badges sont tantôt à côté du nom, tantôt dessous : rangée irrégulière");
  for (const kopf of koepfe) {
    const b = [...kopf.querySelectorAll(":scope > .mz-chip, :scope > .mz-dringend, :scope > .mz-ungelesen")].filter(vis);
    if (b.length < 2) continue;
    const reihe = b[0].parentElement; const breite = reihe.getBoundingClientRect().width;
    const summe = b.reduce((s, x) => s + x.getBoundingClientRect().width, 0) + 8 * (b.length - 1);
    const tops = new Set(b.map((x) => Math.round(x.getBoundingClientRect().top)));
    if (summe <= breite && tops.size > 1) rot("reihe", name(kopf), `${b.length} badges (${Math.round(summe)} px) sur ${tops.size} lignes dans ${Math.round(breite)} px`);
  }
  return R;
}

// la barre collante et le bas : demandent de défiler, donc à part
async function messenDefilement(p) {
  return p.evaluate(async () => {
    const R = []; const rot = (art, wo, was) => R.push({ art, wo, was });
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
    const name = (e) => e.tagName.toLowerCase() + (e.getAttribute("data-anker") ? `[${e.getAttribute("data-anker")}]` : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/)[0] : "");
    const inhalt = document.querySelector(".content") || document.querySelector(".macontent");
    if (!inhalt) return R;
    const klebt = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.position === "sticky" || cs.position === "fixed") return x; } return null; };
    // au repos : le premier contenu commence sous l'en-tête collant
    scrollTo({ top: 0, behavior: "instant" }); await frame();
    const kopf = document.querySelector(".mainbar, .mahead");
    const erst = [...inhalt.children].find(vis);
    if (scrollY === 0 && kopf && erst && erst.getBoundingClientRect().top < kopf.getBoundingClientRect().bottom - 1 && !klebt(erst))
      rot("klebend", name(erst), `commence ${Math.round(kopf.getBoundingClientRect().bottom - erst.getBoundingClientRect().top)} px sous l'en-tête`);
    // un libellé amené en haut ne reste pas caché sous la barre collante
    const ziele = [...inhalt.querySelectorAll("h1,h2,h3,h4,label,[class$=-lbl],[class*='-lbl '],.sec-h,.mz-leiste")].filter((e) => vis(e) && !klebt(e)).slice(0, 25);
    for (const z of ziele) {
      z.scrollIntoView({ block: "start", behavior: "instant" }); await frame();
      const r = z.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue;
      const x = Math.min(r.left + 12, r.right - 2), y = r.top + Math.min(6, r.height / 2);
      const hit = document.elementFromPoint(x, y);
      if (hit && !z.contains(hit) && !hit.contains(z)) { const k = klebt(hit); if (k && k.getBoundingClientRect().top < innerHeight / 2 && !k.classList.contains("nbell-ruf") && !k.closest(".nbell-ruf, .toasts")) rot("klebend", name(z), `caché sous ${name(k)} après scrollIntoView (${Math.round(k.getBoundingClientRect().bottom - r.top)} px)`); }
    }
    // le bas : la dernière chose du contenu finit au-dessus de la barre du bas
    scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }); await frame();
    const leiste = [...document.querySelectorAll(".mobbar, .tabbar, .ma-tabbar")].find((e) => vis(e) && getComputedStyle(e).position === "fixed");
    if (leiste) {
      const oben = leiste.getBoundingClientRect().top;
      let letzt = null;
      for (const e of inhalt.querySelectorAll("*")) { if (!vis(e) || klebt(e) || e.closest("[aria-hidden=true]")) continue; if (e.children.length) continue; const r = e.getBoundingClientRect(); if (!letzt || r.bottom > letzt.r.bottom) letzt = { e, r }; }
      if (letzt && letzt.r.bottom > oben + 1 && letzt.r.top < innerHeight) {
        const hit = document.elementFromPoint(letzt.r.left + 4, Math.min(letzt.r.bottom - 2, innerHeight - 1));
        if (hit && leiste.contains(hit)) rot("unten", name(letzt.e), `finit ${Math.round(letzt.r.bottom - oben)} px sous la barre du bas`);
      }
    }
    scrollTo({ top: 0, behavior: "instant" });
    return R;
  });
}

const warte = (p, ms) => p.waitForTimeout(ms);
async function rolleOeffnen(p, rolle) {
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle", timeout: 60000 });
  await warte(p, 1200);
  await p.getByText(rolle, { exact: true }).first().click({ timeout: 8000 });
  await warte(p, 2200);
}
async function sicht(p, v) { await p.evaluate((v) => { const b = document.querySelector(`.mobbar [data-view="${v}"]`) || document.querySelector(`[data-view="${v}"]`); if (b) b.click(); }, v); await warte(p, TITEL ? 900 : 2000); }
async function thema(p, t) {
  const dunkel = await p.evaluate(() => document.documentElement.getAttribute("data-theme") === "dark" || !!document.querySelector("[data-theme=dark]"));
  if ((t === "dunkel") !== dunkel) { await p.evaluate(() => { const b = [...document.querySelectorAll(".mainbar-tools .mbt.m-dup")][0]; if (b) b.click(); }); await warte(p, 600); }
}

async function main() {
  const b = await chromium.launch();
  const alle = []; let gemessen = 0;
  const faelle = [];
  for (const w of BREITEN) for (const th of THEMEN) {
    if (TITEL) { if (th === THEMEN[0]) faelle.push({ w, th, rolle: "Administrator", sichten: "menue" }); continue; }
    if (!TOUR) { faelle.push({ w, th, rolle: "Administrator", sichten: ["msgs"] }); continue; }
    for (const rolle of ROLLEN) faelle.push({ w, th, rolle, sichten: null });
    faelle.push({ w, th, rolle: "MA", sichten: null });
  }
  for (const f of faelle) {
    if (NUR && !NUR.includes(f.rolle)) continue;
    const ctx = await b.newContext({ viewport: { width: f.w, height: 860 }, isMobile: true, hasTouch: true, colorScheme: f.th === "dunkel" ? "dark" : "light" });
    const p = await ctx.newPage();
    try {
      let sichten = f.sichten;
      if (sichten === "menue") { await rolleOeffnen(p, f.rolle); sichten = await p.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")))]); }
      if (f.rolle === "MA") { await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 }); await warte(p, 2500); sichten = sichten || await p.evaluate(() => [...document.querySelectorAll('.tabbar button[data-anker^="ma-tab-"]')].map((e) => "#" + e.getAttribute("data-anker"))); }   // portail Mitarbeiter : un Mitarbeiter de la démo (sans `mid`, « Kein Mitarbeiter-Datensatz »), ses 7 onglets
      else if (!TITEL) { await rolleOeffnen(p, f.rolle); await thema(p, f.th); sichten = sichten || await p.evaluate(() => ["", ...[...document.querySelectorAll(".mobbar [data-view]")].map((e) => e.getAttribute("data-view"))]); }
      for (const v of sichten) {
        if (v && v.startsWith("#")) { await p.evaluate((a) => { const e = document.querySelector(`.tabbar [data-anker="${a}"]`); if (e) e.click(); }, v.slice(1)); await warte(p, 1800); }
        else if (v) await sicht(p, v);
        if (f.rolle === "MA") await p.evaluate((d) => { document.documentElement.dataset.theme = d ? "dark" : "light"; }, f.th === "dunkel");   // le portail n'a pas de bascule dans sa barre : même effet que applyUi (App.jsx l.931)
        const titel = await p.evaluate(() => (document.querySelector(".mainbar-t, .mahead-t, .tabbar button.on, .tabbar [aria-current], h1") || {}).textContent || "");
        const r1 = await p.evaluate(messen, { neunundneunzig: true, nurKopf: TITEL });
        const r2 = TITEL ? [] : await messenDefilement(p);
        gemessen++;
        const fall = `${f.w}px ${f.th} ${f.rolle} ${v || "(Start)"} « ${titel.trim().slice(0, 30)} »`;
        for (const r of [...r1, ...r2]) alle.push({ fall, ...r });
        if (BILDER) { mkdirSync(BILDER, { recursive: true }); await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.screenshot({ path: `${BILDER}/${f.w}-${f.th}-${f.rolle}-${v || "start"}.png`.replace(/[^\w./-]/g, "_") }); }
      }
    } catch (e) { alle.push({ fall: `${f.w}px ${f.th} ${f.rolle}`, art: "sonde", wo: "-", was: String(e.message).split("\n")[0].slice(0, 160) }); }
    await ctx.close();
  }
  await b.close();
  const zaehl = {}; for (const r of alle) zaehl[r.art] = (zaehl[r.art] || 0) + 1;
  for (const r of alle.slice(0, 400)) console.log(`ROUGE ${r.art.padEnd(13)} ${r.fall} — ${r.wo} — ${r.was}`);
  console.log(`écrans mesurés : ${gemessen} · rouges : ${alle.length} ${JSON.stringify(zaehl)}`);
  if (JSON_AUS) writeFileSync(JSON_AUS, JSON.stringify({ gemessen, zaehl, alle }, null, 1));
  const kaputt = alle.filter((r) => r.art === "sonde").length;
  process.exit(alle.length - kaputt > 0 ? 1 : (kaputt ? 2 : 0));
}
main().catch((e) => { console.error(e); process.exit(2); });
