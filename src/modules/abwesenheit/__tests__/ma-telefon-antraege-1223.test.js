// MA-TELEFON 23.12.2026 — « Meine Anträge » : la période une seule fois ; une demande encore sur le téléphone dit « wartet auf Netz ».
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const ls = new Map();
vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
const { zeitraumZusatz } = await import("../zeitraumZusatz.js");
const S = await import("../../../lib/storage.js");
const { createElement: el } = await import("react"); const { renderToStaticMarkup } = await import("react-dom/server");
const Wartet = (await import("../../../components/WartetAufNetz.jsx")).default;
beforeEach(() => ls.clear()); afterAll(() => vi.unstubAllGlobals());
describe("Meine Anträge", () => {
  it("la période ne se répète pas", () => {
    expect(zeitraumZusatz({ von: "2026-12-28", bis: "2026-12-29", detail: "Krank 28.12.2026 – 29.12.2026" })).toBe("");
    expect(zeitraumZusatz({ von: "2026-12-28", bis: "2026-12-29", detail: "Krank 2026-12-28" })).toBe("");
    expect(zeitraumZusatz({ von: "2027-02-01", bis: "2027-02-05", detail: "Urlaub" })).toBe(" · 01.02.2027 – 05.02.2027");
    expect(zeitraumZusatz({ von: "2027-02-01", bis: "2027-02-01", detail: "Urlaub" })).toBe(" · 01.02.2027");
    expect(zeitraumZusatz({ detail: "x" })).toBe("");
  });
  it("neuve en file : attend ; ancienne : son état ; file vide : rien", () => {
    S.setDemo(false);
    ls.set("ausstand:schreiben", JSON.stringify({ "state:antraege": { json: JSON.stringify([{ id: "a", s: 1 }, { id: "neu" }]), ts: 1, grund: "netz" } }));
    ls.set("ausstand:basis", JSON.stringify({ "state:antraege": JSON.stringify([{ id: "a", s: 1 }]) }));
    expect(["a", "neu", "x", null].map((id) => S.zeileWartet("state:antraege", id))).toEqual([false, true, false, false]);
    expect(renderToStaticMarkup(el(Wartet, { schluessel: "state:antraege", id: "a" }, "Eingereicht"))).toBe("Eingereicht");
    ls.set("ausstand:schreiben", "{}"); expect(S.zeileWartet("state:antraege", "neu")).toBe(false);
  });
  it("Vorschuss, Tausch (liste « antraege » dans un objet) : même règle", () => {
    S.setDemo(false);
    ls.set("ausstand:schreiben", JSON.stringify({ "state:sonstige_antraege": { json: JSON.stringify({ antraege: [{ id: "a" }, { id: "neu" }], checkins: [] }), ts: 1, grund: "netz" } }));
    ls.set("ausstand:basis", JSON.stringify({ "state:sonstige_antraege": JSON.stringify({ antraege: [{ id: "a" }] }) }));
    expect(["a", "neu"].map((id) => S.zeileWartet("state:sonstige_antraege", id, "antraege"))).toEqual([false, true]);
    expect(renderToStaticMarkup(el(Wartet, { schluessel: "state:sonstige_antraege", liste: "antraege", id: "a" }, "beantragt"))).toBe("beantragt");
  });
});
