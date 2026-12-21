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

// ── A15 ② (19.12) — LA PORTE. Le juge de la Bestätigung (bestaetigung/logic.js) tire lib/woche.js (PAIE) : rien sous
//  src/modules/v2 ne l'importe (règle COORD, banc keine-paie). Un hôte HORS de V2, qui calcule déjà le statut de la semaine,
//  dépose ici des entrées { weekTag, block, tag, eintrag } ; la V2 ne lit que ce dépôt. Non posée → rien.
let TOR = null;
export function bestaetigungVersionTorSetzen(f) { TOR = typeof f === "function" ? f : null; }
export function _bestaetigungVersionTorLeeren() { TOR = null; }

/** engagementId V2 d'une Schicht du Wochenplan (personal/lesen/wocheLesen.js : `${tag}|${bloc}|${jour}`). */
export const engagementIdVon = (x) => (x && x.weekTag != null && Number.isInteger(x.block) && Number.isInteger(x.tag) ? `${x.weekTag}|${x.block}|${x.tag}` : null);

/**
 * Regroupe par Schicht (plusieurs personnes peuvent répondre pour la même) → Map engagementId → { stand, aelter, felder, text }.
 * Jamais un nom, un motif ni une valeur : seulement le nombre de réponses dépassées et les mots des champs.
 */
export function jeEngagement(liste = []) {
  const je = new Map();
  for (const x of Array.isArray(liste) ? liste : []) {
    const id = engagementIdVon(x);
    if (!id) continue;
    const v = versionStand(x.eintrag);
    const g = je.get(id) || { aelter: 0, aktuell: 0, nichtGelesen: 0, felder: new Set() };
    if (v.stand === "aelter") { g.aelter += 1; v.felder.forEach((f) => g.felder.add(f)); }
    else if (v.stand === "aktuell") g.aktuell += 1;
    else if (v.stand === NICHT_GELESEN) g.nichtGelesen += 1;
    je.set(id, g);
  }
  const out = new Map();
  for (const [id, g] of je) {
    const felder = [...g.felder];
    if (g.aelter) out.set(id, { stand: "aelter", aelter: g.aelter, felder,
      text: `Version der Bestätigung: ${g.aelter} ${g.aelter === 1 ? "Antwort" : "Antworten"} auf eine frühere Fassung${felder.length ? ` · geändert: ${felder.join(", ")}` : ""} · die aktuelle Anfrage bleibt offen` });
    else if (g.nichtGelesen) out.set(id, { stand: NICHT_GELESEN, aelter: 0, felder: [], text: `Version der Bestätigung: ${NICHT_GELESEN}` });
    else if (g.aktuell) out.set(id, { stand: "aktuell", aelter: 0, felder: [], text: "Version der Bestätigung: aktuell" });
  }
  return out;
}

// ── A15 ② — LE DÉPÔT par l'hôte HORS V2 (bestaetigung/hooks.js#useBestaetigung, accord COORD 01:54) : il calcule déjà
//  le statut de la semaine (Wochenplan du bureau ET écran du MA) ; clé AN seulement, il le dépose ici, par semaine.
//  Rend TOUJOURS la même Map, sans la toucher : le rendu de l'hôte est identique. Clé AUS → rien n'est gardé.
const DEPOT = new Map();   // weekTag → [{ weekTag, block, tag, eintrag }]
export function bestaetigungVersionDeponieren(statusMap, an) {
  try {
    if (an !== true || !(statusMap instanceof Map)) return statusMap;
    const je = new Map();
    for (const [id, eintrag] of statusMap) {
      const t = String(id).split("_");   // e.id = `${weekTag}_${block}_${tag}_${pi}` (vérifié par la chaîne réelle, banc ④)
      if (t.length < 4) continue;
      t.pop(); const tag = Number(t.pop()); const block = Number(t.pop()); const weekTag = t.join("_");
      if (!weekTag || !Number.isInteger(tag) || !Number.isInteger(block)) continue;
      if (!je.has(weekTag)) je.set(weekTag, []);
      je.get(weekTag).push({ weekTag, block, tag, eintrag });
    }
    for (const [w, l] of je) DEPOT.set(w, l);
  } catch { /* le statut de l'hôte passe toujours */ }
  return statusMap;
}
const depotListe = () => [...DEPOT.values()].flat();
export function _bestaetigungVersionDepotLeeren() { DEPOT.clear(); }

/** La ligne d'une Schicht, lue par l'écran V2. Clé AUS, porte non posée, Schicht inconnue ou erreur → null (rien). */
export function versionFuerEngagement(engagementId, { readFrom = null } = {}) {
  try {
    if (!bestaetigungVersionAn(readFrom) || !engagementId) return null;
    return jeEngagement(TOR ? TOR() : depotListe()).get(engagementId) || null;
  } catch { return null; }
}
