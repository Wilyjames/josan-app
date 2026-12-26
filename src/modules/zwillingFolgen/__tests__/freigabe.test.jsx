// ZWILLING-SMART-2 (25.12.2026) · « Einsatz freigeben » : la suite dans la ligne, un bouton, un retour. Erfundene Welt ; der Druck selbst läuft im Bank-Lauf in der App.
import { describe, it, expect, vi, afterEach } from "vitest"; import { renderToStaticMarkup as html } from "react-dom/server";
import FolgenFreigabe, { freigabeSicht, freigabeTun, jePerson, tageWort } from "../FolgenFreigabe.jsx"; import { FolgenFreigabeTor } from "../FolgenTor.jsx"; import { folgenVorGesteSetzen } from "../schalter.js"; import { FolgenZeile } from "../FolgenVorGeste.jsx";
const weeks = [{ tag: "W", monday: "2026-12-28T11:00:00.000Z" }], WEG = { namen: ["Ada Probe"], schichten: ["W|0|1", "W|0|2"], folgen: ["Bett für Ada Probe in Haus Süd, 2 Nächte"], rest: 0 }, F = { antragId: "a1", maId: "p1", maName: "Max Muster", status: "offen", von: "2099-12-29", bis: "2099-12-30", schichten: [] };
afterEach(() => folgenVorGesteSetzen(null));
const lauf = (o = {}) => { const folge = [], toast = vi.fn(), motor = { wegeTun: async (l) => { folge.push(["ersatz", l]); return o.erg || { eingesetzt: [{ name: "Ada Probe", gesendet: true }], nicht: [], hinweise: [], dazu: ["Bett"], ergebnisse: [1] }; } };
  return { folge, toast, p: freigabeTun({ id: "a1", weg: WEG, frei: !!o.frei, freigeben: async () => { folge.push(["frei"]); return o.ja; }, motor, merken: (id, x) => folge.push(["notiz", x && x.text]), toast }) }; };

describe("Einsatz freigeben : die Zeile", () => {
  it("die Worte : Schichten, Tage, wer, was mitkommt", () => {
    const s = freigabeSicht({ wege: [WEG], weeks }, { frei: false, weeks }), t = html(<FolgenZeile sicht={s} fall="Wenn freigegeben" onNehmen={() => {}} nehmenText="Freigeben und Ada Probe einsetzen" />).replace(/<style>.*?<\/style>/s, "").replace(/<[^>]+>/g, "|");
    expect(t.replace(/\|+/g, "|")).toBe("|Vorschlag|Es ist noch nichts eingetragen.|Wenn freigegeben|2 Schichten|werden dann frei: 29.12. und 30.12. |Ada Probe|: 2 Nächte Haus Süd|Freigeben und Ada Probe einsetzen|");
    expect(tageWort(["W|0|0", "W|0|1", "W|0|2", "W|0|3"], weeks)).toBe("28.12. bis 31.12."); expect(freigabeSicht({ wege: [], grund: "Hier fehlt niemand mehr." }, {})).toBe(null); expect(freigabeSicht({ wege: [], offen: true, grund: "Dafür ist gerade niemand frei." }, {}).satz).toBe("Dafür ist gerade niemand frei.");
  });
  it("eine Zeile je Person ; was niemandem gehört, steht darunter", () => {
    const w = { namen: ["Ada Probe", "Ben Muster", "Ada Probe-Lang"], schichten: ["W|0|1"], folgen: ["Bett für Ada Probe in Haus Süd, Hof 2, 1 Nacht", "Ada Probe fährt bei Cem Test mit", "Ada Probe-Lang fährt bei Cem Test mit", "Unterkunft: Aufgabe an die Abteilung"], rest: 2 };
    expect(jePerson(w)).toEqual({ personen: [{ name: "Ada Probe", text: "1 Nacht Haus Süd, Hof 2, fährt bei Cem Test mit" }, { name: "Ben Muster", text: "könnte einspringen" }, { name: "Ada Probe-Lang", text: "fährt bei Cem Test mit" }], dazu: ["Unterkunft: Aufgabe an die Abteilung"] });
    expect(freigabeSicht({ wege: [w] }, {}).loesung.satz).toBe("Unterkunft: Aufgabe an die Abteilung. 2 Schichten bleiben offen.");
  });
  it("der Druck merkt sich, ob er auch entschieden hat : dann nimmt das eine « Rückgängig » beides zurück", async () => { for (const frei of [false, true]) { const x = []; await freigabeTun({ id: "a1", weg: WEG, frei, freigeben: async () => true, motor: { wegeTun: async () => ({ eingesetzt: [{ name: "Ada Probe" }], nicht: [], hinweise: [], ergebnisse: [1] }) }, merken: (id, y) => x.push(y), toast: () => {} }); expect(x.at(-1).mitEntscheidung).toBe(!frei); } });
  it("ein Druck : erst die Entscheidung der App, dann der Ersatz", async () => { const l = lauf({ ja: true }); await l.p; expect(l.folge.map((x) => x[0])).toEqual(["frei", "notiz", "ersatz", "notiz"]); expect(l.folge.at(-1)[1]).toBe("Ada Probe eingesetzt und informiert, Bett eingetragen."); });
  it("« Abbrechen » in der Frage der App, oder abgewiesen : nichts wird eingetragen", async () => { for (const ja of [undefined, false]) { const l = lauf({ ja }); await l.p; expect(l.folge).toEqual([["frei"]]); } });
  it("schon freigegeben : ohne neue Entscheidung ; geht es nicht, steht der Grund da", async () => { const l = lauf({ frei: true, erg: { eingesetzt: [], nicht: [["a1", "Nachweis fehlt."]], hinweise: [], ergebnisse: [] } }); await l.p; expect(l.folge.map((x) => x[0])).toEqual(["notiz", "ersatz", "notiz"]); expect(l.folge.at(-1)[1]).toBe(null); expect(l.toast).toHaveBeenCalledWith("Nachweis fehlt.", "err"); });
  it("ohne Schreibrecht am Plan, abgelehnt, vorbei oder Schalter aus : nichts", () => {
    expect(html(<FolgenFreigabe f={F} rechte={{ lesen: true, nehmen: false }} />)).toBe("");
    for (const [an, f] of [[false, F], [true, { ...F, status: "abgelehnt" }], [true, { ...F, von: "2020-01-01", bis: "2020-01-02" }]]) { folgenVorGesteSetzen(an); expect(html(<FolgenFreigabeTor f={f} />)).toBe(""); }
  });
});
