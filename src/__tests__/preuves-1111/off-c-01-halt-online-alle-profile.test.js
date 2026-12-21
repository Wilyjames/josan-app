// off-c-01 · offline_leiste:halt_online — PREUVE PAR PROFIL, sans navigateur (12.11.2026, M2.fautes-app).
// Demandé par M2 avant d'allumer : quels profils voient la bande sous EIN, et rien d'autre ne change pour les 16 profils.
// Le banc lit la SOURCE réelle (App.jsx, OfflineLeiste.jsx) et rejoue la porte de l'interrupteur, telle qu'écrite,
// pour les 16 profils (DISPO_ALLOW + mitarbeiter) × AUS/EIN × file vide/une entrée garée × en ligne/hors ligne.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW } from "../../lib/roles.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const LEISTE = readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
const PROFILE = [...Object.keys(DISPO_ALLOW), "mitarbeiter"];
const TOR = "  const haltOnline = online && halt.length > 0 && haltOnlineAn();\n  if (online && !haltOnline) return null;";
const NACH_TOR = LEISTE.slice(LEISTE.indexOf(TOR) + TOR.length, LEISTE.indexOf("\n}\n", LEISTE.indexOf(TOR)));
const VOR_TOR = LEISTE.slice(0, LEISTE.indexOf(TOR));

describe("offline_leiste:halt_online — qui voit la bande, et rien d'autre", () => {
  it("16 profils, et la bande est montée UNE fois, dans le rendu commun à tous (aucune branche de rôle)", () => {
    expect(PROFILE).toHaveLength(16);
    expect(APP.match(/<OfflineLeiste\b/g)).toHaveLength(1);
    const zeile = APP.split("\n").find((l) => l.includes("<OfflineLeiste"));
    expect(zeile).toMatch(/^\s*<OfflineLeiste nurLesen=\{screen==="dispo"&&!!viewAsMa\}\/>/);   // seul paramètre : la vue « als MA » grise les gestes
  });
  it("la porte est unique et ne lit que : en ligne, la file garée de l'appareil, l'interrupteur", () => {
    expect(LEISTE.split(TOR)).toHaveLength(2);
    expect(LEISTE.match(/haltOnlineAn\(\)/g)).toHaveLength(1);
    expect(LEISTE).toContain('const HALT_ONLINE_SCHALTER = "offline_leiste:halt_online";');
  });
  it("`halt` ne vient QUE de la file de l'appareil (entrées qui attendent un OK), jamais d'un rôle", () => {
    const setz = LEISTE.match(/setHalt\([^)]*\)/g);
    expect(setz.length).toBeGreaterThan(0);
    for (const s of setz) expect(s).toBe("setHalt(w)");
    const quellen = LEISTE.match(/const w = [^;]*;/g);
    for (const q of quellen) expect(q).toBe("const w = ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung);");
  });
  it("après la porte, aucun identifiant de rôle ou de profil : la bande est la même pour les 16 profils", () => {
    expect(NACH_TOR.length).toBeGreaterThan(1000);
    expect(NACH_TOR.replace(/\brole="[a-z]+"/g, ""), "attributs ARIA role=… mis à part").not.toMatch(/\b(rolle|drole|role|akteurRollen|viewAsMa|account|DISPO_ALLOW|darf[A-Z]\w*)\b/);
  });
  it("tout ce qui précède la porte est pareil sous AUS et EIN : l'interrupteur n'y est pas lu", () => {
    expect(VOR_TOR).not.toMatch(/haltOnline(An)?\b(?!_SCHALTER)(?!\s*=\s*\(\))/);
  });
  it("table 16 profils × AUS/EIN × file × réseau : EIN ne change QUE « en ligne + une entrée garée »", () => {
    // la porte telle qu'écrite : `if (online && !(online && halt.length > 0 && an)) return null` ; sinon la suite du composant
    const rendSuite = ({ online, halt, an }) => !(online && !(online && halt > 0 && an));
    const unterschiede = [];
    for (const p of PROFILE) for (const online of [true, false]) for (const halt of [0, 1]) {
      const aus = rendSuite({ online, halt, an: false }), ein = rendSuite({ online, halt, an: true });
      if (aus !== ein) unterschiede.push(`${p}:${online ? "online" : "offline"}:${halt}`);
    }
    expect(unterschiede).toEqual(PROFILE.map((p) => `${p}:online:1`));
  });
});
