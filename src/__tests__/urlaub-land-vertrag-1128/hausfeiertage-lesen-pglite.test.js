// ============================================================
//  URLAUB-FERIES (28.11.2026) — 20261128420000 : public.urlaub_hausfeiertage_lesen().
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
//   ① AUS (défaut) : 42501 pour tous ;
//   ② AN : qui accorde un congé (teamleiter, verwaltung, lohn, master, chefin) lit la SEULE liste des dates ;
//      einsatzleiter (n'accorde pas), Mitarbeiter, compte inactif, compte sans profil : 42501 ; anon : refusé ;
//   ③ jamais un taux, un montant, une autre clé ; liste absente → [] ;
//   ④ aucune écriture (lecture seule, STABLE).
//    env -u CHROME_PATH TZ=Europe/Berlin npx vitest run src/__tests__/urlaub-land-vertrag-1128/hausfeiertage-lesen-pglite.test.js
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, code } from "../m2-s-droits/_welt.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (an) => an
  ? q(`insert into public.app_config (key, value) values ('read_from', '{"lohn:urlaub_feiertage_einstellungen_1128":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : q("update public.app_config set value = value - 'lohn:urlaub_feiertage_einstellungen_1128' where key = 'read_from'");
const LS = { loehne: { "ma-1": { satz: 99.99 } }, funktionsZusaetze: { X: 7.77 }, vma: { satz: 14 },
  zuschlaege: { regeln: [{ id: "fz", proz: 125, typ: "feiertag" }], feiertage: ["2027-11-01", "2027-01-01", 42, { d: "2027-12-25" }] } };
const setzeLs = (v) => q(`insert into public.app_state (key, value) values ('state:lohnsaetze', $1)
  on conflict (key) do update set value = excluded.value`, [v == null ? null : JSON.stringify(v)]);
const lesen = (wer) => als(db, wer, async () => {
  try { return { ok: (await q("select public.urlaub_hausfeiertage_lesen() r"))[0].r }; } catch (e) { return { code: e.code }; }
});
const ENTSCHEIDER = ["teamleiter", "verwaltung", "lohn", "master", "chefin"];
const NEIN = ["einsatzleiter", "ma", "inaktiv", "ohne"];

beforeAll(async () => { db = await weltAufbauen(); await setzeLs(LS); }, 900000);

describe("① interrupteur AUS (défaut) : 42501 pour tous", () => {
  it("même pour qui accorde un congé", async () => {
    await schalter(false);
    for (const w of [...ENTSCHEIDER, ...NEIN]) expect(await lesen(w), w).toEqual({ code: "42501" });
  });
});

describe("② AN : qui accorde un congé lit la liste ; les autres non", () => {
  it("teamleiter, verwaltung, lohn, master, chefin : les dates seules, triées", async () => {
    await schalter(true);
    for (const w of ENTSCHEIDER) expect(await lesen(w), w).toEqual({ ok: ["2027-01-01", "2027-11-01"] });
  });
  it("einsatzleiter, Mitarbeiter, compte inactif, sans profil : 42501 ; anon : refusé (42501)", async () => {
    await schalter(true);
    for (const w of NEIN) expect(await lesen(w), w).toEqual({ code: "42501" });
    expect(await lesen("anon")).toEqual({ code: "42501" });
  });
});

describe("③ jamais rien d'autre que des dates", () => {
  it("ni taux, ni montant, ni autre clé", async () => {
    await schalter(true);
    const r = JSON.stringify((await lesen("teamleiter")).ok);
    for (const mot of ["99.99", "7.77", "14", "125", "loehne", "satz", "regeln", "vma", "fz"]) expect(r).not.toContain(mot);
  });
  it("liste absente, clé absente, valeur illisible : []", async () => {
    await schalter(true);
    await setzeLs({ loehne: { a: 1 } });
    expect(await lesen("verwaltung")).toEqual({ ok: [] });
    await q("delete from public.app_state where key = 'state:lohnsaetze'");
    expect(await lesen("verwaltung")).toEqual({ ok: [] });
    await q("insert into public.app_state (key, value) values ('state:lohnsaetze', '\"x\"')");
    expect(await lesen("verwaltung")).toEqual({ ok: [] });
    await setzeLs(LS);
  });
});

describe("④ lecture seule ; droits d'exécution", () => {
  it("STABLE, SECURITY DEFINER, EXECUTE à authenticated seulement", async () => {
    const f = (await q(`select p.provolatile v, p.prosecdef d,
        has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
      from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = 'urlaub_hausfeiertage_lesen'`))[0];
    expect(f).toEqual({ v: "s", d: true, a: true, n: false });
  });
  it("le rejeu ne change rien", async () => {
    const __fsMod = await import("node:fs");
    expect(await code(db.exec(__anwenden(() => __fsMod.readFileSync("supabase/migrations/20261128420000_urlaub_hausfeiertage_lesen.sql", "utf8"))))).toBe("ok");
  });
});
