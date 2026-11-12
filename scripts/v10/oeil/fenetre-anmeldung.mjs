// ============================================================
//  V10 · LA FENÊTRE DU GESTE UNIQUE. Ouvre une vraie fenêtre Chrome sur
//  josan-cockpit.de avec le PROFIL PROPRE de la V10 (jamais celui de la
//  campagne v6, jamais celui de tous les jours). le propriétaire s'y connecte
//  UNE fois, ferme la fenêtre, et la session persiste dans le profil :
//  les sondes SCHIRM et la matrice de l'Œil des écrans authentifiés
//  tournent ensuite avec --profil, sans jamais toucher un mot de passe.
//
//  Le système n'entre JAMAIS d'identifiants : c'est la doctrine, et
//  c'est pourquoi cette fenêtre existe.
//
//  Le profil ouvert est celui de `profilPfad()` (gemeinsam.mjs) : le
//  couloir JOSAN_V10_PROFIL s'il est donne, sinon le profil maitre.
//
//  Usage : node scripts/v10/oeil/fenetre-anmeldung.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { isAbsolute, join } from "node:path";
import { homedir } from "node:os";
import { mkdirSync } from "node:fs";
import { chromePfad, profilPfad, sitzungImSpeicher, speicherSchluessel } from "../gemeinsam.mjs";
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
//
// 03.09.2026 — le chemin etait RECOPIE ici (`join(homedir(),"JosanV10",
// "profil")`) alors que gemeinsam.mjs le porte deja : la copie ignorait
// JOSAN_V10_PROFIL, donc un mesureur a qui le superviseur donne SON
// couloir ouvrait quand meme le profil MAITRE — deux navigateurs sur le
// meme profil, exactement ce que l'ecluse existe pour empecher. Un seul
// chemin, celui de `profilPfad()`.
const PROFIL = profilPfad();
// K-0997 : un profil Chrome se donne TOUJOURS en chemin ABSOLU. Un
// chemin relatif ne fait pas d'erreur — il fabrique un dossier
// (« R08/ », « UserswilfrJosanV10profil/ ») a la racine du depot et la
// session naitrait dans un profil que personne ne retrouve.
if (!isAbsolute(PROFIL)) {
  throw new Error(`PROFIL RELATIF REFUSE (K-0997) : « ${PROFIL} ». `
    + "JOSAN_V10_PROFIL doit porter un chemin ABSOLU, sous ~/JosanV10/couloirs.");
}
mkdirSync(PROFIL, { recursive: true });

// ============================================================
//  03.09.2026 — K-1715 §4 · UNE SESSION NÉE DANS UN COULOIR EST PERDUE
//  D'AVANCE. `profilPfad()` rend JOSAN_V10_PROFIL dès que la série l'a
//  posée : le geste unique de le propriétaire tombait alors dans un couloir du
//  pool — un dossier que `profil-couloir.mjs` REFAIT À NEUF au lancement
//  suivant. le propriétaire se connectait, et le maître restait sans session.
//  C'est l'un des chemins par lesquels « se reconnecter deux fois par
//  jour » est devenu la routine.
//  On ne touche PAS au choix du profil — la leçon du matin est qu'il n'y
//  a qu'UN chemin, celui de profilPfad. On le DIT, avec le geste qui
//  remet la session au bon endroit.
// ============================================================
const MAITRE = join(homedir(), "JosanV10", "profil");
if (PROFIL !== MAITRE) {
  console.log("ATTENTION (K-1715) : ce n'est PAS le profil maître, c'est un COULOIR — " + PROFIL);
  console.log("        Un couloir est refait à neuf au prochain profil-couloir.mjs : la session née ici sera perdue,");
  console.log("        et le profil maître (" + MAITRE + ") restera sans session.");
  console.log("        Pour le geste de le propriétaire : relance SANS JOSAN_V10_PROFIL dans l'environnement.");
}

console.log("FENÊTRE V10 : connecte-toi une fois, puis ferme la fenêtre.");
console.log("Profil : " + PROFIL);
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
//  03.09.2026 — le battement etait de 2 s : une session nee dans les
//  deux dernieres secondes avant la fermeture n'etait jamais relevee et
//  la fenetre sortait ROUGE sur un geste REUSSI. Une seconde, et la
//  derniere erreur de lecture est gardee : un ROUGE doit pouvoir dire
//  s'il a lu « pas de jeton » ou s'il n'a rien pu lire du tout.
let derniereLecture = false;
let derniereErreur = null;
const battement = setInterval(async () => {
  try { derniereLecture = sitzungImSpeicher(await speicherSchluessel(page)); derniereErreur = null; }
  catch (e) { derniereErreur = String((e && e.message) || e).slice(0, 160); }
}, 1000);

// 03.09.2026 (midi) — LE VERT SE TAISAIT MAL. La fenetre sortait a l'instant
// ou l'utilisateur la fermait ; Chrome n'avait pas fini de mourir, et le crochet
// de sortie de puppeteer (taskkill /T /F sur l'arbre) frappait des processus
// deja partis : deux lignes FEHLER de Windows apres un « VERT », et le propriétaire
// relancait un geste reussi. On attend la fin du processus, cinq secondes au
// plus, avant de rendre la main.
const prozessZuEnde = (ms) => new Promise((r) => {
  const p = nav.process && nav.process();
  if (!p || p.exitCode !== null) return r();
  const t = setTimeout(r, ms);
  p.once("exit", () => { clearTimeout(t); r(); });
});

nav.on("disconnected", async () => {
  clearInterval(battement);
  await prozessZuEnde(5000);
  if (derniereLecture) {
    console.log("VERT · session née : le profil V10 porte un jeton, les sondes « sitzung » peuvent tourner.");
    process.exit(0);
  }
  console.log("ROUGE · AUCUNE session dans le profil V10 : la fenêtre a été fermée sans connexion aboutie.");
  if (derniereErreur) console.log("        Dernière lecture impossible : " + derniereErreur);
  console.log("        Profil lu : " + PROFIL);
  console.log("        Le profil existe mais ne vaut rien pour le moteur — relance cette même commande.");
  process.exit(1);
});
