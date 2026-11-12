// ============================================================
//  V10 · R12 — TEST 73 (Fahrzeugpostfach, ADAC, Versicherung), À L'ÉCRAN.
//
//  Dossier R12, "CE QUI RESTE" : TEST 73 jamais rejoué. Le Wortlaut
//  23.07 (dictée verbatim) demandait explicitement d'ajouter l'ADAC au
//  Fuhrpark ("voici les voitures qui ont déjà ADAC" + un PDF de 155
//  pages scannées) — le CODE porte déjà ce paquet (AdacTab, ADAC-Nr,
//  ADAC gültig bis, upload direct dans le Fahrzeugpostfach), mais
//  aucun tick ne l'avait mesuré à l'écran. Le PDF réel des 69 reste
//  hors périmètre (sol P-* seulement, jamais les documents réels) :
//  cette sonde prouve le MÉCANISME avec un véhicule P-* et un PDF
//  minimal, pas les 155 pages de le propriétaire.
//
//  GESTE : créer un véhicule PERSISTANT P-R12-FLOTTE (Wortlaut 174/175
//  — le sol RESTE pour la suite de la campagne : TEST 70/72/74 et les
//  fins ouvertes l.237/l.238 en auront besoin) ; cocher ADAC-Schutz +
//  Nr. + validité (ADAC-Tab) ; ajouter un contrat Versicherung
//  (Versicherung-Tab) ; uploader un document dans son Fahrzeugpostfach
//  (Postfach-Tab). Preuve : chip ADAC vert, ligne du tableau
//  Versicherung, document listé au Postfach — les trois lus à l'écran,
//  pas supposés depuis l'écriture réseau seule.
//
//  03.09.2026 — ADAPTATION DE L'INSTRUMENT (trois défauts mesurés, aucun dans
//  l'app) :
//   ① Les validités ADAC/Versicherung étaient ÉCRITES EN DUR (2027-12-31,
//     2026-01-01). C'est la faute que le banc v10.keine-sonde-friert-ein-datum-
//     ein a nommée le 02.09 par l'autre bout : le jour où l'horloge dépasse la
//     date, la sonde rougit sans qu'une ligne de l'app ait bougé. Une validité
//     se POSE depuis l'horloge du run (aujourd'hui + N ans), et le rapport dit
//     laquelle il a posée.
//   ② Le <select> Fahrzeug de la Versicherung était rempli par un `sel.value =`
//     nu : React garde un value-tracker sur les <select> comme sur les <input>,
//     et son onChange (l.1380 de FuhrparkBereich.jsx) recopie AUSSI le
//     `kennzeichen` du véhicule choisi. Écriture avalée = contrat rangé sous
//     le PREMIER véhicule de la flotte, sans un mot. Le setter natif était
//     déjà calculé dans le fichier — et jamais utilisé. Il l'est.
//   ③ Q27 (décision du 02.09) : ce <select> porte désormais « — ⚠ TÜV
//     abgelaufen » derrière le Kennzeichen, et P-R12-FLOTTE est précisément le
//     véhicule au TÜV délibérément dépassé (K-0082). La recherche d'option
//     reste donc une recherche par SOUS-CHAÎNE, et le rapport garde le libellé
//     entier pour que la marque se lise au lieu de se deviner.
//
//  Usage : node scripts/v10/oeil/r12-test73-postfach-adac-versicherung-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-FLOTTE";
const ADAC_NR = "P-R12-ADAC-001";
const VERS_NR = "P-R12-VERS-001";

// 03.09 — LES DATES SE LISENT A L'HORLOGE (défaut ① de l'en-tête). Une
// validité posée par la sonde doit être future LE JOUR OU ELLE TOURNE ; un
// début de contrat doit être passé. `+ N ans` / `- 1 an` tiennent cela sans
// qu'aucune date ne soit gravée dans le fichier.
const MAINTENANT = new Date();
function isoDecale({ jahre = 0 }) {
  const d = new Date(MAINTENANT.getTime());
  d.setFullYear(d.getFullYear() + jahre);
  return d.toISOString().slice(0, 10);
}
const ADAC_BIS = isoDecale({ jahre: 2 });   // toujours valable au run
const VERS_VON = isoDecale({ jahre: -1 });  // toujours déjà commencé
const VERS_BIS = isoDecale({ jahre: 2 });   // toujours en cours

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

const tmp = mkdtempSync(join(tmpdir(), "r12-test73-"));
const fichier = join(tmp, "r12-adac-ausweis.pdf");
writeFileSync(fichier, "%PDF-1.4\n%R12 TEST73 sonde\n", "utf8");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = {
  am: MAINTENANT.toISOString(), fehler: null,
  // 03.09 : les dates POSÉES par ce run sont dites, sinon la relecture du JSON
  // ne peut plus savoir ce qui a été écrit dans le sol.
  gesetzteDaten: { adacBis: ADAC_BIS, versVon: VERS_VON, versBis: VERS_BIS },
  corpsIllisibles: 0,
};
const ecritures = [];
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
      } catch (e) {
        // 03.09 : ce catch etait MUET. Une ecriture au corps illisible se
        // comptait alors comme « aucune ecriture », et la sonde accusait
        // l'ecran d'un silence qui etait le sien. Le compteur et le premier
        // motif partent au rapport.
        rapport.corpsIllisibles++;
        if (!rapport.premierCorpsIllisible) rapport.premierCorpsIllisible = String(e && e.message || e).slice(0, 200);
      }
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
  // 03.09 : sans ce garde, un formulaire absent sortait « Cannot read
  // properties of null » — une panne d'ecran dite en langage de moteur.
  const soumis = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!soumis) throw new Error("bouton de soumission du formulaire de connexion introuvable");
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  // ---------- 0) LE VÉHICULE EXISTE-T-IL DÉJÀ (re-jeu du tick) ? ----------
  const surListe0 = await klickText(page, "Fahrzeugliste");
  if (!surListe0) throw new Error("menu 'Fahrzeugliste' introuvable");
  await new Promise((s) => setTimeout(s, 800));
  const dejaLa = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  rapport.vehiculeDejaExistant = dejaLa;

  if (!dejaLa) {
    // ---------- 1) CRÉER LE VÉHICULE PERSISTANT P-R12-FLOTTE ----------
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
  }
  await page.screenshot({ path: join(repo, "r12-test73-A-vehicule.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 2) ADAC-TAB : cocher, numéro, validité ----------
  const surAdac = await klickText(page, "ADAC");
  if (!surAdac) throw new Error("menu 'ADAC' introuvable");
  await new Promise((s) => setTimeout(s, 800));

  const ouvertEdit = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte ADAC introuvable" };
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Bearbeiten"));
    if (!btn) return { ok: false, motif: "bouton 'Bearbeiten' introuvable" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!ouvertEdit.ok) throw new Error(ouvertEdit.motif);
  await new Promise((s) => setTimeout(s, 400));

  const rempliAdac = await page.evaluate((kz, adacNr, adacBis) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const form = carte && carte.querySelector(".fp-form");
    if (!form) return { ok: false, motif: "formulaire ADAC introuvable" };
    const cb = form.querySelector("input[type=checkbox]");
    if (!cb) return { ok: false, motif: "case 'Hat ADAC-Schutz' introuvable" };
    if (!cb.checked) { cb.click(); }
    const inputs = [...form.querySelectorAll("input.inp")];
    const nr = inputs.find((i) => i.type === "text" || i.type === undefined || i.type === "");
    const bis = inputs.find((i) => i.type === "date");
    if (!nr || !bis) return { ok: false, motif: "champs Nr./Bis introuvables" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(nr, adacNr); nr.dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(bis, adacBis); bis.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, KENNZEICHEN, ADAC_NR, ADAC_BIS);
  if (!rempliAdac.ok) throw new Error(rempliAdac.motif);
  await new Promise((s) => setTimeout(s, 300));

  const avantAdacSave = ecritures.length;
  const adacSauve = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const btn = carte && [...carte.querySelectorAll("button")].find((b) => b.innerText.trim() === "Speichern");
    if (!btn) return false;
    btn.click();
    return true;
  }, KENNZEICHEN);
  if (!adacSauve) throw new Error("bouton 'Speichern' de l'ADAC introuvable");
  let a = 0; while (ecritures.length === avantAdacSave && a < 20) { await new Promise((s) => setTimeout(s, 300)); a++; }
  if (ecritures.length === avantAdacSave) throw new Error("aucune écriture après 'Speichern' ADAC");
  await new Promise((s) => setTimeout(s, 500));

  // 03.09 — Q27 : la carte peut porter PLUSIEURS `.kf-chip` (dont « ⛔ TÜV
  // abgelaufen », et P-R12-FLOTTE le porte exprès, K-0082). `querySelector`
  // prenait le PREMIER : la sonde aurait lu la marque du TÜV et déclaré l'ADAC
  // absent. On lit tous les chips, et on nomme celui qui parle d'ADAC.
  const chips = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return null;
    return [...carte.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim());
  }, KENNZEICHEN);
  rapport.chipsCarteApresSave = chips;
  rapport.chipAdacApresSave = (chips || []).find((c) => /ADAC/i.test(c)) || null;
  await page.screenshot({ path: join(repo, "r12-test73-B-adac.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 3) VERSICHERUNG-TAB : un contrat ----------
  const surVers = await klickText(page, "Versicherung");
  if (!surVers) throw new Error("menu 'Versicherung' introuvable");
  await new Promise((s) => setTimeout(s, 800));

  const ouvertVersForm = await klickText(page, "＋ Versicherung", { genau: false });
  if (!ouvertVersForm) throw new Error("bouton '+ Versicherung' introuvable");
  await new Promise((s) => setTimeout(s, 400));

  const versRempli = await page.evaluate((kz, nr, von, bis) => {
    const sel = document.querySelector(".kf-item.blau select.inp");
    if (!sel) return { ok: false, motif: "select 'Fahrzeug' introuvable" };
    // Q27 (02.09) : le libellé porte « <Kennzeichen> — ⚠ TÜV abgelaufen »
    // quand le TÜV est dépassé — c'est le cas de P-R12-FLOTTE (K-0082). La
    // recherche reste donc une SOUS-CHAÎNE, jamais une égalité.
    const opt = [...sel.options].find((o) => o.text.includes(kz));
    if (!opt) return { ok: false, motif: "option '" + kz + "' introuvable au select", options: [...sel.options].map((o) => o.text) };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    // 03.09 — DÉFAUT ② : ce setter natif était calculé ici et JAMAIS appelé ;
    // le `sel.value =` nu qui le remplaçait pouvait être avalé par le
    // value-tracker de React, et l'onChange du champ (qui recopie AUSSI le
    // `kennzeichen`) ne partait pas : le contrat se rangeait alors sous le
    // PREMIER véhicule de la flotte, en silence.
    const selSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value")?.set;
    if (selSetter) selSetter.call(sel, opt.value); else sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, motif: "formulaire Versicherung introuvable" };
    const inputs = [...form.querySelectorAll("input.inp")];
    const dates = inputs.filter((i) => i.type === "date");
    // Le numéro est le premier champ NON-date : `inputs[0]` supposait un ordre
    // que le formulaire n'a jamais promis.
    const nrInp = inputs.find((i) => i.type !== "date");
    if (!nrInp || dates.length < 2) return { ok: false, motif: "champs numéro/dates introuvables" };
    setter.call(nrInp, nr); nrInp.dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[0], von); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], bis); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    // Le choix se RELIT : une valeur posée n'est pas une valeur prise.
    return { ok: true, optionTexte: opt.text, selectValeurApres: sel.value, selectPris: sel.value === opt.value };
  }, KENNZEICHEN, VERS_NR, VERS_VON, VERS_BIS);
  if (!versRempli.ok) throw new Error(versRempli.motif + (versRempli.options ? " · options: " + versRempli.options.join(" | ") : ""));
  rapport.versicherungVehiculeChoisi = versRempli.optionTexte;
  rapport.versicherungSelectPris = versRempli.selectPris;
  if (!versRempli.selectPris) throw new Error("le <select> Fahrzeug n'a pas pris '" + KENNZEICHEN + "' (valeur relue : " + versRempli.selectValeurApres + ")");
  await new Promise((s) => setTimeout(s, 300));

  const avantVersSave = ecritures.length;
  const versSauve = await klickText(page, "Speichern");
  if (!versSauve) throw new Error("bouton 'Speichern' de la Versicherung introuvable");
  let v = 0; while (ecritures.length === avantVersSave && v < 20) { await new Promise((s) => setTimeout(s, 300)); v++; }
  if (ecritures.length === avantVersSave) throw new Error("aucune écriture après 'Speichern' Versicherung");
  await new Promise((s) => setTimeout(s, 500));

  rapport.ligneVersicherungApresSave = await page.evaluate((nr) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const ligne = lignes.find((l) => l.innerText.includes(nr));
    return ligne ? ligne.innerText.replace(/\s+/g, " ").trim() : null;
  }, VERS_NR);
  await page.screenshot({ path: join(repo, "r12-test73-C-versicherung.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 4) FAHRZEUGPOSTFACH : upload d'un document ----------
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
  let u = 0; while (ecritures.length === avantUpload && u < 20) { await new Promise((s) => setTimeout(s, 300)); u++; }
  if (ecritures.length === avantUpload) throw new Error("aucune écriture après l'upload du document");
  await new Promise((s) => setTimeout(s, 500));

  rapport.documentsListesApresUpload = await page.evaluate(() =>
    [...document.querySelectorAll(".modal .fp-doc-liste, .modal ul li, .modal .kf-item")]
      .map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 10));
  await page.screenshot({ path: join(repo, "r12-test73-D-postfach.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 5) LE VERDICT ----------
  const derniereEcriture = ecritures[ecritures.length - 1]?.valeur || {};
  const vehicule = (derniereEcriture.fahrzeuge || []).find((f) => f.kennzeichen === KENNZEICHEN);
  rapport.fahrzeugId = vehicule?.id || null;
  rapport.etatFinalVehicule = vehicule ? { adac: vehicule.adac, adacNummer: vehicule.adacNummer, adacBis: vehicule.adacBis } : null;
  rapport.ecrituresCapturees = ecritures.length;
  rapport.erreursConsole = console_.slice(0, 20);

  const adacOk = rapport.chipAdacApresSave && rapport.chipAdacApresSave.includes("ADAC") && rapport.chipAdacApresSave.includes(ADAC_NR);
  const versOk = rapport.ligneVersicherungApresSave && rapport.ligneVersicherungApresSave.includes(VERS_NR) && rapport.ligneVersicherungApresSave.includes(KENNZEICHEN);
  const postfachOk = rapport.documentsListesApresUpload && rapport.documentsListesApresUpload.length > 0;
  rapport.verdict = (adacOk && versOk && postfachOk)
    ? "VERT — TEST 73 : ADAC (chip + Nr. + validité), Versicherung (ligne du tableau) et Fahrzeugpostfach (document listé) confirmés à l'écran sur P-R12-FLOTTE."
    : "ROUGE — voir chipAdacApresSave / ligneVersicherungApresSave / documentsListesApresUpload";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // 03.09 : le navigateur ET l'atelier temporaire se rendent TOUJOURS — le
  // mkdtemp restait sur le disque à chaque run, un dossier de plus par mesure.
  await nav.close();
  try { rmSync(tmp, { recursive: true, force: true }); }
  catch (e) { rapport.tmpNichtGeraeumt = String(e && e.message || e).slice(0, 200); }
  // Un rapport sans verdict laisse le relecteur deviner : une sortie par
  // l'erreur EST un rouge, et se dit comme tel.
  if (!rapport.verdict) rapport.verdict = "ROUGE — sortie par l'erreur : " + (rapport.fehler || "motif non nomme");
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST73-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
