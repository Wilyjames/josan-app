// B.kosten (07.11.2026) — GF-03, côté MAGASIN : une Aufgabe « zugewiesen » ne naît pas d'un profil qui
// propose (Wortlaut 287 : le Qualitätsmanager n'ordonne pas). Le prédicat est le même que celui de l'écran.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository as K } from "../repository.js";
import { darfAufgabeZuweisen } from "../logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
const aufgabe = (x) => ({ besitzerRolle: "lohn", titel: "Prüfen (erfunden)", prioritaet: "wichtig", quelle: "zugewiesen", ...x });

describe("GF-03 — todoSpeichern refuse l'ordre du qm", () => {
  it("le prédicat : qm propose, chefin / master / teamleiter assignent", () => {
    expect(darfAufgabeZuweisen("qm")).toBe(false);
    for (const r of ["chefin", "master", "teamleiter"]) expect(darfAufgabeZuweisen(r)).toBe(true);
  });
  it("zugewiesenVon = qm (le Cockpit y met le profil) ou rolle = qm : refusé, rien n'est écrit", async () => {
    await expect(K.todoSpeichern(aufgabe({ zugewiesenVon: "qm" }))).rejects.toThrow(/Qualitätsmanager/);
    await expect(K.todoSpeichern(aufgabe({ zugewiesenVon: "Anna (erfunden)", rolle: "qm" }))).rejects.toThrow(/Qualitätsmanager/);
    expect(((await K.uebersicht()).todos || []).filter((t) => t.quelle === "zugewiesen")).toEqual([]);
  });
  it("la GF assigne toujours ; le qm garde sa propre tâche (quelle selbst)", async () => {
    await K.todoSpeichern(aufgabe({ zugewiesenVon: "chefin" }));
    await K.todoSpeichern({ besitzerRolle: "qm", titel: "Notiz (erfunden)", prioritaet: "info", quelle: "selbst", rolle: "qm" });
    const t = (await K.uebersicht()).todos || [];
    expect(t.filter((x) => x.quelle === "zugewiesen").length).toBe(1);
    expect(t.filter((x) => x.quelle === "selbst").length).toBe(1);
  });
});
