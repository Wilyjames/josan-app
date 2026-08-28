// ============================================================
//  V10 · R12 — RUBRIQUE A5 (LES BORDS) : « un permis qui expire LE
//  jour de la Schicht (frontière de la date jugée) ». Le dossier
//  R12 nomme ce bord explicitement, et sa rubrique A12 (LE TEMPS)
//  écrit l'attente : « le permis jugé à la date de la SCHICHT ».
//
//  Hypothèse de lecture du code (logic.js#fuehrerscheinStatus,
//  FuhrparkBereich.jsx#fsVon/fsRefus, repository.js#zuordnungPeriodeSpeichern) :
//  la validité du permis est TOUJOURS jugée à `new Date()` (l'instant
//  du clic), JAMAIS à la date `von` de la période demandée. Un permis
//  valable AUJOURD'HUI mais qui aura expiré avant le début d'une
//  période future devrait donc, si l'hypothèse tient, être accepté à
//  tort par la porte « Neue Periode ».
//
//  Geste, sur DA-AB 1350 (fixture déjà établie par K-0124/K-0125/
//  K-0129/K-0132, VERFÜGBAR) :
//  ① Führerscheine — P-R01-VOLLZEIT (fiche P-R12-FS-0001, gültig bis
//     2029-12-31) : gültig bis = DEMAIN (valable aujourd'hui, expire
//     demain).
//  ② Auto ↔ Mitarbeiter — « Neue Periode », von = J+5, bis = J+10
//     (période entièrement APRÈS l'expiration du permis). Période
//     BORNÉE (bis rempli) : n'affecte pas le conducteur courant, pure
//     historique, donc réversible par suppression de l'entrée.
//  ③ Lire le toast et compter les écritures réseau non-GET.
//  ④ RESTAURATION — supprimer l'entrée d'historique ajoutée (🗑
//     löschen) et remettre gültig bis = 2029-12-31.
//
//  Contrat (tick MESURE) : aucune ligne de code touchée. Un défaut
//  ici s'écrit au registre, il ne se corrige pas dans ce tick.
//
//  Usage : node scripts/v10/oeil/r12-a5-permis-expire-pendant-periode-probe.mjs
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
const KENNZEICHEN = "DA-AB 1350";
const FS_BIS_VALIDE = "2029-12-31"; // sol posé par K-0124/K-0132 — restauré tel quel
function jourPlus(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
const FS_BIS_DEMAIN = jourPlus(1);   // valable AUJOURD'HUI, expire DEMAIN
const PERIODE_VON = jourPlus(5);     // entièrement après l'expiration
const PERIODE_BIS = jourPlus(10);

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

const PROFIL = join(homedir(), "JosanV10", "tmp-profils", "r12-a5-periode-" + process.pid);
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), MA_GUELTIG, KENNZEICHEN, FS_BIS_VALIDE, FS_BIS_DEMAIN, PERIODE_VON, PERIODE_BIS, fehler: null };
const ecritures = [];

async function ouvrirFuehrerscheinEdit(page, nom) {
  // Le rendu de la liste (fetch mitarbeiter/fuehrerscheine) peut retarder
  // l'apparition de la ligne sous charge machine — on l'attend, comme
  // lireLigneFuehrerscheinStable attend déjà la valeur après Speichern.
  let dernier = { ok: false, motif: "ligne introuvable dans FÜHRERSCHEIN-DATENBANK" };
  for (let i = 0; i < 25; i++) {
    dernier = await page.evaluate((nom) => {
      const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
      const ligne = lignes.find((l) => (l.querySelector("td.b")?.innerText || "") === nom);
      if (!ligne) return { ok: false, motif: "ligne introuvable dans FÜHRERSCHEIN-DATENBANK" };
      const cells = [...ligne.querySelectorAll("td")].map((c) => c.innerText.trim());
      const btn = ligne.querySelector("button.linkbtn");
      if (!btn) return { ok: false, motif: "bouton d'édition introuvable" };
      btn.click();
      return { ok: true, avant: { nr: cells[1], klasse: cells[2], bis: cells[3], statut: cells[4] } };
    }, nom);
    if (dernier.ok) return dernier;
    await warten(300);
  }
  return dernier;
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

async function lireLigneFuehrerscheinStable(page, nom, attendu) {
  let derniere = null;
  for (let i = 0; i < 25; i++) {
    derniere = await page.evaluate((nom) => {
      const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
      const ligne = lignes.find((l) => (l.querySelector("td.b")?.innerText || "") === nom);
      if (!ligne) return null;
      const cells = [...ligne.querySelectorAll("td")].map((c) => c.innerText.trim());
      return { nr: cells[1], klasse: cells[2], bis: cells[3], statut: cells[4] };
    }, nom);
    if (derniere && derniere.bis === attendu) return derniere;
    await warten(300);
  }
  return derniere;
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

  // ---------- ① FÜHRERSCHEINE : P-R01-VOLLZEIT expire DEMAIN (valable AUJOURD'HUI) ----------
  const surFs = await klickText(page, "Führerscheine");
  if (!surFs) throw new Error("menu 'Führerscheine' introuvable");
  await warten(1000);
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
  await ecrireGueltigBisEtSauver(page, FS_BIS_DEMAIN);
  rapport.fuehrerscheinApresDemain = await lireLigneFuehrerscheinStable(page, MA_GUELTIG, FS_BIS_DEMAIN);
  await page.screenshot({ path: join(repo, "r12-a5-periode-A-fuehrerschein-demain.jpeg"), type: "jpeg", quality: 85 });

  // ---------- ② AUTO ↔ MITARBEITER : « Neue Periode » von=J+5 bis=J+10 (après expiration) ----------
  const surZuo = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surZuo) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) {
    await warten(700);
    vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length);
  }
  rapport.cartesVuesApresAttente = vues;

  const ecrituresAvantTentative = ecritures.length;

  const ouvert = await page.evaluate((kennzeichen) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    if (!carte) return { ok: false, motif: `carte véhicule '${kennzeichen}' introuvable (${cartes.length} carte(s) rendue(s))` };
    const btn = [...carte.querySelectorAll("button.linkbtn")].find((b) => b.innerText.includes("Neue Periode"));
    if (!btn) return { ok: false, motif: "bouton 'Neue Periode' introuvable sur cette carte" };
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!ouvert.ok) throw new Error(ouvert.motif);
  await warten(500);

  const selection = await page.evaluate((kennzeichen, nom) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const sel = carte && carte.querySelector(".fp-periode-form select.inp");
    if (!sel) return { ok: false, motif: "select 'Fahrer für Periode' introuvable (le formulaire s'est-il ouvert ?)" };
    const opt = [...sel.options].find((o) => o.text.includes(nom));
    if (!opt) return { ok: false, motif: `option contenant '${nom}' introuvable`, options: [...sel.options].map((o) => o.text).slice(0, 10) };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, optionTexte: opt.text };
  }, KENNZEICHEN, MA_GUELTIG);
  if (!selection.ok) throw new Error(selection.motif + (selection.options ? " · options vues: " + selection.options.join(" | ") : ""));
  rapport.optionSelectionnee = selection.optionTexte;
  await warten(300);

  const dates = await page.evaluate((kennzeichen, von, bis) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const form = carte && carte.querySelector(".fp-periode-form");
    const inps = form ? [...form.querySelectorAll("input[type=date]")] : [];
    if (inps.length < 2) return { ok: false, motif: "champs von/bis introuvables (" + inps.length + " trouvé(s))" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inps[0], von); inps[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(inps[1], bis); inps[1].dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, KENNZEICHEN, PERIODE_VON, PERIODE_BIS);
  if (!dates.ok) throw new Error(dates.motif);
  await warten(300);

  const geste = await page.evaluate((kennzeichen) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const btn = carte && [...carte.querySelectorAll("button.btn-mini.gruen")].find((b) => b.innerText.includes("Periode speichern"));
    if (!btn) return { ok: false, motif: "bouton 'Periode speichern' introuvable" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!geste.ok) throw new Error(geste.motif);
  await warten(1500);

  rapport.toastApresTentative = await page.evaluate(() =>
    [...document.querySelectorAll(".toast")].map((t) => t.textContent));
  rapport.ecrituresApresTentative = ecritures.length - ecrituresAvantTentative;
  await page.screenshot({ path: join(repo, "r12-a5-periode-B-apres-tentative.jpeg"), type: "jpeg", quality: 85 });

  // La période a-t-elle été ACCEPTÉE malgré un permis qui sera expiré
  // pendant toute sa durée (von/bis entièrement après FS_BIS_DEMAIN) ?
  rapport.periodeAcceptee = rapport.ecrituresApresTentative > 0
    && !(rapport.toastApresTentative || []).some((t) => /abgelaufen|Führerschein/i.test(t));

  // ---------- ③ NETTOYAGE : ouvrir l'historique, supprimer l'entrée ajoutée si elle existe ----------
  const histOuverte = await page.evaluate((kennzeichen) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const btn = carte && [...carte.querySelectorAll("button.linkbtn")].find((b) => b.innerText.includes("Historie"));
    if (!btn) return { ok: false, motif: "bouton 'Historie' introuvable" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (histOuverte.ok) {
    await warten(500);
    const ecrituresAvantSuppr = ecritures.length;
    const suppr = await page.evaluate((kennzeichen, von, bis, nom) => {
      const cartes = [...document.querySelectorAll(".kf-item")];
      const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
      const entrees = carte ? [...carte.querySelectorAll(".fp-hist-z")] : [];
      const cible = entrees.find((e) => e.textContent.includes(nom) && e.textContent.includes(von.slice(8, 10)) && e.textContent.includes(bis.slice(8, 10)));
      if (!cible) return { ok: false, motif: "entrée d'historique ajoutée introuvable (" + entrees.length + " entrée(s) vues)" };
      const btn = [...cible.querySelectorAll("button.del")].find((b) => b.innerText.includes("löschen"));
      if (!btn) return { ok: false, motif: "bouton 'löschen' introuvable sur l'entrée" };
      btn.click();
      return { ok: true };
    }, KENNZEICHEN, PERIODE_VON, PERIODE_BIS, MA_GUELTIG);
    rapport.suppressionPeriode = suppr;
    if (suppr.ok) {
      let a = 0; while (ecritures.length === ecrituresAvantSuppr && a < 25) { await warten(300); a++; }
      rapport.suppressionEcrite = ecritures.length > ecrituresAvantSuppr;
    }
  } else {
    rapport.suppressionPeriode = histOuverte;
  }
  await page.screenshot({ path: join(repo, "r12-a5-periode-C-apres-nettoyage.jpeg"), type: "jpeg", quality: 85 });

  // ---------- ④ RESTAURATION FÜHRERSCHEIN : P-R01-VOLLZEIT reprend 2029-12-31 ----------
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
  rapport.fuehrerscheinApresRestauration = await lireLigneFuehrerscheinStable(page, MA_GUELTIG, FS_BIS_VALIDE);
  rapport.solRestaure = !!(rapport.fuehrerscheinApresRestauration
    && rapport.fuehrerscheinApresRestauration.bis === FS_BIS_VALIDE
    && /gültig/i.test(rapport.fuehrerscheinApresRestauration.statut));
  await page.screenshot({ path: join(repo, "r12-a5-periode-D-fuehrerschein-restaure.jpeg"), type: "jpeg", quality: 85 });

  rapport.ecrituresTotales = ecritures.length;
  rapport.verdict = rapport.periodeAcceptee
    ? "ROUGE — la porte « Neue Periode » a ACCEPTÉ une période (" + PERIODE_VON + " → " + PERIODE_BIS
      + ") entièrement postérieure à l'expiration du permis (" + FS_BIS_DEMAIN + ") : le contrôle juge la validité à AUJOURD'HUI, jamais à la date « von » de la période demandée — écart avec le Wortlaut 170 / A12 (« le permis jugé à la date de la SCHICHT »)."
    : "VERT — la porte « Neue Periode » a refusé ou n'a rien écrit malgré un permis valable aujourd'hui mais expirant avant le début de la période.";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A5-PERMIS-EXPIRE-PENDANT-PERIODE-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
