// cs4n (09.11.2026, le propriétaire) — le DÉPÔT d'une Anfrage multi-jours, par la
// vraie porte `einreichen` (magasin MEM/DEMO). Décisions nommées :
//   · `fahrten` = jours de la MÊME Schicht, le jour choisi inclus ;
//   · le MA n'écrit jamais `fahrtenFreigegeben` (l'accord est au Manager) ;
//   · une Anfrage ancienne (sans `fahrten`) = 1 jour, 1 trajet.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../repository.js";
import { fahrtenDerAnfrage, wegeSumme } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const MA = { maId: "ma-7", name: "MA-7" };
const sid = (d, bi = 2) => `09.11-15.11.26_${bi}_${d}_0`;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "MA-7", rolle: "Mitarbeiter" });
});

const ein = (extra) => kraftstoffRepository.einreichen({ ...MA, zielAdresse: "Speyer Hbf",
  schichtId: sid(0), betragVorschlag: 12, ...extra });

describe("cs4n · einreichen", () => {
  it("garde les jours et trajets demandés, ignore un accord écrit par le MA", async () => {
    const a = await ein({ fahrten: [{ schichtId: sid(0), wege: 1 }, { schichtId: sid(1), wege: 2 }],
      fahrtenFreigegeben: [{ schichtId: sid(1), wege: 2 }] });
    const S = await kraftstoffRepository.uebersicht(MA.maId);
    const neu = S.anfragen.find((x) => x.id === a.id);
    expect(wegeSumme(fahrtenDerAnfrage(neu))).toBe(3);
    expect(neu.fahrtenFreigegeben).toBeUndefined();
    expect(neu.status).toBe("eingereicht");
  });
  it("refuse un jour d'une autre Schicht", async () => {
    await expect(ein({ fahrten: [{ schichtId: sid(0) }, { schichtId: sid(1, 3) }] }))
      .rejects.toThrow(/nicht zu dieser Schicht/);
  });
  it("refuse une période qui ne contient pas le jour choisi", async () => {
    await expect(ein({ fahrten: [{ schichtId: sid(1) }] })).rejects.toThrow(/gewählte Tag fehlt/);
  });
  it("refuse plus de 4 trajets par jour", async () => {
    await expect(ein({ fahrten: [{ schichtId: sid(0), wege: 5 }] })).rejects.toThrow(/1 bis 4/);
  });
  it("une Anfrage ancienne reste 1 jour, 1 trajet", async () => {
    const a = await ein({});
    const S = await kraftstoffRepository.uebersicht(MA.maId);
    expect(fahrtenDerAnfrage(S.anfragen.find((x) => x.id === a.id)))
      .toEqual([expect.objectContaining({ schichtId: sid(0), wege: 1 })]);
  });
});
