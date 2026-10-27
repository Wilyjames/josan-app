// R3.3 · Inhaber-Entscheid : « Kasten löschen darf LN nicht umnummerieren
// (sauber abbrechen) ». Gemessen : die Kaskade indizierte state:ln neu, die
// LN-Dokumente (state:dokumente, baustelle = <woche>|<bi>) aber nicht — das
// LN von Kasten B zeigte nach dem Löschen von Kasten A auf Kasten C.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { lnUmnummerierung } from "../kastenNummern.js";

const TAG = "24.08-30.08.26";
const mk = (t, anr) => { const b = emptyBlock(); b.titles[0] = t; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr, status: "Erfolgreich" }; return b; };
const woche = () => [{ tag: TAG, monday: "2026-08-24", blocks: [mk("A", "A-1"), mk("B", "B-1"), mk("C", "C-1")] }];
const ln = (id, bi, extra = {}) => ({ id, wurzel: id, version: 1, vorlage: "LNW-INFRAGO", baustelle: `${TAG}|${bi}`, anr: `X-${bi}`, zustand: "Entwurf", entscheidungen: [], ...extra });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("Kasten löschen nummeriert kein LN um", () => {
  it("bricht ab, bevor etwas geschrieben wird, wenn ein unterschriebenes LN dahinter liegt", async () => {
    const doks = [ln("d1", 1, { zustand: "unterschrieben" })];
    await sSet("state:dokumente", doks);
    await sSet("state:ln", { [`${TAG}|1`]: { x: 1 } });
    const plan = baustellenLoeschplan(woche(), { weekTag: TAG, bi: 0 });
    await expect(baustelleSidecarsLoeschen(plan, { wer: "Test" })).rejects.toThrow(/Löschen abgebrochen.*Kasten 2.*nichts gelöscht/);
    expect(await sGet("state:ln", {})).toEqual({ [`${TAG}|1`]: { x: 1 } });
    expect(await sGet("state:dokumente", [])).toEqual(doks);
  });

  it("ein vom LN-Manager zugeordneter Entwurf zählt auch", () => {
    const plan = baustellenLoeschplan(woche(), { weekTag: TAG, bi: 0 });
    const t = lnUmnummerierung(plan, [ln("d2", 2, { entscheidungen: [{ art: "zuordnung" }] })]);
    expect(t).toEqual([{ id: "d2", art: "ln", key: `${TAG}|2`, neu: `${TAG}|1`, bezeichnung: "X-2" }]);
  });

  it("löscht weiter, wenn nur abgeleitete Entwürfe, das LN des gelöschten Kastens oder LN davor betroffen sind", async () => {
    await sSet("state:dokumente", [ln("e1", 1), ln("e2", 2, { zustand: "unterschrieben" }), ln("e0", 0, { zustand: "unterschrieben" })]);
    const plan = baustellenLoeschplan(woche(), { weekTag: TAG, bi: 2 });
    await baustelleSidecarsLoeschen(plan, { wer: "Test" });
    const plan2 = baustellenLoeschplan(woche(), { weekTag: TAG, bi: 0 });
    expect(lnUmnummerierung(plan2, [ln("e1", 1), ln("a", 2, { zustand: "archiviert" })])).toEqual([]);
  });
});
