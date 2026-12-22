// PLAN 1222 · HAND — « Wenn? » → les vraies cases : sur la semaine inventée de WENN-EINS, comptée à la main.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { gesamtPruefen } from "../../../../../v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import * as M from "../../../wennEinsModell1222.js";
import * as O from "../../../wennEinsOptionen1222.js";
import { weltStand, H, P, LESER } from "../../../__tests__/_wennEinsWelt.js";
import { wennAktionen, zeilenVon } from "../ausWenn.js";
import { pflichtVon } from "../_vertrag.js";

beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));
afterEach(() => schalterLeserSetzen(null));
const spiel = async (E, stand = weltStand()) => {
  const b = M.basisLesen(stand, { heute: H, profil: "chefin", leser: LESER }), r = M.durchspielen(b, E), x = await O.optionenRechnen(b, E, r, { rechnen: async (w) => gesamtPruefen(w) });
  const tat = (R, mehr = {}) => wennAktionen({ r: R, wochen: stand.weeks, antraege: stand.antraege, namen: (id) => (stand.sd.mitarbeiter.find((m) => m.id === id) || {}).name || "", ...mehr });
  return { r, x, tat, von: (id) => x.optionen.find((o) => o.id === id).r };
};
const kurz = (l) => l.map((a) => [a.art, a.werte.block, a.werte.tag, a.werte.pi, a.werte.name || a.werte.ersatz, a.werte.statt || a.werte.abwesender]);

describe("Übernehmen aus « Wenn? »", () => {
  it("Britta fällt aus → Carla in GENAU Brittas Zelle, danach der Plan ; jede Aktion ist vollständig", async () => {
    const { r, tat } = await spiel([M.ereignis("person", P.SA2)]), { aktionen, handarbeit } = tat(r);
    expect(kurz(aktionen)).toEqual([["plan.besetzen", 1, 1, 1, "Carla SA-3", "SA2"], ["plan.senden", undefined, undefined, undefined, undefined, undefined]]);
    expect(aktionen[0].werte).toMatchObject({ weekTag: "KW51-2026", maId: P.SA3 }); expect(aktionen[0].basis).toEqual({ person: "SA2" }); expect(handarbeit).toEqual(["Fehlt weiter für Süd, Di 15.12.2026, 22–6 Uhr: 1 × Bett."]);   // Brittas Bett ist bis 18.12. belegt
    for (const a of aktionen) for (const f of pflichtVon(a.art)) expect(a.werte[f], `${a.art}.${f}`).not.toBeUndefined();
  });
  it("die Abwesenheit ist gemeldet → die Ersatz-Kette der App", async () => {
    const s = weltStand(); const { r, tat } = await spiel([M.ereignis("person", P.SA2)], s);
    expect(kurz(tat(r, { antraege: [{ name: "SA2", von: "2026-12-15", bis: "2026-12-16", status: "genehmigt" }] }).aktionen)[0]).toEqual(["plan.ersatz", 1, 1, 1, "Carla SA-3", "SA2"]);
  });
  it("Tausch : wer eine Zelle frei macht, kommt zuerst ; das fehlende Bett bleibt von Hand", async () => {
    const s = weltStand(); s.sd.mitarbeiter.find((m) => m.id === P.SA2).gesperrteFunktionen = []; s.qualis.push({ maId: P.SA2, name: "Prüfungsschein SIPO", ablauf: "2027-06-30" });
    const { von, tat } = await spiel([M.ereignis("person", P.SI1)], s), { aktionen, handarbeit } = tat(von("tausch"));
    expect(kurz(aktionen).slice(0, 2)).toEqual([["plan.besetzen", 1, 1, 1, "Carla SA-3", "SA2"], ["plan.besetzen", 0, 1, 0, "Britta SA-2", "SI1"]]);
    expect(handarbeit.some((t) => /Bett/.test(t))).toBe(true);
  });
  it("Verstärkung, Absage, neuer Auftrag : keine erfundene Tat, sondern « von Hand »", async () => {
    const { von, tat } = await spiel([M.ereignis("person", P.SI1)]); const v = tat(von("verstaerkung")); expect(v.aktionen).toEqual([]); expect(v.handarbeit.join()).toContain("Verstärkung von außen suchen");
    const a = await spiel([M.ereignis("auftrag", "neu1", { tag: "2026-12-15", uhr: { von: "22:00", bis: "06:00" }, posten: [{ funktion: "150", anzahl: 1 }] })]); expect(a.tat(a.r).aktionen).toEqual([]); expect(a.tat(a.r).handarbeit[0]).toContain("neuen Auftrag");
  });
  it("Woche nicht geladen → nichts geraten ; ohne Ergebnis leer", async () => {
    const { r, tat } = await spiel([M.ereignis("person", P.SA2)]); expect(tat(r, { wochen: [] })).toMatchObject({ aktionen: [] }); expect(tat(r, { wochen: [] }).handarbeit).toHaveLength(1);
    expect(wennAktionen({ r: null })).toEqual({ aktionen: [], handarbeit: [] }); expect(zeilenVon(null, "x|0|0")).toBeNull();
  });
});
