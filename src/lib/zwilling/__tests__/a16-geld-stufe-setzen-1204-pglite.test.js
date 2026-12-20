// ============================================================
//  M10-A16 (04.12) intégration 6 — DÉCISION M10 28 : 20261204201970_netz_geld_stufe_setzen.sql.
//  netz_motor_stufe_setzen refuse DÈS LA SAISIE (22023) un niveau > 1 pour un élément jugé « geld », sous netz:geld_stufe1_1204 AN.
//  PGlite, monde entier. DONNÉES INVENTÉES (Abläufe de banc), aucun nom de personne, aucune donnée de paie lue.
//   ① le fichier : corps 20261202000520 À L'OCTET + UNE ligne « -- lot T0 (décision M10 28) » ; posé = le fichier
//   ② clé AUS (absente / aus / AN) : l'argent accepté à 3 sous echt_alles (hier) ; AN : 22023 au-dessus de 1, 0 et 1 acceptés ;
//      « frei » et « kunde » inchangés ; « paie » inchangé ; la clé n'est lue que pour l'argent au-dessus de 1
//   ③ inverse : 55000 sous la clé ; corps d'avant à l'octet ; re-aller = le fichier
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const E0520 = lies("supabase/migrations/20261202000520_netz_echt_alles.sql");
const MIG = lies("supabase/migrations/20261204201970_netz_geld_stufe_setzen.sql");
const INV = lies("supabase/rollback/20261204201970_netz_geld_stufe_setzen_inverse.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const SIG = "public.netz_motor_stufe_setzen(text,text,text,integer,text)";
const CLE = "netz:geld_stufe1_1204";
const J = JSON.stringify;
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:stufen_1201": "an",
  "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an", "netz:echt_alles_1202": "an" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function imTx(f) { await db.exec("begin"); try { await f(); } finally { await db.exec("rollback"); } }
/** stufe_setzen en Leitung, dans une transaction annulée : le résultat ou « code message » */
const setzen = async (el, stufe, { hier = false } = {}) => {
  await db.exec("begin");
  try {
    if (hier) await db.exec(INV);   // « hier » : le corps de 20261202000520, même transaction annulée
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q("select public.netz_motor_stufe_setzen('ablauf', $1, 'alle', $2, 'Banc A16') r", [el, stufe]))[0].r;
    return r.stufe;
  } catch (e) { return `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
};
const klassieren = (id, kat) => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  select 'ablauf', a.id, $2, 'Banc A16', md5(a.name) from public.tagesbericht_ablaeufe a where a.id = $1
  union all
  select 'schritt', a.id || '#' || (s ->> 'nr'), $2, 'Banc A16', md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
    from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = $1
  on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [id, kat]);

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(KEYS);
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
  for (const [id, kat] of [["a16_geld", "geld"], ["a16_frei", "frei"], ["a16_kunde", "kunde"]]) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [id, `Banc ${id}`, J([{ nr: 1, funktion_id: "verwaltung", titel: "Ordner sichten", frist_werktage: 2 }])]);
    await klassieren(id, kat);
  }
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① le fichier 201970", () => {
  it("corps 000520 à l'octet + UNE ligne marquée ; posé = le fichier ; droits gardés", async () => {
    const neu = korpus(MIG, "netz_motor_stufe_setzen");
    const plus = neu.split("\n").filter((z) => z.includes("-- lot T0 (décision M10 28)"));
    expect(plus).toHaveLength(1);
    expect(neu.split("\n").filter((z) => !z.includes("-- lot T0 (décision M10 28)")).join("\n")).toBe(korpus(E0520, "netz_motor_stufe_setzen"));
    expect((await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG])).s).toBe(neu);
    expect(korpus(INV, "netz_motor_stufe_setzen")).toBe(korpus(E0520, "netz_motor_stufe_setzen"));
    const d = await eins("select p.prosecdef d, p.proconfig c from pg_proc p where p.oid = $1::regprocedure", [SIG]);
    expect(d).toEqual({ d: true, c: ["search_path=\"\""] });
  });
});

describe("② la saisie", () => {
  it("les classes du banc sont celles du juge", async () => {
    for (const [el, k] of [["a16_geld", "geld"], ["a16_frei", "frei"], ["a16_kunde", "kunde"]]) {
      const ist = (await eins("select public.netz_motor_schutz_element('ablauf', $1) k", [el])).k;
      if (k === "frei") expect([null, "frei"], el).toContain(ist); else expect(ist, el).toBe(k);
    }
  });
  it("clé AUS (absente / aus / AN) : la réponse d'hier (corps 000520) pour chaque élément et niveau ; AN : 22023 au-dessus de 1, 0/1 acceptés ; frei et kunde inchangés", async () => {
    for (const w of [undefined, "aus", "AN"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      for (const el of ["a16_geld", "a16_frei", "a16_kunde"]) for (const st of [0, 1, 2, 3]) {
        expect(await setzen(el, st), `${w} ${el} ${st}`).toBe(await setzen(el, st, { hier: true }));   // AUS = hier, à l'octet
      }
    }
    await schalter({ [CLE]: "an" });
    for (const s of [2, 3]) expect(await setzen("a16_geld", s)).toMatch(/^22023 Schutz \(geld\): dieses Element bleibt höchstens auf Stufe 1/);
    for (const s of [0, 1]) expect(await setzen("a16_geld", s)).toBe(s);
    expect(await setzen("a16_frei", 3)).toBe(3);
    const kunde = await setzen("a16_kunde", 3);
    await ohne(CLE);
    expect(await setzen("a16_kunde", 3)).toBe(kunde);   // kunde : la même réponse sous AN et AUS (décision 25 : T0-bis)
  });
});

describe("③ inverse", () => {
  it("55000 sous la clé ; corps d'avant à l'octet ; re-aller = le fichier", async () => {
    await schalter({ [CLE]: "an" });
    await imTx(async () => { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); });
    await ohne(CLE);
    await imTx(async () => {
      await db.exec(INV);
      expect((await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG])).s).toBe(korpus(E0520, "netz_motor_stufe_setzen"));
      await db.exec(INV);
      await db.exec(MIG);
      expect((await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [SIG])).s).toBe(korpus(MIG, "netz_motor_stufe_setzen"));
    });
  }, 600_000);
});
