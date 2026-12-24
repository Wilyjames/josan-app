// Clé josan:namen_1224 (Z4, 24.12.2026) : Josan retrouve un nom mal écrit ou mal entendu ; un jour, un mois ou un mot du métier n'est jamais un nom. Noms inventés.
import { describe, expect, it } from "vitest";
import { klang, namenRichten, zahlWort } from "../namen1224.js";
import { ALLE_FRAGEN } from "../wissen/fragen/index.js";
import { ALLTAG } from "../wissen/fragen/__tests__/korpus-alltag.js";

const W = { personen: ["Max Müller", "Karl Schwarzmann", "Mehmet Yılmaz", "Jan Probe", "Lena Groß", "Paweł Kowalczyk", "Sven Köhler", "Thomas Meier", "Anna Schmidt", "Peter Schmidt", "Kai Hoffmann", "Ion Popescu", "Paul Weber", "Uwe Koch"],
  baustellen: ["Germersheim Bf", "Köln Süd", "Hanau Hbf", "Gleis 5 Mainz", "Kandel"], kunden: ["Weißbach Bau GmbH"], fahrzeuge: ["Bus 5", "B-NH 1234", "Sprinter 12"], haeuser: ["Pension Sonnenhof"] };
const r = (t, w = W) => namenRichten(t, w), unveraendert = (t, w) => expect(r(t, w), t).toEqual({ text: t, ersetzt: [], mehrere: null });

describe("un seul nom possible : il est pris, et la phrase porte le nom entier", () => {
  for (const [t, soll] of [
    ["wann arbeitet Miller", "wann arbeitet Max Müller"], ["wann arbeitet müler morgen", "wann arbeitet Max Müller morgen"], ["Plane Mueller am Montag in Germersheim ein", "Plane Max Müller am Montag in Germersheim ein"],
    ["Plane Müller Max morgen ein", "Plane Max Müller morgen ein"], ["Müllers Stunden", "Max Müllers Stunden"], ["hat max frei", "hat Max Müller frei"], ["Hat Gross frei?", "Hat Lena Groß frei?"],
    ["Hat Schwarz mann Urlaub?", "Hat Karl Schwarzmann Urlaub?"], ["Hat Karlschwarzmann Urlaub?", "Hat Karl Schwarzmann Urlaub?"], ["Hat Jilmas morgen Schicht", "Hat Mehmet Yılmaz morgen Schicht"], ["Hat Kowaltschik Urlaub", "Hat Paweł Kowalczyk Urlaub"],
    ["Stunden von Köler", "Stunden von Sven Köhler"], ["Hat Mayer am Freitag Schicht", "Hat Thomas Meier am Freitag Schicht"], ["ist kay krank", "ist Kai Hoffmann krank"], ["Popesku fehlt", "Ion Popescu fehlt"], ["Hat Koch Urlaub?", "Hat Uwe Koch Urlaub?"],
    ["Was passiert in Kölln Süd", "Was passiert in Köln Süd"], ["Wer ist in Hannau", "Wer ist in Hanau Hbf"], ["Wer wohnt in der Pension Sonenhof", "Wer wohnt in der Pension Sonnenhof"], ["Rechnung an Weisbach", "Rechnung an Weißbach Bau GmbH"],
    ["Wo ist Bus fünf", "Wo ist Bus 5"], ["Wo ist B NH zwölf vierunddreißig", "Wo ist B-NH 1234"], ["wo steht B-NH eins zwei drei vier", "wo steht B-NH 1234"], ["Hat Miller in Hannau Schicht", "Hat Max Müller in Hanau Hbf Schicht"],
  ]) it(t, () => { expect(r(t)).toMatchObject({ text: soll, mehrere: null }); expect(r(soll).text).toBe(soll); });   // une deuxième lecture ne change plus rien
});
describe("plusieurs : proposés, jamais choisis", () => {
  it("« Schmitt » : deux noms à toucher, chacun avec la phrase entière", () => { const x = r("Was macht Schmitt am Montag"); expect(x.text).toBe("Was macht Schmitt am Montag"); expect(x.mehrere).toMatchObject({ von: "Schmitt", exakt: false, namen: ["Anna Schmidt", "Peter Schmidt"] });
    expect(x.mehrere.saetze[1]).toEqual({ text: "Peter Schmidt", ersetzen: "Was macht Peter Schmidt am Montag" }); expect(r(x.mehrere.saetze[1].ersetzen).mehrere).toBe(null); });
  it("écrit juste, porté par deux : dit à part (les questions demandent déjà)", () => expect(r("Plane Schmidt morgen ein").mehrere).toMatchObject({ exakt: true, namen: ["Anna Schmidt", "Peter Schmidt"] }));
  it("le prénom tranche", () => expect(r("Was macht Peter Schmitt").text).toBe("Was macht Peter Schmidt"));
});
describe("jamais un nom", () => {
  const nah = { personen: ["Max Montak", "Lena Mey", "Ali Freytag", "Jonas Seidel", "Tom Wuche", "Kai Schicht", "Uwe Plahn", "Ion Fahrd"], baustellen: ["Hallo Nord", "Hagen"] };
  for (const t of ["Ist für Montag alles bereit?", "Wer arbeitet am Montag?", "Wer kommt im Mai", "Was kommt diese Woche?", "Wie sieht es nächste Woche aus?", "Wer hat am Freitag Nachtschicht", "Fordere die Ist-Zeiten an", "ist montga alles fertig", "Wer fährt morgen", "Zeig mir den Plan für Dienstag", "Ist der Plan für Sonntag gesendet?"]) it(t, () => { unveraendert(t, nah); unveraendert(t); });
  it("une autre personne juste à côté : rien n'est changé", () => { unveraendert("Hat Jonas Weber Urlaub?"); unveraendert("Such einen Ersatz für Alain Nkomo."); unveraendert("Plane Dieter Weber morgen ein"); });
  it("le texte d'un message n'est jamais corrigé, le nom avant l'est", () => { expect(r("Schreib Miller: Bitte ruf Köler an").text).toBe("Schreib Max Müller: Bitte ruf Köler an"); unveraendert("Leg eine Aufgabe an: Miller anrufen"); unveraendert("Schick allen „Miller kommt später“"); });
  it("sans liste, sans mot, trop long : la phrase telle quelle", () => { unveraendert("wann arbeitet Miller", {}); unveraendert("wann arbeitet Miller", null); expect(namenRichten(null, W).text).toBe(""); unveraendert("Miller ".repeat(80)); });
  it("toutes les phrases du catalogue et du korpus, avec 24 noms de famille courants : aucune ne change", () => {
    const w = { personen: "Müller Schneider Fischer Weber Wagner Becker Schulz Bauer Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Krüger Seidel Köhler Roth Busch Werner Keller Lange".split(" ").map((n, i) => `Vorname${String.fromCharCode(65 + i)} ${n}`), baustellen: ["Gießen", "Bingen", "Hagen", "Essen West", "Halle Saale"] };
    const falsch = [...ALLE_FRAGEN.map((f) => f.satz), ...ALLTAG.map((x) => x[1])].map((t) => [t, r(t, w)]).filter(([, x]) => x.ersetzt.length || x.mehrere).map(([t, x]) => `${t} → ${x.text}`); expect(falsch).toEqual([]); });
});
it("les nombres en mots et l'oreille", () => { expect(["fünf", "zwölf", "vierunddreißig", "zwölfhundertfünf", "tausendzweihundertvierunddreißig", "null", "Haus", "hundertmal"].map(zahlWort)).toEqual([5, 12, 34, 1205, 1234, 0, null, null]);
  for (const [a, b] of [["Müller", "Miller"], ["Meier", "Mayer"], ["Schmidt", "Schmitt"], ["Weiß", "Weiss"], ["Philipp", "Filip"], ["Yılmaz", "Jilmas"]]) expect(klang(a), `${a} / ${b}`).toBe(klang(b)); expect(klang("Müller")).not.toBe(klang("Möller")); });
