// ============================================================
//  V10 · R12 — RUBRIQUE A7 (LA PANNE), À L'ÉCRAN.
//
//  Dossier R12, A7 : « L'upload de protocole interrompu ... exige[nt]
//  une simulation reseau ». K-0216 l'avait laissée « ENTIEREMENT NUE ».
//
//  HYPOTHÈSE LUE AU CODE (src/lib/storage.js, src/lib/files.js,
//  src/modules/fuhrpark/components/FuhrparkBereich.jsx#FahrzeugPostfach) :
//  `sSet` écrit `MEM[key]=val` de façon INCONDITIONNELLE, AVANT toute
//  tentative réseau — et sur échec réseau, ne relance JAMAIS l'erreur, se
//  contente d'un `console.warn`. `saveFile` (files.js) écrit le binaire
//  via `sSet("file:"+id, ...)` PUIS relit avec `sGet` pour vérifier — mais
//  `sGet`, hors ligne, retombe sur ce MÊME `MEM[key]` que `sSet` vient
//  d'écrire : la vérification "le binaire est bien enregistré" ne peut
//  donc JAMAIS échouer pour cause réseau, alors que c'est précisément la
//  panne qu'elle dit vouloir attraper (commentaire de `saveFile`, l.19-21).
//  Pire : la file de reprise hors-ligne (`ausstandMerken`) EXCLUT
//  explicitement les clés `file:` ("un PDF de 4 Mo la ferait tomber
//  entière") — le binaire perdu hors ligne n'est donc JAMAIS repris au
//  retour du réseau, contrairement à la métadonnée `state:fuhrpark`
//  (dokumente[]) qui, elle, EST mise en file et repart normalement.
//
//  PRÉDICTION : upload papier-protocole déclenché hors ligne → toast de
//  SUCCÈS affiché quand même (aucune des deux écritures ne lève) → au
//  retour du réseau, la carte du document réapparaît (métadonnée reprise
//  par la file) mais son "👁 Öffnen" échoue ("Datei nicht gefunden") —
//  le binaire, jamais mis en file, est perdu sans que l'écran ne l'ait
//  jamais dit.
//
//  GESTE : véhicule persistant P-R12-PROTOKOLL (sol partagé avec TEST72),
//  rôle master. Ouverture de "Papier-Protokoll hochladen", offline AVANT
//  le clic d'upload, upload d'un fichier de sonde, lecture du toast et
//  des écritures PENDANT la panne, puis reconnexion, ATTENTE de la
//  reprise de file, et RECHARGEMENT COMPLET de la page (pour repartir
//  d'une lecture serveur fraîche, MEM vidée) — seule façon de distinguer
//  un vrai succès serveur d'un succès de façade tenu par le cache mémoire
//  du même onglet.
//
//  ------------------------------------------------------------
//  03.09.2026 (tick d'adaptation oeil-84) — CE QUE L'HYPOTHESE CI-DESSUS
//  EST DEVENUE. Elle a ete REPAREE entre-temps : n°416 (K-0263, mesure en
//  production), src/lib/storage.js l.340-345 —
//      if(SPIEGEL_AUS(key)){console.warn(...);throw e;}
//  Un BINAIRE (`file:` / `foto:`) ne passe ni par la file (`ausstandMerken`
//  refuse toujours ces cles) ni par le miroir localStorage, et desormais
//  l'appelant RECOIT l'erreur au lieu d'un silence : `saveFile`
//  (src/lib/files.js) ne pose donc plus de metadonnee derriere un binaire
//  qui n'est jamais parti. Le paragraphe du dessus reste : il dit d'ou
//  vient cette sonde. Mais la PREDICTION s'inverse.
//
//  PREDICTION ATTENDUE AUJOURD'HUI (non-regression) : upload hors ligne →
//  la panne est NOMMEE a l'ecran (toast d'erreur), aucune carte de
//  document n'apparait, et apres reconnexion + rechargement frais il n'y a
//  ni carte ni binaire fantome. Une carte qui survit SANS son binaire
//  serait la REGRESSION du n°416 — c'est cela que la sonde guette.
//
//  DEUX DEFAUTS D'INSTRUMENT corriges le meme jour :
//   · le bouton « Papier-Protokoll hochladen » etait cherche dans
//     `carte.parentElement` — c'est-a-dire dans la LISTE ENTIERE des
//     vehicules : la sonde ouvrait le Postfach de la PREMIERE voiture, pas
//     celui de P-R12-PROTOKOLL. Le bouton vit DANS la carte
//     (FuhrparkBereich.jsx l.828-830) : on cherche donc dans la carte.
//   · le nettoyage de la carte de sonde vivait dans le `try` : une erreur
//     au milieu laissait un document de sonde EN PRODUCTION. Il vit
//     maintenant dans le `finally` — le sol se rend toujours.
//
//  Usage : node scripts/v10/oeil/r12-a7-upload-hors-ligne-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-PROTOKOLL";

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

const tmp = mkdtempSync(join(tmpdir(), "r12-a7-"));
const fichierSonde = join(tmp, "r12-a7-panne-upload.pdf");
const MARQUEUR = "R12-A7-PANNE-" + Date.now();
writeFileSync(fichierSonde, "%PDF-1.4\n%" + MARQUEUR + "\n", "utf8");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, marqueur: MARQUEUR, corpsIllisibles: 0 };
const ecritures = [];
// 03.09.2026 — `page` vit HORS du try : le `finally` doit pouvoir retirer
// la carte de sonde meme quand la mesure s'arrete au milieu.
let page = null;
let sondeDeposee = false;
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
        if (brut && typeof brut.value === "string") ecritures.push({ methode: m, ts: Date.now(), valeur: JSON.parse(brut.value) });
      } catch { rapport.corpsIllisibles++; /* corps illisible : compté, jamais avalé */ }
    }
  });
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console_.push(m.type() + ": " + m.text().slice(0, 300)); });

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

  const surListe = await klickText(page, "Übergabe-Protokolle");
  if (!surListe) throw new Error("menu 'Übergabe-Protokolle' introuvable");
  await new Promise((s) => setTimeout(s, 800));
  const dejaLa = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  rapport.vehiculeTrouve = dejaLa;
  if (!dejaLa) throw new Error(`véhicule ${KENNZEICHEN} introuvable — sol TEST72 absent, prérequis manquant`);

  const ouvertPapier = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte véhicule introuvable" };
    // 03.09.2026 — CHERCHER DANS LA CARTE, jamais dans `parentElement` : le
    // parent est la `.kf-liste` de TOUTES les voitures, et `find` y rendait
    // le bouton de la PREMIÈRE — la sonde ouvrait le Postfach d'un autre
    // véhicule et mesurait la panne au mauvais endroit.
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Papier-Protokoll hochladen"));
    if (!btn) return { ok: false, motif: "bouton 'Papier-Protokoll hochladen' introuvable", boutons: [...carte.querySelectorAll("button")].map((b) => b.innerText) };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!ouvertPapier.ok) throw new Error(ouvertPapier.motif + " · " + JSON.stringify(ouvertPapier.boutons || []));
  await new Promise((s) => setTimeout(s, 500));

  rapport.documentsAvant = await page.evaluate(() =>
    [...document.querySelectorAll(".modal .kf-item")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));

  // ---------- LA PANNE : hors ligne AVANT le clic d'upload ----------
  await page.setOfflineMode(true);
  rapport.offlineArme = true;
  await new Promise((s) => setTimeout(s, 300));

  const inputFichier = await page.$(".modal input[type=file]");
  if (!inputFichier) throw new Error("input[type=file] introuvable");
  const avantUploadOffline = ecritures.length;
  await inputFichier.uploadFile(fichierSonde);
  sondeDeposee = true;   // à partir d'ici, le `finally` doit tenter le retrait
  // Le bouton porte le texte "📎 Dokument hochladen" QUAND IL EST LIBRE, et
  // "📎 …" pendant `busy` (FuhrparkBereich.jsx l.708-709, relu le 03.09 :
  // `<button className="btn-prim fp-einst-btn" disabled={busy}>`) — chercher le
  // bouton PAR LE TEXTE "libre" échoue donc TANT QU'IL EST BUSY (piège trouvé
  // par ce tick même : le premier essai rapportait à tort "déjà retombé" dès
  // le premier sondage). On le retrouve par sa CLASSE, stable dans les deux
  // états, et on lit SON PROPRE texte pour juger `busy`. On échantillonne
  // aussi le toast À CHAQUE PAS (il s'auto-efface à 2600ms, l'attente finale
  // seule le manquerait).
  let busyRetombe = false;
  const toastsVus = [];
  for (let i = 0; i < 40 && !busyRetombe; i++) {
    await new Promise((s) => setTimeout(s, 250));
    const etat = await page.evaluate(() => {
      const btn = document.querySelector(".modal button.btn-prim.fp-einst-btn");
      const toast = document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null;
      return { busyTexte: btn ? btn.innerText.trim() : null, disabled: btn ? btn.disabled : null, toast };
    });
    if (etat.toast) toastsVus.push(etat.toast);
    busyRetombe = etat.disabled === false && etat.busyTexte && !etat.busyTexte.includes("…");
  }
  rapport.busyRetombeSousPanne = busyRetombe;
  rapport.toastsVusPendantPanne = [...new Set(toastsVus)];
  rapport.toastPendantPanne = toastsVus[toastsVus.length - 1] || null;
  rapport.ecrituresPendantPanne = ecritures.length - avantUploadOffline;
  // n°416 : « ce qui ne peut pas attendre ne fait pas semblant ». La panne
  // doit se DIRE. On ne juge pas la langue du message, on juge qu'un
  // message d'échec existe (les libellés passent par tt(), six langues).
  rapport.panneNommeeALEcran = rapport.toastsVusPendantPanne
    .some((t) => /nicht|fehler|error|konnte|échou|erreur|fail/i.test(t));
  rapport.documentsApresUploadOffline = await page.evaluate(() =>
    [...document.querySelectorAll(".modal .kf-item")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));
  await page.screenshot({ path: join(repo, "r12-a7-A-upload-hors-ligne.jpeg"), type: "jpeg", quality: 85 });

  // ---------- RETOUR RÉSEAU ----------
  await page.setOfflineMode(false);
  rapport.offlineLeve = true;
  // Laisse la file de reprise (`online` → `ausstandSenden`) et un éventuel
  // refetch React Query travailler avant de juger quoi que ce soit.
  await new Promise((s) => setTimeout(s, 4000));
  rapport.documentsApresReconnexionMemeOnglet = await page.evaluate(() =>
    [...document.querySelectorAll(".modal .kf-item")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));

  // ---------- LA PREUVE : un rechargement COMPLET, MEM vidée ----------
  // Seule une lecture qui repart de zéro (nouveau `MEM`, vraie requête
  // serveur) distingue un succès réel d'un succès de façade tenu par le
  // cache mémoire du même onglet.
  await page.reload({ waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 2500));
  await wartenAufMenue(page, 60);
  const surListe2 = await klickText(page, "Übergabe-Protokolle");
  if (!surListe2) throw new Error("menu 'Übergabe-Protokolle' introuvable après rechargement");
  await new Promise((s) => setTimeout(s, 800));
  const ouvertPapier2 = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    // 03.09.2026 — même correction qu'à l'aller : la carte, pas la liste.
    const btn = carte && [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Papier-Protokoll hochladen"));
    if (!btn) return { ok: false };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!ouvertPapier2.ok) throw new Error("réouverture du Postfach après rechargement impossible");
  await new Promise((s) => setTimeout(s, 600));
  rapport.documentsApresRechargementFrais = await page.evaluate(() =>
    [...document.querySelectorAll(".modal .kf-item")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));
  await page.screenshot({ path: join(repo, "r12-a7-B-apres-rechargement-frais.jpeg"), type: "jpeg", quality: 85 });

  const cardeSonde = rapport.documentsApresRechargementFrais.find((t) => t.includes("r12-a7-panne-upload"));
  rapport.cartePresenteApresRechargement = !!cardeSonde;

  if (cardeSonde) {
    // La carte existe (métadonnée reprise par la file) : on clique "Öffnen"
    // pour voir si le BINAIRE, lui, a survécu.
    const ouvrir = await page.evaluate(() => {
      const items = [...document.querySelectorAll(".modal .kf-item")];
      const item = items.find((e) => e.innerText.includes("r12-a7-panne-upload"));
      const btn = item && [...item.querySelectorAll("button, .linkbtn")].find((b) => b.innerText.includes("Öffnen"));
      if (!btn) return { ok: false, motif: "bouton Öffnen introuvable sur la carte" };
      btn.click();
      return { ok: true };
    });
    await new Promise((s) => setTimeout(s, 600));
    rapport.toastApresOeffnen = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
    rapport.previewOuverte = await page.evaluate(() => !!document.querySelector(".modal img, .modal iframe, .modal embed"));
    await page.screenshot({ path: join(repo, "r12-a7-C-tentative-ouverture.jpeg"), type: "jpeg", quality: 85 });
  }

  rapport.erreursConsole = console_.slice(0, 30);
  // 03.09.2026 — verdict RETOURNÉ : depuis le n°416 (K-0263), la panne est
  // censée se dire et rien ne doit rester. Ce qui était le défaut attendu
  // est devenu la régression à guetter.
  rapport.verdict = rapport.cartePresenteApresRechargement
    ? (rapport.previewOuverte
        ? "ORANGE — carte ET binaire ont survécu à la panne : à comprendre (rejeu du même fichier ? cache ?), le n°416 promet un refus, pas un succès."
        : "ROUGE — RÉGRESSION du n°416 (K-0263) : après reconnexion et rechargement FRAIS, la carte du document existe mais son ouverture échoue — la métadonnée est repartie sans son binaire, exactement ce que storage.js l.340-345 doit désormais empêcher en relançant l'erreur sur les clés file:.")
    : (rapport.panneNommeeALEcran
        ? "VERT — non-régression n°416 : hors ligne, l'upload a NOMMÉ la panne à l'écran et n'a laissé ni carte ni binaire fantôme après rechargement frais."
        : "ROUGE — la perte est propre mais MUETTE : rien n'a survécu au rechargement frais et aucun message d'échec n'a été vu pendant la panne (toasts vus : voir toastsVusPendantPanne) — l'écran a laissé croire que c'était fait.");
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // ---------- LE SOL SE REND TOUJOURS (03.09.2026) ----------
  // Le retrait de la carte de sonde vivait dans le `try` : toute erreur au
  // milieu (et une sonde de PANNE en produit par métier) laissait un
  // document de sonde en PRODUCTION. Il vit désormais ici, et quand il
  // n'est pas possible il le DIT, plutôt que de se taire.
  if (page && sondeDeposee) {
    try {
      const supprime = await page.evaluate(() => {
        const items = [...document.querySelectorAll(".modal .kf-item")];
        const item = items.find((e) => e.innerText.includes("r12-a7-panne-upload"));
        const btn = item && [...item.querySelectorAll("button, .linkbtn")].find((b) => b.innerText.includes("🗑"));
        if (!btn) return false;
        btn.click();
        return true;
      });
      await new Promise((s) => setTimeout(s, 300));
      const confirme = await page.evaluate(() => {
        const btn = [...document.querySelectorAll(".modal-bg button, .modal button")].find((b) => /wirklich|entfernen|confirm|ja/i.test(b.innerText));
        if (btn) { btn.click(); return true; }
        return false;
      });
      await new Promise((s) => setTimeout(s, 500));
      rapport.nettoyageTente = { supprime, confirme };
      rapport.documentsApresNettoyage = await page.evaluate(() =>
        [...document.querySelectorAll(".modal .kf-item")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));
      if (!supprime) rapport.nettoyageAVerifierALaMain = "carte de sonde non retrouvée à l'écran — vérifier le Fahrzeugpostfach de " + KENNZEICHEN;
    } catch (e2) {
      rapport.nettoyageTente = { erreur: String((e2 && e2.message) || e2) };
      rapport.nettoyageAVerifierALaMain = "nettoyage impossible — vérifier le Fahrzeugpostfach de " + KENNZEICHEN;
    }
  }
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A7-UPLOAD-HORS-LIGNE-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
