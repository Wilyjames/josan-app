// ============================================================
//  V10 · LE COFFRE (Wortlaut 181, Q19 branche b, 27.08 soir) — LE
//  MOTEUR SE CONNECTE SEUL, avec les MEMES GARDES que la v6.
//
//  Decision de Wilfrid, verbatim : « q19 le moteur doit se connecter
//  seul ». La doctrine du n°364 ne change pas pour Wilfrid — la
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
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";
import { anmeldenImFenster } from "./anmeldung-im-fenster.mjs";

const args = process.argv.slice(2);
const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };

const PROFIL = lireArg("--profil", join(homedir(), "JosanV10", "profil"));
mkdirSync(PROFIL, { recursive: true });

// headless:false, JAMAIS "new" — mesure du 27.08 : le Chrome headless
// de cet environnement n'a AUCUN acces au presse-papiers Windows reel
// (navigator.clipboard.readText() rend toujours une chaine vide, et le
// Ctrl+V simule via CDP ne colle rien non plus), quelle que soit la
// permission accordee. Seule une fenetre reelle recoit le collage —
// la meme raison pour laquelle fenetre-anmeldung.mjs est deja visible.
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: false, userDataDir: PROFIL,
  defaultViewport: null, args: ["--no-first-run", "--window-size=1280,900"],
});
const [page] = await nav.pages();

try {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await page.bringToFront();

  const r = await anmeldenImFenster(page);

  // Le mot rendu porte toujours CE QUE L'ECRAN A MONTRE et en combien
  // de temps : n°368 — « vivante » ne se reecrit plus sans son sujet.
  const ou = `ecran « ${r.zustand} » apres ${r.sekunden} s`;
  if (r.lebt && r.geste === "schon_offen") console.log(`VERT · session deja vivante — ${ou} : ${r.grund}`);
  else if (r.lebt) console.log(`VERT · session nee par le coffre — ${ou}.`);
  else console.log(`ROUGE · ${r.grund} (${ou}).`);

  await nav.close();
  process.exit(r.lebt ? 0 : 1);
} catch (e) {
  console.log(`ROUGE · erreur inattendue : ${(e && e.message) || e}`);
  try { await nav.close(); } catch { /* deja fermee */ }
  process.exit(1);
}
