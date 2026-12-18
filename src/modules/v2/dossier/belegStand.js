// ============================================================
//  V2 · C2-AUDIT-04-05 (compte 2, 19.12.2026) · dossier/belegStand.js — LA PIÈCE ET SON ENGAGEMENT (concept 4.2, ligne N28 :
//  « Rattacher la pièce au bon engagement. Distinguer pièce reçue, association confirmée, contrôle et acceptation »).
//  Quatre états qui ne se confondent jamais et ne se sautent jamais :
//    erhalten → zugeordnet (association CONFIRMÉE à un engagement, pas seulement proposée) → geprueft → akzeptiert.
//  Une association seulement proposée, ou à plusieurs engagements candidats, reste « nicht zugeordnet » avec les candidats
//  (même règle que dossier/identitaet.js zuordnen, concept 5.4). Un contrôle négatif arrête la chaîne (« abgelehnt »).
//  Clé concept:v2_audit_04_05_1219 (AUS) : aucun fichier de l'app n'importe ce moteur ; dossier/index.js ne le réexporte pas.
//  PUR.
// ============================================================

const txt = (v) => (v == null ? "" : String(v)).trim();

export const BELEG_STUFEN = Object.freeze(["erhalten", "zugeordnet", "geprueft", "akzeptiert"]);
export const BELEG_TEXT = Object.freeze({
  fehlt: "Beleg nicht erhalten",
  erhalten: "Beleg erhalten · keinem Einsatz zugeordnet",
  nicht_zugeordnet: "Beleg erhalten · Zuordnung nicht bestätigt",
  zugeordnet: "Einsatz bestätigt · Prüfung offen",
  geprueft: "Geprüft · Annahme offen",
  akzeptiert: "Angenommen",
  abgelehnt: "Bei der Prüfung abgelehnt",
});

/**
 * @param b { erhalten: bool, zuordnung: { engagementId, bestaetigt: bool } | null, kandidaten: [engagementId],
 *            pruefung: true | false | null, annahme: true | null }
 * @returns { stufe, erreicht: [stufe], text, engagementId|null, kandidaten, offen: stufe|null }
 */
export function belegStand(b = {}) {
  const r = (stufe, erreicht, extra = {}) => Object.freeze({ stufe, erreicht: Object.freeze(erreicht), text: BELEG_TEXT[stufe],
    engagementId: null, kandidaten: Object.freeze([]), offen: null, ...extra });
  if (!b || b.erhalten !== true) return r("fehlt", [], { offen: "erhalten" });
  const z = b.zuordnung && txt(b.zuordnung.engagementId) && b.zuordnung.bestaetigt === true ? txt(b.zuordnung.engagementId) : null;
  if (!z) {
    const k = [...new Set((Array.isArray(b.kandidaten) ? b.kandidaten : []).map(txt).filter(Boolean))].sort();
    if (b.zuordnung && txt(b.zuordnung.engagementId) && !k.includes(txt(b.zuordnung.engagementId))) k.push(txt(b.zuordnung.engagementId));
    return r(k.length ? "nicht_zugeordnet" : "erhalten", ["erhalten"], { kandidaten: Object.freeze(k), offen: "zugeordnet" });
  }
  if (b.pruefung === false) return r("abgelehnt", ["erhalten", "zugeordnet"], { engagementId: z });
  if (b.pruefung !== true) return r("zugeordnet", ["erhalten", "zugeordnet"], { engagementId: z, offen: "geprueft" });
  if (b.annahme !== true) return r("geprueft", ["erhalten", "zugeordnet", "geprueft"], { engagementId: z, offen: "akzeptiert" });
  return r("akzeptiert", [...BELEG_STUFEN], { engagementId: z });
}
