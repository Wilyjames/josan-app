// ============================================================
//  09.11.2026 · KOMM-12 · lot ② — 20261109111000 : répondre à un message précis dans « Alle » et les groupes Team,
//  sous un vrai Postgres (PGlite), monde team-t2k. Tout est INVENTÉ.
//  ① Alle : insert AVEC citation (bâtie au serveur depuis le message cité) et SANS (= team_alle_senden, zitat null) ;
//  ② Groupes : idem ; la citation ne vient que du MÊME groupe ;
//  ③ gardes : cité inconnu / retiré / d'un autre groupe → 22023 ; non-membre → 42501 ; rejeu → rien ; anon jamais ;
//  ④ lecture : { id : citation } ; un cité retiré perd son texte ; les lectures d'avant n'ont pas changé de clés ;
//  ⑤ aucune ligne d'avant touchée par la migration (colonne nullable, tout à null) ;
//  Mutants à la fin (chacun tué). Rouge sans 111000 (Z_ROT=1).
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const ZITAT = "20261109111000_komm12_zitat_alle_gruppen.sql";
const ROT = process.env.Z_ROT === "1";
const id = (n) => KONTEN[n].sub;
let db, g, g2;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const alle = (wer, mid, text, zitat = null) => r1(wer, "select public.team_alle_zitat_senden($1, $2::jsonb, $3) r", [mid, JSON.stringify({ text }), zitat]);
const alleAlt = (wer, mid, text) => r1(wer, "select public.team_alle_senden($1, $2::jsonb) r", [mid, JSON.stringify({ text })]);
const gruppe = (wer, grp, mid, text, zitat = null) => r1(wer, "select public.team_gruppe_zitat_senden($1, $2, $3, $4) r", [grp, mid, text, zitat]).then((x) => (x === null || x === "" ? "ok" : x));
const zeile = (tab, mid) => eins(db, `select zitat from public.${tab} where id = $1`, [mid]).then((x) => x && x.zitat);

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(ZITAT);
  db = await weltAufbauen({ ohne: ROT ? [ZITAT] : [] });
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Einsatzleitung Nord', 'allgemein', $1) r", [[id("anna"), id("ben")]]))).rows[0].r;
  g2 = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Lager Süd', 'allgemein', $1) r", [[id("eva")]]))).rows[0].r;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① Alle", () => {
  it("sans citation : la ligne est celle de team_alle_senden (zitat null)", async () => {
    expect(await alleAlt("tom", "al_vor", "Vor der Migration geschrieben")).toEqual({ id: "al_vor", neu: true });
    expect(await alle("tom", "al_1", "Morgen   Gleissperrung\n ab 6 Uhr in Halle")).toEqual({ id: "al_1", neu: true });
    expect(await zeile("team_alle_nachrichten", "al_1")).toBeNull();
  });
  it("avec citation : bâtie au serveur — id, nom affiché, texte resserré", async () => {
    expect(await alle("anna", "al_2", "Verstanden, bin um 6 da", "al_1")).toEqual({ id: "al_2", neu: true });
    const z = await zeile("team_alle_nachrichten", "al_2");
    expect(z.id).toBe("al_1");
    expect(z.text).toBe("Morgen Gleissperrung ab 6 Uhr in Halle");
    expect(typeof z.name).toBe("string");
    expect(z.name).not.toContain("@");
    expect((await r1("anna", "select public.team_alle_zitate() r")).al_2).toEqual(z);
  });
  it("un long texte cité : 140 signes, « … » au bout", async () => {
    await alle("tom", "al_lang", "x".repeat(400));
    await alle("ben", "al_3", "ok", "al_lang");
    const z = await zeile("team_alle_nachrichten", "al_3");
    expect([z.text.length, z.text.endsWith("…")]).toEqual([140, true]);
  });
});

describe("② Groupes", () => {
  it("sans citation = team_gruppe_senden ; avec citation : depuis le même groupe", async () => {
    expect(await gruppe("tom", g, "grp_001", "Wer fährt Freitag?")).toBe("ok");
    expect(await zeile("team_gruppen_nachrichten", "grp_001")).toBeNull();
    expect(await gruppe("anna", g, "grp_002", "Ich fahre", "grp_001")).toBe("ok");
    expect(await zeile("team_gruppen_nachrichten", "grp_002")).toMatchObject({ id: "grp_001", text: "Wer fährt Freitag?" });
    const zz = await r1("ben", "select public.team_gruppe_zitate($1) r", [g]);
    expect(Object.keys(zz)).toEqual(["grp_002"]);
  });
});

describe("③ gardes", () => {
  it("cité inconnu, d'un autre groupe, ou soi-même → 22023 ; rien n'est écrit", async () => {
    await gruppe("eva", g2, "grp_xxx", "Andere Gruppe");
    expect(await gruppe("anna", g, "grp_003", "Antwort", "grp_xxx")).toBe("22023");
    expect(await gruppe("anna", g, "grp_004", "Antwort", "gibtsnicht")).toBe("22023");
    expect(await alle("anna", "al_x", "Antwort", "gibtsnicht")).toBe("22023");
    expect(await alle("anna", "al_selbst", "Antwort", "al_selbst")).toBe("22023");
    expect((await eins(db, "select count(*)::int n from public.team_gruppen_nachrichten where id in ('grp_003','grp_004')")).n).toBe(0);
    expect((await eins(db, "select count(*)::int n from public.team_alle_nachrichten where id in ('al_x','al_selbst')")).n).toBe(0);
  });
  it("non-membre → 42501 (sans révéler si le message cité existe) ; anon jamais", async () => {
    expect(await gruppe("eva", g, "grp_005", "Hallo", "grp_001")).toBe("42501");
    expect(await gruppe("eva", g, "grp_006", "Hallo", "gibtsnicht")).toBe("42501");
    expect(await r1("eva", "select public.team_gruppe_zitate($1) r", [g])).toBe("42501");
    expect(await alle(null, "al_anon", "x", "al_1")).toBe("42501");
    for (const f of ["team_alle_zitat_senden(text, jsonb, text)", "team_alle_zitate(timestamptz)", "team_gruppe_zitat_senden(uuid, text, text, text, boolean)", "team_gruppe_zitate(uuid)"]) {
      expect(await eins(db, `select has_function_privilege('anon', 'public.${f}', 'execute') n, has_function_privilege('authenticated', 'public.${f}', 'execute') a`), f).toEqual({ n: false, a: true });
    }
  });
  it("rejeu de la même id : la citation d'origine reste (pas de réécriture)", async () => {
    expect(await alle("anna", "al_2", "Verstanden, bin um 6 da", "al_lang")).toEqual({ id: "al_2", neu: false });
    expect((await zeile("team_alle_nachrichten", "al_2")).id).toBe("al_1");
    expect(await gruppe("anna", g, "grp_002", "Ich fahre", "grp_02b")).toBe("22023");
    expect((await zeile("team_gruppen_nachrichten", "grp_002")).id).toBe("grp_001");
  });
});

describe("④ lecture", () => {
  it("un cité retiré : la citation perd son texte (zurueckgezogen) ; un message cité ne se cite plus", async () => {
    await als(db, "tom", () => db.query("select public.team_gruppe_zurueckziehen('grp_001')"));
    expect((await r1("anna", "select public.team_gruppe_zitate($1) r", [g])).grp_002).toEqual({ id: "grp_001", name: expect.any(String), zurueckgezogen: true });
    expect(await gruppe("ben", g, "grp_007", "Und ich?", "grp_001")).toBe("22023");
  });
  it("les lectures d'avant gardent leurs clés (aucun champ zitat ajouté, aucun retiré)", async () => {
    const n = (await r1("anna", "select public.team_alle_lesen() r")).nachrichten.find((x) => x.id === "al_2");
    expect(n).not.toHaveProperty("zitat");
    expect(n).toMatchObject({ id: "al_2", mein: true, text: "Verstanden, bin um 6 da" });
    const m = (await r1("anna", "select public.team_gruppe_lesen($1) r", [g])).nachrichten.find((x) => x.id === "grp_002");
    expect(m).not.toHaveProperty("zitat");
    expect(m).toMatchObject({ id: "grp_002", mein: true, text: "Ich fahre" });
  });
});

describe("⑤ la migration ne touche aucune ligne", () => {
  it("le message d'avant (team_alle_senden) a zitat null ; la colonne est nullable", async () => {
    expect(await zeile("team_alle_nachrichten", "al_vor")).toBeNull();
    const c = await eins(db, "select is_nullable from information_schema.columns where table_name = 'team_gruppen_nachrichten' and column_name = 'zitat'");
    expect(c.is_nullable).toBe("YES");
  });
});

describe("mutants (chacun tué)", () => {
  it("M1 : une fonction qui accepterait le cité d'un autre groupe serait vue (②/③ le refusent)", async () => {
    await db.exec(`create or replace function public._m1() returns jsonb language sql as $$
      select jsonb_build_object('id', c.id) from public.team_gruppen_nachrichten c where c.id = 'grp_xxx' $$;`);
    const m = (await eins(db, "select public._m1() r")).r;
    expect(m).toEqual({ id: "grp_xxx" });                                 // sans la garde de groupe, grp_xxx serait citable…
    expect(await gruppe("anna", g, "grp_m01", "Antwort", "grp_xxx")).toBe("22023");   // …la vraie fonction refuse
  });
  it("M2 : une citation fournie par le client (nom forgé) n'entre jamais — p_zitat n'est qu'un id", async () => {
    expect(await r1("anna", "select public.team_gruppe_zitat_senden($1, 'grp_m02', 'x', $2) r", [g, JSON.stringify({ id: "grp_002", name: "Chef", text: "Gefälscht" })])).toBe("22023");
  });
  it("M3 : sans 111000 (Z_ROT=1) les fonctions manquent — ce banc est rouge", async () => {
    expect((await eins(db, "select count(*)::int n from pg_proc where proname in ('team_alle_zitat_senden','team_alle_zitate','team_gruppe_zitat_senden','team_gruppe_zitate')")).n).toBe(ROT ? 0 : 4);
  });
});
