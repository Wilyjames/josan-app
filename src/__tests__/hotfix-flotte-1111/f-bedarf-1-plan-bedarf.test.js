// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF ① (11.11.2026) — le plan coche « Auto », le Fuhrpark voit le besoin.
//  Monde inventé : semaine du lundi 09.11.2026 (+ suivante 16.11), Baustelle « BS-Nord ».
//  ROUGE avant (planBedarf.js absent), VERT après.
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrzeugBedarf, bedarfWochen, bedarfUebersicht, bedarfGlockeText, fahrzeugFrei, montagVon } from "../../modules/fuhrpark/planBedarf.js";

const MO = "2026-11-09";
const zelle = (name, maId, auto = "") => ({ gemeldet: name, maId, auto, funktion: "SiPo" });
const leer = () => ({});
/** Une semaine : BS-Nord lundi→mercredi ; A (Auto), B (Auto), C (sans Auto) ; D (Auto) seulement mardi. */
const woche = (monday, tag) => ({ tag, monday, blocks: [{
  titles: ["BS-Nord", "BS-Nord", "BS-Nord", "", "", "", ""],
  days: [{ uhrzeit: "07:00-16:00" }, { uhrzeit: "07:00-16:00" }, { uhrzeit: "07:00-16:00" }, {}, {}, {}, {}],
  pers: [
    { perDay: [zelle("Anna Probe", "ma-a", "x"), zelle("Anna Probe", "ma-a", "x"), zelle("Anna Probe", "ma-a", "x"), leer(), leer(), leer(), leer()] },
    { perDay: [zelle("Bert Probe", "ma-b", "x"), zelle("Bert Probe", "ma-b", "x"), leer(), leer(), leer(), leer(), leer()] },
    { perDay: [zelle("Cleo Probe", "ma-c"), zelle("Cleo Probe", "ma-c"), zelle("Cleo Probe", "ma-c"), leer(), leer(), leer(), leer()] },
    { perDay: [leer(), zelle("Dora Probe", "ma-d", "x"), leer(), leer(), leer(), leer(), leer()] },
  ] }] });
const data = { weeks: [woche(MO, "KW46-2026"), woche("2026-11-16", "KW47-2026")] };
const mitarbeiter = [{ id: "ma-a", name: "Anna Probe" }, { id: "ma-b", name: "Bert Probe" }, { id: "ma-c", name: "Cleo Probe" }, { id: "ma-d", name: "Dora Probe" }];
const FS = { nummer: "B-1", klasse: "B", gueltigBis: "2031-01-01" };
const fahrzeuge = [
  { id: "f1", kennzeichen: "B-JO 1", typ: "auto", sitze: 5, tuevBis: "2027-06-01", status: "verfuegbar" },
  { id: "f2", kennzeichen: "B-JO 2", typ: "auto", sitze: 5, tuevBis: "2026-11-09", status: "verfuegbar" },   // TÜV fini lundi soir : mardi il ne roule plus
  { id: "f3", kennzeichen: "B-JO 3", typ: "bus", sitze: 9, tuevBis: "2027-09-01", status: "verfuegbar" },
  { id: "f4", kennzeichen: "B-JO 4", typ: "auto", sitze: 5, tuevBis: "2027-09-01", status: "werkstatt" },
  { id: "f5", kennzeichen: "B-JO 5", typ: "auto", sitze: 5, tuevBis: "2027-09-01", status: "verfuegbar" },
];
const zuordnungen = [
  { id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma-a", von: "2026-11-01", bis: null },
  { id: "z2", fahrzeugId: "f2", mitarbeiterId: "ma-b", von: "2026-11-01", bis: null },
  { id: "z5", fahrzeugId: "f5", mitarbeiterId: "ma-c", von: "2026-11-01", bis: null },
];
const fuehrerscheine = { "ma-a": FS, "ma-b": FS, "ma-c": FS };   // Dora : aucun permis
const lauf = () => fahrzeugBedarf({ data, montage: [MO], mitarbeiter, fahrzeuge, zuordnungen, fuehrerscheine });

describe("F-BEDARF ① — besoins véhicule depuis la case « Auto » du plan", () => {
  it("les semaines : courante + suivante, lundis Berlin", () => {
    expect(bedarfWochen(new Date("2026-11-11T10:00:00Z"))).toEqual(["2026-11-09", "2026-11-16"]);
    expect(montagVon("2026-11-15")).toBe("2026-11-09");
  });
  it("un besoin par (semaine, MA) avec Auto ; Cleo (sans Auto) n'en a pas", () => {
    const b = lauf();
    expect(b.map((x) => x.name).sort()).toEqual(["Anna Probe", "Bert Probe", "Dora Probe"]);
    const a = b.find((x) => x.maId === "ma-a");
    expect(a).toMatchObject({ status: "gedeckt", fahrzeugId: "f1", von: "2026-11-09", bis: "2026-11-11", kw: 46, motive: [] });
    expect(a.schluessel).toBe("fz-bedarf:2026-11-09:ma-a:2026-11-09_2026-11-11");
  });
  it("Bert : véhicule au TÜV expiré mardi → ouvert, motif tuev, propositions libres", () => {
    const bert = lauf().find((x) => x.maId === "ma-b");
    expect(bert.status).toBe("offen");
    expect(bert.motive).toEqual(["tuev"]);
    const ids = bert.vorschlaege.map((v) => v.fahrzeugId);
    expect(ids).toContain("f3");                      // bus libre, TÜV ok
    expect(ids).not.toContain("f1");                  // pris par Anna
    expect(ids).not.toContain("f4");                  // Werkstatt
    expect(ids).not.toContain("f5");                  // pris par Cleo
    expect(ids).not.toContain("f2");                  // TÜV expiré
    expect(bert.vorschlaege[0].gruende).toContain("frei im Zeitraum");
  });
  it("Dora : ni véhicule ni permis → ouvert, deux motifs dans l'ordre", () => {
    const d = lauf().find((x) => x.maId === "ma-d");
    expect(d.motive).toEqual(["kein_fahrzeug", "fuehrerschein"]);
    expect(d.vorschlaege.length).toBeGreaterThan(0);
  });
  it("places : le groupe de BS-Nord lundi = 3 personnes / 2 Autos → 2 places ; un véhicule 1 place → plaetze", () => {
    const klein = fahrzeuge.map((f) => (f.id === "f1" ? { ...f, sitze: 1 } : f));
    const a = fahrzeugBedarf({ data, montage: [MO], mitarbeiter, fahrzeuge: klein, zuordnungen, fuehrerscheine }).find((x) => x.maId === "ma-a");
    expect(a.plaetzeNoetig).toBe(2);
    expect(a.motive).toEqual(["plaetze"]);
  });
  it("couvert dès que l'affectation existe ; libre = aucun autre conducteur sur la période", () => {
    const z = [...zuordnungen, { id: "z9", fahrzeugId: "f3", mitarbeiterId: "ma-d", von: MO, bis: "2026-11-15" }];
    const fs = { ...fuehrerscheine, "ma-d": FS };
    const d = fahrzeugBedarf({ data, montage: [MO], mitarbeiter, fahrzeuge, zuordnungen: z, fuehrerscheine: fs }).find((x) => x.maId === "ma-d");
    expect(d.status).toBe("gedeckt");
    expect(fahrzeugFrei({ fahrzeug: fahrzeuge[2], zuordnungen: z, von: MO, bis: "2026-11-11", maId: "ma-b" })).toBe(false);
  });
  it("Übersicht et texte de cloche", () => {
    const b = fahrzeugBedarf({ data, montage: [MO, "2026-11-16"], mitarbeiter, fahrzeuge, zuordnungen, fuehrerscheine });
    expect(bedarfUebersicht(b, [MO, "2026-11-16"])).toEqual([
      { montag: MO, kw: 46, gesamt: 3, gedeckt: 1, offen: 2 },
      { montag: "2026-11-16", kw: 47, gesamt: 3, gedeckt: 1, offen: 2 },
    ]);
    const d = b.find((x) => x.maId === "ma-d" && x.montag === MO);
    expect(bedarfGlockeText(d)).toBe("Dora Probe braucht ein Fahrzeug (KW 46, BS-Nord, 2026-11-10) — Kein Fahrzeug zugeordnet · Führerschein fehlt oder ist nicht gültig.");
  });
});
