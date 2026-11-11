// REVUE 1111 · abwesenheit R1 — les Anträge portent `maId` (Krankmeldung née de
// la Durchführung), jamais `mitarbeiterId` : la couverture d'une Schicht doit
// reconnaître ce champ, et un appelant sans identifiant retombe sur le nom.
import { describe, it, expect } from "vitest";
import { deckendeAbwesenheit, abwesenheitsPruefer } from "../../modules/abwesenheit/deckung.js";

const KRANK_DF = { id: "k1", typ: "krank", name: "Bank Mann", maId: "m7", von: "2026-11-04", bis: "2026-11-04", status: "genehmigt" };

describe("R1 · deckung lit le `maId` de l'Antrag", () => {
  it("① appel par identifiant seul (porte du check-in) : l'Antrag à `maId` couvre son jour", () => {
    expect(deckendeAbwesenheit({ antraege: [KRANK_DF], maId: "m7", iso: "2026-11-04" })).toBe(KRANK_DF);
  });
  it("② un autre identifiant ne couvre pas, même nom", () => {
    expect(deckendeAbwesenheit({ antraege: [KRANK_DF], maId: "m8", name: "Bank Mann", iso: "2026-11-04" })).toBeNull();
  });
  it("③ un Einsatz SANS maId est couvert par le nom, même si l'Antrag porte un identifiant", () => {
    const abw = abwesenheitsPruefer({ antraege: [KRANK_DF, { ...KRANK_DF, id: "k2", maId: undefined, mitarbeiterId: "m9", name: "Zweite Frau" }] });
    expect(abw({ name: "Bank Mann", datum: "2026-11-04" })).toBe(KRANK_DF);
    expect(abw({ name: "Zweite Frau", datum: "2026-11-04" })?.id).toBe("k2");
    expect(abw({ name: "Bank Mann", datum: "2026-11-05" })).toBeNull();
  });
  it("④ inchangé : Antrag sans identifiant, appel par nom", () => {
    const a = { id: "u1", typ: "urlaub", name: "Ohne Id", von: "2026-11-04", status: "genehmigt" };
    expect(deckendeAbwesenheit({ antraege: [a], maId: "m1", name: "ohne  id", iso: "2026-11-04" })).toBe(a);
  });
});
