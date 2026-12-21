// ============================================================
//  13.11.2026 · train 39 · E7 · 20261113432990 (QCM W1D.1 du propriétaire :
//  « refuser au serveur » les heures de bureau qui se chevauchent). Monde de la
//  matrice RLS (droits de PRODUCTION). SEULEMENT sous
//  read_from["lohn:buero_ueberlappung_server"] = "an" ; AUS = la prod
//  d'aujourd'hui. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = path.join(process.cwd(), "supabase", "migrations", "20261113432990_e7_w1d1_buero_ueberlappung_server.sql");
const CLE = "lohn:buero_ueberlappung_server";
const z = (id, von, bis, extra = {}) => ({ id, maId: "anna-a", datum: "2026-11-10", von, bis, ...extra });
const BASIS = [z("b1", "08:00", "12:00")];
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [CLE]: "an" })])
  : db.query("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
/** Un essai dans une transaction TOUJOURS annulée, dans la session REST de `wer` ; rend le SQLSTATE ou "ok". */
async function essai(wer, sql, params = [], vorher = null) {
  await db.exec("begin");
  try {
    if (vorher) await db.query(vorher.sql, vorher.params || []);   // préparation par le service, dans la même transaction annulée
    const claims = wer === "anon" ? { role: "anon" } : { sub: KONTEN[wer].sub, role: "authenticated" };
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.exec(wer === "anon" ? "set local role anon" : "set local role authenticated");
    const r = await db.query(sql, params);
    return r.affectedRows === 0 && /^\s*update/i.test(sql) ? "0rows" : "ok";
  } catch (e) { return e.code || String(e.message || e); } finally { await db.exec("rollback"); }
}
const UPSERT = "insert into public.app_state (key, value) values ('state:buero', $1) on conflict (key) do update set value = excluded.value";
const upsert = (wer, liste, vorher = null) => essai(wer, UPSERT, [JSON.stringify(liste)], vorher);
const setzeDienst = (liste) => ({ sql: "update public.app_state set value = $1 where key = 'state:buero'", params: [JSON.stringify(liste)] });
const ohneZeile = { sql: "delete from public.app_state where key = 'state:buero'" };
const schreib = (wer, liste) => essai(wer, "update public.app_state set value = $1 where key = 'state:buero'", [JSON.stringify(liste)]);
const FAELLE = {
  ueberlappt: [...BASIS, z("b2", "11:00", "14:00")],
  angrenzend: [...BASIS, z("b2", "12:00", "14:00")],
  nachtUeber: [z("b1", "22:00", "02:00"), z("b2", "23:30", "01:00")],
  ohneZeit: [...BASIS, { id: "b2", maId: "anna-a", datum: "2026-11-10", stunden: 3 }],
  geloescht: [...BASIS, z("b2", "11:00", "14:00", { geloescht: true })],
  gegenGeloescht: [...BASIS, z("b2", "13:00", "15:00", { geloescht: true }), z("b3", "13:30", "14:30")],
  andererMa: [...BASIS, { ...z("b2", "11:00", "14:00"), maId: "bernd-b" }],
  andererTag: [...BASIS, { ...z("b2", "11:00", "14:00"), datum: "2026-11-11" }],
};
const M = {};
async function messen() {
  const out = {};
  for (const wer of ["lohn", "master"]) for (const [k, v] of Object.entries(FAELLE)) out[`${wer}.${k}`] = await schreib(wer, v);
  return out;
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_state (key, value) values ('state:buero', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(BASIS)]);
  await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));   // pose x2 (la 1re vient de la liste des migrations)
  M.aus = await messen();
  await schalter(true); M.an = await messen();
  // un recouvrement ANCIEN, déjà stocké, n'empêche pas d'écrire une autre ligne (posé par le service)
  await db.query("update public.app_state set value = $1 where key = 'state:buero'", [JSON.stringify(FAELLE.ueberlappt)]);
  M.altUeberlappt = await schreib("lohn", [...FAELLE.ueberlappt, z("b3", "15:00", "16:00")]);
  await db.query("update public.app_state set value = $1 where key = 'state:buero'", [JSON.stringify(BASIS)]);
  // v2 (A.mig …adje) : le chemin UPSERT (BEFORE INSERT d'abord) et l'INSERT d'une clé absente, pour lohn et master
  const SANS_RAPPORT = { ...z("b9", "09:00", "10:00"), maId: "bernd-b", datum: "2026-11-12" };
  for (const wer of ["lohn", "master"]) {
    M[`upsertAlt.${wer}`] = await upsert(wer, [...FAELLE.ueberlappt, SANS_RAPPORT], setzeDienst(FAELLE.ueberlappt));
    M[`upsertNeu.${wer}`] = await upsert(wer, FAELLE.ueberlappt);
    M[`upsertOk.${wer}`] = await upsert(wer, FAELLE.angrenzend);
    M[`insertNeu.${wer}`] = await upsert(wer, FAELLE.ueberlappt, ohneZeile);
    M[`insertOk.${wer}`] = await upsert(wer, FAELLE.angrenzend, ohneZeile);
  }
  await db.query("update public.app_state set value = $1 where key = 'state:buero'", [JSON.stringify(BASIS)]);
  await schalter(false); M.zurueck = await messen();
}, 600000);

describe("E7 432990 · W1D.1 : chevauchements Büro refusés au serveur, sous AUS", () => {
  it("AUS : la prod d'aujourd'hui — lohn et master écrivent tout, recouvrements compris", () => {
    for (const [k, v] of Object.entries(M.aus)) expect(v, k).toBe("ok");
  });
  it("AN : un recouvrement (même MA, même jour), y compris par-dessus minuit → P0001, pour tout compte", () => {
    expect(M.an).toMatchObject({ "lohn.ueberlappt": "P0001", "lohn.nachtUeber": "P0001", "master.ueberlappt": "P0001", "master.nachtUeber": "P0001" });
  });
  it("AN : bord à bord, sans von/bis, ligne effacée (ou recouvrant une ligne effacée), autre MA, autre jour → permis", () => {
    for (const wer of ["lohn", "master"]) for (const k of ["angrenzend", "ohneZeit", "geloescht", "gegenGeloescht", "andererMa", "andererTag"]) expect(M.an[`${wer}.${k}`], `${wer}.${k}`).toBe("ok");
  });
  it("AN : un recouvrement ANCIEN déjà stocké n'empêche pas d'ajouter une ligne qui ne chevauche rien", () => {
    expect(M.altUeberlappt).toBe("ok");
  });
  it("AN, chemin UPSERT (v2) : données déjà en chevauchement + ligne sans rapport → permis ; upsert qui crée un chevauchement → P0001 ; INSERT d'une clé absente avec chevauchement → P0001", () => {
    for (const wer of ["lohn", "master"]) {
      expect(M[`upsertAlt.${wer}`], `upsertAlt.${wer}`).toBe("ok");
      expect(M[`upsertNeu.${wer}`], `upsertNeu.${wer}`).toBe("P0001");
      expect(M[`upsertOk.${wer}`], `upsertOk.${wer}`).toBe("ok");
      expect(M[`insertNeu.${wer}`], `insertNeu.${wer}`).toBe("P0001");
      expect(M[`insertOk.${wer}`], `insertOk.${wer}`).toBe("ok");
    }
  });
  it("retour AUS : exactement la mesure AUS", () => {
    expect(M.zurueck).toEqual(M.aus);
  });
  it("les deux fonctions ne sont exécutables ni par anon ni par authenticated ; anon → 42501", async () => {
    const r = (await db.query(`select has_function_privilege('anon', 'public.app_state_buero_ueberlappung()', 'execute') a,
      has_function_privilege('authenticated', 'public.app_state_buero_ueberlappung()', 'execute') b,
      has_function_privilege('anon', 'public.buero_minuten(text)', 'execute') c,
      has_function_privilege('authenticated', 'public.buero_minuten(text)', 'execute') d`)).rows[0];
    expect(r).toEqual({ a: false, b: false, c: false, d: false });
    expect(await essai("anon", "select public.buero_minuten('08:00')")).toBe("42501");
  });
});
