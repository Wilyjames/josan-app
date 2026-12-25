// ============================================================
//  AUTO-1214 · HOTFIX 20261214120800 (DOK 14.12, 22:36Z) — la Zwilling-Steuerung relit tout le catalogue en UNE requête.
//  Deux mondes PGlite sur l'arbre ENTIER : HIER (sans 120800) et HEUTE (avec), le MÊME état posé dans les deux, cinq états :
//   S0 clés AUS · S1 clé maîtresse AN · S2 AN + réglage Selbstständigkeit riche (nouvelles versions global/Bereich, Bereich « wie
//   überall » = null, Projekte) + réglages ligne par ligne (paie, Geld, Projekte, ligne à seuil Stufe 5) + mesures · S3 S2 + clé
//   Stufe 5 AN · S4 S3 clé maîtresse AUS.
//   ① pour chaque état : le JSON de zwilling_regler_lesen() et de zwilling_autonomie_lesen() (compte GF) est ÉGAL, au caractère
//   ② pour chaque état, dans HEUTE : zwilling_autonomie_stufen() rend, pour CHAQUE ligne du catalogue, la même (stufe, grenze) que
//      zwilling_autonomie_stufe(id) / zwilling_autonomie_grenze(id) — et autant de lignes que le catalogue
//   ③ le fichier : additif (aucun DELETE, aucune table), la paie (lohn 1) intacte, droits service_role, inverse = les corps d'hier
//   ④ l'inverse rend la base d'hier : les deux lectures redeviennent celles de HIER, la fonction et l'index disparaissent
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const MIG = "20261214120800_regler_schnell.sql";
const J = JSON.stringify;
const LOHN_REGELN = ["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen"];
let HIER, HEUTE;

const helfer = (db) => {
  const q = async (s, p) => (await db.query(s, p)).rows;
  const setze = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const lesen = async (fn) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(`select public.${fn}() r`))[0].r;
      await db.exec("commit");
      return J(r);
    } catch (e) { await db.exec("rollback"); return `FEHLER ${e.code}`; }
  };
  return { q, setze, lesen };
};

async function zeilenWahl(q) {   // des lignes qui touchent chaque branche du calcul
  const eins = async (sql) => ((await q(sql))[0] || {}).id;
  return {
    lohn: await eins("select id from public.zwilling_katalog where modul = 'lohn' order by id limit 1"),
    lohnregel: await eins(`select k.id from public.zwilling_katalog k join public.zwilling_anker a on a.katalog_id = k.id and a.art = 'regel'
      and a.element in (${LOHN_REGELN.map((x) => `'${x}'`).join(", ")}) where k.modul <> 'lohn' order by k.id limit 1`),
    geld: await eins("select id from public.zwilling_katalog where domaene = 'geld' and art = 'aktion' order by id limit 1"),
    projekt: await eins("select id from public.zwilling_katalog where modul in ('projekte', 'projektierung') order by id limit 1"),
    projektAnker: await eins("select k.id from public.zwilling_katalog k join public.zwilling_anker a on a.katalog_id = k.id where a.element ~ '^(nachtrag|lv_|abruf)' order by k.id limit 1"),
    schwelle: await eins("select k.id from public.zwilling_katalog k join public.zwilling_anker a on a.katalog_id = k.id where (a.art = 'regel' and a.element in ('aufgabe_ueberfaellig', 'nachweis_laeuft_ab')) or (a.art = 'modell' and a.element = 'nachtrag') order by k.id limit 1"),
    inhaberin: await eins("select id from public.zwilling_katalog where herkunft = 'inhaberin' and art = 'aktion' order by id limit 1"),
    keineAktion: await eins("select id from public.zwilling_katalog where art <> 'aktion' order by id limit 1"),
    planung: await eins("select id from public.zwilling_katalog where domaene = 'planung' and art = 'aktion' order by id limit 1"),
  };
}

async function zustand(db, n, Z) {   // le MÊME état, posé dans un monde
  const { q, setze } = helfer(db);
  const basis = { "zwilling:regler_1213": "an", "tagesbericht:modul": "an" };
  if (n === 0) return setze({ ...basis, "zwilling:autopilot_1214": "aus" });
  if (n === 1) return setze({ ...basis, "zwilling:autopilot_1214": "an" });
  if (n === 2) {
    await q(`insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values
      ('global', 3, 2, 'Banc'), ('planung', 5, 1, 'Banc'), ('geld', null, 1, 'Banc'), ('terrain', 2, 1, 'Banc'), ('terrain', null, 2, 'Banc'),
      ('projekte', 1, 2, 'Banc'), ('kommunikation', 4, 1, 'Banc')`);
    for (const [id, s] of [[Z.lohn, 5], [Z.geld, 5], [Z.projekt, 4], [Z.schwelle, 5], [Z.inhaberin, 3], [Z.lohnregel, 4], [Z.planung, 1]]) {
      if (id) await q("insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values ($1, $2, now(), $3) on conflict (katalog_id) do update set stufe = excluded.stufe", [id, s, KONTEN.chefin.sub]);
    }
    for (const id of [Z.planung, Z.geld].filter(Boolean)) for (let i = 0; i < 12; i += 1) await q("insert into public.zwilling_autonomie_messung (katalog_id, ergebnis) values ($1, $2)", [id, i % 6 ? "ausgefuehrt" : "korrigiert"]);
    return setze({ ...basis, "zwilling:autopilot_1214": "an" });
  }
  if (n === 3) return setze({ ...basis, "zwilling:autopilot_1214": "an", "zwilling:stufe5_1213": "an" });
  return setze({ ...basis, "zwilling:autopilot_1214": "aus", "zwilling:stufe5_1213": "an" });
}

const STAENDE = [];
beforeAll(async () => {
  HIER = await weltAufbauen({ ohne: [MIG, "20261217200000_fix_profile_sicht.sql", "20261222122000_perf_zwilling_regler_lesen_1222.sql"] });   // P1 (24.12) : 122000 se pose sur le corps de 120800, absent de HIER.  C7 (17.12) : FIX-PROFILS lot 1 repart du corps de 120800 ; HIER = l'arbre sans 120800 ni ce qui s'y pose (clé AUS : même sortie, banc fix-profils ①)
  HEUTE = await weltAufbauen({});
  const dbA = HIER.db || HIER, dbB = HEUTE.db || HEUTE;
  const Z = await zeilenWahl(helfer(dbB).q);
  for (const n of [0, 1, 2, 3, 4]) {
    await zustand(dbA, n, Z); await zustand(dbB, n, Z);
    const a = helfer(dbA), b = helfer(dbB);
    const zeilen = await b.q(`select k.id, public.zwilling_autonomie_stufe(k.id) s, public.zwilling_autonomie_grenze(k.id) g, x.stufe xs, x.grenze xg
      from public.zwilling_katalog k left join public.zwilling_autonomie_stufen() x on x.katalog_id = k.id order by k.id`);
    STAENDE.push({ n, Z, regler: [await a.lesen("zwilling_regler_lesen"), await b.lesen("zwilling_regler_lesen")],
      autonomie: [await a.lesen("zwilling_autonomie_lesen"), await b.lesen("zwilling_autonomie_lesen")],
      zeilen, anzahl: Number((await b.q("select count(*) n from public.zwilling_autonomie_stufen()"))[0].n),
      katalog: Number((await b.q("select count(*) n from public.zwilling_katalog"))[0].n) });
  }
}, 1800000);

// P1 (24.12) : seule différence, vue champ par champ : « verlauf[].am » des lignes nées des migrations porte l'heure où CHAQUE monde a été
// construit (deux mondes, deux heures). L'heure devient son rang dans la réponse (la 1re, la 2e …) ; tout le reste reste égal au caractère.
// Z3 (25.12.) : dasselbe für die Fristen, die eine Migration setzt : ihre Kennung ist gewürfelt, ihr « geaendert_am » die Bauzeit. Auch sie werden zum Rang.
const ohneBauzeit = (t) => { const rang = (r, z) => { if (!r.has(z)) r.set(z, r.size + 1); return r.get(z); }, zeit = new Map(), kenn = new Map();
  return t.replace(/"(am|geaendert_am)":\s*"(\d{4}-[^"]*)"/g, (_, f, z) => `"${f}":"Zeit ${rang(zeit, z)}"`).replace(/"id":\s*"([0-9a-f]{8}-[0-9a-f-]{27})"/g, (_, z) => `"id":"Kennung ${rang(kenn, z)}"`); };

describe("HOTFIX 120800 — la Zwilling-Steuerung, même réponse, en une requête", () => {
  it("① le JSON des deux lectures est égal au caractère, dans les cinq états", () => {
    expect(STAENDE).toHaveLength(5);
    for (const s of STAENDE) {
      expect(s.regler[0].startsWith("FEHLER"), `S${s.n} regler`).toBe(false);
      expect(s.autonomie[0].startsWith("FEHLER"), `S${s.n} autonomie`).toBe(false);
      expect(ohneBauzeit(s.regler[1]), `S${s.n} zwilling_regler_lesen`).toBe(ohneBauzeit(s.regler[0]));
      expect(s.autonomie[1], `S${s.n} zwilling_autonomie_lesen`).toBe(s.autonomie[0]);
    }
    expect(new Set(STAENDE.map((s) => s.autonomie[1])).size).toBeGreaterThanOrEqual(3);   // les états diffèrent vraiment
  });
  it("② pour chaque ligne du catalogue : (stufe, grenze) ensembliste = ligne à ligne, dans les cinq états", () => {
    for (const s of STAENDE) {
      expect(s.anzahl, `S${s.n}`).toBe(s.katalog);
      expect(s.katalog).toBeGreaterThan(1000);
      const ab = s.zeilen.filter((z) => z.s !== z.xs || z.g !== z.xg);
      expect(ab, `S${s.n}`).toEqual([]);
    }
    const s3 = STAENDE[3], wert = (id) => s3.zeilen.find((z) => z.id === id);
    expect(wert(s3.Z.lohn)).toMatchObject({ s: 1, g: 1 });                // paie : plafond 1, réglée à 5 → 1
    if (s3.Z.lohnregel) expect(wert(s3.Z.lohnregel).g).toBe(2);
    if (s3.Z.schwelle) expect(wert(s3.Z.schwelle).g).toBe(5);             // Stufe 5 AN : la ligne à seuil monte à 5
    expect(STAENDE[1].zeilen.find((z) => z.id === s3.Z.geld).g).toBe(4);  // clé AN : plus de plafond Geld
    expect(STAENDE[0].zeilen.find((z) => z.id === s3.Z.geld).g).toBe(3);  // clé AUS : Geld 3
  });
  it("③ le fichier : additif, paie intacte, droits, inverse", () => {
    const m = fs.readFileSync(`supabase/migrations/${MIG}`, "utf8").replace(/--[^\n]*/g, "");
    expect(m).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b|create table|alter table/i);
    expect(m).toMatch(/when z\.modul = 'lohn' then 1/);
    expect(m).toMatch(/revoke all on function public\.zwilling_autonomie_stufen\(\) from public, anon, authenticated;\ngrant execute on function public\.zwilling_autonomie_stufen\(\) to service_role;/);
    const inv = fs.readFileSync(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`, "utf8").replace(/--[^\n]*/g, "");
    expect(inv).toMatch(/drop function if exists public\.zwilling_autonomie_stufen\(\);/);
    expect(inv).not.toMatch(/\bdelete\b|\btruncate\b/i);
  });
  it("④ l'inverse rend les lectures d'hier, au caractère", async () => {
    const dbB = HEUTE.db || HEUTE, b = helfer(dbB);
    const vor = [await b.lesen("zwilling_regler_lesen"), await b.lesen("zwilling_autonomie_lesen")];
    await dbB.exec(__anwenden(() => fs.readFileSync(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`, "utf8")));
    expect([await b.lesen("zwilling_regler_lesen"), await b.lesen("zwilling_autonomie_lesen")]).toEqual(vor);
    expect((await b.q("select to_regprocedure('public.zwilling_autonomie_stufen()') is null f, to_regclass('public.zwilling_anker_katalog_idx') is null i"))[0]).toEqual({ f: true, i: true });
  }, 600000);
});
