// ============================================================
//  FAHRGEMEINSCHAFT — cahier §9 (Bloc 3.2)
//
//  « …pour arrêter les trajets en double et les voitures qui roulent
//    à vide. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  freiePlaetze, ueberbelegt, maFahrtAm, doppelFahrer,
  zusammenlegungsVorschlaege, leerfahrten, fahrtFehler,
} from "../logic.js";
import { fahrgemeinschaftRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const TAG = "2026-08-10";
const fahrt = (over = {}) => ({
  id: over.id || "f1", datum: TAG, baustelle: "Speyer Bf", abfahrtOrt: "Lager KL",
  abfahrtZeit: "05:30", fahrzeugId: "kfz1", fahrerId: "m1", fahrerName: "Anna",
  plaetze: 3, mitfahrer: [], ...over,
});

describe("places, rôles, doublons", () => {
  it("places libres et surbooking", () => {
    const f = fahrt({ mitfahrer: [{ maId: "m2", name: "Bernd" }] });
    expect(freiePlaetze(f)).toBe(2);
    expect(ueberbelegt(f)).toBe(false);
    expect(ueberbelegt(fahrt({ plaetze: 1, mitfahrer: [{ name: "B" }, { name: "C" }] }))).toBe(true);
  });

  it("qui voyage où — conducteur et passager", () => {
    const f = fahrt({ mitfahrer: [{ maId: "m2", name: "Bernd" }] });
    expect(maFahrtAm([f], "m1", TAG).rolle).toBe("fahrer");
    expect(maFahrtAm([f], "Bernd", TAG).rolle).toBe("mitfahrer");
    expect(maFahrtAm([f], "m9", TAG)).toBeNull();
  });

  it("le même homme dans DEUX voitures le même jour : signalé", () => {
    const a = fahrt({ id: "fa", mitfahrer: [{ maId: "m2", name: "Bernd" }] });
    const b = fahrt({ id: "fb", baustelle: "Mannheim Hbf", fahrerId: "m3", fahrerName: "Carl",
      mitfahrer: [{ maId: "m2", name: "Bernd" }] });
    const d = doppelFahrer([a, b], TAG);
    expect(d).toHaveLength(1);
    expect(d[0].fahrten.sort()).toEqual(["fa", "fb"]);
  });
});

describe("arrêter le gaspillage — en PROPOSANT, jamais en décidant (Wortlaut 34)", () => {
  it("3 voitures pour 5 personnes vers le même chantier : « 1 suffirait de moins »", () => {
    const a = fahrt({ id: "fa", mitfahrer: [{ name: "B" }] });                    // 2 pers., 3 places
    const b = fahrt({ id: "fb", fahrerId: "m3", fahrerName: "Carl", mitfahrer: [{ name: "D" }] }); // 2 pers.
    const c = fahrt({ id: "fc", fahrerId: "m5", fahrerName: "Emil" });            // 1 pers.
    const v = zusammenlegungsVorschlaege([a, b, c], TAG);
    expect(v).toHaveLength(1);
    expect(v[0].personen).toBe(5);
    expect(v[0].noetig, "deux voitures de 4 sièges suffisent").toBe(2);
    expect(v[0].einsparung).toBe(1);
  });

  it("des destinations différentes ne se regroupent jamais", () => {
    const a = fahrt({ id: "fa" });
    const b = fahrt({ id: "fb", baustelle: "Mannheim Hbf", fahrerName: "Carl" });
    expect(zusammenlegungsVorschlaege([a, b], TAG)).toEqual([]);
  });

  it("une voiture à VIDE est dénoncée quand une autre du même trajet a des places", () => {
    const seul = fahrt({ id: "fa" });                                   // Anna seule
    const autre = fahrt({ id: "fb", fahrerName: "Carl", mitfahrer: [{ name: "D" }] }); // 2 places libres
    const l = leerfahrten([seul, autre], TAG);
    expect(l.some((x) => x.fahrtId === "fa")).toBe(true);
    // …mais seule sur un trajet UNIQUE : rien à redire, il faut bien y aller.
    expect(leerfahrten([fahrt({ id: "solo", baustelle: "Wörth" })], TAG)).toEqual([]);
  });
});

describe("le repository — deux mains, une file, une trace", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

  it("anlegen → einsteigen → aussteigen → loeschen : tout est tracé", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(
      { datum: TAG, baustelle: "Speyer Bf", fahrerName: "Anna", plaetze: 2 }, "Einsatzplanung");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "m2", name: "Bernd" }, "Fuhrpark");
    await fahrgemeinschaftRepository.aussteigen(f.id, "Bernd", "Fuhrpark");
    await fahrgemeinschaftRepository.loeschen(f.id, "Einsatzplanung", "Einsatz abgesagt");
    const v = await verlaufListe("fahrgemeinschaft");
    expect(v.map((x) => x.aktion)).toEqual(
      ["fahrt_geloescht", "ausgestiegen", "eingestiegen", "fahrt_angelegt"]);
    expect(v[0].grund).toBe("Einsatz abgesagt");
  });

  it("une voiture pleine refuse le passager de trop", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(
      { datum: TAG, baustelle: "Speyer Bf", fahrerName: "Anna", plaetze: 1 }, "X");
    await fahrgemeinschaftRepository.einsteigen(f.id, { name: "Bernd" }, "X");
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, { name: "Carl" }, "X"))
      .rejects.toThrow(/voll/);
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, { name: "Bernd" }, "X"))
      .rejects.toThrow(/schon/i);
  });

  it("les garde-fous : sans date, sans but ou sans conducteur — refusé", async () => {
    await expect(fahrgemeinschaftRepository.anlegen({ baustelle: "X", fahrerName: "A" }, "X"))
      .rejects.toThrow(/Datum/);
    expect(fahrtFehler({ datum: TAG, fahrerName: "A" })).toMatch(/Ziel/);
    expect(fahrtFehler({ datum: TAG, baustelle: "X" })).toMatch(/Fahrer/);
  });
});

// ============================================================
//  Bloc 25 — destination propre + « justification si plusieurs véhicules
//  sont utilisés » : le 2e véhicule vers la même Baustelle exige un Grund.
// ============================================================
describe("Bloc 25 — Ziel et Mehrfahrzeug-Grund", () => {
  it("la destination a son champ (défaut : la Baustelle)", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Speyer Bf", fahrerId: "m1", fahrerName: "Anna", plaetze: 3 }, "EL");
    expect(f.zielOrt, "défaut = Baustelle").toBe("Speyer Bf");
    const g = await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Mannheim Hbf", zielOrt: "Gleis 7, Nordkopf",
      fahrerId: "m2", fahrerName: "Ben", plaetze: 2 }, "EL");
    expect(g.zielOrt).toBe("Gleis 7, Nordkopf");
  });

  it("2e véhicule même Baustelle/jour : Grund Pflicht — avec Grund, documenté", async () => {
    const TAG2 = "2026-08-12"; // indépendant des fahrten créées plus haut
    await fahrgemeinschaftRepository.anlegen({
      datum: TAG2, baustelle: "Worms Hbf", fahrerId: "m1", fahrerName: "Anna", plaetze: 3 }, "EL");
    await expect(fahrgemeinschaftRepository.anlegen({
      datum: TAG2, baustelle: "Worms Hbf", fahrerId: "m2", fahrerName: "Ben", plaetze: 2 }, "EL"),
      "① sans Grund : refusé").rejects.toThrow(/Grund.*Pflicht/);
    const f2 = await fahrgemeinschaftRepository.anlegen({
      datum: TAG2, baustelle: "Worms Hbf", fahrerId: "m2", fahrerName: "Ben", plaetze: 2,
      mehrfahrzeugGrund: "Werkzeuganhänger passt nicht in den Bus" }, "EL");
    expect(f2.mehrfahrzeugGrund, "② le pourquoi reste sur la fahrt").toMatch(/Werkzeuganhänger/);
    // un AUTRE jour ou une AUTRE Baustelle : pas de Grund exigé
    const f3 = await fahrgemeinschaftRepository.anlegen({
      datum: "2026-08-13", baustelle: "Worms Hbf", fahrerId: "m3", fahrerName: "Cem", plaetze: 2 }, "EL");
    expect(f3.mehrfahrzeugGrund).toBe(null);
  });
});
