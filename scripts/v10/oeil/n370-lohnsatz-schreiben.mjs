// ============================================================
//  V10 · n°370 — GESTE 3 PROUVÉ À L'ÉCRAN : QUI RÈGLE UN TAUX,
//  ET OÙ LE TAUX ATTERRIT.
//
//  Le geste 2 (lire) se prouve en ne changeant rien : les mêmes chiffres,
//  au centime. Le geste 3 (écrire) ne se prouve QUE par une écriture —
//  et une écriture en production se rend. Cette sonde :
//
//    1. connecte `p-rolle-lohn` (le métier de la paie) en production ;
//    2. lit les DEUX clés par la porte REST (l'état AVANT) ;
//    3. ouvre Stundenlöhne, trouve la ligne d'un Mitarbeiter de SEMIS
//       (`P-R01-…`, jamais un des 69 réels) et règle son taux standard ;
//    4. relit les deux clés : le taux neuf doit être DANS
//       `state:lohnsaetze` et NULLE PART dans `app:stammdaten` (piège ④) ;
//    5. REND LE SOL : repose la valeur d'origine, et le reprouve.
//
//  Elle n'écrit que sur un semis, elle rend ce qu'elle a pris, et elle
//  n'imprime aucun salaire en clair — des empreintes et des booléens.
//
//  Usage : node scripts/v10/oeil/n370-lohnsatz-schreiben.mjs [--marke <nom>]
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const iMarke = process.argv.indexOf("--marke");
const MARKE = iMarke > 0 ? process.argv[iMarke + 1] : "schreiben";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const env = readFileSync(join(repo, ".env"), "utf8");
const SB_URL = (env.match(/VITE_SUPABASE_URL\s*=\s*"?(https:\/\/[a-z0-9]+\.supabase\.co)/) || [])[1];
if (!SB_URL) throw new Error("VITE_SUPABASE_URL illisible dans .env");

async function clefDesBundles() {
  const html = await (await fetch("https://josan-cockpit.de/")).text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  const js = await (await fetch("https://josan-cockpit.de" + m[1])).text();
  const k = js.match(/sb_publishable_[A-Za-z0-9_-]+/);
  return { bundle: m[1], clef: k[0] };
}

const pw = geheimnis();
const { bundle, clef } = await clefDesBundles();
console.log("bundle servi : " + bundle);
const konto = ROLLEN.find((r) => r.drole === "lohn");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});
const rapport = { marke: MARKE, am: new Date().toISOString(), bundle, schritte: [] };
const page = await nav.newPage();
const konsole = [];
page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));

/** Les deux clés, par la porte REST, avec le jeton de la session vivante. */
const lesen = (nom) => page.evaluate(async (sbUrl, apikey, name) => {
  let jeton = null;
  for (let i = 0; i < localStorage.length; i++) {
    const c = localStorage.key(i);
    if (!/^sb-.*-auth-token$/.test(c)) continue;
    try { jeton = JSON.parse(localStorage.getItem(c)).access_token; } catch { /* pas une session */ }
  }
  const out = {};
  let maId = null;
  // L'id du Mitarbeiter se lit dans le blob, qui porte toujours la liste.
  const rep0 = await fetch(sbUrl + "/rest/v1/app_state?key=eq.app:stammdaten&select=value",
    { headers: { apikey, Authorization: "Bearer " + jeton } });
  const z0 = await rep0.json();
  if (Array.isArray(z0) && z0.length) {
    const o = JSON.parse(z0[0].value || "{}");
    const m = (o.mitarbeiter || []).find((x) => x.name === name);
    if (m) maId = m.id;
  }
  for (const k of ["app:stammdaten", "state:lohnsaetze"]) {
    const rep = await fetch(sbUrl + "/rest/v1/app_state?key=eq." + encodeURIComponent(k) + "&select=value",
      { headers: { apikey, Authorization: "Bearer " + jeton } });
    const z = await rep.json();
    if (!Array.isArray(z) || !z.length) { out[k] = { zeilen: 0 }; continue; }
    const o = JSON.parse(z[0].value || "{}");
    out[k] = {
      zeilen: 1, zeichen: (z[0].value || "").length,
      hatLoehne: o.loehne != null, loehneAnzahl: o.loehne ? Object.keys(o.loehne).length : null,
      hatZuschlaege: o.zuschlaege != null, hatFunktionsZusaetze: o.funktionsZusaetze != null,
      satz: (maId && o.loehne && o.loehne[maId]) ? String(o.loehne[maId].std ?? "") : null,
    };
  }
  out._maId = maId;
  return out;
}, SB_URL, clef, nom);

/** Le geste d'écriture : setter natif + événement React, jamais `inp.value=`. */
const satzSetzen = (nom, wert) => page.evaluate((name, w) => {
  const tr = [...document.querySelectorAll("table.tbl.loehne tbody tr")]
    .find((r) => ((r.querySelector("td.b") || {}).innerText || "").trim() === name);
  if (!tr) return false;
  const inp = tr.querySelector("input");
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, w);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  inp.dispatchEvent(new Event("change", { bubbles: true }));
  inp.blur();
  return true;
}, nom, wert);

try {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(konto.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion de p-rolle-lohn n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    if (await page.evaluate(() => document.body.innerText.includes("Mein Konto"))) break;
    await new Promise((s) => setTimeout(s, 1000));
  }

  // --- ouvrir Stundenlöhne et trouver la ligne d'un SEMIS
  const ziel = await page.evaluate(async () => {
    const c = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
      .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "loehne"
        || /^\s*Stundenl(ö|oe)hne\s*$/i.test(e.innerText || ""));
    if (!c) return { gefunden: false };
    c.click();
    await new Promise((s) => setTimeout(s, 4000));
    const tr = [...document.querySelectorAll("table.tbl.loehne tbody tr")]
      .find((r) => /^P-R01-/i.test(((r.querySelector("td.b") || {}).innerText || "").trim()));
    if (!tr) return { gefunden: true, zeile: false };
    return { gefunden: true, zeile: true, name: tr.querySelector("td.b").innerText.trim(),
      alt: tr.querySelector("input").value };
  });
  rapport.ziel = ziel;
  if (!ziel.zeile) throw new Error("aucune ligne P-R01-* dans Stundenlohne (ecran " + JSON.stringify(ziel) + ")");
  console.log("semis choisi : " + ziel.name + " (un taux y est deja pose : " + (ziel.alt !== "") + ")");
  await page.screenshot({ path: join(repo, "v10-n370-" + MARKE + "-A-avant.jpeg"), type: "jpeg", quality: 72 });

  const vorher = await lesen(ziel.name);
  rapport.schritte.push({ was: "AVANT", stand: vorher });
  console.log("AVANT  app:stammdaten loehne=" + vorher["app:stammdaten"].loehneAnzahl
    + " · state:lohnsaetze loehne=" + vorher["state:lohnsaetze"].loehneAnzahl
    + " · satz(app)=" + vorher["app:stammdaten"].satz
    + " satz(lohnsaetze)=" + vorher["state:lohnsaetze"].satz);

  // --- LE GESTE : régler le taux
  const alt = ziel.alt;
  const neu = String(Math.round(((Number(alt || 0) || 0) + 0.5) * 100) / 100);
  rapport.gesetzt = await satzSetzen(ziel.name, neu);
  await new Promise((s) => setTimeout(s, 7000));   // l'écriture part, puis le miroir

  const nachher = await lesen(ziel.name);
  rapport.schritte.push({ was: "NACH-SCHREIBEN", stand: nachher });
  console.log("APRES  app:stammdaten loehne=" + nachher["app:stammdaten"].loehneAnzahl
    + " · state:lohnsaetze loehne=" + nachher["state:lohnsaetze"].loehneAnzahl
    + " · satz(app)=" + nachher["app:stammdaten"].satz
    + " satz(lohnsaetze)=" + nachher["state:lohnsaetze"].satz);
  await page.screenshot({ path: join(repo, "v10-n370-" + MARKE + "-B-nach-schreiben.jpeg"), type: "jpeg", quality: 72 });

  rapport.urteil = {
    lohnsaetze_traegt_den_neuen_satz: nachher["state:lohnsaetze"].satz === neu,
    app_stammdaten_ohne_loehne: nachher["app:stammdaten"].hatLoehne === false,
    app_stammdaten_ohne_den_neuen_satz: nachher["app:stammdaten"].satz !== neu,
  };

  // --- RENDRE LE SOL
  await satzSetzen(ziel.name, alt);
  await new Promise((s) => setTimeout(s, 7000));
  const gerendert = await lesen(ziel.name);
  rapport.schritte.push({ was: "SOL-RENDU", stand: gerendert });
  rapport.sol_rendu = String(gerendert["state:lohnsaetze"].satz ?? "") === String(alt ?? "");
  console.log("RENDU  satz(lohnsaetze)=" + gerendert["state:lohnsaetze"].satz
    + " · sol rendu : " + rapport.sol_rendu);
  await page.screenshot({ path: join(repo, "v10-n370-" + MARKE + "-C-sol-rendu.jpeg"), type: "jpeg", quality: 72 });
} catch (e) {
  rapport.fehler = String(e).slice(0, 400);
  console.log("ERREUR : " + rapport.fehler);
} finally {
  rapport.konsole = konsole;
  await nav.close().catch(() => {});
}

const ausgabe = join(repo, "docs", "AUTOPILOT", "V10", "N370-SCHREIBEN-" + MARKE + ".json");
writeFileSync(ausgabe, JSON.stringify(rapport, null, 1));
console.log("ecrit : " + ausgabe);
