// ============================================================
//  NETZ — scripts/betrieb/netz-d2-releve.sql (M3 lsga / t29p) : le relevé des clés D2 encore AUS, joué par M3.
//  Monde de la matrice RLS (toutes les migrations). Jour de Berlin fixé au 01.12.2026.
//   ① il sort : les clés déjà « an » (noms), puis par type : anzahl et ohne_vorschlag — rien d'autre (aucun objet, aucun id) ;
//   ② les nombres sont justes (une proposition existante est décomptée de ohne_vorschlag) ;
//   ③ RIEN NE RESTE : read_from, app_config, les propositions et le journal d'audit sont ceux d'avant (ROLLBACK).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const SQL = fs.readFileSync(path.join(process.cwd(), "scripts/betrieb/netz-d2-releve.sql"), "utf8");
const GEHEIM = "GEHEIM-OBJEKT";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const spiel = async () => (await db.exec(SQL)).filter((r) => Array.isArray(r.fields) && r.fields.length);

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`,
  [JSON.stringify({ "tagesbericht:netz": "an", "tagesbericht:netz_wartung": "an", "tagesbericht:netz_versicherung": "an", "tagesbericht:netz_tuev": "an" })]);
  for (const [key, v] of Object.entries({
    "state:fuhrpark": { fahrzeuge: [{ id: "fz1", status: "verfuegbar", tuevBis: "2026-12-15" }],
      ereignisse: [{ id: "b1", fahrzeugId: "fz1", typ: "bussgeld", datum: "2026-11-25" }, { id: "b2", fahrzeugId: "fz1", typ: "bussgeld", datum: "2026-11-26" },
        { id: "w1", fahrzeugId: "fz1", typ: "wartung", datum: "2026-12-10" }], versicherungen: [] },
    "state:rechnreg": { rows: [{ nr: GEHEIM, status: "offen", faellig: "2026-11-20" }, { nr: "RE-2", status: "bezahlt", datum: "2026-11-15" }] },
    "state:kaskade_journal": [{ art: "mitarbeiter_entfernt", ziele: ["k1"], begonnenAm: "2026-11-20T08:00:00Z" }],
    "state:projektierung_index": [{ id: "p1", zustand: "geprueft", geaendert: "2026-11-25" }],
  })) await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  // une proposition déjà là : b1 ne compte plus dans ohne_vorschlag
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe)
    values ('starten', 'strafzettel', null, 'fuhrpark:bussgeld:b1', 'ereignis:fuhrpark:bussgeld', 'S63', 1)`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · relevé des clés D2 (scripts/betrieb/netz-d2-releve.sql)", () => {
  it("①② les clés déjà an, puis type / anzahl / ohne_vorschlag — et rien d'autre", async () => {
    const [an, releve] = await spiel();
    expect(an.fields.map((f) => f.name)).toEqual(["schon_an"]);
    expect(an.rows.map((r) => r.schon_an)).toEqual(["tagesbericht:netz", "tagesbericht:netz_tuev", "tagesbericht:netz_versicherung", "tagesbericht:netz_wartung"]);
    expect(releve.fields.map((f) => f.name)).toEqual(["typ", "anzahl", "ohne_vorschlag"]);
    expect(releve.rows).toEqual([
      { typ: "fuhrpark:bussgeld", anzahl: 2, ohne_vorschlag: 1 },
      { typ: "fuhrpark:tuev_faellig", anzahl: 1, ohne_vorschlag: 1 },
      { typ: "fuhrpark:wartung_faellig", anzahl: 1, ohne_vorschlag: 1 },
      { typ: "projektierung:geprueft", anzahl: 1, ohne_vorschlag: 1 },
      { typ: "rechnung:ausgang_ueberfaellig", anzahl: 1, ohne_vorschlag: 1 },
      { typ: "rechnung:bezahlt", anzahl: 1, ohne_vorschlag: 1 },
      { typ: "verwaltung:austritt", anzahl: 1, ohne_vorschlag: 1 },
    ]);
    expect(JSON.stringify(releve.rows)).not.toMatch(new RegExp(`${GEHEIM}|RE-2|"k1"|"p1"|"b1"`));
  });

  it("③ rien ne reste : read_from, propositions et journal comme avant", async () => {
    const zustand = async () => ({
      rf: (await q("select value from public.app_config where key = 'read_from'"))[0].value,
      v: (await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege"))[0].n,
      cfg: (await q("select count(*)::int n from public.app_config"))[0].n,
      log: (await q("select count(*)::int n from public.event_log"))[0]?.n ?? null,
    });
    const vorher = await zustand();
    await spiel(); await spiel();
    expect(await zustand()).toEqual(vorher);
    expect(vorher.rf["tagesbericht:netz_bussgeld"]).toBeUndefined();
    const code = SQL.replace(/--.*$/gm, "");
    expect(code.trim().split(/\n/).at(-1).trim()).toBe("rollback;");
    expect(code).not.toMatch(/\bcommit\b|_lage\(|_schreiben\(|_ticken\(|\bdelete\b|\bdrop\b/i);
  });
});
