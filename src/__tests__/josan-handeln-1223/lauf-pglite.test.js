// S2-HANDELN (23.12.2026) — 20261223302000 sur un vrai Postgres (PGlite) : un brouillon ne se prend qu'une fois par compte ; et le vrai
// client (laufNehmen) contre ce serveur ; le vrai déménagement des ordres permanents de l'appareil vers le compte.
import { it, expect, beforeAll, afterAll, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { welt, schalter, rpcAls, code, sqlDatei, KLE } from "./_welt.js";

const KARTE = {};
vi.mock("../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE);
const { laufNehmen, laufMelden, NEHMEN_REFUS, dauerUmziehen, dauerKonto, mussEinmal, dauerBefehl } = await import("../../modules/assistent/handelnKonto.js");

const DATEI = "20261223302000_josan_lauf_einmal_1223";
let db;
beforeAll(async () => { db = await welt(); }, 600000);
afterAll(async () => { await db?.close(); });

it("clé AUS : le serveur refuse, le client n'appelle rien", async () => {
  expect(await code(rpcAls(db, "tom")("josan_lauf_nehmen", { p_schluessel: "auf-1" }))).toBe("42501");
  const rpc = vi.fn();
  expect(await laufNehmen("auf-1", "x", { rpc })).toBeNull();
  await laufMelden("auf-1", true, null, { rpc });
  expect(rpc).not.toHaveBeenCalled();
  expect(dauerBefehl("Jeden Freitag um 15 Uhr: bereite die LN der Woche vor")).toBeNull();
});
it("clé AN : le premier appareil prend, le second lit « schon beantwortet » ; un autre compte a ses propres ordres", async () => {
  await schalter(db, { [KLE]: "an", "smart.dauerauftrag_server": "ein" });
  Object.assign(KARTE, { [KLE]: "an", "smart.dauerauftrag_server": "ein" });
  const tom = rpcAls(db, "tom");
  const beide = await Promise.all([laufNehmen("auf-1", "Erinnern", { rpc: tom })]);
  expect(beide).toEqual([null]);
  expect(await laufNehmen("auf-1", "Erinnern", { rpc: tom })).toBe(NEHMEN_REFUS.schon);
  expect(await laufNehmen("auf-1", "Erinnern", { rpc: rpcAls(db, "eva") })).toBeNull();
  await laufMelden("auf-1", false, "Tür zu", { rpc: tom }); await laufMelden("auf-1", true, null, { rpc: tom });
  expect((await db.query("select ok, ausgang_text from public.josan_lauf where titel = 'Erinnern' and gemeldet_am is not null")).rows).toEqual([{ ok: false, ausgang_text: "Tür zu" }]);
  expect(await code(tom("josan_lauf_nehmen", { p_schluessel: " " }))).toBe("22023");
  expect(await code(rpcAls(db, null)("josan_lauf_nehmen", { p_schluessel: "a" }))).toBe("42501");
  expect(await code(rpcAls(db, "alt")("josan_lauf_nehmen", { p_schluessel: "a" }))).toBe("42501");
});
it("le serveur se tait : rien ne part ; migration pas posée : comme hier", async () => {
  expect(await laufNehmen("auf-2", "x", { rpc: async () => { throw new TypeError("Failed to fetch"); } })).toBe(NEHMEN_REFUS.stumm);
  expect(await laufNehmen("auf-2", "x", { rpc: async () => { throw Object.assign(new Error("x"), { code: "PGRST202" }); } })).toBeNull();
  expect(mussEinmal({ schritte: [{ porte: "gehZu" }] })).toBe(false);
  expect(mussEinmal({ schritte: [{ porte: "sende" }] })).toBe(true);
});
it("les ordres permanents de l'appareil passent sur le compte une fois, ceux de SA personne seulement, la pause gardée", async () => {
  const s = new Map([["josan:assistent:dauerauftraege", JSON.stringify([
    { id: "d1", satz: "LN vorbereiten", rhythmus: { wochentag: 4, uhrzeit: "15:00" }, stand: "pausiert", person: "Tom Leiter" },
    { id: "d2", satz: "Fremd", rhythmus: { taeglich: true, uhrzeit: "08:00" }, stand: "aktiv", person: "Eva Einsatz" },
    { id: "d3", satz: "Alt", rhythmus: { taeglich: true, uhrzeit: "08:00" }, stand: "beendet", person: "Tom Leiter" }])]]);
  const sp = { getItem: (k) => s.get(k) ?? null, setItem: (k, v) => s.set(k, v) };
  const rpc = rpcAls(db, "tom"); const k = dauerKonto({ rpc });
  expect(await dauerUmziehen(sp, (await k.lage()).auftraege, "Tom Leiter", { rpc })).toEqual({ umgezogen: 1, offen: 0 });
  const l = (await k.lage()).auftraege;
  expect(l.map((a) => [a.id, a.stand])).toEqual([["d1", "pausiert"]]);
  expect(await k.stand(l[0], "beendet")).toBeNull();
  expect(await dauerUmziehen(sp, (await k.lage()).auftraege, "Tom Leiter", { rpc })).toEqual({ umgezogen: 0, offen: 0 });   // fini reste fini
  expect(await k.anlegen({ satz: "Bericht", rhythmus: { taeglich: true, uhrzeit: "07:00" } })).toBeNull();
  expect(await k.anlegen({ satz: "Bericht", rhythmus: { uhrzeit: "07:00" } })).toMatchObject({ code: "ohne_rhythmus" });
});
it("aller, retour, aller : la table avec des lignes reste", async () => {
  await db.exec(sqlDatei(`supabase/rollback/${DATEI}_inverse.sql`));
  expect((await db.query("select count(*)::int n from public.josan_lauf")).rows[0].n).toBe(2);
  await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`));
  expect(await rpcAls(db, "tom")("josan_lauf_nehmen", { p_schluessel: "auf-1" })).toMatchObject({ genommen: false, ok: false });
});
