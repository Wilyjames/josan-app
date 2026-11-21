// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°240) — BANC SEUL : LA 1re LIAISON « Aufgabe verknüpfen » D'UN BEFUND
//  FAIT-ELLE SONNER DEUX CLOCHES CHEZ LE PORTEUR ?
//  `befundRepository.aufgabeVerknuepfen` crée la tâche par `koordinationRepository.todoSpeichern` (qui pose sa
//  cloche d'attribution au rôle porteur), puis pose SA cloche « Aufgabe: <titre> » (statistik_befund) au même rôle.
//  Mesure : les cloches que le porteur reçoit pour ce SEUL geste. Mode démo, données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { befundRepository } from "../../modules/statistik/befunde.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const BEFUND = { baustelle: "P-N240-BAU", titel: "P-N240-BEFUND", besitzerRolle: "verwaltung", frist: "2026-12-10",
  nachweis: "Die Position ist storniert.", betrag: 100, monat: "2026-11", belege: [{ art: "kostenposition", id: "KP-N240" }] };
const beimPorteur = async () => (await notificationsRepository.list({ art: "dispo", drole: "verwaltung" })) || [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "P-N240-STAT", rolle: "Statistiker", drole: "statistiker" });
});

describe("n°240 · la 1re liaison d'un Befund à une Aufgabe : une seule cloche chez le porteur", () => {
  it("le porteur reçoit UNE cloche pour le geste « Aufgabe verknüpfen »", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "P-N240-STAT");
    const vorher = (await beimPorteur()).map((n) => String(n.id));
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "P-N240-STAT" });
    const neu = (await beimPorteur()).filter((n) => !vorher.includes(String(n.id)));
    const beschrieb = neu.map((n) => `${n.typ} | ${n.titel}`);
    expect(beschrieb, "cloches neuves chez le porteur : " + JSON.stringify(beschrieb)).toHaveLength(1);
  });
  it("le second clic (lien déjà posé) ne sonne rien de plus", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "P-N240-STAT");
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "P-N240-STAT" });
    const vorher = (await beimPorteur()).length;
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "P-N240-STAT" });
    expect((await beimPorteur()).length).toBe(vorher);
  });
});
