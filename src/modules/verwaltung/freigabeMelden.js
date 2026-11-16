// AV-22 (VW-02, TF-183 ③④) — UNE PIÈCE PFLICHT CONTRÔLÉE DÉBLOQUE UN HOMME :
// CEUX QUI PLANIFIENT ET CEUX QUI PAIENT DOIVENT LE SAVOIR.
//
// Avant : `dokumentPruefen` ne sonne que pour « unklar » / « ungueltig », et
// chez le porteur seul. Quand la Verwaltung valide la pièce renouvelée qui
// bloquait le plan, l'homme redevient planifiable sans que l'Einsatzleitung ni
// le Lohn ne l'apprennent.
//
// Règle : seulement au PASSAGE vers « geprueft » d'une pièce PFLICHT (un même
// verdict re-signé sort plus tôt, dans `dokumentPruefen`). La cloche ne nomme
// PAS le type (Art. 9 DSGVO, n°403) : elle dit qu'une pièce obligatoire est
// contrôlée, et pour qui. L'id est déterministe : une affaire, une cloche.
//
// Interrupteur AUS par défaut : aucune cloche neuve. Fiche :
// docs/schalter/verwaltung-pflicht-freigabe-glocke.md
import { schalterAn } from "../../data/backendFlag.js";

export const PFLICHT_FREIGABE_GLOCKE_SCHALTER = "verwaltung:pflicht_freigabe_glocke";

export function pflichtFreigabeGlockeAn() {
  try { return schalterAn(PFLICHT_FREIGABE_GLOCKE_SCHALTER); } catch { return false; }
}

export function freigabeMeldungen({ alt, status, typ, maName = null } = {}) {
  if (!pflichtFreigabeGlockeAn()) return [];
  if (status !== "geprueft" || !alt || !alt.mitarbeiterId) return [];
  if (!typ || !typ.pflicht) return [];
  if (alt.pruefung && alt.pruefung.status === "geprueft") return [];
  const wer = (maName && String(maName).trim()) || "Mitarbeiter";
  return ["dispo:einsatzleiter", "dispo:lohn"].map((an) => ({
    an, typ: "dokument_freigegeben", prioritaet: "normal",
    id: `dok-freigabe:${alt.id}:${an}`,
    titel: "Pflichtdokument geprüft",
    text: `${wer} — Pflichtdokument geprüft, Planbarkeit neu bewertet`,
    ziel: { view: "dokumente" },
  }));
}
