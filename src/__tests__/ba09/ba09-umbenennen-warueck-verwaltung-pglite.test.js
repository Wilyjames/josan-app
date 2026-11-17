// ============================================================
//  ba-09 · 11.11.2026 — décision M1 23:07Z (point 3 de la revue bestaetigung) :
//  la Verwaltung qui renomme un MA emporte ses retours WhatsApp EN ATTENTE
//  (state:warueck), derrière la porte C15 e23 (AUS). Migration 20261112418520.
//
//  Joue TOUTES les migrations. Porte AUS : le comportement de F30, à l'identique
//  (warueck refusé, nommé dans `verweigert`). Porte EIN : le renommage par la
//  Verwaltung emporte le retour ouvert — la validation (gleicherName, rueck.js
//  gedeckteEinsaetze) retrouve la cellule du nom neuf ; et RIEN d'autre ne
//  s'ouvre : un PATCH direct de la Verwaltung, un rôle sans schreiben.verwaltung,
//  les autres magasins donnent ce qu'ils donnaient porte AUS. Monde inventé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { gleicherName } from "../../lib/format.js";
import fs from "node:fs";

const U = (n) => `00000000-0000-4000-8000-0000000b9${String(n).padStart(3, "0")}`;
const DU = { verwaltung: U(1), einsatzleiter: U(2), master: U(3) };
const STAMM = { mitarbeiter: [{ id: "ma-1", name: "Ana Neu" }, { id: "ma-2", name: "Bo Beispiel" }] };
const START = {
  "state:warueck": [
    { id: "w1", tag: "KW-A", name: "Ana Alt", maId: "ma-1", umfang: "woche", antwort: "bestaetigt", st: "offen" },
    { id: "w2", tag: "KW-A", name: "Ana Alt", umfang: "woche", antwort: "abgelehnt", st: "verworfen" },
    { id: "w3", tag: "KW-A", name: "Bo Beispiel", umfang: "woche", antwort: "bestaetigt", st: "offen" },
  ],
  "state:planungsfaelle": [
    { id: "f1", tag: "KW-A", name: "Ana Alt", schichtKey: "b0:t2:p0", status: "offen", quelle: "abwesenheit" },
  ],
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
const aus = {}, ein = {};
const tuer = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e23'", [an]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [d, id] of Object.entries(DU)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, d + "@ba09.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, d + "@ba09.test", d]);
  }
  await setzen({ "app:stammdaten": STAMM, ...START });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ba-09 · e23 — la Verwaltung renomme, le retour en attente suit", () => {
  it("la porte e23 existe et est AUS par défaut", async () => {
    expect(await q("select scharf from public.app_state_c15_schalter where tuer = 'e23'")).toEqual([{ scharf: false }]);
  });

  it("AUS : comme F30 — warueck refusé à la Verwaltung, nommé, rien n'est écrit dedans", async () => {
    await tuer(false);
    const r = await umbenennen(DU.verwaltung, "ma-1", "Ana Alt", "Ana Neu");
    expect(r.nichts).toBe(false);
    expect(r.verweigert).toContain("state:warueck");
    const n = await alle();
    expect(n["state:warueck"]).toEqual(START["state:warueck"]);
    aus.r = r; aus.faelle = n["state:planungsfaelle"];
    await setzen(START);
  });

  it("EIN : la Verwaltung renomme → le retour ouvert prend le nom neuf, la validation retrouve la cellule", async () => {
    await tuer(true);
    const ab = (await q("select coalesce(max(id), 0) m from public.event_log"))[0].m;
    const r = await umbenennen(DU.verwaltung, "ma-1", "Ana Alt", "Ana Neu");
    ein.r = r;
    expect(r.zahlen["state:warueck"]).toBe(1);
    expect(r.verweigert || []).not.toContain("state:warueck");
    const w = (await alle())["state:warueck"];
    expect(w[0]).toEqual({ ...START["state:warueck"][0], name: "Ana Neu", name_vorher: "Ana Alt" });
    expect(w[1]).toEqual(START["state:warueck"][1]);   // dossier clos : intact
    expect(w[2]).toEqual(START["state:warueck"][2]);   // autre MA : intact
    expect(gleicherName(w[0].name, STAMM.mitarbeiter[0].name)).toBe(true);   // « 0 Schichten übernommen » levé
    const spur = await q("select aktion from public.event_log where quelle_key = 'mitarbeiter_umbenennen' and id > $1 and payload ->> 'key' = 'state:warueck'", [ab]);
    expect(spur.map((x) => x.aktion)).toEqual(["rueckmeldungen_umbenannt"]);
  });

  it("EIN : rien d'autre ne bouge — les autres magasins (planungsfaelle, …) donnent ce qu'ils donnaient AUS", async () => {
    expect((await alle())["state:planungsfaelle"]).toEqual(aus.faelle);
    const restEin = { ...ein.r.zahlen }; delete restEin["state:warueck"];
    const restAus = { ...aus.r.zahlen }; delete restAus["state:warueck"];
    expect(restEin).toEqual(restAus);
    expect((ein.r.verweigert || []).filter((k) => k !== "state:warueck")).toEqual((aus.r.verweigert || []).filter((k) => k !== "state:warueck"));
  });

  it("EIN : l'empreinte ne survit pas à l'appel", async () => {
    const g = await als(DU.verwaltung, async () => (await q("select coalesce(current_setting('josan.umbenennen_warueck', true), '') g"))[0].g);
    expect(g).toBe("");
  });

  it("EIN : un PATCH direct de la Verwaltung sur state:warueck (même transition) reste refusé", async () => {
    await setzen(START);
    const neu = START["state:warueck"].map((e, i) => (i === 0 ? { ...e, name: "Ana Neu", name_vorher: "Ana Alt" } : e));
    await expect(als(DU.verwaltung, () => q("update public.app_state set value = $1 where key = 'state:warueck'", [JSON.stringify(neu)])))
      .rejects.toThrow(/Berechtigung/);
    expect((await alle())["state:warueck"]).toEqual(START["state:warueck"]);
  });

  it("EIN : un autre rôle sans schreiben.verwaltung (Einsatzleitung) reste refusé, rien n'est écrit", async () => {
    const vor = await alle();
    await expect(umbenennen(DU.einsatzleiter, "ma-1", "Ana Alt", "Ana Neu")).rejects.toThrow(/Berechtigung/);
    expect(await alle()).toEqual(vor);
  });

  it("retour AUS : effet immédiat, de nouveau refusé", async () => {
    await tuer(false);
    await setzen(START);
    const r = await umbenennen(DU.verwaltung, "ma-1", "Ana Alt", "Ana Neu");
    expect(r.verweigert).toContain("state:warueck");
    expect((await alle())["state:warueck"]).toEqual(START["state:warueck"]);
  });
});
