// A5 (24.12.2026) — das Feld « Monat » beim Hochladen einer Lohnabrechnung. Erfundene Welt.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
const H = vi.hoisted(() => ({ an: true }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => H.an && k === "lohn:ablage_monat_1224" }));
const { ablageMonat, monatVorschlagen, vormonatVon } = await import("../ablageMonat1224.js");
afterEach(() => { H.an = true; });
const ruhe = () => new Promise((r) => setTimeout(r, 5));
/** Das Feld wie `useState` : der Wert, und der Setzer, der eine Funktion nimmt. */
const feld = (w = "2026-12") => { const f = { w, set: (x) => { f.w = typeof x === "function" ? x(f.w) : x; } }; return f; };
const oeffnen = async (zu, { fehler = false } = {}) => { const f = feld(); monatVorschlagen(f.w, f.set, async (m) => { if (fehler) throw new Error("Netz"); return zu.includes(m); }); await ruhe(); return f.w; };

describe("lohn:ablage_monat_1224", () => {
  it("der Vormonat, auch über den Jahreswechsel", () => { expect([vormonatVon("2026-12"), vormonatVon("2027-01"), vormonatVon("2026-10"), vormonatVon("")]).toEqual(["2026-11", "2026-12", "2026-09", ""]); });
  it("November zu, Dezember offen → November", async () => { expect(await oeffnen(["2026-10", "2026-11"])).toBe("2026-11"); });
  it("AUS → der laufende Monat, wie bisher", async () => { H.an = false; expect(await oeffnen(["2026-11"])).toBe("2026-12"); });
  it("Dezember schon zu, November noch offen, oder unlesbar → Dezember", async () => {
    expect([await oeffnen(["2026-11", "2026-12"]), await oeffnen(["2026-10"]), await oeffnen(["2026-11"], { fehler: true })]).toEqual(["2026-12", "2026-12", "2026-12"]);
  });
  it("wer inzwischen selbst gewählt hat, behält seinen Monat ; wer weg ist, bekommt nichts mehr", async () => {
    const f = feld(); monatVorschlagen(f.w, f.set, async (m) => { await ruhe(); return m === "2026-11"; }); f.set("2026-08"); await ruhe(); await ruhe(); await ruhe(); expect(f.w).toBe("2026-08");
    const g = feld(); const auf = monatVorschlagen(g.w, g.set, async (m) => m === "2026-11"); auf(); await ruhe(); expect(g.w).toBe("2026-12");
  });
  it("Januar : der geschlossene Dezember", async () => { expect(await ablageMonat("2027-01", async (m) => m === "2026-12")).toBe("2026-12"); });
  it("die Seite benutzt ihn für ihr Feld « Monat »", () => {
    const s = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8"), i = s.indexOf("function LohnView(");
    expect(s.slice(i, i + 700)).toContain("const[monat,setMonat]=useState(ft3Monat(ft3()));useAblageMonat(monat,setMonat);");
  });
});
