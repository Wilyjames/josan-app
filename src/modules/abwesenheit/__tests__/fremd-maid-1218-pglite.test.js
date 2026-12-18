// ============================================================
//  ROUGES 1218 — 20261218470000 : la règle eigen de state:antraege ({"form":"liste","eigen":"name:name"}) juge par
//  la FICHE quand la ligne porte un maId, sous read_from["fix:abwesenheit_fremd_maid_1218"] = "an".
//  Le juge est celui de la garde (trg_15, app_state_ma_pruefen, contexte {key, neu}), appelé tel quel.
//   ① monde SANS 470000 : l'homonyme (autre fiche, même nom) change la ligne d'autrui (c'est la faute) ;
//   ② 470000, clé AN : homonyme au maId différent → refusé ; même maId → admis ; ligne sans maId → comme avant ;
//      autre nom → refusé (même avec son maId : la greffe ne fait que refuser) ; session sans fiche → refusé ;
//      une autre clé de stockage au mot name:name : inchangée ;
//   ③ 470000, clé AUS (absente, « ein ») : chaque verdict = celui d'avant ;
//   ④ rejeu : une greffe ; fonction fermée ; ⑤ l'inverse rend le corps d'avant à l'octet (md5), puis re-aller.
//  DONNÉES INVENTÉES (aucune personne réelle). Rien de la ligne n'est lu par la greffe que « maId ».
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const NAME = "20261218470000_abwesenheit_fremd_maid";
const MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
const KLE = "fix:abwesenheit_fremd_maid_1218";
const FN = "public.app_state_ma_eintrag_eigen(jsonb,jsonb,text,text,jsonb)";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const karte = async (wert) => {
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await db.query("update public.app_config set value = value - $1 where key = 'read_from'", [KLE]);
  else await db.query("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [KLE, wert]);
};
const md5 = async () => (await q(`select md5(pg_get_functiondef(to_regprocedure('${FN}'))) m`))[0].m;

const ZEILE = (x) => ({ id: "u1", name: "Anna Arndt", typ: "urlaub", art: "Urlaub", von: "2027-03-01", bis: "2027-03-05", status: "genehmigt", ...x });
const AE = { art: "storno", grund: "Banc", am: "2026-12-18T10:00:00Z", status: "offen" };
// sessions : [maId, nom normalisé (app_state_ma_namensschluessel)]
const S = { annaA: ["anna-a", "anna arndt"], annaB: ["anna-b", "anna arndt"], bernd: ["bernd-b", "bernd baum"], ohne: [null, "anna arndt"] };
/** Le verdict de la garde pour la session `s` qui change la ligne `alt` (pose `aenderung`) : "ok" ou le motif. */
async function urteil(s, alt, key = "state:antraege") {
  const regel = (await q("select regel from public.app_state_ma_schreibregel where muster = 'state:antraege'"))[0].regel;
  const a = [alt], n = [{ ...alt, aenderung: AE }];
  const r = (await q("select public.app_state_ma_pruefen($1::jsonb, $2::jsonb, $3::jsonb, $4, $5, jsonb_build_object('key', $6::text, 'neu', $3::jsonb)) g",
    [JSON.stringify(regel), JSON.stringify(a), JSON.stringify(n), s[0], s[1], key]))[0].g;
  return r == null ? "ok" : String(r);
}
const FAELLE = [
  ["homonyme, maId de l'autre", S.annaB, ZEILE({ maId: "anna-a" })],
  ["même maId", S.annaA, ZEILE({ maId: "anna-a" })],
  ["sans maId, homonyme", S.annaB, ZEILE({})],
  ["sans maId, même nom", S.annaA, ZEILE({})],
  ["autre nom, maId à lui", S.bernd, ZEILE({ maId: "bernd-b" })],
  ["autre nom", S.bernd, ZEILE({ maId: "anna-a" })],
  ["session sans fiche", S.ohne, ZEILE({ maId: "anna-a" })],
];
const alle = async (key) => { const o = {}; for (const [t, s, z] of FAELLE) o[t] = await urteil(s, z, key); return o; };
let VORHER, VORHER_ANDERS, MD5_VORHER;

beforeAll(async () => { db = await weltAufbauen({ ohne: [`${NAME}.sql`] }); }, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("20261218470000 : state:antraege, la ligne qui porte un maId est à CETTE fiche (clé AN)", () => {
  it("① sans 470000 : l'homonyme change la ligne d'autrui (la faute) ; règle name:name", async () => {
    expect((await q("select regel from public.app_state_ma_schreibregel where muster = 'state:antraege'"))[0].regel).toEqual({ form: "liste", eigen: "name:name" });
    await karte("an");
    VORHER = await alle();
    VORHER_ANDERS = await alle("state:irgendwas");
    expect(VORHER["homonyme, maId de l'autre"]).toBe("ok");
    expect(VORHER["même maId"]).toBe("ok");
    expect(VORHER["autre nom"]).not.toBe("ok");
    await karte(null);
    expect(await alle()).toEqual(VORHER);
    MD5_VORHER = await md5();
  });
  it("② 470000, AN : maId différent refusé ; même maId admis ; sans maId comme avant ; autres clés de stockage inchangées", async () => {
    await db.exec(MIG);
    await karte("an");
    const n = await alle();
    expect(n["homonyme, maId de l'autre"]).not.toBe("ok");
    expect(n["homonyme, maId de l'autre"]).toMatch(/fremd|eigen|Berechtigung|nicht/i);
    expect(n["même maId"]).toBe("ok");
    expect(n["sans maId, homonyme"]).toBe(VORHER["sans maId, homonyme"]);
    expect(n["sans maId, même nom"]).toBe("ok");
    expect(n["autre nom, maId à lui"]).toBe(VORHER["autre nom, maId à lui"]);   // la greffe ne fait que refuser : une ligne au nom d'un autre reste refusée
    expect(n["autre nom, maId à lui"]).not.toBe("ok");
    for (const t of Object.keys(n)) if (n[t] === "ok") expect(VORHER[t], t).toBe("ok");   // rien d'ouvert
    expect(n["autre nom"]).not.toBe("ok");
    expect(n["session sans fiche"]).not.toBe("ok");
    expect(await alle("state:irgendwas")).toEqual(VORHER_ANDERS);
  });
  it("③ 470000, AUS (absente, « ein », « aus ») : chaque verdict = celui d'avant", async () => {
    for (const w of [null, "ein", "aus", "AN"]) { await karte(w); expect(await alle(), String(w)).toEqual(VORHER); }
  });
  it("④ rejeu : une seule greffe ; fonction fermée (ni anon, ni authenticated, ni public)", async () => {
    const m = await md5();
    await db.exec(MIG);
    expect(await md5()).toBe(m);
    expect(m).not.toBe(MD5_VORHER);
    const d = (await q(`select pg_get_functiondef(to_regprocedure('${FN}')) d`))[0].d;
    expect(d.split("470000 ABW-MAID").length - 1).toBe(1);
    const r = (await q(`select has_function_privilege('authenticated', '${FN}', 'execute') a, has_function_privilege('anon', '${FN}', 'execute') b`))[0];
    expect(r).toEqual({ a: false, b: false });
  });
  it("⑤ l'inverse rend le corps d'avant à l'octet ; rejouée : rien ; re-aller = après", async () => {
    const nach = await md5();
    await db.exec(INV);
    expect(await md5()).toBe(MD5_VORHER);
    await db.exec(INV);
    expect(await md5()).toBe(MD5_VORHER);
    await karte("an");
    expect(await alle()).toEqual(VORHER);
    await db.exec(MIG);
    expect(await md5()).toBe(nach);
  });
});
