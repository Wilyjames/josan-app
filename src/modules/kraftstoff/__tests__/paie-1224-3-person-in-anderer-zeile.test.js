// 24.12.2026 · Lohn-Lektüre, Fehler 3 : im Plan wird eine Zeile gelöscht, die anderen rücken nach. Zwei Personen, die
// weiter geplant sind, galten als « nicht erschienen » (60 € je Person zur Rückforderung). Ebenso nach einer Umbenennung.
import { describe, it, expect } from "vitest";
import { gegenstandsloseAnfragen, rueckzahlungsFaelle } from "../logic.js";

const zeile = (name, maId, mehr = {}) => ({ perDay: { 0: { gemeldet: name, abgerechnet: "", maId, abMaId: "", ...mehr } } });
const woche = (...pers) => [{ tag: "w", blocks: [{ days: [{ status: "" }], pers }] }];
const anfrage = (id, name, pi, status) => ({ id: "a-" + id, maId: id, name, schichtId: `w_0_0_${pi}`, status, betragFreigegeben: 60 });
const A = anfrage("ma-a", "Anna Muster", 0, "angenommen"), B = anfrage("ma-b", "Bert Muster", 1, "angenommen"), C = anfrage("ma-c", "Cem Muster", 2, "angenommen");
const faelle = (weeks, mehr = {}) => rueckzahlungsFaelle({ anfragen: [A, B, C], weeks, ...mehr }).map((f) => [f.anfrage.maId, f.grund]);

describe("Rückzahlungsfälle : die Person wird im ganzen Kasten gesucht", () => {
  it("Zeile gelöscht : nur die gelöschte Person fehlt", () => {
    expect(faelle(woche(zeile("Bert Muster", "ma-b"), zeile("Cem Muster", "ma-c")))).toEqual([["ma-a", "nicht_erschienen"]]);
  });
  it("umbenannt : die Kennung zählt vor dem Namen", () => {
    expect(faelle(woche(zeile("Anna Beispiel", "ma-a"), zeile("Bert Muster", "ma-b"), zeile("Cem Muster", "ma-c")))).toEqual([]);
  });
  it("ohne Kennung im Plan : der Name genügt", () => {
    expect(faelle(woche(zeile("cem muster", ""), zeile("Anna Muster", ""), zeile("Bert Muster", "")))).toEqual([]);
  });
  it("gleicher Name, andere Kennung in einer anderen Zeile : das ist jemand anderes", () => {
    expect(faelle(woche(zeile("", ""), zeile("Bert Muster", "ma-b"), zeile("Cem Muster", "ma-c"), zeile("Anna Muster", "ma-z")))).toEqual([["ma-a", "nicht_erschienen"]]);
  });
  it("ersetzt (abgerechnet jemand anderes) : weiter ein Fall", () => {
    expect(faelle(woche(zeile("Anna Muster", "ma-a", { abgerechnet: "Dora Muster", abMaId: "ma-d" }), zeile("Bert Muster", "ma-b"), zeile("Cem Muster", "ma-c"))))
      .toEqual([["ma-a", "nicht_erschienen"]]);
  });
  it("nicht durchgeführt : gefragt wird die Zeile, in der die Person jetzt steht", () => {
    const gefragt = [];
    faelle(woche(zeile("Bert Muster", "ma-b"), zeile("Cem Muster", "ma-c")), { durchfuehrungNicht: (x) => { gefragt.push([x.name, x.pi]); return false; } });
    expect(gefragt).toEqual([["Bert Muster", 0], ["Cem Muster", 1]]);
  });
  it("offene Anfragen : dieselbe Suche", () => {
    const l = gegenstandsloseAnfragen({ anfragen: [A, B, C].map((a) => ({ ...a, status: "eingereicht" })), weeks: woche(zeile("Bert Muster", "ma-b"), zeile("Cem Muster", "ma-c")) });
    expect(l.map((x) => x.anfrage.maId)).toEqual(["ma-a"]);
  });
});
