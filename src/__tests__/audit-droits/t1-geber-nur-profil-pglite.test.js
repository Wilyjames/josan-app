// ============================================================
//  NUIT 21.11.2026 (M8.ma, relève 3) — e18_01 · LA GARDE SERVEUR PREND UN NOM POUR UN DONNEUR.
//
//  koord_t1_urteil (20261113432920, porte C15 e18_01 — scharf en prod et en staging, mesure F3
//  06:59Z) juge le donneur d'une tâche par `gesetztVon` EN PREMIER, quel qu'il soit. Le client
//  (koordination/logic.js `aufgabePoseur`) ne prend `gesetztVon` que si c'est un PROFIL ; sinon
//  `zugewiesenVon`, puis `gesetztVon` tel quel, puis « teamleiter » pour une tâche zugewiesen.
//  L'entrée de Koordination « LN abgelehnt: … » (ln/managementRepository.js `lnAblehnungEskalieren`)
//  porte gesetztVon = le NOM du prüfer, zugewiesenVon = « lnb » : le client laisse le LN-Management
//  la prüfen, le serveur la refuse 42501. La même entrée ne s'efface pas non plus par son donneur.
//
//  Correctif : migration (fichier, jamais posée hors PGlite) — la garde suit l'ordre du client.
//  Même droit, aucun droit nouveau. Données inventées ; toutes les migrations, porte scharf.
// ============================================================
import { it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
import { koordGarde } from "./_koord-schalter.js";
let db;
const LN = (x = {}) => ({ id: "ln-abgelehnt:19.10-25.10.26|3|0", titel: "LN abgelehnt: NUIT-BAU · Di 20.10.", besitzerRolle: "einsatzleiter",
  prioritaet: "wichtig", quelle: "auto_vorschlag", vorschlagKey: "ln-abgelehnt:19.10-25.10.26|3|0",
  zugewiesenVon: "lnb", gesetztVon: "Petra Prüfer", refTabelle: "ln", refId: "19.10-25.10.26|3|0", status: "offen", statusVerlauf: [], ...x });
const basis = (todos) => ({ todos, ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] });
let stand = basis([LN()]);
beforeAll(async () => { db = await weltAufbauen(); await koordGarde(db, "an"); }, 600000);
afterAll(async () => db && db.close());
const setzen = async (v) => {
  stand = v;
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:koordination', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(v)]);
  await db.exec("set session_replication_role = origin");
};
beforeEach(async () => { await setzen(basis([LN()])); });
const schreibe = async (wer, f) => als(db, wer, async () => {
  const v = JSON.parse(JSON.stringify(stand)); f(v);
  try { await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(v)]); return "ok"; }
  catch (e) { return e.code; }
});

it("« LN abgelehnt » : le LN-Management (zugewiesenVon lnb, gesetztVon = un nom) la prüft → ok", async () => {
  expect(await schreibe("lnb", (v) => { v.todos[0].status = "geprueft"; v.todos[0].geprueftVon = "Petra Prüfer"; })).toBe("ok");
});
it("« LN abgelehnt » rendue erledigt par l'Einsatzleitung : le LN-Management la prüft → ok", async () => {
  await setzen(basis([LN({ status: "erledigt" })]));
  expect(await schreibe("lnb", (v) => { v.todos[0].status = "geprueft"; })).toBe("ok");
});
it("« LN abgelehnt » : son donneur (lnb) la retire → ok", async () => {
  expect(await schreibe("lnb", (v) => { v.todos = []; })).toBe("ok");
});
it("contre-cas : un tiers (kraftstoff) ne la prüft pas, ne la retire pas → 42501", async () => {
  expect(await schreibe("kraftstoff", (v) => { v.todos[0].status = "geprueft"; })).toBe("42501");
  expect(await schreibe("kraftstoff", (v) => { v.todos = []; })).toBe("42501");
});
it("contre-cas : la porteuse (einsatzleiter) ne prüft pas sa propre entrée → 42501 ; elle la meldet erledigt → ok", async () => {
  expect(await schreibe("einsatzleiter", (v) => { v.todos[0].status = "geprueft"; })).toBe("42501");
  expect(await schreibe("einsatzleiter", (v) => { v.todos[0].status = "erledigt"; })).toBe("ok");
});
it("contre-cas : gesetztVon EST un profil (teamleiter) devant zugewiesenVon lnb — jugé comme avant : teamleiter oui, lnb non", async () => {
  await setzen(basis([LN({ gesetztVon: "teamleiter" })]));
  expect(await schreibe("lnb", (v) => { v.todos[0].status = "geprueft"; })).toBe("42501");
  expect(await schreibe("teamleiter", (v) => { v.todos[0].status = "geprueft"; })).toBe("ok");
});
it("contre-cas : un nom seul, sans zugewiesenVon — le nom reste le donneur (comme le client) : aucun profil ne prüft hors sur-droit", async () => {
  await setzen(basis([LN({ zugewiesenVon: null })]));
  expect(await schreibe("lnb", (v) => { v.todos[0].status = "geprueft"; })).toBe("42501");
  expect(await schreibe("chefin", (v) => { v.todos[0].status = "geprueft"; })).toBe("ok");
});
it("contre-cas : tâche zugewiesen sans donneur nommé → « teamleiter » comme avant", async () => {
  await setzen(basis([LN({ zugewiesenVon: null, gesetztVon: null, quelle: "zugewiesen" })]));
  expect(await schreibe("lnb", (v) => { v.todos[0].status = "geprueft"; })).toBe("42501");
  expect(await schreibe("teamleiter", (v) => { v.todos[0].status = "geprueft"; })).toBe("ok");
});
it("détour inchangé : lnb ne change pas le donneur d'une entrée qu'un profil a donnée → 42501", async () => {
  await setzen(basis([LN({ gesetztVon: "teamleiter" })]));
  expect(await schreibe("lnb", (v) => { v.todos[0].gesetztVon = "lnb"; })).toBe("42501");
});
