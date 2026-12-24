// A4 · 23.12.2026 — les cartes « Zwilling · Fuhrpark / Material / Unterkunft » disent des nombres justes, jamais un faux vert.
import { describe, it, expect, vi } from "vitest";
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => ["hotfix:chiffres_ressourcen_1215", "hotfix:wahre_worte_1216"].includes(k) }));
const { fuhrparkLage, fuhrparkBefund, ohneVersicherungZahl } = await import("../verhalten/fuhrparkZwilling.js");
const { fahrzeugBedarf } = await import("../../fuhrpark/planBedarf.js");
const { fzKostenBefund, fzPostfachBefund } = await import("../verhalten/fuhrparkGeldZwilling.js");
const { materialBefund } = await import("../verhalten/materialZwilling.js");
const { unterkunftBefund } = await import("../verhalten/unterkunftZwilling.js");

const HEUTE = "2026-12-23";
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const woche = (monday, tage, name = "Test Eins", maId = "m1") => ({ tag: monday, monday, blocks: [{ titles: TAGE.map((t) => (tage.includes(t) ? "Übungsbau" : "")), days: TAGE.map((t) => (tage.includes(t) ? { uhrzeit: "07:00-15:00" } : {})), pers: [{ perDay: TAGE.map((t) => (tage.includes(t) ? { gemeldet: name, maId, auto: "x", funktion: "SiPo" } : {})) }] }] });
const MA = [{ id: "m1", name: "Test Eins" }, { id: "m2", name: "Test Zwei" }];
const FS = { m1: { nummer: "1", klassen: "B", gueltigBis: "2029-01-01", geprueftAm: "2026-01-01" } };
const b = (o) => ({ schluessel: o.von + o.maId, maId: "m1", name: "Test Eins", von: "2026-12-28", tage: [{ datum: "2026-12-28" }, { datum: "2026-12-29" }], motive: ["tuev"], vorschlaege: [], baustellen: ["Übungsbau"], kennzeichen: "XX 1", ...o });

describe("Fuhrpark", () => {
  it("eine Person mit drei offenen Wochen ist EIN Fahrer", () => {
    const r = fuhrparkBefund({ lage: [b({}), b({ von: "2027-01-04" }), b({ von: "2027-01-11" }), b({ maId: "m2", name: "Test Zwei" })] });
    expect(r.titel).toMatch(/^2 Fahrer brauchen/);
    expect(r.zahlen[1].n).toBe(2);
    expect(r.zeilen).toHaveLength(4);
  });
  it("die Schaden-Sicht sagt nicht « alle fahrbereit », wenn ein TÜV fehlt", () => {
    for (const view of ["fzprotokoll", "fzadac", "fzereignis"]) {
      const r = fuhrparkBefund({ lage: [b({})], view });
      expect(r.ruhig).toBe(true);
      expect(r.ruhigText).not.toMatch(/fahrbereites Fahrzeug/);
      expect(r.ruhigSub).toMatch(/1 Fahrer braucht aus einem anderen Grund/);
    }
    expect(fuhrparkBefund({ lage: [], view: "fzadac" }).ruhigSub).toBeUndefined();
  });
  it("Versicherung: Fahrzeuge ohne Eintrag heißen « nicht geprüft »", () => {
    expect(ohneVersicherungZahl([{ id: "a" }, { id: "b" }, { id: "c", status: "stillgelegt" }], [{ fahrzeugId: "a", bis: "2027-05-01" }])).toBe(1);
    expect(fuhrparkBefund({ lage: [], view: "fzversicherung", ohneVersicherung: 1 }).ruhigText).toMatch(/1 Fahrzeug ohne eingetragene Versicherung, nicht geprüft/);
    expect(fuhrparkBefund({ lage: [], view: "fzversicherung" }).ruhigText).toMatch(/nichts läuft vor/);
  });
  it("ein vergangener Tag ohne Fahrzeug hält die Woche nicht offen", () => {
    const fp = { fahrzeuge: [{ id: "f1", kennzeichen: "XX 1", status: "verfuegbar", tuevBis: "2028-01-01" }], fuehrerscheine: FS,
      zuordnungen: [{ id: "z", fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-12-22T00:00:00.000Z", bis: null }] };
    const data = { weeks: [woche("2026-12-21", ["Mo", "Mi", "Do"])] };
    expect(fahrzeugBedarf({ data, montage: ["2026-12-21"], mitarbeiter: MA, ...fp })[0]).toMatchObject({ status: "offen", motive: ["kein_fahrzeug"] });   // la semaine entière reste ouverte dans le Rückblick
    expect(fuhrparkLage({ data, mitarbeiter: MA, fp, heute: HEUTE })).toEqual([]);
  });
  it("TÜV, der mitten in der Woche endet: nur die Tage danach", () => {
    const fp = { fahrzeuge: [{ id: "f1", kennzeichen: "XX 1", status: "verfuegbar", tuevBis: "2026-12-30", mitarbeiterId: "m1" }], fuehrerscheine: FS, zuordnungen: [] };
    const lage = fuhrparkLage({ data: { weeks: [woche("2026-12-28", ["Mo", "Di", "Mi", "Do"])] }, mitarbeiter: MA, fp, heute: HEUTE });
    const r = fuhrparkBefund({ lage });
    expect(r.zeilen[0].grund).toMatch(/TÜV nur bis 30\.12\. — 1 von 4 Fahrtagen danach/);
    expect(r.titel).toMatch(/\(1 Fahrtag\)/);
  });
  it("Führerschein, der mitten in der Woche endet: die Zeile sagt dieselbe Zahl wie der Titel", () => {
    const fp = { fahrzeuge: [{ id: "f1", kennzeichen: "XX 1", status: "verfuegbar", tuevBis: "2028-01-01", mitarbeiterId: "m1" }], fuehrerscheine: { m1: { ...FS.m1, gueltigBis: "2026-12-28" } }, zuordnungen: [] };
    const lage = fuhrparkLage({ data: { weeks: [woche("2026-12-28", ["Mo", "Di", "Mi", "Do"])] }, mitarbeiter: MA, fp, heute: HEUTE });
    const r = fuhrparkBefund({ lage, view: "fzfuehrerschein" });
    expect(r.zeilen[0].grund).toMatch(/Führerschein .* — an 3 von 4 Fahrtagen/);
    expect(r.titel).toMatch(/\(3 Fahrtage\)/);
    expect(fuhrparkBefund({ lage: [b({ motive: ["fuehrerschein"] })] }).zeilen[0].grund).not.toMatch(/Fahrtagen/);
  });
  it("ohne gemessene Kosten keine « 0 € vorhergesagt »; zwei Papiere « fehlen »", () => {
    const plan = [{ auto: true, fzId: "f1", datum: "2026-12-28" }], fahrzeuge = [{ id: "f1", kennzeichen: "XX 1" }];
    const r = fzKostenBefund({ fahrzeuge, plan, heute: HEUTE });
    expect(r.titel).toMatch(/Prognose noch nicht möglich/); expect(r.zahlen[1].n).toBe("–");
    expect(fzPostfachBefund({ fahrzeuge, plan, heute: HEUTE }).zeilen[0].grund).toBe("Fahrzeugschein und Versicherung fehlen im Postfach");
  });
});
describe("Material und Unterkunft", () => {
  it("überfällig, aber in Prüfung: die Karte sagt es", () => {
    const r = materialBefund({ rueckgaben: [{ artikelId: "a", ueberfaellig: true, inPruefung: true }], heute: HEUTE, nurRueckgaben: true });
    expect(r.ruhigText).toBe("1 überfällige Rückgabe ist gemeldet und wartet auf die Prüfung"); expect(r.ruhigOffen).toBe(true);
    expect(materialBefund({ heute: HEUTE, nurRueckgaben: true }).ruhigOffen).toBeUndefined();
    expect(materialBefund({ heute: HEUTE, nurRueckgaben: true }).ruhigText).toBe("Keine Rückgabe überfällig");
  });
  it("zu lange draußen: der Tag der Ausgabe und ein Satz, kein Code « alter »", () => {
    const r = { artikelId: "a", name: "Leuchte (Übung)", menge: 2, baustelle: "Nord", ueberfaellig: true, seit: "2026-12-11T10:00:00Z", ende: "2027-01-08T00:00:00Z", grund: "alter" };
    const z = materialBefund({ rueckgaben: [r], heute: HEUTE, nurRueckgaben: true }).zeilen[0];
    expect([z.tag, z.klein, z.grund]).toEqual(["11.12.", "zu lange draußen", "letzter Stand älter als 7 Tage"]);
    const v = materialBefund({ rueckgaben: [{ ...r, einsatzVorbei: true, ende: "2026-12-18T00:00:00Z", grund: "beides" }], heute: HEUTE, nurRueckgaben: true }).zeilen[0];
    expect([v.tag, v.klein]).toEqual(["18.12.", "Baustellenende"]);
  });
  it("« 1 Stück fehlt », « heute », « steht genau auf dem Mindestbestand »", () => {
    const bew = [{ artikelId: "y", typ: "ausgabe", menge: 56, ts: "2026-12-01" }];
    const r = materialBefund({ inventar: [{ id: "x", name: "X", mindest: 2, verfuegbar: 1 }, { id: "y", name: "Y", mindest: 8, verfuegbar: 8 }], bewegungen: bew, heute: HEUTE });
    expect(r.zeilen[0].grund).toBe("1 Stück fehlt zum Mindestbestand");
    expect(r.zeilen[1]).toMatchObject({ klein: "heute", grund: "steht genau auf dem Mindestbestand" });
  });
  it("« 2 Nächte », « 1 bezahlte Nacht »", () => {
    const haus = (bis) => [{ id: "u", name: "Haus", plaetze: 4, kostenMonat: 1, belegungen: [{ id: "b", maId: "m1", name: "Test Eins", von: "2026-12-23", bis }] }];
    const s = [{ maId: "m1", datum: "2026-12-23" }];
    expect(unterkunftBefund({ unterkuenfte: haus("2026-12-25"), schichten: s, heute: HEUTE }).zeilen[0].klein).toBe("2 Nächte");
    expect(unterkunftBefund({ unterkuenfte: haus("2026-12-24"), schichten: s, heute: HEUTE }).titel).toMatch(/^1 bezahlte Nacht ohne/);
  });
});
