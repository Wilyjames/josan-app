// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-GATE-SWEEP (aktenRepository.setzen D1).
//
//  `gate-sweep.mjs` (l.444) prêtait à une constante d'une ligne le corps de
//  la fonction qui la suit : `aktenRepository.setzen` portait un vert DOUBLE
//  CLICK cité à la ligne d'un AUTRE écrivain (`akteZaehlerSchreiben`). La
//  mesure juste dit D1, et ce banc le joue : le même registre posé deux fois
//  repartait au magasin et laissait une seconde ligne de Verlauf
//  « akten_register_gesetzt ». Le second clic n'écrit plus rien.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { aktenRepository } from "../repository.js";

const REG = { eintraege: [{ nummer: "AKTE-2026-0001", baustelle: "Köln Süd", kunde: "Musterkunde" }],
  zaehler: { "akte|2026": 1 } };
const spuren = () => (MEM["state:eventlog"] || []).filter((e) => e && e.aktion === "akten_register_gesetzt");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "Beispiel Chefin", rolle: "Projektmanager", drole: "projektmanager" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("AUD-GATE-SWEEP · aktenRepository.setzen — le second clic", () => {
  it("le même registre posé deux fois n'écrit et ne journalise qu'une fois", async () => {
    const r1 = await aktenRepository.setzen(REG, { drole: "projektmanager", akteur: "Chefin", grund: "Erstanlage" });
    expect(r1.eintraege.map((e) => e.nummer)).toEqual(["AKTE-2026-0001"]);
    expect(spuren()).toHaveLength(1);
    const vorher = JSON.stringify(MEM["state:akten"]);
    const r2 = await aktenRepository.setzen(REG, { drole: "projektmanager", akteur: "Chefin", grund: "Erstanlage" });
    expect(r2.eintraege.map((e) => e.nummer), "la porte rend le registre tel qu'il est").toEqual(["AKTE-2026-0001"]);
    expect(r2.zaehler["akte|2026"]).toBe(1);
    expect(spuren(), "le second clic laisse une seconde ligne de Verlauf").toHaveLength(1);
    expect(JSON.stringify(MEM["state:akten"])).toBe(vorher);
  });

  it("un registre qui CHANGE s'écrit toujours (la garde ne gèle pas la porte)", async () => {
    await aktenRepository.setzen(REG, { drole: "projektmanager", akteur: "Chefin" });
    const zwei = { eintraege: [...REG.eintraege, { nummer: "AKTE-2026-0002", baustelle: "Bonn", kunde: "K" }],
      zaehler: { "akte|2026": 2 } };
    const r = await aktenRepository.setzen(zwei, { drole: "projektmanager", akteur: "Chefin" });
    expect(r.eintraege).toHaveLength(2);
    expect(r.zaehler["akte|2026"]).toBe(2);
    expect(spuren()).toHaveLength(2);
    // le compteur seul qui monte est un changement, lui aussi
    await aktenRepository.setzen({ eintraege: zwei.eintraege, zaehler: { "akte|2026": 5 } }, { drole: "projektmanager" });
    expect(spuren()).toHaveLength(3);
  });
});
