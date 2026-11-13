// AUDIT2-1113 · A2-gestes-05 (moyenne) — « Fahrt bearbeiten », nouveau Fahrer.
// ① le passager de CETTE Fahrt qui devient son Fahrer quitte la banquette (règle n°6 des FG) ;
// ② le passager d'une AUTRE Fahrt du jour ne devient pas Fahrer ici (une personne, une voiture).
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository } from "../../../modules/fahrgemeinschaft/repository.js";

const TAG = "2026-11-16";
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });

it("① le nouveau Fahrer quitte la banquette", async () => {
  const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-a", fahrerName: "MA A", plaetze: 3 }, "EL");
  await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-b", name: "MA B" }, "EL");
  const n = await fahrgemeinschaftRepository.aendern(f.id, { fahrerId: "ma-b", fahrerName: "MA B" }, "EL");
  expect(n.fahrerId).toBe("ma-b");
  expect((n.mitfahrer || []).map((m) => m.maId)).toEqual([]);
});
it("② un passager d'une autre Fahrt du jour ne devient pas Fahrer", async () => {
  const f1 = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-a", fahrerName: "MA A", plaetze: 3 }, "EL");
  const f2 = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Mainz Hbf", fahrerId: "ma-c", fahrerName: "MA C", plaetze: 3, mehrfahrzeugGrund: "x" }, "EL");
  await fahrgemeinschaftRepository.einsteigen(f2.id, { maId: "ma-d", name: "MA D" }, "EL");
  await expect(fahrgemeinschaftRepository.aendern(f1.id, { fahrerId: "ma-d", fahrerName: "MA D" }, "EL")).rejects.toThrow(/schon mit/);
});
