// ============================================================
//  M14 (04.12) — 20261204100030 : F1-ter, LISTE BLANCHE (décision M3 après la revue de 3f05767d02 ; clé zwilling:rejeu_reglage_1203).
//  DONNÉES INVENTÉES, aucune personne.
//   ① clé AUS : 55000 EN PREMIER (anwenden ET zurueck), rien n'écrit
//   ② contournements de 100020 (chiffres-lettres, emoji-lettres, drapeaux, Braille, usage privé, mots absents, Ablauf
//      « Factura », fonction « l0hnbuero ») : l'Ablauf ET le pas classés « frei » — les MOTS refusent seuls → 22023 (anwenden
//      ET zurueck), rien n'écrit ; le juge de 100020 les laissait passer
//   ③ LISTE BLANCHE : pas neutre SANS classe → 22023 (ohne_freigabe), aussi clé netz:schutz_erweitert_1202 AUS ; pas classé
//      « frei » (« Material sichten ») → déplacé, retour écrit ; titre changé après le déplacement → zurueck 22023 ;
//      la Frist d'un pas non classé reste réglable
//   ④ corps, droits, inverse (corps de 100020 À L'OCTET, refusé 55000 sous la clé) ; 0 DELETE / DROP ; aucun déclencheur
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
const MIG_ALT = lies("supabase/migrations/20261204100020_netz_reglage_schutz_3.sql");
const MIG = lies("supabase/migrations/20261204100030_netz_reglage_schutz_4.sql");
const INV = lies("supabase/rollback/20261204100030_netz_reglage_schutz_4_inverse.sql");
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
/** Le juge de 100020 (l'inverse joué dans une transaction annulée). */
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

const UMGEHUNG = ["L0hn prüfen", "Geha1t melden", "Rechnun9 ablegen", "Kund3 anrufen", "🅻🅾🅷🅽", "🇱🇴🇭🇳", "⠇⠕⠓⠝",
  " prüfen", "Facturation", "Factura senden", "Factură emite", "Fatura kes", "Salariu plata", "Maaş öde", "Płatność",
  "Invoicing", "Billing run", "Customer call", "Client appel", "Debitor prüfen", "Kreditor prüfen", "Fakturierung",
  "Faktur prüfen", "Honorar prüfen", "Quittung ablegen"];
const FREI = ["Material sichten", "Wagen prüfen", "Neutral X", "Neutral Y"];
const ablaeufe = [];   // [{ id, nr, titel }]
const klasse = (art, element, fp) => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  values ($1, $2, 'frei', 'Banc M14', md5($3)) on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);
const ablaufAnlegen = async (id, name, titel, funktion = "m14_a", frei = true) => {
  await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb)",
    [id, name, J(titel.map((x, k) => ({ nr: k + 1, funktion_id: funktion, titel: x, frist_werktage: 2 })))]);
  if (frei) {
    await klasse("ablauf", id, name);
    for (const [k, x] of titel.entries()) await klasse("schritt", `${id}#${k + 1}`, `${funktion}|${x}`);
  }
  titel.forEach((x, k) => ablaeufe.push({ id, nr: k + 1, titel: x }));
};

beforeAll(async () => {
  // P1 (24.12) : + 20261222110000, qui repose netz_reglage_schutz au corps de 100040, et 20261223661000, qui greffe sa garde dans anwenden et zurueck — ce banc juge son lot seul
  db = await weltAufbauen({ ohne: ["20261222110000_perf_netz_wort_memo_1221.sql", "20261223661000_planspiel_rechte_1223.sql", "20261216400100_jumeau_nr_grenze.sql", "20261204100040_netz_reglage_schutz_5.sql"] });   // ce banc juge 100030 telle quelle ; 100040 : netz-reglage-schutz-5-1204-pglite   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  await netzVolumen(db, { ablaeufe: 8, tage: 7, dossiers: 20, erledigt: 40, notifications: 50 });   // les clés du réseau, la Leitung
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('m14_a', 'Team A', 81), ('m14_b', 'Team B', 82),
    ('l0hnbuero', 'Buero L', 83) on conflict do nothing`);
  const titel = [...UMGEHUNG, ...FREI];
  for (let i = 0; i * 4 < titel.length; i++) await ablaufAnlegen(`m14_ablauf_${i}`, `Ablauf M ${i}`, titel.slice(i * 4, i * 4 + 4));
  await ablaufAnlegen("m14_factura", "Factura", ["Ablage A"]);   // l'Ablauf porte le mot
  await ablaufAnlegen("m14_fkt", "Ablauf F", ["Ablage B"], "l0hnbuero");   // la fonction porte le mot
  await ablaufAnlegen("m14_ohne", "Ablauf O", ["Ablage C", "Ablage D"], "m14_a", false);   // AUCUNE classe
}, 1_800_000);
afterAll(async () => { await db?.close(); });
const fall = (t) => ablaeufe.find((x) => x.titel === t);
const ziel = () => [...UMGEHUNG.map((t) => [fall(t).id, fall(t).nr, t]), ["m14_factura", 1, "Ablauf Factura"], ["m14_fkt", 1, "Funktion l0hnbuero"]];

describe("① clé AUS : 55000 EN PREMIER, rien n'écrit", () => {
  it("anwenden (L0hn, Billing, libre, non classé) et zurueck : 55000 ; rien n'écrit", async () => {
    await ohne(CLE);
    const vor = await stand();
    for (const [id, nr] of [[fall("L0hn prüfen").id, fall("L0hn prüfen").nr], [fall("Billing run").id, fall("Billing run").nr],
      [fall("Material sichten").id, fall("Material sichten").nr], ["m14_ohne", 1]]) {
      for (const k of ["chefin", "ma"]) expect(await anwenden(k, { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, 1), `${k} ${id}#${nr}`).toMatch(/^55000 /);
    }
    expect(await zurueck(1)).toMatch(/^55000 /);
    expect(await stand()).toEqual(vor);
  });
});

describe("② contournements de 100020 : classés « frei », les mots refusent seuls → 22023", () => {
  it("le juge de 100020 les laissait passer (null) — classés frei, clé netz:schutz_erweitert AN", async () => {
    await schalter({ [CLE]: "an", "netz:schutz_erweitert_1202": "an" });
    const alt = await altesUrteil(ziel().map(([a, nr]) => [a, nr]));
    ziel().forEach(([, , t], i) => expect(alt[i], `100020 : ${t}`).toBeNull());
    await ohne("netz:schutz_erweitert_1202");
  });
  it("chaque contournement : classe de mots (pas ohne_freigabe, pas neu), anwenden → 22023 Schutz, rien n'écrit", async () => {
    await schalter({ [CLE]: "an" });
    for (const [id, nr, t] of ziel()) {
      const s = await schutz(id, nr);
      expect(s, t).not.toBeNull();
      expect(["neu", "ohne_freigabe"], `${t} : ${s}`).not.toContain(s);
      const vor = await stand();
      expect(await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, (await modell(id)).version), t).toMatch(/^22023 Schutz \(/);
      expect(await stand(), `${t} : rien écrit`).toEqual(vor);
    }
    for (const t of ["L0hn prüfen", "Geha1t melden", "Salariu plata", "Maaş öde"]) expect(await schutz(fall(t).id, fall(t).nr), t).toBe("paie");
    for (const t of ["Płatność", "Kreditor prüfen", "Honorar prüfen", "Quittung ablegen"]) expect(await schutz(fall(t).id, fall(t).nr), t).toBe("geld");
    for (const t of ["Rechnun9 ablegen", "Kund3 anrufen", "Facturation", "Factură emite", "Fatura kes", "Invoicing", "Billing run", "Customer call", "Client appel", "Debitor prüfen", "Fakturierung", "Faktur prüfen"]) {
      expect(await schutz(fall(t).id, fall(t).nr), t).toBe("kunde");
    }
    for (const t of ["🅻🅾🅷🅽", "🇱🇴🇭🇳", "⠇⠕⠓⠝", " prüfen"]) expect(await schutz(fall(t).id, fall(t).nr), J(t)).toBe("zweifel");
    expect(await schutz("m14_fkt", 1)).toBe("paie");
    expect(await schutz("m14_factura", 1)).toBe("kunde");
  });
  it("VERS la fonction « l0hnbuero » : écrit, rejugé, annulé (22023 paie)", async () => {
    await schalter({ [CLE]: "an" });
    const { id, nr } = fall("Neutral Y");
    const vor = await stand();
    expect(await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "l0hnbuero" }, (await modell(id)).version)).toMatch(/^22023 Schutz \(paie\)/);
    expect(await stand()).toEqual(vor);
  });
  it("zurueck : un pas « frei » déplacé, puis devenu chaque contournement → 22023 Schutz, rien n'écrit ; redevenu tel quel → écrit", async () => {
    await schalter({ [CLE]: "an" });
    const { id, nr } = fall("Neutral X");
    const r = await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, (await modell(id)).version);
    expect(r, J(r)).toMatchObject({ ablauf_id: id });
    expect(await schutz(id, nr)).toBe("neu");   // le même pas, seul le Träger a changé
    for (const t of UMGEHUNG) {
      await titelSetzen(id, nr, t);
      const vor = await stand();
      expect(await zurueck(r.version), t).toMatch(/^22023 Schutz/);
      expect(await stand(), `${t} : rien écrit`).toEqual(vor);
    }
    await titelSetzen(id, nr, "Neutral X");
    const z = await zurueck(r.version);
    expect(z, J(z)).toMatchObject({ version: r.version + 1, ablauf_id: id });
    expect((await modell(id)).schritte[nr - 1].funktion_id).toBe("m14_a");
    expect(await schutz(id, nr)).toBeNull();
  });
});

describe("③ LISTE BLANCHE", () => {
  it("pas neutre SANS classe → 22023 (ohne_freigabe), clé netz:schutz_erweitert AUS comme AN ; sa Frist reste réglable", async () => {
    await schalter({ [CLE]: "an" });
    for (const an of [false, true]) {
      if (an) await schalter({ "netz:schutz_erweitert_1202": "an" }); else await ohne("netz:schutz_erweitert_1202");
      expect(await schutz("m14_ohne", 1), `erweitert ${an}`).toBe("ohne_freigabe");
      const vor = await stand();
      expect(await anwenden("chefin", { art: "traeger", ablauf_id: "m14_ohne", nr: 1, wert: "m14_b" }, (await modell("m14_ohne")).version), `erweitert ${an}`)
        .toMatch(/^22023 Schutz \(ohne_freigabe\)/);
      expect(await stand()).toEqual(vor);
    }
    await ohne("netz:schutz_erweitert_1202");
    // seul le pas classé, pas l'Ablauf : refusé aussi
    await klasse("schritt", "m14_ohne#2", "m14_a|Ablage D");
    expect(await schutz("m14_ohne", 2)).toBe("ohne_freigabe");
    const m = await modell("m14_ohne");
    const f = await anwenden("chefin", { art: "frist", ablauf_id: "m14_ohne", nr: 1, wert: 5 }, m.version);
    expect(f, J(f)).toMatchObject({ ablauf_id: "m14_ohne", ablauf_version: m.version + 1 });
  });
  it("pas classés « frei » (« Material sichten », « Wagen prüfen ») : déplacés, retour écrit — clé netz:schutz_erweitert AUS", async () => {
    await schalter({ [CLE]: "an" });
    await ohne("netz:schutz_erweitert_1202");
    for (const t of ["Material sichten", "Wagen prüfen"]) {
      const { id, nr } = fall(t);
      expect(await schutz(id, nr), t).toBeNull();
      const m = await modell(id);
      const r = await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, m.version);
      expect(r, `${t} ${J(r)}`).toMatchObject({ ablauf_id: id, ablauf_version: m.version + 1 });
      const z = await zurueck(r.version);
      expect(z, `${t} ${J(z)}`).toMatchObject({ version: r.version + 1 });
      expect((await modell(id)).schritte[nr - 1].funktion_id).toBe("m14_a");
    }
  });
  it("titre changé (neutre) après le déplacement : la ligne « frei » ne vaut plus → zurueck 22023 (ohne_freigabe)", async () => {
    await schalter({ [CLE]: "an" });
    const { id, nr } = fall("Material sichten");
    const r = await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, (await modell(id)).version);
    expect(r, J(r)).toMatchObject({ ablauf_id: id });
    await titelSetzen(id, nr, "Material sichten und zählen");
    const vor = await stand();
    expect(await zurueck(r.version)).toMatch(/^22023 Schutz \(ohne_freigabe\)/);
    expect(await stand()).toEqual(vor);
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
  it("inverse : refusé 55000 sous la clé ; aller → retour (corps de 100020 À L'OCTET, mêmes droits) → re-aller", async () => {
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
