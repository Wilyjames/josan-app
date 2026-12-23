// ============================================================
//  27.10.2026 · audit FG n°5 — LA CLOCHE « FAHRER FEHLT » D'UN JOUR
//  ÉCRASAIT CELLE DE L'AUTRE.
//
//  Scénario : Anton conduit le lundi 10.08 (Frankfurt West) et le mardi
//  11.08 (Mainz). Il manque les deux jours. Sur release/2, la cloche portait
//  l'id `fg-fahrer-fehlt:<maId>` : le constat du mardi remplaçait celui du
//  lundi (une seule cloche pour deux voitures sans conducteur), et retirer
//  le constat du lundi faisait partir la cloche du mardi, toujours vrai.
//
//  Attendu : id `fg-fahrer-fehlt:<maId>:<jour>` à l'émission ET au retrait.
//  Le partage d'id avec la cascade « Mitarbeiter entfernt » (S63, bord 3 :
//  ne pas sonner deux fois) reste — pour le MÊME jour.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";   vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-08-10T09:00:00+01:00") });   // Z5 23.12 : le jour du départ ; un trajet d'un jour passé ne se réécrit plus
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, _fgGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const FG = (datum, baustelle) => ({
  datum, baustelle, uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" },
  mitfahrer: [{ maId: "ma-b", name: "Bruno" }],
});
const fehlt = async () => (await notificationsRepository.list({ art: "dispo", drole: "fahrgemeinschaft" }))
  .filter((n) => n.typ === "fahrgemeinschaft_fahrer_fehlt");

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°5 — une cloche « Fahrer fehlt » par homme ET par jour", () => {
  it("deux jours manqués = deux cloches ; retirer le lundi garde le mardi", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(FG("2026-08-10", "Frankfurt West"), "EL");
    await fahrgemeinschaftenRepository.bestaetigen(FG("2026-08-11", "Mainz"), "EL");
    await fahrgemeinschaftenRepository.fahrerAusgefallen("ma-a", "2026-08-10", { grund: "nicht gekommen" });
    await fahrgemeinschaftenRepository.fahrerAusgefallen("ma-a", "2026-08-11", { grund: "nicht gekommen" }); await _fgGlockenRuhe();
    expect((await fehlt()).map((n) => n.id).sort())
      .toEqual(["fg-fahrer-fehlt:ma-a:2026-08-10", "fg-fahrer-fehlt:ma-a:2026-08-11"]);
    await fahrgemeinschaftenRepository.fahrerZurueck("ma-a", "2026-08-10", {}); await _fgGlockenRuhe();
    const rest = await fehlt();
    expect(rest.map((n) => n.id)).toEqual(["fg-fahrer-fehlt:ma-a:2026-08-11"]);
    expect(rest[0].text).toContain("Mainz");
  });

  it("le même jour, « Mitarbeiter entfernt » et le constat partagent la cloche (S63, bord 3)", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(FG("2026-08-10", "Frankfurt West"), "EL");
    await fahrgemeinschaftenRepository.mitarbeiterEntfernt("ma-a", "Verwaltung"); await _fgGlockenRuhe();
    const ids = (await fehlt()).map((n) => n.id);
    expect(ids).toEqual(["fg-fahrer-fehlt:ma-a:2026-08-10"]);
  });

  it("« Mitarbeiter entfernt » sur deux jours sonne une cloche par jour", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(FG("2026-08-10", "Frankfurt West"), "EL");
    await fahrgemeinschaftenRepository.bestaetigen(FG("2026-08-11", "Mainz"), "EL");
    await fahrgemeinschaftenRepository.mitarbeiterEntfernt("ma-a", "Verwaltung"); await _fgGlockenRuhe();
    expect((await fehlt()).map((n) => n.id).sort())
      .toEqual(["fg-fahrer-fehlt:ma-a:2026-08-10", "fg-fahrer-fehlt:ma-a:2026-08-11"]);
  });
});
