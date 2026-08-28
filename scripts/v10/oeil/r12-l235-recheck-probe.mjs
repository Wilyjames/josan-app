import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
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
const master = ROLLEN.find((r) => r.drole === "master");

const PROFIL = join(homedir(), "JosanV10", "tmp-profils", "r12-l235-" + process.pid);
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});
const rapport = { am: new Date().toISOString(), fehler: null };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await warten(900);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  const surFs = await klickText(page, "Führerscheine");
  if (!surFs) throw new Error("menu 'Führerscheine' introuvable");
  await warten(1200);

  rapport.entete = await page.evaluate(() => document.querySelector(".sec-t")?.innerText || null);
  rapport.chips = await page.evaluate(() =>
    [...document.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()));
  rapport.lignesGueltig = await page.evaluate(() =>
    [...document.querySelectorAll("table.tbl tbody tr")]
      .map((l) => [...l.querySelectorAll("td")].map((c) => c.innerText.trim()))
      .filter((cells) => cells[4] && cells[4] !== "FÜHRERSCHEIN FEHLT"));
  await page.screenshot({ path: join(repo, "r12-l235-recheck-datenbank.jpeg"), type: "jpeg", quality: 85 });
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}
const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-L235-RECHECK-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
