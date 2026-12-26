// Z2 26.12.2026 — DER ANLAUF : Regeln und Leser werden in Ruhe vorbereitet, und nichts ändert sich dabei.
import { beforeEach, describe, expect, it, vi } from "vitest";
let A; beforeEach(async () => { vi.resetModules(); A = await import("../anlauf1226.js"); });
const uhr = () => { let t = 1e6; return { jetzt: () => (t += 1), vor: (ms) => { t += ms; } }; };

describe("anlauf", () => {
  it("gibt die Liste unverändert zurück und findet jede Regel darin einmal", () => {
    const a = /a/u, b = /b/giu, c = /c/u, l = [[a, "x"], [b, () => 1, { nie: c }], , [a]];   // eslint-disable-line no-sparse-arrays
    expect(A.anlauf(l)).toBe(l); expect(A.regeln()).toEqual([a, b, c]); const m = /m/u, n = /n/u; A.anlauf([m], "ma"); A.anlauf([n], "buero"); expect(A.regeln("ma")).toEqual([a, b, c, m]); expect(A.regeln("buero")).toEqual([a, b, c, n]);
  });
  it("jede Regel, die jeden Satz prüft, kommt zweimal dran, in Stücken ; ihr Stand bleibt. Eine mit festem Anfang wartet auf ihren Satz", async () => {
    const l = Array.from({ length: 40 }, (_, i) => new RegExp(`\\p{L}*w${i}`, "giu")); l[3].lastIndex = 7; let n = 0, stuecke = 0; for (const r of l) { const t = r.test.bind(r); r.test = (s) => { n += 1; return t(s); }; }
    const fest = /^wer ist/iu; let f0 = 0; fest.test = () => { f0 += 1; return false; }; A.anlauf([l, fest]); expect(await A.anlaufen({ jetzt: uhr().jetzt, ruhe: (f) => { stuecke += 1; setTimeout(f, 0); } })).toBe(true);
    expect(n).toBe(80); expect(f0).toBe(0); expect(stuecke).toBeGreaterThan(5); expect(l[3].lastIndex).toBe(7); expect(l[0].lastIndex).toBe(0);
  });
  it("die Leser : jeder einmal ; steht ein Satz im Feld, hört es auf und macht später dort weiter", async () => {
    const u = uhr(), tat = []; let darf = true; const schritte = [0, 1, 2, 3].map((i) => () => { tat.push(i); if (i === 1) darf = false; if (i === 2) throw new Error("bricht"); }), o = { jetzt: u.jetzt, ruhe: (f) => setTimeout(f, 0), schritte, darf: () => darf };
    expect(await A.anlaufen(o)).toBe(false); expect(tat).toEqual([0, 1]);
    darf = true; expect(await A.anlaufen(o)).toBe(true); expect(tat).toEqual([0, 1, 2, 3]);
    expect(await A.anlaufen(o)).toBe(false); u.vor(A.WIEDER_MS); expect(await A.anlaufen(o)).toBe(true); expect(tat).toHaveLength(4);
  });
  it("die Daten sind noch unterwegs : es wartet und verbraucht keinen Schritt", async () => {
    let n = 0, getan = 0; expect(await A.anlaufen({ ruhe: (f) => setTimeout(f, 0), schritte: [() => { getan += 1; }], darf: () => (n++ < 2 ? "warte" : true) })).toBe(true); expect(n).toBe(3); expect(getan).toBe(1);
  });
  it("jemand schreibt : die kleinen Schritte gehen weiter, der große wartet, bis das Feld leer ist", async () => {
    let n = 0; const tat = [], gross = Object.assign(() => tat.push(`groß ${n}`), { schwer: true }); expect(await A.anlaufen({ ruhe: (f) => setTimeout(f, 0), schritte: [() => tat.push("klein"), gross], darf: () => (n++ < 3 ? "leicht" : true) })).toBe(true); expect(tat).toEqual(["klein", "groß 4"]);
  });
  it("läuft nie zweimal zugleich", async () => { const o = { ruhe: (f) => setTimeout(f, 0) }, a = A.anlaufen(o); expect(await A.anlaufen(o)).toBe(false); expect(await a).toBe(true); });
});

describe("die Leser", () => {
  it("keiner bricht mit einer leeren Welt, keiner schreibt oder holt etwas", async () => {
    const holt = vi.fn(() => Promise.reject(new Error("nie"))), alt = globalThis.fetch; globalThis.fetch = holt;
    try { const { leserSchritte, UEBUNG } = await import("../../../modules/assistent/anlaufLeser1226.js"); const l = leserSchritte(() => ({ welt: { data: { weeks: [], stammdaten: { mitarbeiter: [], kunden: [] } } }, kontext: { drole: "chefin", person: { name: "Muster Büro" } }, jetzt: new Date("2026-12-26T12:00:00Z") }));
      expect(UEBUNG).toHaveLength(2); expect(l.length).toBeGreaterThan(40); for (const f of l) expect(f).not.toThrow(); for (const f of leserSchritte(() => null)) expect(f).not.toThrow(); expect(holt).not.toHaveBeenCalled();
    } finally { globalThis.fetch = alt; }
  }, 60000);
});
