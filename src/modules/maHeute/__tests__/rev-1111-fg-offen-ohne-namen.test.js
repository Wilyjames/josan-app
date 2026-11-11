// ============================================================
//  11.11.2026 · revue maHeute (rev-maheute 2).
//  fgOffen (la ligne « Fahrgemeinschaft: Ich komme? » de Heute) : sans nom connu (name ""),
//  un Mitfahrer SANS nom était pris pour « moi » ("" === "") — la ligne demandait de confirmer
//  la voiture d'un autre. fgDerSchicht avait déjà la garde `name &&` ; fgOffen l'a maintenant.
// ============================================================
import { describe, it, expect } from "vitest";
import { fgOffen } from "../logic.js";

const fremd = { id: "f9", status: "Bestätigt", datum: "2026-11-12", fahrer: { maId: "ma-7", name: "Max Probe" }, mitfahrer: [{ maId: "ma-8" }] };
const meine = { id: "f1", status: "Bestätigt", datum: "2026-11-12", fahrer: { maId: "ma-7", name: "Max Probe" }, mitfahrer: [{ maId: "ma-1", name: "Erika Muster" }] };

describe("rev-maheute 2 · un nom vide n'est personne", () => {
  it("maId connu, nom vide : la voiture d'un autre (Mitfahrer sans nom) n'est pas à moi", () => {
    expect(fgOffen([fremd, meine], { maId: "ma-1", name: "", heuteIso: "2026-11-11" }).map((f) => f.id)).toEqual(["f1"]);
  });
  it("ni maId ni nom : rien", () => {
    expect(fgOffen([fremd, meine], { maId: "", name: "", heuteIso: "2026-11-11" })).toEqual([]);
  });
  it("par le nom seul (ancienne donnée sans maId) : toujours trouvé, casse et espaces ignorés", () => {
    const alt = { ...meine, mitfahrer: [{ name: " erika muster " }] };
    expect(fgOffen([alt], { maId: "", name: "Erika Muster", heuteIso: "2026-11-11" }).map((f) => f.id)).toEqual(["f1"]);
  });
});
