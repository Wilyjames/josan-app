// ============================================================
//  M3-P3 (07.12) — LOT 3 « PROFIL-VERTEILUNG v2 » : 20261207120700 (clé netz:profil_verteilung_1207). PGlite.
//  DONNÉES : les 53 modèles réels (251 étapes : fixtures/verteilung-vorschlag-1204.json, titres de l'export prod du 28.11 —
//  ablaeufe-prod-20261128-schutz.json — quand ils diffèrent), la carte read_from prod (carte-prod-20261205-0810.json), les
//  comptes de banc (_welt.js) — aucune personne réelle, aucune donnée de paie.
//   ① la proposition du serveur = src/modules/tagesbericht/profilVerteilungV2.json ; objets, droits, 0 DELETE, numéro
//   ② clé AUS : aucun corps existant ne change (md5 de tous les prosrc, avec = sans migration) ; 55000 d'abord ; rien écrit ;
//      la migration ne touche aucun modèle
//   ③ clé AN : seule la Leitung (42501 sinon) ; lecture : compteurs, avant → après, liste « nicht anwendbar »
//   ④ Übernehmen : chaque étape reçoit ce que dit la proposition ; niveaux catalogue × 4 actions inchangés (Lohn, Geld ≤ 1)
//   ⑤ idempotence : deux clics = une seule version ; ⑥ Zurücknehmen : les modèles à l'octet
//   ⑦ l'état après la Verteilung T16 (titres et fonctions déplacés) est reconnu ; ⑧ état périmé, étape « belegt », Lohn
//   ⑨ inverse
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:profil_verteilung_1207";
const CLE1 = "netz:profil_empfang_1206";
const CLE2 = "netz:profil_teile_1206";
const MIGRATION = "20261207120700_netz_profil_verteilung.sql";
const V3_MIGRATIONEN = ["20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql"];   // M3-V3 (08.12) : la v3 redéfinit la liste et le juge, posée après — hors du monde de la v2 (hier : sans « ohne ») ; ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const VORSCHLAG = JSON.parse(lies("src/modules/tagesbericht/profilVerteilungV2.json"));
const FX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/verteilung-vorschlag-1204.json"));
const P28 = Object.fromEntries(JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe.map((a) => [a.id, a]));
const KARTE = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/carte-prod-20261205-0810.json"));
const HEUTE = "2026-12-07";
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const sub = (k) => KONTEN[k].sub;
const zeigen = (z) => { console.log(z); if (process.env.P3_MD5) fs.appendFileSync(process.env.P3_MD5, `${z}\n`); };
const md5 = (x) => crypto.createHash("md5").update(typeof x === "string" ? x : J(x)).digest("hex");

/** Les modèles réels : 53 Abläufe, 251 étapes ; le titre de l'export prod du 28.11 quand il diffère de l'analyse. */
const MODELLE = Object.entries(FX.modelle).map(([id, st]) => ({ id, name: (P28[id] && P28[id].name) || VORSCHLAG.ablaeufe.find((a) => a.id === id).name,
  schritte: st.map((s) => { const p = P28[id] && P28[id].schritte[s.nr - 1];
    return { nr: s.nr, funktion_id: s.funktion_id, titel: p && p.funktion_id === s.funktion_id ? p.titel : s.titel, frist_werktage: s.frist_werktage }; }) }));
const ELEMENTE = MODELLE.flatMap((a) => [{ a: a.id, n: null }, ...a.schritte.map((s) => ({ a: a.id, n: s.nr }))]);
const FUNKTIONEN = [...new Set([...MODELLE.flatMap((a) => a.schritte.map((s) => s.funktion_id)), ...FX.liste.schritte.map((s) => s.nach)])];

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const eins = async (sql, p) => (await q(sql, p))[0];
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const roh = async (sql, p) => { try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, eins, als, roh, schalter, ohne };
};

async function seed(db) {
  const { q, schalter, ohne } = helfer(db);
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter(KARTE);
  for (const k of [CLE, CLE1, CLE2]) await ohne(k);
  for (const [i, f] of FUNKTIONEN.entries()) {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3) on conflict do nothing", [f, f, i + 1]);
  }
  for (const a of MODELLE) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, J(a.schritte)]);
  }
}

const MODELLE_MD5 = "select md5(string_agg(id || '|' || name || '|' || schritte::text || '|' || (archiviert_am is null)::text, '#' order by id)) r from public.tagesbericht_ablaeufe";
const LESEN = "select public.netz_profil_verteilung_lesen() r";
const UEB = "select public.netz_profil_verteilung_uebernehmen($1) r";
const ZUR = "select public.netz_profil_verteilung_zurueck($1) r";
const stufen = async (H) => (await H.eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 'k', k.k, 'r', public.netz_motor_stufe(k.k, e.a, e.n, null, false))
    order by e.o, k.o), '[]'::jsonb) r from jsonb_to_recordset($1::jsonb) e(a text, n int, o int)
    cross join unnest($2::text[]) with ordinality k(k, o)`, [J(ELEMENTE.map((x, i) => ({ ...x, o: i }))), AKT])).r;
const schutz = async (H) => (await H.eins(`select coalesce(jsonb_agg(public.netz_motor_schutz(e.a, e.n, null) order by e.o), '[]'::jsonb) r
    from jsonb_to_recordset($1::jsonb) e(a text, n int, o int)`, [J(ELEMENTE.map((x, i) => ({ ...x, o: i })))])).r;
/** Toutes les fonctions du schéma public (sauf celles du lot) : signature, corps, droits. */
// P1 (24.12) : 20261223661000 greffe sa garde dans netz_profil_verteilung_uebernehmen ; sans MIGRATION elle ne se pose pas — dehors dans les deux mondes
const RECHTE = "20261223661000_planspiel_rechte_1223.sql";
const KOERPER = `select md5(string_agg(p.oid::regprocedure::text || '|' || p.prosrc || '|' || coalesce(p.proacl::text, '') || '|' || p.prosecdef::text,
    '#' order by p.oid::regprocedure::text)) r from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname not like 'netz_profil_verteilung%'`;

let W; let B; let H; let HB;
beforeAll(async () => {
  [W, B] = await Promise.all([weltAufbauen({ ohne: [RECHTE, ...V3_MIGRATIONEN] }), weltAufbauen({ ohne: [MIGRATION, RECHTE, ...V3_MIGRATIONEN] })]);
  await seed(W); await seed(B);
  H = helfer(W); HB = helfer(B);
}, 240_000);
afterAll(async () => { await W?.close(); await B?.close(); });

const alleAn = () => H.schalter({ [CLE]: "an", [CLE1]: "an", [CLE2]: "an" });
const alleAus = async () => { for (const k of [CLE, CLE1, CLE2]) await H.ohne(k); };

describe("① la proposition, les objets", () => {
  it("netz_profil_verteilung_liste() = profilVerteilungV2.json, à l'identique ; 53 Abläufe, 251 étapes couvertes", async () => {
    expect(await H.roh("select public.netz_profil_verteilung_liste() r")).toEqual(VORSCHLAG);
    const i = MIG.indexOf("$liste$") + 7;
    expect(JSON.parse(MIG.slice(i, MIG.indexOf("$liste$", i)))).toEqual(VORSCHLAG);
    expect(VORSCHLAG.ablaeufe.length).toBe(53);
    const gedeckt = new Set([...VORSCHLAG.ablaeufe.flatMap((a) => a.schritte.map((s) => `${a.id}#${s.nr}`)),
      ...VORSCHLAG.nicht_anwendbar.filter((x) => x.id.startsWith("schritt:")).map((x) => `${x.ablauf_id}#${x.nr}`)]);
    expect(gedeckt.size).toBe(251);
    for (const a of MODELLE) for (const s of a.schritte) expect(gedeckt.has(`${a.id}#${s.nr}`), `${a.id}#${s.nr}`).toBe(true);
  });
  it("profils : la liste fermée du lot 1, jamais chefin ; une étape porte profil OU teile ; 2 à 4 parties distinctes", async () => {
    const liste = await H.roh("select to_jsonb(public.netz_profil_liste()) r");
    expect(liste).not.toContain("chefin");
    for (const a of VORSCHLAG.ablaeufe) {
      for (const s of a.schritte) {
        expect(("profil" in s) !== ("teile" in s), `${a.id}#${s.nr}`).toBe(true);
        if (s.profil) expect(liste).toContain(s.profil);
        if (s.teile) {
          expect(s.teile.length).toBeGreaterThanOrEqual(2); expect(s.teile.length).toBeLessThanOrEqual(4);
          expect(new Set(s.teile.map((t) => t.profil)).size).toBe(s.teile.length);
          for (const t of s.teile) { expect(liste).toContain(t.profil); expect(Object.keys(t).sort()).toEqual(["frist_werktage", "profil", "titel"]); }
        }
      }
      for (const n of a.neu || []) expect(liste).toContain(n.profil);
    }
    expect(Object.values(VORSCHLAG.codes)).not.toContain("chefin");
  });
  it("droits : seules lesen / uebernehmen / zurueck pour authenticated ; table fermée ; 0 DELETE ; numéro ; aucun modèle écrit par la migration", async () => {
    for (const r of await H.q("select p.oid::regprocedure::text f, p.proname n from pg_proc p where p.proname like 'netz_profil_verteilung%'")) {
      const darf = ["netz_profil_verteilung_lesen", "netz_profil_verteilung_uebernehmen", "netz_profil_verteilung_zurueck"].includes(r.n);
      expect(await H.roh(`select has_function_privilege('authenticated', '${r.f}', 'execute') r`), r.f).toBe(darf);
      expect(await H.roh(`select has_function_privilege('anon', '${r.f}', 'execute') r`), r.f).toBe(false);
    }
    for (const p of ["select", "insert", "update", "delete"]) {
      expect(await H.roh(`select has_table_privilege('authenticated', 'public.netz_profil_verteilung_versionen', '${p}') r`)).toBe(false);
    }
    const code = MIG.replace(/--[^\n]*/g, "").replace(/\$liste\$[\s\S]*?\$liste\$/, "");
    expect(code).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(code).not.toMatch(/(update|insert into)\s+public\.tagesbericht_ablaeufe/i);
    expect(code).not.toMatch(/lohn_(abrechnung|daten|monat)|stundenzettel|brutto|netto/i);
    expect(Number(MIGRATION.slice(10, 12)) % 15).toBeGreaterThanOrEqual(2);
    expect(Number(MIGRATION.slice(10, 12)) % 15).toBeLessThanOrEqual(9);
    expect(MIGRATION > "20261207070500_netz_profil_teile.sql").toBe(true);
  });
});

describe("② clé AUS = l'arbre d'avant à l'octet", () => {
  it("tous les corps existants identiques (md5), modèles identiques, la migration rejouée ne touche aucun modèle", async () => {
    const k = (await H.eins(KOERPER)).r; const kb = (await HB.eins(KOERPER)).r;
    expect(k).toBe(kb);
    const m = (await H.eins(MODELLE_MD5)).r;
    expect(m).toBe((await HB.eins(MODELLE_MD5)).r);
    await W.exec(MIG);   // rejouée sur un monde peuplé : idempotente, aucun modèle ne bouge
    expect((await H.eins(MODELLE_MD5)).r).toBe(m);
    zeigen(`[P3] md5 serveur AUS — corps publics (avec = sans migration) ${k} = ${kb} ; modèles ${m}`);
  });
  it("55000 d'abord pour les trois RPC (Leitung comme Büro), rien n'est écrit", async () => {
    await H.schalter({ [CLE1]: "an", [CLE2]: "an" });
    for (const kto of ["chefin", "verwaltung", "teamleiter"]) {
      expect(await H.als(kto, LESEN)).toMatch(/^55000 /);
      expect(await H.als(kto, UEB, ["x"])).toMatch(/^55000 /);
      expect(await H.als(kto, ZUR, [1])).toMatch(/^55000 /);
    }
    for (const v of ["aus", "AN", "true"]) {
      await H.schalter({ [CLE]: v });
      expect(await H.als("chefin", LESEN)).toMatch(/^55000 /);
    }
    await alleAus();
    expect((await H.eins("select count(*)::int n from public.netz_profil_verteilung_versionen")).n).toBe(0);
  });
});

let lesung; let vorher; let stufenVorher; let schutzVorher;
describe("③ clé AN : la Leitung lit la proposition", () => {
  it("Büro, Mitarbeiter, sans profil : 42501 ; rien écrit", async () => {
    await alleAn();
    for (const kto of ["verwaltung", "einsatzleiter", "teamleiter", "lohn", "ma", "ohne"]) {
      expect(await H.als(kto, LESEN), kto).toMatch(/^42501 /);
      expect(await H.als(kto, UEB, ["x"]), kto).toMatch(/^42501 /);
      expect(await H.als(kto, ZUR, [1]), kto).toMatch(/^42501 /);
    }
  });
  it("lecture : compteurs, avant → après, nicht anwendbar ; aucun id interne", async () => {
    lesung = await H.als("chefin", LESEN);
    expect(lesung.an).toBe(true);
    const el = lesung.elemente;
    expect(el.length).toBe(VORSCHLAG.ablaeufe.reduce((n, a) => n + a.schritte.length + (a.neu || []).length, 0));
    expect(J(el)).not.toMatch(/"_/);
    const nicht = el.filter((e) => e.zustand !== "anwendbar");
    zeigen(`[P3] lecture : ${el.length} éléments ; zaehler ${J(lesung.zaehler)} ; non applicables vivants ${J(nicht.map((e) => `${e.id}:${e.grund}`))}`);
    expect(nicht).toEqual([]);
    expect(lesung.zaehler).toMatchObject({ ablaeufe: 53, profil: 213, teile: 29, neu: 1, anwendbar: 243, schon: 0, gesperrt: 0, nicht_anwendbar: 9 });
    expect(lesung.nicht_anwendbar.map((x) => x.id)).toEqual(VORSCHLAG.nicht_anwendbar.map((x) => x.id));
    for (const e of el) expect(e.vorher, e.id).toEqual(e.art === "neu" ? null : {});
    expect(lesung.versionen).toEqual([]);
  });
});

describe("④ Übernehmen : chaque étape reçoit ce que dit la proposition", () => {
  it("un geste ; les modèles portent profil / teile ; l'étape neuve ; niveaux inchangés, Lohn et Geld ≤ 1", async () => {
    vorher = (await H.eins(MODELLE_MD5)).r;
    stufenVorher = await stufen(H); schutzVorher = await schutz(H);
    const r = await H.als("chefin", UEB, [lesung.stand]);
    expect(r).toEqual({ version: 1, angewendet: 243, ablaeufe: 53 });
    const live = Object.fromEntries((await H.q("select id, schritte from public.tagesbericht_ablaeufe")).map((x) => [x.id, x.schritte]));
    for (const a of VORSCHLAG.ablaeufe) {
      for (const s of a.schritte) {
        const l = live[a.id].find((x) => x.nr === s.nr);
        if (s.profil) { expect(l.profil, `${a.id}#${s.nr}`).toBe(s.profil); expect(l.teile).toBeUndefined(); }
        else { expect(l.teile, `${a.id}#${s.nr}`).toEqual(s.teile); expect(l.profil).toBeUndefined(); }
        const m = MODELLE.find((x) => x.id === a.id).schritte[s.nr - 1];
        expect({ ...l, profil: undefined, teile: undefined }).toEqual({ ...m, profil: undefined, teile: undefined });
      }
    }
    for (const n of VORSCHLAG.nicht_anwendbar.filter((x) => x.id.startsWith("schritt:"))) {
      const l = live[n.ablauf_id].find((x) => x.nr === n.nr);
      expect(l.profil, n.id).toBeUndefined(); expect(l.teile, n.id).toBeUndefined();
    }
    expect(live.neueinstellung.length).toBe(6);
    expect(live.neueinstellung[5]).toEqual({ nr: 6, funktion_id: "buchhaltung", titel: "Konto in der App einrichten", frist_werktage: 2, profil: "master" });
    const st = await stufen(H); const sc = await schutz(H);
    expect(st).toEqual(stufenVorher); expect(sc).toEqual(schutzVorher);
    const geld = ELEMENTE.flatMap((e, i) => AKT.map((k, j) => ({ e, k, s: st[i * 4 + j] }))).filter((x) => x.s.r && ["paie", "geld"].includes(x.s.r.schutz));
    expect(geld.length).toBeGreaterThan(0);
    for (const x of geld) expect(x.s.r.stufe, J(x)).toBeLessThanOrEqual(1);
    const neu = await H.roh("select jsonb_build_object('k', public.netz_motor_schutz('neueinstellung', 6, null), 's', public.netz_motor_stufe('starten', 'neueinstellung', 6, null, false)) r");
    expect(neu.s.stufe ?? 0).toBeLessThanOrEqual(1);
    zeigen(`[P3] niveaux catalogue × 4 actions avant = ${md5(stufenVorher)} après = ${md5(st)} ; schutz ${md5(schutzVorher)} = ${md5(sc)} ; Lohn/Geld ${geld.length} gestes ≤ 1 ; neueinstellung#6 ${J(neu)}`);
    const v = await H.eins("select version, art, jsonb_array_length(elemente) n, geaendert_von::text von, stand from public.netz_profil_verteilung_versionen");
    expect(v).toEqual({ version: 1, art: "anwenden", n: 243, von: sub("chefin"), stand: lesung.stand });
  });
});

describe("⑤ idempotence ; ⑥ Zurücknehmen", () => {
  it("deuxième clic (même état lu, ou relu) : aucune version de plus", async () => {
    expect(await H.als("chefin", UEB, [lesung.stand])).toEqual({ version: 1, angewendet: 0, unveraendert: true });
    const l2 = await H.als("chefin", LESEN);
    expect(l2.zaehler).toMatchObject({ anwendbar: 0, schon: 243 });
    expect(await H.als("chefin", UEB, [l2.stand])).toEqual({ version: 1, angewendet: 0, unveraendert: true });
    expect((await H.eins("select count(*)::int n from public.netz_profil_verteilung_versionen")).n).toBe(1);
    expect(l2.versionen).toMatchObject([{ version: 1, art: "anwenden", anzahl: 243, ablaeufe: 53, von_ich: true, gilt: true, zuruecknehmbar: true }]);
  });
  it("Zurücknehmen : les modèles à l'octet ; une seule fois ; Büro refusé", async () => {
    expect(await H.als("verwaltung", ZUR, [1])).toMatch(/^42501 /);
    expect(await H.als("chefin", ZUR, [1])).toEqual({ version: 2, zurueck_auf: 1, zurueckgenommen: 243 });
    expect((await H.eins(MODELLE_MD5)).r).toBe(vorher);
    const roh = await H.q("select id, name, schritte from public.tagesbericht_ablaeufe order by id");
    expect(roh.map((x) => ({ id: x.id, name: x.name, schritte: x.schritte }))).toEqual([...MODELLE].sort((a, b) => (a.id < b.id ? -1 : 1)));
    expect(await H.als("chefin", ZUR, [1])).toMatch(/^22023 /);
    const l3 = await H.als("chefin", LESEN);
    expect(l3.zaehler).toMatchObject({ anwendbar: 243, schon: 0 });
    expect(l3.versionen.map((v) => [v.version, v.art, v.gilt, v.zuruecknehmbar])).toEqual([[2, "zurueck", false, false], [1, "anwenden", false, false]]);
    zeigen(`[P3] Zurücknehmen : modèles ${(await H.eins(MODELLE_MD5)).r} = avant ${vorher}`);
  });
});

describe("⑦ état après la Verteilung T16 ; ⑧ gardes", () => {
  it("les 18 étapes déplacées par T16 (fonction et titre neufs) sont reconnues, à la même place", async () => {
    await W.exec("begin");
    try {
      for (const s of FX.liste.schritte) {
        await H.q(`update public.tagesbericht_ablaeufe a set schritte = (select jsonb_agg(case when (x ->> 'nr')::int = $2
            then x || jsonb_build_object('funktion_id', $3::text, 'titel', $4::text) else x end order by (x ->> 'nr')::int)
          from jsonb_array_elements(a.schritte) x) where a.id = $1`, [s.ablauf_id, s.nr, s.nach, s.titel_neu]);
      }
      await H.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub("chefin"), role: "authenticated" })]);
      await W.exec("set local role authenticated");
      const l = (await H.q(LESEN))[0].r;
      expect(l.elemente.filter((e) => e.zustand !== "anwendbar")).toEqual([]);
      const r = (await H.q(UEB, [l.stand]))[0].r;
      expect(r.angewendet).toBe(243);
      await W.exec("reset role");
      const m = (await H.q("select schritte from public.tagesbericht_ablaeufe where id = 'material_verlust'"))[0].schritte;
      expect(m[4]).toMatchObject({ funktion_id: "lager_fuhrpark", profil: "material" });
    } finally { await W.exec("rollback"); }
    expect((await H.eins(MODELLE_MD5)).r).toBe(vorher);
  });
  it("état périmé → PT409 ; étape posée à la main → « belegt », jamais écrasée ; Lohn → gesperrt", async () => {
    const l = await H.als("chefin", LESEN);
    await W.exec("begin");
    try {
      // une étape posée à la main entre-temps (urlaub_antrag#2 → lohn, permis par la garde) : l'état lu est périmé
      await H.q(`update public.tagesbericht_ablaeufe set version = version + 1, schritte = jsonb_set(schritte, '{1,profil}', '"lohn"') where id = 'urlaub_antrag'`);
      await H.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub("chefin"), role: "authenticated" })]);
      await W.exec("set local role authenticated");
      await expect(H.q(UEB, [l.stand])).rejects.toMatchObject({ code: "PT409" });
    } finally { await W.exec("rollback"); }
    await W.exec("begin");
    try {
      await H.q(`update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{1,profil}', '"lohn"') where id = 'urlaub_antrag'`);
      // une étape Lohn qu'aucune proposition ne doit forcer : la garde du lot 2 la juge (ici : urlaub_antrag#4 rendue à « Verwaltung »)
      await H.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub("chefin"), role: "authenticated" })]);
      await W.exec("set local role authenticated");
      const l2 = (await H.q(LESEN))[0].r;
      expect(l2.elemente.find((e) => e.id === "schritt:urlaub_antrag#2")).toMatchObject({ zustand: "nicht_anwendbar", grund: "belegt", vorher: { profil: "lohn" }, nachher: { profil: "einsatzleiter" } });
      const r = (await H.q(UEB, [l2.stand]))[0].r;
      expect(r.angewendet).toBe(242);
      await W.exec("reset role");
      const u = (await H.q("select schritte from public.tagesbericht_ablaeufe where id = 'urlaub_antrag'"))[0].schritte;
      expect(u[1].profil).toBe("lohn");
      expect(u[0].teile.map((t) => t.profil)).toEqual(["verwaltung", "teamleiter"]);
    } finally { await W.exec("rollback"); }
    // la garde Lohn juge l'identité : un profil hors liste sur une étape Lohn serait « gesperrt » (simulé par une liste élargie)
    await W.exec("begin");
    try {
      await H.q(`create or replace function public.netz_profil_verteilung_liste() returns jsonb language sql immutable security definer set search_path = ''
        as $$ select jsonb_build_object('ablaeufe', jsonb_build_array(jsonb_build_object('id', 'austritt', 'name', 'x', 'schritte', jsonb_build_array(
          jsonb_build_object('nr', 7, 'titel', 't', 'kennung', jsonb_build_array(jsonb_build_object('funktion_id', 'verwaltung', 'titel', 'Austritt: Sozialversicherung abmelden und Personalakte archivieren')), 'profil', 'verwaltung'))))) $$`);
      await H.q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub("chefin"), role: "authenticated" })]);
      await W.exec("set local role authenticated");
      const l3 = (await H.q(LESEN))[0].r;
      expect(l3.elemente).toMatchObject([{ id: "schritt:austritt#7", zustand: "gesperrt", grund: "lohn" }]);
      expect((await H.q(UEB, [l3.stand]))[0].r).toMatchObject({ angewendet: 0, unveraendert: true });
    } finally { await W.exec("rollback"); }
    // lot 2 AUS : les étapes à parties ne sont pas applicables (teile_aus), le reste l'est
    await H.ohne(CLE2);
    const l4 = await H.als("chefin", LESEN);
    expect(l4.zaehler).toMatchObject({ anwendbar: 214, nicht_anwendbar: 9 + 29 });
    await H.schalter({ [CLE2]: "an" });
    expect((await H.eins(MODELLE_MD5)).r).toBe(vorher);
  });
});

describe("⑨ inverse", () => {
  it("refuse sous la clé AN et tant qu'une version vaut ; sinon les fonctions tombent, la table et son historique restent", async () => {
    const l = await H.als("chefin", LESEN);
    expect((await H.als("chefin", UEB, [l.stand])).version).toBe(3);
    await H.ohne(CLE);
    await W.exec("begin");
    try { await expect(W.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await W.exec("rollback"); }
    await H.schalter({ [CLE]: "an" });
    await W.exec("begin");
    try { await expect(W.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await W.exec("rollback"); }
    expect(await H.als("chefin", ZUR, [3])).toMatchObject({ zurueck_auf: 3 });
    expect((await H.eins(MODELLE_MD5)).r).toBe(vorher);
    await W.exec("begin");
    try { await expect(W.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await W.exec("rollback"); }
    await H.ohne(CLE);
    await W.exec("begin");
    try {
      await W.exec(INV);
      expect((await H.eins("select count(*)::int n from pg_proc where proname like 'netz_profil_verteilung%'")).n).toBe(0);
      expect((await H.eins("select count(*)::int n from public.netz_profil_verteilung_versionen")).n).toBe(4);
      expect((await H.eins(KOERPER)).r).toBe((await HB.eins(KOERPER)).r);
    } finally { await W.exec("rollback"); }
  });
});

describe("⑩ versions en pile (relecture RX-P3, B1)", () => {
  it("v1 parties AUS (214), v2 parties AN (29) ; reprise de v2 puis de v1 → modèles de départ ; l'inverse passe ensuite", async () => {
    const start = (await H.eins(MODELLE_MD5)).r;
    expect(start).toBe(vorher);
    await H.schalter({ [CLE]: "an", [CLE1]: "an" }); await H.ohne(CLE2);
    let l = await H.als("chefin", LESEN);
    expect(l.hinweise.map((h) => h.id)).toContain("hinweis:material_verlust_schutz");
    expect(l.zaehler).toMatchObject({ profil: 213, teile: 29, neu: 1, anwendbar: 214 });
    const v1 = await H.als("chefin", UEB, [l.stand]);
    expect(v1).toMatchObject({ angewendet: 214 });
    const nach1 = (await H.eins(MODELLE_MD5)).r;
    await H.schalter({ [CLE2]: "an" });
    l = await H.als("chefin", LESEN);
    expect(l.zaehler).toMatchObject({ anwendbar: 29, schon: 214 });
    expect(l.versionen.find((v) => v.version === v1.version)).toMatchObject({ gilt: true, zuruecknehmbar: true });
    const v2 = await H.als("chefin", UEB, [l.stand]);
    expect(v2).toMatchObject({ version: v1.version + 1, angewendet: 29 });
    l = await H.als("chefin", LESEN);
    expect(l.versionen.filter((v) => v.zuruecknehmbar).map((v) => v.version)).toEqual([v2.version]);
    expect(await H.als("chefin", ZUR, [v1.version])).toMatch(/^22023 .*letzte/);
    expect(await H.als("chefin", ZUR, [v2.version])).toMatchObject({ zurueck_auf: v2.version, zurueckgenommen: 29 });
    expect((await H.eins(MODELLE_MD5)).r).toBe(nach1);
    l = await H.als("chefin", LESEN);
    expect(l.versionen.filter((v) => v.zuruecknehmbar).map((v) => v.version)).toEqual([v1.version]);
    expect(await H.als("chefin", ZUR, [v1.version])).toMatchObject({ zurueck_auf: v1.version, zurueckgenommen: 214 });
    expect((await H.eins(MODELLE_MD5)).r).toBe(start);
    l = await H.als("chefin", LESEN);
    expect(l.versionen.filter((v) => v.zuruecknehmbar)).toEqual([]);
    await H.ohne(CLE);
    await W.exec("begin");
    try {
      await W.exec(INV);
      expect((await H.eins("select count(*)::int n from pg_proc where proname like 'netz_profil_verteilung%'")).n).toBe(0);
    } finally { await W.exec("rollback"); }
    zeigen(`[P3] B1 pile v${v1.version} (214) + v${v2.version} (29), reprises v${v2.version} puis v${v1.version} : modèles ${(await H.eins(MODELLE_MD5)).r} = départ ${start}`);
  });
  it("verrou avant le jugement : les lignes des Abläufe sont prises (for update) avant le juge, dans les deux gestes", () => {
    const corps = (n) => { const i = MIG.indexOf(`create or replace function public.${n}(`); return MIG.slice(i, MIG.indexOf("$$;", MIG.indexOf("as $$", i) + 5)); };
    const u = corps("netz_profil_verteilung_uebernehmen");
    expect(u.indexOf("for update;")).toBeGreaterThan(0);
    expect(u.indexOf("for update;")).toBeLessThan(u.indexOf("z := public.netz_profil_verteilung_zustand()"));
    expect(u).toMatch(/_av'\)::int is distinct from a\.version/);
    const z = corps("netz_profil_verteilung_zurueck");
    expect(z.indexOf("for update;")).toBeLessThan(z.indexOf("public.netz_profil_verteilung_abbild(v_ids) is distinct from v.nachher"));
  });
});
