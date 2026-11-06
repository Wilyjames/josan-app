// Sonde du relecteur (T2) : au démarrage, la lecture d'une SEMAINE tombe sur un 401
// (jeton expiré) : storage.js:491 appelle sitzungTotMelden (PAS leseFehlerMelden) et
// oublie la version ; le refresh réussit (sitzungTotMelden : beendet=false → gemeldet=false,
// ou toute lecture réussie → sitzungWiederDa). Personne n'écrit la semaine ensuite.
// Base : le 1er tic relit tout. Tête : la semaine doit être relue au 1er tic.
import { it, expect } from "vitest";
import { versionsTout, BOOT_SCHLUESSEL } from "../../lib/versionsTout.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";
import { sitzungTotMelden, sitzungWiederDa } from "../../lib/sitzung-tot.js";
it("une semaine tombée sur 401 au démarrage, session revenue, est relue au 1er tic", async () => {
  sitzungTotMelden(); sitzungWiederDa();               // 401 au démarrage, puis la session revit
  let uhr = Date.parse("2026-11-06T07:00:00Z"); const gezielt = []; let alles = 0;
  const zeilen = [{ key: "state:conf2", version: 502, updated_at: "2026-11-06T06:58:30Z" }];
  const bekannt = (k) => (k === "plan:week:2026-11-02" ? null : (BOOT_SCHLUESSEL.includes(k) || k === "state:conf2") ? { da: true, v: k === "state:conf2" ? 502 : 1 } : null);
  const tick = versionsTout({ storage: { aenderungenSeit: async () => zeilen }, abgleich: aenderungsAbgleich({ jetztMs: () => uhr }),
    planifie: (c) => { if (c && c.key) gezielt.push(c.key); else alles++; }, bekannt, jetztMs: () => uhr });
  await tick();
  expect(alles + gezielt.filter((k) => k === "plan:week:2026-11-02").length).toBeGreaterThan(0);
});
