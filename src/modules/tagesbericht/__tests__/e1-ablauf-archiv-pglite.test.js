// ============================================================
//  AUDIT E1 (28.11.2026) — 20261128140000_tagesbericht_ablauf_archiv : ARCHIVER UN MODÈLE N'ARRÊTE PAS SES CHAÎNES,
//  ET UN MODÈLE SE PEUT TOUJOURS ARCHIVER. Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//  AVANT (les corps de 20261125270000, rejoués par l'inverse) puis APRÈS (la migration rejouée) :
//   ① une chaîne lancée dont la fonction n'est plus dans aucun modèle actif (la GF a archivé les modèles) :
//      avant → 42501 « diese Funktion gehört zu keinem Ablauf » (Leitung ET porteur Büro) ; après → le porteur ;
//      refus gardés · dossier interrompu, fonction hors de tout modèle et de tout dossier → 42501 ; bureau : autre
//      fonction que celle de l'étape n + 1 → 42501 ;
//   ② un modèle dont une fonction a été archivée : avant → archiver refusé (22023) ; après → archivé ;
//      refus gardés · « Wieder aktiv », créer ou modifier avec la fonction archivée → 22023 ;
//   ③ droits : EXECUTE inchangés (authenticated, service_role ; jamais anon) ; rejouable.
//  Les 48 modèles du staging (fixtures/e1-ablaufvorlagen-staging.json). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261128140000_tagesbericht_ablauf_archiv.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261128140000_tagesbericht_ablauf_archiv_inverse.sql"), "utf8");
const FIX = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"), "utf8"));
const HEUTE = "2026-12-02";
const KID = "funktion_folge:ust_bwa:audit_test_28_11";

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
const empf = (k, f) => als(k, "select public.tagesbericht_ablauf_empfaenger($1, $2::date) r", [f, HEUTE]);
const schreiben = (m) => als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [JSON.stringify(m)]);
const modell = async (id) => (await q("select id, name, version, schritte from public.tagesbericht_ablaeufe where id = $1", [id]))[0];
const dossier = (abgebrochen = null) => ({ id: KID, kette: "funktion_folge", basis: null, abgebrochen,
  kontext: { anlass: "AUDIT-TEST 28.11", folge: { modell: { id: "ust_bwa", name: "x", version: 1 },
    schritte: FIX.modelle.find((m) => m.id === "ust_bwa").schritte.map((s) => ({ ...s, funktion_name: s.funktion_id })) } },
  schritte: [1, 2, 3, 4].map((n) => ({ code: `folge_${n}`, stand: n === 1 ? "erledigt" : "offen" })) });
const legen = (d) => q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1)
  on conflict (key) do update set value = excluded.value, version = coalesce(public.app_state.version, 0) + 1`, [JSON.stringify([d])]);

async function zustand() {
  // ust_bwa : Tank & LN > Bilanz > Buchhaltung > Steuer — « steuer » est aussi dans 6 autres modèles : on les archive tous
  await q("update public.tagesbericht_ablaeufe set archiviert_am = null");
  await q("update public.tagesbericht_funktionen set archiviert_am = null");
  await legen(dossier());
  await q("update public.tagesbericht_ablaeufe set archiviert_am = now() where schritte @> '[{\"funktion_id\":\"steuer\"}]'");
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:modul":"an","tagesbericht:ablauf":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  for (const f of FIX.funktionen) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3)", [f.id, f.name, f.position]);
  for (const m of FIX.modelle) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3)", [m.id, m.name, JSON.stringify(m.schritte)]);
  // porteurs : Tank & LN → lnb (Büro), Steuer → statistiker (Büro), Bilanz → fahrgemeinschaft
  for (const [k, f] of [["lnb", "tank_ln"], ["statistiker", "steuer"], ["fahrgemeinschaft", "bilanz_eingang"], ["lohn", "buchhaltung"]])
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, $2, 'haupt', '2026-08-01')", [KONTEN[k].sub, f]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("E1 · 20261128140000 — archiver un modèle", () => {
  it("AVANT (corps de 20261125270000) : la chaîne lancée est bloquée ; le modèle à fonction archivée ne s'archive pas", async () => {
    await db.exec(INV);
    await zustand();
    expect(await empf("chefin", "steuer")).toMatch(/^42501 .*keinem Ablauf/);
    await q("update public.tagesbericht_ablaeufe set archiviert_am = null");
    await q("update public.tagesbericht_funktionen set archiviert_am = now() where id = 'steuer'");
    const m = await modell("ust_bwa");
    expect(await schreiben({ ...m, archiviert: true })).toMatch(/^22023 .*Schritt 4 — Funktion unbekannt oder archiviert/);
  });

  it("① APRÈS : la chaîne lancée trouve son porteur (Leitung, et le porteur Büro de l'étape d'avant) ; refus gardés", async () => {
    await db.exec(MIG);
    await zustand();
    expect(await empf("chefin", "steuer")).toMatchObject({ funktion_id: "steuer", besetzt: true, empfaenger: [KONTEN.statistiker.sub] });
    // le bureau qui porte l'étape 3 (Buchhaltung) ce jour lit la fonction de l'étape 4 (Steuer)
    expect(await empf("lohn", "steuer")).toMatchObject({ besetzt: true });
    // refus gardés : la porte R3 du bureau (autre fonction), dossier interrompu, fonction hors de tout
    expect(await empf("statistiker", "tank_ln")).toMatch(/^42501 /);
    await legen(dossier({ grund: "x" }));
    expect(await empf("chefin", "steuer")).toMatch(/^42501 .*keinem Ablauf/);
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ('ohne_ablauf', 'Ohne Ablauf', 99) on conflict do nothing");
    await legen(dossier());
    expect(await empf("chefin", "ohne_ablauf")).toMatch(/^42501 .*keinem Ablauf/);
  });

  it("② APRÈS : un modèle à fonction archivée s'archive ; « Wieder aktiv », créer, modifier restent refusés", async () => {
    await q("update public.tagesbericht_ablaeufe set archiviert_am = null");
    await q("update public.tagesbericht_funktionen set archiviert_am = now() where id = 'steuer'");
    const m = await modell("ust_bwa");
    const r = await schreiben({ ...m, archiviert: true });
    expect(r).toMatchObject({ id: "ust_bwa", archiviert: true, version: m.version + 1 });
    expect(await schreiben({ ...m, version: r.version, archiviert: false })).toMatch(/^22023 .*Funktion unbekannt oder archiviert/);
    expect(await schreiben({ id: "neu_mit_steuer", name: "Neu", version: null, archiviert: false,
      schritte: [{ nr: 1, funktion_id: "steuer", titel: "x", frist_werktage: 1 }] })).toMatch(/^22023 /);
    const n = await modell("eingangsrechnung");
    expect(await schreiben({ ...n, name: "Eingangsrechnung neu", archiviert: false })).toMatch(/^22023 .*Funktion unbekannt oder archiviert/);
    expect(await schreiben({ id: "x_unbekannt", name: "X", version: null, archiviert: true,
      schritte: [{ nr: 1, funktion_id: "gibt_es_nicht", titel: "x", frist_werktage: 1 }] })).toMatch(/^22023 /);
    await q("update public.tagesbericht_funktionen set archiviert_am = null");
  });

  it("③ droits inchangés ; rejouable ; aucun DELETE ni droit neuf dans le texte", async () => {
    await db.exec(MIG);
    for (const sig of ["tagesbericht_ablauf_empfaenger(text,date)", "tagesbericht_ablauf_schreiben(jsonb)"]) {
      const r = (await q(`select has_function_privilege('authenticated', 'public.${sig}', 'execute') a,
        has_function_privilege('anon', 'public.${sig}', 'execute') n, has_function_privilege('service_role', 'public.${sig}', 'execute') s,
        (select prosecdef from pg_proc where oid = 'public.${sig}'::regprocedure) d,
        (select proconfig from pg_proc where oid = 'public.${sig}'::regprocedure) c`))[0];
      expect(r, sig).toMatchObject({ a: true, n: false, s: true, d: true, c: ["search_path=\"\""] });
    }
    expect(MIG).not.toMatch(/\bdelete\s+from\b/i);
    expect(MIG.replace(/^--.*$/gm, "")).not.toMatch(/40001/);
  });
});
