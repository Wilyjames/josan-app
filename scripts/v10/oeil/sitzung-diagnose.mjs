// ============================================================
//  V10 · DIAGNOSTIC DE SESSION, SANS RISQUE — LECTURE SEULE.
//
//  Avant de rejouer une sonde authentifiee qui a echoue, cette question
//  se pose : est-ce la MACHINE (RAM, chrome.exe concurrents) ou la
//  SESSION (le profil n'a plus de jeton) qui bloque ? Se tromper coute
//  un tick entier (R01/K-0126, quatre tentatives attribuees a la RAM
//  avant que ce script ne prouve que c'etait la session).
//
//  CE SCRIPT NE FAIT RIEN D'AUTRE QUE LIRE : ouvre le profil MAITRE et,
//  s'il differe, le COULOIR courant (JOSAN_V10_PROFIL), navigue vers la
//  production, lit le localStorage, ferme. Aucune ecriture, aucune
//  interception, aucun risque pour une session vivante d'un autre tick.
//
//  Usage : node scripts/v10/oeil/sitzung-diagnose.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad, profilPfad, sitzungBefund, speicherSchluessel, warten } from "../gemeinsam.mjs";

const dit = (k, v) => console.log(k + " :: " + JSON.stringify(v));

async function verifie(nom, profil) {
  console.log(`--- ${nom} (${profil}) ---`);
  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: false, userDataDir: profil,
    defaultViewport: null, args: ["--no-first-run", "--window-size=1280,900"],
  });
  try {
    const [page] = await nav.pages();
    await page.goto("https://josan-cockpit.de/", { waitUntil: "networkidle2" });
    await warten(2500);
    const cles = await speicherSchluessel(page);
    const befund = sitzungBefund(cles);
    const surFormulaire = await page.evaluate(() => !!document.querySelector("input[type=password]"));
    dit("nb_cles_localStorage", cles.length);
    dit("sitzung_befund", befund);
    dit("sur_formulaire_connexion", surFormulaire);
    return { lebt: befund.lebt && !surFormulaire, befund, surFormulaire };
  } finally {
    await nav.close();
  }
}

async function main() {
  const maitre = join(homedir(), "JosanV10", "profil");
  const couloir = profilPfad();
  const rMaitre = await verifie("MAITRE", maitre);
  let rCouloir = rMaitre;
  if (couloir !== maitre) rCouloir = await verifie("COULOIR", couloir);

  console.log("--- VERDICT ---");
  if (!rMaitre.lebt) {
    dit("diagnostic", "SESSION MORTE AU MAITRE — aucune sonde authentifiee ne passera nulle part tant que Wilfrid ne s'est pas reconnecte (node scripts/v10/oeil/fenetre-anmeldung.mjs). Ce n'est PAS un probleme de RAM/chrome.exe : inutile de re-tenter avant reconnexion.");
  } else if (couloir !== maitre && !rCouloir.lebt) {
    dit("diagnostic", "Le MAITRE porte une session vivante mais le COULOIR non — re-derive-le (node scripts/v10/oeil/profil-couloir.mjs <nom>) avant de blamer la machine.");
  } else {
    dit("diagnostic", "Session vivante des DEUX cotes — un echec de lancement de navigateur est donc bien un probleme de machine (RAM libre / nombre de chrome.exe), pas de session.");
  }
}
main().catch((e) => { console.error("ERREUR :: " + (e && e.stack || e)); process.exit(1); });
