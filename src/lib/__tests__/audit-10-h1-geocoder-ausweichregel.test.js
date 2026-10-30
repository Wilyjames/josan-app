// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 10-H1 — DIE GEOCODER-AUSWEICHREGEL.
//
//  Gemessen (docs/AUDIT-BUSINESS-2026-10-30/10-kraftstoff.md, H1) : online
//  blockierte die Tankanfrage jede Adresse, die der öffentliche Dienst nicht
//  bestätigte — auch wenn er nur gedrosselt (429) oder ausgefallen war. Der MA
//  um 5 Uhr kam mit richtiger Adresse nicht weiter ; offline (Flugmodus) ging
//  dieselbe Anfrage durch.
//
//  Die Regel jetzt (EINE, `adresseBlockiert`) : blockiert wird nur, wenn die
//  Adresse leer ist oder der Dienst GEANTWORTET hat, dass er sie nicht kennt
//  (`grund === null`). Ist er nicht erreichbar (`grund` gesetzt), geht es wie
//  offline weiter : « konnte gerade nicht geprüft werden — Berechnung folgt ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { adressePruefen, adresseBlockiert, GEO } from "../geo.js";

const echterFetch = globalThis.fetch;
const antwort = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(GEO)) delete GEO[k];
});
afterEach(() => { globalThis.fetch = echterFetch; vi.restoreAllMocks(); });

describe("10-H1 · ein stummer Dienst blockiert nicht", () => {
  it("429 : nicht blockiert", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    const r = await adressePruefen("Bahnhofstr. 5, 67346 Speyer");
    expect(r.status).toBe("unbekannt");
    expect(adresseBlockiert(r)).toBe(false);
  });
  it("Netz weg (fetch wirft) : nicht blockiert", async () => {
    globalThis.fetch = vi.fn(async () => { throw new TypeError("Failed to fetch"); });
    expect(adresseBlockiert(await adressePruefen("Hauptstr. 1, 68159 Mannheim"))).toBe(false);
  });
  it("der Dienst antwortet « kenne ich nicht » : blockiert", () => {
    expect(adresseBlockiert({ status: "unbekannt", grund: null })).toBe(true);
  });
  it("leer : blockiert ; geprüft : frei", () => {
    expect(adresseBlockiert({ status: "leer", grund: null })).toBe(true);
    expect(adresseBlockiert({ status: "geprueft", grund: null })).toBe(false);
  });
});
