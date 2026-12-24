// 24.12.2026 · Lohn-Lektüre (Los 4) — « Zu viel abgezogen: zurückzahlen » : die Rückgabe steht IN der Zeile des Lohnabzugs
// (`erstattungen: [{ id, monat, betrag, von, am }]`). Keine neue Zeile : der Server erlaubt dem Lohn keine (20261027050000,
// lohn_abzuege « kein_neu »). Gelesen wird sie immer, geschrieben nur unter `lohn:abzug_erstattung_1224`. Rein, ohne Import.
const liste = (l) => (l && Array.isArray(l.erstattungen) ? l.erstattungen : []).filter((e) => e && +e.betrag > 0);
const cent = (x) => Math.round(x * 100) / 100;
export const erstattetSumme = (l) => cent(liste(l).reduce((s, e) => s + +e.betrag, 0));
export const erstattungenIm = (l, monat) => liste(l).filter((e) => String(e.monat || "").slice(0, 7) === monat);
export const erstattungen = liste;
