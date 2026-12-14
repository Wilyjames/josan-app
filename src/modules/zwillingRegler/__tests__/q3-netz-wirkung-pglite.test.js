// ============================================================
//  Z1 · Q3 · O3 part Netz (13.12.2026) — 20261213730600_q3_netz_wirkung : les propositions du réseau mesurées en heures.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations de l'arbre).
//   ① clé zwilling:q3_konzept_1213 absente = 42501, rien lu ; Netz éteint = 42501 (la garde de la liste du Netz) ;
//   ② la mesure : Glocke sur une Schicht, Glocke sur une Zuweisung, objet = id de Schicht, passage de minuit, horaire
//      absent (heures inconnues, jamais 0), Schicht stornée ignorée, objet sans Schicht = « ohne_schicht » ;
//   ③ le droit : exactement celui de tagesbericht_netz_vorschlaege_lesen (Leitung lit ; un compte Mitarbeiter non) ;
//      aucune donnée personnelle ni texte de Glocke dans la réponse ;
//   ④ lecture seule (stable), aucune écriture ; droits d'exécution ;
//   ⑤ l'inverse : les deux fonctions tombent, les tables et la liste du Netz restent.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213730600_q3_netz_wirkung_inverse.sql"), "utf8");
const GEHEIM = "GEHEIMER-TEXT-DARF-NICHT-RAUS";
const ID = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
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
const WIRKUNG = "select public.zwilling_q3_netz_wirkung() r";

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-13', false)");
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('schicht_folge', 'Schicht', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Ersatz","frist_werktage":0}]') on conflict do nothing`);
  await q("insert into public.baustellen (id, name) values ($1, 'Baustelle Nord (erfunden)'), ($2, 'Baustelle Süd (erfunden)')", [ID(1), ID(2)]);
  await q(`insert into public.schichten (id, baustelle_id, datum, von, bis, status) values
    ($1, $5, '2026-12-14', '06:00', '14:00', 'geplant'),
    ($2, $6, '2026-12-15', '22:00', '06:00', 'geplant'),
    ($3, $5, '2026-12-16', null, null, 'geplant'),
    ($4, $5, '2026-12-17', '06:00', '14:00', 'storniert')`, [ID(11), ID(12), ID(13), ID(14), ID(1), ID(2)]);
  await q("insert into public.mitarbeiter (id, name) values ($1, 'Person A (erfunden)') on conflict do nothing", [ID(21)]).catch(() => {});
  const ma = (await q("select id from public.mitarbeiter limit 1"))[0].id;
  await q("insert into public.zuweisungen (id, schicht_id, mitarbeiter_id) values ($1, $2, $3)", [ID(31), ID(12), ma]);
  await q(`insert into public.notifications (empfaenger_id, typ, titel, text, ref_tabelle, ref_id, quelle_id) values
    ($1, 'schicht_storniert', $2, $2, 'schichten', $3, null),
    ($1, 'zuweisung_status', $2, $2, 'zuweisungen', $4, null),
    ($1, 'arbeitsunfall', $2, $2, null, null, 'u1')`, [KONTEN.chefin.sub, GEHEIM, ID(11), ID(31)]);
  await q(`insert into public.tagesbericht_netz_vorschlaege (id, tun, ablauf_id, nr, anlass, quelle, stufe) values
    ($1, 'starten', 'schicht_folge', null, $5, 'glocke:schicht_storniert', 1),
    ($2, 'starten', 'schicht_folge', null, $6, 'glocke:zuweisung_status', 1),
    ($3, 'starten', 'schicht_folge', null, 'arbeitsunfall:u1', 'glocke:arbeitsunfall', 1),
    ($4, 'starten', 'schicht_folge', null, $7, 'glocke:schicht_neu', 1),
    ($8, 'starten', 'schicht_folge', null, $9, 'glocke:schicht_neu', 1)`,
  [ID(41), ID(42), ID(43), ID(44), `schicht_storniert:${ID(11)}`, `zuweisung_status:${ID(31)}`, `schicht_neu:${ID(13)}`, ID(45), `schicht_neu:${ID(14)}`]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("Q3 · 20261213730600 — les propositions du Netz en heures", () => {
  it("① clé absente : 42501, rien lu ; Netz éteint : 42501 (la garde de la liste du Netz)", async () => {
    expect(await als("chefin", WIRKUNG)).toMatch(/^42501 .*ausgeschaltet/);
    await schalter({ "zwilling:q3_konzept_1213": "an", "tagesbericht:netz": "aus" });
    expect(await als("chefin", WIRKUNG)).toMatch(/^42501 /);
    await schalter({ "tagesbericht:netz": "an" });
  });

  it("② la mesure : Schicht par Glocke, par Zuweisung, par id ; minuit ; horaire absent = inconnu ; stornée et sans Schicht = non mesurées", async () => {
    const r = await als("chefin", WIRKUNG);
    expect(Array.isArray(r), String(r)).toBe(true);
    const m = Object.fromEntries(r.map((x) => [x.id, x]));
    expect(m[ID(41)]).toEqual({ id: ID(41), tun: "starten", ablauf_name: "Schicht", gemessen: true, grund: null, schichten: 1, stunden: 8, baustelle: "Baustelle Nord (erfunden)", ab: "2026-12-14" });
    expect(m[ID(42)]).toEqual({ id: ID(42), tun: "starten", ablauf_name: "Schicht", gemessen: true, grund: null, schichten: 1, stunden: 8, baustelle: "Baustelle Süd (erfunden)", ab: "2026-12-15" });
    expect(m[ID(43)]).toEqual({ id: ID(43), tun: "starten", ablauf_name: "Schicht", gemessen: false, grund: "ohne_schicht", schichten: 0, stunden: null, baustelle: null, ab: null });
    expect(m[ID(44)]).toMatchObject({ gemessen: true, grund: "ohne_uhrzeit", schichten: 1, stunden: null });
    expect(m[ID(45)]).toMatchObject({ gemessen: false, grund: "ohne_schicht", schichten: 0 });
    expect(r.length).toBe(5);
  });

  it("③ le droit de la liste du Netz : la Leitung lit ; un compte Mitarbeiter et un compte sans profil, non ; rien de personnel", async () => {
    const r = await als("chefin", WIRKUNG);
    expect(JSON.stringify(r)).not.toContain(GEHEIM);
    expect(JSON.stringify(r)).not.toMatch(/Person A|empfaenger|titel/);
    for (const k of ["ma", "ohne"]) expect(String(await als(k, WIRKUNG)), k).toMatch(/^42501 /);
    const liste = await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r");
    expect(r.map((x) => x.id).sort()).toEqual(liste.map((x) => x.id).sort());   // exactement les propositions visibles
  });

  it("④ lecture seule (stable, aucune écriture) ; droits d'exécution ; la clé n'est lisible que du service", async () => {
    const f = (await q(`select p.provolatile v, p.prosecdef d from pg_proc p where p.proname = 'zwilling_q3_netz_wirkung'`))[0];
    expect(f).toEqual({ v: "s", d: true });
    const vorher = (await q("select (select count(*)::int from public.tagesbericht_netz_vorschlaege) v, (select count(*)::int from public.notifications) n, (select count(*)::int from public.schichten) s"))[0];
    await als("chefin", WIRKUNG);
    expect((await q("select (select count(*)::int from public.tagesbericht_netz_vorschlaege) v, (select count(*)::int from public.notifications) n, (select count(*)::int from public.schichten) s"))[0]).toEqual(vorher);
    const recht = (await q(`select has_function_privilege('anon', 'public.zwilling_q3_netz_wirkung()', 'execute') anon,
      has_function_privilege('authenticated', 'public.zwilling_q3_netz_wirkung()', 'execute') auth,
      has_function_privilege('authenticated', 'public.zwilling_q3_konzept_an()', 'execute') an_auth`))[0];
    expect(recht).toEqual({ anon: false, auth: true, an_auth: false });
  });

  it("⑤ l'inverse : les deux fonctions tombent, rien d'effacé ; la liste du Netz reste", async () => {
    const vorher = (await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege"))[0].n;
    await db.exec(INV);
    expect((await q("select count(*)::int n from pg_proc where proname in ('zwilling_q3_netz_wirkung', 'zwilling_q3_konzept_an')"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege"))[0].n).toBe(vorher);
    expect(Array.isArray(await als("chefin", "select public.tagesbericht_netz_vorschlaege_lesen() r"))).toBe(true);
  });
});
