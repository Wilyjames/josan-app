// ============================================================
//  AUDIT gros-1 (08.12) n°1 — la porte des Kfz-Kosten ne garde `ereignisId` que
//  s'il désigne un Ereignis du MÊME véhicule (clé fuhrpark:audit_fix_1208).
//  Magasin en mémoire (DEMO), porte réelle. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));

import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { heuteIso } from "../../lib/dates.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { AUDIT_FIX_1208_SCHALTER } from "../../modules/fuhrpark/auditFix1208.js";

const TAG = heuteIso();
const A = { id: "fz-a", kennzeichen: "XX-A 1", typ: "auto", status: "verfuegbar" };
const B = { id: "fz-b", kennzeichen: "XX-B 2", typ: "auto", status: "verfuegbar" };
const EA = { id: "ev-a", fahrzeugId: "fz-a", kennzeichen: "XX-A 1", typ: "panne", datum: TAG, beschreibung: "Panne A", kosten: 300 };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(false);
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Büro", rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, { fahrzeuge: [A, B], zuordnungen: [], protokolle: [], ereignisse: [EA], kfzKosten: [], versicherungen: [], einstellungen: {} });
});

const zeile = async (id) => ((await sGet(FUHRPARK_KEY, null)).kfzKosten || []).find((x) => x.id === id);
const kosten = (id, fahrzeugId) => fuhrparkRepository.kfzKostenSpeichern({ id, art: "reparatur", fahrzeugId, bezeichnung: "Reparatur", betrag: 300, datum: TAG, ereignisId: "ev-a" });

describe("gros-1 n°1 · Kfz-Kosten → Ereignis d'un autre véhicule", () => {
  it("clé AN : le coût de B ne garde pas l'Ereignis de A", async () => {
    karte[AUDIT_FIX_1208_SCHALTER] = "an";
    await kosten("kk-b", "fz-b");
    expect((await zeile("kk-b")).ereignisId).toBeNull();
  });
  it("clé AN : le coût de A garde son propre Ereignis ; un id inconnu tombe", async () => {
    karte[AUDIT_FIX_1208_SCHALTER] = "an";
    await kosten("kk-a", "fz-a");
    expect((await zeile("kk-a")).ereignisId).toBe("ev-a");
    await fuhrparkRepository.kfzKostenSpeichern({ id: "kk-x", art: "reparatur", fahrzeugId: "fz-a", betrag: 10, datum: TAG, ereignisId: "ev-gibtsnicht" });
    expect((await zeile("kk-x")).ereignisId).toBeNull();
  });
  it("clé AN : une ligne déjà reliée à tort, déplacée sur B puis reposée, perd le lien", async () => {
    await kosten("kk-1", "fz-a");
    karte[AUDIT_FIX_1208_SCHALTER] = "an";
    await kosten("kk-1", "fz-b");
    expect(await zeile("kk-1")).toMatchObject({ fahrzeugId: "fz-b", ereignisId: null });
  });
  it("clé AUS : l'écran d'hier (le lien passe tel quel)", async () => {
    await kosten("kk-b", "fz-b");
    expect((await zeile("kk-b")).ereignisId).toBe("ev-a");
  });
});
