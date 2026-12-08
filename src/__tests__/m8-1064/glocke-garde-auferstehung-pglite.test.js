// ============================================================
//  n°1064 (ordre du propriétaire, 23.11.2026) — GARDE SERVEUR ANTI-RÉSURRECTION DE LA CLOCHE. Banc PGlite : toutes
//  les migrations rejouées, RLS, vrais RPC. Migration 20261123190000 (écrite et jouée au PGlite seulement, jamais posée).
//  glocke_senden : une ligne RETIRÉE revivait par une réémission IDENTIQUE (branche `or n.zurueckgezogen_am is not null`).
//  Clé « an » (glocke:keine_auferstehung_1064) : elle reste retirée ; un NOUVEAU fait (contenu changé) la rallume.
//  ROUGE sur le corps d'avant (le test « an » voit la résurrection), VERT après ; l'inverse rend le corps d'avant à
//  l'octet (md5). Données inventées (Berta Probe, Mona Lager).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { werkbank, START, BERTA_U, MONA_U } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8Fremd || (globalThis.__m8Fremd = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8Fremd || (globalThis.__m8Fremd = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);

const MIG = "supabase/migrations/20261123190000_glocke_garde_auferstehung.sql";
const INV = "supabase/rollback/20261123190000_glocke_garde_auferstehung_inverse.sql";
const MD5_AVANT = "938b25f81bb4831bb3e544ec92827209";   // 20261107170000 + greffe n76, tel que le rejeu le donne
const MD5_APRES = "c53f12819869f52a0026266c3c9c0782";
const SCHALTER = "glocke:keine_auferstehung_1064";
const ID = "gx:tankbeleg_ergaenzt:ma:ma-berta:id=beleg-1064";

const spielen = async (datei) => { await W.admin("select 1"); await G.db.exec(fs.readFileSync(datei, "utf8")); };
const koerper = async () => (await W.admin("select md5(prosrc) m, proacl::text acl, pg_get_function_identity_arguments(oid) sig, prosecdef, proconfig::text cfg from pg_proc where oid = to_regprocedure('public.glocke_senden(jsonb)')"))[0];
const glocke = (text) => [{ an: "ma:ma-berta", typ: "tankbeleg_ergaenzt", id: ID, titel: "Beleg ergänzt", text, prioritaet: "info", ziel: { view: "kraftstoff", id: "beleg-1064" } }];
const senden = async (text) => { const r = await W.rpc(MONA_U, "glocke_senden", { p_liste: glocke(text) }); expect(r.error).toBeNull(); return r.data; };
const zurueckziehen = async () => { const r = await W.rpc(MONA_U, "glocke_zurueckziehen", { p_ids: [ID] }); expect(r.error).toBeNull(); };
const zeile = async () => (await W.admin("select text, gelesen_am, zurueckgezogen_am from public.notifications where quelle_id = $1", [ID]));
const frisch = async (schalter) => { await W.schalter(SCHALTER, schalter === undefined ? null : schalter); await W.admin("delete from public.notifications where quelle_id = $1", [ID]); };

/** envoi → retrait → réémission IDENTIQUE : la ligne revit-elle ? */
const auferstehung = async (schalter) => {
  await frisch(schalter);
  await senden("2 Datei(en) · Beleg jetzt 12,00 €");
  await zurueckziehen();
  expect((await zeile())[0].zurueckgezogen_am, "le retrait a eu lieu").not.toBeNull();
  const d = await senden("2 Datei(en) · Beleg jetzt 12,00 €");
  const z = await zeile();
  expect(z).toHaveLength(1);
  return { lebt: z[0].zurueckgezogen_am === null, d };
};

let vorher;
beforeAll(async () => {
  await W.aufbauen(START());
  // M3 konto-fix 1208 : 20261208026100 (C5) redéfinit glocke_senden APRÈS n°1064 ; ce banc juge le corps
  // n°1064 lui-même : il est rejoué ici (même méthode que les tests ci-dessous).
  await spielen(MIG);
}, 600000);
afterAll(async () => { await W.abbauen(); });

describe("n°1064 · glocke_senden ne ressuscite plus une cloche retirée (clé glocke:keine_auferstehung_1064)", () => {
  it("le rejeu des migrations porte le corps d'après ; l'inverse rend le corps d'avant à l'octet, droits/signature/options inchangés", async () => {
    const nach = await koerper();
    expect(nach.m).toBe(MD5_APRES);
    await spielen(INV);
    vorher = await koerper();
    expect(vorher.m, "inverse = corps d'avant").toBe(MD5_AVANT);
    expect({ ...vorher, m: 0 }).toEqual({ ...nach, m: 0 });
    await spielen(MIG);
    expect((await koerper()).m).toBe(MD5_APRES);
  }, 300000);

  it("TÉMOIN corps d'avant (inverse joué), clé « an » : la réémission identique ressuscite la cloche — le défaut", async () => {
    await spielen(INV);
    try { expect((await auferstehung("an")).lebt).toBe(true); } finally { await spielen(MIG); }
  }, 300000);

  it("clé « an » : la réémission IDENTIQUE après retrait laisse la cloche retirée, comptée « unveraendert »", async () => {
    const { lebt, d } = await auferstehung("an");
    expect(lebt).toBe(false);
    expect(d).toMatchObject({ geschrieben: 0, empfaenger: 0, unveraendert: 1 });
  }, 300000);

  it("clé « an » · cas légitime R2 : un NOUVEAU fait (texte changé) après retrait rallume la cloche, non lue, nouveau texte", async () => {
    await frisch("an");
    await senden("2 Datei(en) · Beleg jetzt 12,00 €");
    await W.admin("update public.notifications set gelesen_am = now() where quelle_id = $1", [ID]);
    await zurueckziehen();
    const d = await senden("3 Datei(en) · Beleg jetzt 24,00 €");
    const z = await zeile();
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ text: "3 Datei(en) · Beleg jetzt 24,00 €", gelesen_am: null, zurueckgezogen_am: null });
    expect(d).toMatchObject({ geschrieben: 1, empfaenger: 1 });
  }, 300000);

  it("clé « an » : une cloche VIVANTE se comporte comme aujourd'hui (identique = rien ; changée = remplacée, non lue)", async () => {
    await frisch("an");
    await senden("a");
    await W.admin("update public.notifications set gelesen_am = now() where quelle_id = $1", [ID]);
    expect(await senden("a")).toMatchObject({ geschrieben: 0, unveraendert: 1 });
    expect((await zeile())[0].gelesen_am).not.toBeNull();
    await senden("b");
    expect((await zeile())[0]).toMatchObject({ text: "b", gelesen_am: null, zurueckgezogen_am: null });
  }, 300000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ['"AN"', "AN"]])
    it(`TÉMOIN clé éteinte (${name}) : aujourd'hui, la réémission identique ressuscite`, async () => {
      const { lebt, d } = await auferstehung(wert);
      expect(lebt).toBe(true);
      expect(d).toMatchObject({ geschrieben: 1, empfaenger: 1 });
    }, 300000);

  it("la garde ne touche pas l'expéditeur : Berta (Mitarbeiter) ne réécrit toujours pas la ligne de Mona (E1 ②)", async () => {
    await frisch("an");
    await senden("vom Büro");
    const r = await W.rpc(BERTA_U, "glocke_senden", { p_liste: glocke("von Berta") });
    expect(r.error).toBeNull();
    expect((await zeile())[0].text).toBe("vom Büro");
  }, 300000);
});
