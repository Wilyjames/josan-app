// ============================================================
//  V10 · R12 — RECONNAISSANCE avant TEST 72 (Übergabe-Protokolle,
//  self-service QR). Lecture SEULE (window.storage, master) : le
//  véhicule P-R12-FLOTTE existe-t-il et est-il libre ? un Mitarbeiter
//  P-* porte-t-il déjà un Führerschein valable ?
//
//  03.09.2026 — ADAPTATION (doctrine du banc v10.keine-sonde-friert-ein-
//  datum-ein, 02.09) : « valable » ne s'écrit pas dans une date en dur, il se
//  DÉDUIT de l'horloge du run. La reco rendait `gueltigBis` brut et laissait
//  celui qui la relit comparer de tête ; elle rend maintenant `gueltigJetzt`
//  (mesuré contre `new Date()`) et, pour le véhicule, `tuevAbgelaufen` — Q27
//  (décision du 02.09) fait porter aux <select> de Kfz-Kosten / Versicherung /
//  Ereignisse la marque « — ⚠ TÜV abgelaufen », et P-R12-FLOTTE est justement
//  le véhicule dont le TÜV reste délibérément dépassé (K-0082).
//
//  Usage : node scripts/v10/oeil/r12-test72-recon-probe.mjs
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
  // 03.09 : les deux sondes soeurs (TEST 72/73) posent 60 s ; celle-ci gardait
  // les 30 s par defaut de puppeteer et rougissait la premiere sous charge.
  page.setDefaultNavigationTimeout(60000);
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // 03.09 : `querySelector(...).click()` sur un bouton absent jetait
  // « Cannot read properties of null » — une panne d'ECRAN dite en langage de
  // moteur. Le motif se nomme.
  const soumis = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!soumis) throw new Error("bouton de soumission du formulaire de connexion introuvable");
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }

  // 03.09 : l'horloge du RUN entre dans la page — aucune date de validité
  // n'est écrite ici, elles sont toutes comparées à ce jour-là.
  const heuteIso = new Date().toISOString().slice(0, 10);
  const lecture = await page.evaluate(async (heute) => {
    const out = { gemessenAm: heute };
    try {
      const repSd = await window.storage.get("app:stammdaten", true);
      const sd = repSd && repSd.value ? JSON.parse(repSd.value) : {};
      const ma = Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [];
      out.mitarbeiterGesamt = ma.length;
      out.mitarbeiterP = ma.filter((m) => /^P-/i.test(m.name || "")).map((m) => ({ id: m.id, name: m.name, tel: m.tel || m.telefon || null }));

      const repFp = await window.storage.get("state:fuhrpark", true);
      const fp = repFp && repFp.value ? JSON.parse(repFp.value) : {};
      const fahrzeuge = Array.isArray(fp.fahrzeuge) ? fp.fahrzeuge : [];
      out.fahrzeugeGesamt = fahrzeuge.length;
      const flotte = fahrzeuge.find((f) => f.kennzeichen === "P-R12-FLOTTE");
      // Q27 (02.09) : le TÜV dépassé se DIT dans les <select> (« — ⚠ TÜV
      // abgelaufen ») sans rien refuser. P-R12-FLOTTE porte ce TÜV dépassé
      // exprès (K-0082) : la reco le nomme, pour que la sonde TEST 73 ne
      // prenne pas la marque du label pour un véhicule introuvable.
      out.pR12Flotte = flotte ? {
        id: flotte.id, mitarbeiterId: flotte.mitarbeiterId, tuevBis: flotte.tuevBis || null,
        tuevAbgelaufen: flotte.tuevBis ? flotte.tuevBis < heute : null,
      } : null;
      out.fuehrerscheineAnzahl = Object.keys(fp.fuehrerscheine || {}).length;
      // Le nom associé à chaque fiche Führerschein, pour repérer un P-* déjà prêt.
      // `gueltigJetzt` se mesure contre l'horloge du run, jamais contre une
      // date écrite ici : une fiche « valable » l'est AUJOURD'HUI ou ne l'est pas.
      out.fuehrerscheineParMa = Object.entries(fp.fuehrerscheine || {}).map(([maId, fs]) => {
        const m = ma.find((x) => x.id === maId);
        return {
          maId, name: m ? m.name : "(orphelin)", nummer: fs.nummer || null,
          gueltigBis: fs.gueltigBis || null,
          gueltigJetzt: fs.gueltigBis ? fs.gueltigBis >= heute : null,
        };
      });
      out.pStarMitGueltigemFs = out.fuehrerscheineParMa
        .filter((f) => /^P-/i.test(f.name || "") && f.gueltigJetzt === true).map((f) => f.name);
    } catch (e) { out.fehler = String(e).slice(0, 300); }
    return out;
  }, heuteIso);
  rapport.lecture = lecture;
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST72-RECON-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
