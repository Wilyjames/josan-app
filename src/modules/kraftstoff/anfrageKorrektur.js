// ============================================================
//  HOTFIX TANK (13.11.2026, M4.hotfix-tank) — ordre du propriétaire :
//  « quand on ablehnen une Tankanfrage… on peut encore refaire l'Anfrage sur la même Schicht… la neue Anfrage
//    n'est valable qu'en cas d'Ablehnung… on doit aussi être capable de corriger son Antrag… avant que ça ne
//    soit accepté ».
//
//  INTERRUPTEUR read_from["kraftstoff:anfrage_korrektur"] = "ein", STANDARD AUS (absent ou toute autre valeur).
//  AUS : rien ne change (la pastille « schon angefragt » reste un avertissement, aucun bouton « Korrigieren »).
//  Le serveur lit la MÊME clé (migration hotfix_tank_anfrage_korrektur). Fiche : docs/schalter/kraftstoff-anfrage-korrektur.md.
//
//  (A) Après un REFUS, une nouvelle demande pour la MÊME Schicht passe : une demande refusée ne compte pas.
//  (B) Une nouvelle demande pour une Schicht qui en a déjà une (du même Mitarbeiter) passe SEULEMENT si celle-là
//      est refusée. Offen ou genehmigt : refus en allemand (écran, magasin, serveur).
//  (C) Tant que sa demande est offen (eingereicht, sans bearbeiter, sans ablehnungsgrund, pas retirée), le
//      Mitarbeiter la corrige : les champs de saisie (véhicule, adresses, Umwege, Fahrten, km, montant, pièces).
//      La Schicht ne change pas (une autre Schicht = une autre demande). Après acceptation ou refus : plus rien.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";

export const KORREKTUR_SCHALTER = "kraftstoff:anfrage_korrektur";
export const SCHICHT_BELEGT_TEXT = "Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren.";
export const KORREKTUR_ZU_SPAET_TEXT = "Anfrage bereits bearbeitet — sie kann nicht mehr korrigiert werden";
export const KORREKTUR_AUS_TEXT = "Diese Funktion ist noch nicht freigeschaltet";

/** Les statuts qui ne retiennent plus la Schicht (une demande refusée ou retirée). Même liste que `anfrageFuerSchicht`. */
const TOT = ["abgelehnt", "storniert", "verworfen", "zurueckgezogen"];

/** Les champs que le Mitarbeiter corrige. Tout le reste (id, maId, Schicht, statut, décision, numéro) ne bouge pas. */
export const KORRIGIERBARE_FELDER = [
  "fahrzeugId", "fahrzeugTyp", "privatFahrzeug",
  "startAdresse", "zielAdresse", "hinRueck", "umwege", "baustellen",
  "startAbweichung",   // HOTFIX 10.12 : le Grund d'un départ ≠ Wohnadresse se corrige avec le départ
  "kmEinfach", "kmBerechnet", "fahrten", "kmJeFahrt", "betragJeFahrt", "betragVorschlag",
  "grund", "besonderheitGrund", "motiv",
  "dateiId", "dateiIds", "dateiName", "dateiNamen",
];

/** L'interrupteur : « ein » seulement. */
export function korrekturAn(karte = null) {
  try { return (karte || readFromKarte())[KORREKTUR_SCHALTER] === "ein"; } catch { return false; }
}

const s = (x) => String(x == null ? "" : x).trim();
const norm = (x) => s(x).toLowerCase();

/** Toutes les Schichten qu'une demande couvre : la principale, les Baustellen servies, les jours d'une période. */
export function schichtIdsDer(a) {
  if (!a || a.besonderheit) return [];
  return [...new Set([
    s(a.schichtId),
    ...((Array.isArray(a.baustellen) ? a.baustellen : []).map((b) => s(b && b.schichtId))),
    ...((Array.isArray(a.fahrten) ? a.fahrten : []).map((f) => s(f && f.schichtId))),
  ].filter(Boolean))];
}

const gleichePerson = (a, b) => (s(a.maId) && s(b.maId)
  ? s(a.maId) === s(b.maId)
  : !!norm(a.maName || a.name) && norm(a.maName || a.name) === norm(b.maName || b.name));

/** Une demande vivante (offen ou genehmigt) du MÊME Mitarbeiter sur une des Schichten de `neu`, ou null. */
export function schichtBelegtDurch(anfragen, neu) {
  const ids = new Set(schichtIdsDer(neu));
  if (!ids.size) return null;
  return (Array.isArray(anfragen) ? anfragen : []).find((x) => x && x.id !== neu.id
    && !TOT.includes(norm(x.status)) && gleichePerson(x, neu)
    && schichtIdsDer(x).some((id) => ids.has(id))) || null;
}

/** (B) Le refus d'une nouvelle demande, ou null. AUS : null (aujourd'hui). */
export function schichtNeuFehler(anfragen, neu, { karte = null } = {}) {
  if (!korrekturAn(karte)) return null;
  return schichtBelegtDurch(anfragen, neu) ? SCHICHT_BELEGT_TEXT : null;
}

/** (C) Offen pour le Mitarbeiter : pas encore traitée. Même définition que T04 (`offenFuerMa`) et que le serveur. */
export function korrigierbar(a) {
  return !!a && a.status === "eingereicht" && !s(a.bearbeiter) && !s(a.ablehnungsgrund) && !a.zurueckgezogen && !a.imAusgang;
}

/** La demande corrigée : seuls les champs de saisie bougent ; `korrektur` garde la trace (combien, quand). */
export function korrekturAnwenden(alt, eingabe = {}, jetzt = new Date().toISOString()) {
  const neu = { ...alt };
  const geaendert = [];
  for (const k of KORRIGIERBARE_FELDER) {
    if (!(k in eingabe)) continue;
    const v = eingabe[k] === undefined ? null : eingabe[k];
    if (JSON.stringify(v) === JSON.stringify(alt[k] === undefined ? null : alt[k])) continue;
    neu[k] = v;
    geaendert.push(k);
  }
  if (!geaendert.length) return { neu: alt, geaendert };
  neu.korrektur = { am: jetzt, anzahl: ((alt.korrektur && +alt.korrektur.anzahl) || 0) + 1, felder: geaendert };
  return { neu, geaendert };
}

/** Le brouillon de l'assistant, rempli depuis une demande à corriger. */
export function entwurfAusAnfrage(a) {
  if (!a) return null;
  const haupt = s(a.schichtId);
  const fahrten = Array.isArray(a.fahrten) ? a.fahrten.filter(Boolean) : [];
  const wegeJe = {};
  for (const f of fahrten) if (f.schichtId) wegeJe[f.schichtId] = f.wege == null ? 1 : +f.wege;
  const letzte = fahrten.length ? fahrten[fahrten.length - 1].schichtId : null;
  return {
    besonderheit: !!a.besonderheit,
    besonderheitGrund: a.besonderheitGrund || "",
    motiv: a.motiv || "",
    schichtId: haupt || null,
    schichtInfo: a.schichtInfo || null,
    baustellen: (Array.isArray(a.baustellen) ? a.baustellen : []).filter((b) => b && !b.primaer && b.schichtId !== haupt)
      .map((b) => ({ schichtId: b.schichtId, baustelle: b.baustelle || "" })),
    fahrzeugId: a.fahrzeugId || null,
    fahrzeugTyp: a.fahrzeugTyp || "auto",
    privatFahrzeug: a.privatFahrzeug || "",
    startAdresse: a.startAdresse || "",
    ...(a.startAbweichung ? { startAbweichung: { art: a.startAbweichung.art, grund: a.startAbweichung.grund || "" } } : {}),   // HOTFIX 10.12
    zielAdresse: a.zielAdresse || "",
    hinRueck: a.hinRueck !== false,
    umwege: (Array.isArray(a.umwege) ? a.umwege : []).map((u) => ({ adresse: u.adresse || "", grund: u.grund || "", km: u.km == null ? null : u.km })),
    ...(fahrten.length > 1 || (fahrten[0] && +fahrten[0].wege > 1) ? { bisSchichtId: letzte, wegeJe } : {}),
    clientRequestId: a.clientRequestId || null,
  };
}
