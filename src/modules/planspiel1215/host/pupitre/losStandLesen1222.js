// ============================================================
//  C2-PS-KONZEPT-ENTSCHEIDUNG-2 · mission 2 (22.12.2026) — LE « Stand » DE CHAQUE LOS DANS LE PILOTPULT (« Reihenfolge L0–L7 »).
//  Relevé NICHT-GELESEN-1221 lignes 85 à 92 : « Stand: nicht gelesen » écrit en dur. Source maintenant : public.v2_los_stand
//  (migration 20261222126000), posée par la Geschäftsführung dans l'écran « Pilot » de la Zwilling-Steuerung
//  (v2/ansicht/pilot/losStand1222.jsx). Concept 17.1 / 17.4.
//  Clé planspiel:konzept_auftrag_daten_1222, livrée AUS : rien n'est lu, l'écran garde « nicht gelesen » (à l'octet).
//  Lecture seule ; aucune ligne = « nicht hinterlegt » ; refus ou réseau = « nicht gelesen ».
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const LOS_STAND_SCHALTER = "planspiel:konzept_auftrag_daten_1222";
export const losStandLesenAn = (an = schalterAn) => { try { return an(LOS_STAND_SCHALTER) === true; } catch { return false; } };
export const LOS_TEXT = Object.freeze({ offen: "offen", in_arbeit: "in Arbeit", geliefert: "geliefert", geprueft: "geprüft (vor dem Ausweiten)" });
export const HINWEIS_AN = "Den Stand eines Loses setzt die Geschäftsführung in der Zwilling-Steuerung unter „Pilot“. Ohne Eintrag: nicht hinterlegt.";

/** Les lignes → Map(Los → texte) (pur) ; `null` (non lu) → null. */
export function losStandTexte(zeilen) {
  if (!Array.isArray(zeilen)) return null;
  const m = new Map();
  for (const z of zeilen) if (z && /^L[0-7]$/.test(z.los || "") && LOS_TEXT[z.stand]) m.set(z.los, LOS_TEXT[z.stand] + (typeof z.nachweis === "string" && z.nachweis.trim() ? ` · ${z.nachweis.trim()}` : ""));
  return m;
}
/** Le texte d'un Los : lu → son Stand ou « nicht hinterlegt » ; non lu → « nicht gelesen ». */
export const losStandText = (karte, los) => (karte ? karte.get(los) || "nicht hinterlegt" : "nicht gelesen");

/** La lecture (client de l'app à la demande, ou injecté). → lignes | null. Ne lève jamais. */
export async function losStandLesen({ laden = () => import("../../../../supabase.js") } = {}) {
  try {
    const m = await laden();
    const sb = m && m.supabase;
    if (!sb || typeof sb.from !== "function") return null;
    const { data, error } = await sb.from("v2_los_stand").select("los,stand,nachweis");
    return error || !Array.isArray(data) ? null : data;
  } catch { return null; }
}
