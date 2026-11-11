// r29b (11.11.2026) — « übernehmen » QUAND LE TYPE EST AU PAPIERKORB.
//
// Le type né d'un Nachweis porte un identifiant FIXE (`typ-nachweis-<nom>`).
// La Verwaltung le met au Papierkorb (motif obligatoire) ; un second Nachweis
// du même nom arrive. `nachweisUebernehmen` ne regardait que les types actifs :
// il recréait le type sous le MÊME identifiant, à côté de celui du Papierkorb.
// L'entrée du Papierkorb devenait un mort-vivant : « wiederherstellen » répond
// « ist bereits wiederhergestellt », « endgültig löschen » répond « noch aktiv »
// — plus aucun geste ne la sort. Et la décision de retirer le type était
// défaite sans un mot. La maison a déjà la phrase (P044-3, PSA) :
// « … ist im Papierkorb — erst wiederherstellen, dann … ».
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { nachweisUebernehmen } from "../nachweisUebernahme.js";

const S = () => MEM[VERWALTUNG_KEY];
const Q = { id: "q1", maId: "ma-r29b", name: "Kranschein", ablauf: "2027-09-07" };
const ARGS = (id) => ({ id, grund: "Versehen", akteur: "Ida", drole: "verwaltung" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "P-r29b Verwalterin", rolle: "Verwaltung", drole: "verwaltung" });
});

async function typImKorb() {
  const d = await nachweisUebernehmen(Q);
  await verwaltungRepository.dokumentLoeschen(d.id, { akteur: "Ida", grund: "Test" });
  await verwaltungRepository.dokumentTypLoeschen(d.typId, "Ida", "nicht mehr gebraucht");
  expect(S().dokumentTypen.map((t) => t.id)).toEqual([]);
  expect(S().dokumentTypenPapierkorb.map((t) => t.id)).toEqual([d.typId]);
  return d.typId;
}

describe("r29b — un Nachweis dont le type est au Papierkorb", () => {
  it("est refusé par son nom ; aucun second type sous le même identifiant, aucune pièce", async () => {
    const typId = await typImKorb();
    await expect(nachweisUebernehmen({ ...Q, id: "q2" })).rejects.toThrow(/Papierkorb.*wiederherstellen/);
    expect(S().dokumentTypen.map((t) => t.id), "le type ne renaît pas à côté de sa corbeille").toEqual([]);
    expect(S().maDokumente.filter((d) => !d.deletedAt)).toEqual([]);
    expect(S().dokumentTypenPapierkorb.map((t) => t.id)).toEqual([typId]);
  });

  it("le chemin que la phrase indique marche : wiederherstellen, puis übernehmen", async () => {
    const typId = await typImKorb();
    await expect(nachweisUebernehmen({ ...Q, id: "q2" })).rejects.toThrow(/Papierkorb/);
    await verwaltungRepository.dokumentTypWiederherstellen(ARGS(typId));
    const d = await nachweisUebernehmen({ ...Q, id: "q2" });
    expect(d.typId).toBe(typId);
    expect(S().dokumentTypen.map((t) => t.id)).toEqual([typId]);
    expect(S().dokumentTypenPapierkorb.map((t) => t.id)).toEqual([]);
  });

  it("témoin : sans Papierkorb, deux Nachweise du même nom partagent un seul type", async () => {
    const a = await nachweisUebernehmen(Q);
    const b = await nachweisUebernehmen({ ...Q, id: "q2", name: "kranschein " });
    expect(b.typId).toBe(a.typId);
    expect(S().dokumentTypen.length).toBe(1);
  });
});
