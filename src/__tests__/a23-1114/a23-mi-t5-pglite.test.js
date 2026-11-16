// ============================================================
//  TRAIN 42 · P2 A23 · mi-T5 (contre-relecture T5 de DROITS-FUITES, 06.11.2026,
//  origin/coord/preuves-df-t3:PREUVE-T3.md § « Mineurs », sonde sondes/t5/zz-rv-t5-r24.test.js).
//  Deux propriétés annoncées par Ma-4 sans banc dans le lot : les mutants R2 et R4 survivaient à b3, b4 et b5.
//   R2 : un type écrit SANS source_key, même avec daten {kategorie:"schein"}, reste caché au TL (fail-closed) ;
//   R4 : le KV fait foi — un type passé « medizinisch » dans le KV est caché au TL, même si daten (miroir) dit encore « schein ».
//  BANC SEUL (aucun code de production). Monde de b5-t4, types et pièces par le VRAI miroir. DONNÉES INVENTÉES (TEST-…).
//  DF_ROT=1 : la base sans le lot (rouge attendu).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, als, DF_OHNE } from "../droits-fuites/_basis.js";

const ROT = process.env.DF_ROT === "1";
const NAMEN = ["MEDTYP-G25", "OHNEKAT-Attest", "FREITYP-Sipo"];
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const auditTypen = async (w) => {
  const typIds = await als(db, w, async () => (await q(`select coalesce(payload ->> 'typ_id', payload -> 'neu' ->> 'typ_id') as t
     from public.event_log where tabelle = 'ma_dokumente'`)).map((r) => r.t));
  return (await q("select name from public.dokument_typen where id::text = any($1) order by 1", [typIds])).map((r) => r.name);
};

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? DF_OHNE : [] });
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "bert-b", name: "TEST-Bert-B" }] });
  await q("insert into public.mitarbeiter (name, source_key) values ('TEST-Bert-B', 'ma:bert-b')");
  await q("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify({ verwaltung: "an", verwaltung_dokumente: "an" })]);
  const in30 = (await q("select (current_date + 30)::text d"))[0].d;
  await setzen("state:verwaltung", {
    dokumentTypen: [{ id: "t-med", name: NAMEN[0], kategorie: "medizinisch" }, { id: "t-ohne", name: NAMEN[1] },
      { id: "t-frei", name: NAMEN[2], kategorie: "schein" }],
    maDokumente: [{ id: "d1", mitarbeiterId: "bert-b", typId: "t-med", ablaufAm: in30 },
      { id: "d2", mitarbeiterId: "bert-b", typId: "t-ohne", ablaufAm: in30 },
      { id: "d3", mitarbeiterId: "bert-b", typId: "t-frei", ablaufAm: in30 }] });
  await q("select public.kv_spiegel_angleichen('verwaltung', true)");
  await q("select public.dokumente_ablauf_pruefen()");
}, 900000);
afterAll(async () => { await db?.close(); });

describe("A23 mi-T5 · R2 (sans source_key) et R4 (daten périmé contre KV) — deux propriétés que b3/b4/b5 ne gardent pas", () => {
  it("R2 : type sans source_key, daten {kategorie:schein} → caché au TL", async () => {
    await q(`insert into public.dokument_typen (name, kategorie, daten) values ('TEST-A23-SANSCLE', 'schein', '{"kategorie":"schein"}')`);
    const ma = (await q("select id from public.mitarbeiter where source_key = 'ma:bert-b'"))[0].id;
    await q(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) select $1, t.id, current_date + 90 from public.dokument_typen t where t.name = 'TEST-A23-SANSCLE'`, [ma]);
    expect(await auditTypen("teamleiter")).toEqual(["FREITYP-Sipo"]);
    expect(await auditTypen("master")).toContain("TEST-A23-SANSCLE");
  });
  it("R4 : le KV passe t-frei en medizinisch, daten du miroir encore « schein » → caché au TL", async () => {
    const vw = JSON.parse((await q("select value::text v from public.app_state where key = 'state:verwaltung'"))[0].v);
    vw.dokumentTypen = vw.dokumentTypen.map((t) => (t.id === "t-frei" ? { ...t, kategorie: "medizinisch" } : t));
    await setzen("state:verwaltung", vw);
    await q(`update public.dokument_typen set daten = jsonb_set(coalesce(daten,'{}'), '{kategorie}', '"schein"') where source_key = 't-frei'`);
    expect(await auditTypen("teamleiter")).toEqual([]);
  });
});
