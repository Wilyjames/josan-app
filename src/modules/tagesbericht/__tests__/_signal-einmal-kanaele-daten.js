// ============================================================
//  NETZ · LOT T3-bis (M40-T3B, 04.12) — le décor des bancs signal-einmal-kanaele-1204.
//  DONNÉES INVENTÉES : aucune personne, aucun véhicule, aucune pièce réelle. Les ids suivent les FORMES des émetteurs
//  (todo/logic.js : `auto:<art>:<ref>`, ref = id de la demande ; file : `<regel>:<clé>`).
// ============================================================
export const KANAELE_SCHALTER = "netz:signal_einmal_kanaele_1204";
export const T3_SCHALTER = "netz:signal_einmal_1204";
/** Les clés d'en-tête allumées en prod (porte visuelle M10) + le module Tagesbericht et sa réserve (décor). */
export const PROD_KARTE = Object.freeze({
  "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  "tagesbericht:modul": "an", "tagesbericht:vorrat": "an",
});

export const HEUTE = "2026-11-25";   // mercredi, KW 48
const TH = { tank: "00000000-0000-4000-8000-0000000b3b01", anfrage: "00000000-0000-4000-8000-0000000b3b02" };
export const BERICHT = Object.freeze({
  profil_id: "00000000-0000-4000-8000-0000000b3baa", standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "tank", name: "Tank", position: 1 }],
  zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: TH.tank, funktion_id: "tank", titel: "Tankbelege nachfassen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    { id: TH.anfrage, funktion_id: "tank", titel: "Kraftstoff-Anfragen entscheiden", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [], vertretung_aktiv: [],
});
export const VORRAT = Object.freeze({
  von: "2026-11-23", bis: "2026-11-29", heute: HEUTE,
  traeger: ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"].map((datum) => ({ funktion_id: "tank", datum, art: "haupt" })),
  signale: [{ typ: "beleg_fehlt", funktion_id: "tank", thema_id: TH.tank }, { typ: "kraftstoff_offen", funktion_id: "tank", thema_id: TH.anfrage }],
});
/** Le monde de la coque : deux sources de la file, des objets NOMMÉS par leur id (un fait par objet). */
export const WELT = Object.freeze({
  belegeFehlen: [{ id: "anf-t3b-0001" }, { id: "anf-t3b-0003" }, { id: "anf-t3b-0004" }],
  kraftstoffOffen: [{ id: "anf-t3b-0002" }, { id: "anf-t3b-0005" }],
});
/** Les Aufgaben lues (useKoordination) : des Vorschläge repris de la TodoEcke, qui disent le MÊME fait que la file. */
export const TODOS = Object.freeze([
  // même fait que beleg_fehlt:anf-t3b-0001, repris de la TodoEcke (identifiant = refId) → rapproché sous AN
  { id: "todo-t3b-1", titel: "Tankbeleg fehlt", vorschlagKey: "auto:beleg:anf-t3b-0001", quelle: "auto_vorschlag", refTabelle: "kraftstoff_anfragen", refId: "anf-t3b-0001", status: "in_arbeit", besitzerRolle: "kraftstoff" },
  // même fait que kraftstoff_offen:anf-t3b-0002 → rapproché sous AN
  { id: "todo-t3b-2", titel: "Kraftstoff-Anfrage unbearbeitet", vorschlagKey: "auto:anfrage:anf-t3b-0002", quelle: "auto_vorschlag", refTabelle: "kraftstoff_anfragen", refId: "anf-t3b-0002", status: "zugewiesen", besitzerRolle: "kraftstoff" },
  // déjà liée par la voie d'hier (refTabelle « entscheidungen », refId = id du fait) : inchangée sous AN
  { id: "todo-t3b-3", titel: "Tankbeleg fehlt", refTabelle: "entscheidungen", refId: "beleg_fehlt:anf-t3b-0003", status: "offen", besitzerRolle: "kraftstoff" },
  // décision M10 n° 76 : objet = un NOM (repli de todo/logic.js sans id) → JAMAIS rapproché, même si la clé est AN
  { id: "todo-t3b-4", titel: "Tankbeleg fehlt", vorschlagKey: "auto:beleg:Mitarbeiter Beispiel", quelle: "auto_vorschlag", refTabelle: "kraftstoff_anfragen", refId: null, status: "offen", besitzerRolle: "kraftstoff" },
  // décision M10 n° 76 : l'objet de la clé n'est pas l'identifiant de la tâche (refId différent) → jamais rapproché
  { id: "todo-t3b-5", titel: "Tankbeleg fehlt", vorschlagKey: "auto:beleg:anf-t3b-0004", quelle: "auto_vorschlag", refTabelle: "kraftstoff_anfragen", refId: "anf-t3b-9999", status: "offen", besitzerRolle: "kraftstoff" },
]);

const z = (id, min, extra = {}) => ({ id, created_at: `2026-12-04T09:${String(min).padStart(2, "0")}:00.000Z`, gelesen_am: null, typ: "info", ...extra });
/** La Glocke d'une personne, liste après liste (forme d'hier : sans `signalEinmal`). */
export const GLOCKEN_FOLGE = Object.freeze([
  [z("g-1", 1), z("g-2", 2)],
  [z("g-1", 1), z("g-2", 2), z("g-3", 3)],
  [z("g-2", 2), z("g-3", 3)],
  [z("g-2", 2, { gelesen_am: "2026-12-04T09:05:00.000Z" }), z("g-3", 3), z("g-4", 6, { gelesen_am: "2026-12-04T09:06:00.000Z" })],
  [z("g-3", 7)],
]);
