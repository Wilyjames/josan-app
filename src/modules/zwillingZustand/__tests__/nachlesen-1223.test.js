// Z4 · 23.12.2026 — un constat d'assistant revient à l'écran même quand le direct se tait.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const KARTE = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
import { zustandSetzen, zustandVersion, zustandVersionMenue } from "../zustand.js";
import { NACHLESEN_MS, assistentMelden, nachlesenFallsStill } from "../laden.js";
const uhr = () => { const l = []; return { l, planen: (f, ms) => { l.push({ f, ms, weg: false }); return l.length - 1; }, weg: (i) => { l[i].weg = true; }, los: () => l.splice(0).forEach((x) => { if (!x.weg) x.f(); }) }; };
describe("le filet après une publication", () => {
  it("rien relu depuis : une lecture, une seule pour plusieurs publications", () => {
    const u = uhr(); let n = 0; const o = { stand: () => 7, lies: () => { n += 1; }, ...u }; nachlesenFallsStill(o); nachlesenFallsStill(o); nachlesenFallsStill(o);
    expect(u.l.map((x) => x.ms)).toEqual([NACHLESEN_MS, NACHLESEN_MS, NACHLESEN_MS]); u.los(); expect(n).toBe(1);
  });
  it("le direct a déjà fait relire : aucune lecture de plus", () => { const u = uhr(); let n = 0, s = 1; nachlesenFallsStill({ stand: () => s, lies: () => { n += 1; }, ...u }); s = 2; u.los(); expect(n).toBe(0); });
  it("une porte de banc ne déclenche rien", async () => { const rufe = []; await assistentMelden("ln_pruefscore", [{ id: "a", titel: "T" }], { an: () => true, rpc: async (n) => { rufe.push(n); return 1; } }); expect(rufe).toEqual(["zwilling_fakten_melden"]); });
});
describe("le menu recompte quand la file du serveur arrive", () => {
  beforeEach(() => KARTE.an.clear()); afterEach(() => KARTE.an.clear());
  const kommt = () => zustandSetzen({ fakten: [], ich: [] });
  it("toutes les clés éteintes : 0 avant et après, comme hier", () => { kommt(); expect(zustandVersion()).toBeGreaterThan(0); expect(zustandVersionMenue()).toBe(0); });
  it.each(["perf:start_lesen_1223", "perf:start_motoren_1223", "perf:app_tempo_1223", "perf:app_start_spaeter_1223"])("%s : une nouvelle file change la valeur suivie par le menu", (k) => {
    KARTE.an.add(k); kommt(); const vorher = zustandVersionMenue(); expect(vorher).toBe(zustandVersion()); kommt(); expect(zustandVersionMenue()).toBeGreaterThan(vorher);
  });
});
