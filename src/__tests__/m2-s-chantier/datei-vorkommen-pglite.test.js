// ============================================================
//  M2.s-chantier (11.11.2026) — dat-05 / dat-06 (S-CHANTIER-21) : migrations
//  20261111421970 (table des segments) + 20261111421980 (greffe ; refonte de 421910/421920, jamais posées). Les juges app_state_datei_urteil / _gesundheit ne relisent un
//  blob d'état que si l'id PEUT y figurer (table des segments entre guillemets).
//  PARITÉ : deux mondes (sans / avec) ; 16 rôles + MA ; app_state_lesbar, urteil et
//  gesundheit identiques pour chaque clé file: (ids présents, absents, préfixes,
//  guillemets échappés, id hors motif, demo:) ; après une écriture (déclencheur),
//  après une écriture sans déclencheur (état périmé → relecture), après effacement.
//  Mesure : 60 empreintes, blobs de 2,7 Mo (rapport, sans borne en ms). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111421970_s_chantier_datei_segmente.sql";
const MIG2 = "20261111421980_s_chantier_datei_richter_vorfilter_greffe.sql";   // greffe par motif sur les corps en place (lot L 111900/111940 compris)
const LOT_L_EIN = "insert into public.app_config (key, value) values ('read_from', '{\"personalakte_datei_folgt\": \"ein\", \"datei_name_eindeutig\": \"ein\"}') on conflict (key) do update set value = public.app_config.value || excluded.value";
const LOT_L_AUS = "update public.app_config set value = value - 'personalakte_datei_folgt' - 'datei_name_eindeutig' where key = 'read_from'";
const ALLE = [...DROLES, "ma"];
let alt, neu;
const roh = async (db, sql, p) => { await db.exec("set session_replication_role = replica"); try { if (p) await db.query(sql, p); else await db.exec(sql); } finally { await db.exec("set session_replication_role = origin"); } };
const setzen = (db, k, v) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const MA = KONTEN.ma.maId;

const BLOBS = {
  "state:lohn": [{ id: "l1", maId: MA, fileId: "lf1" }, { id: "l2", maId: "x-b", fileId: "lf10" }, { id: "l3", maId: "x-c", fileId: "lf 2" }, { notiz: 'zitat \\"lf5\\" im Text' }],
  "state:dokumentationen": { eintraege: [{ id: "e1", dateiId: "df1", abteilungId: "lohn" }, { id: "e2", dateiId: "df2", abteilungId: "bau" }, { id: "e3", dateiId: "df3", abteilungId: "mitarbeiter" }] },
  "state:antraege": [{ id: "a1", maId: MA, fileId: "af1", typ: "krank" }, { id: "a2", maId: "x-b", fileId: "af2", typ: "krank" }, { id: "a3", name: "Anna Arndt", fileId: "af3", typ: "krank" }, { id: "a4", maId: "x-b", fileId: "af4", typ: "urlaub" }],
  "state:personalakte": { dokumente: { pd1: { dateiId: "pf1" }, pd2: { dateiId: "pf2" } } },
  "state:verwaltung": { maDokumente: [{ id: "pd1", mitarbeiterId: MA, typId: "t1" }, { id: "pd2", mitarbeiterId: "x-b", typId: "t2" }], dokumentTypen: [{ id: "t1", kategorie: "medizinisch" }, { id: "t2", kategorie: "allgemein" }] },
};
const IDS = ["lf1", "lf10", "lf", "lf 2", "lf5", "df1", "df2", "df3", "af1", "af2", "af3", "af4", "pf1", "pf2", "zz9", "l1", "maId", 'q"x'];
const KEYS = [...IDS.map((i) => "file:" + i), "demo:file:lf1", "demo:file:af1"];

async function decor(db) {
  for (const [k, v] of Object.entries(BLOBS)) { await setzen(db, k, v); await setzen(db, "demo:" + k, v); }
}
async function urteile(db) {
  const out = {};
  for (const w of ALLE) out[w] = await als(db, w, async () => (await db.query(
    "select k, public.app_state_lesbar(k) l, public.app_state_datei_urteil(k) u, public.app_state_datei_gesundheit(k) g from unnest($1::text[]) k order by k", [KEYS])).rows);
  return out;
}

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG, MIG2] }); await decor(alt);
  neu = await basisAufbauen(); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("dat-05/06 · juges des fichiers : même verdict, blob lu seulement si l'id peut y figurer", () => {
  it("la table des segments est tenue : version de la ligne = état ; 'lf1' présent, 'zz9' absent, 'q\"x' (guillemet) inconnu", async () => {
    const r = (sql, p) => neu.query(sql, p).then((x) => x.rows[0].v);
    expect(await r("select count(*)::int v from public.app_state_datei_segmente")).toBe(await r("select count(*)::int v from public.app_state where value is not null and key in ('state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte', 'state:ln', 'state:qualis', 'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte', 'demo:state:ln', 'demo:state:qualis')"));
    expect(await r("select count(*)::int v from public.app_state_datei_segmente")).toBeGreaterThanOrEqual(8);
    expect(await r("select public.app_state_datei_kommt_vor('state:lohn', 'lf1') v")).toBe(true);
    expect(await r("select public.app_state_datei_kommt_vor('state:lohn', 'zz9') v")).toBe(false);
    expect(await r("select public.app_state_datei_kommt_vor('state:lohn', 'lf 2') v")).toBe(true);
    expect(await r("select public.app_state_datei_kommt_vor('state:lohn', 'q\"x') v")).toBe(null);
    expect(await r("select public.app_state_datei_kommt_vor('state:lohn', repeat('a', 201)) v")).toBe(null);
    expect(await r("select public.app_state_datei_kommt_vor('state:fehlt', 'lf1') v")).toBe(false);
  });
  it("PARITÉ : 16 rôles + MA × 20 clés — lesbar, urteil, gesundheit identiques", async () => {
    const [a, b] = [await urteile(alt), await urteile(neu)];
    expect(b).toEqual(a);
    const wahr = Object.values(a).flat().filter((x) => x.u === true || x.g === true).length;
    const falsch = Object.values(a).flat().filter((x) => x.u === false || x.g === false).length;
    console.log(`[S-CHANTIER-21] verdicts urteil/gesundheit : ${wahr} vrais, ${falsch} faux (les deux mondes)`);
    expect(wahr).toBeGreaterThan(0); expect(falsch).toBeGreaterThan(0);
  });
  it("PARITÉ après écriture (déclencheur), après écriture SANS déclencheur (état périmé), après effacement", async () => {
    const lohn2 = [...BLOBS["state:lohn"], { id: "l9", maId: "x-c", fileId: "zz9" }];
    for (const db of [alt, neu]) await setzen(db, "state:lohn", lohn2);
    expect(await urteile(neu)).toEqual(await urteile(alt));
    const ant2 = [...BLOBS["state:antraege"], { id: "a9", maId: "x-c", fileId: "pf2", typ: "krank" }];
    for (const db of [alt, neu]) await roh(db, "update public.app_state set value = $1, version = version + 1 where key = 'state:antraege'", [JSON.stringify(ant2)]);
    expect((await neu.query("select public.app_state_datei_kommt_vor('state:antraege', 'pf2') v")).rows[0].v).toBe(null);   // périmé → relecture
    expect(await urteile(neu)).toEqual(await urteile(alt));
    for (const db of [alt, neu]) await roh(db, "delete from public.app_state where key = 'state:dokumentationen'");
    expect(await urteile(neu)).toEqual(await urteile(alt));
    for (const db of [alt, neu]) await setzen(db, "state:dokumentationen", BLOBS["state:dokumentationen"]);
    expect(await urteile(neu)).toEqual(await urteile(alt));
  });
  it("le déclencheur : un seul, AFTER INSERT OR UPDATE, avec WHEN sur les 6 clés (et demo:) ; les objets de l'ancienne 421910 n'existent pas", async () => {
    const d = (await neu.query("select pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_99_app_state_datei_vorkommen'")).rows;
    expect(d.length).toBe(1);
    expect(d[0].d).toMatch(/AFTER INSERT OR UPDATE ON public\.app_state FOR EACH ROW WHEN/);
    expect(d[0].d).toMatch(/state:personalakte/);
    expect((await neu.query("select to_regclass('public.app_state_datei_vorkommen') a, to_regclass('public.app_state_datei_vorkommen_stand') b, to_regprocedure('public.app_state_datei_vorkommen_trg()') c")).rows[0]).toEqual({ a: null, b: null, c: null });
  });
  it("lot L EIN (personalakte_datei_folgt + datei_name_eindeutig) : mêmes verdicts — la greffe garde les corrections de 111900/111940", async () => {
    for (const db of [alt, neu]) await db.exec(LOT_L_EIN);
    try { expect(await urteile(neu)).toEqual(await urteile(alt)); }
    finally { for (const db of [alt, neu]) await db.exec(LOT_L_AUS); }
  });
  it("les quatre juges : greffés (9 motifs « 421980 ») sur les corps de lot L, rien d'autre ne change", async () => {
    const def = async (db, fn) => (await db.query("select pg_get_functiondef($1::regprocedure) d", [fn])).rows[0].d;
    const FN = { "public.app_state_datei_urteil(text)": 2, "public.app_state_datei_gesundheit(text)": 2, "public.app_state_ma_lese_datei(text)": 2, "public.app_state_ma_datei(text,boolean,text,text)": 3 };
    for (const [fn, n] of Object.entries(FN)) {
      const [a, b] = [await def(alt, fn), await def(neu, fn)];
      expect((b.match(/\/\* 421980 \*\//g) || []).length, fn).toBe(n);
      // ôter la greffe rend le corps d'avant, mot pour mot
      const zurueck = b.replace(/\/\* 421980 \*\/ if coalesce\(public\.app_state_datei_kommt_vor(?:_wert)?\([^;]*\), true\) then (select [^;]*;) else v_\w+ := null; end if;/g, "$1");
      expect(zurueck, fn).toBe(a);
    }
    expect(await def(neu, "public.app_state_datei_gesundheit(text)")).toMatch(/personalakte_datei_folgt/);
    expect(await def(neu, "public.app_state_datei_gesundheit(text)")).toMatch(/app_state_ma_name_eindeutig/);
    expect(await def(neu, "public.app_state_ma_lese_datei(text)")).toMatch(/app_state_ma_name_eindeutig/);
    expect(await def(neu, "public.app_state_ma_datei(text,boolean,text,text)")).toMatch(/app_state_ma_name_eindeutig/);
  });
  it("PAS D'ORACLE (A.mig §11.22) : aucun compte connecté n'appelle kommt_vor / kommt_vor_wert (42501) — seuls les juges DEFINER et service_role", async () => {
    for (const w of ALLE) for (const fn of ["app_state_datei_kommt_vor", "app_state_datei_kommt_vor_wert"]) {
      const err = await als(neu, w, async () => { try { await neu.query(`select public.${fn}('state:lohn', 'lf1')`); return null; } catch (e) { return e.code; } });
      expect(err, w + " " + fn).toBe("42501");
    }
    const g = (await neu.query("select p.proname, array_agg(distinct r.rolname order by r.rolname) r from pg_proc p cross join pg_roles r where p.proname in ('app_state_datei_kommt_vor', 'app_state_datei_kommt_vor_wert') and r.rolname in ('anon', 'authenticated', 'service_role') and has_function_privilege(r.oid, p.oid, 'execute') group by 1 order by 1")).rows;
    expect(g).toEqual([{ proname: "app_state_datei_kommt_vor", r: ["service_role"] }, { proname: "app_state_datei_kommt_vor_wert", r: ["service_role"] }]);
  });
  it("la table des segments a SA ligne de classe (wache1 ①)", async () => {
    expect((await neu.query("select klasse from public.tabellen_klassen where tabelle = 'app_state_datei_segmente'")).rows).toEqual([{ klasse: "system" }]);
  });
  it("matrices éteintes (scharf = false) : mêmes verdicts", async () => {
    for (const db of [alt, neu]) await db.exec("update public.app_state_lesematrix set scharf = false where grundschluessel in ('#lohndateien', '#gesundheitsdateien')");
    try { expect(await urteile(neu)).toEqual(await urteile(alt)); }
    finally { for (const db of [alt, neu]) await db.exec("update public.app_state_lesematrix set scharf = true where grundschluessel in ('#lohndateien', '#gesundheitsdateien')"); }
  });
  it("mesure : 60 empreintes kv_dateien_stand, blobs ~2,7 Mo (aucun ne cite les pièces) — avant/après, et coût d'une écriture de state:lohn", async () => {
    const BIG = (db) => roh(db, `
      update public.app_state set value = (select jsonb_agg(jsonb_build_object('id', 'l' || g, 'maId', 'm' || (g % 200), 'fileId', 'lf' || g, 'notiz', repeat('x', 120)))::text from generate_series(1, 3000) g), version = version + 1 where key = 'state:lohn';
      update public.app_state set value = (select jsonb_build_object('eintraege', jsonb_agg(jsonb_build_object('id', 'e' || g, 'dateiId', 'df' || g, 'abteilungId', 'lohn', 'text', repeat('y', 200))))::text from generate_series(1, 3000) g), version = version + 1 where key = 'state:dokumentationen';
      update public.app_state set value = (select jsonb_agg(jsonb_build_object('id', 'a' || g, 'maId', 'm' || (g % 200), 'fileId', 'af' || g, 'typ', 'krank', 'name', 'N' || g, 'text', repeat('z', 150)))::text from generate_series(1, 3000) g), version = version + 1 where key = 'state:antraege';
      update public.app_state set value = (select jsonb_build_object('dokumente', jsonb_object_agg('pd' || g, jsonb_build_object('dateiId', 'pf' || g, 'notiz', repeat('w', 150))))::text from generate_series(1, 3000) g), version = version + 1 where key = 'state:personalakte';
      insert into public.app_state (key, value) select 'file:p' || g, '{"name":"n"}' from generate_series(1, 60) g on conflict do nothing;
      insert into public.kv_dateien_stand (key, version, sha256, bytes) select 'file:p' || g, 0, md5(g::text), 70 from generate_series(1, 60) g on conflict do nothing`);
    await BIG(alt); await BIG(neu);
    for (const k of ["state:lohn", "state:dokumentationen", "state:antraege", "state:personalakte"]) await neu.query("select public.app_state_datei_vorkommen_bauen($1)", [k]);   // (écrit sans déclencheur ci-dessus)
    const KEYS60 = Array.from({ length: 60 }, (_, i) => "file:p" + (i + 1));
    const t = (db, w) => als(db, w, async () => { const s = "select key, sha256 from public.kv_dateien_stand where key = any($1)"; await db.query(s, [KEYS60]);
      const a = performance.now(); for (let i = 0; i < 3; i++) await db.query(s, [KEYS60]); return (performance.now() - a) / 3; });
    const m = {};
    for (const w of ["teamleiter", "ma"]) m[w] = [await t(alt, w), await t(neu, w)];
    const schreib = async (db) => { const v = (await db.query("select value from public.app_state where key = 'state:lohn'")).rows[0].value;
      const a = performance.now(); await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:lohn'", [v]); return performance.now() - a; };
    // INVENTAIRE ZÉRO (11.11.2026, A.t32) : les trois rapports de temps tombaient sous la charge de la suite
    // (1,31 au lieu de > 1,5 : la machine, pas le juge). La PROPRIÉTÉ se juge maintenant en COMPTES, sans
    // horloge ; les temps restent mesurés et écrits au rapport, aucun n'est une borne.
    //  · lecture : un juge greffé (421980) ne relit un blob que si kommt_vor / kommt_vor_wert ne disent pas
    //    false. Pour les 60 empreintes × les 6 sources : 0 relecture possible ; témoin : un id présent est vu.
    const QUELLEN = ["state:lohn", "state:dokumentationen", "state:antraege", "state:personalakte", "state:ln", "state:qualis"];
    const IDS60 = KEYS60.map((k) => k.slice(5));
    const relus = async (fn) => (await neu.query(`select count(*)::int n from unnest($1::text[]) q, unnest($2::text[]) i where coalesce(public.${fn}(q, i), true)`, [QUELLEN, IDS60])).rows[0].n;
    expect(await relus("app_state_datei_kommt_vor"), "60 empreintes : aucun blob relu (kommt_vor)").toBe(0);
    expect(await relus("app_state_datei_kommt_vor_wert"), "60 empreintes : aucun blob relu (kommt_vor_wert)").toBe(0);
    expect((await neu.query("select public.app_state_datei_kommt_vor('state:lohn', 'lf7') v")).rows[0].v, "témoin : un id présent est vu").toBe(true);
    //  · écriture : une écriture de state:lohn ne réécrit QUE sa ligne de segments (xmin), pas les autres blobs.
    const seg = async () => new Map((await neu.query("select quelle, xmin::text x from public.app_state_datei_segmente")).rows.map((r) => [r.quelle, r.x]));
    const s0 = await seg();
    const w2 = [await schreib(alt), await schreib(neu)];
    const s1 = await seg();
    expect([...s1].filter(([k, x]) => s0.get(k) !== x).map(([k]) => k), "écriture de state:lohn : une seule ligne de segments réécrite").toEqual(["state:lohn"]);
    console.log(`[S-CHANTIER-21] 60 empreintes, blobs 2,7 Mo : Teamleiter ${m.teamleiter[0].toFixed(0)} → ${m.teamleiter[1].toFixed(0)} ms ; Mitarbeiter ${m.ma[0].toFixed(0)} → ${m.ma[1].toFixed(0)} ms ; écriture state:lohn (master) ${w2[0].toFixed(0)} → ${w2[1].toFixed(0)} ms (rapport, sans borne)`);
  }, 300000);
});
