// Z4 · 23.12.2026 — un constat d'assistant revient à l'écran même quand le direct se tait.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const KARTE = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
import { ZUSTAND_SCHALTER, zustandSetzen, zustandVersion, zustandVersionMenue } from "../zustand.js";
import { NACHLESEN_MS, assistentMelden, nachlesenFallsStill, schonInDerDatei } from "../laden.js";
const uhr = () => { const l = []; return { l, planen: (f, ms) => { l.push({ f, ms, weg: false }); return l.length - 1; }, weg: (i) => { l[i].weg = true; }, los: () => l.splice(0).forEach((x) => { if (!x.weg) x.f(); }) }; };
describe("le filet après une publication", () => {
  it("rien relu depuis : une lecture, une seule pour plusieurs publications", () => {
    const u = uhr(); let n = 0; const o = { stand: () => 7, lies: () => { n += 1; }, ...u }; nachlesenFallsStill(o); nachlesenFallsStill(o); nachlesenFallsStill(o);
    expect(u.l.map((x) => x.ms)).toEqual([NACHLESEN_MS, NACHLESEN_MS, NACHLESEN_MS]); u.los(); expect(n).toBe(1);
  });
  it("le direct a déjà fait relire : aucune lecture de plus", () => { const u = uhr(); let n = 0, s = 1; nachlesenFallsStill({ stand: () => s, lies: () => { n += 1; }, ...u }); s = 2; u.los(); expect(n).toBe(0); });
  it("une porte de banc ne déclenche rien", async () => { const rufe = []; await assistentMelden("ln_pruefscore", [{ id: "a", titel: "T" }], { an: () => true, rpc: async (n) => { rufe.push(n); return 1; } }); expect(rufe).toEqual(["zwilling_fakten_melden"]); });
});
describe("24.12 — un constat que la file montre déjà ne la fait pas relire", () => {
  const roh = [{ id: "assistent:radar:a1", titel: "Nachbestellen", frist: "2026-12-28", schwere: "orange", daten: { text: "Unter dem Mindestbestand", anzahl: 2 } }];
  const k = (x = {}) => [{ id: "radar:a1", titel: "Nachbestellen", frist: "2026-12-28", schwere: "orange", inhaber: ["material"], daten: { text: "Unter dem Mindestbestand", anzahl: 2, menge: 2, einheit: "Fälle", los: "los" }, ...x }], r = (x = {}) => ({ neu: 0, bestaetigt: 1, geschlossen: 0, ...x });
  it("mot pour mot le même, rien ajouté, rien fermé : oui ; un groupe vide où rien ne se ferme : oui", () => { expect(schonInDerDatei(k(), r(), { roh })).toBe(true); expect(schonInDerDatei([], r({ bestaetigt: 0 }), { roh })).toBe(true); });
  it("absent de la file : oui s'il est pour d'autres profils, non s'il est pour un des miens, ou si on ne sait pas qui je suis", () => {
    const f = k({ id: "radar:a2" }); expect(schonInDerDatei(f, r(), { roh, ich: ["chefin"] })).toBe(true); expect(schonInDerDatei(f, r(), { roh, ich: ["material"] })).toBe(false); expect(schonInDerDatei(f, r(), { roh, ich: ["chefin"], vertreten: ["material"] })).toBe(false); expect(schonInDerDatei(k({ id: "radar:a2", inhaber: [] }), r(), { roh, ich: ["chefin"] })).toBe(false);
  });
  it("au moindre écart : non", () => {
    for (const x of [{ titel: "X" }, { frist: null }, { schwere: "rot" }, { id: "radar:a2" }, { daten: { text: "Unter dem Mindestbestand", anzahl: 3 } }, { daten: { text: "Unter dem Mindestbestand", anzahl: 2, baustelle: "B" } }]) expect(schonInDerDatei(k(x), r(), { roh }), JSON.stringify(x)).toBe(false);
    expect(schonInDerDatei(k(), r({ neu: 1 }), { roh })).toBe(false); expect(schonInDerDatei([], r({ geschlossen: 1 }), { roh })).toBe(false); expect(schonInDerDatei(k(), r(), null)).toBe(false); expect(schonInDerDatei(k(), 1, { roh })).toBe(false); expect(schonInDerDatei(k(), null, { roh })).toBe(false);
  });
});
describe("le menu recompte quand la file du serveur arrive", () => {
  beforeEach(() => KARTE.an.clear()); afterEach(() => KARTE.an.clear());
  const kommt = () => zustandSetzen({ fakten: [], ich: [] });
  it("toutes les clés éteintes : 0 avant et après, comme hier", () => { kommt(); expect(zustandVersion()).toBeGreaterThan(0); expect(zustandVersionMenue()).toBe(0); });
  it("l'état commun allumé : une nouvelle file change la valeur suivie par le menu", () => {
    KARTE.an.add(ZUSTAND_SCHALTER); kommt(); const vorher = zustandVersionMenue(); expect(vorher).toBe(zustandVersion()); kommt(); expect(zustandVersionMenue()).toBeGreaterThan(vorher);
  });
});
