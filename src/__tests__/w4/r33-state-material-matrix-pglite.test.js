// ============================================================
//  R33 · 27.10.2026 (Koordinator, Sicherheitslücke state:material,
//  Entscheid Variante A) — STATE:MATERIAL STEHT IN DER SCHREIBMATRIX.
//
//  20261029120200 setzt die Zeilen material ∪ verwaltung ∪ plan : GENAU die
//  heutigen Halter (das Lücken-Urteil 3.1 nannte dieselben Rechte). Dieser
//  Banc spielt alle Migrationen in PGlite und misst über die REST-Tür :
//   ① die Matrix nennt die drei Bereiche, und ihr Urteil spricht (nicht mehr
//     NULL) — rot ohne die Migration ;
//   ② teamleiter und projektmanager → 42501 (upsert wie sSet) ; material und
//     master schreiben ;
//   ③ die 15 Profile : es schreibt genau, wer schon vorher schrieb — kein
//     neues Recht, kein Entzug (Matrix = Lücken-Urteil 3.1) ;
//   ④ die Austritt-Kaskade (verwaltung) und die Baustellen-Kaskade
//     (einsatzleiter, plan) schreiben weiter.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SCHREIB_BEREICHE, ALLE_PROFILE } from "../../lib/roles.js";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const KEY = "state:material";
const BEREICHE = ["material", "plan", "verwaltung"];
const uid = (i) => `00000000-0000-4000-8000-0000033a${String(i).padStart(4, "0")}`;
const wer = (p) => uid(ALLE_PROFILE.indexOf(p));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

async function als(sub, fn) {
  const claims = JSON.stringify({ sub, user_role: "dispo", role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Die REST-Tür, wie sSet sie im Teammodus benutzt : ein upsert. Gibt den SQLSTATE oder "ok". */
const upsert = (sub, wert) => als(sub, async () => {
  try {
    await q("insert into public.app_state (key, value) values ($1, $2) "
      + "on conflict (key) do update set value = excluded.value, updated_at = now()", [KEY, wert]);
    return "ok";
  } catch (e) { return e.code || String(e.message || e); }
});
const schreiber = async () => {
  const aus = [];
  for (const p of ALLE_PROFILE) if ((await upsert(wer(p), `{"r33":"${p}"}`)) === "ok") aus.push(p);
  return aus.sort();
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [i, p] of ALLE_PROFILE.entries()) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${p}33m@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)",
      [uid(i), `${p}33m@test`, p]);
  }
  await db.query("insert into public.app_state (key, value) values ($1, '{}') on conflict (key) do nothing", [KEY]);
}, 300000);   // train 5 : décor PGlite (toutes les migrations), > 20 s sous la suite

describe("R33 · state:material in der Schreibmatrix", () => {
  it("① die Matrix nennt material, plan, verwaltung — und ihr Urteil spricht", async () => {
    const zeilen = (await q("select bereich from public.app_state_schreibmatrix where grundschluessel = $1 order by 1", [KEY]))
      .map((r) => r.bereich);
    expect(zeilen).toEqual(BEREICHE);
    const urteil = await als(wer("teamleiter"), async () =>
      (await q("select public.app_state_matrix_urteil($1) as u", [KEY]))[0].u);
    expect(urteil, "die Matrix schweigt nicht mehr für state:material").toBe(false);
  });

  it("② teamleiter und projektmanager → 42501 ; material und master schreiben", async () => {
    expect(await upsert(wer("teamleiter"), '{"r33":"tl"}')).toBe("42501");
    expect(await upsert(wer("projektmanager"), '{"r33":"pm"}')).toBe("42501");
    expect(await upsert(wer("material"), '{"r33":"material"}')).toBe("ok");
    expect(await upsert(wer("master"), '{"r33":"master"}')).toBe("ok");
  });

  it("③ es schreibt genau, wer schon vorher schrieb : keine neuen Rechte, kein Entzug", async () => {
    const soll = [...new Set(BEREICHE.flatMap((b) => SCHREIB_BEREICHE[b].standard))].sort();
    const scharf = await schreiber();
    expect(scharf).toEqual(soll);
    // Das Lücken-Urteil 3.1 (die Halter von gestern) hängt nicht an den
    // Matrix-Zeilen : es wird hier direkt befragt und muss dieselben nennen.
    const vorher = [];
    for (const p of ALLE_PROFILE) {
      const urteil = await als(wer(p), async () =>
        (await q("select public.app_state_luecken_urteil($1) as u", [KEY]))[0].u);
      if (urteil) vorher.push(p);
    }
    expect(scharf, "Matrix = Lücken-Urteil von gestern").toEqual(vorher.sort());
  });

  it("④ die Kaskaden schreiben weiter : Austritt (verwaltung), Baustelle (einsatzleiter)", async () => {
    expect(await upsert(wer("verwaltung"), '{"r33":"austritt"}')).toBe("ok");
    expect(await upsert(wer("einsatzleiter"), '{"r33":"kaskade"}')).toBe("ok");
  });
});
