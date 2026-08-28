// ============================================================
//  V10 · n°370 — OÙ VIVENT LES TAUX HORAIRES, MESURÉ À L'ÉCRAN.
//
//  Wortlaut 177 : avant la migration on ÉCRIT l'état AVANT — l'écran, la
//  console, le terminal du navigateur. Cette sonde le fait, en production,
//  pour les rôles qui comptent, et par les DEUX portes :
//
//   · LA PORTE DE L'APP  `window.storage.get(cle)` — celle que le code
//     utilise vraiment (leçon du n°369 : jamais une porte de laboratoire).
//   · LA PORTE REST BRUTE `GET /rest/v1/app_state?key=eq.<cle>` avec le
//     jeton de la session vivante et la clef publiable du bundle SERVI —
//     celle qu'un inconnu connecté trouve. C'est elle qui dit ce que la
//     RLS laisse passer ; l'écran n'y peut rien.
//
//  Elle NE FAIT QUE LIRE. Aucune écriture en production, jamais.
//
//  Usage : node scripts/v10/oeil/n370-lohnsaetze-probe.mjs [--marke <nom>]
//  Sortie : docs/AUTOPILOT/V10/N370-<marke>.json + le compte rendu en clair.
//  Jamais un secret, jamais un taux en clair — des NOMBRES et une EMPREINTE,
//  qui suffisent à dire « identique au centime » d'un passage à l'autre.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const iMarke = process.argv.indexOf("--marke");
const MARKE = iMarke > 0 ? process.argv[iMarke + 1] : "mesure";
const CLES = ["app:stammdaten", "state:lohnsaetze"];
const FELDER = ["loehne", "zuschlaege", "funktionsZusaetze", "dispoPin", "chefTel"];
// Le témoin négatif d'abord, puis le métier, puis le maître.
const NUR = ["verwaltung", "lohn", "master"];

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const env = readFileSync(join(repo, ".env"), "utf8");
const SB_URL = (env.match(/VITE_SUPABASE_URL\s*=\s*"?(https:\/\/[a-z0-9]+\.supabase\.co)/) || [])[1];
if (!SB_URL) throw new Error("VITE_SUPABASE_URL illisible dans .env");

// La clef publiable telle que le SITE la sert — jamais celle du .env : on
// mesure ce qu'un inconnu obtient, pas ce que le poste de dev possède.
async function clefDesBundles() {
  const html = await (await fetch("https://josan-cockpit.de/")).text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  if (!m) throw new Error("bundle d'entree introuvable dans l'index servi");
  const js = await (await fetch("https://josan-cockpit.de" + m[1])).text();
  const k = js.match(/sb_publishable_[A-Za-z0-9_-]+/);
  if (!k) throw new Error("clef publiable absente du bundle servi");
  return { bundle: m[1], clef: k[0] };
}

const empreinte = (v) => v == null ? null
  : createHash("sha256").update(String(v)).digest("hex").slice(0, 12);

const { DISPO_ALLOW } = await import("../../../src/lib/roles.js");
const pw = geheimnis();
const { bundle, clef } = await clefDesBundles();
console.log("bundle servi : " + bundle);

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { marke: MARKE, am: new Date().toISOString(), bundle, rollen: {} };

try {
  for (const r of ROLLEN.filter((x) => NUR.includes(x.drole))) {
    const ctx = await nav.createBrowserContext();
    const page = await ctx.newPage();
    const konsole = [];
    page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 220)); });
    page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 220)));
    const bericht = { konsole: [], porte_app: {}, porte_rest: {}, ecran: null };
    try {
      await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
      await new Promise((s) => setTimeout(s, 2500));
      await page.focus("input[type=email]");
      await page.keyboard.sendCharacter(r.mail);
      await page.focus("input[type=password]");
      await page.keyboard.sendCharacter(pw);
      await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      let dedans = false;
      for (let i = 0; i < 25 && !dedans; i++) {
        await new Promise((s) => setTimeout(s, 900));
        dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
      }
      if (!dedans) { bericht.fehler = "la connexion n'aboutit pas"; }
      else {
        // L'ancre du menu : on attend un FAIT, jamais un écran qui se tait (n°387).
        for (let i = 0; i < 60; i++) {
          const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto")
            && document.body.innerText.includes("Showroom"));
          if (a) break;
          await new Promise((s) => setTimeout(s, 1000));
        }
        // ---- PORTE DE L'APP : la fonction que le code appelle vraiment.
        bericht.porte_app = await page.evaluate(async (cles, felder) => {
          const out = {};
          for (const k of cles) {
            try {
              const rep = await window.storage.get(k, true);
              if (!rep || rep.value == null) { out[k] = { da: false }; continue; }
              const o = JSON.parse(rep.value);
              const f = {};
              for (const nom of felder) {
                if (o[nom] == null) { f[nom] = null; continue; }
                f[nom] = typeof o[nom] === "object" ? Object.keys(o[nom]).length : "vorhanden";
              }
              out[k] = { da: true, zeichen: rep.value.length, felder: f,
                mitarbeiter: Array.isArray(o.mitarbeiter) ? o.mitarbeiter.length : null,
                alleSchluessel: Object.keys(o).length };
            } catch (e) { out[k] = { fehler: String(e).slice(0, 160) }; }
          }
          return out;
        }, CLES, FELDER);
        // ---- PORTE REST BRUTE : ce que la RLS laisse passer, sans l'app.
        bericht.porte_rest = await page.evaluate(async (cles, felder, sbUrl, apikey) => {
          const out = {};
          let jeton = null;
          for (let i = 0; i < localStorage.length; i++) {
            const c = localStorage.key(i);
            if (!/^sb-.*-auth-token$/.test(c)) continue;
            try { jeton = JSON.parse(localStorage.getItem(c)).access_token; } catch { /* pas une session */ }
          }
          out._jeton = !!jeton;
          for (const k of cles) {
            try {
              const rep = await fetch(sbUrl + "/rest/v1/app_state?key=eq." + encodeURIComponent(k) + "&select=key,value",
                { headers: { apikey, Authorization: "Bearer " + jeton } });
              const zeilen = await rep.json();
              if (!Array.isArray(zeilen) || zeilen.length === 0) { out[k] = { status: rep.status, zeilen: 0 }; continue; }
              const roh = zeilen[0].value || "";
              const o = JSON.parse(roh);
              const f = {};
              for (const nom of felder) {
                if (o[nom] == null) { f[nom] = null; continue; }
                f[nom] = typeof o[nom] === "object" ? Object.keys(o[nom]).length : "vorhanden";
              }
              out[k] = { status: rep.status, zeilen: zeilen.length, zeichen: roh.length, felder: f };
            } catch (e) { out[k] = { fehler: String(e).slice(0, 160) }; }
          }
          return out;
        }, CLES, FELDER, SB_URL, clef);
        // ---- L'ÉCRAN : pour qui porte « loehne », les taux tels qu'ils s'affichent.
        if ((DISPO_ALLOW[r.drole] || []).includes("loehne")) {
          bericht.ecran = await page.evaluate(async () => {
            const cible = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
              .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "loehne"
                || /^\s*Stundenl(ö|oe)hne\s*$/i.test(e.innerText || ""));
            if (!cible) return { gefunden: false };
            cible.click();
            await new Promise((s) => setTimeout(s, 3500));
            const t = document.body.innerText;
            const werte = [...document.querySelectorAll("input")]
              .map((i) => i.value).filter((v) => v !== "" && /^[0-9]+([.,][0-9]+)?$/.test(v));
            return { gefunden: true, titel: /Stundenl(ö|oe)hne/i.test(t),
              gefuellteFelder: werte.length, roh: werte.join("|") };
          });
          if (bericht.ecran && bericht.ecran.roh != null) {
            bericht.ecran.empreinte = empreinte(bericht.ecran.roh);
            delete bericht.ecran.roh;   // aucun salaire en clair dans le dépôt
          }
        }
      }
    } catch (e) { bericht.fehler = String(e).slice(0, 200); }
    bericht.konsole = konsole;
    rapport.rollen[r.drole] = bericht;
    const sr = bericht.porte_rest["app:stammdaten"] || {};
    const lr = bericht.porte_rest["state:lohnsaetze"] || {};
    console.log("  " + r.drole.padEnd(12)
      + " REST app:stammdaten " + (sr.zeilen ?? "?") + " ligne(s) " + (sr.zeichen ?? "-") + " signes"
      + " · loehne=" + JSON.stringify((sr.felder || {}).loehne)
      + " zuschlaege=" + JSON.stringify((sr.felder || {}).zuschlaege)
      + " | REST state:lohnsaetze " + (lr.zeilen ?? "?") + " ligne(s)"
      + " loehne=" + JSON.stringify((lr.felder || {}).loehne)
      + " | console " + konsole.length + " erreur(s)");
    if (bericht.ecran) {
      console.log("               ecran Stundenloehne : " + (bericht.ecran.gefunden
        ? bericht.ecran.gefuellteFelder + " champs remplis, empreinte " + bericht.ecran.empreinte
        : "vue non trouvee"));
    }
    await ctx.close();
  }
} finally { await nav.close(); }

const ziel = join(repo, "docs", "AUTOPILOT", "V10", "N370-" + MARKE + ".json");
writeFileSync(ziel, JSON.stringify(rapport, null, 1));
console.log("ecrit : " + ziel);
