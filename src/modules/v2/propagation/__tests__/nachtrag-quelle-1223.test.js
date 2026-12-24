// G 16 / B4.2 (K11, 23.12.2026), clé fix:nachtrag_quelle_1223 : « Auftrag geändert » lit state:nachtraege. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { geldAuftragLesen } from "../geldAuftrag.js";

afterEach(() => _readFromFuerBank(null));
const wert = [{ id: "n1", projektId: "p1", typ: "stunden", betrag: 777, status: "genehmigt", verlauf: [{ nach: "eingereicht", ts: "2026-12-01T08:00:00Z" }, { nach: "genehmigt", ts: "2026-12-05T08:00:00Z", akteur: "Lili" }] },
  { id: "n2", projektId: "p1", typ: "stunden", status: "eingereicht", verlauf: [{ nach: "eingereicht", ts: "2026-12-06T08:00:00Z" }] }, { id: "n3", projektId: "p2", typ: "stunden", status: "storniert", verlauf: [{ nach: "genehmigt", ts: "2026-12-01T08:00:00Z" }, { nach: "storniert", ts: "2026-12-02T08:00:00Z" }] }];
const client = (antwort) => { const gelesen = []; return { gelesen, from: (t) => { gelesen.push(t); return { select: () => Object.assign(Promise.resolve({ data: [], error: null }), { eq: () => ({ maybeSingle: async () => antwort }) }) }; } }; };
const lesen = async (c, an) => { _readFromFuerBank({ "concept:v2_events_factures_1219": "an", ...(an ? { "fix:nachtrag_quelle_1223": "an" } : {}) }); return geldAuftragLesen(c, { profil: "einsatzleiter" }); };

describe("Auftrag geändert", () => {
  it("clé absente : la même source, jamais les deux tables vides (P1, 24.12)", async () => { const c = client({ data: { value: wert }, error: null }), r = await lesen(c, false); expect(r.ereignisse).toHaveLength(1); expect(c.gelesen).toEqual(["app_state"]); });
  it("clé « an » : le Nachtrag accordé compte ; storniert et en attente non ; ni montant ni nom", async () => {
    for (const value of [wert, JSON.stringify(wert)]) { const c = client({ data: { value }, error: null }), r = await lesen(c, true); expect(c.gelesen).toEqual(["app_state"]); expect(r.ereignisse).toHaveLength(1); expect(r.ereignisse[0].text).toBe("Auftrag geändert: 1 genehmigter Nachtrag"); expect(JSON.stringify(r)).not.toMatch(/777|Lili/); }
  });
  it("pas lu : dit, jamais 0", async () => { const r = await lesen(client({ data: null, error: { message: "x" } }), true); expect(r.nichtGelesen).toEqual(["state:nachtraege: nicht gelesen"]); });
});
