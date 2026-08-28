// ============================================================
//  V10 · R12 — TEST 71, LE PERMIS EXPIRÉ À LA PORTE DE ZUORDNUNG (SOFORT).
//
//  Ce que les tickets précédents ont déjà prouvé à l'écran (BAUJOURNAL,
//  28.08) : les TROIS portes du Wortlaut 170 refusent un permis ABSENT
//  (Daniel Hebinger sur la porte SOFORT et la porte "Neue Periode",
//  P-R01-TEILZEIT80 sur la porte "protokollAnlegen"/uebernahme, K-0096).
//  AUCUNE des trois n'a encore été mesurée avec un permis ABGELAUFEN
//  (expiré) — l'autre moitié du Wortlaut 170 ("l'absent refuse comme
//  le périmé") et l'étalon n°332 ("le refus porte SA date", logic.js
//  l.541 : `seit = ... (${fsAkte.gueltigBis})` — QUE pour le cas
//  "abgelaufen", jamais pour "fehlt").
//
//  Geste, sur la porte SOFORT (la plus simple, ZuordnungKarte l.426) :
//  ① Führerscheine — P-R01-VOLLZEIT porte déjà une fiche VALABLE
//     (P-R12-FS-0001, gültig bis 2029-12-31, posée par le TEST 72,
//     K-0096) : on la fait EXPIRER (gültig bis = hier), Speichern.
//  ② Auto ↔ Mitarbeiter — sur un véhicule LIBRE (P-R12-PROTOKOLL, rendu
//     libre par le TEST 72), sélectionner P-R01-VOLLZEIT comme "Aktueller
//     Fahrer (sofort)". Lire le toast : doit nommer l'homme, dire
//     "Führerschein abgelaufen" ET porter LA DATE EXACTE (hier), zéro
//     écriture réseau (le refus est synchrone, avant tout appel à
//     `zuordnen()` — FuhrparkBereich.jsx l.413-428).
//  ③ RESTAURATION — la fiche P-R01-VOLLZEIT reprend EXACTEMENT
//     2029-12-31 (valeur littérale, comme le sol TÜV du TEST 70) : le
//     témoin doit rester utilisable, valide, pour la suite de la
//     campagne (TEST 72 le réutilise).
//
//  Contrat (tick MESURE) : aucune ligne de code touchée. Un défaut ici
//  s'écrit au registre, il ne se corrige pas dans ce tick.
//
//  Usage : node scripts/v10/oeil/r12-test71-permis-abgelaufen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

const MA_GUELTIG = "P-R01-VOLLZEIT";
const FZ_LIBRE = "P-R12-PROTOKOLL";
const FS_BIS_VALIDE = "2029-12-31"; // sol posé par le TEST 72 (K-0096) — restauré tel quel
function hier() {
  const d = new Date(); d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}
const FS_BIS_EXPIRE = hier();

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

const PROFIL = join(homedir(), "JosanV10", "tmp-profils", "r12-test71-" + process.pid);
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), MA_GUELTIG, FZ_LIBRE, FS_BIS_VALIDE, FS_BIS_EXPIRE, fehler: null };
const ecritures = [];

async function ouvrirFuehrerscheinEdit(page, nom) {
  return page.evaluate((nom) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const ligne = lignes.find((l) => (l.querySelector("td.b")?.innerText || "") === nom);
    if (!ligne) return { ok: false, motif: "ligne introuvable dans FÜHRERSCHEIN-DATENBANK" };
    const cells = [...ligne.querySelectorAll("td")].map((c) => c.innerText.trim());
    const btn = ligne.querySelector("button.linkbtn");
    if (!btn) return { ok: false, motif: "bouton d'édition introuvable" };
    btn.click();
    return { ok: true, avant: { nr: cells[1], klasse: cells[2], bis: cells[3], statut: cells[4] } };
  }, nom);
}

async function ecrireGueltigBisEtSauver(page, bis) {
  const rempli = await page.evaluate((bis) => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, motif: "formulaire Führerschein introuvable" };
    const bisInp = [...form.querySelectorAll("input")].find((i) => i.type === "date");
    if (!bisInp) return { ok: false, motif: "champ 'Gültig bis' introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(bisInp, bis);
    bisInp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, bis);
  if (!rempli.ok) throw new Error(rempli.motif);
  await warten(300);
  const avant = ecritures.length;
  const sauve = await page.evaluate(() => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    const conteneur = form && form.closest(".kf-item.blau");
    const btn = conteneur && [...conteneur.querySelectorAll("button")].find((b) => b.innerText.trim() === "Speichern");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!sauve) throw new Error("bouton 'Speichern' (Führerschein) introuvable");
  let a = 0; while (ecritures.length === avant && a < 25) { await warten(300); a++; }
  if (ecritures.length === avant) throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern' Führerschein");
}

async function lireLigneFuehrerschein(page, nom) {
  return page.evaluate((nom) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const ligne = lignes.find((l) => (l.querySelector("td.b")?.innerText || "") === nom);
    if (!ligne) return null;
    const cells = [...ligne.querySelectorAll("td")].map((c) => c.innerText.trim());
    return { nr: cells[1], klasse: cells[2], bis: cells[3], statut: cells[4] };
  }, nom);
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

  // ---------- ① FÜHRERSCHEINE : faire expirer P-R01-VOLLZEIT ----------
  const surFs = await klickText(page, "Führerscheine");
  if (!surFs) throw new Error("menu 'Führerscheine' introuvable");
  await warten(1000);
  // filtre pour éviter de scroller 75 lignes
  await page.evaluate((q) => {
    const inp = document.querySelector("input.inp.search");
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, q);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, MA_GUELTIG);
  await warten(400);

  const o1 = await ouvrirFuehrerscheinEdit(page, MA_GUELTIG);
  if (!o1.ok) throw new Error("ouverture édition Führerschein (avant) : " + o1.motif);
  rapport.fuehrerscheinAvant = o1.avant;
  await warten(400);
  await ecrireGueltigBisEtSauver(page, FS_BIS_EXPIRE);
  rapport.fuehrerscheinApresExpiration = await lireLigneFuehrerschein(page, MA_GUELTIG);
  await page.screenshot({ path: join(repo, "r12-test71-A-fuehrerschein-expire.jpeg"), type: "jpeg", quality: 85 });

  // ---------- ② AUTO ↔ MITARBEITER : tenter la Zuordnung SOFORT ----------
  const surZuo = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surZuo) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  await warten(1000);

  const etatAvant = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { trouve: false };
    const sel = carte.querySelector("select.inp");
    return { trouve: true, selectValeur: sel ? sel.value : null, libre: sel ? sel.value === "" : null };
  }, FZ_LIBRE);
  rapport.vehiculeAvant = etatAvant;
  if (!etatAvant.trouve) throw new Error(FZ_LIBRE + " introuvable dans Auto ↔ Mitarbeiter");
  if (!etatAvant.libre) throw new Error(FZ_LIBRE + " n'est pas libre (selectValeur=" + etatAvant.selectValeur + ") — condition préalable rompue");

  const ecrituresAvantTentative = ecritures.length;
  const optionValue = await page.evaluate((kz, nom) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = carte && carte.querySelector("select.inp");
    if (!sel) return null;
    const opt = [...sel.options].find((o) => o.text.includes(nom));
    return opt ? opt.value : null;
  }, FZ_LIBRE, MA_GUELTIG);
  if (!optionValue) throw new Error(MA_GUELTIG + " absent des options du select (carte " + FZ_LIBRE + ")");

  await page.evaluate((kz, valeur) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = carte.querySelector("select.inp");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, valeur);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, FZ_LIBRE, optionValue);
  await warten(1200);

  rapport.toastApresTentative = await page.evaluate(() =>
    [...document.querySelectorAll(".toast")].map((t) => t.textContent));
  rapport.ecrituresApresTentative = ecritures.length - ecrituresAvantTentative;
  rapport.vehiculeApresTentative = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = carte && carte.querySelector("select.inp");
    return sel ? sel.value : null;
  }, FZ_LIBRE);
  await page.screenshot({ path: join(repo, "r12-test71-B-zuordnung-refus-abgelaufen.jpeg"), type: "jpeg", quality: 85 });

  // ---------- ③ RESTAURATION : P-R01-VOLLZEIT reprend 2029-12-31 ----------
  const surFs2 = await klickText(page, "Führerscheine");
  if (!surFs2) throw new Error("menu 'Führerscheine' introuvable (restauration)");
  await warten(1000);
  await page.evaluate((q) => {
    const inp = document.querySelector("input.inp.search");
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, q);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, MA_GUELTIG);
  await warten(400);
  const o2 = await ouvrirFuehrerscheinEdit(page, MA_GUELTIG);
  if (!o2.ok) throw new Error("ouverture édition Führerschein (restauration) : " + o2.motif);
  await warten(400);
  await ecrireGueltigBisEtSauver(page, FS_BIS_VALIDE);
  rapport.fuehrerscheinApresRestauration = await lireLigneFuehrerschein(page, MA_GUELTIG);
  rapport.solRestaure = !!(rapport.fuehrerscheinApresRestauration
    && rapport.fuehrerscheinApresRestauration.bis === FS_BIS_VALIDE
    && /gültig/i.test(rapport.fuehrerscheinApresRestauration.statut));
  await page.screenshot({ path: join(repo, "r12-test71-C-fuehrerschein-restaure.jpeg"), type: "jpeg", quality: 85 });

  rapport.ecrituresTotales = ecritures.length;
  const toastNommeHomme = (rapport.toastApresTentative || []).some((t) => t.includes(MA_GUELTIG) || t.includes("Führerschein abgelaufen"));
  const toastPorteDate = (rapport.toastApresTentative || []).some((t) => t.includes(FS_BIS_EXPIRE));
  const vehiculeResteLibr = rapport.vehiculeApresTentative === "";
  rapport.verdict =
    (rapport.ecrituresApresTentative === 0 && toastNommeHomme && toastPorteDate && vehiculeResteLibr && rapport.solRestaure)
      ? "VERT — la porte SOFORT (Zuordnung) refuse un permis ABGELAUFEN, le toast nomme le motif ET porte la date exacte (" + FS_BIS_EXPIRE + "), zéro écriture réseau, le véhicule reste libre. Sol restauré (" + MA_GUELTIG + " · " + FS_BIS_VALIDE + " · gültig)."
      : "ROUGE — écart mesuré, voir le détail (ecrituresApresTentative=" + rapport.ecrituresApresTentative
        + ", toastNommeHomme=" + toastNommeHomme + ", toastPorteDate=" + toastPorteDate
        + ", vehiculeResteLibre=" + vehiculeResteLibr + ", solRestaure=" + rapport.solRestaure + ").";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST71-PERMIS-ABGELAUFEN-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
