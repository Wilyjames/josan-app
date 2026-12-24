// S2-HANDELN (24.12.2026) — 20261223308000 sur un vrai Postgres (PGlite), avec le vrai client : la réponse perdue à l'instant du Ja, et un second appareil.
import { it, expect, beforeAll, afterAll, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { welt, schalter, rpcAls, code, sqlDatei, KLE } from "./_welt.js";

const KARTE = {};
vi.mock("../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE);
const { laufNehmen, laufMelden, NEHMEN_REFUS, dauerKonto } = await import("../../modules/assistent/handelnKonto.js");
const DATEI = "20261223308000_josan_ruf_1223";
const NETZ = () => new TypeError("Failed to fetch");
/** Le serveur exécute, la réponse se perd : les `n` premières fois. */
const verloren = (rpc, n = 1) => { let i = 0; return async (name, a) => { const r = await rpc(name, a); i += 1; if (i <= n) throw NETZ(); return r; }; };
const F = "2026-11-27T14:00:00Z";
let db, tom;
beforeAll(async () => { db = await welt(); tom = rpcAls(db, "tom"); }, 600000);
afterAll(async () => { await db?.close(); });

it("clé AUS : les deux portes refusent", async () => {
  await schalter(db, { "smart.dauerauftrag_server": "ein" });
  expect(await code(tom("josan_lauf_nehmen_ruf", { p_schluessel: "a", p_titel: "x", p_ruf: "lauf-12345678" }))).toBe("42501");
  expect(await code(tom("josan_vorbereitung_nehmen", { p_dauerauftrag_id: "a", p_faellig_am: F, p_ja: true, p_ruf: "lauf-12345678" }))).toBe("42501");
});
it("réponse perdue une fois : la prise revient ; le second appareil lit « schon » ; un second clic ne reprend pas", async () => {
  await schalter(db, { [KLE]: "an" }); Object.assign(KARTE, { [KLE]: "an", "smart.dauerauftrag_server": "ein" });
  expect(await laufNehmen("x1", "Erinnern", { rpc: verloren(tom) })).toBeNull();
  expect(await laufNehmen("x1", "Erinnern", { rpc: tom })).toBe(NEHMEN_REFUS.schon);
  expect((await db.query("select count(*)::int n from public.josan_lauf where schluessel = 'x1'")).rows[0].n).toBe(1);
});
it("deux réponses perdues : rien ne part, et le Ja suivant de CET écran reçoit la prise", async () => {
  expect(await laufNehmen("x2", "Erinnern", { rpc: verloren(tom, 2) })).toBe(NEHMEN_REFUS.stumm);
  expect(await laufNehmen("x2", "Erinnern", { rpc: tom })).toBeNull();
});
it("un résultat est écrit : même le même ruf ne reprend plus", async () => {
  const a = { p_schluessel: "x3", p_titel: "x", p_ruf: "lauf-12345678" };
  expect(await tom("josan_lauf_nehmen_ruf", a)).toEqual({ genommen: true }); expect(await tom("josan_lauf_nehmen_ruf", a)).toMatchObject({ genommen: true, wieder: true });
  expect(await tom("josan_lauf_nehmen_ruf", { ...a, p_ruf: "lauf-87654321" })).toMatchObject({ genommen: false });
  await laufMelden("x3", true, null, { rpc: tom });
  expect(await tom("josan_lauf_nehmen_ruf", a)).toMatchObject({ genommen: false, ok: true });
  expect(await code(tom("josan_lauf_nehmen_ruf", { ...a, p_ruf: "" }))).toBe("22023");
  expect(await rpcAls(db, "eva")("josan_lauf_nehmen_ruf", a)).toEqual({ genommen: true });   // son propre compte, sa propre ligne
  expect(await code(rpcAls(db, null)("josan_lauf_nehmen_ruf", a))).toBe("42501");
});
it("une préparation : la réponse perdue revient, l'autre appareil lit « schon », le Nein ne devient pas un Ja", async () => {
  await tom("smart_dauerauftrag_setzen", { p_id: "d", p_satz: "LN", p_rhythmus: { wochentag: 4, uhrzeit: "15:00" }, p_stand: "aktiv" });
  await db.query("update public.smart_dauerauftraege set erstellt_am = '2026-11-20T08:00:00Z' where id = 'd'");
  await db.query("select public.smart_dauerauftraege_vorbereiten('2026-11-27T14:05:00Z'::timestamptz)");
  const v = (await tom("josan_dauer_lage")).vorbereitungen[0], a = { dauerauftragId: "d", faelligAm: v.faelligAm };
  expect(await dauerKonto({ rpc: verloren(tom) }).nehmen(a, true)).toBeNull();
  expect(await dauerKonto({ rpc: tom }).nehmen(a, true)).toBe(NEHMEN_REFUS.schon);
  expect(await dauerKonto({ rpc: tom }).nehmen(a, false)).toBe(NEHMEN_REFUS.schon);
  expect((await tom("josan_dauer_lage")).vorbereitungen[0]).toMatchObject({ stand: "ja", ausgang: null });
});
it("un ordre permanent et une veille : la réponse perdue n'en pose pas deux, redire la phrase non plus", async () => {
  const k = dauerKonto({ rpc: tom }), b = { satz: "Bericht vorbereiten", rhythmus: { taeglich: true, uhrzeit: "07:00" } };
  const nurSetzen = (rpc, wort) => { let i = 0; return async (n, a) => { const r = await rpc(n, a); if (n === wort && (i += 1) <= 1) throw NETZ(); return r; }; };
  expect(await dauerKonto({ rpc: nurSetzen(tom, "smart_dauerauftrag_setzen") }).anlegen(b)).toBeNull();
  expect(await k.anlegen({ ...b, satz: "bericht  vorbereiten" })).toMatchObject({ code: "laeuft_schon" });
  expect((await k.lage()).auftraege.filter((x) => x.satz === b.satz)).toHaveLength(1);
  const am = new Date(Date.now() + 864e5).toISOString(), w = { id: "w-eins-1", art: "zeit", text: "Vertrag prüfen", am };
  expect(await dauerKonto({ rpc: nurSetzen(tom, "josan_wache_setzen") }).wache(w)).toBeNull();
  expect(await k.wache({ ...w, id: "w-zwei-2" })).toMatchObject({ code: "laeuft_schon" });
  expect(await k.wache({ ...w, id: "w-drei-3", am: new Date(Date.now() + 2 * 864e5).toISOString() })).toBeNull();
  expect((await k.lage()).wachen).toHaveLength(2);
});
it("aller, retour, aller ; sans la migration le client prend comme hier", async () => {
  await db.exec(sqlDatei(`supabase/rollback/${DATEI}_inverse.sql`));
  const ohne = async (n, a) => { try { return await tom(n, a); } catch (e) { throw e.code === "42883" ? Object.assign(new Error("x"), { code: "PGRST202" }) : e; } };
  expect(await laufNehmen("x9", "x", { rpc: ohne })).toBeNull(); expect(await laufNehmen("x9", "x", { rpc: ohne })).toBe(NEHMEN_REFUS.schon);
  await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`)); await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`));
  expect(await tom("josan_lauf_nehmen_ruf", { p_schluessel: "x9", p_titel: "x", p_ruf: "lauf-12345678" })).toMatchObject({ genommen: false });
});
