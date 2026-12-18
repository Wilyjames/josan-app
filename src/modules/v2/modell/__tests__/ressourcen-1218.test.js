// V2 · MODELL · Lot F4 (fenêtre V2, 18.12.2026) — inventaire, trajet, nuits vides, préférences après obligations.
// Concept 5.1, 7.3, 8.4 ; étude V2·1 E1-254 à E1-258, E1-261.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { inventarPruefen, fahrzeitLesen, rechtzeitig, ungenutzteNaechte, praeferenzen, nachPraeferenz } from "../index.js";
import { schichtSegment } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const NACHT = schichtSegment("2026-12-14", "22:00", "06:00");
const anfrage = (anzahl = 2, extra = {}) => ({ engagementId: "A", artikel: "Blitzleuchte", anzahl, segment: NACHT, ort: "Lager Nord", ...extra });
const e = (inventarNr, extra = {}) => ({ inventarNr, artikel: "Blitzleuchte", ort: "Lager Nord", zustand: "einsatzbereit", ...extra });

describe("① matériel par numéro d'inventaire (5.1, E1-258)", () => {
  it("choix déterministe : sur place et sûr d'abord, numéro croissant", () => {
    expect(inventarPruefen([e("BL-3"), e("BL-1"), e("BL-2")], anfrage())).toEqual({ zustand: "bereit", gewaehlt: ["BL-1", "BL-2"], vorbehalt: [], fehlen: 0, gruende: [] });
  });
  it("défectueux, réservé ailleurs, retour trop tard : jamais pris ; doublon compté une fois", () => {
    const r = inventarPruefen([
      e("BL-1", { zustand: "defekt" }),
      e("BL-2", { reserviert: [{ engagementId: "B", segment: { von: NACHT.von - 60, bis: NACHT.von + 1 } }] }),
      e("BL-3", { rueckgabe: { erwartet: NACHT.von - 60, pruefungMin: 30, transportMin: 45 } }),
      e("BL-4"), e("BL-4"),
    ], anfrage());
    expect(r.zustand).toBe("nicht_moeglich");
    expect(r.gewaehlt).toEqual(["BL-4"]);
    expect(r.fehlen).toBe(1);
    expect(r.gruende).toEqual(["Inventarnummer BL-4 doppelt – nur einmal gezählt", "1 Blitzleuchte fehlen über den ganzen Einsatz"]);
  });
  it("une réservation du même engagement n'empêche pas ; ailleurs → transport à confirmer ; état non lu → à confirmer", () => {
    const r = inventarPruefen([
      e("BL-1", { reserviert: [{ engagementId: "A", segment: NACHT }] }), e("BL-2", { ort: "Baustelle B" }), e("BL-3", { zustand: undefined }),
    ], anfrage(3));
    expect(r.zustand).toBe("zu_bestaetigen");
    expect(r.gewaehlt).toEqual(["BL-1", "BL-2", "BL-3"]);
    expect(r.vorbehalt).toEqual([{ inventarNr: "BL-2", text: "steht in Baustelle B – Transport bestätigen" }, { inventarNr: "BL-3", text: "Zustand nicht gelesen" }]);
  });
  it("retour attendu à temps mais contrôle non mesuré → à confirmer ; inventaire non lu", () => {
    const r = inventarPruefen([e("BL-1", { rueckgabe: { erwartet: NACHT.von - 600 } })], anfrage(1));
    expect(r.vorbehalt[0].text).toBe("Rückgabe erwartet, Prüf- oder Transportdauer nicht gemessen");
    expect(inventarPruefen(null, anfrage()).gruende).toEqual(["Inventar nicht gelesen"]);
  });
});

describe("② durée de trajet et sa source (7.3, 8.4, E1-255)", () => {
  const angaben = [
    { von: "Lager Nord", nach: "Baustelle A", minuten: 50, quelle: "planwert" },
    { von: "Lager Nord", nach: "Baustelle A", minuten: 42, quelle: "gemessen", stand: "2026-11-02" },
    { von: "Lager Nord", nach: "Baustelle A", minuten: 47, quelle: "gemessen", stand: "2026-12-01" },
  ];
  it("la mesure la plus récente prime, et la source est dite", () => {
    expect(fahrzeitLesen("Lager Nord", "Baustelle A", angaben)).toEqual({ minuten: 47, quelle: "gemessen", text: "0,8 Std. (gemessen, Stand 01.12.2026)" });
    expect(fahrzeitLesen("Lager Nord", "Baustelle A", angaben.slice(0, 1)).text).toBe("0,8 Std. (Planwert)");
  });
  it("sens unique, lieu inconnu, rien de mesuré → jamais 0", () => {
    expect(fahrzeitLesen("Baustelle A", "Lager Nord", angaben)).toEqual({ minuten: null, quelle: null, text: "Fahrzeit nicht gemessen" });
    expect(fahrzeitLesen("", "Baustelle A", angaben).text).toBe("Ort nicht bekannt – Fahrten nicht berechenbar");
  });
  it("à temps ? préparation + trajet avant la prise de poste", () => {
    const f = fahrzeitLesen("Lager Nord", "Baustelle A", angaben);
    expect(rechtzeitig({ frei: NACHT.von - 90, beginn: NACHT.von, fahrzeit: f, vorbereitungMin: 30 })).toEqual({ zustand: "ja", spaetesteAbfahrt: NACHT.von - 47, text: "rechtzeitig vor Schichtbeginn" });
    expect(rechtzeitig({ frei: NACHT.von - 60, beginn: NACHT.von, fahrzeit: f, vorbereitungMin: 30 }).zustand).toBe("nein");
    expect(rechtzeitig({ frei: NACHT.von - 600, beginn: NACHT.von, fahrzeit: fahrzeitLesen("X", "Y", []) })).toEqual({ zustand: "unbekannt", spaetesteAbfahrt: null, text: "Fahrzeit nicht gemessen" });
  });
});

describe("③ nuits réservées inutilisées (7.3 Logement, E1-257)", () => {
  it("nuits vides par réservation, et nuits prévues sans réservation", () => {
    const r = ungenutzteNaechte(
      [{ id: "R1", bettId: "Z1-1", anreise: "2026-12-14", abreise: "2026-12-17" }, { id: "R2", bettId: "Z1-2", anreise: "2026-12-14", abreise: "2026-12-15" }],
      [{ bettId: "Z1-1", nacht: "2026-12-14" }, { bettId: "Z1-1", nacht: "2026-12-16" }, { bettId: "Z1-2", nacht: "2026-12-14" }, { bettId: "Z1-3", nacht: "2026-12-14" }],
    );
    expect(r).toEqual({ leer: [{ reservierungId: "R1", bettId: "Z1-1", naechte: ["2026-12-15"] }], anzahl: 1, ohneReservierung: [{ bettId: "Z1-3", nacht: "2026-12-14" }] });
  });
});

describe("④ préférences, seulement après les obligations (7.3, E1-254, E1-261)", () => {
  const z = (ressourceId, engagementId, rolle, h = 8) => ({ ressourceId, engagementId, rolle, segment: { von: NACHT.von, bis: NACHT.von + h * 60 } });
  const kontext = { vorher: [{ ressourceId: "P1", engagementId: "A", rolle: "SI" }], funktionen: { P1: ["SI"], P2: ["SI", "BAE"], P3: ["R"] } };
  it("indicateurs : continuité, charge, compétence rare, km et nuits ; non mesuré → null", () => {
    expect(praeferenzen({ zuteilungen: [z("P2", "A", "SI"), z("P3", "A", "R", 6)], km: 42, leereNaechte: 1 }, kontext))
      .toEqual({ wechsel: 1, lastSpanne: 120, seltenVerbraucht: 1, km: 42, leereNaechte: 1 });
    expect(praeferenzen({ zuteilungen: [] }, {})).toEqual({ wechsel: null, lastSpanne: null, seltenVerbraucht: null, km: null, leereNaechte: null });
  });
  it("une préférence ne passe jamais devant une obligation ; non mesuré en dernier ; ordre d'entrée à égalité", () => {
    const l = [
      { id: "billig-aber-ungeschuetzt", pflicht: [0, 2], praeferenz: { wechsel: 0, km: 1 } },
      { id: "geschuetzt-viele-km", pflicht: [1, 2], praeferenz: { wechsel: 2, km: 300 } },
      { id: "geschuetzt-km-unbekannt", pflicht: [1, 2], praeferenz: { wechsel: 2, km: null } },
      { id: "geschuetzt-wenig-km", pflicht: [1, 2], praeferenz: { wechsel: 2, km: 80 } },
      { id: "geschuetzt-kontinuitaet", pflicht: [1, 2], praeferenz: { wechsel: 0, km: 500 } },
      { id: "geschuetzt-wenig-km-2", pflicht: [1, 2], praeferenz: { wechsel: 2, km: 80 } },
    ];
    expect(nachPraeferenz(l).map((x) => x.id)).toEqual([
      "geschuetzt-kontinuitaet", "geschuetzt-wenig-km", "geschuetzt-wenig-km-2", "geschuetzt-viele-km", "geschuetzt-km-unbekannt", "billig-aber-ungeschuetzt",
    ]);
  });
  it("pur", () => {
    expect(reinheit(resolve(__dirname, "../ressourcen.js"), { erlaubtUnter: resolve(__dirname, "../..") }).verboten).toEqual([]);
  });
});
