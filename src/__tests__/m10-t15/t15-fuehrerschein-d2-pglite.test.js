// ============================================================
//  M10 · LOT T15 (04.12.2026) — le permis qui expire devient un FAIT DU SERVEUR (groupe D2 « fuehrerschein »,
//  20261204201300), jumeau serveur du lien S54 resté au navigateur. PGlite, toutes les migrations, droits de
//  production. DONNÉES INVENTÉES (ids « m* »). Aucun nom de personne, aucune donnée de paie.
//   ① AUS : Netz éteint → { aus } ; clé absente / « aus » → [] AVANT toute lecture (source cassée comprise)
//   ② AN : fenêtre J-30..J+30 (jour de Berlin), la carte de la maison (_fz_fs_karte : la pièce de la Verwaltung
//      d'abord, state:fuhrpark.fuehrerscheine en repli), ids illisibles écartés
//   ③ « nicht gelesen » n'est jamais « en ordre » : source absente, cassée ou d'une autre forme → { nicht_gelesen }
//   ④ même jugement que le gardien du serveur (_fz_fs_soll, 20261130160100) : mêmes permis, mêmes jours
//   ⑤ la chaîne : fait → ereignisseSammeln → netzLauf (S103) → tagesbericht_netz_vorschlaege_schreiben, niveau 1,
//      après le « Ja » ; rejouer = 0 ligne neuve
//   ⑥ la fonction ne peut rien écrire (STABLE) et n'écrit rien · ⑦ droits · ⑧ volume · ⑨ inverse (55000 sous clé AN)
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { netzLauf, ereignisseSammeln, NETZ_EREIGNIS_GRUPPEN } from "../../lib/zwilling/netzLauf.js";
import { drahtKatalog } from "../../lib/zwilling/drahtVorschlaege.js";
import { t15Schalter, t15Gruppen, drahtKatalogT15, NETZ_EREIGNIS_GRUPPE_T15, T15_FAKT } from "../../lib/zwilling/drahtT15.js";
import KERN from "../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";

const J = "2026-12-04T05:00:00.000Z";   // vendredi, 06:00 Berlin
const SCHLUESSEL = "fuhrpark:fuehrerschein_d2_1204";
const MIGRATION = "20261204201300_netz_d2_fuehrerschein.sql";
const INVERSE = "20261204201300_netz_d2_fuehrerschein_inverse.sql";
const DOK = (maId, ablaufAm, o = {}) => ({ id: `dok-fs-${maId}`, mitarbeiterId: maId, typId: "typ-fuehrerschein", ablaufAm, ...o });
const V = { maDokumente: [
  DOK("m30", "2027-01-03"),                              // J+30 → fait
  DOK("m31", "2027-01-04"),                              // J+31 → rien
  DOK("m0", "2026-12-04"),                               // aujourd'hui → fait
  DOK("mab30", "2026-11-04"),                            // expiré depuis 30 j → fait
  DOK("mab31", "2026-11-03"),                            // expiré depuis 31 j → rien
  DOK("mweg", "2026-12-10", { deletedAt: "2026-12-01" }),   // pièce supprimée → rien
  DOK("mts", "2026-12-12T23:30:00.000Z"),                // horodatage : la carte garde le jour écrit
  DOK("mandere", "2026-12-10", { typId: "typ-erste-hilfe" }),   // autre pièce → rien
  DOK("m leer", "2026-12-10"),                           // id illisible pour le Netz → écarté
  DOK("mkap", "bald"),                                   // date illisible → rien
  DOK("mbeide", "2026-12-20"),                           // la pièce de la Verwaltung gagne sur le repli
] };
const FP = { fahrzeuge: [], zuordnungen: [], fahrzeugAnfragen: [], protokolle: [], ereignisse: [], versicherungen: [],
  fuehrerscheine: { mfp: { gueltigBis: "2026-12-15" }, mbeide: { gueltigBis: "2030-01-01" }, mfp31: { gueltigBis: "2027-02-01" } } };
const ERWARTET = ["m0.20261204", "m30.20270103", "mab30.20261104", "mbeide.20261220", "mfp.20261215", "mts.20261212"].map((objekt) => ({ typ: T15_FAKT, objekt }));

let db; let da = false;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const d2 = async () => (await q("select public.tagesbericht_netz_ereignisse_fuehrerschein() r"))[0].r;
const stand = async () => JSON.stringify((await q(`select (select count(*)::int from public.notifications) n, (select count(*)::int from public.tagesbericht_netz_vorschlaege) v,
  (select md5(string_agg(key || coalesce(value::text, ''), '|' order by key)) from public.app_state) s, (select md5(string_agg(key || value::text, '|' order by key)) from public.app_config) c`))[0]);

beforeAll(async () => {
  db = await basisAufbauen();
  da = (await q("select to_regprocedure('public.tagesbericht_netz_ereignisse_fuehrerschein()') f"))[0].f !== null;
  await setzen("state:fuhrpark", FP); await setzen("state:verwaltung", V);
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await q("select set_config('tb.heute', '2026-12-04', false)");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T15 permis D2 · ① AUS : rien lu, rien rendu", () => {
  it("la migration est posée (fonction présente)", () => { expect(da).toBe(true); });
  it("Netz éteint : { aus } ; clé absente ou « aus » : [] — même quand la source est cassée (AVANT toute lecture)", async () => {
    await schalter(SCHLUESSEL, "an");
    expect(await d2()).toEqual({ aus: true });   // tagesbericht:netz absent
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", "an");
    expect(await d2()).toEqual([]);
    await schalter(SCHLUESSEL, "aus");
    expect(await d2()).toEqual([]);
    await schalter(SCHLUESSEL, "AN");   // seul « an » allume
    expect(await d2()).toEqual([]);
    await setzen("state:verwaltung", "{kaputt");
    expect(await d2()).toEqual([]);
    await setzen("state:verwaltung", V);
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T15 permis D2 · ② AN : les permis de la carte, fenêtre J-30..J+30", () => {
  it("six faits, triés ; la pièce de la Verwaltung gagne ; supprimée, autre type, hors fenêtre, illisible : rien", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    expect(await d2()).toEqual(ERWARTET);
    // le jour de Berlin décide : un jour plus tard, J+31 d'hier entre, J-30 d'hier sort
    await q("select set_config('tb.heute', '2026-12-05', false)");
    expect((await d2()).map((f) => f.objekt)).toEqual(["m0.20261204", "m30.20270103", "m31.20270104", "mbeide.20261220", "mfp.20261215", "mts.20261212"]);
    await q("select set_config('tb.heute', '2026-12-04', false)");
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T15 permis D2 · ③ « nicht gelesen » n'est jamais « en ordre »", () => {
  it("source absente, cassée ou d'une autre forme : { nicht_gelesen }, jamais []", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    for (const [k, v, zurueck] of [["state:verwaltung", "{kaputt", V], ["state:verwaltung", { maDokumente: "x" }, V], ["state:verwaltung", [], V],
      ["state:fuhrpark", "{kaputt", FP], ["state:fuhrpark", [], FP], ["state:fuhrpark", "", FP]]) {
      await setzen(k, v);
      expect(await d2(), `${k} ${JSON.stringify(v)}`).toEqual({ nicht_gelesen: true });
      await setzen(k, zurueck);
    }
    await db.exec("set session_replication_role = replica; delete from public.app_state where key = 'state:verwaltung'; set session_replication_role = origin;");   // banc seulement : source ABSENTE
    expect(await d2()).toEqual({ nicht_gelesen: true });
    await setzen("state:verwaltung", V);
    expect(await d2()).toEqual(ERWARTET);
    // côté edge : la réponse compte « fehlt », aucun fait
    expect(ereignisseSammeln([{ gruppe: NETZ_EREIGNIS_GRUPPE_T15, data: { nicht_gelesen: true }, error: false }], t15Gruppen(NETZ_EREIGNIS_GRUPPEN, t15Schalter({ [SCHLUESSEL]: "an" }))).zaehler.fehlt).toBe(1);
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T15 permis D2 · ④ le même jugement que le gardien du serveur", () => {
  it("les permis du fait (J-30..J+30) = ceux que _fz_fs_soll sonne (≤ J+30), bornés à J-30", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    const soll = await q(`select distinct split_part(o_quelle, ':', 2) || '.' || replace(split_part(o_quelle, ':', 3), '-', '') o
      from public._fz_fs_soll($1::jsonb, $2::jsonb, $3::timestamptz)
     where o_an = 'dispo:fuhrpark' and split_part(o_quelle, ':', 3) >= '2026-11-04' and split_part(o_quelle, ':', 2) ~ '^[A-Za-z0-9_.-]{1,71}$' order by 1`, [JSON.stringify(FP), JSON.stringify(V), J]);
    expect(soll.length).toBe(6);
    expect((await d2()).map((f) => f.objekt)).toEqual(soll.map((r) => r.o));
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T15 permis D2 · ⑤ la chaîne jusqu'à la proposition", () => {
  it("fait → S103 → « starten: fuehrerschein_kontrolle », niveau 1, écrit par la porte ; rejouer = 0 neuve", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    const karte = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
    const t15 = t15Schalter(karte);
    expect(t15).toEqual({ [SCHLUESSEL]: true });
    const gruppen = t15Gruppen(NETZ_EREIGNIS_GRUPPEN, t15);
    const gesammelt = ereignisseSammeln([{ gruppe: NETZ_EREIGNIS_GRUPPE_T15, data: await d2(), error: false }], gruppen);
    expect(gesammelt.ereignisse).toEqual(ERWARTET);
    const lage = { heute: "2026-12-04", feiertage: [], funktionen: ["fuhrpark_uebergabe", "verwaltung", "einsatzleitung"].map((id, i) => ({ id, name: id, position: i + 1 })),
      aufgaben: [], ablaeufe: MODELLE.modelle, glocken: [], dossiers: [], entscheidungen: [{ draht_id: "S103", entscheidung: "ja", stufe: 1 }], ereignisse: gesammelt.ereignisse };
    const katalog = drahtKatalogT15(drahtKatalog(false), t15);
    expect(netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalog(false) }).zeilen).toEqual([]);   // sans le lien : rien
    expect(netzLauf({ lage: { ...lage, entscheidungen: [] }, register: KERN.register, vorschlaege: katalog }).zeilen).toEqual([]);   // sans « Ja » : rien
    const an = netzLauf({ lage, register: KERN.register, vorschlaege: katalog });
    expect(an.zeilen.map((z) => [z.draht_id, z.tun, z.ablauf_id, z.stufe])).toEqual(Array.from({ length: 6 }, () => ["S103", "starten", "fuehrerschein_kontrolle", 1]));
    const w = await q("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r", [JSON.stringify(an.zeilen), J, JSON.stringify({ zeilen: 6 })]);
    expect(w[0].r).toEqual({ neu: 6, schon_da: 0, ungueltig: 0 });
    const w2 = await q("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r", [JSON.stringify(an.zeilen), J, JSON.stringify({ zeilen: 6 })]);
    expect(w2[0].r).toEqual({ neu: 0, schon_da: 6, ungueltig: 0 });
    expect((await q("select max(stufe)::int s, count(*)::int n from public.tagesbericht_netz_vorschlaege where draht_id = 'S103'"))[0]).toEqual({ s: 1, n: 6 });
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T15 permis D2 · ⑥ la fonction n'écrit rien", () => {
  it("STABLE, SECURITY DEFINER, search_path vide ; l'état ne bouge pas (AUS, AN, illisible)", async () => {
    const p = (await q("select provolatile::text v, prosecdef d, proconfig c from pg_proc where oid = 'public.tagesbericht_netz_ereignisse_fuehrerschein()'::regprocedure"))[0];
    expect([p.v, p.d]).toEqual(["s", true]);
    expect(p.c.some((x) => /^search_path=(""|)$/.test(x))).toBe(true);
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    const vor = await stand();
    await d2(); await d2();
    expect(await stand()).toBe(vor);
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
  it("le fichier : aucun DELETE, aucun DROP, aucune table de paie ; seule la liste maDokumente passe à la carte", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIGRATION), "utf8").replace(/--[^\n]*/g, "");
    expect(/\b(delete|drop|truncate|insert|update)\b/i.test(s)).toBe(false);
    expect(/lohn|gehalt|abrechnung|vorschuss|stundensatz/i.test(s)).toBe(false);
    expect(s.includes("jsonb_build_object('maDokumente', v_v -> 'maDokumente')")).toBe(true);
    expect([...s.matchAll(/a\.key = '([^']+)'/g)].map((m) => m[1]).sort()).toEqual(["state:fuhrpark", "state:verwaltung"]);
  });
});

describe("T15 permis D2 · ⑦ droits", () => {
  it("aucun profil n'exécute le groupe ; le service_role seul (la fonction edge)", async () => {
    for (const k of ["fuhrpark", "chefin", "master", "verwaltung", "lohn", "ma"]) {
      expect(await als(db, k, () => code(q("select public.tagesbericht_netz_ereignisse_fuehrerschein()")))).toBe("42501");
    }
    const g = (await q(`select has_function_privilege('service_role', 'public.tagesbericht_netz_ereignisse_fuehrerschein()', 'execute') s,
      has_function_privilege('authenticated', 'public.tagesbericht_netz_ereignisse_fuehrerschein()', 'execute') a,
      has_function_privilege('anon', 'public.tagesbericht_netz_ereignisse_fuehrerschein()', 'execute') n`))[0];
    expect(g).toEqual({ s: true, a: false, n: false });
  });
});

describe("T15 permis D2 · ⑧ volume", () => {
  it("3 000 permis dans la fenêtre : < 1 s, 3 001 faits (les 3 000 pièces + mfp du repli state:fuhrpark)", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    await setzen("state:verwaltung", { maDokumente: Array.from({ length: 3000 }, (_, i) => DOK(`v${i}`, "2026-12-08")) });
    await d2();
    const t0 = performance.now();
    const r = await d2();
    const ms = performance.now() - t0;
    if (process.env.T15_ZEIGEN) process.stdout.write(`T15 VOLUMEN ${Math.round(ms)} ms\n`);
    expect(r.length).toBe(3001);   // + mfp (fuehrerscheine, 2026-12-15) : le repli reste lu
    expect(ms).toBeLessThan(1000);
    await setzen("state:verwaltung", V);
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  }, 120000);
});

describe("T15 permis D2 · ⑨ inverse", () => {
  const inverse = () => db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", INVERSE), "utf8")));
  it("clé AN : l'inverse REFUSE (55000), la fonction reste ; clé retirée : la fonction tombe, rien d'autre ne bouge", async () => {
    await schalter(SCHLUESSEL, "an");
    expect(await code(inverse())).toBe("55000");
    expect((await q("select to_regprocedure('public.tagesbericht_netz_ereignisse_fuehrerschein()') f"))[0].f).not.toBeNull();
    await schalter(SCHLUESSEL, null);
    const vor = await stand();
    await inverse();
    expect((await q("select to_regprocedure('public.tagesbericht_netz_ereignisse_fuehrerschein()') f"))[0].f).toBeNull();
    expect((await q("select to_regprocedure('public._fz_fs_karte(jsonb, jsonb)') f"))[0].f).not.toBeNull();   // la carte de la maison reste
    expect(await stand()).toBe(vor);
    await inverse();   // rejouable
  });
});
