// ============================================================
//  V10 · R12 — LA DEUXIÈME PORTE DU WORTLAUT 170, REJOUÉE À L'ÉCRAN.
//
//  Le BAUJOURNAL du 28.08 (tick R12 mort avant de committer) a joué la
//  porte Zuordnung SOFORT (refus vert, le témoin (JOSAN_ZEUGE_R12) sans permis, sur
//  DA-AB 1350) et laissé EXPLICITEMENT comme reste : « les deux autres
//  portes n'ont pas été rejouées séparément […] une preuve d'écran sur
//  UNE porte […] reste moins qu'une preuve d'écran par porte ». Cette
//  sonde ferme la DEUXIÈME porte : « Neue Periode (von–bis) »
//  (periodeSpeichern, FuhrparkBereich.jsx l.438), qui appelle la MÊME
//  fsRefus que la porte SOFORT (l.440) — mais ne l'avait encore jamais
//  été observée en train de refuser, à l'écran, en production.
//
//  Geste : sélectionner le témoin (JOSAN_ZEUGE_R12) (sans permis au dossier) comme
//  « Fahrer für Periode » sur DA-AB 1350, cliquer « Periode speichern »,
//  lire le toast, et compter les écritures réseau non-GET déclenchées —
//  fsRefus rend AVANT tout appel à zuordnenPeriode : zéro écriture
//  attendue, exactement comme la porte SOFORT.
//
//  ------------------------------------------------------------------
//  MISE À JOUR 03.09.2026 (tick d'adaptation œil-93 ; K-1452..K-1524,
//  règles closes par K-1542). L'en-tête ci-dessus reste vrai — la porte est
//  toujours `fsRefus` appelée par `periodeSpeichern` — mais QUATRE cécités
//  d'instrument le rendaient inexploitable :
//
//  · LA PORTE N'EST PLUS SEULE SUR LE CHEMIN. `periodeSpeichern`
//    (FuhrparkBereich.jsx) refuse dans CET ordre : ① `sperre` (TÜV expiré,
//    n°289) ② `fsRefus` (le permis) ③ `zuordnungPeriodeFehler` (chevauchement
//    de périodes, posé le 02.09). Si DA-AB 1350 passe au TÜV expiré, c'est ①
//    qui parle, et la sonde rendait ROUGE une porte qu'elle n'avait jamais
//    atteinte. Elle DISTINGUE désormais les trois refus et rend NON CONCLUANT
//    quand une autre porte s'est fermée avant celle qu'elle mesure.
//  · LA PRÉMISSE NE SE VÉRIFIAIT PAS. Toute la mesure suppose que le témoin (JOSAN_ZEUGE_R12) est sans permis valable. `fahrerOptionLabel` l'écrit dans
//    l'option elle-même (« ⛔ Nom — motif »). La sonde le lit d'abord : sans
//    ce ⛔, le fixture a changé et il n'y a rien à prouver — NON CONCLUANT.
//  · LE TOAST ÉTAIT MAL LU. `querySelector(".toast, [class*=toast]")`
//    attrapait le CONTENEUR `.toasts` (il précède ses enfants dans le
//    document), donc tous les toasts collés, le vieux compris. On lit
//    `.toasts .toast`, le DERNIER, avec sa classe de type (err/warn).
//  · LES RAFRAÎCHISSEMENTS DE JETON COMPTAIENT POUR DES ÉCRITURES.
//    Le compteur retenait tout POST non-GET vers supabase.co, `/auth/v1/token`
//    inclus — un refus parfait pouvait s'afficher avec « 1 écriture ».
//    `/auth/v1/` et `/rest/v1/rpc/` de lecture sont hors du compte.
//
//  Usage : node scripts/v10/oeil/r12-periode-fuehrerschein-probe.mjs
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
import { zeuge } from "../../privat/namen.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "DA-AB 1350";
//  16.11.2026 · NOMS-3f : le témoin vient de JOSAN_ZEUGE_R12, jamais du code.
const FAHRER_TEXTE = zeuge("JOSAN_ZEUGE_R12");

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
const ecrituresNonGet = [];
let pageOuverte = null;   // 03.09 : le `finally` referme le formulaire ouvert
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  pageOuverte = page;
  page.on("request", (r) => {
    const m = r.method();
    const u = r.url();
    // 03.09 : le renouvellement de jeton est un POST, et n'écrit RIEN de
    // métier. Le compter faisait passer un refus parfait pour une écriture.
    if (m !== "GET" && m !== "OPTIONS" && /supabase\.co/.test(u) && !/\/auth\/v1\//.test(u)) {
      ecrituresNonGet.push(`${m} ${u}`);
    }
  });
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error") console_.push(m.text().slice(0, 300)); });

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

  const surFuhrpark = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surFuhrpark) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable au menu");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) {
    await warten(700);
    vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length);
  }
  rapport.cartesVuesApresAttente = vues;
  if (vues === 0) {
    rapport.diagnosticTitre = await page.evaluate(() => document.body.innerText.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12));
  }

  // Avant écriture : combien de POST/PATCH/DELETE ont déjà eu lieu au
  // chargement de l'écran (bruit normal de lecture) — sert de repère,
  // pas de plafond : la sonde compte SEULEMENT ce qui suit le clic.
  const avant = ecrituresNonGet.length;

  const avantGeste = await page.evaluate((kennzeichen, fahrerTexte) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    if (!carte) return { ok: false, motif: `carte véhicule '${kennzeichen}' introuvable (${cartes.length} carte(s) rendue(s))` };
    const ouvrir = [...carte.querySelectorAll("button.linkbtn")].find((b) => b.innerText.includes("Neue Periode"));
    if (!ouvrir) return { ok: false, motif: "bouton 'Neue Periode' introuvable sur cette carte" };
    ouvrir.scrollIntoView({ block: "center" });
    ouvrir.click();
    return { ok: true };
  }, KENNZEICHEN, FAHRER_TEXTE);
  if (!avantGeste.ok) throw new Error(avantGeste.motif);
  await warten(500);

  const selection = await page.evaluate((kennzeichen, fahrerTexte) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const sel = carte && carte.querySelector(".fp-periode-form select.inp");
    if (!sel) return { ok: false, motif: "select 'Fahrer für Periode' introuvable (le formulaire s'est-il ouvert ?)" };
    const opt = [...sel.options].find((o) => o.text.includes(fahrerTexte));
    if (!opt) return { ok: false, motif: `option contenant '${fahrerTexte}' introuvable`, options: [...sel.options].map((o) => o.text).slice(0, 10) };
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, optionTexte: opt.text, options: [...sel.options].map((o) => o.text).slice(0, 10) };
  }, KENNZEICHEN, FAHRER_TEXTE);
  if (!selection.ok) throw new Error(selection.motif + (selection.options ? " · options vues: " + selection.options.join(" | ") : ""));
  rapport.optionSelectionnee = selection.optionTexte;
  // 03.09.2026 — LA PRÉMISSE SE VÉRIFIE AVANT LE GESTE. `fahrerOptionLabel`
  // (src/modules/fuhrpark/logic.js) préfixe « ⛔ » l'option d'un conducteur
  // dont le permis bloque. Sans ce ⛔, le témoin (JOSAN_ZEUGE_R12) n'est plus le fixture
  // que la sonde croit tenir : il n'y a RIEN à mesurer, et surtout rien à
  // accuser. On ne rougit pas d'un fixture qui a changé.
  rapport.optionPorteLeBlocage = /⛔/.test(selection.optionTexte || "");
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

  // 03.09.2026 : `.toast, [class*=toast]` attrapait le CONTENEUR `.toasts`
  // (il précède ses enfants dans le document) — donc tous les toasts collés,
  // le vieux compris. On lit les enfants, on garde le DERNIER, avec son type.
  const toasts = await page.evaluate(() =>
    [...document.querySelectorAll(".toasts .toast")].map((t) => ({
      texte: t.innerText.trim(), type: t.className.replace(/toast/, "").trim(),
    })));
  const dernier = toasts.length ? toasts[toasts.length - 1] : null;
  const toastTexte = dernier ? dernier.texte : null;
  await page.screenshot({ path: join(repo, "l216-A-periode-refus-zeuge.jpeg"), type: "jpeg", quality: 85 });

  rapport.toast = toastTexte;
  rapport.toastType = dernier ? dernier.type : null;
  rapport.toastsVus = toasts.map((t) => t.texte);
  rapport.ecrituresNonGetApresGeste = ecrituresNonGet.slice(avant);
  rapport.erreursConsole = console_.slice(0, 20);

  // Les TROIS portes de `periodeSpeichern`, dans l'ordre du code :
  //  ① sperre (TÜV expiré, n°289) ② fsRefus (le permis) ③ zuordnungPeriodeFehler
  //  (chevauchement, posé le 02.09). Seule ② est mesurée ici ; si ① ou ③ a
  //  parlé, la sonde n'a pas atteint sa porte et ne conclut RIEN.
  const t = toastTexte || "";
  const portePermis = /Führerschein|permis|prawo jazdy|ehliyet|permis de conduire/i.test(t);
  const porteTuev = /TÜV|MOT|contrôle technique/i.test(t);
  const porteChevauchement = /Periode|période|überschneid|chevauch/i.test(t) && !portePermis;
  const sansEcriture = rapport.ecrituresNonGetApresGeste.length === 0;

  rapport.verdict = !rapport.optionPorteLeBlocage
    ? "NON CONCLUANT — l'option de " + FAHRER_TEXTE + " ne porte pas « ⛔ » : son permis n'est plus bloquant au dossier. Le fixture a changé, la porte du permis n'est pas atteignable par ce chemin."
    : !toastTexte
      ? "ROUGE — « Periode speichern » n'a produit AUCUN toast : le refus ne se dit pas (écritures après le geste : " + rapport.ecrituresNonGetApresGeste.length + ")."
      : porteTuev && !portePermis
        ? "NON CONCLUANT — c'est la porte ① (TÜV expiré, n°289) qui a parlé, AVANT celle du permis : « " + t + " ». Poser un TÜV valable sur " + KENNZEICHEN + " pour atteindre la porte mesurée."
        : porteChevauchement && !portePermis
          ? "NON CONCLUANT — c'est la porte ③ (chevauchement de périodes, 02.09) qui a parlé : « " + t + " »."
          : portePermis && sansEcriture
            ? "VERT — la DEUXIÈME porte du Wortlaut 170 refuse à l'écran : « " + t + " », et zéro écriture déclenchée (fsRefus rend avant tout appel à zuordnenPeriode), exactement comme la porte SOFORT."
            : portePermis
              ? "ROUGE — le refus se dit (« " + t + " ») mais " + rapport.ecrituresNonGetApresGeste.length + " écriture(s) sont parties : la porte parle après coup."
              : "ROUGE — toast inattendu, ni permis ni TÜV ni chevauchement : « " + t + " ».";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // 03.09.2026 : la sonde n'écrit rien (c'est tout son propos), mais elle
  // OUVRE un formulaire et y choisit un conducteur. Elle referme derrière
  // elle — l'écran se rend comme il a été trouvé, même quand elle tombe.
  try { if (pageOuverte) await klickText(pageOuverte, "Abbrechen"); } catch { /* écran déjà parti */ }
  await nav.close();
}
process.exitCode = (rapport.fehler || /^ROUGE/.test(String(rapport.verdict || ""))) ? 1 : 0;

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-PERIODE-FUEHRERSCHEIN-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
