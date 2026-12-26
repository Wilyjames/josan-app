// ============================================================
//  SMART CH7 · 12.11.2026 — LES ÉTAPES DES KETTEN DEVIENNENT DES TÂCHES DU
//  KOMPASS (docs/PLAN-SMART-1112.md, CH7 ; concept V5 §3 ligne 6 : « chaque
//  étape d'une Kette nourrit le Kompass de son responsable »).
//
//  CE FICHIER EST PUR : aucune I/O, aucun React, aucune horloge. Il lit une
//  chaîne (l'enregistrement de `state:ketten`, tel que `kettenRepository.liste`
//  le rend) et sa définition, et il dit QUI la chaîne attend maintenant.
//
//  L'ÉTAPE EN COURS. Les étapes se lisent dans l'ordre de leur numéro. La
//  première étape qui n'est pas « faite » est l'étape en cours. Une étape est
//  « faite » quand elle est `erledigt` ET que sa condition annoncée
//  (`bedingungCode`) est observée vraie — la même lecture que
//  `dossierAbschluss` (kette.js) : le oui seul ne ferme rien.
//
//  QUI ELLE ATTEND.
//   · étape pas encore `erledigt` → le profil qui a ouvert la chaîne : c'est
//     lui qui dit oui (art `freigabe`) ;
//   · étape `erledigt` dont la condition n'est pas observée → le porteur de
//     l'étape (`traeger`), à défaut celui qui a ouvert (art `antwort`).
//  Une condition NON LUE (ni `beobachtet`, ni tâche lisible) n'est pas une
//  condition remplie : l'étape reste en cours et le dit (`ungelesen: true`).
//
//  UN SEUL FAIT PAR CHAÎNE, À UN SEUL PROFIL. Le fait porte `fuer` (la liste
//  des profils qui le reçoivent) : la file ne le montre qu'à eux.
// ============================================================
import { ABWESENHEIT_KETTE } from "./abwesenheit.js";
import { BAUSTELLENENDE_KETTE } from "./baustellenende.js";
import { NEUER_AUFTRAG_KETTE } from "./neuerAuftrag.js";
import { AUFNAHME_KETTE } from "./aufnahme.js";
import { AUDIT_PROBE_KETTE } from "./auditProbe.js";
import { schrittStand, schrittZaehlt, ausfuehrungsSchluessel } from "./kette.js";

const txt = (v) => String(v == null ? "" : v).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

/** Les définitions connues, par code — les MÊMES objets que
 *  `KETTEN_DEFINITIONEN` (repository.js), importés sans la couche I/O. */
export const KETTE_KOMPASS_DEFINITIONEN = Object.freeze(Object.fromEntries([
  ...[ABWESENHEIT_KETTE, BAUSTELLENENDE_KETTE, NEUER_AUFTRAG_KETTE, AUFNAHME_KETTE, AUDIT_PROBE_KETTE]
    .map((d) => [d.code, d]), ...Object.entries(ERNEUERUNG_KETTEN),   // SMART CH8 : les chaînes d'échéance aussi
]));

/** Les deux sortes d'attente. */
export const WARTE_ART = Object.freeze({ FREIGABE: "freigabe", ANTWORT: "antwort" });

/** Les tâches qu'une étape a posées (même lecture que `aufgabenDesSchritts`). */
function aufgabenIds(kette, st) {
  const ids = st && st.ergebnis && Array.isArray(st.ergebnis.aufgaben) ? st.ergebnis.aufgaben.filter(Boolean) : [];
  return ids.length ? ids : [ausfuehrungsSchluessel(kette && kette.id, st && st.code)];
}

/** La condition annoncée de l'étape : `true`, `false`, ou `null` (non lue). */
function bedingungGelesen(kette, d, st, { beobachtet, todos }) {
  if (beobachtet && Object.prototype.hasOwnProperty.call(beobachtet, d.bedingungCode)) {
    const w = beobachtet[d.bedingungCode];
    return w === true ? true : (w === false ? false : null);
  }
  if (d.zugewiesen && Array.isArray(todos)) {
    return aufgabenIds(kette, st).every((aid) => {
      const t = todos.find((x) => x && x.id === aid) || null;
      return !!t && (t.status === "erledigt" || t.status === "geprueft");
    });
  }
  return null;
}

/** L'heure d'une étape : son exécution, sinon son oui. */
const schrittZeit = (st) => (st && (txt(st.am) || (st.freigabe && txt(st.freigabe.am)))) || "";

/**
 *  QUI CETTE CHAÎNE ATTEND MAINTENANT.
 *  @param def     la définition (`ketteDefinition`)
 *  @param kette   l'enregistrement du magasin
 *  @param opt     { beobachtet: {code → bool|null}, todos: Array|null }
 *  @returns `null` quand la chaîne n'attend personne (finie, interrompue, ou
 *           sans définition), sinon
 *           `{ schritt, nr, art, wer, seit, ungelesen }`.
 */
export function ketteWartetAuf(def, kette, opt = {}) {
  if (!def || !kette || kette.abgebrochen) return null;
  const o = opt && typeof opt === "object" ? opt : {};
  const eroeffner = txt(kette.eroeffnetRolle) || null;
  const schritte = [...liste(def.schritte)].sort((a, b) => (a.nr || 0) - (b.nr || 0));
  let vorher = txt(kette.eroeffnetAm) || null;
  for (const d of schritte) {
    if (!schrittZaehlt(kette, d.code)) continue;   // une étape née après ce dossier
    const st = schrittStand(kette, d.code);
    if (!st || st.stand !== "erledigt") {
      return { schritt: d.code, nr: d.nr, art: WARTE_ART.FREIGABE, wer: eroeffner, seit: vorher, ungelesen: false };
    }
    if (d.bedingungCode) {
      const w = bedingungGelesen(kette, d, st, o);
      if (w !== true) {
        return {
          schritt: d.code, nr: d.nr, art: WARTE_ART.ANTWORT,
          wer: txt(d.traeger) || eroeffner, seit: schrittZeit(st) || vorher, ungelesen: w === null,
        };
      }
    }
    vorher = schrittZeit(st) || vorher;
  }
  return null;
}

/** Le nom de l'objet d'une chaîne, tel que le contexte le porte. */
function ketteName(k) {
  const x = (k && k.kontext) || {};
  return txt(x.baustelle) || txt(x.name) || txt(x.anr) || txt(x.akte) || "";
}

/**
 *  LA SOURCE DE LA FILE : un objet par chaîne ouverte qui attend quelqu'un.
 *  `null` reste `null` (le magasin s'est tu) ; `undefined` reste `undefined`.
 *  @param ketten  les chaînes (`kettenRepository.liste`, ou les ouvertes)
 *  @param opt     { definitionen, todos, beobachtet: {ketteId → {…}} }
 */
export function kettenSchritteWartend(ketten, opt = {}) {
  if (ketten === undefined || ketten === null) return ketten;
  if (!Array.isArray(ketten)) return null;
  const o = opt && typeof opt === "object" ? opt : {};
  const defs = o.definitionen || KETTE_KOMPASS_DEFINITIONEN;
  const out = [];
  for (const k of ketten) {
    if (!k || !txt(k.id)) continue;
    const def = defs[txt(k.kette)] || null;
    const beob = o.beobachtet && o.beobachtet[k.id] ? o.beobachtet[k.id] : k.beobachtet || null;   // 24.12 : ce que la porte a lu (listeMitBedingungen)
    if (ketteKlarAn()) { for (const y of ketteAttenten(k.definition || def, k, { beobachtet: beob, aufgaben: k.aufgabenStand || null })) out.push(klareZeile(k, y)); continue; } const w = ketteWartetAuf(def, k, { beobachtet: beob, todos: o.todos });
    if (!w) continue;
    out.push({
      id: `${txt(k.id)}#${w.schritt}`,
      name: ketteName(k) || txt(k.id),
      baustelle: txt(k.kontext && k.kontext.baustelle),
      person: txt(k.kontext && k.kontext.abwesender),
      zeit: w.seit || "",
      stand: w.art,
      fuer: w.wer ? [w.wer] : [],
      kette: txt(k.kette),
      ketteId: txt(k.id),
      schritt: w.schritt,
      nr: w.nr,
      ungelesen: w.ungelesen,
    });
  }
  return out;
}

/** 24.12.2026 — LES FAITS CERTAINS. Une condition que personne n'a lue n'est pas une réponse qui manque : « Kette wartet auf deine Antwort »
 *  s'affichait chez Unterkunft, Teamleiter ou Einsatzleitung alors que leur Aufgabe était finie. La file et la Lage ne disent que ce qui est lu. */
export function kettenSchritteGewiss(ketten, opt = {}) {
  const w = kettenSchritteWartend(ketten, opt);
  return Array.isArray(w) ? w.filter((x) => !x.ungelesen) : w;
}

/**
 *  LA VUE « KETTEN » DE LA LAGE : ce qui court, ce qui attend CE profil, depuis
 *  quand. Trois états : `gelesen: false` quand la source n'a pas répondu.
 */
export function kettenLage(profil, ketten, opt = {}) {
  const p = txt(profil);
  const w = kettenSchritteGewiss(ketten, opt);   // 24.12 : « wartet auf dich » seulement si c'est lu
  if (!Array.isArray(w)) return { gelesen: false, laeuft: null, wartetAufDich: [], wartetAufAndere: null };
  const offen = ketten.filter((k) => k && !k.abgebrochen && (txt(k.stand) !== "erledigt" || k.nochOffen === true) && txt(k.stand) !== "abgebrochen"); const nichtLaeuft = vorbereitetNichtLaeuftAn() ? offen.filter(ohneJaUndOhneStart) : [];   // FAUTE-A2-partiels-14 (13.11, OUI M1 …4q8n) : sous EIN, un dossier sans aucun oui ni étape partie ne « läuft » pas
  const mir = w.filter((x) => x.fuer.includes(p));
  return {
    gelesen: true,
    laeuft: offen.length - nichtLaeuft.length, ...(vorbereitetNichtLaeuftAn() ? { vorbereitet: nichtLaeuft.length } : null),   // FAUTE-A2-partiels-14 : compté à part sous EIN ; sous AUS, l'objet d'avant
    wartetAufDich: mir.map((x) => ({ id: x.id, kette: x.kette, schritt: x.schritt, nr: x.nr, art: x.stand, seit: x.zeit || null, name: x.name, ungelesen: x.ungelesen, ...(ketteKlarAn() ? klarFelder(x) : null) })),
    wartetAufAndere: w.length - mir.length, ...(werWartetAn() ? { andereWer: beiWem(w.filter((x) => !x.fuer.includes(p))) } : null), ...(ketteKlarAn() ? { andere: w.filter((x) => !x.fuer.includes(p)).map((x) => ({ id: x.id, kette: x.kette, schritt: x.schritt, nr: x.nr, art: x.stand, seit: x.zeit || null, name: x.name, fuer: x.fuer, ...klarFelder(x) })), nichtGelesen: kettenSchritteWartend(ketten, opt).filter((x) => x.ungelesen).length, laeuft: new Set([...offen.filter((x) => !istAblauf(x) && !nichtLaeuft.includes(x)).map((x) => txt(x.id)), ...w.filter((x) => !nichtLaeuft.some((y) => txt(y.id) === x.ketteId)).map((x) => x.ketteId)]).size, ablaeufe: offen.filter(istAblauf).length, vorbereitet: nichtLaeuft.filter((x) => !istAblauf(x)).length } : null),   // A1 24.12 : « warten auf andere Profile » dit chez QUI
  };
}

// SMART CH8 · 12.11.2026 — import en fin de fichier (hissé).
import { ERNEUERUNG_KETTEN } from "./erneuerung.js"; import { schalterAn } from "../../data/backendFlag.js"; export const VORBEREITET_NICHT_LAEUFT_SCHALTER = "ketten.vorbereitet_nicht_laeuft"; function werWartetAn() { try { return schalterAn("josan:zwilling_eins_1223") === true; } catch { return false; } }
/** [{ profil, zahl }], le plus grand nombre d'abord. */
const beiWem = (l) => { const m = new Map(); for (const x of l) for (const p of x.fuer) m.set(p, (m.get(p) || 0) + 1); return [...m].map(([profil, zahl]) => ({ profil, zahl })).sort((a, b) => b.zahl - a.zahl || a.profil.localeCompare(b.profil)); };
function vorbereitetNichtLaeuftAn() { try { return schalterAn(VORBEREITET_NICHT_LAEUFT_SCHALTER); } catch { return false; } } function ohneJaUndOhneStart(k) { const ss = Array.isArray(k && k.schritte) ? k.schritte : []; return ss.every((s) => s && !s.freigabe && !s.ergebnis && (s.stand === "offen" || s.stand === "zu_genehmigen" || !s.stand)); }   // FAUTE-A2-partiels-14 : interrupteur (fiche docs/schalter/) — ajouté sur la dernière ligne, les numéros de ce fichier sont cités
// SMART · KETTE 26.12 (clé smart:kette_klar_1226) : une ligne par attente, avec qui, depuis quand et pourquoi (ketteKlar1226.js).
import { ketteAttenten, ketteKlarAn } from "./ketteKlar1226.js";
function klareZeile(k, y) {
  return { id: `${txt(k.id)}#${y.schritt}`, name: ketteName(k) || txt(k.id), baustelle: txt(k.kontext && k.kontext.baustelle), person: txt(k.kontext && k.kontext.abwesender), zeit: y.seit || "", stand: y.art, fuer: y.fuer,
    kette: txt(k.kette), ketteId: txt(k.id), schritt: y.schritt, nr: y.nr, ungelesen: y.ungelesen, von: y.von, bei: y.bei || y.fuer, wartetPerson: y.person || "", grund: y.grund || "", aufgabe: y.aufgabe || "", aufgaben: y.aufgaben || [], frist: y.frist || "", nebenbei: y.nebenbei || null, datum: txt(k.kontext && k.kontext.datum) };
}
const klarFelder = (x) => ({ ketteId: x.ketteId, von: x.von, bei: x.bei, wartetPerson: x.wartetPerson, grund: x.grund, aufgabe: x.aufgabe, aufgaben: x.aufgaben, frist: x.frist, nebenbei: x.nebenbei, datum: x.datum, wo: x.baustelle });
const istAblauf = (k) => txt(k && k.kette) === "funktion_folge";   // un Ablauf du Leitwerk vit dans le même magasin ; la carte ne le montre pas, donc elle ne le compte pas parmi ses chaînes
