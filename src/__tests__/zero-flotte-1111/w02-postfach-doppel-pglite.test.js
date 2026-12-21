// ============================================================
//  M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte W-02, Migration 20261111429440
//  (sans Schalter). Un profil du seul domaine « dateien » (drole fuhrpark, Baustellen-
//  Postfach) garde la trace d'un Doppelbeleg refusé (doppelVersuchMerken, repository.js
//  :3517) et consomme la Freigabe du Leitstand (tankbelegDirektAnlegen :887-897,
//  freigabeVerbrauchen). PGlite, toutes les migrations. DATEN ERFUNDEN.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, U } from "../w4/_ma-schreiben.js";

const K = "state:fuelreq";
let db;
const BL_D = { id: "bl-d", direkt: true, quelle: "postfach", transaktionId: null, dateiId: "f2", dateienSha256: ["abc"], belegBetrag: 50, status: "eingereicht", createdAt: "2026-11-10T08:00:00Z" };
const FR = { id: "fr-p", schluessel: "sha:abc", transaktionId: null, gegenBelegId: "bl-d", rang: "datei", grund: "zwei Seiten derselben Quittung",
  freigegebenVon: "Kai Kraft", freigegebenAm: "2026-11-11T09:00:00Z", versuchId: "dv:sha:abc:bl-d", verbrauchtVon: null, verbrauchtAm: null };
const DV = { id: "dv:sha:abc:bl-d", schluessel: "sha:abc", gegenBelegId: "bl-d", rang: "datei", grund: "datei", transaktionId: null, maId: null,
  weg: "postfach", akteur: "Fritz Fuhr", dateienSha256: ["abc"], belegBetrag: 50, text: "Dieser Tankbeleg wurde bereits eingereicht", status: "offen", am: "2026-11-11T08:00:00Z" };
const START = ({ freigaben = [], versuche = [] } = {}) => ({ anfragen: [], transaktionen: [], belege: [BL_D], bewegungen: [], konten: {}, chats: [],
  rueckzahlungen: [], belegverluste: [], lohnabzuege: [], doppelVersuche: versuche, doppelFreigaben: freigaben });
const zweiter = (s, frei = null) => ({ ...s,
  belege: [...s.belege, { id: "bl-e", direkt: true, quelle: "postfach", transaktionId: null, dateiId: "f3", dateienSha256: ["abc"], belegBetrag: 50,
    status: "eingereicht", createdAt: "2026-11-11T10:00:00Z", erfasstVon: "Fritz Fuhr", doppelFreigabeId: frei ? frei.id : null, betragGesendet: null }],
  ...(frei ? { doppelFreigaben: [...s.doppelFreigaben.filter((x) => x.id !== frei.id), { ...frei, verbrauchtVon: "bl-e", verbrauchtAm: "2026-11-11T10:00:00Z" }] } : {}) });

beforeAll(async () => {
  db = await baseAufbauen();
  for (const [k, id, d] of [["fuhrpark", "00000000-0000-4000-8000-0000000a7f93", "fuhrpark"], ["km", "00000000-0000-4000-8000-0000000a7f94", "kraftstoff"]]) {
    U[k] = id;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${k}-w02@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, `${k}-w02@test`, d]);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

it("Postfach : la trace du refus (doppelVersuche, « offen ») s'écrit (avant : 42501 avalé)", async () => {
  await setzen(db, K, START());
  const r = await aendern(db, "fuhrpark", K, (s) => ({ ...s, doppelVersuche: [...s.doppelVersuche, DV] }));
  expect(r).toEqual({ ok: true });
  expect((await lesen(db, K)).value.doppelVersuche).toEqual([DV]);
});

it("Postfach : ajout seulement — pas de tentative déjà tranchée, pas de changement ni de retrait d'une tentative", async () => {
  await setzen(db, K, START());
  expect((await aendern(db, "fuhrpark", K, (s) => ({ ...s, doppelVersuche: [{ ...DV, status: "freigegeben" }] }))).code).toBe("42501");
  await setzen(db, K, START({ versuche: [DV] }));
  expect((await aendern(db, "fuhrpark", K, (s) => ({ ...s, doppelVersuche: [{ ...DV, status: "verworfen" }] }))).code).toBe("42501");
  expect((await aendern(db, "fuhrpark", K, (s) => ({ ...s, doppelVersuche: [] }))).ok).toBe(false);
  expect((await lesen(db, K)).value.doppelVersuche).toEqual([DV]);
});

it("Postfach : le second Beleg refusé sans Freigabe (23514), puis passe en consommant la Freigabe du Leitstand", async () => {
  await setzen(db, K, START({ freigaben: [FR] }));
  expect((await aendern(db, "fuhrpark", K, (s) => zweiter(s))).code).toBe("23514");
  const r = await aendern(db, "fuhrpark", K, (s) => zweiter(s, s.doppelFreigaben[0]));
  expect(r).toEqual({ ok: true });
  const w = (await lesen(db, K)).value;
  expect(w.belege.map((b) => b.id)).toEqual(["bl-d", "bl-e"]);
  expect(w.doppelFreigaben).toEqual([{ ...FR, verbrauchtVon: "bl-e", verbrauchtAm: "2026-11-11T10:00:00Z" }]);
});

it("Postfach : ne crée pas de Freigabe, n'en retire pas, n'en change pas le motif, ne re-consomme pas une Freigabe consommée", async () => {
  await setzen(db, K, START({ freigaben: [FR] }));
  expect((await aendern(db, "fuhrpark", K, (s) => ({ ...s, doppelFreigaben: [...s.doppelFreigaben, { ...FR, id: "fr-x" }] }))).ok).toBe(false);
  expect((await aendern(db, "fuhrpark", K, (s) => ({ ...s, doppelFreigaben: [] }))).ok).toBe(false);
  expect((await aendern(db, "fuhrpark", K, (s) => ({ ...s, doppelFreigaben: [{ ...FR, grund: "selbst" }] }))).ok).toBe(false);
  await setzen(db, K, START({ freigaben: [{ ...FR, verbrauchtVon: "bl-e", verbrauchtAm: "2026-11-11T10:00:00Z" }] }));
  expect((await aendern(db, "fuhrpark", K, (s) => ({ ...s, doppelFreigaben: [{ ...FR, verbrauchtVon: "bl-z", verbrauchtAm: "2026-11-11T12:00:00Z" }] }))).ok).toBe(false);
});

it("témoins : le Postfach dépose un Beleg direct sans doublon ; le Kraftstoff-Manager libère et tranche comme avant", async () => {
  await setzen(db, K, START());
  const r = await aendern(db, "fuhrpark", K, (s) => ({ ...s, belege: [...s.belege, { ...BL_D, id: "bl-n", dateiId: "f7", dateienSha256: ["fff"] }] }));
  expect(r).toEqual({ ok: true });
  await setzen(db, K, START({ versuche: [DV] }));
  const k = await aendern(db, "km", K, (s) => ({ ...s, doppelFreigaben: [FR],
    doppelVersuche: s.doppelVersuche.map((v) => ({ ...v, status: "freigegeben", freigabeId: "fr-p", entschiedenVon: "Kai Kraft" })) }));
  expect(k).toEqual({ ok: true });
});
