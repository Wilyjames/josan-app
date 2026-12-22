// ============================================================
//  C2-PS-KONZEPT-ENTSCHEIDUNG-2 · mission 2 (22.12.2026) — LA LIGNE « Vertragspriorität » DE LA FICHE (ficheVertrag1221.js)
//  LIT ENFIN LE CONTRAT CLIENT. Concept V2 5.1 / 7.6 (priorité contractuelle). Source : la RPC
//  public.konzept_auftrag_je_baustelle() (migration 20261222130000) : une ligne par (Baustelle, projet) de state:projekte,
//  avec la priorité saisie dans l'écran Projekte (table projekt_auftrag).
//  Clé planspiel:konzept_auftrag_daten_1222, livrée AUS : la fiche garde PRIORITAET_TEXT d'hier, rien n'est lu.
//  En MOTS seulement (la fiche ne porte aucun chiffre) : pour tous les projets / une partie / aucun ; refus → « nicht gelesen ».
//  Aucune écriture, aucun nom, aucun montant.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const PRIORITAET_SCHALTER = "planspiel:konzept_auftrag_daten_1222";
export const PRIORITAET_RPC = "konzept_auftrag_je_baustelle";
export const prioritaetLesenAn = (an = schalterAn) => { try { return an(PRIORITAET_SCHALTER) === true; } catch { return false; } };

/** Les lignes de la RPC → des mots (pur). Les projets sont comptés une fois chacun (un projet a plusieurs chantiers). */
export function prioritaetWort(zeilen) {
  if (!Array.isArray(zeilen)) return "nicht gelesen";
  const je = new Map();
  for (const z of zeilen) {
    const id = z && z.projekt_kv_id != null ? String(z.projekt_kv_id) : "";
    if (!id) continue;
    const p = Number.isInteger(z.vertragsprioritaet) && z.vertragsprioritaet >= 1;
    je.set(id, je.get(id) === true || p);
  }
  if (!je.size) return "keine Projekte mit Baustelle";
  const mit = [...je.values()].filter(Boolean).length;
  if (mit === je.size) return "im Kundenvertrag (Projekte) für alle Projekte hinterlegt";
  if (mit === 0) return "im Kundenvertrag (Projekte) nicht hinterlegt";
  return "im Kundenvertrag (Projekte) für einen Teil der Projekte hinterlegt, sonst nicht hinterlegt";
}

/** La lecture : client de l'app (src/supabase.js, à la demande) ou client injecté (banc). Ne lève jamais. */
export async function prioritaetLesen({ laden = () => import("../../../supabase.js") } = {}) {
  try {
    const m = await laden();
    const sb = m && m.supabase;
    if (!sb || typeof sb.rpc !== "function") return "nicht gelesen";
    const { data, error } = (await sb.rpc(PRIORITAET_RPC)) || {};
    return error ? "nicht gelesen" : prioritaetWort(data);
  } catch { return "nicht gelesen"; }
}
