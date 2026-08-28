// ============================================================
//  V10 · n°370 — LA PAIE DU MOIS, LUE A L'ECRAN, PAR ROLE.
//
//  POURQUOI CETTE SONDE EXISTE. Le dossier du n°370 exige un troisieme
//  fait, apres « la faille est fermee » et « le taux s'ecrit du bon
//  cote » : « la paie d'aout d'un P-R01-* est au centime identique avant
//  et apres ». La sonde d'ecriture le tentait au passage, avec deux
//  delais fixes (4,5 s puis 4 s) — et rendait des lignes VIDES, AVANT le
//  geste comme apres. Un delai fixe est faux deux fois (lecon du pilote
//  officiel) : ici il etait trop court, et la sonde a cru mesurer une
//  paie alors qu'elle mesurait un ecran pas encore rendu.
//
//  ELLE NE FAIT QUE LIRE. Aucune ecriture en production, jamais : ni un
//  taux, ni une heure, ni une validation. Elle ouvre Lohn (automatisch),
//  attend que l'ecran se TAISE, et rend le tableau tel quel.
//
//  Usage : node scripts/v10/oeil/n370-lohn-monat-lesen.mjs --rolle lohn
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const iR = process.argv.indexOf("--rolle");
const ROLLE = iR > 0 ? process.argv[iR + 1] : "lohn";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const konto = ROLLEN.find((r) => r.drole === ROLLE);
if (!konto) throw new Error("role inconnu : " + ROLLE);
const pw = geheimnis();
const html = await (await fetch("https://josan-cockpit.de/")).text();
const bundle = (html.match(/src="(\/assets\/index-[^"]+\.js)"/) || [])[1];
console.log("bundle servi : " + bundle + "  ·  role : " + ROLLE);

process.on("unhandledRejection", (e) => console.log("rejet ignore : " + String(e).slice(0, 90)));
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 600000,
  userDataDir: join(tmpdir(), "v10-n370-monat-" + ROLLE + "-" + process.pid),
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});
const page = await nav.newPage();
const konsole = [];
page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));

/** L'attente qui ECOUTE : on rend la main quand l'ecran s'est tu deux
 *  mesures de suite (meme longueur de texte), jamais sur un delai fixe. */
async function stabil({ maxS = 40, minMs = 700 } = {}) {
  let vor = -1, gleich = 0;
  for (let i = 0; i < (maxS * 1000) / minMs; i++) {
    await new Promise((s) => setTimeout(s, minMs));
    const n = await page.evaluate(() => (document.body.innerText || "").length);
    if (n === vor && n > 0) { if (++gleich >= 2) return n; } else { gleich = 0; vor = n; }
  }
  return vor;
}

const rapport = { rolle: ROLLE, am: new Date().toISOString(), bundle };
try {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await stabil();
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(konto.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 40 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion de " + konto.mail + " n'aboutit pas");
  await stabil();

  const ouvert = await page.evaluate(() => {
    const c = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
      .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "lohnauto"
        || /^\s*Lohn\s*\(automatisch\)\s*$/i.test(e.innerText || ""));
    if (!c) return false;
    c.click(); return true;
  });
  rapport.lohnauto_gefunden = ouvert;
  await stabil();

  const ongOk = await page.evaluate(() => {
    const o = [...document.querySelectorAll("button,a,li,[role=tab]")]
      .find((e) => /^\s*B(ü|ue)ro\s*(🏢)?\s*$/i.test((e.innerText || "").trim()));
    if (!o) return false;
    o.click(); return true;
  });
  rapport.buero_tab_geklickt = ongOk;
  await stabil();

  const t = await page.evaluate(() => document.body.innerText || "");
  const i = t.indexOf("MITARBEITER");
  rapport.tabelle = i >= 0 ? t.slice(i, i + 1400) : null;
  rapport.spalten_euro = /Baustelle \(€\)/i.test(t) && /B(ü|ue)ro \(€\)/i.test(t);
  rapport.gesperrt_hinweis = /Betr(ä|ae)ge nicht sichtbar/.test(t);
  rapport.monat = (t.match(/B(?:Ü|ü|UE)RO-STUNDEN\s*·\s*([^\n]+)/) || [])[1] || null;
  rapport.konsole = konsole;
  await page.screenshot({ path: join(repo, "docs/AUTOPILOT/V10/v10-n370-monat-" + ROLLE + ".jpeg"), type: "jpeg", quality: 72 });
  console.log("colonnes euro : " + rapport.spalten_euro + " · verrou nomme : " + rapport.gesperrt_hinweis
    + " · mois : " + rapport.monat);
  console.log("--- TABLEAU ---\n" + (rapport.tabelle || "(MITARBEITER introuvable)"));
  console.log("console : " + konsole.length + " erreur(s)");
} catch (e) {
  rapport.fehler = String(e).slice(0, 300);
  console.log("ERREUR : " + rapport.fehler);
} finally {
  writeFileSync(join(repo, "docs/AUTOPILOT/V10/N370-MONAT-" + ROLLE.toUpperCase() + ".json"),
    JSON.stringify(rapport, null, 1), "utf8");
  await nav.close();
}
