// 24.12.2026 · La cloche à la Disposition quand un Mitarbeiter répond à « Kannst du einspringen? » (20261224005100).
// Une réponse = une cloche, Ja ou Nein, qui ouvre la carte. Données INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen, als, eins, KONTEN } from "../../../__tests__/team-t2k/_welt.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const stellen = (id, an, details, typ = "verfuegbarkeit_abfragen") => als(db, "tom", () => eins(db, "select public.team_anforderung_stellen($1, $2, now() + interval '5 hours', $3::text[], $4::jsonb) r",
  [id, typ, an.map((k) => KONTEN[k].sub), JSON.stringify(details)]));
const antworten = (wer, id, a) => als(db, wer, () => eins(db, "select public.team_anforderung_antworten($1, $2::jsonb) r", [id, JSON.stringify(a)]));
const glocken = (id) => q(`select n.empfaenger_id e, n.an, n.titel, n.text, n.ziel, n.zurueckgezogen_am is null lebt from public.notifications n
  where n.typ = 'team_anforderung_antwort' and n.ziel ->> 'anforderung' = $1 order by n.created_at, n.titel`, [id]);
const SCHICHT = { text: "Kannst du?", bezug: { schicht: "2026-12-28|Turmhof|06:00", baustelle: "Turmhof", datum: "2026-12-28" } };

beforeAll(async () => { db = await weltAufbauen(); }, 900_000);
afterAll(async () => { await db?.close(); });

describe("la cloche de la réponse", () => {
  it("Ja et Nein : une cloche par réponse, chez celui qui a demandé, qui ouvre la carte", async () => {
    await stellen("anf-Ein-1", ["anna", "ben"], SCHICHT);
    expect(await glocken("anf-Ein-1")).toEqual([]);
    await antworten("anna", "anf-Ein-1", { ja: true });
    await antworten("ben", "anf-Ein-1", { ja: false, text: "Privater Grund" });
    const g = await glocken("anf-Ein-1");
    expect(g.map((x) => x.titel).sort()).toEqual(["Anna Arndt kann einspringen", "Ben Bauer kann nicht einspringen"]);
    for (const x of g) expect(x).toMatchObject({ e: KONTEN.tom.sub, an: "konto:" + KONTEN.tom.sub, text: "28.12.2026 · Turmhof", lebt: true, ziel: { dispoTeam: "anf:anf-Ein-1" } });
    expect(JSON.stringify(g)).not.toContain("Privater Grund");
  });
  it("la même réponse deux fois : une seule cloche ; réponse changée : l'ancienne est retirée, une neuve vit", async () => {
    await stellen("anf-ein-2", ["anna"], SCHICHT);
    await antworten("anna", "anf-ein-2", { ja: true });
    await antworten("anna", "anf-ein-2", { ja: true });
    expect(await glocken("anf-ein-2")).toHaveLength(1);
    await antworten("anna", "anf-ein-2", { ja: false });
    expect((await glocken("anf-ein-2")).filter((x) => x.lebt).map((x) => x.titel)).toEqual(["Anna Arndt kann nicht einspringen"]);
  });
  it("sans Schicht, ou un autre type de demande : aucune cloche", async () => {
    await stellen("anf-ein-3", ["anna"], { text: "Verfügbar?" });
    await antworten("anna", "anf-ein-3", { ja: true });
    await stellen("anf-ein-4", ["anna"], SCHICHT, "schicht_bestaetigen");
    await antworten("anna", "anf-ein-4", { ja: true });
    expect([...await glocken("anf-ein-3"), ...await glocken("anf-ein-4")]).toEqual([]);
  });
  it("celui qui a demandé n'est plus actif : les Einsatzleiter actifs l'apprennent", async () => {
    await stellen("anf-ein-5", ["ben"], SCHICHT);
    await db.query("update public.profiles set aktiv = false where id = $1", [KONTEN.tom.sub]);
    await antworten("ben", "anf-ein-5", { ja: true });
    await db.query("update public.profiles set aktiv = true where id = $1", [KONTEN.tom.sub]);
    expect((await glocken("anf-ein-5")).map((x) => x.e)).toEqual([KONTEN.eva.sub]);
  });
  it("une panne de cloche ne refuse jamais la réponse", async () => {
    await stellen("anf-ein-6", ["ben"], SCHICHT);
    await db.exec("alter function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) rename to notification_upsert_weg");
    const r = await antworten("ben", "anf-ein-6", { ja: true });
    await db.exec("alter function public.notification_upsert_weg(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) rename to notification_upsert");
    expect(r.r.status).toBe("erledigt");
  });
  it("rejouable, et l'inverse enlève tout sans toucher aux réponses", async () => {
    const lies = (p) => fs.readFileSync(new URL("../../../../supabase/" + p, import.meta.url), "utf8");
    await db.exec(lies("migrations/20261224005100_glocke_einspringen_antwort_1224.sql"));
    const inv = lies("rollback/20261224005100_glocke_einspringen_antwort_1224_inverse.sql");
    await db.exec(inv); await db.exec(inv);
    await stellen("anf-ein-7", ["ben"], SCHICHT);
    await antworten("ben", "anf-ein-7", { ja: true });
    expect(await glocken("anf-ein-7")).toEqual([]);
    expect((await eins(db, "select count(*)::int n from public.team_anforderung_empfaenger where antwort ? 'ja'")).n).toBeGreaterThan(4);
  });
});
