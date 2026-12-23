// ZWILLING NEU — le petit dessin devant une ligne : de quoi il s'agit, au premier regard (Chef, 23.12, 22:31). Les noms viennent de gemeinsam/LinienIcon.jsx.
const ART = [
  [/abwesen|krank|urlaub|absage/i, "person"], [/nachweis|dokument|quali|unterweis|einweis|pruef|kontrolle/i, "schild"], [/rechnung|beleg|(^|[^a-z])ln([^a-z]|$)|kosten|lohn/i, "beleg"],
  [/fahrzeug|tuev|fahrt|fahrer/i, "auto"], [/kraftstoff|tank/i, "fuel"], [/unterkunft|bett/i, "bett"], [/material|artikel|bestell/i, "box"], [/recht|konto|traeger|zugang/i, "schloss"],
  [/schicht|besetz|plan|einsatz/i, "plan"], [/aufgabe|kette|ablauf|netz/i, "liste"], [/baustelle|projekt|lv/i, "baustelle"], [/gesendet|nachricht|chat|mitteilung/i, "chat"],
];
/** La règle dit l'espèce ; sans règle connue, le titre ; sinon la cloche. */
export function bildVon(e) {
  for (const text of [`${(e && e.regel) || ""}`, `${(e && e.was) || ""}`]) { const hier = text ? ART.find(([m]) => m.test(text)) : null; if (hier) return hier[1]; }
  return "glocke";
}
