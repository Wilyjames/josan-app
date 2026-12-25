// S1 25.12.2026 : was der dritte Durchgang von Z0 zeigte. Erfundene Namen.
import { describe, it, expect } from "vitest"; import { zeitLesen, flach } from "../erkennen.js"; import { phraseLesen } from "../../../themaWahl1224.js";
const jetzt = new Date("2026-12-24T09:00:00Z"), tag = (t) => { const z = zeitLesen(flach(t), jetzt); return z.tag; };
describe("ein Leistungsnachweis gehört zu einem Tag, der war", () => {
  it("« LN Probeheim am Dienstag » ist der letzte Dienstag ; wer nach morgen fragt, bekommt den nächsten", () => {
    expect(tag("LN Probeheim am Dienstag unterschrieben?")).toBe("2026-12-22"); expect(tag("Wer arbeitet am Dienstag?")).toBe("2026-12-29"); expect(tag("Welche LN brauche ich am Montag?")).toBe("2026-12-28");
  });
});
it("eine Projektnummer nach « bei » ist kein Kennzeichen", () => { const d = (t) => [...phraseLesen(t, {}).dinge].flat().map(String); expect(d("Kosten sind bei P-9001 aufgelaufen")).not.toContain("F"); expect(d("Wer fährt XX-UE 104")).toContain("F"); });

import { istAenderungsauftrag } from "../../../auftragOffen1224.js"; import { satzKern } from "../../../satzKern1225.js";
it("ein Auftrag, anders gesagt, bleibt ein Auftrag ; eine Frage bleibt eine Frage", () => {
  for (const t of ["hau dem Max zwei stunden drauf für gestern", "der Max musst du die schuhe umschreiben, 41, ach was, 42", "Order für Max neue Sicherheitsschuhe in 45"]) expect(istAenderungsauftrag(t), t).toBe(true);
  for (const t of ["wann musst du arbeiten", "Was ist mit den Schuhen von Max?"]) expect(istAenderungsauftrag(t), t).toBe(false);
});
it("der verneinte Tag ist nicht der gefragte", () => { expect(satzKern("Wer ist am Dienstag in Musterstadt eingeteilt, nicht Montag?")).not.toMatch(/Montag/); expect(satzKern("Wer arbeitet nicht am Montag?")).toMatch(/Montag/); });
it("Steuerklasse : genau das Recht des Schirms « Löhne », keine eigene Liste", async () => {
  const { LESER } = await import("../leser/index.js"); const { ansichtenVon } = await import("../../../../roles.js"); const { BUERO_PROFILE } = await import("../../szenario.js"); const q = await import("node:fs");
  expect(q.readFileSync("src/lib/assistent/wissen/fragen/leser/leute1224.js", "utf8")).not.toMatch(/nur: \["lohn", "chefin", "master"\]/); expect(LESER["pers-f30"]).toBeTruthy();
  for (const p of BUERO_PROFILE) { const r = LESER["pers-f30"].leser({ f: { text: "steuerklasse", personen: [], zeit: {} }, drole: p, heute: "2026-12-16", leute: [{ id: "m1", name: "Alba Testmann", steuerklasse: "1" }], q: {} }); expect([p, r.recht !== true]).toEqual([p, ansichtenVon(p).includes("loehne")]); }
});
it("wer etwas wissen will, hört nie « nicht gemacht » ; ein Auftrag bleibt einer", async () => {
  const { istAenderungsauftrag: a } = await import("../../../auftragOffen1224.js");
  for (const s of ["darf der Teamleiter die Löhne sehen? hoffentlich nicht", "kannst du sagen welche Aufgaben von mir schon zu spät sind", "gibbet n wagen der doppelt vergeben is nächste woche", "wat muss ick alles freijebn, zeig ma schnell", "preis pro stunde kunde zwei, netto, jahr 2025 gegen 2026", "Unterkunft von Alba Testmann in der Nacht vom 24.12. auf den 25.12.2026 (Bereich Unterkünfte)", "Wurde der Vorschuss von Alba Testmann schon genehmigt und ausgezahlt? (Bereich Lohn)", "Wird die Schicht bezahlt", "Summe der Ausfalltage vom 01.01.2026 bis heute.", "Verlauf der Änderungen am Stundensatz von Alba Testmann: Person, neuer Wert.", "Durchschnittliche monatliche Kosten von Bus 6: Rate, Versicherung", "Empfänger, die die Unterweisung noch nicht gelesen haben.", "Leute, bei denen eine Zulage hinterlegt ist, mit Betrag."]) expect([s, a(s)]).toEqual([s, false]);
  for (const s of ["kannst du den Urlaub von Alba eintragen", "kunde zwei neue nummer 4711",  "skonto weg", "kunde zwei mahnen", "vorschuss 300 alba", "Lösch den Vorschuss (Bereich Lohn)", "die lampen, die kaputt sind, nachbestellen", "Bus 6, der ist kaputt, schreib das auf"]) expect([s, a(s)]).toEqual([s, true]);
});
it("die nächste Frage : ist die beste für dieses Profil gesperrt, antwortet nicht die zweitbeste", async () => {
  const { naheStellen } = await import("../index.js"); const w = { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } };
  const r = naheStellen("Wurde die Rechnung zum Auftrag A-9001 schon an den Kunden verschickt, und wann?", { drole: "projektmanager" }, w); expect((r && r.frage) || null).not.toBe("pro-f15");
});
