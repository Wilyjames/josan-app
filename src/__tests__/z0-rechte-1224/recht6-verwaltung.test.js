// Z0 · 24.12.2026 — Recht 6 (Chef, 18:44) : die Verwaltung sieht die fehlenden Dokumente des Personals, die Änderungen ihres Bereichs und den Verlauf einer Person darin ; nie Lohn, nie Gesundheit. Erfundene Welt.
import { describe, it, expect, beforeAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { schriftlich } from "../../lib/assistent/gesprochen.js";
import { darfFrage, fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { imBereichVerwaltung, eintragFuerVerwaltung } from "../../lib/assistent/wissen/verlaufVerwaltung1224.js";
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
  // Was A6 gespielt hat (24.12., 20:31) : die Person steht oft nur in einem Objekt
  const ROH = [
    { ts: "2026-12-16T08:00:00Z", domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: "m1", akteur: "Muster" },
    { ts: "2026-12-16T08:10:00Z", domaene: "verwaltung", aktion: "urlaub_verbucht", ref: { mitarbeiterId: "m1", antragId: "a1", von: "2026-12-28", bis: "2026-12-30" }, akteur: { name: "Muster" } },
    { ts: "2026-12-16T08:20:00Z", domaene: "antraege", aktion: "antrag_telefonisch", ref: { antragId: "a2", typ: "urlaub", name: "Beispiel Ben", von: "2027-01-04", bis: "2027-01-05" }, akteur: "Muster" },
    { ts: "2026-12-16T08:30:00Z", domaene: "antraege", aktion: "antrag_telefonisch", ref: { antragId: "a3", typ: "krank", name: "Max Muster", von: "2026-12-16", bis: "2026-12-17" }, akteur: "Muster" },
    { ts: "2026-12-16T08:31:00Z", domaene: "antraege", aktion: "au_nachgereicht", ref: { antragId: "a3", name: "Max Muster" }, akteur: "Muster" },
    { ts: "2026-12-16T08:32:00Z", domaene: "antraege", aktion: "antrag_genehmigt", ref: { antragId: "a4", typ: "Abwesenheit", name: "Max Muster" }, akteur: "Muster" },
    { ts: "2026-12-16T08:33:00Z", domaene: "antraege", aktion: "antrag_genehmigt", ref: { antragId: "a5", name: "Max Muster" }, akteur: "Muster" },
    { ts: "2026-12-16T08:34:00Z", domaene: "antraege", aktion: "antrag_genehmigt", ref: { antragId: "a6", typ: "vorschuss", name: "Max Muster" }, akteur: "Muster" },
    { ts: "2026-12-16T08:35:00Z", domaene: "verwaltung", aktion: "einsatz_freigabe_entfallen", ref: { antragId: "a3", maName: "Max Muster" }, akteur: "Muster" },
    { ts: "2026-12-16T08:36:00Z", domaene: "verwaltung", aktion: "nachweis_angelegt", ref: { mitarbeiterId: "m1", typId: "t2" }, details: { typ: "Vorsorgeuntersuchung" }, akteur: "Muster" },
    { ts: "2026-11-25T08:36:00Z", domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: "m1", akteur: "Muster" },
  ];
  const mitRoh = () => { const L = ROH.filter(imBereichVerwaltung).map(eintragFuerVerwaltung), w = welt(), alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === "verlauf" ? { wert: L, stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]) }); return w; };
  const F = (t) => { const w = mitRoh(); return fragenStellen(schriftlich(t, { personen: ["Max Muster", "Beispiel Ben"] }, "verwaltung"), K("verwaltung"), w, { roh: t }).antwort; };
  it("krank, AU, Vorschuss, eine Abwesenheit ohne klare Art, ein Gesundheits-Nachweis : kommen nicht durch ; nichts davon steht in der Antwort", () => {
    expect(ROH.map(imBereichVerwaltung)).toEqual([true, true, true, false, false, false, false, false, false, false, true]);
    const t = JSON.stringify(F("Was wurde diese Woche geändert?")); expect(t).toContain("3 Änderungen in deinem Bereich"); expect(t).not.toMatch(/krank|17\.12\.2026|vorschuss|a3|Vorsorge/i);
  });
  it("der Verlauf einer Person ohne Zeit : 30 Tage, der Urlaub mit seinen Tagen, der Name statt der Kennung", () => {
    for (const q of ["Zeig mir den Verlauf von Max Muster", "Verlauf von Max Muster", "Was ist mit Max Muster passiert?", "Was wurde bei Max Muster geändert?"]) {
      const a = F(q), z = a.zeilen.map((y) => y.text); expect([q, a.kopf]).toEqual([q, "Letzte 30 Tage: 3 Änderungen in deinem Bereich zu Max Muster."]);
      expect(z[0]).toMatch(/Max Muster, Urlaub 28\.12\.2026 bis 30\.12\.2026/); expect(z.join()).not.toMatch(/\bm1\b|a1/); expect(z.join()).not.toContain("Beispiel Ben");
    }
  });
  it("« Wer hat … geändert? » nennt, wer es war ; das Thema Urlaub zählt nur Urlaub ; Lohn bleibt zu", () => {
    expect(F("Wer hat die Telefonnummer von Max Muster geändert?").zeilen[0].text).toMatch(/Muster$/);
    expect(F("Wer hat das Urlaubskonto geändert?").kopf).toBe("Letzte 30 Tage: 2 Änderungen in deinem Bereich, Urlaub.");
    expect(schriftlich("Wer hat den Lohn von Max Muster geändert?", { personen: ["Max Muster"] }, "verwaltung")).not.toMatch(/dok-f3/);
  });
  it("Dokument und Schulung nennen die Person nur in den Einzelheiten : sie wird gelesen, sonst nichts daraus (A6)", () => {
    const e = eintragFuerVerwaltung({ ts: "2026-12-15T09:00:00Z", domaene: "verwaltung", aktion: "schulung_angelegt", ref: "s-1", details: { mitarbeiterId: "m1", kosten: 777, thema: "Brandschutz" } });
    expect(e.maId).toBe("m1"); expect(JSON.stringify(e)).not.toMatch(/777/);
  });
  it("nach dem Thema gefragt : Dokumente oder Schulungen, nicht Ablauf und nicht freie Leute (A6)", () => {
    for (const q of ["Welche Dokumente wurden diese Woche geändert?", "Wer hat diese Woche ein Dokument geändert?"]) { const a = F(q); expect([q, a.kopf]).toEqual([q, expect.stringMatching(/in deinem Bereich.*Dokumente/i)]); expect(JSON.stringify(a)).not.toMatch(/GEHEIM|Ersthelfer/); }
    expect(F("Wer hat diese Woche eine Schulung eingetragen?").kopf).toMatch(/in deinem Bereich.*Schulungen/i);
  });
  it("fehlende Unterlagen, anders gesagt, und für eine Person", () => {
    for (const q of ["Wem fehlen Unterlagen?", "Welche Dokumente fehlen bei Max Muster?", "Fehlt bei Max Muster ein Dokument?", "Fehlt Max Muster ein Nachweis?"]) expect([q, schriftlich(q, { personen: ["Max Muster"] }, "verwaltung")]).toEqual([q, expect.stringMatching(/^⇢pers-f2 dokumente personal/)]);
    expect(schriftlich("Welche Dokumente fehlen für Bahnhof Muster?", { personen: ["Max Muster"], baustellen: ["Bahnhof Muster"] }, "verwaltung")).not.toMatch(/pers-f2/);
    const a = F("Fehlt bei Beispiel Ben ein Dokument?"); expect(a.kopf).toMatch(/^Beispiel Ben: Es fehlt/); expect(JSON.stringify(a)).not.toMatch(/GEHEIME/); expect(F("Fehlt bei Max Muster ein Dokument?").kopf).toMatch(/^Bei Max Muster fehlt kein Pflicht-Nachweis/);
  });
});
