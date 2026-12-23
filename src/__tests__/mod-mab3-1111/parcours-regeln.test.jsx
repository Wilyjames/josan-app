// MOD-MAB3 13–16 · les règles des corrections des parcours 003 et 004, sans navigateur (les gestes eux-mêmes : p003-*.test.*,
// p004-ma-material-browser.test.js). Monde inventé.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { setDemo } from "../../lib/storage.js";
import { belegZahlGrund } from "../../modules/maB3/tankBeleg.js";
import { teilRest, teilMax } from "../../modules/maB3/materialUebergabe.js";
import { verlaufEtikett, gegenbuchungAblehnung } from "../../modules/maB3/verlaufFenster.js";
import { rueckTasteEinrichten } from "../../modules/maB3/rueckTaste.js";

const inventar = [{ id: "a1", name: "Signalhorn", kategorie: "sonstiges", einheit: "Stück", bestand: 20 }, { id: "a2", name: "Funkgerät", kategorie: "sonstiges", einheit: "Stück", bestand: 20 }];
const aus = (id, artikelId, menge, mehr = {}) => ({ id, typ: "ausgabe", artikelId, menge, baustelle: "BS-1", empfaenger: "MA-90", empfaengerId: "ma-90", wer: "Lager", ts: "2026-11-05T08:00:00Z", ...mehr });
let MAT = { laedt: false, inventar, bewegungen: [], rueckgaben: [] };
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => MAT }));
vi.mock("../../modules/material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));
vi.mock("../../modules/material/components/MaterialScan.jsx", () => ({ default: () => null }));
beforeAll(() => { setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-06T09:00:00Z")); });
afterAll(() => vi.useRealTimers());
const schirm = async (bewegungen) => { MAT = { laedt: false, inventar, bewegungen, rueckgaben: [] }; const { default: MaterialMa } = await import("../../modules/maB3/MaterialMa.jsx");
  return renderToStaticMarkup(<MaterialMa maName="MA-90" maId="ma-90" weeks={[]} />); };

describe("P003-F2 · eine abgelehnte Zahl schließt den Versand", () => {
  it("belegZahlGrund : Betrag oder km-Stand ungültig → Grund ; beides gültig → nichts", () => {
    expect(belegZahlGrund({})).toBe(""); expect(belegZahlGrund(null)).toBe(""); expect(belegZahlGrund({ betrag: false, km: false })).toBe("");
    expect(belegZahlGrund({ betrag: true })).toMatch(/Keine gültige Zahl/);
    expect(belegZahlGrund({ km: true })).toMatch(/Keine gültige Zahl/);
  });
});

describe("P004-05 · « Abgelehnt (geht zurück) »", () => {
  it("nur für eine gültige Menge eine Zahl, sonst « — »", () => {
    expect(teilRest("1", 2, 2)).toBe(1);
    expect(teilRest("2,0", 6, 6)).toBe(4);
    for (const roh of ["", "-1", "1.5", "99999", "2", "0", "abc", null]) expect(teilRest(roh, 2, 2)).toBe("—");
  });
});

describe("P004-04 · keine Teilannahme für EIN Stück", () => {
  it("teilMax(1, 1) = 0 → der Knopf fehlt ; bei 2 Stück ist er da ; Alles / Ablehnen bleiben", async () => {
    expect(teilMax(1, 1)).toBe(0); expect(teilMax(2, 2)).toBe(1);
    const eins = await schirm([aus("u1", "a1", 1, { uebergabeArt: "depot" })]);
    expect(eins).toContain('data-v="u1|all"'); expect(eins).toContain('data-v="u1|ab"'); expect(eins).not.toContain('data-v="u1|teil"');
    const zwei = await schirm([aus("u2", "a2", 2, { uebergabeArt: "depot" })]);
    expect(zwei).toContain('data-v="u2|teil"');
  });
});

describe("P004-03 · Verlauf einer abgelehnten Übergabe", () => {
  it("verlaufEtikett : jede Art hat ihr Wort", () => {
    expect(verlaufEtikett({ typ: "ausgabe" })).toBe("mitgenommen");
    expect(verlaufEtikett({ typ: "ausgabe", annahme: "abgelehnt" })).toBe("Übergabe abgelehnt");
    expect(verlaufEtikett({ typ: "ausgabe", annahme: "teilweise" })).toBe("mitgenommen");
    expect([verlaufEtikett({ typ: "verlust" }), verlaufEtikett({ typ: "schaden" })]).toEqual(["als Verlust gebucht", "als Schaden gebucht"]);
    expect(verlaufEtikett({ typ: "rueckgabe" })).toBe("zurückgebracht");
    expect(verlaufEtikett({ typ: "rueckgabe", quelle: "teilannahme" })).toBe("nicht angenommen");
    expect(verlaufEtikett({ typ: "rueckgabe", quelle: "storno" })).toBe("Ausgabe storniert");
    expect(verlaufEtikett({ typ: "rueckgabe", quelle: "fehlschlag" })).toBe("Ausgabe fehlgeschlagen");
    expect([verlaufEtikett({ typ: "pruefung", status: "akzeptiert" }), verlaufEtikett({ typ: "pruefung", status: "abgelehnt" }), verlaufEtikett({ typ: "pruefung", status: "pruefung" })])
      .toEqual(["Rückgabe akzeptiert", "Rückgabe abgelehnt", "Rückgabe in Prüfung"]);
    expect(gegenbuchungAblehnung({ typ: "rueckgabe", quelle: "annahme_abgelehnt" })).toBe(true);
    expect(gegenbuchungAblehnung({ typ: "rueckgabe", quelle: "teilannahme" })).toBe(false);
    expect(gegenbuchungAblehnung({ typ: "ausgabe", annahme: "abgelehnt" })).toBe(false);
  });
  it("Schirm : EINE Zeile « Übergabe abgelehnt », weder « mitgenommen » noch « zurückgebracht »", async () => {
    const h = await schirm([aus("u1", "a1", 1, { uebergabeArt: "depot", annahme: "abgelehnt", annahmeGrund: "lag nicht da" }),
      { id: "g1", typ: "rueckgabe", artikelId: "a1", menge: 1, baustelle: "BS-1", wer: "MA-90", quelle: "annahme_abgelehnt", annahmeVon: "u1", ts: "2026-11-05T09:00:00Z" }]);
    const verl = h.slice(h.indexOf("Mein Verlauf"));
    expect(h).toContain("Mein Verlauf (1)");
    expect(verl).toContain(">Übergabe abgelehnt<");
    expect(verl).not.toMatch(/>mitgenommen<|>zurückgebracht</);
    expect(h).toContain("Noch bei mir (0)");
  });
});

describe("P004-08 · die Rücktaste schließt die Ansicht, statt Material zu verlassen", () => {
  const fenster = () => { const h = {}; const stapel = [{ idx: 0 }];
    const win = { history: { get state() { return stapel[stapel.length - 1]; }, pushState: (s) => { stapel.push(s); }, back: () => { stapel.pop(); if (h.popstate) h.popstate({}); } },
      addEventListener: (t, f) => { h[t] = f; }, removeEventListener: (t, f) => { if (h[t] === f) delete h[t]; } };
    return { win, stapel, h }; };
  it("Öffnen legt EINEN Eintrag (gleiche Adresse, Zustand des Routers bewahrt) ; die Rücktaste schließt einmal", () => {
    const f = fenster(); let zu = 0; rueckTasteEinrichten(f.win, () => { zu++; });
    expect(f.stapel.length).toBe(2); expect(f.stapel[1].idx).toBe(0); expect(f.stapel[1].maB3Vue).toBe(true);
    f.win.history.back();
    expect(zu).toBe(1); expect(f.stapel.length).toBe(1); expect(f.h.popstate).toBeUndefined();
  });
  it("« ‹ Material » verbraucht denselben Eintrag : danach liegt keiner mehr dahinter", () => {
    const f = fenster(); let zu = 0; const r = rueckTasteEinrichten(f.win, () => { zu++; });
    r.schliessen();
    expect(zu).toBe(1); expect(f.stapel.length).toBe(1);
    r.schliessen(); expect(zu).toBe(1);
  });
  it("ohne Fenster (Server, Bänke) : direkt schließen", () => {
    let zu = 0; rueckTasteEinrichten(null, () => { zu++; }).schliessen(); expect(zu).toBe(1);
  });
});
