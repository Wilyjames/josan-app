// ============================================================
//  V10 · R12 — NETTOYAGE : un second P-R12-ORPHAN était resté vivant.
//
//  La sonde r12-cascade-orphelins-probe.mjs a raté la capture de sa
//  propre écriture de création lors d'un essai (le compteur d'écritures
//  n'avait pas bougé après le délai fixe de 1500 ms, alors que
//  l'écriture avait fini par partir un peu plus tard) : le véhicule
//  P-R12-ORPHAN (id 1ebdf1b6-088f-4d90-840e-15904134d050) est resté créé
//  et jamais supprimé, contrairement à l'intention du geste. Ce script
//  ne fait qu'UNE chose : le supprimer, sans rien créer. Il ne porte
//  aucun document ni protocole (créé puis jamais utilisé) : sa
//  suppression ne laisse aucun orphelin neuf.
//
//  Usage : node scripts/v10/oeil/r12-nettoyage-orphan-vehicule.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-ORPHAN";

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

  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");
  await new Promise((s) => setTimeout(s, 1000));

  const ouvertSuppr = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").trim() === (kz + " · " + kz)
      || (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte '" + kz + "' introuvable (déjà nettoyée ?)" };
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Löschen"));
    if (!btn) return { ok: false, motif: "bouton 'Löschen' introuvable" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!ouvertSuppr.ok) { rapport.motif = ouvertSuppr.motif; rapport.dejaPropre = /introuvable \(déjà/.test(ouvertSuppr.motif); }
  else {
    await new Promise((s) => setTimeout(s, 500));
    const motTape = await page.evaluate(() => {
      const inp = document.querySelector(".modal input.inp[placeholder='LÖSCHEN']");
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, "LÖSCHEN");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    });
    if (!motTape) throw new Error("champ du mot de confirmation introuvable");
    await new Promise((s) => setTimeout(s, 300));
    const confirme = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".modal .m-actions button.btn-prim")].find((b) => !b.disabled);
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (!confirme) throw new Error("bouton de confirmation introuvable ou désactivé");
    await new Promise((s) => setTimeout(s, 1500));
    rapport.supprime = true;
  }

  rapport.controleFinal = await page.evaluate((kz) => {
    const encore = [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz));
    return { carteEncoreVisible: encore };
  }, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "l236-D-nettoyage-final.jpeg"), type: "jpeg", quality: 85 });
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

console.log(JSON.stringify(rapport, null, 1));
