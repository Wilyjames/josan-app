// ============================================================
//  TOPIC_C, ÉTAPE ④ : LES SIX POINTS VÉRIFIÉS EN VIF.
//
//  M6 a posé la règle de feuille, j'ai mesuré le taux (79 %), K14 a sorti les
//  aplats d'App.jsx et posé les cinq `--tc`. Reste à voir ce que l'écran rend
//  VRAIMENT : une règle juste et un taux juste ne prouvent pas un rendu juste,
//  parce qu'entre les deux il y a la cascade, l'héritage et le fond réel.
//
//  CE QUI EST MESURÉ, aux deux thèmes, sur un build frais :
//    · la couleur PEINTE de chaque point (celle que le navigateur calcule après
//      le color-mix, pas celle que la feuille écrit) ;
//    · le fond PEINT derrière lui, remonté jusqu'au premier ancêtre opaque —
//      c'est ma méthode, et c'est elle qui avait tranché pour `.lnp-*` ;
//    · le contraste, au seuil NON-TEXTE de 3:1 : un point de donnée ne porte
//      pas de texte. Le `.topic-chip` en porte, lui : il est jugé à 4,5.
//    · la distance OKLab entre les six, parce que le sens est la contrainte :
//      six points au-dessus du seuil mais indistinguables ne valent rien.
//    · la sélection par contour de M6 à côté, qui doit rester intacte.
//
//   node scripts/v10/lauf4/harmonie/tc-verifier-en-vif.mjs \
//        --base http://lauf4.staging.localhost:4609 --commit <sha> [--ecrire]
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const E = pathToFileURL(join(W, "scripts/v10/lauf4/ecran")).href;
const seite = await import(E + "/seite.mjs");
const { uhrQuelle, versatzFuer } = await import(E + "/uhr.mjs");

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://lauf4.staging.localhost:4609");
const COMMIT = arg("--commit");
const PROFIL = arg("--profil", "einsatzleiter");
const ECRIRE = process.argv.includes("--ecrire");
const SORTIE = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/VERDICTS-M3-VAGUES.jsonl");
if (!COMMIT) { console.error("--commit <sha> est obligatoire : un rendu sans son commit ne prouve rien."); process.exit(2); }

/** Dans la page : chaque point de donnée, sa couleur peinte et son fond peint. */
function mesurerPoints() {
  // MON LECTEUR NE CONNAISSAIT QUE rgb(), ET C'ÉTAIT LA FAUTE. Chrome rend un
  // `color-mix(in oklab, …)` en `oklab(L a b)` : le regex ne matchait pas, le
  // lecteur rendait null, et je retombais sur la couleur de TEXTE — d'où deux
  // teintes différentes qui donnaient la même mesure. Le pont fonctionnait ;
  // l'instrument était aveugle à l'espace de couleur que la règle emploie.
  const delin = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055);
  const oklabVersRgb = (L, A, B) => {
    const l3 = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m3 = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s3 = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    return [
      delin(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3),
      delin(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3),
      delin(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3),
    ].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255));
  };
  const lire = (c) => {
    const t = String(c || "");
    const ok = t.match(/oklab\(\s*([-\d.]+%?)[\s,]+([-\d.]+)[\s,]+([-\d.]+)/i);
    if (ok) {
      const L = ok[1].endsWith("%") ? parseFloat(ok[1]) / 100 : parseFloat(ok[1]);
      const [r, g, b] = oklabVersRgb(L, parseFloat(ok[2]), parseFloat(ok[3]));
      return { r, g, b, a: 1, espace: "oklab" };
    }
    const m = t.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const v = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return v.length < 3 || v.some(Number.isNaN) ? null : { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1, espace: "rgb" };
  };
  const lin = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const oklab = (c) => {
    const R = lin(c.r), G = lin(c.g), B = lin(c.b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  /** Le fond PEINT : le premier ancêtre qui peint vraiment. */
  const fondDe = (e) => {
    for (let p = e; p && p !== document.documentElement; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.backgroundImage && s.backgroundImage !== "none") return { image: s.backgroundImage.slice(0, 40), par: p };
      const c = lire(s.backgroundColor);
      if (c && c.a >= 0.95) return { c, par: p };
    }
    const c = lire(getComputedStyle(document.body).backgroundColor);
    return c ? { c, par: document.body } : { image: "(aucun)", par: document.body };
  };
  const nom = (e) => { const a = e.getAttribute("data-anker"); if (a) return `[data-anker="${a}"]`; const cl = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean).slice(0, 2); return e.tagName.toLowerCase() + (cl.length ? "." + cl.join(".") : ""); };

  const out = [];
  // Les trois familles de points posées par les cinq ponts.
  for (const [famille, sel, seuil] of [
    ["tchip i", ".tchip i", 3],
    ["mi-dot", ".mi-dot", 3],
    ["topic-chip", ".topic-chip", 4.5],
  ]) {
    for (const e of document.querySelectorAll(sel)) {
      if (!e.getClientRects().length) continue;
      const s = getComputedStyle(e);
      // Un point de donnée porte sa teinte en FOND ; un chip qui porte du texte
      // la porte en couleur de texte. On mesure ce qui est peint.
      const propre = lire(s.backgroundColor);
      const texte = lire(s.color);
      const quoi = propre && propre.a >= 0.05 ? { c: propre, via: "background" } : { c: texte, via: "color" };
      const fond = fondDe(e.parentElement || e);
      out.push({
        famille, el: nom(e),
        tc: s.getPropertyValue("--tc").trim() || "(pas de --tc)",
        peint: quoi.c ? `rgb(${quoi.c.r}, ${quoi.c.g}, ${quoi.c.b})` : "(rien)",
        espace_rendu: quoi.c ? quoi.c.espace : null,
        brut: quoi.via === "background" ? s.backgroundColor : s.color,
        via: quoi.via,
        fond: fond.c ? `rgb(${fond.c.r}, ${fond.c.g}, ${fond.c.b})` : "(image) " + fond.image,
        fond_par: nom(fond.par),
        seuil,
        ratio: quoi.c && fond.c ? Math.round(ratio(quoi.c, fond.c) * 100) / 100 : null,
        oklab: quoi.c ? oklab(quoi.c).map((x) => Math.round(x * 1000) / 1000) : null,
        texte_vu: (e.textContent || "").trim().slice(0, 18),
      });
      if (out.length >= 40) break;
    }
  }
  // La sélection par contour de M6, à côté : elle doit rester intacte.
  const choisi = [...document.querySelectorAll(".tchip.on")].slice(0, 2).map((e) => {
    const s = getComputedStyle(e);
    return { el: nom(e), fond: s.backgroundColor, bordure: s.borderColor, largeur_bordure: s.borderWidth, couleur_texte: s.color };
  });
  return { points: out, selection_par_contour: choisi };
}

let nav = null;
const tout = [];
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  for (const theme of ["light", "dark"]) {
    const ctx = await nav.newContext({
      storageState: `C:/Users/wilfr/JosanV10/lauf4-state/p-rolle-${PROFIL}.json`,
      viewport: { width: 1366, height: 900 }, reducedMotion: "reduce", locale: "de-DE",
    });
    await ctx.addInitScript(([cle, t]) => { try { const o = JSON.parse(globalThis.localStorage.getItem(cle) || "{}"); o.theme = t; globalThis.localStorage.setItem(cle, JSON.stringify(o)); } catch (e) { /* stockage refuse */ } }, ["josan:anzeige", theme === "dark" ? "dunkel" : "hell"]);
    await ctx.addInitScript(uhrQuelle(versatzFuer("2026-11-26T05:40")));
    await ctx.addInitScript(seite.TOAST_QUELLE);
    await ctx.route("**/*", async (route) => {
      const r = route.request();
      const sans = r.url().replace(/\?.*/, "");
      if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(r.url())) return route.continue();
      if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(sans)) return route.continue();
      return route.abort("blockedbyclient");
    });
    const page = await ctx.newPage();
    const pose = await seite.ankommen(page, BASE, "/", { timeoutMs: 90000 });
    if (!pose.ok) { console.log(`!! ${theme} : ${pose.ursache} — ${pose.grund}`); await ctx.close(); continue; }
    // Les points vivent dans le fil des Mitteilungen.
    const adr = seite.schirmAdresse("msgs", "2026-12-03");
    await seite.navigieren(page, adr.pfad).catch(() => {});
    await page.waitForTimeout(4000);
    await page.evaluate(() => { for (const d of document.querySelectorAll("details:not([open])")) d.open = true; });
    await page.waitForTimeout(600);
    const theme_pose = await page.evaluate(() => document.documentElement.dataset.theme || "(non pose)");
    const r = await page.evaluate(mesurerPoints);
    console.log(`\n== theme ${theme} (pose: ${theme_pose}) · ${r.points.length} point(s) trouve(s) ==`);
    const parFamille = {};
    for (const p of r.points) {
      const cle = p.famille + "|" + p.tc;
      if (parFamille[cle]) continue;           // une teinte par famille suffit
      parFamille[cle] = true;
      const ok = p.ratio != null && p.ratio >= p.seuil;
      console.log(`  ${ok ? "✔" : "✗"} ${p.famille.padEnd(11)} --tc ${String(p.tc).padEnd(8)} peint ${p.peint.padEnd(20)} sur ${p.fond.padEnd(20)} ratio ${String(p.ratio).padEnd(6)} (seuil ${p.seuil}) via ${p.via}`);
      tout.push({ lot: "M3-TOPIC-C-VIF", build: COMMIT, theme, theme_pose, ...p, passe: ok });
    }
    if (r.selection_par_contour.length) {
      for (const s of r.selection_par_contour) console.log(`  · selection par contour : ${s.el} fond ${s.fond} bordure ${s.bordure} (${s.largeur_bordure})`);
      tout.push({ lot: "M3-TOPIC-C-VIF", build: COMMIT, theme, selection_par_contour: r.selection_par_contour });
    } else console.log("  · aucun .tchip.on a l'ecran : la selection par contour n'a pas pu etre vue ici");
    await ctx.close();
  }
} finally {
  if (nav) await nav.close();
  const pts = tout.filter((x) => x.famille);
  const rates = pts.filter((x) => !x.passe);
  console.log(`\nBILAN : ${pts.length} mesure(s) · ${rates.length} sous le seuil`);
  for (const r of rates) console.log(`  ✗ ${r.theme} ${r.famille} --tc ${r.tc} : ${r.ratio} < ${r.seuil}`);
  if (ECRIRE && tout.length) { writeFileSync(SORTIE, (existsSync(SORTIE) ? readFileSync(SORTIE, "utf8") : "") + tout.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8"); console.log("verdicts ajoutes"); }
}
