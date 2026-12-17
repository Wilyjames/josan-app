// ============================================================
//  VERNETZUNG V6.reprise · terrain (17.12.2026) — recadrage de la Chefin : le plafond d'un pas = ce que le code permet.
//   ① QM-Freigabe : erteilen puis Rückgängig zurückziehen ; interrupteur GF : relu avant, la valeur d'avant revient ; ≤ 4
//   ② LN freigeben, Zustand, Archiv (dokumentAblage) : exécutent, ≤ 3 ; un refus de l'Ablage est levé, jamais compté
//   ③ les plafonds restants disent une raison technique ou légale (fait vor Ort, Art. 9, Unterschrift, fenêtre, Vorlage)
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R, auf } = vi.hoisted(() => { const R = { rufe: [], gf: false, refus: false };
  const auf = (n) => async (...a) => { R.rufe.push([n, ...a]); return R.refus ? { refus: { code: "keine_berechtigung" } } : {}; };
  return { R, auf }; });
vi.mock("../../../modules/projekte/qmFreigabe.js", async (orig) => ({ ...(await orig()), qmFreigabeRepository: { freigabeErteilen: auf("erteilen"), freigabeZurueckziehen: auf("zurueckziehen") } }));
vi.mock("../../dokument/ablage.js", async (orig) => ({ ...(await orig()), dokumentAblage: { freigeben: auf("freigeben"), zustand: auf("zustand"), archivieren: auf("archivieren") } }));
vi.mock("../../../modules/maHeute/autopilotTerrain.js", async (orig) => ({ ...(await orig()),
  terrainMeldungGfLesen: async () => R.gf, terrainMeldungGfSetzen: async (an) => { R.rufe.push(["gf", an]); R.gf = an; return an; } }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, TERRAIN_GESTEN } from "../wirkung/terrain.js";
import { TERRAIN_REPRISE, TERRAIN_GRUENDE } from "../wirkung/terrainReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
beforeEach(() => { R.rufe = []; R.gf = false; R.refus = false; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · terrain · ① ≤ 4 avec Rückgängig", () => {
  it("QM-Freigabe erteilen ↔ zurückziehen ; interrupteur GF relu avant", async () => {
    const q = await lauf("te.phasec.kontrolle.qmFreigabeErteilen", { vorlage: "baustellenkontrolle", version: "3", drole: "qm" });
    expect(R.rufe.at(-1)).toEqual(["erteilen", { vorlage: "baustellenkontrolle", version: "3", von: "Zwilling", drole: "qm" }]);
    await q.x.rueckgaengig(q.e, {}, q.erg); expect(R.rufe.at(-1)[0]).toBe("zurueckziehen");
    const s = await lauf("te.maHeute.terrainEskalation.terrainEskalationGfSetzen", { an: true });
    expect(s.erg).toEqual({ vorher: false, nachher: true });
    await s.x.rueckgaengig(s.e, {}, s.erg); expect(R.gf).toBe(false);
    R.rufe = []; const s2 = await lauf("te.maHeute.terrainEskalation.terrainEskalationGfSetzen", { an: false });
    expect(s2.erg).toEqual({ vorher: false, nachher: false }); expect(R.rufe).toEqual([]);
    expect([gesteDeckel(q.x), gesteDeckel(s.x)]).toEqual([4, 4]);
  });
});

describe("V6.reprise · terrain · ② Ablage : ≤ 3, refus levé", () => {
  it("freigeben, Zustand, Archiv exécutent ; refus de la porte → erreur", async () => {
    await lauf("te.phasec.lnBuero.lnwFreigeben", { id: "d1" }); expect(R.rufe.at(-1)).toEqual(["freigeben", "d1", { von: "Zwilling", grund: "Vorschlag des Zwillings" }]);
    await lauf("te.phasec.lnBuero.dokumentZustandSetzen", { id: "d1", nach: "geprueft" }); expect(R.rufe.at(-1)[2]).toBe("geprueft");
    await lauf("te.phasec.dokumentArchiv.dokumentArchivieren", { id: "d1" }); expect(R.rufe.at(-1)[0]).toBe("archivieren");
    R.refus = true;
    await expect(lauf("te.phasec.dokumentArchiv.dokumentArchivieren", { id: "d2" })).rejects.toThrow(/keine_berechtigung/);
    for (const id of ["te.phasec.lnBuero.lnwFreigeben", "te.phasec.lnBuero.dokumentZustandSetzen", "te.phasec.dokumentArchiv.dokumentArchivieren"]) expect(gesteDeckel(g(id))).toBe(3);
  });
});

describe("V6.reprise · terrain · ③ raisons", () => {
  it("chaque plafond de la reprise a sa raison nommée ; plus aucune « Berührt Stunden und Lohn » par prudence", () => {
    for (const [id, r] of Object.entries(TERRAIN_REPRISE)) { const x = g(id); expect(x, id).toBeTruthy(); if (!r.ausfuehren) expect(Object.values(TERRAIN_GRUENDE)).toContain(x.deckelGrund); }
    expect(TERRAIN_GESTEN.filter((x) => /Berührt Stunden und Lohn|nur die Chefin|nur ein Mensch$/.test(x.deckelGrund || "")).map((x) => x.id)).toEqual([]);
    expect(g("te.zeitbefund.abwesenheitZeitraum.abwesenheitEintragen").deckelGrund).toMatch(/Art\. 9/);
  });
});
