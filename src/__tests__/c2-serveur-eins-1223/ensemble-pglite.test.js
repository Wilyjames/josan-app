// C2-VITESSE-SERVEUR (23.12.2026) — LES SEPT MIGRATIONS DU SERVEUR, POSÉES ENSEMBLE, dans l'ordre : 134000, 135000, 620000 à 624000.
//   ① rien d'autre ne bouge : la liste exacte des fonctions changées, aucune deux fois, aucun droit d'exécution changé ;
//   ② mêmes réponses aux lectures de l'ouverture et du Zwilling pour CHAQUE profil, mêmes lignes visibles de app_state sous la RLS ;
//   ③ les sept inverses, en ordre contraire, rendent chaque fonction et la carte des clés à l'identique.
//  La carte des clés du banc est celle du dépôt ; CLES_TSV=<fichier> la remplace par une autre. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";

const ORDNUNG = ["20261223134000_v2_erinnerung_lauf_schnell_1223", "20261223135000_waechter_ablauf_gemerkt_1223", "20261223620000_carte_ohne_kompression_1223",
  "20261223621000_lesbar_plan_behalten_1223", "20261223622000_kv_zeilen_lesen_ein_gang_1223", "20261223623000_zwilling_fakten_melden_auf_einmal_1223", "20261223624000_verlauf_hp_plan_behalten_1223"];
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const GEAENDERT = ["_dispo_dispomsgs_testkonto_zu", "app_state_datei_waise_an", "app_state_drole", "app_state_eigen_spec_von", "app_state_grundschluessel", "app_state_ist_lohn", "app_state_ist_personal",
  "app_state_lesbar", "app_state_lese_recht", "app_state_lese_rest_recht", "app_state_lese_urteil", "app_state_lohn_enger", "app_state_ma_lese_urteil", "c15_e16_schluessel", "c15_tuer_zu",
  "dokumente_ablauf_pruefen", "kv_blob_aus_an", "kv_spiegel_an", "kv_zeilen_domaene", "kv_zeilen_lesen", "kvl_domaene", "kvl_zusammensetzen", "lies_zeile_an", "schreib_zeile_an",
  "v2_erinnerung_empfaenger_lauf", "verlauf_austritt_satz_maske_an", "verlauf_austritt_satz_zeile", "verlauf_direkt_verdeckt", "verlauf_korrigierte_aktion", "verlauf_lohnsatz_maske_an",
  "verlauf_lohnsatz_zeile", "verlauf_stundensatz_aktion", "zwilling_fakten_melden", "zwilling_hp_konten", "zwilling_hp_konto_profile", "zwilling_hp_traeger", "zwilling_konto_profile"];
let db, KEYS;
const q = async (s, p) => (await db.query(s, p)).rows;
const funktionen = async () => new Map((await q("select p.oid::regprocedure::text n, p.proname p, pg_get_functiondef(p.oid) d, coalesce(p.proacl::text, '') a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'")).map((x) => [x.n, x]));
const karte = async () => (await q("select md5(value::text) m, geaendert_am::text g, (select a.attstorage::text from pg_attribute a where a.attrelid = 'public.app_config'::regclass and a.attname = 'value') s from public.app_config where key = 'read_from'"))[0];
const ohneUhr = (t) => t.replace(/"(gelesen_am|am|stand|jetzt|berechnet_am|updated_at|letzte_am|erste_am|gemeldet_am|wirkung_am)": ?"\d{4}-\d{2}-\d{2}T[^"]*"/g, '"$1":"Uhr"');
const lesen = () => [
  ["kv_zeilen_lesen", "($1::text[])", [KEYS]], ["kv_tabellen_lesen", "($1::text[])", [KEYS]], ["kv_tabellen_lesen_versioniert", "($1::text[], $2::bigint[])", [KEYS, KEYS.map(() => 0)]],
  ["app_state_eigen_viele_lesen", "($1::text[])", [KEYS]], ["plan_wochen_lesen", "((select array_agg(tag) from (select tag from public.plan_wochen order by monday desc limit 4) x))", []],
  ["dokumente_ketten_der_ids", "(array['dok-1', 'dok-7'])", []], ["verlauf_seite_brut", "(null, now() - interval '400 days', now() + interval '1 day', null, null, null, 200)", []],
  ["zwilling_konto_profile", "(auth.uid())", []], ["zwilling_fakten_lesen", "()", []], ["zwilling_regler_lesen", "()", []], ["zwilling_autonomie_lesen", "()", []], ["netz_eskalation_lesen", "()", []], ["netz_zwilling_verlauf", "(30)", []]];
const antworten = async () => {
  const out = {}; await db.exec("grant usage on schema auth to authenticated");
  for (const k of KONTEN) for (const [f, a, p] of [...lesen(), ["app_state", "", []], ["event_log", "", []]]) {
    await db.exec("begin");
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated");
    const n = `${k.drole} ${f}`;
    try {
      if (!a) out[n] = JSON.stringify((await q(f === "app_state" ? "select count(*)::int n, md5(string_agg(key || md5(coalesce(value, '')), '|' order by key collate \"C\")) m from public.app_state" : "select count(*)::int n, md5(string_agg(id::text, '|' order by id)) m from public.event_log"))[0]);
      else out[n] = ohneUhr((await q(`select coalesce(jsonb_agg(to_jsonb(x)), '[]')::text r from public.${f}${a} x`, p))[0].r);
    } catch (e) { out[n] = `! ${e.message}`; }
    await db.exec("rollback");
  }
  return out;
};

beforeAll(async () => {
  const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  await db.exec("set session_replication_role = origin");
  for (const m of ["20261224016500_ablauf_faecher_1225", "20261224016400_einmal_rechnen_1225", "20261224008000_verlauf_direkt_schnell_1224", "20261224005300_lesbar_ohne_umweg_1224", "20261223659100_planspiel_alles_lesen_schluessel_1223", "20261223653000_heure_pleine_1223", "20261223152100_ablauf_glocken_sperre_1223", "20261223152000_plansperre_haupt_1223", "20261223520300_verlauf_personendaten_ohne_wert_1223"]) await db.exec(lies(`supabase/rollback/${m}_inverse.sql`));   // A3 23.12 : en production 624000 passe AVANT ces deux-là ; le numéro les range avant. Le banc juge l'ordre de la production. P1 (24.12) : d'abord les retours de 653000 (réécrit le passage de 135000) et de 152100 (152000 refuse de partir avant lui) ; 152000 complète le corps que pose 135000 : elle aussi vient après.
  for (const m of [...ORDNUNG].reverse()) await db.exec(lies(`supabase/rollback/${m}_inverse.sql`));
  const c = process.env.CLES_TSV ? Object.fromEntries(fs.readFileSync(process.env.CLES_TSV, "utf8").split("\n").map((l) => l.split("\t")).filter((x) => x.length > 1))
    : JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(c)]);
  KEYS = (await q("select key from public.app_state where key not like 'file:%' and key not like 'backup:%' order by (key like 'plan:week:%'), key limit 60")).map((r) => r.key);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("le serveur en un jeu : 134000, 135000, 620000 à 624000", () => {
  it("①②③ mêmes réponses pour chaque profil, rien d'autre changé, retour exact", async () => {
    const f0 = await funktionen(), k0 = await karte(), a0 = await antworten();
    const nochmal = await antworten(); expect(nochmal).toEqual(a0);   // le banc lui-même est stable : une différence plus bas vient des migrations
    for (const m of ORDNUNG) await db.exec(lies(`supabase/migrations/${m}.sql`));
    const f1 = await funktionen(), k1 = await karte();
    expect(k1).toEqual({ ...k0, s: "e" });
    expect((await q("select pg_column_compression(value) c from public.app_config where key = 'read_from'"))[0].c).toBeNull();   // l'effet est immédiat
    expect([...f1.keys()].filter((n) => !f0.has(n))).toEqual(["kv_zeilen_wert_1223(text,jsonb,jsonb)"]);   // une seule fonction neuve, interne
    expect([...f1.values()].filter((x) => f0.has(x.n) && f0.get(x.n).d !== x.d).map((x) => x.p).sort()).toEqual([...GEAENDERT].sort());
    expect([...f1.values()].filter((x) => f0.has(x.n) && f0.get(x.n).a !== x.a)).toEqual([]);
    const a1 = await antworten();
    for (const n of Object.keys(a0)) expect(a1[n] === a0[n], `${n} : ${a0[n].slice(0, 80)} / ${a1[n].slice(0, 80)}`).toBe(true);
    // le banc distingue les profils et lit vraiment quelque chose
    expect(new Set(KONTEN.map((k) => a0[`${k.drole} app_state`])).size).toBeGreaterThan(5);
    const gut = Object.entries(a0).filter(([, v]) => !v.startsWith("!") && v.length > 200); expect(gut.length).toBeGreaterThan(80);
    // les passages de fond tournent avec le jeu entier
    await db.exec("begin"); const t = (await q("select public.waechter_uhr_ticken() t, public.team_anforderung_auto_erinnern() e"))[0]; await db.exec("rollback");
    expect(t.t).toBe("gelaufen"); expect(t.e).not.toBeNull();
    for (const m of [...ORDNUNG].reverse()) await db.exec(lies(`supabase/rollback/${m}_inverse.sql`));
    const f2 = await funktionen();
    expect([...f2.keys()].sort()).toEqual([...f0.keys()].sort()); expect([...f2.values()].filter((x) => f0.get(x.n)?.d !== x.d).map((x) => x.n)).toEqual([]);
    expect(await karte()).toEqual(k0);
  }, 900000);
});
