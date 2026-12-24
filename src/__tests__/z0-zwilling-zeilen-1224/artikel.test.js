// Z0 · 24.12.2026 (trouvé par JUMEAU-2) — Materialwirtschaft : « Artikel fast aufgebraucht · bis 31.12. » trois fois sans nom, et le thème comptait 6 pour 3 articles :
//  le Nachbestell-Radar et la règle `bestand_niedrig` disaient chacun le même article. DONNÉES INVENTÉES.
import { describe, expect, it } from "vitest";
import { ohneDoppelteWarnung, ohneZweitenArtikel } from "../../modules/zwillingZustand/zustand.js";
import { materialKonstate } from "../../modules/zwillingZustand/assistenten.js";

const INVENTAR = [{ id: "pa-m3", name: "Rottenwarngerät (Übung)", mindest: 2, verfuegbar: 1 }, { id: "pa-m4", name: "Handlampe (Übung)", mindest: 6, verfuegbar: 1 }, { id: "PA-M5", name: "Absperrbake (Übung)", mindest: 8, verfuegbar: 0 }];
const radar = (l) => materialKonstate(l, "2026-12-24").map((f) => ({ id: `assistent:material_nachbestell_radar:${f.id}`, regel: f.regel, text: f.titel, objekte: [], frist: f.frist }));
const regel = (a) => ({ id: `bestand_niedrig:${a.id}`, regel: "bestand_niedrig", text: "Bestand unter Mindestmenge", objekte: [a.name] });

describe("un article, une ligne", () => {
  it("le radar publie bien une ligne par article sous le minimum", () => { expect(radar(INVENTAR).length).toBe(3); });
  it("la règle nomme l'article : la ligne du radar s'efface, trois lignes pour trois articles", () => {
    const l = ohneDoppelteWarnung([...INVENTAR.map(regel), ...radar(INVENTAR)]);
    expect(l.map((e) => e.id)).toEqual(INVENTAR.map((a) => `bestand_niedrig:${a.id}`));
    expect(l.every((e) => e.objekte.length === 1)).toBe(true);
  });
  it("l'identifiant de la règle rendu en minuscules par le serveur : le même article quand même", () => {
    const l = ohneZweitenArtikel([{ ...regel(INVENTAR[1]), id: "BESTAND_NIEDRIG:pa-m4" }, ...radar([INVENTAR[1]])]);
    expect(l.length).toBe(1);
  });
  it("la règle manque pour un article (clé éteinte, droit) : la ligne du radar reste, avec le nom de l'article", () => {
    const l = ohneZweitenArtikel([regel(INVENTAR[0]), ...radar(INVENTAR)]);
    expect(l.map((e) => e.objekte[0])).toEqual(["Rottenwarngerät (Übung)", "Handlampe (Übung)", "Absperrbake (Übung)"]);
    expect(l.filter((e) => /^assistent:/.test(e.id)).length).toBe(2);
  });
  it("sans radar dans la file : la même liste, le même objet", () => { const l = INVENTAR.map(regel); expect(ohneZweitenArtikel(l)).toBe(l); });
});
