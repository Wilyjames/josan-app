// ============================================================
//  12.11.2026 · SMART CH6 — 20261112420200 : la dernière Audit-Probe d'un chantier, rangée côté
//  serveur, sous un vrai Postgres (PGlite), monde team-t2k (comptes INVENTÉS), avec le vrai client
//  (`src/modules/smart/radarRepository.js`) et la vraie probe (`lib/audit/probe.js`).
//  ① AUS (défaut) : 42501 aux deux portes, rien n'est rangé ;
//  ② EIN : le Teamleiter range, la QM et la GF relisent « Radar : <score> %, <n> Lücken » ;
//     le serveur compte lui-même ; un point non évalué est une lacune ; une seule ligne par cible ;
//  ③ gardes : Einsatzleitung, Lohn, MA, inactif, anon → 42501 ; le droit réglable sonder.smart_radar
//     décide (donné → passe, retiré → 42501) ; probe mal formée → 22023 ;
//     seul le verdict est rangé ; table illisible en direct ;
//  ④ la migration : additive, rejouable. Rouge sans 420200 (M_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const KARTE = { "smart.radar_lage": "ein" };
vi.mock("../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE }));
const { radarAblegen, radarLageLesen, radarZusammenfassung } = await import("../../modules/smart/radarRepository.js");
const { auditProbe } = await import("../../lib/audit/probe.js");

export const ABLAGE = "20261112420200_audit_probe_ablage.sql";
const ROT = process.env.M_ROT === "1";
let db;
const QM = { sub: "00000000-0000-4000-8000-000000112601", email: "qm.prueft@t2k.test", drole: "qm", name: "QM Prüft" };
const GF = { sub: "00000000-0000-4000-8000-000000112602", email: "gf.leitet@t2k.test", drole: "chefin", name: "GF Leitet" };
const SUB = { tom: KONTEN.tom.sub, eva: KONTEN.eva.sub, alt: KONTEN.alt.sub, probe: KONTEN.probe.sub, anna: KONTEN.anna.sub, qm: QM.sub, gf: GF.sub };

async function alsKonto(wer, fn) {
  const claims = wer ? { sub: SUB[wer], role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const rpcAls = (wer) => (name, args) => alsKonto(wer, () => db.query(
  `select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`,
  Object.values(args).map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : v)))).then((x) => x.rows[0].r, (e) => { const f = new Error(e.message); f.code = e.code; throw f; });
const code = (p) => p.then(() => "ok", (e) => e.code);
const schalter = (wert) => db.query(
  "insert into public.app_config (key, value) values ('read_from', jsonb_build_object('smart.radar_lage', $1::text)) "
  + "on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('smart.radar_lage', $1::text)", [wert]);
const zeilen = async () => (await db.query("select * from public.audit_probe_ablage order by ziel_id")).rows;

const probeVon = (id, bez, quellen) => auditProbe({ ziel: { art: "akte", id, bezeichnung: bez }, quellen, jetzt: "2026-11-12T08:00:00.000Z" });
const punkte = (o) => ["leistungen", "ln_deckung", "qualifikationen", "einweisung", "kontrolle", "verlauf"].map((punkt) => ({ punkt, gedeckt: o[punkt] ?? null }));

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(ABLAGE);
  db = await weltAufbauen({ ohne: ROT ? [ABLAGE] : [] });
  for (const k of [QM, GF]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [k.sub, k.email, k.drole, k.name]);
  }
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① AUS par défaut", () => {
  it("42501 aux deux portes ; rien n'est rangé", async () => {
    expect(await code(rpcAls("tom")("audit_probe_lage", {}))).toBe("42501");
    expect(await code(rpcAls("tom")("audit_probe_ablegen", { p_ziel_art: "akte", p_ziel_id: "A-1", p_bezeichnung: null, p_punkte: punkte({}) }))).toBe("42501");
    expect(await zeilen()).toEqual([]);
  });
});

describe("② EIN : ranger et relire", () => {
  it("le Teamleiter range la probe de l'Akte ; la QM, la GF et lui lisent le score", async () => {
    await schalter("ein");
    const p = probeVon("A-1", "Baustelle Nord", { verlauf: [{ id: "v1" }] });
    const r = await radarAblegen(p, { rpc: rpcAls("tom") });
    expect(r).toMatchObject({ ziel_art: "akte", ziel_id: "A-1" });
    const gedeckt = p.zeilen.filter((z) => z.gedeckt === true).length;
    expect(r.score).toBe(Math.round((100 * gedeckt) / 6));
    expect(r.luecken).toBe(6 - gedeckt);
    for (const wer of ["qm", "gf", "tom"]) {
      const liste = await radarLageLesen({ rpc: rpcAls(wer) });
      expect(liste).toHaveLength(1);
      expect(radarZusammenfassung(liste)).toMatchObject({ gelesen: true, gemessen: true, score: r.score, luecken: r.luecken, baustellen: 1 });
    }
  });
  it("le serveur compte lui-même ; un point non évalué est une lacune ; une ligne par cible", async () => {
    const rpc = rpcAls("qm");
    expect(await rpc("audit_probe_ablegen", { p_ziel_art: "akte", p_ziel_id: "A-2", p_bezeichnung: "Baustelle Süd", p_punkte: punkte({ leistungen: true, ln_deckung: true, qualifikationen: true, einweisung: false }) }))
      .toEqual({ ziel_art: "akte", ziel_id: "A-2", score: 50, luecken: 3 });
    expect(await rpc("audit_probe_ablegen", { p_ziel_art: "akte", p_ziel_id: "A-2", p_bezeichnung: "Baustelle Süd", p_punkte: punkte({ leistungen: true, ln_deckung: true, qualifikationen: true, einweisung: true, kontrolle: true, verlauf: false }) }))
      .toEqual({ ziel_art: "akte", ziel_id: "A-2", score: 83, luecken: 1 });
    const z = (await zeilen()).filter((x) => x.ziel_id === "A-2");
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ gedeckt: 5, offen: 1, nicht_bewertet: 0, gesamt: 6, score: 83, luecken: 1, gemessen_von: QM.sub });
    // la plus faible d'abord
    expect((await radarLageLesen({ rpc: rpcAls("gf") })).map((x) => x.ziel_id)).toEqual(["A-1", "A-2"]);
  });
});

describe("③ gardes", () => {
  it("Einsatzleitung, Lohn, MA, inactif, anon → 42501", async () => {
    for (const w of ["eva", "probe", "anna", "alt", null]) {
      expect(await code(rpcAls(w)("audit_probe_lage", {})), String(w)).toBe("42501");
      expect(await code(rpcAls(w)("audit_probe_ablegen", { p_ziel_art: "akte", p_ziel_id: "A-3", p_bezeichnung: null, p_punkte: punkte({}) })), String(w)).toBe("42501");
    }
    expect(await radarLageLesen({ rpc: rpcAls("eva") })).toBeNull();
  });
  it("probe mal formée → 22023 ; seul le verdict est rangé ; table illisible en direct", async () => {
    const rpc = rpcAls("tom");
    const ok = punkte({ verlauf: true });
    for (const p of [[], ok.slice(1), [...ok.slice(1), { punkt: "verlauf", gedeckt: "ja" }], [...ok.slice(1), { punkt: "ln_deckung", gedeckt: true }], [...ok.slice(1), { punkt: "geheim", gedeckt: true }]]) {
      expect(await code(rpc("audit_probe_ablegen", { p_ziel_art: "akte", p_ziel_id: "A-4", p_bezeichnung: null, p_punkte: p }))).toBe("22023");
    }
    expect(await code(rpc("audit_probe_ablegen", { p_ziel_art: "person", p_ziel_id: "A-4", p_bezeichnung: null, p_punkte: ok }))).toBe("22023");
    await rpc("audit_probe_ablegen", { p_ziel_art: "akte", p_ziel_id: "A-5", p_bezeichnung: null, p_punkte: ok.map((x) => ({ ...x, text: "Anna Arndt", quellen: ["x"] })) });
    const z = (await zeilen()).find((x) => x.ziel_id === "A-5");
    expect(JSON.stringify(z.punkte)).not.toContain("Anna");
    for (const p of z.punkte) expect(Object.keys(p).sort()).toEqual(["gedeckt", "punkt"]);
    expect(["42501", 0]).toContain(await alsKonto("qm", () => db.query("select count(*)::int r from public.audit_probe_ablage")).then((x) => x.rows[0].r, (e) => e.code));
  });
  it("le droit réglable sonder.smart_radar décide (Rechte-Editor), pas un nom de rôle", async () => {
    const kat = (await db.query("select standard, unentziehbar from public.rechte_katalog where recht = 'sonder.smart_radar'")).rows[0];
    expect(kat.standard).toEqual(["master", "chefin", "teamleiter", "qm", "lnb", "projektmanager"]);
    expect(kat.unentziehbar).toEqual(["master"]);
    expect((await db.query("select rolle::text r from public.role_permissions where permission = 'sonder.smart_radar' order by 1")).rows.map((x) => x.r))
      .toEqual(["administrator", "geschaeftsfuehrung", "ln_manager", "projektmanager", "qualitaetsmanagement", "teamleiter"]);
    // un rôle SANS le droit : refusé ; on le lui donne : il passe
    expect(await code(rpcAls("eva")("audit_probe_lage", {}))).toBe("42501");
    await db.query("insert into public.role_permissions (rolle, permission) values ('einsatzleiter', 'sonder.smart_radar')");
    expect(Array.isArray(await rpcAls("eva")("audit_probe_lage", {}))).toBe(true);
    // un rôle AVEC le droit : on le lui retire : refusé
    await db.query("delete from public.role_permissions where rolle = 'teamleiter' and permission = 'sonder.smart_radar'");
    expect(await code(rpcAls("tom")("audit_probe_lage", {}))).toBe("42501");
    expect(await code(rpcAls("tom")("audit_probe_ablegen", { p_ziel_art: "akte", p_ziel_id: "A-6", p_bezeichnung: null, p_punkte: punkte({}) }))).toBe("42501");
    // remise en l'état du monde de banc
    await db.query("delete from public.role_permissions where rolle = 'einsatzleiter' and permission = 'sonder.smart_radar'");
    await db.query("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.smart_radar')");
    // la migration rejouée ne rend pas un droit retiré (semis au premier passage seulement)
    await db.query("delete from public.role_permissions where rolle = 'projektmanager' and permission = 'sonder.smart_radar'");
    await spielen(db, ABLAGE);
    expect((await db.query("select count(*)::int n from public.role_permissions where rolle = 'projektmanager' and permission = 'sonder.smart_radar'")).rows[0].n).toBe(0);
    await db.query("insert into public.role_permissions (rolle, permission) values ('projektmanager', 'sonder.smart_radar')");
  });
  it("AUS à nouveau : tout se referme, rien n'est effacé", async () => {
    await schalter("aus");
    expect(await code(rpcAls("qm")("audit_probe_lage", {}))).toBe("42501");
    expect((await zeilen()).length).toBeGreaterThan(0);
  });
});

describe("④ la migration", () => {
  it("rejouable, additive, rien pour anon", async () => {
    await spielen(db, ABLAGE);
    const sql = readFileSync(new URL("../../../supabase/migrations/" + ABLAGE, import.meta.url), "utf8");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/\bdrop\s+(table|policy|function)\b/i);
    expect(sql).not.toMatch(/grant[^;]*\banon\b/i);
  });
});
