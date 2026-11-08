// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp, manque A xq1a — 20261108260970
//  (numéro PROVISOIRE) : « Als erledigt markieren » pour une Erinnerung du
//  groupe Dispo « Ganzes Team », sous un vrai Postgres (PGlite), monde team-t2k.
//  ① un membre coche SA carte ; rejoué = false ; dispo_gruppe_lesen rend `erledigt` (le mien)
//  ② la coche d'un autre n'est jamais visible
//  ③ non-membre (MA), Testkonto, membre sorti (désactivé) → 42501
//  ④ Erinnerung retirée, message qui n'est pas une Erinnerung, id inconnue → 22023
//  ⑤ table fermée (rejouée après les droits par défaut), classe betrieb ; anon jamais
//  Mutants à la fin (un par cas, chacun tué). Rouge sans 260970. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const ERLEDIGT = "20261108260970_dispo_gruppe_erledigt.sql";
let db;
const senden = (wer, id, inhalt) => als(db, wer, () => db.query("select public.dispo_gruppe_senden($1, $2::jsonb)", [id, JSON.stringify(inhalt)]));
const setzen = (wer, id) => als(db, wer, () => db.query("select public.dispo_gruppe_erledigt_setzen($1) r", [id]).then((x) => x.rows[0].r, (e) => e.code));
const karte = async (wer, id) => (await als(db, wer, async () => (await eins(db, "select public.dispo_gruppe_lesen() r")).r)).nachrichten.find((n) => n.id === id);

beforeAll(async () => {
  expect(migrationsListe()).toContain(ERLEDIGT);
  db = await weltAufbauen();
  await senden("tom", "er-1", { art: "erinnerung", text: "Stundenzettel bis Freitag", sichtbarAb: "2026-11-13T09:00:00Z" });
  await senden("tom", "er-weg", { art: "erinnerung", text: "falsch", sichtbarAb: "2026-11-13T09:00:00Z" });
  await als(db, "tom", () => db.query("select public.dispo_gruppe_zurueckziehen('er-weg')"));
  await senden("eva", "nr-1", { text: "Nur eine Nachricht" });
}, 600000);
afterAll(async () => { await db?.close(); });

describe("groupe Dispo · « Als erledigt markieren »", () => {
  it("① Eva coche sa carte ; rejoué = false ; dispo_gruppe_lesen rend erledigt (le mien)", async () => {
    expect((await karte("eva", "er-1")).erledigt).toBe(false);
    expect(await setzen("eva", "er-1")).toBe(true);
    expect(await setzen("eva", "er-1")).toBe(false);
    expect((await karte("eva", "er-1")).erledigt).toBe(true);
    expect(await setzen("tom", "er-1")).toBe(true);                     // l'auteur coche aussi la sienne
  });

  it("② la coche d'un autre n'est jamais visible ; une Nachricht n'a pas de clé erledigt", async () => {
    await senden("tom", "er-2", { art: "erinnerung", text: "Nur Tom", sichtbarAb: "2026-11-14T09:00:00Z" });
    expect(await setzen("tom", "er-2")).toBe(true);
    expect((await karte("tom", "er-2")).erledigt).toBe(true);
    expect((await karte("eva", "er-2")).erledigt).toBe(false);          // la coche de Tom ne se voit pas chez Eva
    expect((await karte("eva", "nr-1")).erledigt).toBeUndefined();
    expect(JSON.stringify(await als(db, "eva", async () => (await eins(db, "select public.dispo_gruppe_lesen() r")).r))).not.toContain("erledigt_am");
  });

  it("③ MA, Testkonto, membre sorti → 42501", async () => {
    expect(await setzen("anna", "er-1")).toBe("42501");
    expect(await setzen("probe", "er-1")).toBe("42501");
    expect(await setzen("alt", "er-1")).toBe("42501");
    await db.query("update public.profiles set aktiv = false where id = $1", [KONTEN.eva.sub]);
    try { expect(await setzen("eva", "er-1")).toBe("42501"); }
    finally { await db.query("update public.profiles set aktiv = true where id = $1", [KONTEN.eva.sub]); }
  });

  it("④ Erinnerung retirée, simple Nachricht, id inconnue → 22023 ; la retirée n'a pas de clé erledigt", async () => {
    expect(await setzen("eva", "er-weg")).toBe("22023");
    expect(await setzen("eva", "nr-1")).toBe("22023");
    expect(await setzen("eva", "gibts-nicht")).toBe("22023");
    expect((await karte("eva", "er-weg")).erledigt).toBeUndefined();
  });

  it("⑤ table fermée (migration rejouée après les droits par défaut), classe betrieb ; anon jamais", async () => {
    await spielen(db, ERLEDIGT);
    expect((await eins(db, "select has_table_privilege('authenticated', 'public.dispo_gruppe_erledigt', 'select, insert, update, delete') a")).a).toBe(false);
    expect((await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'dispo_gruppe_erledigt'")).klasse).toBe("betrieb");
    expect(await eins(db, `select has_function_privilege('anon', 'public.dispo_gruppe_erledigt_setzen(text)', 'execute') n,
      has_function_privilege('authenticated', 'public.dispo_gruppe_erledigt_setzen(text)', 'execute') a`)).toEqual({ n: false, a: true });
  });
});

const mutant = async (fn, alt, neu, wer, sql, p = []) => {
  const def = (await eins(db, `select pg_get_functiondef('${fn}'::regprocedure) as d`)).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await db.query("savepoint s");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r;
    try { r = (await db.query(sql, p)).rows[0].r; } catch (e) { r = e.code; await db.query("rollback to savepoint s"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
};
const SETZEN = "public.dispo_gruppe_erledigt_setzen(text)";
const TUER = "if ich is null or not public.dispo_gruppe_mitglied(ich) then raise";

describe("mutants (chacun tué)", () => {
  it("E1 non-membre : sans la porte, un MA coche", async () => {
    expect(await mutant(SETZEN, TUER, "if ich is null then raise", "anna", "select public.dispo_gruppe_erledigt_setzen('er-1') r")).toBe(true);
  });
  it("E2 membre sorti : une porte qui ne regarde que le rôle laisse passer un compte désactivé", async () => {
    await db.query("update public.profiles set aktiv = false where id = $1", [KONTEN.eva.sub]);
    try {
      expect(await mutant(SETZEN, TUER, "if ich is null or not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition') then raise",
        "eva", "select public.dispo_gruppe_erledigt_setzen('er-1') r")).toBe(false);   // passe (déjà cochée) au lieu de 42501
    } finally { await db.query("update public.profiles set aktiv = true where id = $1", [KONTEN.eva.sub]); }
  });
  it("E3 Erinnerung retirée : sans « vivante », on coche une carte retirée", async () => {
    expect(await mutant(SETZEN, "n.id = p_id and n.zurueckgezogen_am is null and", "n.id = p_id and",
      "eva", "select public.dispo_gruppe_erledigt_setzen('er-weg') r")).toBe(true);
  });
  it("E4 pas une Erinnerung : sans la garde d'art, on coche une Nachricht", async () => {
    expect(await mutant(SETZEN, "and n.inhalt ->> 'art' = 'erinnerung') then", ") then",
      "eva", "select public.dispo_gruppe_erledigt_setzen('nr-1') r")).toBe(true);
  });
  it("E5 la coche d'un autre : lesen sans « e.profil = ich » montre à Eva la coche de Tom", async () => {
    const r = await mutant("public.dispo_gruppe_lesen(timestamptz)", "where e.nachricht_id = n.id and e.profil = ich", "where e.nachricht_id = n.id",
      "eva", "select (select x -> 'erledigt' from jsonb_array_elements(public.dispo_gruppe_lesen() -> 'nachrichten') x where x ->> 'id' = 'er-2') r");
    expect(r).toBe(true);
  });
});
