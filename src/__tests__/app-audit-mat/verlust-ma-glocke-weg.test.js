// ============================================================
//  APP-AUDIT MAT (28.11.2026) — la cloche « Verlust gemeldet (MA) » tombe quand le bureau a tranché.
//  verlustMaMelden sonne `mat-verlust-ma:<id>` à dispo:material (priorité « wichtig ») ;
//  verlustMaEntscheiden répondait au MA (cloche ma:<id>, clé material:verlust_entscheid_glocke_1121,
//  « an » en prod) mais laissait la tâche du bureau ouverte chez tous les gestionnaires, pour toujours.
//  Même règle que « Material-Rückgabe prüfen » (rgPruefungGlockeWeg, clé 1121) : la décision la retire.
//  Clé AUS : rien n'est retiré, comme hier. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { materialRepository } from "../../modules/material/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { VERLUST_ENTSCHEID_GLOCKE } from "../../modules/material/verlustNachtraeglich.js";

const ruhe = () => new Promise((r) => { setTimeout(r, 5); });
let weg;
const start = async (schalter) => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo(); _readFromFuerBank(schalter);
  weg = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => n);
  vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (id) => { weg.push(id); return true; });
  setVerlaufAkteur({ name: "Lager Probe", rolle: "Material", drole: "material" });
  const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Probe-Gitter", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0 });
  setVerlaufAkteur({ name: "Mitarbeiter Probe", rolle: "Mitarbeiter", drole: "mitarbeiter" });
  const m = await materialRepository.verlustMaMelden({ artikelId: art.id, baustelle: "Probe-Bs", menge: 1, grund: "nicht mehr da", wer: "Mitarbeiter Probe", maId: "ma-probe" });
  setVerlaufAkteur({ name: "Lager Probe", rolle: "Material", drole: "material" });
  return m;
};
afterEach(() => { vi.restoreAllMocks(); });

describe("APP-AUDIT MAT · la tâche du bureau tombe avec la décision", () => {
  it.each(["abgelehnt", "uebernommen"])("clé an : « %s » retire mat-verlust-ma:<id>", async (entscheid) => {
    const m = await start({ [VERLUST_ENTSCHEID_GLOCKE]: "an" });
    await materialRepository.verlustMaEntscheiden(m.id, { entscheid, grund: "Probe", wer: "Lager Probe", rolle: "material" });
    await ruhe();
    expect(weg).toContain("mat-verlust-ma:" + m.id);
  });
  it("clé AUS : rien n'est retiré (comme hier)", async () => {
    const m = await start({});
    await materialRepository.verlustMaEntscheiden(m.id, { entscheid: "abgelehnt", grund: "Probe", wer: "Lager Probe", rolle: "material" });
    await ruhe();
    expect(weg).toEqual([]);
  });
});
