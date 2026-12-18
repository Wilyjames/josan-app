// ============================================================
//  V2 · BÜRO — 20261218510000_v2_buero_offen.sql dans le monde PGlite (toutes les migrations) :
//   ① clé concept:v2_zwilling_echt_1218 AUS → 55000, rien lu ;
//   ② AN, bureau : profils (sans « lohn ») avec comptes et noms, Vertretung du profil ; faits ouverts avec le LIBELLÉ DU
//      CATALOGUE (jamais le titre libre ni les données du fait : ni nom, ni motif, ni montant), échéance, profils
//      de la ligne, inhaber ; les faits fermés et ceux qui touchent la paie (ligne ou inhaber « lohn ») ne sortent pas ;
//   ③ lecture seule : aucune ligne écrite (fakten, klingel) ; fonction STABLE ;
//   ④ droits : Mitarbeiter 42501, anon sans droit d'exécution ;
//   ⑤ inverse : les deux fonctions disparaissent, rien d'autre ; rejouer la migration les remet.
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../../__tests__/m2-s-droits/_welt.js";

const MIG = "supabase/migrations/20261218510000_v2_buero_offen.sql";
const INV = "supabase/rollback/20261218510000_v2_buero_offen_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
const SCHLUESSEL = "concept:v2_zwilling_echt_1218";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)", [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const lesen = (wer = "chefin") => als(wer, "select public.zwilling_buero_offen_lesen() r", []);
const zaehlen = async () => J(await q("select (select count(*)::int from public.zwilling_fakten) f, (select count(*)::int from public.zwilling_fakt_klingel) k"));

let KAT_EL, KAT_LOHN;
beforeAll(async () => {
  db = await weltAufbauen();
  await schalter("zwilling:katalog_verteilung_1213", "an");
  KAT_EL = (await q("select id from public.zwilling_katalog where 'einsatzleiter' = any (profile) and not ('lohn' = any (profile)) order by id limit 1"))[0].id;
  KAT_LOHN = (await q("select id from public.zwilling_katalog where 'lohn' = any (profile) order by id limit 1"))[0].id;
  const f = (id, kat, titel, frist, offen = true, inhaber = "{}") => q(`insert into public.zwilling_fakten (id, quelle, herkunft, katalog_id, titel, frist, offen, inhaber)
    values ($1, 'netz', 'banc', $2, $3, $4, $5, $6::text[])`, [id, kat, titel, frist, offen, inhaber]);
  await f("banc:eins", KAT_EL, "Ersatz für Schicht einplanen", "2026-12-21");
  await f("banc:zwei", KAT_EL, "Fahrzeug prüfen", null);
  await f("banc:zu", KAT_EL, "Erledigt", "2026-12-20", false);
  await f("banc:lohn", KAT_LOHN, "Lohnlauf prüfen", "2026-12-22");
  await f("banc:inhaber-lohn", null, "Zuschlag klären", "2026-12-22", true, "{lohn}");
  await f("banc:privat", KAT_EL, "Anna Arndt krank gemeldet, Attest bis Freitag, 420 € Vorschuss", "2026-12-23");
  await f("banc:ohne-katalog", null, "Testperson Müller: Grund privat", "2026-12-24", true, "{einsatzleiter}");
  await q("update public.zwilling_fakten set daten = jsonb_build_object('betrag', 420, 'grund', 'krank') where id = 'banc:privat'");
  await q("insert into public.zwilling_vertretung (profil, vertretung) values ('einsatzleiter', 'chefin'), ('verwaltung', 'lohn') on conflict (profil) do update set vertretung = excluded.vertretung");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261218510000 · zwilling_buero_offen_lesen", () => {
  it("① clé AUS : 55000, rien lu", async () => {
    expect(await lesen()).toBe("55000");
  });

  it("② clé AN, bureau : profils sans lohn, noms, Vertretung ; faits ouverts sans paie, par échéance", async () => {
    await schalter(SCHLUESSEL, "an");
    const r = await lesen();
    const profile = r.profile.map((p) => p.profil);
    expect(profile).not.toContain("lohn");
    expect(profile).toContain("einsatzleiter");
    const el = r.profile.find((p) => p.profil === "einsatzleiter");
    expect(el.vertretung).toBe("chefin");
    expect(r.profile.find((p) => p.profil === "verwaltung").vertretung).toBe(null);   // une Vertretung vers « lohn » n'est pas rendue
    expect(el.konten.length).toBeGreaterThan(0);
    expect(el.konten.every((k) => typeof k.id === "string" && typeof k.name === "string")).toBe(true);
    expect(r.offen.map((x) => x.id)).toEqual(["banc:eins", "banc:privat", "banc:ohne-katalog", "banc:zwei"]);
    const eintrag = (await q("select eintrag from public.zwilling_katalog where id = $1", [KAT_EL]))[0].eintrag;
    expect(r.offen[0]).toMatchObject({ titel: eintrag, frist: "2026-12-21" });          // le libellé du CATALOGUE, pas le titre libre
    expect(r.offen.find((x) => x.id === "banc:ohne-katalog").titel).toBe("Offener Punkt ohne Katalogzeile");
    // ni montant, ni motif, ni nom, ni texte libre du fait, ni ses données
    const roh = J(r.offen.map((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== "id"))));   // l'id est celui du banc ; le reste ne porte rien du fait
    expect(roh).not.toMatch(/Anna|Arndt|krank|Attest|420|Vorschuss|Müller|Grund privat|Ersatz für Schicht|Fahrzeug prüfen|"betrag"|"grund"|"daten"/);
    expect(Object.keys(r.offen[0]).sort()).toEqual(["domaene", "frist", "id", "inhaber", "profile", "schwere", "titel"]);
    expect(r.offen[0].profile).toContain("einsatzleiter");
    expect(J(r)).not.toMatch(/Lohnlauf|Zuschlag/);
    expect((await lesen("teamleiter")).offen.length).toBe(4);   // tout profil du bureau voit la même liste
  });

  it("③ lecture seule : aucune ligne écrite ; STABLE", async () => {
    const vorher = await zaehlen();
    await lesen(); await lesen("einsatzleiter");
    expect(await zaehlen()).toBe(vorher);
    expect((await q("select provolatile v from pg_proc where proname = 'zwilling_buero_offen_lesen'"))[0].v).toBe("s");
    expect(/\b(insert|update|delete)\b/i.test(lies(MIG).replace(/--.*$/gm, ""))).toBe(false);
  });

  it("④ droits : Mitarbeiter 42501 ; anon sans exécution ; aucune paie ni absence lue", async () => {
    expect(await lesen("ma")).toBe("42501");
    expect((await q("select has_function_privilege('anon', 'public.zwilling_buero_offen_lesen()', 'execute') r"))[0].r).toBe(false);
    expect((await q("select has_function_privilege('authenticated', 'public.v2_zwilling_echt_an()', 'execute') r"))[0].r).toBe(false);
    const sql = lies(MIG).replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/abwesen|lohn_|lohnabrechnung|stundensatz/i);
  });

  it("⑤ inverse : les deux fonctions partent, rien d'autre ; rejouer remet", async () => {
    const vorher = await zaehlen();
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname in ('zwilling_buero_offen_lesen', 'v2_zwilling_echt_an')"))[0].n).toBe(0);
    expect(await zaehlen()).toBe(vorher);
    expect((await q("select count(*)::int n from pg_proc where proname = 'zwilling_fakten_lesen'"))[0].n).toBe(1);
    await db.exec(lies(MIG));
    expect((await lesen()).offen.length).toBe(4);
  });
});
