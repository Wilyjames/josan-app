// ============================================================
//  n°1064b (décision du propriétaire, 24.11.2026) — LA MÊME GARDE ANTI-RÉSURRECTION POUR notification_upsert.
//  Banc PGlite : toutes les migrations rejouées, puis la fonction appelée comme le fait `notify` (service_role).
//  Migration 20261124030000 (écrite et jouée au PGlite seulement, jamais posée). Même clé que n°1064 :
//  glocke:keine_auferstehung_1064. Clé « an » : une ligne retirée reste retirée sur une réémission IDENTIQUE ;
//  un contenu changé la rallume. Clé éteinte : la résurrection d'aujourd'hui, à l'identique.
//  ROUGE sur le corps d'avant (20261113432830 rejoué : le test « an » voit la résurrection), VERT après.
//  Données inventées.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261124030000_notification_upsert_garde_auferstehung.sql";
const AVANT = "20261113432830_a2m_notification_upsert.sql";
const MD5_AVANT = "2f7b7005664285e9e9996d99b9191a1e";   // lu en staging et en production le 24.11.2026 (lecture seule)
const MD5_APRES = "6f5664b9380d487c1a9dcd4ce21f779e";
const SCHALTER = "glocke:keine_auferstehung_1064";
const SIG = "public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)";
const Q = "nx-1064b:tuev:fz-erfunden-1";

let db;
const spielen = async (f) => db.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${f}`, "utf8")));
const koerper = async () => (await db.query(`select md5(prosrc) m, proacl::text acl, pg_get_function_identity_arguments(oid) sig,
  prosecdef, proconfig::text cfg, provolatile from pg_proc where oid = to_regprocedure('${SIG}')`)).rows[0];
const schalter = async (wert) => {
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await db.query("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
  else await db.query("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [SCHALTER, wert]);
};
const upsert = async (text, quelle = Q) => (await db.query(
  "select public.notification_upsert($1, 'hinweis', 'info', 'TÜV läuft ab (erfunden)', $2, '{\"view\":\"fuhrpark\"}'::jsonb, $3) id",
  [KONTEN.tom.sub, text, quelle])).rows[0].id;
const zeilen = async (quelle = Q) => (await db.query(
  "select id, text, gelesen_am, zurueckgezogen_am, created_at from public.notifications where quelle_id = $1", [quelle])).rows;
const zurueckziehen = async (quelle = Q) => db.query("update public.notifications set zurueckgezogen_am = now() where quelle_id = $1", [quelle]);
const frisch = async (wert) => { await schalter(wert); await db.query("delete from public.notifications where quelle_id = $1", [Q]); };

/** envoi → retrait → réémission IDENTIQUE : la ligne revit-elle ? */
const auferstehung = async (wert) => {
  await frisch(wert);
  const id = await upsert("XY-123 am 20.11. (erfunden)");
  await zurueckziehen();
  expect((await zeilen())[0].zurueckgezogen_am, "le retrait a eu lieu").not.toBeNull();
  const id2 = await upsert("XY-123 am 20.11. (erfunden)");
  const z = await zeilen();
  expect(z).toHaveLength(1);
  expect(id2, "la fonction rend toujours l'id de la ligne").toBe(id);
  return z[0].zurueckgezogen_am === null;
};

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  // 30.11 (audit A3) : 20261130010000 (HF-GLOCKE-AN-ZENTRAL) reprend notification_upsert après 1064b — hors du monde ici,
  // ce banc mesure le corps de 1064b ; le corps d'après a son banc (src/__tests__/audit-a3/).
  db = await weltAufbauen({ ohne: ["20261130010000_hf_glocke_an_zentral.sql"] });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("n°1064b · notification_upsert ne ressuscite plus une cloche retirée (même clé glocke:keine_auferstehung_1064)", () => {
  it("le rejeu porte le corps d'après ; le corps d'avant rejoué donne le md5 de la base, droits/signature/options inchangés ; rejouable", async () => {
    const nach = await koerper();
    expect(nach.m).toBe(MD5_APRES);
    await spielen(AVANT);
    const vorher = await koerper();
    expect(vorher.m, "corps d'avant = celui lu en staging/production").toBe(MD5_AVANT);
    expect({ ...vorher, m: 0 }).toEqual({ ...nach, m: 0 });
    await spielen(MIG);
    await spielen(MIG);
    expect(await koerper()).toEqual(nach);
    expect((await db.query("select count(*)::int n from pg_proc where proname = 'notification_upsert'")).rows[0].n, "aucune surcharge").toBe(1);
  }, 300000);

  it("droits : anon et authenticated sans EXECUTE, service_role avec (inchangé)", async () => {
    const g = (await db.query(`select has_function_privilege('anon', '${SIG}', 'execute') an,
      has_function_privilege('authenticated', '${SIG}', 'execute') au, has_function_privilege('service_role', '${SIG}', 'execute') sr`)).rows[0];
    expect(g).toEqual({ an: false, au: false, sr: true });
  });

  it("TÉMOIN corps d'avant (20261113432830 rejoué), clé « an » : la réémission identique ressuscite — le défaut", async () => {
    await spielen(AVANT);
    try { expect(await auferstehung("an")).toBe(true); } finally { await spielen(MIG); }
  }, 300000);

  it("clé « an » : la réémission IDENTIQUE après retrait laisse la cloche retirée, rien n'est écrit", async () => {
    expect(await auferstehung("an")).toBe(false);
    const z0 = (await zeilen())[0];
    await upsert("XY-123 am 20.11. (erfunden)");
    expect((await zeilen())[0], "ligne inchangée, même created_at et même retrait").toEqual(z0);
  }, 300000);

  it("clé « an » · un NOUVEAU fait (texte changé) après retrait rallume la cloche, non lue, nouveau texte", async () => {
    await frisch("an");
    const id = await upsert("XY-123 am 20.11. (erfunden)");
    await db.query("update public.notifications set gelesen_am = now() where quelle_id = $1", [Q]);
    await zurueckziehen();
    expect(await upsert("XY-123 am 27.11. (erfunden)")).toBe(id);
    const z = await zeilen();
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ text: "XY-123 am 27.11. (erfunden)", gelesen_am: null, zurueckgezogen_am: null });
  }, 300000);

  it("clé « an » : une cloche VIVANTE se comporte comme aujourd'hui (identique = rien ; changée = remplacée, non lue)", async () => {
    await frisch("an");
    const id = await upsert("a");
    await db.query("update public.notifications set gelesen_am = now() where quelle_id = $1", [Q]);
    expect(await upsert("a")).toBe(id);
    expect((await zeilen())[0].gelesen_am).not.toBeNull();
    expect(await upsert("b")).toBe(id);
    expect((await zeilen())[0]).toMatchObject({ text: "b", gelesen_am: null, zurueckgezogen_am: null });
  }, 300000);

  it("clé « an » : un avis NEUF s'insère, et la branche sans quelle_id reste celle d'aujourd'hui", async () => {
    await frisch("an");
    const id = await upsert("neu");
    expect(id).toBeTruthy();
    expect(await zeilen()).toHaveLength(1);
    const t = "ohne Kennung 1064b (erfunden)";
    const a = await upsert(t, null);
    expect(await upsert(t, null), "doublon non lu absorbé").toBe(a);
    await db.query("update public.notifications set zurueckgezogen_am = now() where id = $1", [a]);
    const b = await upsert(t, null);
    expect(b, "sans quelle_id, un avis retiré peut revenir comme avant (nouvelle ligne)").not.toBe(a);
    expect((await db.query("select count(*)::int n from public.notifications where text = $1", [t])).rows[0].n).toBe(2);
  }, 300000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ['"AN"', "AN"]])
    it(`TÉMOIN clé éteinte (${name}) : aujourd'hui, la réémission identique ressuscite`, async () => {
      expect(await auferstehung(wert)).toBe(true);
    }, 300000);

  it("notification_upsert_geplant (même chemin) : sous « an », la réémission identique laisse la ligne retirée", async () => {
    await frisch("an");
    await upsert("XY-123 am 20.11. (erfunden)");
    await zurueckziehen();
    await db.query("select public.notification_upsert_geplant($1, 'hinweis', 'info', 'TÜV läuft ab (erfunden)', $2, '{\"view\":\"fuhrpark\"}'::jsonb, $3, null, now() + interval '1 day')",
      [KONTEN.tom.sub, "XY-123 am 20.11. (erfunden)", Q]);
    expect((await zeilen())[0].zurueckgezogen_am).not.toBeNull();
  }, 300000);
});
