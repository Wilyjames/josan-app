// ============================================================
//  R354 (a') · 28.10.2026 — PARITÄT KV ↔ ZEILE `mitarbeiter` FÜR DIE
//  BÜRO-FICHES DER LOHNBUCHHALTUNG (PGlite, alle Migrationen ;
//  Koordinator #25 6472911533 ; Migration 20261030310000).
//
//  lohn legt eine Büro-Fiche an (KV, durch die Feldprojektion) und zieht
//  ihre Zeile nach → die Zeile sagt genau, was der KV sagt (ficheGleich),
//  0× 42501 für lohn. Eine Baustellen-Fiche bleibt für lohn gesperrt (42501,
//  Zeile unverändert). Ohne `lohn.write` : 42501. Der Inhalt kommt nie vom
//  Client. Rot ohne die Migration (EXT_R354_OHNE=1 : die Funktion fehlt).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern, U } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok } from "../w4/_r32.js";
import { ficheAusZeile, ficheGleich } from "../../data/repositories/stammdatenTabellen.js";

const MIGRATION = "20261030310000_r354_buero_zeilen_lohn.sql";
const OHNE = globalThis.process?.env?.EXT_R354_OHNE === "1";
const KEY = "app:stammdaten";
const SD = () => ({
  firma: "Josan", schreibrechte: {},
  mitarbeiter: [
    { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2", eintritt: "2024-01-01" },
  ],
  austritte: {},
});
const OLGA = { id: "olga-o", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", eintritt: "2026-11-01", tel: "0171 5", start: "Mainz", datevPersonalnr: "205" };
const LOHN_WRITE = ["master", "chefin", "lohn"];

let db;
async function als(wer, fn) {
  const rolle = wer === "anna" ? "mitarbeiter" : "disposition";
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const nachziehen = (wer, refs) => als(wer, () => db.query("select public.stammdaten_buero_zeilen_nachziehen($1::text[]) as r", [refs]))
  .then((r) => ({ ok: true, r: r.rows[0].r }), (e) => ({ ok: false, code: e.code, message: String(e.message || e) }));
const zeile = async (ref) => {
  const r = await als("master", () => db.query("select public.stammdaten_fichen_lesen($1::text[]) as f", [[ref]]));
  const liste = r.rows[0].f;
  const z = (Array.isArray(liste) ? liste : typeof liste === "string" ? JSON.parse(liste) : []).find((x) => x && x.source_key === ref);
  return z ? ficheAusZeile(z) : null;
};
const kvFiche = async (id) => (await lesen(db, KEY)).value.mitarbeiter.find((m) => m.id === id);

beforeAll(async () => { db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe(`R354 (a') · lohn legt eine Büro-Fiche an → KV und Zeile gleich${OHNE ? " (OHNE Migration)" : ""}`, () => {
  it("lohn : KV geschrieben, Zeile nachgezogen, Zeile = KV (Parität), kein 42501", async () => {
    await setzen(db, KEY, SD());
    ok(await aendern(db, "lohn", KEY, (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter, { ...OLGA }] })), "lohn");
    const r = await nachziehen("lohn", ["olga-o"]);
    expect(r, r.message).toMatchObject({ ok: true });
    const kv = await kvFiche("olga-o");
    expect(kv).toMatchObject({ name: "Olga Office", einsatzbereich: "buero", datevPersonalnr: "205" });
    const z = await zeile("olga-o");
    expect(z, "die Zeile fehlt").not.toBeNull();
    expect(ficheGleich(z, kv), JSON.stringify({ z, kv })).toBe(true);
  });
  it("lohn ändert die Büro-Fiche → die Zeile folgt (Parität nach der Änderung)", async () => {
    ok(await aendern(db, "lohn", KEY, (s) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === "olga-o" ? { ...m, austritt: "2026-12-31", tel: "0171 6" } : m)) })), "lohn");
    expect((await nachziehen("lohn", ["olga-o"])).ok).toBe(true);
    expect(ficheGleich(await zeile("olga-o"), await kvFiche("olga-o"))).toBe(true);
  });
  it("Baustellen-Fiche : für lohn gesperrt (42501), ihre Zeile bleibt, wie sie war", async () => {
    const vor = await zeile("bert-b");
    const r = await nachziehen("lohn", ["bert-b"]);
    expect(r).toMatchObject({ ok: false, code: "42501" });
    expect(await zeile("bert-b")).toEqual(vor);
    // gemischt : die ganze Liste wird verworfen
    expect(await nachziehen("lohn", ["olga-o", "bert-b"])).toMatchObject({ ok: false, code: "42501" });
  });
  it("der Inhalt kommt nur aus dem KV : eine ref ohne Fiche schreibt nichts", async () => {
    const r = await nachziehen("lohn", ["gibt-es-nicht"]);
    expect(r).toMatchObject({ ok: true, r: { ok: true, fichen: [] } });
    expect(await zeile("gibt-es-nicht")).toBeNull();
  });
  it("16 Rollen : nur wer lohn.write trägt (master, chefin, lohn) — die anderen 42501", async () => {
    const tab = {};
    for (const p of [...PROFILE, "anna"]) { const r = await nachziehen(p, ["olga-o"]); tab[p] = r.ok ? "ok" : r.code; }
    const soll = Object.fromEntries([...PROFILE, "anna"].map((p) => [p, LOHN_WRITE.includes(p) ? "ok" : "42501"]));
    expect(tab).toEqual(soll);
  });

  // Leitstand 15:59Z (Sicherheitsfrage) : lohn darf den Einsatzbereich JEDER Fiche umstellen (150000) — darf
  // es damit über die Tür die bestehende Zeile einer Baustellen-Person überschreiben ? Nein : bytegleich.
  describe("eine bestehende Baustellen-Zeile bleibt bytegleich", () => {
    const BERT_ZEILE = { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2", eintritt: "2024-01-01" };
    const rohZeile = async () => (await db.query("select to_jsonb(m) - 'updated_at' as z from public.mitarbeiter m where m.source_key = 'bert-b'")).rows[0]?.z ?? null;
    beforeAll(async () => { await db.query("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify(BERT_ZEILE)]); });
    // 28.10.2026 (R355, angepasst) : Inhaber #20 6474324135 / Koordinator #25 6476544541 (Q3) — der REINE
    // Wechsel Baustelle → Büro darf die Zeile jetzt nachziehen (r355-einsatzbereich-zeile-pglite ①). Die Härtung
    // bleibt bewiesen am Wechsel, wenn der KV AUCH ein anderes Feld trägt (tel ; die Zeile läuft hinterher — lohn
    // selbst kann es nicht schreiben, die Feldprojektion verwirft es) : die Baustellen-Zeile bleibt bytegleich.
    it("der KV kippt Baustelle → Büro UND trägt ein anderes tel : die Tür schreibt die Baustellen-Zeile NICHT", async () => {
      await setzen(db, KEY, SD());
      const vor = await rohZeile();
      expect(vor, "Baustellen-Zeile fehlt").not.toBeNull();
      await setzen(db, KEY, ((s) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === "bert-b" ? { ...m, einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", tel: "999" } : m)) }))(SD()));
      expect((await kvFiche("bert-b")).einsatzbereich).toBe("buero");
      const r = await nachziehen("lohn", ["bert-b"]);
      if (r.ok) expect(r.r.fichen.map((f) => f.ref)).not.toContain("bert-b");
      expect(await rohZeile()).toEqual(vor);
    });
    it("lohn legt eine Büro-Fiche mit der ref einer Baustellen-Zeile an : die Zeile bleibt bytegleich", async () => {
      await setzen(db, KEY, SD());
      const vor = await rohZeile();
      await aendern(db, "lohn", KEY, (s) => ({ ...s, mitarbeiter: [{ ...OLGA, id: "bert-b", name: "Fremd" }, ...s.mitarbeiter] }));
      const r = await nachziehen("lohn", ["bert-b"]);
      if (r.ok) expect(r.r.fichen.map((f) => f.ref)).not.toContain("bert-b");
      expect(await rohZeile()).toEqual(vor);
    });
  });
});

