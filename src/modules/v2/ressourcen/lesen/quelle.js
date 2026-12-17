// ============================================================
//  V2 · R-C — LIRE UNE SOURCE (lecture seule). La fonction de lecture est fournie par l'appelant (l'écran qui a déjà
//  ses portes vers le serveur) : ce dossier n'importe aucun repository ni supabase.
//  Un échec ou une réponse vide (`undefined`/`null`) n'est jamais un « vide » : « nicht gelesen ». PUR.
// ============================================================

/** → { daten, stand: "gelesen"|"nicht gelesen", fehler? } */
export async function quelleLesen(laden) {
  if (typeof laden !== "function") return { daten: null, stand: "nicht gelesen", fehler: "kein Leser" };
  try {
    const daten = await laden();
    return daten == null ? { daten: null, stand: "nicht gelesen", fehler: "keine Antwort" } : { daten, stand: "gelesen" };
  } catch (e) {
    return { daten: null, stand: "nicht gelesen", fehler: String((e && e.message) || e) };
  }
}
