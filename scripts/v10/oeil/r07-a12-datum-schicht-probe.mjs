// ============================================================
//  V10 · R07 — A12 (LE TEMPS), jamais joue jusqu'ici (KAMPAGNE-STAND,
//  vingtieme main : "reste A7/A8/A10/A11/A12/A14 a echantillonner").
//
//  L'ENTREE 165 AFFIRME : "elle juge les documents a la DATE DE LA
//  SCHICHT, pas a aujourd'hui". Lecture de code prealable (comme la
//  doctrine l'exige avant tout banc, cf r07-a5-schulung-bords-probe.mjs) :
//  src/modules/einsatzsteuerung/logic.js l.389 appelle
//  `maPlanbar(docs, k.dokumentTypen, fn, datum || new Date(), k.stammdaten)`
//  — le troisieme argument de `maPlanbar` (verwaltung/logic.js l.129, nomme
//  `now`) recoit `datum`, le champ de la Schicht, PAS `new Date()`. La
//  confirmation par LECTURE DE CODE n'est jamais un verdict (doctrine
//  "un banc n'est pas un navigateur") : ce script la PROUVE A L'ECRAN, en
//  deux ecritures reelles sur DEUX Kasten dates differemment.
//
//  METHODE : sur P-R01-TZ80-OHNE-Z (fixture permanente R01, deja reutilisee
//  sans consequence par K-0097/A2), le document Arbeitserlaubnis est edite
//  vers une echeance qui est VALABLE AUJOURD'HUI mais SERA PERIMEE a la
//  date d'un Kasten futur (si un tel Kasten existe deja, WeekPicker '›').
//  Deux tentatives de Zuweisung sur P-R08-BAUSTELLE (territoire d'un autre
//  dossier, jamais touche autrement, meme discipline que K-0079/K-0097) :
//    - Kasten d'AUJOURD'HUI (schicht.datum = aujourd'hui, doc encore valable
//      a cette date) -> ACCEPTE attendu ;
//    - Kasten FUTUR (schicht.datum posterieur a l'echeance) -> REFUSE
//      attendu, PRECISEMENT PARCE QUE le jugement porte sur schicht.datum,
//      pas sur "aujourd'hui" (ou le document est encore valable).
//  Si aucun Kasten futur n'existe deja dans l'app (WeekPicker a une seule
//  semaine, ou aucune carte P-R08-BAUSTELLE dans la semaine suivante), la
//  sonde s'arrete PROPREMENT sur ce constat (pas un defaut : contrainte
//  d'infrastructure de test, notee pour un prochain tick) sans avoir rien
//  ecrit. Restauration systematique de l'ablaufAm d'origine et nettoyage
//  des lignes de Zuweisung a chaque etape.
//
//  Usage : node scripts/v10/oeil/r07-a12-datum-schicht-probe.mjs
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
const BAUSTELLE = "P-R08-BAUSTELLE";

const rapport = { am: new Date().toISOString(), etapes: [] };

function setzeInput(page, selector, wert) {
  return page.evaluate((sel, w) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, w);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, selector, wert);
}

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

async function ouvrirKastenBaustelle(page) {
  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", BAUSTELLE);
  if (!okSearch) throw new Error("champ de recherche Baustelle introuvable");
  await stabil(page, { minMs: 600 });
  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click();
    return true;
  }, BAUSTELLE);
  if (!ouverte) return false;
  await stabil(page, { minMs: 400 });
  return true;
}

async function tenterZuweisung(page) {
  const dejaLigne = await page.evaluate(() => !!document.querySelector('#k2-detail input[list="k2-manames"]'));
  let ligneAjoutee = false;
  if (!dejaLigne) {
    ligneAjoutee = await klick("+ Mitarbeiter", { p: page });
    await stabil(page, { minMs: 400 });
  }
  const nomOk = await setzeInput(page, '#k2-detail input[list="k2-manames"]', CANDIDAT);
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

  const dateAujourdhui = await lireDateKastenIso(page, BAUSTELLE);
  rapport.date_kasten_aujourdhui = dateAujourdhui;
  const wp = await lireWeekPicker(page);
  rapport.week_picker_avant = wp;

  let dateFutureIso = null;
  if (wp.bouton_suivant_present && !wp.bouton_suivant_disabled) {
    const clique = await cliquerSemaineSuivante(page);
    await stabil(page, { minMs: 500 });
    if (clique) {
      dateFutureIso = await lireDateKastenIso(page, BAUSTELLE);
      rapport.date_kasten_semaine_suivante = dateFutureIso;
    }
    // revenir a la semaine du jour dans tous les cas, avant de decider la suite
    const wpApres = await lireWeekPicker(page);
    if ((wpApres.index_actuel || 0) > (wp.index_actuel || 0)) {
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "‹" && !x.disabled); if (b) b.click(); });
      await stabil(page, { minMs: 400 });
    }
  }

  if (!dateFutureIso || dateFutureIso === dateAujourdhui) {
    rapport.infrastructure_insuffisante = true;
    rapport.raison = "aucun Kasten " + BAUSTELLE + " date differemment d'aujourd'hui n'est deja present dans l'app (WeekPicker "
      + JSON.stringify(wp) + ", date_semaine_suivante=" + dateFutureIso + ") — le volet 'schicht futur' de A12 demande "
      + "un semis Woche/Kasten dedie, hors de portee de cette main (aucune ecriture faite).";
    rapport.verdict = "RESTE_OUVERT";
    rapport.erreurs_console = fehler.slice();
    console.log(JSON.stringify(rapport, null, 2));
  } else {
    // -------- ETAT AVANT --------
    const avantStorage = await lireStorage(page);
    if (!avantStorage.maId) throw new Error(CANDIDAT + " introuvable dans app:stammdaten");
    if (avantStorage.ablaufAm !== ABLAUF_ORIGINAL)
      throw new Error("etat de depart inattendu : ablaufAm=" + avantStorage.ablaufAm + " (attendu " + ABLAUF_ORIGINAL + ")");
    rapport.avant_storage = avantStorage;
    rapport.etapes.push({ pas: "etat_avant", ok: true });

    // Echeance : APRES aujourd'hui (valable aujourd'hui), AVANT la date future (perimee a cette date-la).
    const jAuj = new Date(dateAujourdhui + "T00:00:00Z"), jFut = new Date(dateFutureIso + "T00:00:00Z");
    const jEcheance = new Date((jAuj.getTime() + jFut.getTime()) / 2);
    const ABLAUF_ENTRE_DEUX = jEcheance.toISOString().slice(0, 10);
    rapport.ablauf_entre_deux = ABLAUF_ENTRE_DEUX;
    if (!(ABLAUF_ENTRE_DEUX > dateAujourdhui && ABLAUF_ENTRE_DEUX < dateFutureIso))
      throw new Error("l'echeance calculee n'est pas strictement entre les deux Kasten : " + ABLAUF_ENTRE_DEUX);

    const okNavD = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
    if (!okNavD) throw new Error("navigation 'Dokumente & Scheine' a echoue");
    await editerAblaufAm(page, ABLAUF_ENTRE_DEUX);
    await bildSur("r07-a12-01-apres-edition.jpeg", page);
    const apresEdition = await lireStorage(page);
    rapport.apres_edition_storage = apresEdition;
    rapport.etapes.push({ pas: "edition_ablaufAm_entre_deux", ok: apresEdition.ablaufAm === ABLAUF_ENTRE_DEUX && apresEdition.pruefStatus === "geprueft" });

    // -------- KASTEN D'AUJOURD'HUI : document encore valable -> ACCEPTE attendu --------
    await klick("PLANUNG") && await klick("Wochenplan");
    const ouvert1 = await ouvrirKastenBaustelle(page);
    if (!ouvert1) throw new Error("impossible d'ouvrir " + BAUSTELLE + " (semaine du jour)");
    const solAvant1 = await page.evaluate((nom) => {
      const c = [...document.querySelectorAll(".wm-card")].find((x) => (x.innerText || "").includes(nom));
      return c ? c.innerText.slice(0, 200) : null;
    }, BAUSTELLE);
    const tentativeAujourdhui = await tenterZuweisung(page);
    rapport.tentative_kasten_aujourdhui = tentativeAujourdhui;
    await bildSur("r07-a12-02-tentative-aujourdhui.jpeg", page);
    rapport.etapes.push({ pas: "zuweisung_kasten_aujourdhui_acceptee", ok: tentativeAujourdhui.accepte && !tentativeAujourdhui.toast_refus_vu });
    await nettoyerLigne(page);
    const solApres1 = await page.evaluate((nom) => {
      const c = [...document.querySelectorAll(".wm-card")].find((x) => (x.innerText || "").includes(nom));
      return c ? c.innerText.slice(0, 200) : null;
    }, BAUSTELLE);
    rapport.sol_identique_apres_kasten_aujourdhui = solApres1 === solAvant1;

    // -------- KASTEN FUTUR : document perime a CETTE date -> REFUS attendu --------
    const wpAvant2 = await lireWeekPicker(page);
    await cliquerSemaineSuivante(page);
    await stabil(page, { minMs: 500 });
    const dateFutureReconfirmee = await lireDateKastenIso(page, BAUSTELLE);
    rapport.date_future_reconfirmee = dateFutureReconfirmee;
    const ouvert2 = await ouvrirKastenBaustelle(page);
    if (!ouvert2) throw new Error("impossible d'ouvrir " + BAUSTELLE + " (semaine future)");
    const tentativeFuture = await tenterZuweisung(page);
    rapport.tentative_kasten_futur = tentativeFuture;
    await bildSur("r07-a12-03-tentative-futur.jpeg", page);
    rapport.etapes.push({ pas: "zuweisung_kasten_futur_refusee", ok: !tentativeFuture.accepte && tentativeFuture.toast_refus_vu
      && /abgelaufen/.test(tentativeFuture.toast_extrait || "") });
    await nettoyerLigne(page);

    // revenir a la semaine du jour
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "‹" && !x.disabled); if (b) b.click(); });
    await stabil(page, { minMs: 400 });

    // -------- RESTAURATION --------
    await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
    await editerAblaufAm(page, ABLAUF_ORIGINAL);
    const finalStorage = await lireStorage(page);
    rapport.final_storage = finalStorage;
    await bildSur("r07-a12-04-restauration.jpeg", page);
    rapport.etapes.push({ pas: "restauration_ablaufAm", ok: finalStorage.ablaufAm === ABLAUF_ORIGINAL && finalStorage.pruefStatus === "geprueft" });

    rapport.verdict = rapport.etapes.every((e) => e.ok) && rapport.sol_identique_apres_kasten_aujourdhui ? "VERT" : "A_EXAMINER";
    rapport.erreurs_console = fehler.slice();
    console.log(JSON.stringify(rapport, null, 2));
  }
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A12-DATUM-SCHICHT.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
