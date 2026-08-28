// ============================================================
//  V10 · R12 — DIAGNOSTIC LECTURE SEULE : la Fahrzeugliste, telle
//  qu'elle est. La sonde A2 (r12-a2-suivi-vehicule-probe.mjs) a
//  rapporte P-R12-FLOTTE introuvable apres un delai fixe de 800ms ;
//  ce script POLLE jusqu'a stabilite et liste TOUTES les plaques
//  vues, sans rien ecrire, pour trancher entre "vehicule absent" et
//  "rendu pas encore fini".
//  Usage : node scripts/v10/oeil/r12-diag-fahrzeugliste-lesen.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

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

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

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

  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");

  let plaques = [];
  let stable = 0;
  for (let i = 0; i < 30 && stable < 3; i++) {
    await warten(500);
    const n = await page.evaluate(() => [...document.querySelectorAll(".kf-item-t")].length);
    if (n === plaques.length) stable++; else stable = 0;
    plaques = await page.evaluate(() => [...document.querySelectorAll(".kf-item-t")].map((e) => e.innerText.trim()));
  }
  console.log("total cartes :", plaques.length);
  console.log("contient P-R12-FLOTTE :", plaques.some((p) => p.includes("P-R12-FLOTTE")));
  console.log("plaques P-* :", plaques.filter((p) => p.startsWith("P-")));
} catch (e) {
  console.log("ERREUR:", String(e && e.message || e));
} finally {
  await nav.close();
}
