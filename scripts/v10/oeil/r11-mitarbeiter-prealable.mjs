// ============================================================
//  V10 · R11 — L'ÉTAT DES MITARBEITER-TEST P-* (Wortlaut 174/175).
//
//  Le prealable materiel (r11-material-prealable.mjs) a mesure 0
//  Baustelle P-*. Une Baustelle P-* n'existe qu'avec un Einsatz — donc
//  un Mitarbeiter-test P-* affecte a une case. Cette sonde NE FAIT QUE
//  LIRE (la porte de l'app, window.storage.get, en tant que master) et
//  dit CE QUI EXISTE DEJA parmi les Mitarbeiter P-* et leurs documents,
//  pour que le tick ne recree jamais ce qui tient deja.
//
//  Usage : node scripts/v10/oeil/r11-mitarbeiter-prealable.mjs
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
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto")
      && document.body.innerText.includes("Showroom"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }

  const lecture = await page.evaluate(async () => {
    const out = {};
    try {
      const rep = await window.storage.get("app:stammdaten", true);
      const o = rep && rep.value ? JSON.parse(rep.value) : {};
      const ma = Array.isArray(o.mitarbeiter) ? o.mitarbeiter : [];
      const pMa = ma.filter((m) => /^P-/i.test(m.name || m.id || ""));
      out.mitarbeiterGesamt = ma.length;
      out.mitarbeiterP = pMa.map((m) => ({
        id: m.id, name: m.name, aktiv: m.aktiv,
        dokumenteAnzahl: Array.isArray(m.dokumente) ? m.dokumente.length : 0,
        dokumente: (Array.isArray(m.dokumente) ? m.dokumente : []).map((d) => ({
          typ: d.typ, gueltigBis: d.gueltigBis, status: d.status,
        })),
      }));
    } catch (e) { out.fehler = String(e).slice(0, 200); }
    return out;
  });
  rapport.lecture = lecture;
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R11-MITARBEITER-PREALABLE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
