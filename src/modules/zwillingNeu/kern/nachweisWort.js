// MA-1 · 23.12.2026 — « abgelaufen » se dit au jour de Berlin d'AUJOURD'HUI. La Vorschau (lib/vorschauAblauf.js) juge un Nachweis au jour de la SCHICHT :
// son « abgelaufen » veut souvent dire « à ce moment-là ». La date tranche ; le dernier jour est encore valable. Sans date, le mot de la source reste. PUR.
/** `bis`, `heute` : jours ISO. */
export const nochGueltig = (bis, heute) => !!bis && !!heute && bis >= heute;
/** « Nachweis fehlt: X », « Abgelaufen: X » : le mot suit l'état que la source rapporte. */
export const nachweisKurz = (sache, stand, dok, bis = null, heute = null) => `${/abgelaufen/i.test(stand) ? (nochGueltig(bis, heute) ? "Läuft ab" : "Abgelaufen") : /unbekannt/i.test(stand) ? "Gültigkeit unklar" : sache === "pflicht_vor_einsatz" || /fehlt/i.test(stand) ? "Nachweis fehlt" : "Läuft ab"}: ${dok}`;
