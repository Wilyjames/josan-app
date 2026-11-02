// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑤quinquies — KW45, LA SEMAINE DE L'EXERCICE
//
//  La passe 08 a mesuré : les cinq fiches EXISTENT pour le Lohn
//  (« Mitarbeiter-Verlauf » les nomme tous les cinq), mais aucun d'eux n'a de
//  Schicht en KW43 (27 Schichten terminées cette semaine-là, aucune à eux)
//  ni d'heure en octobre (`/monat` : « MITARBEITER (0) … Keine Daten »).
//
//  IL RESTE DEUX BLANCS DIFFÉRENTS, ET ILS N'ONT PAS LE MÊME PROPRIÉTAIRE :
//   (a) les Schichten EXISTENT en KW45 (02-06.11, novembre) → la cause est
//       la DATE, le Lohn les prendra en novembre, et le blanc se ferme tout
//       seul le 02.11 ;
//   (b) elles n'existent NULLE PART → la cause est en amont, S028
//       (l'affectation du personnel sur Musterstadt A/B/C), qui appartient à
//       `p-rolle-einsatzleiter` / S1-planung, pas à moi.
//  L'URL est semainière (`/durchfuehrung/kw43-2026` lue à l'arrivée) : je
//  peux donc demander KW45 directement, et trancher au lieu de déduire.
//
//  Je corrige aussi une borne de mon instrument : la passe 08 comptait les
//  `tbody tr` et rendait 0 sur des écrans qui dessinent des CARTES, pas des
//  tableaux. Ici je lis le texte autour de chaque nom, quelle que soit la
//  forme du gabarit.
//
//  LECTURE SEULE. Aucun geste d'écriture. Masquage : seuls mes cinq sujets
//  sont nommés.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => journalPage.requetes_echouees.push({ methode: r.method(), url: r.url().split("?")[0], echec: (r.failure() || {}).errorText }));

  async function semaine(vue, kw) {
    const arr = await ankommen(page, STAGING, `/${vue}/${kw}`, { timeoutMs: 90000 });
    await page.waitForTimeout(7000);
    return {
      vue, kw_demandee: kw, arrivee: arr,
      ...(await page.evaluate((sujets) => {
        const txt = document.body.innerText || "";
        return {
          chemin: location.pathname,
          sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 10),
          kw_affichee: (txt.match(/\bKW\s?\d{1,2}\b/g) || []).slice(0, 4),
          mois_affiche: (txt.match(/\b(Oktober|November|Dezember)\s+20\d\d\b/g) || []).slice(0, 4),
          // Quelle que soit la forme du gabarit (table OU cartes) : le
          // contexte textuel autour de chaque nom de MES sujets.
          mes_sujets: sujets.filter((s) => txt.includes(s)).map((s) => {
            const i = txt.indexOf(s);
            return { nom: s, contexte: txt.slice(Math.max(0, i - 120), i + 180).replace(/\s+/g, " ") };
          }),
          nb_cartes_ou_lignes: document.querySelectorAll("tbody tr, .karte, .card, [class*='karte']").length,
          phrases_de_vide: [...document.querySelectorAll(".hint, .leer, .empty")]
            .map((e) => e.textContent.trim().replace(/\s+/g, " "))
            .filter((t) => /niemand|keine|kein |nichts|leer|nicht eingeplant|noch nicht/i.test(t))
            .map((t) => t.slice(0, 220)).slice(0, 6),
        };
      }, SUJETS)),
    };
  }

  const passes = [];
  for (const kw of ["kw45-2026", "kw44-2026"]) {
    passes.push(await semaine("durchfuehrung", kw));
    passes.push(await semaine("unbest", kw));
  }

  const resultat = {
    schema: "sim5-korrektur-lohn-scenario15-kw45-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    question: "les Schichten des cinq sujets existent-elles en KW45 (02-06.11) — donc blanc de DATE — ou nulle part — donc blanc de S028, en amont et hors de mon compte ?",
    passes, ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/09-scenario15-kw45.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/09-scenario15-kw45.json`);
  console.log(JSON.stringify(passes.map((p) => ({ vue: p.vue, demandee: p.kw_demandee, chemin: p.chemin, arrivee_ok: p.arrivee && p.arrivee.ok, grund: p.arrivee && p.arrivee.grund, kw_affichee: p.kw_affichee, mois: p.mois_affiche, sections: p.sections, nb: p.nb_cartes_ou_lignes, mes_sujets: p.mes_sujets, vide: p.phrases_de_vide })), null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
