// Sonde du relecteur : une lecture TOMBÉE au démarrage (gelesenVersion = null,
// bandeau Lesefehler) d'une clé que personne n'écrit ensuite.
import { it, expect } from "vitest";
import { versionsTout } from "../../lib/versionsTout.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";
it("la clé tombée au démarrage est relue au premier tic (T+2 min)", async () => {
  let uhr = Date.parse("2026-11-06T10:00:00Z"); const gezielt = []; let alles = 0;
  // state:msgs inchangée depuis 2 h : absente du relevé (marge 10 min)
  const zeilen = [{ key: "state:conf2", version: 502, updated_at: "2026-11-06T09:58:30Z" }];
  const bekannt = (k) => (k === "state:conf2" ? { da: true, v: 502 } : null); // state:msgs : lecture tombée
  const tick = versionsTout({ storage: { aenderungenSeit: async () => zeilen }, abgleich: aenderungsAbgleich({ jetztMs: () => uhr }),
    planifie: (c) => { if (c && c.key) gezielt.push(c.key); else alles++; }, bekannt, jetztMs: () => uhr });
  await tick();
  expect(alles + gezielt.filter((k) => k === "state:msgs").length).toBeGreaterThan(0);
});
