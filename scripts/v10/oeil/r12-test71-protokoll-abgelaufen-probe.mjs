// ============================================================
//  V10 · R12 — TEST 71, LE PERMIS EXPIRÉ À LA TROISIÈME PORTE
//  (PROTOKOLL / UEBERNAHME, protokollAnlegen).
//
//  K-0129 (tick précédent R12, 28.08) a fermé les portes SOFORT (K-0124)
//  et Neue Periode (K-0129) du Wortlaut 170 avec un permis ABGELAUFEN.
//  Reste nommément ouvert, écrit par K-0129 : « la TROISIÈME porte
//  (protocole self-service QR / uebernahme) n'a été rejouée qu'avec un
//  permis ABSENT (K-0096) — jamais avec un permis ABGELAUFEN, et exige
//  une Zuordnung vivante [...] à semer spécifiquement pour le prochain
//  tick R12. » Cette sonde ferme ce reste.
//
//  repository.js l.451-456 (protokollAnlegen, art:uebernahme) appelle la
//  MÊME fuehrerscheinSperrText que les deux portes déjà closes — mais le
//  clic ne l'atteint jamais ici : FahrzeugProtokollSheet.jsx l.108
//  DISABLE le bouton côté client dès que fs.fahrbereit est faux (fehlt
//  OU abgelaufen), donc le refus se lit AVANT le clic (comme K-0096
//  l'avait déjà mesuré pour le permis ABSENT sur ce même véhicule).
//  Ce que K-0096 n'a PAS vu : le texte affiché dans le panneau (okrow,
//  l.77-80) DIFFÈRE selon la cause — « Kein Führerschein erfasst »
//  (fehlt) contre « Führerschein abgelaufen (DATE) » (abgelaufen, la
//  date de n332 visible ICI aussi, pas seulement dans le toast des deux
//  autres portes) — vérifié ce tick.
//
//  Géste, sur P-R12-PROTOKOLL (véhicule persistant déjà établi par
//  K-0096) et P-R01-VOLLZEIT (fiche P-R12-FS-0001 posée par K-0096,
//  restaurée à 2029-12-31 par K-0124/K-0129) :
//  ① Führerscheine — faire expirer P-R01-VOLLZEIT (gültig bis = hier).
//  ② Protokoll (unterschreiben) sur P-R12-PROTOKOLL, art Übernahme,
//     sélectionner P-R01-VOLLZEIT : lire l'okrow (warte=true, texte
//     "abgelaufen" + la date exacte), lire l'état du bouton (disabled),
//     forcer le clic malgré le disabled — zéro écriture attendue.
//  ③ RESTAURATION — la fiche reprend EXACTEMENT 2029-12-31.
//
//  Contrat (tick MESURE) : aucune ligne de code touchée. Un défaut ici
//  s'écrit au registre, il ne se corrige pas dans ce tick.
//
//  ------------------------------------------------------------
//  03.09.2026 · TICK D'ADAPTATION (oeil-96) — CE QUI A CHANGÉ ICI.
//  ① LE SOL N'ÉTAIT PAS RENDU. Cette sonde-ci était la plus exposée :
//     elle expire un permis, PUIS ouvre un modal, PUIS force un clic —
//     et la restauration ③ vivait derrière tout cela, dans le `try`. Une
//     seule erreur de modal laissait P-R01-VOLLZEIT ABGELAUFEN en
//     PRODUCTION. Elle est passée dans le `finally`, et le modal se
//     ferme même quand le chemin casse.
//  ② LA DATE VENAIT D'UTC : `toISOString()` décalait « hier » d'un jour
//     de plus la nuit, depuis Europe/Berlin. Horloge LOCALE désormais —
//     ce qui compte double ici, puisque le panneau okrow doit porter
//     EXACTEMENT cette date (n332).
//  ③ Le garde de sol (l.198) refusait de travailler si la fiche ne
//     portait pas 2029-12-31 : il DIT maintenant l'écart et restaure la
//     valeur RELEVÉE, au lieu d'imposer une valeur d'hier.
//  Plus : profil Chrome ABSOLU sous ~/JosanV10/couloirs, effacé en
//  sortie (K-0997) ; captures rangées sous docs/AUTOPILOT/V10/ ; corps
//  de requête illisible COMPTÉ au lieu d'être avalé.
//  Ce fichier est un INSTRUMENT (navigateur, production) : il ne se juge
//  pas par la suite vitest — les défauts d'écran se prouvent par les
//  `it.fails(...)` de src/**/__tests__/agenten-*.test.js.
//
//  Usage : node scripts/v10/oeil/r12-test71-protokoll-abgelaufen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
// 03.09.2026 — les captures tombaient à la RACINE du dépôt, que la Porte
// empreinte (baumbewegung) : chaque mesure faisait bouger l'arbre.
const BILDER = join(repo, "docs", "AUTOPILOT", "V10");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

const KENNZEICHEN = "P-R12-PROTOKOLL";
const MA_GUELTIG = "P-R01-VOLLZEIT";
const FS_BIS_VALIDE = "2029-12-31"; // sol posé par K-0124/K-0129 — sol ATTENDU, pas imposé
// 03.09.2026 — `toISOString()` datait en UTC : joué la nuit depuis
// Europe/Berlin (UTC+2), « hier » devenait avant-hier, et l'okrow devait
// alors porter une date que la sonde n'attendait pas. Horloge LOCALE.
function isoJourLokal(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function hier() {
  const d = new Date(); d.setDate(d.getDate() - 1);
  return isoJourLokal(d);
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

// K-0997 — un profil Chrome se donne TOUJOURS en chemin ABSOLU, sous
// ~/JosanV10/couloirs. Ce couloir-ci est jetable (la sonde se connecte
// elle-même par le coffre) : il s'efface en sortie, pour ne pas laisser
// d'orphelin comme les 185 Mo balayés le 29.08.
const PROFIL = process.env.JOSAN_V10_PROFIL
  || join(homedir(), "JosanV10", "couloirs", "tmp-r12-test71-protokoll-" + process.pid);
const PROFIL_JETABLE = !process.env.JOSAN_V10_PROFIL;
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), MA_GUELTIG, KENNZEICHEN, FS_BIS_VALIDE, FS_BIS_EXPIRE, fehler: null };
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

async function chercherFuehrerschein(page, nom) {
  await page.evaluate((q) => {
    const inp = document.querySelector("input.inp.search");
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, q);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, nom);
  await warten(400);
}

// ============================================================
//  LE SOL SE REND DANS UN `finally`, PAS À LA FIN DU CHEMIN HEUREUX.
//  (03.09.2026) Cette sonde ÉCRIT en production : elle fait expirer un
//  permis, ouvre un modal, force un clic. Tant que ③ vivait dans le
//  `try`, une erreur de modal laissait le témoin cassé pour toute la
//  campagne. Le modal se ferme et le sol se rend depuis le `finally`.
// ============================================================
let page = null;
let solExpire = false;
let solAvant = FS_BIS_VALIDE;

async function fermerModal() {
  if (!page) return false;
  return page.evaluate(() => {
    const btn = document.querySelector(".modal .m-x");
    if (btn) { btn.click(); return true; }
    return false;
  });
}

async function restaurerSol(quand) {
  await fermerModal();       // le menu ne se clique pas sous un modal ouvert
  await warten(300);
  const surFs2 = await klickText(page, "Führerscheine");
  if (!surFs2) throw new Error("menu 'Führerscheine' introuvable (restauration " + quand + ")");
  await warten(1000);
  await chercherFuehrerschein(page, MA_GUELTIG);
  const o2 = await ouvrirFuehrerscheinEdit(page, MA_GUELTIG);
  if (!o2.ok) throw new Error("ouverture édition Führerschein (restauration " + quand + ") : " + o2.motif);
  await warten(400);
  await ecrireGueltigBisEtSauver(page, solAvant);
  rapport.fuehrerscheinApresRestauration = await lireLigneFuehrerscheinStable(page, MA_GUELTIG, solAvant);
  rapport.solRestaure = !!(rapport.fuehrerscheinApresRestauration
    && rapport.fuehrerscheinApresRestauration.bis === solAvant
    && /gültig/i.test(rapport.fuehrerscheinApresRestauration.statut));
  rapport.restaurationVoie = quand;
  if (rapport.solRestaure) solExpire = false;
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
      } catch (e) {
        // 03.09.2026 — un corps illisible était AVALÉ : la sonde comptait
        // alors zéro écriture et concluait « la porte tient » sans avoir
        // rien su lire. L'aveuglement se compte, il ne se tait pas.
        rapport.corpsUnlesbar = (rapport.corpsUnlesbar || 0) + 1;
        rapport.corpsUnlesbarLetzter = String(e && e.message || e);
      }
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

  // ---------- 0) LE VÉHICULE P-R12-PROTOKOLL DOIT DÉJÀ EXISTER ----------
  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");
  await warten(800);
  const dejaLa = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  rapport.vehiculeDejaExistant = dejaLa;
  if (!dejaLa) throw new Error("véhicule " + KENNZEICHEN + " introuvable — prérequis (K-0096) manquant, ce tick ne le crée pas");

  // ---------- ① FÜHRERSCHEINE : faire expirer P-R01-VOLLZEIT ----------
  const surFs = await klickText(page, "Führerscheine");
  if (!surFs) throw new Error("menu 'Führerscheine' introuvable");
  await warten(1000);
  await chercherFuehrerschein(page, MA_GUELTIG);

  const o1 = await ouvrirFuehrerscheinEdit(page, MA_GUELTIG);
  if (!o1.ok) throw new Error("ouverture édition Führerschein (avant) : " + o1.motif);
  rapport.fuehrerscheinAvant = o1.avant;
  // 03.09.2026 — le sol se RELÈVE, il ne s'impose pas : on restaure la
  // valeur trouvée, et l'écart au sol attendu (2029-12-31, K-0124/K-0129)
  // se DIT au lieu d'arrêter la mesure. Un sol DÉJÀ expiré, lui, arrête :
  // la sonde ne saurait plus distinguer son propre geste du terrain.
  solAvant = (o1.avant && o1.avant.bis) || FS_BIS_VALIDE;
  rapport.solAvant = solAvant;
  rapport.solConformeAttendu = solAvant === FS_BIS_VALIDE;
  if (solAvant <= isoJourLokal(new Date())) {
    throw new Error("sol impraticable : " + MA_GUELTIG + " porte déjà une date passée (bis=" + solAvant + ") — un tick précédent n'a pas rendu son sol");
  }
  await warten(400);
  await ecrireGueltigBisEtSauver(page, FS_BIS_EXPIRE);
  solExpire = true;
  rapport.fuehrerscheinApresExpiration = await lireLigneFuehrerscheinStable(page, MA_GUELTIG, FS_BIS_EXPIRE);
  await page.screenshot({ path: join(BILDER, "r12-test71-protokoll-A-fuehrerschein-expire.jpeg"), type: "jpeg", quality: 85 });

  // ---------- ② PROTOKOLL (UNTERSCHREIBEN) : Übernahme avec permis expiré ----------
  const surZuo = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surZuo) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) {
    await warten(700);
    vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length);
  }
  if (vues === 0) throw new Error("aucune carte rendue sous 'Auto ↔ Mitarbeiter'");

  const ouvrirProtokoll = async () => {
    const ok = await page.evaluate((kz) => {
      const cartes = [...document.querySelectorAll(".kf-item")];
      const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
      if (!carte) return { ok: false, motif: "carte véhicule introuvable", cartesVues: cartes.map((c) => c.querySelector(".kf-item-t")?.innerText || "?") };
      const conteneur = carte.parentElement || carte;
      const btn = [...conteneur.querySelectorAll("button")].find((b) => b.innerText.includes("Protokoll (unterschreiben)"));
      if (!btn) return { ok: false, motif: "bouton 'Protokoll (unterschreiben)' introuvable", boutons: [...conteneur.querySelectorAll("button")].map((b) => b.innerText) };
      btn.click();
      return { ok: true };
    }, KENNZEICHEN);
    if (!ok.ok) throw new Error(ok.motif + " · " + JSON.stringify(ok.boutons || ok.cartesVues || []));
    await warten(400);
  };

  await ouvrirProtokoll();
  rapport.artOuverte = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
  if (rapport.artOuverte && rapport.artOuverte.includes("Rückgabe")) {
    // Le sol doit être libre (Übernahme) pour cette porte — sinon un run
    // précédent a laissé le véhicule assigné sans Rückgabe écrite (latence
    // Supabase, même famille que TEST72 §2bis). Bascule sur l'onglet.
    const bascule = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".modal .seg2 button")].find((b) => b.innerText.includes("Übernahme"));
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (!bascule) throw new Error("bascule vers l'onglet 'Übernahme' impossible — véhicule resté assigné (hygiène du sol à faire par un autre tick)");
    await warten(300);
    rapport.artOuverte = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
  }

  const selection = await page.evaluate((nom) => {
    const inp = document.querySelector(".modal input[list='fz-prot-ma']");
    if (!inp) return { ok: false, motif: "champ Mitarbeiter introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, MA_GUELTIG);
  if (!selection.ok) throw new Error(selection.motif);
  await warten(500);

  rapport.okrowAbgelaufen = await page.evaluate(() => {
    const el = document.querySelector(".modal .okrow");
    return el ? { texte: el.innerText.trim(), warte: el.className.includes("warte") } : null;
  });

  // Champs + signature remplis malgré le refus attendu — la porte doit
  // tenir sur le SEUL état du permis, pas sur un formulaire incomplet.
  await page.evaluate((km, zustand) => {
    const form = document.querySelector(".modal .fp-form");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const kmInp = form.querySelector("input[type=number]");
    if (kmInp) { setter.call(kmInp, km); kmInp.dispatchEvent(new Event("input", { bubbles: true })); }
    const zustandInp = [...form.querySelectorAll("input.inp")].find((i) => (i.placeholder || "").includes("sauber"));
    if (zustandInp) { setter.call(zustandInp, zustand); zustandInp.dispatchEvent(new Event("input", { bubbles: true })); }
    const checks = [...form.querySelectorAll(".fz-prot-check input[type=checkbox]")];
    checks.forEach((c) => { if (!c.checked) c.click(); });
  }, "1", "sonde TEST71/protokoll — permis ABGELAUFEN, refus attendu");
  await page.evaluate(() => {
    const canvas = document.querySelector(".modal .signatur-pad");
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    const dispatch = (type, x, y, buttons) => canvas.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true,
      button: 0, buttons, clientX: r.left + x, clientY: r.top + y,
    }));
    dispatch("pointerdown", 10, r.height / 2, 1);
    for (let i = 1; i <= 6; i++) dispatch("pointermove", 10 + i * (r.width - 20) / 6, r.height / 2 + (i % 2 ? -18 : 18), 1);
    dispatch("pointerup", r.width - 10, r.height / 2, 0);
  });
  await warten(300);

  rapport.boutonUebernahmeAbgelaufen = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".modal button.btn-prim")].find((b) => b.innerText.includes("Übernahme verbindlich unterschreiben"));
    return btn ? { trouve: true, disabled: btn.disabled, texte: btn.innerText.trim() } : { trouve: false };
  });

  const avantTentative = ecritures.length;
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".modal button.btn-prim")].find((b) => b.innerText.includes("Übernahme verbindlich unterschreiben"));
    if (btn) btn.click(); // forcé malgré le disabled — la porte doit tenir même forcée
  });
  await warten(700);
  rapport.ecrituresApresTentative = ecritures.length - avantTentative;
  rapport.toastApresTentative = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
  await page.screenshot({ path: join(BILDER, "r12-test71-protokoll-B-refus-abgelaufen.jpeg"), type: "jpeg", quality: 85 });

  rapport.modalFerme = await fermerModal();
  await warten(300);

  // ---------- ③ RESTAURATION : la fiche reprend le sol RELEVÉ ----------
  await restaurerSol("nominale");
  await page.screenshot({ path: join(BILDER, "r12-test71-protokoll-C-fuehrerschein-restaure.jpeg"), type: "jpeg", quality: 85 });

  rapport.ecrituresTotales = ecritures.length;
  const okrowNommeAbgelaufen = !!(rapport.okrowAbgelaufen && rapport.okrowAbgelaufen.warte
    && /abgelaufen/i.test(rapport.okrowAbgelaufen.texte));
  const okrowPorteDate = !!(rapport.okrowAbgelaufen && rapport.okrowAbgelaufen.texte.includes(FS_BIS_EXPIRE));
  const boutonDisabled = !!(rapport.boutonUebernahmeAbgelaufen && rapport.boutonUebernahmeAbgelaufen.trouve && rapport.boutonUebernahmeAbgelaufen.disabled);

  rapport.verdict =
    (okrowNommeAbgelaufen && okrowPorteDate && boutonDisabled && rapport.ecrituresApresTentative === 0 && rapport.solRestaure)
      ? "VERT — la troisième porte du Wortlaut 170 (Protokoll/Übernahme) refuse aussi un permis ABGELAUFEN : bouton DISABLED avant tout clic (comme K-0096 l'avait vu pour l'ABSENT), le panneau okrow NOMME la cause ('abgelaufen') ET porte la date exacte (" + FS_BIS_EXPIRE + ", n332, cohérent avec K-0124/K-0129), zéro écriture réseau même en forçant le clic. Sol restauré (" + MA_GUELTIG + " · " + solAvant + " · gültig)."
      : "ROUGE — écart mesuré (okrowNommeAbgelaufen=" + okrowNommeAbgelaufen + ", okrowPorteDate=" + okrowPorteDate
        + ", boutonDisabled=" + boutonDisabled + ", ecrituresApresTentative=" + rapport.ecrituresApresTentative
        + ", solRestaure=" + rapport.solRestaure + ").";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // LE SOL D'ABORD (03.09.2026) : une sonde qui a expiré un permis en
  // production le rend, même quand elle a échoué au milieu du modal.
  if (solExpire && page) {
    try {
      await restaurerSol("secours");
    } catch (e2) {
      rapport.solNotfallFehler = String(e2 && e2.message || e2);
      rapport.solRestaure = false;
    }
  }
  rapport.solNochAbgelaufen = solExpire;
  await nav.close();
  if (PROFIL_JETABLE) {
    try { rmSync(PROFIL, { recursive: true, force: true }); }
    catch (e3) { rapport.profilNichtGeloescht = String(e3 && e3.message || e3); }
  }
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST71-PROTOKOLL-ABGELAUFEN-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
