// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224011800 : zwilling_ersatz_optionen, même réponse, chaque nom nettoyé une fois (PGlite, monde de banc).
//   ① semaines, Mitarbeiter, réponses et demandes tirés au sort : même texte (ou même refus) avant et après, pour tous les comptes ;
//   ② le nombre de nettoyages ne dépend plus de personnes × cases ; ③ rejeu, retour exact, autre texte laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224011800_ersatz_optionen_schnell_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows, TAG = "z1-kw53";
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const frage = (k, a) => als(k, async () => { try { return (await q("select public.zwilling_ersatz_optionen($1, $2::int, $3::int, $4::int)::text t", a))[0].t; } catch (e) { return `${e.code} ${e.message}`; } });
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
const kv = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
let s = 7; const z = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % n; }, aus = (l) => l[z(l.length)];
const chefin = KONTEN.find((k) => k.drole === "chefin");
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a, provolatile v from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));

const NAMEN = Array.from({ length: 14 }, (_, i) => `MA Probe ${i}`), FUNK = ["SiPo", "SiPo Sicherungsposten", "Kranfahrer", "BüP", ""];
const anders = (n) => aus([n, n, n.toUpperCase(), ` ${n} `, n.replace(" ", "  "), n.replace(" ", "\u00a0")]);   // la même personne, écrite autrement
const zelle = () => (z(4) === 0 ? aus([null, [], "x", ["SiPo"]]) : [aus(FUNK), z(5) ? anders(aus(NAMEN)) : "", z(4) ? "" : anders(aus(NAMEN)), "", z(3) ? "" : `m${z(14)}`, z(3) ? "" : `m${z(14)}`]);
const welt = () => {
  const bl = () => ({ t: Array(7).fill("Baustelle (erfunden)"), d: aus([Array.from({ length: 7 }, () => [aus(["07:00-16:00", "20 - 5", "7.30 bis 12", "", "offen"])]), null]), p: Array.from({ length: 1 + z(5) }, () => (z(15) ? Array.from({ length: 7 }, zelle) : aus([null, "x"]))) });
  const conf = (f) => Object.fromEntries(NAMEN.filter(() => z(2)).map((n) => [`${TAG}_${n.toLowerCase()}`, f()])), st = () => aus(["bestaetigt", "abgelehnt", "offen", "", "gelesen"]);
  return {
    [`plan:week:${TAG}`]: z(20) ? { tag: TAG, monday: "2026-12-27T23:00:00.000Z", blocks: Array.from({ length: 1 + z(4) }, bl) } : aus([{ monday: "x" }, [], { tag: TAG }]),
    "app:stammdaten": z(20) ? { mitarbeiter: NAMEN.map((n, i) => aus([{ id: `m${i}`, name: anders(n), funktionen: [aus(FUNK), aus(FUNK)] }, { id: i, name: n }, { name: n, funktionen: [] }, { id: `m${i}`, name: n, funktionen: ["SiPo"] }, aus([null, { id: "leer", name: "" }, "x"])])) } : aus([{}, []]),
    "state:conf2": conf(() => ({ schichten: Object.fromEntries(Array.from({ length: z(4) }, () => [`b${z(4)}:t${z(7)}${z(2) ? `:p${z(4)}` : ""}`, { st: st() }])) })),
    "state:conf": conf(() => aus([st(), true, false, { st: st() }, null])),
    "state:antraege": Array.from({ length: z(12) }, () => ({ typ: aus(["urlaub", "krank", "abwesend", "tausch"]), status: aus(["genehmigt", "genehmigt", "offen"]), von: `2026-12-${28 + z(4)}`, bis: aus(["2026-12-31", "2027-01-02", "", null]), name: anders(aus(NAMEN)), ...(z(2) ? { mitarbeiterId: `m${z(14)}` } : {}), ...(z(6) ? {} : { deletedAt: "2026-12-01" }) })),
  };
};
const setzen = (w) => frei(async () => { for (const [k, v] of Object.entries(w)) await kv(k, v); });

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await q("update public.app_config set value = value || '{\"zwilling:leitstand_voll_1213\":\"an\",\"zwilling:q6_konzept_1213\":\"an\"}' where key = 'read_from'");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("Ersatz für eine Schicht", () => {
  it("① gezogene Wochen : derselbe Text, dieselbe Ablehnung", async () => {
    const arten = new Set(), gruende = new Set(); let optionen = 0;
    for (let i = 0; i < 150; i++) {
      await setzen(welt());
      const fragen = [[{ id: "00000000-0000-4000-8000-0000000000ff" }, [TAG, 0, 0, 0]], [chefin, [TAG, z(4), z(7), z(4)]], [chefin, [TAG, 0, z(7), 0]], [aus(KONTEN), [aus([TAG, "unbekannt", ""]), z(5), z(8), z(4)]]], lauf = async () => { const o = []; for (const [k, a] of fragen) o.push(await frage(k, a)); return o; };
      await db.exec(INV); const vor = await lauf(); await db.exec(MIG); expect(await lauf()).toEqual(vor);
      for (const t of vor) { if (!t.startsWith("{")) { arten.add(t.slice(0, 5)); continue; } const r = JSON.parse(t); arten.add("ok"); gruende.add(r.grund); optionen += r.optionen.length; for (const [k, n] of Object.entries(r.ausgeschlossen || {})) if (n) gruende.add(k); }
    }
    expect([...arten]).toEqual(expect.arrayContaining(["ok", "22023", "42501"])); expect([...gruende]).toEqual(expect.arrayContaining([null, "woche_unbekannt", "zelle_unbekannt", "funktion", "eingeplant", "abwesend", "abgelehnt", "wartend"])); expect(optionen).toBeGreaterThan(100);
  }, 300000);
  it("② jeder Name wird einmal gelesen, nicht je Person und Zelle", async () => {
    const M = Array.from({ length: 60 }, (_, i) => ({ id: `m${i}`, name: `MA Probe ${i}` })), reihe = (i) => Array.from({ length: 7 }, (_, d) => ["", `MA Probe ${(i * 7 + d) % 60}`, "", "", ""]);
    await setzen({ [`plan:week:${TAG}`]: { tag: TAG, monday: "2026-12-27T23:00:00.000Z", blocks: [{ p: Array.from({ length: 30 }, (_, i) => reihe(i)) }] }, "app:stammdaten": { mitarbeiter: M }, "state:conf": {}, "state:conf2": {}, "state:antraege": [] });
    const zahl = () => als(chefin, async () => { await db.exec("reset role; set local track_functions = 'all'; set local role authenticated"); const t = (await q("select public.zwilling_ersatz_optionen($1, 0, 0, 0)::text t", [TAG]))[0].t; expect(JSON.parse(t).schicht.tag).toBe(TAG); return Number((await q("select coalesce(sum(calls), 0) n from pg_stat_xact_user_functions where funcname = '_uk_js_clean'"))[0].n); });
    const neu = await zahl(); await db.exec(INV); const alt = await zahl(); await db.exec(MIG); expect(neu).toBeLessThan(4000); expect(alt).toBeGreaterThan(5 * neu);
  }, 300000);
  it("③ noch einmal gesetzt ; zurück ; ein fremder Text bleibt", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(); expect(JSON.parse(vor).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(nach)[i])).map((x) => x.f)).toEqual(["zwilling_ersatz_optionen(text,integer,integer,integer)"]); await db.exec(INV); expect(await stand()).toBe(vor);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.zwilling_ersatz_optionen(text,integer,integer,integer)'::regprocedure), '), mitarbeiter as (', '),  mitarbeiter as ('); end $$"); const fremd = await stand(); expect(fremd).not.toBe(vor); await db.exec(MIG); expect(await stand()).toBe(fremd); await db.exec(INV); expect(await stand()).toBe(fremd);
  }, 300000);
});
