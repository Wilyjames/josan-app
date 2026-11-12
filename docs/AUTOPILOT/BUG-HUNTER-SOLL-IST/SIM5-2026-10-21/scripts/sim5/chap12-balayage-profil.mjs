// ============================================================
//  SIM5-2026-10-21 · TRAIN UNTERKUNFT · BALAYAGE COMPLET DU PROFIL
//  p-rolle-unterkunft (ordre de le propriétaire, 22.10 14h30/14h45 : « chaque
//  module, chaque profil »).
//
//  Les 17 ecrans accordes a drole="unterkunft" (src/lib/roles.js:289,
//  STATS_BASE l.197) : lage, plan, quartal, bilanz, monat, postfach,
//  datencenter, dokumentation, abweichungen, assistent, unterkunft,
//  fahrgemeinschaft, abwesenheiten, msgs, todos, konto, showroom.
//  Chaque adresse est directement "/<view>" (src/lib/navigation/adresse.js).
//
//  Lecture SEULE : aucune ecriture tentee ici (sauf celles deja faites par
//  S058 ailleurs). Toute table de personnes est evitee/filtree avant
//  capture (consigne de cadre) : on capture l'ecran DANS SON ENSEMBLE
//  seulement pour les vues qui ne portent structurellement aucune liste de
//  personnes (quartal/bilanz/monat/datencenter/dokumentation/showroom/lage/
//  postfach/abweichungen/assistent/todos/konto) ; pour les vues qui PEUVENT
//  porter des noms (plan, unterkunft, fahrgemeinschaft, abwesenheiten,
//  msgs), on capture un element borne (en-tete/ancre de segment) plutot que
//  la page entiere, jamais une table de personnes.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const VUES = [
  { view: "lage", capture_pleine: true },
  { view: "plan", capture_pleine: false },
  { view: "quartal", capture_pleine: true },
  { view: "bilanz", capture_pleine: true },
  { view: "monat", capture_pleine: true },
  { view: "postfach", capture_pleine: true },
  { view: "datencenter", capture_pleine: true },
  { view: "dokumentation", capture_pleine: true },
  { view: "abweichungen", capture_pleine: true },
  { view: "assistent", capture_pleine: true },
  { view: "unterkunft", capture_pleine: false },
  { view: "fahrgemeinschaft", capture_pleine: false },
  { view: "abwesenheiten", capture_pleine: false },
  { view: "msgs", capture_pleine: false },
  { view: "todos", capture_pleine: true },
  { view: "konto", capture_pleine: true },
  { view: "showroom", capture_pleine: true },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const out = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft", staging: true, vues: [] };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/lage" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    out.build_servi = await lireBuild(c.page);
    const dir = dossierPreuve("chap12-balayage-profil");

    for (const v of VUES) {
      const entree = { view: v.view, pfad: `/${v.view}` };
      try {
        entree.navigation = await navigieren(c.page, `/${v.view}`);
        await c.page.waitForTimeout(1400);
        entree.url_finale = c.page.url();
        entree.redirige = !entree.url_finale.endsWith(`/${v.view}`);
        entree.refus = await refusGelesen(c.page).catch(() => null);
        entree.erreur_page_visible = await c.page.locator(".jg-err, [role=\"alert\"]").allTextContents().catch(() => []);
        // Signal de rendu minimal : au moins un data-anker ou un texte non vide dans la coque applicative.
        entree.contenu_vide = await c.page.evaluate(() => {
          const app = document.querySelector("#root, .app, main") || document.body;
          const t = (app && app.innerText || "").trim();
          return t.length < 10;
        }).catch(() => null);
        if (v.capture_pleine) {
          await c.page.screenshot({ path: join(dir, `${v.view}.png`) }).catch((e) => { entree.capture_erreur = e.message; });
        } else {
          // Capture bornee : en-tete de page seulement (jamais une table de personnes).
          await c.page.locator("h1, h2, header").first().screenshot({ path: join(dir, `${v.view}-entete.png`) }).catch((e) => { entree.capture_erreur = e.message; });
        }
      } catch (e) {
        entree.erreur = e.message;
      }
      out.vues.push(entree);
      // eslint-disable-next-line no-console
      console.log(v.view, "=>", JSON.stringify({ redirige: entree.redirige, contenu_vide: entree.contenu_vide, refus: entree.refus, erreur: entree.erreur }));
    }

    out.ecritures = ecritures;
    off();
  } catch (e) {
    out.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("chap12-balayage-profil");
  const pfad = join(dirJ, `BALAYAGE-PROFIL-${out.quand.replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("chap12-balayage-profil : ECHEC FATAL", e); process.exit(2); });
