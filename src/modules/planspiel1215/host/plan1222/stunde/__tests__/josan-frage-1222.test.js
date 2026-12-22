// AU-5.2 : la question d'un seul maillon va à la chaîne, pas aux Ist-Zeiten (vu à l'écran le 22.12). Clé fix:ein_fenster_1222 ; AUS : comme hier.
import { describe, it, expect, vi, afterEach } from "vitest";
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const K = { "josan:wissen_voll_1213": "an", "josan:wissen_kette_1213": "an", "zwilling:stundenkette_1213": "an" };
async function lade(karte) {
  vi.resetModules(); vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0, clear: () => {} });
  (await import("../../../../../../data/backendFlag.js"))._readFromFuerBank(karte); (await import("../../../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const M = await import("../../../../../../lib/assistent/wissen/stellen.js"); return (t, drole = "chefin") => (M.wissenStellen(t, { drole }, {}) || {}).frage;
}
const GLIED = ["beauftragt", "geplant", "bestätigt", "durchgeführt", "nachgewiesen", "freigegeben"].map((w) => `Wie viele Stunden sind diese Woche ${w}?`);
const ANDERS = ["Wie viele Stunden hat Mustermann diese Woche geplant?", "Wie viele Stunden sind letzte Woche bestätigt?", "Meine Stunden: sind sie freigegeben?", "Welche Schichten sind nicht bestätigt?", "Wie viele Stunden sind morgen geplant?", "Wo sind Ist-Zeiten offen?"];
describe("Josan, un maillon", () => {
  it("AN : les six questions vont à la chaîne ; une personne, un autre temps, une liste : comme hier", async () => {
    const aus = await lade(K), vorher = ANDERS.map((t) => aus(t)), glAus = GLIED.map((t) => aus(t));
    const an = await lade({ ...K, "fix:ein_fenster_1222": "an" });
    for (const t of GLIED) expect([t, an(t)]).toEqual([t, "wissen:kette_glieder"]);
    expect(ANDERS.map((t) => an(t))).toEqual(vorher); expect(glAus).not.toContain("wissen:kette_glieder");
  });
  it("sans le droit sur la chaîne : comme hier, aucun chiffre de l'entreprise", async () => {
    const aus = await lade(K), v = GLIED.map((t) => aus(t, "kraftstoff")); const an = await lade({ ...K, "fix:ein_fenster_1222": "an" }); expect(GLIED.map((t) => an(t, "kraftstoff"))).toEqual(v);
  });
});
