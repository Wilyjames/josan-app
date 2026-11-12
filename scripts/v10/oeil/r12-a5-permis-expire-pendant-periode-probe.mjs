// ============================================================
//  V10 · R12 — RUBRIQUE A5 (LES BORDS) : « un permis qui expire LE
//  jour de la Schicht (frontière de la date jugée) ». Le dossier
//  R12 nomme ce bord explicitement, et sa rubrique A12 (LE TEMPS)
//  écrit l'attente : « le permis jugé à la date de la SCHICHT ».
//
//  ── L'HYPOTHÈSE D'ALORS (29.08), ET CE QU'ELLE A DONNÉ ──────────────
//  Lecture du code (logic.js#fuehrerscheinStatus, FuhrparkBereich.jsx#
//  fsVon/fsRefus, repository.js#zuordnungPeriodeSpeichern) : la validité
//  du permis était TOUJOURS jugée à `new Date()` (l'instant du clic),
//  JAMAIS à la date `von` de la période demandée. Un permis valable
//  AUJOURD'HUI mais expiré avant le début d'une période future était
//  donc accepté à tort par la porte « Neue Periode ». Mesuré, écrit au
//  registre sous le n°408 (K-0263).
//
//  ── CE QUI A CHANGÉ, ET CE QUE LA SONDE MESURE MAINTENANT ───────────
//  02-03.09.2026, nuit des agents (245 défauts rapportés, 73 graves
//  confirmés, K-1452..K-1524 ; dossier des règles K-1525 clos par
//  K-1542) : n°408 A ÉTÉ RÉPARÉ. Relu dans src cette nuit :
//   · logic.js l.647-663 — `fuehrerscheinSperrTextFuerZeitraum(fsAkte,
//     nom, von, bis)` juge le permis AU DÉBUT (von) **et À LA FIN**
//     (bis ; pour une période ouverte, von seul). Décision de le propriétaire
//     du 02.09 : « valable sur TOUTE la période ». Quand il est valable
//     au début mais plus à la fin, le motif porte en plus le suffixe
//     « — innerhalb der Periode (<von> – <bis>) ».
//   · repository.js l.231-234 — `zuordnenPeriode` l'appelle et LÈVE.
//     l.277-280 — `periodeBearbeiten` aussi : déplacer ou prolonger une
//     période ne contourne pas le permis.
//   · FuhrparkBereich.jsx l.444 — l'écran, lui, appelle encore
//     `fsRefus(pMa)`, qui juge AUJOURD'HUI (l.416-424). Le refus attendu
//     vient donc du DÉPÔT, remonté en toast d'erreur par le `catch`
//     l.458 — pas d'un blocage avant l'aller-retour. C'est mesurable et
//     c'est ce que la sonde vérifie.
//   · logic.js l.234-255 — DEUXIÈME porte, nouvelle elle aussi :
//     `zuordnungPeriodeFehler` refuse désormais un CHEVAUCHEMENT
//     (« Fahrzeug ist in diesem Zeitraum bereits vergeben (<nom>) —
//     Grund angeben »), et l'écran la consulte AVANT d'écrire (l.449).
//     Ce motif-là n'est PAS celui du permis : la sonde les distingue,
//     sinon un refus pour créneau occupé se lirait comme un n°408 vert.
//  ATTENDU DÉSORMAIS : la période est REFUSÉE, avec un motif de PERMIS,
//  et AUCUNE écriture `state:fuhrpark` n'a lieu.
//
//  Geste, sur DA-AB 1350 (fixture déjà établie par K-0124/K-0125/
//  K-0129/K-0132, VERFÜGBAR) :
//  ① Führerscheine — P-R01-VOLLZEIT (fiche P-R12-FS-0001, gültig bis
//     2029-12-31) : gültig bis = DEMAIN (valable aujourd'hui, expire
//     demain). Les dates se lisent À L'HORLOGE (jourPlus) — aucune date
//     du mois courant en dur (banc v10.keine-sonde-friert-ein-datum-ein).
//     `FS_BIS_VALIDE = 2029-12-31` n'en est pas une : c'est la valeur
//     SOLL canonique de la fixture, celle vers laquelle on restaure
//     (doctrine K-0475 : on restaure vers le SOLL, jamais vers un
//     « avant » lu localement sous concurrence).
//  ② Auto ↔ Mitarbeiter — « Neue Periode », von = J+5, bis = J+10
//     (période entièrement APRÈS l'expiration du permis). Période
//     BORNÉE (bis rempli) : n'affecte pas le conducteur courant, pure
//     historique, donc réversible par suppression de l'entrée.
//  ③ Lire les toasts (collectés, pas cueillis une fois) et compter les
//     écritures réseau non-GET.
//  ④ RESTAURATION — supprimer l'entrée d'historique si elle a été
//     écrite (🗑 löschen) et remettre gültig bis = 2029-12-31. 03.09 :
//     CETTE RESTAURATION EST PASSÉE DANS LE `finally`. Elle vivait dans
//     le corps du `try` : toute erreur entre ① et ④ laissait le permis
//     de P-R01-VOLLZEIT expirant DEMAIN en production — la fixture que
//     TEST 71 et trois autres sondes R12 supposent valable.
//
//  Contrat (tick MESURE) : aucune ligne de code applicatif touchée. Un
//  défaut ici s'écrit au registre, il ne se corrige pas dans ce tick.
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
// Les preuves vont avec le rapport, plus a la racine du depot (03.09).
const SORTIE = join(repo, "docs", "AUTOPILOT", "V10");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

const MA_GUELTIG = "P-R01-VOLLZEIT";
const KENNZEICHEN = "DA-AB 1350";
const FS_BIS_VALIDE = "2029-12-31"; // SOLL de la fixture (K-0124/K-0132) — on restaure vers LUI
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

// K-0997 — UN PROFIL CHROME SE DONNE EN CHEMIN ABSOLU, SOUS ~/JosanV10/
// couloirs. Le chemin etait deja absolu, mais hors du seul dossier que
// le balayage de profil-couloir.mjs connait et purge : un couloir
// jetable oublie sous `tmp-profils/` grossissait sans que rien ne le
// ramasse. Il vit desormais la ou les autres couloirs vivent.
const PROFIL = join(homedir(), "JosanV10", "couloirs", "profil-r12-a5-" + process.pid);
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), MA_GUELTIG, KENNZEICHEN, FS_BIS_VALIDE, FS_BIS_DEMAIN, PERIODE_VON, PERIODE_BIS, profil: PROFIL, fehler: null };
const ecritures = [];
// 03.09 — le `catch {}` qui suivait `JSON.parse(r.postData())` avalait
// tout : un corps illisible ne se distinguait pas d'une absence
// d'ecriture. Or TOUT le verdict de cette sonde tient au compteur
// d'ecritures. On compte ce qu'on n'a pas su lire.
let corpsIllisibles = 0;

// Ce que ce tick a effectivement touche — le `finally` ne restaure que ca.
let fsModifie = false;         // le permis a ete ramene a DEMAIN
let periodeEcrite = false;     // une periode a ete ecrite cote serveur
let page = null;

// 03.09 — LE TEMOIN QUI PASSE NE SE LIT PAS UNE SEULE FOIS.
// `.toast` etait cueilli une fois, 1,5 s apres le clic : le motif du
// refus — precisement ce que n°408 ajoute — pouvait s'etre efface, et
// la sonde aurait conclu « acceptee » sur un ecran qui avait refuse.
// (gemeinsam.mjs n'offre pas ce helper et n'est pas ma propriete ce
// tick : les memes lignes vivent aussi dans r12-a6 — a remonter dans
// gemeinsam.mjs des qu'un tick le possede.)
async function armerToastSammler(p) {
  await p.evaluate(() => {
    if (window.__toastSammler) return;
    window.__toastSammler = [];
    const nimm = (n) => {
      if (!n || n.nodeType !== 1) return;
      const els = n.classList && n.classList.contains("toast") ? [n] : [...n.querySelectorAll(".toast")];
      for (const el of els) {
        const t = (el.textContent || "").trim();
        if (t && window.__toastSammler[window.__toastSammler.length - 1] !== t) window.__toastSammler.push(t);
      }
    };
    document.querySelectorAll(".toast").forEach(nimm);
    new MutationObserver((muts) => { for (const mu of muts) mu.addedNodes.forEach(nimm); })
      .observe(document.body, { childList: true, subtree: true });
  });
}
const toastsGesammelt = (p) => p.evaluate(() => (window.__toastSammler || []).slice());
const toastsLeeren = (p) => p.evaluate(() => { window.__toastSammler = []; });

async function ouvrirFuehrerscheinEdit(p, nom) {
  // Le rendu de la liste (fetch mitarbeiter/fuehrerscheine) peut retarder
  // l'apparition de la ligne sous charge machine — on l'attend, comme
  // lireLigneFuehrerscheinStable attend déjà la valeur après Speichern.
  let dernier = { ok: false, motif: "ligne introuvable dans FÜHRERSCHEIN-DATENBANK" };
  for (let i = 0; i < 25; i++) {
    dernier = await p.evaluate((nom) => {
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

async function ecrireGueltigBisEtSauver(p, bis) {
  const rempli = await p.evaluate((bis) => {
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
  const sauve = await p.evaluate(() => {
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

async function lireLigneFuehrerscheinStable(p, nom, attendu) {
  let derniere = null;
  for (let i = 0; i < 25; i++) {
    derniere = await p.evaluate((nom) => {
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

/** Aller sur « Führerscheine » et filtrer sur un nom. Un seul endroit :
 *  la sonde y va deux fois (mesure, puis restauration). */
async function allerSurFuehrerscheine(p, nom) {
  if (!(await klickText(p, "Führerscheine"))) throw new Error("menu 'Führerscheine' introuvable");
  await warten(1000);
  await p.evaluate((q) => {
    const inp = document.querySelector("input.inp.search");
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, q);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, nom);
  await warten(400);
}

/** Supprimer l'entrée d'historique posée par CE tick, si elle existe. */
async function supprimerPeriodePosee(p) {
  if (!(await klickText(p, "Auto ↔ Mitarbeiter"))) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable (nettoyage)");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) {
    await warten(700);
    vues = await p.evaluate(() => document.querySelectorAll(".kf-item").length);
  }
  const histOuverte = await p.evaluate((kennzeichen) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const btn = carte && [...carte.querySelectorAll("button.linkbtn")].find((b) => b.innerText.includes("Historie"));
    if (!btn) return { ok: false, motif: "bouton 'Historie' introuvable" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!histOuverte.ok) return histOuverte;
  await warten(500);
  const avant = ecritures.length;
  const suppr = await p.evaluate((kennzeichen, von, bis, nom) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    const entrees = carte ? [...carte.querySelectorAll(".fp-hist-z")] : [];
    const cible = entrees.find((e) => e.textContent.includes(nom) && e.textContent.includes(von.slice(8, 10)) && e.textContent.includes(bis.slice(8, 10)));
    if (!cible) return { ok: false, motif: "entrée d'historique ajoutée introuvable (" + entrees.length + " entrée(s) vues)" };
    // FuhrparkBereich.jsx l.549 : <button className="linkbtn del no-print">🗑 löschen</button>
    const btn = [...cible.querySelectorAll("button.del")].find((b) => b.innerText.includes("löschen"));
    if (!btn) return { ok: false, motif: "bouton 'löschen' introuvable sur l'entrée" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN, PERIODE_VON, PERIODE_BIS, MA_GUELTIG);
  if (suppr.ok) {
    let a = 0; while (ecritures.length === avant && a < 25) { await warten(300); a++; }
    suppr.ecrite = ecritures.length > avant;
  }
  return suppr;
}

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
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
      } catch { corpsIllisibles++; }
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
  await armerToastSammler(page);

  // ---------- ① FÜHRERSCHEINE : P-R01-VOLLZEIT expire DEMAIN (valable AUJOURD'HUI) ----------
  await allerSurFuehrerscheine(page, MA_GUELTIG);
  const o1 = await ouvrirFuehrerscheinEdit(page, MA_GUELTIG);
  if (!o1.ok) throw new Error("ouverture édition Führerschein (avant) : " + o1.motif);
  rapport.fuehrerscheinAvant = o1.avant;
  await warten(400);
  fsModifie = true; // posé AVANT l'écriture : le `finally` doit restaurer même si elle échoue à mi-chemin
  await ecrireGueltigBisEtSauver(page, FS_BIS_DEMAIN);
  rapport.fuehrerscheinApresDemain = await lireLigneFuehrerscheinStable(page, MA_GUELTIG, FS_BIS_DEMAIN);
  await page.screenshot({ path: join(SORTIE, "r12-a5-periode-A-fuehrerschein-demain.jpeg"), type: "jpeg", quality: 85 });

  // ---------- ② AUTO ↔ MITARBEITER : « Neue Periode » von=J+5 bis=J+10 (après expiration) ----------
  if (!(await klickText(page, "Auto ↔ Mitarbeiter"))) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) {
    await warten(700);
    vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length);
  }
  rapport.cartesVuesApresAttente = vues;

  const ecrituresAvantTentative = ecritures.length;
  await toastsLeeren(page); // ne juger que les toasts DU GESTE

  const ouvert = await page.evaluate((kennzeichen) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kennzeichen));
    if (!carte) return { ok: false, motif: `carte véhicule '${kennzeichen}' introuvable (${cartes.length} carte(s) rendue(s))` };
    // FuhrparkBereich.jsx l.508 : « ➕ Neue Periode (von–bis) »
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
  // L'option porte l'état du permis en tête (logic.js#fahrerOptionLabel) :
  // « ⏳ … » = expire bientôt. C'est ATTENDU ici (il expire demain) et ce
  // n'est pas un refus — mais un « ⛔ » signifierait que le permis est
  // DÉJÀ périmé, et la mesure porterait alors sur un autre bord.
  rapport.optionDejaBloquee = /^⛔/.test(selection.optionTexte || "");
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
  await warten(2500); // l'aller-retour au dépôt (le refus vient de LÀ, pas de l'écran)

  rapport.toastApresTentative = await toastsGesammelt(page);
  rapport.ecrituresApresTentative = ecritures.length - ecrituresAvantTentative;
  periodeEcrite = rapport.ecrituresApresTentative > 0;
  await page.screenshot({ path: join(SORTIE, "r12-a5-periode-B-apres-tentative.jpeg"), type: "jpeg", quality: 85 });

  // ---------- LE MOTIF : DE QUELLE PORTE VIENT-IL ? ----------
  // Deux portes peuvent refuser ce geste depuis le 02.09, et elles ne
  // disent PAS la même chose. Les confondre ferait passer un refus pour
  // créneau occupé pour une preuve que n°408 tient.
  const toasts = rapport.toastApresTentative || [];
  const motifPermis = toasts.find((t) => /Führerschein|abgelaufen|Kein Führerschein/i.test(t)) || null;
  const motifChevauchement = toasts.find((t) => /bereits vergeben/i.test(t)) || null;
  const succes = toasts.some((t) => /Periode gespeichert/i.test(t));
  rapport.motifPermis = motifPermis;
  rapport.motifChevauchement = motifChevauchement;
  rapport.toastSucces = succes;
  // Le suffixe que n°408 ajoute quand le permis est valable au début et
  // périmé à la fin (logic.js l.662). Ici von est DÉJÀ après
  // l'expiration : le motif doit venir du DÉBUT, donc sans suffixe.
  rapport.suffixeInnerhalbDerPeriode = !!(motifPermis && /innerhalb der Periode/i.test(motifPermis));
  rapport.periodeAcceptee = periodeEcrite && !motifPermis;

  rapport.verdict = motifChevauchement && !motifPermis
    ? "INDÉCIS — la période a été refusée par l'AUTRE porte, celle du chevauchement (« " + motifChevauchement
      + " », logic.js l.247, posée le 02.09) : le permis n'a jamais été jugé. Libérer le créneau de "
      + KENNZEICHEN + " ou déplacer von/bis, puis rejouer — rien ne se conclut sur n°408."
    : rapport.periodeAcceptee
      ? "ROUGE — n°408 EST REVENU : la porte « Neue Periode » a ACCEPTÉ une période (" + PERIODE_VON + " → " + PERIODE_BIS
        + ") entièrement postérieure à l'expiration du permis (" + FS_BIS_DEMAIN
        + ") — le contrôle juge de nouveau la validité à AUJOURD'HUI, jamais à la date « von » demandée (Wortlaut 170 / A12 : « le permis jugé à la date de la SCHICHT »)."
      : motifPermis
        ? "VERT — n°408 tient en production : la période est refusée avec son motif de permis « " + motifPermis
          + " » (" + rapport.ecrituresApresTentative + " écriture(s) state:fuhrpark sur le geste)."
        : "A JUGER — aucune écriture (" + rapport.ecrituresApresTentative + ") mais AUCUN motif lu non plus"
          + (succes ? " alors qu'un toast de succès a paru" : "") + " : lire toastApresTentative avant de conclure.";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // ---------- ④ SOL RENDU : LA FIXTURE REVIENT À SON SOLL, QUOI QU'IL ARRIVE ----------
  // 03.09 — cette restauration vivait dans le corps du `try`. Une erreur
  // entre ① et ④ laissait le permis de P-R01-VOLLZEIT expirant DEMAIN en
  // production : la fixture que TEST 71 et les autres sondes R12
  // supposent VALABLE. Un sol se rend TOUJOURS, et son échec se dit.
  rapport.restauration = { periode: null, fuehrerschein: null };
  if (page && periodeEcrite) {
    try {
      rapport.restauration.periode = await supprimerPeriodePosee(page);
      await page.screenshot({ path: join(SORTIE, "r12-a5-periode-C-apres-nettoyage.jpeg"), type: "jpeg", quality: 85 });
    } catch (e2) {
      rapport.restauration.periode = { ok: false, motif: String(e2 && e2.message || e2) };
    }
  } else {
    rapport.restauration.periode = { ok: true, motif: "aucune période écrite — rien à supprimer" };
  }
  if (page && fsModifie) {
    try {
      await allerSurFuehrerscheine(page, MA_GUELTIG);
      const o2 = await ouvrirFuehrerscheinEdit(page, MA_GUELTIG);
      if (!o2.ok) throw new Error("ouverture édition Führerschein (restauration) : " + o2.motif);
      await warten(400);
      await ecrireGueltigBisEtSauver(page, FS_BIS_VALIDE);
      rapport.fuehrerscheinApresRestauration = await lireLigneFuehrerscheinStable(page, MA_GUELTIG, FS_BIS_VALIDE);
      rapport.restauration.fuehrerschein = !!(rapport.fuehrerscheinApresRestauration
        && rapport.fuehrerscheinApresRestauration.bis === FS_BIS_VALIDE
        && /gültig/i.test(rapport.fuehrerscheinApresRestauration.statut));
      await page.screenshot({ path: join(SORTIE, "r12-a5-periode-D-fuehrerschein-restaure.jpeg"), type: "jpeg", quality: 85 });
    } catch (e3) {
      rapport.restauration.fuehrerschein = false;
      rapport.restauration.fuehrerscheinErreur = String(e3 && e3.message || e3);
    }
  } else {
    rapport.restauration.fuehrerschein = true; // jamais touché
  }
  rapport.solRestaure = rapport.restauration.fuehrerschein === true
    && (rapport.restauration.periode ? rapport.restauration.periode.ok !== false : true);
  rapport.ecrituresTotales = ecritures.length;
  rapport.corpsIllisibles = corpsIllisibles;
  if (!rapport.solRestaure) {
    rapport.verdict = "SOL NON RENDU — " + MA_GUELTIG + " peut rester avec un permis expirant le "
      + FS_BIS_DEMAIN + " et/ou une période parasite sur " + KENNZEICHEN
      + " (voir 'restauration') · verdict de mesure : " + (rapport.verdict || "(aucun)");
  }
  try { await nav.close(); } catch (e4) { rapport.fermetureErreur = String(e4 && e4.message || e4); }
}

const cible = join(SORTIE, "R12-A5-PERMIS-EXPIRE-PENDANT-PERIODE-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
