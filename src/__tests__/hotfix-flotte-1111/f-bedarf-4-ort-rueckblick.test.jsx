// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF ④ — compléments de Wilfrid (11.11) :
//   · l'adresse du chantier = le Treffpunkt, source toujours dite (treffpunkt / lien / basis / geschätzt) ;
//     un lien de carte se résout à la demande (réseau injecté) ;
//   · le récapitulatif de la semaine : besoins, véhicules, km, coûts, échéances TÜV et permis, véhicules libres ;
//     semaine suivante = besoin anticipé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { baustellenOrt, fahrzeugBedarf, wochenRueckblick } from "../../modules/fuhrpark/planBedarf.js";

vi.mock("../../modules/kraftstoff/hooks.js", () => ({ useLeitstand: () => ({ anfragen: [] }) }));
const { default: FahrzeugBedarf } = await import("../../modules/fuhrpark/components/FahrzeugBedarf.jsx");

const MO = "2026-11-09";
const z = (name, maId, auto = "") => ({ gemeldet: name, maId, auto });
const tag = (tp) => ({ uhrzeit: "07:00-16:00", tp });
const data = { stammdaten: { baustellenAdr: { "BS-Sued": "Hauptstraße 1, 69117 Heidelberg" } }, weeks: [{ tag: "KW46-2026", monday: MO, blocks: [
  { titles: ["BS-Ost", "", "", "", "", "", ""], days: [tag("Treffpunkt: Bahnhofstraße 5, 68159 Mannheim um 06:30"), {}, {}, {}, {}, {}, {}], pers: [{ perDay: [z("Anna Probe", "ma-a", "x"), {}, {}, {}, {}, {}, {}] }] },
  { titles: ["BS-Sued", "", "", "", "", "", ""], days: [tag(""), {}, {}, {}, {}, {}, {}], pers: [{ perDay: [z("Bert Probe", "ma-b", "x"), {}, {}, {}, {}, {}, {}] }] },
  { titles: ["BS-West", "", "", "", "", "", ""], days: [tag("https://www.google.com/maps/@49.48761,8.46625,15z"), {}, {}, {}, {}, {}, {}], pers: [{ perDay: [z("Cleo Probe", "ma-c", "x"), {}, {}, {}, {}, {}, {}] }] },
  { titles: ["BS-Nirgends", "", "", "", "", "", ""], days: [tag(""), {}, {}, {}, {}, {}, {}], pers: [{ perDay: [z("Dora Probe", "ma-d", "x"), {}, {}, {}, {}, {}, {}] }] },
] }] };
const mitarbeiter = [{ id: "ma-a", name: "Anna Probe" }, { id: "ma-b", name: "Bert Probe" }, { id: "ma-c", name: "Cleo Probe" }, { id: "ma-d", name: "Dora Probe" }];
const fahrzeuge = [
  { id: "f1", kennzeichen: "B-JO 1", sitze: 5, tuevBis: "2027-06-01", status: "verfuegbar" },
  { id: "f2", kennzeichen: "B-JO 2", sitze: 5, tuevBis: "2026-11-30", status: "verfuegbar" },
  { id: "f3", kennzeichen: "B-JO 3", sitze: 9, tuevBis: "2027-06-01", status: "werkstatt" },
];
const zuordnungen = [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma-a", von: "2026-11-01", bis: null }];
const fuehrerscheine = { "ma-a": { nummer: "B-1", gueltigBis: "2031-01-01" }, "ma-b": { nummer: "B-2", gueltigBis: "2026-12-01" } };

describe("F-BEDARF ④ — Treffpunkt = adresse du chantier, source dite", () => {
  it("texte → treffpunkt (sans étiquette ni heure) ; vide → basis ; rien → geschätzt ; lien → treffpunkt_link", () => {
    expect(baustellenOrt({ tp: "Treffpunkt: Bahnhofstraße 5, 68159 Mannheim um 06:30", baustelle: "BS-Ost" })).toMatchObject({ quelle: "treffpunkt", adresse: "Bahnhofstraße 5, 68159 Mannheim" });
    expect(baustellenOrt({ tp: "", baustelle: "bs-sued", buch: data.stammdaten.baustellenAdr })).toMatchObject({ quelle: "basis", adresse: "Hauptstraße 1, 69117 Heidelberg" });
    expect(baustellenOrt({ tp: "", baustelle: "BS-Nirgends", buch: data.stammdaten.baustellenAdr })).toMatchObject({ quelle: "geschaetzt", adresse: null });
    const l = baustellenOrt({ tp: "https://www.google.com/maps/@49.48761,8.46625,15z", baustelle: "BS-West" });
    expect(l.quelle).toBe("treffpunkt_link");
    expect(l.punkt).toBeTruthy();
  });
  it("chaque besoin porte ses orte, par chantier", () => {
    const b = fahrzeugBedarf({ data, montage: [MO], mitarbeiter, fahrzeuge, zuordnungen, fuehrerscheine });
    expect(b.find((x) => x.maId === "ma-a").orte[0]).toMatchObject({ baustelle: "BS-Ost", quelle: "treffpunkt" });
    expect(b.find((x) => x.maId === "ma-d").orte[0]).toMatchObject({ baustelle: "BS-Nirgends", quelle: "geschaetzt" });
  });
  it("l'écran dit la source et résout un lien de carte une fois (réseau injecté)", async () => {
    const aufloesen = vi.fn(async () => ({ adresse: "Ringstraße 9, 68161 Mannheim" }));
    const h = renderToStaticMarkup(<FahrzeugBedarf fp={{ fahrzeuge, zuordnungen, fuehrerscheine }} data={data} mitarbeiter={mitarbeiter} heute={new Date("2026-11-11T10:00:00Z")} aufloesen={aufloesen} />);
    expect(h).toMatch(/data-quelle="treffpunkt">BS-Ost · Bahnhofstraße 5, 68159 Mannheim <span class="kf-chip grau">Treffpunkt<\/span>/);
    expect(h).toMatch(/data-quelle="basis">BS-Sued · Hauptstraße 1, 69117 Heidelberg/);
    expect(h).toMatch(/data-quelle="geschaetzt">BS-Nirgends <span class="kf-chip orange">geschätzt<\/span>/);
    expect(h).toMatch(/data-quelle="treffpunkt_link">BS-West <span[^>]*>Treffpunkt \(Kartenlink\)<\/span> <a href="https:\/\/www.google.com\/maps/);
    expect(h).toContain(">Wochenrückblick</button>");
  });
});

describe("F-BEDARF ④ — récapitulatif de la semaine", () => {
  it("besoins, coûts Kfz de la semaine, échéances TÜV (≤ 30 j) et permis, véhicules libres", () => {
    const bedarf = fahrzeugBedarf({ data, montage: [MO], mitarbeiter, fahrzeuge, zuordnungen, fuehrerscheine });
    const r = wochenRueckblick({ montag: MO, bedarf, data, fahrzeuge, zuordnungen, mitarbeiter, fuehrerscheine,
      kfzKosten: [{ fahrzeugId: "f1", datum: "2026-11-10", betrag: 120 }, { fahrzeugId: "f1", datum: "2026-11-20", betrag: 999 }] });
    expect(r).toMatchObject({ kw: 46, bedarf: { gesamt: 4, gedeckt: 1, offen: 3 }, kosten: { kfz: 120 } });
    expect(r.tuevFaellig.map((t) => t.kennzeichen)).toEqual(["B-JO 2"]);
    expect(r.fsFaellig.map((f) => [f.maId, f.status]).sort()).toEqual([["ma-b", "laeuft_ab"], ["ma-c", "fehlt"], ["ma-d", "fehlt"]]);
    expect(r.frei.map((f) => f.kennzeichen)).toEqual(["B-JO 2"]);   // f1 affecté, f3 Werkstatt
  });
  it("semaine suivante sans plan : besoin 0, rien ne tombe", () => {
    const r = wochenRueckblick({ montag: "2026-11-16", bedarf: [], data, fahrzeuge, zuordnungen, mitarbeiter, fuehrerscheine });
    expect(r.bedarf).toEqual({ gesamt: 0, gedeckt: 0, offen: 0 });
  });
});
