// ============================================================
//  M9 L5-v2 (30.11.2026) · C21 — une Krankmeldung NON TRANCHÉE se marque « Krankmeldung offen » au jour du plan,
//  sous plan:krank_offen_hinweis_1130 ; RIEN n'est exclu (regeln.js:32 inchangé : seul « genehmigt » exclut).
//  ROUGE sur a3e66f5682 (le module n'existe pas), VERT sur la pointe. AUS = rien. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildAbsences, isAbsent } from "../../lib/woche.js";
import { abwesenheitInKraft } from "../../modules/abwesenheit/regeln.js";
import { abwesenheitAm } from "../../modules/einsatzsteuerung/logic.js";

const H = vi.hoisted(() => ({ schalter: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => H.schalter[d] === "an" }));
const m = await import("../../modules/abwesenheit/krankOffenHinweis.js").catch(() => ({}));

const K = (extra) => ({ id: "k1", typ: "krank", name: "Testa Muster", status: "eingereicht", von: "2026-12-01", bis: "2026-12-03",
  grund: "Grippe erfunden", fileId: "f-erfunden", ...extra });
const tag = (iso) => new Date(iso + "T00:00:00");   // la Date d'une cellule du plan (dayDate : minuit local)
beforeEach(() => { H.schalter = {}; });

describe("C21 · « Krankmeldung offen » au plan, sans exclusion", () => {
  it("AN : la marque sur chaque jour de la période (eingereicht, in_pruefung, rueckfrage), pas avant ni après", () => {
    H.schalter["plan:krank_offen_hinweis_1130"] = "an";
    for (const status of ["eingereicht", "in_pruefung", "rueckfrage"]) {
      const l = [K({ status })];
      expect(m.krankOffenHinweis(l, "Testa Muster", tag("2026-12-01")), status).toBe("Krankmeldung offen");
      expect(m.krankOffenHinweis(l, "testa muster ", tag("2026-12-03")), status).toBe("Krankmeldung offen");
      expect(m.krankOffenHinweis(l, "Testa Muster", tag("2026-11-30")), status).toBe(null);
      expect(m.krankOffenHinweis(l, "Testa Muster", tag("2026-12-04")), status).toBe(null);
    }
    expect(m.krankOffenHinweis([K({ bis: undefined })], "Testa Muster", "2026-12-01")).toBe("Krankmeldung offen");
  });

  it("AUS (défaut) : aucune marque", () => {
    expect(m.krankOffenHinweis([K()], "Testa Muster", tag("2026-12-02"))).toBe(null);
    expect(m.krankOffenAm([K()], "Testa Muster", tag("2026-12-02"))).toBe(false);
  });

  it("AN : rien pour une Krankmeldung tranchée, archivée, masquée (« abwesend »), un Urlaub, une autre personne", () => {
    H.schalter["plan:krank_offen_hinweis_1130"] = "an";
    const d = tag("2026-12-02");
    for (const a of [K({ status: "genehmigt" }), K({ status: "abgelehnt" }), K({ status: "storniert" }), K({ deletedAt: "2026-12-01T08:00:00Z" }),
      K({ typ: "abwesend" }), K({ typ: "urlaub" }), K({ name: "Erfa Beispiel" }), K({ von: "kaputt" })])
      expect(m.krankOffenHinweis([a], "Testa Muster", d), JSON.stringify(a)).toBe(null);
    // une absence déjà accordée ce jour-là porte déjà sa marque : pas de seconde
    expect(m.krankOffenHinweis([K()], "Testa Muster", d, { abwesend: "Krank" })).toBe(null);
  });

  it("le fait seul : ni motif, ni pièce, ni diagnostic dans la marque", () => {
    H.schalter["plan:krank_offen_hinweis_1130"] = "an";
    const w = m.krankOffenHinweis([K()], "Testa Muster", tag("2026-12-02"));
    expect(w).toBe(m.KRANK_OFFEN_TEXT);
    expect(w).not.toMatch(/Grippe|erfunden|f-erfunden/);
  });

  it("AUCUNE EXCLUSION : sous AN, une Krankmeldung non tranchée n'est ni absente au plan, ni bloquée à la porte", () => {
    H.schalter["plan:krank_offen_hinweis_1130"] = "an";
    const l = [K()];
    expect(abwesenheitInKraft(l[0])).toBe(false);
    expect(isAbsent(buildAbsences(l), "Testa Muster", tag("2026-12-02"))).toBeFalsy();
    expect(abwesenheitAm(l, { id: "m-1", name: "Testa Muster" }, "2026-12-02")).toBe(null);
    // accordée : l'exclusion d'hier, inchangée
    const g = [K({ status: "genehmigt" })];
    expect(isAbsent(buildAbsences(g), "Testa Muster", tag("2026-12-02"))).toBe("Krank");
    expect(abwesenheitAm(g, { id: "m-1", name: "Testa Muster" }, "2026-12-02")).toMatchObject({ id: "k1" });
  });

  it("le jour de la cellule, sous le fuseau du poste ; l'interrupteur et son mot", () => {
    H.schalter["plan:krank_offen_hinweis_1130"] = "an";
    expect(m.KRANK_OFFEN_HINWEIS).toBe("plan:krank_offen_hinweis_1130");
    // une cellule du 25.10.2026 (bascule d'heure) : le jour reste le 25
    expect(m.krankOffenHinweis([K({ von: "2026-10-25", bis: "2026-10-25" })], "Testa Muster", tag("2026-10-25"))).toBe("Krankmeldung offen");
    expect(m.krankOffenHinweis([K({ von: "2026-10-25", bis: "2026-10-25" })], "Testa Muster", tag("2026-10-26"))).toBe(null);
    expect(m.krankOffenAm(null, "Testa Muster", "2026-12-02")).toBe(false);
  });
});
