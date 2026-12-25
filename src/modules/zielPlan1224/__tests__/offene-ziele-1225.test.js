// ZWILLING-SMART-4 · 25.12 — « Ziel suchen » : ce qui manque dans les 7 jours devient un but à prendre. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { kastenAus } from "../uebernehmenTuer.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { auftragAus } from "../uebernehmen.js";
import { offeneZiele, wochenFehlen, zielAusOffen } from "../offeneZiele.js";

const W = welt4Wochen({ wochen: 2 }), MONTAG = "2026-11-30", kopie = (x) => JSON.parse(JSON.stringify(x)), SI = "100 SI";
const kasten = (f, tage, titel, uhr = "06:00-14:00", wer = "") => kastenAus({ baustelle: titel, uhrzeit: uhr, tage, zeilen: f.map((x) => ({ funktion: x, perDay: Object.fromEntries(tage.map((d) => [d, { name: wer, maId: wer ? "ma-999" : "" }])) })) });
const mitWelt = (...k) => { const weeks = W.wochen.map((w) => kopie(wocheEntpacken(w))); weeks[1].blocks.push(...k); return { stand: { weeks, sd: W.stammdaten, verf: null } }; };   // avec l'équipe et l'historique du monde : le moteur y trouve des personnes
const mit = (...k) => { const weeks = W.wochen.map((w) => { const x = kopie(wocheEntpacken(w)); x.blocks = []; return x; }), w = weeks[1]; w.blocks.push(...k); return { stand: { weeks, sd: W.stammdaten, verf: null }, w }; };
const o = { heute: MONTAG };

describe("ce qui manque dans les 7 jours", () => {
  it("un but par lieu et heure, le plus proche d'abord ; complet, annulé ou passé : pas dans la liste", () => {
    const m = mit(kasten([SI], [2, 3], "Süd"), kasten([SI, "150 SA"], [0], "Nord"), kasten([SI], [2], "süd"), kasten([SI], [1], "Süd", "22:00-06:00"), kasten([SI], [1], "Voll", "06:00-14:00", "Testperson 999"), kasten([SI], [1], "Storno")); m.w.blocks[5].days[1].status = "Storniert";
    const l = offeneZiele(m.stand, o); expect(l.map((x) => [x.baustelle, x.uhrzeit, x.tage.join(), x.posten])).toEqual([["Nord", "06:00-14:00", "Mo", 2], ["Süd", "22:00-06:00", "Di", 1], ["Süd", "06:00-14:00", "Mi,Do", 3]]); expect(l[2].kaesten).toEqual({ 2: [0, 2], 3: [0] });
    expect(offeneZiele(m.stand, { heute: "2026-12-01" }).map((x) => x.baustelle)).toEqual(["Süd", "Süd"]); expect(offeneZiele(m.stand, { ...o, uhrJetzt: "06:30" }).map((x) => x.baustelle)).toEqual(["Süd", "Süd"]); expect(offeneZiele(m.stand, { heute: "2026-11-23" })).toEqual([]);
    expect(offeneZiele(null, o)).toBe(null); expect(offeneZiele({ weeks: [] }, o)).toBe(null); expect(offeneZiele(mit().stand, o)).toEqual([]);
  });
  it("un appui : trois plans pour ces places-là, et le « Ja » remplit les lignes ouvertes, sans Kasten de plus", () => {
    const m = mitWelt(kasten([SI], [2, 3], "Süd"), kasten([SI], [0], "Nord")), z = offeneZiele(m.stand, o).find((x) => x.baustelle === "Süd"), R = dreiPlaene(m.stand, { heute: MONTAG, uhrJetzt: "", ziel: { baustelle: "Neue Baustelle", ...zielAusOffen(z) }, rolle: "chefin" });
    expect(R.ziel.baustelle).toBe("Süd"); expect(R.ziel.tage.map((t) => t.index)).toEqual([2, 3]); expect(R.plaene.length).toBeGreaterThan(0);
    const a = auftragAus(R.plaene[0], R, m.stand); expect(a.ok, a.halt).toBe(true); expect(JSON.stringify(a.zeilen)).toContain("füllt 2 offene Posten in Süd (Mi, Do)");
  });
  it("une semaine pas lue est nommée", () => { const s = mit().stand; expect(wochenFehlen(s, { heute: MONTAG })).toEqual([]); expect(wochenFehlen(s, { heute: "2026-12-02" })).toEqual(["2026-12-07"]); expect(wochenFehlen(null, { heute: MONTAG })).toEqual([]); });
});
