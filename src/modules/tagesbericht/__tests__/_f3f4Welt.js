// TAGESBERICHT · F3/F4 — le monde inventé des bancs Josan et Diktat (aucune personne, aucun uuid réel, aucune donnée du classeur).
export const PROFIL = "00000000-0000-4000-8000-00000000f3f4";
export const T_TOUREN = "00000000-0000-4000-8000-0000000000b1";
export const T_POST = "00000000-0000-4000-8000-0000000000b2";
export const HEUTE = "2026-11-24";
export const BASIS_BERICHT = Object.freeze({
  profil_id: PROFIL,
  standard: { von: "09:00", bis: "17:30" },
  person: null,
  funktionen: [{ id: "f-dispo", name: "Disposition", position: 1 }],
  zuordnungen: [{ funktion_id: "f-dispo", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [
    { id: T_TOUREN, funktion_id: "f-dispo", titel: "Touren planen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    { id: T_POST, funktion_id: "f-dispo", titel: "Post verteilen", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
  ],
  tage: [],
  vertretung_aktiv: [],
});
