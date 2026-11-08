// ============================================================
//  QCM LOS-D1 · C12 (30.10.2026) — migration 20261031123800.
//  INHABER (C12, Antwort a) : « Non : contrôle par le serveur, puis nettoyage
//  des doublons d'après une liste chiffrée ».
//  ENTSCHIEDEN (Leitstand-3 #43 6532339180, Variante a) : die Kontrolle prüft
//  NUR NEUE Schreibvorgänge, als Trigger, KEIN Unique-Index, und sie steht
//  hinter einem Schalter mit Standard AUS. Bestehende Doppel bleiben stehen
//  und gehen nur über die bezifferte Liste (Sicherung, Vorschau, Korb).
//
//  Was dieser Banc hält :
//   ① der Schalter ist da und steht auf AUS — das heutige Verhalten bleibt ;
//   ② scharf : ein ZWEITES Konto auf derselben Akte wird abgelehnt (23505) ;
//   ③ scharf : ein bestehender Doppel bricht NICHT (kein Unique-Index) ;
//   ④ scharf : das ERSTE Konto einer Akte geht weiterhin durch ;
//   ⑤ scharf : ein stillgelegtes Konto (aktiv = false) blockiert nicht ;
//   ⑥ die bezifferte Liste nennt IDs und Zahlen — und KEINE Namen ;
//   ⑦ ROT ohne die Migration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, U } from "../w4/_ma-schreiben.js";

const C12 = "20261031123800_c12_ein_konto_je_akte.sql";

const NEU = {
  zweitAnna: "00000000-0000-4000-8000-0000000c1201",
  ohneAkte: "00000000-0000-4000-8000-0000000c1202",
  still: "00000000-0000-4000-8000-0000000c1203",
};

/** Ein neues Konto anlegen und mit einer Akte verknüpfen. Rend `{ ok, code }`. */
async function kontoAnlegen(q, id, maId, { aktiv = true } = {}) {
  try {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict (id) do nothing", [id, `${id}@test`]);
    await q(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv)
             values ($1, $2, 'mitarbeiter', 'mitarbeiter', $3, $4)`, [id, `${id}@test`, maId, aktiv]);
    return { ok: true, code: null };
  } catch (e) { return { ok: false, code: e && e.code, message: String((e && e.message) || e) }; }
}

const scharf = (q, an) => q("update public.app_state_c12_schalter set scharf = $1 where einzig", [an]);

describe("QCM C12 · ein Konto je Mitarbeiter-Akte, vom Server geprüft", () => {
  let db, q;
  beforeAll(async () => { db = await baseAufbauen(); q = (sql, p) => db.query(sql, p).then((r) => r.rows); }, 300000);   // train 5 : le décor rejoue toutes les migrations, > 20 s sous la suite
  afterAll(async () => { await db?.close?.(); });

  it("① der Schalter ist gesetzt und steht auf AUS", async () => {
    const [s] = await q("select einzig, scharf from public.app_state_c12_schalter");
    expect(s).toMatchObject({ einzig: true, scharf: false });
  });

  it("① Schalter AUS: ein zweites Konto geht durch — das heutige Verhalten bleibt", async () => {
    const r = await kontoAnlegen(q, NEU.zweitAnna, "anna-a");
    expect(r.ok, r.message).toBe(true);
    const [z] = await q("select count(*)::int as n from public.profiles where mitarbeiter_id = 'anna-a'");
    expect(z.n).toBe(2);
  });

  it("② scharf: ein DRITTES Konto auf derselben Akte wird abgelehnt, und nichts wird geschrieben", async () => {
    await scharf(q, true);
    const vorher = (await q("select count(*)::int as n from public.profiles where mitarbeiter_id = 'anna-a'"))[0].n;
    const r = await kontoAnlegen(q, "00000000-0000-4000-8000-0000000c1204", "anna-a");
    expect(r.ok).toBe(false);
    expect(r.code).toBe("23505");
    expect(r.message).toMatch(/C12/);
    const nachher = (await q("select count(*)::int as n from public.profiles where mitarbeiter_id = 'anna-a'"))[0].n;
    expect(nachher).toBe(vorher);
  });

  it("③ scharf: der bestehende Doppel bricht nicht — ein UPDATE ohne Bezugswechsel geht durch", async () => {
    await scharf(q, true);
    await expect(q("update public.profiles set email = 'anna2@test' where id = $1", [NEU.zweitAnna])).resolves.toBeDefined();
    // und die Akte trägt weiterhin ihre zwei Konten : nichts wurde entzogen
    const [z] = await q("select count(*)::int as n from public.profiles where mitarbeiter_id = 'anna-a'");
    expect(z.n).toBe(2);
  });

  it("④ scharf: das ERSTE Konto einer noch freien Akte geht durch", async () => {
    await scharf(q, true);
    const r = await kontoAnlegen(q, NEU.ohneAkte, "neu-ohne-konto");
    expect(r.ok, r.message).toBe(true);
  });

  it("⑤ scharf: ein stillgelegtes Konto blockiert die Akte nicht", async () => {
    await scharf(q, true);
    await q("update public.profiles set aktiv = false where mitarbeiter_id = 'bert-b'");
    const r = await kontoAnlegen(q, NEU.still, "bert-b");
    expect(r.ok, r.message).toBe(true);
    await q("update public.profiles set aktiv = true where id = $1", [U.bert]);
  });

  it("⑥ die bezifferte Liste nennt IDs und Zahlen, und keine Namen", async () => {
    await scharf(q, false);
    const zeilen = await q("select * from public.c12_doppelte_konten()");
    const anna = zeilen.find((z) => z.mitarbeiter_id === "anna-a");
    expect(anna, "anna-a hat zwei Konten und muss in der Liste stehen").toBeTruthy();
    expect(anna.konten).toBeGreaterThanOrEqual(2);
    expect(Array.isArray(anna.konto_ids)).toBe(true);
    // Keine Namen, keine E-Mail : die Liste geht an den Inhaber.
    const spalten = Object.keys(zeilen[0]);
    expect(spalten).toEqual(["mitarbeiter_id", "konten", "aktive_konten", "konto_ids"]);
    expect(JSON.stringify(zeilen)).not.toMatch(/Arndt|Brandt|@test/);
  });
});

describe("QCM C12 · ROT ohne die Migration", () => {
  let db, q;
  beforeAll(async () => { db = await baseAufbauen({ ohne: [C12] }); q = (sql, p) => db.query(sql, p).then((r) => r.rows); }, 300000);   // train 5 : le décor rejoue toutes les migrations, > 20 s sous la suite
  afterAll(async () => { await db?.close?.(); });

  it("⑦ ohne 20261031123800 gibt es weder Schalter noch Liste noch Kontrolle", async () => {
    await expect(q("select scharf from public.app_state_c12_schalter")).rejects.toThrow();
    const [t] = await q("select count(*)::int as n from pg_trigger where tgname = 'trg_07_c12_ein_konto_je_akte'");
    expect(t.n).toBe(0);
    // und ein zweites Konto wäre ungehindert möglich
    const r = await kontoAnlegen(q, NEU.zweitAnna, "anna-a");
    expect(r.ok, r.message).toBe(true);
  });
});
