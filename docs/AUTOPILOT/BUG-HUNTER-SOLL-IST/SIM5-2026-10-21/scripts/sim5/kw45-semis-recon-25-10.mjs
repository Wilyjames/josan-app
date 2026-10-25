// ============================================================
//  SIM5-2026-10-21 · S1 · SEMIS KW45 — RECONNAISSANCE, LECTURE SEULE.
//
//  Avant tout geste : savoir ce que la KW45 porte DEJA. Le lot
//  sim5-kw45-deblocage a etabli (temps ⑥/⑧) que les cinq sont GESPERRT, mais
//  il a mesure cela depuis la Verwaltung — jamais depuis l'ecran qui POSE un
//  Einsatz. §0 des consignes : la preuve d'ecran, pas le raisonnement.
//
//  Ce script n'ecrit RIEN. Il releve : le morceau servi, la semaine atteinte,
//  les lignes de Baustelle de la KW45, le contenu des cellules, et le journal
//  des ecritures (qui doit rester vide de tout geste de ma part).
//
//  GARDES : staging seul (garde reseau), un compte a la fois (p-rolle-master,
//  ligne S1), mot de passe par la porte de la maison uniquement.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const COMPTE = "p-rolle-master";
const LUNDI_KW45 = "2026-11-02";

const lireBuild = (page) => page.evaluate(() => Array.from(document.querySelectorAll("script[src]"))
  .map((x) => x.getAttribute("src") || "").filter((x) => /index-.*\.js/.test(x))
  .map((x) => x.split("/").pop())).catch(() => null);

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE, lecture_seule: true };
  const dir = dossierPreuve("semis-kw45-recon");
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    const page = c.page;
    r.build_debut = await lireBuild(page);
    await page.waitForTimeout(2500);

    // --- l'ecran du plan. La racine rend la « Lage » : sans cette navigation
    //     la grille n'existe pas, et le selecteur .wp non plus (mesure du
    //     premier essai de ce script, 13:38Z).
    r.nav_plan = await navigieren(page, "/plan/kw45-2026").catch((e) => ({ ok: false, grund: e.message }));
    await page.waitForTimeout(2500);
    r.pathname = await page.evaluate(() => location.pathname).catch(() => null);

    // --- la semaine : on la CHOISIT explicitement (lecon de S027 bis : ne
    //     jamais se fier a l'index laisse par un autre geste).
    r.wp_avant = await page.locator(".wp").first().innerText().catch(() => null);
    r.choix = await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 10000 }).catch((e) => ({ ok: false, grund: e.message }));
    await page.waitForTimeout(1500);
    r.wp_apres = await page.locator(".wp").first().innerText().catch(() => null);
    r.sur_kw45 = !!(r.wp_apres && /\bKW\s*45\b/.test(r.wp_apres));

    // --- ce que la grille porte : lignes de Baustelle, cellules, noms.
    r.grille = await page.evaluate(() => {
      const t = (el) => (el && el.innerText || "").replace(/\s+/g, " ").trim();
      const lignes = [...document.querySelectorAll(".wm-linie")].map((l) => ({
        classe: l.className,
        titre: t(l.querySelector(".wm-titel, .wm-bs, .b")).slice(0, 120),
        cellules: [...l.querySelectorAll(".wm-slot, .wm-zelle")].map((z) => ({
          classe: z.className, texte: t(z).slice(0, 160),
        })),
      }));
      return { nb_lignes: lignes.length, lignes: lignes.slice(0, 40) };
    }).catch((e) => ({ erreur: e.message }));

    // --- repere brut : toutes les classes "wm-*" presentes, pour ne pas
    //     viser a l'aveugle au geste suivant.
    r.ancres = await page.evaluate(() => {
      const comptes = {};
      for (const el of document.querySelectorAll("[class]")) {
        for (const cl of String(el.className || "").split(/\s+/)) {
          if (/^(wm-|k2-|wp)/.test(cl)) comptes[cl] = (comptes[cl] || 0) + 1;
        }
      }
      return comptes;
    }).catch((e) => ({ erreur: e.message }));

    r.texte_plan = await page.locator(".wmgrid, .wochenplan, main").first().innerText()
      .then((x) => x.slice(0, 4000)).catch(() => null);

    // les cinq du jeu : apparaissent-ils deja quelque part dans la semaine ?
    r.les_cinq_dans_la_semaine = await page.evaluate(() => {
      const corps = document.body.innerText || "";
      return ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"]
        .map((n) => ({ nom: n, present: corps.includes(n) }));
    }).catch(() => null);

    await page.screenshot({ path: join(dir, "kw45-grille.png"), fullPage: false }).catch(() => {});
    r.build_fin = await lireBuild(page);
    r.ecritures_observees = ecritures;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  const pfad = join(dir, `recon-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2).slice(0, 7000));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
