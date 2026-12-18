// V2-TERRAIN LOT L3 (18.12.2026, option 3 de la COORD) — banc PGlite de 20261218520000_v2_erinnerung_sofort_l3 : une réponse
// écrite dans state:conf2 retire TOUT DE SUITE les relances devenues inutiles (même règle que la fin des deux ticks), sans
// rien poser ni envoyer. Clé concept:v2_erinnerung_sofort_1218 AUS : rien. L'écriture de conf2 n'échoue jamais à cause de lui.
// DONNÉES INVENTÉES (une semaine future : le déclencheur juge avec now()).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261218520000_v2_erinnerung_sofort_l3.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const ohneKomm = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const KEY = "concept:v2_erinnerung_sofort_1218";
const TAG = "04.01-10.01.27";
const GESENDET = "2026-12-01T09:00:00.000Z";

let W;
let q;
let ver = 88000;
const kv = (key, wert) => { ver += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, typeof wert === "string" ? wert : J(wert), ver]); };
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [KEY]: an ? "an" : "aus" })]);
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId) => ["SAKRA", gm, "", "", maId, ""];
const glocke = (an, typ, quelleId) => q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id, created_at)
  values ($1, $2, 'wichtig', 'Erinnerung', 'x', $3, now() - interval '1 day')
  on conflict (empfaenger_id, quelle_id) where quelle_id is not null do update set zurueckgezogen_am = null`, [KONTEN[an].sub, typ, quelleId]);
const offen = async () => (await q(`select quelle_id from public.notifications where quelle_id like 'bestaetigung-%' and zurueckgezogen_am is null order by 1`)).map((x) => x.quelle_id);
const anzahl = async () => (await q("select count(*)::int n from public.notifications where quelle_id like 'bestaetigung-%'"))[0].n;
let WK = {};
const conf2 = (antworten) => Object.fromEntries(Object.entries(antworten).map(([name, st]) => [WK[name], { ts: GESENDET, schichten: { ["b0:t0:p" + (name === "Anna Eins" ? 0 : 1)]: { st, ts: GESENDET, quelle: "app" } } }]));
const BELLS = [
  ["ma", "bestaetigung_erinnerung", `bestaetigung-erinnerung:${TAG}:m1:1`],
  ["ma2", "bestaetigung_erinnerung", `bestaetigung-erinnerung:${TAG}:m3:1`],
  ["einsatzleiter", "bestaetigung_offen", `bestaetigung-ep:${TAG}:m1:1`],
  ["einsatzleiter", "bestaetigung_offen", `bestaetigung-ep:${TAG}:m3:1`],
];

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
  const bs = (await q("insert into public.baustellen (name) values ('Strecke L3') returning id"))[0].id;
  const w = (await q("insert into public.plan_wochen (tag, monday, kopf) values ($1, date '2027-01-04', $2) returning id", [TAG, J({ tag: TAG })]))[0].id;
  const b = (await q("insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 6) returning id", [w]))[0].id;
  const s = (await q(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
    values ($1, date '2027-01-04', $2, $3, 0, 0, $4, true) returning id`, [bs, w, b, J(tagRoh())]))[0].id;
  await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, 0, $2), ($1, 1, $3)", [s, J(zelle("Anna Eins", "m1")), J(zelle("Cora Drei", "m3"))]);
  for (const n of ["Anna Eins", "Cora Drei"]) WK[n] = `${TAG}_${(await q("select public.namens_schluessel($1) k", [n]))[0].k}`;
  await kv("state:wa", { [WK["Anna Eins"]]: GESENDET, [WK["Cora Drei"]]: GESENDET });
  await kv("state:conf2", {});
  for (const g of BELLS) await glocke(...g);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif : aucune table, aucun DELETE, aucune fonction existante redéfinie ; il ne fait que RETIRER (aucune cloche posée)", () => {
    const code = ohneKomm(MIG);
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|create\s+table|alter\s+table/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["v2_erinnerung_sofort_an", "v2_erinnerung_sofort_zurueckziehen"]);
    expect(code).not.toMatch(/e6_glocke_setzen|notification_upsert|insert into public\.notifications/);
    expect(code.match(/update public\.\w+/g)).toEqual(["update public.notifications"]);
    expect(code).not.toMatch(/lohn|zeitbefund|state:ist|state:anwesen/i);
    // AUS : la clé est lue AVANT toute source
    expect(code.indexOf("if not public.v2_erinnerung_sofort_an() then")).toBeLessThan(code.indexOf("from public.app_state"));
  });
  it("l'inverse : déclencheur + deux fonctions, rien d'autre", () => {
    const code = ohneKomm(INV);
    expect(code).not.toMatch(/\b(delete|truncate|update|insert)\b/i);
    expect(code.match(/\bdrop\s+\w+/gi)).toEqual(["drop trigger", "drop function", "drop function"]);
  });
});

describe("② le retrait", () => {
  it("clé AUS : une réponse dans conf2 ne retire rien (rythme d'hier : le tick de 07:23)", async () => {
    await schalter(false);
    await kv("state:conf2", conf2({ "Anna Eins": "bestaetigt" }));
    expect(await offen()).toHaveLength(4);
  });
  it("clé AN : la réponse d'Anna retire SES deux relances tout de suite ; Cora (sans réponse) garde les siennes ; rien de posé", async () => {
    await schalter(true);
    const vorher = await anzahl();
    await kv("state:conf2", conf2({ "Anna Eins": "bestaetigt" }));
    expect(await offen()).toEqual([`bestaetigung-ep:${TAG}:m3:1`, `bestaetigung-erinnerung:${TAG}:m3:1`]);
    expect(await anzahl()).toBe(vorher);   // aucune cloche posée
  });
  it("« abgelehnt » est aussi une réponse ; tout répondu → plus aucune relance ouverte", async () => {
    await kv("state:conf2", conf2({ "Anna Eins": "bestaetigt", "Cora Drei": "abgelehnt" }));
    expect(await offen()).toEqual([]);
  });
  it("source illisible (state:wa cassé) : l'écriture de conf2 passe, rien n'est retiré", async () => {
    for (const g of BELLS) await glocke(...g);
    await kv("state:wa", "{kaputt");
    await kv("state:conf2", conf2({ "Anna Eins": "bestaetigt" }));
    expect(await offen()).toHaveLength(4);
    expect(JSON.parse((await q("select value from public.app_state where key = 'state:conf2'"))[0].value)).toEqual(conf2({ "Anna Eins": "bestaetigt" }));
    await kv("state:wa", { [WK["Anna Eins"]]: GESENDET, [WK["Cora Drei"]]: GESENDET });
  });
  it("même une erreur du juge ne fait jamais échouer l'écriture de conf2", async () => {
    await W.exec("begin");
    try {
      await W.exec("alter function public.bestaetigung_offen_anwesend(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb) rename to _l3_weg");
      await kv("state:conf2", conf2({ "Cora Drei": "bestaetigt" }));
      expect(JSON.parse((await q("select value from public.app_state where key = 'state:conf2'"))[0].value)).toEqual(conf2({ "Cora Drei": "bestaetigt" }));
      expect(await offen()).toHaveLength(4);
    } finally { await W.exec("rollback"); }
  });
  it("une autre clé d'app_state ne déclenche rien", async () => {
    await kv("state:conf", {});
    expect(await offen()).toHaveLength(4);
  });
});

describe("③ inverse", () => {
  it("retire le déclencheur et les fonctions ; les retraits faits restent ; rejouable", async () => {
    await kv("state:conf2", conf2({ "Anna Eins": "bestaetigt" }));
    const nach = await offen();
    expect(nach).toHaveLength(2);
    await W.exec(INV);
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'v2_erinnerung_sofort'"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from pg_proc where proname like 'v2_erinnerung_sofort_%'"))[0].n).toBe(0);
    await kv("state:conf2", conf2({ "Anna Eins": "bestaetigt", "Cora Drei": "bestaetigt" }));
    expect(await offen()).toEqual(nach);   // plus de retrait immédiat
    await W.exec(MIG);
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'v2_erinnerung_sofort'"))[0].n).toBe(1);
  });
});
