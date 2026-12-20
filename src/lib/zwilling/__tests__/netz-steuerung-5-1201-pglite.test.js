// ============================================================
//  NETZ — CONDITION (a) DE M3, LOT « netz-steuerung-5 » (M9, 01.12) : 20261201003700. La voie par empreinte est acceptée
//  si l'empreinte (verlauf_stand), les NOMBRES annoncés (le résultat tel que reçu) et le RÉGLAGE simulé (valeurs + niveaux,
//  tels qu'envoyés) sont journalisés ENSEMBLE dans la ligne de version.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Jour de Berlin fixé par tb.heute.
//  ROUGE sans 003700 (sortie de l'arbre : les colonnes n'existent pas, versionen() ne les rend pas), VERT avec.
//   (a1) anwenden : la version porte exactement l'empreinte, les nombres et le réglage annoncés ; versionen() les rend,
//        sans uuid de personne de plus ;
//   (a2) zurueck qui remonte (simulé) : idem, avec le réglage visé ; une descente sans simulation : rien d'inventé ;
//   (a3) inverse : refus sous la clé ; l'inverse de 003400 refuse tant que 003700 est posée ; puis corps d'avant à
//        l'octet, colonnes et données restées.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";   // (le rouge se prouve en sortant 003700 de l'arbre)
};
const M31 = lies("migrations", "20261201003100_netz_steuerung.sql");
const M34 = lies("migrations", "20261201003400_netz_steuerung_4.sql");
const I34 = lies("rollback", "20261201003400_netz_steuerung_4_inverse.sql");
const I37 = lies("rollback", "20261201003700_netz_steuerung_5_inverse.sql");
const I39 = lies("migrations", "20261201003900_netz_steuerung_6.sql") ? lies("rollback", "20261201003900_netz_steuerung_6_inverse.sql") : "";   // M9 (01.12) netz-steuerung-6 : l'inverse de 003400 refuse tant que 003900 est posée
const I41 = lies("migrations", "20261201004100_netz_testmodus_freigabe.sql") ? lies("rollback", "20261201004100_netz_testmodus_freigabe_inverse.sql") : "";   // M9 (01.12) netz-steuerung-6 (1') : l'inverse de 003900 refuse tant que 004100 est posée
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};

const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const GF = KONTEN.chefin.sub;
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const J = (x) => JSON.stringify(x);
const verlauf = () => als("chefin", "select public.netz_zwilling_verlauf(28) r");
const version = async () => (await eins("select version from public.netz_motor_einstellungen where id = 1")).version;
/** le résultat que le jumeau du navigateur annoncerait (nombres inventés) + l'empreinte rendue par le verlauf */
const ergebnis = (v, hoch) => ({ von: v.von, stichtag: v.stichtag, hoch, runter: 0, alt: { geschlossen: 2, gelaeutet: 4 }, neu: { geschlossen: 2 + hoch, gelaeutet: 1 },
  verlauf_stand: v.stand, verlauf_tage: v.tage });
async function melden(werte, stufen, erg) {
  const r = await als("chefin", "select public.netz_steuerung_simulation_melden($1::jsonb, $2::jsonb, $3, $4::jsonb) r", [J(werte), J(stufen), await version(), J(erg)]);
  return r && r.simulation_id ? r.simulation_id : r;
}
const anwenden = async (werte, stufen, grund, sim) => als("chefin", "select public.netz_steuerung_anwenden($1::jsonb, $2::jsonb, $3, $4, $5::uuid) r",
  [J(werte), J(stufen), grund, await version(), sim]);
const zeile = (v) => eins("select verlauf_stand, verlauf_tage, ergebnis, simuliert_werte, simuliert_stufen, simulation_id from public.netz_steuerung_versionen where version = $1", [v]);
const ex = async (sql) => { try { await db.exec(sql); return null; } catch (e) { return e; } };

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:zwilling_verlauf_1201": "an", "netz:steuerung_1201": "an" });
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('arbeitsunfall', 'Arbeitsunfall', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Unfall aufnehmen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"BG melden","frist_werktage":1}]')
    on conflict do nothing`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · netz-steuerung-5 — (a) empreinte, nombres et réglage journalisés ensemble (003700)", () => {
  let hoch;
  it("(a1) anwenden : la version porte exactement l'empreinte, les nombres et le réglage annoncés ; versionen() les rend", async () => {
    const v = await verlauf();
    expect(v.stand).toMatch(/^[0-9a-f]{32}$/);
    // le réglage TEL QU'ENVOYÉ : niveaux sans « aktion » (le serveur normalise pour le md5, la version garde l'envoi)
    const W = { einspruch_stunden: 6, max_glocken_pro_lauf: 4 };
    const S = [{ element: "arbeitsunfall#1", stufe: 3, art: "schritt" }];
    const E = ergebnis(v, 1);
    const sim = await melden(W, S, E);
    expect(sim).toMatch(/^[0-9a-f-]{36}$/);
    const r = await anwenden(W, S, "Q-A: Schritt 1 schließt selbst", sim);
    expect(r).toMatchObject({ version: expect.any(Number) });
    hoch = r.version;
    expect(await zeile(hoch)).toEqual({ verlauf_stand: v.stand, verlauf_tage: 28, ergebnis: E, simuliert_werte: W, simuliert_stufen: S, simulation_id: sim });
    // la simulation garde aussi le réglage tel que reçu
    expect(await eins("select simuliert_werte w, simuliert_stufen s from public.netz_steuerung_simulationen where id = $1", [sim])).toEqual({ w: W, s: S });
    const h = await als("chefin", "select public.netz_steuerung_versionen() r");
    expect(h.liste[0]).toMatchObject({ version: hoch, art: "anwenden", verlauf_stand: v.stand, verlauf_tage: 28, ergebnis: E,
      simuliert_werte: W, simuliert_stufen: S, zahlen_von: "zwilling_browser", von_ich: true });
    // aucun uuid de personne de plus : ceux de la réponse sont ceux d'avant (aucun)
    expect(J(h)).not.toContain(GF);
    expect(J(h).match(UUID) || []).toEqual([]);
  });

  it("(a2) zurueck qui remonte, simulé : l'empreinte, les nombres et le réglage visé ; une descente sans simulation : rien d'inventé", async () => {
    // descendre d'abord (simulé, comme toute application)
    const v1 = await verlauf();
    const S1 = [{ art: "schritt", element: "arbeitsunfall#1", aktion: "alle", stufe: 1 }];
    const s1 = await melden({}, S1, ergebnis(v1, 0));
    const runter = await anwenden({}, S1, "Schritt 1 wieder vorschlagen", s1);
    expect(runter).toMatchObject({ version: hoch + 1 });
    // retour sur « hoch » : remonte 1 → 3, simulation du réglage visé (l'instantané de la version)
    const t = await eins("select werte, stufen from public.netz_steuerung_versionen where version = $1", [hoch]);
    const v2 = await verlauf();
    const E2 = ergebnis(v2, 1);
    const zs = await melden(t.werte, t.stufen, E2);
    const z = await als("chefin", "select public.netz_steuerung_zurueck($1, 'zurück auf drei, simuliert', $2::uuid) r", [hoch, zs]);
    expect(z).toMatchObject({ version: hoch + 2, zurueck_auf: hoch, mit_simulation: true });
    expect(await zeile(hoch + 2)).toEqual({ verlauf_stand: v2.stand, verlauf_tage: 28, ergebnis: E2, simuliert_werte: t.werte, simuliert_stufen: t.stufen, simulation_id: zs });
    // descente libre (sans simulation) : ni empreinte, ni nombres, ni réglage simulé
    const d = await als("chefin", "select public.netz_steuerung_zurueck($1, 'wieder vorschlagen') r", [hoch + 1]);
    expect(d).toMatchObject({ version: hoch + 3, mit_simulation: false });
    expect(await zeile(hoch + 3)).toEqual({ verlauf_stand: null, verlauf_tage: null, ergebnis: null, simuliert_werte: null, simuliert_stufen: null, simulation_id: null });
    const h = await als("chefin", "select public.netz_steuerung_versionen() r");
    expect(h.liste.find((x) => x.version === hoch + 2)).toMatchObject({ verlauf_stand: v2.stand, ergebnis: E2, zahlen_von: "zwilling_browser" });
    expect(h.liste.find((x) => x.version === hoch + 3)).toMatchObject({ verlauf_stand: null, ergebnis: null, zahlen_von: null });
  });

  it("(a3) objets : mêmes droits, definer + search_path ; 17 fonctions netz_steuerung_% ; aucun droit sur les tables pour authenticated", async () => {
    const fns = await q(`select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'netz\\_steuerung\\_%'`);
    expect(fns.length).toBe(17);
    for (const f of fns) expect(f, f.s).toMatchObject({ d: true, c: ['search_path=""'], anon: false });
    for (const t of ["netz_steuerung_versionen", "netz_steuerung_simulationen"]) {
      expect(await eins(`select has_table_privilege('authenticated', 'public.' || $1, 'select') a, has_table_privilege('service_role', 'public.' || $1, 'delete') d`, [t]), t)
        .toEqual({ a: false, d: false });
    }
  });

  it("(a4) inverses : 003700 refuse sous la clé ; 003400 refuse tant que 003700 est posée ; corps d'avant à l'octet, données restées", async () => {
    expect((await ex(I37))?.code).toBe("55000");
    await schalter({ "netz:steuerung_1201": "aus" });
    const e34 = await ex(I34);
    expect(e34?.code).toBe("55000");
    expect(e34?.message).toMatch(/003700/);
    expect(await ex(I37)).toBeNull();
    const body = async (sig) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).s;
    expect(await body("public.netz_steuerung_simulation_melden(jsonb,jsonb,integer,jsonb)")).toBe(korpus(M34, "netz_steuerung_simulation_melden"));
    expect(await body("public.netz_steuerung_anwenden(jsonb,jsonb,text,integer,uuid)")).toBe(korpus(M34, "netz_steuerung_anwenden"));
    expect(await body("public.netz_steuerung_zurueck(integer,text,uuid)")).toBe(korpus(M34, "netz_steuerung_zurueck"));
    expect(await body("public.netz_steuerung_versionen()")).toBe(korpus(M31, "netz_steuerung_versionen"));
    expect((await eins("select count(*)::int n from public.netz_steuerung_versionen where simuliert_werte is not null")).n).toBe(3);   // anwenden ×2 + retour simulé : rien effacé
    if (I39) {   // M9 (01.12) netz-steuerung-6 : 003900 d'abord, toutes clés netz:* éteintes (hier : sans)
      expect((await ex(I34))?.message).toMatch(/003900/);
      await q("update public.app_config set value = (select coalesce(jsonb_object_agg(k.key, case when k.key like 'netz:%' then to_jsonb('aus'::text) else k.value end), '{}'::jsonb) from jsonb_each(value) k) where key = 'read_from'");
      if (I41) expect(await ex(I41)).toBeNull();   // M9 (01.12) netz-steuerung-6 (1') : 004100 d'abord (hier : sans)
      expect(await ex(I39)).toBeNull();
    }
    expect(await ex(I34)).toBeNull();   // l'ordre tenu : 003700, puis 003400
  });
});
