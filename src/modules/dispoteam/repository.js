// ============================================================
//  03.11.2026 · DISPO-TEAM — DAS MAGAZIN.
//
//  `state:dispomsgs` : Senden, Gelesen, Zusammenführen (Showroom), Aufgabe —
//  unter `seriellesRepository` (lib/storage.js) : jede Schreibung liest den
//  Server FRISCH in der File des Schlüssels und schreibt den Unterschied mit
//  der Version, die sie gelesen hat (sSet, CAS) — nie mehr die ganze Liste aus
//  einem alten Bild. Die Nachrichten behalten ihr Recht von gestern (keine
//  Garde, siehe nachrichtenRepository.js).
//
//  DIE PRÄSENZ hat KEIN Magazin (Koordination 03.11.2026) : sie lebt im
//  flüchtigen Realtime-Kanal (hooks.js, praesenzSpeicher.js) und wird nie
//  geschrieben — kein Schlüssel, keine Zeile, keine Schreibmatrix.
// ============================================================
// Die Nachrichten wohnen in ihrer EIGENEN Datei (ohne Torwache) : die Matrix aus
// dem Code (_matrix-aus-dem-code.js) gibt den Bereich einer Garde allen
// Schlüsseln der Datei — `state:dispomsgs` bekäme sonst ein neues Recht.
export { dispoNachrichtenRepository } from "./nachrichtenRepository.js";
