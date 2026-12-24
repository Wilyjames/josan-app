// ============================================================
//  M10 (04.12) — 20261204100010 : EIN GESCHÜTZTER SCHRITT WIRD NICHT VERSCHOBEN, WELCHE KLASSE AUCH IMMER (revue M3 de
//  20261203100000 : F1, F3 ; clé zwilling:rejeu_reglage_1203). DONNÉES INVENTÉES, aucune personne : le volume du réseau
//  (_netz-volumen.js : 48 Abläufe, 4 semaines) + quelques Abläufe nommés pour le banc.
//   ① clé AUS : 55000 EN PREMIER (même avec un nr énorme, même pour un compte sans droit), rien n'écrit
//   ② F1 (clés du réseau AUS) : « Rechnung bezahlen », « Mahnung … Zahlung », Lohn, Geld, schutz_extra (Ablauf neutre ET
//      Ablauf Lohn : « extra » rendu AVANT la paie par le moteur), VERS une fonction de paie / d'un client → 22023, rien écrit ;
//      PREUVE du défaut : le juge d'hier (l'inverse, dans une transaction annulée) rend null pour ces pas ;
//      pas libre (null) → écrit ; zurueck sur un pas devenu Kunde → 22023, rien écrit ; redevenu libre → écrit
//   ③ F1 sous la décision « alle Abläufe » (netz:echt_alles AN, netz:schutz_erweitert AN) : extra d'un pas classé frei → 22023 ;
//      Lohn classé frei → 22023 ; non classé → 22023 ; « frei » explicite → écrit, et son retour aussi
//   ④ F3 : nr 0, 9, −1, 1.5, 99999999999 → 22023 (jamais 22003), rien écrit
//   ⑤ corps : prosrc = corps de 20261203100000 + les seules lignes « -- F1 » / « -- F3 » ; mêmes droits ; inverse = corps de
//      100000 À L'OCTET (et la migration rejouée reprend son corps) ; inverse refusé sous la clé ; 0 DELETE
//   ⑥ temps : netz_reglage_anwenden (Träger, deux jugements) et zurueck < 1 s au volume
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "../../../lib/zwilling/__tests__/_netz-volumen.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:rejeu_reglage_1203";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG_HIER = lies("supabase/migrations/20261203100000_netz_reglage.sql");
const MIG = lies("supabase/migrations/20261204100010_netz_reglage_schutz_2.sql");
const INV = lies("supabase/rollback/20261204100010_netz_reglage_schutz_2_inverse.sql");
const FN = { schutz: "public.netz_reglage_schutz(text,integer)", anwenden: "public.netz_reglage_anwenden(jsonb,text,integer,jsonb)",
  zurueck: "public.netz_reglage_zurueck(integer,text)" };
const NAMEN = { schutz: "netz_reglage_schutz", anwenden: "netz_reglage_anwenden", zurueck: "netz_reglage_zurueck" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const ERG = (art) => ({ von: "2026-11-06", stichtag: "2026-12-04", art, gesten_geaendert: 2, verspaetung_alt: 3, verspaetung_neu: 1 });
const anwenden = (k, entwurf, version) =>
  als(k, "select public.netz_reglage_anwenden($1::jsonb, 'Schutz prüfen', $2, $3::jsonb) r", [J(entwurf), version, J(ERG(entwurf.art))]);
const modell = (id) => eins("select version, name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
const stand = async () => eins(`select (select count(*) from public.netz_reglage_versionen)::int v,
  (select md5(coalesce(string_agg(id || version || name || schritte::text, '|' order by id), '')) from public.tagesbericht_ablaeufe) a,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) s`);
const schutz = async (a, nr) => (await eins("select public.netz_reglage_schutz($1, $2) s", [a, nr])).s;
const motor = async (a, nr) => (await eins("select public.netz_motor_schutz($1, $2, null) s", [a, nr])).s;
const extraSetzen = (liste) => q("update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', $1::jsonb) where id = 1", [J(liste)]);
/** Un Träger : refusé 22023 (Schutz), et RIEN n'écrit (modèle, versions, niveaux). */
const traegerAbgelehnt = async (id, nr, wert, muster = /^22023 Schutz \(/) => {
  const vor = await stand();
  const m = await modell(id);
  const r = await anwenden("chefin", { art: "traeger", ablauf_id: id, nr, wert }, m.version);
  expect(r, `${id}#${nr} → ${wert}`).toMatch(muster);
  expect(await stand(), `${id}#${nr} → ${wert} : rien écrit`).toEqual(vor);
  return r;
};
/** Le corps (prosrc) tel que le fichier le pose : entre « as $$\n » et « $$; » du bloc de la fonction. */
const korpusAusDatei = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("\n$$;", a) + 1);
};
const prosrc = async (k) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [FN[k]])).s;
const meta = async (k) => eins("select prosecdef, proconfig, provolatile, coalesce(proacl::text, '') acl from pg_proc where oid = $1::regprocedure", [FN[k]]);
const ohneMarken = (s) => s.split("\n").filter((z) => !z.includes("-- F1") && !z.includes("-- F3")).join("\n");
const zeit = async (k, sql, p) => { const t = performance.now(); const r = await als(k, sql, p); return { r, ms: performance.now() - t }; };
const fp = (s) => `md5('${s.replace(/'/g, "''")}')`;

beforeAll(async () => {
  // M14 (04.12) : le monde SANS 20261204100020 / 100030 (F1-bis / F1-ter redéfinissent netz_reglage_schutz) — ce banc juge 100010 telle quelle ;
  // 100020 a son banc : netz-reglage-schutz-3-1204-pglite.test.js
  // P1 (24.12) : + 20261222110000, qui repose netz_reglage_schutz au corps de 100040, et 20261223661000, qui greffe sa garde dans anwenden et zurueck — ce banc juge son lot seul
  db = await weltAufbauen({ ohne: ["20261222110000_perf_netz_wort_memo_1221.sql", "20261223661000_planspiel_rechte_1223.sql", "20261216400100_jumeau_nr_grenze.sql", "20261204100020_netz_reglage_schutz_3.sql", "20261204100030_netz_reglage_schutz_4.sql", "20261204100040_netz_reglage_schutz_5.sql"] });   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  await netzVolumen(db, { ablaeufe: 48, tage: 28, dossiers: 300, erledigt: 900, notifications: 2000 });
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('lohn_buchhaltung', 'Lohnbuchhaltung', 90),
    ('rechnungswesen', 'Rechnungswesen', 91) on conflict do nothing`);
  const ablauf = (id, name, titel) => q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing`,
    [id, name, J(titel.map((t, i) => ({ nr: i + 1, funktion_id: `f_0${i + 1}`, titel: t, frist_werktage: 2 })))]);
  await ablauf("eingang_post", "Eingang Post", ["Rechnung bezahlen", "Mahnung senden, Zahlung prüfen", "Ablage"]);
  await ablauf("zahlung_frei", "Zahlung freigeben", ["Prüfen", "Überweisung"]);
  await ablauf("ablauf_xtra", "Ablauf X", ["Schritt 1", "Schritt 2"]);
  await ablauf("ablauf_frei", "Ablauf F", ["Schritt 1", "Schritt 2"]);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① clé AUS : 55000 EN PREMIER, rien n'écrit", () => {
  it("anwenden (Kunde, nr énorme, Lohn), zurueck, versionen — Leitung comme Mitarbeiter : 55000 ; rien n'écrit", async () => {
    await ohne(CLE);
    const vor = await stand();
    const m = await modell("eingang_post");
    for (const k of ["chefin", "ma", "ohne"]) {
      for (const e of [{ art: "traeger", ablauf_id: "eingang_post", nr: 1, wert: "f_04" }, { art: "traeger", ablauf_id: "eingang_post", nr: 99999999999, wert: "f_04" },
        { art: "frist", ablauf_id: "eingang_post", nr: 0, wert: 3 }, { art: "traeger", ablauf_id: "lohn_monat", nr: 1, wert: "f_04" }]) {
        expect(await anwenden(k, e, m.version), `${k} ${J(e)}`).toMatch(/^55000 /);
      }
      expect(await als(k, "select public.netz_reglage_zurueck(1, 'zurück bitte') r"), k).toMatch(/^55000 /);
      expect(await als(k, "select public.netz_reglage_versionen() r"), k).toMatch(/^55000 /);
    }
    expect(await stand()).toEqual(vor);
  });
});

describe("② F1 — clés du réseau AUS (le catalogue d'hier du moteur)", () => {
  it("la classe du moteur n'est plus perdue : Kunde, Lohn, Geld, extra (neutre et Lohn) → refusé ; le juge d'hier rendait null", async () => {
    await schalter({ [CLE]: "an" });
    await extraSetzen(["ablauf_xtra", "lohn_monat"]);
    // ce que le moteur rend (l'analyse de M3) : une AUTRE classe avant paie / geld
    expect(await motor("eingang_post", 1)).toBe("kunde");   // « Rechnung bezahlen » : kunde avant geld
    expect(await motor("eingang_post", 2)).toBe("kunde");   // « Mahnung … Zahlung »
    expect(await motor("ablauf_xtra", 1)).toBe("extra");
    expect(await motor("lohn_monat", 1)).toBe("extra");     // « extra » AVANT le test de paie (netz:echt_alles AUS)
    // le juge d'hier (inverse joué dans une transaction annulée) : null → le Träger se déplaçait
    await db.exec("begin");
    try {
      await ohne(CLE);
      await db.exec(INV);
      for (const [a, nr] of [["eingang_post", 1], ["eingang_post", 2], ["ablauf_xtra", 1], ["lohn_monat", 1]]) expect(await schutz(a, nr), `hier ${a}#${nr}`).toBeNull();
    } finally { await db.exec("rollback"); }
    // le juge de 100010
    expect(await schutz("eingang_post", 1)).toBe("kunde");
    expect(await schutz("eingang_post", 2)).toBe("kunde");
    expect(await schutz("ablauf_xtra", 1)).toBe("extra");
    expect(await schutz("lohn_monat", 1)).toBe("paie");
    expect(await schutz("zahlung_frei", 2)).toBe("geld");
    expect(await schutz("eingang_post", 3)).toBeNull();
    for (const [a, nr] of [["eingang_post", 1], ["eingang_post", 2], ["ablauf_xtra", 1], ["ablauf_xtra", 2], ["lohn_monat", 1], ["lohn_monat", 2], ["zahlung_frei", 1], ["zahlung_frei", 2]]) {
      await traegerAbgelehnt(a, nr, "f_09");
    }
    await traegerAbgelehnt("lohn_monat", 1, "f_09", /^22023 Schutz \(paie\)/);
    await traegerAbgelehnt("zahlung_frei", 2, "f_09", /^22023 Schutz \(geld\)/);
    await traegerAbgelehnt("eingang_post", 1, "f_09", /^22023 Schutz \(kunde\)/);
    await traegerAbgelehnt("ablauf_xtra", 1, "f_09", /^22023 Schutz \(extra\)/);
    await extraSetzen([]);
  });
  it("les mots, directement : un pas que le moteur d'hier laisse libre (« Skonto », « Prämie ») → refusé", async () => {
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('ablauf_wort', 'Ablauf W', 1, $1::jsonb) on conflict do nothing`,
      [J([{ nr: 1, funktion_id: "f_01", titel: "Skonto ziehen", frist_werktage: 2 }, { nr: 2, funktion_id: "f_02", titel: "Prämie melden", frist_werktage: 2 }])]);
    expect(await motor("ablauf_wort", 1)).toBeNull();
    expect(await motor("ablauf_wort", 2)).toBeNull();
    expect(await schutz("ablauf_wort", 1)).toBe("geld");
    expect(await schutz("ablauf_wort", 2)).toBe("paie");
    await traegerAbgelehnt("ablauf_wort", 1, "f_09", /^22023 Schutz \(geld\)/);
    await traegerAbgelehnt("ablauf_wort", 2, "f_09", /^22023 Schutz \(paie\)/);
  });
  it("VERS une fonction de paie ou d'un client : écrit, rejugé, annulé (22023) ; pas libre → fonction libre : écrit", async () => {
    await traegerAbgelehnt("eingang_post", 3, "lohn_buchhaltung", /^22023 Schutz \(paie\)/);
    await traegerAbgelehnt("eingang_post", 3, "rechnungswesen", /^22023 Schutz \(kunde\)/);
    const vor = await stand();
    const m = await modell("eingang_post");
    const r = await anwenden("chefin", { art: "traeger", ablauf_id: "eingang_post", nr: 3, wert: "f_04" }, m.version);
    expect(r).toMatchObject({ ablauf_id: "eingang_post", ablauf_version: m.version + 1 });
    expect((await modell("eingang_post")).schritte[2].funktion_id).toBe("f_04");
    expect((await stand()).v).toBe(vor.v + 1);
  });
  it("zurueck sur un pas devenu Kunde → 22023, rien n'écrit ; redevenu libre → écrit", async () => {
    const v = (await eins("select max(version) v from public.netz_reglage_versionen where ablauf_id = 'eingang_post' and nr = 3")).v;
    const m = await modell("eingang_post");
    const titel = (t) => q("update public.tagesbericht_ablaeufe set schritte = (select jsonb_agg(case when (s ->> 'nr') = '3' then jsonb_set(s, '{titel}', to_jsonb($2::text)) else s end order by o) from jsonb_array_elements(schritte) with ordinality e(s, o)) where id = $1", ["eingang_post", t]);
    for (const t of ["Rechnung prüfen", "Mahnung, Zahlung"]) {
      await titel(t);
      expect(await schutz("eingang_post", 3), t).toBe("kunde");
      const vor = await stand();
      expect(await als("chefin", "select public.netz_reglage_zurueck($1, 'zurück bitte') r", [v]), t).toMatch(/^22023 Schutz \(kunde\)/);
      expect(await stand(), t).toEqual(vor);
    }
    await titel("Ablage");
    const z = await als("chefin", "select public.netz_reglage_zurueck($1, 'zurück bitte') r", [v]);
    expect(z).toMatchObject({ version: v + 1, ablauf_id: "eingang_post" });
    expect(z.ablauf_version).toBeGreaterThan(m.version);
    expect((await modell("eingang_post")).schritte[2].funktion_id).toBe("f_03");
  });
  it("la Frist d'un pas protégé reste réglable (gardé d'hier : elle ne déplace rien, ne monte aucun niveau)", async () => {
    for (const [a, nr] of [["eingang_post", 1], ["lohn_monat", 1]]) {
      const m = await modell(a);
      const r = await anwenden("chefin", { art: "frist", ablauf_id: a, nr, wert: (m.schritte[nr - 1].frist_werktage + 1) % 30 }, m.version);
      expect(r, a).toMatchObject({ ablauf_id: a, ablauf_version: m.version + 1 });
    }
  });
});

describe("③ F1 — sous la décision « alle Abläufe » (netz:echt_alles AN, netz:schutz_erweitert AN)", () => {
  it("extra d'un pas classé frei → 22023 (hier : null) ; Lohn classé frei → 22023 ; non classé → 22023 ; frei explicite → écrit, retour écrit", async () => {
    await schalter({ [CLE]: "an", "netz:schutz_erweitert_1202": "an", "netz:echt_alles_1202": "an" });
    await q("update public.netz_echt_alles set version = 1, angewendet_am = now() where id = 1");
    await extraSetzen(["ablauf_xtra"]);
    for (const id of ["ablauf_xtra", "ablauf_frei", "lohn_monat"]) {
      const m = await modell(id);
      await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('ablauf', $1, 'frei', 'Banc 1204', ${fp(m.name)})
        on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [id]);
      for (const s of m.schritte) {
        await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('schritt', $1, 'frei', 'Banc 1204', ${fp(`${s.funktion_id}|${s.titel}`)})
          on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [`${id}#${s.nr}`]);
      }
    }
    expect((await eins("select public.netz_echt_alles_frei() f")).f).toBe(true);
    expect(await motor("ablauf_xtra", 1)).toBe("extra");
    expect(await motor("ablauf_frei", 1)).toBeNull();
    expect(await motor("lohn_monat", 1)).toBe("paie");
    expect(await motor("ablauf_08", 1)).toBe("neu");
    await db.exec("begin");
    try {
      await ohne(CLE);
      await db.exec(INV);
      expect(await schutz("ablauf_xtra", 1), "hier").toBeNull();   // v1 extra, v2 frei : le défaut sous la décision
    } finally { await db.exec("rollback"); }
    expect(await schutz("ablauf_xtra", 1)).toBe("extra");
    expect(await schutz("ablauf_frei", 1)).toBeNull();
    await traegerAbgelehnt("ablauf_xtra", 1, "f_09", /^22023 Schutz \(extra\)/);
    await traegerAbgelehnt("lohn_monat", 1, "f_09", /^22023 Schutz \(paie\)/);
    await traegerAbgelehnt("ablauf_08", 1, "f_09", /^22023 Schutz \(neu\)/);
    await traegerAbgelehnt("eingang_post", 1, "f_09");
    // « frei » explicite : écrit ; après l'écriture le pas est « neu » (empreinte neuve) — permis ; VERS la paie : annulé
    await traegerAbgelehnt("ablauf_frei", 1, "lohn_buchhaltung", /^22023 Schutz \(paie\)/);
    await traegerAbgelehnt("ablauf_frei", 1, "rechnungswesen", /^22023 Schutz \(kunde\)/);
    const m = await modell("ablauf_frei");
    const r = await anwenden("chefin", { art: "traeger", ablauf_id: "ablauf_frei", nr: 1, wert: "f_05" }, m.version);
    expect(r).toMatchObject({ ablauf_id: "ablauf_frei", ablauf_version: m.version + 1 });
    expect(await schutz("ablauf_frei", 1)).toBe("neu");
    const z = await als("chefin", "select public.netz_reglage_zurueck($1, 'zurück bitte') r", [r.version]);
    expect(z).toMatchObject({ version: r.version + 1 });
    expect((await modell("ablauf_frei")).schritte[0].funktion_id).toBe("f_01");
    await extraSetzen([]);
    await q("update public.netz_echt_alles set version = null, angewendet_am = null where id = 1");
    await ohne("netz:echt_alles_1202");
    await ohne("netz:schutz_erweitert_1202");
  });
});

describe("④ F3 — nr borné AVANT le cast : 22023, jamais 22003", () => {
  it("nr 0, 9, −1, 1.5, 99999999999, 1e30 — Frist et Träger : 22023, rien n'écrit", async () => {
    await schalter({ [CLE]: "an" });
    const vor = await stand();
    const m = await modell("ablauf_frei");
    for (const nr of [0, 9, -1, 1.5, 99999999999, 1e30]) {
      for (const e of [{ art: "frist", ablauf_id: "ablauf_frei", nr, wert: 5 }, { art: "traeger", ablauf_id: "ablauf_frei", nr, wert: "f_05" }]) {
        expect(await anwenden("chefin", e, m.version), `${e.art} nr ${nr}`).toMatch(/^22023 Entwurf ungültig: Schritt/);
      }
    }
    expect(await stand()).toEqual(vor);
  });
});

describe("⑤ corps, droits, inverse", () => {
  it("prosrc = corps de 20261203100000 + les SEULES lignes « -- F1 » / « -- F3 » ; mêmes droits ; search_path ''", async () => {
    for (const k of Object.keys(FN)) {
      const jetzt = await prosrc(k);
      expect(jetzt, k).toBe(korpusAusDatei(MIG, NAMEN[k]));
      expect(ohneMarken(jetzt), k).toBe(korpusAusDatei(MIG_HIER, NAMEN[k]));
      expect(jetzt.split("\n").filter((z) => z.includes("-- F1") || z.includes("-- F3")).length, k).toBeGreaterThan(0);
      expect((await meta(k)).proconfig, k).toEqual(['search_path=""']);
      expect((await meta(k)).prosecdef, k).toBe(true);
    }
    for (const sig of ["netz_reglage_schutz(text, int)", "netz_reglage_anwenden(jsonb, text, int, jsonb)", "netz_reglage_zurueck(int, text)"]) {
      const re = (t) => t.split("\n").filter((z) => (z.startsWith("revoke ") || z.startsWith("grant ")) && z.includes(`function public.${sig}`));
      expect(re(MIG), sig).toEqual(re(MIG_HIER));
    }
    expect(await als("chefin", "select public.netz_reglage_schutz('lohn_monat', 1) r")).toMatch(/^42501 /);
    const code = (t) => t.replace(/--.*$/gm, "");
    for (const t of [MIG, INV]) expect(code(t)).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\balter\b/i);
  });
  it("inverse : refusé 55000 sous la clé ; aller → retour (corps de 100000 À L'OCTET, mêmes droits) → re-aller (le corps de 100010)", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    const neu = {}; const metaNeu = {};
    for (const k of Object.keys(FN)) { neu[k] = await prosrc(k); metaNeu[k] = await meta(k); }
    await db.exec("begin");
    try {
      await ohne(CLE);
      await db.exec(INV);
      const hier = {};
      for (const k of Object.keys(FN)) {
        hier[k] = await prosrc(k);
        expect(hier[k], k).toBe(korpusAusDatei(MIG_HIER, NAMEN[k]));
        expect(await meta(k), k).toEqual(metaNeu[k]);
      }
      // la migration d'hier rejouée telle quelle : même octet que l'inverse
      await db.exec(MIG_HIER);
      for (const k of Object.keys(FN)) expect(await prosrc(k), k).toBe(hier[k]);
      // re-aller : la migration rejouée reprend son corps
      await db.exec(MIG);
      for (const k of Object.keys(FN)) { expect(await prosrc(k), k).toBe(neu[k]); expect(await meta(k), k).toEqual(metaNeu[k]); }
    } finally { await db.exec("rollback"); }
    for (const k of Object.keys(FN)) expect(await prosrc(k), k).toBe(neu[k]);
  });
});

describe("⑥ temps (volume : 48 Abläufe, 4 semaines)", () => {
  it("netz_reglage_anwenden (Träger : deux jugements) et netz_reglage_zurueck < 1 s", async () => {
    await schalter({ [CLE]: "an" });
    const A = (await eins("select id from public.tagesbericht_ablaeufe where id like 'ablauf_%' and id ~ '^ablauf_[0-9]+$' and jsonb_array_length(schritte) >= 3 order by id limit 1")).id;
    expect(await schutz(A, 2)).toBeNull();
    const m = await modell(A);
    const ziel = m.schritte[1].funktion_id === "f_07" ? "f_08" : "f_07";
    const t1 = await zeit("chefin", "select public.netz_reglage_anwenden($1::jsonb, 'Messung', $2, $3::jsonb) r",
      [J({ art: "traeger", ablauf_id: A, nr: 2, wert: ziel }), m.version, J(ERG("traeger"))]);
    expect(t1.r.version).toBeGreaterThan(0);
    const t2 = await zeit("chefin", "select public.netz_reglage_zurueck($1, 'zurück') r", [t1.r.version]);
    expect(t2.r.version).toBe(t1.r.version + 1);
    const t3 = await zeit("chefin", "select public.netz_reglage_anwenden($1::jsonb, 'Messung', $2, $3::jsonb) r",
      [J({ art: "traeger", ablauf_id: "eingang_post", nr: 1, wert: "f_09" }), (await modell("eingang_post")).version, J(ERG("traeger"))]);
    expect(t3.r).toMatch(/^22023 /);
    console.log(`MESSUNG netz_reglage_anwenden (Träger, écrit) ${t1.ms.toFixed(0)} ms · zurueck ${t2.ms.toFixed(0)} ms · anwenden refusé (Kunde) ${t3.ms.toFixed(0)} ms`);
    for (const x of [t1, t2, t3]) expect(x.ms).toBeLessThan(1000);
  }, 300_000);
});
