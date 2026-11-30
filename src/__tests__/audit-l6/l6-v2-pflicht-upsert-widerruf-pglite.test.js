// ============================================================
//  AUDIT L6 · VAGUE 2 (30.11.2026) — deux corrections de la porte du PV (20261130161400 ① ②),
//  avant d'allumer fuhrpark:fs_sperre_server_1130. PGlite, toutes les migrations, droits de production.
//  Un seul monde : SANS 161400 (le rouge : la porte de 160000), puis AVEC. DONNÉES INVENTÉES.
//   ① UPSERT (insert … on conflict do update, repli de supabase.js#set) : la ligne en place est le vrai
//      OLD — une écriture voisine passe (PV ancien non signé, conducteur au permis expiré déjà en place) ;
//      un PV neuf non signé et une Übernahme neuve vers un permis expiré restent refusés
//   ② WIDERRUF d'une Rückgabe qui rend le véhicule à un conducteur au permis expiré : passe sous AN ;
//      une Übernahme neuve glissée dans la même écriture reste refusée ; un véhicule déjà révoqué
//      hier et rendu aujourd'hui est rejugé
//   ③ le chemin UPDATE ordinaire ne change pas (les mêmes cas que le banc de 160000)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const M = "20261130161400_fuhrpark_pflicht_upsert_widerruf.sql";
const K = "state:fuhrpark", KV = "state:verwaltung";
const SCH = "fuhrpark:fs_sperre_server_1130";
const P = (o) => ({ fahrzeugId: "F1", kennzeichen: "X-L 6", zustand: "gut", km: 1000, ts: "2026-11-01T08:00:00.000Z", unterschriftId: "sig-1", ...o });
// ALT : un PV ancien NON signé (legs) ; F2 tenu par un conducteur au permis expiré
const ALT = {
  fahrzeuge: [{ id: "F1", kennzeichen: "X-L 6", mitarbeiterId: "ma-gut" }, { id: "F2", kennzeichen: "X-L 7", mitarbeiterId: "ma-alt" }],
  protokolle: [P({ id: "p0", art: "uebernahme", maId: "ma-gut", unterschriftId: "" })],
  fuehrerscheine: { "ma-alt": { nummer: "A1", gueltigBis: "2020-01-01" } }, zuordnungen: [],
};
// RUECK : F2 rendu par le conducteur expiré (Rückgabe signée), donc sans main
const RUECK = {
  ...ALT, protokolle: [...ALT.protokolle, P({ id: "pr", fahrzeugId: "F2", art: "rueckgabe", maId: "ma-alt", mitarbeiterIdVorher: "ma-alt" })],
  fahrzeuge: ALT.fahrzeuge.map((f) => (f.id === "F2" ? { ...f, mitarbeiterId: null } : f)),
};
const widerruf = (s) => ({ ...s, protokolle: s.protokolle.map((p) => (p.id === "pr" ? { ...p, widerrufen: true, widerrufGrund: "falsch erfasst" } : p)),
  fahrzeuge: s.fahrzeuge.map((f) => (f.id === "F2" ? { ...f, mitarbeiterId: "ma-alt" } : f)) });
const neuPV = (s, o) => ({ ...s, protokolle: [...s.protokolle, P({ id: "n1", ts: new Date().toISOString(), ...o })] });
const FAELLE = {
  // [vorher, nachher, Weg]
  "upsert · écriture voisine (PV ancien non signé)": [ALT, { ...ALT, fahrzeuge: ALT.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, notiz: "Winterreifen" } : f)) }, "upsert"],
  "upsert · conducteur expiré déjà en place, écriture voisine": [ALT, { ...ALT, fahrzeuge: ALT.fahrzeuge.map((f) => (f.id === "F2" ? { ...f, notiz: "Kratzer" } : f)) }, "upsert"],
  "upsert · PV neuf non signé": [ALT, neuPV(ALT, { art: "rueckgabe", maId: "ma-gut", unterschriftId: "" }), "upsert"],
  "upsert · Übernahme neuve, permis expiré": [ALT, neuPV(ALT, { art: "uebernahme", fahrzeugId: "F1", maId: "ma-alt" }), "upsert"],
  "update · Widerruf d'une Rückgabe vers un permis expiré": [RUECK, widerruf(RUECK), "update"],
  "upsert · Widerruf d'une Rückgabe vers un permis expiré": [RUECK, widerruf(RUECK), "upsert"],
  "update · Widerruf + Übernahme neuve vers un permis expiré": [RUECK, neuPV(widerruf(RUECK), { art: "uebernahme", fahrzeugId: "F1", maId: "ma-alt" }), "update"],
  "update · déjà révoqué hier, rendu aujourd'hui au permis expiré": [{ ...widerruf(RUECK), fahrzeuge: RUECK.fahrzeuge }, widerruf(RUECK), "update"],
  "update · écriture voisine (PV ancien non signé)": [ALT, { ...ALT, fahrzeuge: ALT.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, notiz: "Winterreifen" } : f)) }, "update"],
  "update · Zuordnung vers un permis expiré": [ALT, { ...ALT, fahrzeuge: ALT.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, mitarbeiterId: "ma-alt" } : f)) }, "update"],
};
const ERWARTET = {
  "upsert · écriture voisine (PV ancien non signé)": "ok",
  "upsert · conducteur expiré déjà en place, écriture voisine": "ok",
  "upsert · PV neuf non signé": "sig",
  "upsert · Übernahme neuve, permis expiré": "fs",
  "update · Widerruf d'une Rückgabe vers un permis expiré": "ok",
  "upsert · Widerruf d'une Rückgabe vers un permis expiré": "ok",
  "update · Widerruf + Übernahme neuve vers un permis expiré": "fs",
  "update · déjà révoqué hier, rendu aujourd'hui au permis expiré": "fs",
  "update · écriture voisine (PV ancien non signé)": "ok",
  "update · Zuordnung vers un permis expiré": "fs",
};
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

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M, "20261130194000_fuhrpark_widerruf_nur_vorhalter.sql", "20261130196200_fuhrpark_tuev_sperre_server.sql", "20261130198100_g4_widerruf_letztes_protokoll.sql", "20261130198400_g4_tuev_periode_bearbeiten.sql"] });   // vague 4 G4 : 198100 et 198400 redéfinissent la même fonction (bancs v4-g4) — hors de ce monde   // vague 3 F2 : 194000 resserre ② (banc v3-f2-widerruf-nur-vorhalter) — ici, 161400 seule
  await schalter(true);
  rot = await matrix();   // la porte de 160000
  await spielen(db, M); await spielen(db, M);   // rejouable
}, 600000);
afterAll(async () => { await db?.close(); });

describe("L6 v2 · la porte du PV : upsert et Widerruf", () => {
  it("SANS 161400 (rouge) : l'upsert voit tout comme neuf, le Widerruf est refusé", () => {
    expect(rot["upsert · écriture voisine (PV ancien non signé)"]).toBe("sig");
    expect(rot["upsert · conducteur expiré déjà en place, écriture voisine"]).not.toBe("ok");
    expect(rot["update · Widerruf d'une Rückgabe vers un permis expiré"]).toBe("fs");
    expect(rot).not.toEqual(ERWARTET);
  });
  it("AVEC, AN : la matrice attendue", async () => {
    await schalter(true);
    expect(await matrix()).toEqual(ERWARTET);
  });
  it("AVEC, AUS : seule la signature est jugée — l'upsert voisin passe enfin", async () => {
    await schalter(false);
    const m = await matrix();
    expect(m).toEqual(Object.fromEntries(Object.entries(ERWARTET).map(([k, e]) => [k, e === "sig" ? "sig" : "ok"])));
  });
});
