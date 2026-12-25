// ============================================================
//  25.12.2026 · Journal schlanker (20261224016900) : jede Änderung wird auf ZWEI
//  Wegen geschrieben, dem von gestern (Kopie von audit_zeile) und dem neuen ; der
//  Rückbau muss Zeichen für Zeichen die Zeile von gestern geben.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261224016900_journal_vorher_nur_geaendert_1225.sql";
const INVERSE = "supabase/rollback/20261224016900_journal_vorher_nur_geaendert_1225_inverse.sql";
let db, vorher;
const q = async (s, p) => (await db.query(s, p)).rows;
const quelle = async (f) => (await q("select pg_get_functiondef($1::regprocedure) d", [f]))[0].d;
const letzte = async (n) => q("select id, payload::text p, public.audit_payload_voll(payload)::text voll, pg_column_size(payload)::int g from public.event_log where typ='j1225.update' order by id desc limit $1", [n]);
const gestern = async (n) => (await q("select p::text p, pg_column_size(p)::int g from public.j1225_gestern order by id desc limit $1", [n]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) { if (f === NEU) vorher = { zeile: await quelle("public.audit_zeile()"), med: await quelle("public.audit_med_verdeckt(jsonb)") }; await spielen(db, f); }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await spielen(db, NEU);   // rejouable
  await q("insert into public.app_config (key,value) values ('read_from','{\"db:pflichten\":\"ein\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");   // die Beweiskette schreibt mit
  await db.exec(`
    create table public.j1225 (id uuid primary key default gen_random_uuid(), name text, betrag numeric, liste text[], daten jsonb, am timestamptz default now(), leer text, notiz text default repeat('n', 300));
    create table public.j1225_gestern (id bigserial primary key, p jsonb);
    create function public.j1225_gestern_trg() returns trigger language plpgsql as $$ begin
      insert into public.j1225_gestern (p) values (jsonb_build_object('alt', to_jsonb(old), 'neu', to_jsonb(new))); return new; end $$;
    create trigger a_gestern after update on public.j1225 for each row execute function public.j1225_gestern_trg();
    create trigger b_heute after insert or update or delete on public.j1225 for each row execute function public.audit_zeile();
    insert into public.j1225 (name, betrag, liste, daten) values ('a', 1.0, '{x,y}', '{"b":1.0,"a":[1,null]}');`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Journal : alt nur geändert", () => {
  it("① der Rückbau gibt Zeichen für Zeichen die Zeile von gestern, auch bei 1.0 → 1.00, null, Listen und leerer Änderung", async () => {
    const saetze = ["name='b'", "betrag=1.00", "daten='{\"a\":[1,null],\"b\":1.00}'", "leer='x'", "leer=null", "liste='{}'", "liste=null", "name=name", "name='c', betrag=null, daten=null", "id=gen_random_uuid()"];
    for (const s of saetze) await q(`update public.j1225 set ${s}`);
    const h = await letzte(saetze.length), g = await gestern(saetze.length);
    expect(h.map((x) => x.voll)).toEqual(g.map((x) => x.p));
    const alt = h.reverse().map((x) => Object.keys(JSON.parse(x.p).alt).sort());
    expect(alt).toEqual([["name"], ["betrag"], ["daten"], ["leer"], ["leer"], ["liste"], ["liste"], [], ["betrag", "daten", "name"], ["id"]]);
    expect(h.reduce((s, x) => s + x.g, 0)).toBeLessThan(0.65 * g.reduce((s, x) => s + x.g, 0));
  });
  it("② insert und delete schreiben die ganze Zeile wie gestern ; andere Formen bleiben unverändert", async () => {
    await q("insert into public.j1225 (name) values ('weg')"); await q("delete from public.j1225 where name='weg'");
    const r = await q("select typ, payload from public.event_log where typ in ('j1225.insert','j1225.delete') order by id desc limit 2");
    expect(r.map((x) => [x.typ, Object.keys(x.payload).length])).toEqual([["j1225.delete", 8], ["j1225.insert", 8]]);
    for (const w of ['{"alt":"A","neu":"B"}', '{"alt":null,"neu":{"a":1}}', '{"x":1}', "[1]", "null"]) expect((await q("select public.audit_payload_voll($1::jsonb) = $1::jsonb g", [w]))[0].g).toBe(true);
    expect((await q("select public.audit_payload_voll(null) is null g"))[0].g).toBe(true);
  });
  it("③ die Regel für medizinische Angaben antwortet für jede Form wie gestern auf die ganze Zeile", async () => {
    await db.exec(vorher.med.replace("public.audit_med_verdeckt(", "public.j1225_med_gestern("));
    // Maske einer Sitzung ohne medizinisches Recht : Feld 3 = verdeckte, Feld 6 = freie Typen
    await db.exec("create or replace function public.med_maske() returns text language sql stable as $$ select 'x|x|,t-med,|x|x|,t-frei,'::text $$");
    const typen = [];
    for (const [k, kat] of [["t-frei", "medizinisch"], ["t-med", "medizinisch"], ["t-normal", "vertrag"]])
      typen.push((await q("insert into public.dokument_typen (name, source_key, daten) values ($1,$1,$2::jsonb) returning id::text i", [k, JSON.stringify({ kategorie: kat })]))[0].i);
    const faelle = [], gesehen = [];
    for (const t1 of [...typen, null]) for (const t2 of [...typen, null]) { const alt = { id: "1", typ_id: t1, mitarbeiter_id: "m1", status: "a" }, neu = { ...alt, typ_id: t2, status: "b" }; faelle.push([alt, neu]); }
    for (const [alt, neu] of faelle) {
      const teil = Object.fromEntries(Object.entries(alt).filter(([k, v]) => v !== neu[k]));
      const r = (await q("select public.j1225_med_gestern($1::jsonb) g, public.audit_med_verdeckt($2::jsonb) h, public.audit_med_verdeckt($1::jsonb) h2", [JSON.stringify({ alt, neu }), JSON.stringify({ alt: teil, neu })]))[0];
      expect([r.h, r.h2]).toEqual([r.g, r.g]);
      gesehen.push(r.g);
    }
    expect([gesehen.filter((x) => !x).length, gesehen.length]).toEqual([4, 16]);   // frei/normal unter sich : sichtbar ; alles andere verdeckt
  });
  it("③b der PIN bleibt verdeckt, die Beweiskette schliesst über schlanke Zeilen", async () => {
    await db.exec("create table public.j1225p (id uuid primary key default gen_random_uuid(), pin text, n int); create trigger b after update on public.j1225p for each row execute function public.audit_zeile(); insert into public.j1225p (pin,n) values ('4711',1); update public.j1225p set pin='4712'; update public.j1225p set n=2;");
    const p = (await q("select payload p from public.event_log where typ='j1225p.update' order by id")).map((x) => x.p);
    expect(p.map((x) => [x.alt.pin, x.neu.pin])).toEqual([["***", "***"], [undefined, "***"]]);
    expect(JSON.stringify(p)).not.toMatch(/471/);
    const k = (await q("select geprueft::int n, bruch_seq, grund from public.audit_kette_pruefen()"))[0];
    expect([k.bruch_seq, k.grund]).toEqual([null, null]);
    expect(k.n).toBeGreaterThan(5);
    // Gegenprobe : eine nachträglich gekürzte alte Zeile bricht die Kette. Darum bleibt jede alte Zeile, wie sie ist.
    await db.exec("begin; update public.event_log set payload = payload - 'alt' where id = (select max(id) from public.event_log where typ='j1225p.update')");
    expect((await q("select grund from public.audit_kette_pruefen()"))[0].grund).toBe("inhalt");
    await db.exec("rollback");
  });
  it("③c grosse Objekte (read_from) : alt und neu tragen nur die geänderten Schlüssel, jeder ganze Stand kommt zeichengleich zurück", async () => {
    const vielKeys = Object.fromEntries(Array.from({ length: 2000 }, (_, i) => ["bereich:schalter_" + i, i % 3 ? "an" : { stufe: 1.5, wer: ["a", null] }]));
    await db.exec("create table public.j1225_cfg (p jsonb, id bigserial); create function public.j1225_cfg_trg() returns trigger language plpgsql as $$ begin insert into public.j1225_cfg (p) values (jsonb_build_object('alt', to_jsonb(old), 'neu', to_jsonb(new))); return new; end $$; create trigger a_gestern after update on public.app_config for each row execute function public.j1225_cfg_trg()");
    await q("insert into public.app_config (key,value) values ('j_gross',$1::jsonb)", [JSON.stringify(vielKeys)]);
    const setz = (sql, p) => q(`update public.app_config set value = ${sql} where key='j_gross'`, p);
    await setz("value || '{\"neu:clé\":\"an\"}'"); await setz("value || '{\"neu:clé\":\"aus\",\"bereich:schalter_0\":{\"stufe\":1.50,\"wer\":[\"a\",null]}}'");
    await setz("value - 'bereich:schalter_7'"); await setz("value || '{\"n\":null}'"); await setz("value - 'n'"); await setz("value"); await setz("'{\"a\":1}'"); await setz("$1::jsonb", [JSON.stringify(vielKeys)]);
    await setz("'[1,2]'"); await setz("$1::jsonb", [JSON.stringify(vielKeys)]);
    const gest = (await q("select p::text p, pg_column_size(p)::int g from public.j1225_cfg order by id desc"));
    const lauf = () => q("select payload::text p, geprueft from public.audit_zeile_verlauf('app_config','{\"key\":\"j_gross\"}', now() - interval '1 day') where typ='app_config.update'");
    const heute = await lauf();
    expect(heute.length).toBe(10);
    expect(heute.map((x) => x.p)).toEqual(gest.map((x) => x.p));
    expect(heute.every((x) => x.geprueft)).toBe(true);
    const roh = await q("select payload p, pg_column_size(payload)::int g from public.event_log where typ='app_config.update' and payload->'neu'->>'key'='j_gross' order by id");
    expect([roh[0].p.alt.value, roh[0].p.neu.value]).toEqual([{}, { "neu:clé": "an" }]);
    expect([roh[2].p.alt.value, roh[2].p.neu.value]).toEqual([{ "bereich:schalter_7": "an" }, {}]);
    expect(roh[3].p.neu.value).toEqual({ n: null });
    for (const i of [0, 1, 2, 3, 4, 5]) expect(roh[i].g).toBeLessThan(700);
    // am Journal vorbei geändert → der Rückbau behauptet nichts
    await setz("value || '{\"offen\":1}'"); expect((await lauf())[0].geprueft).toBe(true);
    await db.exec("alter table public.app_config disable trigger user"); await setz("value || '{\"heimlich\":1}'"); await db.exec("alter table public.app_config enable trigger user");
    expect((await lauf())[0].geprueft).toBe(false);
    await db.exec("drop trigger a_gestern on public.app_config");
    // gelöschte Zeile : der letzte Stand steht ganz im Journal
    await q("delete from public.app_config where key='j_gross'");
    expect((await q("select typ, geprueft from public.audit_zeile_verlauf('app_config','{\"key\":\"j_gross\"}', now() - interval '1 day') limit 1"))[0]).toEqual({ typ: "app_config.delete", geprueft: true });
  });
  it("④ der Rückweg stellt audit_zeile wieder her, schlanke Zeilen bleiben lesbar", async () => {
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await quelle("public.audit_zeile()")).toBe(vorher.zeile);
    await q("update public.j1225 set name='z'");
    expect((await letzte(1))[0].p).toBe((await gestern(1))[0].p);
    expect((await letzte(2))[1].voll).toBe((await gestern(2))[1].p);
  });
});
