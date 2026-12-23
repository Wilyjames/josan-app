// ============================================================
//  PROJEKTIERUNG · LE SAUT VERS UN DOSSIER (mémoire pure)
//
//  Ordre du propriétaire, 16.11.2026 : « le raccord avec le reste de l'app
//  doit être optimisé ». Le module n'était atteint que par le menu ; la puce
//  d'une Schicht (components/SchichtProjektierung.jsx) doit l'ouvrir SUR le
//  dossier du Sicherungsplan cité, ou sur la lecture du plan quand aucun
//  dossier n'existe.
//
//  La coque ne sait naviguer que vers une VUE (`oeffneZiel({ view })`) ; elle
//  ne porte pas de cible à l'intérieur du module. La cible attend donc ici,
//  en mémoire, le temps que l'écran se monte :
//
//    la puce      → `sprungAnfordern({ nummer, id })`
//    la coque     → abonnée (`sprungAbonnieren`), elle ouvre la vue ; si la
//                   vue est refusée, elle retire la cible (`sprungNehmen`)
//    l'écran      → au montage, `sprungNehmen()` puis `sprungEintrag(…)`
//
//  Rien n'est enregistré, aucune clé de stockage : une cible vit le temps
//  d'un clic. Une cible que personne n'a prise au bout d'une minute est
//  oubliée, pour qu'un saut avorté n'ouvre pas un dossier plus tard, quand
//  quelqu'un passe par le menu.
//
//  Banc : src/modules/projektierung/__tests__/sprung.test.js
// ============================================================

import { freigabeTitel } from "../planspielFassung/freigabe/schalter.js";
import { MENUE_EINTRAG, PROJEKTIERUNG_ANSICHT, projektierungModulAn } from "./schalter.js";

/** La vue du module dans la coque (`PROJEKTIERUNG_ANSICHT` de schalter.js). */
export const SPRUNG_ANSICHT = PROJEKTIERUNG_ANSICHT;

/** Durée de vie d'une cible que personne n'a prise. Valeur de ce module, sans
 *  source réglementaire : le temps d'un changement d'écran, largement. */
export const SPRUNG_FRIST_MS = 60_000;

/** Numéro de Sicherungsplan, dans la forme de wochenplan.js (`siplaNummern`). */
const NUMMER = /^[A-Z]{2}\d-\d{2}-\d{5}$/;

let wartend = null;            // { id, nummer, zeit }
const hoerer = new Set();

const text = (v) => (typeof v === "string" ? v.trim() : "");

/** La cible dans sa forme : `{ id, nummer }`, ou `null` quand elle ne désigne rien. */
export function sprungZiel(ziel) {
  if (!ziel || typeof ziel !== "object") return null;
  const id = text(ziel.id) || null;
  const roh = text(ziel.nummer).toUpperCase();
  const nummer = NUMMER.test(roh) ? roh : null;
  return id || nummer ? { id, nummer } : null;
}

/**
 * Dépose une cible et prévient les abonnés. Une cible qui ne désigne rien
 * n'est pas déposée (et n'efface pas celle qui attend).
 * @returns {{id: string|null, nummer: string|null}|null} la cible déposée
 */
export function sprungAnfordern(ziel, { zeit = Date.now() } = {}) {
  const z = sprungZiel(ziel);
  if (!z) return null;
  wartend = { ...z, zeit };
  for (const h of [...hoerer]) {
    try { h({ id: z.id, nummer: z.nummer }); } catch { /* un abonné en panne ne retient pas les autres */ }
  }
  return { id: z.id, nummer: z.nummer };
}

/** Ouvre la vue du module sans désigner de dossier (une Schicht sans numéro de plan) : les abonnés sont prévenus, rien n'est déposé. */
export function sprungOhneZiel() {
  for (const h of [...hoerer]) {
    try { h(null); } catch { /* un abonné en panne ne retient pas les autres */ }
  }
}

const lebt = (jetzt, fristMs) => wartend != null && jetzt - wartend.zeit <= fristMs;

/** La cible qui attend, sans la retirer. */
export function sprungAnsehen({ jetzt = Date.now(), fristMs = SPRUNG_FRIST_MS } = {}) {
  return lebt(jetzt, fristMs) ? { id: wartend.id, nummer: wartend.nummer } : null;
}

/** Retire la cible qui attend et la rend ; `null` quand il n'y en a pas, ou
 *  quand elle est trop vieille. */
export function sprungNehmen({ jetzt = Date.now(), fristMs = SPRUNG_FRIST_MS } = {}) {
  const z = sprungAnsehen({ jetzt, fristMs });
  wartend = null;
  return z;
}

/** Être prévenu d'une demande de saut. Rend la fonction qui désabonne. */
export function sprungAbonnieren(melden) {
  if (typeof melden !== "function") return () => {};
  hoerer.add(melden);
  return () => { hoerer.delete(melden); };
}

/**
 * La ligne d'index à ouvrir pour une cible : le dossier nommé par son `id` ;
 * sinon, pour un numéro, le dossier le plus récemment modifié de ce numéro
 * (l'index est rendu dans cet ordre par `auflisten`, et l'ordre est refait
 * ici pour ne pas en dépendre). `null` = aucun dossier : l'écran reste sur la
 * lecture du plan.
 */
export function sprungEintrag(ziel, eintraege) {
  const z = sprungZiel(ziel);
  const liste = Array.isArray(eintraege) ? eintraege.filter((e) => e && typeof e.id === "string") : [];
  if (!z) return null;
  if (z.id) {
    const genau = liste.find((e) => e.id === z.id);
    if (genau) return genau;
  }
  if (!z.nummer) return null;
  const gleiche = liste.filter((e) => String(e.nummer || "").toUpperCase() === z.nummer);
  gleiche.sort((a, b) => String(b.geaendert || "").localeCompare(String(a.geaendert || "")));
  return gleiche[0] || null;
}

/**
 * Le saut entier, pour un appelant qui tient la porte de la coque : dépose la
 * cible, ouvre la vue, et retire la cible si la coque refuse (`oeffneZiel`
 * rend `false` pour une vue hors du profil).
 * @returns {boolean} la vue s'est ouverte
 */
export function springen(ziel, oeffneZiel, { zeit = Date.now() } = {}) {
  if (typeof oeffneZiel !== "function") return false;
  const z = sprungZiel(ziel);
  if (z) wartend = { ...z, zeit };
  let offen;
  try { offen = oeffneZiel({ view: SPRUNG_ANSICHT }) !== false; } catch { offen = false; }
  if (!offen) wartend = null;
  return offen;
}

/**
 * PRÊT, PAS POSÉ : la cible d'un clic de cloche. Une notification du module
 * (meldungen.js) porte `ziel.nummer` et `ziel.dossierId` à côté de sa cible
 * de repli (le Kasten du Wochenplan). Quand la vue du module est permise à
 * ce profil (`erlaubt`), le clic va au dossier ; sinon la cible de repli,
 * déjà jugée par `sicheresZiel`, est rendue telle quelle.
 * La ligne de la coque qui l'appellerait est épinglée par un banc voisin
 * (u-app2-1111/p087-f6) : voir le rapport de pose.
 */
export function sprungAusMeldung(n, sicher, erlaubt, { zeit = Date.now() } = {}) {
  const z = n && n.ziel && n.typ === "projektierung_erinnerung" ? sprungZiel({ id: n.ziel.dossierId, nummer: n.ziel.nummer }) : null;
  if (!z || erlaubt !== true) return sicher;
  wartend = { ...z, zeit };
  return { view: SPRUNG_ANSICHT };
}

/**
 * Le titre de l'écran dans la barre du haut de la coque (App.jsx, `label`) :
 * le menu statique `NAVG` ne porte pas l'entrée du module (schalter.js), le
 * titre restait vide. Rend le mot du menu pour la vue du module, clé allumée ;
 * sinon "" — exactement la valeur d'avant.
 */
export function projektierungTitel(view) {
  return view === SPRUNG_ANSICHT && projektierungModulAn() ? MENUE_EINTRAG : freigabeTitel(view);   // RECHTE-1223 : die Hülle fragt hier den Titel einer Ansicht, die nicht im festen Menü steht
}

/** Banc : remet la mémoire à zéro. */
// Le registre des titres (Nachweise) que la coque tient déjà : le raccord le
// dépose ici pour que le contrôle d'une Schicht (SchichtProjektierung.jsx) juge
// aussi les qualifications, sans que le détail de la Schicht ait à le recevoir.
let gemerkteQualis = null;
/** @param {Array|null} liste  `props.qualis` de la coque ; autre chose qu'une liste : rien de connu */
export function qualisMerken(liste) { gemerkteQualis = Array.isArray(liste) ? liste : null; }
/** Le registre déposé, ou `null` s'il n'a pas été lu. */
export function qualisGemerkt() { return gemerkteQualis; }

export function _sprungLeeren() { wartend = null; hoerer.clear(); }
