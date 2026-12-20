// ============================================================
//  V2 · ZIEL · schnittstelle.js (T-B, 16.12.2026) — LES FORMES D'ENTRÉE DU JUMEAU INVERSÉ (L4).
//  Concept ch. 08.1–8.2, 07.5, 07.7, 06.3, 09. Contrat : docs/v2-1216/CONTRAT.md §2 (kern de R-A).
//
//  Engagement (= kern Bedarf + champs L4)
//    { engagementId, baustelle, segment, posten: [{ funktion, anzahl, pflicht: true }], teilbar?: false,
//      fest: bool,                         // commande ferme (à protéger) ou proposition
//      fahrzeuge?: n,                      // véhicules requis sur tout le segment (défaut 0)
//      betten?: [{ nacht: "YYYY-MM-DD", anzahl }],   // nuitées requises (Nacht(D) du kern), chaque nuit vérifiée
//      artikel?: [{ artikel, anzahl }] }   // matériel requis sur le segment
//  Ressource (= kern Ressource ; les champs L4 sont dans `eigenschaften`)
//    { typ: person|fahrzeug|bett|artikel, id, verfuegbar: Segment[], eigenschaften: {
//        funktionen?: [..],                 // person
//        zulaessig?: [engagementId|baustelle] | null,   // null/absent = partout
//        hebel: "intern"|"verstaerkung"|"miete"|"bett_zukauf"|"material_zukauf"|…,
//        bestaetigt: bool,                  // false = dépendance à confirmer (devis, location, accord…)
//        kosten?: { betrag: number|null, quelle: "Testdaten"|"<table>.<colonne>" } | null,
//        plaetze?: n, artikel?: "Funkgerät" } }
//  Zustand (état de référence, lu ou fourni)
//    { engagements, ressourcen, bestehend?: [kern Zuteilung], quellen: { name: "gelesen"|"nicht gelesen" }, pruefer? }
//
//  FAISABILITÉ DÉTAILLÉE = R-B (v2/personal) et R-C (v2/ressourcen). Leurs branches (reprise/v2-r-b-1216,
//  reprise/v2-r-c-1216) n'existaient pas au moment du lot : `pruefer` est l'interface locale à aligner.
//    pruefer.person(ressource, engagement, slot)   → { ok: bool, grund?: text, unsicher?: bool }
//    pruefer.fahrzeug(ressource, engagement, slot) → idem (fahrer, état, trajet : R-C)
//    pruefer.bett(ressource, engagement, slot)     → idem (occupation existante : R-C / unterkunft hausKonflikte)
//    pruefer.artikel(ressource, engagement, slot)  → idem (Lager, retour, contrôle : R-C)
//  Sans pruefer : seule la règle locale (type, fonction, `zulaessig`, `verfuegbar` couvrant le segment) s'applique,
//  et le résultat porte la limite « Personal-/Ressourcenprüfung von R-B/R-C noch nicht angeschlossen ».
//  PUR : aucun import.
// ============================================================

export const HEBEL = Object.freeze({
  intern: "Umplanen (eigene Leute und Mittel)",
  verstaerkung: "Externe Verstärkung",
  miete: "Miete (Fahrzeug)",
  bett_zukauf: "Zusätzliches Bett",
  material_zukauf: "Zusätzliches Material",
  kunde_aendern: "Änderung mit dem Kunden",
  schulung: "Schulung (künftig)",
});

export const PRUEFER_LIMIT = "Personal- und Ressourcenprüfung von R-B/R-C noch nicht angeschlossen: nur Funktion, Zulassung und Verfügbarkeit geprüft.";

/** Le type de créneau qu'un pruefer reçoit. */
export const SLOT_ARTEN = Object.freeze(["person", "fahrzeug", "bett", "artikel"]);
