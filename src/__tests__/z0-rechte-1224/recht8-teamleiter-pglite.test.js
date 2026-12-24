// ============================================================
//  Z0 · 24.12.2026 — RECHT 8 (Chef, 18:44) : der Teamleiter sieht, wie viele Entscheidungen auf die Geschäftsführung warten, und ihren
//  Titel ; nie Lohn, nie Gesundheit, kein Inhalt. 20261224010600, auf dem GANZEN Baum der Migrationen (PGlite). ERFUNDENE DATEN.
//   ① erlaubt : teamleiter, chefin, master, qm lesen Titel und Zahl
//   ② zu : jedes andere Büro-Profil, der Mitarbeiter, ein Konto ohne Profil, ohne Anmeldung → 42501
//   ③ nie : ein geschützter Fakt (Lohn, Krankmeldung), auch mit falscher Spalte « geschuetzt » ; ein Fakt eines anderen Inhabers ; ein geschlossener
//   ④ kein Inhalt : nur titel, anzahl, frist ; nichts aus « daten », kein Objekt
//   ⑤ die Inverse nimmt die Funktion weg, sonst nichts
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x), INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261224010600_recht8_teamleiter_gf_titel_1224_inverse.sql"), "utf8");
let db; const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (k, sql = "select coalesce(jsonb_agg(to_jsonb(t) order by t.titel), '[]'::jsonb) r from public.zwilling_wartet_auf_gf_1224() t") => {
  await db.exec("begin");
  try {
    if (k) { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); } else await db.exec("set local role anon");
    const r = (await q(sql))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const fakt = (id, regel, titel, inhaber, { offen = true, geschuetzt = false, daten = {} } = {}) => q(
  "insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, inhaber, geschuetzt, offen, melder) values ($1, 'kompass', 'bank_z0', $2, 'baustelle', 'GEHEIM-OBJEKT', $3, $4::jsonb, $5::text[], $6, $7, '{}')",
  [id, regel, titel, J(daten), inhaber, geschuetzt, offen]);

beforeAll(async () => {
  db = await weltAufbauen();
  await fakt("bank:b1", "rechnung_fehlt", "Rechnung fehlt", ["chefin"], { daten: { text: "GEHEIM-INHALT", person: "GEHEIM-PERSON" } });
  await fakt("bank:b2", "rechnung_fehlt", "Rechnung fehlt", ["chefin", "lnb"]);
  await fakt("bank:b3", "angebot_offen", "Angebot wartet auf Freigabe", ["chefin"]);
  await fakt("bank:b4", "lohn_pruefung", "GEHEIM-LOHN-TITEL", ["chefin"], { geschuetzt: true });
  await fakt("bank:b5", "krankmeldung", "GEHEIM-KRANK-TITEL", ["chefin"], { geschuetzt: false });   // die Spalte steht falsch : die Regel schützt trotzdem
  await fakt("bank:b6", "posten_offen", "GEHEIM-FREMD-TITEL", ["einsatzleiter"]);
  await fakt("bank:b7", "rechnung_fehlt", "GEHEIM-ZU-TITEL", ["chefin"], { offen: false });
}, 900000);
afterAll(async () => { await db?.close?.(); });

describe("Recht 8 : Zahl und Titel dessen, was auf die Geschäftsführung wartet", () => {
  it("① teamleiter, chefin, master, qm : zwei Titel, die Zahl je Titel", async () => {
    for (const k of ["teamleiter", "chefin", "master", "qm"]) expect([k, await als(k)]).toEqual([k, [{ titel: "Angebot wartet auf Freigabe", anzahl: 1, frist: null }, { titel: "Rechnung fehlt", anzahl: 2, frist: null }]]);
  });
  it("② jedes andere Profil, der Mitarbeiter, ohne Profil, ohne Anmeldung : 42501", async () => {
    for (const k of ["einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "ma", "ohne", "inaktiv"]) expect([k, await als(k)]).toEqual([k, "42501"]);
    expect(await als(null)).toBe("42501");
  });
  it("③ ④ nie Lohn, nie Gesundheit, kein fremder oder geschlossener Fakt, kein Inhalt", async () => {
    const t = J(await als("teamleiter")); expect(t).not.toMatch(/GEHEIM/); expect(Object.keys((await als("teamleiter"))[0]).sort()).toEqual(["anzahl", "frist", "titel"]);
  });
  it("⑤ die Inverse : die Funktion ist weg, die Fakten bleiben", async () => {
    await db.exec(INV); expect(await als("teamleiter")).toBe("42883"); expect((await q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(7);
  });
});
