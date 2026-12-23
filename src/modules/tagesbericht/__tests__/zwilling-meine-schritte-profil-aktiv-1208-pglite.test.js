// ============================================================
//  M3 (08.12) — « Meine Schritte » : le profil ACTIF seulement (20261208034200, clé zwilling:mein_fokus_1208). PGlite.
//   ① le fichier : sans les lignes « -- lot MZF », le corps = 20261208021500 ; l'inverse le rend ; 0 DELETE, aucune paie
//   ② clé AUS (absente, « aus », « AN », « true ») : un compte membre d'un profil par `droles` reçoit ses étapes (le défaut)
//      et la réponse est À L'OCTET celle du corps d'avant (inverse joué, même réponse)
//   ③ clé AN : profil / partie d'un profil SECONDAIRE exclus ; profil actif gardé ; le compteur de l'écran (tuiles du Fokus,
//      la même logique que le client) = exactement ce que la liste montre
//   ④ inverse : 55000 sous la clé ; rejouable ; la migration se repose
//  DONNÉES INVENTÉES (comptes de banc _welt.js), aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { fokusEintraege, fokusZahlen } from "../meinZwillingFokus.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261208034200_zwilling_meine_schritte_profil_aktiv.sql";
const CLE = "zwilling:mein_fokus_1208";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const BASIS = lies("supabase/migrations/20261208021500_zwilling_mein_profil_schritte.sql");
const sub = (k) => KONTEN[k].sub;
const ohneMZF = (s) => s.split("\n").filter((l) => !l.includes("-- lot MZF") && !l.includes("-- Z5 1223")).join("\n");
const prosrc = (text, fn) => { const i = text.indexOf(`create or replace function public.${fn}(`); const a = text.indexOf("as $$", i) + 5; return text.slice(a, text.indexOf("\n$$;", a) + 1); };
const FN = "tagesbericht_mein_zwilling_profil_schritte";
const KOERPER = `select prosrc r from pg_proc where oid = 'public.${FN}(uuid,text[])'::regprocedure`;

let W; let H;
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
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, eins, als, schalter, ohne };
};

const KID = "funktion_folge:mzf_a:s01";
const DOSSIER = { id: KID, kette: "funktion_folge", kontext: { folge: { modell: { id: "mzf_a", name: "MZF Ablauf" }, schritte: [
  { nr: 1, funktion_id: "einsatzleitung", titel: "Fuhrpark: TÜV terminieren", profil: "fuhrpark" },
  { nr: 2, funktion_id: "einsatzleitung", titel: "Statistik prüfen", profil: "statistiker" },
  { nr: 3, funktion_id: "einsatzleitung", titel: "Geteilt", teile: [{ profil: "fuhrpark", titel: "Teil Fuhrpark" }, { profil: "statistiker", titel: "Teil Statistik" }] },
] } } };
const todo = (suffix, deadline) => ({ id: `kette:${KID}:${suffix}`, status: "offen", deadline });
const TODOS = [todo("folge_1", "2026-12-04"), todo("folge_2", "2026-12-08"), todo("folge_3:teil_1", "2026-12-09"), todo("folge_3:teil_2", "2026-12-20")];
const LESEN = "select public.tagesbericht_mein_zwilling_lesen() r";
const ids = (r) => (typeof r === "string" ? r : r.schritte.map((s) => s.aufgabe_id.replace(`kette:${KID}:`, "")).sort());

beforeAll(async () => {
  W = await weltAufbauen();
  H = helfer(W);
  await H.schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_profil_schritte_1208": "an",
    "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an" });
  await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ('einsatzleitung', 'Einsatzleitung', 1) on conflict do nothing");
  await H.q("update public.profiles set droles = array['statistiker', 'fuhrpark', 'kraftstoff', 'material'] where id = $1", [sub("statistiker")]);
  for (const [k, v] of [["state:ketten", J([DOSSIER])], ["state:koordination", J({ todos: TODOS })]]) {
    await H.q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]);
  }
}, 900_000);
afterAll(async () => { await W?.close(); });

describe("① le fichier", () => {
  it("sans les lignes « -- lot MZF », le corps = 20261208021500 ; l'inverse le rend ; 0 DELETE, aucune paie", () => {
    expect(ohneMZF(prosrc(MIG, FN))).toBe(prosrc(BASIS, FN));
    expect(prosrc(MIG, FN).split("\n").filter((l) => l.includes("-- lot MZF")).length).toBe(4);
    expect(prosrc(INV, FN)).toBe(prosrc(BASIS, FN));
    for (const t of [MIG, INV]) {
      const code = t.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
      expect(code).not.toMatch(/lohn_(abrechnung|daten|monat)|stundenzettel|brutto|netto|zeitbefund/i);
    }
  });
});

describe("② clé AUS = la réponse d'avant", () => {
  it("prosrc sans les lignes = la base ; le membre par droles reçoit tout (le défaut) ; même réponse que le corps d'avant", async () => {
    expect(ohneMZF((await H.eins(KOERPER)).r)).toBe(prosrc(BASIS, FN));
    const mit = {};
    for (const val of [null, "aus", "AN", "true"]) {
      if (val) await H.schalter({ [CLE]: val }); else await H.ohne(CLE);
      mit[val] = { st: await H.als("statistiker", LESEN), fp: await H.als("fuhrpark", LESEN) };
      expect(ids(mit[val].st), String(val)).toEqual(["folge_1", "folge_2", "folge_3:teil_1", "folge_3:teil_2"]);
    }
    await H.ohne(CLE);
    await W.exec(lies("supabase/rollback/20261223200000_zwilling_schirm_socle_inverse.sql"));   // Z5 1223 : le lot suivant se retire d'abord (il ajoute une ligne à ce corps)
    await W.exec(INV);   // le corps de 20261208021500
    expect((await H.eins(KOERPER)).r).toBe(prosrc(BASIS, FN));
    const vorher = { st: await H.als("statistiker", LESEN), fp: await H.als("fuhrpark", LESEN) };
    for (const val of [null, "aus", "AN", "true"]) expect(J(mit[val]), String(val)).toBe(J(vorher));
    await W.exec(MIG);
  });
});

describe("③ clé AN", () => {
  it("profil / partie d'un profil SECONDAIRE exclus ; profil actif gardé ; compteur = liste", async () => {
    await H.schalter({ [CLE]: "an" });
    const st = await H.als("statistiker", LESEN);
    const fp = await H.als("fuhrpark", LESEN);
    expect(ids(st)).toEqual(["folge_2", "folge_3:teil_2"]);
    expect(ids(fp)).toEqual(["folge_1", "folge_3:teil_1"]);
    expect(st.schritte.map((s) => s.via).sort()).toEqual(["profil", "teil"]);
    for (const r of [st, fp]) {
      const e = fokusEintraege({ schritte: r.schritte, netz: [], auftraege: r.auftraege }, r.heute);
      expect(e.filter((x) => x.art === "schritt").length).toBe(r.schritte.length);
      expect(fokusZahlen(e).offen).toBe(e.length);
    }
    await H.ohne(CLE);
  });
});

describe("④ inverse", () => {
  it("55000 sous la clé AN ; puis le corps d'avant ; rejouable ; la migration se repose et se rejoue", async () => {
    await H.schalter({ [CLE]: "an" });
    await expect(W.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await H.ohne(CLE);
    await W.exec(INV); await W.exec(INV);
    expect((await H.eins(KOERPER)).r).toBe(prosrc(BASIS, FN));
    await W.exec(MIG); await W.exec(MIG);
    expect((await H.eins(KOERPER)).r).toBe(prosrc(MIG, FN));
  });
});
