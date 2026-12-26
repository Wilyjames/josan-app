// A1 26.12.2026 : wer war es und wann. Erfundene Namen.
import { describe, expect, it } from "vitest";
import { nachtragWer, aufgabeTitel, verlaufAuftrag, auftragNr } from "../../lib/assistent/wissen/fragen/leser/werWann1226.js";
import { fehltRest } from "../../modules/assistent/voll1224/fehltRest1226.js";
import { zweiFragen } from "../../lib/assistent/zweiFragen1225.js";
import { fremdesWort } from "../../modules/assistent/voll1224/fremdWort1225.js";
const text = (a) => [a.kopf, ...(a.zeilen || []).map((z) => z.text), a.grenze || ""].join(" | "), name = (k) => k.betreff;
const NT = [{ id: "n1", betreff: "Mehr Personal", status: "abgerechnet", erfasstVon: "Projektmanager", ts: "2026-11-02T08:00:00Z", verlauf: [{ von: "erfasst", nach: "eingereicht", akteur: "Alba Testmann", ts: "2026-11-03T08:00:00Z" }, { von: "eingereicht", nach: "genehmigt", akteur: "Enno Sandmark", ts: "2026-11-09T09:30:00Z" }] }, { id: "n2", betreff: "Zaun länger", status: "eingereicht", verlauf: [] }];
describe("der Nachtrag", () => {
  const f = (q, nt = NT) => nachtragWer(` ${q} `, nt, "A-9002", name);
  it("wer ihn freigegeben hat, auch wenn er danach abgerechnet wurde", () => { const a = f("wer hat den nachtrag a 9002 freigegeben und wann"); expect(text(a)).toContain("Mehr Personal: genehmigt, eingetragen von Enno Sandmark, 09.11.2026"); expect(text(a)).toContain("Zaun länger: nicht als genehmigt eingetragen"); expect(text(a)).not.toContain("Alba"); });
  it("wer ihn erfasst hat", () => expect(text(f("wer hat den nachtrag erfasst", [NT[0]]))).toContain("erfasst, eingetragen von Projektmanager"));
  it("niemand hat ihn abgelehnt", () => expect(text(f("wer hat den nachtrag abgelehnt", [NT[0]]))).toContain("ist nicht eingetragen, wer ihn abgelehnt hat"));
  it("schon abgerechnet, ohne Schritte : nicht « nicht genehmigt »", () => { const a = text(f("wer hat den nachtrag genehmigt", [{ betreff: "Alt", status: "abgerechnet" }])); expect(a).toContain("abgerechnet, aber nicht eingetragen, wer ihn genehmigt hat"); expect(a).not.toContain("nicht als genehmigt"); });
  it("nur der Zeitpunkt steht da : die Person wird nicht erfunden", () => expect(text(f("wer hat den nachtrag genehmigt", [{ betreff: "Alt", genehmigtTs: "2026-10-05T10:00:00Z" }]))).toContain("von wem ist nicht eingetragen"));
  it("eine andere Frage bleibt beim Leser", () => { expect(f("wie viele nachtrage hat a 9002")).toBe(null); expect(f("wer bezahlt den nachtrag")).toBe(null); });
});
describe("die Aufgabe mit ihrem Titel", () => {
  const T = [{ id: "t1", titel: "Mängelliste Probeheim", besitzerName: "Arvid Brachfeld", besitzerRolle: "qm", status: "offen" }, { id: "t2", titel: "Mängelliste Testdorf", besitzerRolle: "lohn", status: "offen" }];
  const f = (q, menu = ["todosall"], todos = T) => text(aufgabeTitel({ f: { text: q }, q: { kooListe: { todos } }, menu, drole: "qm", heute: "2026-12-26", jetzt: new Date("2026-12-26T08:00:00Z") }));
  it("nennt die Person", () => { const a = f("Wer macht die Aufgabe Mängelliste probeheim #titel"); expect(a).toContain("Mängelliste Probeheim: Arvid Brachfeld"); expect(a).not.toContain("Testdorf"); });
  it("steht nur etwas Ähnliches da, wird es gesagt", () => expect(f("Wer macht die Aufgabe Mängelliste Musterstadt #titel")).toContain("finde ich nicht"));
  it("die Aufgabe eines anderen Bereichs wird nicht verraten", () => { const a = f("Wer macht die Aufgabe Mängelliste Testdorf #titel", ["todos"]); expect(a).not.toMatch(/Lohn|: noch niemand/u); expect(f("Wer macht die Aufgabe Inventurliste #titel", ["todos"])).toContain("steht nicht bei deinen Aufgaben"); });
  it("der Satz kommt dort an, andere nicht", () => {
    const r = (s) => fehltRest(s, { welt: { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } }, drole: "qm" });
    expect(r("wer macht jetz eigentlich die mängelliste probeheim")).toBe("⇢koo-f20 Wer macht die Aufgabe Mängelliste probeheim #titel");
    for (const s of ["wer hat die mängelliste geschrieben", "wer macht die schicht in probeheim", "wie viele mängel hat probeheim"]) expect(r(s), s).toBe(null);
  });
});
describe("der Verlauf eines Auftrags", () => {
  const x = (q, f = {}) => ({ f: { text: q, roh: q, zeit: {}, ...f }, drole: "chefin", heute: "2026-12-26", q: { projekteListe: { projekte: [{ id: "p3", titel: "Übung Drei", anrs: ["A-9003"] }] }, verlauf: [{ projektId: "p3", ts: "2026-12-20T09:00:00Z", aktion: "projekt_geaendert", akteur: "Alba Testmann" }, { projektId: "p9", ts: "2026-12-21T09:00:00Z", aktion: "projekt_geaendert", akteur: "Enno Sandmark" }] } }), z = (e) => `${e.aktion}, ${e.akteur}`;
  it("nur dieses Projekt", () => { const a = text(verlaufAuftrag(x("Wer hat den Preis beim Auftrag A-9003 geändert"), z)); expect(a).toContain("A-9003, Letzte 30 Tage: 1 Änderung von Alba Testmann"); expect(a).not.toContain("Enno"); expect(a).toContain("Ob es der Preis war"); });
  it("unbekannt, ohne Nummer, Verwaltung", () => { expect(text(verlaufAuftrag(x("wer hat a-9999 geändert"), z))).toContain("finde ich in keinem Projekt"); expect(verlaufAuftrag(x("wer hat gestern etwas geändert"), z)).toBe(null); expect(verlaufAuftrag({ ...x("wer hat a-9003 geändert"), drole: "verwaltung" }, z)).toBe(null); });
  it("die Nummer", () => { expect(auftragNr("auftrag a 9003")).toBe("A-9003"); expect(auftragNr("ab 9003")).toBe(""); expect(auftragNr("Alba 9003")).toBe(""); });
});
describe("wer und wann", () => {
  it("ist eine Frage", () => { expect(zweiFragen("Wer hat den Preis beim Auftrag A-9003 geändert und wann war das?")).toBe(null); expect(zweiFragen("Wer hat den Preis geändert und wie hoch ist er jetzt?")).not.toBe(null); });
});
describe("bei wem bestellen wir und was zahlen wir", () => {
  const r = (s) => fehltRest(s, { welt: { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } }, drole: "material" });
  it("eine Antwort zum selben Artikel", () => { expect(r("bei wem bestelln wa immer die baken und wat zahln wa da")).toBe("⇢mat-f25 Bei wem bestellen wir Baken #preis"); expect(r("bei wem bestellen wir die baken und wer holt sie ab")).toBe(null); });
});
it("« Verstöße » sind Abweichungen, kein fremdes Wort", () => { expect(fremdesWort("wie viele Verstöße hat Bruno dieses Jahr", ["Bruno Probst-Probe"])).toBe(""); expect(fremdesWort("Gibt es dort eine Wünschelrute?")).toBe("Wünschelrute"); });
