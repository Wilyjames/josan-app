// ============================================================
//  BANC R2 R-7 (19.12.2026, audit FAUX-VERTS « lecteur qui lève ») — un état de l'app dont la lecture LÈVE (semaine
//  illisible) faisait tomber Wochenplan, Dossier et Mein Zwilling entiers (erreur de page, rien affiché) : la pile passait
//  par echt.js lauf → laufVorbereiten → wocheWaehlen, sans garde. Maintenant : le chemin « nicht gelesen » (comme un état
//  absent), jamais une exception. Le même état lisible calcule comme avant. Données inventées (_echtWelt.js), aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand } from "./_echtWelt.js";
import { lauf, laufBereit, echtLesen, echtLesenVorab, echtLesenVorabSchritte, echterPlan, echteDoppelbelegungen, _laufLeeren } from "../echt.js";

afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); });
const HEUTE = "2026-12-18";
const BOESE = () => new Proxy([], { get(t, k) { if (k === Symbol.toPrimitive || k === "toJSON") return undefined; throw new Error("Woche unlesbar"); } });
const kaputt = () => ({ ...echtStand(), weeks: BOESE(), week: BOESE(), sd: BOESE(), verf: BOESE() });

describe("R-7 · état qui lève → « nicht gelesen », jamais une exception", () => {
  it("lauf : gelesen false, comme un état absent", () => {
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    const l = lauf(kaputt(), { heute: HEUTE });
    expect(l.gelesen).toBe(false);
    expect(lauf(null, { heute: HEUTE }).gelesen).toBe(false);
  });
  it("les lecteurs des écrans R2 ne lèvent pas", async () => {
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    expect(() => echtLesen(kaputt(), { heute: HEUTE })).not.toThrow();
    expect(() => echterPlan(kaputt(), { heute: HEUTE })).not.toThrow();
    expect(() => echteDoppelbelegungen(kaputt(), { heute: HEUTE })).not.toThrow();
    expect(() => echtLesenVorab(kaputt(), { heute: HEUTE })).not.toThrow();
    await expect(echtLesenVorabSchritte(kaputt(), { heute: HEUTE, pause: async () => {} })).resolves.toBeTruthy();
    expect(laufBereit(kaputt(), { heute: HEUTE })).toBeNull();
    expect(echteDoppelbelegungen(kaputt(), { heute: HEUTE }).faelle).toEqual([]);
  });
  it("contre-épreuve : le même monde LISIBLE est lu", () => {
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    expect(lauf(echtStand(), { heute: HEUTE }).gelesen).toBe(true);
  });
});
