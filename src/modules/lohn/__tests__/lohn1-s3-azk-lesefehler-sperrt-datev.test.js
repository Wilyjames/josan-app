// S3 (c-lohn1, 11.11.2026) — « Ladefehler → DATEV gesperrt » était inatteignable : `sGet` ne lève
// jamais. Sous `lohn:azk_lesefehler_sperre` (AUS par défaut), une source TOMBÉE fait échouer la lecture.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sitzungWiederDa } from "../../../lib/sitzung-tot.js";
import { leseFehlerListe, leseFehlerFrei } from "../../../lib/leseFehler.js";

const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
const { azkAuszahlungKetteLesen, azkEinstellungenLesen, AZK_LESEFEHLER_SPERRE_SCHALTER } = await import("../useAzkAuszahlung.js");
const { azkDatevSperre } = await import("../azkAuszahlungRegel.js");

const echterWindow = globalThis.window;
const echterSpeicher = globalThis.localStorage;
const teamModus = (get) => { globalThis.window = { ...(echterWindow || {}), storage: { get, set: async () => {} } }; };
const sauber = () => { for (const f of leseFehlerListe()) leseFehlerFrei(f.key); };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  const laden = {};
  globalThis.localStorage = { getItem: (k) => (k in laden ? laden[k] : null), setItem: (k, v) => { laden[k] = String(v); }, removeItem: (k) => { delete laden[k]; } };
  setDemo(false); sitzungWiederDa(); sauber(); schalter.an = {};
});
afterEach(() => {
  if (echterWindow === undefined) delete globalThis.window; else globalThis.window = echterWindow;
  if (echterSpeicher === undefined) delete globalThis.localStorage; else globalThis.localStorage = echterSpeicher;
  setDemo(true); sitzungWiederDa(); sauber();
});

describe("S3 · une source AZK tombée bloque le DATEV", () => {
  it("interrupteur AN : la lecture échoue → azkDatevSperre dit « fehler »", async () => {
    schalter.an[AZK_LESEFEHLER_SPERRE_SCHALTER] = true;
    teamModus(async () => { throw new TypeError("Failed to fetch"); });
    let err = null;
    try { await azkAuszahlungKetteLesen(); } catch (e) { err = e; }
    expect(err).toBeTruthy();
    await expect(azkEinstellungenLesen()).rejects.toThrow(/nicht lesbar/);
    expect(azkDatevSperre(true, [{ isError: true, error: err }])).toMatchObject({ art: "fehler" });
  });
  it("interrupteur AN, tout se lit : rien ne bloque", async () => {
    schalter.an[AZK_LESEFEHLER_SPERRE_SCHALTER] = true;
    teamModus(async () => null);
    await expect(azkAuszahlungKetteLesen()).resolves.toEqual({ merk: {}, azkKorrekturen: [] });
  });
  it("interrupteur AUS : comme avant (repli rendu, aucune erreur)", async () => {
    teamModus(async () => { throw new TypeError("Failed to fetch"); });
    await expect(azkAuszahlungKetteLesen()).resolves.toEqual({ merk: {}, azkKorrekturen: [] });
  });
});
