// ============================================================
//  V10 · R12 · RETEST-QUEUE l.235 — LE RECHECK BRUT de la
//  FÜHRERSCHEIN-DATENBANK (n333). Frere de
//  r12-l235-fuehrerschein-compteur-probe.mjs : celui-la JUGE la
//  coherence (X/Y contre le tableau), celui-ci RELEVE l'ecran tel quel
//  — en-tete, chips du bilan, lignes — pour qu'un humain puisse relire
//  la mesure sans rouvrir le navigateur. Il n'ecrit RIEN dans l'app.
//
//  Usage : node scripts/v10/oeil/r12-l235-recheck-probe.mjs
//
//  ------------------------------------------------------------
//  RELU ET CORRIGE LE 03.09.2026 (tick d'adaptation oeil-87). Le
//  fichier n'avait AUCUN en-tete — il ne disait donc ni ce qu'il
//  mesure ni ce qui l'a fait naitre. Six defauts d'instrument releves
//  en relisant src/, aucun a l'ecran :
//
//  ① « FÜHRERSCHEIN FEHLT » N'EXISTE NULLE PART. Le filtre gardait les
//     lignes dont la cellule 4 differe de cette chaine. Le libelle reel
//     est « Führerschein fehlt » (fuhrpark/logic.js l.603), rendu par
//     `tt()` — donc traduit en six langues. La comparaison exacte etait
//     TOUJOURS vraie : la sonde rendait toute la table en se croyant
//     filtrante. On lit desormais le FAIT structurel : la colonne « Nr. »
//     vaut « — » exactement quand il n'y a pas de fiche.
//
//  ② « gueltig » ETAIT UN MOT PLUS GRAND QUE LA MESURE. Un permis
//     PERIME est ERFASST (il a un numero) mais n'est pas fahrbereit —
//     logic.js l.682/685 distingue les deux. Le champ s'appelle
//     desormais `lignesErfasst`, et le compte fahrbereit se dit a part.
//
//  ③ .sec-t ET .kf-chip N'ETAIENT BORNES PAR RIEN : le premier `.sec-t`
//     de la page peut appartenir a une autre section, et `.kf-chip` non
//     borne ramasse aussi le chip de statut de chaque ligne. Tout est
//     scope au panneau FÜHRERSCHEIN-DATENBANK.
//
//  ④ UN DELAI FIXE (1200 ms) TENAIT LIEU D'ATTENTE. On attend le FAIT
//     (le panneau est rendu), borne a 20 tours de 500 ms.
//
//  ⑤ LE PROFIL CHROME (K-0997) : ~/JosanV10/tmp-profils/ n'est pas un
//     couloir, et rien ne l'effaçait jamais. Couloir ABSOLU sous
//     ~/JosanV10/couloirs, jetable, efface dans le `finally`.
//
//  ⑥ L'ECLUSE DU NAVIGATEUR (29.08, v10.ecluse-navigateur.test.js) et
//     LE CODE DE SORTIE : le script ouvrait Chrome hors ecluse et
//     sortait 0 meme apres une erreur. Il prend le jeton, le rend, et
//     rend 1 quand la mesure a leve.
// ============================================================
import process from "node:process";
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, menueBereit, warten } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const SORTIE = join(repo, "docs", "AUTOPILOT", "V10");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

// Unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre.
const MOI = `r12-l235-recheck-${process.pid}`;

// K-0997 — le profil se donne en chemin ABSOLU, sous ~/JosanV10/couloirs.
function couloirAbsolu() {
  const p = process.env.JOSAN_V10_PROFIL || "";
  if (p && isAbsolute(p)) return p;
  if (p) return join(homedir(), "JosanV10", "couloirs", p.replace(/^[.\\/]+/, "").replace(/^couloirs[\\/]/, ""));
  return join(homedir(), "JosanV10", "couloirs", `profil-r12-l235-${process.pid}`);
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

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("aucun compte de role 'master' dans rollen-konten.mjs");

const rapport = { am: new Date().toISOString(), couloir: COULOIR, fehler: null };
const jeton = await nimmWennFrei("CHROME", MOI, { pollMs: 10000, maxWartenMs: 20 * 60000 });
if (!jeton.genommen) {
  console.error(`r12-l235-recheck : l'ecluse du navigateur est tenue depuis ${jeton.alterMin ?? "?"} min `
    + `par ${jeton.wer ?? "un autre mesureur"} — rien n'a ete mesure.`);
  process.exit(3);
}

let nav = null;
try {
  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new", userDataDir: COULOIR,
    args: ["--no-first-run", "--no-sandbox",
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
  // L'ecran de connexion passe ses chaines par tt (six langues) : on vise
  // la structure, jamais le libelle — et l'absence du bouton se DIT.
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
  // `menueBereit` traverse la porte « Profil wählen » ; `wartenAufMenue`
  // restait devant et rendait false sans bruit.
  const surMenu = await menueBereit(page, 60, "Administrator");
  if (!surMenu) throw new Error("le menu lateral n'est pas rendu (porte de profil non franchie ?)");

  const surFs = await klickText(page, "Führerscheine");
  if (!surFs) throw new Error("menu 'Führerscheine' introuvable (libelle du sidebar, App.jsx l.1288)");

  let da = false;
  for (let i = 0; i < 20 && !da; i++) {
    da = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => (s.querySelector(".sec-t")?.innerText || "").includes("FÜHRERSCHEIN-DATENBANK")));
    if (!da) await warten(500);
  }
  rapport.panneauAttendu = da;
  if (!da) throw new Error("panneau FÜHRERSCHEIN-DATENBANK non rendu apres 10 s sous le menu 'Führerscheine'");

  Object.assign(rapport, await page.evaluate(() => {
    const panel = [...document.querySelectorAll("section.sec")]
      .find((s) => (s.querySelector(".sec-t")?.innerText || "").includes("FÜHRERSCHEIN-DATENBANK"));
    const lignes = [...panel.querySelectorAll("table.tbl tbody tr")]
      .map((l) => [...l.querySelectorAll("td")].map((c) => c.innerText.trim()));
    const sansFiche = (c) => !c[1] || c[1] === "—" || c[1] === "-";
    return {
      entete: panel.querySelector(".sec-t").innerText,
      chips: [...panel.querySelectorAll(".kf-lt-akt .kf-chip")].map((c) => c.innerText.trim()),
      nbLignes: lignes.length,
      // ERFASST = une fiche existe (numero present) — le PERIME en fait
      // partie ; c'est le numerateur de l'en-tete (logic.js l.682).
      lignesErfasst: lignes.filter((c) => !sansFiche(c)),
      nbOhneFuehrerschein: lignes.filter(sansFiche).length,
    };
  }));
  mkdirSync(SORTIE, { recursive: true });
  await page.screenshot({ path: join(SORTIE, "r12-l235-recheck-datenbank.jpeg"), type: "jpeg", quality: 85 });
} catch (e) {
  rapport.fehler = String((e && e.message) || e);
  process.exitCode = 1;
} finally {
  // Le sol se rend TOUJOURS, meme apres une levee.
  if (nav) { try { await nav.close(); } catch { /* deja mort */ } }
  if (COULOIR_JETABLE) {
    try { rmSync(COULOIR, { recursive: true, force: true }); }
    catch (e) { console.error(`r12-l235-recheck : couloir ${COULOIR} refuse de partir (${e.code}) — un Chrome y vit peut-etre encore.`); }
  }
  try { gib("CHROME", MOI); } catch { /* la maison a disparu */ }
}

console.log(JSON.stringify(rapport, null, 1));
try {
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(join(SORTIE, "R12-L235-RECHECK-PROBE.json"), JSON.stringify(rapport, null, 1), "utf8");
} catch (e) {
  console.error("r12-l235-recheck : rapport non depose (" + String((e && e.message) || e) + ")");
  process.exitCode = 1;
}
