// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — tranche DB : 20261203000700_ln_projekt_buero.sql.
//  ① public.projekte : deux colonnes nulles (ln_modus, unterschrift_vor_freigabe), CHECK, droits inchangés
//    (copie relationnelle morte : authenticated/anon n'y ont rien, comme depuis Q7).
//  ② state:projekte (la vérité, KV) : seule la Leitung (sonder.vollzugriff) change les deux champs ;
//    les autres profils gardent tout le reste ; lecture inchangée ; écritures d'aujourd'hui inchangées.
//  ③ Probe alignée, fonction DEFINER à search_path vide, inverse 55000 sous la clé.
//  Monde = toutes les migrations + seed + droits de PRODUCTION, 16 rôles (droits-fuites/_basis.js).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, DROLES, KONTEN } from "../../../__tests__/droits-fuites/_basis.js";

const MIG = "20261203000700_ln_projekt_buero.sql";
const INVERSE = path.join(process.cwd(), "supabase/rollback/20261203000700_ln_projekt_buero_inverse.sql");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ALLE = [...DROLES, "ma"];
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
/** Dans `probe` : la session de `wer` sous un point de reprise. Rend ce que rend fn, sinon le SQLSTATE. */
async function kode(wer, fn) {
  await db.exec("savepoint of1");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint of1"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const wer = (out, pred) => Object.keys(out).filter((d) => pred(out[d])).sort();

const PROJEKTE = [{ id: "p1", titel: "Erfundenes Projekt Eins", kunde: "Kunde X" }, { id: "p2", titel: "Erfundenes Projekt Zwei", kunde: "Kunde Y" }];
const BUERO = [{ ...PROJEKTE[0], ln_modus: "infrago_buero", unterschrift_vor_freigabe: false }, PROJEKTE[1]];
const schreiben = (key, wert) => async () => (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [key, JSON.stringify(wert)])).length;
const upsert = (key, wert) => async () => (await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1 returning key", [key, JSON.stringify(wert)])).length;
const mitEntfernen = (key, wert, ids) => async () => (await q("select public.app_state_setzen_mit_entfernen($1, $2, 1, $3) r", [key, JSON.stringify(wert), ids]))[0].r.ok;
/** Comme service (sans claims) : la Leitung a déjà posé le réglage sur p1. */
const bueroGesetzt = () => q("update public.app_state set value = $1 where key = 'state:projekte'", [JSON.stringify(BUERO)]);
const PJ = ["chefin", "einsatzleiter", "master", "projektmanager", "statistiker", "teamleiter"];   // schreiben.projekte en prod (banc pd-projekte-rechte)
const LEITUNG = ["chefin", "master"];

beforeAll(async () => {
  db = await basisAufbauen();
  await q("insert into public.app_state (key, value, version) values ('state:projekte', $1, 1)", [JSON.stringify(PROJEKTE)]);
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("① public.projekte : deux colonnes nulles, droits inchangés", () => {
  it("les colonnes existent, nulles, sans défaut ; une ligne neuve les porte à NULL", async () => {
    const c = await q(`select column_name, data_type, is_nullable, column_default from information_schema.columns
      where table_schema = 'public' and table_name = 'projekte' and column_name in ('ln_modus', 'unterschrift_vor_freigabe') order by column_name`);
    expect(c).toEqual([
      { column_name: "ln_modus", data_type: "text", is_nullable: "YES", column_default: null },
      { column_name: "unterschrift_vor_freigabe", data_type: "boolean", is_nullable: "YES", column_default: null },
    ]);
    const r = await probe(async () => q("insert into public.projekte (titel) values ('Erfunden') returning ln_modus, unterschrift_vor_freigabe"));
    expect(r).toEqual([{ ln_modus: null, unterschrift_vor_freigabe: null }]);
  });
  it("CHECK : ln_modus null ou 'infrago_buero', rien d'autre (23514)", async () => {
    const gut = await probe(async () => (await q("insert into public.projekte (titel, ln_modus) values ('E', 'infrago_buero') returning ln_modus"))[0].ln_modus);
    expect(gut).toBe("infrago_buero");
    let code = null;
    await probe(async () => { try { await q("insert into public.projekte (titel, ln_modus) values ('E', 'anders')"); } catch (e) { code = e.code; } });
    expect(code).toBe("23514");
  });
  it("droits : aucun droit de colonne propre aux deux colonnes (attacl nul) — elles suivent la table, dont la migration ne touche aucun droit (prod : authenticated/anon « - » depuis Q7)", async () => {
    const r = await q(`select attname, attacl from pg_attribute where attrelid = 'public.projekte'::regclass
      and attname in ('ln_modus', 'unterschrift_vor_freigabe') order by attname`);
    expect(r).toEqual([{ attname: "ln_modus", attacl: null }, { attname: "unterschrift_vor_freigabe", attacl: null }]);
  });
});

describe("② state:projekte : la Leitung seule change les deux champs", () => {
  it("poser ln_modus + unterschrift_vor_freigabe sur p1 : master, chefin = 1 ligne ; les 4 autres profils « projekte » = 42501 ; le reste 0 ligne", async () => {
    const out = {};
    for (const d of ALLE) out[d] = await probe(() => kode(d, schreiben("state:projekte", BUERO)));
    expect(wer(out, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(out, (n) => n === "42501")).toEqual(PJ.filter((d) => !LEITUNG.includes(d)));
    expect(wer(out, (n) => n !== 1 && n !== "42501" && n !== 0)).toEqual([]);
    for (const d of ["lnb", "ma", "material", "lohn"]) expect(out[d], d).toBe(0);
  });
  it("chaque champ seul est gardé (unterschrift_vor_freigabe = false ; ln_modus seul)", async () => {
    const a = {}, b = {};
    for (const d of PJ) {
      a[d] = await probe(() => kode(d, schreiben("state:projekte", [{ ...PROJEKTE[0], unterschrift_vor_freigabe: false }, PROJEKTE[1]])));
      b[d] = await probe(() => kode(d, schreiben("state:projekte", [{ ...PROJEKTE[0], ln_modus: "infrago_buero" }, PROJEKTE[1]])));
    }
    expect(wer(a, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(b, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(a, (n) => n === "42501")).toEqual(["einsatzleiter", "projektmanager", "statistiker", "teamleiter"]);
  });
  it("réglage posé : les profils « projekte » changent le RESTE (titel) en gardant les champs ; vider ou modifier = 42501 ; la Leitung vide", async () => {
    const out = { rest: {}, leer: {}, wahr: {} };
    for (const d of PJ) {
      out.rest[d] = await probe(async () => { await bueroGesetzt(); return kode(d, schreiben("state:projekte", [{ ...BUERO[0], titel: "Umbenannt" }, BUERO[1]])); });
      out.leer[d] = await probe(async () => { await bueroGesetzt(); return kode(d, schreiben("state:projekte", PROJEKTE)); });
      out.wahr[d] = await probe(async () => { await bueroGesetzt(); return kode(d, schreiben("state:projekte", [{ ...BUERO[0], unterschrift_vor_freigabe: true }, BUERO[1]])); });
    }
    expect(wer(out.rest, (n) => n === 1)).toEqual(PJ);
    expect(wer(out.leer, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(out.wahr, (n) => n === 1)).toEqual(LEITUNG);
  });
  it("un projet NEUF qui porte un réglage : 42501 hors Leitung ; un projet neuf aux champs null explicites passe", async () => {
    const mit = {}, ohne = {};
    for (const d of PJ) {
      mit[d] = await probe(() => kode(d, schreiben("state:projekte", [...PROJEKTE, { id: "p3", titel: "Neu", ln_modus: "infrago_buero" }])));
      ohne[d] = await probe(() => kode(d, schreiben("state:projekte", [...PROJEKTE, { id: "p3", titel: "Neu", ln_modus: null, unterschrift_vor_freigabe: null }])));
    }
    expect(wer(mit, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(ohne, (n) => n === 1)).toEqual(PJ);
  });
  it("upsert (INSERT … ON CONFLICT) jugé contre la ligne existante : inchangé passe, changé = 42501 hors Leitung", async () => {
    const gleich = {}, anders = {};
    for (const d of PJ) {
      gleich[d] = await probe(async () => { await bueroGesetzt(); return kode(d, upsert("state:projekte", [{ ...BUERO[0], titel: "Upsert" }, BUERO[1]])); });
      anders[d] = await probe(async () => { await bueroGesetzt(); return kode(d, upsert("state:projekte", PROJEKTE)); });
    }
    expect(wer(gleich, (n) => n === 1)).toEqual(PJ);
    expect(wer(anders, (n) => n === 1)).toEqual(LEITUNG);
  });
  it("retirer un projet réglé (geste annoncé) : pas jugé ici — le projektmanager le retire comme avant", async () => {
    const r = await probe(async () => { await bueroGesetzt(); return kode("projektmanager", mitEntfernen("state:projekte", [BUERO[1]], ["p1"])); });
    expect(r).toBe(true);
  });
  it("demo:state:projekte est gardée de même", async () => {
    const out = {};
    for (const d of ["master", "projektmanager"]) out[d] = await probe(async () => {
      await q("insert into public.app_state (key, value, version) values ('demo:state:projekte', $1, 1)", [JSON.stringify(PROJEKTE)]);
      return kode(d, schreiben("demo:state:projekte", BUERO));
    });
    expect(out.master).toBe(1);
    expect(out.projektmanager).toBe("42501");
  });
  it("le service (sans claims) n'est pas jugé", async () => {
    const n = await probe(async () => (await q("update public.app_state set value = $1 where key = 'state:projekte' returning key", [JSON.stringify(BUERO)])).length);
    expect(n).toBe(1);
  });
});

describe("② Papierkorb : un Büro-Projekt retiré revient par la Leitung (papierkorb_wiederherstellen)", () => {
  /** p1 réglé (service), retiré par la Leitung (geste annoncé) → la ligne du Papierkorb ; puis restaurer comme `d`. */
  const zurueck = (d) => probe(async () => {
    await bueroGesetzt();
    const weg = await kode("master", mitEntfernen("state:projekte", [BUERO[1]], ["p1"]));
    const pk = (await q("select id, daten ->> 'ln_modus' m, daten ->> 'unterschrift_vor_freigabe' u from public.papierkorb where domaene = 'projekte' and eintrag_id = 'p1' order by entfernt_am desc limit 1"))[0];
    const r = await kode(d, async () => (await q("select public.papierkorb_wiederherstellen($1) r", [pk.id]))[0].r.ok);
    const p1 = JSON.parse((await q("select value from public.app_state where key = 'state:projekte'"))[0].value).find((x) => x.id === "p1") || null;
    return { weg, lesbar: { m: pk.m, u: pk.u }, r, ln_modus: p1 && p1.ln_modus };
  });
  it("la ligne du Papierkorb porte les deux champs (lus par papierkorbLesen : daten->>ln_modus / unterschrift_vor_freigabe)", async () => {
    const r = await zurueck("master");
    expect(r.weg).toBe(true);
    expect(r.lesbar).toEqual({ m: "infrago_buero", u: "false" });
  });
  it("Leitung (master, chefin) : restauré, le réglage revient avec le projet", async () => {
    for (const d of LEITUNG) expect((({ r, ln_modus }) => ({ r, ln_modus }))(await zurueck(d)), d).toEqual({ r: true, ln_modus: "infrago_buero" });
  });
  it("hors Leitung (projektmanager, einsatzleiter, lnb) : refusé (42501), rien ne revient", async () => {
    for (const d of ["projektmanager", "einsatzleiter", "lnb"]) expect((({ r, ln_modus }) => ({ r, ln_modus }))(await zurueck(d)), d).toEqual({ r: "42501", ln_modus: null });
  });
});

describe("② témoins : aujourd'hui inchangé (NULL partout)", () => {
  it("lecture : les 15 profils Dispo lisent state:projekte, le Mitarbeiter non (comme avant), réglage posé ou non", async () => {
    const vor = {}, nach = {};
    for (const d of ALLE) {
      vor[d] = await probe(() => kode(d, async () => (await q("select key from public.app_state where key = 'state:projekte'")).length));
      nach[d] = await probe(async () => { await bueroGesetzt(); return kode(d, async () => (await q("select value from public.app_state where key = 'state:projekte'")).map((r) => JSON.parse(r.value)[0].ln_modus)); });
    }
    expect(wer(vor, (n) => n === 1)).toEqual([...DROLES].sort());
    expect(vor.ma).toBe(0);
    expect(wer(nach, (v) => Array.isArray(v) && v[0] === "infrago_buero")).toEqual([...DROLES].sort());
    expect(nach.ma).toEqual([]);
  });
  it("une écriture d'aujourd'hui (sans les deux champs) : les 6 mêmes profils écrivent, comme le banc pd-projekte-rechte", async () => {
    const out = {};
    for (const d of ALLE) out[d] = await probe(() => kode(d, schreiben("state:projekte", [...PROJEKTE, { id: "p3", titel: "Neu" }])));
    expect(wer(out, (n) => n === 1)).toEqual(PJ);
    expect(wer(out, (n) => n !== 1 && n !== 0)).toEqual([]);
  });
});

describe("③ forme : fonction, déclencheur, Probe, inverse", () => {
  it("SECURITY DEFINER, search_path vide, aucun EXECUTE pour anon/authenticated ; déclencheur BEFORE INSERT OR UPDATE sur les deux clés", async () => {
    const f = (await q(`select p.prosecdef, p.proconfig, has_function_privilege('authenticated', p.oid, 'EXECUTE') a, has_function_privilege('anon', p.oid, 'EXECUTE') n
      from pg_proc p where p.oid = 'public.app_state_ln_projekt_buero_felder()'::regprocedure`))[0];
    expect(f).toEqual({ prosecdef: true, proconfig: ['search_path=""'], a: false, n: false });
    const t = (await q("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_18d_ln_projekt_buero_felder'"))[0].d;
    expect(t).toMatch(/BEFORE INSERT OR UPDATE ON public\.app_state/);
    expect(t).toMatch(/'state:projekte'/);
    expect(t).toMatch(/'demo:state:projekte'/);
  });
  it("la Probe de la porte directe porte la même garde (parité)", async () => {
    const p = (await q("select public.dokumente_probe_paritaet() p"))[0].p;
    expect(p.fehlt).toEqual([]);
    expect(p.zuviel).toEqual([]);
  });
  it("le fichier : aucun GRANT, aucun DELETE/TRUNCATE/DROP TABLE/DROP COLUMN, la clé n'est pas lue (pas de ligne ETAT-CIBLE)", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(/\bgrant\b/i.test(s)).toBe(false);
    expect(/\b(delete\s+from|truncate|drop\s+table|drop\s+column)\b/i.test(s)).toBe(false);
    expect(s.includes("read_from")).toBe(false);
  });
  it("inverse : 55000 sous la clé « an » ; AUS : retire la garde, les colonnes restent", async () => {
    const sql = fs.readFileSync(INVERSE, "utf8");
    let code = null;
    await probe(async () => {
      await q(`insert into public.app_config (key, value) values ('read_from', '{"ln:projekt_buero_1203":"an"}'::jsonb)
        on conflict (key) do update set value = public.app_config.value || excluded.value`);
      try { await db.exec(sql); } catch (e) { code = e.code; }
    });
    expect(code).toBe("55000");
    const r = await probe(async () => {
      await db.exec(sql);
      return {
        trigger: (await q("select count(*)::int n from pg_trigger where tgname = 'trg_18d_ln_projekt_buero_felder'"))[0].n,
        spalten: (await q("select count(*)::int n from information_schema.columns where table_schema = 'public' and table_name = 'projekte' and column_name in ('ln_modus', 'unterschrift_vor_freigabe')"))[0].n,
        pm: await kode("projektmanager", schreiben("state:projekte", BUERO)),
        paritaet: (await q("select public.dokumente_probe_paritaet() p"))[0].p.fehlt,
      };
    });
    expect(r).toEqual({ trigger: 0, spalten: 2, pm: 1, paritaet: [] });
  });
});
