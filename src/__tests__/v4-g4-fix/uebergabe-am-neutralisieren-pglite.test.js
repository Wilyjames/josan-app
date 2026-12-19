// ============================================================
//  M3 vague 4 · G4-fix, réserve 2 (30.11.2026) — koordination:uebergabe_am_garde_1130 : une sortie de la garde de
//  uebergabeAm n'est plus REFUSÉE (42501, toute l'écriture perdue) mais NEUTRALISÉE (20261130198700) : l'uebergabeAm
//  de la tâche reprend sa valeur d'avant, le reste de l'écriture passe.
//  Le cas qui perdait une écriture légitime : un tiers réattribue A → B à 10:00 ; un appareil hors ligne fait la même
//  réattribution à 10:30 (et corrige une autre tâche), puis la rejoue ; la VRAIE fusion à trois voies
//  (dreiWegeZusammenfuehren) donne B / 10:30 sur une base B / 10:00. Les valeurs viennent de la VRAIE todoSpeichern.
//  PGlite, toutes les migrations ; un seul monde : SANS 198700 (le corps de 198300 : refus — le rouge), puis AVEC.
//  G4FIX_OHNE=1 : la migration n'est pas posée. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MAGASIN = new Map();
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (MAGASIN.has(k) ? structuredClone(MAGASIN.get(k)) : d),
  sSet: async (k, v) => { MAGASIN.set(k, structuredClone(v)); return true; } }));
const { koordinationRepository } = await import("../../modules/koordination/repository.js");
const { dreiWegeZusammenfuehren } = await import("../../lib/storage.js");

const FIX = "20261130198700_g4fix_uebergabe_am_neutralisieren.sql";
const INVERSE = "20261130198700_g4fix_uebergabe_am_neutralisieren_inverse.sql";
const KK = "state:koordination";
const SCH = "koordination:uebergabe_am_garde_1130";
const VORHER_MD5 = "e9b988855a386712fc48c35553363dda";   // 198300, = prod
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const iso = (ms) => new Date(Date.now() + ms).toISOString();
const todo = (id, x) => ({ id, titel: "G4 Aufgabe " + id, prioritaet: "wichtig", status: "zugewiesen", quelle: "zugewiesen",
  besitzerRolle: "material", gesetztVon: "chefin", zugewiesenVon: "chefin", createdAt: iso(-48 * 3600e3), ...x });
const S = (todos) => ({ todos, ziele: [{ id: "z1", titel: "G4 Ziel" }], berichte: [] });
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.chefin, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** écrit `nach` sur `vor` (documents entiers) en session chefin : { v: "ok" | "refus", doc } (doc = ce que la base garde). */
async function schreibe(vor, nach, upsert = false) {
  await setzen(db, KK, vor);
  const v = Number((await q("select version from public.app_state where key = $1", [KK]))[0].version);
  let verdikt;
  try {
    await als(() => (upsert
      ? q("insert into public.app_state (key, value, version) values ($1, $2, $3 + 1) on conflict (key) do update set value = excluded.value, version = excluded.version", [KK, JSON.stringify(nach), v])
      : q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3", [KK, JSON.stringify(nach), v])));
    verdikt = "ok";
  } catch (e) { verdikt = e.code === "42501" && /uebergabe_am_verweigert/.test(e.message) ? "refus" : e.code + " " + e.message; }
  return { v: verdikt, doc: (await lesen(db, KK)).value, roh: (await q("select value from public.app_state where key = $1", [KK]))[0].value };
}
const schalter = (an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCH}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCH}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCH}' where key = 'read_from'`);

async function appSchreibt(vor, aenderung, zeit) {
  MAGASIN.clear(); MAGASIN.set(KK, structuredClone(vor));
  if (zeit) { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(zeit)); }
  try { await koordinationRepository.todoSpeichern(aenderung); } catch { /* suites sans réseau au banc */ } finally { if (zeit) vi.useRealTimers(); }
  return MAGASIN.get(KK);
}
const uebergabe = (doc, id) => doc.todos.find((t) => t.id === id)?.uebergabeAm;
let REJEU, FAELLE;
async function rejeuBauen() {
  const basis = S([todo("t1"), todo("t9")]);
  const zehn = Date.now() - 40 * 60e3, halbElf = Date.now() - 10 * 60e3;
  const server = await appSchreibt(basis, { id: "t1", besitzerRolle: "lohn" }, zehn);              // le tiers : A → B à « 10:00 »
  const offline1 = await appSchreibt(basis, { id: "t1", besitzerRolle: "lohn" }, halbElf);         // l'appareil : A → B à « 10:30 »
  const meins = await appSchreibt(offline1, { id: "t9", titel: "G4 offline korrigiert" }, halbElf); // … et corrige t9
  const { wert } = dreiWegeZusammenfuehren(basis, meins, server);
  return { basis, server, meins, nach: wert };
}
function faelleBauen(app) {
  const t0 = todo("t1");
  const umg = app.umgehaengt;   // t1 réattribuée par todoSpeichern (uebergabeAm frais)
  return {
    // [vor, nach, verdict SANS (198300, AN), uebergabeAm attendu en base AVEC (AN)] — undefined : absent
    "app · réattribution A → B": [S([t0]), S(umg), "ok", uebergabe(S(umg), "t1")],
    "app · édition sans changement de porteur (recopiée)": [S(umg), S(app.editiert), "ok", uebergabe(S(umg), "t1")],
    "valeur plus ancienne": [S(umg), S([{ ...umg[0], uebergabeAm: iso(-90 * 3600e3) }]), "ok", "plusAncienne"],
    "FORGÉ · remise à maintenant sans changer de porteur": [S(umg), S([{ ...umg[0], uebergabeAm: iso(1000) }]), "refus", uebergabe(S(umg), "t1")],   // 1 s après la réattribution : jamais la même milliseconde
    "FORGÉ · posée sur une tâche existante sans changement de porteur": [S([t0]), S([{ ...t0, uebergabeAm: iso(0) }]), "refus", undefined],
    "FORGÉ · une date dans dix ans (avec réattribution)": [S([t0]), S([{ ...t0, besitzerRolle: "lohn", uebergabeAm: "2036-11-30T10:00:00.000Z" }]), "refus", undefined],
    "FORGÉ · dix ans, sur une tâche qui en portait une": [S(umg), S([{ ...umg[0], besitzerRolle: "material", uebergabeAm: "2036-11-30T10:00:00.000Z" }]), "refus", uebergabe(S(umg), "t1")],
    "FORGÉ · forme sans millisecondes": [S([t0]), S([{ ...t0, besitzerRolle: "lohn", uebergabeAm: iso(0).slice(0, 19) + "Z" }]), "refus", undefined],
    "FORGÉ · nombre (ms)": [S([t0]), S([{ ...t0, besitzerRolle: "lohn", uebergabeAm: Date.now() }]), "refus", undefined],
    "FORGÉ · date impossible": [S([t0]), S([{ ...t0, besitzerRolle: "lohn", uebergabeAm: "2026-02-30T10:00:00.000Z" }]), "refus", undefined],
    "FORGÉ · dans 10 minutes": [S([t0]), S([{ ...t0, besitzerRolle: "lohn", uebergabeAm: iso(10 * 60e3) }]), "refus", undefined],
    "FORGÉ · tâche neuve (restaurée) au format forgé": [S([]), S([todo("t4", { uebergabeAm: "30.11.2026" })]), "refus", undefined],
  };
}
async function matrix(upsert = false, texte = null) {
  const o = {};
  for (const [k, [vor, nach]] of Object.entries(FAELLE)) {
    const r = await schreibe(vor, nach, upsert);
    o[k] = { v: r.v, ue: uebergabe(r.doc, nach.todos[0].id) };
    if (texte) texte[k] = r.roh;
  }
  return o;
}
/** G4-fix2 : le texte que la base doit garder — celui écrit (JSON.stringify), seul l'uebergabeAm neutralisé changé. */
function sollText(nach, soll) {
  const t = nach.todos[0];
  if (soll === "plusAncienne" || soll === t.uebergabeAm) return JSON.stringify(nach);
  const n = { ...t };
  if (soll === undefined) delete n.uebergabeAm; else n.uebergabeAm = soll;
  return JSON.stringify({ ...nach, todos: [n, ...nach.todos.slice(1)] });
}
const TEXTE = { update: {}, upsert: {} };
const md5 = async () => (await q("select md5(prosrc) m from pg_proc where proname = 'app_state_gf03_zuweisen'"))[0].m;
const attr = async () => (await q("select prosecdef, proconfig::text cfg, proacl::text acl from pg_proc where proname = 'app_state_gf03_zuweisen'"))[0];
let rot = {}, gruen = {}, aus = {}, md5Rot, attrRot, md5Gruen;

beforeAll(async () => {
  db = await r32Base({ ohne: [FIX] });
  REJEU = await rejeuBauen();
  const t0 = todo("t1");
  const umgehaengt = (await appSchreibt(S([t0]), { id: "t1", besitzerRolle: "lohn" })).todos;
  const editiert = (await appSchreibt(S(umgehaengt), { id: "t1", titel: "G4 korrigiert" })).todos;
  FAELLE = faelleBauen({ umgehaengt, editiert });
  md5Rot = await md5(); attrRot = await attr();
  await schalter(true);
  rot = { rejeu: await schreibe(REJEU.server, REJEU.nach), rejeuUpsert: await schreibe(REJEU.server, REJEU.nach, true), matrix: await matrix() };
  if (process.env.G4FIX_OHNE !== "1") { await spielen(db, FIX); await spielen(db, FIX); }   // rejouable
  md5Gruen = await md5();
  gruen = { rejeu: await schreibe(REJEU.server, REJEU.nach), rejeuUpsert: await schreibe(REJEU.server, REJEU.nach, true),
    matrix: await matrix(false, TEXTE.update), matrixUpsert: await matrix(true, TEXTE.upsert) };
  await schalter(false);
  aus = { rejeu: await schreibe(REJEU.server, REJEU.nach), matrix: await matrix() };
  await schalter(true);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("G4-fix · réserve 2 — uebergabeAm hors garde : neutralisé, l'écriture passe (198700)", () => {
  it("la vraie fusion à trois voies du rejeu donne B / 10:30 sur une base B / 10:00", () => {
    const { server, nach } = REJEU;
    expect(uebergabe(server, "t1")).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(nach.todos.find((t) => t.id === "t1").besitzerRolle).toBe("lohn");
    expect(server.todos.find((t) => t.id === "t1").besitzerRolle).toBe("lohn");
    expect(Date.parse(uebergabe(nach, "t1")) - Date.parse(uebergabe(server, "t1"))).toBe(30 * 60e3);
    expect(nach.todos.find((t) => t.id === "t9").titel).toBe("G4 offline korrigiert");
  });
  it("SANS 198700 (corps de 198300 = prod) : le rejeu est REFUSÉ et toute l'écriture est perdue (rouge mesuré)", () => {
    expect(md5Rot).toBe(VORHER_MD5);
    for (const r of [rot.rejeu, rot.rejeuUpsert]) {
      expect(r.v).toBe("refus");
      expect(r.doc.todos.find((t) => t.id === "t9").titel).toBe("G4 Aufgabe t9");
    }
  });
  it("AVEC, AN : le rejeu passe — uebergabeAm neutralisé (10:00 du tiers), la correction de t9 et le reste écrits", () => {
    for (const r of [gruen.rejeu, gruen.rejeuUpsert]) {
      expect(r.v).toBe("ok");
      expect(uebergabe(r.doc, "t1")).toBe(uebergabe(REJEU.server, "t1"));
      expect(r.doc.todos.find((t) => t.id === "t9").titel).toBe("G4 offline korrigiert");
      expect(r.doc.todos.find((t) => t.id === "t1").besitzerRolle).toBe("lohn");
      expect(r.doc.ziele).toEqual(REJEU.nach.ziele);
      expect({ ...r.doc, todos: r.doc.todos.map((t) => (t.id === "t1" ? { ...t, uebergabeAm: "·" } : t)) })
        .toEqual({ ...REJEU.nach, todos: REJEU.nach.todos.map((t) => (t.id === "t1" ? { ...t, uebergabeAm: "·" } : t)) });
    }
  });
  it("SANS 198700, AN : le forgé était refusé, l'écrit par l'app passait", () => {
    expect(Object.fromEntries(Object.entries(rot.matrix).map(([k, x]) => [k, x.v])))
      .toEqual(Object.fromEntries(Object.entries(FAELLE).map(([k, [, , e]]) => [k, e])));
  });
  for (const weg of ["matrix", "matrixUpsert"]) {
    it(`AVEC, AN (${weg === "matrix" ? "update" : "upsert"}) : tout passe ; le forgé est inopérant (la base garde la valeur d'avant)`, () => {
      for (const [k, [vor, nach, , erwartet]] of Object.entries(FAELLE)) {
        const x = gruen[weg][k];
        expect(x.v, k).toBe("ok");
        const soll = erwartet === "plusAncienne" ? uebergabe(nach, nach.todos[0].id) : erwartet;
        expect(x.ue, k).toBe(soll);
        if (/^FORGÉ/.test(k)) expect(x.ue, k).toBe(vor.todos.length ? uebergabe(vor, nach.todos[0].id) : undefined);
      }
    });
  }
  it("G4-fix2 · AVEC, AN : le texte écrit est gardé à l'octet (ordre des clés, format), seul l'uebergabeAm neutralisé change", () => {
    const t1 = uebergabe(REJEU.server, "t1");
    const soll = JSON.stringify({ ...REJEU.nach, todos: REJEU.nach.todos.map((t) => (t.id === "t1" ? { ...t, uebergabeAm: t1 } : t)) });
    for (const r of [gruen.rejeu, gruen.rejeuUpsert]) expect(r.roh).toBe(soll);
    for (const w of ["update", "upsert"]) {
      for (const [k, [, nach, , ue]] of Object.entries(FAELLE)) expect(TEXTE[w][k], w + " · " + k).toBe(sollText(nach, ue));
    }
  });
  it("AVEC, AUS : rien n'est jugé ni neutralisé — la base porte ce qui est écrit", () => {
    expect(aus.rejeu.v).toBe("ok");
    expect(aus.rejeu.roh).toBe(JSON.stringify(REJEU.nach));
    expect(uebergabe(aus.rejeu.doc, "t1")).toBe(uebergabe(REJEU.nach, "t1"));
    for (const [k, [, nach]] of Object.entries(FAELLE)) expect(aus.matrix[k], k).toEqual({ v: "ok", ue: uebergabe(nach, nach.todos[0].id) });
  });
  it("droits identiques ; md5 d'après dans l'en-tête ; l'inverse rend le corps de 198300", async () => {
    expect(await attr()).toEqual(attrRot);
    expect(md5Gruen).not.toBe(VORHER_MD5);
    expect(fs.readFileSync("supabase/migrations/" + FIX, "utf8")).toContain(md5Gruen);
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/" + INVERSE, "utf8")));
    expect(await md5()).toBe(VORHER_MD5);
    expect(await attr()).toEqual(attrRot);
  });
});
