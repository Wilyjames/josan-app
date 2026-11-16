// ============================================================
//  R3.4 (28.10.2026) — state:tankbelegzuordnung DEVIENT BASCULABLE.
//
//  Le miroir existait (kvs_tankbelegzuordnung → kraftstoff_kv_eintraege,
//  20261027020600 : déclencheur trg_95 après l'écriture, parité
//  kvs_tankbelegzuordnung_paritaet) et le registre serveur de lecture le
//  portait déjà (kv_lese_quellen, 20261027060000). Seule la `sperre` du
//  registre client (« Agent RLS-Schreiben … ») le gelait : leseOffen faux,
//  lese-schalter.mjs refusait « gesperrt ». Elle est levée.
//
//  Ici, toutes migrations jouées, avec les formes RÉELLES de la carte :
//   ① écrire → une ligne par Beleg, identique à l'entrée du KV ; parité du
//     miroir 0 ; parité de lecture : gleich ;
//   ② ce que le KV retire quitte la table ; parité toujours 0 ;
//   ③ read_from["kvs:tankbelegzuordnung"] = tables → kv_tabellen_lesen rend
//     la recomposition (quelle « tabellen »), égale au KV, version du KV ;
//   ④ la bascule est permise par lese-schalter (plus de « gesperrt »), et
//     refusée tant que le miroir est éteint. Ordre du Deploy : dual (la forme
//     de lecture se tient, trg_96), mesure, puis tables.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN, leseOffen } from "../../data/kvLeseQuellen.js";

const KEY = "state:tankbelegzuordnung";
const KS = "00000000-0000-4000-8000-0000034f2001";
// Les quatre formes que la maison écrit (kraftstoff/repository.js) :
const A = {
  "beleg-auto": { baustelleKey: "02.11-08.11.26|0", baustelle: "ECRAN-TEST", note: "Vorschlag aus der Prüfung — bitte freigeben",
    von: "Kraftstoff", ts: "2026-10-27T15:20:00.000Z", automatisch: true, status: "vorschlag" },          // belegAutoZuordnen
  "beleg-ma": { ziele: [{ baustelleKey: "02.11-08.11.26|0", baustelle: "ECRAN-TEST" }, { baustelleKey: "02.11-08.11.26|1", baustelle: "NORD" }],
    note: "über Lager · 2 Baustellen", modus: "automatisch", von: "Anna Muster", ts: "2026-10-27T16:00:00.000Z" },   // dépôt du Beleg (K3)
  "beleg-hand": { baustelleKey: "02.11-08.11.26|1", baustelle: "NORD", note: "", von: "LN-Management", ts: "2026-10-28T08:00:00.000Z" },
  "beleg-frei": { baustelleKey: "02.11-08.11.26|0", baustelle: "ECRAN-TEST", automatisch: true, status: "freigegeben",
    freigegebenVon: "Kraftstoff", freigegebenAm: "2026-10-28T09:00:00.000Z" },
};
const B = { ...A }; delete B["beleg-hand"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 9100;
const kv = (wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [KEY, JSON.stringify(wert), v]); };
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const zeilen = async () => Object.fromEntries((await q(
  "select eintrag_id, daten from public.kraftstoff_kv_eintraege where quelle = $1 order by 1", [KEY])).map((z) => [z.eintrag_id, z.daten]));
const spiegelParitaet = async () => (await eins("select public.kvs_tankbelegzuordnung_paritaet() r")).r;
const leseParitaet = async () => (await eins("select public.kv_lese_paritaet('tankbelegzuordnung', false) r")).r;
const fehler = async () => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ('tankbelegzuordnung', 'lese_tankbelegzuordnung')")).n;
async function alsKraftstoff(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KS, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'ks@r34z.test')", [KS]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'ks@r34z.test', 'dispo', 'kraftstoff')", [KS]);
  await setze("kv_spiegel", { tankbelegzuordnung: "an" });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.4 · state:tankbelegzuordnung — miroir, parité, lecture par les tables", () => {
  it("le registre : miroir et lecture déclarés, la lecture n'est plus gelée", async () => {
    expect(await q("select schluessel, funktion, paritaet from public.kv_spiegel_quellen where domaene = 'tankbelegzuordnung'"))
      .toEqual([{ schluessel: KEY, funktion: "kvs_tankbelegzuordnung", paritaet: "kvs_tankbelegzuordnung_paritaet" }]);
    const s = await eins("select schluessel, spec, zeilen, tabelle from public.kv_lese_quellen where domaene = 'tankbelegzuordnung'");
    expect(s).toEqual({ schluessel: KEY, spec: KV_LESE_QUELLEN.tankbelegzuordnung.spec, zeilen: "kv4", tabelle: "kraftstoff_kv_eintraege" });
    expect(KV_LESE_QUELLEN.tankbelegzuordnung.sperre).toBe(null);
    expect(leseOffen("tankbelegzuordnung")).toBe(true);
  });

  it("① écrire → une ligne par Beleg, identique ; parité du miroir 0, lecture gleich (mesure dual)", async () => {
    // l'ordre du Deploy : dual d'abord — la forme de lecture (trg_96) ne se tient qu'en dual/tables
    await setze("read_from", { "kvs:tankbelegzuordnung": "dual" });
    await kv(A);
    expect(await fehler()).toBe(0);
    expect(await zeilen()).toEqual(A);
    expect(await spiegelParitaet()).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    expect(await leseParitaet()).toMatchObject({ schluessel: 1, gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0 });
  });

  it("② ce que le KV retire quitte la table ; parité toujours 0", async () => {
    await kv(B);
    expect(await zeilen()).toEqual(B);
    expect(await spiegelParitaet()).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    expect(await leseParitaet()).toMatchObject({ schluessel: 1, gleich: 1, abweichend: 0 });
  });

  it("③ basculé sur tables : kv_tabellen_lesen rend la recomposition, égale au KV, version du KV", async () => {
    await setze("read_from", { "kvs:tankbelegzuordnung": "tables" });
    const [t] = await alsKraftstoff(() => q("select key, value, version, quelle from public.kv_tabellen_lesen($1::text[])", [[KEY]]));
    const k = await eins("select value, version from public.app_state where key = $1", [KEY]);
    expect(t.quelle).toBe("tabellen");
    expect(JSON.parse(t.value)).toEqual(JSON.parse(k.value));
    expect(Number(t.version)).toBe(Number(k.version));
    await setze("read_from", { "kvs:tankbelegzuordnung": "dual" });
  });

  it("④ lese-schalter permet la bascule (plus « gesperrt ») ; miroir éteint → refusée", async () => {
    const { bedingungen } = await import("../../../scripts/w4/lese-schalter.mjs");
    const par = await leseParitaet();
    const sp = await spiegelParitaet();
    expect(bedingungen("tankbelegzuordnung", "dual", { stand: { spiegel_an: true, modus: "kv" }, paritaet: par, spiegelParitaet: sp })).toEqual([]);
    expect(bedingungen("tankbelegzuordnung", "dual", { stand: { spiegel_an: false, modus: "kv" }, paritaet: par, spiegelParitaet: sp }))
      .toEqual(["kv_spiegel ist aus"]);
  });
});
