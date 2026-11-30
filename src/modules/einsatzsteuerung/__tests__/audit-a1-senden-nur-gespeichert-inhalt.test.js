// AUDIT A1 (30.11.2026) — BANC ROUGE : la porte « n'envoyer que ce qui est enregistré » (planSendenGespeichert.js,
// clé planung:senden_nur_gespeichert_1122 = « an » en prod) ne compare que (case, personne). Une modification
// NON enregistrée de l'heure ou de la Baustelle d'une Schicht déjà au serveur passe : la Mitteilung part avec
// le texte de l'écran, le compte du Mitarbeiter porte la version du serveur. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { nichtGespeicherteSchichten } from "../planSendenGespeichert.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const woche = (uhrzeit, baustelle) => {
  const days = Array.from({ length: 7 }, () => ({})); days[1] = { uhrzeit, kunde: "Kunde Erfunden" };
  return { tag: "30.11-06.12.26", monday: new Date("2026-11-30T00:00:00.000Z").toISOString(),
    blocks: [{ titles: ["", baustelle, "", "", "", "", ""], days,
      pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 1 ? { gemeldet: "Erik Erfunden", maId: "m9", funktion: "100 SI" } : {})) }] }] };
};
afterEach(() => _readFromFuerBank(null));

describe("AUDIT A1 · Plan senden : une Schicht modifiée non enregistrée", () => {
  it("témoin : une Schicht absente du serveur est retenue", () => {
    const leer = woche("07:00-15:00", "Baustelle Erfunden"); leer.blocks[0].pers = [];
    expect(nichtGespeicherteSchichten(woche("07:00-15:00", "Baustelle Erfunden"), leer)).toHaveLength(1);
  });
  it("l'heure changée à l'écran (22:00-06:00) et pas au serveur (07:00-15:00) est retenue", () => {
    expect(nichtGespeicherteSchichten(woche("22:00-06:00", "Baustelle Erfunden"), woche("07:00-15:00", "Baustelle Erfunden"))).toHaveLength(1);   // ROUGE : []
  });
  it("la Baustelle changée à l'écran et pas au serveur est retenue", () => {
    expect(nichtGespeicherteSchichten(woche("07:00-15:00", "Baustelle Neu"), woche("07:00-15:00", "Baustelle Erfunden"))).toHaveLength(1);   // ROUGE : []
  });
});
