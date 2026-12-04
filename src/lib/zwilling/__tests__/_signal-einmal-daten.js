// ============================================================
//  NETZ · LOT T3 (M10-A6, 04.12) — le décor des bancs signal-einmal-1204 (clé netz:signal_einmal_1204).
//  DONNÉES INVENTÉES : aucun véhicule, article, salarié ni chantier réel.
//  Les ids suivent les FORMES des émetteurs (citées dans src/lib/zwilling/signalEinmal.js).
// ============================================================
export const FIXTURE = "src/lib/zwilling/__tests__/fixtures/signal-einmal-1204-aus.json";
export const SCHALTER = "netz:signal_einmal_1204";

/** Toutes les formes d'AUS : sans carte, clé absente, « aus », et les valeurs qui n'allument pas. */
export const AUS_KARTEN = [null, {}, { [SCHALTER]: "aus" }, { [SCHALTER]: "AN" }, { [SCHALTER]: "true" }, { [SCHALTER]: true }, { [SCHALTER]: "" }];
export const AN_KARTE = { [SCHALTER]: "an" };

export const WER = Object.freeze({
  fuhrpark: { art: "dispo", drole: "fuhrpark" },
  kraftstoff: { art: "dispo", drole: "kraftstoff" },
  material: { art: "dispo", drole: "material" },
  master: { art: "dispo", drole: "master" },
  ma: { art: "ma", id: "ma-t3-1" },
});

const RG = "material-rg-faellig:art-t3-7:baustelle-nord:2026-11-20";
/** Les cloches du décor, dans l'ordre d'émission. Doublons VOULUS : c'est eux que le lot replie. */
export const GLOCKEN = Object.freeze([
  // TÜV : le même fait par deux TYPES (fz_tuev, fahrzeug_tuev) et la même émission par deux ADRESSES
  { id: "fz-tuev:fz-t3-1:2027-01-31:30:dispo:fuhrpark", an: "dispo:fuhrpark", typ: "fz_tuev", prioritaet: "wichtig", titel: "TÜV-Termin planen", text: "T3-AB 100 — TÜV läuft in 30 Tagen ab (31.01.2027)." },
  { id: "fz-tuev:fz-t3-1:2027-01-31:30:dispo", an: "dispo", typ: "fz_tuev", prioritaet: "wichtig", titel: "TÜV-Termin planen", text: "T3-AB 100 — TÜV läuft in 30 Tagen ab (31.01.2027)." },
  { id: "fz-tuev-anfrage:fz-t3-1", an: "dispo:fuhrpark", typ: "fahrzeug_tuev", prioritaet: "kritisch", titel: "Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen", text: "T3-AB 100 — bitte TÜV prüfen." },
  { id: "fz-tuev:fz-t3-2:2027-02-28:60:dispo:fuhrpark", an: "dispo:fuhrpark", typ: "fz_tuev", prioritaet: "info", titel: "TÜV-Termin planen", text: "T3-AB 200 — TÜV läuft in 60 Tagen ab (28.02.2027)." },
  // Führerschein : deux paliers du même salarié
  { id: "fz-fs:ma-t3-1:2027-01-15:30:dispo:fuhrpark", an: "dispo:fuhrpark", typ: "fz_fuehrerschein", prioritaet: "wichtig", titel: "Führerschein läuft ab", text: "Mitarbeiter — Führerschein läuft in 30 Tagen ab (2027-01-15)." },
  { id: "fz-fs:ma-t3-1:2027-01-15:7:dispo:fuhrpark", an: "dispo:fuhrpark", typ: "fz_fuehrerschein", prioritaet: "kritisch", titel: "Führerschein läuft ab", text: "Mitarbeiter — Führerschein läuft in 7 Tagen ab (2027-01-15)." },
  // Tankanfrage et Beleg : trois paliers de relance + la copie « :kf »
  { id: "ks-anfrage:anf-t3-1", an: "dispo:kraftstoff", typ: "kraftstoff_anfrage", prioritaet: "info", titel: "Neue Kraftstoff-Anfrage", text: "40 € · T3-AB 100" },
  { id: "ks-beleg-mahnung:bel-t3-1:3", an: "dispo:kraftstoff", typ: "tankbeleg_mahnung", prioritaet: "info", titel: "Tankbeleg fehlt seit 3 Tagen", text: "Beleg zu 40 € fehlt." },
  { id: "ks-beleg-mahnung:bel-t3-1:7", an: "dispo:kraftstoff", typ: "tankbeleg_mahnung", prioritaet: "wichtig", titel: "Tankbeleg fehlt seit 7 Tagen", text: "Beleg zu 40 € fehlt." },
  { id: "ks-beleg-mahnung:bel-t3-1:7:kf", an: "dispo", typ: "tankbeleg_mahnung", prioritaet: "wichtig", titel: "Tankbeleg fehlt seit 7 Tagen", text: "Beleg zu 40 € fehlt." },
  // Material : stock bas, retour dû (bureau + porteur), non reçu
  { id: "material-bestand:art-t3-7", an: "dispo:material", typ: "material_bestand_niedrig", prioritaet: "wichtig", titel: "Mindestbestand unterschritten", text: "Signalhorn: Bestand 1, Mindestbestand 4 — bitte nachbestellen." },
  { id: RG + ":dispo", an: "dispo:material", typ: "material_rueckgabe_faellig", prioritaet: "wichtig", titel: "Material-Rückgabe fällig", text: "Signalhorn · 2 · Baustelle Nord — Einsatz beendet, Material noch draußen." },
  { id: RG + ":ma:ma-t3-1", an: "ma:ma-t3-1", typ: "material_rueckgabe_faellig", prioritaet: "wichtig", titel: "Material bitte zurückgeben", text: "Signalhorn · 2 · Baustelle Nord." },
  { id: "mat-nicht-erhalten:t3-schluessel-1", an: "dispo:material", typ: "material_nicht_erhalten", prioritaet: "wichtig", titel: "Material nicht erhalten", text: "Signalhorn · Baustelle Nord" },
  // hors des neuf signaux : jamais touchée
  { id: "t3-nachricht-1", an: "dispo:fuhrpark", typ: "nachricht", prioritaet: "info", titel: "Hinweis", text: "Bitte Hof freihalten." },
  { id: "t3-nachricht-2", an: "ma:ma-t3-1", typ: "nachricht", prioritaet: "info", titel: "Hinweis", text: "Treffpunkt geändert." },
]);

/** Les gestes du décor (dans l'ordre), après les émissions. */
export const GESTEN = Object.freeze([
  ["markGelesen", "fuhrpark", "fz-tuev:fz-t3-1:2027-01-31:30:dispo:fuhrpark"],
  ["bestaetigen", "fuhrpark", "fz-fs:ma-t3-1:2027-01-15:7:dispo:fuhrpark"],
  ["ablehnen", "kraftstoff", "ks-beleg-mahnung:bel-t3-1:7", "Beleg liegt vor"],
  ["markGelesen", "material", "material-bestand:art-t3-7"],
  ["markGelesen", "ma", RG + ":ma:ma-t3-1"],
]);
