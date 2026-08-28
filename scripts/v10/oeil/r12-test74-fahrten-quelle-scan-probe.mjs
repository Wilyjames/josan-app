// ============================================================
//  V10 · R12 — TEST 74 (complement) — FAHRTEN JE FAHRZEUG : la colonne
//  "Quelle" est-elle prouvée AILLEURS en production (un vehicule avec
//  au moins une fahrt reelle) ? Sonde LECTURE SEULE, aucune ecriture.
//
//  Motif : le premier passage (r12-test74-ereignisse-kosten-fahrten-
//  probe.mjs) a lu P-R12-FLOTTE seul, qui n'a aucune fahrt (0 Einsatzplan
//  "mit Auto", 0 Kraftstoff-Anfrage genehmigt) — la table (et donc son
//  en-tete "Quelle") ne se rend QUE si fahrten.length > 0 (code :
//  FuhrparkBereich.jsx, FahrtenTab). Un ROUGE issu de la ne prouve rien :
//  ce complement regarde TOUS les vehicules, periode "Alle", pour voir
//  si le mecanisme est visible ailleurs.
//
//  Usage : node scripts/v10/oeil/r12-test74-fahrten-quelle-scan-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, wartenAufMenue } from "../gemeinsam.mjs";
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
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  const surFahrten = await klickText(page, "Fahrten je Fahrzeug");
  if (!surFahrten) throw new Error("menu 'Fahrten je Fahrzeug' introuvable");
  await new Promise((s) => setTimeout(s, 1000));
  await klickText(page, "Alle", { genau: true });
  await new Promise((s) => setTimeout(s, 1200));

  rapport.vehicules = await page.evaluate(() => {
    const sections = [...document.querySelectorAll("section.sec")].slice(1); // 0 = le récap global
    return sections.map((s) => {
      const titre = (s.querySelector(".sec-t")?.innerText || "").trim();
      const table = s.querySelector("table.tbl");
      const enTetes = table ? [...table.querySelectorAll("th")].map((th) => th.innerText.trim()) : [];
      const lignes = table
        ? [...table.querySelectorAll("tbody tr")].map((tr) =>
            [...tr.querySelectorAll("td")].map((td) => td.innerText.replace(/\s+/g, " ").trim()))
        : [];
      const hint = s.querySelector(".hint")?.innerText.trim() || null;
      return { titre, quelleColonnePresente: enTetes.includes("Quelle"), enTetes, lignes: lignes.slice(0, 5), hint };
    });
  });
  rapport.totalVehicules = rapport.vehicules.length;
  rapport.vehiculesAvecFahrten = rapport.vehicules.filter((v) => v.lignes.length > 0).length;
  await page.screenshot({ path: join(repo, "r12-test74-D-fahrten-scan-alle.jpeg"), type: "jpeg", quality: 80, fullPage: true });

  const preuveQuelle = rapport.vehicules.find((v) => v.quelleColonnePresente && v.lignes.length > 0);
  rapport.verdict = preuveQuelle
    ? `VERT (complement) — la colonne "Quelle" est prouvée ailleurs en production : ${preuveQuelle.titre}, ${preuveQuelle.lignes.length} ligne(s) lue(s), valeurs de source réellement affichées (⛽ Anfrage / 🗓 Einsatzplan). Le vide sur P-R12-FLOTTE (0 fahrt) n'est pas un défaut : la table ne se rend que si fahrten.length > 0 (code lu, comportement volontaire).`
    : `NEUTRE — aucun véhicule de la production ne porte de fahrt sur la période "Alle" au moment de la sonde (${rapport.totalVehicules} véhicules, 0 avec lignes) : le mécanisme "Quelle" ne peut être prouvé qu'au CODE (FuhrparkBereich.jsx l.1277, l.1286) et par l'état vide correct, pas par une lecture positive à l'écran ce tick.`;
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST74-FAHRTEN-SCAN-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
