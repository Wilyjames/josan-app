// @vitest-environment node
// 23.12.2026 · A5 — la cloche d'un message privé écrit depuis une Baustelle (20261223540000).
// Toutes les migrations dans PGlite, appels sous le rôle authenticated du compte. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { direktKonvId } from "../../modules/chat/logic.js";

const NAME = "20261223540000_a5_glocke_privat_baustelle_1223";
const HIN = fs.readFileSync(path.join(MIG, NAME + ".sql"), "utf8");
// Z5 23.12 : 20261223673100 (das Datum der Glocke) liegt über dieser Migration; zurück geht es in umgekehrter Reihenfolge.
const RETOUR = fs.readFileSync(path.join(MIG, "..", "rollback", "20261223673100_z5_glocke_datum_deutsch_1223_inverse.sql"), "utf8") + "\n" + fs.readFileSync(path.join(MIG, "..", "rollback", NAME + "_inverse.sql"), "utf8");
const P = {
  alba: { id: "00000000-0000-4000-8000-0000a5000001", ma: "a5-ma-1", uuid: "00000000-0000-4000-8000-0000a500f001", name: "Alba Probemann" },
  joerg: { id: "00000000-0000-4000-8000-0000a5000002", ma: "a5-ma-2", uuid: "00000000-0000-4000-8000-0000a500f002", name: "Jörg Müßig-Probe" },
  enno: { id: "00000000-0000-4000-8000-0000a5000003", ma: "a5-ma-3", uuid: "00000000-0000-4000-8000-0000a500f003", name: "Enno Drittmann" },
  fern: { id: "00000000-0000-4000-8000-0000a5000004", ma: "a5-ma-4", uuid: "00000000-0000-4000-8000-0000a500f004", name: "Fanny Fernprobe" },
};
// Alba au lundi, Jörg au mercredi, Enno au lundi : Baustelle 0. Fanny : Baustelle 1.
const zeile = (tag, p, kuerzel) => Array.from({ length: 7 }, (_, d) => (d === tag ? ["150 SA", p.name, "", "", p.ma, kuerzel] : ["", "", "", ""]));
const WOCHE = { tag: "KW-A5", monday: "2026-12-20T23:00:00.000Z", blocks: [
  { a: "", t: Array(7).fill("BS Probe"), p: [zeile(0, P.alba, ""), zeile(2, P.joerg, ""), zeile(0, P.enno, "")] },
  { a: "", t: Array(7).fill("BS Fern"), p: [zeile(0, P.fern, "")] },
] };
const FADEN = direktKonvId("b_kw-a5_b0", P.alba.name, P.joerg.name);
let db, lfd = 0;

async function als(wer, sql, werte) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: wer.id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, werte)).rows; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const glocke = (an, faden = FADEN, mehr = {}) => ({ id: `chat:${faden}:m${++lfd}:ma:${an.ma}`, an: "ma:" + an.ma, typ: "chat_nachricht", titel: "frei", text: "frei", prioritaet: "kritisch", ...mehr });
const sende = async (von, g) => { try { await als(von, "select public.glocke_senden($1::jsonb)", [JSON.stringify([g])]); return "ok"; } catch (e) { return String(e.code || e.message); } };
const zeilen = async (g) => (await db.query("select e.source_key, n.titel, n.text, n.prioritaet from public.notifications n left join public.mitarbeiter e on e.id = (select p.mitarbeiter_uuid from public.profiles p where p.id = n.empfaenger_id) where n.quelle_id = $1", [g.id])).rows;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const k of Object.values(P)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.id, k.ma + "@a5.test"]);
    await db.query("insert into public.mitarbeiter (id, source_key, name) values ($1, $2, $3)", [k.uuid, k.ma, k.name]);
    await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, 'mitarbeiter', $3, $4)", [k.id, k.ma + "@a5.test", k.ma, k.uuid]);
  }
  await db.query("insert into public.app_state (key, value) values ('plan:week:KW-A5', $1)", [JSON.stringify(WOCHE)]);
}, 300000);
afterAll(async () => { if (db) await db.close().catch(() => {}); });

describe("A5 · message privé depuis une Baustelle", () => {
  it("avant (retour joué) : refusé 42501, aucune cloche — le défaut", async () => {
    await db.exec(RETOUR);
    const g = glocke(P.joerg);
    expect(await sende(P.alba, g)).toBe("42501");
    expect(await zeilen(g)).toEqual([]);
    await db.exec(HIN); await db.exec(HIN);   // rejouable
  });
  it("après : UNE cloche, au seul destinataire, rédigée par le serveur, même renvoyée", async () => {
    const g = glocke(P.joerg);
    expect(await sende(P.alba, g)).toBe("ok");
    expect(await sende(P.alba, g)).toBe("ok");
    expect(await zeilen(g)).toEqual([{ source_key: P.joerg.ma, titel: "Neue Nachricht: Alba Probemann", text: "Alba Probemann hat dir privat geschrieben.", prioritaet: "wichtig" }]);
  });
  it("la réponse sonne dans l'autre sens (umlauts et ß dans le nom)", async () => {
    const g = glocke(P.alba);
    expect(await sende(P.joerg, g)).toBe("ok");
    expect(await zeilen(g)).toHaveLength(1);
  });
  for (const [titel, von, g] of [
    ["un tiers de la même Baustelle ne sonne pas dans un fil qui n'est pas le sien", P.enno, () => glocke(P.joerg)],
    ["le fil de deux autres ne sonne pas chez un tiers", P.alba, () => glocke(P.enno)],
    ["le destinataire n'est pas sur cette Baustelle", P.alba, () => glocke(P.fern, direktKonvId("b_kw-a5_b0", P.alba.name, P.fern.name))],
    ["l'émetteur n'est pas sur cette Baustelle", P.fern, () => glocke(P.alba, direktKonvId("b_kw-a5_b0", P.alba.name, P.fern.name))],
    ["semaine inconnue", P.alba, () => glocke(P.joerg, direktKonvId("b_kw-weg_b0", P.alba.name, P.joerg.name))],
    ["Baustelle inconnue", P.alba, () => glocke(P.joerg, direktKonvId("b_kw-a5_b9", P.alba.name, P.joerg.name))],
    ["autre type de cloche", P.alba, () => glocke(P.joerg, FADEN, { typ: "mitteilung" })],
  ]) it("refusé : " + titel, async () => {
    const c = g();
    expect(await sende(von, c)).toBe("42501");
    expect(await zeilen(c)).toEqual([]);
  });
  it("la fonction reste interne, et un corps inconnu arrête la migration", async () => {
    const r = (await db.query("select has_function_privilege('authenticated', 'public.glocke_kollegen_sachverhalt(text, text, text, text[], text)', 'execute') a")).rows[0];
    expect(r.a).toBe(false);
    const i = HIN.lastIndexOf("create or replace function"); const fremd = HIN.slice(i).replace("'Ein Kollege'", "'Jemand'");
    await db.exec(fremd);
    await expect(db.exec(HIN)).rejects.toThrow(/unbekannten Stand/);
    await expect(db.exec(RETOUR)).rejects.toThrow(/unbekannten Stand/);
  });
});
