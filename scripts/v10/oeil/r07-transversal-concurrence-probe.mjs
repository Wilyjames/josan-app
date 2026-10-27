// ============================================================
//  V10 · R07 — TRANSVERSAL DU LIEU : « Concurrence : deux sessions sur
//  le meme dossier documentaire » (section IV du dossier R07, jamais
//  jouee jusqu'ici — la batterie A1-A15 l'est, le transversal ne l'est
//  pas). Le mecanisme de fond (storage.js, mitWiederholung/sSeriell,
//  CAS par version, 10 essais) est deja ecrit et commente pour ce cas
//  exact ("a deux ecrans... on rejoue ici la mutation entiere"), mais
//  jamais prouve EN PRODUCTION sur l'ecran Dokumente & Scheine — un
//  banc n'est pas un navigateur.
//
//  GESTE : un document jetable (type non-Pflicht "Prüfungsschein", pour
//  ne perturber aucun autre Revier qui lirait les compteurs Pflicht sur
//  les memes comptes P-R01-*) est depose sur P-R01-TZ80-OHNE-Z. DEUX
//  sessions distinctes MAIS UN SEUL PROCESSUS CHROME (deux
//  BrowserContext independants dans le meme navigateur — deux cookie
//  jars, deux connexions, le meme cout machine qu'un onglet de plus :
//  choix delibere le 29.08, la machine du poste etait mesuree saturee,
//  cf K-0126/K-0134/K-0136/K-0175/K-0178 — sur ce meme document : A
//  (compte master) le marque "geprüft", B (compte verwaltung) le
//  supprime. Verdict : le systeme doit soit appliquer les deux
//  gestes dans un ordre coherent (avec le second qui echoue proprement
//  si sa cible a disparu — le message d'erreur existe au code de
//  VerwaltungBereich.jsx ; on ne cite plus un NUMERO de ligne, il a
//  bouge depuis, cf les 45 agents de reparation du 02.09), soit les
//  deux ensemble sans corruption (aucune resurrection, aucun doublon,
//  aucune perte silencieuse d'un AUTRE document du meme Mitarbeiter).
//
//  ADAPTATION 03.09.2026 (nuit, tick oeil-45), apres la campagne des 32
//  mesureurs + 45 reparateurs (245 defauts, 73 graves, K-1452..K-1524,
//  dossier des regles clos par K-1542) : trois defauts d'INSTRUMENT
//  corriges ici, tous du meme genre — l'instrument mentait au lieu de
//  se taire.
//   1) « aucune_perte_ni_doublon_sur_le_reste » etait pousse avec
//      ok:true EN DUR, avec un commentaire promettant une verification
//      « ci-dessous » qui n'existait pas : un pas toujours vert ne
//      prouve rien. Il porte desormais rapport.autres_documents_intacts.
//   2) LE SOL N'ETAIT PAS RENDU si le verdict levait : le document
//      jetable (marqueur R07) restait EN PRODUCTION sur
//      P-R01-TZ80-OHNE-Z. Le nettoyage est passe dans un `finally`,
//      comme la fermeture du contexte B.
//   3) confirmerModal() etait avale par un `.catch(() => false)` muet ;
//      son resultat est desormais consigne dans le rapport.
//  La date d'emission du document se lit deja a l'horloge (jamais une
//  date en dur — banc v10.keine-sonde-friert-ein-datum-ein).
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { ecran, klick, stabil, text, bild, fehler as fehlerA } from "../fahrer.mjs";
import { ROLLEN } from "../oeil/rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const CANDIDAT = "P-R01-TZ80-OHNE-Z";
const TYP_CIBLE = "Prüfungsschein";
const MARQUEUR = "R07 TRANSVERSAL KONKURRENZ PROBE";
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

const rapport = { am: new Date().toISOString(), etapes: [], erreurs_console_b: [] };

function geheimnis() {
  return execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
}

async function anmeldenB(page, mail, pw) {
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
  if (!dedans) throw new Error("session B : la connexion n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}

async function lireEtatDoc(page) {
  return page.evaluate(async (nomCible, typCible, marqueur) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
    const typ = (v.dokumentTypen || []).find((t) => t.name === typCible);
    const doc = (v.maDokumente || []).find((d) => ma && d.mitarbeiterId === ma.id
      && d.typId === (typ || {}).id && (d.notiz || "").includes(marqueur));
    // 03.09 (oeil-45) : une variable `journal` etait calculee ici et
    // jamais rendue — un lecteur croyait le Verlauf mesure alors qu'il
    // ne l'etait pas. Le Verlauf se lit par lireVerlaufPour(), sur
    // state:eventlog, seule source que la garde n158 reconnaisse.
    return { maId: ma ? ma.id : null, typId: typ ? typ.id : null,
      doc: doc ? { id: doc.id, deletedAt: doc.deletedAt || null,
        pruefung: doc.pruefung || null } : null,
      maDokumenteGesamt: (v.maDokumente || []).length };
  }, CANDIDAT, TYP_CIBLE, MARQUEUR);
}

async function lireVerlaufPour(page, docId) {
  return page.evaluate(async (id) => {
    const rep = await window.storage.get("state:eventlog", true);
    const lst = rep && rep.value ? JSON.parse(rep.value) : [];
    return lst.filter((e) => JSON.stringify(e.ref || "").includes(id)
      || (e.dateien || []).includes(id)).map((e) => ({ aktion: e.aktion, am: e.am, akteur: e.akteur || null }));
  }, docId);
}

function ouvrirLigne(page, nom) {
  return page.evaluate((n) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(n));
    if (!tr) return false;
    tr.click();
    return true;
  }, nom);
}

async function deposer(page) {
  const ok1 = await klick("Dokument hinzufügen", { p: page });
  if (!ok1) throw new Error("clic '+ Dokument hinzufuegen' a echoue");
  await stabil(page, { minMs: 300 });
  const typOk = await page.evaluate((typCible) => {
    const sel = [...document.querySelectorAll("select")].find((s) =>
      [...s.options].some((o) => o.textContent.trim().startsWith(typCible)));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim().startsWith(typCible));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, TYP_CIBLE);
  if (!typOk) throw new Error("selection du type " + TYP_CIBLE + " a echoue");
  const ausgOk = await page.evaluate(() => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (!dates.length) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const aujourdhui = new Date().toISOString().slice(0, 10);
    setter.call(dates[0], aujourdhui); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  });
  if (!ausgOk) throw new Error("saisie de la date d'emission a echoue");
  const notizOk = await page.evaluate((n) => {
    const inputs = [...document.querySelectorAll(".kf-item.blau input.inp")];
    const inp = inputs.find((i) => i.type !== "date");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, n);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, MARQUEUR);
  if (!notizOk) throw new Error("saisie du marqueur/notiz a echoue");
  const saveOk = await klick("Speichern", { p: page });
  if (!saveOk) throw new Error("clic 'Speichern' a echoue");
  await stabil(page, { minMs: 400 });
}

function clicGeprueft(page) {
  return page.evaluate((marqueur) => {
    const item = [...document.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(marqueur));
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").includes("geprüft"));
    if (!btn) return false;
    btn.click();
    return true;
  }, MARQUEUR);
}

function clicSupprimer(page) {
  return page.evaluate((marqueur) => {
    const item = [...document.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(marqueur));
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, MARQUEUR);
}

function confirmerModal(page) {
  return page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return false;
    const btn = [...modal.querySelectorAll("button")].find((b) =>
      (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK") || (b.innerText || "").includes("Entfernen"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
}

async function supprimerSiPresent(page) {
  const ok = await clicSupprimer(page);
  if (!ok) return false;
  await stabil(page, { minMs: 300 });
  await confirmerModal(page);
  await stabil(page, { minMs: 400 });
  return true;
}

let ctxB = null;
// 03.09 (oeil-45) : ces trois temoins vivent HORS du try pour que le
// `finally` puisse rendre le sol meme si le verdict leve au milieu. Un
// document jetable oublie en production est une trace de mesure, pas
// une mesure.
let pageAGlobale = null;
let documentPose = false;
let baselineGesamt = null;

try {
  const pageA = await ecran();
  pageAGlobale = pageA;
  const t0 = await text(pageA);
  rapport.session_a_ok = t0.includes("Mein Konto");
  if (!rapport.session_a_ok) throw new Error("session A absente");

  const verwaltungRole = ROLLEN.find((r) => r.drole === "verwaltung");
  const pw = geheimnis();

  // Session B : un DEUXIEME BrowserContext dans le MEME processus Chrome
  // que la session A (pas un second chrome.exe) — cookie jar et session
  // independants, cout machine proche d'un onglet de plus.
  ctxB = await pageA.browser().createBrowserContext();
  const pageB = await ctxB.newPage();
  pageB.setDefaultTimeout(60000);
  await pageB.setViewport({ width: 1600, height: 1100 });
  pageB.on("console", (m) => { if (m.type() === "error") rapport.erreurs_console_b.push(m.text().slice(0, 300)); });
  await anmeldenB(pageB, verwaltungRole.mail, pw);
  const tB = await text(pageB);
  rapport.session_b_ok = tB.includes("Mein Konto");
  if (!rapport.session_b_ok) throw new Error("session B (verwaltung) absente");
  rapport.etapes.push({ pas: "deux_sessions_ouvertes", ok: true });

  // -------- Navigation des DEUX sessions vers le meme Mitarbeiter --------
  const navA = await klick("PERSONAL & KOSTEN", { p: pageA }) && await klick("Dokumente & Befähigungen", { p: pageA });
  if (!navA) throw new Error("navigation session A a echoue");
  if (!await ouvrirLigne(pageA, CANDIDAT)) throw new Error("ligne " + CANDIDAT + " introuvable (session A)");
  await stabil(pageA, { minMs: 400 });

  // -------- Depot du document jetable (session A) --------
  const avant = await lireEtatDoc(pageA);
  rapport.avant_depot = avant;
  baselineGesamt = avant.maDokumenteGesamt;
  if (avant.doc) throw new Error("un document du marqueur existe deja — nettoyage prealable requis");
  documentPose = true; // des l'INTENTION d'ecrire : si deposer() meurt a
  // mi-chemin (Speichern parti, rapport perdu), le finally doit quand meme
  // chercher le marqueur et le retirer.
  await deposer(pageA);
  await bild("r07-transversal-00-depot.jpeg", pageA).catch(() => {});
  const apresDepot = await lireEtatDoc(pageA);
  rapport.apres_depot = apresDepot;
  rapport.etapes.push({ pas: "depot_document_jetable", ok: !!apresDepot.doc && !apresDepot.doc.deletedAt });
  if (!apresDepot.doc) throw new Error("depot du document jetable a echoue");
  const DOC_ID = apresDepot.doc.id;

  // -------- Session B ouvre le MEME Mitarbeiter, doit voir le document --------
  const navB2 = await klick("PERSONAL & KOSTEN", { p: pageB }) && await klick("Dokumente & Befähigungen", { p: pageB });
  if (!navB2) throw new Error("navigation session B a echoue");
  if (!await ouvrirLigne(pageB, CANDIDAT)) throw new Error("ligne " + CANDIDAT + " introuvable (session B)");
  await stabil(pageB, { minMs: 400 });
  const vuParB = await pageB.evaluate((m) => !!([...document.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(m))), MARQUEUR);
  rapport.etapes.push({ pas: "session_b_voit_le_document", ok: vuParB });
  if (!vuParB) throw new Error("session B ne voit pas le document depose par session A");

  // -------- LA RACE : A geprueft, B supprime, LE MEME document, EN MEME TEMPS --------
  const [okA, okB1] = await Promise.all([
    clicGeprueft(pageA),
    clicSupprimer(pageB),
  ]);
  rapport.etapes.push({ pas: "clics_simultanes", ok: okA && okB1, detail: { clic_geprueft_a: okA, clic_supprimer_b: okB1 } });
  // La confirmation de suppression (boite modale) suit tout de suite,
  // pendant que la reprise CAS de A (mitWiederholung) peut encore tourner.
  // 03.09 (oeil-45) : ce `.catch(() => false)` etait muet — une modale qui
  // ne s'ouvre pas, ou une page detachee, passait pour un succes. Le
  // resultat (et l'echec) sont desormais consignes.
  rapport.confirmation_modale_b = await confirmerModal(pageB)
    .then((ok) => ({ ok }))
    .catch((e) => ({ ok: false, fehler: String((e && e.message) || e).slice(0, 200) }));

  await new Promise((s) => setTimeout(s, 2500));
  await stabil(pageA, { minMs: 300 }).catch(() => {});
  await stabil(pageB, { minMs: 300 }).catch(() => {});

  const finalA = await lireEtatDoc(pageA);
  const finalB = await lireEtatDoc(pageB);
  rapport.final_lu_par_a = finalA;
  rapport.final_lu_par_b = finalB;
  rapport.etapes.push({ pas: "lecture_finale_coherente_entre_sessions", ok: JSON.stringify(finalA.doc) === JSON.stringify(finalB.doc) });

  const verlauf = await lireVerlaufPour(pageA, DOC_ID);
  rapport.verlauf_pour_ce_document = verlauf;

  // -------- Verdict de non-corruption --------
  const docFinal = finalA.doc;
  const supprime = !docFinal || !!docFinal.deletedAt;
  const geprueftApplique = docFinal && docFinal.pruefung && docFinal.pruefung.status === "geprueft";
  // Coherent = soit supprime (delete a gagne la course, geprueft a du echouer
  // proprement OU s'est applique AVANT la suppression puis ecrase, les deux
  // sont sains), soit geprueft SANS suppression (delete a echoue/retente et
  // pas encore abouti — improbable a +2.5s mais pas une corruption en soi).
  // Ce qui SERAIT un defaut : aucun des deux effets visible nulle part (perte
  // silencieuse), ou une incoherence entre A et B (deja verifiee ci-dessus),
  // ou une erreur console NON geree (crash React) sur l'une des deux sessions.
  rapport.diagnostic = { supprime, geprueft_applique: !!geprueftApplique,
    au_moins_un_effet_trace: supprime || !!geprueftApplique || verlauf.length > 0 };
  rapport.etapes.push({ pas: "au_moins_un_effet_honore_sans_perte_silencieuse", ok: rapport.diagnostic.au_moins_un_effet_trace });

  // 03.09 (oeil-45) : ce pas etait pousse avec ok:true EN DUR, en promettant
  // une verification « ci-dessous au nettoyage » qui n'a jamais existe. Il
  // porte maintenant le comptage reel : le total des maDokumente du
  // Mitarbeiter doit valoir la baseline + (0 si le delete a gagne, 1 sinon).
  rapport.autres_documents_intacts = finalA.maDokumenteGesamt === avant.maDokumenteGesamt + (supprime ? 0 : 1);
  rapport.etapes.push({ pas: "aucune_perte_ni_doublon_sur_le_reste", ok: rapport.autres_documents_intacts,
    detail: { baseline: avant.maDokumenteGesamt, apres_course: finalA.maDokumenteGesamt, supprime } });

  await bild("r07-transversal-01-apres-race-a.jpeg", pageA).catch(() => {});
  await bild("r07-transversal-02-apres-race-b.jpeg", pageB).catch(() => {});
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  process.exitCode = 1;
} finally {
  // -------- NETTOYAGE : le document jetable ne doit survivre a AUCUN cas,
  // pas meme a un verdict qui leve au milieu (03.09, oeil-45). Il vivait
  // dans le `try` : toute erreur posterieure au depot laissait le marqueur
  // « R07 TRANSVERSAL KONKURRENZ PROBE » en production.
  if (documentPose && pageAGlobale) {
    try {
      await supprimerSiPresent(pageAGlobale);
      await stabil(pageAGlobale, { minMs: 300 }).catch(() => {});
      const apresNettoyage = await lireEtatDoc(pageAGlobale);
      rapport.apres_nettoyage = apresNettoyage;
      const nettoye = !apresNettoyage.doc || !!apresNettoyage.doc.deletedAt;
      rapport.etapes.push({ pas: "nettoyage_final", ok: nettoye });
      rapport.retour_baseline_maDokumenteGesamt = baselineGesamt != null
        && apresNettoyage.maDokumenteGesamt === baselineGesamt;
      rapport.etapes.push({ pas: "retour_a_la_baseline_maDokumenteGesamt", ok: rapport.retour_baseline_maDokumenteGesamt,
        detail: { baseline: baselineGesamt, apres_nettoyage: apresNettoyage.maDokumenteGesamt } });
    } catch (e2) {
      // Un nettoyage qui echoue est un FAIT bruyant : le sol reste sale et
      // le tick suivant doit le savoir, jamais un catch muet.
      rapport.nettoyage_impossible = String((e2 && e2.message) || e2).slice(0, 300);
      rapport.etapes.push({ pas: "nettoyage_final", ok: false });
      process.exitCode = 1;
    }
  }

  rapport.erreurs_console_a = fehlerA.slice();
  rapport.verdict = !rapport.erreur && rapport.etapes.length && rapport.etapes.every((e) => e.ok)
    && !rapport.erreurs_console_a.length && !rapport.erreurs_console_b.length ? "VERT" : "A_EXAMINER";
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-TRANSVERSAL-KONKURRENZ.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  if (ctxB) { try { await ctxB.close(); } catch { /* contexte deja mort */ } }
  console.log(JSON.stringify(rapport, null, 2));
}
