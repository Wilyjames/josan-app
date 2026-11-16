// ============================================================
//  07.11.2026 · T2-k — MJ-K1 (C.rel-dt z1jn) / mineur C.aud-droits (s6i5) :
//  « zurückziehen » ne retire QUE les cloches de l'Anforderung visée.
//  L'id admet « : » : retirer « x » ne doit pas toucher « x:neu » d'une
//  autre Dispo. Plus m-k1 (le nom d'un destinataire n'est jamais une adresse)
//  et m-k2 (Frist < 2 h : pas de « Frist läuft bald ab » juste après
//  « Neue Anfrage »). Rouge sur f896bf21a. Tout INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "./_welt.js";

let db;
const inStunden = (h) => new Date(Date.now() + h * 3600e3).toISOString();
const stellen = (wer, id, an, h = 20) => als(db, wer, () => db.query(
  "select public.team_anforderung_stellen($1, 'ln_anfordern', $2::timestamptz, $3::text[])", [id, inStunden(h), an]));
const lebend = (wer) => eins(db, "select count(*)::int as n from public.notifications where empfaenger_id = $1 and typ = 'team_anforderung' and zurueckgezogen_am is null",
  [KONTEN[wer].sub]).then((x) => x.n);

beforeAll(async () => { db = await weltAufbauen(); }, 600_000);
afterAll(async () => { await db?.close(); });

describe("T2-k · zurückziehen vise l'Anforderung exacte", () => {
  it("Tom retire « x » : la cloche d'Anna pour « x:neu » (Eva) reste vivante", async () => {
    await stellen("eva", "x:neu", [KONTEN.anna.sub]);
    await als(db, "eva", () => db.query("select public.team_anforderung_erinnern(array['x:neu'])"));
    await stellen("tom", "x", [KONTEN.ben.sub]);
    expect(await lebend("anna")).toBe(2);
    expect((await als(db, "tom", () => eins(db, "select public.team_anforderung_zurueckziehen('x') as r"))).r).toBe(true);
    expect(await lebend("anna")).toBe(2);                 // rouge sur f896bf21a : 0
    expect(await lebend("ben")).toBe(0);
  });
  it("les cloches de l'Anforderung retirée tombent toutes (neu, erinnern, auto)", async () => {
    await stellen("tom", "y", [KONTEN.ben.sub], 1);
    await db.query("select public.team_anforderung_auto_erinnern()");
    await db.query("update public.team_anforderung set frist = now() - interval '1 minute' where id = 'y'");
    await db.query("select public.team_anforderung_auto_erinnern()");
    expect(await lebend("ben")).toBeGreaterThanOrEqual(2);
    await als(db, "tom", () => db.query("select public.team_anforderung_zurueckziehen('y')"));
    expect(await lebend("ben")).toBe(0);
  });
});

describe("T2-k · m-k1 : le nom d'un destinataire n'est jamais une adresse", () => {
  it("un profil dont le nom est une adresse apparaît sous un nom tiré, jamais avec @", async () => {
    await db.query("update public.profiles set name = 'ben.bauer@t2k.test' where id = $1", [KONTEN.ben.sub]);
    await stellen("tom", "m1", [KONTEN.ben.sub, KONTEN.anna.sub]);
    const a = (await als(db, "eva", () => eins(db, "select public.team_anforderungen_lesen() as r"))).r.anforderungen.find((x) => x.id === "m1");
    const namen = a.empfaenger.map((e) => e.name).sort();
    expect(namen).toEqual(["Anna Arndt", "Ben Bauer"]);
    expect(JSON.stringify(a.empfaenger)).not.toContain("@");
    await db.query("update public.profiles set name = 'Ben Bauer' where id = $1", [KONTEN.ben.sub]);
  });
});

describe("T2-k · m-k2 : Frist < 2 h", () => {
  it("« Neue Anfrage » suffit : la relance « bald » ne part pas au tick suivant ; « abgelaufen » reste", async () => {
    await stellen("tom", "k2", [KONTEN.anna.sub], 1);
    await db.query("select public.team_anforderung_auto_erinnern()");
    const bald = await eins(db, "select count(*)::int as n from public.notifications where quelle_id = $1", ["anf:k2:vor:" + KONTEN.anna.sub]);
    expect(bald.n).toBe(0);
    await db.query("update public.team_anforderung set frist = now() - interval '1 minute' where id = 'k2'");
    await db.query("select public.team_anforderung_auto_erinnern()");
    const nach = await eins(db, "select count(*)::int as n from public.notifications where quelle_id = $1", ["anf:k2:nach:" + KONTEN.anna.sub]);
    expect(nach.n).toBe(1);
  });
});
