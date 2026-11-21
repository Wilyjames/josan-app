// ============================================================
//  n°155 (nuit 21.11.2026, M8.personal) — EINSATZ-FREIGABE REPRISE : L'ANCIENNE CLOCHE NE RESTE PAS.
//  Décider pose chez le Mitarbeiter `einsatzfreigabe-ma:<antragId>` (« Urlaub: du bist aus deinen Schichten
//  freigegeben » / abgelehnt, verwaltung/repository.js:2361). Reprendre la décision pose
//  `einsatzfreigabe-zurueck-<antragId>` (« Einsatz-Freigabe wird erneut geprüft ») — et laissait l'ancienne à
//  côté : le Mitarbeiter lisait « freigegeben » ET « wird erneut geprüft ». Inversement, la nouvelle décision
//  laissait les deux cloches de reprise (Mitarbeiter et Verwaltung). Sous la clé NEUVE
//  `verwaltung:einsatzfreigabe_glocke_1121` (AUS) : la reprise retire l'ancienne, la décision retire celles de la
//  reprise — en tâche de fond (le geste n'attend pas la porte des cloches).
//  Portes réelles, magasin en mémoire (DEMO), cloches relues par le vrai repository. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const SCHALTER = "verwaltung:einsatzfreigabe_glocke_1121";
const ANTRAG = "antr-n155";
const MA = { id: "ma-n155", name: "Probe Eins" };
const ENT = `einsatzfreigabe-ma:${ANTRAG}`, ZUR = `einsatzfreigabe-zurueck-${ANTRAG}`, ZUR_VW = `einsatzfreigabe-zurueck-vw-${ANTRAG}`;
const EL = { drole: "einsatzleiter", akteur: "Bank (Einsatzleitung)" };

const lebend = async () => (await notificationsRepository.meldungenVomTyp(["einsatz_freigabe_freigegeben", "einsatz_freigabe_abgelehnt", "einsatz_freigabe_neu_offen"]))
  .filter((n) => !n.zurueckgezogen_am && [ENT, ZUR, ZUR_VW].includes(n.id)).map((n) => n.id).sort();
async function anfordernUndEntscheiden(status = "freigegeben") {
  await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: ANTRAG, maId: MA.id, maName: MA.name, von: "2026-12-07", bis: "2026-12-08",
    schichten: [{ baustelle: "BS-Bank", datum: "2026-12-07", bestaetigt: true }] });
  await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: ANTRAG, status, grund: "passt", ...EL });
}
const zurueck = () => verwaltungRepository.einsatzFreigabeZurueckziehen({ antragId: ANTRAG, grund: "falsch entschieden", ...EL });
const warte = () => new Promise((r) => setTimeout(r, 30));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("n°155 · clé « an »", () => {
  beforeEach(() => _readFromFuerBank({ [SCHALTER]: "an" }));
  it("reprise : « wird erneut geprüft » REMPLACE l'ancienne cloche de décision chez le Mitarbeiter", async () => {
    await anfordernUndEntscheiden("freigegeben");
    expect(await lebend()).toEqual([ENT]);
    await zurueck(); await warte();
    expect(await lebend(), "seules les cloches de la reprise").toEqual([ZUR, ZUR_VW].sort());
  });
  it("nouvelle décision après la reprise : les cloches de reprise partent, la décision sonne à nouveau", async () => {
    await anfordernUndEntscheiden("freigegeben");
    await zurueck(); await warte();
    await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: ANTRAG, status: "abgelehnt", grund: "doch nicht", ...EL }); await warte();
    expect(await lebend()).toEqual([ENT]);
  });
  it("la reprise N'ATTEND PAS la porte des cloches (porte muette → la décision est reprise, la main rendue)", async () => {
    await anfordernUndEntscheiden("freigegeben");
    const tuer = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
    const r = await Promise.race([zurueck(), new Promise((ok) => setTimeout(() => ok("HAENGT"), 1500))]);
    expect(r).not.toBe("HAENGT");
    expect(r.status).toBe("offen");
    expect(tuer.mock.calls.map((c) => c[0])).toEqual([[ENT]]);
  });
  it("la porte des cloches LÈVE : la reprise réussit quand même", async () => {
    await anfordernUndEntscheiden("abgelehnt");
    vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockRejectedValue(new TypeError("Failed to fetch"));
    const r = await zurueck();
    expect(r.status).toBe("offen");
  });
  it("contre-cas : une reprise REFUSÉE (motif vide) ne retire rien", async () => {
    await anfordernUndEntscheiden("freigegeben");
    const tuer = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
    await expect(verwaltungRepository.einsatzFreigabeZurueckziehen({ antragId: ANTRAG, grund: "", ...EL })).rejects.toThrow(/Grund/);
    expect(tuer).not.toHaveBeenCalled();
    expect(await lebend()).toEqual([ENT]);
  });
});

describe("n°155 · TÉMOIN — clé ÉTEINTE : aujourd'hui (les deux cloches restent côte à côte)", () => {
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`clé ${name} → aucune cloche retirée, la porte n'est pas appelée`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [SCHALTER]: wert });
      const tuer = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
      await anfordernUndEntscheiden("freigegeben");
      await zurueck(); await warte();
      expect(await lebend()).toEqual([ENT, ZUR, ZUR_VW].sort());
      await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: ANTRAG, status: "freigegeben", grund: "doch", ...EL }); await warte();
      expect(tuer).not.toHaveBeenCalled();
    });
});
