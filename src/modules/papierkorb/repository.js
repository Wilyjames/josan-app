// ============================================================
//  EXT-21 · 28.10.2026 — le Papierkorb : lire (RLS) et restaurer (RPC).
//  Le client n'écrit jamais la table : la seule écriture est la porte
//  `papierkorb_wiederherstellen` (serveur, droit vérifié là-bas).
// ============================================================
// supabase.js touche `window` au chargement : chargé au premier appel, pas à l import
// (les bancs de l écran Verwaltung tournent sous Node).
const client = async () => (await import("../../supabase.js")).supabase;

export const PAPIERKORB_LIMIT = 200;
export const PAPIERKORB_QK = ["papierkorb"];

// `daten` peut peser (tabellen) : seuls les deux mots de « was » montent.
const SPALTEN = "id, domaene, teil, eintrag_id, vorlage:daten->>vorlage, akte:daten->>akte, titel:daten->>titel, name:daten->>name, nummer:daten->>nummer, bezeichnung, entfernt_am, rolle, grund, quelle, wiederhergestellt_am";

export async function papierkorbLesen() {
  const { data, error } = await (await client()).from("papierkorb").select(SPALTEN)
    .order("entfernt_am", { ascending: false }).limit(PAPIERKORB_LIMIT);
  if (error) throw error;
  return data || [];
}

export async function papierkorbWiederherstellen(id) {
  const { data, error } = await (await client()).rpc("papierkorb_wiederherstellen", { p_id: id });
  if (error) throw error;
  return data || { ok: false };
}
