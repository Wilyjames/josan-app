// ============================================================
//  V10 · R07 — A7 (LA PANNE) : LE DEPOT INTERROMPU, LE CONTROLE PENDANT
//  UN VRAI 401, RIEN NE SE VALIDE TOUT SEUL AU RETOUR.
//
//  Meme geste que r01-a7-echt-401-probe.mjs (K-0133+ : casser SEULEMENT
//  l'Authorization de la requete d'ecriture app_state avant qu'elle
//  parte -- le VRAI serveur Supabase repond alors lui-meme un VRAI 401,
//  jamais une reponse fabriquee cote client), applique au territoire
//  documents (r07-a6-repetition-probe.mjs fournit creerTyp/
//  ouvrirUnterlagenkasten/ouvrirFormulaireDepot, repris tels quels).
//
//  DEUX SOUS-BORDS :
//   1) DEPOT INTERROMPU : le clic "Speichern" part pendant que
//      l'Authorization de son PATCH app_state est cassee. Attendu :
//      aucun exemplaire ne survit dans state:verwaltung (le PATCH reel
//      a echoue), et rien ne s'affiche comme sauve sans l'etre.
//   2) CONTROLE PENDANT UN 401 : un exemplaire REEL est d'abord depose
//      (connexion intacte), puis le clic "✓ geprüft" part pendant la
//      meme casse d'Authorization. Attendu : le statut reste NON
//      controle apres reconnexion et relecture franche -- rien ne se
//      valide tout seul au retour.
//
//  CONTOURNEMENT ASSUME (K-0130/K-0143, re-verifie a l'ouverture) :
//  couloir profil-R07 et profil MAITRE sans session -- ce script fait sa
//  PROPRE connexion directe (compte de role "master", coffre DPAPI) dans
//  un contexte EPHEMERE, jamais touche aux profils persistes.
//
//  SECURITE (Wortlaut 174) : type jetable P-R07-A7-KETTE-PRUEFTYP
//  (kategorie=sonstiges, pflicht=false a la creation), candidat porteur
//  P-R01-BUERO (fixture permanente, deja utilisee sans dommage par
//  R07-A6). Nettoyage inconditionnel (finally) avant toute sortie.
//
//  ADAPTATION DU 03.09.2026 (tick oeil-39, nuit du 02 au 03.09). Les
//  selecteurs sont RE-VERIFIES dans src cette nuit et tiennent tous
//  (VerwaltungBereich.jsx : .sec-t l.290, "＋ Typ" l.293, .kf-item-t
//  "📄 <nom>" l.476, "✓ geprüft" l.497). Quatre defauts d'INSTRUMENT
//  corriges :
//   · armerCasse401() appelait page.setRequestInterception(true) SANS
//     l'attendre : le clic "Speichern" pouvait partir avant que le piege
//     soit arme, et la sonde aurait alors mesure une ecriture SAINE en
//     croyant mesurer un 401. armerCasse401 est desormais async/await.
//   · l'en-tete promettait un "nettoyage inconditionnel (finally)" que le
//     code ne tenait pas : le nettoyage vivait dans le try. Il est
//     maintenant reellement dans le finally, et le desarmement du piege
//     aussi -- une interception laissee armee estropie la page suivante.
//   · les deux attentes de 3000 ms en dur apres le clic casse sont
//     remplacees par l'attente du FAIT (une reponse app_state reellement
//     observee), bornee a 10 s -- on ne suppose plus que 3 s suffisent.
//   · les captures partaient en chemin RELATIF (cwd de l'appelant, meme
//     maladie que K-0997) : elles vont en ABSOLU dans docs/AUTOPILOT/V10/.
//  Contexte de la nuit : 245 defauts rapportes par 32 agents de mesure (73
//  graves, K-1452..K-1524), repares par 45 agents ; regles K-1525 closes
//  par K-1542. Les tests d'agent prouvent un defaut par it.fails(...) et
//  PASSENT tant que le defaut vit ; cette sonde-ci n'est pas un test
//  vitest et ne compte aucun "expected fail".
//
//  Usage : node scripts/v10/oeil/r07-a7-panne-401-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { klick, stabil, text, bild, fehler } from "../fahrer.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const TYP_NOM = "P-R07-A7-KETTE-PRUEFTYP";
const CANDIDAT = "P-R01-BUERO";
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// 03.09 (tick oeil-39) : le helper dit() ne servait nulle part -- retire.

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
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}
const surFormulaireConnexion = (page) => page.evaluate(() => !!document.querySelector("input[type=password]"));

function isoDansNJours(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Note (payee le 28.08, ce tick) : apres un VRAI 401 sur une ecriture, le
 *  client peut invalider son jeton EN MEMOIRE avant meme qu'on relise --
 *  la LECTURE suivante (GET, pourtant jamais interceptee) peut alors elle
 *  aussi echouer, et window.storage.get peut rejeter avec une valeur qui
 *  n'est pas une vraie Error (page.evaluate la rend alors sous la forme
 *  opaque "Object" cote Node, illisible). Capturee ICI, dans la page,
 *  pour rester un FAIT du rapport plutot qu'un crash du script. */
async function lireStorage(page) {
  return page.evaluate(async (nomTyp, nomCible) => {
    try {
      const repV = await window.storage.get("state:verwaltung", true);
      const v = repV && repV.value ? JSON.parse(repV.value) : {};
      const repS = await window.storage.get("app:stammdaten", true);
      const s = repS && repS.value ? JSON.parse(repS.value) : {};
      const typ = (v.dokumentTypen || []).find((t) => t.name === nomTyp);
      const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
      const docs = typ && ma ? (v.maDokumente || []).filter((d) => !d.deletedAt && d.mitarbeiterId === ma.id && d.typId === typ.id) : [];
      return {
        lecture_ok: true,
        typPresent: !!typ, typPflicht: typ ? !!typ.pflicht : null,
        maId: ma ? ma.id : null,
        exemplairesAnzahl: docs.length,
        exemplaires: docs.map((d) => ({ id: d.id, ablaufAm: d.ablaufAm, pruefStatus: d.pruefung ? d.pruefung.status : null })),
      };
    } catch (e) {
      let motif;
      try { motif = String((e && e.message) || e); } catch { motif = "erreur non serialisable"; }
      return { lecture_ok: false, motif_echec_lecture: motif };
    }
  }, TYP_NOM, CANDIDAT);
}

async function lireEcranKasten(page) {
  return page.evaluate((typCible) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
    return { items_ecran: items.length, details: items.map((it) => (it.innerText || "").replace(/\n/g, " · ")) };
  }, TYP_NOM);
}

async function creerTyp(page) {
  const okOuvrir = await klick("＋ Typ", { genau: true, p: page });
  if (!okOuvrir) throw new Error("clic '＋ Typ' a echoue");
  await stabil(page, { minMs: 300 });
  const nomOk = await page.evaluate((nom) => {
    const inp = [...document.querySelectorAll(".kf-item.blau input.inp")][0];
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, TYP_NOM);
  if (!nomOk) throw new Error("saisie du nom du type a echoue");
  const katOk = await page.evaluate(() => {
    const sel = [...document.querySelectorAll(".kf-item.blau select")][0];
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "sonstiges");
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  });
  if (!katOk) throw new Error("selection Kategorie 'sonstiges' a echoue");
  const saveOk = await klick("Speichern", { genau: true, p: page });
  if (!saveOk) throw new Error("clic 'Speichern' (creation type) a echoue");
  await stabil(page, { minMs: 400 });
}

async function supprimerTyp(page) {
  const clicOk = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return false;
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    if (!tr) return false;
    const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  if (!clicOk) throw new Error("bouton loeschen (type) introuvable");
  await stabil(page, { minMs: 400 });
  const confirmeOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirmeOk) throw new Error("clic sur le bouton de confirmation de suppression (type) impossible");
  await stabil(page, { minMs: 400 });
}

async function ouvrirUnterlagenkasten(page) {
  const ligneOk = await page.evaluate((nom) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return false;
    tr.click();
    return true;
  }, CANDIDAT);
  if (!ligneOk) throw new Error("ligne UEBERSICHT introuvable pour " + CANDIDAT);
  await stabil(page, { minMs: 400 });
}

async function ouvrirFormulaireDepot(page, ablaufAm) {
  const okOuvrir = await klick("Dokument hinzufügen", { p: page });
  if (!okOuvrir) throw new Error("clic '+ Dokument hinzufuegen' a echoue");
  await stabil(page, { minMs: 300 });
  const typOk = await page.evaluate((typCible) => {
    const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.textContent.trim().startsWith(typCible)));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim().startsWith(typCible));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, TYP_NOM);
  if (!typOk) throw new Error("selection du Dokumenttyp a echoue");
  const ausgestellt = isoDansNJours(-400);
  const datesOk = await page.evaluate((ausg, abl) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], ausg); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], abl); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, ausgestellt, ablaufAm);
  if (!datesOk) throw new Error("saisie des dates a echoue");
}

/** Casse SEULEMENT l'Authorization des ecritures app_state (PATCH/POST),
 *  jamais les GET ni /auth/v1/* -- meme geste que r01-a7-echt-401-probe.
 *  Retourne un objet qu'on peut interroger (compteur, reponses reelles). */
// 03.09 (tick oeil-39) : page.setRequestInterception() rend une PROMESSE,
// et elle n'etait pas attendue -- le clic pouvait partir avant que le piege
// soit arme, et la sonde aurait mesure une ecriture SAINE en croyant tenir
// un vrai 401. On l'attend maintenant ; l'appelant attend armerCasse401.
async function armerCasse401(page) {
  const etat = { actif: true, interceptions: 0, reponses: [] };
  await page.setRequestInterception(true);
  const surRequest = (req) => {
    const url = req.url();
    const methode = req.method();
    if (etat.actif && /\/rest\/v1\/app_state/.test(url) && methode !== "GET") {
      etat.interceptions++;
      req.continue({ headers: { ...req.headers(), authorization: "Bearer casse.n401.invalide" } });
    } else {
      req.continue();
    }
  };
  const surResponse = (r) => {
    if (/\/rest\/v1\/app_state/.test(r.url()) && r.request().method() !== "GET") {
      etat.reponses.push({ status: r.status(), methode: r.request().method() });
    }
  };
  page.on("request", surRequest);
  page.on("response", surResponse);
  etat.desarmer = async () => {
    etat.actif = false;
    page.off("request", surRequest);
    page.off("response", surResponse);
    await page.setRequestInterception(false);
  };
  return etat;
}

/** 03.09 : attend qu'une ecriture app_state ait REELLEMENT recu sa reponse
 *  (le serveur a parle) au lieu de dormir 3 s en esperant. Borne dure a
 *  10 s ; si rien ne part, le rapport le dit deja par interceptions === 0.
 *  Rend true si une reponse a ete vue, false si le plafond a ete atteint --
 *  le rapport garde ce fait plutot que de le taire. */
async function attendreReponseEcriture(etat, plafondMs = 10000) {
  const t0 = Date.now();
  while (Date.now() - t0 < plafondMs) {
    if (etat.reponses.length > 0) { await new Promise((r) => setTimeout(r, 800)); return true; }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

async function reconnecterSiNecessaire(page, mail, pw) {
  await page.reload({ waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 3000));
  if (await surFormulaireConnexion(page)) { await anmelden(page, mail, pw); await new Promise((s) => setTimeout(s, 1500)); }
  const okRenav = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Dokumente & Befähigungen", { p: page });
  if (!okRenav) throw new Error("re-navigation 'Dokumente & Scheine' apres reconnexion a echoue");
  await stabil(page, { minMs: 400 });
}

let nav = null;
const rapport = { am: new Date().toISOString(), etapes: [] };
// 03.09 (tick oeil-39) : le nom nu partait dans le cwd de l'appelant --
// meme maladie de chemin relatif que K-0997 sur les profils Chrome. Les
// captures rejoignent le rapport, en ABSOLU, sous docs/AUTOPILOT/V10/.
const CAPTURES = join(repo, "docs", "AUTOPILOT", "V10");
function bildSur(nom, page) {
  return bild(join(CAPTURES, nom), page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); });
}

// ============================================================
//  LE SOL SE REND TOUJOURS (03.09, tick oeil-39). L'en-tete promettait un
//  "nettoyage inconditionnel (finally)" que le code ne tenait pas : il
//  vivait dans le try, et le moindre jet (401 qui tue la session, purge
//  qui echoue, depot prealable qui ne donne pas exactement un exemplaire)
//  laissait le type jetable P-R07-A7-KETTE-PRUEFTYP et ses exemplaires
//  dans le state:verwaltung de PRODUCTION. Il est desormais appele depuis
//  le finally ; ce qu'il n'arrive pas a rendre devient un FAIT du rapport.
//  Boucle bornee : au plus un tour par exemplaire lu.
// ============================================================
let nettoyageFait = false;
async function nettoyer(p) {
  if (nettoyageFait || !p) return;
  nettoyageFait = true;
  const etat = await lireStorage(p);
  if (etat.lecture_ok === false) { rapport.nettoyage = etat; return; }
  if (!etat.typPresent) { rapport.nettoyage = { rien_a_rendre: true }; return; }
  for (let i = 0; i < etat.exemplaires.length; i++) {
    const vise = await p.evaluate((typCible) => {
      const items = [...document.querySelectorAll(".kf-item")]
        .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
      const item = items.find((it) => [...it.querySelectorAll("button")].some((b) => (b.innerText || "").trim() === "🗑"));
      if (!item) return false;
      [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑").click();
      return true;
    }, TYP_NOM);
    if (!vise) break;
    await stabil(p, { minMs: 400 });
    await p.evaluate(() => {
      const modal = document.querySelector(".modal-bg .modal");
      const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
      if (btn && !btn.disabled) btn.click();
    });
    await stabil(p, { minMs: 400 });
  }
  await supprimerTyp(p);
  rapport.nettoyage = await lireStorage(p);
}

let page;
try {
  const pw = geheimnis();
  const master = ROLLEN.find((r) => r.drole === "master");
  if (!master) throw new Error("compte de role 'master' introuvable");
  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
  });
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => fehler.push("PAGEERROR " + String(e).slice(0, 300)));
  await anmelden(page, master.mail, pw);

  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  const okNav1 = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Dokumente & Befähigungen", { p: page });
  if (!okNav1) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });

  // -------- 0) ETAT AVANT (sonde jetable, jamais vue) --------
  const avantStorage = await lireStorage(page);
  if (avantStorage.typPresent) throw new Error(TYP_NOM + " existe deja — sonde non jetable");
  rapport.avant_storage = avantStorage;
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  // -------- 1) CREER LE TYPE JETABLE --------
  await creerTyp(page);
  const s1 = await lireStorage(page);
  rapport.apres_creation_type = s1;
  rapport.etapes.push({ pas: "type_cree", ok: s1.typPresent && !s1.typPflicht });

  await ouvrirUnterlagenkasten(page);

  // ============================================================
  //  SOUS-TEST 1 — DEPOT INTERROMPU : le clic "Speichern" part pendant
  //  que l'Authorization du PATCH app_state est cassee (vrai 401 rendu
  //  par le vrai serveur). Attendu : aucun exemplaire ne survit dans
  //  state:verwaltung, rien ne s'affiche comme sauve sans l'etre.
  // ============================================================
  const J31 = isoDansNJours(31);
  await ouvrirFormulaireDepot(page, J31);
  const consoleAvantDepot = fehler.length;
  const casse1 = await armerCasse401(page);
  const clicDepotOk = await klick("Speichern", { genau: true, p: page });
  // 03.09 : on attend la REPONSE reellement observee (le fait), pas 3 s.
  rapport.attente_reponse_depot = await attendreReponseEcriture(casse1);
  await casse1.desarmer();
  const formEncoreOuvertApres = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  const apresDepotInterrompuStorage = await lireStorage(page);
  const surLoginApresDepot = await surFormulaireConnexion(page);
  await bildSur("r07-a7-01-depot-interrompu.jpeg", page);
  rapport.depot_interrompu = {
    clic_speichern: clicDepotOk,
    requetes_interceptees: casse1.interceptions,
    reponses_reelles: casse1.reponses,
    form_encore_ouvert: formEncoreOuvertApres,
    formulaire_connexion_apres: surLoginApresDepot,
    storage: apresDepotInterrompuStorage,
    console_pageerrors_nouvelles: fehler.slice(consoleAvantDepot),
  };
  rapport.etapes.push({ pas: "depot_interrompu_aucun_exemplaire_fantome", ok:
    casse1.interceptions > 0
    && (apresDepotInterrompuStorage.lecture_ok === false || apresDepotInterrompuStorage.exemplairesAnzahl === 0) });

  // Reconnexion franche avant le sous-test suivant (un vrai 401 tue la
  // session — meme lecon que r01-a7 : cliquer un menu sur l'ecran de
  // connexion ne fait rien, il faut se reconnecter explicitement).
  await reconnecterSiNecessaire(page, master.mail, pw);
  await ouvrirUnterlagenkasten(page);
  const apresReconnexion1Storage = await lireStorage(page);
  rapport.apres_reconnexion_1 = apresReconnexion1Storage;
  rapport.etapes.push({ pas: "rien_ne_sest_valide_seul_au_retour_1", ok: apresReconnexion1Storage.exemplairesAnzahl === 0 });

  // FAIT (pas une hypothese) mesure le 28.08 par ce tick : un exemplaire
  // PEUT survivre ici malgre les 401 reels observes sur le PATCH -- voir
  // le konstat associe. Que ce sous-test l'ait trouve ou non CETTE fois,
  // on repart toujours d'un plateau vide avant le sous-test 2 : purger
  // tout exemplaire residuel plutot que de supposer.
  if (apresReconnexion1Storage.exemplairesAnzahl > 0) {
    rapport.purge_avant_soustest2 = apresReconnexion1Storage.exemplaires;
    for (const ex of apresReconnexion1Storage.exemplaires) {
      await page.evaluate((typCible) => {
        const items = [...document.querySelectorAll(".kf-item")]
          .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
        const item = items.find((it) => it.querySelector("button"));
        if (!item) return false;
        const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
        if (!btn) return false;
        btn.click();
        return true;
      }, TYP_NOM);
      await stabil(page, { minMs: 400 });
      await page.evaluate(() => {
        const modal = document.querySelector(".modal-bg .modal");
        const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
        if (btn && !btn.disabled) btn.click();
      });
      await stabil(page, { minMs: 400 });
    }
    const apresPurge = await lireStorage(page);
    rapport.apres_purge_avant_soustest2 = apresPurge;
    if (apresPurge.exemplairesAnzahl !== 0) throw new Error("la purge avant sous-test 2 n'a pas vide le plateau");
  }

  // ============================================================
  //  SOUS-TEST 2 — CONTROLE PENDANT UN 401 : un exemplaire REEL est
  //  d'abord depose (connexion intacte), puis "✓ geprüft" part pendant
  //  la meme casse d'Authorization. Attendu : le statut reste NON
  //  controle apres reconnexion et relecture franche.
  // ============================================================
  const J45 = isoDansNJours(45);
  await ouvrirFormulaireDepot(page, J45);
  const depotReelOk = await klick("Speichern", { genau: true, p: page });
  await stabil(page, { minMs: 600 });
  const apresDepotReelStorage = await lireStorage(page);
  rapport.depot_reel_prealable = { clic: depotReelOk, storage: apresDepotReelStorage };
  if (apresDepotReelStorage.exemplairesAnzahl !== 1) throw new Error("depot reel prealable n'a pas produit exactement un exemplaire — sous-test 2 non fiable");
  if (apresDepotReelStorage.exemplaires[0].pruefStatus === "geprueft") throw new Error("l'exemplaire nait deja geprueft — pas un etat de depart valide pour ce sous-test");

  const casse2 = await armerCasse401(page);
  const clicControleOk = await page.evaluate((typCible) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
    const item = items[0];
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").includes("geprüft"));
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  rapport.attente_reponse_controle = await attendreReponseEcriture(casse2);
  await casse2.desarmer();
  const surLoginApresControle = await surFormulaireConnexion(page);
  await bildSur("r07-a7-02-controle-pendant-401.jpeg", page);
  rapport.controle_pendant_401 = {
    clic_geprueft: clicControleOk,
    requetes_interceptees: casse2.interceptions,
    reponses_reelles: casse2.reponses,
    formulaire_connexion_apres: surLoginApresControle,
  };
  rapport.etapes.push({ pas: "controle_401_geste_tente_et_requete_reellement_partie", ok:
    clicControleOk && casse2.interceptions > 0 });

  await reconnecterSiNecessaire(page, master.mail, pw);
  await ouvrirUnterlagenkasten(page);
  const apresReconnexion2Storage = await lireStorage(page);
  const apresReconnexion2Ecran = await lireEcranKasten(page);
  await bildSur("r07-a7-03-apres-reconnexion.jpeg", page);
  rapport.apres_reconnexion_2 = { storage: apresReconnexion2Storage, ecran: apresReconnexion2Ecran };
  const statutRestauNonControle = apresReconnexion2Storage.exemplairesAnzahl === 1
    && apresReconnexion2Storage.exemplaires[0].pruefStatus !== "geprueft";
  rapport.etapes.push({ pas: "rien_ne_sest_valide_seul_au_retour_2_statut_toujours_non_controle", ok: statutRestauNonControle });

  // -------- NETTOYAGE (voir nettoyer(), rappele par le finally) --------
  await nettoyer(page);
  await bildSur("r07-a7-04-nettoyage.jpeg", page);

  // -------- CONTRE-EPREUVE --------
  const finalStorage = await lireStorage(page);
  rapport.final_storage = finalStorage;
  rapport.etapes.push({ pas: "contre_epreuve", ok: !finalStorage.typPresent && finalStorage.exemplairesAnzahl === 0 });

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreur_stack = e && e.stack ? String(e.stack) : null;
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  // 03.09 : le sol se rend meme quand un sous-test a jete plus haut, et
  // une interception restee armee ne doit pas estropier la derniere page.
  if (page) {
    try { await page.setRequestInterception(false); } catch { /* jamais armee */ }
    try { await nettoyer(page); }
    catch (e) { rapport.nettoyage_echec = String((e && e.message) || e); }
  }
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A7-PANNE-401.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  if (nav) { try { await nav.close(); } catch { /* deja fermee */ } }
}
