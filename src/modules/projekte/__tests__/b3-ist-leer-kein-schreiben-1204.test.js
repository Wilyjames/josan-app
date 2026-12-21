// ============================================================
//  04.12.2026 · M10-B3 — TRAVERSER LA LIGNE « IST (h) » VIDE ÉCRIVAIT LE PROJET ET UNE LIGNE AU VERLAUF.
//  ProjekteBereich (onBlur de l'Ist) envoie le patch-fonction p => ({ istKorrektur: { ...(p.istKorrektur || {}), [c]: undefined } }).
//  Sur un projet sans istKorrektur (tous : anlegen ne le pose pas), la garde « unverändert » de aendern comparait
//  JSON.stringify(undefined) à "{}" : une écriture state:projekte, `geaendert` changé, « projekt_geaendert » au Verlauf,
//  pour une tabulation. ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setDemo(false); });
const lesen = async (id) => (await projekteRepository.liste()).find((p) => p.id === id);

describe("B3 · aendern : un objet vide sur un champ absent n'est pas un changement", () => {
  it("Ist vidé sur un projet sans istKorrektur → rien écrit (avant : istKorrektur {} et geaendert posés)", async () => {
    const p = await projekteRepository.anlegen({ titel: "B3-Projekt Ist", kunde: "B3-Kunde" }, "B3-PM");
    const vorher = JSON.stringify(await lesen(p.id));
    await projekteRepository.aendern(p.id, (x) => ({ istKorrektur: { ...(x.istKorrektur || {}), "100": undefined } }), "B3-PM");
    expect(JSON.stringify(await lesen(p.id))).toBe(vorher);
  });
  it("une vraie valeur Ist s'écrit toujours", async () => {
    const p = await projekteRepository.anlegen({ titel: "B3-Projekt Ist 2", kunde: "B3-Kunde" }, "B3-PM");
    await projekteRepository.aendern(p.id, (x) => ({ istKorrektur: { ...(x.istKorrektur || {}), "100": 12 } }), "B3-PM");
    expect((await lesen(p.id)).istKorrektur).toEqual({ "100": 12 });
  });
});
