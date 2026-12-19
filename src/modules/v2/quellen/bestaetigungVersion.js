// ============================================================
//  V2 · QUELLEN · bestaetigungVersion.js (QUELLEN, lot A15, 19.12.2026) — LA VERSION D'UNE BESTÄTIGUNG, LUE CÔTÉ CLIENT.
//  Clé fix:bestaetigung_version_1219 (AUS). Fiche : docs/schalter/fix-bestaetigung-version-1219.md.
//
//  Constat (L3, migration 20261218520000, limite écrite) : le serveur ne lit pas la version d'une confirmation — une réponse
//  donnée sur une version DÉPASSÉE de la Schicht compte comme répondue (« Version der Bestätigung: nicht gelesen »).
//  Le client, lui, la juge déjà : `bestaetigung/logic.js#wochenStatus` compare l'empreinte confirmée (conf2 `v`/`snap`) à la
//  Schicht actuelle et rend « geaendert » (bestätigt sur une version dépassée) ou « offen + neueVersion » (refus dépassé).
//  Ce module NE recalcule AUCUNE empreinte : il lit ce statut déjà résolu et le dit en allemand.
//
//  Jamais : un motif de refus (`grund`), une valeur avant/après (un lieu peut nommer une ville), un montant, une paie.
//  Seulement les MOTS des champs changés (Datum, Uhrzeit, Baustelle…), comme l'écran Bestätigungen.
//  PUR : aucun import, aucune horloge, aucune lecture, aucune écriture.
// ============================================================

export const BESTAETIGUNG_VERSION_SCHLUESSEL = "fix:bestaetigung_version_1219";

/** La clé, lue dans la carte read_from passée par l'hôte. Seul « an » allume. */
export const bestaetigungVersionAn = (readFrom) =>
  !!readFrom && typeof readFrom === "object" && readFrom[BESTAETIGUNG_VERSION_SCHLUESSEL] === "an";

export const NICHT_GELESEN = "nicht gelesen";

const felderVon = (aenderungen) =>
  [...new Set((Array.isArray(aenderungen) ? aenderungen : []).map((a) => (a && typeof a.feld === "string" ? a.feld.trim() : "")).filter(Boolean))];

/**
 * Le stand de version d'UNE entrée de statut (sortie de wochenStatus pour une Schicht).
 * → { stand: "aktuell" | "aelter" | "nicht gelesen" | "offen", felder: [mots], text }
 *   · « aktuell »  : bestätigt, empreinte présente et égale (wochenStatus ne l'a pas passée en « geaendert ») ;
 *   · « aelter »   : bestätigt sur une version dépassée (geaendert) ou refus/pendeln dépassé (offen + neueVersion) ;
 *   · « offen »    : aucune réponse — pas de version à lire ;
 *   · « nicht gelesen » : une réponse sans empreinte (ancien format, marque de semaine) ou une entrée illisible.
 */
export function versionStand(eintrag) {
  const e = eintrag && typeof eintrag === "object" ? eintrag : null;
  if (!e || typeof e.st !== "string") return { stand: NICHT_GELESEN, felder: [], text: `Version der Bestätigung: ${NICHT_GELESEN}` };
  if (e.st === "geaendert" || (e.st === "offen" && e.neueVersion === true)) {
    const felder = felderVon(e.aenderungen);
    const wer = e.st === "geaendert" ? "Bestätigt" : (e.vorher === "pendeln" ? "Pendeln" : "Abgelehnt");
    return { stand: "aelter", felder,
      text: `Version der Bestätigung: älter · ${wer} auf eine frühere Fassung${felder.length ? ` · geändert: ${felder.join(", ")}` : ""} · die aktuelle Anfrage bleibt offen` };
  }
  if (e.st === "offen") return { stand: "offen", felder: [], text: "Version der Bestätigung: keine Antwort" };
  if (e.v == null || !e.snap) return { stand: NICHT_GELESEN, felder: [], text: `Version der Bestätigung: ${NICHT_GELESEN}` };
  const uhr = typeof e.uhrzeitAlt === "string" && e.uhrzeitAlt.trim() ? " · Uhrzeit geändert (bestätigt bleibt gültig)" : "";
  return { stand: "aktuell", felder: [], text: `Version der Bestätigung: aktuell${uhr}` };
}

/**
 * Les stands d'une semaine. Clé AUS (ou carte illisible) → null : l'appelant n'affiche rien, l'app est celle d'avant.
 * @param statusMap Map e.id → statut (wochenStatus), déjà calculée par l'écran
 * @param o.ids     ids de Schichten à dire (défaut : toutes)
 * → Map id → versionStand | null
 */
export function bestaetigungVersionen(statusMap, { ids = null, readFrom = null } = {}) {
  if (!bestaetigungVersionAn(readFrom)) return null;
  const out = new Map();
  if (!(statusMap instanceof Map)) return out;
  const liste = Array.isArray(ids) ? ids : [...statusMap.keys()];
  for (const id of liste) out.set(id, versionStand(statusMap.get(id)));
  return out;
}

/** Compte « älter » d'une semaine (pour un bandeau) — jamais 0 inventé : sans lecture → « nicht gelesen ». */
export function aelterZahl(versionen) {
  if (!(versionen instanceof Map)) return NICHT_GELESEN;
  let n = 0;
  for (const v of versionen.values()) if (v && v.stand === "aelter") n += 1;
  return n;
}
