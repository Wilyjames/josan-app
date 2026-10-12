// ============================================================
//  VÉRIFIER À L'ÉCRAN QUE L'OUVERTURE D'UN P5 OUVRE VRAIMENT (porte 3).
//
//  Le code donne une ancre qui PORTE le nom d'un panneau. Que ce soit elle qui
//  l'OUVRE est une autre question, et elle ne se répond qu'à l'écran. Ce
//  vérificateur va sur l'hôte, cherche l'ancre, clique, et regarde si quelque
//  chose s'est ouvert. Il écrit `mesuree_a_l_ecran` et ce qu'il a vu.
//
//  CE QU'IL COMPTE COMME « OUVERT » : le DOM gagne des éléments ET une ancre
//  nouvelle apparaît. Un clic qui ne change rien n'ouvre rien, et un clic qui
//  change l'adresse a navigué au lieu d'ouvrir — les deux se disent.
//
//  LECTURE SEULE : la garde abandonne toute écriture. Un clic peut malgré tout
//  agir dans la page ; on revient donc à l'hôte après chaque essai.
//
//   node scripts/v10/lauf4/harmonie/p5-verifier-ouverture.mjs \
//        --base http://lauf4.staging.localhost:4609 --profil einsatzleiter [--ecrire]
// ============================================================
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const E = pathToFileURL(join(W, "scripts/v10/lauf4/ecran")).href;
const seite = await import(E + "/seite.mjs");
const { uhrQuelle, versatzFuer } = await import(E + "/uhr.mjs");

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://lauf4.staging.localhost:4609");
const PROFIL = arg("--profil", "einsatzleiter");
const ECRIRE = process.argv.includes("--ecrire");
const FICHIER = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json");
const ETATS = "C:/Users/wilfr/JosanV10/lauf4-state";

const d = JSON.parse(readFileSync(FICHIER, "utf8"));
const aVerifier = (d.schirme || []).filter((s) => s.ouverture && s.ouverture.hote && s.ouverture.anker);
console.log(`### VERIFIER L'OUVERTURE · ${aVerifier.length} P5 avec une ouverture proposee · profil ${PROFIL}`);

let nav = null;
const compte = {};
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await nav.newContext({ storageState: `${ETATS}/p-rolle-${PROFIL}.json`, viewport: { width: 1600, height: 1000 }, locale: "de-DE" });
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
  if (!pose.ok) throw new Error("la maison ne se pose pas : " + pose.grund);

  for (const s of aVerifier) {
    const { hote, anker } = s.ouverture;
    let adr;
    try { adr = seite.schirmAdresse(hote, "2026-12-03"); } catch { s.ouverture.mesuree_a_l_ecran = false; s.ouverture.vu = "hote illisible"; compte.hote_illisible = (compte.hote_illisible || 0) + 1; continue; }
    if (!(await page.evaluate(seite.menueHatInDerSeite, adr.view || hote))) {
      s.ouverture.mesuree_a_l_ecran = false;
      s.ouverture.vu = `l'hote « ${hote} » n'est pas au menu de ${PROFIL}`;
      compte.hote_hors_menu = (compte.hote_hors_menu || 0) + 1;
      console.log(`  · ${s.id.padEnd(28)} hote ${hote} hors menu`);
      continue;
    }
    await seite.navigieren(page, adr.pfad).catch(() => {});
    await page.waitForTimeout(2200);
    await page.evaluate(() => { for (const x of document.querySelectorAll("details:not([open])")) x.open = true; });

    const sel = seite.ankerSelektor(anker);
    // « LE DOM A GRANDI » NE PROUVE PAS QUE LE BON PANNEAU S'EST OUVERT. Deux
    // ancres différentes de la coque donnaient le MÊME delta (175 → 188
    // ancres) : je mesurais la même chose deux fois. Le critère qui tient est
    // qu'une ancre PORTANT LE NOM DU PANNEAU apparaisse — c'est elle qui dit
    // que c'est bien ce panneau-là, et pas un voisin.
    const motsDuPanneau = String(s.id).split("-").filter((x) => x.length >= 4);
    const ancresDuPanneau = () => page.evaluate((mots) => {
      const toutes = [...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker").toLowerCase());
      return toutes.filter((a) => mots.some((m) => a.includes(m.toLowerCase()))).length;
    }, motsDuPanneau);
    const avant = await page.evaluate(() => ({ n: document.querySelectorAll("*").length, ancres: document.querySelectorAll("[data-anker]").length, chemin: location.pathname }));
    avant.siennes = await ancresDuPanneau();
    const loc = page.locator(sel);
    const n = await loc.count().catch(() => 0);
    if (!n) {
      s.ouverture.mesuree_a_l_ecran = false;
      s.ouverture.vu = `l'ancre « ${anker} » n'est pas sur l'hote « ${hote} »`;
      compte.ancre_absente = (compte.ancre_absente || 0) + 1;
      console.log(`  ✗ ${s.id.padEnd(28)} ancre absente sur ${hote}`);
      continue;
    }
    const ok = await loc.first().click({ timeout: 4000 }).then(() => true).catch(() => false);
    await page.waitForTimeout(1600);
    const apres = await page.evaluate(() => ({ n: document.querySelectorAll("*").length, ancres: document.querySelectorAll("[data-anker]").length, chemin: location.pathname }));
    apres.siennes = await ancresDuPanneau();
    const aNavigue = apres.chemin !== avant.chemin;
    // Le panneau est ouvert quand des ancres QUI PORTENT SON NOM apparaissent.
    const aOuvert = apres.siennes > avant.siennes;
    const aGrandiSansLuiEtre = !aOuvert && (apres.n > avant.n + 3 || apres.ancres > avant.ancres + 1);
    s.ouverture.mesuree_a_l_ecran = Boolean(ok && aOuvert && !aNavigue);
    s.ouverture.vu = !ok ? "l'ancre existe mais le clic n'a pas pris"
      : aNavigue ? `le clic a NAVIGUE (${avant.chemin} → ${apres.chemin}) : il change d'ecran au lieu d'ouvrir un volet`
      : aOuvert ? `OUVERT : ses ancres passent de ${avant.siennes} a ${apres.siennes} (et le DOM de ${avant.n} a ${apres.n} elements)`
      : aGrandiSansLuiEtre ? `quelque chose s est ouvert (${avant.n} → ${apres.n} elements) mais AUCUNE ancre portant le nom du panneau n est apparue : ce n est pas lui`
      : `le clic n'a rien change (${avant.n} elements avant et apres) : cette ancre n'ouvre pas ce panneau`;
    const cle = s.ouverture.mesuree_a_l_ecran ? "OUVRE" : aNavigue ? "navigue" : ok ? "rien_ouvert" : "clic_refuse";
    compte[cle] = (compte[cle] || 0) + 1;
    console.log(`  ${s.ouverture.mesuree_a_l_ecran ? "✔" : "✗"} ${s.id.padEnd(28)} ${String(s.ouverture.vu).slice(0, 76)}`);
    // On revient a la maison : un clic a pu ouvrir une feuille qui mangerait l'essai suivant.
    await seite.navigieren(page, "/").catch(() => {});
    await page.waitForTimeout(900);
  }
} finally {
  if (nav) await nav.close();
  console.log("\nBILAN : " + JSON.stringify(compte));
  const mes = (d.schirme || []).filter((s) => s.ouverture && s.ouverture.mesuree_a_l_ecran).length;
  d.porte_3 = { ...(d.porte_3 || {}), mesurees_a_l_ecran: mes, verifie_le: new Date().toISOString().slice(0, 10), verifie_sur: BASE, profil_du_verificateur: PROFIL };
  if (ECRIRE) { writeFileSync(FICHIER, JSON.stringify(d, null, 1) + "\n", "utf8"); console.log("P5-A-OUVRIR.json reecrit · ouvertures MESUREES : " + mes); }
}
