// ============================================================
//  09.11.2026 · KOMM-12 · lot ③ — 20261109112000 : archiver une conversation de Team POUR MOI SEUL (Dispo),
//  sous un vrai Postgres (PGlite), monde team-t2k. Tout est INVENTÉ.
//  ① archiver / remettre : une ligne par (personne, conversation), archiviert_am posé puis remis à null — jamais de DELETE ;
//  ② rejouer le même geste ne change rien (ni archiviert_am, ni geaendert_am) ;
//  ③ gardes : Mitarbeiter, compte inactif, compte de test → 42501 ; identifiant mal formé → 22023 ; anon jamais ;
//  ④ isolement : ce que Tom archive, Eva ne le voit pas ; aucun droit direct sur la table ;
//  ⑤ aucune table d'avant touchée (les messages restent).
//  Rouge sans 112000 (A_ROT=1).
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, code, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const ARCHIV = "20261109112000_komm12_chat_archiv.sql";
const ROT = process.env.A_ROT === "1";
let db;
const setzen = (wer, z, an) => als(db, wer, () => db.query("select public.team_chat_archiv_setzen($1, $2) r", [z, an])).then((x) => x.rows[0].r, (e) => e.code);
const lesen = (wer) => als(db, wer, () => db.query("select public.team_chat_archiv_lesen() r")).then((x) => x.rows[0].r, (e) => e.code);
const zeile = (wer, z) => eins(db, "select archiviert_am, geaendert_am from public.team_chat_archiv where profil = $1 and zeile = $2", [KONTEN[wer].sub, z]);

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(ARCHIV);
  db = await weltAufbauen({ ohne: ROT ? [ARCHIV] : [] });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① ② archiver, remettre, rejouer", () => {
  it("archiver puis lire ; remettre : la ligne reste, archiviert_am à null", async () => {
    expect(await lesen("tom")).toEqual([]);
    expect(await setzen("tom", "dm:eva.einsatz@t2k.test", true)).toEqual({ zeile: "dm:eva.einsatz@t2k.test", archiviert: true });
    expect(await setzen("tom", "  alle ", true)).toEqual({ zeile: "alle", archiviert: true });
    expect((await lesen("tom")).sort()).toEqual(["alle", "dm:eva.einsatz@t2k.test"]);
    expect(await setzen("tom", "alle", false)).toEqual({ zeile: "alle", archiviert: false });
    expect(await lesen("tom")).toEqual(["dm:eva.einsatz@t2k.test"]);
    const z = await zeile("tom", "alle");
    expect(z).toBeTruthy(); expect(z.archiviert_am).toBeNull();
  });
  it("rejouer le même geste ne bouge rien", async () => {
    const vor = await zeile("tom", "dm:eva.einsatz@t2k.test");
    expect(await setzen("tom", "dm:eva.einsatz@t2k.test", true)).toEqual({ zeile: "dm:eva.einsatz@t2k.test", archiviert: true });
    const nach = await zeile("tom", "dm:eva.einsatz@t2k.test");
    expect(nach.archiviert_am.getTime()).toBe(vor.archiviert_am.getTime());
    expect(nach.geaendert_am.getTime()).toBe(vor.geaendert_am.getTime());
  });
  it("tous les genres de lignes de la liste sont acceptés", async () => {
    for (const z of ["team", "brett", "g:6f1c2a7e-0000-4000-8000-000000000001", "bs:BS-040", "ma:anna-a"]) expect((await setzen("eva", z, true)).archiviert).toBe(true);
  });
});

describe("③ gardes", () => {
  it("Mitarbeiter, inactif, compte de test → 42501 ; anon jamais", async () => {
    expect(await setzen("anna", "alle", true)).toBe("42501");
    expect(await setzen("alt", "alle", true)).toBe("42501");
    expect(await setzen("probe", "alle", true)).toBe("42501");
    expect(await lesen("anna")).toEqual([]);
    expect(await setzen(null, "alle", true)).toBe("42501");
    expect(await lesen(null)).toBe("42501");
  });
  it("identifiant mal formé → 22023", async () => {
    for (const z of ["", "   ", "xx:1", "dm:", "dm:a b", "archiv-showroom", "dm:" + "x".repeat(230), null]) expect(await setzen("tom", z, true)).toBe("22023");
  });
});

describe("④ ⑤ isolement et droits", () => {
  it("ce que Tom archive, Eva ne le voit pas", async () => {
    expect(await lesen("eva")).not.toContain("dm:eva.einsatz@t2k.test");
  });
  it("en direct sur la table, un authentifié ne voit rien et ne change rien (RLS sans politique ; droits retirés par la migration)", async () => {
    const vor = (await db.query("select count(*)::int n from public.team_chat_archiv where archiviert_am is not null")).rows[0].n;
    expect(vor).toBeGreaterThan(0);
    const sicht = await als(db, "tom", () => db.query("select * from public.team_chat_archiv")).then((x) => x.rows.length, (e) => e.code);
    expect([0, "42501"]).toContain(sicht);
    const weg = await als(db, "tom", () => db.query("delete from public.team_chat_archiv")).then((x) => x.affectedRows, (e) => e.code);
    expect([0, "42501"]).toContain(weg);
    const neu = await als(db, "tom", () => db.query("update public.team_chat_archiv set archiviert_am = null")).then((x) => x.affectedRows, (e) => e.code);
    expect([0, "42501"]).toContain(neu);
    expect((await db.query("select count(*)::int n from public.team_chat_archiv where archiviert_am is not null")).rows[0].n).toBe(vor);
    const sql = (await import("node:fs")).readFileSync(new URL("../../../supabase/migrations/" + ARCHIV, import.meta.url), "utf8");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("revoke all on table public.team_chat_archiv from public, anon, authenticated;");
    expect(sql).not.toMatch(/create policy/i);
  });
  it("la migration ne contient aucun DELETE ni DROP", async () => {
    const fs = await import("node:fs");
    const sql = fs.readFileSync(new URL("../../../supabase/migrations/" + ARCHIV, import.meta.url), "utf8").replace(/--.*$/gm, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(sql).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b/i);
  });
});
