// ============================================================
//  LENTEUR 06.11 · POINT 3, RELECTURE T2 (PREUVE-LENTEUR-2, M-1bis).
//  Une lecture tombée sur 401 passe par `sitzungTotMelden` (pas par le
//  registre Lesefehler), et le drapeau de session morte retombe dès que la
//  session revit. Les semaines (`plan:week:*`) ne sont pas dans
//  BOOT_SCHLUESSEL : la semaine tombée n'était relue qu'à T+32 min, et
//  writeWeek partait sans CAS. Désormais un signal COLLANT
//  (lib/lesungGefallen.js) compte toute lecture tombée depuis le chargement :
//  Lesefehler, session morte (401), semaine servie par la copie de l'appareil
//  (planAusGeraet, m-2). Au premier tic, s'il est > 0 → relecture complète
//  (`alles()`), qui relit aussi toutes les semaines.
// ============================================================
import { it, describe, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { versionsTout, BOOT_SCHLUESSEL } from "../../lib/versionsTout.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";
import { sitzungTotMelden, sitzungWiederDa } from "../../lib/sitzung-tot.js";
import { leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { lesungenGefallenSeitLaden, _lesungGefallenVergessen } from "../../lib/lesungGefallen.js";

beforeEach(() => { _lesungGefallenVergessen(); try { _leseFehlerVergessen(); } catch { /* rien */ } sitzungWiederDa(); });

const bekanntSauber = (k) => ((BOOT_SCHLUESSEL.includes(k) || k === "state:conf2") ? { da: true, v: k === "state:conf2" ? 502 : 1 } : null);
function tickBauen(bekannt = bekanntSauber) {
  const w = { alles: 0, gezielt: [], uhr: Date.parse("2026-11-06T07:00:00Z") };
  w.tick = versionsTout({ storage: { aenderungenSeit: async () => [{ key: "state:conf2", version: 502, updated_at: "2026-11-06T06:58:30Z" }] },
    abgleich: aenderungsAbgleich({ jetztMs: () => w.uhr }), planifie: (c) => { if (c && c.key) w.gezielt.push(c.key); else w.alles++; },
    bekannt, jetztMs: () => w.uhr, invalidieren: () => {} });
  return w;
}

describe("lenteur · point 3 · lecture tombée, signal collant", () => {
  // La sonde du relecteur T2, telle quelle (coord/preuves-lenteur 0eea3ac48, sondes/sonde-semaine-401.test.js).
  it("SONDE T2 : une semaine tombée sur 401 au démarrage, session revenue, est relue au 1er tic", async () => {
    sitzungTotMelden(); sitzungWiederDa();
    let uhr = Date.parse("2026-11-06T07:00:00Z"); const gezielt = []; let alles = 0;
    const zeilen = [{ key: "state:conf2", version: 502, updated_at: "2026-11-06T06:58:30Z" }];
    const bekannt = (k) => (k === "plan:week:2026-11-02" ? null : (BOOT_SCHLUESSEL.includes(k) || k === "state:conf2") ? { da: true, v: k === "state:conf2" ? 502 : 1 } : null);
    const tick = versionsTout({ storage: { aenderungenSeit: async () => zeilen }, abgleich: aenderungsAbgleich({ jetztMs: () => uhr }),
      planifie: (c) => { if (c && c.key) gezielt.push(c.key); else alles++; }, bekannt, jetztMs: () => uhr });
    await tick();
    expect(alles + gezielt.filter((k) => k === "plan:week:2026-11-02").length).toBeGreaterThan(0);
  });
  it("le signal est COLLANT : session morte puis revenue → toujours compté (tue X4)", () => {
    expect(lesungenGefallenSeitLaden()).toBe(0);
    sitzungTotMelden(); sitzungWiederDa();
    expect(lesungenGefallenSeitLaden()).toBeGreaterThan(0);
  });
  it("Lesefehler puis relecture réussie (registre vidé) → toujours compté, le 1er tic relit tout", async () => {
    leseFehlerMelden("plan:week:2026-11-02", Object.assign(new Error("x"), { status: 503 }));
    leseFehlerFrei("plan:week:2026-11-02");
    const w = tickBauen();
    expect((await w.tick()).art).toBe("alles");
  });
  it("rien n'est tombé → le 1er tic reste ciblé (le gain du point 3 tient)", async () => {
    const w = tickBauen();
    const r = await w.tick();
    expect(r.art).toBe("gezielt"); expect(w.alles).toBe(0);
  });
  it("m-2 : une semaine servie par la copie de l'appareil compte comme lecture tombée (planung.js)", () => {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, "../../data/repositories/planung.js"), "utf8");
    expect(src).toMatch(/function planAusGeraetMelden\(tag\) \{ lesungGefallenMerken\(\);/);
    expect(src).toMatch(/import \{ lesungGefallenMerken \} from "\.\.\/\.\.\/lib\/lesungGefallen\.js";/);
  });
});
