// ============================================================
//  LOT C · 03.11.2026 — lib/kvEigen.js eigenLesen : dieselbe Part für
//  dasselbe Konto, schon unterwegs → EIN Aufruf ; anderes Konto, ohne
//  « teilen », nach der Antwort oder nach einem Fehler : neu gelesen.
// ============================================================
import { describe, it, expect } from "vitest";
import { eigenLesen } from "../../lib/kvEigen.js";

function client() {
  const aufrufe = [];
  return {
    aufrufe,
    rpc(name, args) {
      let fertig;
      const p = new Promise((res) => { fertig = res; });
      aufrufe.push({ name, args, fertig });
      return p;
    },
  };
}
const antwort = (wert) => ({ data: { value: JSON.stringify(wert), version: 7 }, error: null, status: 200 });

describe("LOT C · eigenLesen teilt nur die laufende Lesung desselben Kontos", () => {
  it("zwei Leser, ein Konto : ein Aufruf, dieselbe Part", async () => {
    const c = client();
    const a = eigenLesen(c, "state:zeitbefunde", { teilen: "u1" });
    const b = eigenLesen(c, "state:zeitbefunde", { teilen: "u1" });
    await Promise.resolve();
    expect(c.aufrufe.length).toBe(1);
    c.aufrufe[0].fertig(antwort({ a: 1 }));
    expect(await a).toEqual({ value: '{"a":1}', version: 7, da: true });
    expect(await b).toEqual(await a);
    // danach : nichts gemerkt, die nächste Lesung fragt wieder
    const d = eigenLesen(c, "state:zeitbefunde", { teilen: "u1" });
    await Promise.resolve();
    expect(c.aufrufe.length).toBe(2);
    c.aufrufe[1].fertig(antwort({ a: 2 }));
    expect((await d).value).toBe('{"a":2}');
  });
  it("anderes Konto, anderer Schlüssel oder ohne teilen : je ein Aufruf", async () => {
    const c = client();
    const l = [eigenLesen(c, "state:msgs", { teilen: "u1" }), eigenLesen(c, "state:msgs", { teilen: "u2" }),
      eigenLesen(c, "state:anwesen", { teilen: "u1" }), eigenLesen(c, "state:msgs"), eigenLesen(c, "state:msgs")];
    await Promise.resolve();
    expect(c.aufrufe.length).toBe(5);
    c.aufrufe.forEach((x, i) => x.fertig(antwort({ i })));
    expect((await Promise.all(l)).map((t) => JSON.parse(t.value).i)).toEqual([0, 1, 2, 3, 4]);
  });
  it("ein Fehler erreicht beide Leser und wird nicht gemerkt", async () => {
    const c = client();
    const a = eigenLesen(c, "state:msgs", { teilen: "u1" });
    const b = eigenLesen(c, "state:msgs", { teilen: "u1" });
    await Promise.resolve();
    c.aufrufe[0].fertig({ data: null, error: { code: "57014", message: "timeout" }, status: 500 });
    await expect(a).rejects.toMatchObject({ code: "57014" });
    await expect(b).rejects.toMatchObject({ code: "57014" });
    const d = eigenLesen(c, "state:msgs", { teilen: "u1" });
    await Promise.resolve();
    expect(c.aufrufe.length).toBe(2);
    c.aufrufe[1].fertig(antwort([]));
    expect((await d).value).toBe("[]");
  });
});
