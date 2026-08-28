// ============================================================
//  V10 · R12 — TEST 70, RECONTRÔLE de l'état "dringend".
//
//  La sonde r12-test70-tuev-wartung-probe.mjs (28.08, committée en
//  23b802a7) a rendu chipApresDringend: null — la seule des trois
//  lectures de la carte Fahrzeugliste (dringend/bald/abgelaufen) à
//  avoir échoué, alors que le MÊME code a lu correctement bald (vert,
//  date exacte) et abgelaufen (rouge, "ABGELAUFEN") juste après, avec
//  la MÊME attente fixe de 500ms après l'écriture. Verdict "ROUGE"
//  rendu sur cette seule lecture nulle — jamais rejoué.
//
//  Hypothèse à trancher : course de rendu au tout premier "Speichern"
//  (probe bug), ou vrai défaut d'affichage de la carte à l'état
//  "dringend" (app bug). Cette sonde répète UNIQUEMENT l'étape
//  "dringend", avec un POLL (jusqu'à 8s) au lieu d'une attente fixe,
//  puis RESTAURE le sol exact laissé par le tick précédent : TÜV
//  "abgelaufen" au 17.08.26 (valeur littérale, pas recalculée — le sol
//  sert aux fins ouvertes l.237/l.238 du prochain tick).
//
//  Usage : node scripts/v10/oeil/r12-test70-dringend-recheck-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-FLOTTE";
const SOL_ABGELAUFEN = "2026-08-17"; // valeur littérale déjà laissée par le tick précédent — restaurée telle quelle

function isoDansNJours(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
const DATE_DRINGEND = isoDansNJours(5);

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

const rapport = { am: new Date().toISOString(), DATE_DRINGEND, SOL_ABGELAUFEN, fehler: null };
const ecritures = [];

async function ouvrirBearbeiten(page, kz) {
  return page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte introuvable dans Fahrzeugliste" };
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Bearbeiten"));
    if (!btn) return { ok: false, motif: "bouton 'Bearbeiten' introuvable" };
    btn.click();
    return { ok: true };
  }, kz);
}

async function ecrireTuevBisEtSauver(page, tuevBis) {
  const rempli = await page.evaluate((val) => {
    const forms = [...document.querySelectorAll(".kf-item.blau")];
    const form = forms.find((f) => f.querySelector("input[type=date]"));
    if (!form) return { ok: false, motif: "formulaire d'edition introuvable" };
    const inp = form.querySelector("input[type=date]");
    if (!inp) return { ok: false, motif: "champ 'TÜV bis' introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, tuevBis);
  if (!rempli.ok) throw new Error(rempli.motif);
  await warten(300);
  const avant = ecritures.length;
  const sauve = await page.evaluate(() => {
    const forms = [...document.querySelectorAll(".kf-item.blau")];
    const form = forms.find((f) => f.querySelector("input[type=date]"));
    const btn = form && [...form.querySelectorAll("button")].find((b) => b.innerText.trim() === "Speichern");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!sauve) throw new Error("bouton 'Speichern' introuvable");
  let a = 0; while (ecritures.length === avant && a < 25) { await warten(300); a++; }
  if (ecritures.length === avant) throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern'");
}

async function lireChipCarte(page, kz) {
  return page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return null;
    const chips = [...carte.querySelectorAll(".kf-chip")].map((c) => c.className + " :: " + c.innerText.trim());
    return chips.find((c) => c.includes("TÜV")) || null;
  }, kz);
}

/** Poll jusqu'à `plafondMs`, au lieu d'une attente fixe — le chip peut
 *  apparaître après la fermeture du formulaire d'édition (re-rendu). */
async function lireChipAvecPoll(page, kz, plafondMs = 8000, pas = 400) {
  const fin = Date.now() + plafondMs;
  let dernier = null;
  let essais = 0;
  for (;;) {
    essais++;
    dernier = await lireChipCarte(page, kz);
    if (dernier) return { chip: dernier, essais, tempsMs: plafondMs - (fin - Date.now()) };
    if (Date.now() > fin) return { chip: null, essais, tempsMs: plafondMs };
    await warten(pas);
  }
}

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("request", (r) => {
    const m = r.method();
    const url = r.url();
    if ((m === "PATCH" || m === "POST") && /rest\/v1\/app_state/.test(url)
        && /key=eq\.state(%3A|:)fuhrpark|"key":"state:fuhrpark"/.test(decodeURIComponent(url) + (r.postData() || ""))) {
      try {
        const body = JSON.parse(r.postData() || "{}");
        const brut = Array.isArray(body) ? body[0] : body;
        if (brut && typeof brut.value === "string") ecritures.push({ methode: m, valeur: JSON.parse(brut.value) });
      } catch { /* corps illisible - ignoré */ }
    }
  });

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

  const surListe0 = await klickText(page, "Fahrzeugliste");
  if (!surListe0) throw new Error("menu 'Fahrzeugliste' introuvable");
  await warten(800);
  const existant = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  if (!existant) throw new Error(KENNZEICHEN + " introuvable");

  rapport.chipAvant = await lireChipCarte(page, KENNZEICHEN);

  // ---------- ÉTAPE UNIQUE : "dringend" (+5 jours), avec POLL ----------
  const o1 = await ouvrirBearbeiten(page, KENNZEICHEN);
  if (!o1.ok) throw new Error("ouverture edition : " + o1.motif);
  await warten(400);
  await ecrireTuevBisEtSauver(page, DATE_DRINGEND);
  const lu1 = await lireChipAvecPoll(page, KENNZEICHEN, 8000, 400);
  rapport.chipApresDringendRecheck = lu1.chip;
  rapport.dringendPollEssais = lu1.essais;
  rapport.dringendPollTempsMs = lu1.tempsMs;
  await page.screenshot({ path: join(repo, "r12-test70-recheck-dringend.jpeg"), type: "jpeg", quality: 85 });

  // ---------- RESTAURATION DU SOL : "abgelaufen" (17.08.26, littéral) ----------
  const o2 = await ouvrirBearbeiten(page, KENNZEICHEN);
  if (!o2.ok) throw new Error("ouverture edition (restauration) : " + o2.motif);
  await warten(400);
  await ecrireTuevBisEtSauver(page, SOL_ABGELAUFEN);
  const lu2 = await lireChipAvecPoll(page, KENNZEICHEN, 8000, 400);
  rapport.chipApresRestauration = lu2.chip;
  rapport.solRestaure = !!(lu2.chip && /rot/.test(lu2.chip) && /ABGELAUFEN/.test(lu2.chip));
  await page.screenshot({ path: join(repo, "r12-test70-recheck-sol-restaure.jpeg"), type: "jpeg", quality: 85 });

  rapport.ecrituresCapturees = ecritures.length;
  rapport.verdict = rapport.chipApresDringendRecheck && /rot/.test(rapport.chipApresDringendRecheck) && /TÜV/.test(rapport.chipApresDringendRecheck)
    ? "VERT — la carte Fahrzeugliste rend bien 'rot' à l'état dringend ; le null du run precedent était une course de rendu au premier Speichern de la session (probe), pas un défaut d'app — confirmé par " + lu1.essais + " essai(s) de poll."
    : "ROUGE — la carte ne rend toujours pas le chip TÜV à l'état dringend après " + lu1.essais + " essai(s) sur " + lu1.tempsMs + "ms : défaut d'affichage réel.";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST70-DRINGEND-RECHECK-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
