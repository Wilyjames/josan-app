// ============================================================
//  M10 (04.12) — LOT T1 « LE FIL EST COUPÉ » : LA FIN OBSERVÉE DES ABLÄUFE DÉMARRÉS PAR LE NETZ (clé SERVEUR netz:schritt_ende_1204 ;
//  migrations 20261204200400 / 200410 / 200420). Banc PGlite.
//   ① AUS (clé absente) : prosrc de netz_motor_ticken / netz_motor_fakt_da / tagesbericht_netz_lage = la migration ; SANS les lignes
//      « -- lot T1 » : le corps en vigueur d'hier (G2 100050, T2 200230, 900100), md5 ; le MÊME scénario sur l'arbre SANS les trois
//      migrations T1 : mêmes gestes, mêmes étapes, mêmes compteurs ; les RPC neuves 55000 ; la lage = celle d'hier.
//   ② AN : départ par le Netz → « Erledigt » du porteur (le seul porteur ou la Leitung ; 42501 sinon) → relais → condition de fin du
//      CATALOGUE observée (Glocke) → étape fermée, dernière étape → Ablauf fini (netz_schritt_ende_fertig, la lage, le fait ENDE de
//      netzLauf.dossierFakten) → la proposition `ende:` démarrée au niveau 3 ; « melden » reçu au niveau 3 → étape fermée ; condition
//      de chaîne (bedingung:) faux / vrai / null ; argent : fermeture PROPOSÉE (≤ 1), jamais exécutée ; paie : jamais suivie.
//   ④ temps au volume netz-perf (5545 étapes, 510 ouvertes) : AUS / AN, et AN au pire (toutes les étapes ouvertes démarrées par le
//      Netz, chacune avec une condition de fin — Glocke ou chaîne —, un « melden » sur deux) : un passage < 1 s.
//   ③ le catalogue du serveur = KATALOG (katalog.js) clé par clé ; aucune table de paie dans les migrations ; inverses.
//  DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { KATALOG } from "../katalog.js";
import { dossierFakten } from "../netzLauf.js";
import { netzVolumen } from "./_netz-volumen.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:schritt_ende_1204";
const VW = KONTEN.teamleiter.sub;
const EL = KONTEN.einsatzleiter.sub;
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const T1 = ["20261204200400_netz_schritt_ende.sql", "20261204200410_netz_motor_t1.sql", "20261204200420_netz_lage_t1.sql"];
const MIG = T1.map((f) => lies(`supabase/migrations/${f}`));
const G2 = lies("supabase/migrations/20261204100050_netz_eskalation.sql");
const T2 = lies("supabase/migrations/20261204200230_netz_motor_t2.sql");
const LAGE = lies("supabase/migrations/20261129900100_netz_lage_ohne_titel.sql");
const INV = ["20261204200400_netz_schritt_ende_inverse.sql", "20261204200410_netz_motor_t1_inverse.sql", "20261204200420_netz_lage_t1_inverse.sql"]
  .map((f) => lies(`supabase/rollback/${f}`));
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); if (i < 0) return null; const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohneT1 = (s) => s.split("\n").filter((z) => !/-- lot T1/.test(z)).join("\n");
const OBJ_K = `k${md5("kette-banc-1").slice(0, 19)}`;

/** [id, étapes, catégorie de garde-fou] — chaque étape classée (sinon « neu » : ≤ 1) */
const ABLAEUFE = [
  ["unterweisung_schulung", [{ nr: 1, funktion_id: "verwaltung", titel: "Termin sichten", frist_werktage: 2 }, { nr: 2, funktion_id: "einsatzleitung", titel: "Unterlagen sichten", frist_werktage: 2 }], "frei"],
  ["folge_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Nachbereiten", frist_werktage: 2 }], "frei"],
  ["melde_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Sichten", frist_werktage: 2 }], "frei"],
  ["neueinstellung", [{ nr: 1, funktion_id: "verwaltung", titel: "Vorbereiten", frist_werktage: 2 }, { nr: 2, funktion_id: "verwaltung", titel: "Anlegen", frist_werktage: 2 }], "frei"],
  ["kaution_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Kaution auszahlen", frist_werktage: 2 }], "frei"],   // argent : par les mots (netz_motor_schutz → geld)
  ["lohn_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Abrechnen", frist_werktage: 2 }], "paie"],
];

async function welt({ ohne = [] } = {}) {
  const db = await weltAufbauen({ ohne });
  const Q = async (sql, p) => (await db.query(sql, p)).rows;
  const E1 = async (sql, p) => (await Q(sql, p))[0];
  const ALS = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await Q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await Q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an",
      "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an" })]);
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  const klasse = (art, element, kat, fp) => Q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, $3, 'Banc T1', md5($4)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, kat, fp]);
  for (const [id, schritte, kat] of ABLAEUFE) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, id, J(schritte)]);
    await klasse("ablauf", id, kat, id);
    for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, kat, `${s.funktion_id}|${s.titel}`);
  }
  await Q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('signal', 'ende:unterweisung_schulung', 'frei', 'Banc T1', null)
    on conflict (art, element) do update set kategorie = 'frei'`);   // le signal de la suite, classé (sinon « neu » : ≤ 1)
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 20, max_glocken_pro_lauf: 20 })])).toMatchObject({ version: 2 });
  for (const [id] of ABLAEUFE) for (const a of ["starten", "schliessen", "weitergeben"]) {
    await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, 3, 'banc') r", [id, a]);
  }
  await Q("update public.netz_motor_uhr set an_seit = now() - interval '1 day', echt_seit = now() - interval '1 day', stufen_seit = now() - interval '1 day', letzter_lauf = now(), letzter_modus = 'echt' where id = 1");
  return { db, Q, E1, ALS };
}

const neuVorgang = (W, ablauf, nr, anlass, signal, traeger) => W.E1(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, frist, eroeffnet_am)
  values ($1, $2, $3, $4, 'motor', 'verwaltung', $5, current_date + 5, now() - interval '1 hour') returning id`, [ablauf, nr, anlass, signal, traeger]);
const ticken = (W) => W.E1("select public.netz_motor_ticken() r");
const stand = async (W) => (await W.Q(`select ablauf_id || '#' || nr || '|' || anlass || '|' || stand || '|' || coalesce(grund, '-') z from public.netz_motor_vorgaenge
  order by ablauf_id, nr, anlass`)).map((x) => x.z);
const gesten = async (W) => (await W.Q(`select regexp_replace(schluessel, '[0-9a-f]{8}-[0-9a-f-]{27}', 'ID', 'g') || '|' || aktion || '|' || ablauf_id || '#' || coalesce(nr, 0) || '|' || zustand || '|' || stufe || '|' || coalesce(grund, '-') z
  from public.netz_motor_aktionen where not simuliert order by ablauf_id, nr, aktion, schluessel`)).map((x) => x.z);

/** Le scénario commun (AN et AUS) : les mêmes faits ; seule la clé change ce que le moteur en fait. */
async function szenario(W, { an }) {
  if (an) await W.Q("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [CLE]);
  const r = {};
  r.us1 = (await neuVorgang(W, "unterweisung_schulung", 1, "obj1", null, VW)).id;
  r.melde = (await neuVorgang(W, "melde_ablauf", 1, "obj2", null, VW)).id;
  r.geld = (await neuVorgang(W, "kaution_ablauf", 1, "obj3", null, VW)).id;
  r.ne2 = (await neuVorgang(W, "neueinstellung", 2, `aufnahme:${OBJ_K}`, "kette:aufnahme", VW)).id;
  await W.Q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value",
    [J([{ id: "kette-banc-1", kette: "aufnahme", schritte: [{ code: "stammdaten_anlegen", stand: "offen" }] }])]);
  r.lauf1 = await ticken(W);
  r.nachLauf1 = await stand(W);
  // « Erledigt » : un autre que le porteur (refusé), puis le porteur
  r.fremd = await W.ALS("einsatzleiter", "select public.netz_schritt_erledigt($1) r", [r.us1]);
  r.erledigt = await W.ALS("teamleiter", "select public.netz_schritt_erledigt($1) r", [r.us1]);
  r.lauf2 = await ticken(W);   // le relais (niveau 3) ouvre l'étape 2
  r.us2 = (await W.E1("select id from public.netz_motor_vorgaenge where ablauf_id = 'unterweisung_schulung' and nr = 2")) || null;
  // les faits de fin : la Glocke du catalogue (étape 2), un « melden » reçu au niveau 3 (melde_ablauf, geld_ablauf), la Kette faite
  await W.Q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'schulung_angekuendigt', 'Banc', 'obj1')", [EL]);
  for (const [ab, an_] of [["melde_ablauf", "x_gemeldet:obj2"], ["kaution_ablauf", "x_gemeldet:obj3"]]) {
    await W.Q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, automatisch_am, automatisch_grund)
      values ('melden', $1, 1, $2, 'glocke:x_gemeldet', 1, 'automatisch', now(), 'stufe3')`, [ab, an_]);
  }
  r.lauf3 = await ticken(W);
  r.nachLauf3 = await stand(W);
  r.gestenLauf3 = await gesten(W);
  r.fertig = an ? await W.E1("select public.netz_schritt_ende_fertig() r") : null;
  r.lage = await W.E1("select public.tagesbericht_netz_lage(now()) r");
  // la suite : la proposition `ende:` (ce que la fonction edge écrit du fait ENDE et du câblage)
  await W.Q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe)
    values ('starten', 'folge_ablauf', null, 'unterweisung_schulung:obj1', 'ende:unterweisung_schulung', 1)`);
  await W.Q("update public.app_state set value = $1 where key = 'state:ketten'",
    [J([{ id: "kette-banc-1", kette: "aufnahme", schritte: [{ code: "stammdaten_anlegen", stand: "erledigt" }] }])]);
  r.lauf4 = await ticken(W);
  r.lauf5 = await ticken(W);
  r.ende = await stand(W);
  r.gesten = await gesten(W);
  return r;
}

describe("① clé AUS : le moteur, ses jugements et la lage d'hier, à l'octet", () => {
  let W; let B; let A; let H;
  beforeAll(async () => {
    W = await welt();
    B = await welt({ ohne: T1 });
    A = await szenario(W, { an: false });
    H = await szenario(B, { an: false });
  }, 900_000);
  afterAll(async () => { await W?.db.close(); await B?.db.close(); });

  it("prosrc = la migration ; sans les lignes « -- lot T1 » : le corps en vigueur d'hier (md5) — G2 100050, T2 200230, 900100", async () => {
    const pro = async (sig) => (await W.E1("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).s;
    const paare = [["public.netz_motor_ticken()", "netz_motor_ticken", MIG[1], G2], ["public.netz_motor_fakt_da(text, text, jsonb)", "netz_motor_fakt_da", MIG[1], T2],
      ["public.tagesbericht_netz_lage(timestamptz)", "tagesbericht_netz_lage", MIG[2], LAGE]];
    for (const [sig, name, neu, alt] of paare) {
      const jetzt = await pro(sig);
      expect(jetzt, name).toBe(korpus(neu, name));
      expect(md5(ohneT1(jetzt)), name).toBe(md5(korpus(alt, name)));
      expect(jetzt.split("\n").filter((z) => /-- lot T1/.test(z)).length, name).toBeGreaterThan(0);
      expect(md5(ohneT1(jetzt))).toBe(md5((await B.E1("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).s));
    }
  });
  it("les lignes « -- lot T1 » ne lisent rien hors clé (chaque branche gardée par v_t1 / netz_schritt_ende_an())", async () => {
    const t = (await W.E1("select prosrc s from pg_proc where oid = 'public.netz_motor_ticken()'::regprocedure")).s.split("\n").filter((z) => /-- lot T1/.test(z));
    const offen = t.filter((z) => /select|public\./.test(z) && !/v_t1|^\s+(v_melden|v_katalog|v_lage|from|group|jsonb_agg|then substr|if exists|where)/.test(z));
    expect(offen).toEqual([]);
  });
  it("même scénario, avec et sans les migrations T1 : mêmes étapes, mêmes gestes, mêmes compteurs de passage, même lage", () => {
    for (const k of ["lauf1", "lauf2", "lauf3", "lauf4", "lauf5"]) expect(J(A[k]), k).toBe(J(H[k]));
    expect(A.nachLauf1).toEqual(H.nachLauf1);
    expect(A.nachLauf3).toEqual(H.nachLauf3);
    expect(A.ende).toEqual(H.ende);
    expect(A.gesten).toEqual(H.gesten);
    expect(J(A.lage.r)).toBe(J(H.lage.r));
    // hier : l'étape démarrée par le Netz n'est jamais fermée sur sa condition de fin, ni par un « melden »
    expect(A.ende).toContain("unterweisung_schulung#1|obj1|offen|-");
    expect(A.ende).toContain("melde_ablauf#1|obj2|offen|-");
  });
  it("les RPC neuves refusent (55000) ; netz_motor_fakt_da `ende:` / `bedingung:` : false / null comme hier", async () => {
    expect(A.erledigt).toMatch(/^55000 /);
    expect(await W.ALS("chefin", "select public.netz_schritt_ende_lesen() r")).toMatch(/^55000 /);
    expect((await W.E1("select public.netz_motor_fakt_da('ende:unterweisung_schulung', 'unterweisung_schulung:obj1', '{}'::jsonb) r")).r).toBe(false);
    expect((await W.E1(`select public.netz_motor_fakt_da('bedingung:aufnahme.stammdaten_angelegt', $1, '{}'::jsonb) r`, [`aufnahme.stammdaten_angelegt:${OBJ_K}`])).r).toBe(null);
  });
});

describe("② clé AN : la fin observée, le relais, l'Ablauf suivant", () => {
  let W; let S;
  beforeAll(async () => { W = await welt(); S = await szenario(W, { an: true }); }, 900_000);
  afterAll(async () => { await W?.db.close(); });

  it("« Erledigt » : un autre que le porteur → 42501 ; le porteur → l'étape fermée (erledigt), une ligne de journal, le relais", () => {
    expect(S.fremd).toMatch(/^42501 /);
    expect(S.erledigt).toMatchObject({ vorgang: S.us1, zustand: "ausgefuehrt", stand: "geschlossen" });
    expect(S.gesten.filter((g) => /^erledigt:vorgang:ID:\d+\|schliessen\|unterweisung_schulung#1\|ausgefuehrt\|1\|erledigt$/.test(g))).toHaveLength(1);
    expect(S.gesten).toContain("weitergeben:ID|weitergeben|unterweisung_schulung#2|ausgefuehrt|3|-");
    expect(S.us2).not.toBeNull();
  });
  it("la condition de fin du CATALOGUE (Glocke schulung_angekuendigt) ferme l'étape 2 au niveau 3 ; la dernière : l'Ablauf est fini", () => {
    expect(S.nachLauf3).toContain("unterweisung_schulung#2|obj1|geschlossen|fakt_da");
    expect(S.fertig.r).toEqual([{ id: "funktion_folge:melde_ablauf:obj2", kette: "funktion_folge",
      kontext: { folge: { modell: { id: "melde_ablauf" } } }, schritte: [{ code: "folge_1", stand: "erledigt" }] }, { id: "funktion_folge:unterweisung_schulung:obj1", kette: "funktion_folge",
      kontext: { folge: { modell: { id: "unterweisung_schulung" } } }, schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "erledigt" }] }]);
  });
  it("la lage porte le dossier fini ; netzLauf en tire le fait ENDE (`ende:unterweisung_schulung`, objet obj1)", () => {
    const d = S.lage.r.dossiers.find((x) => x.modell === "unterweisung_schulung");
    expect(d).toMatchObject({ anlass: "obj1", abgebrochen: false });
    expect(dossierFakten(S.lage.r.dossiers).fakten).toContainEqual({ quelle: "ende", typ: "unterweisung_schulung", objekt: "obj1" });
  });
  it("la proposition `ende:` démarre l'Ablauf suivant au niveau 3 (netz_motor_fakt_da `ende:` vrai sans dossier)", () => {
    expect(S.ende).toContain("folge_ablauf#1|unterweisung_schulung:obj1|offen|-");
    expect(S.gesten.some((g) => /\|starten\|folge_ablauf#1\|ausgefuehrt\|3\|/.test(g))).toBe(true);
  });
  it("« melden » reçu au niveau 3 : l'étape suivie est FERMÉE (fakt_da), exécutée au niveau 3", () => {
    expect(S.nachLauf3).toContain("melde_ablauf#1|obj2|geschlossen|fakt_da");
    expect(S.gesten).toContain("schliessen:vorgang:ID|schliessen|melde_ablauf#1|ausgefuehrt|3|fakt_da");
  });
  it("argent : la même fermeture est PROPOSÉE à la Leitung (niveau 1), jamais exécutée ; l'étape reste ouverte", () => {
    expect(S.gesten).toContain("schliessen:vorgang:ID|schliessen|kaution_ablauf#1|vorgeschlagen|1|fakt_da");
    expect(S.ende).toContain("kaution_ablauf#1|obj3|offen|-");
  });
  it("condition de chaîne : Kette pas faite → rien ; faite → fermeture (fakt_da) PROPOSÉE (garde-fou person de neueinstellung : ≤ 1) ; objet inconnu → null", async () => {
    expect(S.nachLauf3).toContain(`neueinstellung#2|aufnahme:${OBJ_K}|offen|-`);
    expect(S.gestenLauf3.filter((g) => g.includes("neueinstellung"))).toEqual([]);
    expect(S.gesten).toContain("schliessen:vorgang:ID|schliessen|neueinstellung#2|vorgeschlagen|1|fakt_da");
    expect(S.ende).toContain(`neueinstellung#2|aufnahme:${OBJ_K}|offen|-`);
    expect((await W.E1("select public.netz_schritt_ende_bedingung('aufnahme.stammdaten_angelegt', $1, '{}'::jsonb) r", [`k${"0".repeat(19)}`])).r).toBe(null);
    expect((await W.E1("select public.netz_schritt_ende_bedingung('aufnahme.stammdaten_angelegt', 'kein-objekt', '{}'::jsonb) r")).r).toBe(null);
    expect((await W.E1("select public.netz_schritt_ende_bedingung('aufnahme.stammdaten_angelegt', $1, '{}'::jsonb) r", [OBJ_K])).r).toBe(true);
  });
  it("paie : une étape de paie n'est jamais suivie (netz_motor_vorgang_oeffnen → null) — pas de geste, pas d'« Erledigt »", async () => {
    expect((await W.E1("select public.netz_motor_vorgang_oeffnen('lohn_ablauf', 1, 'obj9', null, 'motor', null) r")).r).toBe(null);
    expect(S.gesten.filter((g) => g.includes("lohn_ablauf"))).toEqual([]);
  });
  it("netz_schritt_ende_lesen (Leitung) : la condition effective par étape, sa source ; un autre profil → 42501", async () => {
    const r = await W.ALS("chefin", "select public.netz_schritt_ende_lesen() r");
    expect(Object.keys(r.schritt_ende)).toHaveLength(21);
    expect(r.schritt_ende["unterweisung_schulung#2"]).toMatchObject({ quelle: "glocke:schulung_angekuendigt", herkunft: "katalog", lesbar: "ja" });
    expect(r.schritt_ende["neueinstellung#2"]).toMatchObject({ quelle: "bedingung:aufnahme.stammdaten_angelegt", lesbar: "kette" });
    expect(await W.ALS("ma", "select public.netz_schritt_ende_lesen() r")).toMatch(/^42501 /);
  });
  it("temps : un passage du moteur (clé AN) — mesuré, sous 1 s sur ce petit monde", async () => {
    const t = performance.now(); await ticken(W); const ms = performance.now() - t;
    console.log(`[schritt_ende] passage AN : ${ms.toFixed(0)} ms`);
    expect(ms).toBeLessThan(1000);
  });
});

describe("③ le catalogue, la paie, les inverses", () => {
  it("netz_schritt_ende_katalog() = KATALOG (katalog.js) clé par clé : quelle, wenn ; pour une condition de chaîne, kette et schritt", () => {
    const s = MIG[0]; const a = s.indexOf("select '{", s.indexOf("function public.netz_schritt_ende_katalog")) + 8;
    const kat = JSON.parse(s.slice(a, s.indexOf("}'::jsonb", a) + 1));
    const code = {};
    for (const m of KATALOG) for (const st of m.schritte || []) if (st.ende) {
      code[`${m.id}#${st.nr}`] = st.ende.startsWith("bedingung:") ? { quelle: st.ende, wenn: "da", kette: st.kette, schritt: st.ketteSchritt } : { quelle: st.ende, wenn: "da" };
    }
    expect(Object.keys(code)).toHaveLength(21);
    expect(kat).toEqual(code);
  });
  it("aucune table de paie lue ; aucun DELETE ; aucune table neuve", () => {
    for (const s of MIG) {
      const code = s.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/(from|join|update|into)\s+public\.(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|mitarbeiter)/i);
      expect(code).not.toMatch(/\bdelete\s+from\b/i);
      expect(code).not.toMatch(/create\s+table/i);
    }
  });
  it("inverses : 55000 sous la clé ; 200410 / 200420 rendent les corps d'hier à l'octet", () => {
    for (const s of INV) expect(s).toMatch(/netz:schritt_ende_1204' = 'an'[\s\S]*55000/);
    expect(korpus(INV[1], "netz_motor_ticken")).toBe(korpus(G2, "netz_motor_ticken"));
    expect(korpus(INV[1], "netz_motor_fakt_da")).toBe(korpus(T2, "netz_motor_fakt_da"));
    expect(korpus(INV[2], "tagesbericht_netz_lage")).toBe(korpus(LAGE, "tagesbericht_netz_lage"));
  });
});

describe("④ temps au volume netz-perf", () => {
  let V; let vol;
  const messung = [];
  beforeAll(async () => {
    V = await weltAufbauen();
    vol = await netzVolumen(V);
  }, 1_800_000);
  afterAll(async () => {
    const z = `[schritt_ende] volume ${J(vol && vol.n)} ; passage (ms, meilleur de 2) ${messung.join(" · ")}`;
    console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n");
    await V?.close();
  });
  const q = async (sql, p) => (await V.query(sql, p)).rows;
  const zeit = async (fn, n = 2) => { let best = Infinity; for (let i = 0; i < n; i += 1) { const t = performance.now(); await fn(); best = Math.min(best, performance.now() - t); } return Math.round(best * 10) / 10; };
  const tick = (vorher) => zeit(async () => {
    await q("begin");
    try { await vorher(); await q("select public.netz_motor_ticken()"); } finally { await q("rollback"); }
  });
  const an = () => q("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [CLE]);
  it("AUS / AN / AN au pire : un passage du moteur < 1 s", async () => {
    await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);
    await tick(async () => {});   // mise en route (caches du plan), non comptée
    const aus = await tick(async () => {});
    const anMs = await tick(an);
    const pire = await tick(async () => {
      await an();
      // le pire : chaque étape ouverte est démarrée par le Netz et porte une condition du catalogue (un catalogue de banc, le temps
      // de la transaction : Glocke pour les étapes paires, chaîne pour les impaires) ; un « melden » reçu pour une sur deux
      const offen = await q("select ablauf_id, nr from public.netz_motor_vorgaenge where stand = 'offen' group by 1, 2");
      const kat = Object.fromEntries(offen.map((o, i) => [`${o.ablauf_id}#${o.nr}`, i % 2 === 0 ? { quelle: "glocke:aufgabe_erinnerung", wenn: "da" }
        : { quelle: "bedingung:aufnahme.stammdaten_angelegt", wenn: "da", kette: "aufnahme", schritt: "stammdaten_anlegen" }]));
      await q(`create or replace function public.netz_schritt_ende_katalog() returns jsonb language sql immutable security definer set search_path = '' as $k$ select '${J(kat).replace(/'/g, "''")}'::jsonb $k$`);
      await q("update public.netz_motor_vorgaenge set herkunft = 'motor' where stand = 'offen'");
      await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, automatisch_am, automatisch_grund)
        select 'melden', v.ablauf_id, v.nr, 'x_gemeldet:' || v.anlass, 'glocke:x_gemeldet', 1, 'automatisch', now(), 'stufe3'
          from public.netz_motor_vorgaenge v where v.stand = 'offen' and (hashtext(v.id::text) & 1) = 0 on conflict do nothing`);
    });
    messung.push(`AUS ${aus}`, `AN ${anMs}`, `AN au pire ${pire}`);
    expect(aus).toBeLessThan(1000);
    expect(anMs).toBeLessThan(1000);
    expect(pire).toBeLessThan(1000);
  }, 1_800_000);
});
