// Z0 · 24.12.2026 (V5 §7.4) — ce que le Planungsassistent lit, Josan le lui donne : plus de « Diese Frage kenne ich nicht ». Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:auftraege_katalog_1219": "an", "josan:buero_auftraege_1121": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE);
const { bueroBefehl, planFrage } = await import("../../modules/assistent/handelnBuero.js");
const { satzLesen, ART } = await import("../../modules/planenSmart/planung/saetze.js");
beforeEach(() => schalterLeserSetzen(() => KARTE));

const JETZT = new Date("2026-12-24T08:00:00Z"), MA = [{ id: "m1", name: "Enno Sandmark" }, { id: "m2", name: "Bruno Probst" }];
const week = { tag: "KW52", monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Musterstadt Gbf"), days: Array(7).fill({}), pers: [] }] };
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [week] } };
const karte = (satz, drole = "einsatzleiter") => bueroBefehl(satz, { welt: WELT, kontext: { drole, person: { name: "Eva Probe" } }, jetzt: JETZT });
// la phrase du concept · ce que le Planungsassistent en lit
const SAETZE = [
  ["Wie weit ist Enno Sandmark von Musterstadt?", ART.ENTFERNUNG], ["Wer wohnt am nächsten an Musterstadt?", ART.NAECHSTE], ["Welche Strecken sind nicht berechnet?", ART.STRECKEN],
  ["Warum Enno Sandmark und nicht Bruno Probst?", ART.WARUM], ["Bevorzuge diese Woche kurze Wege", ART.STRATEGIE], ["Zurück auf Ausgewogen", ART.STRATEGIE],
  ["Vergleiche die Variante günstig mit wenigste Änderungen", ART.VERGLEICH], ["Speichere die Variante", ART.MERKEN], ["Was fehlt, damit die Woche optimierbar ist?", ART.BEWERTBAR],
];

describe("Josan gibt dem Planungsassistenten, was der lesen kann", () => {
  it.each(SAETZE)("%s", (satz, art) => {
    expect(satzLesen(satz, { week, stammdaten: WELT.data.stammdaten }).art, "der Planungsassistent liest ihn").toBe(art);
    const b = karte(satz); expect(b && b.entwurf.art).toBe("plan-satz"); expect(b.auftrag.schritte[0].args.satz).toBe(satz); expect(b.wartetAufJa).toBe(true);
  });
  it("auch die Sätze, die wie eine reine Frage aussehen, gehen für die Einsatzleitung zum Plan ; für die Lohn nicht", () => {
    for (const [satz] of SAETZE) { expect(planFrage(satz, { drole: "einsatzleiter" }), satz).toBe(true); expect(planFrage(satz, { drole: "lohn" }), satz).toBe(false); }
    expect(planFrage("Wer arbeitet heute?", { drole: "einsatzleiter" })).toBe(false); expect(planFrage("Wer wohnt in Musterstadt?", { drole: "einsatzleiter" })).toBe(false);
  });
  it("wer den Plan nicht schreiben darf, bekommt die Karte nicht", () => { for (const [satz] of SAETZE) expect(karte(satz, "lohn"), satz).toBe(null); });
  it("andere Fragen bleiben bei Josan", () => {
    for (const satz of ["Wie weit ist es von der Unterkunft bis zur Baustelle?", "Welche Strecken fahren wir morgen?", "Vergleiche November mit Oktober beim Kraftstoff.", "Warum ist die Marge so schlecht?", "Was fehlt Enno Sandmark, um planbar zu sein?", "Wer wohnt in Musterstadt?"]) expect(karte(satz), satz).toBe(null);
  });
});
