// ============================================================
//  N3 A5 suite — ÉMETTEUR « aufnahme » : neuerMitarbeiterMitSpur (« + Mitarbeiter » de l'écran Stammdaten). Données INVENTÉES.
//   AUS : la fiche comme hier, aucun événement ; AN : un événement par fiche, référence hachée, aucun nom ; le double clic
//   (fiche en cours) n'émet rien de plus ; sans le droit, ni fiche ni événement.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { neuerMitarbeiterMitSpur } from "../../modules/verwaltung/mitarbeiterAnlegen.js";
import { rpc, AN, karte, aus, gesendet, warten, HEX16 } from "./_8-emit-welt.js";

beforeEach(() => rpc.mockClear());
afterEach(() => aus());
let n = 0;
const sperreFrei = () => ({ laeuft: () => null, halten: (m) => m });
const neu = (opt = {}) => neuerMitarbeiterMitSpur({ id: `ma-n3-${++n}`, sperre: sperreFrei(), logEreignis: () => {}, ...opt });

describe("aufnahme à la création d'une fiche MA", () => {
  it("AUS : la fiche, aucun événement", async () => {
    aus();
    expect(neu().id).toMatch(/^ma-n3-/);
    await warten();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : un événement par fiche, référence hachée, aucun nom", async () => {
    karte(AN);
    neu();
    await warten();
    const e = gesendet(rpc);
    expect(e).toEqual([{ art: "aufnahme", objektArt: "person", objektRef: expect.stringMatching(HEX16), titel: "Aufnahme" }]);
    expect(JSON.stringify(e)).not.toMatch(/mitarbeiter|ma-n3/i);
  });
  it("double clic (fiche en cours) : la même fiche, aucun second événement", async () => {
    karte(AN);
    const offen = { id: "ma-offen", name: "Neuer Mitarbeiter" };
    expect(neuerMitarbeiterMitSpur({ sperre: { laeuft: () => offen, halten: (m) => m }, logEreignis: () => {} })).toBe(offen);
    await warten();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("sans le droit : ni fiche ni événement", async () => {
    karte(AN);
    expect(neu({ drole: "mitarbeiter", schreibRechte: {} })).toBeNull();
    await warten();
    expect(rpc).not.toHaveBeenCalled();
  });
});
