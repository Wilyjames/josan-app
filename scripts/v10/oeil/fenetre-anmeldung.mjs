// ============================================================
//  V10 · LA FENÊTRE DU GESTE UNIQUE. Ouvre une vraie fenêtre Chrome sur
//  josan-cockpit.de avec le PROFIL PROPRE de la V10 (jamais celui de la
//  campagne v6, jamais celui de tous les jours). Wilfrid s'y connecte
//  UNE fois, ferme la fenêtre, et la session persiste dans le profil :
//  les sondes SCHIRM et la matrice de l'Œil des écrans authentifiés
//  tournent ensuite avec --profil, sans jamais toucher un mot de passe.
//
//  Le système n'entre JAMAIS d'identifiants : c'est la doctrine, et
//  c'est pourquoi cette fenêtre existe.
//
//  Usage : node scripts/v10/oeil/fenetre-anmeldung.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad, sitzungImSpeicher, speicherSchluessel } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// Nom unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre. Le jeton part aussi si le script meurt mal.
const MOI_CHROME = `anmeldung-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// USERPROFILE, jamais AppData : une session nee ici doit etre VISIBLE
// du moteur reel — la virtualisation MSIX (27.08) envoyait le profil
// d'une fenetre lancee depuis l'app Claude dans un monde parallele.
const PROFIL = join(homedir(), "JosanV10", "profil");
mkdirSync(PROFIL, { recursive: true });

console.log("FENÊTRE V10 : connecte-toi une fois, puis ferme la fenêtre.");
console.log("Profil : " + PROFIL);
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
  executablePath: chromePfad(), headless: false, userDataDir: PROFIL,
  defaultViewport: null, args: ["--no-first-run", "--window-size=1280,900"],
});
const [page] = await nav.pages();
await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });

// ============================================================
//  n°364 · LA FENÊTRE VÉRIFIE SON PROPRE RÉSULTAT.
//
//  Elle annonçait « la session vit dans le profil V10 » à toute
//  fermeture, connexion faite ou non — et sortait 0. Le tick du 27.08 a
//  payé le prix : la campagne entière attendait un geste dont personne
//  ne savait dire s'il avait eu lieu. On relève donc la session pendant
//  que la fenêtre vit (elle ne peut plus se lire une fois fermée), et la
//  dernière lecture connue devient le verdict, avec son code de sortie.
// ============================================================
let derniereLecture = false;
const battement = setInterval(async () => {
  try { derniereLecture = sitzungImSpeicher(await speicherSchluessel(page)); }
  catch { /* page en cours de navigation ou déjà fermée */ }
}, 2000);

nav.on("disconnected", () => {
  clearInterval(battement);
  if (derniereLecture) {
    console.log("VERT · session née : le profil V10 porte un jeton, les sondes « sitzung » peuvent tourner.");
    process.exit(0);
  }
  console.log("ROUGE · AUCUNE session dans le profil V10 : la fenêtre a été fermée sans connexion aboutie.");
  console.log("        Le profil existe mais ne vaut rien pour le moteur — relance cette même commande.");
  process.exit(1);
});
