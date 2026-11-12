// ============================================================
//  M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte W-03, Migration 20261111429410.
//  Schalter read_from["kraftstoff.ma_doppel_lesen"] (AUS = heute).
//  Anna und Bert (Mitarbeiter) lesen und schreiben über ihre Part
//  (app_state_eigen_lesen / _schreiben), wie der Client ; der Kraftstoff-Manager
//  (Konto « km », drole kraftstoff) gibt am Leitstand frei. Der Weg des Clients :
//  doppelTor (kraftstoff/repository.js:3478) sucht in S.doppelFreigaben
//  `!f.verbrauchtVon && f.schluessel === "tx:<tx>" && f.gegenBelegId === gegen.id`,
//  freigabeVerbrauchen setzt verbrauchtVon/verbrauchtAm. PGlite, alle Migrationen.
//  DATEN ERFUNDEN.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, eigenLesen, eigenAendern, U } from "../w4/_ma-schreiben.js";

const K = "state:fuelreq";
const SCHALTER = "kraftstoff.ma_doppel_lesen";
let db;

const schalter = async (an) => {
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await db.query(an ? `update public.app_config set value = value || jsonb_build_object($1::text, 'ein') where key = 'read_from'`
    : `update public.app_config set value = value - $1::text where key = 'read_from'`, [SCHALTER]);
};
const FR_A = { id: "fr-a", schluessel: "tx:tx-b", transaktionId: "tx-b", gegenBelegId: "bl-a", rang: "kmstand", grund: "Zwei Tankungen am selben Tag",
  freigegebenVon: "Kai Kraft", freigegebenAm: "2026-11-11T09:00:00Z", versuchId: "dv-a", verbrauchtVon: null, verbrauchtAm: null };
const DV_A = { id: "dv-a", schluessel: "tx:tx-b", gegenBelegId: "bl-a", rang: "kmstand", grund: "kmstand", transaktionId: "tx-b", maId: "anna-a",
  weg: "app", akteur: null, dateienSha256: [], belegBetrag: 50, text: "Dieser Tankbeleg wurde bereits von Anna Arndt eingereicht", status: "freigegeben", am: "2026-11-11T08:00:00Z", freigabeId: "fr-a" };
const FR_C = { id: "fr-c", schluessel: "tx:tx-c", transaktionId: "tx-c", gegenBelegId: "bl-x", rang: "datei", grund: "Bert Brandt : Quittung doppelt fotografiert",
  freigegebenVon: "Kai Kraft", freigegebenAm: "2026-11-11T09:30:00Z", versuchId: "dv-c", verbrauchtVon: null, verbrauchtAm: null };
const DV_C = { id: "dv-c", schluessel: "tx:tx-c", gegenBelegId: "bl-x", rang: "datei", grund: "datei", transaktionId: "tx-c", maId: "bert-b",
  weg: "app", text: "Dieser Tankbeleg wurde bereits von Bert Brandt eingereicht", status: "offen", am: "2026-11-11T08:30:00Z" };
const BELEG_A = { id: "bl-a", transaktionId: "tx-a", status: "eingereicht", dateiId: "f1", dateien: ["f1"], belegBetrag: 50, kmStand: 12345,
  betragGesendet: 50, betragAusgezahlt: 50, verbuchtDifferenz: 0, createdAt: "2026-11-10T08:00:00Z" };
const START = ({ freigaben = [], versuche = [] } = {}) => ({
  anfragen: [
    { id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "beleg_erhalten", betragFreigegeben: 50 },
    { id: "an-b", maId: "anna-a", name: "Anna Arndt", status: "angenommen", betragFreigegeben: 50 },
    { id: "an-c", maId: "bert-b", name: "Bert Brandt", status: "angenommen", betragFreigegeben: 30 },
  ],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", betrag: 50 }, { id: "tx-b", anfrageId: "an-b", betrag: 50 }, { id: "tx-c", anfrageId: "an-c", betrag: 30 }],
  belege: [BELEG_A,
    { id: "bl-b", transaktionId: "tx-b", dateiId: null, belegBetrag: null, betragGesendet: 50, betragAusgezahlt: 50, status: "fehlt", erinnerungsStufe: 1, verbuchtDifferenz: 0 },
    { id: "bl-c", transaktionId: "tx-c", dateiId: null, belegBetrag: null, betragGesendet: 30, betragAusgezahlt: 30, status: "fehlt", erinnerungsStufe: 1, verbuchtDifferenz: 0 }],
  bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], belegverluste: [], lohnabzuege: [],
  doppelVersuche: versuche, doppelFreigaben: freigaben,
});
/** Le second Tankbeleg d'Anna (même compteur, même montant que bl-a) sur la case « fehlt » bl-b. */
const zweiter = (s, freigabeId = null) => ({ ...s,
  belege: [...s.belege.filter((x) => x.transaktionId !== "tx-b"),
    { id: "bl-b", transaktionId: "tx-b", dateiId: "f2", dateien: ["f2"], belegBetrag: 50, betragGesendet: 50, betragAusgezahlt: 50,
      status: "eingereicht", createdAt: "2026-11-11T10:00:00Z", dateienSha256: [], kmStand: 12345, verbuchtDifferenz: 0, doppelFreigabeId: freigabeId }],
  anfragen: s.anfragen.map((a) => (a.id === "an-b" ? { ...a, status: "beleg_erhalten" } : a)) });
/** doppelTor ① (repository.js:3478), mot pour mot sur la vue lue. */
const freiAusSicht = (S) => (Array.isArray(S.doppelFreigaben) ? S.doppelFreigaben : [])
  .find((f) => f && !f.verbrauchtVon && f.schluessel === "tx:tx-b" && f.gegenBelegId === "bl-a");

beforeAll(async () => {
  db = await baseAufbauen();
  U.km = "00000000-0000-4000-8000-0000000a7f91";
  await db.query("insert into auth.users (id, email) values ($1, 'km-w03@test')", [U.km]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'km-w03@test', 'disposition', 'kraftstoff')", [U.km]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

it("AUS (heute, rouge de l'audit) : la vue d'Anna n'a ni doppelFreigaben ni doppelVersuche", async () => {
  await schalter(false); await setzen(db, K, START({ freigaben: [FR_A, FR_C], versuche: [DV_A, DV_C] }));
  const v = (await eigenLesen(db, "anna", K)).value;
  expect(Object.keys(v)).not.toContain("doppelFreigaben");
  expect(Object.keys(v)).not.toContain("doppelVersuche");
});

it("EIN : Anna lit SA libération et SA tentative — rien de Bert, aucun texte libre", async () => {
  await schalter(true); await setzen(db, K, START({ freigaben: [FR_A, FR_C], versuche: [DV_A, DV_C] }));
  const v = (await eigenLesen(db, "anna", K)).value;
  expect(v.doppelFreigaben).toEqual([{ id: "fr-a", schluessel: "tx:tx-b", transaktionId: "tx-b", gegenBelegId: "bl-a", rang: "kmstand",
    versuchId: "dv-a", freigegebenAm: "2026-11-11T09:00:00Z", verbrauchtVon: null, verbrauchtAm: null }]);
  expect(v.doppelVersuche).toEqual([{ id: "dv-a", schluessel: "tx:tx-b", transaktionId: "tx-b", maId: "anna-a", gegenBelegId: "bl-a",
    rang: "kmstand", weg: "app", status: "freigegeben", am: "2026-11-11T08:00:00Z", freigabeId: "fr-a" }]);
  const doppel = JSON.stringify([v.doppelFreigaben, v.doppelVersuche]);
  for (const fremd of ["tx-c", "fr-c", "dv-c", "bert", "Bert", "Kai Kraft", "Zwei Tankungen"]) expect(doppel).not.toContain(fremd);
  const b = (await eigenLesen(db, "bert", K)).value;
  expect(b.doppelFreigaben.map((x) => x.id)).toEqual(["fr-c"]);
  expect(b.doppelVersuche.map((x) => x.id)).toEqual(["dv-c"]);
  expect(JSON.stringify([b.doppelFreigaben, b.doppelVersuche])).not.toMatch(/anna|tx-b|fr-a|dv-a/);
});

it("EIN · parcours : refus 23514 → tentative gardée → libération du Leitstand → Anna la trouve (doppelTor) et le second Beleg passe", async () => {
  await schalter(true); await setzen(db, K, START());
  // ① sans libération : le serveur refuse (trg_11, check_violation)
  const r1 = await eigenAendern(db, "anna", K, (s) => zweiter(s));
  expect(r1.code).toBe("23514");
  // ② doppelVersuchMerken : la tentative refusée s'écrit (avant : fondue en silence)
  const r2 = await eigenAendern(db, "anna", K, (s) => ({ ...s, doppelVersuche: [...s.doppelVersuche,
    { id: "dv:tx:tx-b:bl-a", schluessel: "tx:tx-b", gegenBelegId: "bl-a", rang: "kmstand", grund: "kmstand", transaktionId: "tx-b", maId: "anna-a",
      weg: "app", akteur: null, dateienSha256: [], belegBetrag: 50, text: "Dieser Tankbeleg wurde bereits eingereicht", status: "offen", am: "2026-11-11T10:00:00Z" }] }));
  expect(r2).toEqual({ ok: true });
  expect((await lesen(db, K)).value.doppelVersuche.map((x) => x.id)).toEqual(["dv:tx:tx-b:bl-a"]);
  // ③ le Kraftstoff-Manager libère (doppelbelegFreigebenTor)
  const r3 = await aendern(db, "km", K, (s) => ({ ...s,
    doppelFreigaben: [...s.doppelFreigaben, { ...FR_A, versuchId: "dv:tx:tx-b:bl-a" }],
    doppelVersuche: s.doppelVersuche.map((x) => ({ ...x, status: "freigegeben", freigabeId: "fr-a", entschiedenVon: "Kai Kraft", entschiedenAm: "2026-11-11T11:00:00Z" })) }));
  expect(r3).toEqual({ ok: true });
  // ④ Anna relit : doppelTor trouve la libération ; freigabeVerbrauchen + dépôt
  const sicht = (await eigenLesen(db, "anna", K)).value;
  const frei = freiAusSicht(sicht);
  expect(frei && frei.id).toBe("fr-a");
  const r4 = await eigenAendern(db, "anna", K, (s) => ({ ...zweiter(s, frei.id),
    doppelFreigaben: [...s.doppelFreigaben.filter((x) => x.id !== frei.id), { ...frei, verbrauchtVon: "bl-b", verbrauchtAm: "2026-11-11T12:00:00Z" }] }));
  expect(r4).toEqual({ ok: true });
  const w = (await lesen(db, K)).value;
  expect(w.belege.find((x) => x.id === "bl-b").status).toBe("eingereicht");
  expect(w.doppelFreigaben).toEqual([{ ...FR_A, versuchId: "dv:tx:tx-b:bl-a", verbrauchtVon: "bl-b", verbrauchtAm: "2026-11-11T12:00:00Z" }]);
});

it("AUS : le même parcours reste bloqué — la tentative est perdue, la libération invisible, le second Beleg refusé (23514)", async () => {
  await schalter(false); await setzen(db, K, START());
  const r2 = await eigenAendern(db, "anna", K, (s) => ({ ...s, doppelVersuche: [{ id: "dv:tx:tx-b:bl-a", schluessel: "tx:tx-b", gegenBelegId: "bl-a", transaktionId: "tx-b", maId: "anna-a", status: "offen" }] }));
  expect(r2.ok).toBe(true);
  expect((await lesen(db, K)).value.doppelVersuche).toEqual([]);
  await setzen(db, K, START({ freigaben: [FR_A] }));
  const sicht = (await eigenLesen(db, "anna", K)).value;
  expect(freiAusSicht(sicht)).toBeUndefined();
  const r4 = await eigenAendern(db, "anna", K, (s) => ({ ...zweiter(s, "fr-a"), doppelFreigaben: [{ ...FR_A, verbrauchtVon: "bl-b", verbrauchtAm: "2026-11-11T12:00:00Z" }] }));
  expect(r4.code).toBe("23514");
});

it("EIN : Anna ne crée pas de libération, ne retire pas la sienne, ne change que verbrauchtVon/Am, ne touche pas celles de Bert", async () => {
  await schalter(true);
  await setzen(db, K, START({ freigaben: [FR_A, FR_C] }));
  const neu = await eigenAendern(db, "anna", K, (s) => ({ ...s, doppelFreigaben: [...s.doppelFreigaben,
    { id: "fr-x", schluessel: "tx:tx-a", transaktionId: "tx-a", gegenBelegId: "bl-a", verbrauchtVon: null }] }));
  expect(neu.ok).toBe(false);
  const weg = await eigenAendern(db, "anna", K, (s) => ({ ...s, doppelFreigaben: [] }));
  expect(weg.ok).toBe(false);
  // celle de Bert (cachée) : la fusion garde l'entrée d'autrui telle quelle — rien n'est écrit
  await eigenAendern(db, "anna", K, (s) => ({ ...s, doppelFreigaben: [...s.doppelFreigaben, { ...FR_C, verbrauchtVon: "bl-b" }] }));
  expect((await lesen(db, K)).value.doppelFreigaben).toEqual([FR_A, FR_C]);
  await eigenAendern(db, "anna", K, (s) => ({ ...s, doppelFreigaben: s.doppelFreigaben.map((x) => ({ ...x, gegenBelegId: "bl-zz", grund: "selbst" })) }));
  expect((await lesen(db, K)).value.doppelFreigaben).toEqual([FR_A, FR_C]);
});

it("EIN : Anna n'ajoute pas de tentative sur la transaction de Bert", async () => {
  await schalter(true); await setzen(db, K, START());
  const r = await eigenAendern(db, "anna", K, (s) => ({ ...s, doppelVersuche: [{ id: "dv-x", schluessel: "tx:tx-c", gegenBelegId: "bl-a", transaktionId: "tx-c", maId: "anna-a", status: "offen" }] }));
  expect(r.ok).toBe(false);
  expect((await lesen(db, K)).value.doppelVersuche).toEqual([]);
});

it("EIN · témoin : le Kraftstoff-Manager lit la clé entière (texte et motif compris)", async () => {
  await schalter(true); await setzen(db, K, START({ freigaben: [FR_A, FR_C], versuche: [DV_A, DV_C] }));
  const r = await aendern(db, "km", K, (s) => {
    expect(s.doppelFreigaben).toEqual([FR_A, FR_C]); expect(s.doppelVersuche).toEqual([DV_A, DV_C]);
    return s;
  });
  expect(r.ok).toBe(true);
});

it("ROLLBACK : le Schalter retiré, la vue d'Anna redevient celle d'avant", async () => {
  await schalter(false); await setzen(db, K, START({ freigaben: [FR_A], versuche: [DV_A] }));
  const v = (await eigenLesen(db, "anna", K)).value;
  expect(v.doppelFreigaben).toBeUndefined();
  expect(v.doppelVersuche).toBeUndefined();
});
