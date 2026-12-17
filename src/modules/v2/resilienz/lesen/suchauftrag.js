// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · lesen/suchauftrag.js — LECTEUR (lecture seule, pas un moteur pur).
//  Transforme la tâche de recherche d'un lit (betten.js suchAuftrag) en liens et fiche avec les fonctions EXISTANTES
//  suchLinks / suchFiche (src/modules/unterkunft/entscheidung.js:772 et :789). Aucun appel réseau, aucune réservation :
//  ce sont des liens que l'humain ouvre. externeSuche (ukBedarf.js:110) n'est ni importée ni appelée.
// ============================================================
import { suchLinks, suchFiche } from "../../../unterkunft/entscheidung.js";

export function suchAuftragMitLinks(auftrag) {
  if (!auftrag || auftrag.art !== "bett_suchen") return null;
  const p = { ort: auftrag.ort || "", anreise: auftrag.anreise || "", abreise: auftrag.abreise || "", personen: auftrag.personen || 1 };
  return { ...auftrag, links: suchLinks(p), fiche: suchFiche({ ...p, naechte: auftrag.naechte || 0 }) };
}
