// ============================================================
//  OEIL · K-0071 / n396 (28.08) — L'APP ATTEINT-ELLE JAMAIS LE SILENCE
//  RESEAU QUE `networkidle2` EXIGE, ET A QUEL PRIX ?
//
//  La sonde `lohn-wortlaut35-psa-code` naviguait en
//  `waitUntil: "networkidle2"` : 500 ms a deux connexions ou moins,
//  plafond DUR de 30 s, aucune reprise. Elle rendait ROUGE deux laufs
//  sur quatre en production, 0/1 assertion, sur un « Navigation timeout
//  of 30000 ms exceeded » etranger au Wortlaut 35 qu'elle juge.
//
//  On MESURE avant d'affirmer, au lieu de deviner : combien coute
//  `domcontentloaded`, combien coute `networkidle2`, et pourquoi. Le
//  journal des connexions en vol, seconde par seconde, donne la raison :
//  le demarrage tire une RAFALE d'une trentaine de lectures
//  `/rest/v1/app_state` (une requete par clef) et le filet des 15 s pose
//  par n342 la REJOUE sans fin. `networkidle2` ne demande donc pas « la
//  page est-elle chargee » : il demande a viser un creux ENTRE deux
//  battements de coeur de l'app.
//
//  Mesure du 28.08, trois passages, couloir R01, production :
//    domcontentloaded  0,9 / 0,9 / 3,8 s
//    networkidle2     11,4 / 18,2 / 21,2 s
//  A six mesureurs en parallele (Wortlaut 187), 21 s franchit 30 s.
//
//  Rejouable tel quel :
//    node scripts/v10/oeil/k71-netzruhe-diagnose.mjs
//  Rapport : docs/AUTOPILOT/V10/K0071-NETZRUHE-DIAGNOSE.json
// ============================================================
import puppeteer from "puppeteer-core";
import { writeFileSync } from "node:fs";
import { chromePfad } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// Nom unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre. Le jeton part aussi si le script meurt mal.
const MOI_CHROME = `netzruhe-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const BASE = "https://josan-cockpit.de";
const PROFIL = process.env.JOSAN_V10_PROFIL || "C:/Users/wilfr/JosanV10/couloirs/profil-R01";
const rap = { profil: PROFIL, base: BASE, laeufe: [] };

// L'ECLUSE DU NAVIGATEUR (29.08, decision de Wilfrid) : un seul Chrome vit
// a la fois. La machine a 7,2 Go et six mesureurs n'y tiennent pas ; le
// worker qui manque de memoire renonce a l'ecran et lit du code a la place.
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});
const [page] = await nav.pages();

for (let i = 1; i <= 3; i++) {
  const enVol = new Map();
  const journal = [];
  page.on("request", (r) => enVol.set(r, r.url()));
  page.on("requestfinished", (r) => enVol.delete(r));
  page.on("requestfailed", (r) => enVol.delete(r));

  const t0 = Date.now();
  let dcl = null, idle = null, echec = null;
  try {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    dcl = Date.now() - t0;
  } catch (e) { echec = "domcontentloaded: " + String(e).slice(0, 120); }

  // Combien de connexions restent ouvertes, seconde par seconde, 45 s durant.
  for (let s = 1; s <= 45; s++) {
    await new Promise((r) => setTimeout(r, 1000));
    const urls = [...enVol.values()].map((u) => u.replace(/^https?:\/\/[^/]+/, "").slice(0, 70));
    journal.push({ s, enVol: urls.length, urls: urls.slice(0, 4) });
  }

  // Et la question directe : `networkidle2` se pose-t-il, avec 60 s de marge ?
  const t1 = Date.now();
  try {
    await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 5000 }).catch(() => {});
    await page.goto(BASE + "/", { waitUntil: "networkidle2", timeout: 60000 });
    idle = Date.now() - t1;
  } catch (e) { idle = null; echec = (echec ? echec + " | " : "") + "networkidle2(60s): " + String(e).slice(0, 120); }

  rap.laeufe.push({ lauf: i, ms_domcontentloaded: dcl, ms_networkidle2_marge60s: idle, echec, journal_connexions: journal });
  console.log(`lauf ${i}: dcl=${dcl}ms  networkidle2(60s)=${idle === null ? "JAMAIS" : idle + "ms"}  ${echec || ""}`);
  const pics = journal.filter((j) => j.enVol > 2);
  console.log(`   secondes ou > 2 connexions restaient en vol : ${pics.length}/45  ${JSON.stringify(pics.slice(0, 6))}`);
  page.removeAllListeners("request"); page.removeAllListeners("requestfinished"); page.removeAllListeners("requestfailed");
}

await nav.close();
writeFileSync("docs/AUTOPILOT/V10/K0071-NETZRUHE-DIAGNOSE.json", JSON.stringify(rap, null, 1));
console.log("rapport: docs/AUTOPILOT/V10/K0071-NETZRUHE-DIAGNOSE.json");
