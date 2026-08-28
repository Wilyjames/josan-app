// ============================================================
//  V10 · R12 — TEST 70 (Flotte, TÜV, Wartung), À L'ÉCRAN.
//
//  Dossier R12, "CE QUI RESTE" : TEST 70 jamais rejoué depuis que
//  P-R12-FLOTTE existe (créé par TEST 73, TÜV pas encore renseigné).
//  Le CODE porte DEUX échelles distinctes pour la même date : la
//  Fahrzeugliste (chip TÜV-Ampel, tuevInfo, seuils 30/7 jours) et
//  l'onglet "TÜV & Wartung" (WartungTab, tuevWartungInfo, seuils
//  60/30 jours, doctrine "J-60/J-30"). Cette sonde prouve les DEUX
//  échelles séparément, sur la MÊME date à chaque étape, pour rendre
//  visible le différentiel voulu (une alerte plus précoce dans
//  "TÜV & Wartung", une couleur plus stricte sur la carte).
//
//  Trois états successifs de tuevBis sur P-R12-FLOTTE :
//   1) +5 jours  — "dringend" des DEUX côtés (rot/rot)
//   2) +45 jours — "ok" (vert) sur la carte, "bald" (orange) côté Wartung
//   3) -10 jours — "abgelaufen" des DEUX côtés (rot/rot), état FINAL,
//      laissé exprès : sert de sol pour les fins ouvertes l.237/l.238
//      (TÜV expiré sur les surfaces comptables, Fahrgemeinschaft/
//      Kraftstoff) que le prochain tick pourra rejouer sans refabriquer.
//
//  Bonus dans le même geste (l.237, "poursuite" Wortlaut 176) : une
//  fois le TÜV expiré posé, ouverture des DEUX formulaires d'écriture
//  comptable du Fuhrpark (Kfz-Kosten, Ereignisse) avec P-R12-FLOTTE
//  sélectionné — cherche un signal TÜV dans le DOM du formulaire.
//
//  Usage : node scripts/v10/oeil/r12-test70-tuev-wartung-probe.mjs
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
const KENNZEICHEN = "P-R12-FLOTTE";

function isoDansNJours(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
const DATE_DRINGEND = isoDansNJours(5);
const DATE_BALD = isoDansNJours(45);
const DATE_ABGELAUFEN = isoDansNJours(-10);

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

const rapport = { am: new Date().toISOString(), dates: { DATE_DRINGEND, DATE_BALD, DATE_ABGELAUFEN }, fehler: null };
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
  await new Promise((s) => setTimeout(s, 300));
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
  let a = 0; while (ecritures.length === avant && a < 25) { await new Promise((s) => setTimeout(s, 300)); a++; }
  if (ecritures.length === avant) throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern'");
  await new Promise((s) => setTimeout(s, 500));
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
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error") console_.push(m.text().slice(0, 300)); });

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

  // ---------- 0) LE VÉHICULE EXISTE-T-IL (posé par TEST 73) ? ----------
  const surListe0 = await klickText(page, "Fahrzeugliste");
  if (!surListe0) throw new Error("menu 'Fahrzeugliste' introuvable");
  await new Promise((s) => setTimeout(s, 800));
  rapport.vehiculeExistant = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  if (!rapport.vehiculeExistant) throw new Error(KENNZEICHEN + " introuvable — TEST 73 devait l'avoir créé");

  rapport.tuevAvant = await lireChipCarte(page, KENNZEICHEN);

  // ---------- 1) ÉTAT "DRINGEND" (+5 jours) : rot des DEUX côtés ----------
  const o1 = await ouvrirBearbeiten(page, KENNZEICHEN);
  if (!o1.ok) throw new Error("étape dringend : " + o1.motif);
  await new Promise((s) => setTimeout(s, 400));
  await ecrireTuevBisEtSauver(page, DATE_DRINGEND);
  rapport.chipApresDringend = await lireChipCarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-A-dringend-liste.jpeg"), type: "jpeg", quality: 85 });

  const surWartung1 = await klickText(page, "TÜV & Wartung");
  if (!surWartung1) throw new Error("menu 'TÜV & Wartung' introuvable");
  await new Promise((s) => setTimeout(s, 800));
  rapport.wartungApresDringend = await page.evaluate((kz) => {
    const items = [...document.querySelectorAll(".kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    return it ? { classe: it.className, texte: it.innerText.replace(/\s+/g, " ").trim() } : null;
  }, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-B-dringend-wartung.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 2) ÉTAT "BALD" (+45 jours) : vert carte / orange Wartung ----------
  const surListe2 = await klickText(page, "Fahrzeugliste");
  if (!surListe2) throw new Error("retour 'Fahrzeugliste' (bald) introuvable");
  await new Promise((s) => setTimeout(s, 800));
  const o2 = await ouvrirBearbeiten(page, KENNZEICHEN);
  if (!o2.ok) throw new Error("étape bald : " + o2.motif);
  await new Promise((s) => setTimeout(s, 400));
  await ecrireTuevBisEtSauver(page, DATE_BALD);
  rapport.chipApresBald = await lireChipCarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-C-bald-liste.jpeg"), type: "jpeg", quality: 85 });

  const surWartung2 = await klickText(page, "TÜV & Wartung");
  if (!surWartung2) throw new Error("menu 'TÜV & Wartung' (bald) introuvable");
  await new Promise((s) => setTimeout(s, 800));
  rapport.wartungApresBald = await page.evaluate((kz) => {
    const items = [...document.querySelectorAll(".kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    return it ? { classe: it.className, texte: it.innerText.replace(/\s+/g, " ").trim() } : null;
  }, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-D-bald-wartung.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 3) ÉTAT FINAL "ABGELAUFEN" (-10 jours) ----------
  const surListe3 = await klickText(page, "Fahrzeugliste");
  if (!surListe3) throw new Error("retour 'Fahrzeugliste' (abgelaufen) introuvable");
  await new Promise((s) => setTimeout(s, 800));
  const o3 = await ouvrirBearbeiten(page, KENNZEICHEN);
  if (!o3.ok) throw new Error("étape abgelaufen : " + o3.motif);
  await new Promise((s) => setTimeout(s, 400));
  await ecrireTuevBisEtSauver(page, DATE_ABGELAUFEN);
  rapport.chipApresAbgelaufen = await lireChipCarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-E-abgelaufen-liste.jpeg"), type: "jpeg", quality: 85 });

  const surWartung3 = await klickText(page, "TÜV & Wartung");
  if (!surWartung3) throw new Error("menu 'TÜV & Wartung' (abgelaufen) introuvable");
  await new Promise((s) => setTimeout(s, 800));
  rapport.wartungApresAbgelaufen = await page.evaluate((kz) => {
    const items = [...document.querySelectorAll(".kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    return it ? { classe: it.className, texte: it.innerText.replace(/\s+/g, " ").trim() } : null;
  }, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-F-abgelaufen-wartung.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 4) l.237 — SURFACES D'ÉCRITURE COMPTABLE : signal TÜV ? ----------
  const surKosten = await klickText(page, "Kfz-Kosten");
  if (!surKosten) throw new Error("menu 'Kfz-Kosten' introuvable");
  await new Promise((s) => setTimeout(s, 800));
  const ouvertKosten = await klickText(page, "Kfz-Kosten", { genau: false });
  await new Promise((s) => setTimeout(s, 400));
  rapport.formulaireKfzKostenOuvert = await page.evaluate(() => !!document.querySelector(".kf-item.blau .fp-form"));
  if (rapport.formulaireKfzKostenOuvert) {
    const okFz = await page.evaluate((kz) => {
      const form = document.querySelector(".kf-item.blau .fp-form");
      const sel = form && [...form.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.text.includes(kz)));
      if (!sel) return false;
      const opt = [...sel.options].find((o) => o.text.includes(kz));
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, KENNZEICHEN);
    rapport.kfzKostenFahrzeugChoisi = okFz;
    await new Promise((s) => setTimeout(s, 300));
    rapport.kfzKostenTexteFormulaire = await page.evaluate(() => {
      const form = document.querySelector(".kf-item.blau");
      return form ? form.innerText.replace(/\s+/g, " ").trim() : null;
    });
    rapport.kfzKostenSignaleTuev = /TÜV/i.test(rapport.kfzKostenTexteFormulaire || "");
    await page.screenshot({ path: join(repo, "r12-test70-G-kfzkosten-formulaire.jpeg"), type: "jpeg", quality: 85 });
    await klickText(page, "Abbrechen");
  }

  const surEreignisse = await klickText(page, "Ereignisse");
  if (!surEreignisse) throw new Error("menu 'Ereignisse' introuvable");
  await new Promise((s) => setTimeout(s, 800));
  const ouvertEreignis = await klickText(page, "＋ Ereignis", { genau: false });
  await new Promise((s) => setTimeout(s, 400));
  rapport.formulaireEreignisOuvert = await page.evaluate(() => !!document.querySelector(".kf-item.blau .fp-form"));
  if (rapport.formulaireEreignisOuvert) {
    const okFz2 = await page.evaluate((kz) => {
      const form = document.querySelector(".kf-item.blau .fp-form");
      const sel = form && [...form.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.text.includes(kz)));
      if (!sel) return false;
      const opt = [...sel.options].find((o) => o.text.includes(kz));
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, KENNZEICHEN);
    rapport.ereignisFahrzeugChoisi = okFz2;
    await new Promise((s) => setTimeout(s, 300));
    rapport.ereignisTexteFormulaire = await page.evaluate(() => {
      const form = document.querySelector(".kf-item.blau");
      return form ? form.innerText.replace(/\s+/g, " ").trim() : null;
    });
    rapport.ereignisSignaleTuev = /TÜV/i.test(rapport.ereignisTexteFormulaire || "");
    await page.screenshot({ path: join(repo, "r12-test70-H-ereignis-formulaire.jpeg"), type: "jpeg", quality: 85 });
    await klickText(page, "Abbrechen");
  }

  // ---------- 5) LE VERDICT ----------
  rapport.ecrituresCapturees = ecritures.length;
  rapport.erreursConsole = console_.slice(0, 20);

  const dringendOk = rapport.chipApresDringend && /rot/.test(rapport.chipApresDringend) && /TÜV/.test(rapport.chipApresDringend)
    && rapport.wartungApresDringend && /\brot\b/.test(rapport.wartungApresDringend.classe);
  const baldOk = rapport.chipApresBald && /gruen/.test(rapport.chipApresBald)
    && rapport.wartungApresBald && /\borange\b/.test(rapport.wartungApresBald.classe);
  const abgelaufenOk = rapport.chipApresAbgelaufen && /rot/.test(rapport.chipApresAbgelaufen) && /abgelaufen/.test(rapport.chipApresAbgelaufen)
    && rapport.wartungApresAbgelaufen && /\brot\b/.test(rapport.wartungApresAbgelaufen.classe) && /abgelaufen/i.test(rapport.wartungApresAbgelaufen.texte);
  const l237Confirme = rapport.formulaireKfzKostenOuvert && rapport.kfzKostenFahrzeugChoisi && rapport.kfzKostenSignaleTuev === false
    && rapport.formulaireEreignisOuvert && rapport.ereignisFahrzeugChoisi && rapport.ereignisSignaleTuev === false;

  rapport.verdictEchelons = (dringendOk && baldOk && abgelaufenOk)
    ? "VERT — TEST 70 : les trois états TÜV (dringend/bald/abgelaufen) rendent la bonne couleur sur les DEUX surfaces (Fahrzeugliste seuils 30/7j, TÜV & Wartung seuils 60/30j), différentiel bald confirmé (vert carte / orange Wartung sur la même date)."
    : "ROUGE — voir chipApresDringend/chipApresBald/chipApresAbgelaufen/wartungApres*";
  rapport.verdictL237 = l237Confirme
    ? "CONFIRMÉ À L'ÉCRAN — ni Kfz-Kosten ni Ereignisse ne portent le moindre signal TÜV alors que P-R12-FLOTTE (sélectionné dans les deux formulaires) a un TÜV expiré depuis 10 jours."
    : "NON CONCLUANT — voir formulaireKfzKostenOuvert/formulaireEreignisOuvert/*SignaleTuev";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST70-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
