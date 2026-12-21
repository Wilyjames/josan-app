// V2 · C2-MODELL (compte 2, 19.12.2026) — concept 5.1 : les niveaux du modèle. Les 14 objets du tableau dans l'ordre, chacun
// tenu par un moteur V2 existant ; ce qui est prouvé, ouvert, inconnu ; règles propres (absence, ville, lot ambigu, document,
// véhicule). Données fictives, aucune écriture, aucun réseau.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { schichtSegment, berlinMinuten } from "../../kern/zeit.js";
import { EBENEN, ebenePruefen, modellStand, dokumentBedingt, fahrzeugDoppelt } from "../ebenen.js";

const KONZEPT = readFileSync(resolve(__dirname, "../../../../../docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md"), "utf8");

describe("concept 5.1 · les quatorze niveaux", () => {
  it("14 niveaux, dans l'ordre des lignes du tableau 5.1", () => {
    const tableau = KONZEPT.split("### 5.1")[1].split("### 5.2")[0].split("\n").filter((l) => /^\| [A-ZÉ]/.test(l) && !l.startsWith("| Objet"));
    expect(tableau).toHaveLength(14);
    expect(EBENEN).toHaveLength(14);
  });
  it("chaque niveau nomme un moteur V2 qui existe", () => {
    for (const e of EBENEN) expect(existsSync(resolve(__dirname, "../..", e.modul)), e.modul).toBe(true);
  });
  it("aucun niveau sans identité ni faits", () => {
    for (const e of EBENEN) expect(e.identitaet.length * e.fakten.length).toBeGreaterThan(0);
  });
});

describe("concept 5.1 · prouvé, ouvert, inconnu — jamais inventé", () => {
  it("identité absente → « unbekannt » ; fait absent → « offen » ; complet → « geprueft »", () => {
    expect(ebenePruefen("baustelle", { ort: "X" }).zustand).toBe("unbekannt");
    expect(ebenePruefen("baustelle", { id: "b1", ort: "X" })).toMatchObject({ zustand: "offen", offen: ["zugang"] });
    expect(ebenePruefen("baustelle", { id: "b1", ort: "X", zugang: { mo: ["06:00", "22:00"] } }).zustand).toBe("geprueft");
  });
  it("Personne : le motif d'absence et la ville ne sont jamais conservés ; seulement « abwesend »", () => {
    const r = ebenePruefen("person", { id: "ma-x", abwesenheitGrund: "Arzttermin", wohnort: "Musterstadt", qualifikationen: ["SI"] });
    expect(JSON.stringify(r)).not.toMatch(/Arzt|Musterstadt/);
    expect(r.objekt.abwesend).toBe(true);
    expect(r.hinweise).toEqual(["abwesend"]);
  });
  it("Projet : un lot ambigu reste à rapprocher", () => {
    const r = ebenePruefen("projekt", { id: "p1", menge: 10, einheit: "Std.", gueltigkeit: "2026", version: "1", losKandidaten: ["L1", "L2"] });
    expect([r.zustand, r.hinweise]).toEqual(["offen", ["Los mehrdeutig (2 Möglichkeiten) – zu klären"]]);
  });
  it("résumé : un niveau sans objet lu dit « nicht gelesen »", () => {
    const s = modellStand([{ art: "fahrzeug", id: "v1" }]);
    expect(s).toHaveLength(14);
    expect(s.find((x) => x.art === "fahrzeug").text).toBe("Fahrzeug und Fahrt: 0 geprüft · 1 offen · 0 unbekannt");
    expect(s.find((x) => x.art === "unterkunft").text).toBe("Unterkunft: nicht gelesen");
  });
});

describe("concept 5.1 · document : conditionnel avant même le jour de l'expiration", () => {
  const nacht = schichtSegment("2026-12-20", "22:00", "06:00");     // finit le 21 à 6 h
  it("expire le 20 : la nuit du 20 au 21 est conditionnelle, et on le sait dès le 18", () => {
    const r = dokumentBedingt({ gueltigBis: "2026-12-20" }, nacht, berlinMinuten("2026-12-18", "09:00"));
    expect([r.stand, r.abJetzt]).toEqual(["bedingt", true]);
  });
  it("expire le 21 : valable (jusqu'à 24:00 Berlin)", () => expect(dokumentBedingt({ gueltigBis: "2026-12-21" }, nacht).stand).toBe("gueltig"));
  it("date non lue : « unbekannt »", () => expect(dokumentBedingt({}, nacht).stand).toBe("unbekannt"));
});

describe("concept 5.1 · véhicule : jamais deux trajets incompatibles ; les passagers partagent sa dépendance", () => {
  it("deux trajets qui se recouvrent sur le même véhicule = un conflit", () => {
    const a = schichtSegment("2026-12-20", "05:00", "06:30"), b = schichtSegment("2026-12-20", "06:00", "07:00"), c = schichtSegment("2026-12-20", "08:00", "09:00");
    const r = fahrzeugDoppelt([{ id: "f1", fahrzeug: "v1", segment: a, mitfahrer: ["x", "y"] }, { id: "f2", fahrzeug: "v1", segment: b }, { id: "f3", fahrzeug: "v1", segment: c, mitfahrer: ["z"] }]);
    expect([r.paare, r.konflikt, r.abhaengig.v1]).toEqual([[["f1", "f2"]], true, ["x", "y", "z"]]);
  });
});
