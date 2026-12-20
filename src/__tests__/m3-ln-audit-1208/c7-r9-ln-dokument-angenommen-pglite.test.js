// ============================================================
//  M3 · AUDIT LN C7 (08.12.2026) — R9 (db:pflichten = "ein", AN en prod) : un LN de la Dokumentenablage (numérique,
//  Büro, papier) ACCEPTÉ au LN-Postfach couvre son Kasten, au client (rechnungLnPflicht.js) ET au serveur
//  (trg_05_db_pflichten_re_ln, migration 20261208120000). Une acceptation reprise ne couvre plus.
//  ROUGE sur c7856fce90 : le client refuse la facture, le serveur refuse la RE.
//  Monde : TOUTES les migrations de l'arbre (PGlite). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { rechnungLnPflichtPruefen, kastenHatAkzeptiertenLn } from "../../modules/ln/rechnungLnPflicht.js";

const ADMIN = "00000000-0000-4000-8000-0000000f3c07";
const MONDAY = "2026-11-23";
const T = "2026-W48a";
const KASTEN = `${T}|0`;
const tag = (d, re = "") => ["07:00-16:00", "Kunde W", `A-W${d}`, "", "", re, "", "", "", "", "", "", "", `sid-C7-${d}`];
const woche = (re0 = "") => ({ monday: MONDAY, blocks: [{ t: Array(7).fill("Baustelle C7"), a: "Teststraße C7",
  d: Array.from({ length: 7 }, (_, d) => tag(d, d === 0 ? re0 : "")), p: [Array.from({ length: 7 }, () => ["Vorarbeiter", "Person C7", ""])], m: [] }] });
const E = (art, am) => ({ art, am, von: "P-LN-Management", version: 1 });
const lnDok = (entscheidungen, mehr = {}) => ({ id: "dok-c7", vorlage: "LNW-INFRAGO", version: 1, baustelle: KASTEN, zustand: "unterschrieben",
  zeitraum: { von: MONDAY, bis: MONDAY }, entscheidungen, ...mehr });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, user_role: "administrator", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function schreiben(w) {
  return alsAdmin(async () => {
    try {
      const l = (await q("select public.plan_woche_lesen($1) r", [T]))[0].r;
      const g = l && l.woche ? l.gelesen : null;
      const r = (await q("select public.plan_woche_schreiben($1, $2, $3) r", [T, JSON.stringify(w), g ? JSON.stringify(g) : null]))[0].r;
      return !!(r && r.ok);
    } catch { return false; }
  });
}
async function karte(wert) {
  await q("update public.app_config set value = value - 'db:pflichten' where key = 'read_from'");
  if (wert !== undefined) await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "db:pflichten": wert })]);
  _readFromFuerBank(wert === undefined ? {} : { "db:pflichten": wert });
}
async function dokumente(liste) {
  await q("alter table public.app_state disable trigger user");
  try {
    await q("insert into public.app_state (key, value) values ('state:dokumente', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(liste)]);
  } finally { await q("alter table public.app_state enable trigger user"); }
}

beforeAll(async () => {
  db = await r32Base();
  await q("insert into auth.users (id, email) values ($1, 'admin.c7@test') on conflict do nothing", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin.c7@test', 'disposition', 'master') on conflict (id) do nothing", [ADMIN]);
  await karte(undefined);
  expect(await schreiben(woche())).toBe(true);
}, 300000);
afterAll(async () => { _readFromFuerBank(null); if (db) await db.close(); });

describe("C7 · client : la règle pure", () => {
  it("accepté → couvre ; korrektur après → ne couvre plus ; archivé / autre Kasten / Checkliste → rien", () => {
    expect(kastenHatAkzeptiertenLn({}, KASTEN, [lnDok([E("angenommen", "2026-11-24T10:00:00Z")])])).toBe(true);
    expect(kastenHatAkzeptiertenLn({}, KASTEN, [lnDok([E("angenommen", "2026-11-24T10:00:00Z"), E("korrektur_angefordert", "2026-11-25T10:00:00Z")])])).toBe(false);
    expect(kastenHatAkzeptiertenLn({}, KASTEN, [lnDok([E("korrektur_angefordert", "2026-11-24T10:00:00Z"), E("angenommen", "2026-11-25T10:00:00Z")])])).toBe(true);
    expect(kastenHatAkzeptiertenLn({}, KASTEN, [lnDok([E("angenommen", "2026-11-24T10:00:00Z")], { zustand: "archiviert" })])).toBe(false);
    expect(kastenHatAkzeptiertenLn({}, `${T}|1`, [lnDok([E("angenommen", "2026-11-24T10:00:00Z")])])).toBe(false);
    expect(kastenHatAkzeptiertenLn({}, KASTEN, [lnDok([E("angenommen", "2026-11-24T10:00:00Z")], { vorlage: "CHECKLISTE" })])).toBe(false);
    expect(kastenHatAkzeptiertenLn({}, KASTEN, [lnDok([E("angenommen", "2026-11-24T10:00:00Z")], { baustelle: "x", baustellen: [KASTEN] })])).toBe(true);
  });
  it("« ein » : la facture d'un Kasten au LN numérique accepté passe ; sans document, R9 refuse comme hier", async () => {
    await karte("ein");
    await expect(rechnungLnPflichtPruefen([KASTEN], async () => ({}), async () => [lnDok([E("angenommen", "2026-11-24T10:00:00Z")])])).resolves.toBeUndefined();
    await expect(rechnungLnPflichtPruefen([KASTEN], async () => ({}), async () => [])).rejects.toThrow(/R9/);
    await expect(rechnungLnPflichtPruefen([KASTEN], async () => ({}), async () => { throw new Error("hors ligne"); })).rejects.toThrow(/R9/);
    await karte(undefined);
  });
  it("le dépôt branche la lecture des documents (rechnungRepository : dokLesenR9)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/ln/rechnungRepository.js"), "utf8");
    expect(src).toContain("lnRepository.list(), dokLesenR9)");
  });
});

describe("C7 · serveur : trg_05 suit", () => {
  it("« ein » + LN accepté au Postfach : la RE sans case LN passe", async () => {
    await karte("ein");
    await dokumente([lnDok([E("angenommen", "2026-11-24T10:00:00Z")])]);
    expect((await q("select public.db_pflichten_ln_dokument_angenommen($1) a", [KASTEN]))[0].a).toBe(true);
    expect(await schreiben(woche("X"))).toBe(true);
    expect(await schreiben(woche(""))).toBe(true);
  });
  it("« ein » + acceptation reprise : refus comme hier", async () => {
    await karte("ein");
    await dokumente([lnDok([E("angenommen", "2026-11-24T10:00:00Z"), E("korrektur_angefordert", "2026-11-25T10:00:00Z")])]);
    expect(await schreiben(woche("X"))).toBe(false);
  });
  it("« ein » sans document : refus comme hier ; AUS : tout passe", async () => {
    await karte("ein");
    await dokumente([]);
    expect(await schreiben(woche("X"))).toBe(false);
    await karte(undefined);
    expect(await schreiben(woche("X"))).toBe(true);
    expect(await schreiben(woche(""))).toBe(true);
  });
  it("la migration et son inverse : idempotentes, sans suppression de donnée", async () => {
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261208120000_ln_audit_r9_dokument_angenommen.sql"), "utf8");
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261208120000_ln_audit_r9_dokument_angenommen_inverse.sql"), "utf8");
    expect(/\bdelete\b/i.test(mig) || /\bdelete\b/i.test(inv)).toBe(false);
    await db.exec(mig); await db.exec(mig);
    await db.exec(inv); await db.exec(inv);
    expect((await q("select count(*)::int n from pg_proc where proname = 'db_pflichten_ln_dokument_angenommen'"))[0].n).toBe(0);
    await karte("ein");
    await dokumente([lnDok([E("angenommen", "2026-11-24T10:00:00Z")])]);
    expect(await schreiben(woche("X")), "après l'inverse : la règle d'hier").toBe(false);
    await db.exec(mig);
    expect(await schreiben(woche("X"))).toBe(true);
    await karte(undefined);
  });
});
