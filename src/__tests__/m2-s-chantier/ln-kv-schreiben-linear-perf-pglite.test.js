// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-02 (ln-06) : VERT D'APRÈS de la
//  migration 20261111421200 (app_state_feld_projizieren, branche « karte »,
//  linéaire). Deux mondes : SANS (avant) et AVEC (après). Même valeur gardée
//  (md5) ou même refus pour 4 profils Dispo, sur state:ln et
//  state:rechnungzuordnung. Aucune borne en ms : rapports.
//  Rouge d'avant : ln-kv-schreiben-perf-pglite (monde SANS 421200). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const MIG = "20261111421200_s_chantier_feldprojektion_karte_linear.sql";
let alt, neu;
const setzen = (db, k, v) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
function lnKarte(n) {
  const ln = {};
  for (let i = 0; i < n; i++) ln[`KW${10 + (i % 40)}-${Math.floor(i / 2000)}|${Math.floor(i / 7) % 60}-${i}|${i % 7}`] =
    { st: i % 5 ? "geprueft" : "hochgeladen", wer: "Bert Brandt", fileId: "f" + i, fname: "ln" + i + ".pdf", ts: "2026-10-20T08:00:00Z" };
  return ln;
}
function geste(ln) {
  const k0 = Object.keys(ln)[0];
  return { ...ln, [k0]: { ...ln[k0], st: "geprueft", pruefer: "Rita", pruefTs: "2026-11-01T08:00:00Z" },
    "KW43|0|1": { st: "hochgeladen", quelle: "ln_manager", wer: "Rita", fileId: "fa", fname: "a.pdf" } };
}
function rzKarte(n) {
  const rz = {};
  for (let i = 0; i < n; i++) rz[`KW${i % 50}-${i}|${i % 40}`] = { nr: "R-" + i, betrag: 100 + i, bestaetigt: true, von: "Rita", ts: "2026-10-01" };
  return rz;
}
async function schreibe(db, rolle, key, wert) {
  return als(db, rolle, async () => {
    await db.exec("begin");
    try {
      const t = performance.now();
      let r;
      try {
        await db.query("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
        r = (await db.query("select md5(value) m from public.app_state where key = $1", [key])).rows[0].m;
      } catch (e) { r = e.code; }
      return [Math.round(performance.now() - t), r];
    } finally { await db.exec("rollback"); }
  });
}
const ROLLEN = ["lnb", "lohn", "einsatzleiter", "teamleiter"];

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  for (const db of [alt, neu]) { await setzen(db, "state:ln", lnKarte(50)); await schreibe(db, "lnb", "state:ln", geste(lnKarte(50))); }
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-02 · écrire state:ln / state:rechnungzuordnung : linéaire, même résultat", () => {
  it("même valeur gardée (md5) ou même refus, 4 profils × state:ln (4000) et state:rechnungzuordnung (2000), avec et sans 421200", async () => {
    const out = {};
    for (const [name, db] of [["alt", alt], ["neu", neu]]) {
      const ln = lnKarte(4000); await setzen(db, "state:ln", ln);
      const rz = rzKarte(2000); await setzen(db, "state:rechnungzuordnung", rz);
      out[name] = {};
      for (const r of ROLLEN) out[name][r] = await schreibe(db, r, "state:ln", geste(ln));
      out[name].rz = await schreibe(db, "lnb", "state:rechnungzuordnung", { ...rz, "KW1|neu": { nr: "R-x", betrag: 1, bestaetigt: true } });
    }
    console.log("[S-CHANTIER-02] 4000/2000 avant (ms, md5|code) :", JSON.stringify(out.alt), "après :", JSON.stringify(out.neu));
    for (const k of [...ROLLEN, "rz"]) expect(out.neu[k][1], k).toBe(out.alt[k][1]);
    expect(out.alt.lnb[0] / Math.max(out.neu.lnb[0], 1)).toBeGreaterThan(8);
    expect(out.alt.rz[0] / Math.max(out.neu.rz[0], 1)).toBeGreaterThan(4);
  }, 300000);
  it("après : ×4 de Nachweise (1000 → 4000) → moins de ×8 de temps pour le LN-Manager ; idem rechnungzuordnung (500 → 2000)", async () => {
    const m = {};
    for (const n of [1000, 4000]) { const ln = lnKarte(n); await setzen(neu, "state:ln", ln); m["ln" + n] = await schreibe(neu, "lnb", "state:ln", geste(ln)); }
    for (const n of [500, 2000]) { const rz = rzKarte(n); await setzen(neu, "state:rechnungzuordnung", rz); m["rz" + n] = await schreibe(neu, "lnb", "state:rechnungzuordnung", { ...rz, "KW1|neu": { nr: "R-x", betrag: 1 } }); }
    console.log("[S-CHANTIER-02] après :", JSON.stringify(m));
    expect(m.ln4000[1]).toMatch(/^[0-9a-f]{32}$/);
    expect(m.ln4000[0] / Math.max(m.ln1000[0], 1)).toBeLessThan(8);
    expect(m.rz2000[0] / Math.max(m.rz500[0], 1)).toBeLessThan(8);
  }, 300000);
  it("la fonction garde ses attributs et ses droits (SECURITY DEFINER, STABLE, pas d'EXECUTE pour anon)", async () => {
    const r = (await neu.query(`select p.prosecdef s, p.provolatile v, has_function_privilege('anon', p.oid, 'execute') a
      from pg_proc p where p.oid = 'public.app_state_feld_projizieren(jsonb,jsonb,jsonb,text[])'::regprocedure`)).rows[0];
    const r0 = (await alt.query(`select p.prosecdef s, p.provolatile v, has_function_privilege('anon', p.oid, 'execute') a
      from pg_proc p where p.oid = 'public.app_state_feld_projizieren(jsonb,jsonb,jsonb,text[])'::regprocedure`)).rows[0];
    expect(r).toEqual(r0);
  });
});
