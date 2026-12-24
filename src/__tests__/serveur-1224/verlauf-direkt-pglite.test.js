// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224008000 : verlauf_direkt_verdeckt, la même réponse, ligne par ligne (PGlite, monde de banc).
//   ① chaque aktion × chaque détail × les huit positions des trois clés × quatre comptes ; ② le journal lu en direct par chaque compte ;
//   ③ signature et droits inchangés, rejouable, inverse au caractère, corps inattendu laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const NAME = "20261224008000_verlauf_direkt_schnell_1224";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`);
const SCHALTER = ["verlauf:lohnsatz_maske", "verlauf:austritt_satz_maske", "verlauf:personendaten_ohne_wert_1223"];
const WER = KONTEN.filter((k) => ["chefin", "lohn", "einsatzleiter", "mitarbeiter"].includes(k.drole));
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const stand = async () => q("select oid::regprocedure::text f, proname n, md5(pg_get_functiondef(oid)) d, proacl::text a, proowner o from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1");
const alsKonto = async (k, rolle, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); if (rolle) await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const antworten = async () => {
  const aus = {};
  for (let m = 0; m < 8; m++) {
    await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(Object.fromEntries(SCHALTER.map((s, i) => [s, (m >> i) & 1 ? "an" : "aus"])))]);
    for (const k of WER) {
      aus[`f${m} ${k.drole}`] = await alsKonto(k, false, async () => (await q("select string_agg(coalesce(public.verlauf_direkt_verdeckt(a, p)::text, '∅'), ',' order by nr) t from bank_faelle"))[0].t.split(","));
      aus[`l${m} ${k.drole}`] = await alsKonto(k, true, async () => (await q("select coalesce(string_agg(ref_text, ',' order by ref_text), '') t from public.event_log where quelle_key = 'bank1224'"))[0].t.split(","));
    }
  }
  return aus;
};

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  await db.exec(`create table bank_faelle as select row_number() over () nr, a, p from
    unnest(array[null, '', 'plan_gesendet', 'buero_kondition', 'buero_kondition_entfernt', 'mitarbeiter_entfernt', 'mitarbeiter_geaendert', 'eintrag_richtiggestellt', 'stundensatz_geaendert', 'lohnsatz_geaendert', 'antrag_entschieden']) a,
    unnest(array[null, '{}', '[]', '"x"', 'null', '{"details":null}', '{"details":"x"}', '{"details":{"stundenlohn":null}}', '{"details":{"stundenlohn":12.5}}', '{"details":{"feld":"tel"}}', '{"details":{"feld":"Adresse"}}', '{"details":{"feld":"name"}}', '{"details":{"feld":7}}',
      '{"details":{"original_aktion":"buero_kondition","aktion":"buero_kondition","korrigiert":"buero_kondition"}}', '{"details":{"original_aktion":"mitarbeiter_geaendert","aktion":"mitarbeiter_geaendert"}}']::jsonb[]) p;
    grant select on bank_faelle to public;`);
  // les actions que le serveur connaît comme « taux horaire », lues dans sa propre liste
  await db.exec("insert into bank_faelle select 10000 + row_number() over (), x.a, p from (select distinct m[1] a from pg_proc, regexp_matches(prosrc, '''([a-z_]+)''', 'g') m where proname in ('verlauf_stundensatz_aktion', 'verlauf_korrigierte_aktion')) x, unnest(array['{}', '{\"details\":{\"feld\":\"start\",\"stundenlohn\":1}}']::jsonb[]) p");
  await db.exec("set session_replication_role = replica");
  await db.exec("insert into public.event_log (typ, domaene, aktion, payload, quelle_key, ref_text) select 'verlauf', 'plan', a, p, 'bank1224', lpad(nr::text, 6, '0') from bank_faelle");
  await db.exec("set session_replication_role = origin");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("la lecture directe du journal, sans une requête par ligne", () => {
  it("même réponse ligne par ligne ; formes, rejeu, inverse, corps inattendu", async () => {
    const vorF = await stand(), vor = await antworten();
    await db.exec(MIG); const nachF = await stand();
    expect(nachF.filter((x, i) => x.d !== vorF[i].d).map((x) => x.n)).toEqual(["verlauf_direkt_verdeckt"]);
    const ohne = (l) => l.map((x) => [x.f, x.a, x.o]); expect(ohne(nachF)).toEqual(ohne(vorF));
    const nach = await antworten(); for (const k of Object.keys(vor)) expect(nach[k], k).toEqual(vor[k]);
    // le banc n'est pas vide : des lignes cachées et des lignes montrées, et le journal se lit
    expect(vor["f7 einsatzleiter"].filter((x) => x === "true").length).toBeGreaterThan(20); expect(vor["f0 einsatzleiter"].includes("true")).toBe(false); expect(vor["f7 chefin"].filter((x) => x === "false").length).toBeGreaterThan(50);
    expect(vor["l0 chefin"].length).toBeGreaterThan(vor["l7 chefin"].length); expect(vor["l7 chefin"].length).toBeGreaterThan(50);
    await db.exec(MIG); expect(await stand()).toEqual(nachF); await db.exec(INV); expect(await stand()).toEqual(vorF);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.verlauf_direkt_verdeckt(text,jsonb)'::regprocedure), 'SRV2 ende', 'SRV2  ende'); end $$");
    const x = await stand(); await db.exec(MIG); expect(await stand()).toEqual(x);
  }, 300000);
});
