// ============================================================
//  REVUE bestaetigung · 11.11.2026 · F30 (= H1) — le renommage AU SERVEUR
//  (public.mitarbeiter_umbenennen) emporte aussi les retours en attente
//  (state:warueck), les cas ouverts (state:planungsfaelle) et les relances
//  (state:erinner). Migration 20261111310000.
//
//  Joue les migrations jusqu'à 20261111310000 (exclue) et MESURE le rouge :
//  le retour ouvert garde l'ancien nom. Joue ensuite la migration et mesure :
//  ① renommage complet (anciens champs gardés, dossiers clos intacts) ;
//  ② idempotente ; ③ homonyme : warueck/erinner sans identifiant ne bougent
//  pas ; ④ les droits ne changent pas (Einsatzleitung refusée) ; ⑤ la
//  Verwaltung, sans part « bestaetigung » à la garde des parts : le
//  renommage aboutit comme hier, le magasin refusé reste et se nomme.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const NEU = "20261111310000";
const U = (n) => `00000000-0000-4000-8000-0000000f3${String(n).padStart(3, "0")}`;
const DU = { verwaltung: U(1), einsatzleiter: U(2), master: U(3) };
const STAMM = { mitarbeiter: [{ id: "ma-1", name: "Ana Neu" }, { id: "ma-2", name: "Bo Beispiel" }, { id: "ma-3", name: "Cleo Doppel" }] };
const START = {
  "state:warueck": [
    { id: "w1", tag: "KW-A", name: "Ana Alt", umfang: "woche", antwort: "bestaetigt", st: "offen" },
    { id: "w2", tag: "KW-A", name: "Ana Alt", umfang: "woche", antwort: "abgelehnt", st: "verworfen" },
    { id: "w3", tag: "KW-A", name: "Bo Beispiel", umfang: "woche", antwort: "bestaetigt", st: "offen" },
  ],
  "state:planungsfaelle": [
    { id: "f1", tag: "KW-A", name: "Ana Alt", schichtKey: "b0:t2:p0", status: "offen", quelle: "abwesenheit" },
    { id: "f2", tag: "KW-A", name: "Ana Alt", schichtKey: "b0:t3:p0", status: "entschieden" },
  ],
  "state:erinner": { "KW-A_ana alt": ["2026-11-10T08:00:00.000Z"], "KW-A_bo beispiel": ["x"] },
};
const KEYS = Object.keys(START);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const umbenennen = (sub, id, alt, neu) =>
  als(sub, async () => (await q("select public.mitarbeiter_umbenennen($1, $2, $3) r", [id, alt, neu]))[0].r);
const lesen = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
const alle = async () => Object.fromEntries(await Promise.all(KEYS.map(async (k) => [k, await lesen(k)])));
async function setzen(werte) {
  for (const [k, v] of Object.entries(werte)) {
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
  }
}

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [d, id] of Object.entries(DU)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, d + "@f30.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, d + "@f30.test", d]);
  }
  await setzen({ "app:stammdaten": STAMM, ...START });
  // le rouge d'avant, mesuré
  vorher.r = await umbenennen(DU.master, "ma-1", "Ana Alt", "Ana Neu");
  vorher.werte = await alle();
  await setzen(START);
  for (const f of dateien.filter((x) => x >= NEU)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("F30 · mitarbeiter_umbenennen emporte retours, cas ouverts et relances", () => {
  it("le rouge d'avant : le retour ouvert, le cas ouvert et la relance gardent l'ancien nom", () => {
    expect(vorher.r.zahlen).toEqual({});
    expect(vorher.werte["state:warueck"][0].name).toBe("Ana Alt");
    expect(vorher.werte["state:planungsfaelle"][0].name).toBe("Ana Alt");
    expect(vorher.werte["state:erinner"]["KW-A_ana neu"]).toBeUndefined();
  });

  it("④ les droits ne changent pas : l'Einsatzleitung est refusée, rien n'est écrit", async () => {
    const vor = await alle();
    await expect(umbenennen(DU.einsatzleiter, "ma-1", "Ana Alt", "Ana Neu")).rejects.toThrow(/Berechtigung/);
    expect(await alle()).toEqual(vor);
  });

  it("⑤ Verwaltung : la garde des parts refuse warueck → le renommage aboutit, rien n'est élargi, le refus est nommé", async () => {
    const r = await umbenennen(DU.verwaltung, "ma-1", "Ana Alt", "Ana Neu");
    expect(r.nichts).toBe(false);
    expect(r.verweigert).toContain("state:warueck");
    const n = await alle();
    expect(n["state:warueck"]).toEqual(START["state:warueck"]);
    for (const k of Object.keys(r.zahlen)) expect(r.verweigert).not.toContain(k);
    await setzen(START);
  });

  it("① après la migration : nom neuf sur ce qui est ouvert, ancien gardé, dossiers clos intacts", async () => {
    const ab = (await q("select coalesce(max(id), 0) m from public.event_log"))[0].m;
    const r = await umbenennen(DU.master, "ma-1", "Ana Alt", "Ana Neu");
    expect(r.verweigert).toBeUndefined();
    expect(r.zahlen).toEqual({ "state:erinner": 1, "state:warueck": 1, "state:planungsfaelle": 1 });
    const n = await alle();
    expect(n["state:warueck"][0]).toEqual({ ...START["state:warueck"][0], name: "Ana Neu", name_vorher: "Ana Alt" });
    expect(n["state:warueck"][1]).toEqual(START["state:warueck"][1]);
    expect(n["state:warueck"][2]).toEqual(START["state:warueck"][2]);
    expect(n["state:planungsfaelle"][0]).toMatchObject({ name: "Ana Neu", name_vorher: "Ana Alt", schichtKey: "b0:t2:p0" });
    expect(n["state:planungsfaelle"][1]).toEqual(START["state:planungsfaelle"][1]);
    expect(n["state:erinner"]["KW-A_ana neu"]).toEqual(["2026-11-10T08:00:00.000Z"]);
    expect(n["state:erinner"]["KW-A_ana alt"]).toEqual(["2026-11-10T08:00:00.000Z"]);   // l'ancienne clef reste
    const spuren = (await q("select aktion, domaene, payload from public.event_log where quelle_key = 'mitarbeiter_umbenennen' and id > $1 order by id", [ab]))
      .map((x) => `${x.payload.key}:${x.domaene}.${x.aktion}`).sort();
    expect(spuren).toEqual(["state:erinner:bestaetigung.bestaetigungen_umbenannt",
      "state:planungsfaelle:bestaetigung.planungsfaelle_umbenannt", "state:warueck:bestaetigung.rueckmeldungen_umbenannt"]);
  });

  it("② idempotente : rejouée, rien n'est écrit", async () => {
    const vor = await alle();
    const r = await umbenennen(DU.master, "ma-1", "Ana Alt", "Ana Neu");
    expect(r.zahlen).toEqual({});
    expect(await alle()).toEqual(vor);
  });

  it("③ homonyme : un autre porte le nom neuf → retours et relances sans identifiant ne bougent pas", async () => {
    const vor = await alle();
    const r = await umbenennen(DU.master, "ma-2", "Bo Beispiel", "Cleo Doppel");
    expect(r.geteilt).toBe(true);
    const n = await alle();
    expect(n["state:warueck"]).toEqual(vor["state:warueck"]);
    expect(n["state:erinner"]).toEqual(vor["state:erinner"]);
  });
});
