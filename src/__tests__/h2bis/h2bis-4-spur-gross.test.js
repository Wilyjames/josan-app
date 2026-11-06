// ============================================================
//  H2-bis · point 4 — UNE TRACE DE FUSION DE PLUS DE 64 KIO.
//  verlauf_anhaengen refuse `details` au-delà de 65 536 octets
//  (verlauf.js eventlogEintragGueltig, migrations u1/p15) : la ligne restait
//  pour toujours dans `ausstand:spur-offen`. Attendu : elle part, coupée sous
//  60 Kio, avec TOUS ses chemins et le nombre de champs écrasés.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { welt, platte } from "../h2/_fusion-welt.js";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const bytes = (x) => new TextEncoder().encode(JSON.stringify(x)).length;

describe("H2-bis · 4 — trace > 64 Kio", () => {
  it("une trace de 70 Kio arrive en table, coupée sous 60 Kio, chemins et compte gardés", async () => {
    const W = welt(), P = platte(), tabelle = [];
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const ueberschrieben = Array.from({ length: 200 }, (_, i) => ({ pfad: `tage.${i}.schichten.b${i}`, vorher: "v".repeat(180), nachher: "n".repeat(180) }));
    const details = { mitAusgangsstand: true, konflikte: 200, gewonnen: "meins", ueberschrieben };
    expect(bytes(details), "la trace fait bien plus de 64 Kio").toBeGreaterThan(70 * 1024);
    P.ls.setItem("ausstand:spur-offen", JSON.stringify([{ id: "spur-h2bis-1", aktion: "ausstand_automatisch_zusammengefuehrt",
      key: "state:gross", eintrag: { grund: "netz", konto: null, ts: 1 }, details }]));
    vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls);
    vi.resetModules();
    vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => {
      if (bytes(z.details ?? null) > 65536) throw new Error("verlauf_anhaengen: details zu groß");   // le refus de la table
      tabelle.push(z);
    } }));
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    await S.spurNachholen();
    expect(tabelle.length, "la ligne est arrivée en table").toBe(1);
    const d = tabelle[0].details;
    expect(bytes(d), "coupée sous 60 Kio").toBeLessThan(60 * 1024);
    expect(d.ueberschrieben.map((x) => x.pfad), "tous les chemins").toEqual(ueberschrieben.map((x) => x.pfad));
    expect(d.konflikte, "le nombre de champs écrasés").toBe(200);
    expect(d.gekappt && d.gekappt.ueberschriebenAnzahl, "la coupe est dite").toBe(200);
    expect(JSON.parse(P.ls.getItem("ausstand:spur-offen") || "[]"), "plus rien n'attend").toEqual([]);
  });

  it("une trace entre 60 et 64 Kio est coupée aussi (marge sous la borne de la table)", async () => {
    const W = welt(), P = platte(), tabelle = [];
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const ueberschrieben = Array.from({ length: 160 }, (_, i) => ({ pfad: `p.${i}`, vorher: "v".repeat(175), nachher: "n".repeat(175) }));
    const details = { mitAusgangsstand: true, konflikte: 160, gewonnen: "server", ueberschrieben };
    const n = bytes(details);
    expect(n > 60 * 1024 && n < 64 * 1024, "entre 60 et 64 Kio : " + n).toBe(true);
    P.ls.setItem("ausstand:spur-offen", JSON.stringify([{ id: "spur-h2bis-2", aktion: "ausstand_automatisch_zusammengefuehrt",
      key: "state:mittel", eintrag: { grund: "netz", konto: null, ts: 1 }, details }]));
    vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls);
    vi.resetModules();
    vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { tabelle.push(z); } }));
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    await S.spurNachholen();
    expect(bytes(tabelle[0].details), "sous 60 Kio").toBeLessThan(60 * 1024);
    expect(tabelle[0].details.ueberschrieben).toHaveLength(160);
  });
});
