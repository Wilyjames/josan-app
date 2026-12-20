// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · lesen/suchauftrag.js — LECTEUR (lecture seule).
//  Transforme la tâche de recherche d'un lit (betten.js suchAuftrag) en liens et fiche avec les fonctions EXISTANTES
//  suchLinks / suchFiche (src/modules/unterkunft/entscheidung.js:772 et :789), INJECTÉES par l'appelant (vague 2 :
//  entscheidung.js atteint, par ses imports, supabase et la paie — banc keine-lohn ; même règle que R-C,
//  v2/ressourcen/lesen/werkzeuge.js). Aucun appel réseau, aucune réservation : des liens que l'humain ouvre.
//  externeSuche (ukBedarf.js:110) n'est ni importée ni appelée. Sans outil : la tâche reste, sans liens.
// ============================================================

/** @param werkzeuge { suchLinks, suchFiche } (fonctions de l'app, passées par l'appelant) */
export function suchAuftragMitLinks(auftrag, werkzeuge = {}) {
  if (!auftrag || auftrag.art !== "bett_suchen") return null;
  const p = { ort: auftrag.ort || "", anreise: auftrag.anreise || "", abreise: auftrag.abreise || "", personen: auftrag.personen || 1 };
  const w = werkzeuge || {};
  return { ...auftrag,
    links: typeof w.suchLinks === "function" ? w.suchLinks(p) : [],
    fiche: typeof w.suchFiche === "function" ? w.suchFiche({ ...p, naechte: auftrag.naechte || 0 }) : "",
    werkzeuge: typeof w.suchLinks === "function" ? "gelesen" : "nicht gelesen", bucht: false, externeSuche: "aus" };
}
