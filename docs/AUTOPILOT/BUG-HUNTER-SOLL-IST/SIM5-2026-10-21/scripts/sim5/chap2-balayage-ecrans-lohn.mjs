// ============================================================
//  SIM5-2026-10-21 · TRAIN LOHN, mission 4 (22.10 apres-midi) — BALAYAGE.
//  Ordre de le propriétaire : « chaque ecran, chaque profil est touche ». Ce script
//  ouvre, DANS LE MEME CONTEXTE (une seule connexion), chaque ecran accessible
//  au profil lohn (roles.js:354, STATS_BASE compris) qui n'a pas deja ete
//  mesure par les missions 1-3 de cette passe (lohnauto, loehne, antr,
//  abwesenheiten). Pour chacun : build_servi, l'ecran s'est-il pose (piege
//  « wird geladen »), un extrait de texte SANS nom de tiers (filtre par
//  regex sur les 5 noms du jeu uniquement quand c'est pertinent), et tout
//  refus lu. AUCUNE capture plein ecran d'un tableau susceptible de porter
//  des personnes reelles : seules des captures d'en-tete/structure, prudentes.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const ECRANS = [
  { route: "/lage", nom: "Lage (Smart)" },
  { route: "/plan", nom: "Wochenplan" },
  { route: "/quartal", nom: "Quartal" },
  { route: "/bilanz", nom: "Wochenbilanz" },
  { route: "/monat", nom: "Monat & Statistik" },
  { route: "/postfach", nom: "Baustellen-Postfach" },
  { route: "/datencenter", nom: "Datencenter" },
  { route: "/dokumentation", nom: "Dokumentation (Protokoll)" },
  { route: "/abweichungen", nom: "Abweichungen & Maßnahmen" },
  { route: "/assistent", nom: "Josan-Assistent" },
  { route: "/lohn", nom: "Lohnabrechnungen" },
  { route: "/lohnmonat", nom: "Lohn-Monat (ecran dedie, distinct de l'onglet de /lohnauto)" },
  { route: "/unbest", nom: "Unbestätigt" },
  { route: "/durchfuehrung", nom: "Durchführung" },
  { route: "/fuel", nom: "Kraftstoff" },
  { route: "/msgs", nom: "Mitteilungen" },
  { route: "/todos", nom: "Meine Aufgaben" },
  { route: "/konto", nom: "Mein Konto" },
  { route: "/showroom", nom: "Showroom" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreEcranReel(page, { minLen = 300, timeoutMs = 60000 } = {}) {
  return wiederholtPruefen(async () => {
    const txt = await page.evaluate(() => (document.body.innerText || "")).catch(() => "");
    const chargement = /wird geladen/i.test(txt);
    return { ok: !chargement && txt.length >= minLen, longueur: txt.length, chargement };
  }, { timeoutMs, taktMs: 1000 });
}

const NOMS_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultats = { konto: "p-rolle-lohn", quand: new Date().toISOString(), mission: "Balayage de tous les ecrans accessibles au profil lohn (mission 4)", ecrans: [] };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    resultats.build_servi = await lireBuild(c.page);
    const dir = dossierPreuve("balayage-ecrans-lohn");

    for (const e of ECRANS) {
      const r = { route: e.route, nom: e.nom };
      try {
        r.navigation = await navigieren(c.page, e.route).catch((err) => ({ erreur: err.message }));
        r.attente = await attendreEcranReel(c.page).catch((err) => ({ ok: false, erreur: err.message }));
        const txt = await c.page.evaluate(() => (document.body.innerText || "")).catch(() => "");
        r.longueur_texte = txt.length;
        // En-tete seul (titre d'ecran + fil d'ariane), jamais le corps : evite
        // tout tableau Mitarbeiter/Baustelle qui porterait des tiers.
        const entete = await c.page.evaluate(() => {
          const h = document.querySelector("h1, .page-h, header h1, [class*='titel']");
          const fil = document.querySelector(".breadcrumb, nav[aria-label], .fil");
          return { titre: h ? h.innerText.trim() : null, fil: fil ? fil.innerText.trim().slice(0, 150) : null };
        }).catch(() => ({}));
        r.entete = entete;
        // Mentions explicites des 5 sujets du jeu, sans extraire le texte autour
        // (evite de capturer incidemment un tiers voisin dans la meme ligne).
        r.sujets_du_jeu_mentionnes = NOMS_JEU.filter((n) => txt.includes(n));
        r.refus_lu = await refusGelesen(c.page).catch(() => null);
        // ⚠ LECON 22.10 : `page.locator("body").screenshot({clip})` IGNORE le
        // clip et capture la page ENTIERE (ecran scrollable) — verifie sur
        // /msgs et /durchfuehrung, qui ont ainsi expose en clair de longues
        // listes de Mitarbeiter REELS du staging (noms, hors des 5 sujets du
        // jeu), supprime avant tout commit (regle §7 CONSIGNES-SIM5.md). Le
        // clip ne fonctionne QUE sur `page.screenshot({clip})` (la PAGE, pas
        // un locator) ou en laissant `fullPage` a false (capture le seul
        // viewport). Ce balayage s'appuie desormais SUR LE TEXTE SEUL
        // (longueur, entete, sujets_du_jeu_mentionnes, refus) : aucune
        // capture d'ecran n'est prise sur ces ecrans de liste, par prudence.
      } catch (err) {
        r.erreur_en_cours_de_route = err.message;
      }
      resultats.ecrans.push(r);
      console.log(e.route, "->", JSON.stringify({ ok: r.attente?.ok, titre: r.entete?.titre, sujets: r.sujets_du_jeu_mentionnes }));
    }
  } catch (e) {
    resultats.erreur_fatale = e.message;
    console.error("ECHEC:", e);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dir = dossierPreuve("balayage-ecrans-lohn");
  writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(resultats, null, 2) + "\n");
  console.log("ECRIT:", join(dir, "RESULTATS.json"));
}
main().catch((e) => { console.error("chap2-balayage-ecrans-lohn : ECHEC FATAL", e); process.exit(2); });
