// HOTFIX 15.11 · wochenplan-schnell ② — réserve CTRL (8ref) : une clé du démarrage servie par la COPIE DE L'APPAREIL
// (hors ligne, miroir, GERAETE_KOPIE) ne doit pas rester périmée sous « absente du relevé = n'a pas bougé ».
// Preuve : chacun de ces chemins pose le compteur COLLANT lesungGefallen ; avec lui, le 1er filet relit TOUT (art « alles »),
// clé `versions_tout:gezielt` allumée ou non. Le banc passe par le VRAI compteur (aucun `gefallen` injecté).
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { versionsTout } from "../../lib/versionsTout.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";
import { leseFehlerMelden } from "../../lib/leseFehler.js";
import { lesungGefallenMerken, _lesungGefallenVergessen } from "../../lib/lesungGefallen.js";

const lies = (rel) => fs.readFileSync(path.resolve(__dirname, rel), "utf8");

function welt() {
  const w = { uhr: Date.parse("2026-11-15T07:00:00Z"), alles: 0, gezielt: [] };
  w.zeilen = [{ key: "plan:week:09.11-15.11.26", version: 369, updated_at: "2026-11-15T06:59:30Z" }];
  w.tick = versionsTout({
    storage: { aenderungenSeit: async () => w.zeilen.map((z) => ({ ...z })) },
    abgleich: aenderungsAbgleich({ jetztMs: () => w.uhr }),
    planifie: (c) => { if (c && c.key) w.gezielt.push(c.key); else w.alles++; },
    invalidieren: () => {},
    bekannt: (k) => (k === "plan:week:09.11-15.11.26" ? { da: true, v: 368 } : null),
    echtzeitVerbunden: () => false,
    jetztMs: () => w.uhr,
    gezielt: () => true,            // clé allumée : le cas que la réserve vise
  });
  return w;
}

describe("② réserve CTRL : une clé servie par la copie de l'appareil est relue", () => {
  beforeEach(() => _lesungGefallenVergessen());
  it("① témoin : sans lecture tombée, le 1er filet est ciblé (la clé du démarrage n'est pas relue)", async () => {
    const w = welt();
    expect((await w.tick()).art).toBe("gezielt");
    expect(w.alles).toBe(0);
  });
  it("② sGet hors ligne (miroir de l'appareil) : leseFehlerMelden → le 1er filet relit TOUT", async () => {
    const w = welt();
    leseFehlerMelden("state:verwaltung", Object.assign(new Error("Failed to fetch"), { status: 0 }));
    expect((await w.tick()).art).toBe("alles");
    expect(w.alles).toBe(1);
  });
  it("③ semaine servie par GERAETE_KOPIE ou session morte : le même compteur → TOUT relu", async () => {
    const w = welt();
    lesungGefallenMerken();          // ce que planAusGeraetMelden (planung.js) et sitzungTotMelden posent
    expect((await w.tick()).art).toBe("alles");
  });
  it("④ les chemins de la copie de l'appareil posent bien ce compteur (sources)", () => {
    const st = lies("../../lib/storage.js");
    // sGet : la chute réseau est signalée (leseFehlerMelden) AVANT que le miroir / MEM ne soit servi
    const i = st.indexOf("leseFehlerMelden(key,e,kopieDa(key));leseOhneVersion.add(key)");
    expect(i).toBeGreaterThan(0);
    expect(st.indexOf("if(MEM[key]!=null)", i)).toBeGreaterThan(i);
    expect(lies("../../lib/leseFehler.js")).toMatch(/export function leseFehlerMelden\(key, e(?:, kopie = false)?\) \{\n[^\n]*\n[^\n]*\n\s*lesungGefallenMerken\(\);/);
    expect(lies("../../data/repositories/planung.js")).toMatch(/function planAusGeraetMelden\(tag\) \{ lesungGefallenMerken\(\);/);
    expect(lies("../../lib/sitzung-tot.js")).toMatch(/\n\s*lesungGefallenMerken\(\);/);
    // versionsTout lit ce compteur par défaut
    expect(lies("../../lib/versionsTout.js")).toMatch(/gefallen = lesungGefallen/);
  });
});
