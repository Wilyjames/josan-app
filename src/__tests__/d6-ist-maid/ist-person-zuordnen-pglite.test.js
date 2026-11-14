// ============================================================
//  D6 (14.11.2026, M2.a2-droits) · « STUNDEN OHNE PERSON » — BANC SERVEUR de la RPC
//  public.ist_person_zuordnen (migration D6). Sous PGlite : toutes les migrations, le seed,
//  les droits de PRODUCTION (supabase/baseline/rollenrechte-produktion.json), puis la
//  migration D6 rejouée comme à son premier passage. Seize profils + anon. DONNÉES INVENTÉES.
//   ① AUS (clé absente) : 42501 même pour le Lohnmanager ; rien n'est écrit ;
//   ② EIN : les profils sans le droit → 42501 ; anon → 42501 ; rien n'est écrit ;
//   ③ EIN, Lohnmanager : A (sans personne) → X « hand », B (personne du plan) → confirmée
//     « plan » : seuls maId et la marque « zugeordnet » bougent, version + 1, le miroir prend la personne, une trace par case ;
//   ④ refus nommés, TOUT OU RIEN : case qui a déjà un maId, maId inconnu, cellule qui porte une
//     AUTRE personne, mois clos, clé absente, doublon, entrée vide ; version périmée → 40001 ; rien n'est écrit ;
//   ⑤ administrator et geschaeftsfuehrung passent aussi ; le droit est LU (donné au
//     teamleiter → passe) ; semis : les trois rôles seulement ; un second passage ne rend
//     pas un droit retiré ;
//   ⑥ catalogue serveur = catalogue client (src/lib/rechteKatalog.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { rechteKatalog } from "../../lib/rechteKatalog.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";

const MIG = fs.readdirSync(path.join(process.cwd(), "supabase", "migrations")).find((f) => /_d6_ist_person_zuordnen\.sql$/.test(f));
const S1_EIN = "20261103180290_s1_schalter_ein.sql";
const RECHT = "sonder.ist_person_zuordnen";
const SCHREIBER = ["administrator", "geschaeftsfuehrung", "lohn"];
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000d60${String(i).padStart(2, "0")}`;
const K = Object.fromEntries(ROLLEN.map((r, i) => [r, { sub: uid(i + 1), rolle: r, email: `${r}@d6-zuordnen.test` }]));

const TAG = "02.11-08.11.26";      // mois ouvert
const TAG_ZU = "05.10-11.10.26";   // octobre : clos dans ce monde
const ID_B = "ma-d6-b", ID_E = "ma-d6-e", ID_X = "ma-d6-x";
const KA = `${TAG}_0_0_0`, KB = `${TAG}_0_0_1`, KE = `${TAG}_0_0_2`, KZ = `${TAG_ZU}_0_0_0`;
const UUID = {};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, fn) {
  const claims = k ? { sub: k.sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(k ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const roh = async (sql, p) => { await db.exec("set session_replication_role = replica"); try { return await q(sql, p); } finally { await db.exec("set session_replication_role = origin"); } };
const schalter = (wert) => (wert == null
  ? roh("update public.app_config set value = value - 'zeit:ist_person_zuordnen' where key = 'read_from'")
  : roh("update public.app_config set value = value || jsonb_build_object('zeit:ist_person_zuordnen', $1::text) where key = 'read_from'", [wert]));
const ist = async () => { const r = (await q("select value, version from public.app_state where key = 'state:ist'"))[0]; return { v: JSON.parse(r.value), version: Number(r.version) }; };
const zuordnen = (k, version, eintraege) => als(k, () => db.query("select public.ist_person_zuordnen($1, $2::jsonb) r", [version, JSON.stringify(eintraege)]))
  .then((x) => ({ ok: true, r: x.rows[0].r }), (e) => ({ ok: false, code: e.code, msg: e.message }));
const spuren = async () => q("select akteur::text a, payload from public.event_log where typ = 'ist_person_zugeordnet' order by id");
const spiegel = async (key) => (await q("select mitarbeiter_id::text m from public.ist_zeiten where source_key = $1", [`state:ist|${key}`]))[0]?.m ?? null;
const rollenMitRecht = async () => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r);
async function inTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }

function woche(tag) {
  const b = emptyBlock();
  b.titles[0] = "D6-ZUORDNEN";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-D6" };
  const z = (x) => Array(7).fill(null).map((_, d) => (d === 0
    ? { funktion: "100 SI", auto: "", gemeldet: "", abgerechnet: "", ...x }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  b.pers = [{ perDay: z({ gemeldet: "Ohne Fiche" }) },
    { perDay: z({ gemeldet: "Bert Dsechs", maId: ID_B }) },
    { perDay: z({ gemeldet: "Emil Dsechs", maId: ID_E }) }];
  return { tag, monday: "2026-11-02T00:00:00.000Z", blocks: [b] };
}
const IST = {
  [KA]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", plan: 450 },
  [KB]: { von: "07:00", bis: "15:10", ts: "2026-11-02T15:20:00.000Z", st: "ok" },
  [KE]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", maId: ID_E },
  [KZ]: { von: "07:00", bis: "15:00", ts: "2026-10-05T15:20:00.000Z" },
};

beforeAll(async () => {
  expect(MIG, "la migration D6 est dans l'arbre").toBeTruthy();
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== S1_EIN) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await q("delete from public.rechte_katalog where recht = $1", [RECHT]);   // premier passage en prod
  await spielen(db, MIG);
  for (const k of Object.values(K)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    if (k.rolle === "mitarbeiter") await q("insert into public.profiles (id, email, role, name, aktiv) values ($1, $2, 'mitarbeiter', $3, true)", [k.sub, k.email, k.rolle]);
    else await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [k.sub, k.email, ROLLE_ZU_DROLE[k.rolle], k.rolle]);
  }
  await roh("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"ist":"an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"ist":"an"}'::jsonb`);
  for (const [id, name] of [[ID_B, "Bert Dsechs"], [ID_E, "Emil Dsechs"], [ID_X, "Xaver Dsechs"]])
    UUID[id] = (await q("insert into public.mitarbeiter (source_key, name) values ($1, $2) returning id", [id, name]))[0].id;
  const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await setzen("app:stammdaten", { mitarbeiter: [{ id: ID_B, name: "Bert Dsechs" }, { id: ID_E, name: "Emil Dsechs" }, { id: ID_X, name: "Xaver Dsechs" }] });
  await setzen(`plan:week:${TAG}`, packWeek(woche(TAG)));
  await setzen(`plan:week:${TAG_ZU}`, packWeek(woche(TAG_ZU)));
  await setzen("state:monatsabschluss", { "2026-10": { status: "geschlossen" } });
  await setzen("state:ist", IST);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("D6 · ist_person_zuordnen : la porte serveur", { timeout: 600000 }, () => {
  it("① AUS : 42501 même pour le Lohnmanager ; rien n'est écrit", async () => {
    await schalter(null);
    const vor = await ist();
    const r = await zuordnen(K.lohn, vor.version, [{ key: KA, maId: ID_X }]);
    expect(r.ok).toBe(false); expect(r.code).toBe("42501");
    expect(await ist()).toEqual(vor);
    expect(await spuren()).toEqual([]);
  });

  it("② EIN : sans le droit → 42501 (13 profils) ; anon → 42501 ; rien n'est écrit", async () => {
    await schalter("an");
    const vor = await ist();
    for (const r of ROLLEN.filter((x) => !SCHREIBER.includes(x))) {
      const x = await zuordnen(K[r], vor.version, [{ key: KA, maId: ID_X }]);
      expect(x.ok, r).toBe(false); expect(x.code, r).toBe("42501");
    }
    const a = await zuordnen(null, vor.version, [{ key: KA, maId: ID_X }]);
    expect(a.ok).toBe(false); expect(a.code).toBe("42501");
    expect(await ist()).toEqual(vor);
    expect(await spuren()).toEqual([]);
  });

  it("③ EIN, Lohnmanager : A → X (hand), B confirmée (plan) ; seul maId bouge ; le miroir suit ; une trace par case", async () => {
    await schalter("an");
    await inTx(async () => {
      const vor = await ist();
      expect(await spiegel(KA)).toBeNull();
      expect(await spiegel(KB)).toBe(UUID[ID_B]);
      const r = await zuordnen(K.lohn, vor.version, [{ key: KA, maId: ID_X }, { key: KB, maId: ID_B, quelle: "plan" }]);
      expect(r.ok, r.msg).toBe(true);
      expect(r.r).toEqual({ ok: true, version: vor.version + 1, zugeordnet: 2 });
      const nach = await ist();
      expect(nach.version).toBe(vor.version + 1);
      expect(nach.v).toEqual({ ...vor.v, [KA]: { ...vor.v[KA], maId: ID_X, zugeordnet: true }, [KB]: { ...vor.v[KB], maId: ID_B, zugeordnet: true } });
      expect(await spiegel(KA)).toBe(UUID[ID_X]);
      expect(await spiegel(KB)).toBe(UUID[ID_B]);
      expect(await spiegel(KE)).toBe(UUID[ID_E]);
      const s = await spuren();
      expect(s.map((x) => [x.a, x.payload.key, x.payload.maId, x.payload.quelle, x.payload.von])).toEqual([
        [K.lohn.sub, KA, ID_X, "hand", K.lohn.sub], [K.lohn.sub, KB, ID_B, "plan", K.lohn.sub]]);
      for (const x of s) expect(Object.keys(x.payload).sort()).toEqual(["key", "maId", "quelle", "von"]);
    });
  });

  it("④ refus nommés, tout ou rien ; version périmée → 40001 ; rien n'est écrit", async () => {
    await schalter("an");
    const vor = await ist();
    const faelle = [
      [[{ key: KA, maId: ID_X }, { key: KE, maId: ID_X }], `${KE} : hat_schon_person`],
      [[{ key: KA, maId: "ma-unbekannt" }], `${KA} : person_unbekannt`],
      [[{ key: KZ, maId: ID_X }], `${KZ} : monat_geschlossen`],
      [[{ key: `${TAG}_0_0_9`, maId: ID_X }], `${TAG}_0_0_9 : fall_fehlt`],
      [[{ key: KA, maId: ID_X }, { key: KA, maId: ID_B }], `${KA} : hat_schon_person`],
      [[{ key: KA, maId: "" }], `${KA} : person_unbekannt`],
      [[{ key: KB, maId: ID_X }], `${KB} : zelle_hat_andere_person`],   // la cellule (Bert) gagne : décision M4 14.11
    ];
    for (const [eintraege, motif] of faelle) {
      const r = await zuordnen(K.lohn, vor.version, eintraege);
      expect(r.ok, motif).toBe(false); expect(r.code, motif).toBe("22023");
      expect(r.msg, motif).toContain(motif);
      expect(r.msg).toContain("nichts wurde geschrieben");
    }
    const leer = await zuordnen(K.lohn, vor.version, []);
    expect(leer.ok).toBe(false); expect(leer.code).toBe("22023");
    const alt = await zuordnen(K.lohn, vor.version - 1, [{ key: KA, maId: ID_X }]);
    expect(alt.ok).toBe(false); expect(alt.code).toBe("40001");
    expect(await ist()).toEqual(vor);
    expect(await spuren()).toEqual([]);
    expect(await spiegel(KA)).toBeNull();
  });

  it("⑤ administrator et geschaeftsfuehrung passent ; le droit est LU ; semis : les trois rôles ; second passage sans effet", async () => {
    await schalter("an");
    expect(await rollenMitRecht()).toEqual([...SCHREIBER].sort());
    for (const r of ["administrator", "geschaeftsfuehrung"]) {
      await inTx(async () => {
        const vor = await ist();
        const x = await zuordnen(K[r], vor.version, [{ key: KA, maId: ID_X }]);
        expect(x.ok, `${r} : ${x.msg}`).toBe(true);
      });
    }
    await inTx(async () => {
      await roh("insert into public.role_permissions (rolle, permission) values ('teamleiter', $1)", [RECHT]);
      const vor = await ist();
      const x = await zuordnen(K.teamleiter, vor.version, [{ key: KA, maId: ID_X }]);
      expect(x.ok, x.msg).toBe(true);
    });
    //  dernier geste du banc (hors transaction : la migration se rejoue telle quelle) ; le droit est rendu ensuite.
    await roh("delete from public.role_permissions where rolle = 'lohn' and permission = $1", [RECHT]);
    await spielen(db, MIG);
    expect(await rollenMitRecht()).toEqual(["administrator", "geschaeftsfuehrung"]);
    const vor = await ist();
    const x = await zuordnen(K.lohn, vor.version, [{ key: KA, maId: ID_X }]);
    expect(x.ok).toBe(false); expect(x.code).toBe("42501");
    await roh("insert into public.role_permissions (rolle, permission) values ('lohn', $1) on conflict do nothing", [RECHT]);
  });

  it("⑥ catalogue serveur = catalogue client", async () => {
    const srv = (await q("select recht, art, gruppe, label, standard, unentziehbar from public.rechte_katalog where recht = $1", [RECHT]))[0];
    expect(srv).toBeTruthy();
    const cli = rechteKatalog().find((x) => x.recht === RECHT || x.id === RECHT || x.key === RECHT);
    expect(cli, "le droit est dans src/lib/rechteKatalog.js").toBeTruthy();
    expect([...(cli.standard || [])].sort()).toEqual([...srv.standard].sort());
    expect(srv.standard.sort()).toEqual(["chefin", "lohn", "master"]);
  });
});
