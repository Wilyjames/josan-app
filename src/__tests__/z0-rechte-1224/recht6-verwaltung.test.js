// Z0 · 24.12.2026 — Recht 6 (Chef, 18:44) : die Verwaltung sieht die fehlenden Dokumente des Personals, die Änderungen ihres Bereichs und den Verlauf einer Person darin ; nie Lohn, nie Gesundheit. Erfundene Welt.
import { describe, it, expect, beforeAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { schriftlich } from "../../lib/assistent/gesprochen.js";
import { darfFrage, fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { imBereichVerwaltung } from "../../lib/assistent/wissen/fragen/leser/dokumente.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const K = (drole) => ({ drole, person: { name: "Muster" } });
const VERLAUF = [
  { ts: "2026-12-15T08:00:00Z", domaene: "verwaltung", aktion: "dokument_hochgeladen", ref: "Staplerschein Max Muster", akteur: "Muster" },
  { ts: "2026-12-15T08:05:00Z", domaene: "plan", aktion: "schicht_geaendert", ref: "GEHEIM-PLAN", akteur: "Muster" },
  { ts: "2026-12-15T08:10:00Z", domaene: "verwaltung", aktion: "krankmeldung_abgelegt", ref: "GEHEIM-KRANK Max Muster", akteur: "Muster" },
  { ts: "2026-12-15T08:15:00Z", domaene: "personal", aktion: "gehalt_geaendert", ref: "GEHEIM-GEHALT", akteur: "Muster" },
  { ts: "2026-12-15T08:20:00Z", domaene: "schulungen", aktion: "schulung_angelegt", ref: "Ersthelfer Beispiel Ben", akteur: "Anders" },
];
const mitVerlauf = () => { const w = welt(), alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === "verlauf" ? { wert: VERLAUF, stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]) }); return w; };
describe("Recht 6 : die Verwaltung", () => {
  beforeAll(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })));
  it("erlaubt : dok-f3 ; weiter zu : Audit-Mappe, Plan-Verlauf, System ; andere Profile unverändert", () => {
    expect(darfFrage("dok-f3", K("verwaltung"))).toBe(true);
    for (const id of ["dok-f1", "plan-f10", "sys-f2", "qm-f5"]) expect([id, darfFrage(id, K("verwaltung"))]).toEqual([id, false]);
    for (const p of ["fuhrpark", "kraftstoff", "material", "unterkunft", "lohn", "einsatzleiter"]) expect([p, darfFrage("dok-f3", K(p))]).toEqual([p, false]);
  });
  it("der Filter : nur ihr Bereich, nie ein Eintrag, der Lohn oder Gesundheit nennt", () => {
    expect(VERLAUF.map(imBereichVerwaltung)).toEqual([true, false, false, false, true]);
  });
  it("« Was wurde gestern geändert? » : zwei Änderungen ihres Bereichs, kein Plan, kein Krank, kein Gehalt ; führt zu den Dokumenten", () => {
    const a = fragenStellen("Was wurde gestern geändert, und von wem?", K("verwaltung"), mitVerlauf()).antwort, t = JSON.stringify(a);
    expect(a.kopf).toMatch(/: 2 Änderungen in deinem Bereich\.$/); expect(t).not.toMatch(/GEHEIM/); expect(a.ziel).toEqual({ view: "dokumente" }); expect(a.grenze).toMatch(/Lohn und Gesundheit nenne ich hier nicht/);
  });
  it("der Verlauf einer Person : nur die Einträge, die sie nennen, im Bereich", () => {
    const q = schriftlich("Zeig mir den Verlauf von Max Muster gestern", { personen: ["Max Muster", "Beispiel Ben"] }, "verwaltung"); expect(q).toMatch(/^⇢dok-f3 /);
    expect(schriftlich("Zeig mir den Verlauf von Max Muster in dieser Woche.", { personen: ["Max Muster", "Beispiel Ben"] }, "verwaltung")).toMatch(/^⇢dok-f3 .*Max Muster.* diese woche/);
    expect(schriftlich("Zeig mir den Verlauf von Max Muster gestern", { personen: ["Max Muster", "Beispiel Ben"] }, "fuhrpark")).not.toMatch(/dok-f3/);
    const a = fragenStellen(q, K("verwaltung"), mitVerlauf()).antwort, t = JSON.stringify(a);
    expect(a.kopf).toMatch(/1 Änderung in deinem Bereich zu Max Muster/); expect(t).toContain("Staplerschein"); expect(t).not.toMatch(/GEHEIM|Ersthelfer/);
  });
  it("« Welche Dokumente fehlen? » : für die Verwaltung das Personal, nicht die Audit-Mappe ; für andere unverändert", () => {
    const q = schriftlich("Welche Dokumente fehlen?", null, "verwaltung"); expect(q).toMatch(/^⇢pers-f2 dokumente personal/);
    expect(schriftlich("Welche Dokumente fehlen?", null, "qm")).not.toMatch(/pers-f2/);
    const a = fragenStellen(q, K("verwaltung"), welt()).antwort;
    expect(a.kopf).toMatch(/^Beim Personal fehlt/); expect(a.grenze).toMatch(/Lohn und Gesundheit nenne ich hier nicht/);
  });
});
