// =============================================================================
//  W9-POSTFACH-SOMBRE (12.11.2026) — LE THÈME SOMBRE DU BAUSTELLEN-POSTFACH.
//  Correction n° 3 de l'audit CSS du profil Verwaltung.
//
//  Défaut : le composant pose des couleurs EN LIGNE prises dans `C`, la palette
//  de la maison — qui est CLAIRE et n'a pas de variante sombre (src/styles/tokens.js).
//  Un style en ligne bat toute règle, donc `[data-theme=dark]` ne peut rien y faire :
//  `C.green` (#2A6B45) sur la surface sombre d'un tableau tombe à 2,34:1.
//
//  Instrument : il ne se lance QUE par vitest (scripts/m3-css/instrument.test.js,
//  sous scripts/m3-css/lanceur-sur.sh), dans un arbre qui porte la garde @6dfaaf9adb.
//  8 cases : 360, 412, 768, 1280 px × clair, sombre.
//
//  Deux règles, volontairement différentes :
//    A. `palette-figee` — en SOMBRE, aucun nœud de l'écran ne doit calculer une
//       couleur de la palette claire. C'est la classe du défaut elle-même : elle
//       rougit avant, et ne peut pas rester verte par hasard.
//    B. `contraste<AA` / `contraste<3` — sur une LISTE NOMMÉE de cibles, dans les
//       DEUX thèmes. Chaque cible doit être rencontrée au moins une fois sur la
//       matrice, sinon `cible-absente` : une règle qui ne voit jamais sa cible
//       rendrait un banc vert qui n'a rien mesuré.
//  M3_ARGS : [--out <résultat.json>] [--breiten …] [--themes …]
// =============================================================================
import { pruefe, abriter, weltPruefen } from "../../../scripts/m3-css/abri.mjs";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";

if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
const arg = (k, d) => { const i = ARGV.indexOf("--" + k); return i > 0 ? ARGV[i + 1] : d; };
const OUT = arg("out", "");
const BREITEN = (arg("breiten", "360,412,768,1280")).split(",").map(Number);
const THEMES = (arg("themes", "hell,dunkel")).split(",");

function messen([frozen, ziele]) {
  const fautes = [];
  const wurzel = document.querySelector('[data-anker="postfach"]');
  const dunkel = document.documentElement.getAttribute("data-theme") === "dark";

  // GARDE DE VÉRITÉ : sans l'écran, tout le reste ne mesure rien.
  if (!wurzel || !wurzel.getClientRects().length) {
    fautes.push({ regle: "ecran-absent", s: '[data-anker="postfach"]', mesure: "l'écran n'est pas monté" });
    return { fautes, vu: {} };
  }

  const peint = (e) => { if (!e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity !== 0; };
  const sel = (e) => { let s = e.tagName.toLowerCase(); const a = e.getAttribute("data-anker"); if (a) return s + `[data-anker="${a}"]`; const c = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean).slice(0, 2); return s + (c.length ? "." + c.join(".") : ""); };
  const txt = (e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 24);
  const rgb = (v) => { const m = String(v).match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]] : null; };
  const hex = (c) => c ? "#" + c.slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase() : "";
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const fond = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && c[3] > 0.95) return c; } return [255, 255, 255, 1]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  // ---- A. en sombre, aucune couleur de la palette claire -----------------
  const vu = { noeuds: 0, figees: 0 };
  const horsLot = [];
  for (const e of wurzel.querySelectorAll("*")) {
    if (!peint(e)) continue;
    vu.noeuds++;
    if (!dunkel) continue;
    const s = getComputedStyle(e);
    for (const [prop, v] of [["color", s.color], ["background-color", s.backgroundColor], ["border-top-color", s.borderTopColor]]) {
      const c = rgb(v);
      if (!c || c[3] < 0.05) continue;
      if (prop === "border-top-color" && parseFloat(s.borderTopWidth) < 0.5) continue;
      const h = hex(c);
      if (!frozen.includes(h)) continue;
      // Un FOND se juge contre le fond du PARENT : le comparer au sien rend 1,00:1.
      const r = ratio(c, fond(prop === "color" ? e : (e.parentElement || e)));
      // Le banc lit une couleur CALCULÉE : il ne sait pas d'où elle vient. Il le
      // demande à l'attribut style au lieu de l'affirmer.
      const att = (e.getAttribute("style") || "").toLowerCase();
      const enLigne = prop === "color" ? /(^|;)\s*color\s*:/.test(att) : att.includes(prop.replace("-top", "").replace("-color", ""));
      const f = { s: sel(e), t: txt(e), mesure: `${prop} ${h} — ${r.toFixed(2)}:1` };
      if (enLigne) { vu.figees++; fautes.push({ regle: "palette-figee", ...f }); }
      else horsLot.push({ regle: "palette-figee-feuille", ...f });   // vient de la feuille : pas ce lot
    }
  }

  // ---- B. les cibles nommées, dans les DEUX thèmes ------------------------
  for (const z of ziele) {
    const noeuds = [...document.querySelectorAll(z.sel)].filter(peint);
    vu[z.nom] = noeuds.length;
    for (const e of noeuds) {
      const s = getComputedStyle(e);
      if (z.art === "text") {
        if (!(e.textContent || "").trim()) continue;
        const r = ratio(rgb(s.color), fond(e));
        if (r < 4.5) fautes.push({ regle: "contraste<AA", s: `${z.nom} · ${sel(e)}`, t: txt(e), mesure: `${r.toFixed(2)}:1` });
      } else if (z.art === "fond") {
        const c = rgb(s.backgroundColor);
        if (!c || c[3] < 0.05) continue;
        const r = ratio(c, fond(e.parentElement || e));
        if (r < 3) fautes.push({ regle: "contraste<3", s: `${z.nom} · ${sel(e)}`, t: txt(e), mesure: `${r.toFixed(2)}:1` });
      } else {
        if (parseFloat(s.borderTopWidth) < 0.5) continue;
        const r = ratio(rgb(s.borderTopColor), fond(e.parentElement || e));
        if (r < 3) fautes.push({ regle: "contraste<3", s: `${z.nom} · ${sel(e)}`, t: txt(e), mesure: `bordure ${r.toFixed(2)}:1` });
      }
    }
  }
  return { fautes, vu, horsLot };
}

const W = '[data-anker="postfach"]';
const ZIELE = [
  { nom: "ln-marque", sel: `${W} td[data-l="LN"] span`, art: "text" },
  { nom: "re-marque", sel: `${W} td[data-l="RE"] span`, art: "text" },
  { nom: "avis-meme-jour", sel: `${W} [data-anker="postfach.gleicher-tag"]`, art: "text", rare: true },
  { nom: "pastille-ereignis", sel: `${W} .wchip`, art: "text" },
  { nom: "barre-kpi", sel: `${W} .kpi .ka`, art: "fond", rare: true },
  { nom: "carte-bordee", sel: `${W} .ln-card`, art: "bord" },
];
// Les sept teintes de `C` que le composant posait en ligne. Elles n'ont PAS de
// variante sombre : les rencontrer en thème sombre, c'est le défaut lui-même.
const FROZEN = ["#C9A44C", "#2A6B45", "#8E2A2A", "#7A5A12", "#5F6672", "#2E5C8A", "#EEEAE1"];

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const resultat = { cases: [], fautes: 0 };

for (const theme of THEMES) {
  const ctx = await browser.newContext({ hasTouch: true, viewport: { width: BREITEN[0], height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: t, fsProzent: 100 })); } catch { /* stockage refusé */ } }, theme);
  await abriter(ctx, fremd);
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await weltPruefen(page);
  await page.getByText("Verwaltung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector('.side [data-view="postfach"]').click());
  await page.waitForTimeout(1500);
  for (const breite of BREITEN) {
    await page.setViewportSize({ width: breite, height: 900 });
    await page.waitForTimeout(400);
    const { fautes, vu, horsLot } = await page.evaluate(messen, [FROZEN, ZIELE]);
    resultat.cases.push({ breite, theme, vu, fautes, horsLot });
    resultat.fautes += fautes.length;
  }
  await ctx.close();
}
await browser.close(); await server.close();

const parRegle = {};
for (const c of resultat.cases) for (const f of c.fautes) parRegle[f.regle] = (parRegle[f.regle] || 0) + 1;
resultat.parRegle = parRegle;
resultat.casesAvecFaute = resultat.cases.filter((c) => c.fautes.length).length;
// GARDE DE VÉRITÉ : une cible jamais rencontrée est un rouge, pas un silence.
resultat.vuMax = {};
for (const z of ZIELE) resultat.vuMax[z.nom] = Math.max(...resultat.cases.map((c) => c.vu[z.nom] || 0));
resultat.vuMax.noeuds = Math.max(...resultat.cases.map((c) => c.vu.noeuds || 0));
// Une cible que les données de démonstration ne montrent jamais n'est pas un rouge
// qu'on puisse lever : elle est DITE. Les autres, elles, doivent être rencontrées.
const absentes = ZIELE.filter((z) => !z.rare).map((z) => z.nom).filter((n) => !resultat.vuMax[n]);
resultat.nonRencontrees = ZIELE.filter((z) => z.rare && !resultat.vuMax[z.nom]).map((z) => z.nom);
resultat.horsLot = [...new Map(resultat.cases.flatMap((c) => c.horsLot || []).map((f) => [f.s + f.mesure, f])).values()];
for (const n of absentes) { resultat.fautes++; parRegle["cible-absente"] = (parRegle["cible-absente"] || 0) + 1; }
resultat.ciblesAbsentes = absentes;
if (OUT) fs.writeFileSync(OUT, JSON.stringify(resultat, null, 1) + "\n");
console.log(`banc sombre : ${resultat.cases.length} cases, ${resultat.casesAvecFaute} avec faute, ${resultat.fautes} fautes ${JSON.stringify(parRegle)}`);
console.log(`cibles vues : ${JSON.stringify(resultat.vuMax)}${absentes.length ? " — JAMAIS VUES : " + absentes.join(", ") : ""}`);
console.log(`non rencontrées (hors données de démonstration) : ${resultat.nonRencontrees.join(", ") || "aucune"}`);
console.log(`hors lot (couleur figée venue de la FEUILLE, pas de ce composant) : ${resultat.horsLot.length}`);
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
if (resultat.fautes) throw new Error(`BANC ROUGE : ${resultat.fautes} fautes sur ${resultat.casesAvecFaute}/${resultat.cases.length} cases — ${JSON.stringify(parRegle)}${absentes.length ? " · cibles absentes : " + absentes.join(", ") : ""}`);
console.log("BANC VERT");
