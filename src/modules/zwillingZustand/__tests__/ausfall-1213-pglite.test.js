// ============================================================
//  Z1 · CORRECTIFS 13.12 — 20261213110000_zwilling_ausfall, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif (aucune table créée, modifiée ni vidée) ; les blocs b) et c) de 050000 restent neutralisés
//   ② Ausfall : la Schicht (hachée), la date, le profil qui doit agir — AUCUN motif, diagnostic ni type d'absence ;
//      Geschäftsführung et Einsatzleitung alertées ; seuls ceux qui mènent le plan l'émettent ; fermé, il ne se rouvre
//      que si sa date change ; clé AUS : 55000
//   ③ événements : krankmeldung / arbeitsunfall refusés ; titre libre ignoré ; un fait fermé ne se rouvre pas au
//      chargement suivant ; krankmeldung sans lnb ; ln_abgelehnt avec sakra (catalogue a20c807223)
//   ④ catalogue : une ligne de la propriétaire ne se règle que par la Geschäftsführung (Administrator : 42501)
//   ⑤ inverse : les corps d'hier, la porte de l'Ausfall fermée, rien d'effacé
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261213110000_zwilling_ausfall.sql");
const INV = lies("supabase/rollback/20261213110000_zwilling_ausfall_inverse.sql");
const ALT = lies("supabase/migrations/20261213050000_zwilling_ein_zustand.sql");
const CLE = "zwilling:ein_zustand_1213";
const sub = (k) => KONTEN[k].sub;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};
const lesen = (H, k) => H.als(k, "select public.zwilling_fakten_lesen() r");
const REF = "0123456789abcdef";
const AUSFALL = (k, tag = "2026-12-15", ref = REF, handelt = "einsatzleiter") =>
  `select public.zwilling_ausfall_melden('${ref}', '${tag}'::date, '${handelt}') r`;
/** Ce qui ne doit JAMAIS paraître dans un fait d'Ausfall. */
const GESUNDHEIT = /krank|unfall|urlaub|diagnos|grund|motiv|attest|\bau\b|verletz|arzt/i;

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif : ni table créée, modifiée ou vidée ; aucune ligne du catalogue réécrite par le fichier", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\b(create|alter|drop|truncate)\s+table\b/i);
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\bupdate\s+public\.zwilling_katalog\b(?![^;]*where id = p_id)/i);
    expect(INV.replace(/--[^\n]*/g, "")).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
  it("les blocs b) et c) du miroir (050000) restent neutralisés, et le miroir n'est pas réécrit", () => {
    expect(ALT).toMatch(/if false and to_regclass\('public\.antraege_kv_eintraege'\)/);
    expect(ALT).toMatch(/if false and to_regclass\('public\.arbeitsunfaelle'\)/);
    expect(MIG).not.toMatch(/function public\.zwilling_ereignisse_spiegeln/);
  });
});

describe("② Ausfall sans motif", () => {
  it("clé AUS : 55000, rien n'est écrit", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await H.als("einsatzleiter", AUSFALL())).toBe("55000");
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where herkunft = 'ausfall'"))[0].n).toBe(0);
  });
  it("la Schicht, la date, le profil qui agit — et rien d'autre ; GF et Einsatzleitung alertées", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const r = await H.als("einsatzleiter", AUSFALL());
    expect(r.profile).toEqual(["chefin", "einsatzleiter"]);
    const roh = (await H.q("select * from public.zwilling_fakten where id = $1", [r.id]))[0];
    expect(roh).toMatchObject({ quelle: "ereignis", herkunft: "ausfall", regel: "ausfall", objekt_art: "schicht", objekt_ref: REF,
      titel: "Schicht ohne Besetzung · 15.12.2026", schwere: "rot", geschuetzt: false, katalog_id: null });
    expect(Object.keys(roh.daten).sort()).toEqual(["handelt", "tag", "ursache", "ziel"]);
    expect(roh.daten).toMatchObject({ tag: "2026-12-15", handelt: "einsatzleiter", ziel: "plan" });
    expect(J(roh)).not.toMatch(GESUNDHEIT);
    for (const k of ["chefin", "einsatzleiter"]) {
      const f = (await lesen(H, k)).fakten.find((x) => x.id === r.id);
      expect(f, k).toBeTruthy();
      expect(J(f)).not.toMatch(GESUNDHEIT);
    }
    for (const k of ["lohn", "lnb", "qm", "unterkunft"]) expect((await lesen(H, k)).fakten.some((x) => x.id === r.id), k).toBe(false);
    // le profil qui doit agir rejoint les destinataires
    const r2 = await H.als("chefin", AUSFALL("x", "2026-12-16", "fedcba9876543210", "teamleiter"));
    expect(r2.profile).toEqual(["chefin", "einsatzleiter", "teamleiter"]);
    expect((await lesen(H, "teamleiter")).fakten.some((x) => x.id === r2.id)).toBe(true);
  });
  it("les droits : seuls ceux qui mènent le plan ; aucune référence lisible ; aucun profil inconnu", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    for (const k of ["lohn", "lnb", "verwaltung", "fuhrpark"]) expect(await H.als(k, AUSFALL()), k).toBe("42501");
    expect(await H.als("ma", AUSFALL())).toBe("42501");
    expect(await H.als("einsatzleiter", AUSFALL("x", "2026-12-15", "anna-arndt-krank"))).toBe("22023");
    expect(await H.als("einsatzleiter", AUSFALL("x", "2026-12-15", REF, "gibtsnicht"))).toBe("22023");
    expect(await H.als("einsatzleiter", "select public.zwilling_ausfall_melden($1, null, 'einsatzleiter') r", [REF])).toBe("22023");
  });
  it("fermé par un titulaire : ne se rouvre pas au chargement suivant ; se rouvre si la date change", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const r = await H.als("einsatzleiter", AUSFALL());
    expect(await H.als("einsatzleiter", "select public.zwilling_fakt_schliessen($1) r", [r.id])).toMatchObject({ offen: false });
    await H.als("einsatzleiter", AUSFALL());
    expect((await H.q("select offen from public.zwilling_fakten where id = $1", [r.id]))[0].offen).toBe(false);
    await H.als("einsatzleiter", AUSFALL("x", "2026-12-17"));
    expect((await H.q("select offen, titel from public.zwilling_fakten where id = $1", [r.id]))[0]).toEqual({ offen: true, titel: "Schicht ohne Besetzung · 17.12.2026" });
  });
});

describe("③ événements : jamais de santé, aucun titre libre, pas de réouverture", () => {
  it("krankmeldung, arbeitsunfall, ausfall : refusés par cette porte", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    for (const art of ["krankmeldung", "arbeitsunfall", "ausfall"]) {
      expect(await H.als("chefin", `select public.zwilling_ereignis_melden('${art}', 'schicht', 's-1', 'Grippe', null) r`), art).toBe("42501");
    }
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where herkunft in ('krankmeldung', 'arbeitsunfall') and quelle = 'ereignis' and melder <> '{}'"))[0].n).toBe(0);
  });
  it("le titre libre est ignoré : un titre fixe, bâti par le serveur", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const r = await H.als("lnb", "select public.zwilling_ereignis_melden('ln_abgelehnt', 'ln', 'abc123', 'Frei: Person krank geschrieben', null) r");
    expect((await H.q("select titel from public.zwilling_fakten where id = $1", [r.id]))[0].titel).toBe("LN abgelehnt — Rücklauf prüfen");
    const p = await H.als("einsatzleiter", "select public.zwilling_ereignis_melden('planaenderung', 'projekt', 'w51x', 'egal', '2026-12-14'::date) r");
    expect((await H.q("select titel from public.zwilling_fakten where id = $1", [p.id]))[0].titel).toBe("Planänderung · KW 51 — Unterkunft, Material, Fahrt und Fahrzeug prüfen");
  });
  it("audit C (2) : un fait fermé par son destinataire ne se rouvre pas quand le poste le redit", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const r = await H.als("lnb", "select public.zwilling_ereignis_melden('ln_abgelehnt', 'ln', 'def456', 'x', null) r");
    expect(await H.als("qm", "select public.zwilling_fakt_schliessen($1) r", [r.id])).toMatchObject({ offen: false });
    for (let i = 0; i < 3; i += 1) await H.als("lnb", "select public.zwilling_ereignis_melden('ln_abgelehnt', 'ln', 'def456', 'x', null) r");
    expect((await H.q("select offen from public.zwilling_fakten where id = $1", [r.id]))[0].offen).toBe(false);
  });
  it("destinataires : krankmeldung sans lnb ; ln_abgelehnt avec sakra (le catalogue le prévoit)", async () => {
    const H = helfer(W);
    expect((await H.q("select public.zwilling_ereignis_profile('krankmeldung') r"))[0].r).not.toContain("lnb");
    expect((await H.q("select public.zwilling_ereignis_profile('ln_abgelehnt') r"))[0].r).toEqual(["lnb", "qm", "projektmanager", "sakra"]);
    const kat = (await H.q("select profile from public.zwilling_katalog where id = 'a20c807223'"))[0];
    expect(kat.profile).toContain("sakra");
  });
});

describe("④ les choix de la propriétaire", () => {
  it("une ligne « inhaberin » : Administrator 42501, Geschäftsführung oui ; une ligne « Vorschlag » : les deux", async () => {
    const H = helfer(W);
    await H.schalter({ "zwilling:katalog_verteilung_1213": "an" });
    const eig = (await H.q("select id, profile from public.zwilling_katalog where herkunft = 'inhaberin' order by id limit 1"))[0];
    const vor = (await H.q("select id, profile from public.zwilling_katalog where herkunft = 'vorschlag' order by id limit 1"))[0];
    expect(await H.als("master", "select public.zwilling_katalog_setzen($1, $2, null) r", [eig.id, ["cockpit"]])).toBe("42501");
    expect((await H.q("select profile from public.zwilling_katalog where id = $1", [eig.id]))[0].profile).toEqual(eig.profile);
    expect(await H.als("master", "select public.zwilling_katalog_setzen($1, $2, null) r", [vor.id, vor.profile])).toMatchObject({ herkunft: "administrator" });
    expect(await H.als("chefin", "select public.zwilling_katalog_setzen($1, $2, 'Banc') r", [eig.id, eig.profile])).toMatchObject({ herkunft: "inhaberin" });
    expect(await H.als("lohn", "select public.zwilling_katalog_setzen($1, $2, null) r", [eig.id, eig.profile])).toBe("42501");
  });
});

describe("⑤ inverse", () => {
  it("les corps d'hier, la porte de l'Ausfall fermée, aucun fait effacé", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const vorher = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    await W.exec(INV);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(vorher);
    expect(await H.als("einsatzleiter", AUSFALL("x", "2026-12-18", "1111111111111111"))).toBe("42501");
    expect((await H.q("select public.zwilling_ereignis_profile('ln_abgelehnt') r"))[0].r).toEqual(["lnb", "qm", "projektmanager"]);
    await W.exec(MIG);   // rejouable
    expect((await H.q("select public.zwilling_ereignis_profile('ln_abgelehnt') r"))[0].r).toContain("sakra");
  });
});
