// ============================================================
//  NUIT 30.11 · LOT L8 · C52-KORB — LE PAPIERKORB NE REND PAS UN ZEITBEFUND
//  DANS UN MOIS DE PAIE CLOS.
//
//  Migration 20261130140000_papierkorb_zeitbefund_monat_zu.sql, sous
//  read_from["papierkorb:zeitbefund_monat_zu_1130"] (AUS par défaut).
//  Toutes les migrations dans PGlite (aucune base touchée), droits de prod (R3.2).
//    ① AUS : la base d'hier — un Zeitbefund de septembre CLOS revient de la
//       corbeille (la règle du mois clos de la paie est contournée) ;
//    ② AN : septembre clos → { ok:false, grund:'monat_geschlossen_zeitbefund' },
//       rien n'est écrit, la corbeille garde l'entrée ;
//    ③ AN : un mois ouvert passe ; le mois ROUVERT passe (chemin prévu) ;
//    ④ AN : les autres domaines (ln) ne changent pas ;
//    ⑤ le corps de la porte = celui de prod + la seule garde (md5 hors garde).
//  Rouge sur la base : L8_C52_OHNE=1 (sans la migration) → ② échoue.
//  DONNÉES INVENTÉES. Aucun calcul de paie n'est appelé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "node:crypto";
import process from "node:process";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261130140000_papierkorb_zeitbefund_monat_zu.sql";
const OHNE = process.env.L8_C52_OHNE === "1";
const SCHALTER = "papierkorb:zeitbefund_monat_zu_1130";
const ZB = "state:zeitbefunde";
const SEPT = "t:2026-09-15|p:bank-1", SEPT2 = "t:2026-09-16|p:bank-1", NOV = "t:2026-11-10|p:bank-1", OHNE_TAG = "s:sid-9|p:bank-1";
const eintrag = (tag) => ({ tag, person: { id: "bank-1" }, ist: { von: "07:00", bis: "15:00" }, status: "freigegeben" });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const schalter = async (wert) => db.query(
  wert == null
    ? "update public.app_config set value = value - $1 where key = 'read_from'"
    : "update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'",
  wert == null ? [SCHALTER] : [SCHALTER, wert]);
const monat = async (status) => setzen(db, "state:monatsabschluss", { "2026-09": { status } });
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
const korbId = async (key, id) => (await q("select id from public.papierkorb where schluessel = $1 and eintrag_id = $2 and wiederhergestellt_am is null order by entfernt_am desc limit 1", [key, id]))[0]?.id;
const zurueck = async (id) => als("chefin", async () => (await q("select public.papierkorb_wiederherstellen($1) r", [id]))[0].r);
/** Dépose une entrée à la corbeille par la geste d'EXT-19 (comme l'écran). */
async function wegwerfen(key, wert, id) {
  const ohne = { ...wert }; delete ohne[id];
  const r = await als("master", async () => (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4, $5) r",
    [key, JSON.stringify(ohne), await version(key), [id], "Banc L8"]))[0].r);
  expect(r).toMatchObject({ ok: true });
  return korbId(key, id);
}
async function zeitbefundWegwerfen(id) {
  const tag = id.startsWith("t:") ? id.slice(2, 12) : null;
  const v = (await lesen(db, ZB))?.value || {};
  const wert = { ...v, [id]: tag ? eintrag(tag) : { person: { id: "bank-1" }, status: "freigegeben" } };
  await setzen(db, ZB, wert);
  return wegwerfen(ZB, wert, id);
}

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  const rf = (await db.query("select count(*)::int n from public.app_config where key = 'read_from'")).rows[0].n;
  if (!rf) await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb)");
  await monat("geschlossen");
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("C52 · ① AUS : la base d'hier", () => {
  it("un Zeitbefund de septembre clos revient de la corbeille", async () => {
    await schalter(null);
    const id = await zeitbefundWegwerfen(SEPT);
    expect(id, "l'entrée est au Papierkorb").toBeTruthy();
    expect(await zurueck(id)).toMatchObject({ ok: true });
    expect((await lesen(db, ZB)).value[SEPT]).toMatchObject({ tag: "2026-09-15" });
  });
});

describe("C52 · ② AN : le mois clos refuse", () => {
  it("septembre clos → monat_geschlossen_zeitbefund, rien n'est écrit, la corbeille garde l'entrée", async () => {
    await schalter("an");
    const id = await zeitbefundWegwerfen(SEPT2);
    const vor = await lesen(db, ZB);
    expect(await zurueck(id)).toEqual({ ok: false, grund: "monat_geschlossen_zeitbefund" });
    const nach = await lesen(db, ZB);
    expect(nach.version, "aucune écriture").toBe(vor.version);
    expect(nach.value[SEPT2]).toBeUndefined();
    expect(await korbId(ZB, SEPT2), "l'entrée reste à restaurer").toBe(id);
  });
});

describe("C52 · ③ AN : mois ouvert, mois rouvert, entrée sans jour", () => {
  it("novembre (ouvert) passe", async () => {
    await schalter("an");
    const id = await zeitbefundWegwerfen(NOV);
    expect(await zurueck(id)).toMatchObject({ ok: true });
  });
  it("une entrée sans jour lisible n'est pas jugée (l'absence de date n'est pas une preuve)", async () => {
    await schalter("an");
    const id = await zeitbefundWegwerfen(OHNE_TAG);
    expect(await zurueck(id)).toMatchObject({ ok: true });
  });
  it("septembre ROUVERT : l'entrée refusée passe (chemin prévu : rouvrir, restaurer, refermer)", async () => {
    await schalter("an");
    await monat("offen");
    const id = await korbId(ZB, SEPT2);
    expect(await zurueck(id)).toMatchObject({ ok: true });
    expect((await lesen(db, ZB)).value[SEPT2]).toMatchObject({ tag: "2026-09-16" });
    await monat("geschlossen");
  });
});

describe("C52 · ④ AN : les autres domaines ne bougent pas", () => {
  it("un LN de septembre (clos) revient comme hier", async () => {
    await schalter("an");
    const LN = "state:ln", K = "01.09-07.09.26|0|1";
    const wert = { [K]: { st: "geprueft", n: 1 }, "x|0|2": { st: "offen", n: 2 } };
    await setzen(db, LN, wert);
    const id = await wegwerfen(LN, wert, K);
    expect(await zurueck(id)).toMatchObject({ ok: true });
  });
});

describe("C52 · ⑤ la porte = le corps de prod + la seule garde", () => {
  it("hors des quatre lignes de la garde, le corps est celui de prod (md5 e32af206…)", async () => {
    const src = (await q("select prosrc from pg_proc where proname = 'papierkorb_wiederherstellen' and pronamespace = 'public'::regnamespace"))[0].prosrc;
    const ohneGarde = src.replace(/ {2}-- L8 \(30\.11\)[^\n]*\n {2}if public\.papierkorb_zeitbefund_monat_zu\(p_id\) then\n {4}return jsonb_build_object\('ok', false, 'grund', 'monat_geschlossen_zeitbefund'\);\n {2}end if;\n/, "");
    expect(crypto.createHash("md5").update(ohneGarde).digest("hex")).toBe("e32af206f8cf2134c5d4f983cc255dcf");
    const acl = (await q("select proacl::text a, prosecdef, proconfig from pg_proc where proname = 'papierkorb_wiederherstellen' and pronamespace = 'public'::regnamespace"))[0];
    expect(acl.prosecdef).toBe(true);
    expect(acl.a).toMatch(/authenticated=X/);
    expect(acl.a).not.toMatch(/anon=X/);
  });
});
