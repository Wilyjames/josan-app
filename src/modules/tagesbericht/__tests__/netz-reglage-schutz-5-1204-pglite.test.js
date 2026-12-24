// ============================================================
//  M14 (04.12) — 20261204100040 : F1-quater (demande M3 après le GO de 3bdb73db8e ; clé zwilling:rejeu_reglage_1203).
//  DONNÉES INVENTÉES, aucune personne. Tous les Abläufe et pas du banc sont classés « frei » : les MOTS refusent seuls.
//   ① clé AUS : 55000 EN PREMIER, rien n'écrit
//   ② (a) p_nr null → ohne_freigabe (100030 : null) ; (b) 1 → i (« Prov1s1on », « Gratif1kation ») ; (c) symbole dans un mot
//      (« Geh@lt », « Geha|t », « R€chnung », « Lo+n ») ; (d) U+2000–U+27FF (« ✓ Ablage », « → Ablage », « Ablage ‣ B ») →
//      22023 sur anwenden ET zurueck, rien n'écrit ; le juge de 100030 les laissait passer
//   ③ restent déplaçables (classés frei) : la liste LIBRE (trait d'union, barre oblique, point, guillemets typographiques) ;
//      un contournement de 100030 reste refusé (« L0hn prüfen »)
//   ④ corps, droits, inverse (corps de 100030 À L'OCTET, refusé 55000 sous la clé) ; 0 DELETE / DROP ; aucun déclencheur
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "../../../lib/zwilling/__tests__/_netz-volumen.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:rejeu_reglage_1203";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG_100010 = lies("supabase/migrations/20261204100010_netz_reglage_schutz_2.sql");
const MIG_ALT = lies("supabase/migrations/20261204100030_netz_reglage_schutz_4.sql");
const MIG = lies("supabase/migrations/20261204100040_netz_reglage_schutz_5.sql");
const INV = lies("supabase/rollback/20261204100040_netz_reglage_schutz_5_inverse.sql");
const FN = { schutz: "public.netz_reglage_schutz(text,integer)", anwenden: "public.netz_reglage_anwenden(jsonb,text,integer,jsonb)",
  zurueck: "public.netz_reglage_zurueck(integer,text)" };
const NAMEN = { schutz: "netz_reglage_schutz", anwenden: "netz_reglage_anwenden", zurueck: "netz_reglage_zurueck" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const ERG = (art) => ({ von: "2026-11-06", stichtag: "2026-12-04", art, gesten_geaendert: 2, verspaetung_alt: 3, verspaetung_neu: 1 });
const anwenden = (k, entwurf, version) =>
  als(k, "select public.netz_reglage_anwenden($1::jsonb, 'Schutz prüfen', $2, $3::jsonb) r", [J(entwurf), version, J(ERG(entwurf.art))]);
const zurueck = (v) => als("chefin", "select public.netz_reglage_zurueck($1, 'zurück bitte') r", [v]);
const modell = (id) => eins("select version, name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
const stand = async () => eins(`select (select count(*) from public.netz_reglage_versionen)::int v,
  (select md5(coalesce(string_agg(id || version || name || schritte::text, '|' order by id), '')) from public.tagesbericht_ablaeufe) a`);
const schutz = async (a, nr) => (await eins("select public.netz_reglage_schutz($1, $2) s", [a, nr])).s;
const titelSetzen = (id, nr, t) => q(`update public.tagesbericht_ablaeufe set schritte = (select jsonb_agg(case when (s ->> 'nr') = $2 then
  jsonb_set(s, '{titel}', to_jsonb($3::text)) else s end order by o) from jsonb_array_elements(schritte) with ordinality e(s, o)) where id = $1`, [id, String(nr), t]);
const korpusAusDatei = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("\n$$;", a) + 1);
};
const prosrc = async (k) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [FN[k]])).s;
const meta = async (k) => eins("select prosecdef, proconfig, provolatile, coalesce(proacl::text, '') acl from pg_proc where oid = $1::regprocedure", [FN[k]]);
/** Le juge de 100030 (l'inverse joué dans une transaction annulée). */
const altesUrteil = async (faelle) => {
  const r = [];
  await db.exec("begin");
  try {
    await ohne(CLE);
    await db.exec(INV);
    for (const [a, nr] of faelle) r.push(await schutz(a, nr));
  } finally { await db.exec("rollback"); }
  return r;
};

const NEU = ["Prov1s1on prüfen", "Gratif1kation prüfen", "Geh@lt melden", "Geha|t melden", "R€chnung ablegen", "Lo+n prüfen",
  "✓ Ablage", "→ Ablage", "Ablage ‣ B", "L0hn prüfen"];
const LIBRE = ["Material sichten", "E-Mail senden", "Ablage A/B", "„Ablage“ prüfen", "Bau-Abnahme z.B. Halle", "Neutral X"];
const ablaeufe = [];
const klasse = (art, element, fp) => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  values ($1, $2, 'frei', 'Banc M14', md5($3)) on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261222110000_perf_netz_wort_memo_1221.sql", "20261223661000_planspiel_rechte_1223.sql", "20261216400100_jumeau_nr_grenze.sql"] });   // P1 (24.12) : 110000 (mémoire des mots) et 661000 (Rechte) réécrivent après coup le corps que ce banc compare à 100040 ;   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  await netzVolumen(db, { ablaeufe: 8, tage: 7, dossiers: 20, erledigt: 40, notifications: 50 });   // les clés du réseau, la Leitung
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('m14_a', 'Team A', 81), ('m14_b', 'Team B', 82) on conflict do nothing`);
  const titel = [...NEU, ...LIBRE];
  for (let i = 0; i * 4 < titel.length; i++) {
    const id = `m14_ablauf_${i}`; const name = `Ablauf M ${i}`; const t = titel.slice(i * 4, i * 4 + 4);
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb)",
      [id, name, J(t.map((x, k) => ({ nr: k + 1, funktion_id: "m14_a", titel: x, frist_werktage: 2 })))]);
    await klasse("ablauf", id, name);
    for (const [k, x] of t.entries()) { await klasse("schritt", `${id}#${k + 1}`, `m14_a|${x}`); ablaeufe.push({ id, nr: k + 1, titel: x }); }
  }
}, 1_800_000);
afterAll(async () => { await db?.close(); });
const fall = (t) => ablaeufe.find((x) => x.titel === t);

describe("① clé AUS : 55000 EN PREMIER, rien n'écrit", () => {
  it("anwenden (Geh@lt, ✓ Ablage, libre) et zurueck : 55000", async () => {
    await ohne(CLE);
    const vor = await stand();
    for (const t of ["Geh@lt melden", "✓ Ablage", "Material sichten"]) {
      for (const k of ["chefin", "ma"]) expect(await anwenden(k, { art: "traeger", ablauf_id: fall(t).id, nr: fall(t).nr, wert: "m14_b" }, 1), `${k} ${t}`).toMatch(/^55000 /);
    }
    expect(await zurueck(1)).toMatch(/^55000 /);
    expect(await stand()).toEqual(vor);
  });
});

describe("② F1-quater (a)–(d) → 22023, rien n'écrit", () => {
  it("le juge de 100030 : null pour (a) et les nouveaux cas (b)–(d) (sauf L0hn, déjà refusé)", async () => {
    await schalter({ [CLE]: "an" });
    const faelle = NEU.filter((t) => t !== "L0hn prüfen").map((t) => [fall(t).id, fall(t).nr]);
    const alt = await altesUrteil([["m14_ablauf_0", null], ...faelle]);
    expect(alt[0], "100030 : nr null").toBeNull();
    NEU.filter((t) => t !== "L0hn prüfen").forEach((t, i) => expect(alt[i + 1], `100030 : ${t}`).toBeNull());
  });
  it("(a) p_nr null → ohne_freigabe", async () => {
    expect(await schutz("m14_ablauf_0", null)).toBe("ohne_freigabe");
  });
  it("chaque cas : anwenden → 22023 Schutz, rien n'écrit ; classes attendues", async () => {
    await schalter({ [CLE]: "an" });
    for (const t of NEU) {
      const { id, nr } = fall(t);
      const vor = await stand();
      expect(await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, (await modell(id)).version), t).toMatch(/^22023 Schutz \(/);
      expect(await stand(), `${t} : rien écrit`).toEqual(vor);
    }
    for (const t of ["Prov1s1on prüfen", "Gratif1kation prüfen", "L0hn prüfen"]) expect(await schutz(fall(t).id, fall(t).nr), t).toBe("paie");
    for (const t of ["Geh@lt melden", "Geha|t melden", "R€chnung ablegen", "Lo+n prüfen", "✓ Ablage", "→ Ablage", "Ablage ‣ B"]) {
      expect(await schutz(fall(t).id, fall(t).nr), t).toBe("zweifel");
    }
  });
  it("zurueck : un pas « frei » déplacé, puis devenu chaque cas → 22023 Schutz, rien n'écrit ; redevenu tel quel → écrit", async () => {
    await schalter({ [CLE]: "an" });
    const { id, nr } = fall("Neutral X");
    const r = await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, (await modell(id)).version);
    expect(r, J(r)).toMatchObject({ ablauf_id: id });
    for (const t of NEU) {
      await titelSetzen(id, nr, t);
      const vor = await stand();
      expect(await zurueck(r.version), t).toMatch(/^22023 Schutz/);
      expect(await stand(), `${t} : rien écrit`).toEqual(vor);
    }
    await titelSetzen(id, nr, "Neutral X");
    expect(await zurueck(r.version)).toMatchObject({ version: r.version + 1, ablauf_id: id });
  });
});

describe("③ restent déplaçables : séparateurs permis, guillemets typographiques", () => {
  it("chaque pas LIBRE classé « frei » : null, déplacé, retour écrit", async () => {
    await schalter({ [CLE]: "an" });
    for (const t of LIBRE.filter((x) => x !== "Neutral X")) {
      const { id, nr } = fall(t);
      expect(await schutz(id, nr), t).toBeNull();
      const m = await modell(id);
      const r = await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, m.version);
      expect(r, `${t} ${J(r)}`).toMatchObject({ ablauf_id: id, ablauf_version: m.version + 1 });
      expect(await zurueck(r.version), t).toMatchObject({ version: r.version + 1 });
      expect((await modell(id)).schritte[nr - 1].funktion_id).toBe("m14_a");
    }
  });
});

describe("④ corps, droits, inverse", () => {
  it("prosrc = le fichier ; anwenden / zurueck = 100010 ; mêmes droits ; search_path '' ; 0 DELETE / DROP ; aucun déclencheur", async () => {
    expect(await prosrc("schutz")).toBe(korpusAusDatei(MIG, NAMEN.schutz));
    for (const k of ["anwenden", "zurueck"]) expect(await prosrc(k), k).toBe(korpusAusDatei(MIG_100010, NAMEN[k]));
    const m = await meta("schutz");
    expect(m.proconfig).toEqual(['search_path=""']);
    expect(m.prosecdef).toBe(true);
    const re = (t) => t.split("\n").filter((z) => (z.startsWith("revoke ") || z.startsWith("grant ")) && z.includes("function public.netz_reglage_schutz(text, int)"));
    expect(re(MIG)).toEqual(re(MIG_ALT));
    expect(re(INV)).toEqual(re(MIG_ALT));
    expect(await als("chefin", "select public.netz_reglage_schutz('m14_ablauf_0', 1) r")).toMatch(/^42501 /);
    const code = (t) => t.replace(/--.*$/gm, "");
    for (const t of [MIG, INV]) expect(code(t)).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\balter\b|\btrigger\b/i);
  });
  it("inverse : refusé 55000 sous la clé ; aller → retour (corps de 100030 À L'OCTET, mêmes droits) → re-aller", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    const neu = await prosrc("schutz");
    const metaNeu = await meta("schutz");
    await db.exec("begin");
    try {
      await ohne(CLE);
      await db.exec(INV);
      expect(await prosrc("schutz")).toBe(korpusAusDatei(MIG_ALT, NAMEN.schutz));
      expect(await meta("schutz")).toEqual(metaNeu);
      await db.exec(MIG);
      expect(await prosrc("schutz")).toBe(neu);
      expect(await meta("schutz")).toEqual(metaNeu);
    } finally { await db.exec("rollback"); }
    expect(await prosrc("schutz")).toBe(neu);
  });
});
