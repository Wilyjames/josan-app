// ============================================================
//  JUGER LES MUETS SUR UN BUILD FRAIS (décision de coordination, 12.10).
//
//  85 groupes sont NON_JUGEABLE : la cascade hors ligne ne rend aucune valeur,
//  ni avant ni après. Deux raisons, et aucune n'est « le défaut reste » : la
//  couleur est HÉRITÉE d'un ancêtre, ou mon chemin DOM est trop court pour que
//  la pile reconstruite matche une règle. Un style hérité ne se lit que sur une
//  page rendue : c'est le navigateur qui résout l'héritage, pas une feuille.
//
//  Ce juge mesure donc les styles CALCULÉS en direct, sur un build FRAIS de la
//  tête jugée — jamais sur la copie figée du J0, qui ne porte aucune
//  correction. L'ancre du jugement est le commit buildé, et elle est écrite
//  dans chaque verdict : un build sans son commit ne prouve rien.
//
//  Le verdict compare au ratio mesuré au J0 :
//    CORRIGE_MESURE   le ratio passe le seuil AA (4,5 ; 3 pour un grand texte)
//    AMELIORE         il monte mais reste sous le seuil
//    TOUJOURS_PRESENT il n'a pas bougé, ou il a baissé
//    ABSENT           l'élément n'est plus à l'écran : ni corrigé ni fautif,
//                     et cela se dit au lieu de compter un vert
//
//   node scripts/v10/lauf4/harmonie/juge-les-muets.mjs --base http://localhost:4610 \
//        --commit <sha> [--profil einsatzleiter] [--ecrire]
// ============================================================
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const E = pathToFileURL(join(W, "scripts/v10/lauf4/ecran")).href;
const seite = await import(E + "/seite.mjs");
const { uhrQuelle, versatzFuer } = await import(E + "/uhr.mjs");
const { mesurerDansLaPage } = await import("./mesure.mjs");

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://lauf4.staging.localhost:4610");
const COMMIT = arg("--commit");
const PROFIL = arg("--profil", "einsatzleiter");
const ECRIRE = process.argv.includes("--ecrire");
const LARGEUR = Number(arg("--largeur", "1366"));
const ETATS = "C:/Users/wilfr/JosanV10/lauf4-state";
const MUETS = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/MUETS-A-BUILDER.json");
const VERDICTS = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/VERDICTS-M3-VAGUES.jsonl");

if (!COMMIT) { console.error("--commit <sha> est obligatoire : le commit BUILDE, sans quoi la mesure ne prouve rien."); process.exit(2); }
if (!existsSync(MUETS)) { console.error("MUETS-A-BUILDER.json est absent"); process.exit(2); }

const liste = JSON.parse(readFileSync(MUETS, "utf8")).muets || [];
const identifiant = (sel) => /[.#]/.test(String(sel || "")) || String(sel || "").includes("[data-");
// Un groupe par (vue, sélecteur) : inutile d'ouvrir la même vue deux fois.
const parVue = new Map();
for (const m of liste) {
  for (const vue of (m.vues && m.vues.length ? m.vues : [])) {
    if (!parVue.has(vue)) parVue.set(vue, []);
    parVue.get(vue).push(m);
  }
}
console.log(`### JUGE DES MUETS · build ${COMMIT} · ${BASE} · ${liste.length} muets sur ${parVue.size} vue(s) · profil ${PROFIL} · ${LARGEUR}px`);

/** Dans la page : la couleur calculée, le fond peint, le ratio. */
function mesurerUn(sels) {
  const lire = (c) => { const m = String(c || "").match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return v.length < 3 || v.some((x) => Number.isNaN(x)) ? null : { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = (c) => { const f = (x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const out = [];
  for (const sel of sels) {
    let el = null;
    try { el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length > 0) || null; } catch { el = null; }
    if (!el) { out.push({ sel, present: false }); continue; }
    const texteDe = (el.textContent || "").trim();
    if (texteDe.length < 2) { out.push({ sel, present: true, sans_texte: true, texte: texteDe }); continue; }
    const s = getComputedStyle(el);
    let fond = null;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (ps.backgroundImage && ps.backgroundImage !== "none") { fond = { image: true }; break; }
      const c = lire(ps.backgroundColor);
      if (c && c.a >= 0.95) { fond = { c }; break; }
    }
    if (!fond) { const c = lire(getComputedStyle(document.body).backgroundColor); fond = c ? { c } : { image: true }; }
    const txt = lire(s.color);
    const px = parseFloat(s.fontSize) || 16;
    const gras = Number(s.fontWeight) >= 700 || /bold/.test(s.fontWeight);
    out.push({
      sel, present: true, texte: (el.textContent || "").trim().slice(0, 34),
      couleur: s.color, fond: fond.c ? `rgb(${fond.c.r}, ${fond.c.g}, ${fond.c.b})` : "(image)",
      seuil: px >= 24 || (px >= 18.66 && gras) ? 3 : 4.5,
      ratio: fond.c && txt ? Math.round(ratio(txt, fond.c) * 100) / 100 : null,
    });
  }
  return out;
}

const sortie = [];
let nav = null;
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  for (const theme of ["dark", "light"]) {
    const ctx = await nav.newContext({
      storageState: `${ETATS}/p-rolle-${PROFIL}.json`,
      viewport: { width: LARGEUR, height: 900 }, reducedMotion: "reduce", locale: "de-DE",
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
    if (!pose.ok) { console.log(`!! ${theme} : la maison ne se pose pas (${pose.ursache}) — ${pose.grund}`); await ctx.close(); continue; }

    for (const [vue, groupes] of parVue) {
      let adr;
      try { adr = seite.schirmAdresse(vue, "2026-12-03"); } catch (e) { console.log(`  · ${vue} saute : ecran illisible (${String(e.message).slice(0, 50)})`); continue; }
      if (!(await page.evaluate(seite.menueHatInDerSeite, vue))) { console.log(`  · ${vue} saute : pas au menu de ${PROFIL}`); continue; }
      await seite.navigieren(page, adr.pfad).catch(() => {});
      await page.waitForTimeout(2500);
      await page.evaluate(() => { for (const d of document.querySelectorAll("details:not([open])")) d.open = true; });
      await page.waitForTimeout(400);
      const sels0 = [...new Set(groupes.map((g) => g.sel))];
      if (!(await page.locator(sels0.join(", ")).count().catch(() => 0))) {
        const ongl = page.locator('[role=tab]:visible, [data-anker$="-reiter"]:visible, [data-anker*="reiter-"]:visible');
        const nO = Math.min(await ongl.count().catch(() => 0), 4);
        for (let i = 0; i < nO; i++) {
          await ongl.nth(i).click({ timeout: 2500 }).catch(() => {});
          await page.waitForTimeout(600);
          await page.evaluate(() => { for (const d of document.querySelectorAll("details:not([open])")) d.open = true; });
          if (await page.locator(sels0.join(", ")).count().catch(() => 0)) break;
        }
      }
      const sels = [...new Set(groupes.map((g) => g.sel))];
      for (const r of await page.evaluate(mesurerUn, sels)) {
        const g = groupes.find((x) => x.sel === r.sel) || {};
        const j0 = g.ratio_mesure_au_J0 ?? null;
        const verdict = !identifiant(r.sel) ? "NON_REIDENTIFIABLE"
          : !r.present ? "ABSENT"
          : r.sans_texte ? "SANS_TEXTE"
          : r.ratio == null ? "NON_JUGEABLE"
          : r.ratio >= r.seuil ? "CORRIGE_MESURE"
          : j0 != null && r.ratio > j0 + 0.05 ? "AMELIORE"
          : "TOUJOURS_PRESENT";
        sortie.push({ lot: "M3-JUGE-MUETS", build: COMMIT, base: BASE, vue, theme, largeur: LARGEUR, profil: PROFIL, sel: r.sel, ratio_J0: j0, ...r, verdict });
        const marque = { CORRIGE_MESURE: "✔", AMELIORE: "↗", TOUJOURS_PRESENT: "✗", ABSENT: "·", SANS_TEXTE: "∅", NON_REIDENTIFIABLE: "⊘", NON_JUGEABLE: "?" }[verdict] || "?";
        console.log(`  ${marque} ${verdict.padEnd(16)} ${theme.padEnd(5)} ${vue.padEnd(16)} ${(r.sel || "").padEnd(24)} J0 ${String(j0 ?? "-").padEnd(5)} → ${r.ratio ?? "-"} (seuil ${r.seuil ?? "-"})`);
      }
    }
    await ctx.close();
  }
} finally {
  if (nav) await nav.close();
  const c = {};
  for (const l of sortie) c[l.verdict] = (c[l.verdict] || 0) + 1;
  console.log("\nBILAN DES MUETS : " + JSON.stringify(c));
  if (ECRIRE && sortie.length) {
    writeFileSync(VERDICTS, (existsSync(VERDICTS) ? readFileSync(VERDICTS, "utf8") : "") + sortie.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
    console.log("verdicts ajoutes");
  }
}
