// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 · LE PIÈGE DU ZÉRO MUET, MESURÉ À L'ÉCRAN.
//
//  DROITS-ATTENDUS § 1.2 : le 13.09.2026, « Rentabilität je Baustelle »
//  rendait `Lohn 0,00 €` au statistiker et `Lohn 88 131,80 €` au master, sur
//  le même monde — parce que `rateFor` (`src/lib/lohn.js:994`) rend 0 sans un
//  mot quand `sd.loehne` n'est pas arrivé. Un REFUS DE LIRE se faisait passer
//  pour un MONTANT NUL, et la marge affichée était fausse des deux tiers.
//
//  Le remède en place (`src/modules/statistik/lohnkosten.js`, clé
//  `state:lohnkosten`, permission étroite `personalkosten.select`) doit
//  produire, pour un profil sans les barèmes, l'UN de ces deux écrans — et
//  jamais un zéro muet :
//    · `[data-testid="renta-aus-agregat"]` : les coûts viennent du dépôt
//      d'un profil habilité, avec sa date, et les chantiers non couverts sont
//      nommés — la colonne « Lohn » porte alors un vrai montant ;
//    · `[data-testid="renta-ohne-lohn"]` : personne d'habilité n'a encore
//      déposé la période ; la colonne « Lohn » affiche « ? », les coûts et
//      marges touchés sont marqués `*`, et l'écran DIT qu'il ne sait pas.
//
//  Ce script relève lequel des deux est à l'écran, et ce que porte vraiment
//  la ligne « Summe ». Lecture seule, aucun clic d'écriture.
//
//  Usage : node scripts/s3/rentab.mjs <p-rolle-statistiker|p-rolle-projektmanager> [--sortie f.json]
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../sim5/comptes.mjs";
import { ouvrirCompteS3, fermerCompteS3, STAGING } from "./porte-s3.mjs";
import { masquerTout } from "./masquer.mjs";

const args = process.argv.slice(2);
const konto = args.find((a) => !a.startsWith("--")) || "";
const sortie = (() => { const i = args.indexOf("--sortie"); return i >= 0 ? args[i + 1] : null; })();
if (!/^p-rolle-(statistiker|projektmanager)$/.test(konto)) { console.error("usage : node scripts/s3/rentab.mjs <p-rolle-statistiker|p-rolle-projektmanager>"); process.exit(2); }

const cleDe = (u) => { const v = u.searchParams.get("key"); return v ? (v.startsWith("eq.") ? v.slice(3) : v) : null; };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const lectures = [];
const abandons = [];

try {
  const c = await ouvrirCompteS3(browser, konto, { melde: (n) => abandons.push({ methode: n.methode, host: n.host, chemin: n.pfad, grund: n.grund }) });
  const { page, context } = c;
  context.on("response", async (res) => {
    let u; try { u = new URL(res.url()); } catch { return; }
    if (!/\.supabase\.co$/.test(u.hostname) || u.pathname !== "/rest/v1/app_state" || res.request().method() !== "GET") return;
    const b = await res.json().catch(() => null);
    lectures.push({ cle: cleDe(u), statut: res.status(), lignes: Array.isArray(b) ? b.length : -1 });
  });

  await page.goto(new URL("/rentab", STAGING).toString(), { waitUntil: "domcontentloaded", timeout: 90000 });
  let vu = null;
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(10000);
    vu = await page.evaluate(() => {
      const maison = !!document.querySelector(".side, nav.side, aside.side");
      const ohneLohn = document.querySelector('[data-testid="renta-ohne-lohn"]');
      const ausAgregat = document.querySelector('[data-testid="renta-aus-agregat"]');
      // La ligne « Summe » : on lit ses cellules par leur data-lbl, pas par
      // leur position (une colonne ajoutée déplacerait un index).
      const cellules = (tr) => Object.fromEntries([...tr.querySelectorAll("td")]
        .map((td) => [td.getAttribute("data-lbl") || "", (td.innerText || "").trim()]));
      const trs = [...document.querySelectorAll("tr")];
      const summe = trs.find((tr) => /summe|gesamt/i.test((tr.innerText || "").slice(0, 40)));
      const premiere = trs.find((tr) => tr.querySelector('td[data-lbl="Lohn"]'));
      return {
        maison, chemin: location.pathname,
        bandeau_ohne_lohn: ohneLohn ? (ohneLohn.innerText || "").replace(/\s+/g, " ").trim() : null,
        bandeau_aus_agregat: ausAgregat ? (ausAgregat.innerText || "").replace(/\s+/g, " ").trim() : null,
        ligne_summe: summe ? cellules(summe) : null,
        summe_texte: summe ? (summe.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) : null,
        premiere_ligne: premiere ? cellules(premiere) : null,
        lignes_de_tableau: trs.length,
      };
    });
    if (vu.maison && (vu.ligne_summe || vu.bandeau_ohne_lohn || vu.bandeau_aus_agregat)) break;
  }

  const lohnSumme = vu && vu.ligne_summe ? (vu.ligne_summe.Lohn ?? vu.ligne_summe.Lohn_ ?? null) : null;
  const verdict = !vu || !vu.maison ? "INDECIS_MAISON_NON_POSEE"
    : vu.bandeau_aus_agregat ? "PASS_AGREGAT — les coûts du travail viennent du dépôt d'un profil habilité, l'écran le dit et date sa photo"
      : vu.bandeau_ohne_lohn ? "PASS_INCONNU — aucun dépôt pour la période : l'écran affiche « ? » et dit qu'il ne sait pas, au lieu d'un zéro"
        : /^0[,.]00/.test(String(lohnSumme || "")) ? "FAILED_ZERO_MUET — la colonne Lohn vaut 0,00 € sans aucun des deux bandeaux : un refus de lire se fait passer pour un montant nul (régression du 13.09.2026)"
          : "A_LIRE — ni bandeau ni zéro : voir ligne_summe ci-dessous";

  const resultat = masquerTout({
    schema: "sim5-s3-rentab-v1", ligne: "S3", konto, niveau_preuve: "BROWSER_STAGING", staging: STAGING,
    releve_le: new Date().toISOString(), verdict, ecran: vu,
    lohn_summe_affiche: lohnSumme,
    lectures_app_state: lectures.filter((l) => /lohn|personal|finanz/.test(String(l.cle))),
    abandons_de_la_garde_reseau: abandons,
    soll: "DROITS-ATTENDUS.md § 1.2 — un zéro, une liste vide, une source non lue et un inconnu sont quatre choses différentes ; la colonne Lohn d'un profil sans barèmes doit dire « ? » ou venir d'un dépôt daté, jamais afficher 0,00 € en silence.",
  });
  console.log(JSON.stringify({ konto, verdict, lohn_summe_affiche: lohnSumme, bandeaux: { aus_agregat: vu && vu.bandeau_aus_agregat, ohne_lohn: vu && vu.bandeau_ohne_lohn } }, null, 1));
  if (sortie) { mkdirSync(dirname(sortie), { recursive: true }); writeFileSync(sortie, JSON.stringify(resultat, null, 1), "utf8"); console.log(`écrit : ${sortie}`); }
  await fermerCompteS3(c);
} finally { await browser.close().catch(() => {}); }
