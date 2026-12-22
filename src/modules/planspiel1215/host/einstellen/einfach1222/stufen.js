// EINSTELLEN EINFACH 1222 — les cinq niveaux dits à quelqu'un qui ne les connaît pas (AU-9.8) : un exemple chacun, le délai pour
// s'opposer, ce qui reste interdit, ce qui s'est passé en quatre semaines. PUR. Les nombres viennent de l'app, sinon ils sont tus.
export const STUFEN_BEISPIEL = Object.freeze({
  0: "Er tut hier nichts.",
  1: "Du liest: „Diese Schicht ist noch nicht bestätigt.“ Alles Weitere machst du.",
  2: "Du liest: „Erinnere diese Person.“ Es passiert nichts, bis du es selbst tust.",
  3: "Die Erinnerung liegt fertig da. Sie geht erst raus, wenn du Ja sagst.",
  4: "Er schickt die Erinnerung selbst und zeigt sie dir.",
  5: "Wie davor. Er ändert dazu seine Fristen, aber nur in den Grenzen, die du setzt.",
});
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
/** `stunden` : le délai d'opposition lu (netz.einspruch_stunden) ; pas lu : la phrase sans nombre. */
export const stufenBeispiel = (n, stunden = null) => (STUFEN_BEISPIEL[n] || "") + (n >= 4 ? ` ${zahl(stunden) != null ? `Du hast vorher ${stunden} ${stunden === 1 ? "Stunde" : "Stunden"}, um Nein zu sagen.` : "Du kannst Nein sagen."}` : "");
/** Quatre semaines, en une phrase ; pas lu : null (rien n'est affirmé). */
export function rueckblick(summe) {
  if (!summe) return null;
  const mal = (n) => `${n}-mal`, { ausgefuehrt: a, korrigiert: k, fehler: f } = summe;
  if (!(a + k + f)) return "In den letzten vier Wochen hat er noch nichts allein gemacht.";
  return `In den letzten vier Wochen: ${mal(a)} erledigt, ${mal(k)} von Menschen korrigiert, ${f ? mal(f) : "kein"} Fehler.`;
}
