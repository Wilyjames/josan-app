// ============================================================
//  VERNETZUNG V6.reprise · notation (17.12.2026) — le plafond d'un pas = ce que le code permet.
//   ① paires inverses ≤ 4 : Stellungnahme anfordern ↔ löschen, abschließen ↔ wieder offen
//   ② ≤ 3 : Fakt vorschlagen (un humain tranche ensuite)
//   ③ les décisions sur une personne restent à 1 (Art. 22 DSGVO) ; la réponse du collaborateur aussi
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R } = vi.hoisted(() => ({ R: { rufe: [] } }));
vi.mock("../../../modules/notation/repository.js", async (orig) => ({ ...(await orig()), notationRepository: {
  faktVorschlagen: async (a) => { R.rufe.push(["fakt", a]); return { id: "v1" }; },
  stellungnahmeStatus: async (a) => { R.rufe.push(["status", a]); return {}; },
  stellungnahmeSpeichern: async (a) => { R.rufe.push(["speichern", a]); return { id: "st1" }; },
  stellungnahmeLoeschen: async (...a) => { R.rufe.push(["loeschen", ...a]); },
} }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, NOTATION_GESTEN } from "../wirkung/notation.js";
import { NOTATION_GRUENDE } from "../wirkung/notationReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · notation", () => {
  it("① Stellungnahme anfordern ↔ löschen ; abschließen ↔ offen", async () => {
    const a = await lauf("nt.notation.stellungnahmeAnfordern.stellungnahmeErfassen", { baustelle: "B-7", betreff: "Verspätung", verursacher: "m1, m2" });
    expect(letzter()[1]).toMatchObject({ baustelle: "B-7", verursacher: ["m1", "m2"], erstelltVon: "Zwilling" });
    await a.x.rueckgaengig(a.e, {}, a.erg); expect(letzter()).toEqual(["loeschen", "st1", "Rückgängig (Zwilling)"]); expect(gesteDeckel(a.x)).toBe(4);
    const b = await lauf("nt.notation.schuldfrage.stellungnahmeErledigen", { id: "st1" }); expect(letzter()[1]).toEqual({ id: "st1", status: "erledigt", wer: "Zwilling" });
    await b.x.rueckgaengig(b.e, {}, b.erg); expect(letzter()[1].status).toBe("offen"); expect(gesteDeckel(b.x)).toBe(4);
    await expect(lauf("nt.notation.schuldfrage.stellungnahmeErledigen", {})).rejects.toThrow(/fehlt/);
  });
  it("② Fakt vorschlagen à 3, sans Rückgängig", async () => {
    const r = await lauf("nt.notation.vorschlagEntscheiden.faktVorschlagen", { mitarbeiterId: "m1", quelle: "tankbeleg_fehlt", refId: "t9" });
    expect(letzter()[1]).toMatchObject({ mitarbeiterId: "m1", quelle: "tankbeleg_fehlt", refId: "t9", refTabelle: null }); expect(r.erg.id).toBe("v1");
    expect(gesteDeckel(r.x)).toBe(3); expect(r.x.rueckgaengig).toBeFalsy();
  });
  it("③ les décisions sur une personne restent à 1, raison légale", () => {
    for (const id of ["vorschlagEntscheiden.ereignisEntscheiden", "vorschlagEntscheiden.bewertungLoeschen", "schuldfrage.schuldEntscheiden"]) {
      const x = g("nt.notation." + id); expect(gesteDeckel(x, {})).toBe(1); expect(x.ausfuehren).toBeFalsy(); expect(x.deckelGrund).toBe(NOTATION_GRUENDE.ART22);
    }
    expect(g("nt.notation.schuldfrage.antwortErfassenFuerMa").deckelGrund).toBe(NOTATION_GRUENDE.WORTE);
    const erlaubt = new Set([...Object.values(NOTATION_GRUENDE), "Ohne Rückweg in der Porte: nur nach Ja"]);
    expect(NOTATION_GESTEN.filter((x) => gesteDeckel(x, {}) < 4 && !erlaubt.has(x.deckelGrund)).map((x) => x.id)).toEqual([]);
  });
});
