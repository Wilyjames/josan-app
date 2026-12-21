// HOTFIX 15.11 · wochenplan-schnell ② — le premier filet (T+2 min) ne relit plus les clés du démarrage qui n'ont pas bougé.
// Mesure navigateur du banc PERF (scripts perf s2-retour) dans le RENDU ; ce banc garde la règle de lib/versionsTout.js.
import { describe, it, expect } from "vitest";
import { versionsTout, BOOT_SCHLUESSEL } from "../../lib/versionsTout.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";

function welt({ an = true, gefallen = false } = {}) {
  const w = { uhr: Date.parse("2026-11-15T07:00:00Z"), alles: 0, gezielt: [], invalidiert: [] };
  // le relevé : une seule clé a bougé depuis le démarrage
  w.zeilen = [{ key: "plan:week:09.11-15.11.26", version: 369, updated_at: "2026-11-15T06:59:30Z" }];
  w.tick = versionsTout({
    storage: { aenderungenSeit: async () => w.zeilen.map((z) => ({ ...z })) },
    abgleich: aenderungsAbgleich({ jetztMs: () => w.uhr }),
    planifie: (c) => { if (c && c.key) w.gezielt.push(c.key); else w.alles++; },
    invalidieren: (r) => w.invalidiert.push(r),
    // le démarrage a lu ses clés SANS version connue (comme au banc et en prod : app:demoglobal, app:stammdaten…)
    bekannt: (k) => (k === "plan:week:09.11-15.11.26" ? { da: true, v: 368 } : null),
    gefallen: () => gefallen,
    echtzeitVerbunden: () => false,
    jetztMs: () => w.uhr,
    gezielt: () => an,
  });
  return w;
}

describe("② versionsTout : le 1er filet relit seulement ce qui a changé", () => {
  it("① clé allumée : seule la clé du relevé est relue, aucune clé du démarrage", async () => {
    const w = welt();
    const r = await w.tick();
    expect(r.art).toBe("gezielt");
    expect(w.gezielt).toEqual(["plan:week:09.11-15.11.26"]);
    expect(w.gezielt.some((k) => BOOT_SCHLUESSEL.includes(k))).toBe(false);
    expect(w.alles).toBe(0);
  });
  it("② clé allumée, retour au premier plan : les racines des tables restent invalidées (pas de temps réel des tables en prod)", async () => {
    const w = welt();
    await w.tick({ sichtbar: true });
    expect(w.invalidiert).toContain("chat");
    expect(w.invalidiert).toContain("kraftstoff");
  });
  it("③ clé allumée mais une lecture est tombée au démarrage : relecture complète, comme avant", async () => {
    const w = welt({ gefallen: true });
    const r = await w.tick();
    expect(r.art).toBe("alles");
  });
  it("④ clé éteinte (AUS) : comme avant — les clés du démarrage sans version sont relues", async () => {
    const w = welt({ an: false });
    await w.tick();
    expect(w.gezielt).toContain("app:demoglobal");
    expect(w.gezielt).toContain("plan:index");
  });
});
