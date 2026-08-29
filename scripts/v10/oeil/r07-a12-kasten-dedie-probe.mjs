// ============================================================
//  V10 · R07 — A12 (LE TEMPS), suite de K-0380.
//
//  K-0380 a tente TEST 38/39 A12 (« elle juge les documents a la date
//  de la SCHICHT, pas a aujourd'hui », entree 165, confirme au code
//  src/modules/einsatzsteuerung/logic.js l.389) et s'est arrete NET sur
//  un manque d'INFRASTRUCTURE : le WeekPicker porte deja 17 semaines,
//  mais P-R08-BAUSTELLE (territoire tiers vette par K-0079/K-0097/
//  K-0104/K-0274/K-0284) n'a AUCUNE carte dans la semaine suivante —
//  et sortir de ce territoire pour une Baustelle reelle aurait quitte
//  la discipline etablie. K-0380 nommait sa propre suite : « (a) un
//  semis Woche/Kasten DEDIE a R07 (Woche future creee via 'Woche
//  anlegen' + un Kasten P-R07-* jetable dedans, jamais touche par un
//  autre dossier — geste de MESURE possible, non tente cette main
//  faute de temps) ».
//
//  CE SCRIPT LEVE CETTE LACUNE : la Woche future existe deja (17
//  options au WeekPicker, K-0380 l'a mesure) — il ne manquait qu'un
//  KASTEN dans cette semaine-la. Cree UNE FOIS (P-R07-A12-KASTEN, via
//  le slot vide « Baustelle hinzufugen » puis le champ Baustellen-Name),
//  il RESTE ensuite comme fixture de campagne (doctrine des Mitarbeiter-
//  test P-*, Wortlaut 174/175 : cree une fois, jamais touche par un
//  autre dossier, reutilisable). Le reste de la methode est IDENTIQUE
//  a r07-a12-datum-schicht-probe.mjs : document Arbeitserlaubnis de
//  P-R01-TZ80-OHNE-Z edite vers une echeance entre les deux Kasten,
//  Zuweisung tentee sur le Kasten d'aujourd'hui (P-R08-BAUSTELLE,
//  ACCEPTE attendu) puis sur le Kasten futur dedie (P-R07-A12-KASTEN,
//  REFUSE attendu).
//
//  Usage : node scripts/v10/oeil/r07-a12-kasten-dedie-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const CANDIDAT = "P-R01-TZ80-OHNE-Z";
const TYP_CIBLE = "Arbeitserlaubnis";
const ABLAUF_ORIGINAL = "2031-12-31";
const BAUSTELLE_AUJOURDHUI = "P-R08-BAUSTELLE";
const KASTEN_FUTUR = "P-R07-A12-KASTEN";

const rapport = { am: new Date().toISOString(), etapes: [] };

async function bildSur(nom, page) {
  try { await bild(nom, page); } catch (e) { rapport["bild_echec_" + nom] = String((e && e.message) || e); }
}

async function lireStorage(page) {
  return page.evaluate(async (nomCible, typCible) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
    const typById = new Map((v.dokumentTypen || []).map((t) => [t.id, t]));
    const dok = (v.maDokumente || []).find((d) => !d.deletedAt && ma && d.mitarbeiterId === ma.id
      && (typById.get(d.typId) || {}).name === typCible);
    return {
      maId: ma ? ma.id : null,
      dokId: dok ? dok.id : null,
      ablaufAm: dok ? dok.ablaufAm : null,
      pruefStatus: dok && dok.pruefung ? dok.pruefung.status : null,
    };
  }, CANDIDAT, TYP_CIBLE);
}

async function editerAblaufAm(page, nouvelleDate) {
  const ligneOk = await page.evaluate((nom) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")]
      .find((r) => (r.querySelector("td.b") || {}).innerText === "👤 " + nom
        || ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return false;
    tr.click();
    return true;
  }, CANDIDAT);
  if (!ligneOk) throw new Error("ligne UEBERSICHT introuvable pour " + CANDIDAT);
  await stabil(page, { minMs: 400 });

  const crayonOk = await page.evaluate((typCible) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => it.querySelector("button"));
    const item = items[0];
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "✎");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_CIBLE);
  if (!crayonOk) throw new Error("crayon d'edition introuvable pour " + TYP_CIBLE);
  await stabil(page, { minMs: 300 });

  const dateOk = await page.evaluate((val) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[1], val);
    dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    dates[1].dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, nouvelleDate);
  if (!dateOk) throw new Error("champ Ablaufdatum introuvable dans le formulaire d'edition");

  const saveOk = await klick("Speichern", { p: page });
  if (!saveOk) throw new Error("clic 'Speichern' a echoue");
  await stabil(page, { minMs: 400 });
  const formEncoreOuvert = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  if (formEncoreOuvert) throw new Error("le formulaire d'edition est reste ouvert apres Speichern");
}

async function lireWeekPicker(page) {
  return page.evaluate(() => {
    const boutons = [...document.querySelectorAll("button")].filter((b) => ["‹", "›"].includes((b.innerText || "").trim()));
    const suivant = boutons.find((b) => (b.innerText || "").trim() === "›");
    const precedent = boutons.find((b) => (b.innerText || "").trim() === "‹");
    const conteneur = suivant ? suivant.parentElement : null;
    const sel = conteneur ? conteneur.querySelector("select") : null;
    return {
      options_total: sel ? sel.options.length : null,
      index_actuel: sel ? sel.selectedIndex : null,
      option_actuelle_texte: sel ? (sel.options[sel.selectedIndex] || {}).textContent : null,
      bouton_suivant_present: !!suivant,
      bouton_suivant_disabled: suivant ? !!suivant.disabled : null,
      bouton_precedent_disabled: precedent ? !!precedent.disabled : null,
    };
  });
}

async function cliquerSemaineSuivante(page) {
  return page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "›" && !b.disabled);
    if (!btn) return false;
    btn.click();
    return true;
  });
}

async function cliquerSemainePrecedente(page) {
  return page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "‹" && !b.disabled);
    if (!btn) return false;
    btn.click();
    return true;
  });
}

async function lireDateKastenIso(page, nomBaustelle) {
  const range = await page.evaluate(() => (document.querySelector(".wm-range") || {}).innerText || null);
  const info = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    const col = cible ? cible.closest(".wm-col") : null;
    const n = col ? (col.querySelector(".wm-dh .wm-n") || {}).innerText : null;
    return n ? +n : null;
  }, nomBaustelle);
  if (!range || !info) return null;
  const dates = [...range.matchAll(/(\d{2})\.(\d{2})(?:\.(\d{4}))?/g)];
  if (dates.length < 2) return null;
  const [, startDayS, startMonthS] = dates[0];
  const [, , endMonthS, endYearS] = dates[1];
  const startDay = +startDayS, startMonth = +startMonthS, endMonth = +endMonthS, endYear = +endYearS;
  const month = info >= startDay ? startMonth : endMonth;
  const year = month > endMonth ? endYear - 1 : endYear;
  return `${year}-${String(month).padStart(2, "0")}-${String(info).padStart(2, "0")}`;
}

async function ouvrirKastenBaustelle(page, nomBaustelle) {
  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", nomBaustelle);
  if (!okSearch) throw new Error("champ de recherche Baustelle introuvable");
  await stabil(page, { minMs: 600 });
  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click();
    return true;
  }, nomBaustelle);
  if (!ouverte) return false;
  await stabil(page, { minMs: 400 });
  return true;
}

async function fermerRecherche(page) {
  await page.evaluate((placeholderBit) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, "");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, "Suchen — Baustelle");
  await stabil(page, { minMs: 300 });
}

/** Cree le Kasten dedie P-R07-A12-KASTEN dans la semaine COURANTE du
 *  WeekPicker s'il n'existe pas deja — via le slot vide « Baustelle
 *  hinzufugen » (onAddDay) puis le champ inline Baustellen-Name
 *  (k2-name, StabilesFeld). Fixture PERMANENTE : jamais supprimee. */
async function assurerKastenDedie(page) {
  const dejaLa = await page.evaluate((nom) =>
    [...document.querySelectorAll(".wm-card")].some((c) => (c.innerText || "").includes(nom)), KASTEN_FUTUR);
  if (dejaLa) return { cree: false, deja_present: true };

  const slotClique = await page.evaluate(() => {
    const slot = document.querySelector(".wm-slot");
    if (!slot) return false;
    slot.click();
    return true;
  });
  if (!slotClique) throw new Error("aucun slot 'Baustelle hinzufugen' trouve dans la semaine future");
  await stabil(page, { minMs: 500 });

  const nameOk = await page.evaluate((titel) => {
    const el = document.querySelector(".k2-name");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, titel);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
    return true;
  }, KASTEN_FUTUR);
  if (!nameOk) throw new Error("champ Baustellen-Name (.k2-name) introuvable apres creation du slot");
  await stabil(page, { minMs: 600 });

  const fermeOk = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".k2-close")].find((b) => b);
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (fermeOk) await stabil(page, { minMs: 400 });

  return { cree: true, deja_present: false };
}

async function tenterZuweisung(page) {
  const dejaLigne = await page.evaluate(() => !!document.querySelector('#k2-detail input[list="k2-manames"]'));
  let ligneAjoutee = false;
  if (!dejaLigne) {
    ligneAjoutee = await klick("+ Mitarbeiter", { p: page });
    await stabil(page, { minMs: 400 });
  }
  const nomOk = await page.evaluate((sel, w) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, w);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, '#k2-detail input[list="k2-manames"]', CANDIDAT);
  if (!nomOk) throw new Error("champ Gemeldet als (k2-manames) introuvable");
  await stabil(page, { minMs: 500 });
  const valeurRestee = await page.evaluate(() =>
    document.querySelector('#k2-detail input[list="k2-manames"]')?.value || null);
  const t = await text(page);
  const toastRefus = /kann nicht eingeplant werden/.test(t);
  return { ligne_ajoutee: ligneAjoutee, valeur_apres_saisie: valeurRestee,
    accepte: valeurRestee === CANDIDAT, toast_refus_vu: toastRefus,
    toast_extrait: toastRefus ? (t.match(/⛔[^\n]*kann nicht eingeplant werden[^\n]*/) || [null])[0] : null };
}

async function nettoyerLigne(page) {
  const supprime = await page.evaluate(() => {
    const row = document.querySelector('#k2-detail input[list="k2-manames"]')?.closest("tr");
    const bouton = row ? row.querySelector(".edp-del") : null;
    if (!bouton) return false;
    bouton.click();
    return true;
  });
  await stabil(page, { minMs: 400 });
  return supprime;
}

try {
  const page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  const okNavW = await klick("PLANUNG") && await klick("Wochenplan");
  if (!okNavW) throw new Error("navigation 'Wochenplan' a echoue");
  await stabil(page, { minMs: 400 });

  const dateAujourdhui = await lireDateKastenIso(page, BAUSTELLE_AUJOURDHUI);
  rapport.date_kasten_aujourdhui = dateAujourdhui;
  if (!dateAujourdhui) throw new Error(BAUSTELLE_AUJOURDHUI + " introuvable dans la semaine du jour — territoire tiers attendu absent");
  const wpAvant = await lireWeekPicker(page);
  rapport.week_picker_avant = wpAvant;
  if (!wpAvant.bouton_suivant_present || wpAvant.bouton_suivant_disabled)
    throw new Error("le WeekPicker ne permet plus d'avancer — infrastructure toujours insuffisante");

  const clique = await cliquerSemaineSuivante(page);
  if (!clique) throw new Error("clic '›' (semaine suivante) a echoue");
  await stabil(page, { minMs: 500 });
  const wpApres = await lireWeekPicker(page);
  rapport.week_picker_semaine_future = wpApres;

  const kastenEtat = await assurerKastenDedie(page);
  rapport.kasten_dedie = kastenEtat;
  await bildSur("r07-a12-kd-00-kasten-cree.jpeg", page);

  const dateFutureIso = await lireDateKastenIso(page, KASTEN_FUTUR);
  rapport.date_kasten_futur = dateFutureIso;
  if (!dateFutureIso || dateFutureIso === dateAujourdhui)
    throw new Error("date du Kasten dedie illisible ou identique a aujourd'hui — geste a rejouer");

  // -------- ETAT AVANT --------
  const avantStorage = await lireStorage(page);
  if (!avantStorage.maId) throw new Error(CANDIDAT + " introuvable dans app:stammdaten");
  if (avantStorage.ablaufAm !== ABLAUF_ORIGINAL)
    throw new Error("etat de depart inattendu : ablaufAm=" + avantStorage.ablaufAm + " (attendu " + ABLAUF_ORIGINAL + ")");
  rapport.avant_storage = avantStorage;
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  const jAuj = new Date(dateAujourdhui + "T00:00:00Z"), jFut = new Date(dateFutureIso + "T00:00:00Z");
  const jEcheance = new Date((jAuj.getTime() + jFut.getTime()) / 2);
  const ABLAUF_ENTRE_DEUX = jEcheance.toISOString().slice(0, 10);
  rapport.ablauf_entre_deux = ABLAUF_ENTRE_DEUX;
  if (!(ABLAUF_ENTRE_DEUX > dateAujourdhui && ABLAUF_ENTRE_DEUX < dateFutureIso))
    throw new Error("l'echeance calculee n'est pas strictement entre les deux Kasten : " + ABLAUF_ENTRE_DEUX);

  const okNavD = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  if (!okNavD) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await editerAblaufAm(page, ABLAUF_ENTRE_DEUX);
  await bildSur("r07-a12-kd-01-apres-edition.jpeg", page);
  const apresEdition = await lireStorage(page);
  rapport.apres_edition_storage = apresEdition;
  rapport.etapes.push({ pas: "edition_ablaufAm_entre_deux", ok: apresEdition.ablaufAm === ABLAUF_ENTRE_DEUX && apresEdition.pruefStatus === "geprueft" });

  // -------- KASTEN D'AUJOURD'HUI : document encore valable -> ACCEPTE attendu --------
  await klick("PLANUNG") && await klick("Wochenplan");
  await stabil(page, { minMs: 400 });
  const wpRetour = await lireWeekPicker(page);
  if ((wpRetour.index_actuel || 0) > (wpAvant.index_actuel || 0)) { await cliquerSemainePrecedente(page); await stabil(page, { minMs: 400 }); }
  const ouvert1 = await ouvrirKastenBaustelle(page, BAUSTELLE_AUJOURDHUI);
  if (!ouvert1) throw new Error("impossible d'ouvrir " + BAUSTELLE_AUJOURDHUI + " (semaine du jour)");
  const tentativeAujourdhui = await tenterZuweisung(page);
  rapport.tentative_kasten_aujourdhui = tentativeAujourdhui;
  await bildSur("r07-a12-kd-02-tentative-aujourdhui.jpeg", page);
  rapport.etapes.push({ pas: "zuweisung_kasten_aujourdhui_acceptee", ok: tentativeAujourdhui.accepte && !tentativeAujourdhui.toast_refus_vu });
  await nettoyerLigne(page);
  await fermerRecherche(page);

  // -------- KASTEN FUTUR DEDIE : document perime a CETTE date -> REFUS attendu --------
  await cliquerSemaineSuivante(page);
  await stabil(page, { minMs: 500 });
  const dateFutureReconfirmee = await lireDateKastenIso(page, KASTEN_FUTUR);
  rapport.date_future_reconfirmee = dateFutureReconfirmee;
  const ouvert2 = await ouvrirKastenBaustelle(page, KASTEN_FUTUR);
  if (!ouvert2) throw new Error("impossible d'ouvrir " + KASTEN_FUTUR + " (semaine future)");
  const tentativeFuture = await tenterZuweisung(page);
  rapport.tentative_kasten_futur = tentativeFuture;
  await bildSur("r07-a12-kd-03-tentative-futur.jpeg", page);
  rapport.etapes.push({ pas: "zuweisung_kasten_futur_refusee", ok: !tentativeFuture.accepte && tentativeFuture.toast_refus_vu
    && /abgelaufen/.test(tentativeFuture.toast_extrait || "") });
  await nettoyerLigne(page);
  await fermerRecherche(page);

  await cliquerSemainePrecedente(page);
  await stabil(page, { minMs: 400 });

  // -------- RESTAURATION --------
  await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  await editerAblaufAm(page, ABLAUF_ORIGINAL);
  const finalStorage = await lireStorage(page);
  rapport.final_storage = finalStorage;
  await bildSur("r07-a12-kd-04-restauration.jpeg", page);
  rapport.etapes.push({ pas: "restauration_ablaufAm", ok: finalStorage.ablaufAm === ABLAUF_ORIGINAL && finalStorage.pruefStatus === "geprueft" });

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A12-KASTEN-DEDIE.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
