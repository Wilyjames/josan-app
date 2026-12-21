// ============================================================
//  1059-G (M8.r2, 23.11.2026) — 20261123110000_homonym_conf2_fusion.sql. Monde : toutes les migrations SAUF ce fichier
//  (mesure de l'ancienne définition), puis le fichier. ① AUS : bestaetigung_offen rend EXACTEMENT l'ancien résultat, pour
//  chaque jeu ; ② AN : l'entrée « <tag>_<maId> » partielle ne masque plus l'entrée par nom (ROUGE avant le fichier) ;
//  homonymes : l'entrée maId de B ne prend rien de A ; ③ PARITÉ client/serveur : a22_wochen_eintrag_fusion rend ce que
//  rend lib/wochenEintrag.js#wochenEintragFusion ; ④ l'aide est fermée. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { wochenEintragFusion } from "../../lib/wochenEintrag.js";

const DATEI = "20261123110000_homonym_conf2_fusion.sql";
const PFAD = path.join(process.cwd(), "supabase/migrations", DATEI);
const TAG = "23.11-29.11.26", MONTAG = "2026-11-23", JETZT = "2026-11-19T08:00:00Z";
let db; let mig = false; const ALT = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:homonym_kein_namensrueckfall":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : db.query("update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from'");
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", maId, ""];
const ZELLEN = [[0, 0, zelle("Erfunden Solo", "solo-1")], [1, 0, zelle("Erfunden Solo", "solo-1")], [2, 0, zelle("Erfunden Solo", "solo-1")],
  [0, 1, zelle("Erfunden Gleich", "gl-a")], [1, 1, zelle("Erfunden Gleich", "gl-b")]];
const WA = { [`${TAG}_erfunden solo`]: "2026-11-17T09:00:00.000Z", [`${TAG}_erfunden gleich`]: "2026-11-17T09:00:00.000Z" };
const gr = (st = "bestaetigt") => ({ st, ts: "2026-11-18T10:00:00.000Z" });
const FAELLE = {
  leer: [{}, {}],
  solo_name: [{ [`${TAG}_erfunden solo`]: { schichten: { "b0:t0:p0": gr(), "b0:t1:p0": gr(), "b0:t2:p0": gr() } } }, {}],
  //  P8 : l'entrée maId PARTIELLE (t0) à côté de l'entrée par nom (t0, t1, t2)
  solo_partiel: [{ [`${TAG}_erfunden solo`]: { schichten: { "b0:t0:p0": gr(), "b0:t1:p0": gr(), "b0:t2:p0": gr() } },
    [`${TAG}_solo-1`]: { name: "Erfunden Solo", maId: "solo-1", schichten: { "b0:t0:p0": gr() } } }, {}],
  //  homonymes : l'entrée par nom PARTAGÉE porte la réponse de A (b0:t0:p1) ; B a son entrée maId sans réponse pour sa cellule (b0:t1:p1)
  homonym: [{ [`${TAG}_erfunden gleich`]: { schichten: { "b0:t0:p1": gr(), "b0:t1": gr() } },
    [`${TAG}_gl-b`]: { name: "Erfunden Gleich", maId: "gl-b", schichten: { "b0:t3:p1": gr() } } }, {}],
  fremde_fiche: [{ [`${TAG}_erfunden gleich`]: { maId: "gl-a", schichten: { "b0:t1:p1": gr() } },
    [`${TAG}_gl-b`]: { name: "Erfunden Gleich", maId: "gl-b", schichten: {} } }, {}],
};
const offen = async (c2, c1) => (await q(`select o.wk, o.ma_zelle, o.beginn::text b from public.bestaetigung_offen($1::timestamptz, $2::jsonb, $3::jsonb, $4::jsonb) o
  order by o.beginn, o.name, o.ma_zelle`, [JETZT, JSON.stringify(WA), JSON.stringify(c2), JSON.stringify(c1)])).map((r) => `${r.b.slice(0, 10)}|${r.ma_zelle || "-"}`);
const alles = async () => { const m = {}; for (const [k, [c2, c1]] of Object.entries(FAELLE)) m[k] = await offen(c2, c1); return m; };
async function kvRoh(key, wert) {
  await db.exec("set session_replication_role = replica");
  try { await db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now()) on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]); }
  finally { await db.exec("set session_replication_role = origin"); }
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI], bis: DATEI.split("_")[0] });   // 30.11 (triage) : 20261128230000 appelle a22_wochen_eintrag_fusion — le monde s'arrête AVANT le fichier
  await kvRoh("app:stammdaten", { mitarbeiter: [{ id: "solo-1", name: "Erfunden Solo" }, { id: "gl-a", name: "Erfunden Gleich" }, { id: "gl-b", name: "Erfunden Gleich" }] });
  for (const [name, sk] of [["Erfunden Solo", "solo-1"], ["Erfunden Gleich", "gl-a"], ["Erfunden Gleich", "gl-b"]]) await q("insert into public.mitarbeiter (name, source_key) values ($1, $2)", [name, sk]);
  const bs = (await q("insert into public.baustellen (name) values ('Erfunden Baustelle') returning id"))[0].id;
  const w = (await q("insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, $3) returning id", [TAG, MONTAG, JSON.stringify({ tag: TAG })]))[0].id;
  const b = (await q("insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 60) returning id", [w]))[0].id;
  for (const d of [...new Set(ZELLEN.map((z) => z[0]))]) {
    const s = (await q(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt, source_key)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true, $7) returning id`,
    [bs, MONTAG, d, w, b, JSON.stringify(["07:00-15:00", "Kunde", "A-1", "", "", "", ""]), `plan:${TAG}:b0:t${d}`]))[0].id;
    for (const [, pi, z] of ZELLEN.filter((x) => x[0] === d)) await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, roh, source_key) values ($1, $2, $3, $4)", [s, pi, JSON.stringify(z), `plan:${TAG}:b0:t${d}:p${pi}`]);
  }
  await schalter(false); ALT.aus = await alles();
  await schalter(true); ALT.an = await alles();
  await schalter(false);
  if (fs.existsSync(PFAD)) { await db.exec(__anwenden(() => fs.readFileSync(PFAD, "utf8"))); mig = true; }
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("⓪ le monde", () => {
  it("l'ancienne définition porte la faute sous AN (P8 : t1, t2 « offen »)", () => {
    expect(ALT.aus.solo_partiel).not.toContain("2026-11-24|solo-1");
    expect(ALT.an.solo_partiel).toEqual(expect.arrayContaining(["2026-11-24|solo-1", "2026-11-25|solo-1"]));
  });
  it("le fichier est posé", () => { expect(mig).toBe(true); });
});
describe("① AUS : chaque jeu rend EXACTEMENT l'ancien résultat", () => {
  it("bestaetigung_offen AUS = avant le fichier", async () => { await schalter(false); expect(await alles()).toEqual(ALT.aus); });
});
describe("② AN : fusion", () => {
  it("P8 : l'entrée maId partielle ne masque plus l'entrée par nom (aucune cellule de solo-1 « offen »)", async () => {
    await schalter(true); expect((await offen(...FAELLE.solo_partiel)).filter((x) => x.endsWith("|solo-1"))).toEqual([]);
  });
  it("homonymes : B reste « offen » — ni la réponse à rang de A, ni la clé sans rang de l'entrée partagée", async () => {
    await schalter(true); expect(await offen(...FAELLE.homonym)).toContain("2026-11-24|gl-b");
  });
  it("une entrée par nom au maId d'une AUTRE fiche n'est pas fusionnée", async () => {
    await schalter(true); expect(await offen(...FAELLE.fremde_fiche)).toContain("2026-11-24|gl-b");
  });
  it("les autres jeux AN : inchangés", async () => {
    await schalter(true); const m = await alles();
    for (const k of ["leer", "solo_name", "homonym", "fremde_fiche"]) expect([k, m[k]]).toEqual([k, ALT.an[k]]);
  });
});
describe("③ parité client/serveur — a22_wochen_eintrag_fusion = wochenEintragFusion (AN)", () => {
  const KARTEN = [
    [{}, "Erfunden Solo", "solo-1"],
    [FAELLE.solo_name[0], "Erfunden Solo", "solo-1"],
    [FAELLE.solo_partiel[0], "Erfunden Solo", "solo-1"],
    [FAELLE.solo_partiel[0], "Erfunden Solo", ""],
    [FAELLE.homonym[0], "Erfunden Gleich", "gl-b"],
    [FAELLE.homonym[0], "Erfunden Gleich", "gl-a"],
    [FAELLE.fremde_fiche[0], "Erfunden Gleich", "gl-b"],
    [{ [`${TAG}_erfunden solo`]: { maId: "solo-1", schichten: { "b0:t1": gr() } }, [`${TAG}_solo-1`]: { maId: "solo-1", schichten: { "b0:t0:p0": gr("abgelehnt") } } }, "Erfunden Solo", "solo-1"],
    [{ [`${TAG}_erfunden solo`]: { schichten: { "b0:t0:p0": gr() } }, [`${TAG}_solo-1`]: { maId: "solo-1", schichten: { "b0:t0:p0": gr("abgelehnt") } } }, "Erfunden Solo", "solo-1"],
    [{ [`${TAG}_erfunden solo`]: { schichten: {} }, [`${TAG}_solo-1`]: "kaputt" }, "Erfunden Solo", "solo-1"],
  ];
  it("10 cartes : même résultat des deux côtés", async () => {
    for (const [k, name, mid] of KARTEN) {
      const s = (await q("select public.a22_wochen_eintrag_fusion($1::jsonb, $2, $3, $4) r", [JSON.stringify(k), TAG, name, mid]))[0].r;
      const c = wochenEintragFusion(k, TAG, name, mid || null, true);
      expect([name, mid, s === null ? null : s]).toEqual([name, mid, c === undefined ? null : JSON.parse(JSON.stringify(c))]);
    }
  });
});
describe("④ droits", () => {
  it("a22_wochen_eintrag_fusion : fermée à anon et authenticated", async () => {
    const r = await q(`select has_function_privilege('anon', 'public.a22_wochen_eintrag_fusion(jsonb,text,text,text)', 'execute') a,
      has_function_privilege('authenticated', 'public.a22_wochen_eintrag_fusion(jsonb,text,text,text)', 'execute') u`);
    expect(r[0]).toEqual({ a: false, u: false });
  });
});
