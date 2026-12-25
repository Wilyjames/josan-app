// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224011900 : quatre lectures du Planspiel, mêmes réponses, la même question posée une fois (PGlite, monde de banc).
//   ① notifications, Fakten, affectations, absences et Tagesberichte tirés au sort : même texte (ou même refus) avant et après, pour tous les comptes ;
//   ② une base vide ; ③ le rôle d'une personne n'est plus redemandé pour chaque jour ; ④ rejeu, retour exact, autre texte laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224011900_planspiel_teile_schnell_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
const FN = ["netz_traeger_tage_1223(date,date,timestamp with time zone)", "planspiel_kom_lesen()", "planspiel_tagesberichte_kurz_1223(integer)", "v2_erinnerungen_zurueckgezogen(date,date)"];
let db, P, F; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const frage = (k, s) => als(k, async () => { try { return (await q(s))[0].t; } catch (e) { return `${e.code} ${e.message}`; } });
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
let s = 5; const z = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % n; }, aus = (l) => l[z(l.length)];
const chefin = KONTEN.find((k) => k.drole === "chefin");
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a, provolatile v from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
const HEUTE = "(now() at time zone 'Europe/Berlin')::date", LEER = "delete from public.zwilling_fakt_klingel; delete from public.zwilling_fakten; delete from public.notifications; delete from public.tagesbericht_zuordnungen; delete from public.tagesbericht_absagen; delete from public.tagesbericht_tage; delete from public.tagesbericht_funktion_abteilungen;";
const FRAGEN = ["select public.planspiel_kom_lesen()::text t", `select coalesce(string_agg(x::text, '|'), 'leer') t from public.v2_erinnerungen_zurueckgezogen(${HEUTE} - 6, ${HEUTE}) x`, `select coalesce(string_agg(x::text, '|'), 'leer') t from public.v2_erinnerungen_zurueckgezogen(${HEUTE} - 3, ${HEUTE} - 3) x`,
  "select public.v2_erinnerungen_zurueckgezogen('2026-01-02', '2026-01-01')::text t", "select public.planspiel_tagesberichte_kurz_1223(28)::text t", "select public.planspiel_tagesberichte_kurz_1223(40)::text t"];
const lauf = async (wer) => { const o = {}; for (const k of wer) for (const f of FRAGEN) o[`${k.drole} ${f}`] = await frage(k, f); o.traeger = (await q(`select public.netz_traeger_tage_1223(${HEUTE} - 28, ${HEUTE}, now() - interval '28 days')::text t`))[0].t; o.roh = (await q("select public.netz_zwilling_verlauf_roh(14, null)::text t"))[0].t; return o; };
const welt = () => frei(async () => {
  await db.exec(LEER);
  const uhr = () => aus(["interval '0'", `interval '${z(700)} hours'`, `interval '${z(40000)} minutes ${z(60)} seconds'`, `(now() - ((${HEUTE} - ${z(8)})::timestamp at time zone 'Europe/Berlin'))`, `(now() - ((${HEUTE} - ${z(8)})::timestamp at time zone 'Europe/Berlin') + interval '1 microsecond')`]);   // aussi minuit juste, à Berlin
  const nt = []; for (let i = 0; i < z(220); i++) nt.push(`('${aus(P)}', '${aus(["chat_nachricht", "lohn_da", "Vorschuss_neu", "krank_meldung", "urlaub_ok", "plan_neu", "plan_neu", "tausch", "fz_tuev", "GEHALT"])}', '${aus(["info", "wichtig", "kritisch"])}', 'erfunden', now() - ${uhr()}, ${z(2) ? `now() - ${uhr()}` : "null"}, ${z(3) ? "null" : `now() - ${uhr()}`}, ${z(4) ? "null" : "now()"}, ${z(9) ? "null" : "now()"}, ${z(5) ? "null" : "now()"})`);
  if (nt.length) await db.exec(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, created_at, gelesen_am, zurueckgezogen_am, bestaetigt_am, abgelehnt_am, deadline) values ${nt.join(",")}`);
  for (let i = 0; i < 6; i++) { await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, erste_am, offen) values ($1, 'kompass', $2, $3, 'erfunden', now() - make_interval(hours => $4), $5)", [`z1:${i}`, aus(["plan", "lohn_x", "netz"]), aus(["plan_luecke", "vorschuss_offen", null]), z(90), z(2) === 0]); if (z(2)) await q("insert into public.zwilling_fakt_klingel (fakt_id, profil_id, am) values ($1, $2, now() - make_interval(hours => $3))", [`z1:${i}`, aus(P), z(50)]); }
  const tag = (n) => `${HEUTE} - ${z(n)}`;
  for (let i = 0; i < z(70); i++) await db.exec(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, rang, gueltig_ab, gueltig_bis, archiviert_am) values (gen_random_uuid(), '${aus(P)}', '${aus(F)}', '${z(3) ? "vertretung" : "haupt"}', ${z(4) ? 1 + z(3) : "null"}, ${tag(40)} - 20, ${z(3) ? "null" : tag(20)}, ${z(12) ? "null" : "now()"}) on conflict do nothing`);
  for (let i = 0; i < z(12); i++) await db.exec(`insert into public.tagesbericht_absagen (funktion_id, profil_id, datum) values ('${aus(F)}', '${aus(P)}', ${tag(28)}) on conflict do nothing`);
  for (const f of F) if (z(2)) await q("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ($1, $2)", [f, aus(["chefin", "lohn", "qm", "material", "einsatzleiter"])]);
  for (const p of P) for (let i = 0; i < z(8); i++) await db.exec(`insert into public.tagesbericht_tage (profil_id, datum, status, geplant, archiviert_am) values ('${p}', ${tag(35)}, ${aus(["null", "null", "'urlaub'", "'krank'"])}, ${aus(["null", "''", "'geplant (erfunden)'"])}, ${z(9) ? "null" : "now()"}) on conflict do nothing`);
  await q("update public.profiles set aktiv = $2 where id = $1", [aus(P.filter((p) => p !== chefin.id)), z(3) > 0]);
});

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await q("update public.app_config set value = value || '{\"tagesbericht:modul\":\"an\",\"zwilling:eine_verteilung_1213\":\"an\",\"netz:zwilling_verlauf_1201\":\"an\",\"fix:eine_abwesenheit_1217\":\"an\"}' where key = 'read_from'");
  await db.exec(lies("supabase/rollback/20261224015800_plaene_behalten_zwei_1224_inverse.sql"));   // le lot suivant a son propre essai
  P = KONTEN.map((k) => k.id); F = (await q("select id from public.tagesbericht_funktionen order by id")).map((x) => x.id);
  if (F.length < 5) { F = ["einsatzleitung", "verwaltung", "qm", "ln_ausgang", "tank_ln", "lager_fuhrpark"]; await frei(async () => { for (const f of F) await q("insert into public.tagesbericht_funktionen (id, name) values ($1, $1) on conflict do nothing", [f]); }); }
}, 300000);
afterAll(async () => { await db?.close(); });

describe("vier Lesungen des Planspiels", () => {
  it("① gezogene Welten : dieselben Texte, dieselben Ablehnungen, für jedes Konto", async () => {
    const arten = new Set(); let med = 0, zurueck = 0, tage = 0, ov = 0;
    for (let i = 0; i < 40; i++) {
      await db.exec(INV); await welt(); const wer = i ? [chefin, ...new Set([aus(KONTEN), aus(KONTEN)])] : KONTEN, vor = await lauf0(wer);   // PGlite garde un peu de pile à chaque refus : tous les comptes au premier tour seulement
      await db.exec(MIG); expect(await lauf0(wer)).toEqual(vor);
      for (const [f, t] of Object.entries(vor)) { if (/^\d{5} /.test(t)) arten.add(t.slice(0, 5)); if (f.startsWith("chefin") && f.includes("kom_lesen")) med += JSON.parse(t).meldungen.arten.filter((x) => x[6] > 0).length; if (f.startsWith("chefin") && f.includes("- 6,") && t !== "leer") zurueck++; if (f.startsWith("chefin") && f.includes("kurz_1223(28)")) tage += JSON.parse(t).personen.length; }
      const tr = JSON.parse(vor.traeger); if (tr.some((x) => x.ohne_vertretung.length) && tr.some((x) => x.ohne_vertretung.length < 29)) ov++;
    }
    expect([...arten]).toEqual(expect.arrayContaining(["42501", "22023"])); expect(med).toBeGreaterThan(30); expect(zurueck).toBeGreaterThan(20); expect(tage).toBeGreaterThan(50); expect(ov).toBeGreaterThan(20);
  }, 600000);
  it("② eine leere Welt : dieselbe Antwort", async () => {
    await db.exec(INV); await frei(() => db.exec(LEER)); const vor = await lauf0([chefin]); await db.exec(MIG); expect(await lauf0([chefin])).toEqual(vor);
    expect(JSON.parse(await frage(chefin, FRAGEN[0])).meldungen).toEqual({ alle: { n: 0, von: null, bis: null, med: null, ohne: 0, gelesen: 0, zurueck: 0, abgelehnt: 0, mit_frist: 0, bestaetigt: 0 }, prio: {}, arten: [] });
  }, 300000);
  it("③ die Rolle einer Person : einmal, nicht je Tag", async () => {
    await frei(async () => { for (const p of P) for (let i = 0; i < 20; i++) await db.exec(`insert into public.tagesbericht_tage (profil_id, datum) values ('${p}', ${HEUTE} - ${i}) on conflict do nothing`); });
    const zahl = () => als(chefin, async () => { await db.exec("reset role; set local track_functions = 'all'; set local role authenticated"); await q(FRAGEN[4]); return Number((await q("select coalesce(sum(calls), 0) n from pg_stat_xact_user_functions where funcname = 'tagesbericht_schreibt'"))[0].n); });
    expect(await zahl()).toBeLessThanOrEqual(P.length); await db.exec(INV); expect(await zahl()).toBeGreaterThan(10 * P.length); await db.exec(MIG);
  }, 300000);
  it("④ noch einmal gesetzt ; zurück ; ein fremder Text bleibt", async () => {
    const nach = await stand(), index = async () => (await q("select count(*)::int n from pg_indexes where indexname = 'notifications_zurueck_1224_idx'"))[0].n; expect(await index()).toBe(1); await db.exec(MIG); expect(await stand()).toBe(nach);
    await db.exec(INV); const vor = await stand(); expect(await index()).toBe(0); expect(JSON.parse(vor).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(nach)[i])).map((x) => x.f)).toEqual(FN); await db.exec(INV); expect(await stand()).toBe(vor);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.planspiel_tagesberichte_kurz_1223(integer)'::regprocedure), 'and public.tagesbericht_schreibt(g.profil_id)', 'and  public.tagesbericht_schreibt(g.profil_id)'); end $$");
    const kurz = async () => JSON.parse(await stand()).find((x) => x.f === FN[2]).d, fremd = await kurz(); await expect(db.exec(MIG)).rejects.toThrow(/nicht|corps attendu/); expect(await kurz()).toBe(fremd);
  }, 300000);
});
/** `now()` steht im Text mancher Antwort : beide Läufe sehen dieselbe Uhr, bis auf das Lesedatum. */
async function lauf0(wer) { const o = await lauf(wer); for (const k of Object.keys(o)) o[k] = o[k].replace(/"gelesen_am"\s*:\s*"[^"]*"/g, '"gelesen_am":0'); return o; }
