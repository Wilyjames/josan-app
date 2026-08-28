// ============================================================
//  V10 · R07 — PREALABLE : LE CATALOGUE DOKUMENTTYPEN ET LES P-* EXISTANTS.
//
//  NE FAIT QUE LIRE (window.storage.get, en tant que master). Dit ce qui
//  existe deja avant que ce tick ne fabrique quoi que ce soit, pour ne
//  jamais recreer ce qui tient deja (meme doctrine que r11-mitarbeiter-
//  prealable.mjs).
//
//  Usage : node scripts/v10/oeil/r07-prealable.mjs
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
      const repV = await window.storage.get("state:verwaltung", true);
      const v = repV && repV.value ? JSON.parse(repV.value) : {};
      out.dokumentTypenAnzahl = Array.isArray(v.dokumentTypen) ? v.dokumentTypen.length : null;
      out.dokumentTypen = (Array.isArray(v.dokumentTypen) ? v.dokumentTypen : []).map((t) => ({
        id: t.id, name: t.name, pflicht: t.pflicht ?? t.istVoraussetzung ?? null,
        funktionen: t.funktionen || t.jeFunktion || null,
      }));
      const repS = await window.storage.get("app:stammdaten", true);
      const s = repS && repS.value ? JSON.parse(repS.value) : {};
      const ma = Array.isArray(s.mitarbeiter) ? s.mitarbeiter : [];
      const pMa = ma.filter((m) => /^P-/i.test(m.name || m.id || ""));
      out.mitarbeiterGesamt = ma.length;
      const maDok = Array.isArray(v.maDokumente) ? v.maDokumente : [];
      const schulungen = Array.isArray(v.schulungen) ? v.schulungen : [];
      const typNamen = {};
      for (const t of (Array.isArray(v.dokumentTypen) ? v.dokumentTypen : [])) typNamen[t.id] = t.name;
      out.mitarbeiterP = pMa.map((m) => {
        const docs = maDok.filter((d) => d.mitarbeiterId === m.id && !d.deletedAt);
        return {
          id: m.id, name: m.name, aktiv: m.aktiv,
          dokumenteAnzahl: docs.length,
          dokumente: docs.map((d) => ({
            typ: typNamen[d.typId] || d.typId, ablaufAm: d.ablaufAm,
            pruefungStatus: (d.pruefung && d.pruefung.status) || "ungeprueft",
          })),
          schulungenAnzahl: schulungen.filter((sc) => sc.mitarbeiterId === m.id).length,
        };
      });
      out.dokumentRegel = s.dokumentRegel || null;
      out.maDokumenteGesamt = maDok.length;
      out.schulungenGesamt = schulungen.length;
      out.kostenPositionenGesamt = Array.isArray(v.kostenPositionen) ? v.kostenPositionen.length : null;
    } catch (e) { out.fehler = String(e).slice(0, 300); }
    return out;
  });
  rapport.lecture = lecture;
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-PREALABLE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
