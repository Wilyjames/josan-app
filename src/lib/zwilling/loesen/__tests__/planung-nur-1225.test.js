// ZWILLING-SMART-2 (25.12.2026) · « Seul le Einsatzleiter peut planifier » : der Knopf fällt weg, der Vorschlag mit den Namen bleibt und geht als Aufgabe an die Einsatzleitung. Erfundene Welt.
import { afterEach, describe, expect, it } from "vitest";
import { knoepfeFuer, loesungenFuer } from "../register.js";
import { ersatzVorschlag, ersatzWissenSetzen } from "../u-ersatz.js";
import { titelVon } from "../u-aufgabe-tueren.js";
import { darfPlanen, planungNurSetzen } from "../../planungNur1225.js";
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
});
