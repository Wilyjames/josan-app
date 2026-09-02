// ============================================================
//  V10 · R12 — LA CASCADE DE SUPPRESSION D'UN VÉHICULE, REJOUÉE À L'ÉCRAN.
//
//  docs/TEST-ULTIME/RETEST-QUEUE.md l.236 (RESERVE) : « la cascade de
//  suppression d'un véhicule laisse `protokolle`, `dokumente` et
//  `fahrzeugAnfragen` orphelins » — constat de CODE (repository.js l.359),
//  jamais rejoué à l'écran. Condition de sortie écrite : « fabriquer un
//  Protokoll (ou un document) sur un véhicule P-*, le supprimer, et
//  regarder ce que le Postfach et la liste des protocoles disent ensuite ».
//
//  RE-VÉRIFICATION D'ABORD (loi anti-simplification) : `fahrzeugAnfragen`
//  (repository.js l.407, `fahrzeugAnfrageStellen`) ne porte PAS de
//  `fahrzeugId` — { id, maId, maName, grund, status } — ce n'est pas une
//  demande SUR un véhicule mais une demande D'UN Mitarbeiter. Le tiers
//  cité par l.236 est donc inexact ; seuls `dokumente` et `protokolle`
//  portent un `fahrzeugId` réel. Ce tick joue `dokumente` (upload simple,
//  sans signature — `protokolle` exige une signature au doigt, hors
//  périmètre d'un clic).
//
//  GESTE : créer un véhicule P-R12-ORPHAN (Fahrzeugliste), lui poser un
//  document dans son Fahrzeugpostfach, le supprimer (boîte à mot
//  "LÖSCHEN"), puis lire — dans le CORPS MÊME de l'écriture réseau que ce
//  clic déclenche (PATCH/POST app_state, key=state:fuhrpark, la même
//  écriture que l'app pose pour de vrai) — si `dokumente` porte encore
//  l'entrée dont le `fahrzeugId` vient de mourir. Ce n'est pas un banc à
//  côté : c'est EXACTEMENT ce que le clic vient d'écrire en production.
//
//  ------------------------------------------------------------
//  03.09.2026 (tick d'adaptation oeil-84) — LE DEFAUT VISE A ETE REPARE.
//  src/modules/fuhrpark/repository.js, `loeschen(id, akteur)` (relu ce
//  jour) filtre desormais SEPT collections : zuordnungen, ereignisse,
//  kfzKosten, versicherungen ET dokumente ET protokolle (n390, 28.08 —
//  « das Auto ging, die Papiere blieben »). La nuit du 02.09 y a ajoute
//  deux reparations d'agents : une ligne au Verlauf (doctrine n°158 —
//  `logEreignis fuhrpark/fahrzeug_geloescht` avec `details.geloescht` qui
//  NOMME ce qui est parti, clause du n°129), et un id inconnu qui ne
//  reecrit plus l'etat pour rien mais le DIT (`{geloescht:false}`, loi du
//  n°307). La lecture du dessus reste : elle dit pourquoi cette sonde
//  existe. Mais la sonde a change de metier.
//
//  CE QU'ELLE MESURE DESORMAIS : la NON-REGRESSION de n390. Le document
//  DOIT partir avec le vehicule dans l'ecriture meme du clic « Löschen ».
//  Un document survivant = regression, et c'est le rouge a lever.
//
//  TROIS DEFAUTS D'INSTRUMENT corriges le meme jour :
//   · le mot de confirmation etait tape en dur (« LÖSCHEN ») alors que la
//     boite le rend par `tt()` (six langues, Bestaetigen.jsx l.115-124) :
//     la sonde tombait des que l'ecran n'etait pas en allemand. Elle LIT
//     maintenant le mot demande dans le DOM (le `placeholder` du champ) et
//     tape CELUI-LA.
//   · le vehicule cree ne se rendait pas : une erreur entre la creation et
//     la suppression laissait P-R12-ORPHAN, avec son document, EN
//     PRODUCTION. Un nettoyage de secours vit maintenant dans le `finally`.
//   · un `catch` avalait sans compter les corps de requete illisibles.
//
//  Usage : node scripts/v10/oeil/r12-cascade-orphelins-probe.mjs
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
const KENNZEICHEN = "P-R12-ORPHAN";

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

// Un fichier réel pour l'upload (PDF minimal, pas d'image à décoder).
const tmp = mkdtempSync(join(tmpdir(), "r12-doc-"));
const fichier = join(tmp, "r12-orphelin.pdf");
writeFileSync(fichier, "%PDF-1.4\n%R12 sonde\n", "utf8");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, corpsIllisibles: 0 };
const ecritures = []; // { url, methode, cle, valeur (parsed) }
// 03.09.2026 — `page` vit HORS du try : le `finally` doit pouvoir rendre
// le sol (retirer P-R12-ORPHAN) meme quand la mesure casse au milieu.
let page = null;
try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("request", (r) => {
    const m = r.method();
    const url = r.url();
    // La clé vit dans le FILTRE (`?key=eq.state%3Afuhrpark`, PATCH d'update)
    // ou dans le CORPS (POST d'insert/upsert) — jamais garanti au même endroit.
    if ((m === "PATCH" || m === "POST") && /rest\/v1\/app_state/.test(url)
        && /key=eq\.state(%3A|:)fuhrpark|"key":"state:fuhrpark"/.test(decodeURIComponent(url) + (r.postData() || ""))) {
      try {
        const body = JSON.parse(r.postData() || "{}");
        const brut = Array.isArray(body) ? body[0] : body;
        if (brut && typeof brut.value === "string") {
          ecritures.push({ methode: m, valeur: JSON.parse(brut.value) });
        }
      } catch { rapport.corpsIllisibles++; /* corps illisible : compté, jamais avalé */ }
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

  // ---------- 1) CRÉER LE VÉHICULE P-R12-ORPHAN (Fahrzeugliste) ----------
  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");
  await new Promise((s) => setTimeout(s, 800));

  const ouvertForm = await klickText(page, "Fahrzeug hinzufügen");
  if (!ouvertForm) throw new Error("bouton 'Fahrzeug hinzufügen' introuvable");
  await new Promise((s) => setTimeout(s, 400));

  const rempli = await page.evaluate((kz) => {
    const inp = document.querySelector("input[placeholder='GG-JS 123']");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, kz);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, KENNZEICHEN);
  if (!rempli) throw new Error("champ 'Kennzeichen' introuvable");

  // Plusieurs boutons "Speichern" vivent sur cet écran (p. ex. les réglages de
  // consommation) : on clique CELUI du formulaire qui porte notre champ, pas
  // le premier trouvé par le texte seul.
  const avantCreation = ecritures.length;
  const sauve1 = await page.evaluate(() => {
    const inp = document.querySelector("input[placeholder='GG-JS 123']");
    const form = inp && inp.closest(".kf-item.blau");
    const btn = form && [...form.querySelectorAll("button")].find((b) => b.innerText.includes("Speichern"));
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!sauve1) throw new Error("bouton 'Speichern' du formulaire véhicule introuvable");
  await new Promise((s) => setTimeout(s, 1500));
  if (ecritures.length === avantCreation) throw new Error("aucune écriture 'state:fuhrpark' après la création");

  const apresCreation = ecritures[ecritures.length - 1].valeur;
  const vehicule = (apresCreation.fahrzeuge || []).find((f) => f.kennzeichen === KENNZEICHEN);
  if (!vehicule) {
    rapport.debugEcritures = ecritures.map((e) => ({ methode: e.methode,
      kennzeichenVus: (e.valeur.fahrzeuge || []).map((f) => f.kennzeichen) }));
    throw new Error("véhicule '" + KENNZEICHEN + "' absent de l'écriture après création");
  }
  rapport.fahrzeugId = vehicule.id;
  await page.screenshot({ path: join(repo, "l236-A-vehicule-cree.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 2) UN DOCUMENT DANS SON FAHRZEUGPOSTFACH ----------
  const surPostfach = await klickText(page, "Fahrzeugpostfach");
  if (!surPostfach) throw new Error("menu 'Fahrzeugpostfach' introuvable");
  await new Promise((s) => setTimeout(s, 800));

  const ouvertPostfach = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte introuvable dans Fahrzeugpostfach" };
    // n°406 : « Postfach öffnen » n'ecrit rien, c'est donc un role=button
    // et non plus un <button> — sinon le garde de lecture seule l'avale.
    const btn = [...carte.querySelectorAll("button,[role=button]")].find((b) => b.innerText.includes("Postfach öffnen"));
    if (!btn) return { ok: false, motif: "bouton 'Postfach öffnen' introuvable" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!ouvertPostfach.ok) throw new Error(ouvertPostfach.motif);
  await new Promise((s) => setTimeout(s, 500));

  const inputFichier = await page.$("input[type=file]");
  if (!inputFichier) throw new Error("input[type=file] introuvable dans le Fahrzeugpostfach");
  const avantUpload = ecritures.length;
  await inputFichier.uploadFile(fichier);
  let attentes = 0;
  while (ecritures.length === avantUpload && attentes < 20) { await new Promise((s) => setTimeout(s, 300)); attentes++; }
  if (ecritures.length === avantUpload) throw new Error("aucune écriture 'state:fuhrpark' après l'upload du document");

  const apresUpload = ecritures[ecritures.length - 1].valeur;
  const document_ = (apresUpload.dokumente || []).find((d) => d.fahrzeugId === vehicule.id);
  if (!document_) throw new Error("document introuvable dans l'écriture après upload (fahrzeugId=" + vehicule.id + ")");
  rapport.documentId = document_.id;
  await new Promise((s) => setTimeout(s, 500));
  await page.screenshot({ path: join(repo, "l236-B-document-pose.jpeg"), type: "jpeg", quality: 85 });

  const fermerModal = await page.evaluate(() => {
    const btn = document.querySelector(".modal-h .m-x");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!fermerModal) throw new Error("fermeture du Fahrzeugpostfach : bouton '×' introuvable");
  await new Promise((s) => setTimeout(s, 400));

  // ---------- 3) SUPPRIMER LE VÉHICULE (boîte à mot LÖSCHEN) ----------
  const surListe2 = await klickText(page, "Fahrzeugliste");
  if (!surListe2) throw new Error("retour 'Fahrzeugliste' impossible");
  await new Promise((s) => setTimeout(s, 800));

  const ouvertSuppr = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte introuvable pour la suppression" };
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Löschen"));
    if (!btn) return { ok: false, motif: "bouton 'Löschen' introuvable" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!ouvertSuppr.ok) throw new Error(ouvertSuppr.motif);
  await new Promise((s) => setTimeout(s, 500));

  // 03.09.2026 — LE MOT SE LIT, IL NE SE DEVINE PAS. La boîte rend le mot
  // par `tt("LÖSCHEN")` (Bestaetigen.jsx l.115-124) : en français il n'est
  // pas « LÖSCHEN ». Le champ se reconnaît à son `autocapitalize=characters`
  // (le seul de la boîte), et le mot à taper est son propre `placeholder`.
  const motTape = await page.evaluate(() => {
    const inp = [...document.querySelectorAll(".modal input.inp")]
      .find((i) => (i.getAttribute("autocapitalize") || "").toLowerCase() === "characters");
    if (!inp || !inp.placeholder) return null;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, inp.placeholder);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return inp.placeholder;
  });
  if (!motTape) throw new Error("champ du mot de confirmation introuvable (input.inp[autocapitalize=characters] dans .modal)");
  rapport.wortDerBoxe = motTape;
  await new Promise((s) => setTimeout(s, 300));

  const avantSuppr = ecritures.length;
  const confirme = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".modal .m-actions button.btn-prim")]
      .find((b) => !b.disabled);
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!confirme) throw new Error("bouton de confirmation 'OK, löschen' introuvable ou désactivé (mot non reconnu)");
  let attentesSuppr = 0;
  while (ecritures.length === avantSuppr && attentesSuppr < 20) { await new Promise((s) => setTimeout(s, 300)); attentesSuppr++; }
  if (ecritures.length === avantSuppr) throw new Error("aucune écriture 'state:fuhrpark' après la suppression");
  await new Promise((s) => setTimeout(s, 2500));
  rapport.ecranApresSuppression = await page.evaluate((kz) => {
    // 03.09.2026 — le titre passe par tt() : on le cherche sur FAHRZEUGE et,
    // à défaut, sur le compteur « (n) » de la première section rendue.
    const titre = [...document.querySelectorAll(".sec-t")].find((e) => /FAHRZEUGE|VEHICULE|VÉHICULE/i.test(e.innerText))
      || [...document.querySelectorAll(".sec-t")][0];
    const carteEncore = [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz));
    return { titreCompteur: titre ? titre.innerText : null, carteEncoreAffichee: carteEncore };
  }, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "l236-C-apres-suppression.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 4) LE VERDICT : que dit l'écriture MÊME du clic « Löschen » ? ----------
  const apresSuppression = ecritures[ecritures.length - 1].valeur;
  const vehiculeEncore = (apresSuppression.fahrzeuge || []).some((f) => f.id === vehicule.id);
  const documentEncore = (apresSuppression.dokumente || []).find((d) => d.id === document_.id);

  rapport.ecrituresCapturees = ecritures.length;
  rapport.vehiculeSupprime = !vehiculeEncore;
  rapport.documentOrphelinPersiste = !!documentEncore;
  rapport.documentOrphelin = documentEncore || null;

  // 03.09.2026 — verdict RETOURNÉ depuis n390 (28.08) : la cascade emporte
  // maintenant dokumente et protokolle. Le rouge n'est plus la confirmation
  // de l.236, c'est sa RÉGRESSION.
  rapport.verdict = (!vehiculeEncore && !!documentEncore)
    ? "ROUGE — RÉGRESSION de n390 : le véhicule disparaît, son document survit, orphelin, dans l'écriture même que le clic 'Löschen' a produite — repository.js#loeschen doit filtrer dokumente sur fahrzeugId."
    : (!vehiculeEncore && !documentEncore)
      ? "VERT — non-régression n390 : le document est parti avec le véhicule dans l'écriture même du clic 'Löschen'."
      : "INCONCLUANT — le véhicule n'a pas été supprimé par le geste, voir 'ecritures'";
  rapport.erreursConsole = console_.slice(0, 20);
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // ---------- LE SOL SE REND TOUJOURS (03.09.2026) ----------
  // La sonde CRÉE un véhicule en production. Si elle casse entre la
  // création et la suppression, P-R12-ORPHAN reste — avec son document.
  // Une tentative de retrait, et quand elle échoue, elle le DIT.
  if (page && rapport.fahrzeugId && rapport.vehiculeSupprime !== true) {
    try {
      await klickText(page, "Fahrzeugliste");
      await new Promise((s) => setTimeout(s, 800));
      const ouvert = await page.evaluate((kz) => {
        const carte = [...document.querySelectorAll(".kf-item")]
          .find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
        const btn = carte && [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Löschen"));
        if (!btn) return false;
        btn.click();
        return true;
      }, KENNZEICHEN);
      if (ouvert) {
        await new Promise((s) => setTimeout(s, 500));
        const mot = await page.evaluate(() => {
          const inp = [...document.querySelectorAll(".modal input.inp")]
            .find((i) => (i.getAttribute("autocapitalize") || "").toLowerCase() === "characters");
          if (!inp || !inp.placeholder) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, inp.placeholder);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        });
        if (mot) {
          await new Promise((s) => setTimeout(s, 300));
          await page.evaluate(() => {
            const btn = [...document.querySelectorAll(".modal .m-actions button.btn-prim")].find((b) => !b.disabled);
            if (btn) btn.click();
          });
          await new Promise((s) => setTimeout(s, 1500));
        }
        rapport.notreinigung = { versucht: true, wortGesetzt: !!mot };
      } else {
        rapport.notreinigung = { versucht: true, karteNichtGefunden: true };
      }
    } catch (e2) {
      rapport.notreinigung = { versucht: true, fehler: String((e2 && e2.message) || e2) };
    }
    if (!rapport.notreinigung || rapport.notreinigung.fehler || rapport.notreinigung.karteNichtGefunden) {
      rapport.vonHandPruefen = "vérifier à la main que " + KENNZEICHEN + " et son document ne sont plus en production";
    }
  }
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-CASCADE-ORPHELINS-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
