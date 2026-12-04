// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — le NUMÉRO de LN : 20261203004200_ln_nummer.sql, côté compteur.
//  ① ln_nummer_ziehen : compteur par projet ET par année (1, 2, 3 … ; un autre projet repart à 1) ;
//  ② deux tirages concurrents → deux numéros distincts (aucun doublon, aucun trou) ;
//  ③ l'année change → le compteur repart à 0001 ; l'ancienne année continue où elle était ;
//  ④ droits : sans le droit d'écrire les LN → 42501 ; projet non Büro / sans lettre → P0002 ; forme → 22023 ;
//  ⑤ AUS (clé absente / autre valeur) : 55000, RIEN n'est écrit ; ⑥ forme (DEFINER, search_path vide, droits) ;
//  ⑦ inverse : 55000 sous la clé « an », sinon retire les fonctions et GARDE le compteur.
//  Monde = toutes les migrations + seed + droits de PRODUCTION, 16 rôles (droits-fuites/_basis.js). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, DROLES, KONTEN } from "../../../__tests__/droits-fuites/_basis.js";
import { lnNummerFormat } from "../lnNummer.js";

const MIG = "20261203004200_ln_nummer.sql";
const INVERSE = path.join(process.cwd(), "supabase/rollback/20261203004200_ln_nummer_inverse.sql");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function kode(wer, fn) {
  await db.exec("savepoint of1n");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint of1n"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const an = () => q(`insert into public.app_config (key, value) values ('read_from', '{"ln:projekt_buero_1203":"an"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`);
const ziehen = (projekt, jahr) => async () => (await q("select public.ln_nummer_ziehen($1, $2) n", [projekt, jahr]))[0].n;
const zaehler = async () => q("select projekt_key, jahr, n from public.ln_nummer_zaehler order by projekt_key, jahr");

const PROJEKTE = [
  { id: "pf", titel: "Erfunden Mühlberg", ln_modus: "infrago_buero", ln_buchstabe: "F" },
  { id: "pk", titel: "Erfunden Kaiserlei", ln_modus: "infrago_buero", ln_buchstabe: "K" },
  { id: "pz", titel: "Büro ohne Buchstabe", ln_modus: "infrago_buero" },
  { id: "ps", titel: "Standard mit Buchstabe", ln_buchstabe: "S" },
];

beforeAll(async () => {
  db = await basisAufbauen();
  await q("insert into public.app_state (key, value, version) values ('state:projekte', $1, 1)", [JSON.stringify(PROJEKTE)]);
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("① compteur par projet et par année", () => {
  it("F : 1, 2, 3 ; K repart à 1 ; le format client donne F-2026-0001 …", async () => {
    const r = await probe(async () => {
      await an();
      const out = [];
      for (const [p, j] of [["pf", 2026], ["pf", 2026], ["pk", 2026], ["pf", 2026]]) out.push(await kode("master", ziehen(p, j)));
      return { out, z: await zaehler() };
    });
    expect(r.out).toEqual([1, 2, 1, 3]);
    expect(r.z).toEqual([{ projekt_key: "pf", jahr: 2026, n: 3 }, { projekt_key: "pk", jahr: 2026, n: 1 }]);
    expect(r.out.map((n, i) => lnNummerFormat(["F", "F", "K", "F"][i], 2026, n))).toEqual(["F-2026-0001", "F-2026-0002", "K-2026-0001", "F-2026-0003"]);
  });
  it("jamais réutilisé : le compteur ne fait que monter (aucun chemin pour le redescendre)", async () => {
    const r = await probe(async () => {
      await an();
      const a = await kode("chefin", ziehen("pf", 2026));
      const b = await kode("chefin", ziehen("pf", 2026));
      return [a, b];
    });
    expect(r[1]).toBe(r[0] + 1);
  });
});

describe("② concurrence", () => {
  it("deux tirages lancés ensemble → deux numéros distincts ; vingt ensemble → 1..20 sans doublon", async () => {
    const r = await probe(async () => {
      await an();
      return kode("master", async () => {
        const zwei = await Promise.all([ziehen("pf", 2027)(), ziehen("pf", 2027)()]);
        const zwanzig = await Promise.all(Array.from({ length: 20 }, () => ziehen("pk", 2027)()));
        return { zwei, zwanzig };
      });
    });
    expect(new Set(r.zwei).size).toBe(2);
    expect([...r.zwei].sort()).toEqual([1, 2]);
    expect([...r.zwanzig].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });
  it("le tirage est UNE instruction INSERT … ON CONFLICT … DO UPDATE … RETURNING (atomique sur la ligne)", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(s).toMatch(/insert into public\.ln_nummer_zaehler[\s\S]*?on conflict \(projekt_key, jahr\) do update set n = z\.n \+ 1[\s\S]*?returning z\.n/);
  });
});

describe("③ l'année change", () => {
  it("2026 : 1, 2 ; 2027 : repart à 1 (F-2027-0001) ; 2026 continue à 3", async () => {
    const r = await probe(async () => {
      await an();
      const out = [];
      for (const j of [2026, 2026, 2027, 2026, 2027]) out.push(await kode("master", ziehen("pf", j)));
      return out;
    });
    expect(r).toEqual([1, 2, 1, 3, 2]);
    expect(lnNummerFormat("F", 2027, r[2])).toBe("F-2027-0001");
  });
});

describe("④ droits et formes", () => {
  it("qui a schreiben.ln tire ; les autres (Mitarbeiter compris) → 42501 ; rien n'est écrit pour eux", async () => {
    const out = {}, recht = {};
    for (const d of [...DROLES, "ma"]) {
      out[d] = await probe(async () => { await an(); return kode(d, ziehen("pf", 2026)); });
      recht[d] = await probe(() => kode(d, async () => (await q("select coalesce(public.hat_recht('schreiben.ln'), false) r"))[0].r));
    }
    expect(out.ma).toBe("42501");
    expect(out.master).toBe(1);
    expect(out.lnb).toBe(1);
    for (const d of Object.keys(out)) expect(out[d], d).toBe(recht[d] === true ? 1 : "42501");
    expect(Object.values(out).filter((x) => x === "42501").length).toBeGreaterThan(0);
    const z = await probe(async () => { await an(); await kode("ma", ziehen("pf", 2026)); return zaehler(); });
    expect(z).toEqual([]);
  });
  it("sans session (claims authenticated sans sub) → 42501", async () => {
    const r = await probe(async () => {
      await an();
      await db.exec("savepoint s");
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "authenticated" })]);
      await db.exec("set role authenticated");
      let c; try { await ziehen("pf", 2026)(); c = "ok"; } catch (e) { c = e.code; await db.exec("rollback to savepoint s"); }
      await db.exec("reset role");
      return c;
    });
    expect(r).toBe("42501");
  });
  it("projet Büro sans lettre, projet Standard avec lettre, projet inconnu → P0002 ; année / clé hors forme → 22023", async () => {
    const out = {};
    for (const [k, p, j] of [["ohne", "pz", 2026], ["standard", "ps", 2026], ["unbekannt", "px", 2026], ["jahr", "pf", 1999], ["jahr2", "pf", 3000], ["key", "p f'", 2026]]) {
      out[k] = await probe(async () => { await an(); return kode("master", ziehen(p, j)); });
    }
    expect(out).toEqual({ ohne: "P0002", standard: "P0002", unbekannt: "P0002", jahr: "22023", jahr2: "22023", key: "22023" });
  });
  it("la table du compteur : une session ne la lit ni ne l'écrit directement (RLS sans policy ; seul le tirage y va)", async () => {
    const r = await probe(async () => {
      await an(); await kode("master", ziehen("pf", 2026));
      return {
        lesen: await kode("master", async () => (await q("select n from public.ln_nummer_zaehler")).length),
        schreiben: await kode("master", async () => (await q("insert into public.ln_nummer_zaehler (projekt_key, jahr, n) values ('pf', 2030, 1) returning n")).length),
        hoch: await kode("master", async () => (await q("update public.ln_nummer_zaehler set n = 1 returning n")).length),
      };
    });
    expect(r.lesen).toBe(0);
    expect(r.schreiben).toBe("42501");
    expect(r.hoch).toBe(0);
  });
});

describe("⑤ AUS : rien ne change", () => {
  it("clé absente, « aus », « ein » : 55000 pour tous, AUCUNE ligne écrite", async () => {
    for (const wert of [null, "aus", "ein"]) {
      const r = await probe(async () => {
        if (wert) await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ln:projekt_buero_1203', $1::text))
          on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert]);
        const codes = [];
        for (const d of ["master", "projektmanager", "ma"]) codes.push(await kode(d, ziehen("pf", 2026)));
        return { codes, z: await zaehler() };
      });
      expect(r, String(wert)).toEqual({ codes: ["55000", "55000", "55000"], z: [] });
    }
  });
});

describe("⑥ forme", () => {
  it("ln_nummer_ziehen : DEFINER, search_path vide ; EXECUTE pour authenticated, pas pour anon ; ln_nummer_an : service seul", async () => {
    const f = await q(`select p.proname, p.prosecdef, p.proconfig, has_function_privilege('authenticated', p.oid, 'EXECUTE') a,
      has_function_privilege('anon', p.oid, 'EXECUTE') n from pg_proc p
      where p.oid in ('public.ln_nummer_ziehen(text, integer)'::regprocedure, 'public.ln_nummer_an()'::regprocedure, 'public.app_state_ln_buchstabe()'::regprocedure) order by 1`);
    expect(f).toEqual([
      { proname: "app_state_ln_buchstabe", prosecdef: true, proconfig: ['search_path=""'], a: false, n: false },
      { proname: "ln_nummer_an", prosecdef: true, proconfig: ['search_path=""'], a: false, n: false },
      { proname: "ln_nummer_ziehen", prosecdef: true, proconfig: ['search_path=""'], a: true, n: false },
    ]);
  });
  it("table : RLS active, aucune policy ; le fichier retire tout à public/anon/authenticated (en prod, joué après les droits de table)", async () => {
    const t = (await q(`select c.relrowsecurity rls, (select count(*)::int from pg_policy where polrelid = c.oid) pol
      from pg_class c where c.oid = 'public.ln_nummer_zaehler'::regclass`))[0];
    expect(t).toEqual({ rls: true, pol: 0 });
    const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(s).toContain("revoke all on table public.ln_nummer_zaehler from public, anon, authenticated;");
  });
  it("le fichier : aucun DELETE/TRUNCATE/DROP TABLE/DROP COLUMN ; GRANT seulement les deux motifs connus ; la clé lue", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(/\b(delete\s+from|truncate|drop\s+table|drop\s+column)\b/i.test(s)).toBe(false);
    const grants = s.match(/^\s*grant [^;]*;/gmi).map((g) => g.trim());
    expect(grants).toEqual([
      "grant select on table public.ln_nummer_zaehler to service_role;",
      "grant execute on function public.ln_nummer_an() to service_role;",
      "grant execute on function public.ln_nummer_ziehen(text, integer) to authenticated, service_role;",
    ]);
    expect(s).toContain("'ln:projekt_buero_1203'");
  });
});

describe("⑦ inverse", () => {
  it("55000 sous la clé « an » ; AUS : retire fonctions et garde 18e, remet la garde 18d de 20261203000700 (sans nachtragModell), le compteur et ses lignes RESTENT", async () => {
    const sql = fs.readFileSync(INVERSE, "utf8");
    let code = null;
    await probe(async () => { await an(); try { await db.exec(sql); } catch (e) { code = e.code; } });
    expect(code).toBe("55000");
    const r = await probe(async () => {
      await an();
      await kode("master", ziehen("pf", 2026));
      await q(`update public.app_config set value = value - 'ln:projekt_buero_1203' where key = 'read_from'`);
      await db.exec(sql);
      return {
        fn: (await q("select count(*)::int n from pg_proc where proname in ('ln_nummer_ziehen', 'ln_nummer_an', 'app_state_ln_buchstabe')"))[0].n,   // la garde 18d reste, corps de 20261203000700
        trigger: (await q("select count(*)::int n from pg_trigger where tgname = 'trg_18e_ln_buchstabe'"))[0].n,
        z: await zaehler(),
        paritaet: (await q("select public.dokumente_probe_paritaet() p"))[0].p.fehlt,
        nachtragPm: await kode("projektmanager", async () => (await q("update public.app_state set value = $1 where key = 'state:projekte' returning key",
          [JSON.stringify(PROJEKTE.map((p) => ({ ...p, nachtragModell: true })))])).length),
        koerper: (await q("select pg_get_functiondef('public.app_state_ln_projekt_buero_felder()'::regprocedure) d"))[0].d.includes("nachtragModell"),
      };
    });
    expect(r).toEqual({ fn: 0, trigger: 0, z: [{ projekt_key: "pf", jahr: 2026, n: 1 }], paritaet: [], nachtragPm: 1, koerper: false });
  });
});
