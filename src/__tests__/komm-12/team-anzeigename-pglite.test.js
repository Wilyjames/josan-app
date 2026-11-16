// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑦c — 20261109112500 : le nom affiché d'un compte Dispo (team_anzeigename,
//  team_name_setzen, team_namen_lesen + 'dispo_gruppe'), sous un vrai Postgres (PGlite), monde team-t2k. Tout est INVENTÉ.
//  ① soi-même : le nom saisi est lu partout (Ganzes Team, Alle, groupe) ; profiles.name n'est PAS touché ;
//  ② l'historique garde avant/après/qui ; le même nom → rien d'écrit ;
//  ③ sonder.vollzugriff pour un autre compte Dispo ; sans ce droit, ou cible Mitarbeiter / inactive / inconnue → 42501 ;
//  ④ le nom : deux mots, 3–80, pas d'adresse, pas de chiffres → 22023 ; anon, MA, compte inactif → 42501 ;
//  ⑤ 'dispo_gruppe' : membres et messages du Ganzes Team, non-membre → 42501 ;
//  ⑥ la migration : additive, aucune ligne effacée, rien pour anon. Rouge sans 112500 (A_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const ANZEIGE = "20261109112500_komm12_team_anzeigename.sql";
const ROT = process.env.A_ROT === "1";
const id = (n) => KONTEN[n].sub;
let db, g;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const setzen = (wer, profil, name) => r1(wer, "select public.team_name_setzen($1, $2) r", [profil, name]);
const namen = (wer, q, grp = null) => r1(wer, "select public.team_namen_lesen($1, $2) r", [q, grp]);
const admin = (wer) => r1(wer, "select public.authorize('sonder.vollzugriff') r");

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(ANZEIGE);
  db = await weltAufbauen({ ohne: ROT ? [ANZEIGE] : [] });
  // Tom et Eva : comptes Dispo invités sans nom (comme en prod : l'adresse seule).
  await db.query("update public.profiles set name = '' where id = any($1)", [[id("tom"), id("eva")]]);
  // Tom porte sonder.vollzugriff (son rôle), Eva non.
  await db.query("insert into public.role_permissions (rolle, permission) select r::public.rolle, 'sonder.vollzugriff' from unnest(public.rollen_von($1)) r on conflict do nothing", [id("tom")]);
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Leitstand', 'allgemein', $1) r", [[id("anna")]]))).rows[0].r;
  await als(db, "eva", () => db.query("select public.dispo_gruppe_senden('dg_n1', $1::jsonb)", [JSON.stringify({ art: "nachricht", text: "Hallo Team" })]));
  await als(db, "eva", () => db.query("select public.team_alle_senden('al_e1', $1::jsonb)", [JSON.stringify({ text: "Moin" })]));
  await als(db, "tom", () => db.query("select public.team_gruppe_senden($1, 'grp_t1', 'Bin da', false)", [g]));
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① ② soi-même, partout, avec l'historique", () => {
  it("le décor : Tom a sonder.vollzugriff, Eva non", async () => {
    expect(await admin("tom")).toBe(true);
    expect(await admin("eva")).toBe(false);
  });
  it("Eva saisit son nom : lu dans Ganzes Team, Alle et le groupe ; profiles.name intact", async () => {
    expect(await setzen("eva", null, "  Eva   Einsatz-Müller ")).toEqual({ profil: id("eva"), name: "Eva Einsatz-Müller", neu: true });
    const dg = await namen("tom", "dispo_gruppe");
    expect(dg.nachrichten.dg_n1).toBe("Eva Einsatz-Müller");
    expect(dg.mitglieder[id("eva")]).toBe("Eva Einsatz-Müller");
    expect((await namen("tom", "alle")).nachrichten.al_e1).toBe("Eva Einsatz-Müller");
    expect((await db.query("select name from public.profiles where id = $1", [id("eva")])).rows[0].name).toBe("");
  });
  it("le même nom → neu: false, rien de plus dans l'historique ; un autre → l'historique garde avant/après", async () => {
    expect((await setzen("eva", id("eva"), "Eva Einsatz-Müller")).neu).toBe(false);
    expect((await setzen("eva", null, "Eva Maria Einsatz")).neu).toBe(true);
    const v = (await db.query("select name_vorher, name_neu, von from public.team_namen_verlauf where profil = $1 order by id", [id("eva")])).rows;
    expect(v).toEqual([
      { name_vorher: null, name_neu: "Eva Einsatz-Müller", von: id("eva") },
      { name_vorher: "Eva Einsatz-Müller", name_neu: "Eva Maria Einsatz", von: id("eva") },
    ]);
  });
});

describe("③ pour un autre", () => {
  it("Tom (sonder.vollzugriff) nomme Eva ; l'historique dit que c'est Tom", async () => {
    expect((await setzen("tom", id("eva"), "Eva Einsatz")).neu).toBe(true);
    expect((await db.query("select von from public.team_namen_verlauf where profil = $1 order by id desc limit 1", [id("eva")])).rows[0].von).toBe(id("tom"));
    expect((await namen("tom", "gruppe", g)).mitglieder[id("tom")]).toBeTruthy();
  });
  it("Eva (sans droit) ne nomme pas Tom ; Tom ne nomme ni un MA, ni un compte inactif, ni un inconnu → 42501", async () => {
    expect(await setzen("eva", id("tom"), "Tom Leiter")).toBe("42501");
    expect(await setzen("tom", id("anna"), "Anna Arndt")).toBe("42501");
    expect(await setzen("tom", id("alt"), "Alt Weg")).toBe("42501");
    expect(await setzen("tom", "6f1c2a7e-0000-4000-8000-000000000099", "Wer Auch")).toBe("42501");
  });
  it("Tom se nomme lui-même : lu dans son groupe", async () => {
    expect((await setzen("tom", null, "Tom O'Leiter")).name).toBe("Tom O'Leiter");
    expect((await namen("anna", "gruppe", g)).nachrichten.grp_t1).toBe("Tom O'Leiter");
  });
});

describe("④ gardes", () => {
  it("le nom : un mot, une adresse, des chiffres, trop court, trop long → 22023", async () => {
    for (const x of ["Eva", "eva.einsatz@t2k.test", "Eva 2", "E", "", null, "Eva " + "a".repeat(80), "Eva <b>"]) {
      expect(await setzen("eva", null, x)).toBe("22023");
    }
  });
  it("anon, Mitarbeiter, compte inactif, Testkonto → 42501", async () => {
    expect(await setzen(null, null, "Wer Auch")).toBe("42501");
    expect(await setzen("anna", null, "Anna Arndt")).toBe("42501");
    expect(await setzen("alt", null, "Alt Weg")).toBe("42501");
    expect(await setzen("probe", null, "Pro Be")).toBe("42501");
  });
  it("aucune ligne lisible en direct (RLS sans politique, droits retirés)", async () => {
    expect([0, "42501"]).toContain(await r1("eva", "select count(*)::int r from public.team_anzeigename"));
    expect([0, "42501"]).toContain(await r1("eva", "select count(*)::int r from public.team_namen_verlauf"));
  });
});

describe("⑤ Ganzes Team", () => {
  it("membres = comptes Dispo actifs ; non-membre → 42501", async () => {
    const r = await namen("eva", "dispo_gruppe");
    expect(Object.keys(r.mitglieder).sort()).toEqual([id("tom"), id("eva")].sort());
    for (const v of Object.values(r.mitglieder)) expect(v).not.toContain("@");
    expect(await namen("anna", "dispo_gruppe")).toBe("42501");
    expect(await namen("alt", "dispo_gruppe")).toBe("42501");
    expect(await namen(null, "dispo_gruppe")).toBe("42501");
  });
});

describe("⑥ la migration", () => {
  it("additive : tables neuves, aucune ligne effacée, aucun droit pour anon", () => {
    const sql = readFileSync(new URL("../../../supabase/migrations/" + ANZEIGE, import.meta.url), "utf8").replace(/--[^\n]*/g, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(sql).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b|update\s+public\.profiles|alter\s+table\s+public\.profiles/i);
    expect(sql).not.toMatch(/grant[^;]*to[^;]*\banon\b/);
    expect(sql).toMatch(/revoke all on function public\.team_name_setzen\(uuid, text\) from public, anon;/);
    expect(sql).toMatch(/revoke all on table public\.team_anzeigename from public, anon, authenticated;/);
    expect(sql).toMatch(/revoke all on table public\.team_namen_verlauf from public, anon, authenticated;/);
  });
});
