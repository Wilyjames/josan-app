// ============================================================
//  HF 20.11 (M6) — 20261120094200 : PLANUNG NACH VERTRAG DURCHGEHEND, serveur.
//  Monde PGlite : toutes les migrations + seed (droits du code : sonder.vollzugriff à
//  Administrator et Geschäftsführung ; sonder.vertrag_kontingent_freigabe semé par
//  20261119142000 à Administrator, Geschäftsführung, Einsatzleitung). DATES RELATIVES :
//  la semaine est celle d'aujourd'hui.
//   ① AUS (clé absente) : les quatre fonctions rendent sans rien écrire, même pour la GF ;
//   ② vertrag_kontingent_regelung_setzen : GF et Administrator écrivent SEULEMENT la clé de
//      blocage (« an » / retrait) et la tolérance (0–100 / retrait) ; toute autre clé : 22023 ;
//      valeur invalide : 22023 ; sans le droit (Einsatzleitung, Lohn, Mitarbeiter) : 42501 ;
//      anon : refusé ; chaque geste : une entrée au Verlauf ;
//   ③ la Freigabe : l'Einsatzleitung pose (semaine, maId, qui, quand, istMin, sollMin) ; une
//      seconde pose ne double rien ; relue par un autre compte Dispo (« rechargement ») ; le
//      Mitarbeiter ne lit rien (RLS, RPC 42501) ; sans le droit (Lohn) : 42501 ; personne
//      n'écrit la table en direct ; le retrait garde la ligne (qui, quand) et elle n'est plus
//      lue ; deux entrées au Verlauf ;
//   ④ le fichier : aucun DELETE, search_path fixé, REVOKE public/anon, rejoué ×2.
//  Rouge sans le correctif : `ohne` = toutes les migrations sauf ce fichier.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { weekTagFor } from "../../lib/dates.js";

const DATEI = "20261120094200_hf_vertrag_kontingent_durchgehend.sql";
// HF3 20.11 : 20261120130000 élargit la garde du réglage (+ Einsatzleitung). Ce banc mesure le
// fichier 094200 SEUL (son rejeu ×2 suit toutes les migrations) : le HF3 en est écarté ici et
// mesuré par hf-kontingent-einsatzleitung-pglite.test.js, chaîne complète.
const HF3 = "20261120130000_hf_vertrag_kontingent_einsatzleitung.sql";
const K = { GF: "00000000-0000-4000-8000-00000000c1a1", MASTER: "00000000-0000-4000-8000-00000000c1a2", EL: "00000000-0000-4000-8000-00000000c1a3",
  LOHN: "00000000-0000-4000-8000-00000000c1a4", MA: "00000000-0000-4000-8000-00000000c1a5" };
const heute = new Date();
const MONTAG = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7));
const TAG = weekTagFor(MONTAG);
const DURCH = "planung:vertrag_kontingent_durchgehend_1120", SPERRE = "planung:vertrag_kontingent_sperre_1119", TOL = "planung:vertrag_kontingent_toleranz_1120";

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== HF3 && (mitFix || f !== DATEI)) await spielen(db, f);
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, role, drole] of [[K.GF, "dispo", "chefin"], [K.MASTER, "dispo", "master"], [K.EL, "dispo", "einsatzleiter"], [K.LOHN, "dispo", "lohn"], [K.MA, "mitarbeiter", "mitarbeiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@hfkd.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)", [id, `${drole}@hfkd.test`, role, drole]);
  }
  return db;
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return `${e.code || ""} ${e.message || e}`; } };
async function als(db, konto, fn, rolle = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(konto ? { sub: konto, role: rolle } : { role: rolle })]);
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const karte = async (db) => (await db.query("select value from public.app_config where key = 'read_from'")).rows[0]?.value || {};
const schalter = (db, an) => db.query(an
  ? `update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('${DURCH}', 'an') where key = 'read_from'`
  : `update public.app_config set value = value - '${DURCH}' where key = 'read_from'`);
const regel = (db, k, w) => db.query("select public.vertrag_kontingent_regelung_setzen($1, $2) as r", [k, w]);
const geben = (db, woche, ref, ist = 720, soll = 600) => db.query("select public.vertrag_kontingent_freigabe_setzen($1, $2, $3, $4, $5, $6) as r", [woche, ref, "Ben Muster", ist, soll, "EL Muster"]);
const nehmen = (db, woche, ref) => db.query("select public.vertrag_kontingent_freigabe_zuruecknehmen($1, $2, $3) as r", [woche, ref, "GF Muster"]);
const lesen = (db, wochen) => db.query("select public.vertrag_kontingent_freigaben_lesen($1::text[]) as r", [wochen]);
const spur = async (db, aktion) => (await db.query(`select akteur::text as akteur, vorher, nachher, ref_text from public.event_log
  where quelle_key = 'verlauf' and aktion = $1 order by id`, [aktion])).rows;

describe("HF 20.11 · 20261120094200 — Planung nach Vertrag durchgehend, serveur", () => {
  let db, ohne, vorher;
  beforeAll(async () => {
    db = await welt({ zweimal: true }); ohne = await welt({ mitFix: false });
    await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"planung:vertrag_kontingent_1119":"an","andere:taste":"an"}'::jsonb where key = 'read_from'`);
    vorher = await karte(db);
  }, 600000);

  it("le monde : les droits du code (vollzugriff : GF, Admin ; Freigabe : + Einsatzleitung)", async () => {
    const rp = async (p) => (await db.query("select rolle::text as r from public.role_permissions where permission = $1 order by 1", [p])).rows.map((x) => x.r);
    expect(await rp("sonder.vollzugriff")).toEqual(["administrator", "geschaeftsfuehrung"]);
    expect(await rp("sonder.vertrag_kontingent_freigabe")).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung"]);
    expect(vorher[DURCH]).toBeUndefined();
  });

  it("① AUS : rien n'est écrit ni lu, même par la GF", async () => {
    expect(await als(db, K.GF, async () => (await regel(db, SPERRE, "an")).rows[0].r)).toBe(null);
    expect(await als(db, K.EL, async () => (await geben(db, TAG, "ma-2")).rows[0].r)).toBe(null);
    expect(await als(db, K.EL, async () => (await nehmen(db, TAG, "ma-2")).rows[0].r)).toBe(null);
    expect(await als(db, K.LOHN, async () => (await lesen(db, [TAG])).rows[0].r)).toEqual([]);
    expect(await karte(db)).toEqual(vorher);
    expect((await db.query("select count(*)::int n from public.vertrag_kontingent_freigaben")).rows[0].n).toBe(0);
  });

  it("② GF : la clé de blocage (an → retrait), seule ; une entrée au Verlauf par geste", async () => {
    await schalter(db, true);
    const v = await karte(db);
    expect(await als(db, K.GF, async () => (await regel(db, SPERRE, "an")).rows[0].r)).toEqual({ schluessel: SPERRE, vorher: null, nachher: "an" });
    expect(await karte(db)).toEqual({ ...v, [SPERRE]: "an" });
    expect(await als(db, K.MASTER, async () => (await regel(db, SPERRE, "aus")).rows[0].r)).toEqual({ schluessel: SPERRE, vorher: "an", nachher: null });
    expect(await karte(db)).toEqual(v);
    const s = await spur(db, "vertrag_kontingent_regelung");
    expect(s).toEqual([{ akteur: K.GF, vorher: null, nachher: "an", ref_text: SPERRE }, { akteur: K.MASTER, vorher: "an", nachher: null, ref_text: SPERRE }]);
  });

  it("② la tolérance : 0–100 écrite ; invalide 22023 ; null = retrait (15)", async () => {
    const v = await karte(db);
    expect(await als(db, K.GF, async () => (await regel(db, TOL, "20")).rows[0].r)).toMatchObject({ nachher: "20" });
    expect((await karte(db))[TOL]).toBe("20");
    expect(await als(db, K.GF, async () => (await regel(db, TOL, "007")).rows[0].r)).toMatchObject({ vorher: "20", nachher: "7" });
    for (const w of ["101", "abc", "-1", "12.5", "1000"]) expect(await als(db, K.GF, () => fehler(regel(db, TOL, w))), w).toMatch(/^22023/);
    expect(await als(db, K.GF, () => fehler(regel(db, SPERRE, "ein")))).toMatch(/^22023/);
    expect((await karte(db))[TOL]).toBe("7");
    expect(await als(db, K.GF, async () => (await regel(db, TOL, null)).rows[0].r)).toMatchObject({ nachher: null });
    expect(await karte(db)).toEqual({ ...v });
  });

  it("② toute autre clé : 22023, la carte ne bouge pas", async () => {
    const v = await karte(db);
    for (const k of ["planung:arbzg_streng", DURCH, "planung:vertrag_kontingent_1119", "andere:taste", null]) {
      expect(await als(db, K.GF, () => fehler(regel(db, k, "an"))), String(k)).toMatch(/^22023/);
    }
    expect(await karte(db)).toEqual(v);
  });

  it("② sans le droit : Einsatzleitung, Lohn, Mitarbeiter 42501 ; anon refusé ; rien ne bouge", async () => {
    const v = await karte(db), n = (await spur(db, "vertrag_kontingent_regelung")).length;
    for (const k of [K.EL, K.LOHN, K.MA]) expect(await als(db, k, () => fehler(regel(db, SPERRE, "an")))).toMatch(/^42501.*Administrator und Geschäftsführung/);
    expect(await als(db, null, () => fehler(regel(db, SPERRE, "an")), "anon")).toMatch(/42501|permission denied/);
    expect(await karte(db)).toEqual(v);
    expect(await spur(db, "vertrag_kontingent_regelung")).toHaveLength(n);
  });

  it("③ Freigabe : posée par l'Einsatzleitung, une seule ligne, relue par un autre compte (rechargement)", async () => {
    const r = await als(db, K.EL, async () => (await geben(db, TAG, "ma-2")).rows[0].r);
    expect(r).toMatchObject({ woche: TAG, ma_ref: "ma-2", name: "Ben Muster", ist_min: 720, soll_min: 600, von: K.EL, von_name: "EL Muster", von_drole: "einsatzleiter", schon: false });
    expect(Date.parse(r.angelegt_am)).not.toBeNaN();
    expect(await als(db, K.GF, async () => (await geben(db, TAG, "ma-2")).rows[0].r)).toMatchObject({ schon: true, von: K.EL });
    expect((await db.query("select count(*)::int n from public.vertrag_kontingent_freigaben")).rows[0].n).toBe(1);
    const l = await als(db, K.LOHN, async () => (await lesen(db, [TAG, "andere"])).rows[0].r);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ woche: TAG, ma_ref: "ma-2", von_name: "EL Muster", ist_min: 720, soll_min: 600 });
    expect(await spur(db, "vertrag_kontingent_freigabe")).toEqual([{ akteur: K.EL, vorher: null, nachher: "Ben Muster", ref_text: TAG }]);
  });

  it("③ le Mitarbeiter ne lit rien ; sans le droit (Lohn) : 42501 ; personne n'écrit la table en direct", async () => {
    expect(await als(db, K.MA, () => fehler(lesen(db, [TAG])))).toMatch(/^42501/);
    expect(await als(db, K.MA, async () => (await db.query("select count(*)::int n from public.vertrag_kontingent_freigaben")).rows[0].n)).toBe(0);
    expect(await als(db, K.LOHN, async () => (await db.query("select count(*)::int n from public.vertrag_kontingent_freigaben")).rows[0].n)).toBe(1);
    for (const k of [K.LOHN, K.MA]) expect(await als(db, k, () => fehler(geben(db, TAG, "ma-3")))).toMatch(/^42501/);
    expect(await als(db, K.LOHN, () => fehler(nehmen(db, TAG, "ma-2")))).toMatch(/^42501/);
    expect(await als(db, K.EL, () => fehler(db.query("insert into public.vertrag_kontingent_freigaben (woche, ma_ref) values ($1, 'ma-9')", [TAG])))).toMatch(/permission denied|42501/);
    await als(db, K.GF, () => fehler(db.query("update public.vertrag_kontingent_freigaben set name = 'x'")));   // refusé (droit) ou sans effet (RLS : aucune policy d'écriture)
    expect((await db.query("select name from public.vertrag_kontingent_freigaben")).rows.map((x) => x.name)).toEqual(["Ben Muster"]);
    expect(await als(db, K.EL, () => fehler(geben(db, "", "ma-2")))).toMatch(/^22023/);
    expect(await als(db, K.LOHN, () => fehler(lesen(db, Array.from({ length: 61 }, (_, i) => `w${i}`))))).toMatch(/^22023/);
  });

  it("③ retrait : la ligne reste (qui, quand), n'est plus lue ; une nouvelle Freigabe est possible", async () => {
    const r = await als(db, K.GF, async () => (await nehmen(db, TAG, "ma-2")).rows[0].r);
    expect(r).toMatchObject({ zurueckgenommen: true, zurueckgenommen_von: K.GF, zurueckgenommen_von_name: "GF Muster" });
    expect(await als(db, K.LOHN, async () => (await lesen(db, [TAG])).rows[0].r)).toEqual([]);
    expect(await als(db, K.GF, async () => (await nehmen(db, TAG, "ma-2")).rows[0].r)).toEqual({ zurueckgenommen: false });
    const z = (await db.query("select zurueckgenommen_am, zurueckgenommen_von::text v from public.vertrag_kontingent_freigaben")).rows;
    expect(z).toHaveLength(1);
    expect(z[0].v).toBe(K.GF);
    expect(await spur(db, "vertrag_kontingent_freigabe_zurueck")).toEqual([{ akteur: K.GF, vorher: "Ben Muster", nachher: null, ref_text: TAG }]);
    expect(await als(db, K.MASTER, async () => (await geben(db, TAG, "ma-2")).rows[0].r)).toMatchObject({ schon: false, von: K.MASTER });
    expect(await als(db, K.LOHN, async () => (await lesen(db, [TAG])).rows[0].r)).toHaveLength(1);
  });

  it("sans le correctif : les fonctions n'existent pas (le rouge)", async () => {
    expect(await als(ohne, K.GF, () => fehler(regel(ohne, SPERRE, "an")))).toMatch(/vertrag_kontingent_regelung_setzen/);
    expect(await als(ohne, K.EL, () => fehler(geben(ohne, TAG, "ma-2")))).toMatch(/vertrag_kontingent_freigabe_setzen/);
  });

  it("④ le fichier : aucun DELETE, search_path fixé, REVOKE public, anon ; garde T12 en tête", () => {
    const roh = fs.readFileSync(path.join(MIG, DATEI), "utf8");
    const t = roh.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(t).not.toMatch(/\bdelete\s+from\b/i);
    expect(t.match(/set search_path = public, pg_temp/g)).toHaveLength(4);
    for (const s of ["vertrag_kontingent_regelung_setzen\\(text, text\\)", "vertrag_kontingent_freigabe_setzen\\(text, text, text, integer, integer, text\\)",
      "vertrag_kontingent_freigabe_zuruecknehmen\\(text, text, text\\)", "vertrag_kontingent_freigaben_lesen\\(text\\[\\]\\)"]) {
      expect(t).toMatch(new RegExp(`revoke all on function public\\.${s} from public, anon;`));
    }
    expect(t.match(/begin\s+if not coalesce\(\(select c\.value ->> 'planung:vertrag_kontingent_durchgehend_1120' = 'an' from public\.app_config c where c\.key = 'read_from'\), false\) then return/g)).toHaveLength(4);
  });
});
