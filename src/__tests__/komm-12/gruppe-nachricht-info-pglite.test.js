// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑤b — 20261109112100 : « vu par » dans un groupe Team, sous un vrai Postgres (PGlite),
//  monde team-t2k. Tout est INVENTÉ.
//  ① l'auteur voit qui a lu (repère « lu jusqu'à » ≥ heure du message) et qui ne l'a pas encore lu ; lui-même exclu ;
//  ② les noms sont des noms (jamais une adresse) ; aucune heure de lecture par message n'est rendue ;
//  ③ un membre arrivé APRÈS le message ne compte pas ;
//  ④ gardes : membre non-auteur, non-membre, message inconnu → 42501 (même réponse) ; message retiré → 22023 ; anon jamais ;
//  ⑤ lecture seule : aucune ligne écrite ; aucun droit neuf sur une table.
//  Rouge sans 112100 (I_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const INFO = "20261109112100_komm12_gruppe_nachricht_info.sql";
const ROT = process.env.I_ROT === "1";
const id = (n) => KONTEN[n].sub;
let db, g;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const info = (wer, mid) => r1(wer, "select public.team_gruppe_nachricht_info($1) r", [mid]);
const senden = (wer, mid, text) => r1(wer, "select public.team_gruppe_senden($1, $2, $3, false) r", [g, mid, text]);
const gelesen = (wer) => r1(wer, "select public.team_gruppe_gelesen_setzen($1) r", [g]);
const namen = (l) => (l || []).map((x) => x.name).sort();
const zaehlen = async () => (await db.query(
  "select (select count(*) from public.team_gruppen_gelesen) + (select count(*) from public.team_gruppen_nachrichten) + (select count(*) from public.team_gruppen_mitglieder) n")).rows[0].n;

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(INFO);
  db = await weltAufbauen({ ohne: ROT ? [INFO] : [] });
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Einsatzleitung Nord', 'allgemein', $1) r", [[id("anna"), id("eva")]]))).rows[0].r;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① ② ③ qui a lu", () => {
  it("personne n'a lu : tous « offen », l'auteur exclu", async () => {
    await senden("tom", "inf_001", "Wer fährt Freitag nach Nord?");
    const r = await info("tom", "inf_001");
    expect(r.id).toBe("inf_001");
    expect(r.gelesen).toEqual([]);
    expect(namen(r.offen)).toEqual(["Anna Arndt", "Eva Einsatz"]);
  });
  it("Anna ouvre le groupe : elle passe dans « gelesen » — un nom, pas d'adresse, pas d'heure", async () => {
    await gelesen("anna");
    const r = await info("tom", "inf_001");
    expect(namen(r.gelesen)).toEqual(["Anna Arndt"]);
    expect(namen(r.offen)).toEqual(["Eva Einsatz"]);
    for (const x of [...r.gelesen, ...r.offen]) { expect(Object.keys(x)).toEqual(["name"]); expect(x.name).not.toContain("@"); }
  });
  it("un message plus récent que le repère d'Anna : pas encore lu par elle", async () => {
    await new Promise((f) => setTimeout(f, 15));
    await senden("tom", "inf_002", "Nachtrag: Abfahrt 6 Uhr");
    expect(namen((await info("tom", "inf_002")).gelesen)).toEqual([]);
    await gelesen("eva");
    expect(namen((await info("tom", "inf_002")).gelesen)).toEqual(["Eva Einsatz"]);
    expect(namen((await info("tom", "inf_001")).gelesen)).toEqual(["Anna Arndt", "Eva Einsatz"]);
  });
  it("un membre arrivé après le message ne compte pas", async () => {
    await db.query("insert into public.team_gruppen_mitglieder (gruppe, profil, seit) values ($1, $2, now() + interval '1 minute')", [g, id("ben")]);
    const r = await info("tom", "inf_001");
    expect([...namen(r.gelesen), ...namen(r.offen)]).not.toContain("Ben Bauer");
  });
});

describe("④ gardes", () => {
  it("membre non-auteur, non-membre, inconnu, anon → 42501 (même réponse)", async () => {
    expect(await info("anna", "inf_001")).toBe("42501");
    expect(await info("ben", "inf_001")).toBe("42501");
    expect(await info("tom", "inf_gibtsnicht")).toBe("42501");
    expect(await info("tom", null)).toBe("42501");
    expect(await info(null, "inf_001")).toBe("42501");
    expect(await info("alt", "inf_001")).toBe("42501");
  });
  it("message retiré → 22023", async () => {
    await senden("tom", "inf_003", "Falsch geschickt");
    await db.query("update public.team_gruppen_nachrichten set zurueckgezogen = now() where id = 'inf_003'");
    expect(await info("tom", "inf_003")).toBe("22023");
  });
});

describe("⑤ lecture seule", () => {
  it("lire l'info n'écrit rien", async () => {
    const vor = await zaehlen();
    for (let i = 0; i < 3; i++) await info("tom", "inf_001");
    expect(await zaehlen()).toBe(vor);
  });
  it("la migration : une fonction, ni table, ni droit sur une table, ni DELETE ; anon jamais", () => {
    const sql = readFileSync(new URL("../../../supabase/migrations/" + INFO, import.meta.url), "utf8")
      .replace(/--[^\n]*/g, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(sql).not.toMatch(/create\s+table|alter\s+table|\bdelete\b|\bupdate\b|\binsert\b|grant[^;]*on\s+table/i);
    expect(sql).toMatch(/revoke all on function public\.team_gruppe_nachricht_info\(text\) from public, anon;/);
    expect(sql).not.toMatch(/grant[^;]*to[^;]*\banon\b/);
  });
});
