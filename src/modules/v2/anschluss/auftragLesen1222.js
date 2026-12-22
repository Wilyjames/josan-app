// ============================================================
//  V2 · ANSCHLUSS · auftragLesen1222.js (C2-PS-KONZEPT-ENTSCHEIDUNG-2, mission 2, 22.12.2026) — LA LECTURE de l'Art des
//  Auftrags par projet (RPC public.konzept_auftrag_je_projekt, migration 20261222126000), pour la réponse 1 de la Lage
//  (ansicht/lage/auftragArt1222.js, pur). Appelée seulement sous planspiel:konzept_auftrag_daten_1222. Lecture seule, par la
//  porte de l'app (kern/appTor.js) ; porte vide, refus (42501) ou réseau → { gelesen: false }. Ne lève jamais.
// ============================================================
import { appSupabase } from "../kern/appTor.js";

export const AUFTRAG_RPC = "konzept_auftrag_je_projekt";
let LESER = null;
/** Banc : un lecteur injecté ; null → la porte de l'app. */
export function auftragArtLeserSetzen(f) { LESER = typeof f === "function" ? f : null; }
/** → { gelesen: true, zeilen } | { gelesen: false } */
export async function auftragArtLesen() {
  try {
    if (LESER) return await LESER();
    const sb = appSupabase();
    if (!sb || typeof sb.rpc !== "function") return { gelesen: false };
    const { data, error } = (await sb.rpc(AUFTRAG_RPC)) || {};
    return !error && Array.isArray(data) ? { gelesen: true, zeilen: data } : { gelesen: false };
  } catch { return { gelesen: false }; }
}
