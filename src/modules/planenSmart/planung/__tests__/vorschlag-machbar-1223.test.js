// S6-PLANEN lot 1 — le brouillon AVEC le juge : l'impossible n'est jamais proposé, et l'écran sait dire pourquoi.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { voll, bloecke, kasten, KARTE } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { distanzSchluessel, MATRIX_ART, planungsKontext } from "../../../einsatzsteuerung/logic.js";
import { wochenVorschlag, vorschlagLauf, vorschlagGruende, uebergangenText, offenText, zuBestaetigen } from "../../../../lib/planung/wochenVorschlag.js";
import { variantenVergleich } from "../../../../lib/planung/wochenLots.js";
import { inRuhe } from "../../../../lib/planung/inRuhe.js";
import { richterBauen } from "../richter.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const BAU = "Südstraße 1, Musterstadt", heim = (id) => `Heimweg ${id}, Musterdorf`;
const matrix = (km) => Object.fromEntries(Object.entries(km).map(([id, n]) => [distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: heim(id), nach: BAU }), { km: n, lage: "berechnet", quelle: "Banc" }]));
function welt(extra = {}) {
  const b = bloecke(); b[1] = { ...kasten("Süd", [[2, "06:00-14:00"]], [["SIPO", "p3"], ["SAKRA", null]]), addr: BAU };
  const s = voll({ blocks: b, ...extra }); s.sd = { mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, start: heim(m.id) })) };
  const tuerKontext = planungsKontext({ stammdaten: s.sd, antraege: [], verfuegbarkeit: s.verf, qualis: s.qualis });
  const ctxFuer = () => ({ stammdaten: s.sd, sd: s.sd, qualis: s.qualis, monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "", tuerKontext });
  return { s, week: s.weeks[0], ctxFuer };
}
const mit = (w, km) => wochenVorschlag({ week: w.week, ctxFuer: w.ctxFuer, richter: richterBauen({ stand: w.s, matrix: matrix(km) }) });

describe("S6 · le brouillon et la règle du Planspiel", () => {
  it("sans juge : exactement le brouillon d'hier, sans un champ de plus", () => {
    const w = welt({ unterkuenfte: [] }), v = wochenVorschlag({ week: w.week, ctxFuer: w.ctxFuer });
    expect(Object.keys(v)).toEqual(["gemessen", "zeilen", "zahl"]);
    expect(v.zeilen).toHaveLength(1);
    expect(v.zeilen[0].vorschlag).toBeTruthy();
    expect(JSON.stringify(v)).not.toMatch(/machbar|hindernis/);
  });
  it("les trop loins sans lit sont passés avec leurs km ; la personne proche est proposée", () => {
    const w = welt({ unterkuenfte: [] }), v = mit(w, { p4: 500, p6: 600, p7: 42 }), z = v.zeilen[0];
    expect(z.vorschlag).toBe("Person p7");
    expect(z.uebergangen.filter((u) => u.grund === "machbar").map((u) => u.name).sort()).toEqual(["Person p4", "Person p6"]);
    expect(z.uebergangen.filter((u) => u.grund === "machbar").map((u) => uebergangenText(u)).sort()).toEqual(["500 km, kein Bett in den erfassten Unterkünften", "600 km, kein Bett in den erfassten Unterkünften"]);
    expect(z.alternativen.map((a) => a.name)).not.toContain("Person p4");
    expect(vorschlagGruende(z.fakten).map((g) => g.text)).toContain("42 km bis zur Baustelle");
    expect(v).toMatchObject({ machbarGelesen: true, nichtGelesen: [] });
  });
  it("personne ne peut venir : le poste reste vide et dit pourquoi", () => {
    const w = welt({ unterkuenfte: [] }), z = mit(w, { p4: 500, p6: 600, p7: 700 }).zeilen[0];
    expect(z).toMatchObject({ vorschlag: null, offenGrund: "machbar" });
    expect(offenText(z)).toBe("Wer frei ist, kann nicht kommen: kein Bett in den erfassten Unterkünften.");
  });
  it("aucun véhicule pour la Schicht : dit une fois, pas une fois par personne", () => {
    const w = welt(); w.s.fuhrpark = { ...w.s.fuhrpark, fahrzeuge: w.s.fuhrpark.fahrzeuge.map((f) => ({ ...f, status: "werkstatt" })) };
    const z = mit(w, { p4: 20, p6: 20, p7: 20 }).zeilen[0];
    expect(z.uebergangen.filter((u) => u.grund === "machbar")).toEqual([]);
    expect(offenText(z)).toBe("Diese Schicht geht so nicht: kein Fahrzeug mit genug Plätzen frei.");
  });
  it("état non lu : le brouillon se fait, et dit que la règle n'a pas été jugée", () => {
    const w = welt(), v = wochenVorschlag({ week: w.week, ctxFuer: w.ctxFuer, richter: richterBauen({ stand: null }) });
    expect(v.machbarGelesen).toBe(false);
    expect(v.zeilen[0].vorschlag).toBeTruthy();
  });
  it("distance non lue : proposée, « à confirmer » dit en clair", () => {
    const w = welt({ unterkuenfte: null }), z = mit(w, {}).zeilen[0];
    expect(zuBestaetigen(z.fakten)).toContain("Entfernung nicht gelesen");
  });
  it("les deux variantes portent leurs km et leurs nuits", () => {
    const w = welt(), v = variantenVergleich({ week: w.week, ctxFuer: w.ctxFuer, richter: richterBauen({ stand: w.s, matrix: matrix({ p4: 500, p6: 30, p7: 30 }) }) });
    for (const x of v.varianten) expect(x.zahlen).toMatchObject({ kmUngelesen: 0, naechteUngelesen: 0 });
    expect(variantenVergleich({ week: w.week, ctxFuer: w.ctxFuer }).varianten[0].zahlen).toMatchObject({ km: null, naechte: null });
  });
  it("en tranches ou d'un trait : le même résultat ; interrompu : null", async () => {
    const w = welt(), o = () => ({ week: w.week, ctxFuer: w.ctxFuer, richter: richterBauen({ stand: w.s, matrix: matrix({ p4: 500, p6: 30, p7: 30 }) }) });
    let t = 0; const immer = { scheibe: 1, uhr: () => (t += 5), pause: () => Promise.resolve() };
    expect(await inRuhe(vorschlagLauf(o()), immer)).toEqual(wochenVorschlag(o()));
    expect(await inRuhe(vorschlagLauf(o()), { ...immer, abgebrochen: () => true })).toBeNull();
  });
});
