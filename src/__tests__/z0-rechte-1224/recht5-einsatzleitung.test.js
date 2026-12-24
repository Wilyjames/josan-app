// Z0 · 24.12.2026 — Recht 5 (Chef, 18:44) : die Einsatzleitung sieht, was sich im Plan geändert hat ; nichts sonst aus dem Verlauf. Erfundene Welt.
import { describe, it, expect } from "vitest";
import { darfFrage, fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const K = (drole) => ({ drole, person: { name: "Muster" } });
describe("Recht 5 : Änderungen im Plan für die Einsatzleitung", () => {
  it("erlaubt : plan-f10 ; weiter zu : die anderen Fragen, die den Verlauf brauchen", () => {
    expect(darfFrage("plan-f10", K("einsatzleiter"))).toBe(true);
    for (const id of ["dok-f3", "sys-f2"]) expect([id, darfFrage(id, K("einsatzleiter"))]).toEqual([id, false]);
  });
  it("andere Profile ohne die Ansicht Verlauf : unverändert zu ; mit ihr : unverändert offen", () => {
    for (const p of ["fuhrpark", "kraftstoff", "material", "unterkunft", "lohn"]) expect([p, darfFrage("plan-f10", K(p))]).toEqual([p, false]);
    expect(darfFrage("plan-f10", K("chefin"))).toBe(true);
  });
  it("die Antwort nennt nur Änderungen am Plan und führt in den Plan, nicht in den Verlauf", () => {
    const w = welt(), alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === "verlauf" ? { wert: [{ ts: "2026-12-16T08:00:00Z", domaene: "plan", aktion: "schicht_geaendert", ref: "KW51", akteur: "Muster" }, { ts: "2026-12-16T08:05:00Z", domaene: "verwaltung", aktion: "dokument_hochgeladen", ref: "GEHEIM-AKTE", akteur: "Muster" }], stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]) });
    const a = fragenStellen("Was hat sich seit gestern im Plan geändert?", K("einsatzleiter"), w).antwort, t = JSON.stringify(a);
    expect(a.kopf).toMatch(/: 1 Änderung am Plan\.$/); expect(t).not.toContain("GEHEIM-AKTE"); expect(a.ziel).toEqual({ view: "plan" });
  });
});
