// ============================================================
//  LENTEUR 06.11 · POINT 3, CORRECTIF DE RELECTURE (PREUVE-LENTEUR-1, M-1).
//  Le premier tic ciblé ne relisait que les clés du relevé (changées dans les
//  10 dernières minutes) : une lecture TOMBÉE au démarrage (mitLeseFrist 30 s,
//  coupure, storage.js:491) n'était plus rattrapée avant T+32 min au lieu de
//  T+2, et l'écriture d'une clé jamais lue partait sans CAS pendant ce temps.
//  Maintenant, au premier tic :
//   · une lecture tombée signalée (Lesefehler, session morte) → `alles()`, comme avant ;
//   · toute clé lue au démarrage (BOOT_SCHLUESSEL) sans version connue → relue ;
//   · un relevé sans colonne `version` → `alles()`.
//  m-1 : `tabellen(sichtbar)` est joué au premier tic (le mutant M5 meurt ici).
// ============================================================
import { it, describe, expect, afterEach } from "vitest";
import { versionsTout, BOOT_SCHLUESSEL } from "../../lib/versionsTout.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";
import { BOOT_ZUSTAND } from "../../lib/ladeplan.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { _lesungGefallenVergessen } from "../../lib/lesungGefallen.js";

afterEach(() => { try { _leseFehlerVergessen(); } catch { /* rien */ } _lesungGefallenVergessen(); });   // T2 : le signal collant aussi

const ALLE_BEKANNT = (extra = {}) => (k) => (k in extra ? extra[k] : { da: true, v: 1 });

function welt({ zeilen, bekannt, gefallen } = {}) {
  const w = { uhr: Date.parse("2026-11-06T10:00:00Z"), alles: 0, gezielt: [], inv: [] };
  w.tick = versionsTout({
    storage: { aenderungenSeit: async () => zeilen.map((z) => ({ ...z })) },
    abgleich: aenderungsAbgleich({ jetztMs: () => w.uhr }),
    planifie: (c) => { if (c && c.key) w.gezielt.push(c.key); else w.alles++; },
    invalidieren: (r) => w.inv.push(r), echtzeitVerbunden: () => false,
    bekannt, jetztMs: () => w.uhr, ...(gefallen ? { gefallen } : {}),
  });
  return w;
}

describe("lenteur · point 3 · lecture tombée au démarrage", () => {
  // La sonde du relecteur, telle quelle (coord/preuves-lenteur 74e6c65a9, sondes/sonde-lecture-tombee.test.js).
  it("SONDE : la clé tombée au démarrage est relue au premier tic (T+2 min)", async () => {
    let uhr = Date.parse("2026-11-06T10:00:00Z"); const gezielt = []; let alles = 0;
    const zeilen = [{ key: "state:conf2", version: 502, updated_at: "2026-11-06T09:58:30Z" }];
    const bekannt = (k) => (k === "state:conf2" ? { da: true, v: 502 } : null);
    const tick = versionsTout({ storage: { aenderungenSeit: async () => zeilen }, abgleich: aenderungsAbgleich({ jetztMs: () => uhr }),
      planifie: (c) => { if (c && c.key) gezielt.push(c.key); else alles++; }, bekannt, jetztMs: () => uhr });
    await tick();
    expect(alles + gezielt.filter((k) => k === "state:msgs").length).toBeGreaterThan(0);
  });
  it("une lecture tombée signalée (Lesefehler, storage.js:491) → relecture complète au premier tic", async () => {
    leseFehlerMelden("plan:week:2026-11-02", Object.assign(new Error("Lesen hat nicht geantwortet"), { status: 408 }));
    const w = welt({ zeilen: [{ key: "state:conf2", version: 502, updated_at: "2026-11-06T09:58:30Z" }], bekannt: ALLE_BEKANNT() });
    expect((await w.tick()).art).toBe("alles");
    expect(w.alles).toBe(1);
  });
  it("session morte signalée → relecture complète", async () => {
    const w = welt({ zeilen: [], bekannt: ALLE_BEKANNT(), gefallen: () => true });
    expect((await w.tick()).art).toBe("alles");
  });
  it("clé du démarrage sans version connue → relue ; les clés connues, non", async () => {
    const w = welt({ zeilen: [], bekannt: ALLE_BEKANNT({ "state:anwesen": null, "app:stammdaten": { da: true, v: null } }) });
    const r = await w.tick();
    expect(w.alles).toBe(0);
    expect(r.keys.sort()).toEqual(["app:stammdaten", "state:anwesen"]);
  });
  it("relevé sans colonne version → relecture complète", async () => {
    const w = welt({ zeilen: [{ key: "state:conf2", updated_at: "2026-11-06T09:58:30Z" }], bekannt: ALLE_BEKANNT() });
    expect((await w.tick()).art).toBe("alles");
  });
  it("tout sain → ciblé, 0 clé, et les racines des tables sont invalidées (m-1)", async () => {
    const w = welt({ zeilen: [{ key: "state:conf2", version: 1, updated_at: "2026-11-06T09:58:30Z" }], bekannt: ALLE_BEKANNT() });
    const r = await w.tick();
    expect(r).toEqual({ art: "gezielt", keys: [] });
    for (const x of ["bestaetigung", "unbestaetigt", "kraftstoff", "fuhrpark"]) expect(w.inv).toContain(x);
  });
  it("BOOT_SCHLUESSEL couvre la vague d'état et les lectures de démarrage", () => {
    for (const [k] of BOOT_ZUSTAND) expect(BOOT_SCHLUESSEL).toContain(k);
    for (const k of ["app:demoglobal", "plan:index", "app:stammdaten", "state:lohnsaetze", "state:lohnkonfig", "state:lohnkonditionen", "app:ui"]) expect(BOOT_SCHLUESSEL).toContain(k);
  });
});
