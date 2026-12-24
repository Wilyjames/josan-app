// Z0 · 24.12.2026 — Recht 7 (Chef, 18:44) : der Projektmanager sieht, was ein Prüfer fände, nur für die Baustellen seiner Projekte. Erfundene Welt.
import { describe, it, expect } from "vitest";
import { darfFrage, fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const K = (drole) => ({ drole, person: { name: "Muster" } });
const mit = (projekte) => { const w = welt(), alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === "projekteListe" ? (projekte === null ? { wert: undefined, stand: new Date("2026-12-16T09:59:50").toISOString() } : { wert: { projekte, nachtraege: [] }, stand: new Date("2026-12-16T09:59:50").toISOString() }) : alt[k]) }); return w; };
const F = "Was würde ein Prüfer finden?";
describe("Recht 7 : der Blick des Prüfers für den Projektmanager", () => {
  it("erlaubt : qm-f5 ; weiter zu : die anderen Fragen der Audit-Mappe und der Qualität ; andere Profile unverändert", () => {
    expect(darfFrage("qm-f5", K("projektmanager"))).toBe(true);
    for (const id of ["dok-f1", "qm-f6", "dok-f3"]) expect([id, darfFrage(id, K("projektmanager"))]).toEqual([id, false]);
    for (const p of ["fuhrpark", "kraftstoff", "material", "unterkunft", "lohn", "einsatzleiter", "verwaltung"]) expect([p, darfFrage("qm-f5", K(p))]).toEqual([p, false]);
    expect(darfFrage("qm-f5", K("qm"))).toBe(true);
  });
  it("die Baustelle gehört zu einem Projekt : dieselbe Antwort wie für die Qualität, sie führt zu den Projekten", () => {
    const pm = fragenStellen(F, K("projektmanager"), mit([{ id: "p1", anrs: ["A-9001"], baustellen: [] }])).antwort, qm = fragenStellen(F, K("qm"), welt()).antwort;
    expect(pm.kopf).toBe(qm.kopf); expect(pm.zeilen.map((z) => z.text)).toEqual(qm.zeilen.map((z) => z.text)); expect(pm.ziel).toEqual({ view: "projekte" }); expect(pm.grenze).toMatch(/^Nur die Baustellen deiner Projekte\./);
  });
  it("keine Baustelle in einem Projekt : nichts wird genannt", () => {
    const a = fragenStellen(F, K("projektmanager"), mit([{ id: "p9", anrs: ["A-0000"], baustellen: ["Anderswo"] }])).antwort;
    expect(a.kopf).toMatch(/Keine Baustelle deiner Projekte mit geleisteten Tagen\.$/); expect(a.zeilen).toEqual([]);
  });
  it("eine genannte Baustelle außerhalb der Projekte : « gehört zu keinem deiner Projekte », keine Lücke genannt", () => {
    const a = fragenStellen("Was würde ein Prüfer am Bahnhof Muster finden?", K("projektmanager"), mit([{ id: "p9", anrs: ["A-0000"], baustellen: [] }])).antwort;
    expect(a.kopf).toMatch(/gehört zu keinem deiner Projekte\.$/); expect(a.zeilen).toEqual([]); expect(a.recht).toBe(true);
  });
  it("die Projekte sind nicht lesbar : keine Antwort zu einer Baustelle, und das ist keine Null", () => {
    const a = fragenStellen(F, K("projektmanager"), mit(null)).antwort;
    expect(a.gemessen).toBe(false); expect(JSON.stringify(a)).not.toMatch(/Lücke/);
  });
});
