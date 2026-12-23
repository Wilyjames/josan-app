// P3 (23.12.2026) — la carte « Aufträge des Zwillings » dans « Mein Zwilling » (page Fokus, celle de la production) : les ordres des
// projets seulement, lisibles ; clé AUS : rien, et rien n'est lu. Sans elle, personne ne pouvait dire Ja, Nein ou Einspruch.
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
const { R } = vi.hoisted(() => ({ R: { n: 0, an: false } }));
vi.mock("../../lib/vernetzung/ausfuehren.js", async (orig) => { const o = await orig(); return { ...o, faelligeAusfuehren: async () => ({ gelesen: 0 }), AUFTRAG_PORTEN: { ...o.AUFTRAG_PORTEN, lesen: async () => { R.n += 1; return [
  { id: "1", geste: "pj.projekte.ablauf.nachtragKreislauf.nachtragStatusSetzen", status: "wartet_ja", entwurf: { id: "geheim-1", nr: "N-1", von: "erfasst", status: "pruefung", notiz: "x", leer: "" } },
  { id: "2", geste: "vw.andere", status: "wartet_ja", entwurf: {} }]; } } }; });
vi.mock("../../lib/vernetzung/lauf.js", async (orig) => ({ ...(await orig()), wirkungLaden: async () => [], vernetzungLauf: async () => ({}), wirkungAn: () => R.an }));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import MeinZwillingFokus from "../../modules/tagesbericht/components/MeinZwillingFokus.jsx";
const zeigen = async (titel) => { const el = createElement(MeinZwillingFokus, { daten: null, netzStart: [], titel }); zeichnen(el); await ruhe(); await ruhe(); return zeichnen(el); };
afterEach(() => { abbauen(); R.n = 0; });
describe("P3 · la carte des projets", () => {
  it("clé AN : les projets seulement, sans identifiant, avec Ja et Nein", async () => {
    R.an = true; const r = await zeigen("Mein digitaler Zwilling"); const t = r.allesText();
    expect(t).toContain("Nr.: N-1 · Von: erfasst · Neuer Status: in Prüfung"); expect(t).not.toContain("geheim"); expect(t).not.toContain("vw.andere");
    expect(r.finde((k) => k.tag === "button").map((k) => r.text(k)).filter((x) => /Ja|Nein/.test(x))).toEqual(["Ja, ausführen", "Nein"]);
  });
  it("clé AUS, ou dans la Lage : rien, aucune lecture", async () => {
    R.an = false; expect((await zeigen("Mein digitaler Zwilling")).allesText()).not.toContain("Aufträge des Zwillings"); abbauen();
    R.an = true; expect((await zeigen("Was bei dir liegt")).allesText()).not.toContain("Aufträge des Zwillings"); expect(R.n).toBe(0);
  });
});
