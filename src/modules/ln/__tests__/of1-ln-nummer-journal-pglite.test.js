// ============================================================
//  OF-1 « of1-nummer » (M9, 04.12.2026) — le JOURNAL des numéros de LN : 20261204000100_ln_nummer_journal.sql.
//  Trous acceptés (décision M3 04.12) : le numéro identifie le LN, ce n'est pas une facture ; chaque tirage est
//  journalisé (projet, année, n, qui, quand, LN reçu ou perdu).
//  ① chaque tirage écrit UNE ligne de journal (qui = auth.uid(), quand, ln_id nul) dans la même transaction ;
//  ② ln_nummer_zuordnen pose ln_id, idempotent, refuse un autre LN (23505), numéro jamais tiré → P0002 ;
//  ③ un tirage sans zuordnen est « perdu » (ln_nummer_verloren, Leitung seule, 42501 sinon) ;
//  ④ AUS → 55000 pour les trois, rien d'écrit ; ⑤ sans schreiben.ln → 42501 ;
//  ⑥ concurrence : n distincts, lignes de journal distinctes ; ⑦ forme ; ⑧ inverse.
//  Monde = toutes les migrations + seed + droits de PRODUCTION (droits-fuites/_basis.js). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, DROLES, KONTEN } from "../../../__tests__/droits-fuites/_basis.js";

const MIG = "20261204000100_ln_nummer_journal.sql";
const INVERSE = path.join(process.cwd(), "supabase/rollback/20261204000100_ln_nummer_journal_inverse.sql");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function kode(wer, fn) {
  await db.exec("savepoint of1j");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint of1j"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const an = () => q(`insert into public.app_config (key, value) values ('read_from', '{"ln:projekt_buero_1203":"an"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`);
const aus = () => q(`update public.app_config set value = value - 'ln:projekt_buero_1203' where key = 'read_from'`);
const ziehen = (projekt, jahr) => async () => (await q("select public.ln_nummer_ziehen($1, $2) n", [projekt, jahr]))[0].n;
const zuordnen = (projekt, jahr, n, ln) => async () => (await q("select public.ln_nummer_zuordnen($1, $2, $3, $4) ok", [projekt, jahr, n, ln]))[0].ok;
const verloren = (projekt = null, jahr = null) => async () => q("select projekt_key, jahr, n from public.ln_nummer_verloren($1, $2)", [projekt, jahr]);
const journal = () => q("select projekt_key, jahr, n, gezogen_von::text von, gezogen_am is not null am, ln_id from public.ln_nummer_journal order by projekt_key, jahr, n");
const recht = (wer, r) => probe(() => kode(wer, async () => (await q("select coalesce(public.hat_recht($1), false) r", [r]))[0].r));

const PROJEKTE = [
  { id: "pf", titel: "Erfunden Mühlberg", ln_modus: "infrago_buero", ln_buchstabe: "F" },
  { id: "pk", titel: "Erfunden Kaiserlei", ln_modus: "infrago_buero", ln_buchstabe: "K" },
];

beforeAll(async () => {
  db = await basisAufbauen();
  await q("insert into public.app_state (key, value, version) values ('state:projekte', $1, 1)", [JSON.stringify(PROJEKTE)]);
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("① chaque tirage est journalisé", () => {
  it("trois tirages → trois lignes (projet, année, n, qui = auth.uid(), quand), ln_id nul", async () => {
    const r = await probe(async () => {
      await an();
      const out = [];
      for (const [w, p] of [["master", "pf"], ["lnb", "pf"], ["chefin", "pk"]]) out.push(await kode(w, ziehen(p, 2026)));
      return { out, j: await journal() };
    });
    expect(r.out).toEqual([1, 2, 1]);
    expect(r.j).toEqual([
      { projekt_key: "pf", jahr: 2026, n: 1, von: KONTEN.master.sub, am: true, ln_id: null },
      { projekt_key: "pf", jahr: 2026, n: 2, von: KONTEN.lnb.sub, am: true, ln_id: null },
      { projekt_key: "pk", jahr: 2026, n: 1, von: KONTEN.chefin.sub, am: true, ln_id: null },
    ]);
  });
  it("un tirage refusé (P0002, 22023) n'écrit ni compteur ni journal", async () => {
    const r = await probe(async () => {
      await an();
      const c = [await kode("master", ziehen("px", 2026)), await kode("master", ziehen("pf", 1999))];
      return { c, j: await journal(), z: (await q("select count(*)::int n from public.ln_nummer_zaehler"))[0].n };
    });
    expect(r).toEqual({ c: ["P0002", "22023"], j: [], z: 0 });
  });
});

describe("② ln_nummer_zuordnen", () => {
  it("pose ln_id ; même LN → true (idempotent) ; autre LN → 23505 et ln_id inchangé ; jamais tiré → P0002 ; forme → 22023", async () => {
    const r = await probe(async () => {
      await an();
      const n = await kode("lnb", ziehen("pf", 2026));
      return {
        n,
        erst: await kode("lnb", zuordnen("pf", 2026, n, "dok-a")),
        wieder: await kode("master", zuordnen("pf", 2026, n, "dok-a")),
        anderer: await kode("master", zuordnen("pf", 2026, n, "dok-b")),
        nie: await kode("master", zuordnen("pf", 2026, 99, "dok-c")),
        form: [await kode("master", zuordnen("pf", 2026, n, "")), await kode("master", zuordnen("pf", 2026, 0, "dok-a")),
          await kode("master", zuordnen("p f", 2026, n, "dok-a")), await kode("master", zuordnen("pf", 2026, n, " dok-a"))],
        j: await journal(),
      };
    });
    expect(r.n).toBe(1);
    expect([r.erst, r.wieder, r.anderer, r.nie]).toEqual([true, true, "23505", "P0002"]);
    expect(r.form).toEqual(["22023", "22023", "22023", "22023"]);
    expect(r.j.map((x) => x.ln_id)).toEqual(["dok-a"]);
  });
});

describe("③ « perdu » : ln_id nul, lu par la Leitung seule", () => {
  it("deux tirages, un seul reçu → l'autre est perdu ; filtre projet / année", async () => {
    const r = await probe(async () => {
      await an();
      const a = await kode("lnb", ziehen("pf", 2026));
      await kode("lnb", ziehen("pf", 2026));
      await kode("lnb", ziehen("pk", 2027));
      await kode("lnb", zuordnen("pf", 2026, a, "dok-a"));
      return {
        alle: await kode("master", verloren()),
        pf: await kode("chefin", verloren("pf")),
        j2027: await kode("master", verloren(null, 2027)),
      };
    });
    expect(r.alle).toEqual([{ projekt_key: "pf", jahr: 2026, n: 2 }, { projekt_key: "pk", jahr: 2027, n: 1 }]);
    expect(r.pf).toEqual([{ projekt_key: "pf", jahr: 2026, n: 2 }]);
    expect(r.j2027).toEqual([{ projekt_key: "pk", jahr: 2027, n: 1 }]);
  });
  it("hors Leitung (sans sonder.vollzugriff) → 42501, rôle par rôle", async () => {
    const out = {}, leitung = {};
    for (const d of [...DROLES, "ma"]) {
      out[d] = await probe(async () => { await an(); const r = await kode(d, verloren()); return Array.isArray(r) ? "ok" : r; });
      leitung[d] = await recht(d, "sonder.vollzugriff");
    }
    for (const d of Object.keys(out)) expect(out[d], d).toBe(leitung[d] === true ? "ok" : "42501");
    expect(out.ma).toBe("42501");
    expect(out.master).toBe("ok");
    expect(Object.values(out).filter((x) => x === "42501").length).toBeGreaterThan(0);
  });
});

describe("④ AUS : 55000, rien d'écrit", () => {
  it("clé absente, « aus », « ein » : ziehen, zuordnen et verloren → 55000 ; journal vide", async () => {
    for (const wert of [null, "aus", "ein"]) {
      const r = await probe(async () => {
        if (wert) await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ln:projekt_buero_1203', $1::text))
          on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert]);
        return {
          c: [await kode("master", ziehen("pf", 2026)), await kode("master", zuordnen("pf", 2026, 1, "dok-a")), await kode("master", verloren())],
          j: await journal(),
        };
      });
      expect(r, String(wert)).toEqual({ c: ["55000", "55000", "55000"], j: [] });
    }
  });
  it("un numéro tiré sous AN, puis AUS : zuordnen → 55000, la ligne reste telle quelle", async () => {
    const r = await probe(async () => {
      await an();
      const n = await kode("master", ziehen("pf", 2026));
      await aus();
      return { c: await kode("master", zuordnen("pf", 2026, n, "dok-a")), j: (await journal()).map((x) => x.ln_id) };
    });
    expect(r).toEqual({ c: "55000", j: [null] });
  });
});

describe("⑤ droits", () => {
  it("zuordnen : qui a schreiben.ln inscrit ; les autres (Mitarbeiter compris) → 42501, ln_id reste nul", async () => {
    const out = {}, schreib = {};
    for (const d of [...DROLES, "ma"]) {
      out[d] = await probe(async () => {
        await an();
        const n = await kode("master", ziehen("pf", 2026));
        const r = await kode(d, zuordnen("pf", 2026, n, "dok-" + d));
        return { r, ln: (await journal())[0].ln_id };
      });
      schreib[d] = await recht(d, "schreiben.ln");
    }
    for (const d of Object.keys(out)) expect(out[d], d).toEqual(schreib[d] === true ? { r: true, ln: "dok-" + d } : { r: "42501", ln: null });
    expect(out.ma).toEqual({ r: "42501", ln: null });
    expect(out.lnb).toEqual({ r: true, ln: "dok-lnb" });
  });
  it("le journal : une session ne le lit ni ne l'écrit directement (RLS sans policy)", async () => {
    const r = await probe(async () => {
      await an(); await kode("master", ziehen("pf", 2026));
      return {
        lesen: await kode("master", async () => (await q("select n from public.ln_nummer_journal")).length),
        schreiben: await kode("master", async () => (await q("insert into public.ln_nummer_journal (projekt_key, jahr, n) values ('pf', 2030, 1) returning n")).length),
        aendern: await kode("master", async () => (await q("update public.ln_nummer_journal set ln_id = 'x' returning n")).length),
      };
    });
    expect(r).toEqual({ lesen: 0, schreiben: "42501", aendern: 0 });
  });
});

describe("⑥ concurrence", () => {
  it("vingt tirages lancés ensemble → n = 1..20 distincts et vingt lignes de journal distinctes", async () => {
    const r = await probe(async () => {
      await an();
      const ns = await kode("lnb", () => Promise.all(Array.from({ length: 20 }, () => ziehen("pk", 2028)())));
      return { ns, j: await journal() };
    });
    const eins = Array.from({ length: 20 }, (_, i) => i + 1);
    expect([...r.ns].sort((a, b) => a - b)).toEqual(eins);
    expect(r.j.map((x) => x.n)).toEqual(eins);
    expect(new Set(r.j.map((x) => `${x.projekt_key}/${x.jahr}/${x.n}`)).size).toBe(20);
  });
});

describe("⑦ forme", () => {
  it("les trois fonctions : DEFINER, search_path vide ; EXECUTE authenticated, pas anon", async () => {
    const f = await q(`select p.proname, p.prosecdef, p.proconfig, has_function_privilege('authenticated', p.oid, 'EXECUTE') a,
      has_function_privilege('anon', p.oid, 'EXECUTE') n from pg_proc p
      where p.oid in ('public.ln_nummer_ziehen(text, integer)'::regprocedure, 'public.ln_nummer_zuordnen(text, integer, integer, text)'::regprocedure,
        'public.ln_nummer_verloren(text, integer)'::regprocedure) order by 1`);
    expect(f).toEqual(["ln_nummer_verloren", "ln_nummer_ziehen", "ln_nummer_zuordnen"].map((proname) =>
      ({ proname, prosecdef: true, proconfig: ['search_path=""'], a: true, n: false })));
  });
  it("table : RLS active, aucune policy, classée « betrieb »", async () => {
    const t = (await q(`select c.relrowsecurity rls, (select count(*)::int from pg_policy where polrelid = c.oid) pol
      from pg_class c where c.oid = 'public.ln_nummer_journal'::regclass`))[0];
    expect(t).toEqual({ rls: true, pol: 0 });
    const k = await q("select klasse from public.tabellen_klassen where tabelle = 'ln_nummer_journal'");
    expect(k).toEqual([{ klasse: "betrieb" }]);
  });
  it("le fichier : le corps de ln_nummer_ziehen est celui de 20261203004300 + l'insert du journal ; aucun DELETE/DROP ; GRANT connus", () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8");
    const koerper = (s) => s.slice(s.indexOf("create or replace function public.ln_nummer_ziehen"), s.indexOf("revoke all on function public.ln_nummer_ziehen"));
    const alt = koerper(lies("20261203004300_ln_nummer.sql"));
    const neu = koerper(lies(MIG));
    const JOURNAL = "  insert into public.ln_nummer_journal (projekt_key, jahr, n, gezogen_von)   -- 04.12 : chaque tirage journalisé (ln_id null = pas encore reçu)\n  values (p_projekt_key, p_jahr, v_n, auth.uid());\n";
    expect(neu).toBe(alt.replace("  return v_n;\n", JOURNAL + "  return v_n;\n"));
    const s = lies(MIG).replace(/--[^\n]*/g, "");
    expect(/\b(delete\s+from|truncate|drop\s+table|drop\s+column|drop\s+function)\b/i.test(s)).toBe(false);
    expect(s.match(/^\s*grant [^;]*;/gmi).map((g) => g.trim())).toEqual([
      "grant select on table public.ln_nummer_journal to service_role;",
      "grant execute on function public.ln_nummer_ziehen(text, integer) to authenticated, service_role;",
      "grant execute on function public.ln_nummer_zuordnen(text, integer, integer, text) to authenticated, service_role;",
      "grant execute on function public.ln_nummer_verloren(text, integer) to authenticated, service_role;",
    ]);
  });
});

describe("⑧ inverse", () => {
  it("55000 sous la clé « an » ; AUS : retire zuordnen / verloren, rend le tirage de 20261203004300, le journal et ses lignes RESTENT", async () => {
    const sql = fs.readFileSync(INVERSE, "utf8");
    let code = null;
    await probe(async () => { await an(); try { await db.exec(sql); } catch (e) { code = e.code; } });
    expect(code).toBe("55000");
    const r = await probe(async () => {
      await an();
      await kode("master", ziehen("pf", 2026));
      await aus();
      await db.exec(sql);
      await an();
      const n2 = await kode("master", ziehen("pf", 2026));   // le tirage d'hier : compte, ne journalise plus
      return {
        fn: (await q("select proname from pg_proc where proname in ('ln_nummer_zuordnen', 'ln_nummer_verloren', 'ln_nummer_ziehen') order by 1")).map((x) => x.proname),
        n2,
        j: (await journal()).map((x) => x.n),
        koerper: (await q("select pg_get_functiondef('public.ln_nummer_ziehen(text, integer)'::regprocedure) d"))[0].d.includes("ln_nummer_journal"),
      };
    });
    expect(r).toEqual({ fn: ["ln_nummer_ziehen"], n2: 2, j: [1], koerper: false });
  });
});
