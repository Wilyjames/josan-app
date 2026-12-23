// app_config tombé : la carte ne dit plus « ligne par ligne » (schreib_zeile.*), chaque geste réécrit le bloc entier. Deux personnes sur le même domaine : la
// seconde est-elle refusée, ou écrase-t-elle la première en silence ? Vrai supabase.js, vrai storage.js, vrai backendFlag.js ; seul createClient est feint. Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DB, dbLeeren, uhrAm, weltAufbauen, laden, zeile, fremdSchreiben } from "../h2/_lecture-welt.js";
vi.mock("@supabase/supabase-js", async () => (await import("../h2/_lecture-welt.js")).supabaseDoublure());
const K = "state:koordination", EIGEN = "state:ist", STAND = { todos: [{ id: "a", text: "alt" }] };
const versuch = async (f) => { try { return { r: await f(), e: null }; } catch (e) { return { r: null, e }; } };
const texte = () => zeile(K).wert.todos.map((x) => x.id + ":" + x.text);
let S, F;
beforeEach(async () => {
  vi.resetModules(); dbLeeren(); weltAufbauen(vi); DB.konfigFaellt = true; const l = await laden(); S = l.S; F = await import("../../data/backendFlag.js"); await new Promise((r) => setTimeout(r, 0));
  for (const k of [K, EIGEN]) DB.rows.set(k, { value: JSON.stringify(STAND), version: 5, updated_at: uhrAm() });
  F.schalterAn("x"); await new Promise((r) => setTimeout(r, 5)); expect(F.karteFehlt()).toBe(true); expect(F.schreibZeile("koordination")).toBe(false);
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("zwei Personen, dieselbe Domäne, ohne Schalterkarte", () => {
  it("beide haben gelesen, die andere schreibt zuerst : die zweite wird abgewiesen und erfährt es ; nichts ist überschrieben", async () => {
    const meins = await S.sGet(K, null); fremdSchreiben(K, { todos: [...STAND.todos, { id: "b", text: "von der ersten" }] });
    const { e } = await versuch(() => S.sSet(K, { ...meins, todos: [...meins.todos, { id: "c", text: "von mir" }] }));
    expect(e && e.kollision).toBe(true); expect(texte()).toEqual(["a:alt", "b:von der ersten"]); expect(S.schreibFehlerText(e)).toMatch(/geändert|jemand|neu/i);   // la personne le lit à l'écran
  });
  it("dieselbe Eingabe an derselben Zeile : abgewiesen, die erste bleibt", async () => {
    const meins = await S.sGet(K, null); fremdSchreiben(K, { todos: [{ id: "a", text: "von der ersten" }] });
    const { e } = await versuch(() => S.sSet(K, { todos: [{ ...meins.todos[0], text: "von mir" }] })); expect(e && e.kollision).toBe(true); expect(texte()).toEqual(["a:von der ersten"]);
  });
  it("ein Repository (Lesen, Ändern, Schreiben) : der Geste wird auf dem frischen Stand nachgespielt, beide bleiben", async () => {
    await S.sGet(K, null); fremdSchreiben(K, { todos: [...STAND.todos, { id: "b", text: "von der ersten" }] });
    await S.sSeriell(K, async () => { const w = await S.sGet(K, null); await S.sSet(K, { ...w, todos: [...w.todos, { id: "c", text: "von mir" }] }); }); expect(texte()).toEqual(["a:alt", "b:von der ersten", "c:von mir"]);
  });
  it("ein Schlüssel, den diese Sitzung NIE gelesen hat : kein stilles Überschreiben (schreib_ohne_lesen gilt, solange die Karte fehlt)", async () => {
    for (const k of [K, EIGEN]) { const { e } = await versuch(() => S.sSet(k, { todos: [{ id: "c", text: "von mir" }] })); expect([k, !!(e && e.kollision)]).toEqual([k, true]); expect([k, zeile(k).wert]).toEqual([k, STAND]); }
  });
  it("die Karte ist gelesen und der Schalter AUS : wie gestern", async () => {
    DB.konfigFaellt = false; F._readFromFuerBank({ andere: "an" }); expect((await versuch(() => S.sSet(K, { todos: [] }))).e).toBe(null);
  });
});
