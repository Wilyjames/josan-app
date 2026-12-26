// A6 26.12.2026 — Ein Los, eine Zeile ; und ein Sammelfall, dessen Funktionen schon einzeln dastehen, ist keine Zeile mehr.
import { describe, expect, it } from "vitest";
import { ohneDoppelteWarnung, ohneZweitesLos } from "../../modules/zwillingZustand/zustand.js";
import { kurzHash } from "../../modules/zwillingZustand/kurzHash.js";
import { wasLiegtBei } from "../../modules/zwillingNeu/kern/liste.js";

const regel = (k, art = "lv-ursache") => ({ id: `lv_alarm:${art}:${k.toLowerCase()}`, regel: "lv_alarm", ursache: "Ein Los hat höchstens ein Viertel seines Solls übrig." });
const sinn = (k, wen = "betrifft 16 geplante Schichten (300 Std.) vom 28.12.2026 bis 08.01.2027", ende = "ursache") => ({ id: `assistent:lv_waechter:los:${kurzHash(k)}:${ende}`, regel: "lv_waechter", ursache: `LV-Rest an der Alarmschwelle · 1 Alarm einer Ursache · ${wen}` });
const ids = (l) => l.map((e) => e.id);

describe("dasselbe Los steht einmal da", () => {
  it("die Regel bleibt und sagt dazu, welche Schichten betroffen sind", () => {
    const l = ohneDoppelteWarnung([regel("p1:l1"), sinn("p1:l1")]); expect(ids(l)).toEqual(["lv_alarm:lv-ursache:p1:l1"]);
    expect(l[0].ursache).toBe("Ein Los hat höchstens ein Viertel seines Solls übrig. Das betrifft 16 geplante Schichten (300 Std.) vom 28.12.2026 bis 08.01.2027.");
  });
  it("mit weiteren Schichten ohne Los dahinter : der Satz endet vorher ; keine Schicht betroffen : kein Satz", () => {
    expect(ohneZweitesLos([regel("p1:l1"), sinn("p1:l1", "betrifft 2 geplante Schichten am 28.12.2026 · 3 weitere ohne eindeutiges Los")])[0].ursache).toMatch(/ Das betrifft 2 geplante Schichten am 28\.12\.2026\.$/);
    expect(ohneZweitesLos([regel("p1:l1"), sinn("p1:l1", "keine geplante Schicht sicher betroffen")])[0]).toEqual(regel("p1:l1"));
  });
  it("die Formen ohne Ursache (je Stufe), die Gesamtsumme, eine Kennung mit großen Buchstaben", () => {
    expect(ohneZweitesLos([{ ...regel("p1:l1", "lv-alarm"), id: "lv_alarm:lv-alarm:p1:l1:nachtrag" }, sinn("p1:l1", "", "nachtrag")])).toHaveLength(1);
    expect(ohneZweitesLos([regel("p1:gesamt"), sinn("p1:gesamt")])).toHaveLength(1);
    expect(ohneZweitesLos([{ ...regel("x"), id: "lv_alarm:lv-ursache:Pq:Lz" }, sinn("Pq:Lz")])).toHaveLength(1);
  });
  it("ein anderes Los, oder die Regel fehlt (Recht, Schalter) : nichts verschwindet", () => {
    expect(ohneZweitesLos([regel("p1:l1"), sinn("p1:l2")])).toHaveLength(2); expect(ohneZweitesLos([sinn("p1:l1")])).toHaveLength(1);
    const l = [regel("p1:l1")]; expect(ohneZweitesLos(l)).toBe(l);
  });
});

describe("Stunden ohne LV-Position : der Sammelfall neben seinen eigenen Zeilen", () => {
  const fakt = (p, c) => ({ id: `stunden_ohne_lv:ohne-lv:${p}:${c}`, regel: "stunden_ohne_lv", schwere: "orange", text: "Stunden ohne LV-Position", ziel: "projekte", objekte: [`Projekt ${p} · Funktion ${c}`], anzahl: 1 });
  const fall = (...n) => ({ id: "stunden-ohne-lv", sorte: "Stunden ohne LV-Position", titel: "Stunden ohne LV-Position", zustaendig: "projektmanager", zustand: "offen", objekt: "projekt:p2", objekte: ["projekt:p2"], positionen: n });
  const liste = (faelle, f) => wasLiegtBei({ profil: "projektmanager", jetzt: Date.parse("2026-12-26T10:00:00Z"), teile: { FILES: { projektmanager: { faelle: f, abgeglichen: true } }, FAELLE: { faelle, nichtGelesen: [] } } }).eintraege;
  const F = [fakt("p1", "200"), fakt("p2", "300"), fakt("p2", "325")];
  it("alle Funktionen stehen schon da : genau diese Zeilen, jede mit ihrem Projekt", () => { const l = liste([fall("Projekt p2 · Funktion 300", "Projekt p2 · Funktion 325")], F); expect(l.map((e) => e.id).sort()).toEqual(F.map((f) => f.id).sort()); });
  it("eine Funktion fehlt in der Liste, oder der Fall nennt keine : er bleibt", () => {
    expect(liste([fall("Projekt p2 · Funktion 300", "Projekt p2 · Funktion 999")], F).some((e) => e.id === "stunden-ohne-lv")).toBe(true); expect(liste([fall()], F).some((e) => e.id === "stunden-ohne-lv")).toBe(true);
  });
});
