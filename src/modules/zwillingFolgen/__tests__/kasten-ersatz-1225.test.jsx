// ZWILLING-SMART-2 (25.12.2026) · « + Mitarbeiter » : die offene Stelle eines Kastens. Erfundene Welt.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { kastenOffen } from "../kastenOffen1225.js";
import { folgenVorGesteSetzen } from "../schalter.js";
import WirkungVorab from "../../zwillingRegler/vorSpeichern/WirkungVorab.jsx";
import { schichtenVon, kommendeSchichten } from "../ersatzLoesen.js";
const JETZT = new Date("2026-12-21T08:00:00Z");
const woche = (zellen, mehr = {}) => ({ tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z", blocks: [{ titles: ["", "", "Musterstadt", "", "", "", ""], days: Array.from({ length: 7 }, () => ({ uhrzeit: "08:00-16:00", ...mehr })), pers: zellen.map((z) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === 2 ? z : {})) })) }] });
afterEach(() => folgenVorGesteSetzen(null));
describe("die offene Stelle", () => {
  it("Funktion da, Person fehlt : die Schicht, mit ihrer Kennung im Plan ; der Motor findet genau sie", () => {
    const w = woche([{ funktion: "100 SI" }, { funktion: "150 SA", gemeldet: "Ada Beispiel" }]), o = kastenOffen(w, 0, 2, JETZT);
    expect(o).toEqual({ satz: "1 Stelle ohne Person: 100 SI.", ding: { id: "schicht:2026-12-21:0-2", name: "Musterstadt", tag: "2026-12-23", grund: "1 Stelle ohne Person: 100 SI." } });
    expect(schichtenVon(o.ding, kommendeSchichten([w], JETZT.getTime()), [w], { heute: "2026-12-21" }).map((s) => s.id)).toEqual(["KW52-2026|0|2"]);
    expect(kastenOffen(woche([{ funktion: "100 SI" }, { funktion: "100 SI" }, { funktion: "150 SA" }]), 0, 2, JETZT).satz).toBe("3 Stellen ohne Person: 100 SI und 150 SA.");
  });
  it("alles besetzt, keine Funktion, Tag vorbei, anderer Tag, kein Plan : nichts", () => {
    expect(kastenOffen(woche([{ funktion: "100 SI", gemeldet: "Ada Beispiel" }]), 0, 2, JETZT)).toBe(null); expect(kastenOffen(woche([{}]), 0, 2, JETZT)).toBe(null); const w = woche([{ funktion: "100 SI" }]);
    expect(kastenOffen(w, 0, 2, new Date("2026-12-24T08:00:00Z"))).toBe(null); expect(kastenOffen(w, 0, 3, JETZT)).toBe(null); expect(kastenOffen(null, 0, 2, JETZT)).toBe(null); expect(kastenOffen(w, 7, 2, JETZT)).toBe(null);
  });
  it("die Nacht von gestern : offen, solange sie läuft", () => { const w = woche([{ funktion: "100 SI" }], { uhrzeit: "22:00-06:00" }); expect(kastenOffen(w, 0, 2, new Date("2026-12-24T03:00:00Z")).ding.id).toBe("schicht:2026-12-21:0-2"); expect(kastenOffen(w, 0, 2, new Date("2026-12-24T05:30:00Z"))).toBe(null); });
  it("Schlüssel aus : der Kasten wie gestern ; an : derselbe Kasten, kein Absturz", () => {
    const w = { ...woche([{ funktion: "100 SI" }]), monday: "2099-12-21T11:00:00.000Z" }; folgenVorGesteSetzen(false); const aus = renderToStaticMarkup(<WirkungVorab week={w} bi={0} d={2} />); expect(aus).not.toMatch(/zwilling\.hier/);
    folgenVorGesteSetzen(true); expect(() => renderToStaticMarkup(<WirkungVorab week={w} bi={0} d={2} />)).not.toThrow(); expect(renderToStaticMarkup(<WirkungVorab week={null} bi={0} d={2} />)).toBe("");
  });
});
