// FONCTIONS-1, 24.12.2026 — « Kosten für dieses Fahrzeug » : die Statistik nennt ein Fahrzeug ohne Kosten, das Formular « ＋ Kfz-Kosten » geht mit ihm auf.
//  Nur im Speicher, einmal gelesen, nach zwölf Sekunden vergessen. Ohne diesen Weg bleibt das Fahrzeug im Formular leer wie bisher (« Flotte allgemein »).
let wahl = null;
export const KOSTEN_FUER_MS = 12000;
export const kostenFuerSetzen = (fahrzeugId, jetzt = Date.now()) => { wahl = fahrzeugId ? { id: String(fahrzeugId), t: jetzt } : null; };
export const kostenFuerNehmen = (jetzt = Date.now()) => { const w = wahl; wahl = null; return w && jetzt - w.t <= KOSTEN_FUER_MS ? w.id : ""; };
