// Z0 (24.12.2026, COORD : die Rechte von Ende zu Ende) — was in der montierten App noch daneben ging. Alles erfunden, heute ist der 16.12.2026.
import { describe, it, expect } from "vitest";
import { frag, mit, id, text } from "./hilfe-neu-1224.js"; import { relaisVorschlagen } from "../../../staffelstab.js";
describe("Rechte, von Ende zu Ende", () => {
  it("Was hat sich im Plan geändert : jedes Profil dieselbe Frage, nie die Projekte", () => { for (const d of ["einsatzleiter", "chefin", "projektmanager", "teamleiter", "qm"]) for (const q of ["Was hat sich seit gestern im Plan geändert?", "Was wurde diese Woche im Plan geändert?"]) expect([d, q, id(frag(d, q))]).toEqual([d, q, "plan-f10"]); });
  it("eine Stunde einer Person : kein Betrag, für wen es zu ist ; die Lohnbuchhaltung kann es", () => {
    for (const d of ["einsatzleiter", "verwaltung", "projektmanager", "statistiker", "qm"]) for (const q of ["Wie viel kostet eine Stunde von Max Muster?", "Was kostet Max Muster pro Stunde?"]) { const e = frag(d, q); expect([d, q, id(e), e.refus && e.refus.code]).toEqual([d, q, "lohn-f17", "kein_recht"]); expect(text(e)).not.toMatch(/€/); }
    expect(id(frag("chefin", "Wie viel kostet eine Stunde von Max Muster?"))).toBe("lohn-f17");
  });
  it("der Verlauf einer Person : was sie betrifft, nicht alle", () => {
    const V = mit("verlauf", [{ ts: "2026-12-14T08:00:00Z", domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: "", maId: "m1", maName: "", akteur: "Muster Planerin" }, { ts: "2026-12-14T09:00:00Z", domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: "", maId: "m2", maName: "", akteur: "muster@beispiel.test" }]);
    const e = frag("chefin", "Zeig mir den Verlauf von Max Muster", V); expect(id(e)).toBe("dok-f3"); expect(e.antwort.kopf).toBe("Letzte 30 Tage: 1 Änderung zu Max Muster."); expect(text(e)).not.toMatch(/Ben|@/); expect(text(frag("master", "Verlauf von Beispiel Ben", V))).toContain("Konto ohne Namen");
  });
  it("eine Zahl für alle, die sie sehen dürfen", () => { const G = mit("gfWartet", [{ titel: "Rechnung fehlt", anzahl: 2, frist: "" }, { titel: "Angebot", anzahl: 1, frist: "" }, { titel: "Frist morgen: Rechnung fehlt", anzahl: 4, frist: "" }, { titel: "Nachweis fehlt — Erinnerung", anzahl: 5, frist: "" }]); expect(text(frag("chefin", "Wie viele Entscheidungen warten auf die Geschäftsführung?", G))).toContain("Dazu kommen 9 Erinnerungen an Fristen."); for (const d of ["teamleiter", "chefin", "master", "qm"]) expect([d, frag(d, "Wie viele Entscheidungen warten auf die Geschäftsführung?", G).antwort.kopf]).toEqual([d, "3 Entscheidungen warten auf die Geschäftsführung."]); });
  it("wer nicht darf, dem wird gesagt, wer es kann, und angeboten zu fragen", () => { const e = frag("qm", "Mach die letzte Stufe vom Zwilling rückgängig"), r = relaisVorschlagen(null, { profil: "qm", refus: e.refus, ansicht: "zwilling_regler", frage: "x" }); expect(r.an).toEqual(["chefin", "master"]); expect(r.meldung).toBeTruthy(); });
});
