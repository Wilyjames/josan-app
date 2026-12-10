// ============================================================
//  M10-A13 (04.12) — LOT T17 « LA FONCTION RESPONSABLE PAR ABLAUF » : LE SERVEUR (migration 20261204201320 ; clé
//  zwilling:eskalation_verantwortung_1204, avec zwilling:eskalation_1204). PGlite, toutes les migrations de l'arbre.
//   ① AUS : 55000 d'abord (rien lu, rien écrit) ; netz_eskalation_ketten() = la réponse d'hier ; son prosrc sans la ligne
//      « -- lot T17 » = le corps de 20261204100050 (md5)
//   ② clé AN, moteur SANS ses trois lignes : lesen.motor = false, Übernehmen / Zurücksetzen 55000, aucune marque
//   ③ moteur AVEC ses lignes : 42501, Grund, simulation (55000), forme fermée, LISTE BLANCHE (frei : toute fonction ; protégé :
//      seulement son cercle ; fonction inconnue / archivée), PT409, inchangé ; versions ; Zurücksetzen ; marques ; destinataires
//   ④ objets (definer, search_path '', droits) ; inverse : refus sous la clé, refus moteur câblé, aller → retour → re-aller
//  DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { motorZeilenSetzen, motorZeilenNehmen, MOTOR_ZEILEN } from "../../../lib/zwilling/__tests__/_verantwortung-motor.js";

const J = (x) => JSON.stringify(x);
const G2 = "zwilling:eskalation_1204";
const CLE = "zwilling:eskalation_verantwortung_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204201320_netz_verantwortung.sql");
const INV = lies("supabase/rollback/20261204201320_netz_verantwortung_inverse.sql");
const M50 = lies("supabase/migrations/20261204100050_netz_eskalation.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const NEU = ["netz_verantwortung_schalter()", "netz_verantwortung_motor()", "netz_verantwortung_an()", "netz_verantwortung_wer()",
  "netz_verantwortung_erlaubt(text,text)", "netz_verantwortung_ziel(text)", "netz_verantwortung_empfaenger(text,text,date,uuid[])",
  "netz_verantwortung_marken()", "netz_verantwortung_lesen()", "netz_verantwortung_anwenden(jsonb,text,integer,jsonb)", "netz_verantwortung_zurueck(integer,text)"];
const RPC = ["netz_verantwortung_lesen()", "netz_verantwortung_anwenden(jsonb,text,integer,jsonb)", "netz_verantwortung_zurueck(integer,text)"];
const ERG = { art: "eskalation_verantwortung", von: "2026-10-01", stichtag: "2026-11-01" };
const E = (ablauf_id, funktion_id) => ({ art: "eskalation_verantwortung", ablauf_id, funktion_id });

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
const anwenden = (k, entwurf, { grund = "Banc T17", stand = 0, erg = ERG } = {}) =>
  als(k, "select public.netz_verantwortung_anwenden($1::jsonb, $2, $3, $4::jsonb) r", [J(entwurf), grund, stand, erg === null ? null : J(erg)]);
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const zaehlen = async () => eins(`select (select count(*)::int from public.netz_eskalation_verantwortung) z,
  (select count(*)::int from public.netz_eskalation_verantwortung_versionen) v`);
let vorher = null;   // les corps du moteur sans les lignes

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261204201900_netz_eskalation_deckel.sql", "20261204201910_netz_eskalation_ablauf.sql", "20261204201950_netz_verantwortung_motor.sql", "20261204201990_netz_schritt_ende_greffe.sql"] })   /* M40-T1G : + 201990 (sa garde exige 201950) */   /* M10-A16b : + 201910 (A1b repose ketten sur 201900) */;   // M10-A16 (04.12) intégration 6 : + 201900 (le plafond G2 repart de 100050 et retire la ligne T17 de ketten ; 201950 la remet, prouvé par a16-verantwortung-motor) ; le monde du lot T17 SANS 201950 (les 3 lignes du moteur y sont posées par le banc, sur le corps en vigueur ; 201950 = ces mêmes lignes, prouvé à l'octet par a16-verantwortung-motor-1204-pglite) (hier : weltAufbauen())   // PROFIL (06.12) lot 1 : + 20261206120500 (repose ticken, ausfuehren et trois corps d'Ablauf APRÈS 201950/201990 ; il en dépend, il sort avec eux — assertions inchangées)   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // rot-e (10.12) : + 20261208034000 et 20261208034100 (Zwilling « mein Fokus », exigent 201990 et 20261207210500, déjà écartées ; elles sortent avec elles) — ajout de liste
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", [G2]: "an" });
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2),
    ('qm', 'QM', 3), ('lager', 'Lager', 4) on conflict do nothing`);
  await q("insert into public.tagesbericht_funktionen (id, name, position, archiviert_am) values ('weg', 'Weg', 9, now()) on conflict do nothing");
  const S1 = (f, titel, nr = 1) => ({ nr, funktion_id: f, titel, frist_werktage: 1 });
  const klasse = (art, element, fp) => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, 'frei', 'Banc T17', md5($3)) on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);
  for (const [id, name, schritte, frei] of [["vt_frei", "Mappe frei", [S1("verwaltung", "Mappe sichten")], true],
    ["vt_zu", "Akte zu", [S1("verwaltung", "Akte sichten"), S1("einsatzleitung", "Plan sichten", 2)], false]]) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, J(schritte)]);
    if (frei) { await klasse("ablauf", id, name); for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`); }
  }
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("① AUS", () => {
  it("clé absente / « aus » / « AN » : les trois RPC 55000 d'abord, rien écrit ; aucune marque", async () => {
    for (const w of [undefined, "aus", "AN"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect(await als("chefin", "select public.netz_verantwortung_lesen() r"), String(w)).toMatch(/^55000 /);
      expect(await anwenden("chefin", E("vt_frei", "qm")), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_verantwortung_zurueck(1, 'Banc T17') r"), String(w)).toMatch(/^55000 /);
      expect(await als("verwaltung", "select public.netz_verantwortung_lesen() r"), String(w)).toMatch(/^55000 /);   // 55000 avant 42501
      expect((await eins("select public.netz_verantwortung_marken() m")).m).toEqual({});
    }
    expect(await zaehlen()).toEqual({ z: 0, v: 0 });
    await ohne(CLE);
  });
  it("netz_eskalation_ketten() : prosrc sans la ligne « -- lot T17 » = le corps de 20261204100050 (md5) ; une seule ligne ajoutée", async () => {
    const s = (await eins("select prosrc s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure")).s;
    const z = s.split("\n");
    expect(z.filter((x) => /-- lot T17/.test(x)).length).toBe(1);
    expect(md5(z.filter((x) => !/-- lot T17/.test(x)).join("\n"))).toBe(md5(korpus(M50, "netz_eskalation_ketten")));
    expect(md5(korpus(INV, "netz_eskalation_ketten"))).toBe(md5(korpus(M50, "netz_eskalation_ketten")));   // l'inverse rend le corps d'hier
  });
});

describe("② clé AN, moteur sans ses trois lignes", () => {
  it("lesen.motor = false ; Übernehmen / Zurücksetzen 55000 « Motor » ; aucune marque ; destinataires d'hier", async () => {
    await schalter({ [CLE]: "an" });
    expect((await eins("select public.netz_verantwortung_motor() m")).m).toBe(false);
    const l = await als("chefin", "select public.netz_verantwortung_lesen() r");
    expect(l.motor).toBe(false);
    expect(await anwenden("chefin", E("vt_frei", "qm"))).toMatch(/^55000 Der Motor/);
    expect((await eins("select public.netz_verantwortung_marken() m")).m).toEqual({});
    const g = await eins("select public.netz_verantwortung_empfaenger('vt_frei', 'verwaltung', current_date, array['00000000-0000-4000-8000-000000000001']::uuid[])::text[] e");
    expect(g.e).toEqual(["00000000-0000-4000-8000-000000000001"]);
    expect(await zaehlen()).toEqual({ z: 0, v: 0 });
  });
});

describe("③ moteur avec ses lignes, clé AN", () => {
  beforeAll(async () => { vorher = (await motorZeilenSetzen(db)).vorher; await schalter({ [CLE]: "an" }); });
  it("les trois lignes posées (ancres trouvées une fois) ; motor = true", async () => {
    expect((await eins("select public.netz_verantwortung_motor() m")).m).toBe(true);
    expect(MOTOR_ZEILEN.length).toBe(3);
  });
  it("lesen : liste blanche par Ablauf (frei : toute fonction non archivée ; protégé : son cercle) ; 42501 hors Leitung", async () => {
    const l = await als("chefin", "select public.netz_verantwortung_lesen() r");
    expect(l.motor).toBe(true);
    const z = Object.fromEntries(l.ablaeufe.map((x) => [x.ablauf_id, x]));
    expect(z.vt_frei.schutz).toBeNull();
    expect(z.vt_frei.erlaubt).toEqual(expect.arrayContaining(["einsatzleitung", "lager", "qm", "verwaltung"]));
    expect(z.vt_frei.erlaubt).not.toContain("weg");
    expect(z.vt_zu.schutz).not.toBeNull();
    expect(z.vt_zu.erlaubt).toEqual(["einsatzleitung", "verwaltung"]);
    expect(await als("verwaltung", "select public.netz_verantwortung_lesen() r")).toMatch(/^42501 /);
    expect(await anwenden("verwaltung", E("vt_frei", "qm"))).toMatch(/^42501 /);
  });
  it("formes refusées : Grund, sans simulation (55000), champ inconnu, art, Ablauf inconnu, fonction mal formée — rien écrit", async () => {
    expect(await anwenden("chefin", E("vt_frei", "qm"), { grund: "x" })).toMatch(/^22023 Grund/);
    expect(await anwenden("chefin", E("vt_frei", "qm"), { erg: null })).toMatch(/^55000 Ohne aktuelle Simulation/);
    expect(await anwenden("chefin", E("vt_frei", "qm"), { erg: { ...ERG, art: "eskalation" } })).toMatch(/^55000 /);
    expect(await anwenden("chefin", { ...E("vt_frei", "qm"), nr: 1 })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...E("vt_frei", "qm"), art: "eskalation" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", E("gibts_nicht", "qm"))).toMatch(/^22023 /);
    expect(await anwenden("chefin", E("vt_frei", "Q M"))).toMatch(/^22023 /);
    expect(await zaehlen()).toEqual({ z: 0, v: 0 });
  });
  it("LISTE BLANCHE : protégé hors cercle 22023 ; fonction inconnue / archivée 22023 ; frei : toute fonction ; protégé : son cercle", async () => {
    expect(await anwenden("chefin", E("vt_zu", "qm"))).toMatch(/^22023 Nicht freigegeben/);
    expect(await anwenden("chefin", E("vt_frei", "gibtsnicht"))).toMatch(/^22023 Nicht freigegeben/);
    expect(await anwenden("chefin", E("vt_frei", "weg"))).toMatch(/^22023 Nicht freigegeben/);
    expect(await zaehlen()).toEqual({ z: 0, v: 0 });
    expect(await anwenden("chefin", E("vt_frei", "qm"))).toEqual({ version: 1, ablauf_id: "vt_frei", funktion_id: "qm" });
    expect(await anwenden("chefin", E("vt_zu", "einsatzleitung"))).toEqual({ version: 2, ablauf_id: "vt_zu", funktion_id: "einsatzleitung" });
  });
  it("PT409 (version changée) ; inchangé 22023 ; marques pour le jumeau ; destinataires (fonction responsable, GF)", async () => {
    expect(await anwenden("chefin", E("vt_frei", "lager"), { stand: 0 })).toMatch(/^PT409 /);
    expect(await anwenden("chefin", E("vt_frei", "qm"), { stand: 1 })).toMatch(/^22023 Keine Änderung/);
    expect((await eins("select public.netz_verantwortung_marken() m")).m).toEqual({ "@verantwortung": { vt_frei: "qm", vt_zu: "einsatzleitung" },
      "vt_frei#verantwortung": "qm", "vt_zu#verantwortung": "einsatzleitung" });
    expect((await eins("select public.netz_eskalation_ketten() k")).k).toEqual({ "@verantwortung": { vt_frei: "qm", vt_zu: "einsatzleitung" },
      "vt_frei#verantwortung": "qm", "vt_zu#verantwortung": "einsatzleitung" });
    const empf = async (a, f) => (await eins("select public.netz_verantwortung_empfaenger($1, $2, current_date, '{}'::uuid[])::text[] e", [a, f])).e;
    const traeger = async (f) => (await eins("select public.netz_motor_empfaenger(1, $1, current_date)::text[] e", [f])).e;
    const gf = (await eins("select public.netz_motor_empfaenger(4, null, current_date)::text[] e")).e;
    expect(await empf("vt_frei", "verwaltung")).toEqual(await traeger("qm"));
    expect(await empf("vt_zu", "einsatzleitung")).toEqual(gf);   // la fonction responsable porte l'étape : la GF
    expect(await empf("vt_zu", "verwaltung")).toEqual(await traeger("einsatzleitung"));
  });
  it("versions jamais modifiées ; Zurücksetzen = version neuve, liste blanche rejouée, PT409 si plus en vigueur ; lesen « gilt »", async () => {
    const v1 = await eins("select md5(row(x.*)::text) h from public.netz_eskalation_verantwortung_versionen x where version = 1");
    expect(await als("chefin", "select public.netz_verantwortung_zurueck(1, 'Banc zurück') r")).toEqual({ version: 3, ablauf_id: "vt_frei", funktion_id: null });
    expect(await als("chefin", "select public.netz_verantwortung_zurueck(1, 'Banc zurück') r")).toMatch(/^PT409 /);
    expect((await eins("select md5(row(x.*)::text) h from public.netz_eskalation_verantwortung_versionen x where version = 1")).h).toBe(v1.h);
    const l = await als("chefin", "select public.netz_verantwortung_lesen() r");
    expect(l.liste.map((x) => [x.version, x.art, x.gilt])).toEqual([[3, "zurueck", true], [2, "anwenden", true], [1, "anwenden", false]]);
    expect((await eins("select public.netz_verantwortung_marken() m")).m).toEqual({ "@verantwortung": { vt_zu: "einsatzleitung" }, "vt_zu#verantwortung": "einsatzleitung" });
    expect(await als("chefin", "select public.netz_verantwortung_zurueck(3, 'Banc wieder') r")).toEqual({ version: 4, ablauf_id: "vt_frei", funktion_id: "qm" });
  });
  it("une fonction archivée depuis ne vaut plus (comme hier) ; aucune DELETE dans la migration ni l'inverse", async () => {
    await q("begin");
    try {
      await q("update public.tagesbericht_funktionen set archiviert_am = now() where id = 'qm'");
      expect((await eins("select public.netz_verantwortung_ziel('vt_frei') z")).z).toBeNull();
      expect((await eins("select public.netz_verantwortung_marken() m")).m).toEqual({ "@verantwortung": { vt_zu: "einsatzleitung" }, "vt_zu#verantwortung": "einsatzleitung" });
    } finally { await q("rollback"); }
    for (const s of [MIG, INV]) expect(/\bdelete\s+from\b/i.test(s.replace(/--[^\n]*/g, ""))).toBe(false);
  });
});

describe("④ objets et inverse", () => {
  it("SECURITY DEFINER, search_path '' ; anon rien ; authenticated : les trois RPC seulement ; tables RLS sans accès direct", async () => {
    for (const f of NEU) {
      const r = await eins("select p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') u from pg_proc p where p.oid = $1::regprocedure", [`public.${f}`]);
      expect(r.d, f).toBe(true);
      expect(r.c, f).toEqual(["search_path=\"\""]);
      expect(r.a, f).toBe(false);
      expect(r.u, f).toBe(RPC.includes(f));
    }
    for (const t of ["netz_eskalation_verantwortung", "netz_eskalation_verantwortung_versionen"]) {
      const r = await eins("select c.relrowsecurity s, has_table_privilege('authenticated', c.oid, 'select') u, has_table_privilege('anon', c.oid, 'select') a from pg_class c where c.oid = $1::regclass", [`public.${t}`]);
      expect(r, t).toEqual({ s: true, u: false, a: false });
    }
  });
  it("inverse : refus 55000 sous la clé ; refus 55000 moteur encore câblé ; aller → retour (ketten d'hier à l'octet, fonctions parties, tables restées) → re-aller", async () => {
    await q("begin");
    try {
      await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    } finally { await q("rollback"); }
    await ohne(CLE);
    await q("begin");
    try {
      await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });   // le moteur appelle encore netz_verantwortung_empfaenger
    } finally { await q("rollback"); }
    await q("begin");
    try {
      await motorZeilenNehmen(db, vorher);
      await db.exec(INV);
      const s = (await eins("select prosrc s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure")).s;
      expect(md5(s)).toBe(md5(korpus(M50, "netz_eskalation_ketten")));
      for (const f of NEU) expect((await eins("select to_regprocedure($1) is null x", [`public.${f}`])).x, f).toBe(true);
      expect(await zaehlen()).toEqual({ z: 2, v: 4 });   // qui, quand, pourquoi : gardés
      await db.exec(MIG);   // re-aller
      expect((await eins("select to_regprocedure('public.netz_verantwortung_lesen()') is not null x")).x).toBe(true);
    } finally { await q("rollback"); }
  });
});
