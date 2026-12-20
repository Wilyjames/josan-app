// ============================================================
//  M3 · audit FG (28.11.2026) — 20261128270000 : les trois parts MA de la Fahrgemeinschaft
//  (app_state_ma_fahrgem_sicht, app_state_ma_fahrt_sicht, app_state_ma_fg_probleme_sicht) sous
//  read_from["ma:homonym_kein_namensrueckfall"] = "an" (AN en production).
//  CONSTAT : A22 (20261113433730) n'a greffé la règle « un nom porté par deux fiches actives ne sert
//  plus de repli » que dans nk et wkarte. Les trois parts FG reconnaissent « sa » Fahrt par l'id OU
//  par le nom : un homonyme lisait la Fahrt de l'autre en entier (Fahrer, Mitfahrer, Abfahrtsort).
//   ① AUS : comme avant (le nom sert de repli, l'homonyme lit la Fahrt de l'autre) ;
//   ② AN + homonyme actif : seule l'id décide (sa Fahrt reste, celle de l'autre non ; problèmes
//      au nom : rien, fail-closed comme nk) ;
//   ③ AN + homonyme INACTIF ou nom unique : inchangé ; rejeu : une greffe par corps.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261128270000_fahrgemeinschaft_homonym_kein_namensrueckfall.sql"), "utf8");
// La session KONTEN.ma est « anna-a / Anna Arndt ». « anna-z » est l'homonyme (autre fiche, même nom).
const FAHRTEN = { fahrten: [
  { id: "ft-eigen", datum: "2026-12-01", baustelle: "B1", fahrerId: "anna-a", fahrerName: "Anna Arndt", mitfahrer: [] },
  { id: "ft-homonym", datum: "2026-12-01", baustelle: "B2", fahrerId: "anna-z", fahrerName: "Anna Arndt", abfahrtOrt: "Wohnadresse Z", mitfahrer: [] },
  { id: "ft-mit", datum: "2026-12-02", baustelle: "B3", fahrerId: "bernd-b", fahrerName: "Bernd Baum", mitfahrer: [{ maId: "anna-z", name: "Anna Arndt" }] },
] };
const FGS = { fahrgemeinschaften: [
  { id: "fg-eigen", datum: "2026-12-01", baustelle: "B1", status: "Bestätigt", plaetze: 4, fahrer: { maId: "anna-a", name: "Anna Arndt" }, mitfahrer: [] },
  { id: "fg-homonym", datum: "2026-12-01", baustelle: "B2", status: "Bestätigt", plaetze: 4, treffpunkt: "Wohnadresse Z", fahrer: { maId: "anna-z", name: "Anna Arndt" }, mitfahrer: [] },
] };
const PROBLEME = { probleme: [{ id: "pr-1", fgId: "fg-homonym", typ: "sonstiges", text: "x", status: "offen", von: "Anna Arndt" }] };

let db, homonym;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:homonym_kein_namensrueckfall":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : db.query("update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from'");
async function teil(art, key, wert) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
    const v = (await db.query("select public.app_state_ma_projektion($1, $2, $3::jsonb) p", [art, key, JSON.stringify(wert)])).rows[0].p;
    return typeof v === "string" ? JSON.parse(v) : v;
  } finally { await db.exec("rollback"); }
}
const ids = (l) => (l || []).map((x) => x.id);
const voll = (l) => (l || []).filter((x) => x.fahrer || x.fahrerId).map((x) => x.id);   // fahrgem : les entrées « siennes » gardent fahrer
async function homonymSetzen(zustand) {   // "aktiv" | "inaktiv" | "weg"
  if (!homonym) homonym = (await db.query("insert into public.mitarbeiter (name) values ('Anna  ARNDT') returning id")).rows[0].id;
  await db.query("update public.mitarbeiter set aktiv = $2, deleted_at = case when $3 then now() end where id = $1",
    [homonym, zustand === "aktiv", zustand === "weg"]);
}

beforeAll(async () => {
  // Contre-preuve : FG_MUTANT=1 rejoue le monde SANS ce fichier → ② tombe (l'homonyme lit la Fahrt de l'autre).
  db = await weltAufbauen(process.env.FG_MUTANT === "1" ? { ohne: ["20261128270000_fahrgemeinschaft_homonym_kein_namensrueckfall.sql"] } : {});
  await db.query("insert into public.mitarbeiter (name) values ('Anna Arndt'), ('Bernd Baum')");
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  await db.exec("set session_replication_role = origin");
}, 900000);

describe("FG · parts MA sans repli par le nom pour un homonyme (20261128270000)", () => {
  it("① AUS : le nom sert de repli (comportement d'avant)", async () => {
    await schalter(false); await homonymSetzen("aktiv");
    expect(ids((await teil("fahrt", "state:fahrgemeinschaft", FAHRTEN)).fahrten)).toEqual(["ft-eigen", "ft-homonym", "ft-mit"]);
    expect(voll((await teil("fahrgem", "state:fahrgemeinschaften", FGS)).fahrgemeinschaften)).toEqual(["fg-eigen", "fg-homonym"]);
    expect(ids((await teil("fg_probleme", "state:fahrgemeinschaft_probleme", PROBLEME)).probleme)).toEqual(["pr-1"]);
  });
  it("② AN + homonyme actif : seule l'id décide — la Fahrt de l'homonyme n'arrive plus", async () => {
    await schalter(true); await homonymSetzen("aktiv");
    expect(ids((await teil("fahrt", "state:fahrgemeinschaft", FAHRTEN)).fahrten)).toEqual(["ft-eigen"]);
    const fg = (await teil("fahrgem", "state:fahrgemeinschaften", FGS)).fahrgemeinschaften;
    expect(voll(fg)).toEqual(["fg-eigen"]);
    expect(fg[1]).not.toHaveProperty("treffpunkt");   // l'autre : la forme réduite (id, datum, Baustelle, places)
    expect(ids((await teil("fg_probleme", "state:fahrgemeinschaft_probleme", PROBLEME)).probleme)).toEqual([]);
  });
  it("③ AN + homonyme inactif ou supprimé : le nom redevient unique, rien ne change ; rejeu idempotent", async () => {
    await schalter(true);
    for (const z of ["inaktiv", "weg"]) {
      await homonymSetzen(z);
      expect(ids((await teil("fahrt", "state:fahrgemeinschaft", FAHRTEN)).fahrten), z).toEqual(["ft-eigen", "ft-homonym", "ft-mit"]);
      expect(ids((await teil("fg_probleme", "state:fahrgemeinschaft_probleme", PROBLEME)).probleme), z).toEqual(["pr-1"]);
    }
    await db.exec(MIG);
    for (const f of ["app_state_ma_fahrgem_sicht", "app_state_ma_fahrt_sicht", "app_state_ma_fg_probleme_sicht"]) {
      const d = (await db.query(`select pg_get_functiondef(($1 || '(jsonb,text,text)')::regprocedure) d`, ["public." + f])).rows[0].d;
      expect(d.split("1128270000 FG").length - 1, f).toBe(1);
      const x = (await db.query(`select bool_or(has_function_privilege(r, ('public.' || $1 || '(jsonb,text,text)')::regprocedure, 'EXECUTE')) e
        from unnest(array['anon','authenticated']) r`, [f])).rows[0].e;
      expect(x, f).toBe(false);
    }
    await homonymSetzen("aktiv");
    expect(ids((await teil("fahrt", "state:fahrgemeinschaft", FAHRTEN)).fahrten)).toEqual(["ft-eigen"]);
    await schalter(false);
  });
});
