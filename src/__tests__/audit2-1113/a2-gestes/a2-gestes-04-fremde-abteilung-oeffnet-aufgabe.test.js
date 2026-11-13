// AUDIT2-1113 · A2-gestes-04 (MAJEUR, droit trop large) — banc ROUGE sur ee18deeb2c.
// Geste : profil Kraftstoff, « Meine Aufgaben » (AufgabePanel), tâche de
// l'Abteilung Lohn déjà « erledigt » (en attente de contrôle du Teamleiter) :
// « Starten » / « Blockieren » / « Offen ». La garde de rôle de
// `aufgabeStatusFehler` ne couvre que erledigt/geprueft/unzureichend : la porte
// accepte, `todoStatus` efface erledigtAm, le travail rendu sort de « Zu prüfen ».
// Vert quand une Abteilung étrangère est refusée (comme pour « Erledigen »).
import { it, expect } from "vitest";
import { aufgabeStatusFehler } from "../../../modules/todo/aufgabe.js";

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
