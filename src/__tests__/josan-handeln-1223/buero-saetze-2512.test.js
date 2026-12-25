// S2 25.12 (examen de Z0) — Bestellung stoppen, Kundentermin verschieben, dem Kunden schreiben : la phrase juste, jamais le contraire. Monde inventé.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { bueroSatz, nichtHier } = await import("../../modules/assistent/voll1224/bueroSaetze.js");
const o = (drole) => ({ welt: { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } }, kontext: { drole }, jetzt: new Date("2026-12-25T10:00:00Z") });
it("arrêter une commande n'en ouvre pas une autre", () => {
  for (const [s, z] of [["Storniere die Bestellung der Helme", "Lösch die Aufgabe Helme nachbestellen, weil die Bestellung gestoppt ist"], ["Stopp die Bestellung", "Lösch die Aufgabe nachbestellen, weil die Bestellung gestoppt ist"], ["Brich die Bestellung von den Westen ab", "Lösch die Aufgabe Westen nachbestellen, weil die Bestellung gestoppt ist"]]) expect(bueroSatz(s, o("material")), s).toBe(z);
  expect(bueroSatz("Bestell 10 Helme", o("material"))).toBe(null);
});
it("déplacer le rendez-vous du client déplace la même tâche", () => { expect(bueroSatz("Verschieb den Kundentermin für Hanau am Montag auf Dienstag", o("projektmanager"))).toBe("Verschieb die Aufgabe „Kundentermin Hanau“ auf Dienstag"); expect(bueroSatz("Verleg den Kundentermin auf den 29.12.", o("projektmanager"))).toBe("Verschieb die Aufgabe „Kundentermin“ auf 29.12."); });
it("au client : le texte prêt et une tâche, jamais un message aux employés", () => {
  const a = nichtHier("Schreib dem Kunden, dass wir morgen später kommen", o("einsatzleiter")); expect(a.mehr[0]).toContain("dass wir morgen später kommen. Viele Grüße"); expect(a.chips[0].frage).toBe("Weise der Einsatzleitung eine Aufgabe zu: Kunden Bescheid geben, wir morgen später kommen, bis 25.12.2026");
  expect(nichtHier("Sag dem Kunden Probe Gleis AG Bescheid: Wir kommen um 9", o("verwaltung")).mehr[0]).toContain("an Probe Gleis AG: „Guten Tag. Wir kommen um 9. Viele Grüße“"); expect(nichtHier("Schreib Enno: der Kunde kommt um 9", o("verwaltung"))).toBe(null); expect(nichtHier("Wer schreibt dem Kunden?", o("verwaltung"))).toBe(null);
});
it("dire quelque chose à un service : un mot pour lui ; à soi-même : rien ne change", () => {
  const w = { welt: { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Enno Sandmark" }] }, weeks: [] } }, jetzt: new Date("2026-12-25T10:00:00Z") }, s = (q, drole) => bueroSatz(q, { ...w, kontext: { drole } });
  expect(s("Sag der Einsatzleitung Bescheid, dass Enno krank ist", "verwaltung")).toBe("Frag die Einsatzleitung: Zur Kenntnis: Enno Sandmark ist krank"); expect(s("Sag der Verwaltung, dass Enno krank ist", "verwaltung")).toBe(null); expect(s("Sag Enno, dass er warten soll", "verwaltung")).toBe(null);
  expect(s("Der Bus 6 ist erst ab Dienstag frei", "fuhrpark")).toBe("Sperr Bus 6 bis 28.12.2026"); expect(s("Der Bus 6 ist erst ab Dienstag frei", "lohn")).toBe(null);
  expect(nichtHier("Verschieb den Termin am Montag auf Dienstag", { kontext: { drole: "verwaltung" } }).chips[0].frage).toBe("Verschieb den Kundentermin am Montag auf Dienstag");
});
it("« Ersatz suchen und die anderen fragen » reste un seul ordre", async () => { const { teileOrdre } = await import("../../modules/assistent/korrektur1224.js"); expect(teileOrdre("Such einen Ersatz für Enno am Montag und frag die anderen", () => true)).toBe(null); expect(teileOrdre("Such einen Ersatz für Enno am Montag und schreib Bruno: komm bitte", () => true)).toHaveLength(2); });
