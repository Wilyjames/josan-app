// ============================================================
//  13.11.2026 · train 39 · E7 · 20261113432980 (QCM K27.6b du propriétaire :
//  « vérifier aussi au serveur »). Monde de la matrice RLS (droits de
//  PRODUCTION). Sans le droit sonder.note_korrigieren, un Notenpunkt stocké
//  ne disparaît pas et son delta ne change pas — SEULEMENT sous
//  read_from["notation:note_korrigieren_server"] = "an". AUS : la prod
//  d'aujourd'hui (lohn efface un point). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = path.join(process.cwd(), "supabase", "migrations", "20261113432980_e7_k27_6b_note_korrigieren_server.sql");
const CLE = "notation:note_korrigieren_server";
const BASIS = { bewertungEreignisse: [{ id: "n1", maId: "anna-a", quelle: "manuell", delta: -5 }], stellungnahmen: [], notenVorschlaege: [] };
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [CLE]: "an" })])
  : db.query("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
/** Un essai dans une transaction TOUJOURS annulée, dans la session REST de `wer` ; rend le SQLSTATE ou "ok". */
async function essai(wer, sql, params = []) {
  await db.exec("begin");
  try {
    const claims = wer === "anon" ? { role: "anon" } : { sub: KONTEN[wer].sub, role: "authenticated" };
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.exec(wer === "anon" ? "set local role anon" : "set local role authenticated");
    const r = await db.query(sql, params);
    return r.affectedRows === 0 && /^\s*(update|delete)/i.test(sql) ? "0rows" : "ok";
  } catch (e) { return e.code || String(e.message || e); } finally { await db.exec("rollback"); }
}
const schreib = (wer, wert) => essai(wer, "update public.app_state set value = $1 where key = 'state:notation'", [JSON.stringify(wert)]);
/** Le CHEMIN PAR LIGNES (KERN, state:notation inscrite par U8 20261031530000) : retirer n1 par kv_zeilen_setzen. */
const PUNKT = BASIS.bewertungEreignisse[0];
async function tuer(wer, aenderung) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await db.query("select public.kv_zeilen_setzen('state:notation', $1::jsonb, $2::jsonb) r", [JSON.stringify([aenderung]), JSON.stringify({ ids: aenderung.neu === null ? [aenderung.id] : [] })])).rows[0].r;
    return r.ok ? "ok" : `nein:${r.grund}`;
  } catch (e) { return e.code || String(e.message || e); } finally { await db.exec("rollback"); }
}
const WEG = { teil: "bewertungEreignisse", id: "n1", alt: PUNKT, neu: null };
const DELTA_Z = { teil: "bewertungEreignisse", id: "n1", alt: PUNKT, neu: JSON.stringify({ ...PUNKT, delta: 3 }) };
const NEU_Z = { teil: "bewertungEreignisse", id: "n2", neu: JSON.stringify({ id: "n2", maId: "anna-a", quelle: "manuell", delta: 2 }) };
const loesch = (wer) => essai(wer, "delete from public.app_state where key = 'state:notation'");
const OHNE = { ...BASIS, bewertungEreignisse: [] };
const DELTA = { ...BASIS, bewertungEreignisse: [{ ...BASIS.bewertungEreignisse[0], delta: 3 }] };
const NEU = { ...BASIS, bewertungEreignisse: [...BASIS.bewertungEreignisse, { id: "n2", maId: "anna-a", quelle: "manuell", delta: 2 }] };
const STN = { ...BASIS, stellungnahmen: [{ id: "s1", text: "erfunden" }] };
const M = {};
async function messen() {
  return {
    lohnOhne: await schreib("lohn", OHNE), lohnDelta: await schreib("lohn", DELTA), lohnNeu: await schreib("lohn", NEU),
    lohnStn: await schreib("lohn", STN), lohnLoesch: await loesch("lohn"),
    teamleiterOhne: await schreib("teamleiter", OHNE), einsatzleiterDelta: await schreib("einsatzleiter", DELTA),
    masterOhne: await schreib("master", OHNE), maOhne: await schreib("ma", OHNE),
    zLohnWeg: await tuer("lohn", WEG), zLohnDelta: await tuer("lohn", DELTA_Z), zLohnNeu: await tuer("lohn", NEU_Z),
    zTeamleiterWeg: await tuer("teamleiter", WEG),
  };
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_state (key, value) values ('state:notation', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(BASIS)]);
  await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));   // pose x2 (la 1re vient de la liste des migrations)
  // le chemin par lignes allumé pour la notation (schreib_zeile.notation = ein), comme une prod qui l'aurait basculé
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.notation":"ein"}')
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  M.aus = await messen();
  await schalter(true); M.an = await messen();
  await schalter(false); M.zurueck = await messen();
}, 600000);

describe("E7 432980 · K27.6b : note_korrigieren au serveur, sous AUS", () => {
  it("AUS : la prod d'aujourd'hui — lohn efface un point et change un delta ; il ne supprime pas la ligne (RLS, inchangé)", () => {
    expect(M.aus).toMatchObject({ lohnOhne: "ok", lohnDelta: "ok", lohnNeu: "ok", lohnStn: "ok", lohnLoesch: "0rows" });
  });
  it("AN : sans le droit, effacer un point ou changer son delta → 42501 ; la suppression de ligne reste refusée comme avant", () => {
    expect(M.an).toMatchObject({ lohnOhne: "42501", lohnDelta: "42501", lohnLoesch: "0rows" });
  });
  it("AN : un point NEUF et une Stellungnahme restent permis sans le droit", () => {
    expect(M.an).toMatchObject({ lohnNeu: "ok", lohnStn: "ok" });
  });
  it("AN : les porteurs du droit (teamleiter, einsatzleiter, master) gardent la correction", () => {
    expect(M.an).toMatchObject({ teamleiterOhne: "ok", einsatzleiterDelta: "ok", masterOhne: "ok" });
  });
  it("le compte Mitarbeiter ne change pas d'état (AUS = AN)", () => {
    expect(M.an.maOhne).toBe(M.aus.maOhne);
  });
  it("CHEMIN PAR LIGNES (kv_zeilen_setzen, schreib_zeile.notation = ein) : AUS = la porte écrit ; AN sans le droit → 42501 ; point neuf permis ; teamleiter garde", () => {
    expect(M.aus).toMatchObject({ zLohnWeg: "ok", zLohnDelta: "ok", zLohnNeu: "ok", zTeamleiterWeg: "ok" });
    expect(M.an).toMatchObject({ zLohnWeg: "42501", zLohnDelta: "42501", zLohnNeu: "ok", zTeamleiterWeg: "ok" });
  });
  it("retour AUS : exactement la mesure AUS", () => {
    expect(M.zurueck).toEqual(M.aus);
  });
  it("la fonction n'est exécutable ni par anon ni par authenticated (REVOKE) ; anon → 42501", async () => {
    const r = (await db.query(`select has_function_privilege('anon', 'public.app_state_notation_korrektur_recht()', 'execute') a,
      has_function_privilege('authenticated', 'public.app_state_notation_korrektur_recht()', 'execute') b`)).rows[0];
    expect(r).toEqual({ a: false, b: false });
    expect(await essai("anon", "select public.app_state_notation_korrektur_recht()")).toBe("42501");
  });
});
