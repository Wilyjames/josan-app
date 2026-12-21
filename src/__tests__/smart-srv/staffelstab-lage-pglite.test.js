// ============================================================
//  12.11.2026 · SMART CH4 — 20261112420300 : le relais (Staffelstab) visible dans la Lage du profil
//  compétent, sous un vrai Postgres (PGlite), monde team-t2k (comptes INVENTÉS), avec le vrai relais
//  (`lib/assistent/staffelstab.js`) et le vrai client (`src/modules/smart/relaisRepository.js`).
//  ① AUS (défaut) : 42501 aux trois portes, rien n'est rangé, le client n'appelle rien ;
//  ② EIN : Eva (Einsatzleitung) relaie à la Verwaltung → la ligne « wartet auf dich » est dans la Lage
//     de la Verwaltung ; la Verwaltung répond → la ligne se ferme chez elle, la réponse se lit chez Eva ;
//  ③ le MA demande aussi ; un autre profil ne voit pas la question et ne peut pas répondre ;
//     inactif, anon → 42501 ; relais mal formé → 22023 ; une seule réponse ;
//  ④ la migration : additive, rejouable. Rouge sans 420300 (M_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const KARTE = {};
vi.mock("../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE }));
const { relaisStellen, relaisBeantworten, relaisLageLesen } = await import("../../modules/smart/relaisRepository.js");
const { relaisVorschlagen, relaisAntworten } = await import("../../lib/assistent/staffelstab.js");

export const RELAIS = "20261112420300_smart_relais.sql";
const ROT = process.env.M_ROT === "1";
let db;
const VW = { sub: "00000000-0000-4000-8000-000000112701", email: "vera.verwaltung@t2k.test", drole: "verwaltung", name: "Vera Verwaltung" };
const SUB = { tom: KONTEN.tom.sub, eva: KONTEN.eva.sub, alt: KONTEN.alt.sub, anna: KONTEN.anna.sub, vera: VW.sub };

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
  "insert into public.app_config (key, value) values ('read_from', jsonb_build_object('smart.staffelstab_lage', $1::text)) "
  + "on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('smart.staffelstab_lage', $1::text)", [wert]);
const zahl = async () => (await db.query("select count(*)::int n from public.smart_relais")).rows[0].n;

// Le vrai relais : Eva n'a pas le droit sur l'écran des Stammdaten → la question part à la Verwaltung.
const vorschlag = (profil, frage) => relaisVorschlagen(null, { profil, refus: { code: "kein_recht" }, besitzer: "verwaltung", frage, fakten: [] });

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(RELAIS);
  db = await weltAufbauen({ ohne: ROT ? [RELAIS] : [] });
  await db.query("insert into auth.users (id, email) values ($1, $2)", [VW.sub, VW.email]);
  await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [VW.sub, VW.email, VW.drole, VW.name]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① AUS par défaut", () => {
  it("42501 aux trois portes ; rien n'est rangé ; le client n'appelle rien", async () => {
    expect(await code(rpcAls("eva")("smart_relais_lage", {}))).toBe("42501");
    expect(await code(rpcAls("eva")("smart_relais_stellen", { p_id: "assistent-relais:x", p_an_profil: "verwaltung", p_frage: "?" }))).toBe("42501");
    expect(await code(rpcAls("vera")("smart_relais_beantworten", { p_id: "assistent-relais:x", p_antwort: "ok" }))).toBe("42501");
    let gerufen = 0;
    expect(await relaisStellen(vorschlag("einsatzleiter", "Adresse?").meldung, { rpc: async () => { gerufen += 1; } })).toBeUndefined();
    expect(gerufen).toBe(0);
    expect(await zahl()).toBe(0);
  });
});

describe("② EIN : l'aller et le retour", () => {
  it("la question d'Eva attend dans la Lage de la Verwaltung ; la réponse revient dans la Lage d'Eva", async () => {
    await schalter("ein"); KARTE["smart.staffelstab_lage"] = "ein";
    const v = vorschlag("einsatzleiter", "Welche Adresse hat die Baustelle Nord?");
    expect(v.meldung.an).toBe("dispo:verwaltung");
    expect(await relaisStellen(v.meldung, { rpc: rpcAls("eva") })).toEqual({ id: v.meldung.id, an_profil: "verwaltung", offen: true });
    // rejouer ne double rien
    await relaisStellen(v.meldung, { rpc: rpcAls("eva") });
    expect(await zahl()).toBe(1);

    const beiVera = await relaisLageLesen({ rpc: rpcAls("vera") });
    expect(beiVera.wartet.map((x) => [x.von_profil, x.frage])).toEqual([["einsatzleiter", "Welche Adresse hat die Baustelle Nord?"]]);
    const beiEva = await relaisLageLesen({ rpc: rpcAls("eva") });
    expect(beiEva.wartet).toEqual([]);
    expect(beiEva.meine).toHaveLength(1);
    expect(beiEva.meine[0].beantwortet_am).toBeNull();

    // La cloche de Vera répond (la porte d'aujourd'hui), puis ferme la ligne.
    const antwort = relaisAntworten(v.meldung, "Hauptstraße 1", { profil: "verwaltung" });
    expect(antwort.ref.relais).toBe(v.meldung.id);
    expect(await relaisBeantworten(v.meldung, "Hauptstraße 1", { rpc: rpcAls("vera") })).toEqual({ id: v.meldung.id, beantwortet: 1 });
    expect((await relaisLageLesen({ rpc: rpcAls("vera") })).wartet).toEqual([]);
    const danach = await relaisLageLesen({ rpc: rpcAls("eva") });
    expect(danach.meine[0]).toMatchObject({ an_profil: "verwaltung", antwort: "Hauptstraße 1" });
    expect(danach.meine[0].beantwortet_am).toBeTruthy();
    // une seule réponse
    expect(await relaisBeantworten(v.meldung, "Andere Antwort", { rpc: rpcAls("vera") })).toEqual({ id: v.meldung.id, beantwortet: 0 });
    expect((await relaisLageLesen({ rpc: rpcAls("eva") })).meine[0].antwort).toBe("Hauptstraße 1");
  });
});

describe("③ seize profils, et seulement le bon", () => {
  it("le MA demande ; le Teamleiter ne voit pas la question de la Verwaltung et ne peut pas y répondre", async () => {
    const v = vorschlag("mitarbeiter", "Wo finde ich meinen Vertrag?");
    expect((await relaisStellen(v.meldung, { rpc: rpcAls("anna") })).offen).toBe(true);
    expect((await relaisLageLesen({ rpc: rpcAls("vera") })).wartet.map((x) => x.von_profil)).toEqual(["mitarbeiter"]);
    expect((await relaisLageLesen({ rpc: rpcAls("tom") })).wartet).toEqual([]);
    expect(await code(rpcAls("tom")("smart_relais_beantworten", { p_id: v.meldung.id, p_antwort: "x" }))).toBe("42501");
    expect((await relaisLageLesen({ rpc: rpcAls("tom") })).meine).toEqual([]);
  });
  it("inactif, anon → 42501 ; mal formé → 22023 ; la table est illisible en direct", async () => {
    for (const w of ["alt", null]) expect(await code(rpcAls(w)("smart_relais_lage", {})), String(w)).toBe("42501");
    const rpc = rpcAls("eva");
    expect(await code(rpc("smart_relais_stellen", { p_id: "", p_an_profil: "verwaltung", p_frage: "?" }))).toBe("22023");
    expect(await code(rpc("smart_relais_stellen", { p_id: "assistent-relais:y", p_an_profil: "niemand", p_frage: "?" }))).toBe("22023");
    expect(await code(rpc("smart_relais_stellen", { p_id: "assistent-relais:y", p_an_profil: "einsatzleiter", p_frage: "?" }))).toBe("22023");
    expect(await code(rpc("smart_relais_stellen", { p_id: "assistent-relais:y", p_an_profil: "verwaltung", p_frage: " " }))).toBe("22023");
    expect(await code(rpcAls("vera")("smart_relais_beantworten", { p_id: "assistent-relais:gibtsnicht", p_antwort: "x" }))).toBe("22023");
    expect(["42501", 0]).toContain(await alsKonto("vera", () => db.query("select count(*)::int r from public.smart_relais")).then((x) => x.rows[0].r, (e) => e.code));
  });
  it("AUS à nouveau : tout se referme, rien n'est effacé", async () => {
    await schalter("aus");
    expect(await code(rpcAls("vera")("smart_relais_lage", {}))).toBe("42501");
    expect(await zahl()).toBe(2);
  });
});

describe("④ la migration", () => {
  it("rejouable, additive, rien pour anon", async () => {
    await spielen(db, RELAIS);
    const sql = readFileSync(new URL("../../../supabase/migrations/" + RELAIS, import.meta.url), "utf8");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/\bdrop\s+(table|policy|function)\b/i);
    expect(sql).not.toMatch(/grant[^;]*\banon\b/i);
  });
});
