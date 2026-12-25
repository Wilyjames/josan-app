// ZWILLING-SMART-2 (25.12.2026) · Live : eine Zeile je Aktion, nichts doppelt, nichts verloren, die Rechte des Verlaufs. Erfundene Welt.
import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { buendeln, dazu, metadaten, ORT, passt, sicht, wahlen, zeileVon } from "../strom.js";
import { DOMAENE_LABEL } from "../../../verlauf/bereiche.js"; import { ansichtenVon } from "../../../../lib/roles.js"; import { HAUS } from "../../../../components/loesen/ImZwilling.jsx";
const T = vi.hoisted(() => ({ zeilen: [], fragen: [] })); vi.mock("../../../../lib/verlaufTabelle.js", async (o) => ({ ...(await o()), tabelleLesen: async (a) => { T.fragen.push(a); return { eintraege: T.zeilen, abgeschnitten: false }; } }));
import { EIGENE, rechtVon, VERLAUF } from "../quelle.js";
const e = (id, uhr, x = {}) => ({ id, ts: `2026-12-25T${uhr}:00.000Z`, domaene: "plan", aktion: "uhrzeit_geaendert", akteur: "Ada Beispiel", rolle: "einsatzleiter", ref: null, details: null, ...x }), z = (...a) => zeileVon(e(...a));
describe("Live · der Strom", () => {
  it("eine Zeile sagt wann, wer, wo, was, vorher und nachher, und was sie auslöst ; ihre Metadaten fehlen nicht", () => {
    const x = z("a1", "10:00", { vorher: "07:00", nachher: "06:00", ref: { weekTag: "2026-12-21", bi: 2, tag: 4 }, details: { ort: "Musterstadt Gbf", wirkung: ["Nachricht an das Team"] }, grund: "Sperrpause" });
    expect(x).toMatchObject({ konto: "Ada Beispiel", modul: "planung", modulWort: "Einsatzplanung", vorher: "07:00", nachher: "06:00", folgen: ["Nachricht an das Team"], montag: "2026-12-21", bi: 2, ok: true, grund: "Sperrpause" }); expect(x.profil).not.toBe(""); expect(x.was).not.toMatch(/_/);
    const m = Object.fromEntries(metadaten(x)); expect(m).toMatchObject({ Bereich: "plan", Aktion: "uhrzeit_geaendert", Eintrag: "a1", ort: "Musterstadt Gbf" }); expect(m.Zeitpunkt).toBe("2026-12-25T10:00:00.000Z"); expect(m.wirkung).toBe(undefined);
    expect(z("a2", "10:00", { aktion: "zugriff_verweigert" }).ok).toBe(false); expect(z("a3", "10:00", { akteur: null, rolle: null }).konto).toBe("System"); expect([zeileVon(null), zeileVon({ id: "x", ts: "?" }), zeileVon({ ts: "2026-12-25T10:00:00Z" })]).toEqual([null, null, null]);
  });
  it("dieselbe Zeile kommt nur einmal, die jüngste steht oben, eine verspätete an ihrem Platz ; nichts Neues : dieselbe Liste", () => {
    const l = dazu([], [z("a", "10:00"), z("b", "10:05"), z("a", "10:00")]); expect(l.map((x) => x.id)).toEqual(["b", "a"]); expect(dazu(l, [z("a", "10:00")])).toBe(l); expect(dazu(l, [z("c", "10:02")]).map((x) => x.id)).toEqual(["b", "c", "a"]);
  });
  it("angehalten geht nichts verloren : was danach kam, wird gezählt ; der Filter zählt mit", () => {
    const l = dazu([], [z("a", "10:00"), z("b", "10:05", { rolle: "fuhrpark", akteur: "Ben Beispiel", domaene: "fuhrpark" }), z("c", "10:10")]), k = Date.parse("2026-12-25T10:03:00Z");
    expect(sicht(l, undefined, k)).toMatchObject({ zeilen: [{ id: "a" }], danach: 2 }); expect(sicht(l).danach).toBe(0); const f = { rolle: "fuhrpark", modul: "", konto: "" }; expect(sicht(l, f, k)).toEqual({ zeilen: [], danach: 1 }); expect(l.filter((x) => passt(x, { rolle: "", modul: "planung", konto: "Ada Beispiel" }))).toHaveLength(2);
    expect(wahlen(l)).toMatchObject({ modul: [["planung", "Einsatzplanung"], ["fuhrpark", "Fuhrpark"]], konto: [["Ada Beispiel", "Ada Beispiel"], ["Ben Beispiel", "Ben Beispiel"]] });
  });
  it("gleiche Aktionen in einem Zug sind eine Zeile, und keine fehlt", () => {
    const l = dazu([], [z("a", "10:00"), z("b", "10:00"), z("c", "10:00", { akteur: "Ben Beispiel" }), z("d", "10:01")]), b = buendeln(l); expect(b.map((x) => [x.id, x.weitere.length])).toEqual([["d", 0], ["c", 0], ["b", 1]]); expect(b.flatMap((x) => [x, ...x.weitere])).toHaveLength(4);
  });
  it("jeder Knopf führt zu einem Schirm und einem Haus, die es gibt", () => { const da = ansichtenVon("master"), h = Object.values(HAUS); for (const [m, [view, haus]] of Object.entries(ORT)) { expect(Object.hasOwn(DOMAENE_LABEL, m), m).toBe(true); expect(da, m).toContain(view); if (haus) expect(h, m).toContain(haus); } });
  it("die Rechte des Verlaufs : wer ihn nicht hat, bekommt nichts und fragt nichts ; die Verwaltung nur ihre Bereiche ; ein Gehalt bleibt verdeckt", async () => {
    expect(["master", "chefin", "teamleiter"].map(rechtVon)).toEqual(["alles", "alles", "alles"]); expect(["fuhrpark", "mitarbeiter", "", null].map(rechtVon)).toEqual([null, null, null, null]); const app = fs.readFileSync("src/legacy/App.jsx", "utf8"); expect(app).toContain(`verwaltung:${JSON.stringify(EIGENE.verwaltung)}`);
    T.zeilen = [e("p", "10:00"), e("s", "10:01", { domaene: "stammdaten", aktion: "mitarbeiter_entfernt", details: { stundenlohn: 21 } }), e("v", "10:02", { domaene: "verwaltung" }), e("g", "10:03", { domaene: "verwaltung", aktion: "buero_kondition", nachher: "3500" })];
    T.fragen = []; expect((await VERLAUF.lesen({ von: "x", profil: "fuhrpark" })).eintraege).toEqual([]); expect(T.fragen).toEqual([]); const l = (await VERLAUF.lesen({ von: "x", profil: "verwaltung" })).eintraege; expect(l.map((x) => x.id)).toEqual(["v", "g"]); expect(l[1].nachher).not.toMatch(/3500/);
  });
});
