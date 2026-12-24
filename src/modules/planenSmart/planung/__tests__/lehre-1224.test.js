// A1 SMART (24.12.2026) — « Merke dir für … » : la phrase, la source, la relecture dans la bande. Tout est inventé.
import { describe, it, expect } from "vitest";
import { planWelt } from "./_welt.js";
import { satzLesen, ART, lehrText } from "../saetze.js";
import { verlaufsQuellen, archivBedarf, QUELLEN_AKTIONEN } from "../../../../lib/erfahrung/lesen.js";
import { lehrePruefen, lehrenFuer } from "../../../../lib/erfahrung/lehren.js";
import { lehrenZeilen } from "../LehrenDerWoche.jsx";
import { lektionenFuerLage } from "../../../erfahrung/lageQuellen.js";
import { erfahrungSaetze } from "../../../../lib/smart/erfahrungSaetze.js";
const W = planWelt(), lies = (t) => satzLesen(t, { week: W.week, stammdaten: W.sd }), ORT = "Musterstadt Nord";
describe("sous « Zu tun »", () => it("seulement ce qui vaut sûrement ici ; pas lu : rien", () => {
  expect(lehrenZeilen(undefined)).toEqual([]); expect(lehrenZeilen(null)).toEqual([]); expect(lehrenZeilen([{ id: "a", stand: "unklar", text: "x" }, { id: "b", stand: "treffen", text: "y" }]).map((l) => l.id)).toEqual(["b"]);
}));
describe("la leçon depuis le Wochenplan", () => {
  it("la phrase : la Baustelle et le texte, entre guillemets ou après « : »", () => {
    expect(lies("Merke dir für Musterstadt Nord: Treffpunkt vorher klären")).toEqual({ art: ART.LEHRE, baustelle: ORT, text: "Treffpunkt vorher klären" });
    expect(lies("Schreib die Lektion „Treffpunkt vorher klären“ für Musterstadt Nord").text).toBe("Treffpunkt vorher klären");
    expect(lies("Welche Lehren gelten für Musterstadt Nord?")).toEqual({ art: ART.LEHRE, baustelle: ORT, text: "" });
    expect(lies("Merke dir: Treffpunkt klären").art).toBe(ART.RUECKFRAGE);   // sans Baustelle : on demande
    expect(lies("Merke dir für Musterstadt Nord: Ersatz früh suchen, nicht tauschen").text).toBe("Ersatz früh suchen, nicht tauschen");
    expect(lies("Merke die Variante").art).toBe(ART.MERKEN); expect(lehrText("ohne Text")).toBe("");
  });
  const V = [
    { id: "v1", aktion: "schicht_status_geaendert", ts: "2026-12-22T10:00:00Z", grund: "Treffpunkt falsch", ref: { baustelle: ORT } },
    { id: "v2", aktion: "schicht_entfernt", ts: "2026-12-23T10:00:00Z", details: { baustelle: ORT }, vorher: "Adel Muster" },
    { id: "v3", aktion: "schicht_entfernt", ts: "2026-12-23T11:00:00Z", details: { baustelle: "Anderswo" } },
    { id: "v4", aktion: "plan_gespeichert", ts: "2026-12-23T11:00:00Z", details: { baustelle: ORT } },
  ];
  it("la source : ce qui a changé au plan de CETTE Baustelle, sans nom de personne", () => {
    const q = verlaufsQuellen(V, "plan", { baustelle: ORT });
    expect(q.map((x) => x.verlaufId)).toEqual(["v2", "v1"]); expect(q[1].text).toBe("Treffpunkt falsch"); expect(JSON.stringify(q)).not.toMatch(/Adel/);
    expect(verlaufsQuellen(V, "material", { baustelle: ORT })).toEqual([]);   // les autres écrans : inchangés
  });
  it("les gestes du plan ne se lisent que pour la carte du plan", () => {
    expect(archivBedarf([]).aktionen.some((a) => QUELLEN_AKTIONEN.plan.includes(a))).toBe(false); expect(archivBedarf([], true).aktionen).toEqual([...QUELLEN_AKTIONEN.plan]);
  });
  it("la porte l'accepte avec Kunde et source, la refuse sans", () => {
    const l = { text: "Treffpunkt vorher klären", bereich: "plan", geltung: { kunde: "Musterbahn" }, quelle: { verlaufIds: ["v1"], dokumente: [] } };
    expect(lehrePruefen(l)).toBeNull(); expect(lehrePruefen({ ...l, geltung: {} }).refus.code).toBe("ohne_geltung"); expect(lehrePruefen({ ...l, quelle: null }).refus.code).toBe("ohne_quelle");
  });
  it("elle revient dans la bande du Wochenplan, pour ce Kunde seulement", () => {
    const lehren = [{ id: "L1", text: "Treffpunkt vorher klären", bereich: "plan", geltung: { kunde: "Musterbahn" }, quelle: { verlaufIds: ["v1"], dokumente: [] }, am: "2026-12-24T08:00:00Z", ereignisse: [] }];
    const satz = (kunde) => erfahrungSaetze(lektionenFuerLage(lehren, { baustellen: [{ name: ORT, kunde }] }), { view: "plan", baustellen: [ORT] }).saetze;
    expect(satz("Musterbahn")[0].namen).toContain("Treffpunkt vorher klären"); expect(satz("Musterbahn")[0].aktion.view).toBe("plan"); expect(satz("Andere GmbH")).toEqual([]);
    expect(lehrenFuer({ lehren, bereich: "ln", kontext: { kunde: "Musterbahn" } }).treffen).toEqual([]);
  });
});
