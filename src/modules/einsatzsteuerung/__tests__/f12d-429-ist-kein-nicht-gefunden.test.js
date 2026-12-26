// ============================================================
//  FAUTE F12d (routée par A.l-f12, 11.11.2026) — strecke-holen.js.
//
//  Un 429, un 5xx ou une panne de Nominatim/Photon rendait `geocode(...)`
//  nul, et la case était notée « Startadresse nicht gefunden » : un inconnu
//  écrit comme un fait. `geocodeMitGrund` dit si une source a RÉPONDU
//  (`beantwortet`) ; sans réponse, c'est `{ fehler: "netz" }`, qui n'écrit
//  rien (BUGS-947 S128-6). Une source qui répond « rien » reste un fait :
//  « nicht gefunden ». Adresses inventées.
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";
import { _adresseEinmalVergessen } from "../../../lib/adresseEinmal1225.js";
import { holenMitQuelle } from "../strecke-holen.js";

const STRECKE = { von: "Teststrasse 1, 99999 Testort", nach: "Testweg 2, 99998 Testdorf" };
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _adresseEinmalVergessen(); });   // chaque essai = une page neuve
afterEach(() => { vi.unstubAllGlobals(); });

it("un 429 des sources n'est pas « Startadresse nicht gefunden »", async () => {
  vi.stubGlobal("fetch", async () => ({ status: 429, ok: false, json: async () => ({}) }));
  expect(await holenMitQuelle(STRECKE)).toEqual({ fehler: "netz" });
}, 30000);

it("un 503 des sources non plus", async () => {
  vi.stubGlobal("fetch", async () => ({ status: 503, ok: false, json: async () => ({}) }));
  expect(await holenMitQuelle(STRECKE)).toEqual({ fehler: "netz" });
}, 30000);

it("des sources qui RÉPONDENT « rien » disent bien « nicht gefunden »", async () => {
  vi.stubGlobal("fetch", async () => ({ status: 200, ok: true, json: async () => ([]) }));
  expect(await holenMitQuelle(STRECKE)).toEqual({ km: null, grund: "Startadresse nicht gefunden" });
}, 30000);

it("une adresse vide reste « nicht gefunden » (rien à demander, ce n'est pas une panne)", async () => {
  vi.stubGlobal("fetch", async () => { throw new Error("ne doit pas être appelé"); });
  expect(await holenMitQuelle({ von: "", nach: "x" })).toEqual({ km: null, grund: "Startadresse nicht gefunden" });
});
