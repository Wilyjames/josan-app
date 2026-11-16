// 07.11.2026 · MINEURS PAIE — reconstruction du vertragVerlauf depuis le journal « vertragsart_geaendert ».
// Réserve 2 de l'audit (rejeu d8ff85a06) : les contrats changés AVANT le correctif n'ont pas de Verlauf → le rejeu
// rétroactif reste inchangé pour eux. MONDE INVENTÉ (MA-1, MA-2, MA-3).
import { describe, it, expect } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { vertragVerlaufAusJournal, vertragVerlaufAnwenden } from "../../vertragVerlaufNachtrag.js";
import { vertragAm } from "../../../../lib/vertrag.js";

const ev = (name, ts, vorher, nachher) => ({ aktion: "vertragsart_geaendert", domaene: "lohn", ref: { mitarbeiter: name }, vorher, nachher, ts });
const SD = { mitarbeiter: [
  { id: "m1", name: "MA-1", vertrag: "vollzeit_168" },                       // Werkstudent → Vollzeit le 03.11, sans Verlauf
  { id: "m2", name: "MA-2", vertrag: "teilzeit_80" },                         // journal incohérent
  { id: "m3", name: "MA-3", vertrag: "vollzeit_168", vertragVerlauf: [{ bis: "2026-10-14", vertrag: "werkstudent_80" }] } ] };

describe("vertragVerlauf · reconstruction depuis le journal", () => {
  const J = [ev("MA-1", "2026-11-03T09:00:00Z", "werkstudent_80", "vollzeit_168"), ev("MA-2", "2026-10-10T09:00:00Z", "werkstudent_80", "vollzeit_168"),
    ev("MA-3", "2026-10-15T09:00:00Z", "werkstudent_80", "vollzeit_168")];
  it("MA-1 : Werkstudent jusqu'au 02.11 ; octobre se rejoue en Werkstudent, novembre en Vollzeit", () => {
    const { plan } = vertragVerlaufAusJournal(SD, J);
    const p = plan.find((x) => x.maId === "m1");
    expect(p.nachher).toEqual([{ bis: "2026-11-02", vertrag: "werkstudent_80" }]);
    const ma = vertragVerlaufAnwenden(SD, plan).mitarbeiter[0];
    expect(vertragAm(ma, "2026-10-20")).toBe("werkstudent_80");
    expect(vertragAm(ma, "2026-11-03")).toBe("vollzeit_168");
  });
  it("MA-2 : la chaîne finit sur Vollzeit, la fiche porte Teilzeit → conflit, rien n'est écrit", () => {
    const { plan, konflikte } = vertragVerlaufAusJournal(SD, J);
    expect(plan.some((x) => x.maId === "m2")).toBe(false);
    expect(konflikte.find((k) => k.maId === "m2").grund).toMatch(/endet auf/);
  });
  it("MA-3 : le Verlauf existant fait foi, rien à ajouter", () => {
    expect(vertragVerlaufAusJournal(SD, J).plan.some((x) => x.maId === "m3")).toBe(false);
  });
  it("deux changements : Werkstudent → Teilzeit (01.09) → Vollzeit (03.11), dans le désordre du journal", () => {
    const sd = { mitarbeiter: [{ id: "m1", name: "MA-1", vertrag: "vollzeit_168" }] };
    const { plan } = vertragVerlaufAusJournal(sd, [ev("MA-1", "2026-11-03T09:00:00Z", "teilzeit_80", "vollzeit_168"), ev("MA-1", "2026-09-01T09:00:00Z", "werkstudent_80", "teilzeit_80")]);
    expect(plan[0].nachher).toEqual([{ bis: "2026-08-31", vertrag: "werkstudent_80" }, { bis: "2026-11-02", vertrag: "teilzeit_80" }]);
  });
  it("vorher qui ne suit pas la chaîne → conflit", () => {
    const sd = { mitarbeiter: [{ id: "m1", name: "MA-1", vertrag: "vollzeit_168" }] };
    const { konflikte } = vertragVerlaufAusJournal(sd, [ev("MA-1", "2026-09-01T09:00:00Z", "werkstudent_80", "teilzeit_80"), ev("MA-1", "2026-11-03T09:00:00Z", "geringfuegig_36", "vollzeit_168")]);
    expect(konflikte[0].grund).toMatch(/vorher/);
  });
});

describe("vertragVerlaufNachtragen · par défaut, il calcule et n'écrit rien", () => {
  it("anwenden absent : plan rendu, aucune écriture", async () => {
    const { vertragVerlaufNachtragen } = await import("../../vertragVerlaufNachtrag.js");
    let ecrit = 0;
    const r = await vertragVerlaufNachtragen({ akteur: { drole: "lohn" }, lesen: async () => SD, schreiben: async () => { ecrit++; return true; },
      ereignisse: [ev("MA-1", "2026-11-03T09:00:00Z", "werkstudent_80", "vollzeit_168")] });
    expect(r.geschrieben).toBe(false);
    expect(r.plan).toHaveLength(1);
    expect(ecrit).toBe(0);
  });
});
