// ============================================================
//  V10 · R12 — DIAGNOSTIC LECTURE SEULE : la Fahrzeugliste, telle
//  qu'elle est. La sonde A2 (r12-a2-suivi-vehicule-probe.mjs) a
//  rapporte P-R12-FLOTTE introuvable apres un delai fixe de 800ms ;
//  ce script POLLE jusqu'a stabilite et liste TOUTES les plaques
//  vues, sans rien ecrire, pour trancher entre "vehicule absent" et
//  "rendu pas encore fini".
//  Usage : node scripts/v10/oeil/r12-diag-fahrzeugliste-lesen.mjs
//
//  ------------------------------------------------------------
//  RELU ET CORRIGE LE 03.09.2026 (tick d'adaptation oeil-87). Cinq
//  defauts de l'INSTRUMENT, mesures en lisant src/ et non l'ecran :
//
//  ① LE FILTRE « P-* » ETAIT AVEUGLE. FuhrparkBereich.jsx l.135 rend
//     `<b className="kf-item-t">🚗 {kennzeichen}{name ? " · "+name : ""}</b>` :
//     le texte de la carte COMMENCE par l'emoji, jamais par la plaque.
//     `plaques.filter((p) => p.startsWith("P-"))` rendait donc
//     TOUJOURS [] — un diagnostic qui ne pouvait rien montrer. On
//     normalise maintenant (emoji retire, « · nom » coupe) avant de
//     juger, et on garde le texte brut a cote.
//
//  ② LE SOL N'ETAIT PAS RENDU AVANT D'ETRE LU. Un compte master ouvre
//     « Profil wählen » avant tout menu ; `wartenAufMenue` ne traverse
//     PAS cette porte et son booleen n'etait meme pas regarde. On passe
//     par `menueBereit` (gemeinsam.mjs, deja eprouve) et on LEVE si le
//     menu n'est pas la — un ecran non atteint n'est pas un ecran vide.
//
//  ③ LE CATCH AVALAIT L'ERREUR. `console.log("ERREUR:", ...)` et sortie
//     0 : un appelant qui lit le code de sortie voyait un succes. Le
//     script rend desormais 1, et un rapport JSON sur stdout.
//
//  ④ LE PROFIL CHROME N'ETAIT PAS DONNE (K-0997). Sans `userDataDir`,
//     Chrome se fabrique un profil ou il veut ; la maison exige un
//     chemin ABSOLU sous ~/JosanV10/couloirs — les chemins relatifs ont
//     deja fabrique R08/ et UserswilfrJosanV10profil/ a la racine du
//     depot. Couloir jetable par PID, efface dans le `finally`.
//
//  ⑤ L'ECLUSE DU NAVIGATEUR (29.08, v10.ecluse-navigateur.test.js).
//     Ce fichier figurait au gel des lanceurs anterieurs ; il prend
//     desormais le jeton CHROME comme tout lanceur neuf, et le rend.
//
//  Q27 (02.09) : les <select> de Kfz-Kosten/Versicherung/Ereignisse
//  portent « — ⚠ TÜV abgelaufen » colle au libelle. La Fahrzeugliste
//  n'en met pas dans `.kf-item-t` (le blocage y est un chip a part),
//  mais la normalisation coupe aussi ce suffixe : une plaque se lit
//  pareil, d'ou qu'elle vienne.
// ============================================================
import process from "node:process";
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join } from "node:path";
import { chromePfad, profilPfad, klickText, menueBereit, warten } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

// LE NOM QUI TIENT L'ECLUSE — unique par processus (deux porteurs du meme
// nom se rendraient le verrou l'un de l'autre : vol de verrou deja paye
// une fois par la Porte).
const MOI = `r12-diag-fahrzeugliste-${process.pid}`;

// K-0997 — UN PROFIL CHROME SE DONNE TOUJOURS EN CHEMIN ABSOLU, sous
// ~/JosanV10/couloirs. JOSAN_V10_PROFIL est respecte quand il est deja
// absolu ; sinon ce diagnostic se fait un couloir JETABLE a lui (il se
// connecte lui-meme et n'a besoin d'aucune session heritee).
function couloirAbsolu() {
  const p = process.env.JOSAN_V10_PROFIL || "";
  if (p && isAbsolute(p)) return p;
  if (p) return join(homedir(), "JosanV10", "couloirs", p.replace(/^[.\\/]+/, "").replace(/^couloirs[\\/]/, ""));
  return join(homedir(), "JosanV10", "couloirs", `profil-r12-diag-${process.pid}`);
}
const COULOIR = couloirAbsolu();
const COULOIR_JETABLE = !process.env.JOSAN_V10_PROFIL;

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

/** La plaque SEULE : l'icone de tete, le « · nom » et le suffixe de
 *  blocage Q27 (« — ⚠ TÜV abgelaufen ») ne font pas partie du numero. */
export function kennzeichenAusKarte(text) {
  return String(text || "")
    .replace(/^[^\p{L}\p{N}]+/u, "")     // 🚗 / 🚐 et l'espace qui suit
    .split(" · ")[0]
    .split(" — ")[0]
    .trim();
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("aucun compte de role 'master' dans rollen-konten.mjs");

const rapport = { am: new Date().toISOString(), couloir: COULOIR, fehler: null };
const jeton = await nimmWennFrei("CHROME", MOI, { pollMs: 10000, maxWartenMs: 20 * 60000 });
if (!jeton.genommen) {
  console.error(`r12-diag : l'ecluse du navigateur est tenue depuis ${jeton.alterMin ?? "?"} min `
    + `par ${jeton.wer ?? "un autre mesureur"} — rien n'a ete mesure.`);
  process.exit(3);
}

let nav = null;
try {
  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new", userDataDir: COULOIR,
    args: ["--no-first-run", "--no-sandbox",
      // Un couloir est JETABLE : il ne telecharge rien et ne garde rien
      // (29.08 — sans ces drapeaux il gonflait a 100 Mo par mesure).
      "--disable-gpu", "--disable-component-update", "--disk-cache-size=1", "--media-cache-size=1"],
    defaultViewport: { width: 1440, height: 1000 },
  });
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // Le bouton d'envoi se DIT quand il manque : un `.click()` sur null
  // remontait ici en « Cannot read properties of null », qui ne nomme
  // pas l'ecran. L'ecran de connexion passe ses chaines par tt (six
  // langues) : on vise donc la STRUCTURE, jamais le libelle.
  const envoye = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!envoye) throw new Error("ecran de connexion : aucun 'form button[type=submit]' — l'ecran attendu n'est pas la");

  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await warten(900);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  // Q06/Q41 : un profil inconnu ouvre « konto », jamais le menu master.
  // `menueBereit` traverse la porte « Profil wählen » (button.pw-tile) —
  // `wartenAufMenue` seul restait devant, et rendait false sans bruit.
  const surMenu = await menueBereit(page, 60, "Administrator");
  if (!surMenu) throw new Error("le menu lateral n'est pas rendu (porte de profil non franchie ?)");

  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable (libelle du sidebar, App.jsx l.1288)");

  // L'ATTENTE QUI ECOUTE, jamais un delai fixe : on relit jusqu'a ce que
  // le compte des cartes se TAISE (trois lectures identiques). UNE SEULE
  // lecture du DOM par tour — l'ancienne version comptait `n` puis
  // relisait la liste, et jugeait « stable » sur deux instants differents.
  let brut = [];
  let stable = 0;
  let tours = 0;
  for (; tours < 30 && stable < 3; tours++) {
    await warten(500);
    const vu = await page.evaluate(() =>
      [...document.querySelectorAll(".kf-item-t")].map((e) => e.innerText.trim()));
    stable = vu.length === brut.length ? stable + 1 : 0;
    brut = vu;
  }
  rapport.tours = tours;
  rapport.stabilise = stable >= 3;
  rapport.total = brut.length;
  rapport.plaques = brut.map(kennzeichenAusKarte);
  rapport.plaquesP = rapport.plaques.filter((p) => p.startsWith("P-"));
  rapport.contientR12Flotte = rapport.plaques.some((p) => p.includes("P-R12-FLOTTE"));
  rapport.brut = brut;
} catch (e) {
  rapport.fehler = String((e && e.message) || e);
  process.exitCode = 1;
} finally {
  // LE SOL SE REND TOUJOURS : navigateur ferme, couloir jetable efface,
  // jeton d'ecluse rendu — meme quand la mesure a leve.
  if (nav) { try { await nav.close(); } catch { /* deja mort */ } }
  if (COULOIR_JETABLE) {
    try { rmSync(COULOIR, { recursive: true, force: true }); }
    catch (e) { console.error(`r12-diag : couloir ${COULOIR} refuse de partir (${e.code}) — un Chrome y vit peut-etre encore.`); }
  }
  try { gib("CHROME", MOI); } catch { /* la maison a disparu */ }
}

console.log(JSON.stringify(rapport, null, 1));
