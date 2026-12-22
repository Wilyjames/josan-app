// AU-6.18 et AU-4.2e — le contrôle partagé des véhicules, lits et matériel, cas à la main (données inventées).
// Clé fix:v2_fahrzeug_plaetze_1222 : le conducteur occupe une place ; une équipe peut prendre plusieurs véhicules, un conducteur chacun.
import { describe, it, expect, afterEach } from "vitest";
import { fahrzeugePruefen } from "../fahrzeug.js";
import { fahrzeugeAusApp, fahrerAusApp } from "../lesen/fahrzeugeLesen.js";
import { V2_FAHRZEUG_PLAETZE_1222 } from "../plaetze1222.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { berlinMinuten } from "../../kern/zeit.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [V2_FAHRZEUG_PLAETZE_1222]: wert }));
afterEach(() => schalterLeserSetzen(null));
const W = { sitzplaetze, fahrzeugNutzungssperre, fuehrerscheinStatus };
const T = "2026-12-14", seg = (a, b, t2 = T) => ({ von: berlinMinuten(T, a), bis: berlinMinuten(t2, b) });
const TAG = seg("08:00", "16:00");
const auto = (id, plus = {}) => ({ id, kennzeichen: id, typ: "auto", status: "verfuegbar", tuevBis: "2027-12-31", ...plus });
const zu = (fahrzeugId, mitarbeiterId, von = T, bis = T) => ({ id: `${fahrzeugId}-${mitarbeiterId}`, fahrzeugId, mitarbeiterId, von, bis });
const leute = (n, p = "P") => Array.from({ length: n }, (_, i) => `${p}${i + 1}`);
const bedarf = (engagementId, ids, scheine, segment = TAG, plus = {}) => ({ engagementId, baustelle: engagementId, segment, personen: ids.length, personIds: ids,
  fahrer: ids.map((personId, i) => ({ personId, fuehrerschein: scheine[i] || "ungueltig" })), ...plus });
const pruefe = (bedarfe, fahrzeuge, zuordnungen = []) => { const r = fahrzeugeAusApp({ fahrzeuge, zuordnungen, pruefBis: TAG.bis }, W);
  const e = fahrzeugePruefen({ bedarfe, fahrzeuge: r.ressourcen, belegt: r.belegt }); return { ...Object.fromEntries(e.verdikte.map((v) => [v.engagementId, v])), alle: e }; };
const codes = (v) => v.gruende.map((g) => g.code);
const ja = "gueltig";

const FAELLE = [
  ["cinq personnes, une voiture normale (4 passagers et le conducteur)", () => pruefe([bedarf("A", leute(5), [ja])], [auto("F1")], [zu("F1", "P1")]),
    (r) => expect(r.A.zustand).toBe("nicht_moeglich"), (r) => expect(r.A).toMatchObject({ zustand: "bereit", fahrzeugId: "F1" })],
  ["six personnes, une voiture : une place manque, nommée", () => pruefe([bedarf("A", leute(6), [ja])], [auto("F1")], [zu("F1", "P1")]),
    (r) => expect(r.A.zustand).toBe("nicht_moeglich"),
    (r) => { expect(r.A.zustand).toBe("nicht_moeglich"); expect(r.A.gruende[0].text).toBe("5 Plätze mit Fahrerplatz für 6 Personen, 1 fehlt"); expect(r.A.fehlend[0].typ).toBe("fahrzeug"); }],
  ["huit personnes, deux voitures, deux conducteurs", () => pruefe([bedarf("A", leute(8), [ja, ja])], [auto("F1"), auto("F2")], [zu("F1", "P1"), zu("F2", "P2")]),
    (r) => expect(r.A.zustand).toBe("nicht_moeglich"),
    (r) => { expect(r.A).toMatchObject({ zustand: "bereit", fahrzeugIds: ["F1", "F2"] }); expect(r.alle.zuteilungen.map((z) => z.ressourceId)).toEqual(["F1", "F2"]);
      expect(r.A.gruende[0].text).toBe("2 Fahrzeuge für 8 Personen, je ein Fahrer: F1, F2"); }],
  ["huit personnes, deux voitures, un seul conducteur : le conducteur manque, pas la voiture", () => pruefe([bedarf("A", leute(8), [ja])], [auto("F1"), auto("F2")]),
    (r) => expect(r.A.zustand).toBe("nicht_moeglich"),
    (r) => { expect(r.A.zustand).toBe("nicht_moeglich"); expect(r.A.fehlend).toEqual([{ funktion: "fahrer", segment: TAG, anzahl: 1 }]); expect(r.A.gruende[0].text).toBe("2 Fahrzeuge nötig, 1 Fahrer fehlt"); }],
  ["huit personnes, un conducteur, deux voitures à elle et un bus libre : le bus suffit", () => pruefe([bedarf("A", leute(8), [ja])], [auto("F1"), auto("F2"), auto("BUS", { typ: "bus" })], [zu("F1", "P1"), zu("F2", "P2")]),
    (r) => expect(r.A.fahrzeugId).toBe("BUS"), (r) => expect(r.A).toMatchObject({ zustand: "bereit", fahrzeugId: "BUS" })],
  ["le deuxième permis n'est pas lu : à confirmer, jamais prêt", () => pruefe([bedarf("A", leute(8), [ja, "unbekannt"])], [auto("F1"), auto("F2")]),
    (r) => expect(r.A.zustand).toBe("nicht_moeglich"), (r) => { expect(r.A.zustand).toBe("zu_bestaetigen"); expect(codes(r.A)).toContain("FAHRER_UNSICHER"); }],
  ["le véhicule nommé est celui que l'équipe tient", () => pruefe([bedarf("A", leute(2), [ja])], [auto("F1"), auto("F2")], [zu("F2", "P1")]),
    (r) => expect(r.A.fahrzeugId).toBe("F1"), (r) => expect(r.A.fahrzeugId).toBe("F2")],
];

describe("les places d'une équipe, conducteur compris", () => {
  for (const [nom, lauf, aus, an] of FAELLE) {
    it(`AN : ${nom}`, () => { karte("an"); an(lauf()); });
    it(`AUS : ${nom} → comme avant, le même pour absente, « aus » et sans carte`, () => {
      karte(undefined); const a = lauf(); aus(a);
      karte("aus"); expect(JSON.stringify(lauf())).toBe(JSON.stringify(a));
      schalterLeserSetzen(null); expect(JSON.stringify(lauf())).toBe(JSON.stringify(a));
    });
  }
  it("AN : deux chantiers à la même heure ne prennent jamais la même voiture ; l'un après l'autre, si", () => {
    karte("an");
    const F = [auto("F1"), auto("F2"), auto("F3")];
    const zugleich = pruefe([bedarf("A", leute(8), [ja, ja]), bedarf("B", leute(8, "Q"), [ja, ja])], F);
    expect([zugleich.A.zustand, zugleich.B.zustand]).toEqual(["bereit", "nicht_moeglich"]);
    expect(zugleich.B.gruende[0].text).toBe("5 Plätze mit Fahrerplatz für 8 Personen, 3 fehlen");
    const danach = pruefe([bedarf("A", leute(8), [ja, ja]), bedarf("B", leute(8, "Q"), [ja, ja], seg("16:00", "22:00"))], F);
    expect([danach.A.zustand, danach.B.zustand]).toEqual(["bereit", "bereit"]);
  });
  it("AN : voiture au Werkstatt, TÜV passé ou donnée à une autre équipe : elle ne compte pas parmi les places", () => {
    karte("an");
    for (const [F, Z] of [[auto("F2", { status: "werkstatt" }), []], [auto("F2", { tuevBis: "2026-01-31" }), []], [auto("F2"), [zu("F2", "FREMD")]]]) {
      const r = pruefe([bedarf("A", leute(8), [ja, ja])], [auto("F1"), F], Z);
      expect(r.A.gruende[0].text).toBe("5 Plätze mit Fahrerplatz für 8 Personen, 3 fehlen");
    }
  });
  it("AN : la Schicht traverse minuit et la voiture est à une autre personne le lendemain : elle n'est pas libre jusqu'au retour", () => {
    karte("an");
    const nacht = seg("22:00", "06:00", "2026-12-15");
    const r = pruefe([bedarf("A", leute(2), [ja], nacht)], [auto("F1")], [zu("F1", "P1"), zu("F1", "FREMD", "2026-12-15", "2026-12-15")]);
    expect(r.A.zustand).toBe("nicht_moeglich"); expect(codes(r.A)).toContain("FZ_BELEGT");
  });
  it("le permis qui n'est pas lu reste inconnu", () => expect(fahrerAusApp({ personIds: ["P1"], fuehrerscheine: null, bis: TAG.bis }, W)[0].fuehrerschein).toBe("unbekannt"));
});

describe("contre-épreuves du contrôle partagé (lits, matériel), sans code neuf", () => {
  const e = (id, plus, segment = TAG) => ({ engagementId: id, baustelle: id, segment, posten: [], ...plus });
  const lauf = (engagements, plus) => gesamtPruefen({ engagements, personal: { ressourcen: [], zuteilungen: [], quellen: {} }, ...plus });
  const funk = [{ name: "Funkgerät", menge: 1 }], lager = { artikel: [{ id: "a1", name: "Funkgerät", imLager: 1, jeBaustelle: {} }], reservierungen: [] };
  it("une seule radio, deux chantiers à la même heure : un seul l'a, l'autre la voit manquer ; l'un après l'autre : les deux", () => {
    const z = lauf([e("A", { material: funk }), e("B", { material: funk })], { material: lager });
    expect(z.jeEngagement.map((x) => x.domaene.material.zustand)).toEqual(["bereit", "nicht_moeglich"]);
    expect(z.jeEngagement[1].domaene.material.gruende[0].text).toBe("Funkgerät: 1 gebraucht, 0 frei — 1 fehlt");
    expect(lauf([e("A", { material: funk }), e("B", { material: funk }, seg("16:00", "22:00"))], { material: lager }).jeEngagement.map((x) => x.domaene.material.zustand)).toEqual(["bereit", "bereit"]);
  });
  it("le lit demandé est pris cette nuit-là, libre seulement la veille : il manque et le dit", () => {
    const haus = { id: "H", name: "Haus", plaetze: 1, status: "Aktiv", baustelle: "A", belegungen: [{ id: "b", maId: "P9", von: T, bis: T }] };
    const v = lauf([e("A", { bett: { naechte: [T], personen: [{ personId: "P1" }] } })], { betten: { unterkuenfte: [haus] } }).jeEngagement[0].domaene.bett;
    expect(v.zustand).not.toBe("bereit"); expect(v.personenNaechte.fehlt).toBe(1); expect(v.gruende.map((g) => g.code)).toContain("BETT_FEHLT");
  });
  it("une source non lue n'est jamais « bereit »", () => {
    const z = lauf([e("A", { fahrzeug: { personen: 2, fahrer: [{ personId: "P1", fuehrerschein: ja }] }, bett: { naechte: [T], anzahl: 1 }, material: funk })], { fahrzeug: { fahrzeuge: null }, betten: { unterkuenfte: null }, material: { artikel: null } });
    expect(["fahrzeug", "bett", "material"].map((d) => z.jeEngagement[0].domaene[d].zustand)).toEqual(["zu_bestaetigen", "zu_bestaetigen", "zu_bestaetigen"]);
  });
});
