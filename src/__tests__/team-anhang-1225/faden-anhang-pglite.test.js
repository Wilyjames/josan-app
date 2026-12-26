// Z3 · 25.12.2026 — 20261224022900 : photo et document dans le fil d'un seul Mitarbeiter et dans le Sakra-Kanal, sous un vrai Postgres (PGlite). Tout est INVENTÉ.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { weltAufbauen, als } from "../team-t2k/_welt.js";
const NR = "20261224022900_faden_anhang_1225";
let db; const J = JSON.stringify, su = async (s, p = []) => (await db.query(s, p)).rows;
const r1 = (wer, s, p = []) => als(db, wer, () => db.query(s, p)).then((x) => x.rows[0].r, (e) => e.code);
const buf = (hex, n = 64) => { const b = Buffer.alloc(n, 0x20); Buffer.from(hex, "hex").copy(b); return b; }, JPG = buf("ffd8ffe000104a464946", 3000), PDF = buf("255044462d312e34");
const datei = (name, mime, b) => ({ name, mime, daten: b.toString("base64") });
const ablegen = (wer, ort, id, d = datei("Foto.jpg", "image/jpeg", JPG)) => r1(wer, "select public.team_faden_anhang_ablegen($1, $2, $3::jsonb) r", [ort, id, J(d)]);
const lesen = (wer, ort, id) => r1(wer, "select public.team_faden_anhang_lesen($1, $2) r", [ort, id]);
const setze = async (key, wert) => { await su("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(wert)]); };
const A = "aaaaaaaa-0000-4000-8000-000000000001", B = "aaaaaaaa-0000-4000-8000-000000000002", K = "aaaaaaaa-0000-4000-8000-000000000003", V = "aaaaaaaa-0000-4000-8000-000000000004";
beforeAll(async () => { db = await weltAufbauen(); await db.exec("alter table public.app_state disable trigger user");
  await setze("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "ben-b", name: "Ben Bauer" }] }); await setze("state:msgs", []); await setze("state:sakrakanal", { messages: [] }); }, 600000);
afterAll(async () => { await db?.close(); });

describe("das Gespräch mit einem Mitarbeiter", () => {
  it("die Datei allein liest niemand ; mit der Nachricht lesen sie das Büro und genau dieser Mitarbeiter, Byte für Byte", async () => {
    expect(await ablegen("tom", "ma:anna-a", A)).toEqual({ id: A, name: "Foto.jpg", mime: "image/jpeg", groesse: 3000 });
    expect([await lesen("tom", "ma:anna-a", A), await lesen("anna", "ma:anna-a", A)]).toEqual(["42501", "42501"]);
    await setze("state:msgs", [{ id: "m1", maId: "anna-a", from: "dispo", text: "📷 Foto", anhang: { id: A } }, { id: "m2", maId: "ben-b", from: "ma", text: "x", anhang: { id: A } }]);
    for (const wer of ["tom", "anna"]) expect(Buffer.from((await lesen(wer, "ma:anna-a", A)).daten, "base64").equals(JPG), wer).toBe(true);
    // Ben : weder Annas Gespräch, noch über eine Nachricht, die er in seinem eigenen fälscht ; gesperrt, unangemeldet : nichts
    expect([await lesen("ben", "ma:anna-a", A), await lesen("ben", "ma:ben-b", A), await lesen("cem", "ma:anna-a", A), await lesen("alt", "ma:anna-a", A), await lesen(null, "ma:anna-a", A)]).toEqual(Array(5).fill("42501"));
  });
  it("noch einmal gesendet : dieselbe Antwort, eine Zeile ; eine fremde Kennung wird abgelehnt", async () => {
    expect(await ablegen("tom", "ma:anna-a", A)).toMatchObject({ id: A }); expect(await ablegen("eva", "ma:anna-a", A)).toBe("42501");
    expect((await su("select count(*)::int n from public.team_gruppen_anhaenge where nachricht = $1", [A]))[0].n).toBe(1);
  });
  it("ein Mitarbeiter legt nur bei sich ab ; die gelöschte Nachricht nimmt ihre Datei mit, die Bytes bleiben", async () => {
    expect(await ablegen("ben", "ma:anna-a", B)).toBe("42501"); expect(await ablegen("ben", "ma:ben-b", B)).toMatchObject({ id: B });
    await setze("state:msgs", []); expect(await lesen("tom", "ma:anna-a", A)).toBe("42501"); expect((await su("select 1 from public.team_gruppen_anhaenge where nachricht = $1", [A])).length).toBe(1);
  });
});
describe("der Sakra-Kanal", () => {
  it("wer die Nachricht liest, liest die Datei ; an eine Person gerichtet : nur sie und das Büro ; zurückgenommen : niemand", async () => {
    expect(await ablegen("tom", "sakra", K, datei("Plan.pdf", "application/pdf", PDF))).toMatchObject({ mime: "application/pdf" }); expect(await ablegen("tom", "sakra", V)).toMatchObject({ id: V });
    const offen = { id: "k1", text: "Plan", vonId: "drole:teamleiter", dateien: [{ id: K }] }, eng = { id: "k2", text: "nur du", vonId: "drole:teamleiter", an: { id: "anna-a", name: "Anna Arndt" }, dateien: [{ id: V }] };
    await setze("state:sakrakanal", { messages: [offen, eng] });
    expect([await lesen("anna", "sakra", K), await lesen("ben", "sakra", K), await lesen("tom", "sakra", K)].map((x) => x.name)).toEqual(["Plan.pdf", "Plan.pdf", "Plan.pdf"]);
    expect((await lesen("anna", "sakra", V)).name).toBe("Foto.jpg"); expect(await lesen("ben", "sakra", V)).toBe("42501"); expect(await lesen("anna", "ma:anna-a", K)).toBe("42501");
    await setze("state:sakrakanal", { messages: [{ ...offen, zurueckgenommen: { am: "2026-12-25" } }] }); expect(await lesen("tom", "sakra", K)).toBe("42501");
  });
});
describe("Grenzen und Weg zurück", () => {
  it("falscher Ort, falsche Kennung, falscher Typ, falscher Kopf ; die Gruppen-Funktionen nehmen die neuen Orte nicht", async () => {
    const X = "bbbbbbbb-0000-4000-8000-000000000001";
    expect([await ablegen("tom", "dispo", X), await ablegen("tom", "ma:", X), await ablegen("tom", "sakra", "kurz"), await ablegen("tom", "sakra", X, datei("a.zip", "application/zip", PDF)), await ablegen("tom", "sakra", X, datei("a.jpg", "image/jpeg", PDF))]).toEqual(Array(5).fill("22023"));
    expect([await r1("tom", "select public.team_anhang_lesen('sakra', $1) r", [K]), await r1("tom", "select public.team_anhaenge_lesen('ma:anna-a', null) r")]).toEqual(["22023", "22023"]);
    expect(await r1("tom", "select public.team_faden_anhang_magasin('sakra') r")).toBe("42501"); expect(["42501", 0]).toContain(await r1("tom", "select count(*)::int r from public.team_gruppen_anhaenge"));
  });
  it("zweimal gespielt, zurück, wieder hin : die Dateien bleiben", async () => {
    const hin = readFileSync(`supabase/migrations/${NR}.sql`, "utf8"), her = readFileSync(`supabase/rollback/${NR}_inverse.sql`, "utf8"), n = async () => (await su("select count(*)::int n from public.team_gruppen_anhaenge"))[0].n, vor = await n();
    await db.exec(hin); await db.exec(her); expect(await r1("tom", "select public.team_faden_anhang_lesen('sakra', 'x') r")).toBe("42883"); await db.exec(her); await db.exec(hin); expect(await n()).toBe(vor); expect(vor).toBeGreaterThan(3);
  });
});
