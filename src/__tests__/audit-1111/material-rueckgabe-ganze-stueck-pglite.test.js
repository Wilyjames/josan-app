// ============================================================
//  AUDIT 1111 · MATERIAL C2 (MAJEURE) — banc serveur, pglite, sous RLS.
//  Cas « C2 » du banc rouge de l'audit (origin/m2/audit-material-1111 @0e4b2095da) ;
//  correctif 20261111429320, interrupteur read_from["material.rueckgabe_ganze_stueck"]
//  (fiche docs/schalter/material-rueckgabe-ganze-stueck.md).
//  Faute : material_rueckgabe_einreichen accepte 0,5 sur un article en Stück ;
//  le client corrigé la refuse (logic.js mengeGanzFehler / rueckgabeFehler).
//  ① AUS (défaut) : 0,5 passe (l'état d'aujourd'hui, documenté).
//  ② EIN : 0,5 Stück refusé 22023, rien écrit ; témoins : 1 Stück, 2,5 m, le
//     reste fractionnaire rendu en entier (comme rueckgabeFehler), le vrai client.
//  ③ rejouable, ROLLBACK.  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { werkbank, START, BERTA_U, BS } from "./_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__auditMatGanz || (globalThis.__auditMatGanz = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { G } = globalThis.__auditMatGanz || (globalThis.__auditMatGanz = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const SCHALTER = "material.rueckgabe_ganze_stueck";
const MIG = "20261111429320_m2_material_rueckgabe_ganze_stueck.sql";

const BASIS = () => { const v = START(); v.inventar.push({ id: "art-alt", name: "Aud-Alt", kategorie: "Sicherung", einheit: "Stk", bestand: 10, mindest: 1 });
  v.bewegungen.push(
    { id: "b-berta-kabel", artikelId: "art-kabel", typ: "ausgabe", menge: 10, baustelle: BS, wer: "Lager Test", empfaenger: "Berta Probe", empfaengerId: "ma-berta", ts: "2026-11-02T08:00:00.000Z" },
    // une donnée ancienne : 2,5 « Stk » dehors (d'avant P034-02)
    { id: "b-berta-alt", artikelId: "art-alt", typ: "ausgabe", menge: 2.5, baustelle: BS, wer: "Lager Test", empfaenger: "Berta Probe", empfaengerId: "ma-berta", ts: "2026-10-02T08:00:00.000Z" });
  return v; };
const R = (x) => ({ id: "r-aud-halb", artikelId: "art-aud", baustelle: BS, menge: 0.5, maId: "ma-berta", maName: "Berta Probe",
  fotoId: "file:aud", fotoName: "r.jpg", zustand: "einsatzbereit", createdAt: "2026-11-11T10:00:00.000Z", ...x });
const einreichen = async (r) => {
  const a = await W.rpc(BERTA_U, "material_rueckgabe_einreichen", { p_rueckgabe: r, p_audit: null });
  return { error: a.error, s: await W.server() };
};

beforeAll(async () => { await W.aufbauen(BASIS()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("AUDIT-MAT C2 ① · AUS (défaut) : l'état d'aujourd'hui", () => {
  it("menge 0.5 sur Aud-Kegel (Stück) PASSE (la faute de l'audit, inchangée à AUS)", async () => {
    await W.schalter(SCHALTER, null);
    await W.setzen(BASIS());
    const x = await einreichen(R());
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.s.rueckgaben.some((y) => y.id === "r-aud-halb")).toBe(true);
  }, 300000);
});

describe("AUDIT-MAT C2 ② · EIN : la RPC material_rueckgabe_einreichen refuse une demi-pièce sur un article en Stück", () => {
  beforeAll(async () => { await W.schalter(SCHALTER, "ein"); });

  it("menge 0.5 sur Aud-Kegel (Stück) → refusée 22023, rien écrit", async () => {
    await W.setzen(BASIS());
    const x = await einreichen(R());
    expect(x.error && { code: x.error.code, message: x.error.message }).toEqual({ code: "22023", message: "Stückzahl muss eine ganze Zahl sein" });
    expect(x.s.rueckgaben.some((y) => y.id === "r-aud-halb"), JSON.stringify(x.error)).toBe(false);
  }, 300000);

  it("témoins : 1 Stück passe ; 2,5 m (unité au mètre) passe ; le reste ancien de 2,5 Stk se rend EN ENTIER, 0,5 Stk non", async () => {
    await W.setzen(BASIS());
    let x = await einreichen(R({ id: "r-eins", menge: 1 }));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    x = await einreichen(R({ id: "r-kabel", artikelId: "art-kabel", menge: 2.5 }));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    x = await einreichen(R({ id: "r-alt-halb", artikelId: "art-alt", menge: 0.5 }));
    expect(x.error && x.error.code).toBe("22023");
    x = await einreichen(R({ id: "r-alt-ganz", artikelId: "art-alt", menge: 2.5 }));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.s.rueckgaben.map((y) => y.id).sort()).toEqual(["r-alt-ganz", "r-eins", "r-kabel"]);
  }, 300000);

  it("vrai client (rueckgabeEinreichen) : 1 Stück arrive en Prüfung", async () => {
    await W.setzen(BASIS());
    const B = await W.berta();
    const g = await W.geste(() => B.M.rueckgabeEinreichen({ artikelId: "art-aud", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Probe",
      fotoId: "file:aud-c", fotoName: "r.jpg", zustand: "einsatzbereit" }));
    expect(g.fehler).toBeNull();
    expect(g.s.rueckgaben.find((y) => y.id === (g.wert && g.wert.id)).status).toBe("pruefung");
  }, 300000);
});

describe("AUDIT-MAT C2 ③ · rejouable, ROLLBACK", () => {
  it("429320 rejouée : fonction identique ; AUS rend l'état d'aujourd'hui", async () => {
    const lire = async () => (await W.admin("select pg_get_functiondef('public.material_rueckgabe_einreichen(jsonb, jsonb)'::regprocedure) d"))[0].d;
    const a = await lire();
    expect(a).toContain("20261111429320 C2");
    await spielen(G.db, MIG);
    expect(await lire()).toBe(a);
    await W.schalter(SCHALTER, null);
    await W.setzen(BASIS());
    expect((await einreichen(R())).error).toBeNull();
  }, 300000);
});
