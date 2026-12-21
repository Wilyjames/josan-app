// ============================================================
//  M2.chef-serveur-2 · AUS-01 (11.11.2026) — LA CLÉ D'APP_STATE NE SE RENOMME PAS.
//  Repris du banc rouge de l'audit (origin/m2/audit-serveur-1111 :
//  aus-01-schluessel-umbenennen.rouge.test.js, 4/4 rouges sur 32i).
//  Migration : supabase/migrations/20261111429000_m2_app_state_key_unveraenderlich.sql.
//  Fiche : docs/schalter/app-state-key-unveraenderlich.md.
//
//  AUS (aucune entrée read_from["app_state.key_unveraenderlich"]) : l'état
//    d'aujourd'hui, DOCUMENTÉ : le renommage passe ({code:"ok", reste:0}).
//  EIN : renommage refusé (42501) pour chaque profil Dispo de l'audit (TL, EL,
//    Lohn, Vw, KS, FP, Mat, UK, GF) ; écriture de VALUE inchangée ; MA refusée
//    comme avant ; service_role, postgres et une fonction DEFINER passent.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261111429000_m2_app_state_key_unveraenderlich.sql";
const TRG = "trg_000_app_state_key_unveraenderlich";
const PLAN = "plan:week:2099-01-05";

// Les 4 cas de l'audit (mot pour mot), puis les 5 autres profils mesurés.
const AUDIT = [
  { rolle: "teamleiter", key: "state:dokumente", ziel: PLAN, wert: [{ id: "dok-aus01-1", mitarbeiterId: "ma-erfunden-1", titel: "Unterweisung erfunden" }, { id: "dok-aus01-2", mitarbeiterId: "ma-erfunden-2", titel: "Schein erfunden" }] },
  { rolle: "einsatzleiter", key: "state:ln", ziel: PLAN, wert: [{ id: "ln-aus01-1", maId: "ma-erfunden-1", datum: "2026-11-02" }] },
  { rolle: "lohn", key: "state:lohnsaetze", ziel: PLAN, wert: { "ma-erfunden-1": { satz: 1 } } },
  { rolle: "verwaltung", key: "state:verwaltung", ziel: PLAN, wert: { maDokumente: [], dokumentTypen: [] } },
];
const ALLE = [
  ...AUDIT,
  { rolle: "kraftstoff", key: "state:koordination", ziel: PLAN, wert: { eintraege: [{ id: "ko-aus01-1", text: "erfunden" }] } },
  { rolle: "fuhrpark", key: "state:fuhrpark", ziel: PLAN, wert: { fahrzeuge: [{ id: "fz-aus01-1", kennzeichen: "XX-AA 1" }] } },
  { rolle: "material", key: "state:material", ziel: PLAN, wert: { artikel: [{ id: "mat-aus01-1", name: "Helm erfunden" }] } },
  { rolle: "unterkunft", key: "state:unterkunft", ziel: "demo:state:dokumente", wert: { unterkuenfte: [{ id: "uk-aus01-1", name: "Pension erfunden" }] } },
  { rolle: "chefin", key: "state:abschluss", ziel: PLAN, wert: { "2026-10": { zu: false } } },
];

let db;
const ein = () => db.query(`update public.app_config set value = value || '{"app_state.key_unveraenderlich": "ein"}'::jsonb where key = 'read_from'`);
const aus = () => db.query(`update public.app_config set value = value - 'app_state.key_unveraenderlich' where key = 'read_from'`);
async function legen(key, wert, ziel) {
  await db.query("delete from public.app_state where key in ($1, $2)", [key, ziel]);
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [key, JSON.stringify(wert)]);
}
const anzahl = async (k) => (await db.query("select count(*)::int n from public.app_state where key = $1", [k])).rows[0].n;
async function umbenennen(rolle, key, ziel) {
  const c = await code(als(db, rolle, () => db.query("update public.app_state set key = $2 where key = $1", [key, ziel])));
  return { code: c, reste: await anzahl(key) };
}
const trgZahl = async () => (await db.query("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal")).rows[0].n;

describe("AUS-01 — la clé d'app_state ne se renomme pas (interrupteur read_from)", () => {
  beforeAll(async () => { db = await basisAufbauen(); }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  it("structure : trg_000 BEFORE UPDATE OF key, ligne, premier des trg_* ; fonction INVOKER, search_path figé, sans EXECUTE public/anon/authenticated", async () => {
    const t = (await db.query(`select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname like 'trg\\_%' order by tgname collate "C" limit 1`)).rows[0];
    expect(t.tgname).toBe(TRG);
    expect(t.d).toMatch(/BEFORE UPDATE OF key ON public\.app_state FOR EACH ROW EXECUTE FUNCTION app_state_key_unveraenderlich\(\)/);
    const f = (await db.query(`select prosecdef, proconfig, has_function_privilege('authenticated', oid, 'execute') au, has_function_privilege('anon', oid, 'execute') an
      from pg_proc where oid = 'public.app_state_key_unveraenderlich()'::regprocedure`)).rows[0];
    expect(f).toEqual({ prosecdef: false, proconfig: ["search_path=public, pg_temp"], au: false, an: false });
    const h = (await db.query(`select prosecdef, proconfig, has_function_privilege('anon', oid, 'execute') an from pg_proc where oid = 'public.app_state_key_unveraenderlich_ein()'::regprocedure`)).rows[0];
    expect(h).toEqual({ prosecdef: true, proconfig: ["search_path=public, pg_temp"], an: false });
    // sonde : le jumeau sur dokumente_wache_probe est posé, parité intacte
    const p = (await db.query("select public.dokumente_probe_paritaet() p")).rows[0].p;
    expect({ fehlt: p.fehlt, zuviel: p.zuviel }).toEqual({ fehlt: [], zuviel: [] });
  });

  describe("AUS (aujourd'hui) — le rouge de l'audit, reproduit et documenté", () => {
    beforeAll(async () => { await aus(); });
    for (const f of ALLE) {
      it(`${f.rolle} : update key '${f.key}' → '${f.ziel}' PASSE (DELETE déguisé : le domaine disparaît)`, async () => {
        await legen(f.key, f.wert, f.ziel);
        const r = await als(db, f.rolle, async () => (await db.query("select public.app_state_schreibbar($1) a, public.app_state_schreibbar($2) b", [f.key, f.ziel])).rows[0]);
        expect(r).toEqual({ a: true, b: true });
        expect(await umbenennen(f.rolle, f.key, f.ziel)).toEqual({ code: "ok", reste: 0 });
        expect(await anzahl(f.ziel)).toBe(1);
      }, 60000);
    }
    it("MA : refusé par sa propre garde (message d'aujourd'hui)", async () => {
      await legen("state:abschluss", { "2026-10": { zu: false } }, PLAN);
      let msg = "";
      await als(db, "ma", () => db.query("update public.app_state set key = $2 where key = $1", ["state:abschluss", PLAN])).catch((e) => { msg = `${e.code} ${e.message}`; });
      expect(msg).toBe("42501 Keine Berechtigung — das Mitarbeiterkonto benennt keinen Speicher um");
      expect(await anzahl("state:abschluss")).toBe(1);
    }, 60000);
  });

  describe("EIN — 42501 pour toute session authenticated", () => {
    beforeAll(async () => { await ein(); });
    afterAll(async () => { await aus(); });
    for (const f of ALLE) {
      it(`${f.rolle} : update key '${f.key}' → '${f.ziel}' refusé 42501, ${f.key} reste`, async () => {
        await legen(f.key, f.wert, f.ziel);
        let msg = "";
        await als(db, f.rolle, () => db.query("update public.app_state set key = $2 where key = $1", [f.key, f.ziel])).catch((e) => { msg = `${e.code} ${e.message}`; });
        expect(msg).toBe("42501 app_state : la clé ne se renomme pas");
        expect({ reste: await anzahl(f.key), ziel: await anzahl(f.ziel) }).toEqual({ reste: 1, ziel: 0 });
      }, 60000);
    }
    it("écriture de VALUE inchangée (même code AUS et EIN, et elle passe)", async () => {
      const out = {};
      for (const schalter of ["aus", "ein"]) {
        if (schalter === "aus") await aus(); else await ein();
        for (const f of ALLE) {
          await legen(f.key, f.wert, f.ziel);
          const c = await code(als(db, f.rolle, () => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [f.key, JSON.stringify(f.wert)])));
          const v = (await db.query("select version from public.app_state where key = $1", [f.key])).rows[0].version;
          (out[f.rolle] ||= {})[schalter] = { code: c, version: Number(v) };
        }
      }
      for (const f of ALLE) expect(out[f.rolle], f.rolle).toEqual({ aus: { code: "ok", version: 2 }, ein: { code: "ok", version: 2 } });
      // l'upsert PostgREST (src/supabase.js : upsert({ key, value, … })) récrit key = excluded.key : même clé, passe
      const u = await code(als(db, "teamleiter", () => db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set key = excluded.key, value = excluded.value, version = public.app_state.version + 1", ["state:dokumente", JSON.stringify(AUDIT[0].wert)])));
      expect(u).toBe("ok");
    }, 120000);
    it("MA : toujours 42501, la clé reste (le message est désormais celui de trg_000, qui passe avant)", async () => {
      await legen("state:abschluss", { "2026-10": { zu: false } }, PLAN);
      expect(await umbenennen("ma", "state:abschluss", PLAN)).toEqual({ code: "42501", reste: 1 });
    }, 60000);
    it("service_role, postgres et une fonction SECURITY DEFINER (propriétaire) renomment : passent", async () => {
      await legen("state:dokumente", AUDIT[0].wert, PLAN);
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
      await db.exec("set role service_role");
      let c; try { c = await code(db.query("update public.app_state set key = $2 where key = $1", ["state:dokumente", PLAN])); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
      expect({ c, alt: await anzahl("state:dokumente"), neu: await anzahl(PLAN) }).toEqual({ c: "ok", alt: 0, neu: 1 });

      expect(await code(db.query("update public.app_state set key = $2 where key = $1", [PLAN, "state:dokumente"]))).toBe("ok");   // postgres (migration, tâche)
      expect(await anzahl("state:dokumente")).toBe(1);

      // Aucun renommeur DEFINER n'existe dans l'arbre : on en pose un, pour prouver le critère current_user.
      await db.exec(`create function public.aus01_banc_definer_umbenennen(a text, b text) returns void language sql security definer set search_path = public, pg_temp
        as $$ update public.app_state set key = b where key = a $$;
        grant execute on function public.aus01_banc_definer_umbenennen(text, text) to authenticated;`);
      try {
        const d = await code(als(db, "teamleiter", () => db.query("select public.aus01_banc_definer_umbenennen($1, $2)", ["state:dokumente", PLAN])));
        expect({ d, alt: await anzahl("state:dokumente"), neu: await anzahl(PLAN) }).toEqual({ d: "ok", alt: 0, neu: 1 });
        // et le même geste en direct, même session : refusé
        await db.query("update public.app_state set key = 'state:dokumente' where key = $1", [PLAN]);
        expect(await umbenennen("teamleiter", "state:dokumente", PLAN)).toEqual({ code: "42501", reste: 1 });
      } finally { await db.exec("drop function public.aus01_banc_definer_umbenennen(text, text)"); }
    }, 60000);
  });

  it("rejouable, puis ROLLBACK : interrupteur retiré → l'état d'aujourd'hui ; retrait complet → 76 déclencheurs", async () => {
    const vorher = await trgZahl();
    await spielen(db, MIG);
    expect(await trgZahl()).toBe(vorher);
    await ein();
    await legen("state:ln", AUDIT[1].wert, PLAN);
    expect(await umbenennen("einsatzleiter", "state:ln", PLAN)).toEqual({ code: "42501", reste: 1 });
    await aus();   // retour arrière de la fiche
    expect(await umbenennen("einsatzleiter", "state:ln", PLAN)).toEqual({ code: "ok", reste: 0 });
    // retrait complet (fiche, § « Retrait ») : le catalogue d'avant
    await db.exec(`drop trigger if exists ${TRG} on public.app_state;
      select public.dokumente_probe_wachen_angleichen();
      drop function if exists public.app_state_key_unveraenderlich();
      drop function if exists public.app_state_key_unveraenderlich_ein();`);
    const p = (await db.query("select public.dokumente_probe_paritaet() p")).rows[0].p;
    expect({ fehlt: p.fehlt, zuviel: p.zuviel }).toEqual({ fehlt: [], zuviel: [] });
    expect(await trgZahl()).toBe(vorher - 1);
    await spielen(db, MIG);
    expect(await trgZahl()).toBe(vorher);
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql).toMatch(/perform public\.dokumente_probe_wachen_angleichen\(\);/);
  }, 120000);
});
