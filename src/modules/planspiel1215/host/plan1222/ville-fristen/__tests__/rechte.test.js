import { describe, it, expect } from "vitest";
import { verborgenFuer, wegFuer } from "../rechte.js";
import { standBauen } from "../lesen.js";
import { optionenAus } from "../optionen.js";
import { ueberfluessig } from "../bescheide.js";
import { JETZT } from "./_welt.js";

const reg = { um: JETZT, fahrten: [], todos: [], unterkunft: { unterkuenfte: [{ id: "u1", name: "Haus Süd", baustelle: "Musterstadt Gbf", belegungen: [{ id: "b", maId: "m1", name: "Falk Demowski", von: "2026-12-01", bis: "2026-12-26" }] }], vertraege: [] },
  fahrzeuge: [{ id: "f1", kennzeichen: "B-XX 1", tuevBis: "2026-12-29", mitarbeiterId: "m1" }] };
const lage = (profil) => { const s = standBauen({ _profil: profil }, reg, { jetzt: JETZT, fenster: { weeks: [{ tag: "KW52", monday: "2026-12-21", blocks: [] }], antraege: [] }, stand: { qualis: [] } }); return { s, o: optionenAus(s) }; };

describe("ville-fristen · chacun voit ce que ses écrans de l'app montrent", () => {
  it("les droits d'écran existants décident, par profil", () => {
    expect(verborgenFuer("chefin")).toEqual([]); expect(verborgenFuer("einsatzleiter")).toEqual([]); expect(verborgenFuer("qm")).toEqual([]);
    expect(verborgenFuer("projektmanager")).toEqual(["unterkunft", "fuhrpark", "nachweise"]); expect(verborgenFuer("teamleiter")).toEqual(["fuhrpark"]); expect(verborgenFuer("verwaltung")).toEqual(["fuhrpark"]); expect(verborgenFuer("fuhrpark")).toEqual(["unterkunft", "nachweise"]);
    expect(verborgenFuer("")).toHaveLength(3); expect(verborgenFuer("chefin", () => { throw new Error("x"); })).toHaveLength(3);
  });
  it("une source cachée ne donne ni option ni fausse alerte « nicht gelesen »", () => {
    const pm = lage("projektmanager"); expect(pm.s.haeuser).toBeNull(); expect(pm.s.fahrzeuge).toBeNull(); expect(pm.o.nichtGelesen).toEqual([]); expect(pm.o.verborgen).toEqual(["Unterkunft", "Nachweise", "Fuhrpark"]);
    const tl = lage("teamleiter"); expect(tl.s.haeuser).toHaveLength(1); expect(tl.s.fahrzeuge).toBeNull(); expect(lage("chefin").s.fahrzeuge).toHaveLength(1);
  });
  it("une source cachée ne fait jamais retirer un Bescheid", () => {
    const o = lage("chefin").o, t = [{ id: "t", titel: "TÜV für B-XX 9: entscheiden bis 23.12.2026", status: "offen", besitzerRolle: "fuhrpark" }];
    expect(ueberfluessig({ ...o, verborgen: ["Fuhrpark"] }, t)).toEqual([]);
  });
  it("« … öffnen » vise un écran que le profil a, sinon pas de bouton", () => {
    const z = (view) => ({ ansicht: { view, weekTag: "KW52" } });
    expect(wegFuer(z("fuhrpark"), "fuhrpark")).toEqual({ ziel: { view: "fzwartung", weekTag: "KW52" }, wort: "Fuhrpark" }); expect(wegFuer(z("fuhrpark"), "fahrgemeinschaft").ziel.view).toBe("fzliste");
    expect(wegFuer(z("verwaltung"), "teamleiter")).toMatchObject({ ziel: { view: "stamm" }, wort: "Stammdaten" }); expect(wegFuer(z("unbest"), "projektmanager").ziel.view).toBe("plan"); expect(wegFuer(z("unterkunft"), "projektmanager")).toBeNull();
  });
});
