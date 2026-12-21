// AUDIT2-1113 · A2-gestes-04 — la correction, sous son interrupteur `todo:fremde_abteilung_sperre`.
// AUS (aucune entrée) = la prod d'aujourd'hui, au bit près : la porte accepte (banc 04 rouge tant que AUS).
// EIN : une autre Abteilung ne change plus le stand d'une tâche ; le porteur, le poseur et la GF, si.
import { it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { aufgabeStatusFehler, befehleFuer, BEFEHLE, FREMDE_ABTEILUNG_SCHALTER } from "../../../modules/todo/aufgabe.js";

const t = { id: "t1", titel: "Lohn prüfen", status: "erledigt", besitzerRolle: "lohn",
  quelle: "zugewiesen", gesetztVon: "teamleiter",
  statusVerlauf: [{ von: "in_arbeit", nach: "erledigt", rolle: "lohn", wer: "L" }] };
afterEach(() => _readFromFuerBank(null));

it("AUS : rien ne change (même verdict qu'en prod aujourd'hui)", () => {
  _readFromFuerBank(null);
  expect(aufgabeStatusFehler(t, { status: "in_arbeit", rolle: "kraftstoff" })).toBeNull();
  expect(befehleFuer(t, "kraftstoff")).toBe(BEFEHLE);
});
it("EIN : l'autre Abteilung est refusée et ne voit que « Zuweisen »", () => {
  _readFromFuerBank({ [FREMDE_ABTEILUNG_SCHALTER]: "an" });
  expect(aufgabeStatusFehler(t, { status: "in_arbeit", rolle: "kraftstoff", wer: "K" })).not.toBeNull();
  expect(aufgabeStatusFehler(t, { status: "blockiert", rolle: "kraftstoff", wer: "K", blockGrund: "x" })).not.toBeNull();
  expect(aufgabeStatusFehler(t, { status: "offen", rolle: "kraftstoff" })).not.toBeNull();
  expect(befehleFuer(t, "kraftstoff").map((b) => b.id)).toEqual(["zuweisen"]);
});
it("EIN : le porteur, le poseur et la GF gardent leurs gestes", () => {
  _readFromFuerBank({ [FREMDE_ABTEILUNG_SCHALTER]: "an" });
  expect(aufgabeStatusFehler(t, { status: "in_arbeit", rolle: "lohn" })).toBeNull();
  expect(aufgabeStatusFehler(t, { status: "in_arbeit", rolle: "teamleiter" })).toBeNull();
  expect(aufgabeStatusFehler(t, { status: "in_arbeit", rolle: "chefin" })).toBeNull();
  expect(befehleFuer(t, "lohn")).toBe(BEFEHLE);
  // une tâche confiée à une PERSONNE sans Abteilung reste ouverte à tous (darfAufgabeMelden)
  expect(aufgabeStatusFehler({ ...t, besitzerRolle: null, besitzerId: "p1" }, { status: "in_arbeit", rolle: "kraftstoff" })).toBeNull();
});
