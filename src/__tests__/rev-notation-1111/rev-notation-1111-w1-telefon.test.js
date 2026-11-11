// ============================================================
//  REVUE 33 · notation (11.11.2026) — W1, côté téléphone.
//  Interrupteur read_from["notation:vorschlag_null_weglassen"] = "an" : le
//  serveur n'a pas gardé la proposition à 0 point (migration 20261111331100).
//  Le téléphone ne doit alors ni tracer « notenvorschlag_erstellt » ni
//  sonner « Notenpunkt vorgeschlagen » pour une proposition qui n'existe pas.
//  Interrupteur AUS (standard) : rien ne change, aucune relecture.
//  Le « serveur » est joué ici : une écriture du magasin qui écarte les
//  propositions neuves marquées par le banc.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const meldungen = new Map();
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async sendeAlle(l) { for (const m of l || []) meldungen.set(m.id, m); return l; },
    async zurueckziehen(id) { meldungen.delete(id); },
  },
}));
const WELT = { an: false, serverVerwirft: false, lesungen: 0 };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (d) => (d === "notation:vorschlag_null_weglassen" ? WELT.an : false) }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    sGet: async (k, d) => { if (k === "state:notation") WELT.lesungen++; return echt.sGet(k, d); },
    sSet: async (k, v) => {
      if (k === "state:notation" && WELT.serverVerwirft && v && Array.isArray(v.notenVorschlaege)) {
        const alt = ((await echt.sGet(k, null)) || {}).notenVorschlaege || [];
        v = { ...v, notenVorschlaege: v.notenVorschlaege.filter((x) => alt.some((a) => a.id === x.id)) };
      }
      return echt.sSet(k, v);
    } };
});

import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, EVENTLOG_KEY } from "../../lib/verlauf.js";
import { notationRepository, NOTATION_KEY } from "../../modules/notation/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  meldungen.clear();
  setDemo(true);
  Object.assign(WELT, { an: false, serverVerwirft: false, lesungen: 0 });
  setVerlaufAkteur({ name: "MA Eins", rolle: "mitarbeiter", drole: "mitarbeiter" });
});
const spuren = async () => ((await sGet(EVENTLOG_KEY, [])) || []).filter((x) => x && x.aktion === "notenvorschlag_erstellt");
const checkin = (extra) => notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m01", minutenVerspaetung: 3,
  refId: "ci-1", baustelle: "Gleis 4", am: "2026-11-07T07:03:00.000Z", ...extra });

describe("REV33 · W1 — le téléphone et la proposition que le serveur n'a pas gardée", () => {
  it("interrupteur « an », le serveur écarte : ni proposition rendue, ni trace, ni cloche", async () => {
    WELT.an = true; WELT.serverVerwirft = true;
    const r = await checkin();
    expect(r).toBeNull();
    expect(((await sGet(NOTATION_KEY, null)) || {}).notenVorschlaege || []).toEqual([]);
    await new Promise((r) => setTimeout(r, 50));   // la trace s'écrit en différé (ohneWarten)
    expect(await spuren()).toHaveLength(0);
    expect([...meldungen.keys()]).toEqual([]);
  });
  it("interrupteur « an », le serveur garde (vrai retard) : proposition, trace et cloche comme avant", async () => {
    WELT.an = true;
    const r = await checkin({ minutenVerspaetung: 40 });
    expect(r && r.status).toBe("vorgeschlagen");
    await vi.waitFor(async () => expect(await spuren()).toHaveLength(1));
    expect([...meldungen.keys()]).toEqual(["notenvorschlag:" + r.id]);
  });
  it("interrupteur AUS (standard) : rien ne change — proposition, trace, cloche, et aucune relecture de plus", async () => {
    const r = await checkin();
    expect(r && r.status).toBe("vorgeschlagen");
    await vi.waitFor(async () => expect(await spuren()).toHaveLength(1));
    expect([...meldungen.keys()]).toEqual(["notenvorschlag:" + r.id]);
    expect(WELT.lesungen, "une seule lecture du magasin des notes, celle d'avant").toBe(1);
  });
});
