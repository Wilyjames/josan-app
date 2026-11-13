// ============================================================
//  FICHIERS ORPHELINS (13.11.2026, M2.s-lib37 ; constat M1.ba-04 …srks ; mesure prod de M2 : 13 file:* sans
//  référence, lisibles par les 15 Dispo). Migration MIG ci-dessous, interrupteur read_from["app_state.datei_waise_eng"].
//  Monde = toutes les migrations + seed + droits de PRODUCTION, 15 profils Dispo + 1 MA (droits-fuites/_basis.js).
//   ① AUS = aujourd'hui : pour 9 fichiers (orphelin, référencés app_state — state:ln, baustellenfotos, dokumente,
//      chat —, référencés colonne, AU de Krankmeldung, fichier du MA), les lecteurs sont les MÊMES que dans un monde SANS la migration ;
//   ② AN : l'orphelin ne se lit que par son auteur et Admin/GF (sonder.vollzugriff) ;
//   ③ AN : un fichier référencé par une autre valeur app_state, par une COLONNE de table
//      (arbeitsunfaelle.foto_datei, ln_dateien.datei_key) ou l'AU d'une Krankmeldung : lecteurs inchangés ;
//   ④ AN : la session MA est inchangée ;
//   ⑤ anon et authenticated → 42501 sur la fonction ; greffe unique et rejouable.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, DROLES, KONTEN } from "../droits-fuites/_basis.js";

export const MIG = "20261113439990_app_state_datei_waise_eng.sql";
const MIG_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
const ALLE = [...DROLES, "ma"];
const F = {
  waise: "waise-11111111-aaaa-4bbb-8ccc-000000000001",
  appstate: "lnref-11111111-aaaa-4bbb-8ccc-000000000002",
  spalte: "unfall-11111111-aaaa-4bbb-8ccc-000000000003",
  lnspalte: "lnkey-11111111-aaaa-4bbb-8ccc-000000000004",
  krank: "au-11111111-aaaa-4bbb-8ccc-000000000005",
  ma: "maeigen-11111111-aaaa-4bbb-8ccc-000000000006",
  fotos: "bfoto-11111111-aaaa-4bbb-8ccc-000000000007",
  doku: "doku-11111111-aaaa-4bbb-8ccc-000000000008",
  chat: "chatanh-11111111-aaaa-4bbb-8ccc-000000000009",
};
const blob = JSON.stringify({ name: "x.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,RVJGVU5ERU4=" });

async function saeen(db) {
  const q = (s, p) => db.query(s, p);
  for (const id of Object.values(F)) await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", ["file:" + id, blob]);
  await q("insert into public.app_state_ma_dateiautor (key, profil) values ($1, $2), ($3, $4) on conflict (key) do nothing",
    ["file:" + F.waise, KONTEN.lnb.sub, "file:" + F.ma, KONTEN.ma.sub]);
  await q("insert into public.app_state (key, value, version) values ('state:ln', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify([{ id: "ln-1", dateiId: F.appstate }])]);
  await q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify([{ id: "a-1", typ: "krank", maId: "anna-a", fileId: F.krank, von: "2026-11-02", bis: "2026-11-03" }])]);
  // les références « sans juge nommé » que M2 a nommées (03:24Z) : Baustellenfotos, Dokumente, un chat
  await q("insert into public.app_state (key, value, version) values ('state:baustellenfotos', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ "bs-1": [{ id: "p-1", fileId: F.fotos }] })]);
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify([{ id: "d-1", dateiId: F.doku }])]);
  await q("insert into public.app_state (key, value, version) values ('chat:konv:team-1', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify([{ id: "m-1", text: "Foto", anhang: { fileId: F.chat } }])]);
  await q("insert into public.app_state (key, value, version) values ('state:fileindex', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(Object.values(F))]);
  // une table neuve qui tient un id en colonne (comme arbeitsunfaelle de 418460) : couverte par le catalogue
  await q("create table if not exists public.arbeitsunfaelle (id uuid primary key default gen_random_uuid(), foto_datei text)");
  await q("alter table public.arbeitsunfaelle add column if not exists foto_datei text");
  await q("insert into public.arbeitsunfaelle (foto_datei) select $1 where not exists (select 1 from public.arbeitsunfaelle where foto_datei = $1)", [F.spalte]);
  await db.exec("set session_replication_role = replica");
  await q("insert into public.ln_dateien (ln_id, datei_key) values (gen_random_uuid(), $1)", [F.lnspalte]);   // FK sautée (replica) : seule la colonne compte ici
  await db.exec("set session_replication_role = origin");
}
const schalter = (db, an) => db.query(an
  ? "update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"app_state.datei_waise_eng\":\"ein\"}'::jsonb where key = 'read_from'"
  : "update public.app_config set value = value - 'app_state.datei_waise_eng' where key = 'read_from'");
async function leser(db, id) {
  const out = [];
  for (const r of ALLE) if ((await als(db, r, () => db.query("select 1 from public.app_state where key = $1", ["file:" + id]))).rows.length) out.push(r);
  return out.sort();
}
async function alleLeser(db) { const o = {}; for (const [k, id] of Object.entries(F)) o[k] = await leser(db, id); return o; }

let mit, ohne, vorher;
beforeAll(async () => {
  [mit, ohne] = await Promise.all([basisAufbauen({}), basisAufbauen({ ohne: [MIG] })]);
  for (const db of [mit, ohne]) {
    await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
    await saeen(db);
  }
  vorher = await alleLeser(ohne);
}, 900000);
afterAll(async () => { await mit?.close(); await ohne?.close(); });

describe("orphelins file:* — AUS = aujourd'hui", () => {
  it("témoin : sans la migration, l'orphelin est lu par les 15 Dispo (la faute)", () => {
    expect(vorher.waise).toEqual([...DROLES].sort());
  });
  it("① AUS : les lecteurs des 9 fichiers sont identiques au monde SANS la migration", async () => {
    await schalter(mit, false);
    expect(await alleLeser(mit)).toEqual(vorher);
  });
});

describe("orphelins file:* — AN", () => {
  let nachher;
  beforeAll(async () => { await schalter(mit, true); nachher = await alleLeser(mit); if (process.env.WAISE_ZEIGEN) fs.writeFileSync(process.env.WAISE_ZEIGEN, JSON.stringify({ vorher, nachher }, null, 1)); }, 600000);
  afterAll(async () => { await schalter(mit, false); });
  it("② l'orphelin : seulement son auteur (lnb) et Admin/GF (master, chefin)", () => {
    expect(nachher.waise).toEqual(["chefin", "lnb", "master"]);
  });
  it("③ référencé par une autre valeur app_state (state:ln) : lecteurs inchangés", () => {
    expect(nachher.appstate).toEqual(vorher.appstate);
  });
  it("③ référencé par une COLONNE (arbeitsunfaelle.foto_datei) : pas fermé", () => {
    expect(nachher.spalte).toEqual(vorher.spalte);
    expect(nachher.spalte.length).toBeGreaterThan(3);
  });
  it("③ référencé par ln_dateien.datei_key (uuid/text du catalogue) : pas fermé", async () => {
    expect((await mit.query("select count(*)::int n from public.ln_dateien where datei_key = $1", [F.lnspalte])).rows[0].n).toBe(1);
    expect(nachher.lnspalte).toEqual(vorher.lnspalte);
    expect(nachher.lnspalte.length).toBeGreaterThan(3);
  });
  it("③ référencés par state:baustellenfotos, state:dokumente et un chat : lecteurs inchangés", () => {
    for (const k of ["fotos", "doku", "chat"]) { expect(nachher[k], k).toEqual(vorher[k]); expect(nachher[k].length, k).toBeGreaterThan(3); }
  });
  it("③ l'AU d'une Krankmeldung référencée (cas témoin ba-04) garde SES lecteurs", () => {
    expect(nachher.krank).toEqual(vorher.krank);
  });
  it("② un orphelin déposé par le MA : lui (par son propre juge) et Admin/GF ; plus les autres Dispo", () => {
    expect(nachher.ma).toEqual(["chefin", "ma", "master"]);
  });
  it("④ la session MA est inchangée (son propre fichier et les autres)", () => {
    for (const k of Object.keys(F)) expect(nachher[k].includes("ma"), k).toBe(vorher[k].includes("ma"));
  });
});

describe("orphelins file:* — droits sur la fonction, greffe", () => {
  it("⑤ anon → 42501", async () => {
    await mit.exec("set role anon");
    try { expect(await code(mit.query("select public.app_state_datei_waise_urteil('file:x')"))).toBe("42501"); } finally { await mit.exec("reset role"); }
  });
  it("⑤ authenticated (appel direct) → 42501", async () => {
    expect(await als(mit, "lnb", () => code(mit.query("select public.app_state_datei_waise_urteil('file:x')")))).toBe("42501");
  });
  it("⑤ la greffe est posée UNE fois, avant AUS-06, et la migration est rejouable", async () => {
    await mit.exec(MIG_SQL);
    const d = (await mit.query("select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) d")).rows[0].d;
    expect(d.split("app_state_datei_waise_urteil").length - 1).toBe(1);
    expect(d.indexOf("app_state_datei_waise_urteil")).toBeLessThan(d.indexOf("app_state_lese_rest_urteil"));
  });
});
