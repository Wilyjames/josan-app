// MA-TELEFON 24.12.2026 — trois chemins du Lohn (trouvés par ABNAHME-2) : chacun mène au cas, pas à l'écran. MONDE INVENTÉ.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";
vi.mock("react", async (orig) => { const m = miniReact(await orig()); const memo = (f) => f; return { ...m, memo, default: { ...m.default, memo } }; });
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: undefined, isLoading: false, isError: false }), useQueryClient: () => ({ invalidateQueries: async () => {}, setQueryData: () => {} }) }));
const R = await import("react");
const { setDemo, setGlobalDemo } = await import("../../../lib/storage.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { leererZeitbefund } = await import("../../zeitbefund/logic.js");
const { default: Zeiterfassung } = await import("../../zeitbefund/components/Zeiterfassung.jsx");
const { artAmTag } = await import("../../abwesenheit/logic.js");
const { default: StundenTrotzAbwesenheit } = await import("../../abwesenheit/components/StundenTrotzAbwesenheit.jsx");
const W = await import("../monatWunsch1223.js");
const { lohnAnomalien, pruefGruppen } = await import("../pruefassistent.js");

const zb = (sid, name, bis) => { const z = leererZeitbefund({ sid, tag: "2026-11-09", person: { name }, ort: { weekTag: "09.11-15.11.26", bi: 0, d: 0, pi: 1 } });
  z.plan = { von: "07:00", bis: "15:00", netto: 450, funktion: "150 SA", baustelle: "OT-PRÜFSTAND", kunde: null, status: null }; z.ist = { von: "07:00", bis, pause: null, abgleich: null }; return z; };
const welt = [zb("S-A", "Ada Erfunden", "13:00"), zb("S-B", "Bela Erfunden", "17:00")];
const ansicht = () => <Zeiterfassung zeitbefunde={welt} sicht="lohn" drole="chefin" klaerungen={[]} anwesen={{}} ist={{}} durchfuehrung={{}} antraege={[]} conf={{}} onKlaerung={null} />;
const zeilen = (b) => finden(b, "data-anker", "ze-zeile").length;
beforeEach(() => { zuruecksetzen(); setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); W.lohnZeitWuenschen(""); W.abwesenheitWuenschen(null); });

describe("① « Einzelne in der Zeiterfassung entscheiden »", () => {
  it("les numéros voyagent une demi-minute ; sans eux, le filtre « Abweichung » d'hier", () => {
    W.lohnZeitWuenschen("2026-11", 1000, ["x"]); expect(W.lohnZeitIds(2000)).toEqual(["x"]); expect(W.lohnZeitIds(40000)).toBe(null);
    W.lohnZeitWuenschen("2026-11", 1000); expect(W.lohnZeitIds(2000)).toBe(null); expect(W.lohnZeitWunsch(2000)).toBe(true);
    W.lohnZeitWuenschen("", 1000, ["x"]); expect(W.lohnZeitIds(2000)).toBe(null);
  });
  it("seules les Schichten à régler sont là, et un bouton rend toutes les autres", async () => {
    expect(zeilen(await rendern(ansicht(), R))).toBe(2); zuruecksetzen();
    W.lohnZeitWuenschen("2026-11", Date.now(), [welt[0].id]); const b = await rendern(ansicht(), R);
    expect(zeilen(b)).toBe(1); expect(finden(b, "data-anker", "ze-nur-weg")).toHaveLength(1);
  });
});
describe("② « Stunden abrechnen »", () => {
  it("le champ des minutes s'ouvre avec le Vorschlag écrit à côté", async () => {
    const b = await rendern(ansicht(), R), k = finden(b, "data-anker", "ze-abr-oeffnen"); expect(k.length).toBeGreaterThan(0);
    k[0].props.onClick(); const f = finden(await rendern(ansicht(), R), "data-anker", "ze-abr-eingabe-minuten");
    expect(f).toHaveLength(1); expect(Number(f[0].props.value)).toBeGreaterThan(0);
  });
});
describe("③ « Abwesend und trotzdem Stunden »", () => {
  const person = (name, tage) => ({ maId: name, name, abwesend: true, abwesendTage: tage, schichten: [...tage, "2026-11-03"].map((datum) => ({ datum, stunden: 7.5, von: "07:00", bis: "15:00", baustelle: "OT-PRÜFSTAND" })) });
  const punkte = (...l) => lohnAnomalien(l, null, "2026-11-30").filter((p) => p.typ === "abwesend_mit_stunden");
  it("la cible porte le mois, la personne et seulement les jours en cause", () => {
    const [p] = punkte(person("Ada Erfunden", ["2026-11-26", "2026-11-27"]));
    expect(p.ziel).toMatchObject({ view: "abwesenheiten", monat: "2026-11", name: "Ada Erfunden" }); expect(p.ziel.faelle.map((f) => f.tag)).toEqual(["2026-11-26", "2026-11-27"]);
  });
  it("deux personnes : le mois et tous les jours, sans choisir une personne", () => {
    const [g] = pruefGruppen(punkte(person("Ada Erfunden", ["2026-11-26"]), person("Bela Erfunden", ["2026-11-27"])));
    expect(g.ziel.name).toBe(""); expect(g.ziel.monat).toBe("2026-11"); expect(g.ziel.faelle.map((f) => f.name)).toEqual(["Ada Erfunden", "Bela Erfunden"]);
  });
  it("sans jour connu : l'écran seul, comme avant", () => expect(punkte({ name: "Ada Erfunden", abwesend: true, schichten: [{ datum: "2026-11-26", stunden: 8 }] })[0].ziel).toEqual({ view: "abwesenheiten" }));
  it("le souhait vaut une demi-minute, et une cible sans mois l'efface", () => {
    W.abwesenheitWuenschen({ monat: "2026-11", name: "Ada Erfunden", faelle: [] }, 1000); expect(W.abwesenheitWunsch(2000)).toMatchObject({ monat: "2026-11", name: "Ada Erfunden" }); expect(W.abwesenheitWunsch(40000)).toBe(null);
    W.abwesenheitWuenschen({ monat: "2026-11" }, 1000); W.abwesenheitWuenschen({ view: "abwesenheiten" }, 1000); expect(W.abwesenheitWunsch(2000)).toBe(null);
  });
  it("à l'écran : le jour, l'absence et la Schicht comptée, côte à côte", async () => {
    const raster = [{ name: "Ada Erfunden", zellen: { "2026-11-26": "Krank" } }]; expect(artAmTag(raster, "ada erfunden", "2026-11-26")).toBe("Krank");
    const b = text(await rendern(<StundenTrotzAbwesenheit zeilen={raster} faelle={[{ name: "Ada Erfunden", tag: "2026-11-26", von: "07:00", bis: "15:00", stunden: 7.5, baustelle: "OT-PRÜFSTAND" }]} />, R));
    for (const w of ["26.11.2026", "Krank", "07:00–15:00", "7,50 Std.", "OT-PRÜFSTAND"]) expect(b).toContain(w);
  });
});
