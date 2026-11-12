// ============================================================
//  V10 · R07 — A5 (LES BORDS), volet TEST 39 (Schulungen) — jamais joue
//  jusqu'ici (K-0263/K-0265 : "TEST 39 A5 (bords Schulung, jamais joue)").
//
//  Deux bords :
//   1) BIS < VON a la saisie : rejet attendu par schulungFehler
//      (logic.js l.306, "Bis liegt vor Von") — verifie A L'ECRAN (toast
//      d'erreur, rien cree), pas seulement par le test unitaire deja vert.
//   2) LA GRUPPENSCHULUNG ("Mitarbeiter (leer = alle)", option UI
//      explicite en verwaltung/components/VerwaltungBereich.jsx)
//      VERROUILLE-T-ELLE LA PLANIFICATION DE QUICONQUE ?
//
//      02.09.2026 — CE BORD EST REPARE, L'EN-TETE LE DIT (K-1525..K-1542,
//      le propriétaire a retenu toutes les recommandations). L'ancienne mesure —
//      "schulungsSperren() ignore toute Schulung dont mitarbeiterId est
//      vide, une Gruppenschulung ne bloque PERSONNE" (defaut n°425,
//      K-0263/K-0265) — n'est plus l'etat du code. Relu cette nuit,
//      src/modules/verwaltung/logic.js : `export const ALLE = "*"`, puis
//      `const wer = s.mitarbeiterId || ALLE` et une clef `*|<jour>` ;
//      `inSchulung()` lit la clef nominative PUIS `*|<jour>`. La porte de
//      l'einsatzsteuerung pousse le motif SPERRE.SCHULUNG ("in Schulung",
//      logic.js), et l'ecran le rend en "⛔ <nom> kann nicht eingeplant
//      werden — in Schulung".
//
//      CE TICK N'EST DONC PLUS UNE CHASSE, C'EST UNE SENTINELLE : la
//      Zuweisung du CANDIDAT sur le Kasten de P-R08-BAUSTELLE, le jour
//      EXACT de la Gruppenschulung, doit etre REFUSEE. Si elle passe, la
//      reparation du 02.09 a regresse — verdict REGRESSION_N425.
//      (Meme discipline que K-0079/A2 : territoire d'un autre dossier,
//      jamais touche autrement, et rendu tel qu'il etait.)
//
//  03.09.2026 — DEFAUTS DE L'INSTRUMENT REPARES DANS CE FICHIER :
//   · le nettoyage (Schulung jetable + ligne de plan) vivait dans le seul
//     fil heureux : une panne au milieu laissait une Gruppenschulung
//     ouverte qui VERROUILLE desormais TOUT LE MONDE ce jour-la. Il se
//     rend maintenant TOUJOURS, dans le finally, et il est trace.
//   · la sonde ecrivait dans la PREMIERE ligne de personnel du Kasten
//     (querySelector) : sur un Kasten deja garni elle ecrasait le nom
//     d'un autre puis supprimait sa ligne. Elle ajoute desormais sa
//     PROPRE ligne, sur le BON JOUR, et n'ecrit que dans la derniere.
//   · Q25 (02.09) : "+ Mitarbeiter" ne pre-choisit plus ni nom ni
//     fonction (plus de "100 SI" herite) — la ligne naît vide et la carte
//     affiche "(offen)". Le temoin du sol le sait.
//   · les navigations dont le resultat etait jete (klick && klick sans
//     `if`) sont verifiees.
//
//  Usage : node scripts/v10/oeil/r07-a5-schulung-bords-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const BAUSTELLE = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-GERING36";
const THEMA_BISVON = "P-R07-A5-BISVONFEHLER";
const THEMA_GRUPPE = "P-R07-A5-GRUPPENSCHULUNG";

const rapport = { am: new Date().toISOString(), etapes: [] };

function setterEvent(page, el, val, evt) {
  return page.evaluate((sel, v, e) => {
    const node = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!node) return false;
    const proto = node.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(node, v);
    node.dispatchEvent(new Event(e, { bubbles: true }));
    return true;
  }, el, val, evt);
}

async function bildSur(nom, page) {
  try { await bild(nom, page); } catch (e) { rapport["bild_echec_" + nom] = String((e && e.message) || e); }
}

async function lireVerwaltung(page) {
  return page.evaluate(async () => {
    const rep = await window.storage.get("state:verwaltung", true);
    return rep && rep.value ? JSON.parse(rep.value) : {};
  });
}

function ouvrirFormSchulung(page) {
  return klick("＋ Schulung", { genau: true, p: page });
}

async function remplirThemaVonBis(page, thema, von, bis) {
  const inputs = await page.evaluate(() => [...document.querySelectorAll(".kf-item.blau input.inp")].length);
  if (!inputs) throw new Error("formulaire Schulung introuvable");
  const themaEl = await page.evaluateHandle(() => [...document.querySelectorAll(".kf-item.blau input.inp")][0]);
  await setterEvent(page, themaEl, thema, "input");
  const dates = await page.evaluate(() => [...document.querySelectorAll('.kf-item.blau input[type="date"]')].length);
  if (dates < 2) throw new Error("champs von/bis introuvables");
  const vonEl = await page.evaluateHandle(() => [...document.querySelectorAll('.kf-item.blau input[type="date"]')][0]);
  const bisEl = await page.evaluateHandle(() => [...document.querySelectorAll('.kf-item.blau input[type="date"]')][1]);
  await setterEvent(page, vonEl, von, "input");
  await setterEvent(page, bisEl, bis, "input");
}

function isoDansNJours(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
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
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de " + BAUSTELLE);
  await stabil(page, { minMs: 400 });
}

// La carte n'affiche pas de date complete : elle vit dans une colonne
// .wm-col dont l'en-tete (.wm-dh .wm-n) porte le jour du mois, et
// l'entete de semaine .wm-range ("Montag 24.08 – Sonntag 30.08.2026")
// porte le mois/annee des deux bords. A lire AVANT d'ouvrir le detail
// (la carte et sa colonne restent dans le DOM, le modal s'ajoute par
// dessus, mais on la lit tot pour rester simple).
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

// 03.09.2026 — CECITE DU TEMOIN, mesuree en relisant src/legacy/App.jsx :
// le detail d'un Kasten rend UNE table de personnel PAR JOUR actif, chacune
// suivie de SON bouton "+ Mitarbeiter" (addP(bi,d), l.4029). L'ancienne
// sonde cliquait le premier bouton venu : la ligne pouvait naître un autre
// jour que celui de la Gruppenschulung, la porte n'avait alors rien a
// refuser, et le rapport aurait crie "ACCEPTE (aucun verrou)" sur un fait
// qui n'existe pas. On vise desormais le jour par son nom, dans .k2-day >
// .k2-dayh > b.k2-dn (l.3437), calcule depuis la date lue a l'ecran.
const TAGE_DE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
function tagNameDe(iso) {
  const d = new Date(iso + "T12:00:00");
  return TAGE_DE[(d.getDay() + 6) % 7];
}

/** Compte les lignes "Gemeldet als" du bloc-jour vise. */
function lignesDuJour(page, tagName) {
  return page.evaluate((tn) => {
    const jour = [...document.querySelectorAll("#k2-detail .k2-day")]
      .find((j) => ((j.querySelector(".k2-dayh .k2-dn") || {}).innerText || "").trim() === tn);
    if (!jour) return -1;
    return jour.querySelectorAll('input[list="k2-manames"]').length;
  }, tagName);
}

async function tenterZuweisung(page, tagName) {
  // La sonde ajoute TOUJOURS sa propre ligne et n'ecrit que dans la
  // DERNIERE : elle n'ecrase jamais le travail d'un autre dossier.
  const avant = await lignesDuJour(page, tagName);
  if (avant < 0) throw new Error("bloc-jour '" + tagName + "' introuvable dans #k2-detail");
  const ligneAjoutee = await page.evaluate((tn) => {
    const jour = [...document.querySelectorAll("#k2-detail .k2-day")]
      .find((j) => ((j.querySelector(".k2-dayh .k2-dn") || {}).innerText || "").trim() === tn);
    const btn = jour && [...jour.querySelectorAll("button.btn-addp")]
      .find((b) => (b.innerText || "").trim().startsWith("+") && (b.innerText || "").includes("Mitarbeiter"));
    if (!btn) return false;
    btn.click();
    return true;
  }, tagName);
  if (!ligneAjoutee) throw new Error("bouton '+ Mitarbeiter' du jour " + tagName + " introuvable");
  await stabil(page, { minMs: 400 });
  const apres = await lignesDuJour(page, tagName);
  if (apres !== avant + 1)
    throw new Error("'+ Mitarbeiter' n'a pas ajoute exactement une ligne le " + tagName + " (" + avant + " -> " + apres + ")");
  const nomOk = await page.evaluate((tn, nom) => {
    const jour = [...document.querySelectorAll("#k2-detail .k2-day")]
      .find((j) => ((j.querySelector(".k2-dayh .k2-dn") || {}).innerText || "").trim() === tn);
    const champs = jour ? [...jour.querySelectorAll('input[list="k2-manames"]')] : [];
    const inp = champs[champs.length - 1];
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, tagName, CANDIDAT);
  if (!nomOk) throw new Error("champ Gemeldet als (k2-manames) introuvable dans la ligne neuve");
  await stabil(page, { minMs: 500 });
  const valeurRestee = await page.evaluate((tn) => {
    const jour = [...document.querySelectorAll("#k2-detail .k2-day")]
      .find((j) => ((j.querySelector(".k2-dayh .k2-dn") || {}).innerText || "").trim() === tn);
    const champs = jour ? [...jour.querySelectorAll('input[list="k2-manames"]')] : [];
    const inp = champs[champs.length - 1];
    return inp ? inp.value || null : null;
  }, tagName);
  const t = await text(page);
  const toastRefus = /kann nicht eingeplant werden/.test(t);
  return { jour_vise: tagName, lignes_avant: avant, lignes_apres: apres,
    valeur_apres_saisie: valeurRestee,
    accepte: valeurRestee === CANDIDAT, toast_refus_vu: toastRefus,
    motif_schulung_vu: /in Schulung/.test(t),
    toast_extrait: toastRefus ? (t.match(/⛔[^\n]*kann nicht eingeplant werden[^\n]*/) || [null])[0] : null };
}

/** Retire la DERNIERE ligne du jour vise — celle que cette sonde a ajoutee. */
async function nettoyerLigne(page, tagName) {
  const supprime = await page.evaluate((tn) => {
    const jour = [...document.querySelectorAll("#k2-detail .k2-day")]
      .find((j) => ((j.querySelector(".k2-dayh .k2-dn") || {}).innerText || "").trim() === tn);
    const champs = jour ? [...jour.querySelectorAll('input[list="k2-manames"]')] : [];
    const row = champs.length ? champs[champs.length - 1].closest("tr") : null;
    const bouton = row ? row.querySelector(".edp-del") : null;
    if (!bouton) return false;
    bouton.click();
    return true;
  }, tagName);
  await stabil(page, { minMs: 400 });
  return supprime;
}

function supprimerSchulungParThema(page, thema) {
  return page.evaluate((t) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(t));
    if (!tr) return false;
    const btn = [...tr.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, thema);
}

function confirmerModal(page, motTexte) {
  return page.evaluate((mot) => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return false;
    const btn = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes(mot));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  }, motTexte);
}

// 03.09.2026 — ce que la sonde POSE vit ici, hors du fil heureux : le
// finally doit pouvoir le retirer meme si le tick meurt au milieu.
let page = null;
let gruppePosee = false;
let jourLignePosee = null;

try {
  page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  // ============================================================
  //  BORD 1 — BIS < VON EST REJETE A L'ECRAN
  // ============================================================
  const okNavSch = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Schulungen", { p: page });
  if (!okNavSch) throw new Error("navigation 'Schulungen' a echoue");
  await stabil(page, { minMs: 400 });

  const avantVw = await lireVerwaltung(page);
  if ((avantVw.schulungen || []).some((s) => s.thema === THEMA_BISVON || s.thema === THEMA_GRUPPE))
    throw new Error("un theme jetable de cette sonde existe deja — sonde non jetable");

  if (!await ouvrirFormSchulung(page)) throw new Error("clic '+ Schulung' a echoue");
  await stabil(page, { minMs: 300 });
  const von1 = isoDansNJours(20), bis1 = isoDansNJours(15); // bis AVANT von
  await remplirThemaVonBis(page, THEMA_BISVON, von1, bis1);
  await bildSur("r07-a5-01-bisvon-formulaire.jpeg", page);
  if (!await klick("Speichern", { genau: true, p: page })) throw new Error("clic 'Speichern' a echoue");
  await stabil(page, { minMs: 500 });

  const t1 = await text(page);
  const vwApresBisVon = await lireVerwaltung(page);
  const bisVonCree = (vwApresBisVon.schulungen || []).some((s) => s.thema === THEMA_BISVON);
  const formEncoreOuvert = await page.evaluate(() => [...document.querySelectorAll(".kf-item.blau input.inp")].length > 0);
  await bildSur("r07-a5-02-bisvon-resultat.jpeg", page);
  rapport.bord_bisvon = {
    rejete_toast: /Bis liegt vor Von/.test(t1),
    cree_en_storage: bisVonCree,
    formulaire_reste_ouvert: formEncoreOuvert,
  };
  rapport.etapes.push({ pas: "bord_bis_avant_von_rejete", ok: !bisVonCree && (/Bis liegt vor Von/.test(t1) || formEncoreOuvert) });

  // fermer/annuler proprement le formulaire s'il est reste ouvert
  if (formEncoreOuvert) { await klick("Abbrechen", { p: page }); await stabil(page, { minMs: 300 }); }

  // ============================================================
  //  BORD 2 — LA GRUPPENSCHULUNG ("alle") VERROUILLE-T-ELLE QUELQU'UN ?
  // ============================================================
  const okNav2 = await klick("PLANUNG") && await klick("Wochenplan");
  if (!okNav2) throw new Error("navigation 'Wochenplan' a echoue");
  const okSearchDate = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", BAUSTELLE);
  if (!okSearchDate) throw new Error("champ de recherche Baustelle introuvable (lecture date)");
  await stabil(page, { minMs: 600 });
  const dateKastenIso = await lireDateKastenIso(page, BAUSTELLE);
  if (!dateKastenIso) throw new Error("date du Kasten Baustelle illisible (wm-range/wm-n)");
  rapport.date_kasten_baustelle = { iso: dateKastenIso };

  await ouvrirKastenBaustelle(page);
  // Q25 (02.09) : une ligne neuve n'herite plus ni du nom ni de la fonction
  // — la carte gagne alors "(offen)" et un "—". Le temoin du sol lit donc la
  // carte ENTIERE (plus de tranche a 200 signes qui coupait avant le fait).
  const solAvant = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    return carte ? carte.innerText : null;
  }, BAUSTELLE);
  rapport.sol_baustelle_avant = solAvant;

  if (!(await klick("PERSONAL & KOSTEN", { p: page })) || !(await klick("Schulungen", { p: page })))
    throw new Error("retour a 'Schulungen' a echoue (volet Gruppenschulung)");
  await stabil(page, { minMs: 400 });
  if (!await ouvrirFormSchulung(page)) throw new Error("clic '+ Schulung' a echoue (volet Gruppenschulung)");
  await stabil(page, { minMs: 300 });
  // Mitarbeiter reste sur "— alle / Gruppenschulung —" (valeur "" par defaut) : ne pas toucher au select.
  await remplirThemaVonBis(page, THEMA_GRUPPE, dateKastenIso, dateKastenIso);
  const maSelValeur = await page.evaluate(() => {
    const sel = [...document.querySelectorAll(".kf-item.blau select")].find((s) => [...s.options].some((o) => o.value === ""));
    return sel ? sel.value : "INTROUVABLE";
  });
  rapport.gruppenschulung_mitarbeiter_select = maSelValeur;
  await bildSur("r07-a5-03-gruppenschulung-formulaire.jpeg", page);
  if (!await klick("Speichern", { genau: true, p: page })) throw new Error("clic 'Speichern' (Gruppenschulung) a echoue");
  await stabil(page, { minMs: 500 });

  const vwApresGruppe = await lireVerwaltung(page);
  const gruppe = (vwApresGruppe.schulungen || []).find((s) => s.thema === THEMA_GRUPPE);
  gruppePosee = !!gruppe;
  await bildSur("r07-a5-04-gruppenschulung-creee.jpeg", page);
  rapport.gruppenschulung_creation = gruppe
    ? { mitarbeiterId: gruppe.mitarbeiterId, von: gruppe.von || gruppe.datum, bis: gruppe.bis || gruppe.bisDatum }
    : null;
  rapport.etapes.push({ pas: "gruppenschulung_creee_sans_mitarbeiterId", ok: !!gruppe && !gruppe.mitarbeiterId });

  // Tenter la Zuweisung du CANDIDAT sur le Kasten, exactement le jour de la Gruppenschulung.
  if (!(await klick("PLANUNG")) || !(await klick("Wochenplan")))
    throw new Error("retour au 'Wochenplan' a echoue (tentative de Zuweisung)");
  await ouvrirKastenBaustelle(page);
  const jourCible = tagNameDe(dateKastenIso);
  const tentative = await tenterZuweisung(page, jourCible);
  jourLignePosee = jourCible;
  rapport.tentative_zuweisung_pendant_gruppenschulung = tentative;
  await bildSur("r07-a5-05-zuweisung-pendant-gruppenschulung.jpeg", page);
  // 02.09 (n°425 repare) : le REFUS est desormais la loi, plus une esperance.
  // "alle" veut dire tout le monde — schulungsSperren() pose la clef `*|jour`
  // et inSchulung() la lit apres la clef nominative. Une acceptation ici est
  // une REGRESSION de la reparation, pas un defaut neuf.
  rapport.etapes.push({
    pas: "zuweisung_pendant_gruppenschulung",
    attendu: "refus (in Schulung) — n°425 repare le 02.09, Gruppenschulung = tout le monde",
    constate: tentative.accepte ? "ACCEPTE (aucun verrou) — REGRESSION n°425" : "refuse",
    ok: !tentative.accepte,
  });

  // Nettoyage : retirer la ligne (qu'elle ait ete acceptee ou refusee-vide), verifier sol identique.
  const ligneRetiree = await nettoyerLigne(page, jourCible);
  if (!ligneRetiree) throw new Error("la ligne de plan posee le " + jourCible + " n'a pas pu etre retiree");
  jourLignePosee = null;
  const solApresNettoyage = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    return carte ? carte.innerText : null;
  }, BAUSTELLE);
  rapport.sol_baustelle_apres_nettoyage = solApresNettoyage;
  rapport.sol_identique = solApresNettoyage === solAvant;

  // Supprimer la Gruppenschulung.
  if (!(await klick("PERSONAL & KOSTEN", { p: page })) || !(await klick("Schulungen", { p: page })))
    throw new Error("retour a 'Schulungen' a echoue (suppression de la Gruppenschulung)");
  await stabil(page, { minMs: 400 });
  if (!await supprimerSchulungParThema(page, THEMA_GRUPPE)) throw new Error("bouton loeschen (Gruppenschulung) introuvable");
  await stabil(page, { minMs: 300 });
  if (!await confirmerModal(page, "entfernen") && !await confirmerModal(page, "löschen") && !await confirmerModal(page, "OK"))
    throw new Error("confirmation de suppression (Gruppenschulung) impossible");
  await stabil(page, { minMs: 400 });
  gruppePosee = false;

  const vwFinal = await lireVerwaltung(page);
  await bildSur("r07-a5-06-nettoyage-final.jpeg", page);
  rapport.contre_epreuve_finale = {
    bisvon_absente: !(vwFinal.schulungen || []).some((s) => s.thema === THEMA_BISVON),
    gruppe_absente: !(vwFinal.schulungen || []).some((s) => s.thema === THEMA_GRUPPE),
    sol_baustelle_identique: rapport.sol_identique,
  };
  rapport.etapes.push({ pas: "contre_epreuve_finale", ok: Object.values(rapport.contre_epreuve_finale).every(Boolean) });

  const toutesEtapesTechniquesOk = rapport.etapes.filter((e) => e.pas !== "zuweisung_pendant_gruppenschulung").every((e) => e.ok);
  rapport.verdict = !toutesEtapesTechniquesOk ? "A_EXAMINER"
    : rapport.tentative_zuweisung_pendant_gruppenschulung.accepte ? "REGRESSION_N425"
      : rapport.sol_identique ? "VERT" : "A_EXAMINER";
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.verdict = "A_EXAMINER";
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE SOL SE REND TOUJOURS. Une Gruppenschulung laissee
  // ouverte verrouille DESORMAIS tout le monde ce jour-la (n°425 repare le
  // 02.09) : l'oublier ne serait plus une trace, ce serait une panne de
  // planification pour l'equipe entiere. Meme chose pour la ligne de plan
  // posee dans le Kasten d'un autre dossier.
  if (page && (jourLignePosee || gruppePosee)) {
    rapport.nettoyage_de_secours = {};
    if (jourLignePosee) {
      try {
        const ok = await nettoyerLigne(page, jourLignePosee);
        rapport.nettoyage_de_secours.ligne_plan = ok ? "retiree" : "ECHEC — bouton × introuvable";
      } catch (e2) { rapport.nettoyage_de_secours.ligne_plan = "ECHEC — " + String((e2 && e2.message) || e2); }
    }
    if (gruppePosee) {
      try {
        if (!(await klick("PERSONAL & KOSTEN", { p: page })) || !(await klick("Schulungen", { p: page })))
          throw new Error("navigation 'Schulungen' impossible");
        await stabil(page, { minMs: 400 });
        if (!await supprimerSchulungParThema(page, THEMA_GRUPPE)) throw new Error("bouton loeschen introuvable");
        await stabil(page, { minMs: 300 });
        if (!await confirmerModal(page, "entfernen") && !await confirmerModal(page, "löschen") && !await confirmerModal(page, "OK"))
          throw new Error("confirmation impossible");
        await stabil(page, { minMs: 400 });
        const reste = await lireVerwaltung(page);
        rapport.nettoyage_de_secours.gruppenschulung =
          (reste.schulungen || []).some((s) => s.thema === THEMA_GRUPPE) ? "ECHEC — encore au dossier" : "supprimee";
      } catch (e2) { rapport.nettoyage_de_secours.gruppenschulung = "ECHEC — " + String((e2 && e2.message) || e2); }
    }
  }
  rapport.erreurs_console = fehler.slice();
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A5-SCHULUNG-BORDS.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  console.log(JSON.stringify(rapport, null, 2));
  await schliessen();
}
