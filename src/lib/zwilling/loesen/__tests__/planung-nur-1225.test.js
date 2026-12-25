// ZWILLING-SMART-2 (25.12.2026) · « Seul le Einsatzleiter peut planifier » : der Knopf fällt weg, der Vorschlag mit den Namen bleibt und geht als Aufgabe an die Einsatzleitung. Erfundene Welt.
import { afterEach, describe, expect, it } from "vitest";
import { knoepfeFuer, loesungenFuer } from "../register.js";
import { ersatzVorschlag, ersatzWissenSetzen } from "../u-ersatz.js";
import { titelVon } from "../u-aufgabe-tueren.js";
import { darfPlanen, nurPlaner, PLAN_TUEREN, planungNurSetzen } from "../../planungNur1225.js"; import { alleLoesungen, vorschlagSatz } from "../register.js"; import { darfPlanen as stadt } from "../../../../modules/planspielFassung/rechte/planspielRechte.js";
import { rechteJetzt } from "../../../../modules/zwillingFolgen/FolgenVorGeste.jsx";
const D = { id: "schicht:2026-12-21:1-2", name: "Süd", tag: "2026-12-23" }, um = new Date("2026-12-22T08:00:00Z"), wer = (drole) => ({ drole, jetzt: um });
const weg = (n, tag) => ({ kennung: n, namen: [n], folgen: [], rest: 0, schichten: ["w|1|2"], tage: { "w|1|2": tag }, nr: [0] });
const wissen = (tag = "2026-12-23") => ersatzWissenSetzen("person", { [D.id]: { wege: [weg("Ada Beispiel", tag), weg("Ben Beispiel", tag)] } }), knopf = (drole, u = "person") => knoepfeFuer(u, [D], wer(drole)).knoepfe;
afterEach(() => { planungNurSetzen(null); ersatzWissenSetzen("", null); });
describe("nur die Einsatzleitung plant", () => {
  it("Schalter aus : die Geschäftsführung setzt ein wie bisher ; an : nur Einsatzleitung und Administrator", () => {
    wissen(); planungNurSetzen(false); expect(knopf("chefin")[0].knopf).toBe("Ada Beispiel einsetzen"); expect(rechteJetzt("chefin")).toMatchObject({ nehmen: true }); expect(darfPlanen("chefin")).toBe(true);
    planungNurSetzen(true); for (const d of ["einsatzleiter", "master"]) { expect(knopf(d)[0].knopf).toBe("Ada Beispiel einsetzen"); expect(rechteJetzt(d).nehmen).toBe(true); }
    expect(knopf("chefin").some((k) => /einsetzen/.test(k.knopf))).toBe(false); expect(rechteJetzt("chefin")).toMatchObject({ nehmen: false, vorschlag: true }); expect(rechteJetzt("lohn").vorschlag).toBe(undefined);
  });
  it("die Geschäftsführung liest den Vorschlag und gibt ihn weiter ; er steht in der Aufgabe, für heute nur, wenn die Schicht heute ist", () => {
    planungNurSetzen(true); wissen(); expect(ersatzVorschlag("person", [D])).toBe("Vorschlag: Ada Beispiel oder Ben Beispiel. Das entscheidet: Einsatzleitung.");
    const a = loesungenFuer("person", [D], wer("chefin")).find((x) => x.loesung.aufgabe).loesung; expect(a.knopf()).toBe("Aufgabe an die Einsatzleitung"); expect(a.args([D])).toMatchObject({ an: "einsatzleiter", heute: false, notiz: "Vorschlag: Ada Beispiel oder Ben Beispiel. Das entscheidet: Einsatzleitung." });
    wissen("2026-12-22"); expect(loesungenFuer("person", [D], wer("chefin")).find((x) => x.loesung.aufgabe).loesung.args([D]).heute).toBe(true); expect(titelVon("person", ["Süd"], 1)).toBe("Schicht besetzen: Süd");
    ersatzWissenSetzen("", null); expect(ersatzVorschlag("person", [D])).toBe("");
  });
  it("nur lesen heißt rechnen, nie drücken : `liest` öffnet die Rechnung, der Druck bleibt zu", async () => {
    planungNurSetzen(true); wissen(); expect(loesungenFuer("person", [D], { ...wer("chefin"), liest: true }).some((x) => x.loesung.wissen)).toBe(true);
    const { ausfuehren } = await import("../ausfuehren.js"), r = await ausfuehren({ ursache: "person", loesung: "person-beste-loesung", dinge: [D], wer: { ...wer("chefin"), liest: true } }); expect(r.getan).toEqual([]); expect(r.ok).not.toBe(true);
  });
  it("eine Meldung an die Geschäftsführung, hinter der eine leere Stelle steht : die Aufgabe geht an die Einsatzleitung", () => {
    planungNurSetzen(true); const P = { id: "stoerungen:schirm:schicht:2026-12-21:1-2", name: "1 Posten ohne Person: Süd", tag: "2026-12-23" }; ersatzWissenSetzen("offen", { [P.id]: { wege: [weg("Ada Beispiel", "2026-12-23")] } });
    const l = knoepfeFuer("offen", [P], wer("chefin")).knoepfe; expect(l.some((k) => /einsetzen/.test(k.knopf))).toBe(false); expect(l.map((k) => k.knopf)).toContain("Aufgabe an die Einsatzleitung");
  });
  it("Bett, Fahrt und Umbuchung gehören dazu ; Zustand, TÜV, Ausgabe und Vertrag nicht ; jede genannte Tür gibt es", () => {
    planungNurSetzen(true); for (const p of ["btFreiesBett", "wfBettBuchen", "wfFahrten", "faNeuerFahrer", "rsUmbuchen", "pbVormerken"]) expect(nurPlaner(p, {}), p).toBe(true); for (const p of ["btProblemFertig", "rsTuev", "rsAusgeben", "rsRueckgabeAnnehmen", "btVertragBis", "rsFahrzeugWerkstatt", "gibtsnicht", "toString"]) expect(nurPlaner(p, {}), p).toBe(false);
    const da = new Set(alleLoesungen().map((l) => l.porte)); for (const p of Object.keys(PLAN_TUEREN)) expect(da.has(p), p).toBe(true); planungNurSetzen(false); expect(nurPlaner("btFreiesBett", {})).toBe(false);
  });
  it("Fuhrpark : solange die Einsatzleitung dort nicht schreiben darf, behält der Fuhrpark den Knopf ; mit dem Recht geht er an sie", () => { planungNurSetzen(true); expect(nurPlaner("rsBedarfGeben", {})).toBe(false); expect(nurPlaner("rsBedarfGeben", { fuhrpark: ["master", "einsatzleiter"] })).toBe(true); });
  it("die Unterkunft liest den Vorschlag und gibt ihn an die Einsatzleitung ; die Einsatzleitung bucht", () => {
    const B = [{ id: "bedarf-ort:Süd", name: "Süd", tag: "2026-12-23" }], u = "bett"; planungNurSetzen(true); const l = knoepfeFuer(u, B, wer("unterkunft")).knoepfe.map((k) => k.knopf); expect(l).toContain("Aufgabe an die Einsatzleitung"); expect(l).not.toContain("Unterkunft buchen");
    expect(vorschlagSatz(u, B, wer("unterkunft"))).toBe("Vorschlag: Unterkunft buchen. Das entscheidet: Einsatzleitung."); expect(vorschlagSatz(u, B, wer("einsatzleiter"))).toBe(""); expect(knoepfeFuer(u, B, wer("einsatzleiter")).knoepfe.map((k) => k.knopf)).toContain("Unterkunft buchen");
    planungNurSetzen(false); expect(knoepfeFuer(u, B, wer("unterkunft")).knoepfe.map((k) => k.knopf)).toContain("Unterkunft buchen");
  });
  it("die Stadt fragt dieselbe Regel", () => { planungNurSetzen(true); expect(["master", "einsatzleiter", "chefin", "unterkunft"].map((d) => stadt(d))).toEqual([true, true, false, false]); planungNurSetzen(false); expect(stadt("chefin")).toBe(true); });
});
