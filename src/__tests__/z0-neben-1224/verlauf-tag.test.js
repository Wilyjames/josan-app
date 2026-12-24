// Z0 · 24.12.2026 — « Erzähl mir den Verlauf von gestern » : der genannte Tag gilt, nicht « die letzten Aktionen » von heute. Erfundene Einträge.
import { describe, it, expect, vi } from "vitest";
vi.mock("../../lib/roles.js", async (orig) => ({ ...(await orig()), ansichtenVon: () => ["verlauf"] }));
const { wissenStellen } = await import("../../lib/assistent/wissen/stellen.js");
const K = { drole: "chefin" };
const e = (ts, akteur) => ({ ts, domaene: "projekte", aktion: "projekt_angelegt", akteur });
const welt = { jetzt: "2026-12-24T12:00:00Z", data: { weeks: [] }, wissen: { kfVerlauf: [e("2026-12-24T09:00:00Z", "Heute Eins"), e("2026-12-23T10:00:00Z", "Gestern Eins"), e("2026-12-23T11:00:00Z", "Gestern Zwei"), e("2026-12-21T10:00:00Z", "Montag Eins")] } };
const frag = (q, w = welt) => { const a = wissenStellen(q, K, w).antwort; return { kopf: a.kopf, zeilen: a.zeilen.map((z) => z.text).join("\n") }; };
describe("Verlauf eines genannten Tages", () => {
  it("gestern : nur die Einträge von gestern, mit ihrer Zahl", () => {
    const a = frag("Erzähl mir den Verlauf von gestern."); expect(a.kopf).toBe("23.12.2026: 2 Aktionen im Verlauf:"); expect(a.zeilen).toContain("Gestern Eins"); expect(a.zeilen).toContain("Gestern Zwei"); expect(a.zeilen).not.toContain("Heute Eins"); expect(a.zeilen).not.toContain("Montag Eins");
  });
  it("heute, vorgestern : ebenso ; ein Tag ohne Eintrag sagt es, ohne die anderen Tage zu zeigen", () => {
    expect(frag("Zeig mir den Verlauf von heute").kopf).toBe("24.12.2026: 1 Aktion im Verlauf:");
    const v = frag("Zeig mir den Verlauf von vorgestern"); expect(v.kopf).toBe("Am 22.12.2026 steht im Verlauf keine Aktion."); expect(v.zeilen).toBe("");
  });
  it("ohne Tag : wie bisher, die letzten Aktionen", () => { const a = frag("Zeig mir den Verlauf"); expect(a.kopf).toMatch(/letzten Aktionen/); expect(a.zeilen).toContain("Heute Eins"); expect(a.zeilen).toContain("Montag Eins"); });
  it("S2 : eine genannte Person : nur was sie betrifft oder selbst tat ; nie eine E-Mail-Adresse", () => {
    const w = { ...welt, data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }] } }, ma: { stamm: [{ id: "m1", name: "Max Muster" }] }, wissen: { kfVerlauf: [{ ...e("2026-12-24T09:00:00Z", "eva.probe@uebung.example"), zu: ["Max Muster"] }, e("2026-12-24T08:00:00Z", "Max Muster"), { ...e("2026-12-24T07:00:00Z", "Fremd Eins"), zu: ["m9"] }, { ...e("2026-12-24T06:00:00Z", "Id Eins"), zu: ["m1"] }] } };
    const a = wissenStellen("Zeig mir den Verlauf von Max Muster in dieser Woche", K, w).antwort, t = a.zeilen.map((z) => z.text).join("\n"); expect(a.kopf).toBe("Die letzten Aktionen zu Max Muster:"); expect(t).toContain("Eva Probe"); expect(t).not.toContain("@"); expect(t).toContain("Max Muster"); expect(t).toContain("Id Eins"); expect(t).not.toContain("Fremd Eins");
  });
});
