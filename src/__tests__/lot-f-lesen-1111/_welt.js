// ============================================================================
//  LOT F 11.11.2026 « Lesen schnell » — gemeinsame Welt der Bänke (PGlite, ALLE
//  Migrationen ; `ohne` = Dateien, die nicht gespielt werden). ERFUNDENE DATEN.
// ============================================================================
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const MA = "00000000-0000-4000-8000-0000000f1101";
export const BUERO = "00000000-0000-4000-8000-0000000f1102";
export const MA2 = "00000000-0000-4000-8000-0000000f1103";

const block = (zellen) => ({ a: "Baustelle", rn: "", t: ["x", "x", "x", "x", "x", "x", "x"], d: [], p: zellen, m: [] });
const zelle = (name, maId) => ["SAKRA", name, "", "", maId];
export const woche = (kw, montag, namen) => ({ tag: "KW" + kw, monday: montag + "T00:00:00.000Z",
  blocks: namen.map(([n, id]) => block([[zelle(n, id), null, null, null, null, null, null]])) });
export const dok = (id, extra) => ({ id, vorlage: "ln", version: 1, zustand: "verteilt", umlauf: [], unterschriften: [],
  felder: { notiz: "Inhalt " + id + " ".repeat(400) }, tabellen: [{ t: "x".repeat(600) }], ...extra });

/** Eine volumige Welt : 600 Fiches, 40 Planwochen, 300 Stammdaten-Fiches. */
export function daten() {
  const stamm = { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" },
    ...Array.from({ length: 300 }, (_, i) => ({ id: "x-" + i, name: "Person " + i, notiz: "n".repeat(900) }))] };
  const wochen = {};
  for (let i = 0; i < 40; i++) {
    const kw = 10 + i;
    const namen = [["Bert Beispiel", "m-2"], ...Array.from({ length: 12 }, (_, j) => ["Person " + ((i * 7 + j) % 300), "x-" + ((i * 7 + j) % 300)])];
    if (kw === 44) namen.unshift(["Anna Muster", "m-1"]);
    wochen["plan:week:KW" + kw] = woche(kw, "2026-10-26", namen);
  }
  const dokumente = [
    dok("d-a1", { baustelle: "KW44|0", zeitraum: { tage: [0] } }),
    dok("d-a2", { wurzel: "d-a1", version: 2, baustelle: "KW44|0", zeitraum: { tage: [0] } }),
    dok("d-b1", { baustelle: "KW44|1", zeitraum: { tage: [0] } }),
    dok("d-u1", { baustelle: "KW47|9", zeitraum: { tage: [1] }, umlauf: [{ art: "app_gesendet", am: "2026-10-31T10:00:00.000Z", von: "Frida Muster", version: 1, an: ["m-1"] }] }),
    dok("d-x1", { baustelle: "KW12|3", zeitraum: { tage: [3] } }),
    ...Array.from({ length: 600 }, (_, i) => dok("f-" + i, { baustelle: `KW${46 + (i % 4)}|${5 + (i % 6)}`, zeitraum: { tage: [i % 7] } })),
  ];
  return { stamm, wochen, dokumente };
}

export async function welt({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await (ohne.length ? spielenOhne : spielen)(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'ma@f1111.test'), ($2, 'buero@f1111.test'), ($3, 'ma2@f1111.test')", [MA, BUERO, MA2]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@f1111.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma2@f1111.test', 'mitarbeiter', 'm-2', 'Bert Beispiel')", [MA2]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'buero@f1111.test', 'dispo', 'master')", [BUERO]);
  // wie die App schreibt (supabase.js set : version + 1, updated_at = jetzt) — kein Auslöser zählt die Version
  const setzen = (k, v) => q(`insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, clock_timestamp())
    on conflict (key) do update set value = excluded.value, version = coalesce(public.app_state.version, 0) + 1, updated_at = clock_timestamp()`, [k, typeof v === "string" ? v : JSON.stringify(v)]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(sub ? { sub, role: "authenticated" } : { role: "anon" })]);
    await db.exec(sub ? "set role authenticated" : "set role anon");
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e), code: e.code || null }; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  /** Die Antwort einer Funktion als TEXT (bytegenauer Vergleich) und geparst. */
  const rpc = (sub, name, args = [], typen = []) => als(sub, async () => {
    const ph = args.map((_, i) => "$" + (i + 1) + (typen[i] ? "::" + typen[i] : "")).join(", ");
    const [r] = await q(`select (public.${name}(${ph}))::text as t`, args);
    return r && r.t != null ? { t: r.t, j: JSON.parse(r.t) } : null;
  });
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e16_01'", [an]);
  return { db, q, als, rpc, setzen, schalte };
}

/** Median der Laufzeit (ms) von n Aufrufen. */
export async function median(fn, n = 9) {
  const t = [];
  for (let i = 0; i < n; i++) { const a = performance.now(); await fn(); t.push(performance.now() - a); }
  t.sort((x, y) => x - y);
  return t[Math.floor(n / 2)];
}
