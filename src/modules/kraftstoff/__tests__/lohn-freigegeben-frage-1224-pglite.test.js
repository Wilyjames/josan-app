// 24.12.2026 · lohn_freigegeben_frage (20261224003700, noch nicht gesetzt) : ja / nein für den, der heute schon Lohnabzüge
// schreiben darf ; null für alle anderen ; state:lohnfreigabe bleibt verschlossen. Alle Migrationen, PGlite, Daten erfunden.
import { it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { baseAufbauen, setzen, U } from "../../../__tests__/w4/_ma-schreiben.js";

const DATEI = "20261224003700_lohn_freigegeben_frage_1224";
let db; const ID = {};
const als = async (wer, sql, p = []) => {
  const uid = ID[wer] || U[wer], rolle = (await db.query("select role::text r from public.profiles where id = $1", [uid])).rows[0];
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(uid ? { sub: uid, role: "authenticated", user_role: rolle && rolle.r } : { role: "anon" })]);
    await db.exec(uid ? "set local role authenticated" : "set local role anon");
    return (await db.query(sql, p)).rows;
  } finally { await db.exec("rollback"); }
};
const frage = async (wer, monat = "2026-12", ma = "anna-a") => (await als(wer, "select public.lohn_freigegeben_frage($1, $2) a", [monat, ma]))[0].a;

beforeAll(async () => {
  db = await baseAufbauen();
  // la question se pose par session : profils avec leur rôle réel
  let i = 0; for (const [n, role, drole] of [["kraftstoff", "kraftstoff", "kraftstoff"], ["lohn", "lohn", "lohn"], ["fuhrpark", "fuhrpark", "fuhrpark"]]) {
    ID[n] = `00000000-0000-4000-8000-0000000a7fb${i++}`;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [ID[n], n + "-frage@test"]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3::public.rolle, $4)", [ID[n], n + "-frage@test", role, drole]);
  }
  await setzen(db, "state:lohnfreigabe", { "2026-12|anna-a": { status: "freigegeben", brutto: 1990, von: "Lea Lohn", am: "2026-12-20" }, "2026-12|bert-b": { status: "zurueckgenommen", brutto: 1800 } });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

it("Kraftstoff-Manager und Lohn : ja für freigegeben, nein für zurückgenommen, fehlend, anderen Monat", async () => {
  for (const wer of ["kraftstoff", "lohn"]) expect([await frage(wer), await frage(wer, "2026-12", "bert-b"), await frage(wer, "2026-12", "cem-c"), await frage(wer, "2026-11")]).toEqual([true, false, false, false]);
});
it("wer das heute nicht darf, bekommt null ; ohne Anmeldung gar keinen Zugang", async () => {
  expect([await frage("fuhrpark"), await frage("anna"), await frage("bert")]).toEqual([null, null, null]);
  await expect(frage("niemand")).rejects.toThrow(/permission denied/);
});
it("unlesbare Angaben : null, nie « nein »", async () => {
  expect([await frage("kraftstoff", "Dezember"), await frage("kraftstoff", "2026-12", " ")]).toEqual([null, null]);
  await db.query("begin"); await db.query("update public.app_state set value = '[1]' where key = 'state:lohnfreigabe'");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ID.kraftstoff, role: "authenticated", user_role: "kraftstoff" })]);
  expect((await db.query("select public.lohn_freigegeben_frage('2026-12', 'anna-a') a")).rows[0].a).toBe(null); await db.query("rollback");
});
it("der Kraftstoff-Manager liest state:lohnfreigabe weiter nicht, weder die Zeile noch einen Teil", async () => {
  expect(await als("kraftstoff", "select value from public.app_state where key = 'state:lohnfreigabe'")).toEqual([]);
  expect((await als("kraftstoff", "select public.app_state_eigen_lesen('state:lohnfreigabe') a"))[0].a).toBe(null);
  expect((await als("kraftstoff", "select public.app_state_lesbar('state:lohnfreigabe') a"))[0].a).toBe(false);
});
it("zweimal spielbar ; die Umkehr nimmt die Funktion weg", async () => {
  await db.exec(fs.readFileSync(`supabase/migrations/${DATEI}.sql`, "utf8")); expect(await frage("kraftstoff")).toBe(true);
  await db.exec(fs.readFileSync(`supabase/rollback/${DATEI}_inverse.sql`, "utf8")); await expect(frage("kraftstoff")).rejects.toThrow(/does not exist/);
});
