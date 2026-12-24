// 24.12.2026 · Was der Server zu den zwei neuen Schreibungen sagt (alle Migrationen, PGlite, Daten erfunden) :
//  ① lohn:abzug_erstattung_1224 — die Rolle « lohn » ergänzt `erstattungen` in einem Abzug eines ABGESCHLOSSENEN Monats ;
//  ② kraftstoff:teil_rueckforderung_1224 — eine Teil-Forderung wächst in derselben Zeile (trg_12 an).
import { it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, U } from "../../../__tests__/w4/_ma-schreiben.js";

const K = "state:fuelreq"; let db;
const LZ = { id: "l1", maId: "anna-a", maName: "Anna Arndt", betrag: 91.59, monat: "2026-11", status: "bestaetigt", grund: "Differenz" };
const START = (mehr = {}) => ({ anfragen: [{ id: "a1", maId: "anna-a", status: "angenommen", betragFreigegeben: 60 }], transaktionen: [], belege: [], konten: {}, chats: [], rueckzahlungen: [], belegverluste: [],
  doppelVersuche: [], doppelFreigaben: [], lohnabzuege: [LZ], bewegungen: [{ id: "bw-0", maId: "anna-a", betrag: 75.69, grund: "korrektur", refId: "b1" }], ...mehr });

beforeAll(async () => {
  db = await baseAufbauen();
  for (const [n, id] of [["lohn", "00000000-0000-4000-8000-0000000a7fa1"], ["kraftstoff", "00000000-0000-4000-8000-0000000a7fa2"]]) {
    U["p1224" + n] = id;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, n + "-1224@test"]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, n + "-1224@test", n]);
  }
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await db.query(`update public.app_config set value = value || '{"kraftstoff:rueckzahlung_nur_genehmigt":"an","lohn.abzug_folgemonat":"ein"}'::jsonb where key = 'read_from'`);
  await setzen(db, "state:monatsabschluss", { "2026-11": { status: "geschlossen" } });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const erstatten = (s) => ({ ...s, lohnabzuege: [{ ...s.lohnabzuege[0], erstattungen: [{ id: "e1", monat: "2026-12", betrag: 75.69, von: "Lohn", am: "2026-12-24T08:00:00Z" }] }],
  bewegungen: [...s.bewegungen, { id: "bw-1", maId: "anna-a", betrag: -75.69, grund: "lohnabzug_storno", refId: "l1" }] });

it("① die Rückgabe in der alten Zeile wird angenommen, auch wenn deren Monat zu ist", async () => {
  await setzen(db, K, START());
  expect(await aendern(db, "p1224lohn", K, erstatten)).toEqual({ ok: true });
  expect((await lesen(db, K)).value.lohnabzuege[0]).toMatchObject({ betrag: 91.59, monat: "2026-11", erstattungen: [{ betrag: 75.69 }] });
});
it("① eine neue Zeile vom Lohn lehnt der Server ab (darum steht die Rückgabe in der alten)", async () => {
  await setzen(db, K, START());
  const r = await aendern(db, "p1224lohn", K, (s) => ({ ...s, lohnabzuege: [...s.lohnabzuege, { ...LZ, id: "l2", betrag: -75.69, monat: "2026-12" }] }));
  expect(r.ok).not.toBe(true);
});
it("② dieselbe Rückforderung wächst ; eine zweite für dieselbe Anfrage lehnt der Server ab", async () => {
  const rz = { id: "r1", anfrageId: "a1", maId: "anna-a", betrag: 20, status: "erledigt", teilFahrten: ["w_0_0_0"], teilGefordert: 20 };
  await setzen(db, K, START({ rueckzahlungen: [rz] }));
  expect(await aendern(db, "p1224kraftstoff", K, (s) => ({ ...s, rueckzahlungen: [{ ...rz, status: "offen", teilFahrten: ["w_0_0_0", "w_0_1_0"], teilGefordert: 40, teilErledigt: [{ betrag: 20 }] }] }))).toEqual({ ok: true });
  const r = await aendern(db, "p1224kraftstoff", K, (s) => ({ ...s, rueckzahlungen: [...s.rueckzahlungen, { ...rz, id: "r2", status: "offen" }] }));
  expect(r.message).toMatch(/bereits angefordert/);
});
