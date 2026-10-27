// ============================================================
//  27.10.2026 · audit FG n°9 — UNE FG EN « PROBLEM » SURVIVAIT À
//  L'ANNULATION DE TOUTES SES SCHICHTEN.
//
//  Scénario : Bruno a dit « kann nicht mitfahren » (`mitfahrtAbsagen`) : la
//  FG d'Anton du 10.08 est en « Problem ». Puis toute la Schicht de
//  Frankfurt West est stornierte. `fgStornoWirkung` ne retenait que
//  « Bestätigt » et « Änderung erforderlich » : la FG restait « Problem »,
//  un cas ouvert pour un trajet qui n'a plus de destination.
//
//  Attendu : « Problem » est lu aussi — tout le monde parti → dissoute
//  (« Beendet »). Une FG déjà « Problem » dont il reste du monde ne se
//  rejuge pas à chaque rejeu (elle est déjà à reprendre).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fgStornoWirkung } from "../logic.js";
import { fahrgemeinschaftenRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const TAG = "2026-08-10", BS = "Frankfurt West";
const FG = (o = {}) => ({ datum: TAG, baustelle: BS, plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }], ...o });
const alle = (status) => ["Anton", "Bruno"].map((name) => ({ name, baustelle: BS, status }));

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°9 — « Problem » se dissout quand plus personne n'y va", () => {
  it("la pure : `aufloesen` pour une FG en Problem dont tout le monde est annulé", () => {
    expect(fgStornoWirkung({ ...FG(), status: "Problem" }, { eintraege: alle("Storniert") }).wirkung)
      .toBe("aufloesen");
  });
  it("la cascade : la FG en Problem passe « Beendet »", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    await fahrgemeinschaftenRepository.mitfahrtAbsagen(fg.id, { maId: "ma-b", name: "Bruno" }, "krank", "Bruno");
    const w = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS,
      eintraege: alle("Storniert") }, "EL");
    expect(w).toEqual([{ id: fg.id, wirkung: "aufloesen" }]);
    const [jetzt] = await fahrgemeinschaftenRepository.liste();
    expect(jetzt.status).toBe("Beendet");
  });
  it("rejouée sur une FG déjà « Problem » à moitié annulée, la cascade ne retouche rien", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    const plan = [{ name: "Anton", baustelle: BS, status: "Storniert" }, { name: "Bruno", baustelle: BS }];
    const eins = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: plan }, "EL");
    expect(eins).toEqual([{ id: fg.id, wirkung: "pruefen" }]);
    const zwei = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: plan }, "EL");
    expect(zwei).toEqual([]);
  });
});
