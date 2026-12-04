// ============================================================
//  M10-A16b (04.12) intégration 6 — DÉCISION M10 71 : 20261204201980_netz_verteilung_paie_vorsicht.sql.
//  Les 3 étapes d'Abläufe classés « paie » (fahrzeug_schaden#2, material_verlust#2, material_verlust#5) ne sont PAS
//  transportées par la Verteilung (T16) tant que M3 n'a pas confirmé leurs classes : « gesperrt / lohn », elles gardent leur
//  porteur. PGlite, monde entier ; mise en place = celle du banc du lot (netz-verteilung-1204-pglite), DONNÉES INVENTÉES.
//   ① le fichier : netz_verteilung_zustand = le corps de 20261204200500 À L'OCTET + UNE ligne « -- décision M10 71 » ; posé = le fichier
//   ② clé AN : les 3 « gesperrt/lohn », les 15 autres étapes comme sans la prudence (inverse joué dans une transaction)
//   ③ Übernehmen de l'une des 3 : 22023 « bleibt beim Lohn », rien n'est écrit ; clé AUS : 55000 comme hier
//   ④ inverse : 55000 sous la clé ; puis le corps de 200500 à l'octet ; re-aller = le fichier
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:verteilung_1204";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261204201980_netz_verteilung_paie_vorsicht.sql");
const INV = lies("supabase/rollback/20261204201980_netz_verteilung_paie_vorsicht_inverse.sql");
const T16 = lies("supabase/migrations/20261204200500_netz_verteilung.sql");
const FX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/verteilung-vorschlag-1204.json"));
const DREI = ["schritt:fahrzeug_schaden#2", "schritt:material_verlust#2", "schritt:material_verlust#5"];
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const TRAEGER = { einsatzleitung: ["einsatzleiter"], sicherung: ["teamleiter"], fuhrpark_uebergabe: ["fuhrpark"], lager_fuhrpark: ["material"],
  material_logistik: ["fahrgemeinschaft"], verwaltung: ["verwaltung"], ln_ausgang: ["lnb"], tank_ln: ["qm"] };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const zustand = async () => Object.fromEntries((await eins("select public.netz_verteilung_zustand() z")).z.schritte
  .map((x) => [x.id, x.grund ? `${x.zustand}/${x.grund}` : x.zustand]));
const roh = async () => (await eins("select md5(string_agg(id || version || schritte::text, '|' order by id)) m from public.tagesbericht_ablaeufe")).m;
async function imTx(f) { await db.exec("begin"); try { await f(); } finally { await db.exec("rollback"); } }

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:auftrag": "an", "tagesbericht:netz": "an",
    "netz:motor_1201": "an", "netz:steuerung_1201": "an", "netz:schutz_erweitert_1202": "an" });
  const fids = [...new Set(Object.values(FX.modelle).flat().map((s) => s.funktion_id).concat(FX.liste.schritte.map((s) => s.nach)))];
  await q(`insert into public.tagesbericht_funktionen (id, name, position)
    select x, 'Funktion ' || o, o from unnest($1::text[]) with ordinality u(x, o) on conflict do nothing`, [fids]);
  for (const [f, ds] of Object.entries(TRAEGER)) for (const d of ds) {
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01')", [KONTEN[d].sub, f]);
  }
  for (const [id, ss] of Object.entries(FX.modelle)) {
    const st = ss.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage }));
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb)", [id, `Ablauf ${id}`, J(st)]);
    for (const s of ss) {
      await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('schritt', $1, $2, 'Banc A16b', md5($3))
        on conflict (art, element) do update set kategorie = excluded.kategorie, grund = excluded.grund, fingerabdruck = excluded.fingerabdruck`,
      [`${id}#${s.nr}`, s.klasse, `${s.funktion_id}|${s.titel}`]);
    }
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① le fichier", () => {
  it("corps de 200500 à l'octet + UNE ligne « -- décision M10 71 » ; posé = le fichier ; mêmes droits ; 0 DELETE", async () => {
    const neu = korpus(MIG, "netz_verteilung_zustand"); const vorher = korpus(T16, "netz_verteilung_zustand");
    const marquees = neu.split("\n").filter((z) => z.includes("-- décision M10 71"));
    expect(marquees).toHaveLength(1);
    expect(neu.split("\n").filter((z) => !z.includes("-- décision M10 71")).join("\n")).toBe(vorher);
    expect(marquees[0]).toMatch(/v_el in \('fahrzeug_schaden#2', 'material_verlust#2', 'material_verlust#5'\)/);
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_verteilung_zustand()'::regprocedure")).s).toBe(neu);
    expect(korpus(INV, "netz_verteilung_zustand")).toBe(vorher);
    const r = await eins(`select has_function_privilege('authenticated', 'public.netz_verteilung_zustand()', 'execute') a,
      has_function_privilege('anon', 'public.netz_verteilung_zustand()', 'execute') n`);
    expect(r).toEqual({ a: false, n: false });
    expect(/\bdelete\b|\btruncate\b|\bdrop\b/i.test(MIG.replace(/--[^\n]*/g, ""))).toBe(false);
  });
});

describe("② clé AN : les 3 étapes gardent leur porteur", () => {
  it("gesperrt/lohn pour les 3 ; les 15 autres comme sans la prudence (inverse dans une transaction)", async () => {
    await schalter({ [CLE]: "an" });
    const mit = await zustand();
    for (const id of DREI) expect(mit[id], id).toBe("gesperrt/lohn");
    let sans;
    await imTx(async () => { await ohne(CLE); await db.exec(INV); sans = await zustand(); });
    for (const id of DREI) expect(sans[id], id).toBe("anwendbar");   // la prudence seule les retient
    expect(Object.keys(mit)).toEqual(Object.keys(sans));
    expect(Object.keys(mit)).toHaveLength(18);
    for (const id of Object.keys(mit).filter((x) => !DREI.includes(x))) expect(mit[id], id).toBe(sans[id]);
    await ohne(CLE);
  });
});

describe("③ Übernehmen", () => {
  it("l'une des 3 : 22023 « bleibt beim Lohn », rien n'est écrit ; clé AUS : 55000 comme hier", async () => {
    await schalter({ [CLE]: "an" });
    const l = await als("chefin", "select public.netz_verteilung_lesen() r");
    expect(typeof l.stand).toBe("string");
    const vor = await roh();
    for (const id of DREI) {
      expect(await als("chefin", "select public.netz_verteilung_uebernehmen($1::jsonb, $2, $3, $4::jsonb, false) r",
        [J([id]), "Entlastung der Einsatzleitung", l.stand, J({ art: "verteilung", stand: l.stand, anzahl: 1 })]), id).toMatch(/^22023 Abgelehnt: .* bleibt beim Lohn/);
    }
    expect(await roh()).toBe(vor);
    await ohne(CLE);
    expect(await als("chefin", "select public.netz_verteilung_lesen() r")).toMatch(/^55000 /);
  });
});

describe("④ inverse", () => {
  it("55000 sous la clé ; puis le corps de 200500 à l'octet ; rejouable ; re-aller = le fichier", async () => {
    await schalter({ [CLE]: "an" });
    await imTx(async () => { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); });
    await ohne(CLE);
    await imTx(async () => {
      await db.exec(INV);
      expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_verteilung_zustand()'::regprocedure")).s).toBe(korpus(T16, "netz_verteilung_zustand"));
      await db.exec(INV);
      await db.exec(MIG);
      expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_verteilung_zustand()'::regprocedure")).s).toBe(korpus(MIG, "netz_verteilung_zustand"));
    });
  });
});
