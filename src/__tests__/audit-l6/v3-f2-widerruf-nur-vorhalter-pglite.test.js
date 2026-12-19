// ============================================================
//  VAGUE 3 · F2 point 1 (30.11.2026) — C37 : l'exemption Widerruf de 161400 ne vaut plus que pour
//  l'ANCIEN détenteur (20261130194000). PGlite, toutes les migrations, droits de production.
//  Un seul monde : SANS 194000 (le rouge : la porte de 161400, corps de production 12f47bd3), puis AVEC.
//  Le point de départ est la matrice du banc l6-v2-pflicht-upsert-widerruf (le Widerruf légitime passe
//  toujours) ; s'y ajoutent les cas forgés, refusés sous AN. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const M = "20261130194000_fuhrpark_widerruf_nur_vorhalter.sql";
const K = "state:fuhrpark", KV = "state:verwaltung";
const SCH = "fuhrpark:fs_sperre_server_1130";
const P = (o) => ({ fahrzeugId: "F1", kennzeichen: "X-L 6", zustand: "gut", km: 1000, ts: "2026-11-01T08:00:00.000Z", unterschriftId: "sig-1", ...o });
// ALT : un PV ancien NON signé (legs) ; F2 tenu par un conducteur au permis expiré ; un tiers expiré
const ALT = {
  fahrzeuge: [{ id: "F1", kennzeichen: "X-L 6", mitarbeiterId: "ma-gut" }, { id: "F2", kennzeichen: "X-L 7", mitarbeiterId: "ma-alt" }],
  protokolle: [P({ id: "p0", art: "uebernahme", maId: "ma-gut", unterschriftId: "" })],
  fuehrerscheine: { "ma-alt": { nummer: "A1", gueltigBis: "2020-01-01" }, "ma-dritt": { nummer: "A3", gueltigBis: "2020-01-01" } }, zuordnungen: [],
};
// RUECK : F2 rendu par le conducteur expiré (Rückgabe signée), donc sans main
const RUECK = {
  ...ALT, protokolle: [...ALT.protokolle, P({ id: "pr", fahrzeugId: "F2", art: "rueckgabe", maId: "ma-alt", mitarbeiterIdVorher: "ma-alt" })],
  fahrzeuge: ALT.fahrzeuge.map((f) => (f.id === "F2" ? { ...f, mitarbeiterId: null } : f)),
};
// RUECK_ALT : même chose, mais un PV ancien qui ne porte pas mitarbeiterIdVorher (repli : la main de la Rückgabe)
const RUECK_ALT = { ...RUECK, protokolle: RUECK.protokolle.map((p) => { if (p.id !== "pr") return p; const { mitarbeiterIdVorher, ...r } = p; return r; }) };
// UEB : F2 pris par ma-gut sur un PV d'Übernahme (main d'avant : ma-alt, expiré)
const UEB = {
  ...ALT, protokolle: [...ALT.protokolle, P({ id: "pu", fahrzeugId: "F2", art: "uebernahme", maId: "ma-gut", mitarbeiterIdVorher: "ma-alt" })],
  fahrzeuge: ALT.fahrzeuge.map((f) => (f.id === "F2" ? { ...f, mitarbeiterId: "ma-gut" } : f)),
};
const widerruf = (s, pid, an, pf = (p) => p) => ({ ...s,
  protokolle: s.protokolle.map((p) => (p.id === pid ? pf({ ...p, widerrufen: true, widerrufGrund: "falsch erfasst" }) : p)),
  fahrzeuge: s.fahrzeuge.map((f) => (f.id === "F2" ? { ...f, mitarbeiterId: an } : f)) });
const neuPV = (s, o) => ({ ...s, protokolle: [...s.protokolle, P({ id: "n1", ts: new Date().toISOString(), ...o })] });
const FAELLE = {
  // [vorher, nachher, Weg, attendu AVEC sous AN]
  // — la matrice de 161400 : le Widerruf légitime passe toujours
  "update · Widerruf d'une Rückgabe vers un permis expiré": [RUECK, widerruf(RUECK, "pr", "ma-alt"), "update", "ok"],
  "upsert · Widerruf d'une Rückgabe vers un permis expiré": [RUECK, widerruf(RUECK, "pr", "ma-alt"), "upsert", "ok"],
  "update · Widerruf d'une Rückgabe ancienne (sans main d'avant écrite)": [RUECK_ALT, widerruf(RUECK_ALT, "pr", "ma-alt"), "update", "ok"],
  "update · Widerruf d'une Übernahme, rendu à la main d'avant expirée": [UEB, widerruf(UEB, "pu", "ma-alt"), "update", "ok"],
  "update · Widerruf d'une Übernahme, rendu à personne": [UEB, widerruf(UEB, "pu", null), "update", "ok"],
  "update · Widerruf + Übernahme neuve vers un permis expiré": [RUECK, neuPV(widerruf(RUECK, "pr", "ma-alt"), { art: "uebernahme", fahrzeugId: "F1", maId: "ma-alt" }), "update", "fs"],
  "update · déjà révoqué hier, rendu aujourd'hui au permis expiré": [{ ...widerruf(RUECK, "pr", "ma-alt"), fahrzeuge: RUECK.fahrzeuge }, widerruf(RUECK, "pr", "ma-alt"), "update", "fs"],
  "update · Zuordnung vers un permis expiré": [ALT, { ...ALT, fahrzeuge: ALT.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, mitarbeiterId: "ma-alt" } : f)) }, "update", "fs"],
  // — les cas FORGÉS : un Widerruf qui pose le véhicule chez un tiers au permis expiré
  "FORGÉ update · Widerruf d'une Rückgabe, véhicule posé chez un tiers expiré": [RUECK, widerruf(RUECK, "pr", "ma-dritt"), "update", "fs"],
  "FORGÉ upsert · Widerruf d'une Rückgabe, véhicule posé chez un tiers expiré": [RUECK, widerruf(RUECK, "pr", "ma-dritt"), "upsert", "fs"],
  "FORGÉ update · main d'avant réécrite vers le tiers dans la même écriture": [RUECK, widerruf(RUECK, "pr", "ma-dritt", (p) => ({ ...p, mitarbeiterIdVorher: "ma-dritt" })), "update", "fs"],
  "FORGÉ update · Widerruf d'une Übernahme, posé chez un tiers expiré": [UEB, widerruf(UEB, "pu", "ma-dritt"), "update", "fs"],
  "FORGÉ update · protocole déplacé sur un autre véhicule": [RUECK, (() => { const w = widerruf(RUECK, "pr", null, (p) => ({ ...p, fahrzeugId: "F1" })); return { ...w, fahrzeuge: w.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, mitarbeiterId: "ma-alt" } : f)) }; })(), "update", "fs"],
};
const ERWARTET = Object.fromEntries(Object.entries(FAELLE).map(([k, [, , , e]]) => [k, e]));
let db; let rot;
const schalter = (an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCH}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCH}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCH}' where key = 'read_from'`);
async function schreibe(vorher, nachher, weg) {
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
        return e.code === "42501" ? (/Unterschrift/.test(e.message) ? "sig" : /abgelaufen seit 01\.01\.2020/.test(e.message) ? "fs" : e.message) : e.code + " " + e.message;
      }
    });
  } finally { await db.exec("rollback"); }
}
async function matrix() { const o = {}; for (const [k, [v, n, w]] of Object.entries(FAELLE)) o[k] = await schreibe(v, n, w); return o; }
const prosrcMd5 = async () => (await db.query("select md5(prosrc) m from pg_proc where proname = 'fuhrpark_protokoll_pflicht'")).rows[0].m;
let md5Rot;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M, "20261130196200_fuhrpark_tuev_sperre_server.sql", "20261130198100_g4_widerruf_letztes_protokoll.sql", "20261130198400_g4_tuev_periode_bearbeiten.sql"] });   // vague 4 G4 : 198100/198400 (bancs v4-g4) hors de ce monde   // vague 4 G1 : 196200 (TÜV serveur, banc v4-g1) repart du corps de 194000 — hors de ce monde, comme 194000 dans l6-v2
  md5Rot = await prosrcMd5();
  await schalter(true);
  rot = await matrix();   // la porte de 161400 (production)
  await spielen(db, M); await spielen(db, M);   // rejouable
}, 600000);
afterAll(async () => { await db?.close(); });

describe("V3 F2 · C37 — l'exemption Widerruf ne vaut que pour l'ancien détenteur", () => {
  it("le monde SANS porte le corps de production (md5 prosrc 12f47bd3…)", () => {
    expect(md5Rot).toBe("12f47bd39ce56664eb9e6960456f57f3");
  });
  it("SANS 194000 (rouge) : le Widerruf légitime passe, mais les Widerruf forgés passent aussi", () => {
    for (const k of Object.keys(FAELLE).filter((x) => !x.startsWith("FORGÉ"))) expect([k, rot[k]]).toEqual([k, ERWARTET[k]]);
    expect(rot["FORGÉ update · Widerruf d'une Rückgabe, véhicule posé chez un tiers expiré"]).toBe("ok");
    expect(rot["FORGÉ upsert · Widerruf d'une Rückgabe, véhicule posé chez un tiers expiré"]).toBe("ok");
    expect(rot["FORGÉ update · main d'avant réécrite vers le tiers dans la même écriture"]).toBe("ok");
    expect(rot).not.toEqual(ERWARTET);
  });
  it("AVEC, AN : la matrice attendue — Widerruf légitime ok, forgés refusés (42501 « abgelaufen »)", async () => {
    await schalter(true);
    expect(await matrix()).toEqual(ERWARTET);
  });
  it("AVEC, AUS : rien n'est jugé hors la signature — tout passe", async () => {
    await schalter(false);
    expect(Object.values(await matrix()).every((v) => v === "ok")).toBe(true);
  });
  it("le rollback rend le corps de production", async () => {
    const fs = await import("node:fs");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261130194000_fuhrpark_widerruf_nur_vorhalter_inverse.sql", "utf8")));
    expect(await prosrcMd5()).toBe("12f47bd39ce56664eb9e6960456f57f3");
    await spielen(db, M);
    expect(await prosrcMd5()).not.toBe("12f47bd39ce56664eb9e6960456f57f3");
  });
});
