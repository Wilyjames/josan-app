// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-19 (PR-lohn-l-03, partie 1) :
//  migration 20261111421900. dokumente_offene_pflicht_zaehlen compte sans
//  construire la liste des têtes. PARITÉ : pour 16 rôles + MA (avec et sans
//  e16_01), le résultat = l'ancienne formule « r - 'liste' » de
//  dokumente_koepfe_stand_lesen(), sur le chemin de calcul et sur le chemin
//  du Kopf-Stand. Mesure avant/après, sans borne en ms. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const ALLE = [...DROLES, "ma"];
const ALT = "select r - 'liste' v from public.dokumente_koepfe_stand_lesen() r";
const NEU = "select public.dokumente_offene_pflicht_zaehlen() v";
let db;
const dok = (i) => ({ id: "d" + i, wurzel: "d" + i, vorlage: "ln", version: 1, zustand: "Entwurf",
  felder: { text: "x".repeat(200) }, unterschriften: i % 9 === 0 ? [{ maId: "anna-a", name: "Anna Arndt" }] : [],
  zuErgaenzen: i % 3 === 0 ? [{ feld: "kunde", label: "Kunde", pflicht: true }] : i % 3 === 1 ? [{ feld: "x", pflicht: false }] : [] });
const legen = (n) => db.query("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
  [JSON.stringify(Array.from({ length: n }, (_, i) => dok(i)))]);
async function paar(wer) { return als(db, wer, async () => [(await db.query(ALT)).rows[0].v, (await db.query(NEU)).rows[0].v]); }
const pfad = async () => (await db.query("select gueltig, je_fiche from public.dokumente_kopf_stand where key = 'state:dokumente'")).rows[0] || null;

beforeAll(async () => { db = await basisAufbauen(); }, 120000);
afterAll(async () => { await db?.close(); });

describe("S-CHANTIER-19 · dokumente_offene_pflicht_zaehlen = l'ancienne formule, sans la liste", () => {
  it("ligne absente : NULL pour tous, comme avant", async () => {
    for (const w of ALLE) { const [a, b] = await paar(w); expect(b, w).toEqual(a); }
  });
  it("parité 16 rôles + MA, avec e16_01 AUS puis EIN, sur l'état que les déclencheurs laissent (chemin noté)", async () => {
    await legen(300);
    const wege = [];
    for (const e16 of [false, true]) {
      await db.query("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e16_01'", [e16]);
      for (const w of ALLE) { const [a, b] = await paar(w); expect(b, `${w} e16=${e16}`).toEqual(a); }
      wege.push(JSON.stringify(await pfad()));
    }
    await db.query("update public.app_state_c15_schalter set scharf = false where tuer = 'e16_01'");
    console.log("[S-CHANTIER-19] Kopf-Stand vu :", wege.join(" / "), "· n master =", JSON.stringify((await paar("master"))[1]));
    expect((await paar("master"))[1].n).toBe(100);
  });
  it("parité aussi sur le chemin de CALCUL (Kopf-Stand absent ou périmé)", async () => {
    await db.exec("begin");
    try {
      await db.exec("delete from public.dokumente_kopf_stand where key = 'state:dokumente'");
      for (const w of ALLE) { const [a, b] = await paar(w); expect(b, w).toEqual(a); }
    } finally { await db.exec("rollback"); }
  });
  it("liste invalide (pas une liste) : même résultat qu'avant", async () => {
    await db.exec("begin");
    try {
      await db.exec(`set session_replication_role = replica; update public.app_state set value = '{"kein":"array"}' where key = 'state:dokumente'; set session_replication_role = origin`);
      await db.exec("delete from public.dokumente_kopf_stand where key = 'state:dokumente'");
      for (const w of ["master", "lohn", "ma"]) { const [a, b] = await paar(w); expect(b, w).toEqual(a); }
    } finally { await db.exec("rollback"); }
  });
  it("mesure (lohn, 3 000 fiches, chemin de calcul) : ancienne formule contre nouvelle — rapport, sans borne en ms", async () => {
    await legen(3000);
    await db.exec("begin");
    try {
      await db.exec("delete from public.dokumente_kopf_stand where key = 'state:dokumente'");
      const t = async (sql) => als(db, "lohn", async () => { await db.query(sql); const a = performance.now(); await db.query(sql); return performance.now() - a; });
      const vor = await t(ALT), nach = await t(NEU);
      console.log(`[S-CHANTIER-19] 3 000 fiches, lohn, chemin de calcul : ${vor.toFixed(0)} ms → ${nach.toFixed(0)} ms (×${(vor / nach).toFixed(1)})`);
      expect(vor / nach).toBeGreaterThan(1.5);
    } finally { await db.exec("rollback"); }
  }, 120000);
});
