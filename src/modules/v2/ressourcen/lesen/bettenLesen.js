// ============================================================
//  V2 · R-C — LECTEUR UNTERKÜNFTE (lecture seule). Les maisons déjà enregistrées dans le module Unterkunft, telles
//  quelles (le moteur lit `plaetze`/`betten`, `status`, `baustelle`, `belegungen{ maId, name, von, bis, bett }`).
//  Aucune API Booking ou Airbnb ; `externeSuche` (unterkunft/ukBedarf.js) n'est ni importée ni appelée.
//  Les liens de recherche viennent de `suchLinks`/`suchFiche` (unterkunft/entscheidung.js), passés au moteur.
// ============================================================
import { quelleLesen } from "./quelle.js";
import { werkzeugeNehmen } from "./werkzeuge.js";

export async function bettenLesen({ laden = null, werkzeuge = null } = {}) {
  const u = await quelleLesen(laden);
  const w = werkzeugeNehmen(werkzeuge);
  return {
    unterkuenfte: u.stand === "gelesen" && Array.isArray(u.daten) ? u.daten : null,
    werkzeuge: { suchLinks: w.suchLinks || null, suchFiche: w.suchFiche || null },
    quellen: { unterkuenfte: u.stand === "gelesen" && Array.isArray(u.daten) ? "gelesen" : "nicht gelesen" },
  };
}
