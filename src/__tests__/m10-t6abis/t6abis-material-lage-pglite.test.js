// ============================================================
//  M40-T6AB (04.12) — lot T6a-bis, DÉCISION M10 47 : 20261204202220_netz_material_rueckgabe_lage.sql (+ inverse).
//  Le retour de matériel lu côté serveur depuis state:material, en lecture seule. PGlite, monde entier.
//  DONNÉES INVENTÉES (articles « Testbake », chantiers « Test-… », ids m-…), aucun nom de personne, aucune donnée de paie.
//   ① le fichier : _mat_rg_positionen = le corps EN VIGUEUR de _mat_rg_soll (20261130196300) À L'OCTET jusqu'à
//      « continue when not ueber; » exclue + des lignes « -- lot T6a-bis » seulement ; aucune fonction existante redéfinie ;
//      aucun DELETE / INSERT / UPDATE ; droits (positionen : personne ; lage : authenticated, definer, search_path '')
//   ② PARITÉ : les positions dues (faellig > 0 et ueber) = exactement les positions de _mat_rg_soll (ids sans le
//      destinataire), à plusieurs instants (le 7e jour du radar franchi ou non, Einsatz fini, chantier supprimé, Prüfung)
//   ③ la lecture : clé absente / aus / AN → 55000 ; clé T6a AUS → 55000 ; pas la Leitung → 42501 ; Leitung → des nombres
//      seulement (aucun nom d'article, de chantier, de personne, aucune date, aucun id) ; « fällig » ⇔ Einsatz fini OU
//      tage ≥ 7 OU entfallen_tage ≥ 7 (la règle du radar) ; aucune écriture
//   ④ inverse : 55000 sous la clé ; retire les 3 fonctions ; re-aller = le fichier
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";   // M40-I7B décision 139 : + vi (horloge figée)
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204202220_netz_material_rueckgabe_lage.sql");
const INV = lies("supabase/rollback/20261204202220_netz_material_rueckgabe_lage_inverse.sql");
const REGEL = lies("supabase/migrations/20261130196300_material_rueckgabe_gepackte_wochen.sql");
const CLE = "netz:material_lage_1204";
const T6A = "zwilling:signal_regler_1204";
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("\nas $$\n", i) + 7; return s.slice(a, s.indexOf("end $$;", a)); };

const JETZT = "2026-12-04T09:00:00.000Z";
const tag = (d, h = "07:00:00") => new Date(Date.parse(`2026-12-04T${h}.000Z`) + d * 86_400_000).toISOString();
const MATERIAL = {
  inventar: [
    { id: "a1", name: "Testbake", bestand: 10 }, { id: "a2", name: "Testkegel", bestand: 10 },
    { id: "a3", name: "Testlampe", bestand: 10 }, { id: "a4", name: "Testzaun", bestand: 10 }, { id: "a5", name: "Testhelm", bestand: 10 },
  ],
  bewegungen: [
    { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: "Test-Nord", empfaengerId: "m-1", ts: tag(-10) },   // 10 jours dehors
    { id: "b2", artikelId: "a1", typ: "ausgabe", menge: 1, baustelle: "Test-Sued", empfaengerId: "m-2", ts: tag(-7, "06:00:00") },   // au bord du 7e jour
    { id: "b3", artikelId: "a2", typ: "ausgabe", menge: 3, baustelle: "Test-Nord", empfaengerId: "m-1", ts: tag(-3) },
    { id: "b4", artikelId: "a2", typ: "rueckgabe", menge: 1, baustelle: "Test-Nord", ts: tag(-2) },
    { id: "b5", artikelId: "a3", typ: "ausgabe", menge: 1, baustelle: "Test-Ende", empfaengerId: "m-3", ts: tag(-2) },          // Einsatz fini (plan)
    { id: "b6", artikelId: "a4", typ: "ausgabe", menge: 4, baustelle: "Test-Weg", empfaengerId: "m-1", ts: tag(-1), baustelleEntfallen: true, baustelleEntfallenAm: tag(-9) },
    { id: "b7", artikelId: "a5", typ: "ausgabe", menge: 2, baustelle: "Test-Pruef", empfaengerId: "m-2", ts: tag(-20) },
    { id: "b8", artikelId: "a1", typ: "ausgabe", menge: 1, baustelle: "Test-West", empfaengerId: "m-2", ts: tag(-30), storniert: true },
  ],
  rueckgaben: [{ id: "r1", artikelId: "a5", baustelle: "Test-Pruef", menge: 2, status: "pruefung" }],
};
const WOCHE = { monday: "2026-11-23", blocks: [{ titles: ["Test-Ende", "Test-Ende", "", "", "", "", ""],
  days: [{ uhrzeit: "07:00", kunde: "K" }, { uhrzeit: "07:00", kunde: "K" }, null, null, null, null, null] }] };
const MA = [{ id: "m-1", name: "Test Eins" }, { id: "m-2", name: "Test Zwei" }, { id: "m-3", name: "Test Drei" }];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function als(konto, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[konto].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await q(sql, p);
    await db.exec("commit");
    return { r: r[0].r };
  } catch (e) { await db.exec("rollback"); return { code: e.code, message: e.message }; }
}
const lage = (konto = "chefin") => als(konto, "select public.netz_signal_regler_material_lage() r");
const zustand = () => q("select key, md5(value) m from public.app_state where key in ('state:material', 'plan:index', 'plan:week:2026-11-23') order by key");

// M40-I7B (05.12) décision 139 (même voie que la décision 116) : « tage » se mesure contre now() ; les mouvements sont datés autour du
// 04.12 (tag(), JETZT). L'horloge du banc est FIGÉE à JETZT (Date simulée ; le now() de PGlite la suit — sa wasm lit Date.now()) et avance
// d'elle-même : le banc ne dépend plus du jour. Aucune assertion ni borne ne change.
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(JETZT), shouldAdvanceTime: true });   // M40-I7B décision 139
  db = await weltAufbauen();
  expect((await eins("select (now() at time zone 'utc')::date::text d")).d, "horloge du banc figée au 04.12").toBe("2026-12-04");   // M40-I7B décision 139
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  await db.exec("select set_config('josan.intern', 'on', false)");
  for (const [k, v] of [["state:material", MATERIAL], ["plan:index", ["2026-11-23"]], ["plan:week:2026-11-23", WOCHE]]) {
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  }
}, 1_800_000);
afterAll(async () => { await db?.close(); vi.useRealTimers(); });   // M40-I7B décision 139 : + useRealTimers

describe("① le fichier 202220", () => {
  it("_mat_rg_positionen = _mat_rg_soll (196300) à l'octet jusqu'à « continue when not ueber; » + lignes « -- lot T6a-bis » ; posé = le fichier", async () => {
    const regel = korpus(REGEL, "_mat_rg_soll");
    const vor = regel.slice(0, regel.indexOf("      continue when not ueber;"));
    const neu = korpus(MIG, "_mat_rg_positionen");
    expect(neu.startsWith(vor)).toBe(true);
    const rest = neu.slice(vor.length).split("\n").filter((z) => z.trim());
    expect(rest.length).toBeGreaterThan(5);
    expect(rest.every((z) => z.includes("-- lot T6a-bis")), rest.join("\n")).toBe(true);
    const posiert = (await eins("select prosrc s from pg_proc where oid = 'public._mat_rg_positionen(jsonb,jsonb,jsonb,timestamptz)'::regprocedure")).s;
    expect(posiert).toBe(`\n${neu}end `);
  });
  it("aucune fonction existante redéfinie ; aucune écriture ; droits", async () => {
    const sans = MIG.replace(/--[^\n]*/g, "");
    expect([...sans.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1]))
      .toEqual(["_mat_rg_positionen", "netz_material_lage_an", "netz_signal_regler_material_lage"]);
    expect(/\bdelete\b|\btruncate\b|\binsert\b|\bupdate\b|\bdrop\b/i.test(sans)).toBe(false);
    const d = async (sig) => eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') a,
      has_function_privilege('anon', p.oid, 'execute') n from pg_proc p where p.oid = $1::regprocedure`, [sig]);
    expect(await d("public._mat_rg_positionen(jsonb,jsonb,jsonb,timestamptz)")).toEqual({ d: true, c: ["search_path=\"\""], a: false, n: false });
    expect(await d("public.netz_signal_regler_material_lage()")).toEqual({ d: true, c: ["search_path=\"\""], a: true, n: false });
    expect((await d("public.netz_material_lage_an()")).a).toBe(false);
  });
});

describe("② parité : les positions dues = celles de la règle (_mat_rg_soll)", () => {
  for (const jetzt of [JETZT, tag(0, "05:59:00"), tag(0, "06:01:00"), tag(3), tag(-5), tag(30)]) {
    it(jetzt, async () => {
      const soll = (await q("select distinct regexp_replace(o_quelle, ':(ma:.*|dispo)$', '') b from public._mat_rg_soll($1::jsonb, $2::jsonb, $3::jsonb, $4::timestamptz, false) order by 1",
        [JSON.stringify(MATERIAL), JSON.stringify([WOCHE]), JSON.stringify(MA), jetzt])).map((r) => r.b);
      const pos = (await q("select o_basis b from public._mat_rg_positionen($1::jsonb, $2::jsonb, $3::jsonb, $4::timestamptz) where o_faellig > 0 and o_ueber order by 1",
        [JSON.stringify(MATERIAL), JSON.stringify([WOCHE]), JSON.stringify(MA), jetzt])).map((r) => r.b);
      expect(pos).toEqual(soll);
    });
  }
  it("le banc voit les trois motifs (radar, Einsatz fini, chantier supprimé) et la Prüfung qui éteint", async () => {
    const r = await q("select o_basis, o_faellig, o_einsatz, o_entf is not null e, o_ueber from public._mat_rg_positionen($1::jsonb, $2::jsonb, '[]'::jsonb, $3::timestamptz) order by 1",
      [JSON.stringify(MATERIAL), JSON.stringify([WOCHE]), JETZT]);
    expect(r.some((x) => x.o_einsatz && x.o_ueber)).toBe(true);
    expect(r.some((x) => x.e && x.o_ueber)).toBe(true);
    expect(r.some((x) => x.o_basis.includes("a5") && x.o_faellig === 0)).toBe(true);
    expect(r.some((x) => !x.o_ueber)).toBe(true);
  });
});

describe("③ la lecture netz_signal_regler_material_lage()", () => {
  it("clé absente / aus / AN → 55000 ; T6a AUS → 55000 ; pas la Leitung → 42501", async () => {
    await schalter({ [T6A]: "an" });
    for (const w of [undefined, "aus", "AN"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect((await lage()).code, String(w)).toBe("55000");
    }
    await schalter({ [CLE]: "an" }); await ohne(T6A);
    expect((await lage()).code).toBe("55000");
    await schalter({ [T6A]: "an" });
    expect((await lage("teamleiter")).code).toBe("42501");
    await ohne(CLE); await ohne(T6A);
  });
  it("Leitung : des nombres seulement ; « fällig » = la règle du radar ; rien n'est écrit", async () => {
    await schalter({ [CLE]: "an", [T6A]: "an" });
    const vorher = await zustand();
    const { r, code } = await lage();
    expect(code).toBeUndefined();
    expect(r.gelesen).toBe(true);
    expect(r.faelle.length).toBeGreaterThanOrEqual(4);
    const text = JSON.stringify(r.faelle);
    for (const verboten of ["Test", "a1", "m-", "material-rg", "2026", "Bake"]) expect(text).not.toContain(verboten);
    for (const f of r.faelle) {
      expect(Object.keys(f).sort()).toEqual(["einsatz_beendet", "entfallen_tage", "faellig", "tage"]);
      expect(f.faellig).toBe(f.einsatz_beendet || (f.tage ?? -1) >= 7 || (f.entfallen_tage ?? -1) >= 7);
    }
    expect(r.faelle.map((f) => f.tage)).toContain(10);
    expect(await zustand()).toEqual(vorher);
    await ohne(CLE); await ohne(T6A);
  });
  it("state:material illisible → {gelesen: false}, jamais « 0 cas »", async () => {
    await schalter({ [CLE]: "an", [T6A]: "an" });
    await db.exec("begin");
    await q("update public.app_state set value = 'kaputt{' where key = 'state:material'");
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await eins("select public.netz_signal_regler_material_lage() r")).r;
    await db.exec("rollback");
    expect(r).toEqual({ gelesen: false });
    await ohne(CLE); await ohne(T6A);
  });
});

describe("④ inverse", () => {
  it("55000 sous la clé ; retire les 3 fonctions ; re-aller = le fichier", async () => {
    await schalter({ [CLE]: "an" });
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await ohne(CLE);
    await db.exec(INV);
    for (const f of ["public._mat_rg_positionen(jsonb,jsonb,jsonb,timestamptz)", "public.netz_signal_regler_material_lage()", "public.netz_material_lage_an()"]) {
      expect((await eins("select to_regprocedure($1) f", [f])).f, f).toBeNull();
    }
    expect((await eins("select to_regprocedure('public._mat_rg_soll(jsonb,jsonb,jsonb,timestamptz,boolean)') f")).f).not.toBeNull();
    await db.exec(MIG);
    expect((await eins("select to_regprocedure('public.netz_signal_regler_material_lage()') f")).f).not.toBeNull();
  });
});
