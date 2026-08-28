// ============================================================
//  V10 · R07 — A6 (repetition) : DOUBLE DEPOT, DOUBLE BASCULE PFLICHT,
//  F5 EN PLEIN CONTROLE.
//
//  "Double depot du meme document ; double bascule Pflicht ; F5 en plein
//  controle." dokumentFehler() (verwaltung/logic.js l.279) n'interdit PAS
//  deux exemplaires identiques du meme type pour le meme Mitarbeiter — ce
//  n'est donc pas la un defaut a chercher (K-0101/A3 etablit deja que
//  plusieurs exemplaires coexistent, le valable gagne). Ce que A6 mesure
//  reellement : est-ce qu'un DOUBLE GESTE UTILISATEUR (deux clics rapides
//  sur le meme bouton, sans attendre entre eux — double-soumission,
//  double-bascule, ou un F5 pendant qu'une ecriture est en vol) produit un
//  ECART entre ce que storage porte et ce que l'ecran affiche, ou une
//  ecriture EN DOUBLE issue d'UN SEUL geste.
//
//  Type jetable P-R07-A6-KETTE-PRUEFTYP (kategorie=sonstiges, pflicht=false
//  a la creation : aucun Mitarbeiter ne doit tomber gesperrt, meme garde
//  qu'A4/A5). Candidat porteur : P-R01-BUERO (fixture permanente R01).
//
//  CONTOURNEMENT ASSUME (K-0130, re-confirme par sitzung-diagnose.mjs a
//  l'ouverture de ce tick) : le couloir profil-R07 ET le profil MAITRE
//  sont SANS SESSION depuis le 27.08. Ce script ne touche NI l'un NI
//  l'autre : il fait sa PROPRE connexion directe (compte de role "master",
//  coffre DPAPI) dans un contexte EPHEMERE — le meme geste deja prouve par
//  r07-ecran.mjs et r07-a9-ecran-matrice-probe.mjs (K-0142, 28.08). Les
//  fonctions klick()/stabil()/text()/bild() du pilote officiel (fahrer.mjs)
//  restent reutilisees telles quelles (elles operent sur une `page`
//  fournie, independantes du mecanisme de connexion) — seule la connexion
//  elle-meme est locale a ce script, jamais reportee au fichier partage.
//
//  Usage : node scripts/v10/oeil/r07-a6-repetition-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";
import { klick, stabil, text, bild, fehler } from "../fahrer.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const TYP_NOM = "P-R07-A6-KETTE-PRUEFTYP";
const CANDIDAT = "P-R01-BUERO";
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
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}

let nav = null;

const rapport = { am: new Date().toISOString(), etapes: [] };

function bildSur(nom, page) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

function isoDansNJours(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

async function lireStorage(page) {
  return page.evaluate(async (nomTyp, nomCible) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const typ = (v.dokumentTypen || []).find((t) => t.name === nomTyp);
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
    const docs = typ && ma ? (v.maDokumente || []).filter((d) => !d.deletedAt && d.mitarbeiterId === ma.id && d.typId === typ.id) : [];
    return {
      typPresent: !!typ, typPflicht: typ ? !!typ.pflicht : null,
      maId: ma ? ma.id : null,
      exemplairesAnzahl: docs.length,
      exemplaires: docs.map((d) => ({ id: d.id, ablaufAm: d.ablaufAm, pruefStatus: d.pruefung ? d.pruefung.status : null })),
    };
  }, TYP_NOM, CANDIDAT);
}

async function lireEcranKasten(page) {
  return page.evaluate((typCible) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
    return {
      items_ecran: items.length,
      details: items.map((it) => (it.innerText || "").replace(/\n/g, " · ")),
    };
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

async function basculerPflichtUneFois(page) {
  return page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return false;
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    if (!tr) return false;
    const btn = tr.querySelectorAll("td")[2].querySelector("button");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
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

/** Clique DEUX FOIS sur "Speichern", coup sur coup, sans attendre entre les
 *  deux (jamais un stabil() entre les deux clics : c'est exactement le
 *  geste qu'un double-clic utilisateur produit avant que React ne re-rende
 *  et ne desactive eventuellement le bouton). */
async function doubleClicSpeichern(page) {
  return page.evaluate(() => {
    const trouver = () => [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "Speichern");
    const b1 = trouver();
    if (!b1) return { premier: false, second: false };
    b1.click();
    const b2 = trouver();
    const second = !!b2 && !b2.disabled;
    if (second) b2.click();
    return { premier: true, second };
  });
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

  const okNav1 = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Dokumente & Scheine", { p: page });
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
  //  SOUS-TEST 1 — DOUBLE DEPOT : deux clics "Speichern" coup sur coup
  //  sur LE MEME formulaire de depot. Attendu (pas de double-soumission) :
  //  UN SEUL exemplaire cree, pas deux.
  // ============================================================
  const J31 = isoDansNJours(31);
  await ouvrirFormulaireDepot(page, J31);
  const clicsDepot = await doubleClicSpeichern(page);
  await stabil(page, { minMs: 600 });
  const formEncoreOuvertApresDoubleDepot = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  const apresDoubleDepotStorage = await lireStorage(page);
  const apresDoubleDepotEcran = await lireEcranKasten(page);
  await bildSur("r07-a6-01-double-depot.jpeg", page);
  rapport.double_depot = {
    clics: clicsDepot,
    form_encore_ouvert: formEncoreOuvertApresDoubleDepot,
    storage: apresDoubleDepotStorage,
    ecran: apresDoubleDepotEcran,
  };
  rapport.etapes.push({ pas: "double_depot_un_seul_exemplaire", ok:
    apresDoubleDepotStorage.exemplairesAnzahl === 1
    && apresDoubleDepotEcran.items_ecran === apresDoubleDepotStorage.exemplairesAnzahl });

  // ============================================================
  //  SOUS-TEST 2 — F5 EN PLEIN CONTROLE : clic "✓ geprüft" puis reload
  //  IMMEDIAT (aucun stabil entre les deux — la fenetre exacte ou une
  //  ecriture peut etre en vol). Attendu : apres reload, l'etat est
  //  COHERENT entre storage et ecran (soit applique, soit pas — jamais
  //  un etat casse ou une divergence entre les deux).
  // ============================================================
  const avantControleStorage = await lireStorage(page);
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
  if (!clicControleOk) throw new Error("bouton '✓ geprüft' introuvable sur l'exemplaire");
  await page.reload({ waitUntil: "domcontentloaded" });
  // Reconnexion post-F5 : le menu peut retraverser Profil waehlen (fahrer.mjs
  // gere ce cas dans ecran(), mais ici le reload est manuel — on attend le
  // FAIT (side-nav ou menu) au lieu d'un delai fixe, meme discipline).
  let repriseOk = false;
  for (let i = 0; i < 60; i++) {
    repriseOk = await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false);
    if (repriseOk) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!repriseOk) throw new Error("la reprise apres F5 n'a pas rendu le side-nav (session perdue ou ecran fige)");
  await stabil(page, { minMs: 400 });
  const okRenav = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Dokumente & Scheine", { p: page });
  if (!okRenav) throw new Error("re-navigation 'Dokumente & Scheine' apres F5 a echoue");
  await stabil(page, { minMs: 400 });
  await ouvrirUnterlagenkasten(page);
  const apresF5Storage = await lireStorage(page);
  const apresF5Ecran = await lireEcranKasten(page);
  await bildSur("r07-a6-02-apres-f5-controle.jpeg", page);
  const statutStorage = (apresF5Storage.exemplaires[0] || {}).pruefStatus || null;
  const statutEcranCoherent = apresF5Ecran.details.some((d) =>
    statutStorage === "geprueft" ? d.includes("geprüft") : !d.includes("✓ geprüft") || d.includes("? unklar") || d.includes("✕ ungültig"));
  rapport.f5_pendant_controle = {
    avant_storage: avantControleStorage, apres_storage: apresF5Storage, apres_ecran: apresF5Ecran,
    statut_storage: statutStorage, coherence_storage_ecran: statutEcranCoherent,
  };
  rapport.etapes.push({ pas: "f5_pendant_controle_etat_coherent", ok:
    apresF5Storage.exemplairesAnzahl === 1
    && apresF5Ecran.items_ecran === 1
    && statutEcranCoherent });

  // ============================================================
  //  SOUS-TEST 3 — DOUBLE BASCULE PFLICHT, coup sur coup (deux clics
  //  sans stabil entre les deux). Attendu : deux bascules reelles ->
  //  retour a l'etat initial (pflicht=false), storage et ecran d'accord.
  // ============================================================
  const okRetourTypen = await klick("Dokumente & Scheine", { p: page });
  await stabil(page, { minMs: 300 });
  const avantBasculeStorage = await lireStorage(page);
  await basculerPflichtUneFois(page);
  await basculerPflichtUneFois(page);
  await stabil(page, { minMs: 600 });
  const apresDoubleBasculeStorage = await lireStorage(page);
  const boutonEcran = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    const tr = sec && [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    return tr ? ((tr.querySelectorAll("td")[2] || {}).innerText || "").trim() : null;
  }, TYP_NOM);
  await bildSur("r07-a6-03-double-bascule-pflicht.jpeg", page);
  rapport.double_bascule_pflicht = {
    avant: avantBasculeStorage.typPflicht, apres_storage: apresDoubleBasculeStorage.typPflicht, bouton_ecran: boutonEcran,
  };
  rapport.etapes.push({ pas: "double_bascule_retour_coherent", ok:
    apresDoubleBasculeStorage.typPflicht === avantBasculeStorage.typPflicht
    && boutonEcran === "·" });

  // -------- NETTOYAGE --------
  const exemplairesRestants = (await lireStorage(page)).exemplaires;
  for (const ex of exemplairesRestants) {
    await page.evaluate((typCible, idCible) => {
      const items = [...document.querySelectorAll(".kf-item")]
        .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
      const item = items.find((it) => it.querySelector("button"));
      if (!item) return false;
      const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, TYP_NOM, ex.id);
    await stabil(page, { minMs: 400 });
    await page.evaluate(() => {
      const modal = document.querySelector(".modal-bg .modal");
      const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
      if (btn && !btn.disabled) btn.click();
    });
    await stabil(page, { minMs: 400 });
  }
  await supprimerTyp(page);
  await bildSur("r07-a6-04-nettoyage.jpeg", page);

  // -------- CONTRE-EPREUVE --------
  const finalStorage = await lireStorage(page);
  rapport.final_storage = finalStorage;
  rapport.etapes.push({ pas: "contre_epreuve", ok: !finalStorage.typPresent && finalStorage.exemplairesAnzahl === 0 });

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A6-REPETITION.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  if (nav) { try { await nav.close(); } catch { /* deja fermee */ } }
}
