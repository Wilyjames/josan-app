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
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { chromePfad, sitzungImSpeicher, speicherSchluessel } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const args = process.argv.slice(2);
const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };

const PROFIL = lireArg("--profil", join(homedir(), "JosanV10", "profil"));
mkdirSync(PROFIL, { recursive: true });

const COFFRE_SCRIPT = join(repo, "scripts", "marathon", "josan-secret-clipboard.ps1");

/** Pose le champ demande au presse-papiers. N'imprime et ne rend
 *  JAMAIS le secret — seul JOSAN_CLIPBOARD_READY sort du process, le
 *  meme contrat que le script v6. */
function poseAuPressePapiers(champ) {
  const out = execFileSync("powershell.exe", [
    "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", COFFRE_SCRIPT,
    "-Field", champ, "-AutoClearSeconds", "20",
  ], { encoding: "utf8" });
  if (!/JOSAN_CLIPBOARD_READY/.test(out)) throw new Error("le coffre n'a pas repondu READY");
}

/** Second filet, en plus de l'auto-clear differe du coffre : on vide
 *  nous-memes des que le collage est fait. */
async function videPressePapiersMaintenant(page) {
  try { await page.evaluate(async () => { try { await navigator.clipboard.writeText(""); } catch { } }); }
  catch { /* page en cours de navigation */ }
}

async function colleEtVide(page, selecteur, champ) {
  await page.focus(selecteur);
  poseAuPressePapiers(champ);
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyV");
  await page.keyboard.up("Control");
  await videPressePapiersMaintenant(page);
}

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

  const dejaVivante = sitzungImSpeicher(await speicherSchluessel(page));
  if (dejaVivante) {
    console.log("VERT · session deja vivante, rien a faire.");
    await nav.close();
    process.exit(0);
  }

  const forme = await page.evaluate(() => ({
    mails: document.querySelectorAll("input[type=email]").length,
    pws: document.querySelectorAll("input[type=password]").length,
  }));
  if (forme.mails !== 1 || forme.pws !== 1) {
    console.log(`ROUGE · le formulaire de connexion n'est pas celui attendu (mails=${forme.mails} pws=${forme.pws}).`);
    await nav.close();
    process.exit(1);
  }

  try {
    await colleEtVide(page, "input[type=email]", "Username");
    await colleEtVide(page, "input[type=password]", "Password");
  } catch (e) {
    await videPressePapiersMaintenant(page);
    console.log(`ROUGE · le coffre n'a pas pu etre lu : ${(e && e.message) || e}`);
    await nav.close();
    process.exit(1);
  }

  const bouton = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (b) b.click();
    return !!b;
  });
  if (!bouton) {
    console.log("ROUGE · aucun bouton de soumission trouve.");
    await nav.close();
    process.exit(1);
  }

  let vivante = false;
  for (let i = 0; i < 15 && !vivante; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    try { vivante = sitzungImSpeicher(await speicherSchluessel(page)); } catch { /* re-rendu en cours */ }
  }

  if (vivante) { console.log("VERT · session nee par le coffre."); await nav.close(); process.exit(0); }
  console.log("ROUGE · le coffre a colle les identifiants, aucune session n'est nee (identifiants perimes ?).");
  await nav.close();
  process.exit(1);
} catch (e) {
  console.log(`ROUGE · erreur inattendue : ${(e && e.message) || e}`);
  try { await nav.close(); } catch { /* deja fermee */ }
  process.exit(1);
}
