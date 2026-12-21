// ============================================================
//  12.11.2026 · SMART JA8 — 20261112420500 : Josan apprend des refus, côté serveur, sous un vrai
//  Postgres (PGlite), monde team-t2k (comptes INVENTÉS), avec le vrai client
//  (`src/modules/assistent/lernenRepository.js`) et les vraies familles de questions (FRAGEN).
//  ① AUS (défaut) : 42501 aux trois portes ; le client n'appelle rien ; les exemples restent l'objet d'origine ;
//  ② EIN : trois « nein » sur trois questions d'une famille → la famille descend en fin des exemples ;
//     lu sur un deuxième appareil du même compte ; un avis changé en « ja » la fait remonter ;
//     « Rückgängig » remet le compte à zéro (rien n'est effacé) ;
//  ③ 0 fuite : un autre compte ne voit rien ; un compte ne parle pas pour un autre profil ; le MA aussi ;
//     inactif, anon → 42501 ; avis inconnu → 22023 ;
//  ④ la migration : additive, rejouable. Rouge sans 420500 (M_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const KARTE = {};
vi.mock("../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE }));
const { lernenLesen, lernenMerken, lernenZuruecksetzen, beispieleOrdnen, weniger } = await import("../../modules/assistent/lernenRepository.js");
const { FRAGEN } = await import("../../lib/assistent/faktenraum.js");

export const LERNEN = "20261112420500_josan_rueckmeldung.sql";
const ROT = process.env.M_ROT === "1";
let db;
const SUB = { tom: KONTEN.tom.sub, eva: KONTEN.eva.sub, alt: KONTEN.alt.sub, anna: KONTEN.anna.sub };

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
  "insert into public.app_config (key, value) values ('read_from', jsonb_build_object('josan.lernen', $1::text)) "
  + "on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('josan.lernen', $1::text)", [wert]);

const IDS = Object.keys(FRAGEN);
const [A, B, C] = IDS;   // trois vraies familles

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(LERNEN);
  expect(IDS.length).toBeGreaterThanOrEqual(3);
  db = await weltAufbauen({ ohne: ROT ? [LERNEN] : [] });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① AUS par défaut", () => {
  it("42501 aux trois portes ; le client n'appelle rien ; les exemples restent l'objet d'origine", async () => {
    expect(await code(rpcAls("tom")("josan_rueckmeldung_lesen", { p_profil: "teamleiter" }))).toBe("42501");
    expect(await code(rpcAls("tom")("josan_rueckmeldung_setzen", { p_profil: "teamleiter", p_familie: A, p_frage: "x", p_urteil: "nicht_hilfreich" }))).toBe("42501");
    expect(await code(rpcAls("tom")("josan_rueckmeldung_zuruecksetzen", { p_profil: "teamleiter", p_familie: A }))).toBe("42501");
    let n = 0; const rpc = async () => { n += 1; };
    expect(await lernenMerken({ profil: "teamleiter", familie: A, frage: "x", urteil: "nicht_hilfreich" }, { rpc })).toBeUndefined();
    expect(await lernenLesen("teamleiter", { rpc })).toBeUndefined();
    expect(n).toBe(0);
    const liste = [A, B, C];
    expect(beispieleOrdnen(liste, undefined)).toBe(liste);
  });
});

describe("② EIN : apprendre, sur tous les appareils du compte", () => {
  it("trois « nein » dans une famille → elle descend ; un deuxième appareil le lit", async () => {
    await schalter("ein"); KARTE["josan.lernen"] = "ein";
    const geraet1 = rpcAls("tom");
    for (const f of ["Frage eins", "Frage zwei"]) await lernenMerken({ profil: "teamleiter", familie: A, frage: f, urteil: "nicht_hilfreich" }, { rpc: geraet1 });
    // deux refus : rien ne bouge encore
    expect(beispieleOrdnen([A, B, C], await lernenLesen("teamleiter", { rpc: geraet1 }))).toEqual([A, B, C]);
    // le même avis rejoué sur la même question ne compte qu'une fois
    await lernenMerken({ profil: "teamleiter", familie: A, frage: "  frage ZWEI ", urteil: "nicht_hilfreich" }, { rpc: geraet1 });
    expect(weniger(await lernenLesen("teamleiter", { rpc: geraet1 }))).toEqual([]);
    const s3 = await lernenMerken({ profil: "teamleiter", familie: A, frage: "Frage drei", urteil: "nicht_hilfreich" }, { rpc: geraet1 });
    expect(s3.find((x) => x.familie === A)).toMatchObject({ nein: 3, hilfreich: 0 });
    const geraet2 = rpcAls("tom");   // un autre appareil, le même compte
    const stand = await lernenLesen("teamleiter", { rpc: geraet2 });
    expect(weniger(stand)).toEqual([A]);
    expect(beispieleOrdnen([A, B, C], stand)).toEqual([B, C, A]);   // rien n'est retiré, A passe en fin
  });
  it("un avis changé en « ja » fait remonter la famille", async () => {
    await lernenMerken({ profil: "teamleiter", familie: A, frage: "Frage drei", urteil: "hilfreich" }, { rpc: rpcAls("tom") });
    const stand = await lernenLesen("teamleiter", { rpc: rpcAls("tom") });
    expect(stand.find((x) => x.familie === A)).toMatchObject({ nein: 2, hilfreich: 1 });
    expect(beispieleOrdnen([A, B, C], stand)).toEqual([A, B, C]);
  });
  it("« Rückgängig » remet à zéro sans rien effacer ; les refus suivants recomptent", async () => {
    for (const f of ["Frage drei", "Frage vier"]) await lernenMerken({ profil: "teamleiter", familie: A, frage: f, urteil: "nicht_hilfreich" }, { rpc: rpcAls("tom") });
    expect(weniger(await lernenLesen("teamleiter", { rpc: rpcAls("tom") }))).toEqual([A]);
    const vor = (await db.query("select count(*)::int n from public.josan_rueckmeldung")).rows[0].n;
    const s = await lernenZuruecksetzen({ profil: "teamleiter", familie: A }, { rpc: rpcAls("tom") });
    expect(weniger(s)).toEqual([]);
    expect((await db.query("select count(*)::int n from public.josan_rueckmeldung")).rows[0].n).toBe(vor);
    for (const f of ["Frage fünf", "Frage sechs", "Frage sieben"]) await lernenMerken({ profil: "teamleiter", familie: A, frage: f, urteil: "nicht_hilfreich" }, { rpc: rpcAls("tom") });
    expect(weniger(await lernenLesen("teamleiter", { rpc: rpcAls("tom") }))).toEqual([A]);
  });
});

describe("③ 0 fuite, seize profils", () => {
  it("Eva ne voit rien de Tom ; Tom ne parle pas pour un autre profil", async () => {
    expect(await lernenLesen("einsatzleiter", { rpc: rpcAls("eva") })).toEqual([]);
    expect(await code(rpcAls("tom")("josan_rueckmeldung_lesen", { p_profil: "einsatzleiter" }))).toBe("42501");
    expect(await code(rpcAls("tom")("josan_rueckmeldung_setzen", { p_profil: "lohn", p_familie: B, p_frage: "x", p_urteil: "nicht_hilfreich" }))).toBe("42501");
    expect(["42501", 0]).toContain(await alsKonto("eva", () => db.query("select count(*)::int r from public.josan_rueckmeldung")).then((x) => x.rows[0].r, (e) => e.code));
  });
  it("le Mitarbeiter apprend aussi, sous « mitarbeiter »", async () => {
    for (const f of ["a", "b", "c"]) await lernenMerken({ profil: "mitarbeiter", familie: B, frage: f, urteil: "nicht_hilfreich" }, { rpc: rpcAls("anna") });
    expect(weniger(await lernenLesen("mitarbeiter", { rpc: rpcAls("anna") }))).toEqual([B]);
    expect(weniger(await lernenLesen("teamleiter", { rpc: rpcAls("tom") }))).toEqual([A]);
  });
  it("inactif, anon → 42501 ; avis inconnu, question vide → 22023", async () => {
    expect(await code(rpcAls("alt")("josan_rueckmeldung_lesen", { p_profil: "verwaltung" }))).toBe("42501");
    expect(await code(rpcAls(null)("josan_rueckmeldung_lesen", { p_profil: "teamleiter" }))).toBe("42501");
    expect(await code(rpcAls("tom")("josan_rueckmeldung_setzen", { p_profil: "teamleiter", p_familie: A, p_frage: "x", p_urteil: "vielleicht" }))).toBe("22023");
    expect(await code(rpcAls("tom")("josan_rueckmeldung_setzen", { p_profil: "teamleiter", p_familie: A, p_frage: "  ", p_urteil: "hilfreich" }))).toBe("22023");
  });
  it("AUS à nouveau : tout se referme, rien n'est effacé", async () => {
    await schalter("aus"); delete KARTE["josan.lernen"];
    expect(await code(rpcAls("tom")("josan_rueckmeldung_lesen", { p_profil: "teamleiter" }))).toBe("42501");
    expect((await db.query("select count(*)::int n from public.josan_rueckmeldung")).rows[0].n).toBeGreaterThan(0);
  });
});

describe("④ la migration", () => {
  it("rejouable, additive, rien pour anon", async () => {
    await spielen(db, LERNEN);
    const sql = readFileSync(new URL("../../../supabase/migrations/" + LERNEN, import.meta.url), "utf8");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/\bdrop\s+(table|policy|function)\b/i);
    expect(sql).not.toMatch(/grant[^;]*\banon\b/i);
  });
});
