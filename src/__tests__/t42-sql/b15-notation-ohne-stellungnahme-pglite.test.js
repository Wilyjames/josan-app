// ============================================================
//  train 42 · B15 (K26.7c) — 20261113433620 : la projection Dispo de state:notation (profils SANS menu
//  Notation) sans le rapport de la Stellungnahme ni la justification de faute, sous
//  read_from["notation:dispo_ohne_stellungnahme"] = "an", indépendamment de K26.7d (E7 432970).
//   ① AUS : la projection d'aujourd'hui ;
//   ② AN : text et begruendung retirés, le détail des bewertungEreignisse reste ; retour AUS = spec de départ ;
//   ③ avec E7 dans les deux ordres : aucun des deux retours AUS n'emporte les chemins de l'autre ;
//   ④ rejeu : une seule greffe ; fonctions et table fermées.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433620_b15_notation_dispo_ohne_stellungnahme.sql"), "utf8");
const B15 = "notation:dispo_ohne_stellungnahme";
const E7 = "notation:dispo_zusammenfassung";
const WERT = {
  bewertungEreignisse: [{ id: "e1", createdAt: "2026-11-02T08:00:00Z", mitarbeiterId: "anna-a", maName: "Anna Arndt",
    quelle: "manuell", delta: -3, notiz: "erfunden" }],
  stellungnahmen: [{ id: "s1", betreff: "Test", status: "offen", text: "Bericht erfunden", verursacher: ["anna-a"],
    schuldfrage: { "anna-a": { status: "offen", begruendung: "erfunden" } } }],
};
let db;
const schalter = (cle, an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [cle]: "an" })])
  : db.query("update public.app_config set value = value - $1 where key = 'read_from'", [cle]);
async function lies(wer, direkt = false) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    if (direkt) return (await db.query("select value::text v from public.app_state where key = 'state:notation'")).rows.map((z) => JSON.parse(z.v));
    const r = (await db.query("select public.app_state_eigen_lesen('state:notation') r")).rows[0].r;
    return r && r.value != null ? JSON.parse(r.value) : r;
  } finally { await db.exec("rollback"); }
}
const spec = async () => (await db.query("select spec::text s from public.app_state_eigen_spec where grundschluessel = 'state:notation'")).rows[0].s;
const OHNE_MENU = ["unterkunft", "fuhrpark", "material", "lnb"];
const alle = async () => { const o = {}; for (const w of [...OHNE_MENU, "ma"]) o[w] = await lies(w); o.chefin = await lies("chefin", true); return o; };
const ohneText = (v) => v.stellungnahmen[0].text === undefined && v.stellungnahmen[0].schuldfrage["anna-a"].begruendung === undefined;
const mitDetail = (v) => v.bewertungEreignisse[0].maName === "Anna Arndt";
const M = {};

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_state (key, value) values ('state:notation', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(WERT)]);
  M.spec0 = await spec();
  M.aus = await alle();
  // ② B15 seul
  await schalter(B15, true); M.an = await alle(); M.specAn = await spec();
  await schalter(B15, true); M.specAn2 = await spec();
  await schalter(B15, false); M.specZurueck = await spec(); M.zurueck = await alle();
  // ③a B15 puis E7 ; E7 AUS d'abord
  await schalter(B15, true); await schalter(E7, true); await schalter(E7, false);
  M.a_nachE7aus = await lies("material");
  await schalter(B15, false); M.a_spec = await spec();
  // ③b E7 puis B15 ; B15 AUS d'abord
  await schalter(E7, true); await schalter(B15, true); await schalter(B15, false);
  M.b_nachB15aus = await lies("material");
  await schalter(E7, false); M.b_spec = await spec();
  // ③c E7 puis B15 ; E7 AUS d'abord
  await schalter(E7, true); await schalter(B15, true); await schalter(E7, false);
  M.c_nachE7aus = await lies("material");
  await schalter(B15, false); M.c_spec = await spec();
}, 600000);

describe("B15 · 433620 · K26.7c sous son propre interrupteur", () => {
  it("① AUS : la projection d'aujourd'hui (rapport et justification visibles sans menu)", () => {
    for (const w of OHNE_MENU) {
      expect(M.aus[w].stellungnahmen[0].text, w).toBe("Bericht erfunden");
      expect(mitDetail(M.aus[w]), w).toBe(true);
    }
  });
  it("② AN : sans menu → ni rapport ni justification ; le détail par personne reste ; lecteurs entiers (lecture directe) et MA inchangés", () => {
    for (const w of OHNE_MENU) {
      expect(ohneText(M.an[w]), w).toBe(true);
      expect(mitDetail(M.an[w]), w).toBe(true);
      expect(M.an[w].stellungnahmen[0].betreff, w).toBe("Test");
    }
    expect(M.an.chefin).toEqual(M.aus.chefin);
    expect(M.aus.chefin[0].stellungnahmen[0].text).toBe("Bericht erfunden");
    expect(M.an.ma).toEqual(M.aus.ma);
    expect(M.specAn2).toBe(M.specAn);
    expect(M.specAn).not.toBe(M.spec0);
  });
  it("② retour AUS : la spec et les projections de départ, au caractère près", () => {
    expect(M.specZurueck).toBe(M.spec0);
    expect(M.zurueck).toEqual(M.aus);
  });
  it("③ avec E7, dans les deux ordres : chaque retour AUS ne retire que ce qui n'est plus voulu", () => {
    expect(ohneText(M.a_nachE7aus)).toBe(true); expect(mitDetail(M.a_nachE7aus)).toBe(true);
    expect(ohneText(M.b_nachB15aus)).toBe(true); expect(mitDetail(M.b_nachB15aus)).toBe(false);
    expect(ohneText(M.c_nachE7aus)).toBe(true); expect(mitDetail(M.c_nachE7aus)).toBe(true);
    expect([M.a_spec, M.b_spec, M.c_spec]).toEqual([M.spec0, M.spec0, M.spec0]);
  });
  it("④ rejeu : une seule greffe, spec inchangée ; fonctions et table fermées", async () => {
    await db.exec(MIG()); await db.exec(MIG());
    expect(await spec()).toBe(M.spec0);
    const d = (await db.query("select pg_get_functiondef('public.e7_notation_dispo_schalten(boolean)'::regprocedure) d")).rows[0].d;
    expect(d.split("433620 B15").length - 1).toBe(1);
    const x = (await db.query(`select f || ':' || r k, has_function_privilege(r, f, 'EXECUTE') e
      from unnest(array['public.b15_notation_stellungnahme_schalten(boolean)', 'public.b15_notation_stellungnahme_folgen()',
                        'public.e7_notation_dispo_schalten(boolean)']) f, unnest(array['anon', 'authenticated']) r`)).rows;
    expect(x.filter((z) => z.e)).toEqual([]);
    const t = (await db.query(`select r, has_table_privilege(r, 'public.b15_433620_zusatz', 'SELECT') s
      from unnest(array['anon', 'authenticated']) r`)).rows.filter((z) => z.s);
    expect(t).toEqual([]);
  });
});
