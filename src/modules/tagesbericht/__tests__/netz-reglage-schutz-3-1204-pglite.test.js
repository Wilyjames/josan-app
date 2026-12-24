// ============================================================
//  M14 (04.12) — 20261204100020 : F1-bis de la revue M3 (e379d421f4..c4cf205c82) ; clé zwilling:rejeu_reglage_1203.
//  DONNÉES INVENTÉES, aucune personne.
//   ① clé AUS : 55000 EN PREMIER (anwenden ET zurueck), rien n'écrit
//   ② F1-bis-a : lettres latines sans décomposition (« Løhn », « Gehałt », « Fınanzamt », « Rechnuŋg », « Kunđe », majuscules),
//      « Rech-nung », « Rech nung », lettre non ASCII restante (« Gehaƚt ») → 22023 sur anwenden ET zurueck, rien n'écrit ;
//      PREUVE du défaut : le juge de 100010 (l'inverse, transaction annulée) rend null pour ces pas
//   ③ F1-bis-b : Facture, Paiement, Invoice, Payment, Faktura, Debitoren, Kreditoren, Salaire, Paie, Payroll, Wage, Gehalt,
//      Lohnabrechnung, Rechnung, Mahnung, Zahlung, Kunde ; schutz_extra → 22023 (anwenden ET zurueck) ; VERS « Løhnbüro » → 22023
//   ④ F1-bis-c : classe de table (geld) avec netz:schutz_erweitert_1202 AUS → 22023 ; le juge de 100010 rendait null
//   ⑤ pas libres (« Material sichten », « Wagen prüfen ») : déplacés, et leur retour aussi
//   ⑥ corps, droits, inverse (corps de 100010 À L'OCTET, refusé 55000 sous la clé) ; 0 DELETE / DROP ; aucun déclencheur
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
const MIG_ALT = lies("supabase/migrations/20261204100010_netz_reglage_schutz_2.sql");
const MIG = lies("supabase/migrations/20261204100020_netz_reglage_schutz_3.sql");
const INV = lies("supabase/rollback/20261204100020_netz_reglage_schutz_3_inverse.sql");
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
/** Le juge de 100010 (l'inverse joué dans une transaction annulée). */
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

// a : lettres sans décomposition, majuscules, tirets / espaces, lettre restante
const FALTEN = ["Løhn prüfen", "Gehałt melden", "Fınanzamt Termin", "Rechnuŋg ablegen", "Kunđe anrufen", "LØHN prüfen", "GEHAŁT melden",
  "Rech-nung ablegen", "Rech nung ablegen", "Gehaƚt melden", "Zah lung anweisen", "Lo-hn prüfen"];
// b : titres non allemands courants et mots de la revue
const WOERTER = ["Facture envoyer", "Paiement suivre", "Invoice senden", "Payment check", "Faktura prüfen", "Debitoren abgleichen",
  "Kreditoren abgleichen", "Salaire virer", "Paie du mois", "Payroll run", "Wage sheet", "Gehalt prüfen", "Lohnabrechnung prüfen",
  "Rechnung ablegen", "Mahnung senden", "Zahlung anweisen", "Kunde anrufen"];
const FAELLE = [...FALTEN, ...WOERTER];
const FREI = ["Material sichten", "Wagen prüfen"];
const ablaeufe = [];   // [{ id, nr, titel }]

beforeAll(async () => {
  // P1 (24.12) : + 20261222110000, qui repose netz_reglage_schutz au corps de 100040 (liste blanche) ; ce banc juge 100020 telle quelle ; + 20261223661000, qui greffe sa garde dans anwenden et zurueck
  db = await weltAufbauen({ ohne: ["20261222110000_perf_netz_wort_memo_1221.sql", "20261223661000_planspiel_rechte_1223.sql", "20261216400100_jumeau_nr_grenze.sql", "20261204100030_netz_reglage_schutz_4.sql", "20261204100040_netz_reglage_schutz_5.sql"] });   // ce banc juge 100020 telle quelle ; 100030 : netz-reglage-schutz-4-1204-pglite   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  await netzVolumen(db, { ablaeufe: 8, tage: 7, dossiers: 20, erledigt: 40, notifications: 50 });   // les clés du réseau, la Leitung
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('m14_a', 'Team A', 81), ('m14_b', 'Team B', 82),
    ('m14_l', 'Løhnbüro', 83) on conflict do nothing`);
  const titel = [...FAELLE, ...FREI, "Neutral X", "Neutral Y"];
  for (let i = 0; i * 4 < titel.length; i++) {
    const t = titel.slice(i * 4, i * 4 + 4);
    const id = `m14_ablauf_${i}`;
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb)",
      [id, `Ablauf M ${i}`, J(t.map((x, k) => ({ nr: k + 1, funktion_id: "m14_a", titel: x, frist_werktage: 2 })))]);
    t.forEach((x, k) => ablaeufe.push({ id, nr: k + 1, titel: x }));
  }
}, 1_800_000);
afterAll(async () => { await db?.close(); });
const fall = (t) => ablaeufe.find((x) => x.titel === t);

describe("① clé AUS : 55000 EN PREMIER, rien n'écrit", () => {
  it("anwenden (Løhn, Rech-nung, Invoice, libre) et zurueck : 55000 ; rien n'écrit", async () => {
    await ohne(CLE);
    const vor = await stand();
    for (const t of ["Løhn prüfen", "Rech-nung ablegen", "Invoice senden", "Material sichten"]) {
      const { id, nr } = fall(t);
      for (const k of ["chefin", "ma"]) expect(await anwenden(k, { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, 1), `${k} ${t}`).toMatch(/^55000 /);
    }
    expect(await zurueck(1)).toMatch(/^55000 /);
    expect(await stand()).toEqual(vor);
  });
});

describe("② ③ F1-bis-a / b : 22023 sur anwenden ET zurueck, rien n'écrit", () => {
  it("le juge de 100010 laissait passer les cas de repli (null)", async () => {
    await schalter({ [CLE]: "an" });
    const alt = await altesUrteil(FALTEN.map((t) => [fall(t).id, fall(t).nr]));
    FALTEN.forEach((t, i) => expect(alt[i], `100010 : ${t}`).toBeNull());
  });
  it("chaque cas : classe non nulle, anwenden → 22023 Schutz, rien n'écrit", async () => {
    await schalter({ [CLE]: "an" });
    for (const t of FAELLE) {
      const { id, nr } = fall(t);
      const s = await schutz(id, nr);
      expect(s, t).not.toBeNull();
      expect(s, t).not.toBe("neu");
      const vor = await stand();
      const m = await modell(id);
      expect(await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, m.version), t).toMatch(/^22023 Schutz \(/);
      expect(await stand(), `${t} : rien écrit`).toEqual(vor);
    }
    expect(await schutz(fall("Gehaƚt melden").id, fall("Gehaƚt melden").nr)).toBe("zweifel");
    for (const t of ["Løhn prüfen", "Gehałt melden", "LØHN prüfen", "Lo-hn prüfen", "Salaire virer", "Paie du mois", "Payroll run", "Wage sheet", "Lohnabrechnung prüfen"]) {
      expect(await schutz(fall(t).id, fall(t).nr), t).toBe("paie");
    }
    for (const t of ["Fınanzamt Termin", "Zah lung anweisen", "Paiement suivre", "Payment check", "Kreditoren abgleichen"]) expect(await schutz(fall(t).id, fall(t).nr), t).toBe("geld");
    for (const t of ["Rechnuŋg ablegen", "Kunđe anrufen", "Rech-nung ablegen", "Rech nung ablegen", "Facture envoyer", "Invoice senden", "Faktura prüfen", "Debitoren abgleichen", "Kunde anrufen"]) {
      expect(await schutz(fall(t).id, fall(t).nr), t).toBe("kunde");
    }
  });
  it("zurueck : un pas libre déplacé, puis devenu protégé (chaque cas) → 22023 Schutz, rien n'écrit ; redevenu libre → écrit", async () => {
    await schalter({ [CLE]: "an" });
    const { id, nr } = fall("Neutral X");
    const m = await modell(id);
    const r = await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, m.version);
    expect(r, J(r)).toMatchObject({ ablauf_id: id });
    for (const t of FAELLE) {
      await titelSetzen(id, nr, t);
      const v = (await eins("select max(version) v from public.netz_reglage_versionen where ablauf_id = $1 and nr = $2", [id, nr])).v;
      const vor = await stand();
      expect(await zurueck(v), t).toMatch(/^22023 Schutz/);
      expect(await stand(), `${t} : rien écrit`).toEqual(vor);
    }
    const v = (await eins("select max(version) v from public.netz_reglage_versionen where ablauf_id = $1 and nr = $2", [id, nr])).v;
    await titelSetzen(id, nr, "Neutral X");
    const z = await zurueck(v);
    expect(z, J(z)).toMatchObject({ version: v + 1, ablauf_id: id });
    expect((await modell(id)).schritte[nr - 1].funktion_id).toBe("m14_a");
  });
  it("VERS une fonction « Løhnbüro » : écrit, rejugé, annulé (22023) ; schutz_extra → 22023", async () => {
    await schalter({ [CLE]: "an" });
    const { id, nr } = fall("Neutral Y");
    const vor = await stand();
    expect(await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_l" }, (await modell(id)).version)).toMatch(/^22023 Schutz \(paie\)/);
    expect(await stand()).toEqual(vor);
    await q("update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', $1::jsonb) where id = 1", [J([`${id}#${nr}`])]);
    expect(await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, (await modell(id)).version)).toMatch(/^22023 Schutz \(extra\)/);
    expect(await stand()).toEqual(vor);
    await q("update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', '[]'::jsonb) where id = 1");
  });
});

describe("④ F1-bis-c : classes de table lues même avec netz:schutz_erweitert_1202 AUS", () => {
  it("un pas libre classé « geld » dans la table → 22023 (100010 : null) ; « frei » de la table ne change rien", async () => {
    await schalter({ [CLE]: "an" });
    await ohne("netz:schutz_erweitert_1202");
    const { id, nr, titel } = fall("Neutral Y");
    expect(await schutz(id, nr)).toBeNull();
    await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('schritt', $1, 'geld', 'Banc M14', md5($2))
      on conflict (art, element) do update set kategorie = 'geld', fingerabdruck = excluded.fingerabdruck`, [`${id}#${nr}`, `m14_a|${titel}`]);
    expect((await altesUrteil([[id, nr]]))[0], "100010").toBeNull();
    expect(await schutz(id, nr)).toBe("geld");
    const vor = await stand();
    expect(await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert: "m14_b" }, (await modell(id)).version)).toMatch(/^22023 Schutz \(geld\)/);
    expect(await stand()).toEqual(vor);
    await q("update public.netz_schutz_klassen set kategorie = 'frei' where art = 'schritt' and element = $1", [`${id}#${nr}`]);
    expect(await schutz(id, nr)).toBeNull();
  });
});

describe("⑤ pas libres : déplacés, et leur retour", () => {
  it("« Material sichten », « Wagen prüfen » : écrit puis zurueck écrit", async () => {
    await schalter({ [CLE]: "an" });
    for (const t of FREI) {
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
});

describe("⑥ corps, droits, inverse", () => {
  it("prosrc = le fichier ; anwenden / zurueck = 100010 ; mêmes droits ; search_path '' ; 0 DELETE / DROP ; aucun déclencheur", async () => {
    expect(await prosrc("schutz")).toBe(korpusAusDatei(MIG, NAMEN.schutz));
    for (const k of ["anwenden", "zurueck"]) expect(await prosrc(k), k).toBe(korpusAusDatei(MIG_ALT, NAMEN[k]));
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
  it("inverse : refusé 55000 sous la clé ; aller → retour (corps de 100010 À L'OCTET, mêmes droits) → re-aller", async () => {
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
