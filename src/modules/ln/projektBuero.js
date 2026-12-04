// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LE PROJET « INFRAGO BÜRO » : l'interrupteur, le ciblage, la règle de Freigabe.
//  Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md (lot OF-1 + complément 5).
//  Clé client `ln:projekt_buero_1203` — AUS (absente, autre valeur, carte illisible) : rien ne change nulle part ;
//  toutes les fonctions ci-dessous rendent alors la réponse d'aujourd'hui (aucun projet ciblé, Freigabe libre).
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. La liste des projets est une ENTRÉE (aucune donnée inventée) ;
//  l'appartenance est celle de `gehoertZuProjekt` (projekte/logic.js), jamais réécrite ici.
//  PAIE : rien ici ne lit un taux, un montant ou la Zeiterfassung.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { gehoertZuProjekt } from "../projekte/logic.js";
import { einsatzAusKasten } from "../projekte/einsatzProjekt.js";
import { BUERO_ZONE_ID, LNW_VARIANTE_INFRAGO_BUERO } from "../../lib/lnwInfragoBuero.js"; import { bueroDurchLnProjekt } from "./lnBuero1204.js";   // M10-C5 D-C2-5 (clé ln:freigabe_buero_lnprojekt_1204, AUS)

export const LN_PROJEKT_BUERO_SCHALTER = "ln:projekt_buero_1203";
let ERZWUNGEN;   // undefined = la carte read_from ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnProjektBueroSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
/** AN : la variante bureau pour les projets ciblés. Absent, autre valeur, carte illisible : AUS. */
export function lnProjektBueroAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_PROJEKT_BUERO_SCHALTER) === true; } catch { return false; }
}

/** La valeur de `projekte.ln_modus` qui active la variante. */
export const LN_MODUS_INFRAGO_BUERO = "infrago_buero";
const txt = (v) => (v == null ? "" : String(v).trim());

/** Le projet est-il un projet « Infrago Büro » ? (archivé = non). Ne lit pas l'interrupteur. */
export function istBueroProjekt(projekt) {
  return !!projekt && !projekt.archiviert && txt(projekt.ln_modus) === LN_MODUS_INFRAGO_BUERO;
}

/** Les Einsätze qu'un ciblage regarde : un Einsatz ({pnr, anr, baustelle}) tel quel, ou un Kasten du plan
 *  ({ days, titles }) jour par jour, par la MÊME lecture que la facette du Wochenplan (einsatzAusKasten). */
function einsaetzeVon(ziel) {
  if (!ziel || typeof ziel !== "object") return [];
  if (ziel.days || ziel.titles) {
    const out = [];
    for (let d = 0; d < 7; d++) {
      const D = (ziel.days && ziel.days[d]) || {};
      const titel = ziel.titles && ziel.titles[d];
      if (!txt(D.pnr) && !txt(D.anr) && !txt(titel)) continue;
      out.push(einsatzAusKasten(ziel, d));
    }
    return out;
  }
  return [ziel];
}

/** Les projets « Infrago Büro » auxquels l'Einsatz ou le Kasten appartient (gehoertZuProjekt), dans l'ordre
 *  de la liste. AUS : toujours []. */
export function bueroProjekteFuer(ziel, projekte, { an = lnProjektBueroAn() } = {}) {
  if (!an || !Array.isArray(projekte)) return [];
  const es = einsaetzeVon(ziel);
  if (!es.length) return [];
  return projekte.filter((p) => istBueroProjekt(p) && es.some((e) => gehoertZuProjekt(p, e)));
}

/** L'Einsatz / le Kasten relève-t-il de la variante bureau ? AUS : false. */
export function gehoertZuBueroProjekt(ziel, projekte, opts) {
  return bueroProjekteFuer(ziel, projekte, opts).length > 0;
}

/** Le réglage par projet « Unterschrift vor Freigabe erforderlich » : défaut ja ; seul un `false` explicite le lève. */
export function unterschriftVorFreigabe(projekt) {
  return !(projekt && projekt.unterschrift_vor_freigabe === false);
}

/** La zone bureau est-elle signée sur ce document ? */
export function bueroUnterschrieben(dokument) {
  const us = (dokument && Array.isArray(dokument.unterschriften)) ? dokument.unterschriften : [];
  return us.some((u) => u && u.zone === BUERO_ZONE_ID);
}

/** Complément 5 — la Freigabe d'un LN de la variante bureau est-elle permise ?
 *  { ok: true } ou { ok: false, grund: "unterschrift_vor_freigabe" }.
 *  AUS, ou projet non « Infrago Büro » : { ok: true } (la règle d'aujourd'hui, inchangée). */
export function bueroFreigabeErlaubt({ dokument = null, projekt = null } = {}, { an = lnProjektBueroAn() } = {}) {
  if (!an || !istBueroProjekt(projekt)) return { ok: true };
  if (!unterschriftVorFreigabe(projekt)) return { ok: true };
  if (bueroUnterschrieben(dokument)) return { ok: true };
  return { ok: false, grund: "unterschrift_vor_freigabe" };
}

/** Tranche PDF (03.12) — la variante de gabarit à passer au chooser (gabarite.js#gabaritFuerDokument,
 *  lnwInfragoBuero.js#lnwGabaritVariante) pour un LN de ce projet : "infrago_buero" seulement si la clé
 *  est AN ET le projet est « Infrago Büro » ; sinon null (le gabarit d'aujourd'hui). */
export function lnwVarianteFuer(projekt, { an = lnProjektBueroAn() } = {}) {
  return an && istBueroProjekt(projekt) ? LNW_VARIANTE_INFRAGO_BUERO : null;
}

// ------------------------------------------------------------
//  OF-1 · ÉTAPE 3 (03.12) — LE BRANCHEMENT. Toujours pur : la liste des projets est une ENTRÉE.
//  AUS (ou liste absente) : chaque fonction rend la réponse d'aujourd'hui (aucune variante, rien de forcé).
// ------------------------------------------------------------
export const MEHRERE_BUERO_CODE = "mehrere_buero_projekte";
export const MEHRERE_BUERO_TEXT = "Mehrere Büro-Projekte: bitte zuordnen";
export const FREIGABE_NACH_BUERO_CODE = "unterschrift_vor_freigabe";
export const FREIGABE_NACH_BUERO_TEXT = "Freigabe erst nach der Unterschrift des LN-Managements";

const istObjekt = (x) => !!x && typeof x === "object";
const zielAus = (e) => ({ pnr: txt(e.pnr), anr: txt(e.anr), baustelle: txt(e.baustelle) });

/** Le choix de la variante pour une préparation : la tête (`kopf` : pnr, anr, baustelle) et les Einsätze.
 *  Rend { variante, projekt, mehrere } :
 *   · un seul projet Büro répond → variante "infrago_buero", projekt ;
 *   · plusieurs → JAMAIS de choix ici : `mehrere` les nomme (sauf `projektId` = le choix du LN-Manager parmi eux) ;
 *   · aucun, AUS, liste absente → { variante: null, projekt: null, mehrere: [] }. */
export function lnwBueroWahl({ kopf = null, einsaetze = null } = {}, projekte, { an = lnProjektBueroAn(), projektId = null } = {}) {
  const leer = { variante: null, projekt: null, mehrere: [] };
  if (!an || !Array.isArray(projekte) || !projekte.length) return leer;
  const ziele = [kopf, ...(Array.isArray(einsaetze) ? einsaetze : [])].filter(istObjekt).map(zielAus);
  if (!ziele.length) return leer;
  const kand = projekte.filter((p) => istBueroProjekt(p) && ziele.some((e) => gehoertZuProjekt(p, e)));
  if (!kand.length) return leer;
  if (kand.length === 1) return { variante: LNW_VARIANTE_INFRAGO_BUERO, projekt: kand[0], mehrere: [] };
  const gewaehlt = txt(projektId) ? kand.find((p) => txt(p.id) === txt(projektId)) : null;
  if (gewaehlt) return { variante: LNW_VARIANTE_INFRAGO_BUERO, projekt: gewaehlt, mehrere: [] };
  return { variante: null, projekt: null, mehrere: kand };
}

/** Le refus « plusieurs projets Büro » d'une préparation, avec le choix à offrir. */
export function mehrereBueroRefus(mehrere) {
  return { code: MEHRERE_BUERO_CODE, text: MEHRERE_BUERO_TEXT,
    projekte: (Array.isArray(mehrere) ? mehrere : []).map((p) => ({ id: txt(p.id), name: txt(p.name) || txt(p.pnr) || txt(p.id) })) };
}

const feldWert = (dok, name) => {
  const f = dok && dok.felder ? dok.felder[name] : null;
  return f && typeof f === "object" ? txt(f.wert) : txt(f);
};

/** La variante d'un document rangé : FIGÉE (`dok.variante`, posée à la signature bureau) d'abord ; sinon
 *  recalculée depuis les projets (un seul projet Büro répond : la variante ; plusieurs ou aucun : null). */
export function lnwVarianteFuerDokument(dok, projekte, { an = lnProjektBueroAn() } = {}) {
  if (!istObjekt(dok)) return null;
  if (txt(dok.variante)) return txt(dok.variante);
  return lnwBueroWahl({ kopf: dokumentZiel(dok) }, projekte, { an }).variante;
}

/** Ce qu'un document (ou un dossier du Postfach : `anr`, `baustelle`) dit de son rattachement. */
function dokumentZiel(dok) {
  return { anr: txt(dok.anr) || feldWert(dok, "anr") || feldWert(dok, "b1_projekt"),
    pnr: txt(dok.pnr) || feldWert(dok, "b1_projektNr"), baustelle: feldWert(dok, "baustelle") || txt(dok.baustelleName) || (typeof dok.baustelle === "string" ? txt(dok.baustelle) : "") };
}

/** Le projet Büro UNIQUE d'un document ou d'un dossier, ou null (aucun, plusieurs, AUS). */
export function bueroProjektFuerDokument(dok, projekte, { an = lnProjektBueroAn() } = {}) {
  if (!istObjekt(dok)) return null;
  return lnwBueroWahl({ kopf: dokumentZiel(dok) }, projekte, { an }).projekt;
}

/** Le lecteur `varianteFuer(dok)` à passer au Postfach (postfach.js#postfachLesen). AUS ou liste absente : null
 *  (le Postfach d'aujourd'hui, sans même un appel). */
export function bueroVarianteLeser(projekte, { an = lnProjektBueroAn() } = {}) {
  if (!an || !Array.isArray(projekte) || !projekte.length) return null;
  return (dok) => lnwVarianteFuerDokument(dok, projekte, { an });
}

/** planFolger — un LN Büro naît du plan quoi qu'en disent `ln:vorbereitet_nur_auf_wunsch` et `ln:auf_kommando` :
 *  la LN-Art est forcée « Vorbereitet ». `wahl` = le résultat de lnwBueroWahl (porté par la préparation). */
export function bueroErzwingtVorbereitung(wahl) {
  return !!(wahl && wahl.variante === LNW_VARIANTE_INFRAGO_BUERO && wahl.projekt);
}

/** La garde de la Freigabe (porte `dokumentAblage.freigeben`) : null = permis, sinon le refus nommé, texte allemand.
 *  Un LN est « Büro » si son gabarit l'est, s'il porte la variante figée, ou si l'appelant nomme son projet Büro.
 *  Le projet (s'il est connu) peut lever l'obligation (`unterschrift_vor_freigabe === false`) ; inconnu : ja. AUS : null. */
export function bueroFreigabeRefus({ dokument = null, gabarit = null, projekt = null } = {}, { an = lnProjektBueroAn() } = {}) {
  if (!an) return null;
  const buero = (istObjekt(gabarit) && txt(gabarit.variante) === LNW_VARIANTE_INFRAGO_BUERO)
    || (istObjekt(dokument) && txt(dokument.variante) === LNW_VARIANTE_INFRAGO_BUERO)
    || istBueroProjekt(projekt)
    || bueroDurchLnProjekt(dokument);   // M10-C5 D-C2-5 : un LN né du plan (lnProjekt, sans variante) est un LN Büro — clé AUS = hier
  if (!buero) return null;
  if (projekt && !unterschriftVorFreigabe(projekt)) return null;
  if (bueroUnterschrieben(dokument)) return null;
  return { code: FREIGABE_NACH_BUERO_CODE, text: FREIGABE_NACH_BUERO_TEXT };
}

/** OF-1 (M3) · `rec.lnSchicht` : l'heure de début du Kasten au PREMIER jour du LN → « 06 », « 14 » ou « 22 » ;
 *  toute autre heure (ou rien de lisible) → « ». Le début du Kasten = l'heure `von` la plus fréquente ce jour-là
 *  (égalité : la plus tôt), pour qu'une personne arrivée plus tôt ne déplace pas l'équipe. Informatif seulement. */
export const LN_SCHICHT_STARTS = Object.freeze(["06", "14", "22"]);
export function lnSchichtAus(einsaetze, { von = null, bis = null, tage = null } = {}) {
  const nur = Array.isArray(tage) ? new Set(tage) : null;
  const liste = (Array.isArray(einsaetze) ? einsaetze : []).filter((e) => {
    const d = txt(e && e.datum);
    return d && (!von || d >= von) && (!bis || d <= bis) && (!nur || nur.has(d));
  });
  if (!liste.length) return "";
  const erster = liste.map((e) => txt(e.datum)).sort()[0];
  const zaehl = new Map();
  for (const e of liste) {
    if (txt(e.datum) !== erster) continue;
    const m = /^(\d{1,2}):(\d{2})/.exec(txt(e.von));
    if (!m) continue;
    const k = `${m[1].padStart(2, "0")}:${m[2]}`;
    zaehl.set(k, (zaehl.get(k) || 0) + 1);
  }
  const start = [...zaehl.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  if (!start) return "";
  const [h, min] = start[0].split(":");
  return min === "00" && LN_SCHICHT_STARTS.includes(h) ? h : "";
}
