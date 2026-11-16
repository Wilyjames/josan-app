// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑧ — 20261109112300 : épingler un chat et Favoriten, POUR MOI SEUL (Dispo),
//  sous un vrai Postgres (PGlite), monde team-t2k. Tout est INVENTÉ.
//  ① épingler / mettre en favori, puis lösen : la ligne reste, l'heure remise à null — jamais de DELETE ;
//  ② rejouer le même geste ne change rien (heure gardée) ;
//  ③ au plus 3 épinglés par personne → 22023 ; les favoris, sans borne ;
//  ④ gardes : MA, inactif, Testkonto, anon → 42501 ; ligne mal formée, art inconnue → 22023 ; isolement Tom / Eva ;
//     aucune ligne lisible en direct ; ⑤ la migration : additive, rien pour anon. Rouge sans 112300 (M_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const MERKER = "20261109112300_komm12_chat_merker.sql";
const ROT = process.env.M_ROT === "1";
let db;
const setzen = (wer, z, art, an) => als(db, wer, () => db.query("select public.team_chat_merker_setzen($1, $2, $3) r", [z, art, an])).then((x) => x.rows[0].r, (e) => e.code);
const lesen = (wer) => als(db, wer, () => db.query("select public.team_chat_merker_lesen() r")).then((x) => x.rows[0].r, (e) => e.code);
const zeile = (wer, z) => eins(db, "select angeheftet_am, favorit_seit, geaendert_am from public.team_chat_merker where profil = $1 and zeile = $2", [KONTEN[wer].sub, z]);

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MERKER);
  db = await weltAufbauen({ ohne: ROT ? [MERKER] : [] });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① ② marquer, lösen, rejouer", () => {
  it("épingler et mettre en favori, lire ; lösen : la ligne reste", async () => {
    expect(await lesen("tom")).toEqual([]);
    expect(await setzen("tom", " g:6f1c2a7e-0000-4000-8000-000000000001 ", "anheften", true)).toEqual({ zeile: "g:6f1c2a7e-0000-4000-8000-000000000001", angeheftet: true, favorit: false });
    expect(await setzen("tom", "dm:eva.einsatz@t2k.test", "favorit", true)).toEqual({ zeile: "dm:eva.einsatz@t2k.test", angeheftet: false, favorit: true });
    const l = await lesen("tom");
    expect(l.map((x) => x.zeile)).toEqual(["g:6f1c2a7e-0000-4000-8000-000000000001", "dm:eva.einsatz@t2k.test"]);
    expect(l[1].favorit).toBe(true); expect(l[1].angeheftet_am).toBeNull();
    expect(await setzen("tom", "dm:eva.einsatz@t2k.test", "favorit", false)).toEqual({ zeile: "dm:eva.einsatz@t2k.test", angeheftet: false, favorit: false });
    const z = await zeile("tom", "dm:eva.einsatz@t2k.test");
    expect(z).toBeTruthy(); expect(z.favorit_seit).toBeNull();
    expect((await lesen("tom")).map((x) => x.zeile)).toEqual(["g:6f1c2a7e-0000-4000-8000-000000000001"]);
  });
  it("rejouer le même geste ne bouge pas l'heure", async () => {
    const vor = await zeile("tom", "g:6f1c2a7e-0000-4000-8000-000000000001");
    await new Promise((r) => setTimeout(r, 20));
    expect((await setzen("tom", "g:6f1c2a7e-0000-4000-8000-000000000001", "anheften", true)).angeheftet).toBe(true);
    const nach = await zeile("tom", "g:6f1c2a7e-0000-4000-8000-000000000001");
    expect(nach.angeheftet_am).toEqual(vor.angeheftet_am);
    expect(nach.geaendert_am).toEqual(vor.geaendert_am);
  });
});

describe("③ la borne des épinglés", () => {
  it("3 épinglés au plus ; le 4e → 22023 ; après lösen, de nouveau possible ; favoris sans borne", async () => {
    expect((await setzen("tom", "alle", "anheften", true)).angeheftet).toBe(true);
    expect((await setzen("tom", "team", "anheften", true)).angeheftet).toBe(true);
    expect(await setzen("tom", "brett", "anheften", true)).toBe("22023");
    expect(await zeile("tom", "brett").then((z) => z && z.angeheftet_am)).toBeFalsy();
    expect((await setzen("tom", "alle", "anheften", false)).angeheftet).toBe(false);
    expect((await setzen("tom", "brett", "anheften", true)).angeheftet).toBe(true);
    for (const z of ["alle", "ma:anna-a", "bs:bs-1", "dm:x@y.de"]) expect((await setzen("tom", z, "favorit", true)).favorit).toBe(true);
  });
});

describe("④ gardes et isolement", () => {
  it("MA, inactif, Testkonto, anon → 42501 ; ligne ou art inconnue → 22023", async () => {
    for (const w of ["anna", "alt", "probe", null]) expect(await setzen(w, "alle", "favorit", true)).toBe("42501");
    expect(await setzen("eva", "archiv", "favorit", true)).toBe("22023");
    expect(await setzen("eva", "dm:", "favorit", true)).toBe("22023");
    expect(await setzen("eva", "alle", "loeschen", true)).toBe("22023");
    expect(await lesen("anna")).toEqual([]);
    expect(await lesen(null)).toBe("42501");   // anon : aucun droit sur la fonction
  });
  it("ce que Tom marque, Eva ne le voit pas ; la table est illisible en direct", async () => {
    expect(await lesen("eva")).toEqual([]);
    expect([0, "42501"]).toContain(await als(db, "eva", () => db.query("select count(*)::int r from public.team_chat_merker")).then((x) => x.rows[0].r, (e) => e.code));
  });
});

describe("⑤ la migration", () => {
  it("additive, aucune ligne effacée, rien pour anon", () => {
    const sql = readFileSync(new URL("../../../supabase/migrations/" + MERKER, import.meta.url), "utf8").replace(/--[^\n]*/g, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(sql).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b/i);
    expect(sql).not.toMatch(/grant[^;]*to[^;]*\banon\b/);
    expect(sql).toMatch(/revoke all on function public\.team_chat_merker_setzen\(text, text, boolean\) from public, anon;/);
    expect(sql).toMatch(/revoke all on table public\.team_chat_merker from public, anon, authenticated;/);
  });
});
