// ============================================================
//  LOT S1 SÉCURITÉ (03.11.2026) — LES PARCOURS DU MITARBEITER, INTERRUPTEURS EIN.
//  La base de bout en bout (toutes les migrations, donc 20261103180000 ET
//  20261103180290), le décor des bancs W4 (Anna, Bert, Dispo einsatzleiter).
//  Chaque parcours : ce que l'écran LIT par REST (la ligne entière, comme
//  src/supabase.js `get` avant son compare-and-swap) ou par sa part, puis ce
//  qu'il ÉCRIT — boot, Heute/Plan, Bestätigung, Antrag, Kraftstoff-Beleg,
//  Chat, Dokumente, Material. Et ce qu'il ne lit plus.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, aendern, eigenAendern, eigenLesen, schreiben, U } from "../w4/_ma-schreiben.js";

const zelle = (name, id) => ["SAKRA", name, "", "", id];
const leer = () => ["", "", "", "", ""];
const WOCHE = { tag: "KW43", monday: new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + 8 - (new Date().getUTCDay() || 7))).toISOString() /* PS-01 (07.11.2026) : une semaine À VENIR — la garde lit la fin de la Schicht au plan */, blocks: [
  { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [], p: [[leer(), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer(), leer(), leer()]] },
  { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [], p: [[leer(), zelle("Bert Brandt", "bert-b"), leer(), leer(), leer(), leer(), leer()]] }] };

let db;
const ok = (r) => expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
async function alsAnna(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.anna, user_role: "mitarbeiter", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Ce que la REST rend au Mitarbeiter : la ligne entière, ou rien (cachée). */
const restLesen = (key) => alsAnna(async () => (await db.query("select value from public.app_state where key = $1", [key])).rows.length > 0);

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "plan:week:KW43", WOCHE);
  await setzen(db, "plan:index", ["KW43"]);
  await setzen(db, "app:ui", {});
  await setzen(db, "state:hinweise", {});
  await setzen(db, "state:conf2", { "KW43_bert brandt": { schichten: {} } });
  await setzen(db, "state:qualis", [{ id: "q1", maId: "bert-b", name: "Kran" }]);
  await setzen(db, "state:antraege", [{ id: "a1", name: "Bert Brandt", typ: "Urlaub" }]);
  await setzen(db, "state:fuelreq", { anfragen: [], transaktionen: [], belege: [], bewegungen: [], chats: [] });
  await setzen(db, "state:material", { inventar: [{ id: "i1", bestand: 10 }], bewegungen: [], audit: [] });
  await setzen(db, "state:dokumente", [{ id: "d1", titel: "LN", zustand: "offen", unterschriften: [], umlauf: [{ maId: "anna-a" }] }]);
  await setzen(db, "chat:konv:s_kw43_b0_t1", { messages: [{ id: "c-1", vonId: "bert-b", text: "Hallo", gelesenVon: [] }] });
  await setzen(db, "chat:konv:s_kw43_b1_t1", { messages: [{ id: "c-9", vonId: "bert-b", text: "privat", gelesenVon: [] }] });
  await setzen(db, "chat:konv:a_lohn_bert-brandt", { messages: [{ id: "c-8", vonId: "bert-b", text: "Lohnfrage" }] });
  await setzen(db, "file:fremd-b", { name: "vertrag.pdf", data: "y" });
  for (const k of ["state:eventlog", "state:kaskade_journal", "state:admin_reset_audit"]) await setzen(db, k, []);
  for (const k of ["state:rechnreg", "state:statistik", "state:smart-bilanz", "state:dossiers", "state:akten", "state:showroom", "state:unterkunft_entscheidungen"]) await setzen(db, k, {});
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("S1 · parcours MA avec les interrupteurs EIN", () => {
  it("les interrupteurs sont EIN dans la chaîne", async () => {
    const s = (await db.query("select (select lesen_scharf from public.app_state_ma_schalter) l, (select schreiben_scharf from public.app_state_matrix_schalter) w")).rows[0];
    expect(s).toEqual({ l: true, w: true });
  });
  it("boot : ses clés publiques et sa part ; plus le journal ni les clés Dispo", async () => {
    for (const k of ["plan:index", "app:ui"]) expect(await restLesen(k), k).toBe(true);
    // KV-DROITS (06.11.2026, 20261108100000) : state:hinweise se lit par sa part (les Kästen où il travaille).
    expect(await restLesen("state:hinweise"), "state:hinweise").toBe(false);
    expect((await eigenLesen(db, "anna", "state:hinweise")).value, "state:hinweise").toEqual({});
    // DROITS-FUITES B1 (06.11.2026, 20261106120000) : conf2 et qualis se lisent par sa part, plus en entier.
    for (const k of ["state:conf2", "state:qualis"]) {
      expect(await restLesen(k), k).toBe(false);
      expect((await eigenLesen(db, "anna", k)).value, k).toEqual(k === "state:conf2" ? {} : []);
    }
    for (const k of ["state:eventlog", "state:kaskade_journal", "state:admin_reset_audit", "state:rechnreg", "state:statistik",
      "state:smart-bilanz", "state:dossiers", "state:akten", "state:showroom", "state:unterkunft_entscheidungen"]) expect(await restLesen(k), k).toBe(false);
    const sd = await eigenLesen(db, "anna", "app:stammdaten");
    expect(sd.value.mitarbeiter.some((m) => m.id === "anna-a")).toBe(true);
  });
  it("Heute / Plan : la semaine par sa part", async () => {
    const w = await eigenLesen(db, "anna", "plan:week:KW43");
    expect(w && w.value && Array.isArray(w.value.blocks)).toBe(true);
  });
  it("Bestätigung : il lit conf2 et confirme sa schicht", async () => {
    expect(await restLesen("state:conf2")).toBe(false);   // DROITS-FUITES B1 : sa part (aendern passe par app_state_eigen_schreiben)
    ok(await aendern(db, "anna", "state:conf2", (c) => ({ ...c, "KW43_anna arndt": { schichten: { "b0:t1:p0": { st: "ok" } } } }), {}));
  });
  it("Antrag : par sa part", async () => {
    ok(await eigenAendern(db, "anna", "state:antraege", (l) => [...l, { id: "a2", name: "Anna Arndt", typ: "Urlaub" }]));
  });
  it("Kraftstoff-Beleg : la pièce déposée se relit, la demande part par sa part ; la pièce d'autrui non", async () => {
    ok(await schreiben(db, "anna", "file:beleg-a", { name: "beleg.jpg", data: "x" }));
    expect(await restLesen("file:beleg-a")).toBe(true);
    expect(await restLesen("file:fremd-b")).toBe(false);
    ok(await eigenAendern(db, "anna", "state:fuelreq", (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-a2", maId: "anna-a", status: "eingereicht" }] })));
  });
  it("Chat : le fil de sa schicht se lit et s'écrit ; les fils d'autrui ne se lisent plus", async () => {
    expect(await restLesen("chat:konv:s_kw43_b0_t1")).toBe(true);
    ok(await aendern(db, "anna", "chat:konv:s_kw43_b0_t1", (k) => ({
      messages: [...k.messages.map((m) => ({ ...m, gelesenVon: [...m.gelesenVon, "anna-a"] })), { id: "c-2", vonId: "anna-a", text: "Hi", gelesenVon: [] }] })));
    expect(await restLesen("chat:konv:s_kw43_b1_t1")).toBe(false);
    expect(await restLesen("chat:konv:a_lohn_bert-brandt")).toBe(false);
    // son fil d'Abteilung naît : il l'écrit, puis le relit
    ok(await schreiben(db, "anna", "chat:konv:a_lohn_anna-arndt", { messages: [{ id: "c-3", vonId: "anna-a", text: "Frage" }] }));
    expect(await restLesen("chat:konv:a_lohn_anna-arndt")).toBe(true);
  });
  it("Dokumente : il signe le sien (la ligne se lit comme avant)", async () => {
    const vorher = await restLesen("state:dokumente");
    ok(await aendern(db, "anna", "state:dokumente", (l) => l.map((d) => (d.id === "d1"
      ? { ...d, unterschriften: [{ zone: "z1", maId: "anna-a", name: "Anna Arndt" }], zustand: "unterschrieben" } : d))));
    expect(await restLesen("state:dokumente")).toBe(vorher);
  });
  it("Material : sa sortie", async () => {
    ok(await aendern(db, "anna", "state:material", (m) => ({ ...m, bewegungen: [{ id: "b1", typ: "ausgabe", empfaengerId: "anna-a", wer: "Anna Arndt" }], audit: [{ id: "au1", aktion: "material_nicht_erhalten_gemeldet", wer: "Anna Arndt" }] })));   // KV-DROITS (20261108100100) : une ligne de journal porte son auteur
  });
});
