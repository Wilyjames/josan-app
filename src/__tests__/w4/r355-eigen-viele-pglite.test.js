// ============================================================
//  R3.5.5 · EXT-27 · H4 (28.10.2026) — `app_state_eigen_viele_lesen` IST
//  BYTEGLEICH ZU N EINZELAUFRUFEN (Koordinator #35 6477781808).
//  Welt der boot-bank (scripts/r33/boot-bank/welt.mjs : alle Migrationen,
//  16 Konten, 25 plan:week-Schlüssel, die Startwelle in Demo-Form).
//   ① für JEDE der 16 Rollen : je Schlüssel der Batch-Antwort ::text gleich
//     app_state_eigen_lesen(key)::text (null ↔ JSON null) — alle Part-Schlüssel,
//     alle Wochen, ein fremder (state:abschluss), ein unbekannter ;
//   ② ein fremder / unbekannter Schlüssel : null, wie einzeln ; Duplikate
//     und NULL fallen weg ; leere / NULL-Liste : {} ;
//   ③ > 64 Schlüssel : 22023, nichts gelesen ;
//   ④ anon darf nicht ausführen ; EXECUTE nur authenticated, service_role ;
//     SECURITY INVOKER, STABLE.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { EIGEN_SCHLUESSEL } from "../../lib/kvEigen.js";

let db; let tags = [];
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => { ({ db, tags } = await weltBauen()); }, 300000);
afterAll(async () => { if (db) await db.close(); });

const schluessel = () => [...EIGEN_SCHLUESSEL.filter((k) => !k.endsWith("*")), ...tags.slice(0, 25).map((t) => "plan:week:" + t), "state:abschluss", "gibt:es:nicht"];

describe("R3.5.5 · H4 : app_state_eigen_viele_lesen = N × app_state_eigen_lesen", () => {
  it("die Welt trägt Wochen und Parts", () => {
    expect(tags.length).toBeGreaterThanOrEqual(17);
    expect(KONTEN).toHaveLength(16);
  });

  for (const k of KONTEN) {
    it(`① ${k.drole} : bytegleich, Schlüssel für Schlüssel`, async () => {
      const keys = schluessel();
      for (let i = 0; i < keys.length; i += 64) {
        const teil = keys.slice(i, i + 64);
        const r = await als(k.id, () => q(`select k, coalesce((public.app_state_eigen_lesen(k))::text, 'null') as einzeln,
            (public.app_state_eigen_viele_lesen($1::text[]) -> k)::text as viele
          from unnest($1::text[]) k`, [teil]));
        expect(r).toHaveLength(teil.length);
        for (const z of r) expect(z.viele, `${k.drole} ${z.k}`).toBe(z.einzeln);
      }
      // nicht trivial : der Mitarbeiter bekommt Parts, der Master die ganzen Werte
      if (k.drole === "mitarbeiter" || k.drole === "master") {
        const n = (await als(k.id, () => q("select count(*)::int n from jsonb_each(public.app_state_eigen_viele_lesen($1::text[])) e where e.value <> 'null'::jsonb", [keys.slice(0, 64)])))[0].n;
        expect(n, k.drole + " liest Parts").toBeGreaterThan(0);
      }
    }, 120000);
  }

  it("② fremd/unbekannt = null ; Duplikate und NULL weg ; leer = {}", async () => {
    const ma = KONTEN.find((k) => k.drole === "mitarbeiter");
    const r = (await als(ma.id, () => q("select public.app_state_eigen_viele_lesen($1::text[]) r", [["state:abschluss", "gibt:es:nicht", "state:abschluss", null]])))[0].r;
    expect(r).toEqual({ "state:abschluss": null, "gibt:es:nicht": null });
    expect((await als(ma.id, () => q("select public.app_state_eigen_viele_lesen('{}'::text[]) r")))[0].r).toEqual({});
    expect((await als(ma.id, () => q("select public.app_state_eigen_viele_lesen(null) r")))[0].r).toEqual({});
  });

  it("③ > 64 Schlüssel : 22023", async () => {
    const ma = KONTEN.find((k) => k.drole === "mitarbeiter");
    const viele = Array.from({ length: 65 }, (_, i) => "plan:week:x" + i);
    await expect(als(ma.id, () => q("select public.app_state_eigen_viele_lesen($1::text[])", [viele]))).rejects.toMatchObject({ code: "22023" });
    const genau = Array.from({ length: 64 }, (_, i) => "plan:week:x" + i);
    expect(Object.keys((await als(ma.id, () => q("select public.app_state_eigen_viele_lesen($1::text[]) r", [genau])))[0].r)).toHaveLength(64);
  });

  it("④ Rechte : anon nein, authenticated ja ; INVOKER, STABLE", async () => {
    const [f] = await q(`select p.prosecdef, p.provolatile,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('service_role', p.oid, 'execute') svc
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'app_state_eigen_viele_lesen'`);
    expect(f).toEqual({ prosecdef: false, provolatile: "s", anon: false, auth: true, svc: true });
  });
});
