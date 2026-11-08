// ============================================================
//  T15 (25.10) · LA MESURE DE L'OBJET DE M0x, ciblée.
//
//  mesure-droits.mjs (S3) donne la preuve « porte » (menu + écrans interdits)
//  mais son plan des 12 écrans « miennes » favorise l'ordre de DISPO_ALLOW et
//  n'atteint pas toujours l'écran qui porte l'OBJET du salarié (ex. « stamm »
//  pour les profils d'administration, loin dans leur liste). Cet outil
//  rouvre le MÊME compte (état déjà écrit par mesure-droits.mjs si cette
//  session l'a déjà ouvert : aucune reconnexion), va DIRECTEMENT sur les
//  vues nommées, et relève le texte ENTIER de l'écran (pas tronqué à 2200
//  caractères) pour y chercher les cinq noms de la fixture
//  (03-FIXTURE-5-MA.json) — « objet de CE salarié retrouvé », DROITS-
//  ATTENDUS.md § 4.1.
//
//  Usage : node scripts/t15/objet-salarie.mjs <role> --vues v1,v2 --ligne Sx
//          [--sortie f.json]
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";
import { adresseBauen } from "../../../../../../src/lib/navigation/adresse.js";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../sim5/comptes.mjs";
import { ouvrirCompteS3, fermerCompteS3, STAGING } from "../s3/porte-s3.mjs";
import { masquerTout } from "../s3/masquer.mjs";

export const NOMS_FIXTURE = Object.freeze({
  M01: "Alice Muster", M02: "Benoit Muster", M03: "Cem Muster", M04: "Daria Muster", M05: "Elena Beispiel",
});

const args = process.argv.slice(2);
const valeur = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const role = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--vues" && args[args.indexOf(a) - 1] !== "--ligne" && args[args.indexOf(a) - 1] !== "--sortie") || "";
const vues = (valeur("vues") || "").split(",").map((s) => s.trim()).filter(Boolean);
const ligne = valeur("ligne", "S1");
const sortie = valeur("sortie", `evidence/T15-objet/${role}.json`);

if (!role || vues.length === 0) {
  console.error("usage : node scripts/t15/objet-salarie.mjs <role> --vues v1,v2 --ligne Sx [--sortie f.json]");
  process.exit(2);
}

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const T0 = new Date();
try {
  const c = await ouvrirCompteS3(browser, `p-rolle-${role}`, { ligne });
  const { page } = c;
  const resultats = [];
  for (const vue of vues) {
    let pfad; try { pfad = adresseBauen({ view: vue }); } catch { pfad = null; }
    const a = pfad ? await ankommen(page, STAGING, pfad, { timeoutMs: 60000 }).catch((e) => ({ ok: false, grund: String(e && e.message || e) })) : { ok: false, grund: "vue non adressable" };
    await page.waitForTimeout(8000);
    const lu = await page.evaluate(() => {
      const build = [...document.scripts].map((s) => s.src).find((s) => /\/assets\/index-[^/]+\.js/.test(s));
      const m = build && build.match(/index-([^./]+)\.js/);
      return {
        chemin: location.pathname,
        maison: !!document.querySelector(".side, nav.side, aside.side"),
        texte: (document.body.innerText || "").replace(/\s+/g, " ").trim(),
        build: m ? m[1] : null,
      };
    });
    const presents = Object.entries(NOMS_FIXTURE).filter(([, nom]) => lu.texte.includes(nom)).map(([id, nom]) => ({ id, nom }));
    resultats.push({
      vue, pfad_demande: pfad, arrivee: a, chemin_obtenu: lu.chemin, maison: lu.maison, build: lu.build,
      longueur_texte: lu.texte.length, salaries_trouves: presents,
      extrait: lu.texte.slice(0, 6000),
    });
    mkdirSync(dirname(sortie), { recursive: true });
    writeFileSync(sortie, JSON.stringify(masquerTout({ schema: "t15-objet-salarie-v1", role, konto: `p-rolle-${role}`, ligne, t0_berlin: T0.toISOString(), staging: STAGING, resultats }), null, 1), "utf8");
  }
  await fermerCompteS3(c);
  console.log(`écrit : ${sortie}`);
  console.log(JSON.stringify(resultats.map((r) => ({ vue: r.vue, build: r.build, salaries: r.salaries_trouves.map((s) => s.id) })), null, 1));
} finally {
  await browser.close().catch(() => {});
}
