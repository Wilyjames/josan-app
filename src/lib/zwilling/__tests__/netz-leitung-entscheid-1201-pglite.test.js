// ============================================================
//  NETZ — LE BILDSCHIRM DE LA LEITUNG : décider les propositions du moteur (lot « netz-leitung-entscheid », M9, 01.12 ;
//  migration 20261201004200, clé serveur netz:leitung_entscheid_1201, AUS).
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). ROUGE sans 004200, VERT avec.
//   (1) clé AUS : netz_leitung_lesen / netz_leitung_entscheiden répondent 55000 pour tout compte, AVANT toute lecture (la
//       garde de rôle et les tables du moteur, retirées le temps d'un appel, ne sont pas atteintes) ; rien n'est écrit ;
//   (2) clé AN, la Leitung (son JWT) : propositions vorgeschlagen / wartet, étapes ouvertes à fermeture refusée (fakt_weg_am,
//       qui), compteurs vorgeschlagen / wuerde_laeuten / glocken ; AUCUNE forme d'uuid dans la réponse (personnes = « ich » /
//       rôle) ; hors Leitung 42501 ; anon sans droit ;
//   (3) décisions : une porte = un geste, par le jeton ; nein → abgelehnt, journal = la Leitung ; ja → 55000 en mode test
//       (rien ne change) ; nicht_mehr_verfolgen → étape fermée nicht_verfolgt ; un jeton d'une autre personne ne vaut rien ;
//       réponses sans uuid ;
//   (4) objets : definer + search_path, droits ; netz_motor_entscheiden non redéfinie ; 28 fonctions netz_motor_% ;
//   (5) inverse : 55000 sous une clé netz:* ; puis les fonctions neuves tombent, le journal reste.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";   // (le rouge se prouve en sortant 004200 de l'arbre)
};
const I42 = lies("rollback", "20261201004200_netz_leitung_entscheid_inverse.sql");
const M16 = lies("migrations", "20261201001600_netz_motor_lauf_reserven_3.sql");
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};

const CHEFIN = KONTEN.chefin.sub;
const VW = KONTEN.teamleiter.sub;
const KENNUNG = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";   // inventée : la forme d'un uuid de personne
const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i;
const CLE = "netz:leitung_entscheid_1201";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p, vorher = null) {
  await db.exec("begin");
  try {
    if (vorher) await db.exec(vorher);
    if (k === "anon") await db.exec("set local role anon");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0].r;
    await db.exec(vorher ? "rollback" : "commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const netzAus = () => q("update public.app_config set value = (select coalesce(jsonb_object_agg(k.key, case when k.key like 'netz:%' then to_jsonb('aus'::text) else k.value end), '{}'::jsonb) from jsonb_each(value) k) where key = 'read_from'");
const J = (x) => JSON.stringify(x);
const ex = async (sql) => { try { await db.exec(sql); return null; } catch (e) { return e; } };
const journal = async () => J(await q(`select (select jsonb_agg(a order by a.id) from public.netz_motor_aktionen a) a,
  (select jsonb_agg(v order by v.id) from public.netz_motor_vorgaenge v) v`));
const ID = { v1: "a1a1a1a1-0000-4000-8000-000000000001", schliessen: "b2b2b2b2-0000-4000-8000-000000000002",
  erinnern: "c3c3c3c3-0000-4000-8000-000000000003", starten: "d4d4d4d4-0000-4000-8000-000000000004" };

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an" });
  await q(`insert into public.netz_motor_vorgaenge (id, ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, eroeffnet_am)
    values ($1, 'arbeitsunfall', 1, $2, $3, 'dossier', 'einsatzleitung', $4, 'haupt', '2026-11-25', '2026-11-20T08:00:00Z')`,
  [ID.v1, `unfall:${KENNUNG}`, `fakt:${KENNUNG}`, VW]);
  await q(`insert into public.netz_motor_aktionen (id, schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, signal, grund, stufe, zustand, erledigt_am, erledigt_von, fakt_weg_am, erstellt_am)
    values ($1, 'schliessen:vorgang:banc', 'schliessen', $2, 'arbeitsunfall', 1, $3, $4, 'signal_weg', 1, 'abgelehnt', '2026-11-26T09:00:00Z', $5, '2026-11-27T09:00:00Z', '2026-11-26T08:00:00Z')`,
  [ID.schliessen, ID.v1, `unfall:${KENNUNG}`, `fakt:${KENNUNG}`, CHEFIN]);
  await q(`insert into public.netz_motor_aktionen (id, schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, zustand, empfaenger, erstellt_am)
    values ($1, 'erinnern:banc', 'erinnern', $2, 'arbeitsunfall', 1, $3, 1, 1, 'vorgeschlagen', array[$4::uuid], '2026-11-28T08:00:00Z')`,
  [ID.erinnern, ID.v1, `unfall:${KENNUNG}`, VW]);
  await q(`insert into public.netz_motor_aktionen (id, schluessel, aktion, vorschlag_id, ablauf_id, anlass, stufe, zustand, erstellt_am)
    values ($1, 'starten:banc', 'starten', $2, 'arbeitsunfall', $3, 1, 'vorgeschlagen', '2026-11-29T08:00:00Z')`,
  [ID.starten, KENNUNG, `unfall:${KENNUNG}`]);
  await q(`update public.netz_motor_uhr set letzter_lauf = '2026-11-30T10:00:00Z', letzter_modus = 'test',
    letzte_zaehler = '{"beobachtet": 4, "vorgeschlagen": 2, "wuerde_laeuten": 3, "glocken": 0}' where id = 1`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · netz-leitung-entscheid — (1) clé serveur AUS", () => {
  it("(1) 55000 pour tout compte, avant toute lecture (garde et tables du moteur retirées le temps de l'appel) ; rien écrit", async () => {
    const vor = await journal();
    const weg = `alter function public.netz_motor_leitung() rename to netz_motor_leitung_weg;
      alter table public.netz_motor_aktionen rename to netz_motor_aktionen_weg;
      alter table public.netz_motor_vorgaenge rename to netz_motor_vorgaenge_weg;`;
    for (const k of ["chefin", "teamleiter", "ma"]) {
      expect(await als(k, "select public.netz_leitung_lesen() r", [], weg), k).toMatch(/^55000 Der Leitungs-Bildschirm des Netzes ist ausgeschaltet/);
      expect(await als(k, "select public.netz_leitung_entscheiden('pt_000000000000', 'nein') r", [], weg), k).toMatch(/^55000 /);
      expect(await als(k, "select public.netz_leitung_lesen() r"), k).toMatch(/^55000 /);
    }
    await schalter({ [CLE]: "aus" });
    expect(await als("chefin", "select public.netz_leitung_lesen() r")).toMatch(/^55000 /);
    expect(await journal()).toBe(vor);
  });
});

describe("NETZ · netz-leitung-entscheid — (2) lecture de la Leitung, pseudonymisée", () => {
  let r;
  beforeAll(async () => { await schalter({ [CLE]: "an" }); r = await als("chefin", "select public.netz_leitung_lesen() r"); });

  it("(2a) propositions, étapes à fermeture refusée, compteurs", () => {
    expect(r).toMatchObject({ testmodus: true, zaehler: { vorgeschlagen: 2, wuerde_laeuten: 3, glocken: 0 }, vorgaenge_offen: 1, letzter_modus: "test" });
    expect(r.offen.map((x) => x.aktion)).toEqual(["starten", "erinnern"]);
    expect(r.offen[1]).toMatchObject({ zustand: "vorgeschlagen", palier: 1, empfaenger: 1, ablauf_id: "arbeitsunfall", nr: 1 });
    expect(r.offen[1].ref).toMatch(/^pt_[0-9a-f]{12}$/);
    expect(r.offen[1].anlass).toMatch(/^unfall:pt_[0-9a-f]{12}$/);
    expect(r.schritte).toHaveLength(1);
    const s = r.schritte[0];
    expect(s).toMatchObject({ ablauf_id: "arbeitsunfall", nr: 1, traeger: "teamleiter", traeger_art: "haupt", funktion_id: "einsatzleitung", frist: "2026-11-25" });
    expect(s.signal).toMatch(/^fakt:pt_[0-9a-f]{12}$/);
    expect(s.abgelehnt).toHaveLength(1);
    expect(s.abgelehnt[0]).toMatchObject({ zustand: "abgelehnt", grund: "signal_weg", von: "ich" });
    expect(s.abgelehnt[0].fakt_weg_am).toBeTruthy();
    expect(s.aktion_ref).toBe(s.abgelehnt[0].ref);
    expect(r.offen[1].schritt).toBe(s.ref);
    expect(r.entschieden.map((x) => [x.aktion, x.von])).toEqual([["schliessen", "ich"]]);
  });

  it("(2b) aucune forme d'uuid dans la réponse (ni personne, ni geste, ni étape, ni anlass/signal)", async () => {
    expect(J(r)).not.toMatch(UUID);
    expect(J(r)).not.toContain(KENNUNG.replace(/-/g, ""));
    // une autre personne de la Leitung : le rôle, jamais un uuid ; ses jetons diffèrent (sel par personne)
    const m = await als("master", "select public.netz_leitung_lesen() r");
    expect(J(m)).not.toMatch(UUID);
    expect(m.schritte[0].abgelehnt[0].von).toBe("chefin");
    expect(m.offen[0].ref).not.toBe(r.offen[0].ref);
    // deux lectures de la même personne : mêmes jetons (la décision les reconnaît)
    expect((await als("chefin", "select public.netz_leitung_lesen() r")).offen.map((x) => x.ref)).toEqual(r.offen.map((x) => x.ref));
  });

  it("(2c) hors Leitung : 42501 ; anon : sans droit ; moteur AUS : 42501", async () => {
    for (const k of ["teamleiter", "einsatzleiter", "ma", "inaktiv", "ohne"]) expect(await als(k, "select public.netz_leitung_lesen() r"), k).toMatch(/^42501 /);
    expect(await als("anon", "select public.netz_leitung_lesen() r")).toMatch(/^42501 permission denied/);
    expect(await als("anon", "select public.netz_leitung_entscheiden('pt_000000000000', 'nein') r")).toMatch(/^42501 permission denied/);
    await schalter({ "netz:motor_1201": "aus" });
    expect(await als("chefin", "select public.netz_leitung_lesen() r")).toMatch(/^42501 /);
    await schalter({ "netz:motor_1201": "an" });
  });
});

describe("NETZ · netz-leitung-entscheid — (3) décisions, une porte = un geste, par le jeton", () => {
  it("(3) nein / ja (mode test) / nicht_mehr_verfolgen ; jeton d'autrui ; réponses sans uuid ; journal = la Leitung", async () => {
    const r = await als("chefin", "select public.netz_leitung_lesen() r");
    const [start, erinnern] = r.offen;
    const fremd = (await als("master", "select public.netz_leitung_lesen() r")).offen[0].ref;
    expect(await als("chefin", "select public.netz_leitung_entscheiden($1, 'nein') r", [fremd])).toMatch(/^22023 Aktion unbekannt/);
    expect(await als("chefin", "select public.netz_leitung_entscheiden('abc', 'nein') r")).toMatch(/^22023 Bezug/);
    expect(await als("chefin", "select public.netz_leitung_entscheiden($1, 'alle') r", [start.ref])).toMatch(/^22023 Entscheidung/);
    expect(await als("teamleiter", "select public.netz_leitung_entscheiden($1, 'nein') r", [start.ref])).toMatch(/^42501 /);
    // ja : mode test (netz:echtbetrieb_freigabe AUS) → 55000, rien ne change
    const vor = await journal();
    expect(await als("chefin", "select public.netz_leitung_entscheiden($1, 'ja') r", [erinnern.ref])).toMatch(/^55000 Testmodus/);
    expect(await journal()).toBe(vor);
    // nein
    const n = await als("chefin", "select public.netz_leitung_entscheiden($1, 'nein') r", [start.ref]);
    expect(n).toEqual({ ref: start.ref, zustand: "abgelehnt" });
    expect(await eins("select zustand, erledigt_von from public.netz_motor_aktionen where id = $1", [ID.starten])).toEqual({ zustand: "abgelehnt", erledigt_von: CHEFIN });
    // nicht_mehr_verfolgen sur l'étape (par le jeton de la fermeture refusée)
    const s = r.schritte[0];
    const h = await als("chefin", "select public.netz_leitung_entscheiden($1, 'nicht_mehr_verfolgen') r", [s.aktion_ref]);
    expect(h).toMatchObject({ ref: s.aktion_ref, vorgang: "geschlossen", grund: "nicht_verfolgt" });
    expect(J(n) + J(h)).not.toMatch(UUID);
    expect(await eins("select stand, grund, geschlossen_von from public.netz_motor_vorgaenge where id = $1", [ID.v1])).toEqual({ stand: "geschlossen", grund: "nicht_verfolgt", geschlossen_von: CHEFIN });
    expect((await eins("select zustand from public.netz_motor_aktionen where id = $1", [ID.erinnern])).zustand).toBe("hinfaellig");
    const nach = await als("chefin", "select public.netz_leitung_lesen() r");
    expect(nach.offen).toEqual([]);
    expect(nach.schritte).toEqual([]);
    expect(nach.entschieden.every((x) => x.von === "ich")).toBe(true);
    expect(nach.entschieden.map((x) => x.aktion).sort()).toEqual(["erinnern", "schliessen", "schliessen", "starten"]);
    expect(J(nach)).not.toMatch(UUID);
  });
});

describe("NETZ · netz-leitung-entscheid — (4) objets, (5) inverse", () => {
  it("(4) definer + search_path ; portes authenticated, aides service_role ; netz_motor_entscheiden telle que 001600 ; 28 netz_motor_%", async () => {
    const f = await q(`select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('service_role', p.oid, 'execute') svc
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'netz\\_leitung\\_%' order by 1`);
    expect(f.map((x) => [x.s, x.d, x.c, x.anon, x.auth, x.svc])).toEqual([
      ["netz_leitung_entscheid_an()", true, ['search_path=""'], false, false, true],
      ["netz_leitung_entscheiden(text,text)", true, ['search_path=""'], false, true, true],
      ["netz_leitung_lesen()", true, ['search_path=""'], false, true, true],
      ["netz_leitung_person(text,uuid)", true, ['search_path=""'], false, false, true],
      ["netz_leitung_wer()", true, ['search_path=""'], false, false, true]]);
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_entscheiden(uuid,text)'::regprocedure")).s).toBe(korpus(M16, "netz_motor_entscheiden"));
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_motor\\_%'")).n).toBe(28);
  });

  it("(5) inverse : 55000 sous une clé netz:* (dont la clé client) ; puis les fonctions neuves tombent, le journal reste", async () => {
    expect(I42).not.toBe("");
    await netzAus();
    await schalter({ "netz:leitung_bildschirm_1201": "an" });
    expect((await ex(I42))?.code).toBe("55000");
    await netzAus();
    const vor = await journal();
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_leitung\\_%'")).n).toBe(5);
    expect(await ex(I42)).toBeNull();
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_leitung\\_%'")).n).toBe(0);
    expect(await journal()).toBe(vor);
    expect((await eins("select to_regprocedure('public.netz_motor_entscheiden(uuid,text)') p")).p).not.toBeNull();
  });
});
