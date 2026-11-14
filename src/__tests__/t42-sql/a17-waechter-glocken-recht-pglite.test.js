// ============================================================
//  A.mig · 14.11.2026 · train 42 · A17 — 20261113433630 : les cloches des veilleurs SERVEUR
//  (ks_beleg_mahnungen_fuehren, uk_bedarf_fuehren) ne vont qu'aux comptes Dispo qui ont le droit,
//  sous read_from["waechter:glocken_recht"] = "an".
//   ① AUS : mêmes destinataires qu'avant (un profil privé du droit reçoit encore) ;
//   ② AN : le profil sans le droit ne reçoit plus, sa cloche déjà posée est RETIRÉE (zurueckgezogen_am,
//      pas de DELETE) ; le master (droit) et le salarié (ma:*) gardent la leur ;
//   ③ rejeu : une seule greffe par veilleur ; les deux restent fermés (anon, authenticated, service_role).
//  Monde de la matrice RLS (droits de PRODUCTION), auxquels on RETIRE deux lignes pour le cas :
//  (kraftstoff, kraftstoff.bearbeiten) et (einsatzleiter, schreiben.unterkunft). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { isoDay } from "../../lib/dates.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433630_a17_waechter_glocken_recht.sql"), "utf8");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (an) => an
  ? q(`insert into public.app_config (key, value) values ('read_from', '{"waechter:glocken_recht":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : q("update public.app_config set value = value - 'waechter:glocken_recht' where key = 'read_from'");
const kv = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2::jsonb, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
const lebend = async (typ) => (await q(`select empfaenger_id e, quelle_id from public.notifications
  where typ = $1 and zurueckgezogen_am is null order by 1, 2`, [typ])).map((r) => r.e);
const zurueck = async (typ) => (await q(`select empfaenger_id e from public.notifications
  where typ = $1 and zurueckgezogen_am is not null order by 1`, [typ])).map((r) => r.e);

// une semaine de plan : « Fern Fritz » (Berlin) chaque jour sur « BS Test » (Heidelberg), sans lit → uk-bedarf
const HEUTE = isoDay(new Date());
const tagPlus = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return isoDay(d); };
const montagVon = (iso) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return isoDay(d); };
const M0 = montagVon(HEUTE);
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (tag, mon) => ({ tag, monday: new Date(mon + "T00:00:00").toISOString(),
  blocks: [{ a: "", t: tage(() => "BS Test"), d: tage(() => null), p: [tage(() => ["SIPO", "Fern Fritz", "", ""])] }] });

const S = (k) => KONTEN[k].sub;
beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await q(`delete from public.role_permissions where (rolle::text, permission) in
    (('kraftstoff', 'kraftstoff.bearbeiten'), ('einsatzleiter', 'schreiben.unterkunft'))`);
  // Kraftstoff : une demande de Anna (anna-a) payée il y a longtemps, sans Beleg → étage 14 (MA + Kraftstoff)
  await kv("state:fuelreq", {
    anfragen: [{ id: "a-1", maId: "anna-a", name: "Anna Arndt", schichtInfo: { datum: "2025-01-02" }, betragFreigegeben: 40 }],
    transaktionen: [{ id: "t-1", anfrageId: "a-1", betrag: 40, gesendetAm: "2025-01-02T09:00:00Z" }],
    belege: [], rueckzahlungen: [] });
  // Unterkunft : deux semaines de plan, Stammdaten, aucune Zuordnung
  await kv("plan:index", ["w-a17-0", "w-a17-1"]);
  await kv("plan:week:w-a17-0", woche("w-a17-0", M0));
  await kv("plan:week:w-a17-1", woche("w-a17-1", tagPlus(M0, 7)));
  await kv("app:stammdaten", { mitarbeiter: [{ id: "f1", name: "Fern Fritz", start: "Alexanderplatz 1, 10178 Berlin" }],
    baustellenAdr: { "BS Test": "Hauptstraße 1, 69117 Heidelberg" } });
  await kv("state:unterkunft_zuordnungen", { zuordnungen: [] });
  await kv("state:unterkunft_regeln", { bedarfAbStufe: "fern" });
  await db.exec("set session_replication_role = origin");
}, 600000);

describe("A17 · 433630 · cloches des veilleurs liées au droit", () => {
  it("① AUS : rien ne change — le profil privé du droit reçoit encore", async () => {
    await schalter(false);
    await q("select public.ks_beleg_mahnungen_fuehren()");
    await q("select public.uk_bedarf_fuehren()");
    expect(await lebend("tankbeleg_mahnung")).toEqual([S("master"), S("kraftstoff"), S("ma")].sort());
    expect(await lebend("unterkunft_bedarf_offen")).toEqual(
      [S("master"), S("master"), S("einsatzleiter"), S("unterkunft")].sort());
  });
  it("② AN : seuls les comptes qui ont le droit gardent la cloche ; le salarié garde la sienne", async () => {
    await schalter(true);
    const ks = await q("select public.ks_beleg_mahnungen_fuehren() r");
    const uk = await q("select public.uk_bedarf_fuehren() r");
    expect(ks[0].r.zurueckgezogen).toBe(1);
    expect(uk[0].r.zurueckgezogen).toBe(1);
    expect(await lebend("tankbeleg_mahnung")).toEqual([S("master"), S("ma")].sort());
    expect(await zurueck("tankbeleg_mahnung")).toEqual([S("kraftstoff")]);
    expect(await lebend("unterkunft_bedarf_offen")).toEqual([S("master"), S("master"), S("unterkunft")].sort());
    expect(await zurueck("unterkunft_bedarf_offen")).toEqual([S("einsatzleiter")]);
    // retour AUS : la cloche revient chez le profil sans droit (comportement d'avant)
    await schalter(false);
    await q("select public.ks_beleg_mahnungen_fuehren()");
    expect(await lebend("tankbeleg_mahnung")).toEqual([S("master"), S("kraftstoff"), S("ma")].sort());
  });
  it("③ rejeu : une seule greffe par veilleur ; fonctions fermées", async () => {
    await db.exec(MIG);
    for (const f of ["ks_beleg_mahnungen_fuehren", "uk_bedarf_fuehren"]) {
      const d = (await q(`select pg_get_functiondef('public.${f}()'::regprocedure) d`))[0].d;
      expect(d.split("433630 A17").length - 1).toBe(1);
      const x = (await q(`select r, has_function_privilege(r, 'public.${f}()', 'EXECUTE') e
        from unnest(array['anon','authenticated','service_role']) r order by 1`)).map((z) => [z.r, z.e]);
      expect(x).toEqual([["anon", false], ["authenticated", false], ["service_role", false]]);
    }
  });
});
