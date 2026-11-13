// ============================================================
//  M1.ba-01 · 12.11.2026 — UNTERKUNFT « Problem melden » DEVIENT UN CAS : les droits du magasin
//  state:unterkunft_probleme (migration 20261113432200, ex-418420), au banc PGlite, sur le modèle de r35 (Fahrgemeinschaft).
//   ① le MA lit SES signalements seulement, par les deux chemins (ligne cachée → part) ;
//   ② il AJOUTE le sien (« hängt an ») ; ceux des autres restent ;
//   ③ il ne peut ni signaler au nom d'un autre, ni clore, ni changer, ni retirer ;
//   ④ les profils qui tiennent l'Unterkunft (unterkunft, verwaltung, einsatzleiter, master) lisent tout et ferment un cas ;
//      un profil Dispo sans le domaine (kraftstoff) n'écrit pas ;
//   ⑤ ROUGE SANS LE FICHIER : le MA lit la clé entière (les signalements des autres).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261113432200_m1_unterkunft_probleme_fall.sql";
const KEY = "state:unterkunft_probleme";
const MA1 = "00000000-0000-4000-8000-00000ba01001";
const UK = "00000000-0000-4000-8000-00000ba01002";
const KS = "00000000-0000-4000-8000-00000ba01003";
const MASTER = "00000000-0000-4000-8000-00000ba01004";
const WERT = { probleme: [
  { id: "u1", unterkunftId: "h-1", haus: "Haus Linde", text: "Anna Muster: Heizung aus", status: "offen", maId: "m-1", von: "Anna Muster", ts: "2026-11-10T08:00:00Z" },
  { id: "u2", unterkunftId: "h-2", haus: "Haus Birke", text: "Bert Beispiel: Schlüssel fehlt", status: "offen", maId: "m-2", von: "Bert Beispiel", ts: "2026-11-10T09:00:00Z" }] };

async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || (f !== MIGRATION && f !== "20261103180290_s1_schalter_ein.sql")) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'anna@ba01uk.test'), ($2, 'uk@ba01uk.test'), ($3, 'ks@ba01uk.test'), ($4, 'master@ba01uk.test')", [MA1, UK, KS, MASTER]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@ba01uk.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'uk@ba01uk.test', 'dispo', 'unterkunft'), ($2, 'ks@ba01uk.test', 'dispo', 'kraftstoff'), ($3, 'master@ba01uk.test', 'dispo', 'master')", [UK, KS, MASTER]);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }] })]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [KEY, JSON.stringify(WERT)]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  const liest = (sub) => als(sub, async () => {
    const z = await q("select value, version from public.app_state where key = $1", [KEY]);
    if (z.length) return { wert: JSON.parse(z[0].value), version: Number(z[0].version), ganz: true };
    const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [KEY]);
    return r && r.value != null ? { wert: JSON.parse(r.value), version: Number(r.version), ganz: false } : null;
  });
  const schreibtEigen = async (sub, neu, version) => { try { await als(sub, () => q("select public.app_state_eigen_schreiben($1, $2, $3) r", [KEY, JSON.stringify(neu), version])); return null; } catch (e) { return e; } };
  const schreibtZeile = async (sub, neu) => { try {
    const n = await als(sub, () => q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key", [KEY, JSON.stringify(neu)]));
    return n.length ? null : new Error("0 Zeilen"); } catch (e) { return e; } };
  const voll = async () => JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);
  return { db, q, liest, schreibtEigen, schreibtZeile, voll };
}

let A, OHNE;
beforeAll(async () => { [A, OHNE] = await Promise.all([bauen(true), bauen(false)]); }, 600000);
afterAll(async () => { if (A) await A.db.close(); if (OHNE) await OHNE.db.close(); });

describe("Unterkunft-Probleme · le magasin du cas (droits serveur)", () => {
  it("① le MA lit SES signalements seulement (la ligne lui est cachée, la part ne porte que u1)", async () => {
    const r = await A.liest(MA1);
    expect(r).toBeTruthy();
    expect(r.ganz).toBe(false);
    expect(r.wert.probleme.map((p) => p.id)).toEqual(["u1"]);
    expect(JSON.stringify(r.wert)).not.toContain("Bert Beispiel");
  });

  it("⑤ ROUGE SANS LE FICHIER : le MA lit la clé entière, avec le signalement de Bert", async () => {
    const r = await OHNE.liest(MA1);
    expect(JSON.stringify(r && r.wert)).toContain("Bert Beispiel");
  });

  it("② le MA ajoute son signalement : il s'accroche, celui de Bert reste intact", async () => {
    const r = await A.liest(MA1);
    const neu = { probleme: [...r.wert.probleme, { id: "u9", unterkunftId: "h-1", haus: "Haus Linde", text: "Anna Muster: Fenster klemmt", status: "offen", maId: "m-1", von: "Anna Muster", ts: "2026-11-12T07:00:00Z" }] };
    expect(await A.schreibtEigen(MA1, neu, r.version)).toBeNull();
    const v = await A.voll();
    expect(v.probleme.map((p) => p.id)).toEqual(["u1", "u2", "u9"]);
    expect(v.probleme[1]).toEqual(WERT.probleme[1]);
  });

  it("③ au nom d'un autre (maId m-2) : refusé, rien n'entre", async () => {
    const r = await A.liest(MA1);
    const neu = { probleme: [...r.wert.probleme, { id: "u8", text: "falsch", status: "offen", maId: "m-2", von: "Bert Beispiel" }] };
    expect(await A.schreibtEigen(MA1, neu, r.version)).toBeTruthy();
    expect((await A.voll()).probleme.map((p) => p.id)).not.toContain("u8");
  });

  it("③ le MA ne clôt pas son propre cas (statut erledigt) et n'en retire aucun", async () => {
    const r = await A.liest(MA1);
    const zu = { probleme: r.wert.probleme.map((p) => (p.id === "u1" ? { ...p, status: "erledigt", antwort: "selbst" } : p)) };
    expect(await A.schreibtEigen(MA1, zu, r.version)).toBeTruthy();
    const weg = { probleme: r.wert.probleme.filter((p) => p.id !== "u1") };
    expect(await A.schreibtEigen(MA1, weg, r.version)).toBeTruthy();
    expect((await A.voll()).probleme.find((p) => p.id === "u1").status).toBe("offen");
  });

  it("③ un signalement neuf déjà « erledigt » n'entre pas (neu = statut offen)", async () => {
    const r = await A.liest(MA1);
    const neu = { probleme: [...r.wert.probleme, { id: "u7", text: "Anna Muster: schon erledigt", status: "erledigt", maId: "m-1", von: "Anna Muster" }] };
    expect(await A.schreibtEigen(MA1, neu, r.version)).toBeTruthy();
    expect((await A.voll()).probleme.map((p) => p.id)).not.toContain("u7");
  });

  it("④ le profil Unterkunft et le master lisent tout ; l'Unterkunft clôt un cas avec sa réponse", async () => {
    for (const wer of [UK, MASTER]) { const r = await A.liest(wer); expect(r.ganz).toBe(true); expect(r.wert).toEqual(await A.voll()); }
    const v = await A.voll();
    const zu = { probleme: v.probleme.map((p) => (p.id === "u2" ? { ...p, status: "erledigt", antwort: "Schlüssel liegt beim Hausmeister", erledigtAm: "2026-11-12T08:00:00Z" } : p)) };
    expect(await A.schreibtZeile(UK, zu)).toBeNull();
    expect((await A.voll()).probleme.find((p) => p.id === "u2").status).toBe("erledigt");
  });

  it("④ un profil Dispo sans le domaine Unterkunft (kraftstoff) n'écrit pas la clé", async () => {
    const v = await A.voll();
    const falsch = { probleme: v.probleme.map((p) => ({ ...p, status: "erledigt" })) };
    expect(await A.schreibtZeile(KS, falsch)).toBeTruthy();
    expect((await A.voll()).probleme.some((p) => p.status === "offen")).toBe(true);
  });
});
