// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-09 (pd-04) : migration 20261111421700.
//  akten_zeilen_setzen / dossiers_zeilen_setzen : le rejeu d'une geste déjà
//  appliquée est « ok, schon », sans écriture ; un vrai conflit reste un conflit ;
//  la garde (RLS) ne change pas. Rouge d'avant : pd-projekte-rechte-pglite
//  (monde SANS 421700). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261111421700_s_chantier_zeilen_setzen_wiederholung_schon.sql";
const A = (n, o = {}) => ({ nummer: n, schluessel: ["n:" + n.toLowerCase()], baustelle: "Baustelle " + n, kunde: "Kunde X", angelegtAm: "2026-11-01T10:00:00.000Z", geaendertAm: "2026-11-01T10:00:00.000Z", pruefungen: {}, ...o });
const AKTEN = { eintraege: [A("AK-2026-0001"), A("AK-2026-0002")] };
let alt, neu;

async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:akten', $1, 1)", [JSON.stringify(AKTEN)]);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.akten":"ein"}'::jsonb)
                 on conflict (key) do update set value = public.app_config.value || '{"schreib_zeile.akten":"ein"}'::jsonb`);
}
/** Une suite d'appels dans la session de `wer`, transaction annulée ; rend [résultat court…, version finale]. */
async function folge(db, wer, aufrufe) {
  await db.exec("begin");
  try {
    const out = await als(db, wer, async () => {
      const r = [];
      for (const aend of aufrufe) {
        await db.exec("savepoint s");
        try { const x = (await db.query("select public.akten_zeilen_setzen('state:akten', $1::jsonb) r", [JSON.stringify(aend)])).rows[0].r; r.push(x.ok ? (x.schon ? "schon v" : "ok v") + x.version : x.grund); }
        catch (e) { await db.exec("rollback to savepoint s"); r.push(e.code); }
      }
      return r;
    });
    out.push((await db.query("select version from public.app_state where key = 'state:akten'")).rows[0].version);
    return out;
  } finally { await db.exec("rollback"); }
}
const a0 = AKTEN.eintraege[0];
const UMB = [{ teil: "", id: a0.nummer, alt: a0, neu: JSON.stringify({ ...a0, baustelle: "UMBENANNT" }) }];
const NEU = [{ teil: "", id: "AK-2026-0003", alt: null, neu: JSON.stringify(A("AK-2026-0003")) }];
const ANDERS = [{ teil: "", id: a0.nummer, alt: a0, neu: JSON.stringify({ ...a0, baustelle: "ANDERS" }) }];

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 240000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-09 · akten_zeilen_setzen : le rejeu est « schon »", () => {
  it("AVANT (SANS 421700) : rejeu d'une modification et d'une création = konflikt", async () => {
    expect(await folge(alt, "master", [UMB, UMB, NEU, NEU])).toEqual(["ok v2", "konflikt", "ok v3", "konflikt", 3]);
  });
  it("APRÈS : rejeu = « schon », sans écriture (la version ne bouge pas)", async () => {
    expect(await folge(neu, "master", [UMB, UMB, NEU, NEU])).toEqual(["ok v2", "schon v2", "ok v3", "schon v3", 3]);
  });
  it("APRÈS : un vrai conflit reste un conflit (deux profils, deux valeurs différentes depuis la même base)", async () => {
    expect(await folge(neu, "master", [UMB, ANDERS])).toEqual(["ok v2", "konflikt", 2]);
  });
  it("APRÈS : la garde est la même qu'avant pour les 16 rôles (premier envoi d'une modification)", async () => {
    for (const w of [...DROLES, "ma"]) expect((await folge(neu, w, [UMB]))[0], w).toBe((await folge(alt, w, [UMB]))[0]);
  });
  it("APRÈS : qui est refusé la première fois l'est aussi au rejeu (pas de « schon » pour qui ne peut pas écrire)", async () => {
    const r = await folge(neu, "qm", [UMB, UMB]);
    expect(r[0]).not.toMatch(/^ok/);
    expect(r[1]).not.toMatch(/^schon|^ok/);
  });
});
