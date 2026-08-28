// ============================================================
//  V10 · R12 — RUBRIQUE A6 (LA REPETITION), volet "double Zuordnung" :
//  DEUX SESSIONS SEPAREES (deux onglets, deux contextes navigateur,
//  donc deux files `sSeriell` DISTINCTES en memoire JS) tentent
//  d'assigner LE MEME vehicule libre a DEUX Mitarbeiter DIFFERENTS,
//  presque en meme temps.
//
//  CE QUE LE CODE PROMET (storage.js) : une ecriture concurrente sur
//  la meme cle declenche une collision CAS cote serveur, rattrapee par
//  `mitWiederholung` (nouvelle lecture fraiche, nouvel essai). C'est
//  une garantie D'INTEGRITE (aucune donnee n'est perdue en silence sur
//  LE RESTE du blob), PAS une garantie METIER : `zuordnen()`
//  (repository.js l.156) n'a AUCUN garde qui demande "ce vehicule
//  vient-il d'etre pris par quelqu'un d'autre ?" au moment du reessai
//  — il ecrit simplement neuId par-dessus l'etat frais.
//
//  LE TRANSVERSAL IV DU DOSSIER R12 DIT : "deux Zuordnungen simultanees
//  sur le meme vehicule (UNE gagne avec motif pour l'autre)". Ce script
//  MESURE si c'est ce qui se passe, ou si c'est un dernier-ecrit-gagne
//  MUET (les deux toasts disent "gespeichert", personne n'apprend
//  qu'il a ete ecrase).
//
//  Prealable (etat de production connu par le registre R12, 28.08) :
//  P-R12-PROTOKOLL est LIBRE (rendu libre a la fin de A2, K-0160).
//  Deux candidats a permis VALABLE sont necessaires — trouves par
//  lecture des options du <select>, jamais codes en dur au-dela de
//  P-R01-VOLLZEIT (connu valable, restaure a 2029-12-31 par TEST 71).
//
//  Contrat (tick MESURE) : aucune ligne de code touchee. Sol rendu :
//  le vehicule revient LIBRE en fin de script, quel que soit le
//  verdict.
//
//  Usage : node scripts/v10/oeil/r12-a6-double-zuordnung-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

const FZ = "P-R12-PROTOKOLL";
const MA1_ATTENDU = "P-R01-VOLLZEIT"; // connu valable (restaure par TEST 71)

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

const rapport = { am: new Date().toISOString(), FZ, fehler: null };
const ecrituresA = [], ecrituresB = [];

function armerEcoute(page, sac) {
  page.on("request", (r) => {
    const m = r.method();
    const url = r.url();
    if ((m === "PATCH" || m === "POST") && /rest\/v1\/app_state/.test(url)
        && /key=eq\.state(%3A|:)fuhrpark|"key":"state:fuhrpark"/.test(decodeURIComponent(url) + (r.postData() || ""))) {
      try {
        const body = JSON.parse(r.postData() || "{}");
        const brut = Array.isArray(body) ? body[0] : body;
        if (brut && typeof brut.value === "string") sac.push({ am: Date.now(), methode: m, valeur: JSON.parse(brut.value) });
      } catch { /* corps illisible - ignore */ }
    }
  });
}

async function connecter(page) {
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
}

async function allerSurZuordnung(page) {
  const ok = await page.evaluate(() => {
    const els = [...document.querySelectorAll("button, a, [role=button], li")]
      .filter((e) => (e.innerText || "").includes("Auto ↔ Mitarbeiter"));
    if (!els[0]) return false;
    els[0].click();
    return true;
  });
  if (!ok) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  await warten(1200);
}

async function lireCarte(page, kz) {
  return page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { trouve: false };
    const sel = carte.querySelector("select.inp");
    const options = sel ? [...sel.options].map((o) => ({ value: o.value, label: o.text })) : [];
    return { trouve: true, selectValeur: sel ? sel.value : null, options };
  }, kz);
}

async function choisirOption(page, kz, valeur) {
  const avantEcritures = null; // le compteur est lu par l'appelant sur son sac dédié
  await page.evaluate((kz, valeur) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = carte.querySelector("select.inp");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, valeur);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, kz, valeur);
  return avantEcritures;
}

async function lireToasts(page) {
  return page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent));
}

let nav = null;
try {
  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    userDataDir: join(homedir(), "JosanV10", "tmp-profils", "r12-a6-" + process.pid),
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
  });

  const ctxA = await nav.createBrowserContext();
  const pageA = await ctxA.newPage();
  pageA.setDefaultNavigationTimeout(60000);
  armerEcoute(pageA, ecrituresA);
  const ctxB = await nav.createBrowserContext();
  const pageB = await ctxB.newPage();
  pageB.setDefaultNavigationTimeout(60000);
  armerEcoute(pageB, ecrituresB);

  await connecter(pageA);
  await connecter(pageB);
  await allerSurZuordnung(pageA);
  await allerSurZuordnung(pageB);

  const carteA0 = await lireCarte(pageA, FZ);
  const carteB0 = await lireCarte(pageB, FZ);
  rapport.preRequis = { carteA0: { trouve: carteA0.trouve, libre: carteA0.selectValeur === "" }, carteB0: { trouve: carteB0.trouve, libre: carteB0.selectValeur === "" } };
  if (!carteA0.trouve || !carteB0.trouve) throw new Error(FZ + " introuvable dans une des deux pages");
  if (carteA0.selectValeur !== "" || carteB0.selectValeur !== "")
    throw new Error(FZ + " n'est pas libre sur les deux pages (A=" + carteA0.selectValeur + ", B=" + carteB0.selectValeur + ") — condition préalable rompue, sol non conforme au dossier");

  const valides = carteA0.options.filter((o) => o.value && !/^[⏳⛔]/.test(o.label));
  const optMA1 = valides.find((o) => o.label === MA1_ATTENDU || o.label.includes(MA1_ATTENDU));
  const optMA2 = valides.find((o) => o !== optMA1);
  rapport.candidats = { valides: valides.length, MA1: optMA1 ? optMA1.label : null, MA2: optMA2 ? optMA2.label : null };
  if (!optMA1 || !optMA2) throw new Error("moins de deux Mitarbeiter à permis valable trouvés — " + JSON.stringify(rapport.candidats));

  await pageA.screenshot({ path: join(repo, "r12-a6-A0-avant.jpeg"), type: "jpeg", quality: 80 });

  // ---------- LE GESTE CONCURRENT : deux ecritures presque simultanees ----------
  const t0 = Date.now();
  await Promise.all([
    choisirOption(pageA, FZ, optMA1.value),
    choisirOption(pageB, FZ, optMA2.value),
  ]);
  // laisser le temps aux reessais eventuels (mitWiederholung : backoff 25-50ms x tentatives)
  await warten(4000);
  rapport.dureeGesteMs = Date.now() - t0;

  rapport.toastsA = await lireToasts(pageA);
  rapport.toastsB = await lireToasts(pageB);
  await pageA.screenshot({ path: join(repo, "r12-a6-B-apres-geste-A.jpeg"), type: "jpeg", quality: 80 });
  await pageB.screenshot({ path: join(repo, "r12-a6-B-apres-geste-B.jpeg"), type: "jpeg", quality: 80 });

  // ---------- LECTURE FRAICHE, TROISIEME TEMOIN : rechargement complet ----------
  await pageA.reload({ waitUntil: "domcontentloaded" });
  await warten(3000);
  await wartenAufMenue(pageA, 60);
  await allerSurZuordnung(pageA);
  const carteApres = await lireCarte(pageA, FZ);
  rapport.assigneApresRechargement = carteApres.selectValeur;
  const gagnant = carteApres.selectValeur === optMA1.value ? "MA1 (" + optMA1.label + ")"
    : carteApres.selectValeur === optMA2.value ? "MA2 (" + optMA2.label + ")"
    : "NI L'UN NI L'AUTRE (valeur=" + carteApres.selectValeur + ")";
  rapport.gagnant = gagnant;
  await pageA.screenshot({ path: join(repo, "r12-a6-C-apres-rechargement.jpeg"), type: "jpeg", quality: 80 });

  // ---------- HISTORIQUE : combien de Zuordnungen ce vehicule porte-t-il pour CE geste ? ----------
  const histOuvert = await pageA.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const btn = carte && [...carte.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Historie"));
    if (btn) btn.click();
    return !!btn;
  }, FZ);
  await warten(600);
  rapport.historieOuverte = histOuvert;
  rapport.historieTexte = histOuvert ? await pageA.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    return carte ? carte.innerText : null;
  }, FZ) : null;
  await pageA.screenshot({ path: join(repo, "r12-a6-D-historie.jpeg"), type: "jpeg", quality: 80 });

  // ---------- ECRITURES RESEAU CAPTUREES SUR LES DEUX SESSIONS ----------
  rapport.ecrituresA = ecrituresA.length;
  rapport.ecrituresB = ecrituresB.length;
  rapport.tempsEcrituresA = ecrituresA.map((e) => e.am - t0);
  rapport.tempsEcrituresB = ecrituresB.map((e) => e.am - t0);

  // ---------- VERDICT ----------
  const toastAOk = (rapport.toastsA || []).some((t) => t.includes("Zuordnung gespeichert"));
  const toastBOk = (rapport.toastsB || []).some((t) => t.includes("Zuordnung gespeichert"));
  const unSeulGagnant = gagnant.startsWith("MA1") || gagnant.startsWith("MA2");
  // Le "perdant" est celui dont le choix n'est PAS retenu par l'etat final.
  // S'il a AUSSI recu un toast de succes, il croit avoir gagne : silence.
  rapport.toastAOk = toastAOk; rapport.toastBOk = toastBOk;
  rapport.silenceSurLePerdant = unSeulGagnant && toastAOk && toastBOk;

  // ---------- SOL RENDU : le vehicule revient LIBRE, quel que soit le verdict ----------
  await choisirOption(pageA, FZ, "");
  await warten(2000);
  const carteSol = await lireCarte(pageA, FZ);
  rapport.solRendu = carteSol.selectValeur === "";
  await pageA.screenshot({ path: join(repo, "r12-a6-E-sol-rendu.jpeg"), type: "jpeg", quality: 80 });

  rapport.verdict = (rapport.solRendu)
    ? "MESURE (voir 'gagnant', 'toastAOk'/'toastBOk', 'ecrituresA'/'ecrituresB') — sol rendu, " + FZ + " libre."
    : "ROUGE SUR LE SOL — " + FZ + " n'a pas été rendu libre après le tick, campagne polluée.";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  if (nav) await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A6-DOUBLE-ZUORDNUNG-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
