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
//  production, LIT L'ECRAN POSE et, comme temoin, le localStorage, puis
//  ferme. Aucune ecriture, aucune interception, aucun risque pour une
//  session vivante d'un autre tick.
//
//  03.09.2026 — CE QUE CE DIAGNOSTIC A APPRIS DE LA NUIT DES AGENTS :
//   · l'ECRAN tranche, le disque temoigne (n°379). Le jet precedent
//     lisait `input[type=password]` pour dire « sur le formulaire » : les
//     PIN Mitarbeiter et Disposition (src/legacy/App.jsx l.1212, l.1223)
//     en portent un SANS que la session AuthGate soit morte, et l'ecran
//     « Profil wählen » n'en porte AUCUN alors que la session vit. Le
//     diagnostic disait donc « session morte » sur deux ecrans qui
//     prouvent le contraire — l'erreur exacte qui coute un tick.
//     `schirmLesen`/`schirmDeutung` nomment ces etats pour toute la
//     maison ; le befund du disque reste imprime, comme temoin.
//   · un profil se donne en chemin ABSOLU (K-0997), y compris par
//     JOSAN_V10_PROFIL.
//   · l'ecluse du navigateur (29.08) : ce script ouvre Chrome, il la
//     prend comme les autres — sans quoi le diagnostic de la RAM
//     AGGRAVE lui-meme la RAM qu'il mesure.
//
//  Usage : node scripts/v10/oeil/sitzung-diagnose.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { join, isAbsolute, resolve } from "node:path";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, profilPfad, sitzungBefund, speicherSchluessel, warten, schirmLesen, schirmDeutung, schirmUrteil } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// Nom unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre. Le jeton part aussi si le script meurt mal.
const MOI_CHROME = `diagnose-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const dit = (k, v) => console.log(k + " :: " + JSON.stringify(v));

async function verifie(nom, profil) {
  console.log(`--- ${nom} (${profil}) ---`);
  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: false, userDataDir: profil,
    defaultViewport: null, args: ["--no-first-run", "--window-size=1280,900"],
  });
  try {
    const [page] = await nav.pages();
    await page.goto("https://josan-cockpit.de/", { waitUntil: "networkidle2", timeout: 60000 });
    await warten(2500);
    const cles = await speicherSchluessel(page);
    const befund = sitzungBefund(cles);
    const zustand = schirmDeutung(await schirmLesen(page));
    const urteil = schirmUrteil(zustand);
    dit("nb_cles_localStorage", cles.length);
    dit("sitzung_befund_disque", befund);
    dit("schirm_zustand", zustand);
    dit("schirm_urteil", urteil);
    // n°379 : le jeton du disque SURVIT a la session. Quand les deux se
    // contredisent, c'est l'ecran qui a raison — et la contradiction se
    // dit, elle ne se tait pas.
    if (befund.lebt !== urteil.lebt)
      dit("desaccord_disque_vs_ecran", `le disque dit « ${befund.lebt ? "vivante" : "morte"} », l'ecran « ${zustand} » — l'ecran tranche (n°379)`);
    return { lebt: urteil.lebt, gesetzt: urteil.gesetzt, befund, zustand };
  } finally {
    await nav.close();
  }
}

/** K-0997 : deux ecritures d'un meme dossier ne sont pas deux dossiers.
 *  `JOSAN_V10_PROFIL` arrive tantot avec des `/`, tantot des `\`, tantot
 *  une barre finale : la comparaison brute `couloir !== maitre` ouvrait
 *  alors DEUX fois le meme profil et annoncait un « COULOIR » qui
 *  n'existait pas. Windows ignore la casse des chemins. */
const memeDossier = (a, b) => {
  const n = (p) => resolve(p).replace(/[\\/]+$/, "").toLowerCase();
  return n(a) === n(b);
};

async function main() {
  const maitre = join(homedir(), "JosanV10", "profil");
  const couloir = profilPfad();
  // K-0997 — un chemin relatif fabriquerait un profil VIDE a la racine du
  // depot (R08/, UserswilfrJosanV10profil/) et ce diagnostic conclurait
  // « session morte » sur un dossier qu'il vient lui-meme de creer.
  if (!isAbsolute(couloir)) {
    dit("refus", `JOSAN_V10_PROFIL doit etre un chemin ABSOLU (K-0997), recu « ${couloir} » — les couloirs vivent sous ${join(homedir(), "JosanV10", "couloirs")}.`);
    process.exit(2);
  }

  // L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire) : un seul Chrome
  // vit a la fois. Ce script en ouvre un — parfois deux, maitre puis
  // couloir. Il attend son tour comme les autres, et s'il ne l'obtient
  // pas il le DIT au lieu de mesurer une machine qu'il sature lui-meme.
  {
    const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
    if (!j.genommen) {
      dit("refus", "PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
        + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
        + ", et 20 min d'attente n'ont pas suffi. Rien n'est diagnostique plutot qu'un diagnostic faux.");
      process.exit(2);
    }
  }

  const rMaitre = await verifie("MAITRE", maitre);
  let rCouloir = rMaitre;
  const aUnCouloir = !memeDossier(couloir, maitre);
  if (aUnCouloir) rCouloir = await verifie("COULOIR", couloir);

  console.log("--- VERDICT ---");
  if (!rMaitre.gesetzt) {
    dit("diagnostic", `L'ECRAN DU MAITRE N'A PAS FINI DE SE POSER (« ${rMaitre.zustand} ») — ni session morte ni session vivante n'est prouvee ici. Rejouer avant de conclure quoi que ce soit sur la RAM.`);
  } else if (!rMaitre.lebt) {
    dit("diagnostic", "SESSION MORTE AU MAITRE — aucune sonde authentifiee ne passera nulle part tant que le propriétaire ne s'est pas reconnecte (node scripts/v10/oeil/fenetre-anmeldung.mjs). Ce n'est PAS un probleme de RAM/chrome.exe : inutile de re-tenter avant reconnexion.");
  } else if (aUnCouloir && !rCouloir.lebt) {
    dit("diagnostic", "Le MAITRE porte une session vivante mais le COULOIR non — re-derive-le (node scripts/v10/oeil/profil-couloir.mjs <nom>) avant de blamer la machine.");
  } else {
    // Le mot ne se dit plus « des DEUX cotes » quand il n'y a qu'un cote :
    // sans JOSAN_V10_PROFIL, le couloir EST le maitre, et annoncer deux
    // preuves la ou une seule a ete faite est la meme faute que le n°368.
    dit("diagnostic", aUnCouloir
      ? "Session vivante des DEUX cotes (maitre ET couloir) — un echec de lancement de navigateur est donc bien un probleme de machine (RAM libre / nombre de chrome.exe), pas de session."
      : "Session vivante au MAITRE, et aucun couloir n'est configure (JOSAN_V10_PROFIL absent) — un echec de lancement est donc un probleme de machine (RAM libre / nombre de chrome.exe), pas de session.");
  }
}
main().catch((e) => { console.error("ERREUR :: " + (e && e.stack || e)); process.exit(1); });
