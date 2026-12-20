// ============================================================
//  Q7d · 20261213720100 — les heures en jeu d'un fait (MESURE 631000) ne se réécrivent plus sans trace.
//   ① la trace : table sous RLS, sans policy ni droit direct, classée ; créée même sans MESURE ;
//   ② MESURE présente : la première mesure ne laisse pas de ligne (la table du fait la garde) ; chaque RÉÉCRITURE laisse
//     fait / avant / après / qui / quand ; une mesure identique, rien ; l'accès reste celui de MESURE (le Träger du fait :
//     un autre profil ne voit pas le fait, rien n'est écrit, rien n'est révélé ; un Mitarbeiter : 42501) ;
//   ③ l'inverse rend le corps de 631000 (une réécriture ne laisse plus de trace) ; la trace et ses lignes restent.
//  MESURE absente (pas encore fusionnée) : la fonction n'existe pas, la migration ne crée que la table.
//  ERFUNDENE DATEN.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { q7Welt, versuch, als, U } from "./_q7.js";

const NEU = "20261213720100_q7d_fakt_stunden_verlauf.sql";
const INVERSE = `supabase/rollback/${NEU.replace(".sql", "_inverse.sql")}`;
const MESURE = fs.existsSync("supabase/migrations/20261213631000_zwilling_messung_fakt_stunden.sql");
const KEYS = ["zwilling:ein_zustand_1213", "zwilling:katalog_verteilung_1213", "zwilling:regler_1213", "fix:nur_hauptprofil_1213", "zwilling:messung_alles_1213"];
const FAKT = "ereignis:planaenderung:q7d";

let db;
const setzen = (wer, h) => als(db, wer, async () => (await db.query(`select public.zwilling_messung_stunden_setzen($1::jsonb) r`,
  [JSON.stringify([{ id: FAKT, h, schichten: 2 }])])).rows[0].r);
const spur = async () => (await db.query(`select fakt_id f, vorher::text vo, nachher::text na, von::text v, am is not null hat_am
  from public.zwilling_fakt_stunden_verlauf order by nr`)).rows;

beforeAll(async () => {
  db = await q7Welt();
  await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || $1::jsonb where key = 'read_from'`,
    [JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, "an"])))]);
  if (MESURE) {
    await db.query(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, inhaber, erste_am, letzte_am)
      values ($1, 'ereignis', 'planaenderung', 'planaenderung', 'projekt', 'q7d', 'Planänderung · KW 50', current_date + 1, '{unterkunft}', now(), now())`, [FAKT]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q7d ① la trace", () => {
  it("RLS, aucune policy, aucun droit direct pour anon ni authenticated ; classée betrieb", async () => {
    const t = (await db.query(`select c.relrowsecurity rls, (select count(*)::int from pg_policies where tablename = 'zwilling_fakt_stunden_verlauf') pol,
        has_table_privilege('authenticated', c.oid, 'select') a_sel, has_table_privilege('authenticated', c.oid, 'insert') a_ins,
        has_table_privilege('anon', c.oid, 'select') n_sel,
        (select klasse from public.tabellen_klassen where tabelle = 'zwilling_fakt_stunden_verlauf') klasse
      from pg_class c where c.oid = 'public.zwilling_fakt_stunden_verlauf'::regclass`)).rows[0];
    expect(t).toEqual({ rls: true, pol: 0, a_sel: false, a_ins: false, n_sel: false, klasse: "betrieb" });
    expect((await versuch(db, "chefin", "select count(*) from public.zwilling_fakt_stunden_verlauf")).code).toBe("42501");
  });
  it("MESURE absente : la fonction n'existe pas (rien n'est créé à sa place) ; présente : search_path vide, mêmes droits", async () => {
    const r = (await db.query(`select p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
      from pg_proc p where p.oid = to_regprocedure('public.zwilling_messung_stunden_setzen(jsonb)')`)).rows[0];
    if (!MESURE) { expect(r).toBeUndefined(); return; }
    expect(r).toEqual({ c: ['search_path=""'], a: true, n: false });
  });
});

describe("Q7d ② chaque réécriture laisse sa trace", () => {
  it("première mesure : pas de ligne ; réécriture : fait, avant, après, qui, quand ; mesure identique : rien", async () => {
    if (!MESURE) { expect(await spur()).toEqual([]); return; }
    expect(await setzen("unterkunft", 12)).toEqual({ gespeichert: 1 });
    expect(await spur()).toEqual([]);
    expect(await setzen("unterkunft", 12)).toEqual({ gespeichert: 1 });
    expect(await spur()).toEqual([]);                          // même valeur : aucune trace
    expect(await setzen("unterkunft", 3.04)).toEqual({ gespeichert: 1 });
    expect(await spur()).toEqual([{ f: FAKT, vo: "12.0", na: "3.0", v: U.unterkunft, hat_am: true }]);
    expect((await db.query(`select h::text h, von::text v from public.zwilling_fakt_stunden where fakt_id = $1`, [FAKT])).rows[0]).toEqual({ h: "3.0", v: U.unterkunft });
  });

  it("l'accès reste celui de MESURE : un autre profil n'écrit rien et ne voit rien ; un Mitarbeiter : 42501", async () => {
    if (!MESURE) return void expect(MESURE).toBe(false);
    const n = (await spur()).length;
    expect(await setzen("fuhrpark", 99)).toEqual({ gespeichert: 0 });   // fait invisible : ignoré, sans erreur qui le révélerait
    expect((await versuch(db, "ma1", `select public.zwilling_messung_stunden_setzen('[{"id": "${FAKT}", "h": 1}]'::jsonb)`)).code).toBe("42501");
    expect((await spur()).length).toBe(n);
    expect((await db.query(`select h::text h from public.zwilling_fakt_stunden where fakt_id = $1`, [FAKT])).rows[0].h).toBe("3.0");
  });
});

describe("Q7d ③ l'inverse", () => {
  it("rend le corps de 631000 (plus de trace) ; la trace et ses lignes restent ; puis la migration réappliquée", async () => {
    const sql = fs.readFileSync(INVERSE, "utf8");
    expect(sql).not.toMatch(/\b(delete\s+from|truncate|drop\s+(table|schema|function))\b/i);
    const vorher = await spur();
    await db.exec(sql);
    try {
      if (MESURE) {
        expect(await setzen("unterkunft", 7)).toEqual({ gespeichert: 1 });
        expect(await spur()).toEqual(vorher);                  // le corps d'hier : aucune trace
      }
      expect(to_regclassOk(await db.query(`select to_regclass('public.zwilling_fakt_stunden_verlauf') t`))).toBe(true);
    } finally {
      await db.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${NEU}`, "utf8")));
    }
    if (MESURE) {
      await setzen("unterkunft", 8);
      expect((await spur()).at(-1)).toMatchObject({ vo: "7.0", na: "8.0", v: U.unterkunft });
    }
  });
});

function to_regclassOk(res) { return res.rows[0].t != null; }
