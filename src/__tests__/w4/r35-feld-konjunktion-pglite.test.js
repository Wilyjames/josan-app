// ============================================================
//  r35 (28.10.2026, Koordination) — DIE KONJUNKTION « a&b » IN
//  app_state_feldgruppe.rechte IST EIN NEUES AUSDRUCKSMITTEL (20261029181000).
//
//  Diese Bank hält fest, dass sie NUR dort etwas ändert, wo sie steht : die
//  alte Fassung von app_state_feld_halt (20261028020000, aus der Datei
//  gelesen, als *_alt angelegt) und die neue urteilen für JEDE Feldgruppe
//  OHNE « & » in rechte gleich — über alle Schlüssel und die 15 Dispo-Profile
//  plus das Mitarbeiterkonto (16 Rollen). Die einzige Gruppe mit « & » ist
//  app:stammdaten/email ; dort ist der Unterschied genau der Teamleiter.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const ALT_DATEI = new URL("../../../supabase/migrations/20261028020000_r32_feldprojektion_qualis.sql", import.meta.url);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
};
const KONTEN = [];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // die alte Fassung, aus ihrer Migration gelesen — nicht abgeschrieben
  const sql = fs.readFileSync(ALT_DATEI, "utf8");
  const a = sql.indexOf("create or replace function public.app_state_feld_halt(p_gk text)");
  const e = sql.indexOf("end $function$;", a) + "end $function$;".length;
  expect(a).toBeGreaterThan(0);
  await db.exec(sql.slice(a, e).replace("public.app_state_feld_halt(", "public.app_state_feld_halt_alt("));
  await db.exec("grant execute on function public.app_state_feld_halt_alt(text) to authenticated");
  await db.exec("grant execute on function public.app_state_feld_halt(text) to authenticated");
  let i = 10;
  for (const d of ALLE_PROFILE) {
    const id = `00000000-0000-4000-8000-0000035f00${i++}`;
    KONTEN.push({ wer: d, id });
    await q("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@r35k.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true)", [id, `${d}@r35k.test`, d]);
  }
  const ma = "00000000-0000-4000-8000-0000035f0099";
  KONTEN.push({ wer: "mitarbeiter", id: ma });
  await q("insert into auth.users (id, email) values ($1, 'ma@r35k.test')", [ma]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'ma@r35k.test', 'mitarbeiter', 'm-1', 'Anna Muster', true)", [ma]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("r35 · « a&b » in feldgruppe.rechte ändert nur die Gruppe, die es trägt", () => {
  it("① 16 Rollen × alle Schlüssel : ohne « & » urteilt die neue Fassung wie die alte", async () => {
    expect(KONTEN.length).toBe(16);
    const gruppen = await q("select grundschluessel, gruppe, rechte from public.app_state_feldgruppe order by 1, 2");
    expect(gruppen.length).toBeGreaterThan(10);
    const mitUnd = new Set(gruppen.filter((g) => g.rechte.some((r) => r.includes("&"))).map((g) => `${g.grundschluessel}/${g.gruppe}`));
    expect([...mitUnd], "die einzige Gruppe mit Konjunktion").toEqual(["app:stammdaten/email"]);
    const schluessel = [...new Set(gruppen.map((g) => g.grundschluessel))];
    const abweichungen = [];
    let verglichen = 0, gehalten = 0;
    for (const k of KONTEN) {
      await als(k.id, async () => {
        for (const s of schluessel) {
          const [r] = await q("select public.app_state_feld_halt($1) as neu, public.app_state_feld_halt_alt($1) as alt", [s]);
          const ohne = (l) => l.filter((g) => !mitUnd.has(`${s}/${g}`));
          verglichen++; gehalten += r.neu.length;
          if (JSON.stringify(ohne(r.neu)) !== JSON.stringify(ohne(r.alt))) abweichungen.push(`${k.wer} · ${s} : ${r.alt} → ${r.neu}`);
        }
      });
    }
    expect(verglichen).toBe(16 * schluessel.length);
    expect(gehalten, "der Vergleich ist nicht leer : Gruppen werden gehalten").toBeGreaterThan(20);
    expect(abweichungen).toEqual([]);
  });

  it("② die Gruppe mit « & » : genau der Teamleiter verliert die E-Mail, sonst niemand", async () => {
    // Die alte Fassung liest dieselbe Tabelle, deren email-Zeile jetzt « a&b » trägt : sie sähe
    // darin EIN Recht dieses Namens, das niemand hat. Der ehrliche Vergleich ist die alte REGEL
    // der Zeile (E2 : mitarbeiter.write) gegen das neue Urteil.
    const alteRegel = [];
    for (const k of KONTEN) {
      await als(k.id, async () => {
        const [r] = await q("select public.authorize('mitarbeiter.write') as alt, 'email' = any(public.app_state_feld_halt('app:stammdaten')) as neu");
        if (r.alt !== r.neu) alteRegel.push(k.wer);
      });
    }
    expect(alteRegel, "unter der alten Regel (mitarbeiter.write) hielt nur der Teamleiter mehr").toEqual(["teamleiter"]);
  });
});
