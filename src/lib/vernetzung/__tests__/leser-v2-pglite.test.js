// ============================================================
//  VERNETZUNG V2 (17.12.2026) — 20261217120100_vernetzung_leser.sql dans le monde PGlite (toutes les migrations) :
//   ① clé AUS : zwilling_autonomie_darf et autopilot_darf rendent, sur toute la matrice, exactement ce que rendent leurs corps
//      d'avant V2 (rejoués par l'inverse, puis la migration reposée)
//   ② une seule des deux clés : AUS
//   ③ clé AN : chaque réponse = « wirksam ≥ noetig » de vernetzung_stufe (le lecteur unique) ; autopilot_darf ne change pas
//   ④ droits et gardes lues (t12)
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const MIG = "supabase/migrations/20261217120100_vernetzung_leser.sql";
const INV = "supabase/rollback/20261217120100_vernetzung_leser_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const DOM = ["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm", "lohn", "x", null];
const NOETIG = [null, 0, 1, 2, 3, 4, 5, 6];
// lignes du catalogue : [id, domaene, modul, art, stufe propre | null]
const ZEILEN = [
  ["b00000f001", "planung", "wochenplan", "aktion", null], ["b00000f002", "planung", "wochenplan", "meldung", null],
  ["b00000f003", "planung", "wochenplan", "aktion", 4], ["b00000f004", "geld", "statistik", "aktion", 4],
  ["b00000f005", "geld", "lohn", "aktion", 3], ["b00000f006", "terrain", "zeitbefund", "aktion", 1],
  ["b00000f007", "konformitaet", "akten", "meldung", null], ["b00000f008", "kommunikation", "nachrichten", "aktion", 2],
];
const IDS = [...ZEILEN.map((z) => z[0]), "ffffffffff"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
async function matrix() {
  const ap = []; const za = [];
  for (const d of DOM) for (const n of NOETIG) ap.push((await q("select public.autopilot_darf($1, $2) r", [d, n]))[0].r);
  for (const id of IDS) for (const n of NOETIG) za.push((await q("select public.zwilling_autonomie_darf($1, $2) r", [id, n]))[0].r);
  return { ap, za };
}

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [b, s] of [["global", 2], ["planung", 5], ["konformitaet", 3], ["kommunikation", 1], ["geld", 4]]) {
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ($1, $2, 900, 'banc V2')", [b, s]);
  }
  for (const [id, domaene, modul, art, stufe] of ZEILEN) {
    await q(`insert into public.zwilling_katalog (id, domaene, modul, eintrag, art, profile, profile_vorschlag, herkunft)
             values ($1, $2, $3, 'Banc V2 (erfunden)', $4, '{chefin}', '{chefin}', 'vorschlag')`, [id, domaene, modul, art]);
    if (stufe != null) await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, $2)", [id, stufe]);
  }
  for (const k of ["zwilling:autopilot_1214", "zwilling:regler_1213", "autopilot:plan_1214", "autopilot:geld_1214", "autopilot:verw_1214", "autopilot:komm_1214", "autopilot:ln_1214"]) await schalter(k, "an");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("VERNETZUNG V2 · migration 20261217120100", () => {
  it("① clé AUS : la matrice = les corps d'avant V2 (inverse appliqué, puis migration reposée)", async () => {
    expect((await q("select public.vernetzung_leser_an() a"))[0].a).toBe(false);
    const neu = await matrix();
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname = 'vernetzung_leser_an'"))[0].n).toBe(0);
    const alt = await matrix();
    await db.exec(lies(MIG));
    expect(neu).toEqual(alt);
    expect(neu.ap.filter(Boolean).length).toBeGreaterThan(0);   // la matrice n'est pas vide de vrais
    expect(neu.za.filter(Boolean).length).toBeGreaterThan(0);
  });

  it("② une seule des deux clés : AUS", async () => {
    await schalter("vernetzung:leser_1217", "an");
    expect((await q("select public.vernetzung_leser_an() a"))[0].a).toBe(false);
    await schalter("vernetzung:leser_1217", null); await schalter("concept:vernetzung_1217", "an");
    expect((await q("select public.vernetzung_leser_an() a"))[0].a).toBe(false);
    await schalter("vernetzung:leser_1217", "ja");
    expect((await q("select public.vernetzung_leser_an() a"))[0].a).toBe(false);
    await schalter("concept:vernetzung_1217", null); await schalter("vernetzung:leser_1217", null);
  });

  it("③ clé AN : chaque réponse = wirksam ≥ noetig du lecteur unique ; autopilot_darf identique à AUS", async () => {
    const aus = await matrix();
    await schalter("concept:vernetzung_1217", "an"); await schalter("vernetzung:leser_1217", "an");
    expect((await q("select public.vernetzung_leser_an() a"))[0].a).toBe(true);
    const an = await matrix();
    expect(an.ap).toEqual(aus.ap);
    let i = 0;
    for (const d of DOM) for (const n of NOETIG) {
      const w = (await q("select (public.vernetzung_stufe(null, null, null, $1, null, 0) ->> 'wirksam')::int w", [d]))[0].w;
      const gate = (await q("select coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an' and ($1 = 'netz' or (c.value ->> ('autopilot:' || $1 || '_1214')) = 'an') from public.app_config c where c.key = 'read_from'), false) g", [d]))[0].g;
      const gueltig = n != null && n >= 1 && n <= 5 && ["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"].includes(d);
      expect(an.ap[i], `${d}/${n}`).toBe(gueltig && gate === true && (w ?? 0) >= n);
      i += 1;
    }
    i = 0; const abweichend = [];
    for (const id of IDS) for (const n of NOETIG) {
      const r = (await q(`select (public.vernetzung_stufe(null, null, $1,
        (select d from unnest(array['netz','plan','terrain','ln','geld','res','verw','komm']) d where public.autopilot_bereich(d) = public.zwilling_selbst_bereich($1) limit 1), null, 0)) v`, [id]))[0].v;
      expect(an.za[i], `${id}/${n}`).toBe(n == null ? null : n >= 1 && n <= 4 && r.wirksam >= n);   // SQL : noetig nul → null, comme avant V2
      if (an.za[i] !== aus.za[i]) abweichend.push(`${id}/${n}`);
      i += 1;
    }
    // les écarts AN/AUS du catalogue : seulement des lignes SANS réglage propre (ordre unique : Katalogzeile → domaine → défaut)
    const ohne = new Set([...ZEILEN.filter((z) => z[4] == null).map((z) => z[0]), "ffffffffff"]);
    for (const a of abweichend) expect(ohne.has(a.split("/")[0]), a).toBe(true);
    await schalter("concept:vernetzung_1217", null); await schalter("vernetzung:leser_1217", null);
  });

  it("④ droits : vernetzung_leser_an fermée à anon et authenticated ; les deux clés sont lues dans read_from (t12)", async () => {
    for (const r of ["anon", "authenticated"]) {
      expect((await q("select has_function_privilege($1, 'public.vernetzung_leser_an()', 'execute') h", [r]))[0].h).toBe(false);
      expect((await q("select has_function_privilege($1, 'public.autopilot_darf(text, int)', 'execute') h", [r]))[0].h).toBe(false);
      expect((await q("select has_function_privilege($1, 'public.zwilling_autonomie_darf(text, int)', 'execute') h", [r]))[0].h).toBe(false);
    }
    const t = lies(MIG);
    const lus = new Set([...t.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((m) => m[1]));
    expect(lus.has("concept:vernetzung_1217") && lus.has("vernetzung:leser_1217")).toBe(true);
    expect(/\bdelete\b|\bcreate table\b|\balter table\b/i.test(t.replace(/--.*$/gm, ""))).toBe(false);
    const etat = JSON.parse(lies("docs/schalter/ETAT-CIBLE.json")).eintraege;
    for (const k of lus) expect(etat.some((e) => e.cle === k && e.quelle === "read_from" && e.prod == null), k).toBe(true);
  });
});
