// MA-TELEFON 23.12 — « Alle Mitarbeiter » und Gruppen : ohne Netz wartet die Nachricht, statt abgelehnt zu werden.
import { describe, it, expect, afterEach } from "vitest";
import { kanalWarten } from "../kanalWarten.js";
import { warteliste } from "../../../lib/warteliste.js";

const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const weg = async () => { throw new Error("TypeError: Failed to fetch"); };
afterEach(() => kanalWarten._banc(null));

describe("kanalWarten", () => {
  it("zwei Nachrichten warten und kommen in ihrer Reihenfolge an, je einmal", async () => {
    const lager = speicher(); kanalWarten._banc({ lager, uid: "u1", senden: weg });
    expect(await kanalWarten.sendenOderWarten({ id: "a", art: "alle", text: "eins", zitat: null })).toEqual({ wartet: true });
    await kanalWarten.sendenOderWarten({ id: "b", art: "gruppe", gruppe: "g1", text: "zwei" });
    await kanalWarten.sendenOderWarten({ id: "b", art: "gruppe", gruppe: "g1", text: "zwei" });   // derselbe Tipp noch einmal
    expect((await kanalWarten.wartende()).map((e) => e.id)).toEqual(["a", "b"]);
    const an = []; kanalWarten._banc({ lager, uid: "u1", senden: async (e) => { an.push(e.id); } });
    const [x, y] = await Promise.all([kanalWarten.nachholen(), kanalWarten.nachholen()]); expect([x, y]).toEqual([2, 2]);
    expect(an).toEqual(["a", "b"]); expect(lager.length).toBe(0);
  });
  it("fällt das Netz beim Nachsenden wieder weg, bleibt der Rest liegen", async () => {
    const lager = speicher(); const w = warteliste({ vor: "t:", senden: weg }); w._banc({ lager, uid: "u1" });
    await w.sendenOderWarten({ id: "a" }); await w.sendenOderWarten({ id: "b" });
    let n = 0; w._banc({ lager, uid: "u1", senden: async () => { if (n++) throw new Error("Failed to fetch"); } });
    expect(await w.nachholen()).toBe(1); expect((await w.wartende()).map((e) => e.id)).toEqual(["b"]);
  });
  it("der Schirm hört von jeder Änderung", async () => {
    const lager = speicher(); kanalWarten._banc({ lager, uid: "u1", senden: weg }); let n = 0; const ab = kanalWarten.auf(() => { n++; });
    await kanalWarten.sendenOderWarten({ id: "a", art: "alle", text: "x" }); await kanalWarten.verwerfen("a"); ab(); expect(n).toBe(2);
  });
});
