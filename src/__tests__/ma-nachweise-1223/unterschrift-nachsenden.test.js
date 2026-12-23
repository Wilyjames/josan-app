// MA-2 · 23.12.2026 — ohne Netz unterschrieben, Netz zurück, der Mitarbeiter bleibt auf dem Dokument : die Unterschrift muss trotzdem hinaus.
import { it, expect, vi, beforeEach, afterEach } from "vitest"; import fs from "node:fs";
import { unterschriftNachsendenAnbinden, NACH_START } from "../../lib/dokument/unterschriftNachsenden.js";
beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
const bau = (offen) => { const z = { offen, netz: true, an: null, gesendet: 0 };
  z.los = unterschriftNachsendenAnbinden({ fenster: { addEventListener: (_, f) => { z.an = f; }, removeEventListener: () => { z.an = null; } },
    wartende: () => z.offen, online: () => z.netz, senden: async () => { z.gesendet++; if (z.klappt !== false) z.offen = 0; } }); return z; };
it("Netz zurück : gesendet, einmal, ohne dass « Heute » offen ist", async () => { const z = bau(0); await vi.advanceTimersByTimeAsync(60000); expect(z.gesendet).toBe(0);
  z.offen = 1; z.an(); await vi.advanceTimersByTimeAsync(90000); expect(z.gesendet).toBe(1); z.los(); });
it("App neu geöffnet : was noch wartet, geht nach dem Start hinaus", async () => { const z = bau(1); await vi.advanceTimersByTimeAsync(NACH_START[0] + 10); expect(z.gesendet).toBe(1); z.los(); });
it("der erste Versuch scheitert : es geht weiter ; ohne Netz wird nichts versucht", async () => { const z = bau(1); z.klappt = false; z.an(); await vi.advanceTimersByTimeAsync(90000); expect(z.gesendet).toBe(4);
  z.netz = false; z.an(); await vi.advanceTimersByTimeAsync(90000); expect(z.gesendet).toBe(4); z.los(); expect(z.an).toBe(null); });
it("die App bindet es beim Start an", () => { expect(fs.readFileSync("src/main.jsx", "utf8")).toMatch(/unterschriftNachsendenAnbinden\(\);/); });
