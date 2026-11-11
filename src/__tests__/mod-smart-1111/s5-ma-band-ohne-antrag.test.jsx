// ============================================================
//  AUDIT D'UN DOMAINE · smart · 11.11.2026 — S5 : le bandeau MA sans Antrag : on écarte AVANT de couper à trois.
//  Banc de COMPORTEMENT (la fonction est jouée, le composant monté) ; monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { beifahrerMitarbeiterBand, BEIFAHRER_TEXT } from "../../lib/smart/beifahrerMitarbeiter.js";

describe("S5 · le bandeau du Mitarbeiter sans la phrase d'Antrag", () => {
  const antraege = [1, 2, 3].map((n) => ({ id: `an${n}`, typ: "vorschuss", status: "eingereicht", name: "Tessa Probe" }));
  const P = { data: { antraege }, person: { name: "Tessa Probe" }, welt: null, tab: "antr",
    vorschau: { dossiers: [{ stueck: { stand: "abgelaufen", name: "G25" } }] } };
  it("TÉMOIN : avec l'Antrag, trois phrases d'Antrag remplissent le bandeau", () => {
    const texte = beifahrerMitarbeiterBand(P).saetze.map((s) => s.text);
    expect(texte).toEqual([BEIFAHRER_TEXT.ANTRAG_OFFEN, BEIFAHRER_TEXT.ANTRAG_OFFEN, BEIFAHRER_TEXT.ANTRAG_OFFEN]);
  });
  it("sans l'Antrag, les autres phrases ne sont pas avalées par la coupe", () => {
    const b = beifahrerMitarbeiterBand({ ...P, ohneAntrag: true });
    const texte = b.saetze.map((s) => s.text);
    expect(texte).toContain(BEIFAHRER_TEXT.VORSCHAU_ABGELAUFEN);
    expect(texte).toContain(BEIFAHRER_TEXT.FILE_NICHT_GELESEN);
    expect(texte).not.toContain(BEIFAHRER_TEXT.ANTRAG_OFFEN);
    expect(b.grund).toBeNull();
  });
  it("la coupe à trois tient toujours", () => {
    const viele = { ...P, ohneAntrag: true, vorschau: { dossiers: [1, 2, 3, 4, 5].map((n) => ({ stueck: { stand: "abgelaufen", name: `N${n}` } })) } };
    expect(beifahrerMitarbeiterBand(viele).saetze.length).toBe(3);
  });
});
