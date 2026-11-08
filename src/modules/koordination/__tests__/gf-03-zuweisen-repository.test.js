// B.kosten (07.11.2026) — GF-03, côté MAGASIN : une Aufgabe « zugewiesen » ne naît pas d'un profil qui
// propose (Wortlaut 287 : le Qualitätsmanager n'ordonne pas). Le prédicat est le même que celui de l'écran.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository as K } from "../repository.js";
import { darfAufgabeZuweisen } from "../logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => setVerlaufAkteur(null));
const aufgabe = (x) => ({ besitzerRolle: "lohn", titel: "Prüfen (erfunden)", prioritaet: "wichtig", quelle: "zugewiesen", ...x });

describe("GF-03 — todoSpeichern refuse l'ordre du qm", () => {
  it("le prédicat : qm propose, chefin / master / teamleiter assignent", () => {
    expect(darfAufgabeZuweisen("qm")).toBe(false);
    for (const r of ["chefin", "master", "teamleiter"]) expect(darfAufgabeZuweisen(r)).toBe(true);
  });
  it("session qm : l'ordre est refusé quels que soient les champs fournis, rien n'est écrit", async () => {
    setVerlaufAkteur({ drole: "qm", name: "Quentin (erfunden)" });
    await expect(K.todoSpeichern(aufgabe({ zugewiesenVon: "qm" }))).rejects.toThrow(/Qualitätsmanager/);
    await expect(K.todoSpeichern(aufgabe({ zugewiesenVon: "Anna (erfunden)", rolle: "chefin" }))).rejects.toThrow(/Qualitätsmanager/);
    await expect(K.todoSpeichern(aufgabe({}))).rejects.toThrow(/Qualitätsmanager/);
    setVerlaufAkteur(null);
    expect(((await K.uebersicht()).todos || []).filter((t) => t.quelle === "zugewiesen")).toEqual([]);
  });
  it("session chefin assigne ; session qm garde sa tâche selbst et reprend un fait de SA file", async () => {
    setVerlaufAkteur({ drole: "chefin", name: "Chefin (erfunden)" });
    await K.todoSpeichern(aufgabe({ zugewiesenVon: "qm" }));
    setVerlaufAkteur({ drole: "qm", name: "" });
    await K.todoSpeichern({ besitzerRolle: "qm", titel: "Notiz (erfunden)", prioritaet: "info", quelle: "selbst" });
    await K.todoSpeichern({ besitzerRolle: "qm", titel: "Fait (erfunden)", prioritaet: "info", quelle: "zugewiesen", zugewiesenVon: "qm" });
    setVerlaufAkteur(null);
    const t = (await K.uebersicht()).todos || [];
    expect(t.filter((x) => x.quelle === "zugewiesen").length).toBe(2);
    expect(t.filter((x) => x.quelle === "selbst").length).toBe(1);
  });
  it("session qm : corrige le titre d'une tâche donnée par la chefin sans changer le besitzerRolle → passe", async () => {
    setVerlaufAkteur({ drole: "chefin", name: "Chefin (erfunden)" });
    const t = await K.todoSpeichern(aufgabe({ zugewiesenVon: "chefin" }));
    setVerlaufAkteur({ drole: "qm", name: "" });
    await K.todoSpeichern({ ...t, titel: "Prüfen korrigiert 2 (erfunden)" });
    setVerlaufAkteur(null);
    const x = ((await K.uebersicht()).todos || []).find((y) => y.id === t.id);
    expect(x.besitzerRolle).toBe("lohn");
    expect(x.titel).toBe("Prüfen korrigiert 2 (erfunden)");
  });
  it("session qm : une tâche selbst de lohn qu'elle fait DEVENIR zugewiesen (même besitzerRolle) → refusé", async () => {
    setVerlaufAkteur({ drole: "lohn", name: "" });
    const t = await K.todoSpeichern({ besitzerRolle: "lohn", titel: "Eigene (erfunden)", prioritaet: "info", quelle: "selbst" });
    setVerlaufAkteur({ drole: "qm", name: "" });
    await expect(K.todoSpeichern({ ...t, quelle: "zugewiesen", zugewiesenVon: "qm" })).rejects.toThrow(/Qualitätsmanager/);
    setVerlaufAkteur(null);
    expect(((await K.uebersicht()).todos || []).find((y) => y.id === t.id).quelle).toBe("selbst");
  });
});
