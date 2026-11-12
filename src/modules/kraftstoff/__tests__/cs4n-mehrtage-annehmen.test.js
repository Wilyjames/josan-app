// cs4n (09.11.2026, le propriétaire) — le Manager n'accorde qu'une partie (jours ou
// trajets) ; le montant suit ; le MA apprend pour quels jours. Par la vraie
// porte `annehmen` (MEM/DEMO). Décisions nommées :
//   · annehmen ÉCRIT TOUJOURS fahrtenFreigegeben pour une Anfrage multi-jours
//     (défaut = tout ce qui est demandé) — une liste posée au dépôt est écrasée ;
//   · accorder un jour non demandé, plus de trajets, ou rien → refusé ;
//   · le doublon se juge sur les jours ACCORDÉS ;
//   · une Anfrage ancienne : rien ne change (aucun champ neuf écrit).
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
const gesendet = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { sende: async (n) => { gesendet.push(n); return n; },
    sendeAlle: async (l) => { gesendet.push(...l); return l; } },
}));
const { kraftstoffRepository: K } = await import("../repository.js");
const anMa = () => gesendet.filter((n) => n.an === "ma:ma-7" && n.typ === "kraftstoff_anfrage_angenommen").map((n) => n.text).join(" | ");

const MA = { maId: "ma-7", name: "MA-7" };
const sid = (d) => `09.11-15.11.26_2_${d}_0`;
const FAHRTEN = [{ schichtId: sid(0), datumIso: "2026-11-09", wege: 1 }, { schichtId: sid(1), datumIso: "2026-11-10", wege: 2 }];
const MGR = { notiz: "geprüft", bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); gesendet.length = 0;
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
const ein = (extra = {}) => K.einreichen({ ...MA, zielAdresse: "Speyer Hbf", schichtId: sid(0), betragVorschlag: 13.5, ...extra });
const lies = async (id) => (await K.uebersicht(MA.maId)).anfragen.find((x) => x.id === id);

describe("cs4n · annehmen", () => {
  it("accord partiel : jours et trajets écrits, montant du Manager", async () => {
    const a = await ein({ fahrten: FAHRTEN, betragJeFahrt: 4.5 });
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 4.5, fahrtenFreigegeben: [{ schichtId: sid(1), wege: 1 }], ...MGR });
    const z = await lies(a.id);
    expect(z.status).toBe("angenommen");
    expect(z.fahrtenFreigegeben).toEqual([{ schichtId: sid(1), wege: 1 }]);
    expect(z.betragFreigegeben).toBe(4.5);
  });
  it("sans liste : tout ce qui est demandé est accordé, et ÉCRIT (une liste du dépôt est écrasée)", async () => {
    const a = await ein({ fahrten: FAHRTEN });
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 13.5, ...MGR });
    expect((await lies(a.id)).fahrtenFreigegeben).toEqual([{ schichtId: sid(0), wege: 1 }, { schichtId: sid(1), wege: 2 }]);
  });
  it("refuse un jour non demandé, trop de trajets, ou rien", async () => {
    const a = await ein({ fahrten: FAHRTEN });
    await expect(K.annehmen({ anfrageId: a.id, betragFreigegeben: 1, fahrtenFreigegeben: [{ schichtId: sid(2), wege: 1 }], ...MGR })).rejects.toThrow(/nicht zu dieser Anfrage/);
    await expect(K.annehmen({ anfrageId: a.id, betragFreigegeben: 1, fahrtenFreigegeben: [{ schichtId: sid(1), wege: 3 }], ...MGR })).rejects.toThrow(/Mehr Fahrten/);
    await expect(K.annehmen({ anfrageId: a.id, betragFreigegeben: 1, fahrtenFreigegeben: [], ...MGR })).rejects.toThrow(/sonst bitte ablehnen/);
    expect((await lies(a.id)).status).toBe("eingereicht");
  });
  it("le doublon se juge sur les jours accordés : Di déjà payé → doppelGrund exigé", async () => {
    const vorher = await ein({ schichtId: sid(1), clientRequestId: "v" });
    await K.annehmen({ anfrageId: vorher.id, betragFreigegeben: 3, ...MGR });
    const a = await ein({ fahrten: FAHRTEN, clientRequestId: "n" });
    await expect(K.annehmen({ anfrageId: a.id, betragFreigegeben: 9, ...MGR })).rejects.toThrow();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 9, doppelGrund: "zweite Fahrt am Di", ...MGR });
    expect((await lies(a.id)).status).toBe("angenommen");
  });
  it("le MA apprend pour quels jours", async () => {
    const a = await ein({ fahrten: FAHRTEN });
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 4.5, fahrtenFreigegeben: [{ schichtId: sid(0), wege: 1 }], ...MGR });
    expect(anMa()).toMatch(/Freigegeben für: Mo 09\.11\. · 1 Fahrt\./);
  });
  it("Anfrage ancienne : aucun champ neuf", async () => {
    const a = await ein();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 5, ...MGR });
    const z = await lies(a.id);
    expect(z.fahrtenFreigegeben).toBeUndefined();
    expect(anMa()).toMatch(/Kraftstoff|Gesendet/);
    expect(anMa()).not.toMatch(/Freigegeben für:/);
  });
});
