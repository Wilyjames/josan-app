// ============================================================
//  27.10.2026 · audit FG n°10 — LE CONDUCTEUR MONTAIT COMME PASSAGER, ET UN
//  HOMME S'ASSEYAIT DANS DEUX VOITURES LE MÊME JOUR.
//
//  Scénario (Fahrten saisies à la main, écran FahrgemeinschaftBereich,
//  « + Mitfahrer ») : Anton conduit vers Worms le 07.09 ; on l'ajoute comme
//  Mitfahrer de sa propre voiture — accepté sur release/2, une place mangée.
//  Puis Bruno monte chez Anton (Worms) ET chez Cem (Mainz) le même jour —
//  accepté aussi : deux voitures l'attendent, il n'en prend qu'une.
//
//  Attendu : `einsteigen` refuse le conducteur (id ou nom) et refuse un homme
//  qui voyage déjà dans une AUTRE Fahrt ce jour-là (`maFahrtAm`). L'écran ne
//  propose plus le conducteur dans la liste.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository } from "../repository.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const TAG = "2026-09-07";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

describe("27.10.2026 · n°10 — `einsteigen` : ni le conducteur, ni deux voitures", () => {
  it("le conducteur ne monte pas comme passager dans sa propre voiture", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Worms Hbf",
      fahrerId: "ma-a", fahrerName: "Anton", plaetze: 3 }, "EL");
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-a", name: "Anton" }, "EL"))
      .rejects.toThrow(/Fahrer/);
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, { maId: null, name: "Anton" }, "EL"))
      .rejects.toThrow(/Fahrer/);
  });

  it("un homme déjà assis dans une autre Fahrt du jour ne monte pas dans une seconde", async () => {
    const a = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Worms Hbf",
      fahrerId: "ma-a", fahrerName: "Anton", plaetze: 3 }, "EL");
    const c = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Mainz Hbf",
      fahrerId: "ma-c", fahrerName: "Cem", plaetze: 3 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(a.id, { maId: "ma-b", name: "Bruno" }, "EL");
    await expect(fahrgemeinschaftRepository.einsteigen(c.id, { maId: "ma-b", name: "Bruno" }, "EL"))
      .rejects.toThrow(/Worms Hbf/);
    // le conducteur d'une autre Fahrt du jour non plus
    await expect(fahrgemeinschaftRepository.einsteigen(c.id, { maId: "ma-a", name: "Anton" }, "EL"))
      .rejects.toThrow(/Worms Hbf/);
  });

  it("un autre jour, Bruno monte librement", async () => {
    const a = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Worms Hbf",
      fahrerId: "ma-a", fahrerName: "Anton", plaetze: 3 }, "EL");
    const c = await fahrgemeinschaftRepository.anlegen({ datum: "2026-09-08", baustelle: "Mainz Hbf",
      fahrerId: "ma-c", fahrerName: "Cem", plaetze: 3 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(a.id, { maId: "ma-b", name: "Bruno" }, "EL");
    const neu = await fahrgemeinschaftRepository.einsteigen(c.id, { maId: "ma-b", name: "Bruno" }, "EL");
    expect(neu.mitfahrer.map((m) => m.maId)).toEqual(["ma-b"]);
  });

  it("l'écran ne propose pas le conducteur comme Mitfahrer", () => {
    const src = readFileSync(join(ICI, "..", "components", "FahrgemeinschaftBereich.jsx"), "utf8");
    expect(src).toMatch(/mitarbeiter\.filter\(\(m\) => m\.id !== f\.fahrerId\)\.map\(\(m\) => <option/);
  });
});
