// M1.c-projekte (11.11.2026) — P038-3 (routeur M1.r16a, parcours 038, MAJEUR).
//  Le réseau tombe pendant « 👁 Inhalt anzeigen » : bouton « … » et PDF/Senden grisés > 90 s, aucun message.
//  Attendu : refus clair dès que le navigateur annonce « offline », sinon après la borne ; les boutons
//  reviennent (l'écran passe par `mitNetzWache`, son `catch` dit le motif, `setBusy("")` suit).
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { mitNetzWache, NETZ_WEG_TEXT, NETZ_LANGSAM_TEXT, NETZ_WACHE_MAX_MS } from "../netzWache.js";

const ECRAN = readFileSync(new URL("../components/DokumentationBereich.jsx", import.meta.url), "utf8");
const nie = () => new Promise(() => {});
const ziel = () => { const t = new EventTarget(); return t; };

describe("P038-3 · la lecture de l'aperçu ne pend plus sans un mot", () => {
  it("le navigateur annonce « offline » pendant la lecture → refus tout de suite, en toutes lettres", async () => {
    const z = ziel(); const p = mitNetzWache(nie, { ziel: z });
    z.dispatchEvent(new Event("offline"));
    await expect(p).rejects.toThrow(NETZ_WEG_TEXT);
  });
  it("rien ne revient → refus après la borne (30 s), pas 90", async () => {
    vi.useFakeTimers();
    try {
      const p = mitNetzWache(nie, { ziel: ziel() }); const gefangen = p.catch((e) => e);
      await vi.advanceTimersByTimeAsync(NETZ_WACHE_MAX_MS - 1); let fertig = false; gefangen.then(() => { fertig = true; }); await Promise.resolve(); expect(fertig).toBe(false);
      await vi.advanceTimersByTimeAsync(2);
      expect((await gefangen).message).toBe(NETZ_LANGSAM_TEXT);
    } finally { vi.useRealTimers(); }
  });
  it("témoin : une lecture lente mais vivante (8 s) rend sa pièce", async () => {
    vi.useFakeTimers();
    try {
      const p = mitNetzWache(() => new Promise((ja) => setTimeout(() => ja({ dok: 1 }), 8000)), { ziel: ziel() });
      await vi.advanceTimersByTimeAsync(8000);
      await expect(p).resolves.toEqual({ dok: 1 });
    } finally { vi.useRealTimers(); }
  });
  it("témoin : le refus du dépôt passe tel quel, et « offline » après la fin ne fait plus rien", async () => {
    const z = ziel();
    await expect(mitNetzWache(async () => { throw new Error("Für die Mitarbeiter-Chronik fehlt der Name"); }, { ziel: z })).rejects.toThrow(/fehlt der Name/);
    const r = await mitNetzWache(async () => 7, { ziel: z }); z.dispatchEvent(new Event("offline")); expect(r).toBe(7);
  });
  it("l'écran lit l'aperçu sous cette garde", () => {
    expect(ECRAN).toMatch(/await mitNetzWache\(\(\) => dokumentationRepository\.zusammenstellen\(gemeinsam\(\)\)\)/);
    expect(ECRAN).not.toMatch(/const r = await dokumentationRepository\.zusammenstellen\(gemeinsam\(\)\);/);
  });
});
