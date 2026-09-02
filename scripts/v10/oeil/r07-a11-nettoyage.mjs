// ============================================================
//  V10 · R07 — NETTOYAGE D'URGENCE apres r07-a11-argent-probe.mjs :
//  le semis P-R07-A11-KETTE-ARTIKEL (+ sa Bestellung, + sa Kostenposition
//  "psa_kleidung" liee) est reste EN PRODUCTION apres l'echec du tick
//  precedent ("bouton loeschen (Bestellung) introuvable" — le selecteur
//  cherchait le mot "geliefert" en minuscule dans innerText, or
//  .kf-chip{text-transform:uppercase} rend "GELIEFERT" : un defaut du
//  SCRIPT, pas de l'app — la ligne existait bien, le texte visible ne
//  correspondait simplement pas casse pour casse).
//
//  Ce script ne cherche plus AUCUN texte de statut : il retrouve
//  l'artikel par son NOM (unique, jetable), sa Bestellung par son
//  artikelId, et supprime les deux (la Bestellung d'abord — repository.js
//  l.642-654 purge sa Kostenposition liee dans le meme geste).
//
//  ------------------------------------------------------------
//  03.09.2026 — ADAPTATION (tick oeil-30, apres les 32 agents de mesure
//  et les 45 agents de reparation du 02.09, registre K-1452..K-1542).
//  Quatre defauts d'INSTRUMENT corriges ici, aucun n'etait un verdict
//  sur l'app :
//
//   1. CECITE DE LANGUE. `confirmerModal` cherchait le mot "löschen"
//      dans le bouton du modal. Tout ce texte passe par `tt()` — six
//      langues (App.jsx l.1366-1367 : `.m-actions` porte `.btn-ghost`
//      = Abbrechen et `.btn-prim` = l'action qui confirme). Sur un
//      profil rendu en francais ou en turc, le nettoyage renoncait en
//      silence et LAISSAIT le semis en production. On vise desormais
//      la CLASSE (`.btn-prim`, jamais `.btn-ghost`) — la structure ne
//      se traduit pas ; le texte n'est plus qu'un dernier recours.
//
//   2. PROFIL CHROME HORS DOCTRINE (K-0997). Le userDataDir naissait
//      sous tmpdir() et n'etait JAMAIS efface : chaque essai laissait
//      un profil complet sur le disque (mesure du 29.08 : 185 Mo
//      dormaient dans six couloirs). Il naît maintenant en chemin
//      ABSOLU sous ~/JosanV10/couloirs/, ou le balayeur d'orphelins de
//      profil-couloir.mjs (l.62) le trouve, et il est efface dans le
//      `finally`.
//
//   3. CATCH SILENCIEUX. `unhandledRejection` et l'echec de capture
//      d'ecran n'allaient qu'a la console : le rapport JSON, seule
//      trace que le tick suivant lira, n'en portait rien. Ils entrent
//      desormais dans le rapport.
//
//   4. LA DERNIERE ERREUR DE LANCEMENT ETAIT PERDUE. Apres 8 essais le
//      script disait "Chrome ne se lance pas" sans dire POURQUOI. Le
//      motif du dernier essai voyage maintenant dans le message.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";
import { rmSync } from "node:fs";
import { chromePfad } from "../gemeinsam.mjs";
import { klick, stabil, text, bild, fehler } from "../fahrer.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ARTIKEL_NOM = "P-R07-A11-KETTE-ARTIKEL";

// K-0997 (03.09) : un profil Chrome se donne TOUJOURS en chemin ABSOLU
// sous ~/JosanV10/couloirs — des chemins relatifs ont fabrique R08/ et
// UserswilfrJosanV10profil/ a la racine du depot. Ce nettoyage se
// connecte lui-meme (compte de role master, coffre) : il ne peut pas
// DERIVER du couloir d'un mesureur, il lui faut un profil neuf — mais
// il le pose au bon endroit, et il le reprend en partant.
const PROFIL_JETABLE = join(homedir(), "JosanV10", "couloirs", "nettoyage-r07-a11-" + randomUUID());

// userDataDir DEDIE + REPRISE (lecon n370, K-0081) : sur un poste qui porte
// plusieurs workers Chrome a la fois, le lancement peut echouer meme sur un
// dossier tout neuf — ce tick l'a mesure trois fois de suite, RAM libre a
// 0,49 Go/7,21 Go au moment du constat. Ce n'est pas un verdict sur l'app :
// on reprend, sur un NOUVEAU nom a chaque essai, jusqu'a 8 fois.
async function navLancer(rapport) {
  let dernier = null;
  for (let essai = 1; essai <= 8; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 600000,
        userDataDir: PROFIL_JETABLE + "-" + essai,
        args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
      });
    } catch (e) {
      dernier = String((e && e.message) || e).slice(0, 200);
      rapport.lancements_rates = rapport.lancements_rates || [];
      rapport.lancements_rates.push({ essai, motif: dernier });
      console.log("lancement de Chrome, essai " + essai + "/8 : " + dernier.slice(0, 140));
      await new Promise((s) => setTimeout(s, 10000));
    }
  }
  // 03.09 : le motif du dernier essai voyage — sans lui, huit echecs se
  // resumaient a une phrase qui n'apprenait rien au tick suivant.
  throw new Error("Chrome ne se lance pas apres 8 essais — dernier motif : " + (dernier || "inconnu"));
}
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas");
  // La coquille de l'app authentifiee se lit par sa STRUCTURE (nav.side-nav,
  // gemeinsam.mjs `schirmLesen`) et non par le texte "Mein Konto", qui passe
  // par tt() dans les six langues. Q06/Q41 : un profil inconnu ouvrirait
  // "konto" avec KEIN_PROFIL_TEXT — jamais le menu master ; on l'attend donc
  // explicitement, borne a 60 tours d'une seconde.
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => !!document.querySelector("nav.side-nav"));
    if (a) return true;
    await new Promise((s) => setTimeout(s, 1000));
  }
  return false;
}

async function lireVerwaltung(page) {
  return page.evaluate(async () => {
    const rep = await window.storage.get("state:verwaltung", true);
    return rep && rep.value ? JSON.parse(rep.value) : {};
  });
}

// 03.09 — LE BOUTON QUI CONFIRME SE RECONNAIT A SA CLASSE, PAS A SON MOT.
// App.jsx l.1366-1367 : `.m-actions` porte `.btn-ghost` (Abbrechen) puis
// `.btn-prim` (l'action). Les deux libelles passent par tt() : les chercher
// par leur texte allemand rendait le nettoyage aveugle des que l'app etait
// rendue dans une autre des six langues. Le mot reste en dernier recours,
// pour un modal ancien qui n'aurait pas encore ces classes.
function confirmerModal(page, motTexte) {
  return page.evaluate((mot) => {
    const modal = document.querySelector(".modal-bg .modal") || document.querySelector(".modal-bg");
    if (!modal) return false;
    const utilisable = (b) => b && !b.disabled;
    const prim = [...modal.querySelectorAll(".m-actions .btn-prim, .btn-prim")].find(utilisable);
    const parClasse = prim
      || [...modal.querySelectorAll(".m-actions button")].filter((b) => !b.classList.contains("btn-ghost") && !b.classList.contains("m-x")).find(utilisable);
    const cible = parClasse
      || [...modal.querySelectorAll("button")].find((b) => utilisable(b) && (b.innerText || "").toLowerCase().includes(String(mot).toLowerCase()));
    if (!cible) return false;
    cible.click();
    return true;
  }, motTexte);
}

let nav, page;
const rapport = { am: new Date().toISOString(), etapes: [], rejets_ignores: [], captures_ratees: [] };

// 03.09 : un rejet non rattrape n'allait qu'a la console. Le rapport JSON est
// la SEULE trace que le tick suivant lit — il en porte desormais la trace.
process.on("unhandledRejection", (e) => {
  const m = String((e && e.message) || e).slice(0, 200);
  rapport.rejets_ignores.push(m);
  console.log("rejet non rattrape, ignore pendant la reprise : " + m);
});

async function bildSur(nom) {
  try { await bild(nom, page); }
  catch (e) { rapport.captures_ratees.push({ nom, motif: String((e && e.message) || e).slice(0, 160) }); }
}

try {
  const pw = geheimnis();
  const master = ROLLEN.find((r) => r.drole === "master");
  if (!master) throw new Error("aucun compte de role 'master' dans rollen-konten.mjs");
  nav = await navLancer(rapport);
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
  const dedans = await anmelden(page, master.mail, pw);
  if (!dedans) throw new Error("la coquille de l'app (nav.side-nav) ne se rend pas — session absente ou profil refuse");
  const t0 = await text(page);
  rapport.ecran_depart = t0.slice(0, 200);

  await klick("PERSONAL & KOSTEN", { p: page });
  await klick("PSA & Kleidung", { p: page });
  await stabil(page, { minMs: 400 });

  const avant = await lireVerwaltung(page);
  const artikel = (avant.psaArtikel || []).find((a) => a.name === ARTIKEL_NOM);
  const bestellungen = (avant.psaBestellungen || []).filter((b) => artikel && b.artikelId === artikel.id);
  const kostenLiees = (avant.kostenPositionen || []).filter((k) => bestellungen.some((b) => b.kostenId === k.id) || (k.bezeichnung || "").includes(ARTIKEL_NOM));
  rapport.trouve = { artikel: !!artikel, nb_bestellungen: bestellungen.length, nb_kosten_liees: kostenLiees.length, bestellungen: bestellungen.map((b) => ({ id: b.id, status: b.status, kostenId: b.kostenId })) };
  await bildSur("r07-a11-nettoyage-00-avant.jpeg");

  for (const b of bestellungen) {
    const clicOk = await page.evaluate((artNom) => {
      const rows = [...document.querySelectorAll("table.tbl tbody tr")].filter((r) => (r.innerText || "").includes(artNom));
      // Ligne de Bestellung : distincte de la ligne d'article (celle-ci a une colonne "Lieferant"/statut, pas de "Stück").
      const tr = rows.find((r) => !(r.innerText || "").includes("Stück"));
      if (!tr) return false;
      const btn = [...tr.querySelectorAll("button.linkbtn")].find((x) => (x.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, ARTIKEL_NOM);
    rapport.etapes.push({ pas: "clic_supprimer_bestellung_" + b.id, ok: clicOk });
    if (clicOk) {
      await stabil(page, { minMs: 300 });
      const conf = await confirmerModal(page, "löschen") || await confirmerModal(page, "OK");
      rapport.etapes.push({ pas: "confirme_supprimer_bestellung_" + b.id, ok: conf });
      await stabil(page, { minMs: 500 });
    }
  }

  if (artikel) {
    const clicArtOk = await page.evaluate((nom) => {
      const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
      if (!tr) return false;
      const btn = [...tr.querySelectorAll("button.linkbtn")].find((x) => (x.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, ARTIKEL_NOM);
    rapport.etapes.push({ pas: "clic_supprimer_artikel", ok: clicArtOk });
    if (clicArtOk) {
      await stabil(page, { minMs: 300 });
      const conf = await confirmerModal(page, "löschen") || await confirmerModal(page, "OK");
      rapport.etapes.push({ pas: "confirme_supprimer_artikel", ok: conf });
      await stabil(page, { minMs: 500 });
    }
  }

  await bildSur("r07-a11-nettoyage-01-apres.jpeg");
  const apres = await lireVerwaltung(page);
  rapport.final = {
    artikel_absent: !(apres.psaArtikel || []).some((a) => a.name === ARTIKEL_NOM),
    bestellung_absente: !(apres.psaBestellungen || []).some((b) => artikel && b.artikelId === artikel.id),
    kosten_absente: !(apres.kostenPositionen || []).some((k) => (k.bezeichnung || "").includes(ARTIKEL_NOM)),
  };
  rapport.verdict = Object.values(rapport.final).every(Boolean) ? "NETTOYE" : "RESTE_A_NETTOYER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  if (nav) {
    try { await nav.close(); }
    catch (e) { rapport.fermeture_navigateur = String((e && e.message) || e).slice(0, 160); }
  }
  // 03.09 : le profil jetable se REPREND. Un Chrome encore vivant tiendrait
  // ses fichiers : l'echec se DIT, il ne s'avale pas (meme discipline que
  // le balayeur d'orphelins de profil-couloir.mjs).
  for (let essai = 1; essai <= 8; essai++) {
    try { rmSync(PROFIL_JETABLE + "-" + essai, { recursive: true, force: true }); }
    catch (e) { console.log("profil jetable " + essai + " refuse de partir (" + (e && e.code) + ")"); }
  }
}
