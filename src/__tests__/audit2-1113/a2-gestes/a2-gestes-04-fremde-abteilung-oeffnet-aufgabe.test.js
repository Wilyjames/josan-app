// AUDIT2-1113 · A2-gestes-04 (MAJEUR, droit trop large) — banc ROUGE sur ee18deeb2c.
// Geste : profil Kraftstoff, « Meine Aufgaben » (AufgabePanel), tâche de
// l'Abteilung Lohn déjà « erledigt » (en attente de contrôle du Teamleiter) :
// « Starten » / « Blockieren » / « Offen ». La garde de rôle de
// `aufgabeStatusFehler` ne couvre que erledigt/geprueft/unzureichend : la porte
// accepte, `todoStatus` efface erledigtAm, le travail rendu sort de « Zu prüfen ».
// Vert quand une Abteilung étrangère est refusée (comme pour « Erledigen »).
import { it, expect, beforeEach, afterEach } from "vitest";
import { aufgabeStatusFehler, FREMDE_ABTEILUNG_SCHALTER } from "../../../modules/todo/aufgabe.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
// Correctif 04 sous interrupteur AUS (todo:fremde_abteilung_sperre, docs/schalter/todo-fremde-abteilung-sperre.md) : le banc joue EIN — OUI M1 13.11 (A), send_message 09:37Z. AUS = prod : 04b.
beforeEach(() => _readFromFuerBank({ [FREMDE_ABTEILUNG_SCHALTER]: "an" }));
afterEach(() => _readFromFuerBank(null));

const t = { id: "t1", titel: "Lohn prüfen", status: "erledigt", besitzerRolle: "lohn",
  quelle: "zugewiesen", gesetztVon: "teamleiter",
  statusVerlauf: [{ von: "in_arbeit", nach: "erledigt", rolle: "lohn", wer: "L" }] };

it("A2-gestes-04 · témoin : « Erledigen » est déjà refusé à une autre Abteilung", () => {
  expect(aufgabeStatusFehler({ ...t, status: "in_arbeit" }, { status: "erledigt", rolle: "kraftstoff" })).toMatch(/zuständige/);
});
it("A2-gestes-04 · une autre Abteilung ne rouvre pas une tâche rendue", () => {
  expect(aufgabeStatusFehler(t, { status: "in_arbeit", rolle: "kraftstoff", wer: "K" })).not.toBeNull();
  expect(aufgabeStatusFehler(t, { status: "blockiert", rolle: "kraftstoff", wer: "K", blockGrund: "x" })).not.toBeNull();
  expect(aufgabeStatusFehler(t, { status: "offen", rolle: "kraftstoff" })).not.toBeNull();
});
it("A2-gestes-04 · AUS (= prod) : comportement INCHANGÉ, l'autre Abteilung rouvre encore — l'interrupteur reste éteint jusqu'à l'allumage", () => {
  _readFromFuerBank(null);
  expect(aufgabeStatusFehler(t, { status: "in_arbeit", rolle: "kraftstoff", wer: "K" })).toBeNull();
  expect(aufgabeStatusFehler(t, { status: "offen", rolle: "kraftstoff" })).toBeNull();
});
