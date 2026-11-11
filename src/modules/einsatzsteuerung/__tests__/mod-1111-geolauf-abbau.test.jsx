// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F18. LA COURSE « MATRIX FÜLLEN »
//  SURVIVAIT À SON ÉCRAN. Aucun nettoyage au démontage : l'écran quitté (ou
//  remonté par la rotation du téléphone), la boucle continuait sans « Stopp »,
//  et l'écran revenu proposait de nouveau « Matrix füllen » — deux courses en
//  parallèle contre un service public qui demande un appel par 1,1 s.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
vi.mock("react", async (orig) => (await import("./mod-1111-mini.js")).reactMock(await orig()));
const netz = vi.hoisted(() => ({ rufe: [], geschrieben: [] }));
vi.mock("../strecke-holen.js", () => {
  const holenMitQuelle = async (st) => { netz.rufe.push(st.schluessel); return { km: 12, quelle: "route", lage: "gemessen" }; };
  return { holenMitQuelle, default: holenMitQuelle };
});
vi.mock("../repository.js", () => ({
  distanzRepository: { setzenViele: async (p) => { netz.geschrieben.push(p.length); return p.length; }, setzen: async () => {} } }));
import { zeichnen, zuruecksetzen, abbauen } from "./mod-1111-mini.js";
import GeoLauf from "../components/GeoLauf.jsx";

const MA = [1, 2, 3, 4].map((i) => ({ id: "m" + i, name: "MA " + i, start: `Weg ${i}, 5523${i} Ort` }));
const BAU = ["Hauptstr. 1, 55232 Alzey", "Bahnhofstr. 4, 55116 Mainz"];
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
beforeEach(() => { zuruecksetzen(); netz.rufe.length = 0; netz.geschrieben.length = 0; });

describe("GeoLauf — l'écran quitté arrête la course", () => {
  it("après le démontage, plus aucun appel ne part, et ce qui est mesuré est écrit", async () => {
    const toasts = [];
    const r = zeichnen(<GeoLauf matrix={{}} mitarbeiter={MA} baustellen={BAU} tt={(s) => s} toast={(t, art) => toasts.push(art)} />);
    r.finde((x) => x.tag === "button" && r.text(x) === "Matrix füllen")[0].props.onClick();
    await warten(150);
    expect(netz.rufe.length).toBe(1);
    abbauen();
    await warten(2600);   //  deux pauses de 1,1 s : la boucle aurait appelé deux fois de plus
    expect(netz.rufe.length, "la course s'est arrêtée au tour suivant").toBe(1);
    expect(netz.geschrieben, "la case déjà mesurée n'est pas perdue").toEqual([1]);
  }, 10000);
});
