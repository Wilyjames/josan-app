// ============================================================
//  Z1 (24.12.2026) · 20261224015100 : l'escalade du jour d'expiration, une cloche avec la liste ; un seul papier garde les cloches d'hier (PGlite, monde de banc).
//   Rappels de 30 et de 7 jours, deuxième passage, papier réglé, papier qui bloque, clé éteinte, les autres rappels, le retour exact.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224015100_dok_eskalation_eine_glocke_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
const HEUTE = "(now() at time zone 'Europe/Berlin')::date", u = (p, i) => `${p}0000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
const TYP = { frei: u(7, 1), med: u(7, 2), fremd: u(7, 3) }, KV = { frei: "t-frei", med: "t-med", fremd: "t-fremd" };
const WER = ["Anna Probe", "Bert Muster", "Cora Beispiel", "Dirk Erfunden"];
let docs = [], tag7, w = 0;   // event_log ist unlöschbar : jede Welt hat eigene Papiere
/** n papiers : [personne, type, jours] */
const welt = (liste) => frei(async () => {
  await db.exec("delete from public.notifications; delete from public.erinnerungen; delete from public.ma_dokumente; delete from public.waechter_gemerkt_1223 where aufgabe = 'ablauf-je-person'");
  await db.exec("do $$ begin if to_regclass('public.dok_ablauf_gesagt_1224') is not null then delete from public.dok_ablauf_gesagt_1224; end if; end $$");
  docs = []; w++;
  for (const [i, [wer, t, in_]] of liste.entries()) {
    const d = (await q(`select (${HEUTE} + $1::int)::text d`, [in_]))[0].d; docs.push({ id: `d${i}`, uuid: u(8, w * 1000 + i), ma: `z1-ma${wer}`, typ: t, d, in_ });
    await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, created_at, daten) values ($1, $2, $3, $4, $5, '2026-01-02', $6)", [u(8, w * 1000 + i), u(9, wer), TYP[t], d, `d${i}`, { ablaufAm: d }]);
  }
  await q("insert into public.app_state (key, value) values ('state:verwaltung', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({
    dokumentTypen: [{ id: "t-frei", name: "Staplerschein", kategorie: "fahrerlaubnis", warnungTage: [30, 7] }, { id: "t-med", name: "Impfbuch", kategorie: "medizinisch", warnungTage: [30, 7] }],
    maDokumente: docs.map((x) => ({ id: x.id, mitarbeiterId: x.ma, typId: KV[x.typ], ablaufAm: x.d })) })]);
});
const VIER = [[0, "frei", 7], [0, "frei", 7], [0, "frei", 7], [1, "frei", 7], [1, "frei", 7], [2, "frei", 7], [3, "med", 7], [3, "fremd", 7]].map((x) => [x[0], x[1], 0]);
const glocken = (wo = "true") => q(`select empfaenger_id e, an, typ, quelle_id qid, titel, text, daten, created_at c, gelesen_am g, push_ergebnis p, zurueckgezogen_am z from public.notifications where ${wo} order by quelle_id, empfaenger_id`);
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(lies("supabase/rollback/20261226011100_unbeantwortet_drei_einsatzleitung_1226_inverse.sql"));   // 20261226011100 vient après : pour jouer 015100 et son retour, on la défait d'abord
  await q("update public.app_config set value = value || '{\"concept:signale_v2_1216\":\"an\",\"glocke:keine_auferstehung_1064\":\"an\"}' where key = 'read_from'");
  await frei(async () => {
    for (const [i, n] of WER.entries()) await q("insert into public.mitarbeiter (id, name, source_key) values ($1, $2, $3)", [u(9, i), n, `z1-ma${i}`]);
    for (const [k, n, kat] of [["frei", "Staplerschein", "sonstiges"], ["med", "Impfbuch", "medizinisch"], ["fremd", "Unbekanntes", "sonstiges"]])
      await q("insert into public.dokument_typen (id, name, kategorie, warnung_tage, source_key) values ($1, $2, $3::public.dokument_kategorie, '{30,7}', $4)", [TYP[k], n, kat, KV[k]]);
  });
  await frei(() => q("insert into public.profiles (id, email, rolle, role, drole, aktiv) select ('a0000000-0000-4000-8000-00000000000' || n)::uuid, 'z1-' || r || '@bank.test', r::public.rolle, 'disposition', r, true from (values (1, 'einsatzplaner'), (2, 'teamleiter')) v(n, r) on conflict (id) do nothing"));
  tag7 = (await q(`select to_char(${HEUTE}, 'DD.MM.YYYY') d, 'dok-ablauf-eskalation:' || ${HEUTE} l`))[0];
}, 300000);
afterAll(async () => { await db?.close(); });

const rappel = (stufen) => frei(async () => { for (const x of docs) for (const s of stufen) await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ('dokument_ablauf', 'ma_dokumente', $1, now() - interval '1 minute', $2, 'teamleiter')", [x.uuid, s]); });
const lauf = () => q("select public.erinnerungen_verarbeiten() n").then((x) => x[0].n);
const reihen = () => q("select typ, ref_id, stufe, aktiv from public.erinnerungen order by ref_id, stufe, aktiv");
const schalter = (v) => q("update public.app_config set value = value || jsonb_build_object('concept:signale_v2_1216', $1::text) where key = 'read_from'", [v]);

describe("Eskalation am Ablauftag : eine Glocke, mit der Liste", () => {
  it("① acht Papiere, zwei Erinnerungen je Papier : eine Eskalation je Person des Büros, ein « Unbeantwortet » ; zwölf Stunden später Stille", async () => {
    await db.exec(INV); await welt(VIER); await rappel([1, 2]); expect(await lauf()).toBe(16); const alt = await glocken(), rAlt = await reihen(), esk = alt.filter((x) => x.typ === "eskalation_dokument_ablauf"), P = new Set(esk.map((x) => x.e)); expect(esk.length).toBeGreaterThanOrEqual(8 * P.size);
    await db.exec(MIG); await welt(VIER); await rappel([1, 2]); expect(await lauf()).toBe(16); expect((await reihen()).map(({ ref_id, ...x }) => x)).toEqual(rAlt.map(({ ref_id, ...x }) => x));
    const neu = await glocken("typ like 'eskalation%'"); expect(neu.map((x) => x.e).sort()).toEqual([...P].sort());
    expect(neu[0]).toMatchObject({ an: "dispo:verwaltung", typ: "eskalation_dokument_ablauf_liste", qid: tag7.l, titel: "Eskalation: 8 Dokumente laufen ab", p: "nur_glocke", text: `Bitte erneuern lassen · kein Sperrgrund · Ablauf am ${tag7.d} · 3 Personen: Anna Probe (3), Bert Muster (2), Cora Beispiel (1) · dazu 2 weitere, Namen in der Verwaltung` });
    const un = (l) => l.filter((x) => x.titel.startsWith("Unbeantwortet")); expect(un(alt).length).toBeGreaterThan(7); const u1 = un(await glocken()); expect(u1.length).toBe(un(alt).length / 8); expect(u1[0].titel).toBe("Unbeantwortet: 8 Dokumente laufen ab");
    const vor = await glocken(); await frei(() => db.exec("update public.erinnerungen set naechste_am = now() - interval '1 minute' where aktiv")); expect(await lauf()).toBe(8); expect(await glocken()).toEqual(vor);
  }, 300000);
  it("② ein einziges Papier : dieselben Glocken wie gestern", async () => {
    const bild = async () => (await glocken()).map(({ c, qid, ...x }) => x), einmal = async (sql) => { await db.exec(sql); await welt([[0, "frei", 0]]); await rappel([1, 2]); await lauf(); return bild(); };
    const alt = await einmal(INV), neu = await einmal(MIG); expect(alt.length).toBeGreaterThan(1); expect(neu).toHaveLength(alt.length); const s = (l) => l.map((x) => JSON.stringify(x)).sort(); expect(s(neu)).toEqual(s(alt));
  }, 300000);
  it("③ Geregeltes wird nicht mehr eskaliert ; die Liste ersetzt die von vor sieben Tagen und geht, wenn alles geregelt ist", async () => {
    await welt([[0, "frei", 0], [1, "frei", 0], [2, "frei", 0]]);
    await db.exec(`insert into public.dok_ablauf_gesagt_1224 (quelle_id, dok, liste) select 'dok-ablauf:' || source_key || ':' || ablauf_am || ':7', source_key, 'dok-ablauf-liste:alt' from public.ma_dokumente`);
    await db.exec("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, quelle_id) select e, 'dispo:verwaltung', 'dokument_ablauf_liste', 'wichtig', 'alt', 'dok-ablauf-liste:alt' from public.glocke_empfaenger('dispo:verwaltung') e");
    await frei(() => q(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, created_at) values ($1, $2, $3, ${HEUTE} + 400, 'neu', '2026-02-01')`, [u(8, 999998), u(9, 2), TYP.frei]));
    await rappel([2]); await lauf(); const da = () => glocken("zurueckgezogen_am is null and typ like '%dokument_ablauf_liste'"); expect((await da()).find((x) => x.qid === tag7.l).titel).toBe("Eskalation: 2 Dokumente laufen ab");
    await q("select public.dok_glocken_geregelt_1224()"); expect(new Set((await da()).map((x) => x.qid))).toEqual(new Set([tag7.l]));   // Cora ist erneuert, die zwei anderen sind eskaliert
    await frei(() => db.exec("update public.ma_dokumente set deleted_at = now()")); await q("select public.dok_glocken_geregelt_1224()"); expect(await da()).toEqual([]);
  }, 300000);
  it("④ Schalter aus : an die Rolle der Erinnerung, eine Zahl, kein Name ; eine andere Erinnerung bleibt eine je Sache", async () => {
    await schalter("aus"); await welt(VIER); await rappel([2]);
    await frei(async () => { for (let i = 0; i < 3; i++) await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ('tankbeleg', 'x', $1, now() - interval '1 minute', 2, 'teamleiter')", [u(6, i)]); });
    await lauf(); await schalter("an"); const g = await glocken(), l = g.filter((x) => x.typ === "eskalation_dokument_ablauf_liste"), t = g.filter((x) => x.typ === "eskalation_tankbeleg"); expect(l.length).toBeGreaterThan(0); expect(t.length).toBe(3 * l.length); expect(new Set(l.map((x) => x.e)).size).toBe(l.length);
    for (const x of l) { expect(x.titel).toBe("Eskalation: 8 Dokumente laufen ab"); for (const n of WER) expect(x.text).not.toContain(n); }
  }, 300000);
  it("⑤ noch einmal gesetzt ; zurück ; von außen zu", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(), a = new Map(JSON.parse(vor).map((x) => [x.f, x.d]));
    expect(JSON.parse(nach).filter((x) => a.get(x.f) !== x.d).map((x) => x.f).sort()).toEqual(["dok_ablauf_listen_geregelt_1224(timestamp with time zone)", "dok_eskalation_sagen_1224(uuid[],jsonb)", "erinnerungen_verarbeiten()", "signal_namen_1223()"]);
    await db.exec(INV); expect(await stand()).toBe(vor); await db.exec(MIG); expect(await stand()).toBe(nach);
    expect((await q("select has_function_privilege('authenticated', 'public.dok_eskalation_sagen_1224(uuid[],jsonb)', 'execute') f"))[0].f).toBe(false);
  }, 300000);
  it("⑥ 20261224015200 : ein Körper mit Windows-Zeilenenden, ganz oder stellenweise, wird getroffen ; ohne Anker hält alles an", async () => {
    const M2 = lies("supabase/migrations/20261224015200_dok_eskalation_crlf_1224.sql"), I2 = lies("supabase/rollback/20261224015200_dok_eskalation_crlf_1224_inverse.sql"), F = "'public.erinnerungen_verarbeiten()'::regprocedure";
    const koerper = async () => (await q(`select pg_get_functiondef(${F}) d`))[0].d, nach = await stand(), neu = await koerper(); await db.exec(M2); expect(await stand()).toBe(nach);
    for (const wie of ["replace(substr(d, i), E'\\n', E'\\r\\n')", "regexp_replace(substr(d, i), E'(perform[^\\n]*)\\n', E'\\\\1\\r\\n', 'g')"]) {
      await db.exec(I2); await db.exec(INV); const alt = await koerper(); expect(alt).not.toContain("dok_eskalation_sagen");
      await db.exec(`do $w$ declare d text := pg_get_functiondef(${F}); i int := position('AS $function$' in d); begin execute left(d, i - 1) || ${wie}; end $w$`); expect(await koerper()).toContain("\r\n");
      await db.exec(MIG); expect(await koerper()).not.toBe(neu); await db.exec(M2); expect(await koerper()).toBe(neu); await db.exec(I2); expect(await koerper()).toBe(alt); await db.exec(M2);
    }
    await db.exec(I2); await db.exec(MIG.replace(/do \$z1\$[\s\S]*$/, "")); await db.exec(`do $w$ begin execute replace(pg_get_functiondef(${F}), 'v_titel text;', 'v_titel  text;'); end $w$`); const fremd = await koerper();
    await expect(db.exec(M2)).rejects.toThrow(/nicht genau einmal/); expect(await koerper()).toBe(fremd);
    await db.exec(`do $w$ begin execute replace(pg_get_functiondef(${F}), 'v_titel  text;', 'v_titel text;'); end $w$`); await db.exec(M2);
  }, 300000);
});
