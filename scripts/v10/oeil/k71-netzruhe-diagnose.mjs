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
//  CE QUE LA MESURE A CHANGE, RELU LE 02.09.2026 : la conclusion tient et
//  elle se propage. La sonde voisine k0084-dunkel-est-un-double.mjs chargeait
//  encore en `networkidle2` a 45 s — exactement le plafond que ce diagnostic
//  a montre franchissable ; elle charge desormais en `domcontentloaded` et
//  vise une accalmie BORNEE, en comptant elle-meme les connexions en vol.
//  La regle qui en sort, et qui vaut pour toute sonde neuve : on ne demande
//  jamais a une page qui bat toutes les 15 s d'etre silencieuse, on lui
//  demande d'etre calme PENDANT un temps nomme, avec un budget qu'on rend.
//
//  Rejouable tel quel :
//    node scripts/v10/oeil/k71-netzruhe-diagnose.mjs
//  Rapport : docs/AUTOPILOT/V10/K0071-NETZRUHE-DIAGNOSE.json
//  Duree : trois laufs de ~45 s de journal plus deux navigations chacun —
//  compter 4 a 6 minutes. Ce n'est pas une sonde de volee.
// ============================================================
import puppeteer from "puppeteer-core";
import { writeFileSync, mkdirSync } from "node:fs";
import { isAbsolute, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { chromePfad, profilPfad } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// Nom unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre. Le jeton part aussi si le script meurt mal.
const MOI_CHROME = `netzruhe-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const BASE = "https://josan-cockpit.de";

// 02.09 — DEUX FAUTES DANS UNE SEULE LIGNE, corrigees ici.
//  ① le couloir etait ecrit en dur (« C:/Users/wilfr/… ») alors que
//     gemeinsam.mjs porte deja `profilPfad()` : tout outil navigateur passe
//     par la, jamais par un chemin de poste, pour qu'un mesureur ne marche
//     pas sur le navigateur d'un autre ;
//  ② K-0997 : un profil Chrome se donne TOUJOURS en chemin ABSOLU. Un
//     JOSAN_V10_PROFIL relatif a fabrique `R08/` et `UserswilfrJosanV10profil/`
//     a la racine du depot. On refuse le relatif au lieu de creer un dossier
//     fantome : une mesure qui ne peut pas etre juste ne se joue pas.
const PROFIL = profilPfad();
if (!isAbsolute(PROFIL)) {
  throw new Error(`K-0997 : JOSAN_V10_PROFIL doit etre ABSOLU, recu « ${PROFIL} ». `
    + "Un chemin relatif fabrique un dossier de profil a la racine du depot. "
    + "Attendu : un couloir sous ~/JosanV10/couloirs.");
}
const RAPPORT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..",
  "docs", "AUTOPILOT", "V10", "K0071-NETZRUHE-DIAGNOSE.json");
mkdirSync(dirname(RAPPORT), { recursive: true });
const rap = { joue_le: new Date().toISOString(), profil: PROFIL, base: BASE, laeufe: [] };

// L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire) : un seul Chrome vit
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
// 02.09 — le navigateur ne se fermait et le jeton d'ecluse ne se rendait que
// sur le chemin heureux : un lauf qui jetait laissait Chrome vivant et
// affamait les cinq autres mesureurs pendant tout le plafond de detention.
// Et le rapport se perdait avec lui — or ce qui a ete mesure s'ecrit, meme
// quand la suite tombe.
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});
try {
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
    // Ce `catch` vide est VOULU et se nomme : on vide une navigation deja en
    // vol avant de reposer la question. Qu'elle n'aboutisse pas est un
    // resultat neutre — le verdict se lit sur le `goto` qui suit, jamais ici.
    await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 5000 })
      .catch(() => { /* rien a vider : la page etait deja immobile */ });
    await page.goto(BASE + "/", { waitUntil: "networkidle2", timeout: 60000 });
    idle = Date.now() - t1;
  } catch (e) { idle = null; echec = (echec ? echec + " | " : "") + "networkidle2(60s): " + String(e).slice(0, 120); }

  rap.laeufe.push({ lauf: i, ms_domcontentloaded: dcl, ms_networkidle2_marge60s: idle, echec, journal_connexions: journal });
  console.log(`lauf ${i}: dcl=${dcl}ms  networkidle2(60s)=${idle === null ? "JAMAIS" : idle + "ms"}  ${echec || ""}`);
  const pics = journal.filter((j) => j.enVol > 2);
  console.log(`   secondes ou > 2 connexions restaient en vol : ${pics.length}/45  ${JSON.stringify(pics.slice(0, 6))}`);
  page.removeAllListeners("request"); page.removeAllListeners("requestfinished"); page.removeAllListeners("requestfailed");
}
} finally {
  await nav.close().catch(() => { /* deja tombe */ });
  try { gib("CHROME", MOI_CHROME); } catch { /* rendu par le handler de sortie */ }
  // Chemin ABSOLU : le rapport partait dans le repertoire courant, donc
  // ailleurs des que le script n'etait pas lance depuis la racine.
  writeFileSync(RAPPORT, JSON.stringify(rap, null, 1));
}
console.log("rapport: docs/AUTOPILOT/V10/K0071-NETZRUHE-DIAGNOSE.json");
