// D3 (train 39, 13.11.2026, M2.s-droits37, ordre M4 hy1q ; v2 = option A, décision M4 ib1d) — R3 koord / T1
// revient DERRIÈRE SA PORTE C15 e18_01 (scharf = false par défaut). Ce banc prouve :
//  ① sous AUS (porte posée par la migration, scharf = false ; ou remise à false), c15_e18_garde laisse
//     passer ce qu'elle laisse passer aujourd'hui (aucun droit retiré sans interrupteur) ;
//  ② porte scharf (AN) : la même écriture est refusée (42501) ;
//  ③ la fonction neuve koord_t1_urteil(...) n'est appelable ni par anon ni par authenticated (42501) ;
//  ③b la migration pose la porte e18_01 à scharf = false, sans écraser une porte déjà réglée ;
//  ④ sous AUS, 5 écritures (T1, T1b, R1, R3, témoin donneur) rendent le MÊME code et la MÊME valeur
//     que dans le monde SANS 20261113432920 (= corps posé 20261031160200) — demande A.mig vyqf.
// Données inventées.
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
import { koordGarde } from "./_koord-schalter.js";
let db;
const todo = { id: "t-1", titel: "Ordner prüfen", besitzerRolle: "verwaltung", zugewiesenVon: "teamleiter",
  quelle: "zugewiesen", status: "erledigt", statusVerlauf: [] };
const wert = (status) => JSON.stringify({ todos: [{ ...todo, status, ...(status === "geprueft" ? { geprueftVon: "kraftstoff" } : {}) }], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] });
async function poser() {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:koordination', $1, 1) on conflict (key) do update set value = excluded.value", [wert("erledigt")]);
  await db.exec("set session_replication_role = origin");
}
async function kraftstoffPrueft() {
  let code = "ok";
  await als(db, "kraftstoff", async () => {
    try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [wert("geprueft")]); } catch (e) { code = e.code; }
  });
  const v = String((await db.query("select value from public.app_state where key = 'state:koordination'")).rows[0].value);
  return { code, geprueft: v.includes("geprueft") };
}
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => db && db.close());

it("①⁰ la migration pose la porte e18_01, scharf = false", async () => {
  const r = (await db.query("select scharf from public.app_state_c15_schalter where tuer = 'e18_01'")).rows;
  expect(r).toEqual([{ scharf: false }]);
});
it("① AUS (porte posée par la migration) : kraftstoff passe la tâche du Teamleiter à « geprueft » → passe, comme aujourd'hui", async () => {
  await poser();
  expect(await kraftstoffPrueft()).toEqual({ code: "ok", geprueft: true });
});
it("① AUS (porte remise à false) : même écriture → passe, comme aujourd'hui", async () => {
  await koordGarde(db, "aus"); await poser();
  expect(await kraftstoffPrueft()).toEqual({ code: "ok", geprueft: true });
});
it("② AN (porte e18_01 scharf) : même écriture → 42501, la valeur ne bouge pas", async () => {
  await koordGarde(db, "an"); await poser();
  expect(await kraftstoffPrueft()).toEqual({ code: "42501", geprueft: false });
  await koordGarde(db, "aus");
});
for (const rolle of ["anon", "authenticated"]) {
  it(`③ ${rolle} n'appelle pas koord_t1_urteil(...) → 42501`, async () => {
    let code = "ok";
    await db.exec(`set role ${rolle}`);
    try { await db.query("select public.koord_t1_urteil('UPDATE', 'state:koordination', null, null)"); } catch (e) { code = e.code; } finally { await db.exec("reset role"); }
    expect(code).toBe("42501");
  });
}
it("③b rejouer l'insert de la migration n'écrase pas une porte déjà scharf", async () => {
  await koordGarde(db, "an");
  await db.exec(`insert into public.app_state_c15_schalter (tuer, scharf, notiz) values ('e18_01', false, 'rejeu') on conflict (tuer) do nothing`);
  expect((await db.query("select scharf from public.app_state_c15_schalter where tuer = 'e18_01'")).rows).toEqual([{ scharf: true }]);
  await koordGarde(db, "aus");
});

// ④ AUS comparé au corps posé 160200 (monde sans 20261113432920)
const OHNE = "20261113432920_t1_koord_aufgaben_garde.sql";
const SZENEN = [
  ["T1 kraftstoff prüft", "kraftstoff", (t) => ({ todos: [{ ...t, status: "geprueft", geprueftVon: "kraftstoff" }] })],
  ["T1b kraftstoff vide todos", "kraftstoff", () => ({ todos: [] })],
  ["R1 kraftstoff storniert", "kraftstoff", (t) => ({ todos: [{ ...t, status: "storniert" }] })],
  ["R3 verwaltung efface la tâche donnée", "verwaltung", () => ({ todos: [] })],
  ["témoin teamleiter prüft", "teamleiter", (t) => ({ todos: [{ ...t, status: "geprueft", geprueftVon: "teamleiter" }] })],
];
async function szene(d, wer, f) {
  const leer = { ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] };
  await d.exec("set session_replication_role = replica");
  await d.query("insert into public.app_state (key, value, version) values ('state:koordination', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ ...leer, todos: [todo] })]);
  await d.exec("set session_replication_role = origin");
  let code = "ok";
  await als(d, wer, async () => {
    try { await d.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify({ ...leer, ...f(todo) })]); } catch (e) { code = e.code; }
  });
  return { code, wert: (await d.query("select value from public.app_state where key = 'state:koordination'")).rows[0].value };
}
it("④ AUS = corps posé 160200 : mêmes codes, mêmes valeurs sur 5 écritures", async () => {
  const alt = await weltAufbauen({ ohne: [OHNE] });
  try {
    await koordGarde(db, "aus");
    const ist = [], soll = [];
    for (const [, wer, f] of SZENEN) { ist.push(await szene(db, wer, f)); soll.push(await szene(alt, wer, f)); }
    console.log("[④]", SZENEN.map(([n], i) => `${n}: ${ist[i].code}/${soll[i].code}`).join(" · "));
    expect(ist).toEqual(soll);
    expect(soll.map((x) => x.code)).toEqual(["ok", "ok", "ok", "ok", "ok"]);   // aujourd'hui (160200) : rien n'est gardé
  } finally { await alt.close(); }
}, 600000);
