// ============================================================
//  MESURE · ligne 76 (13.12.2026) — les heures en jeu de chaque fait, déposées au serveur sous zwilling:messung_alles_1213.
//  AUS : rien n'est calculé ni envoyé. AN : la mesure du plan (effekt.js), jamais un zéro inventé, au plus un dépôt par
//  minute et seulement ce qui a changé. À jouer en UTC puis en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const KEY = "zwilling:messung_alles_1213";
async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return import("../stundenAbgleich.js");
}
afterEach(() => { vi.resetModules(); });

const SCH = [
  { id: "a", sid: "S1", iso: "2026-12-14", stunden: 8, baustelle: "A7", name: "Fahrer Eins", geplant: true },
  { id: "b", sid: "S1", iso: "2026-12-14", stunden: 7.5, baustelle: "A7", name: "Fahrer Zwei", geplant: true },
  { id: "c", sid: "S2", iso: "2026-12-15", stunden: 6, baustelle: "B3", name: "Fahrer Eins", geplant: true },
];
const FAKTEN = [
  { id: "kompass:x", quelle: "kompass", titel: "Schicht ohne Bestätigung", daten: { sid: "S1" } },
  { id: "ereignis:y", quelle: "ereignis", titel: "Baustelle B3", daten: { baustelle: "B3", tag: "2026-12-15" } },
  { id: "netz:z", quelle: "netz", titel: "Ablauf wartet", daten: {} },
];

describe("ligne 76", () => {
  it("la mesure : les heures du plan, les faits sans heures connues ne partent pas", async () => {
    const A = await lade({ [KEY]: "an" });
    expect(A.stundenMessungen(FAKTEN, SCH, { heute: "2026-12-13" })).toEqual([{ id: "kompass:x", h: 15.5, schichten: 2 }, { id: "ereignis:y", h: 6, schichten: 1 }]);
    expect(A.stundenMessungen(FAKTEN, null)).toEqual([]);
  });
  it("AUS (absente, « aus ») : rien n'est envoyé", async () => {
    for (const karte of [{}, { [KEY]: "aus" }]) {
      const A = await lade(karte);
      const p = { stundenSetzen: vi.fn(async () => ({ gespeichert: 2 })) };
      expect(await A.stundenAbgleichen(FAKTEN, SCH, { porten: p })).toBe(null);
      expect(p.stundenSetzen).not.toHaveBeenCalled();
    }
  });
  it("A4 24.12 : le plan pas entièrement lu : aucune heure ne part ; lu, elles partent", async () => {
    const A = await lade({ [KEY]: "an" }), { wocheUngelesenMelden, wocheGelesen } = await import("../../../../lib/planUngelesen.js"); A._abgleichZuruecksetzen();
    const p = { stundenSetzen: vi.fn(async () => ({ gespeichert: 2 })) }; wocheUngelesenMelden("14.12-20.12.26");
    expect(await A.stundenAbgleichen(FAKTEN, SCH, { porten: p, heute: "2026-12-13" })).toBe(null); expect(p.stundenSetzen).not.toHaveBeenCalled();
    wocheGelesen("14.12-20.12.26"); expect(await A.stundenAbgleichen(FAKTEN, SCH, { porten: p, heute: "2026-12-13" })).toEqual({ gespeichert: 2 });
  });
  it("AN : un dépôt, puis rien avant une minute ; ensuite seulement ce qui a changé ; un refus se réessaie", async () => {
    const A = await lade({ [KEY]: "an" });
    A._abgleichZuruecksetzen();
    const p = { stundenSetzen: vi.fn(async () => ({ gespeichert: 2 })) };
    const t0 = 1_000_000_000_000;
    expect(await A.stundenAbgleichen(FAKTEN, SCH, { porten: p, jetzt: t0, heute: "2026-12-13" })).toEqual({ gespeichert: 2 });
    expect(await A.stundenAbgleichen(FAKTEN, [...SCH, { ...SCH[2], id: "d" }], { porten: p, jetzt: t0 + 1000 })).toBe(null);
    expect(await A.stundenAbgleichen(FAKTEN, SCH, { porten: p, jetzt: t0 + 61000 })).toBe(null);
    const mehr = [...SCH, { ...SCH[2], id: "d", name: "Fahrer Drei" }];
    await A.stundenAbgleichen(FAKTEN, mehr, { porten: p, jetzt: t0 + 122000 });
    expect(p.stundenSetzen).toHaveBeenCalledTimes(2);
    expect(p.stundenSetzen.mock.calls[1][0]).toEqual([{ id: "ereignis:y", h: 12, schichten: 2 }]);
    const nein = { stundenSetzen: vi.fn(async () => ({ fehler: true, code: "42501" })) };
    A._abgleichZuruecksetzen();
    await A.stundenAbgleichen(FAKTEN, SCH, { porten: nein, jetzt: t0 });
    await A.stundenAbgleichen(FAKTEN, SCH, { porten: nein, jetzt: t0 + 61000 });
    expect(nein.stundenSetzen).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(p.stundenSetzen.mock.calls)).not.toMatch(/Fahrer/);
  });
});
