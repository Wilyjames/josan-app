// ============================================================
//  V10 · R07 — TEST 38/39 A L'ECRAN : le registre Dokumenttypen (75/70),
//  les Schulungen (72), le PSA (27), le medical loeschbar (74).
//
//  Connexion role verwaltung, en PRODUCTION, lecture d'ecran + captures.
//  AUCUNE ECRITURE : ce tick ne clique ni Speichern, ni Loeschen, ni
//  Hochladen. Il ouvre chaque onglet et capture ce qui est rendu.
//
//  ETAT AU 03.09.2026 (nuit des 32 mesureurs, K-1452..K-1524 ; regles
//  closes par K-1542). Ce que l'INSTRUMENT avait de faux :
//   · la capture etait prise APRES un clic dont on ne verifiait rien :
//     l'onglet manquant laissait la vue precedente a l'ecran, et le
//     fichier « r07-B-schulungen.jpeg » montrait alors les Dokumente.
//     Une capture porte maintenant le titre RELU dans .mainbar-t, et
//     `bestaetigt` dit si l'ecran est bien celui qu'on nomme ;
//   · la connexion cliquait un querySelector non garde, dormait 2500 ms
//     au lieu d'attendre le champ, et prenait « plus de champ mot de
//     passe » pour « dedans » — or Q06/Q41 (profil inconnu → « konto »
//     + KEIN_PROFIL_TEXT) et « Konto noch nicht freigeschaltet » n'ont
//     pas de champ non plus ;
//   · l'attente du menu tournait 60 s puis continuait en silence ;
//   · un echec sortait avec le code 0.
//  Langue : ces libelles passent tous par tt() (six langues, src/i18n.js).
//  Ceux d'ici sont l'ALLEMAND ; si le compte de role a change de langue,
//  la sonde ne devine pas — elle cite les libelles reellement lus.
//
//  Usage : node scripts/v10/oeil/r07-ecran.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

// 03.09.2026 — les trois ecrans SANS champ mot de passe qui ne sont PAS
// l'app : profil inconnu (Q06/Q41, texte de src/lib/roles.js), compte
// sans role, panne reseau. Les prendre pour une reussite, c'etait
// mesurer un ecran absent.
const KEIN_PROFIL_TEXT = "Kein Profil hinterlegt — bitte bei der Disposition melden.";
const SACKGASSEN = [KEIN_PROFIL_TEXT, "Konto noch nicht freigeschaltet", "Keine Verbindung zum Server"];

const pw = geheimnis();
const verwaltung = ROLLEN.find((r) => r.drole === "verwaltung");
if (!verwaltung) throw new Error("compte de role 'verwaltung' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, warnungen: [], onglets: {} };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  // Le champ s'ATTEND ; un sleep en dur mourait sur « No element found »
  // les soirs de machine chargee (K-0094/K-0095).
  await page.waitForSelector("input[type=email]", { timeout: 45000 });
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(verwaltung.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  const abgeschickt = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!abgeschickt) throw new Error("le bouton 'Anmelden' (form button[type=submit]) est absent de l'ecran de connexion");
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion verwaltung n'aboutit pas : le champ mot de passe reste a l'ecran apres 22 s");
  let menuBereit = false, sackgasse = null;
  for (let i = 0; i < 40 && !menuBereit && !sackgasse; i++) {
    const lu = await page.evaluate((liste) => {
      const t = document.body.innerText;
      return { menu: t.includes("Mein Konto"), sack: liste.find((s) => t.includes(s)) || null };
    }, SACKGASSEN);
    menuBereit = lu.menu; sackgasse = lu.sack;
    if (!menuBereit && !sackgasse) await new Promise((s) => setTimeout(s, 1000));
  }
  if (sackgasse) throw new Error("le compte verwaltung n'ouvre pas l'app — l'ecran dit : " + sackgasse);
  if (!menuBereit) throw new Error("apres 40 s le menu ('Mein Konto') n'est pas rendu — rien n'est mesurable");
  rapport.anmeldung = { menuBereit: true };

  const onglets = [
    ["dokumente", "Dokumente & Befähigungen", "r07-A-register-dokumenttypen.jpeg"],
    ["schulungen", "Schulungen", "r07-B-schulungen.jpeg"],
    ["psakleidung", "PSA & Kleidung", "r07-C-psa-kleidung.jpeg"],
    ["medizinisch", "Medizin. Unterlagen", "r07-D-medizinisch.jpeg"],
  ];

  for (const [cle, label, fichier] of onglets) {
    const clique = await page.evaluate((lbl) => {
      const els = [...document.querySelectorAll("button,a,li,div,span")];
      const cible = els.find((e) => (e.innerText || "").trim() === lbl);
      if (!cible) return false;
      cible.click();
      return true;
    }, label);
    await new Promise((s) => setTimeout(s, 2200));
    // 03.09.2026 — LA CAPTURE DIT DESORMAIS DE QUEL ECRAN ELLE EST.
    // .mainbar-t (src/legacy/App.jsx) porte le titre de la vue ouverte :
    // sans ce relais, un onglet introuvable laissait la vue precedente
    // sous un nom de fichier qui promettait l'autre.
    const titre = await page.evaluate(() => {
      const t = document.querySelector(".mainbar-t");
      return t ? (t.innerText || "").trim() : null;
    });
    const bestaetigt = clique && !!titre && titre.includes(label);
    const texte = await page.evaluate(() => document.body.innerText.slice(0, 4000));
    const chemin = join(repo, fichier);
    await page.screenshot({ path: chemin, type: "jpeg", quality: 70, fullPage: false });
    rapport.onglets[cle] = {
      label, clique, titelGelesen: titre, bestaetigt,
      capture: fichier, extraitTexte: texte.slice(0, 1500),
    };
    if (!bestaetigt) {
      rapport.warnungen.push("onglet '" + label + "' NON confirme (clique=" + clique
        + ", titre lu=" + JSON.stringify(titre) + ") — la capture " + fichier
        + " ne prouve pas cet ecran-la");
    }
    console.log("--- " + label + " (clique=" + clique + ", titre=" + titre + ", confirme=" + bestaetigt + ") ---");
    console.log(texte.slice(0, 800));
  }
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible2 = join(repo, "docs", "AUTOPILOT", "V10", "R07-ECRAN.json");
writeFileSync(cible2, JSON.stringify(rapport, null, 1), "utf8");
console.log("ecrit : " + cible2);
if (rapport.warnungen.length) console.log("AVERTISSEMENTS : " + rapport.warnungen.join(" | "));
// 03.09.2026 — un echec sortait avec le code 0 : le rapport portait
// « fehler » et l'appelant lisait un vert.
if (rapport.fehler) process.exitCode = 1;
