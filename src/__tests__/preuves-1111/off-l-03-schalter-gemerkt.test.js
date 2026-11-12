// off-l-03 ③ (M2.fautes-app, 12.11.2026) — un interrupteur qui sert HORS LIGNE se lit hors ligne.
// Mesuré par M2.chef-preuves (08:44Z, sonde off-l-03 sous piège, patch StartWache appliqué) : EIN restait rouge,
// car la page rouverte sans réseau ne relit pas app_config et tout interrupteur y vaut AUS (src/data/backendFlag.js,
// carte en mémoire seule). Ce banc juge `schalterMerken` / `schalterAnGemerkt` : la dernière valeur LUE au serveur,
// pour les seuls interrupteurs de GEMERKTE_SCHALTER, gardée sur l'appareil.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { schalterMerken, schalterAnGemerkt, schalterAn, GEMERKTE_SCHALTER } from "../../data/backendFlag.js";

let platte;
beforeEach(() => {
  const m = new Map();
  platte = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, _m: m };
  vi.stubGlobal("localStorage", platte);
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("off-l-03 ③ · start_wache_netz_tot se lit sans réseau (dernière valeur lue au serveur)", () => {
  it("la liste ne contient que l'interrupteur de la garde de démarrage", () => {
    expect([...GEMERKTE_SCHALTER]).toEqual(["start_wache_netz_tot"]);
  });
  it("carte lue avec « an » → gardé ; page rouverte sans carte (hors ligne) → EIN", () => {
    schalterMerken({ start_wache_netz_tot: "an", planung: "tables" });
    expect(JSON.parse(platte.getItem("v2:schalter_gemerkt"))).toEqual({ start_wache_netz_tot: "an" });
    expect(schalterAnGemerkt("start_wache_netz_tot")).toBe(true);
  });
  it("le serveur l'éteint (carte lue sans la clé) → la mémoire s'efface → AUS", () => {
    schalterMerken({ start_wache_netz_tot: "an" });
    schalterMerken({ planung: "tables" });
    expect(platte.getItem("v2:schalter_gemerkt")).toBe(null);
    expect(schalterAnGemerkt("start_wache_netz_tot")).toBe(false);
  });
  it("jamais lu sur cet appareil → AUS (défaut)", () => {
    expect(schalterAnGemerkt("start_wache_netz_tot")).toBe(false);
  });
  it("un interrupteur hors de la liste ne se lit PAS de la mémoire (AUS sans carte), et schalterAn ne change pas", () => {
    platte.setItem("v2:schalter_gemerkt", JSON.stringify({ start_wache_netz_tot: "an", "lohn:buero_korrektur_uhr": "an" }));
    expect(schalterAnGemerkt("lohn:buero_korrektur_uhr")).toBe(false);
    expect(schalterAn("start_wache_netz_tot")).toBe(false);
  });
  it("mémoire illisible → AUS, sans jeter", () => {
    platte.setItem("v2:schalter_gemerkt", "{pas du json");
    expect(schalterAnGemerkt("start_wache_netz_tot")).toBe(false);
  });
});
