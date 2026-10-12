// ============================================================
//  LE FOND RÉELLEMENT PEINT DERRIÈRE UN ÉLÉMENT (demande de M6, 12.10).
//
//  Un contraste faible a deux causes opposées, et la correction n'est pas la
//  même : si le fond est SOMBRE, c'est le texte qu'il faut éclaircir ; s'il est
//  resté CLAIR dans le thème sombre, c'est le FOND qui est le défaut. On ne
//  tranche pas en lisant le fond DÉCLARÉ de l'élément — il est presque toujours
//  transparent. Il faut remonter jusqu'au premier ancêtre qui PEINT, et dire
//  lequel.
//
//  Ce script ne mesure que cela, sur les écrans et les ancres qu'on lui donne,
//  aux deux thèmes et aux largeurs demandées. LECTURE SEULE : la garde abandonne
//  toute écriture.
//
//   node scripts/v10/lauf4/harmonie/fond-resolu.mjs --vue postfach \
//        --profil einsatzleiter --ancres "span.mono,[data-anker=...]" \
//        [--largeurs 375,1366] [--themes dark,light]
// ============================================================
import { chromium } from "@playwright/test";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const E = pathToFileURL(join(W, "scripts/v10/lauf4/ecran")).href;
const seite = await import(E + "/seite.mjs");
const { uhrQuelle, versatzFuer } = await import(E + "/uhr.mjs");

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const VUE = arg("--vue", "postfach");
const PROFIL = arg("--profil", "einsatzleiter");
const ANCRES = String(arg("--ancres", "span.mono")).split(";").map((s) => s.trim()).filter(Boolean);
const LARGEURS = String(arg("--largeurs", "375,1366")).split(",").map(Number);
const THEMES = String(arg("--themes", "dark,light")).split(",");
const BASE = "http://lauf4.staging.localhost:4609";
const ETATS = "C:/Users/wilfr/JosanV10/lauf4-state";

/** Exécuté DANS la page : la couleur peinte, et QUI la peint. */
function fondPeint(sels) {
  const lire = (c) => {
    const m = String(c || "").match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const v = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return v.length < 3 || v.some((x) => Number.isNaN(x)) ? null : { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 };
  };
  const lum = (c) => { const f = (x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const nom = (e) => {
    if (!e) return "(aucun)";
    const a = e.getAttribute && e.getAttribute("data-anker");
    if (a) return `[data-anker="${a}"]`;
    const cl = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean).slice(0, 3);
    return (e.tagName || "?").toLowerCase() + (e.id ? "#" + e.id : "") + (cl.length ? "." + cl.join(".") : "");
  };
  const out = [];
  for (const sel of sels) {
    let el = null;
    try { el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length > 0) || null; } catch { el = null; }
    if (!el) { out.push({ sel, trouve: false }); continue; }
    const s = getComputedStyle(el);
    // On remonte jusqu'au premier ancetre qui PEINT vraiment.
    let peintre = null, couleur = null, image = null;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (ps.backgroundImage && ps.backgroundImage !== "none") { peintre = p; image = ps.backgroundImage.slice(0, 60); break; }
      const c = lire(ps.backgroundColor);
      if (c && c.a >= 0.95) { peintre = p; couleur = c; break; }
      if (c && c.a > 0.05) { peintre = p; couleur = c; image = "semi-transparent a=" + c.a; break; }
    }
    if (!peintre) { const c = lire(getComputedStyle(document.body).backgroundColor); peintre = document.body; couleur = c; }
    const txt = lire(s.color);
    out.push({
      sel, trouve: true,
      texte_vu: (el.textContent || "").trim().slice(0, 40),
      couleur_texte: s.color,
      fond_declare_de_l_element: s.backgroundColor,
      fond_peint: couleur ? `rgb(${couleur.r}, ${couleur.g}, ${couleur.b})` + (couleur.a < 1 ? ` a=${couleur.a}` : "") : "(image)",
      image_de_fond: image,
      peint_par: nom(peintre),
      peint_par_est_l_element: peintre === el,
      luminance_du_fond: couleur ? Math.round(lum(couleur) * 1000) / 1000 : null,
      fond_est_sombre: couleur ? lum(couleur) < 0.18 : null,
      ratio: couleur && txt ? Math.round(ratio(txt, couleur) * 100) / 100 : null,
    });
  }
  return out;
}

let nav = null;
const bloquees = [];
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  for (const theme of THEMES) {
    for (const largeur of LARGEURS) {
      const ctx = await nav.newContext({
        storageState: `${ETATS}/p-rolle-${PROFIL}.json`,
        viewport: { width: largeur, height: largeur === 375 ? 812 : 768 },
        reducedMotion: "reduce", locale: "de-DE",
      });
      await ctx.addInitScript(([cle, t]) => { try { const o = JSON.parse(globalThis.localStorage.getItem(cle) || "{}"); o.theme = t; globalThis.localStorage.setItem(cle, JSON.stringify(o)); } catch (e) { /* stockage refuse : theme clair */ } }, ["josan:anzeige", theme === "dark" ? "dunkel" : "hell"]);
      await ctx.addInitScript(uhrQuelle(versatzFuer("2026-11-26T05:40")));
      await ctx.addInitScript(seite.TOAST_QUELLE);
      await ctx.route("**/*", async (route) => {
        const r = route.request();
        const sans = r.url().replace(/\?.*/, "");
        if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(r.url())) return route.continue();
        if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(sans)) return route.continue();
        bloquees.push(r.method());
        return route.abort("blockedbyclient");
      });
      const page = await ctx.newPage();
      const pose = await seite.ankommen(page, BASE, "/", { timeoutMs: 90000 });
      if (!pose.ok) { console.log(`!! ${theme} ${largeur}px : ${pose.ursache}`); await ctx.close(); continue; }
      const adr = seite.schirmAdresse(VUE, "2026-12-03");
      await seite.navigieren(page, adr.pfad).catch(() => {});
      await page.waitForTimeout(6000);
      // CES ÉLÉMENTS VIVENT SOUS UN REPLI. L'auditeur ouvre les <details> et
      // les volets avant de mesurer ; ce script ne le faisait pas, et les deux
      // ancres sortaient « ABSENT de l'ecran » alors qu'elles existent. Un
      // element replie n'est pas un element absent.
      await page.evaluate(() => { for (const d of document.querySelectorAll("details:not([open])")) d.open = true; });
      await page.waitForTimeout(600);
      const onglets = page.locator('[role=tab]:visible, [data-anker$="-reiter"]:visible, [data-anker*="reiter-"]:visible');
      const nOnglets = Math.min(await onglets.count().catch(() => 0), 4);
      for (let i = 0; i < nOnglets; i++) {
        await onglets.nth(i).click({ timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(700);
        await page.evaluate(() => { for (const d of document.querySelectorAll("details:not([open])")) d.open = true; });
        if (await page.locator(ANCRES.join(", ")).count().catch(() => 0)) break;
      }
      await page.waitForTimeout(800);
      const pose2 = await page.evaluate(() => document.documentElement.dataset.theme || "(non pose)");
      console.log(`\n== ${VUE} · ${theme} (pose: ${pose2}) · ${largeur}px ==`);
      for (const r of await page.evaluate(fondPeint, ANCRES)) {
        if (!r.trouve) { console.log(`  ${r.sel} : ABSENT de l'ecran`); continue; }
        console.log(`  ${r.sel}`);
        console.log(`      texte « ${r.texte_vu} » en ${r.couleur_texte}`);
        console.log(`      fond declare de l'element : ${r.fond_declare_de_l_element}`);
        console.log(`      FOND PEINT : ${r.fond_peint}${r.image_de_fond ? " [" + r.image_de_fond + "]" : ""}`);
        console.log(`      PEINT PAR  : ${r.peint_par}${r.peint_par_est_l_element ? " (l'element lui-meme)" : ""}`);
        console.log(`      luminance ${r.luminance_du_fond} → fond ${r.fond_est_sombre ? "SOMBRE" : "CLAIR"} · ratio ${r.ratio}`);
      }
      await ctx.close();
    }
  }
} finally {
  if (nav) await nav.close();
  console.log("\nnavigateur ferme · ecritures abandonnees : " + bloquees.length);
}
