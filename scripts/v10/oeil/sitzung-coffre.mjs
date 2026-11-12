// ============================================================
//  V10 · LE COFFRE (Wortlaut 181, Q19 branche b, 27.08 soir) — LE
//  MOTEUR SE CONNECTE SEUL, avec les MEMES GARDES que la v6.
//
//  Decision de le propriétaire, verbatim : « q19 le moteur doit se connecter
//  seul ». La doctrine du n°364 ne change pas pour le propriétaire — la
//  fenetre-anmeldung.mjs reste disponible, c'est toujours SON geste
//  s'il prefere l'ouvrir lui-meme. Mais quand le moteur trouve le
//  profil V10 sans session, il ne se contente plus d'attendre : il
//  tente ce coffre avant de poser le drapeau.
//
//  n°379 — CE QUE CE SCRIPT DEMANDAIT, ET A QUI. Il lisait le JETON
//  DANS LE STOCKAGE, et s'arretait sur ce seul mot : « session deja
//  vivante, rien a faire ». Mesure du 28.08, meme profil, meme minute :
//  le stockage disait vivant, une fenetre reelle montrait le formulaire
//  de connexion, lu quatre fois de 3 s a 25 s. Le jeton survit a la
//  session. La seule porte automatique de reconnexion du moteur etait
//  donc bloquee par le garde qui devait la commander — et la serie
//  (scripts/v10/moteur/serie.ps1, Wortlaut 182) posait le drapeau et
//  attendait un homme pour rien.
//
//  Le garde interroge desormais l'ECRAN POSE (gemeinsam.mjs,
//  `sitzungAmSchirm`), et le geste vit dans anmeldung-im-fenster.mjs —
//  reutilisable par un script de mesure qui veut se connecter DANS la
//  fenetre ou il mesure, sans recopier le coffre.
//
//  LES GARDES, identiques a scripts/marathon/josan-secret-clipboard.ps1
//  (L209, campagne v6, jamais mis en defaut) :
//    · le secret ne quitte JAMAIS ce script vers un contexte, une
//      sortie, un fichier, un registre ou git ;
//    · le presse-papiers est vide IMMEDIATEMENT apres chaque collage,
//      en plus de l'auto-clear du coffre lui-meme ;
//    · ce script n'imprime JAMAIS rien d'autre que VERT ou ROUGE, et
//      le motif d'un ROUGE ne porte jamais le secret.
//
//  Usage : node scripts/v10/oeil/sitzung-coffre.mjs [--profil <chemin>]
//  Sortie : 0 + "VERT ..." si une session vit (deja, ou nee a l'instant) ;
//           1 + "ROUGE ..." sinon, avec le motif, jamais le secret.
// ============================================================
import puppeteer from "puppeteer-core";
import { join, isAbsolute } from "node:path";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { anmeldenImFenster } from "./anmeldung-im-fenster.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// Nom unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre. Le jeton part aussi si le script meurt mal.
const MOI_CHROME = `coffre-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const args = process.argv.slice(2);
const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };

// ============================================================
//  K-0997 (03.09.2026) — UN PROFIL CHROME SE DONNE TOUJOURS EN CHEMIN
//  ABSOLU.
//
//  `--profil R08/` et `--profil ~/JosanV10/profil` (le tilde n'est pas
//  etendu par Node) ont fabrique, a la RACINE du depot, les dossiers
//  `R08/` et `UserswilfrJosanV10profil/` : le `mkdirSync` ci-dessous les
//  creait sans un mot, puis Chrome ouvrait un profil VIDE — donc sans
//  session — et le coffre rendait un ROUGE dont le motif ne nommait
//  jamais la vraie cause. Le refus arrive maintenant AVANT toute
//  ecriture sur le disque, et il dit le chemin recu.
// ============================================================
const PROFIL = lireArg("--profil", join(homedir(), "JosanV10", "profil"));
if (!isAbsolute(PROFIL)) {
  console.log(`ROUGE · --profil doit etre un chemin ABSOLU (K-0997), recu « ${PROFIL} » — `
    + `les couloirs vivent sous ${join(homedir(), "JosanV10", "couloirs")}, le maitre sous ${join(homedir(), "JosanV10", "profil")}.`);
  process.exit(1);
}
mkdirSync(PROFIL, { recursive: true });

// headless:false, JAMAIS "new" — mesure du 27.08 : le Chrome headless
// de cet environnement n'a AUCUN acces au presse-papiers Windows reel
// (navigator.clipboard.readText() rend toujours une chaine vide, et le
// Ctrl+V simule via CDP ne colle rien non plus), quelle que soit la
// permission accordee. Seule une fenetre reelle recoit le collage —
// la meme raison pour laquelle fenetre-anmeldung.mjs est deja visible.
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

// 03.09.2026 — LA FENETRE SE FERME TOUJOURS, ET DANS UN `finally`.
// Le jet precedent fermait dans le `try` PUIS dans le `catch` : une
// erreur levee par `bringToFront` ou par le collage passait bien par le
// second, mais toute sortie ajoutee entre les deux (un `return`, un
// refus precoce) aurait laisse un Chrome vivant sur le profil — et un
// profil tenu par un processus mort est exactement ce qui affame le
// mesureur suivant. Un seul point de fermeture, garanti.
let vivant = false;
try {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.bringToFront();

  const r = await anmeldenImFenster(page);
  vivant = !!r.lebt;

  // Le mot rendu porte toujours CE QUE L'ECRAN A MONTRE et en combien
  // de temps : n°368 — « vivante » ne se reecrit plus sans son sujet.
  const ou = `ecran « ${r.zustand} » apres ${r.sekunden} s`;
  if (r.lebt && r.geste === "schon_offen") console.log(`VERT · session deja vivante — ${ou} : ${r.grund}`);
  else if (r.lebt) console.log(`VERT · session nee par le coffre — ${ou}.`);
  else console.log(`ROUGE · ${r.grund} (${ou}).`);
} catch (e) {
  console.log(`ROUGE · erreur inattendue : ${(e && e.message) || e}`);
} finally {
  try { await nav.close(); } catch { /* deja fermee */ }
}
process.exit(vivant ? 0 : 1);
