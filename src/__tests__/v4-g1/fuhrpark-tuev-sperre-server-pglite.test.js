// ============================================================
//  M3 vague 4 · G1 point 3 (30.11.2026) — C36 : le SERVEUR refuse une Übernahme ou une Zuordnung vers un véhicule
//  au TÜV échu (20261130196200, trg_17 fuhrpark_protokoll_pflicht), sous read_from["fuhrpark:tuev_sperre_server_1130"].
//  La règle est celle du navigateur (fuhrpark/logic.js fahrzeugNutzungssperre ; repository.js:326 zuordnen, :425
//  zuordnungPeriodeSpeichern, :1321 protokollAnlegen) : chaque cas porte le verdict CALCULÉ par cette fonction.
//  PGlite, toutes les migrations, droits de production. Un seul monde : SANS 196200 (rouge : corps prod 0068dd78),
//  puis AVEC. Le Widerruf et la Rückgabe passent toujours. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { fahrzeugNutzungssperre } from "../../modules/fuhrpark/logic.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";

const M = "20261130196200_fuhrpark_tuev_sperre_server.sql";
const K = "state:fuhrpark", KV = "state:verwaltung";
const SCH = "fuhrpark:tuev_sperre_server_1130", FS = "fuhrpark:fs_sperre_server_1130";
const PROD_MD5 = "0068dd782d872abe28ff6b7030616b8d";
const HEUTE = berlinTag(new Date()), GESTERN = berlinTagPlus(HEUTE, -1);
const P = (o) => ({ kennzeichen: "X-T 1", zustand: "gut", km: 1000, ts: "2026-11-01T08:00:00.000Z", unterschriftId: "sig-1", ...o });
// F1 : TÜV valable ; F2 : TÜV échu depuis 2020, tenu par ma-a ; F3 : TÜV échu HIER ; F4 : TÜV aujourd'hui (valable) ;
// F5 : TÜV illisible ; F6 : TÜV en horodatage ISO échu ; F7 : sans TÜV
const ALT = {
  fahrzeuge: [{ id: "F1", kennzeichen: "X-T 1", tuevBis: "2099-12-31", mitarbeiterId: null },
    { id: "F2", kennzeichen: "X-T 2", tuevBis: "2020-01-01", mitarbeiterId: "ma-a" },
    { id: "F3", kennzeichen: "X-T 3", tuevBis: GESTERN, mitarbeiterId: null },
    { id: "F4", kennzeichen: "X-T 4", tuevBis: HEUTE, mitarbeiterId: null },
    { id: "F5", kennzeichen: "X-T 5", tuevBis: "bald", mitarbeiterId: null },
    { id: "F6", kennzeichen: "X-T 6", tuevBis: "2020-01-01T10:00:00.000Z", mitarbeiterId: null },
    { id: "F7", kennzeichen: "X-T 7", mitarbeiterId: null }],
  protokolle: [P({ id: "p0", fahrzeugId: "F2", art: "uebernahme", maId: "ma-a", mitarbeiterIdVorher: null })],
  zuordnungen: [{ id: "z0", fahrzeugId: "F2", mitarbeiterId: "ma-a", von: "2019-12-01T08:00:00.000Z", bis: null }],
  fuehrerscheine: {},
};
const fz = (s, id) => s.fahrzeuge.find((f) => f.id === id);
const mit = (s, o) => ({ ...s, ...o });
const haende = (s, id, ma) => s.fahrzeuge.map((f) => (f.id === id ? { ...f, mitarbeiterId: ma } : f));
const periode = (o) => ({ id: "zn", mitarbeiterId: "ma-b", ...o });
// Rückgabe de F2 par ma-a, puis son Widerruf (rendu à ma-a, nouvelle période ouverte comme protokollWiderrufen)
const RUECK = mit(ALT, { protokolle: [...ALT.protokolle, P({ id: "pr", fahrzeugId: "F2", art: "rueckgabe", maId: "ma-a", mitarbeiterIdVorher: "ma-a" })],
  fahrzeuge: haende(ALT, "F2", null), zuordnungen: [{ ...ALT.zuordnungen[0], bis: "2026-11-01T08:00:00.000Z" }] });
const WIDERRUF = mit(RUECK, { protokolle: RUECK.protokolle.map((p) => (p.id === "pr" ? { ...p, widerrufen: true, widerrufGrund: "falsch" } : p)),
  fahrzeuge: haende(RUECK, "F2", "ma-a"), zuordnungen: [...RUECK.zuordnungen, { id: "zw", fahrzeugId: "F2", mitarbeiterId: "ma-a", von: new Date().toISOString(), bis: null }] });
// la règle du navigateur, appliquée au cas : « tuev » si fahrzeugNutzungssperre refuse, sinon « ok »
const jetzt = (f) => (fahrzeugNutzungssperre(f) ? "tuev" : "ok");
const zeitraum = (f, von, bis) => (fahrzeugNutzungssperre(f, new Date(von)) || fahrzeugNutzungssperre(f, bis ? new Date(bis) : new Date()) ? "tuev" : "ok");
const FAELLE = {
  // [vorher, nachher, verdict du navigateur]
  "Übernahme neuve, F2 (TÜV échu 2020)": [RUECK, mit(RUECK, { protokolle: [...RUECK.protokolle, P({ id: "n1", fahrzeugId: "F2", art: "uebernahme", maId: "ma-b" })], fahrzeuge: haende(RUECK, "F2", "ma-b") }), jetzt(fz(ALT, "F2"))],
  "Übernahme neuve, F1 (TÜV valable)": [ALT, mit(ALT, { protokolle: [...ALT.protokolle, P({ id: "n1", fahrzeugId: "F1", art: "uebernahme", maId: "ma-b" })], fahrzeuge: haende(ALT, "F1", "ma-b") }), jetzt(fz(ALT, "F1"))],
  "Zuordnung directe F3 (TÜV échu hier)": [ALT, mit(ALT, { fahrzeuge: haende(ALT, "F3", "ma-b") }), jetzt(fz(ALT, "F3"))],
  "Zuordnung directe F4 (TÜV aujourd'hui)": [ALT, mit(ALT, { fahrzeuge: haende(ALT, "F4", "ma-b") }), jetzt(fz(ALT, "F4"))],
  "Zuordnung directe F5 (TÜV illisible)": [ALT, mit(ALT, { fahrzeuge: haende(ALT, "F5", "ma-b") }), "ok"],
  "Zuordnung directe F6 (TÜV ISO échu)": [ALT, mit(ALT, { fahrzeuge: haende(ALT, "F6", "ma-b") }), jetzt(fz(ALT, "F6"))],
  "Zuordnung directe F7 (sans TÜV)": [ALT, mit(ALT, { fahrzeuge: haende(ALT, "F7", "ma-b") }), jetzt(fz(ALT, "F7"))],
  "Zuordnung directe F2 vers un autre (TÜV échu)": [ALT, mit(ALT, { fahrzeuge: haende(ALT, "F2", "ma-b") }), jetzt(fz(ALT, "F2"))],
  "période neuve F3 ouverte (zuordnungPeriodeSpeichern)": [ALT, mit(ALT, { zuordnungen: [...ALT.zuordnungen, periode({ fahrzeugId: "F3", von: "2026-11-01T08:00:00.000Z", bis: null })] }), zeitraum(fz(ALT, "F3"), "2026-11-01T08:00:00.000Z", null)],
  "période neuve F2 passée, TÜV valable alors": [ALT, mit(ALT, { zuordnungen: [...ALT.zuordnungen, periode({ fahrzeugId: "F2", von: "2019-11-01T08:00:00.000Z", bis: "2019-11-20T16:00:00.000Z" })] }), zeitraum(fz(ALT, "F2"), "2019-11-01T08:00:00.000Z", "2019-11-20T16:00:00.000Z")],
  "période neuve F2, « bis » après l'échéance": [ALT, mit(ALT, { zuordnungen: [...ALT.zuordnungen, periode({ fahrzeugId: "F2", von: "2019-12-20T08:00:00.000Z", bis: "2020-01-10T16:00:00.000Z" })] }), zeitraum(fz(ALT, "F2"), "2019-12-20T08:00:00.000Z", "2020-01-10T16:00:00.000Z")],
  "période neuve F2 vers personne": [ALT, mit(ALT, { zuordnungen: [...ALT.zuordnungen, periode({ fahrzeugId: "F2", mitarbeiterId: null, von: "2026-11-01T08:00:00.000Z", bis: null })] }), "ok"],
  "période ouverte F2 déjà là, réécrite telle quelle": [ALT, mit(ALT, { zuordnungen: [...ALT.zuordnungen], fahrzeuge: [...ALT.fahrzeuge] }), "ok"],
  "Rückgabe de F2 (TÜV échu)": [ALT, RUECK, "ok"],
  "Widerruf de la Rückgabe : F2 rendu à la main d'avant (TÜV échu), période comprise": [RUECK, WIDERRUF, "ok"],
  "Widerruf d'une Übernahme, F2 rendu à personne": [ALT, mit(ALT, { protokolle: ALT.protokolle.map((p) => ({ ...p, widerrufen: true, widerrufGrund: "falsch" })), fahrzeuge: haende(ALT, "F2", null) }), "ok"],
  "FORGÉ : Widerruf de la Rückgabe, F2 posé chez un tiers": [RUECK, mit(WIDERRUF, { fahrzeuge: haende(WIDERRUF, "F2", "ma-b") }), "tuev"],
};
const ERWARTET = Object.fromEntries(Object.entries(FAELLE).map(([k, [, , e]]) => [k, e]));
let db, rot, md5Rot;
const schalter = (k, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${k}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${k}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${k}' where key = 'read_from'`);
async function schreibe(vorher, nachher, weg = "update") {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [K, JSON.stringify(vorher)]);
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KV, JSON.stringify({ maDokumente: [] })]);
    return await als(db, "fuhrpark", async () => {
      await db.exec("savepoint s");
      try {
        const r = weg === "upsert"
          ? await db.query("insert into public.app_state (key, value, updated_at) values ($1, $2, now()) on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at", [K, JSON.stringify(nachher)])
          : await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(nachher), K]);
        return r.affectedRows === 0 ? "0 Zeilen" : "ok";
      } catch (e) {
        await db.exec("rollback to savepoint s");
        return e.code === "42501" && /^TÜV abgelaufen — Fahrzeug darf nicht genutzt\/zugeordnet werden/.test(e.message) ? "tuev" : e.code + " " + e.message;
      }
    });
  } finally { await db.exec("rollback"); }
}
async function matrix(weg) { const o = {}; for (const [k, [v, n]] of Object.entries(FAELLE)) o[k] = await schreibe(v, n, weg); return o; }
const prosrcMd5 = async () => (await db.query("select md5(prosrc) m from pg_proc where proname = 'fuhrpark_protokoll_pflicht'")).rows[0].m;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M, "20261130198100_g4_widerruf_letztes_protokoll.sql", "20261130198400_g4_tuev_periode_bearbeiten.sql"] });   // vague 4 G4 : 198100/198400 repartent de ce corps (bancs v4-g4) — hors de ce monde
  md5Rot = await prosrcMd5();
  await schalter(SCH, true);
  rot = await matrix();
  await spielen(db, M); await spielen(db, M);   // rejouable
}, 600000);
afterAll(async () => { await db?.close(); });

describe("G1 · 3 — C36 : refus serveur d'un véhicule au TÜV échu (clé fuhrpark:tuev_sperre_server_1130)", () => {
  it("le monde SANS porte le corps de production (md5 prosrc 0068dd78…) ; la règle du navigateur refuse bien les cas « tuev »", () => {
    expect(md5Rot).toBe(PROD_MD5);
    expect(Object.values(ERWARTET).filter((v) => v === "tuev").length).toBe(7);
  });
  it("SANS 196200 (rouge) : tout passe, même vers un véhicule au TÜV échu", () => {
    expect(Object.values(rot).every((v) => v === "ok")).toBe(true);
    expect(rot).not.toEqual(ERWARTET);
  });
  it("AVEC, AN : le serveur rend le verdict du navigateur, cas par cas (update et upsert) ; Widerruf et Rückgabe passent", async () => {
    await schalter(SCH, true);
    expect(await matrix("update")).toEqual(ERWARTET);
    expect(await matrix("upsert")).toEqual(ERWARTET);
  });
  it("AVEC, AUS : rien n'est jugé au TÜV — tout passe", async () => {
    await schalter(SCH, false);
    expect(Object.values(await matrix()).every((v) => v === "ok")).toBe(true);
  });
  it("AVEC, clé du permis seule (fs_sperre) : la garde du permis est inchangée, le TÜV n'est pas jugé", async () => {
    await schalter(SCH, false); await schalter(FS, true);
    const abgelaufen = { ...ALT, fuehrerscheine: { "ma-b": { nummer: "B1", gueltigBis: "2020-01-01" } } };
    expect(await schreibe(abgelaufen, mit(abgelaufen, { fahrzeuge: haende(abgelaufen, "F1", "ma-b") }))).toMatch(/Führerschein abgelaufen seit 01\.01\.2020/);
    expect(await schreibe(ALT, mit(ALT, { fahrzeuge: haende(ALT, "F3", "ma-b") }))).toBe("ok");
    await schalter(FS, false);
  });
  it("le PV sans Unterschrift reste refusé, clé AUS comme AN", async () => {
    for (const an of [false, true]) {
      await schalter(SCH, an);
      expect(await schreibe(ALT, mit(ALT, { protokolle: [...ALT.protokolle, P({ id: "n9", fahrzeugId: "F1", art: "rueckgabe", maId: "ma-b", unterschriftId: "" })] }))).toMatch(/Unterschrift/);
    }
  });
  it("le rollback rend le corps de production", async () => {
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261130196200_fuhrpark_tuev_sperre_server_inverse.sql", "utf8")));
    expect(await prosrcMd5()).toBe(PROD_MD5);
    expect((await db.query("select count(*)::int n from pg_proc where proname = '_fz_tuev_tag'")).rows[0].n).toBe(0);
    await spielen(db, M);
    expect(await prosrcMd5()).not.toBe(PROD_MD5);
  });
});
