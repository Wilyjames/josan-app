// c-lohn1 (11.11.2026) — fait relevé par c-lohn2 : `nachweisQuellenLesen` rendait une lecture
// TOMBÉE (sans miroir) exactement comme une source « lue et vide ». Désormais `unlesbar` la nomme.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sitzungWiederDa } from "../../../lib/sitzung-tot.js";
import { leseFehlerListe, leseFehlerFrei } from "../../../lib/leseFehler.js";
import { nachweisQuellenLesen } from "../nachweisQuellen.js";

const echterWindow = globalThis.window;
const echterSpeicher = globalThis.localStorage;
const teamModus = (get) => { globalThis.window = { ...(echterWindow || {}), storage: { get, set: async () => {} } }; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  const laden = {};
  globalThis.localStorage = { getItem: (k) => (k in laden ? laden[k] : null), setItem: (k, v) => { laden[k] = String(v); }, removeItem: (k) => { delete laden[k]; } };
  setDemo(false); sitzungWiederDa();
  for (const f of leseFehlerListe()) leseFehlerFrei(f.key);
});
afterEach(() => {
  if (echterWindow === undefined) delete globalThis.window; else globalThis.window = echterWindow;
  if (echterSpeicher === undefined) delete globalThis.localStorage; else globalThis.localStorage = echterSpeicher;
  setDemo(true); sitzungWiederDa();
  for (const f of leseFehlerListe()) leseFehlerFrei(f.key);
});

describe("nachweisQuellenLesen — une source tombée n'est pas une source vide", () => {
  it("coupure sans miroir : les Anträge sont NOMMÉES illisibles, la forme reste la même", async () => {
    teamModus(async () => { throw new TypeError("Failed to fetch"); });
    const q = await nachweisQuellenLesen();
    expect(Array.isArray(q.antraege)).toBe(true);
    expect(q.unlesbar).toContain("state:antraege");
    expect(q.unlesbar).toContain("state:buero");
  });
  it("tout se lit : `unlesbar` est vide", async () => {
    teamModus(async () => null);
    const q = await nachweisQuellenLesen();
    expect(q.unlesbar).toEqual([]);
  });
});
