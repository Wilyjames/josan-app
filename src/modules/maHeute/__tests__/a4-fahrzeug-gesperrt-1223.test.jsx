// A4 (23.12.2026) — TÜV expiré, véhicule à l'atelier : le téléphone du passager et du conducteur disent la même chose que le bureau.
// Avant : « Fahrt bereit » / « Bestätigt — gute Fahrt! » au téléphone, « Fahrzeug gesperrt » au bureau. Données inventées.
import { describe, it, expect } from "vitest";
import { maKette, naechsterSchritt } from "../maKette.js";
import { wagenDerFahrt } from "../../fahrgemeinschaft/wagenDerFahrt1223.js";
import { fahrgemeinschaftBefund } from "../../zwillingRegler/verhalten/fahrgemeinschaftZwilling.js";

const TAG = "2026-12-24";
const FZ = [
  { id: "a", kennzeichen: "XX-UE 1", tuevBis: "2026-12-01", status: "aktiv", mitarbeiterId: "m1" },
  { id: "b", kennzeichen: "XX-UE 2", tuevBis: "2027-12-01", status: "werkstatt" },
  { id: "c", kennzeichen: "XX-UE 3", tuevBis: "2027-12-01", status: "aktiv" },
  { id: "d", kennzeichen: "XX-UE 4", tuevBis: "2026-12-23", status: "aktiv" }];   // valable aujourd'hui, plus le jour du trajet
const bestand = { fahrzeuge: FZ, protokolle: [] };
const fg = (fahrzeugId) => ({ id: "f1", datum: TAG, status: "Bestätigt", baustelle: "Musterbau", fahrzeugId, fahrer: { maId: "m1", name: "Anna Beispiel" }, mitfahrer: [{ maId: "m2", name: "Ben Muster" }] });
const rest = { fuehrerschein: { status: "gueltig" }, unterkunft: null, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-23" };
const kette = (id, binFahrer, b = bestand) => maKette({ ...rest, schicht: { datum: TAG, von: "07:00", ort: "Musterbau", duFaehrst: binFahrer }, fahrt: { binFahrer, fahrer: "Anna Beispiel" },
  fahrzeug: null, wagen: wagenDerFahrt({ bestand: b, fg: fg(id), datum: TAG }) });
const fahrt = (k) => k.glieder.find((g) => g.id === "fahrt");

describe("la voiture du trajet est bloquée", () => {
  it.each([["a", "XX-UE 1: TÜV abgelaufen"], ["b", "XX-UE 2: Fahrzeug ist in der Werkstatt"], ["d", "XX-UE 4: TÜV abgelaufen"], ["weg", "Fahrzeug existiert nicht mehr im Fuhrpark"]])("%s : passager et conducteur, rouge avec la raison et un geste", (id, grund) => {
    for (const binFahrer of [false, true]) {
      const k = kette(id, binFahrer), g = fahrt(k);
      expect(g.stand).toBe("gefahr");
      expect(g.wert).toBe(binFahrer ? "Du fährst · Fahrzeug gesperrt" : "Mit Anna Beispiel · Fahrzeug gesperrt");
      expect(g.hinweis).toContain(grund);
      expect(k.bereit).toBe(false);
      expect(naechsterSchritt(k, null, { chat: () => {} })).toMatchObject({ glied: "fahrt", sub: grund });
    }
  });
  it("le bureau et le téléphone rendent le même verdict pour chaque voiture", () => {
    for (const id of ["a", "b", "c", "d"]) {
      const b = fahrgemeinschaftBefund({ weeks: null, fahrgemeinschaften: [fg(id)], vorschlaege: [], heute: "2026-12-23", fahrzeuge: FZ });
      const buero = (b.zeilen || []).some((z) => z.klein === "Fahrzeug gesperrt");
      expect(fahrt(kette(id, false)).stand === "gefahr", id).toBe(buero);
    }
  });
});
describe("la voiture roule, ou on ne sait pas", () => {
  it("en règle : « Mit … » bereit ; le conducteur voit la voiture de la Fahrgemeinschaft, pas « noch kein Fahrzeug »", () => {
    expect(fahrt(kette("c", false))).toMatchObject({ wert: "Mit Anna Beispiel", stand: "ok" });
    expect(fahrt(kette("c", true))).toMatchObject({ wert: "Du fährst · XX-UE 3", stand: "ok" });
  });
  it("Fuhrpark pas lu : ni vert ni rouge", () => {
    for (const b of [null, { fahrzeuge: [] }]) expect(fahrt(kette("a", false, b))).toMatchObject({ wert: "Mit Anna Beispiel · Fahrzeug noch nicht bekannt", stand: "ungemessen" });
  });
  it("voiture privée : le Fuhrpark n'en sait rien et ne bloque rien", () => {
    expect(fahrt(kette("privat", true))).toMatchObject({ wert: "Du fährst · eigenes Auto", stand: "ok" });
    expect(fahrt(kette("privat", false))).toMatchObject({ stand: "ok" });
  });
  it("sans Fahrgemeinschaft : la voiture de qui conduit au plan", () => {
    const wagen = wagenDerFahrt({ bestand, fahrer: { id: "m1", name: "Anna Beispiel" }, datum: TAG });
    expect(fahrt(maKette({ ...rest, schicht: { datum: TAG, von: "07:00", ort: "X", duFaehrst: false, mit: "Anna Beispiel" }, fahrt: null, fahrzeug: null, wagen }))).toMatchObject({ stand: "gefahr" });
    expect(wagenDerFahrt({ bestand, fahrer: { id: "m9" }, datum: TAG })).toBe(null);
  });
});
