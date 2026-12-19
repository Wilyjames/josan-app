// ============================================================
//  M3-V3 (08.12) — « PROFIL-VERTEILUNG v3 » : 20261208000500 (garde Lohn, 3 entrées) + 20261208000700 (proposition v3, clé
//  netz:profil_verteilung_1207 réutilisée). PGlite.
//  DONNÉES : les 53 modèles réels du banc du lot 3 (fixtures/verteilung-vorschlag-1204.json + titres prod du 28.11), sur
//  lesquels la v2 est d'abord appliquée (version 1, comme en prod), PUIS les deux migrations sont posées ; et la copie prod lue
//  après la version 1 (fixtures/ablaeufe-prod-20261207-nach-v1.json). Comptes de banc (_welt.js) — aucune personne réelle,
//  aucune donnée de paie.
//   ① la proposition du serveur = profilVerteilungV3.json ; « von » = l'état que v2 a posé ; objets, droits, 0 DELETE, numéros
//   ② clé AUS : 55000 d'abord ; hors des trois corps redéfinis, tous les corps = la base ; le juge sur la liste v2 = le juge du
//      lot 3 ; la garde Lohn = celle du lot 2 + 3 entrées ; les migrations ne touchent aucun modèle
//   ③ clé AN : Leitung seule ; lecture (19 anwendbar, 1 gesperrt) ; ④ gardes : PT409, « anders », Lohn, parties AUS, copie prod
//   ⑤ Übernehmen v3 après v1 ; idempotence ; ⑥ inverses refusées ; ⑦ Zurücknehmen v3 → état v1 à l'octet, puis v1 → départ ;
//      les inverses rendent les corps de la base
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:profil_verteilung_1207";
const CLE1 = "netz:profil_empfang_1206";
const CLE2 = "netz:profil_teile_1206";
const MIG_L = "20261208000500_netz_teile_lohn_darf_audit.sql";
const MIG_3 = "20261208000700_netz_profil_verteilung_v3.sql";
const P3 = "20261207120700_netz_profil_verteilung.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const SQL_L = lies(`supabase/migrations/${MIG_L}`);
const SQL_3 = lies(`supabase/migrations/${MIG_3}`);
const INV_L = lies(`supabase/rollback/${MIG_L.replace(".sql", "_inverse.sql")}`);
const INV_3 = lies(`supabase/rollback/${MIG_3.replace(".sql", "_inverse.sql")}`);
const SQL_P3 = lies(`supabase/migrations/${P3}`);
const V3 = JSON.parse(lies("src/modules/tagesbericht/profilVerteilungV3.json"));
const V2 = JSON.parse(lies("src/modules/tagesbericht/profilVerteilungV2.json"));
const FX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/verteilung-vorschlag-1204.json"));
const PROD = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json")).ablaeufe;
const P28 = Object.fromEntries(JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe.map((a) => [a.id, a]));
const KARTE = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/carte-prod-20261205-0810.json"));
const HEUTE = "2026-12-08";
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const sub = (k) => KONTEN[k].sub;
const zeigen = (z) => { console.log(z); if (process.env.V3_MD5) fs.appendFileSync(process.env.V3_MD5, `${z}\n`); };

const MODELLE = Object.entries(FX.modelle).map(([id, st]) => ({ id, name: (P28[id] && P28[id].name) || V2.ablaeufe.find((a) => a.id === id).name,
  schritte: st.map((s) => { const p = P28[id] && P28[id].schritte[s.nr - 1];
    return { nr: s.nr, funktion_id: s.funktion_id, titel: p && p.funktion_id === s.funktion_id ? p.titel : s.titel, frist_werktage: s.frist_werktage }; }) }));
const ELEMENTE = MODELLE.flatMap((a) => [{ a: a.id, n: null }, ...a.schritte.map((s) => ({ a: a.id, n: s.nr }))]);
const FUNKTIONEN = [...new Set([...MODELLE.flatMap((a) => a.schritte.map((s) => s.funktion_id)), ...FX.liste.schritte.map((s) => s.nach)])];
const V3_EL = V3.ablaeufe.flatMap((a) => a.schritte.map((s) => ({ ...s, ablauf_id: a.id, id: `v3:schritt:${a.id}#${s.nr}` })));
const ziel = (s) => (s.teile ? { teile: s.teile } : { profil: s.profil });
const corps = (sql, n) => { const i = sql.indexOf(`create or replace function public.${n}(`); return sql.slice(i, sql.indexOf("$$;", sql.indexOf("as $$", i) + 5) + 3); };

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
  /** dans une transaction déjà ouverte (rollback par l'appelant) */
  const alsIn = async (k, sql, p) => {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;   // une erreur : la transaction est perdue, le rollback de l'appelant rend le rôle
    await db.exec("reset role");
    return r;
  };
  const roh = async (sql, p) => { try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, eins, als, alsIn, roh, schalter, ohne };
};

const MODELLE_MD5 = "select md5(string_agg(id || '|' || name || '|' || schritte::text || '|' || (archiviert_am is null)::text, '#' order by id)) r from public.tagesbericht_ablaeufe";
const LESEN = "select public.netz_profil_verteilung_lesen() r";
const UEB = "select public.netz_profil_verteilung_uebernehmen($1) r";
const ZUR = "select public.netz_profil_verteilung_zurueck($1) r";
const ROH = "select id, name, schritte from public.tagesbericht_ablaeufe order by id";
const REDEF = ["netz_profil_verteilung_liste", "netz_profil_verteilung_zustand", "netz_teile_lohn_darf"];
const KOERPER = (ohne) => `select md5(string_agg(p.oid::regprocedure::text || '|' || p.prosrc || '|' || coalesce(p.proacl::text, '') || '|' || p.prosecdef::text,
    '#' order by p.oid::regprocedure::text)) r from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and not (p.proname = any (array[${ohne.map((x) => `'${x}'`).join(", ")}]::text[]))`;
const PROSRC = (n) => `select p.prosrc || '|' || coalesce(p.proacl::text, '') || '|' || p.prosecdef::text || '|' || p.provolatile::text r from pg_proc p where p.proname = '${n}'`;
const stufen = async (H) => (await H.eins(`select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 'k', k.k, 'r', public.netz_motor_stufe(k.k, e.a, e.n, null, false))
    order by e.o, k.o), '[]'::jsonb) r from jsonb_to_recordset($1::jsonb) e(a text, n int, o int)
    cross join unnest($2::text[]) with ordinality k(k, o)`, [J(ELEMENTE.map((x, i) => ({ ...x, o: i }))), AKT])).r;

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
/** v2 appliquée (version 1), comme en prod : clés AN, la Leitung lit et « Übernehmen ». */
async function v1(H) {
  await H.schalter({ [CLE]: "an", [CLE1]: "an", [CLE2]: "an" });
  const l = await H.als("chefin", LESEN);
  const r = await H.als("chefin", UEB, [l.stand]);
  expect(r).toEqual({ version: 1, angewendet: 243, ablaeufe: 53 });
  for (const k of [CLE, CLE1, CLE2]) await H.ohne(k);
}

let W; let B; let H; let HB; let START; let NACH_V1; let ROH_V1;
beforeAll(async () => {
  [W, B] = await Promise.all([weltAufbauen({ ohne: [MIG_L, MIG_3] }), weltAufbauen({ ohne: [MIG_L, MIG_3] })]);
  await seed(W); await seed(B);
  H = helfer(W); HB = helfer(B);
  START = (await H.eins(MODELLE_MD5)).r;
  await v1(H); await v1(HB);
  NACH_V1 = (await H.eins(MODELLE_MD5)).r;
  ROH_V1 = await H.q(ROH);
  await W.exec(SQL_L); await W.exec(SQL_3);   // la pose, après la version 1 (prod)
}, 300_000);
afterAll(async () => { await W?.close(); await B?.close(); });

const alleAn = () => H.schalter({ [CLE]: "an", [CLE1]: "an", [CLE2]: "an" });

describe("① la proposition v3, les objets", () => {
  it("netz_profil_verteilung_liste() = profilVerteilungV3.json à l'identique ; 20 étapes, 17 Abläufe ; « von » = ce que v2 a posé", async () => {
    await alleAn();
    expect(await H.roh("select public.netz_profil_verteilung_liste() r")).toEqual(V3);
    const i = SQL_3.indexOf("$liste$") + 7;
    expect(JSON.parse(SQL_3.slice(i, SQL_3.indexOf("$liste$", i)))).toEqual(V3);
    expect(V3.version).toBe("v3-1208"); expect(V3.id_praefix).toBe("v3:");
    expect(V3_EL).toHaveLength(20); expect(V3.ablaeufe).toHaveLength(17);
    const v2 = new Map(V2.ablaeufe.flatMap((a) => a.schritte.map((s) => [`${a.id}#${s.nr}`, ziel(s)])));
    const v2nicht = new Set(V2.nicht_anwendbar.map((x) => `${x.ablauf_id}#${x.nr}`));
    const prod = Object.fromEntries(PROD.map((a) => [a.id, a]));
    for (const e of V3_EL) {
      const k = `${e.ablauf_id}#${e.nr}`;
      expect(e.von, k).toEqual(v2.has(k) ? v2.get(k) : (expect(v2nicht.has(k), k).toBe(true), {}));
      expect(e.von, k).not.toEqual(ziel(e));
      const p = prod[e.ablauf_id].schritte[e.nr - 1];          // l'identité vérifiée dans la copie prod, à la même place
      expect(e.kennung, k).toEqual([{ funktion_id: p.funktion_id, titel: p.titel }]);
      expect(e.titel).toBe(p.titel);
      const { profil, teile } = p; expect(JSON.parse(J({ profil, teile })), k).toEqual(e.von);
    }
    const liste = await H.roh("select to_jsonb(public.netz_profil_liste()) r");
    for (const e of V3_EL) {
      expect(("profil" in e) !== ("teile" in e), e.id).toBe(true);
      if (e.profil) expect(liste).toContain(e.profil);
      if (e.teile) {
        expect(e.teile.length).toBeGreaterThanOrEqual(2); expect(e.teile.length).toBeLessThanOrEqual(4);
        expect(new Set(e.teile.map((t) => t.profil)).size).toBe(e.teile.length);
        for (const t of e.teile) { expect(liste).toContain(t.profil); expect(Object.keys(t).sort()).toEqual(["frist_werktage", "profil", "titel"]); }
      }
    }
    // les décisions de l'audit (§ B), une à une
    const z = Object.fromEntries(V3_EL.map((e) => [`${e.ablauf_id}#${e.nr}`, ziel(e)]));
    expect(z).toEqual({
      "arbeitsunfall#1": { profil: "einsatzleiter" },
      "austritt#1": { teile: [{ profil: "lohn", titel: "Kündigung und Austrittsdatum erfassen", frist_werktage: 2 }, { profil: "verwaltung", titel: "Personalakte", frist_werktage: 2 }] },
      "fahrzeug_nehmen#4": { profil: "fuhrpark" }, "jahresabschluss#4": { profil: "verwaltung" }, "material_verlust#4": { profil: "verwaltung" },
      "monatsabschluss_lohn#7": { profil: "lohn" }, "neue_baustelle#1": { profil: "projektmanager" }, "neueinstellung#1": { profil: "verwaltung" },
      "nichtkonformitaet#3": { profil: "qm" },
      "nichtkonformitaet#4": { teile: [{ profil: "qm", titel: "Nichtkonformität dokumentieren", frist_werktage: 2 }, { profil: "teamleiter", titel: "Nichtkonformität schließen", frist_werktage: 2 }] },
      "projekt_controlling#2": { profil: "einsatzleiter" }, "rechnung_verfolgung#3": { profil: "lnb" }, "schicht_tausch#4": { profil: "einsatzleiter" },
      "steuer_finanzamt#2": { profil: "verwaltung" }, "steuer_finanzamt#5": { profil: "verwaltung" },
      "strafzettel#1": { teile: [{ profil: "verwaltung", titel: "Strafzettelbrief scannen", frist_werktage: 1 }, { profil: "fuhrpark", titel: "Strafzettel erfassen", frist_werktage: 1 }] },
      "strafzettel#4": { profil: "fuhrpark" }, "tank_beleg_fehlt#2": { profil: "kraftstoff" }, "ust_bwa#3": { profil: "lnb" },
      "wochenplan_bestaetigung#5": { profil: "einsatzleiter" },
    });
  });
  it("droits inchangés ; 0 DELETE ; aucun modèle écrit par les migrations ; numéros ; prérequis", async () => {
    for (const r of await H.q("select p.oid::regprocedure::text f, p.proname n from pg_proc p where p.proname like 'netz_profil_verteilung%' or p.proname = 'netz_teile_lohn_darf'")) {
      const darf = ["netz_profil_verteilung_lesen", "netz_profil_verteilung_uebernehmen", "netz_profil_verteilung_zurueck"].includes(r.n);
      expect(await H.roh(`select has_function_privilege('authenticated', '${r.f}', 'execute') r`), r.f).toBe(darf);
      expect(await H.roh(`select has_function_privilege('anon', '${r.f}', 'execute') r`), r.f).toBe(false);
    }
    for (const sql of [SQL_L, SQL_3, INV_L, INV_3]) {
      const code = sql.replace(/--[^\n]*/g, "").replace(/\$liste\$[\s\S]*?\$liste\$/g, "");
      expect(code).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\balter\b/i);
      expect(code).not.toMatch(/(update|insert into)\s+public\.tagesbericht_ablaeufe/i);
      expect(code).not.toMatch(/lohn_(abrechnung|daten|monat)|stundenzettel|brutto|netto/i);
    }
    for (const m of [MIG_L, MIG_3]) {
      expect(Number(m.slice(10, 12)) % 15).toBeGreaterThanOrEqual(2);
      expect(Number(m.slice(10, 12)) % 15).toBeLessThanOrEqual(9);
      expect(m > "20261207210500_netz_schritt_profil.sql").toBe(true);
    }
    expect(MIG_L < MIG_3).toBe(true);
    // prérequis : sans la garde Lohn élargie, la v3 refuse de se poser (P0001)
    await HB.q("begin");
    try { await expect(B.exec(SQL_3)).rejects.toMatchObject({ code: "P0001" }); } finally { await HB.q("rollback"); }
  });
});

describe("② clé AUS ; ce qui change, ce qui ne change pas", () => {
  it("hors des trois corps redéfinis, tous les corps = la base ; garde Lohn = lot 2 + 3 entrées ; les migrations rejouées ne touchent aucun modèle", async () => {
    const k = (await H.eins(KOERPER(REDEF))).r;
    expect(k).toBe((await HB.eins(KOERPER(REDEF))).r);
    for (const n of REDEF) expect((await H.eins(PROSRC(n))).r, n).not.toBe((await HB.eins(PROSRC(n))).r);
    // le corps de la garde : celui du lot 2, plus exactement les trois lignes
    const d = (await H.eins("select prosrc r from pg_proc where proname = 'netz_teile_lohn_darf'")).r;
    const db = (await HB.eins("select prosrc r from pg_proc where proname = 'netz_teile_lohn_darf'")).r;
    const neu = d.split("\n").filter((l) => !db.split("\n").includes(l));
    expect(neu).toHaveLength(4);   // la ligne « teamleiter, true) » prend une virgule + les trois entrées
    expect(neu.filter((l) => /audit 07\.12 \(M3\)/.test(l))).toHaveLength(3);
    const darf = (a, f, t, p, teil = false) => H.roh("select public.netz_teile_lohn_darf($1, jsonb_build_object('funktion_id', $2::text, 'titel', $3::text), $4, $5) r", [a, f, t, p, teil]);
    const darfB = (a, f, t, p, teil = false) => HB.roh("select public.netz_teile_lohn_darf($1, jsonb_build_object('funktion_id', $2::text, 'titel', $3::text), $4, $5) r", [a, f, t, p, teil]);
    const neuE = [["austritt", "personal_lohn", "Personalwesen: Kündigung und Austrittsdatum erfassen", "verwaltung"],
      ["neueinstellung", "personal_lohn", "Personalwesen: Vertrag erstellen", "verwaltung"],
      ["projekt_controlling", "einsatzleitung", "Ist-Stunden und Einsätze je Projekt bestätigen", "einsatzleiter"]];
    for (const [a, f, t, p] of neuE) {
      for (const teil of [false, true]) { expect(await darf(a, f, t, p, teil), a).toBe(true); expect(await darfB(a, f, t, p, teil), a).toBe(false); }
      expect(await darf(a, f, `${t}x`, p)).toBe(false);          // autre identité : refusé
      expect(await darf(a === "austritt" ? "neueinstellung" : "austritt", f, t, p)).toBe(false);   // autre Ablauf : refusé
      expect(await darf(a, f, t, "teamleiter")).toBe(false);
    }
    expect(await darf("material_verlust", "personal_lohn", "Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters", "verwaltung")).toBe(false);
    expect(await darf("urlaub_antrag", "verwaltung", "Entscheidung im Antrag eintragen und den Mitarbeiter informieren", "teamleiter", false)).toBe(false);
    expect(await darf("urlaub_antrag", "verwaltung", "Entscheidung im Antrag eintragen und den Mitarbeiter informieren", "teamleiter", true)).toBe(true);
    // la liste entière, comptée sur tous les modèles × profils (le banc du lot 2 compte 9 / 11 sur la sienne) : + 3 exactement
    const zahl = async (X, teil) => (await X.eins(`select count(*)::int n from unnest(public.netz_profil_liste()) p, public.tagesbericht_ablaeufe a,
      jsonb_array_elements(a.schritte) s where public.netz_teile_lohn_darf(a.id, s, p, ${teil}) and p <> 'lohn'`)).n;
    for (const teil of [false, true]) expect(await zahl(H, teil), String(teil)).toBe((await zahl(HB, teil)) + 3);
    const m = (await H.eins(MODELLE_MD5)).r;
    expect(m).toBe(NACH_V1);
    await W.exec(SQL_L); await W.exec(SQL_3);
    expect((await H.eins(MODELLE_MD5)).r).toBe(m);
    zeigen(`[V3] corps publics hors (${REDEF.join(", ")}) avec = sans migrations ${k} ; modèles après v1 ${m}`);
  });
  it("le juge v3 sur la LISTE v2 = le juge du lot 3 (même lecture, même empreinte), aussi avec une étape posée à la main", async () => {
    const v2liste = corps(SQL_P3, "netz_profil_verteilung_liste");
    const lire = async (X, db) => {
      await db.exec("begin");
      try {
        if (db === W) await X.q(v2liste);
        await X.q("update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{2,profil}', '\"material\"') where id = 'nichtkonformitaet'");
        await X.schalter({ [CLE]: "an", [CLE1]: "an", [CLE2]: "an" });
        const r = await X.alsIn("chefin", LESEN);
        return { ...r, versionen: r.versionen.map((v) => ({ ...v, geaendert_am: null })) };
      } finally { await db.exec("rollback"); }
    };
    const a = await lire(H, W); const b = await lire(HB, B);
    expect(a.zaehler).toMatchObject({ anwendbar: 0, schon: 242, nicht_anwendbar: 10 });
    expect(a.elemente.find((e) => e.id === "schritt:nichtkonformitaet#3")).toMatchObject({ zustand: "nicht_anwendbar", grund: "belegt" });
    expect(a).toEqual(b);
    zeigen(`[V3] juge v3 sur la liste v2 = juge du lot 3 : stand ${a.stand} = ${b.stand}`);
  });
  it("55000 d'abord pour les trois RPC ; rien écrit", async () => {
    for (const k of [CLE, CLE1, CLE2]) await H.ohne(k);
    await H.schalter({ [CLE1]: "an", [CLE2]: "an" });
    for (const kto of ["chefin", "verwaltung", "teamleiter"]) {
      expect(await H.als(kto, LESEN)).toMatch(/^55000 /);
      expect(await H.als(kto, UEB, ["x"])).toMatch(/^55000 /);
      expect(await H.als(kto, ZUR, [1])).toMatch(/^55000 /);
    }
    for (const v of ["aus", "AN", "true"]) { await H.schalter({ [CLE]: v }); expect(await H.als("chefin", LESEN)).toMatch(/^55000 /); }
    await H.ohne(CLE);
    expect((await H.eins("select count(*)::int n from public.netz_profil_verteilung_versionen")).n).toBe(1);
    expect((await H.eins(MODELLE_MD5)).r).toBe(NACH_V1);
  });
});

let lesung;
describe("③ clé AN : la Leitung lit la v3", () => {
  it("Büro, Mitarbeiter, sans profil : 42501", async () => {
    await alleAn();
    for (const kto of ["verwaltung", "einsatzleiter", "teamleiter", "lohn", "ma", "ohne"]) {
      expect(await H.als(kto, LESEN), kto).toMatch(/^42501 /);
      expect(await H.als(kto, UEB, ["x"]), kto).toMatch(/^42501 /);
      expect(await H.als(kto, ZUR, [1]), kto).toMatch(/^42501 /);
    }
  });
  it("lecture : 20 éléments « v3: », vorher = von, 19 anwendbar, material_verlust#4 gesperrt (Lohn) ; v1 reprenable", async () => {
    lesung = await H.als("chefin", LESEN);
    const el = lesung.elemente;
    expect(el.map((e) => e.id)).toEqual(V3_EL.map((e) => e.id));
    expect(J(el)).not.toMatch(/"_/);
    for (const e of el) {
      const v = V3_EL.find((x) => x.id === e.id);
      expect(e.vorher, e.id).toEqual(v.von); expect(e.nachher, e.id).toEqual(ziel(v)); expect(e.warum).toBe(v.warum);
    }
    expect(el.filter((e) => e.zustand !== "anwendbar").map((e) => [e.id, e.zustand, e.grund])).toEqual([["v3:schritt:material_verlust#4", "gesperrt", "lohn"]]);
    expect(lesung.zaehler).toEqual({ ablaeufe: 17, profil: 17, teile: 3, neu: 0, anwendbar: 19, schon: 0, gesperrt: 1, nicht_anwendbar: 0 });
    expect(lesung.hinweise.map((h) => h.id)).toEqual(V3.hinweise.map((h) => h.id));
    expect(lesung.versionen).toMatchObject([{ version: 1, art: "anwenden", anzahl: 243, gilt: true, zuruecknehmbar: true }]);
    zeigen(`[V3] lecture : zaehler ${J(lesung.zaehler)}`);
  });
});

describe("④ gardes : PT409, « anders », Lohn, parties AUS, copie prod", () => {
  it("état lu périmé → PT409, rien écrit", async () => {
    await W.exec("begin");
    try {
      await H.q("update public.tagesbericht_ablaeufe set version = version + 1, schritte = jsonb_set(schritte, '{0,frist_werktage}', '5') where id = 'ust_bwa'");
      await expect(H.alsIn("chefin", UEB, [lesung.stand])).rejects.toMatchObject({ code: "PT409" });
    } finally { await W.exec("rollback"); }
    expect((await H.eins(MODELLE_MD5)).r).toBe(NACH_V1);
  });
  it("étape changée à la main depuis v2 → « anders », jamais écrasée ; le reste passe", async () => {
    await W.exec("begin");
    try {
      await H.q("update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{2,profil}', '\"material\"') where id = 'nichtkonformitaet'");
      const l = await H.alsIn("chefin", LESEN);
      expect(l.elemente.find((e) => e.id === "v3:schritt:nichtkonformitaet#3")).toMatchObject({ zustand: "nicht_anwendbar", grund: "anders", vorher: { profil: "material" } });
      expect(await H.alsIn("chefin", UEB, [l.stand])).toEqual({ version: 2, angewendet: 18, ablaeufe: 16 });
      const n = (await H.q("select schritte from public.tagesbericht_ablaeufe where id = 'nichtkonformitaet'"))[0].schritte;
      expect(n[2].profil).toBe("material");
      expect(n[3].teile.map((t) => t.profil)).toEqual(["qm", "teamleiter"]);
    } finally { await W.exec("rollback"); }
  });
  it("sans la garde élargie (corps du lot 2), les trois étapes Lohn sont « gesperrt » ; parties AUS → teile_aus", async () => {
    await W.exec("begin");
    try {
      await H.q(corps(INV_L, "netz_teile_lohn_darf"));
      const l = await H.alsIn("chefin", LESEN);
      expect(l.elemente.filter((e) => e.zustand === "gesperrt").map((e) => e.id).sort())
        .toEqual(["v3:schritt:austritt#1", "v3:schritt:material_verlust#4", "v3:schritt:neueinstellung#1", "v3:schritt:projekt_controlling#2"]);
    } finally { await W.exec("rollback"); }
    await H.ohne(CLE2);
    const l = await H.als("chefin", LESEN);
    expect(l.elemente.filter((e) => e.grund === "teile_aus").map((e) => e.id)).toEqual(["v3:schritt:austritt#1", "v3:schritt:nichtkonformitaet#4", "v3:schritt:strafzettel#1"]);
    await H.schalter({ [CLE2]: "an" });
  });
  it("sur la COPIE PROD lue après la version 1 : 19 anwendbar, 1 gesperrt, vorher = von ; Übernehmen passe", async () => {
    await W.exec("begin");
    try {
      for (const a of PROD) await H.q("update public.tagesbericht_ablaeufe set name = $2, schritte = $3::jsonb, version = version + 1 where id = $1", [a.id, a.name, J(a.schritte)]);
      for (const a of PROD) for (const s of a.schritte) await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $1, 900) on conflict do nothing", [s.funktion_id]);
      const l = await H.alsIn("chefin", LESEN);
      expect(l.zaehler).toMatchObject({ anwendbar: 19, gesperrt: 1, nicht_anwendbar: 0, schon: 0 });
      for (const e of l.elemente) expect(e.vorher, e.id).toEqual(V3_EL.find((x) => x.id === e.id).von);
      expect(await H.alsIn("chefin", UEB, [l.stand])).toMatchObject({ angewendet: 19, ablaeufe: 16 });
      const l2 = await H.alsIn("chefin", LESEN);
      expect(l2.zaehler).toMatchObject({ anwendbar: 0, schon: 19, gesperrt: 1 });
    } finally { await W.exec("rollback"); }
    expect((await H.eins(MODELLE_MD5)).r).toBe(NACH_V1);
  });
});

let NACH_V3;
describe("⑤ Übernehmen v3 après v1 ; idempotence", () => {
  it("un geste → version 2 ; chaque étape reçoit sa cible ; tout le reste à l'octet ; niveaux inchangés", async () => {
    const stVor = await stufen(H);
    const r = await H.als("chefin", UEB, [lesung.stand]);
    expect(r).toEqual({ version: 2, angewendet: 19, ablaeufe: 16 });
    const live = Object.fromEntries((await H.q(ROH)).map((x) => [x.id, x]));
    const alt = Object.fromEntries(ROH_V1.map((x) => [x.id, x]));
    const ziele = new Map(V3_EL.filter((e) => e.ablauf_id !== "material_verlust").map((e) => [`${e.ablauf_id}#${e.nr}`, ziel(e)]));
    for (const id of Object.keys(alt)) {
      expect(live[id].name).toBe(alt[id].name);
      expect(live[id].schritte.length, id).toBe(alt[id].schritte.length);
      alt[id].schritte.forEach((s, i) => {
        const l = live[id].schritte[i]; const z = ziele.get(`${id}#${s.nr}`);
        if (!z) { expect(l, `${id}#${s.nr}`).toEqual(s); return; }
        const { profil, teile, ...rest } = s; const { profil: lp, teile: lt, ...lrest } = l;   // eslint-disable-line no-unused-vars
        expect(lrest, `${id}#${s.nr}`).toEqual(rest);
        expect(JSON.parse(J({ profil: lp, teile: lt })), `${id}#${s.nr}`).toEqual(z);
      });
    }
    expect(await stufen(H)).toEqual(stVor);
    NACH_V3 = (await H.eins(MODELLE_MD5)).r;
    const v = await H.eins("select version, art, elemente, geaendert_von::text von, stand from public.netz_profil_verteilung_versionen where version = 2");
    expect(v).toMatchObject({ version: 2, art: "anwenden", von: sub("chefin"), stand: lesung.stand });
    expect(v.elemente).toEqual(V3_EL.filter((e) => e.ablauf_id !== "material_verlust").map((e) => e.id));
  });
  it("deuxième clic : aucune version de plus ; v2 seule reprenable", async () => {
    expect(await H.als("chefin", UEB, [lesung.stand])).toEqual({ version: 2, angewendet: 0, unveraendert: true });
    const l = await H.als("chefin", LESEN);
    expect(l.zaehler).toMatchObject({ anwendbar: 0, schon: 19, gesperrt: 1 });
    expect(l.versionen.map((v) => [v.version, v.gilt, v.zuruecknehmbar])).toEqual([[2, true, true], [1, true, false]]);
  });
});

describe("⑥ inverses refusées tant que la v3 vaut", () => {
  it("v3 : 55000 sous la clé AN, puis tant que la version 2 vaut ; garde Lohn : 55000 tant qu'un modèle use d'une entrée", async () => {
    for (const inv of [INV_3, INV_L]) {
      await W.exec("begin");
      try { await expect(W.exec(inv)).rejects.toMatchObject({ code: "55000" }); } finally { await W.exec("rollback"); }
    }
    await H.ohne(CLE);
    for (const inv of [INV_3, INV_L]) {
      await W.exec("begin");
      try { await expect(W.exec(inv)).rejects.toMatchObject({ code: "55000" }); } finally { await W.exec("rollback"); }
    }
    await H.schalter({ [CLE]: "an" });
  });
});

describe("⑦ Zurücknehmen en pile : v3 → état v1 à l'octet ; puis v1 → départ ; les inverses rendent la base", () => {
  it("v1 d'abord : refusé (22023 « letzte ») ; Büro : 42501 ; v3 → l'état v1 à l'octet", async () => {
    expect(await H.als("chefin", ZUR, [1])).toMatch(/^22023 .*letzte/);
    expect(await H.als("verwaltung", ZUR, [2])).toMatch(/^42501 /);
    expect(await H.als("chefin", ZUR, [2])).toEqual({ version: 3, zurueck_auf: 2, zurueckgenommen: 19 });
    expect((await H.eins(MODELLE_MD5)).r).toBe(NACH_V1);
    expect(await H.q(ROH)).toEqual(ROH_V1);
    expect(await H.als("chefin", ZUR, [2])).toMatch(/^22023 /);
    const l = await H.als("chefin", LESEN);
    expect(l.zaehler).toMatchObject({ anwendbar: 19, gesperrt: 1, schon: 0 });
    expect(l.versionen.filter((v) => v.zuruecknehmbar).map((v) => v.version)).toEqual([1]);
    zeigen(`[V3] v3 appliquée ${NACH_V3} ; reprise → ${(await H.eins(MODELLE_MD5)).r} = état v1 ${NACH_V1}`);
  });
  it("v3 réappliquée puis reprise encore (version 4, 5) ; puis v1 reprise → modèles de départ", async () => {
    const l = await H.als("chefin", LESEN);
    expect(await H.als("chefin", UEB, [l.stand])).toEqual({ version: 4, angewendet: 19, ablaeufe: 16 });
    expect((await H.eins(MODELLE_MD5)).r).toBe(NACH_V3);
    expect(await H.als("chefin", ZUR, [4])).toMatchObject({ version: 5, zurueck_auf: 4 });
    expect(await H.als("chefin", ZUR, [1])).toEqual({ version: 6, zurueck_auf: 1, zurueckgenommen: 243 });
    expect((await H.eins(MODELLE_MD5)).r).toBe(START);
    const l2 = await H.als("chefin", LESEN);
    expect(l2.versionen.filter((v) => v.zuruecknehmbar)).toEqual([]);
    // sans v2, la v3 ne s'applique pas : seules les deux étapes que v2 laissait vides sont anwendbar
    expect(l2.elemente.filter((e) => e.zustand === "anwendbar").map((e) => e.id)).toEqual(["v3:schritt:austritt#1", "v3:schritt:projekt_controlling#2"]);
    expect(l2.elemente.filter((e) => e.grund === "anders")).toHaveLength(18);
    zeigen(`[V3] pile v3 (2, 4) puis v1 reprises : modèles ${(await H.eins(MODELLE_MD5)).r} = départ ${START}`);
  });
  it("inverses (clé AUS, plus rien qui vaille) : v3 puis garde Lohn → les corps de la base, à l'octet ; la table et l'historique restent", async () => {
    await H.ohne(CLE);
    await W.exec("begin");
    try {
      await W.exec(INV_3); await W.exec(INV_L);
      expect((await H.eins(KOERPER([]))).r).toBe((await HB.eins(KOERPER([]))).r);
      expect((await H.eins("select count(*)::int n from public.netz_profil_verteilung_versionen")).n).toBe(6);
    } finally { await W.exec("rollback"); }
  });
});
