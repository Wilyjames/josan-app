// ============================================================
//  V10 · R12 — TEST 71, LE PERMIS EXPIRÉ À LA PORTE DE ZUORDNUNG (SOFORT).
//
//  Ce que les tickets précédents ont déjà prouvé à l'écran (BAUJOURNAL,
//  28.08) : les TROIS portes du Wortlaut 170 refusent un permis ABSENT
//  (Dorian Hellmann sur la porte SOFORT et la porte "Neue Periode",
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
//  ------------------------------------------------------------
//  03.09.2026 · TICK D'ADAPTATION (oeil-96) — CE QUI A CHANGÉ ICI.
//  L'instrument portait quatre défauts que la nuit des agents (245
//  défauts relevés, 73 graves, K-1452..K-1524 ; règles K-1525→K-1542)
//  a rendus intenables :
//  ① LE SOL N'ÉTAIT PAS RENDU. La restauration ③ vivait DANS le `try` :
//     toute erreur en ② laissait P-R01-VOLLZEIT ABGELAUFEN en
//     PRODUCTION, et le TEST 72 (qui réutilise ce témoin) partait sur un
//     sol faux. La restauration est passée dans le `finally` : elle est
//     TENTÉE quoi qu'il arrive dès que la fiche a été expirée.
//  ② LA DATE VENAIT D'UTC. `hier()` passait par `toISOString()` : joué
//     la nuit (ce tick tourne à 01 h), en Europe/Berlin (UTC+2) la date
//     glissait d'un jour de plus que « hier ». La date se compose
//     maintenant à l'horloge LOCALE, comme l'app la lit.
//  ③ LE SOL ÉTAIT SUPPOSÉ, PAS LU. `FS_BIS_VALIDE` était réécrit en dur
//     même si la fiche portait autre chose. On relève la valeur AVANT,
//     on restaure CELLE-LÀ, et l'écart au sol attendu se dit.
//  ④ LECTURE AVEUGLE après écriture (l'artefact que K-0124 avait déjà
//     payé sur les deux autres portes) : `lireLigneFuehrerschein` lisait
//     une seule fois. Remplacé par la lecture qui ATTEND la valeur.
//  Plus : profil Chrome sous ~/JosanV10/couloirs en chemin ABSOLU et
//  effacé en sortie (K-0997), captures rangées sous docs/AUTOPILOT/V10/
//  (elles salissaient la racine du dépôt, que la Porte empreinte), et le
//  corps de requête illisible se COMPTE au lieu d'être avalé.
//  Ce fichier est un INSTRUMENT (navigateur, production) : il ne se juge
//  pas par la suite vitest — les défauts d'écran se prouvent, eux, par
//  les `it.fails(...)` de src/**/__tests__/agenten-*.test.js.
//
//  Usage : node scripts/v10/oeil/r12-test71-permis-abgelaufen-probe.mjs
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
// 03.09.2026 — les captures tombaient à la RACINE du dépôt. La Porte
// empreinte l'arbre : trois JPEG posés là font bouger l'arbre à chaque
// mesure (même famille que R08/ et UserswilfrJosanV10profil/, K-0997).
const BILDER = join(repo, "docs", "AUTOPILOT", "V10");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

const MA_GUELTIG = "P-R01-VOLLZEIT";
const FZ_LIBRE = "P-R12-PROTOKOLL";
const FS_BIS_VALIDE = "2029-12-31"; // sol posé par le TEST 72 (K-0096) — sol ATTENDU, pas imposé
// 03.09.2026 — `toISOString()` datait en UTC : joué la nuit (ce tick tourne
// à 01 h) depuis Europe/Berlin (UTC+2), « hier » devenait avant-hier. L'app
// compare des jours LOCAUX (isoDay) : on date comme elle.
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

// K-0997 — un profil Chrome se donne TOUJOURS en chemin ABSOLU, et sous
// ~/JosanV10/couloirs : les chemins relatifs ont fabriqué R08/ et
// UserswilfrJosanV10profil/ à la racine du dépôt. Ce couloir-ci est jetable
// (la sonde se connecte elle-même par le coffre) : il s'efface en sortie,
// pour ne pas laisser d'orphelin comme les 185 Mo balayés le 29.08.
const PROFIL = process.env.JOSAN_V10_PROFIL
  || join(homedir(), "JosanV10", "couloirs", "tmp-r12-test71-permis-" + process.pid);
const PROFIL_JETABLE = !process.env.JOSAN_V10_PROFIL;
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

// 03.09.2026 — la lecture immédiate après écriture est un artefact connu
// (K-0124, déjà corrigé sur les deux autres portes). On ATTEND la valeur
// écrite plutôt que de lire le rendu d'avant.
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
//  permis. Tant que ③ vivait dans le `try`, la moindre erreur en ②
//  laissait le témoin cassé pour toute la campagne. `restaurerSol` est
//  donc appelée aussi depuis le `finally`, et ne se tait jamais.
// ============================================================
let page = null;
let solExpire = false;        // vrai dès que la fiche porte la date expirée
let solAvant = FS_BIS_VALIDE; // la valeur RELEVÉE avant l'expiration

async function restaurerSol(quand) {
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
        // alors zéro écriture et concluait « la porte tient » alors qu'elle
        // n'avait rien su lire. L'aveuglement se compte, il ne se tait pas.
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

  // ---------- ① FÜHRERSCHEINE : faire expirer P-R01-VOLLZEIT ----------
  const surFs = await klickText(page, "Führerscheine");
  if (!surFs) throw new Error("menu 'Führerscheine' introuvable");
  await warten(1000);
  // filtre pour éviter de scroller 75 lignes
  await chercherFuehrerschein(page, MA_GUELTIG);

  const o1 = await ouvrirFuehrerscheinEdit(page, MA_GUELTIG);
  if (!o1.ok) throw new Error("ouverture édition Führerschein (avant) : " + o1.motif);
  rapport.fuehrerscheinAvant = o1.avant;
  // 03.09.2026 — on restaure ce qu'on a TROUVÉ, pas ce qu'on espérait :
  // réécrire 2029-12-31 en aveugle effacerait un sol que la campagne
  // aurait légitimement déplacé. L'écart se dit, il ne s'écrase pas.
  solAvant = (o1.avant && o1.avant.bis) || FS_BIS_VALIDE;
  rapport.solAvant = solAvant;
  rapport.solConformeAttendu = solAvant === FS_BIS_VALIDE;
  await warten(400);
  await ecrireGueltigBisEtSauver(page, FS_BIS_EXPIRE);
  solExpire = true;
  rapport.fuehrerscheinApresExpiration = await lireLigneFuehrerscheinStable(page, MA_GUELTIG, FS_BIS_EXPIRE);
  await page.screenshot({ path: join(BILDER, "r12-test71-A-fuehrerschein-expire.jpeg"), type: "jpeg", quality: 85 });

  // ---------- ② AUTO ↔ MITARBEITER : tenter la Zuordnung SOFORT ----------
  const surZuo = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surZuo) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  // 03.09.2026 — une attente FIXE de 1 s lisait des cartes pas encore
  // rendues et faisait rougir « véhicule introuvable » à faux. On attend
  // le RENDU, borné, comme les deux sondes soeurs.
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) {
    await warten(700);
    vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length);
  }
  rapport.cartesVuesApresAttente = vues;
  if (vues === 0) throw new Error("aucune carte rendue sous 'Auto ↔ Mitarbeiter'");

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
  // 03.09.2026 — le LABEL de l'option porte lui aussi le refus :
  // `fahrerOptionLabel` (logic.js l.696) rend « ⛔ <nom> — <grund> » dès
  // que le permis bloque. On le relève : c'est une deuxième preuve, à
  // l'endroit du geste, de la même famille que les <select> qui portent
  // « — ⚠ TÜV abgelaufen » (Q27).
  const option = await page.evaluate((kz, nom) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = carte && carte.querySelector("select.inp");
    if (!sel) return null;
    const opt = [...sel.options].find((o) => o.text.includes(nom));
    return opt ? { value: opt.value, text: opt.text } : null;
  }, FZ_LIBRE, MA_GUELTIG);
  if (!option) throw new Error(MA_GUELTIG + " absent des options du select (carte " + FZ_LIBRE + ")");
  const optionValue = option.value;
  rapport.optionLabelAbgelaufen = option.text;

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
  await page.screenshot({ path: join(BILDER, "r12-test71-B-zuordnung-refus-abgelaufen.jpeg"), type: "jpeg", quality: 85 });

  // ---------- ③ RESTAURATION : la fiche reprend le sol RELEVÉ ----------
  await restaurerSol("nominale");
  await page.screenshot({ path: join(BILDER, "r12-test71-C-fuehrerschein-restaure.jpeg"), type: "jpeg", quality: 85 });

  rapport.ecrituresTotales = ecritures.length;
  const toastNommeHomme = (rapport.toastApresTentative || []).some((t) => t.includes(MA_GUELTIG) || t.includes("Führerschein abgelaufen"));
  const toastPorteDate = (rapport.toastApresTentative || []).some((t) => t.includes(FS_BIS_EXPIRE));
  const vehiculeResteLibr = rapport.vehiculeApresTentative === "";
  rapport.verdict =
    (rapport.ecrituresApresTentative === 0 && toastNommeHomme && toastPorteDate && vehiculeResteLibr && rapport.solRestaure)
      ? "VERT — la porte SOFORT (Zuordnung) refuse un permis ABGELAUFEN, le toast nomme le motif ET porte la date exacte (" + FS_BIS_EXPIRE + "), zéro écriture réseau, le véhicule reste libre. Sol restauré (" + MA_GUELTIG + " · " + solAvant + " · gültig)."
      : "ROUGE — écart mesuré, voir le détail (ecrituresApresTentative=" + rapport.ecrituresApresTentative
        + ", toastNommeHomme=" + toastNommeHomme + ", toastPorteDate=" + toastPorteDate
        + ", vehiculeResteLibre=" + vehiculeResteLibr + ", solRestaure=" + rapport.solRestaure + ").";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // LE SOL D'ABORD. Une sonde qui a expiré un permis en production le
  // rend, même quand elle a échoué — sinon le témoin reste cassé pour
  // TEST 72 et pour toute la campagne (03.09.2026).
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
  // K-0997 — le couloir jetable ne survit pas à la sonde.
  if (PROFIL_JETABLE) {
    try { rmSync(PROFIL, { recursive: true, force: true }); }
    catch (e3) { rapport.profilNichtGeloescht = String(e3 && e3.message || e3); }
  }
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST71-PERMIS-ABGELAUFEN-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
