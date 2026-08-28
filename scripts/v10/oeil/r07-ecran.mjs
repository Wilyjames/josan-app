// ============================================================
//  V10 · R07 — TEST 38/39 A L'ECRAN : le registre Dokumenttypen (75/70),
//  les Schulungen (72), le PSA (27), le medical loeschbar (74).
//
//  Connexion role verwaltung, en PRODUCTION, lecture d'ecran + captures.
//  AUCUNE ECRITURE : ce tick ne clique ni Speichern, ni Loeschen, ni
//  Hochladen. Il ouvre chaque onglet et capture ce qui est rendu.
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

const pw = geheimnis();
const verwaltung = ROLLEN.find((r) => r.drole === "verwaltung");
if (!verwaltung) throw new Error("compte de role 'verwaltung' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, onglets: {} };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(verwaltung.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion verwaltung n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }

  const onglets = [
    ["dokumente", "Dokumente & Scheine", "r07-A-register-dokumenttypen.jpeg"],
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
    const texte = await page.evaluate(() => document.body.innerText.slice(0, 4000));
    const chemin = join(repo, fichier);
    await page.screenshot({ path: chemin, fullPage: false });
    rapport.onglets[cle] = { label, clique, capture: fichier, extraitTexte: texte.slice(0, 1500) };
    console.log("--- " + label + " (clique=" + clique + ") ---");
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
