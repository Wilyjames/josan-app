// S5 25.12.2026 — « Schreib Falk … » ohne gemeinsame Baustelle : keine Nachricht ins Leere, sondern der Weg über das Büro.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { gemeinsameBaustelle } from "../../modules/assistent/voll1224/kollegeFaden1225.js";
import { KOLLEGE_GESTE } from "../../modules/assistent/voll1224/ma6.js";
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d)), P = (name, maId) => ({ perDay: tage((d) => (d < 5 ? { gemeldet: name, maId, funktion: "100" } : {})) });
const K = (ort, pers) => ({ titles: tage((d) => (d < 5 ? ort : "")), days: tage((d) => (d < 5 ? { uhrzeit: "07:00-15:00" } : {})), pers });
const weeks = [{ tag: "21.12-27.12.26", monday: "2026-12-21T00:00:00.000Z", blocks: [K("Musterstadt Gbf", [P("Enno Sandmark", "m1"), P("Alba Testmann", "m2")]), K("Probeheim Strecke", [P("Falk Demowski", "m3")])] }];
beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-23T10:00:00")); }); afterAll(() => vi.useRealTimers());
const lesen = (satz) => KOLLEGE_GESTE.lesen({ satz, jetzt: new Date(), welt: { ma: { maId: "m1", name: "Enno Sandmark", weeks, stamm: [{ id: "m1", name: "Enno Sandmark" }, { id: "m2", name: "Alba Testmann" }, { id: "m3", name: "Falk Demowski" }] } } });
describe("Nachricht an einen Kollegen", () => {
  it("der Faden gehört zur gemeinsamen Baustelle", () => { expect(gemeinsameBaustelle({ weeks }, "Enno Sandmark", "Alba Testmann").id).toMatch(/^b_/); expect(gemeinsameBaustelle({ weeks }, "Enno Sandmark", "Falk Demowski")).toBe(null); });
  it("gemeinsam : eine Karte mit Ja", async () => { const r = await lesen("Schreib Alba: Bring bitte den Schlüssel mit"); expect(r.halt).toBeUndefined(); expect(r.schritte).toHaveLength(1); });
  it("nicht gemeinsam : gesagt, und der Weg über das Büro", async () => { const r = await lesen("Schreib Falk: Bring bitte den Schlüssel mit"); expect(r.schritte).toBeUndefined(); expect(r.halt).toContain("Falk Demowski steht mit dir auf keiner Baustelle"); expect(r.halt).toContain("Schreib der Disposition: Bitte an Falk Demowski weitergeben: Bring bitte den Schlüssel mit"); });
});
describe("gerade gesendet, und der genannte Name bleibt", () => {
  it("« Ist mein Krankenschein angekommen? » liest den Speicher, nicht nur den Bildschirm", async () => {
    const { MA6_VORNE } = await import("../../modules/assistent/voll1224/ma6.js"), g = MA6_VORNE.find((x) => x.id === "ma_schein_da"), alt = { id: "k1", typ: "krank", name: "Enno Sandmark", von: "2026-12-26", bis: "2026-12-26", status: "eingereicht" }, o = (frisch) => ({ satz: "Ist mein Krankenschein angekommen?", jetzt: new Date(), welt: { ma: { maId: "m1", name: "Enno Sandmark", antraege: [alt] } }, lesen: { maAntragFrisch: async () => frisch } });
    expect((await g.lesen(o({ ...alt, fileId: "f1" }))).halt).toBe("Ja, dein Krankenschein ist angekommen."); expect((await g.lesen(o(null))).halt).toContain("fehlt noch");
  });
  it("« Ich nehme den Tausch mit Arvid an » behält Arvid und bleibt eine Zusage", async () => {
    const { maMeint } = await import("../../modules/assistent/voll1224/maMeint1225.js").catch(() => import("../../modules/assistent/maMeint1225.js")), { maFrage } = await import("../../modules/assistent/voll1224/maFrage1225.js");
    expect(maMeint("Ich nehme den Tausch mit Arvid an").satz).toBe("Ich nehme den Tausch mit Arvid an"); expect(maMeint("den tausch von arvid brachfeld nehm ich an").satz).toBe("Ich nehme den Tausch mit arvid brachfeld an");
    const f = maFrage("Ich nehme den Tausch mit Arvid an", { welt: { ma: { maId: "m1", name: "Enno Sandmark", weeks: [], stamm: [{ id: "m1", name: "Enno Sandmark" }, { id: "m9", name: "Arvid Brachfeld" }] } }, jetzt: new Date() }); expect(f && f.satz ? f.satz : "").not.toContain("Ich möchte");
  });
});
