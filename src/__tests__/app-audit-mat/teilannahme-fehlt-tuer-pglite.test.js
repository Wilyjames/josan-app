// ============================================================
//  APP-AUDIT MAT (28.11.2026) — « Der Rest fehlt » passe-t-il la porte étroite ?
//  Prod : material:uebergabe_tuer = an, material_teilannahme_fehlt = an.
//  Le client (repository.js#uebergabeBestaetigen) pose `empfangRestFehlt` sur la
//  remise et `fehltLautMa` sur le reliquat ; il les envoie par
//  material_uebergabe_beantworten. La porte ne garde que sa liste blanche.
//  Conséquence lue dans le code : la marque « fehlt laut MA · gesperrt »
//  (ausgabeRueckgabe.js) disparaît, et annahmeKorrigieren rend le reliquat
//  manquant DISPONIBLE (korrFehlt lit alt.empfangRestFehlt). Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BERTA_U, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__appAuditMatFehlt || (globalThis.__appAuditMatFehlt = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { G } = globalThis.__appAuditMatFehlt || (globalThis.__appAuditMatFehlt = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);

const depot = () => { const v = START(); v.bewegungen.push({ id: "b-depot", artikelId: "art-aud", typ: "ausgabe", menge: 4, baustelle: BS,
  wer: "Lager Test", empfaenger: "Berta Probe", empfaengerId: "ma-berta", uebergabeArt: "depot", uebergabe: "abgelegt",
  ablageOrt: "Container", zustand: "einsatzbereit", ts: "2026-11-27T08:00:00.000Z" }); return v; };
// exactement ce que uebergabeBestaetigen envoie (annahme teilweise 3/4, case « Der Rest fehlt » cochée)
const NEU = { id: "b-depot", artikelId: "art-aud", typ: "ausgabe", menge: 4, baustelle: BS, uebergabeArt: "depot",
  annahme: "teilweise", mengeErhalten: 3, empfangBestaetigt: true, empfangBestaetigtVon: "Berta Probe",
  empfangZustand: "einsatzbereit", empfangNotiz: "1 fehlt", empfangMaengel: null, empfangFotoId: null, empfangFotoName: null,
  empfangBestaetigtTs: "2026-11-28T08:00:00.000Z", empfangRestFehlt: true };
const RUECK = { id: "r-rest", artikelId: "art-aud", typ: "rueckgabe", menge: 1, baustelle: BS, wer: "Berta Probe", einheitNr: null,
  zustand: "defekt", notiz: "Teilannahme — 1 fehlt (fehlt laut MA — gesperrt, nicht verfügbar, bis das Lager entscheidet)",
  quelle: "teilannahme", fehltLautMa: true, annahmeVon: "b-depot", ts: "2026-11-28T08:00:00.000Z" };

beforeAll(async () => {
  await W.aufbauen(depot());
  await W.schalter("material.ma_bewegungen_eng", "ein");
  await W.schalter("material:uebergabe_tuer", "an");
  await W.schalter("material_teilannahme_fehlt", "an");
}, 300000);
afterAll(async () => { await W.abbauen(); });

describe("APP-AUDIT MAT · Teilannahme « Der Rest fehlt » par la porte étroite", () => {
  it("la porte garde les deux marques du MA (empfangRestFehlt, fehltLautMa)", async () => {
    await W.setzen(depot());
    const r = await W.rpc(BERTA_U, "material_uebergabe_beantworten", { p_id: "b-depot", p_neu: NEU, p_dazu: [RUECK], p_audit: null });
    expect(r.error, JSON.stringify(r.error)).toBeNull();
    const s = await W.server();
    const aus = s.bewegungen.find((b) => b.id === "b-depot");
    const rest = s.bewegungen.find((b) => b.id === "r-rest");
    expect(aus.annahme).toBe("teilweise");
    expect(rest && rest.zustand).toBe("defekt");
    expect(aus.empfangRestFehlt, "marque de la remise").toBe(true);
    expect(rest.fehltLautMa, "marque du reliquat").toBe(true);
  }, 300000);

  it("conséquence au Lager : la correction de l'Annahme garde le reliquat manquant gesperrt", async () => {
    await W.setzen(depot());
    expect((await W.rpc(BERTA_U, "material_uebergabe_beantworten", { p_id: "b-depot", p_neu: NEU, p_dazu: [RUECK], p_audit: null })).error).toBeNull();
    const M = await W.mona();
    const g = await W.geste(() => M.M.annahmeKorrigieren("b-depot", { annahme: "teilweise", mengeErhalten: 2, grund: "nachgezählt" }, "Mona Lager", { rolle: "material" }));
    expect(g.fehler).toBeNull();
    const neu = g.s.bewegungen.filter((b) => b.annahmeVon === "b-depot" && b.typ === "rueckgabe");
    expect(neu).toHaveLength(1);
    expect(neu[0].menge).toBe(2);
    expect(neu[0].zustand, "le reliquat manquant ne redevient pas disponible").toBe("defekt");
    expect(neu[0].fehltLautMa).toBe(true);
  }, 300000);

  it("témoins : sans case cochée, clé éteinte, ou sans reliquat — la porte n'invente aucune marque", async () => {
    const faelle = [
      [{ ...NEU, empfangRestFehlt: undefined }, [{ ...RUECK, fehltLautMa: undefined, zustand: "einsatzbereit" }], null],
      [NEU, [RUECK], "aus"],
      [{ ...NEU, mengeErhalten: 3 }, [{ ...RUECK, quelle: "annahme_abgelehnt" }], null],
    ];
    for (const [neu, dazu, aus] of faelle) {
      await W.setzen(depot());
      if (aus) await W.schalter("material_teilannahme_fehlt", null);
      const r = await W.rpc(BERTA_U, "material_uebergabe_beantworten", { p_id: "b-depot", p_neu: neu, p_dazu: dazu, p_audit: null });
      if (aus) await W.schalter("material_teilannahme_fehlt", "an");
      expect(r.error, JSON.stringify(r.error)).toBeNull();
      const s = await W.server();
      expect(s.bewegungen.find((b) => b.id === "b-depot").empfangRestFehlt).toBeUndefined();
      expect(s.bewegungen.find((b) => b.id === "r-rest").fehltLautMa).toBeUndefined();
    }
  }, 300000);
});
