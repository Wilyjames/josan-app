// ============================================================
//  AUDIT L6 · VAGUE 2 (30.11.2026) — la passation des relances au serveur.
//  Migrations 20261130161000 (parité de la règle du Tankbeleg) et 20261130161100 (uebernommen).
//  PGlite, toutes les migrations, droits de production. Un seul monde : SANS les deux (le rouge), puis AVEC.
//  DONNÉES INVENTÉES.
//   ① PARITÉ : la règle serveur rend ce que rend tankbelegMahnungen d'AUJOURD'HUI, `daten` compris
//      (mitVollHinweis, abgelehntAm) — rouge avant 161000
//   ② la passation : waechter_uhr_stand() → serverFuehrt vrai pour ks-beleg-mahnung et uk-bedarf, faux pour
//      uk-leerstand / uk-freigabe ; faux quand l'horloge est arrêtée — rouge avant 161100
//   ③ le tick mène la famille : les cloches arrivent (daten.abgelehntAm compris) ; rejouer n'écrit rien
//   ④ le CHECK refuse toujours une famille sans meneur ; la migration est rejouable
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { tankbelegMahnungen } from "../../modules/kraftstoff/logic.js";
import { serverFuehrt, WAECHTER_FAMILIEN } from "../../modules/notifications/waechterUhr.js";

const M1 = "20261130161000_ks_beleg_mahnung_paritaet.sql";
const M2 = "20261130161100_waechter_passation_ks_uk_bedarf.sql";
const JETZT = new Date();
const vor = (tage) => new Date(JETZT.getTime() - tage * 86400000).toISOString();
const A = (id, o = {}) => ({ id, maId: "anna-a", name: "MA Test", status: "angenommen", betragFreigegeben: 40, ...o });
const S = {
  anfragen: [A("a3"), A("a7"), A("a14"), A("a-voll"), A("a-abl"), A("a-abl-ohne-am"), A("a-ok")],
  transaktionen: [
    { id: "t3", anfrageId: "a3", betrag: 40, gesendetAm: vor(4) },
    { id: "t7", anfrageId: "a7", betrag: 40, gesendetAm: vor(8) },
    { id: "t14", anfrageId: "a14", betrag: 40, gesendetAm: vor(15) },
    { id: "t-voll", anfrageId: "a-voll", betrag: 40, gesendetAm: vor(5) },
    { id: "t-abl", anfrageId: "a-abl", betrag: 40, gesendetAm: vor(9) },
    { id: "t-abl2", anfrageId: "a-abl-ohne-am", betrag: 40, gesendetAm: vor(16) },
    { id: "t-ok", anfrageId: "a-ok", betrag: 40, gesendetAm: vor(10) },
  ],
  belege: [
    { id: "b7", transaktionId: "t7", status: "fehlt", createdAt: vor(8) },
    { id: "b-voll", transaktionId: "t-voll", status: "fehlt", createdAt: vor(5), betragAusgezahlt: 40, betragGesendet: 0 },   // Freigabe entièrement compensée
    { id: "b-abl", transaktionId: "t-abl", status: "fehlt", createdAt: vor(9), ablehnungen: [{ am: vor(6), grund: "unleserlich" }, { am: vor(2), grund: "falscher Tag" }] },
    { id: "b-abl2", transaktionId: "t-abl2", status: "fehlt", createdAt: vor(16), ablehnungen: [{ grund: "ohne Datum" }] },
    { id: "b-ok", transaktionId: "t-ok", status: "eingereicht", createdAt: vor(2) },
  ],
  rueckzahlungen: [], bewegungen: [], chats: [], lohnabzuege: [], konten: {}, verbrauchRegeln: {},
};
// le modèle de lecture du Leitstand (repository.js#leitstand), comme le banc du 08.11
const leitstand = (s) => {
  const txVon = new Map(s.transaktionen.map((t) => [t.anfrageId, t]));
  const belegVon = new Map(s.belege.filter((b) => !b.geloescht).map((b) => [b.transaktionId, b]));
  return s.anfragen.map((a) => { const transaktion = txVon.get(a.id) || null; return { ...a, transaktion, beleg: transaktion ? belegVon.get(transaktion.id) || null : null, rueckzahlungStatus: null }; });
};
const PRIO = { normal: "info", wichtig: "wichtig", kritisch: "kritisch" };
const BEKANNT = ["id", "an", "typ", "prioritaet", "titel", "text", "ziel"];
const client = () => tankbelegMahnungen(leitstand(S), JETZT).meldungen.map((m) => {
  const rest = Object.fromEntries(Object.entries(m).filter(([k]) => !BEKANNT.includes(k)));   // ce que glocke_senden range dans `daten`
  return { an: m.an, quelle: m.id, prio: PRIO[m.prioritaet], titel: m.titel, text: m.text, ziel: m.ziel, daten: Object.keys(rest).length ? rest : null };
}).sort((x, y) => (x.quelle < y.quelle ? -1 : x.quelle > y.quelle ? 1 : 0));
let db, rot = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const serverSoll = async () => (await q("select * from public._ks_beleg_mahnungen_soll($1::jsonb, $2::timestamptz) order by o_quelle", [JSON.stringify(S), JETZT.toISOString()]))
  .map((r) => ({ an: r.o_an, quelle: r.o_quelle, prio: r.o_prio, titel: r.o_titel, text: r.o_text, ziel: r.o_ziel, daten: "o_daten" in r ? r.o_daten : null }))
  .sort((x, y) => (x.quelle < y.quelle ? -1 : x.quelle > y.quelle ? 1 : 0));
const stand = async () => als(db, "kraftstoff", async () => (await q("select public.waechter_uhr_stand() s"))[0].s);

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M1, M2] });
  await q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(S)]);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  rot.soll = await serverSoll();
  rot.stand = await stand();
  for (let i = 0; i < 2; i++) { await spielen(db, M1); await spielen(db, M2); }   // rejouable
}, 600000);
afterAll(async () => { await db?.close(); });

describe("L6 v2 · ① la règle serveur du Tankbeleg = celle du navigateur d'aujourd'hui", () => {
  it("SANS 161000 : le serveur oublie « Vollständig verrechnet » et la date du refus (rouge)", () => {
    expect(rot.soll).not.toEqual(client());
    expect(rot.soll.find((x) => x.quelle === "ks-beleg-mahnung:b-voll:3").text).not.toMatch(/Vollständig/);
  });
  it("AVEC : ids, destinataires, titres, textes, ziel, priorité et daten identiques", async () => {
    const js = client();
    expect(js.length).toBeGreaterThan(5);
    expect(js.find((x) => x.quelle === "ks-beleg-mahnung:b-voll:3").text).toMatch(/Vollständig mit offener Differenz verrechnet/);
    expect(js.find((x) => x.quelle === "ks-beleg-mahnung:b-abl:7").daten).toEqual({ abgelehntAm: vor(2) });
    expect(js.find((x) => x.quelle === "ks-beleg-mahnung:b-abl2:14:kf").daten).toEqual({ abgelehntAm: null });
    expect(await serverSoll()).toEqual(js);
  });
});

describe("L6 v2 · ② la passation (uebernommen) — les navigateurs se taisent exactement là", () => {
  it("SANS 161100 : le serveur ne mène rien, le navigateur relance seul (rouge)", () => {
    expect(rot.stand.uebernommen).toEqual([]);
    expect(serverFuehrt(rot.stand, WAECHTER_FAMILIEN.TANKBELEG)).toBe(false);
    expect(serverFuehrt(rot.stand, WAECHTER_FAMILIEN.UK_BEDARF)).toBe(false);
  });
  it("AVEC : ks-beleg-mahnung et uk-bedarf au serveur ; uk-leerstand et uk-freigabe au navigateur", async () => {
    const s = await stand();
    expect(s.aktiv).toBe(true);
    expect([...s.uebernommen].sort()).toEqual(["ks-beleg-mahnung", "uk-bedarf"]);
    expect(serverFuehrt(s, WAECHTER_FAMILIEN.TANKBELEG)).toBe(true);
    expect(serverFuehrt(s, WAECHTER_FAMILIEN.UK_BEDARF)).toBe(true);
    expect(serverFuehrt(s, WAECHTER_FAMILIEN.UK_LEERSTAND)).toBe(false);
    expect(serverFuehrt(s, WAECHTER_FAMILIEN.UK_FREIGABE)).toBe(false);
  });
  it("l'horloge arrêtée : les navigateurs reprennent (serverFuehrt faux), la liste ne bouge pas", async () => {
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    try { const s = await stand(); expect(serverFuehrt(s, WAECHTER_FAMILIEN.TANKBELEG)).toBe(false); expect(s.uebernommen.length).toBe(2); }
    finally { await q("update public.waechter_uhr set aktiv = true where id = 1"); }
  });
});

describe("L6 v2 · ③ le tick mène la famille", () => {
  it("waechter_uhr_ticken pose les relances chez le MA et chez Kraftstoff, daten compris ; rejouer n'écrit rien", async () => {
    await q("select public.waechter_uhr_ticken()");
    const z = await q("select empfaenger_id, quelle_id, text, daten from public.notifications where typ = 'tankbeleg_mahnung' and zurueckgezogen_am is null order by quelle_id, empfaenger_id");
    const anna = z.filter((x) => x.empfaenger_id === KONTEN.ma.sub).map((x) => x.quelle_id);
    expect(anna).toEqual(expect.arrayContaining(["ks-beleg-mahnung:b-voll:3", "ks-beleg-mahnung:b-abl:7", "ks-beleg-mahnung:b7:7", "ks-beleg-mahnung:a3:3", "ks-beleg-mahnung:a14:14"]));
    expect(z.find((x) => x.quelle_id === "ks-beleg-mahnung:b-abl:7").daten).toEqual({ abgelehntAm: vor(2) });
    expect(z.some((x) => x.empfaenger_id === KONTEN.kraftstoff.sub && x.quelle_id === "ks-beleg-mahnung:a14:14:kf")).toBe(true);
    const n = z.length;
    await q("select public.waechter_uhr_ticken()");
    const r = (await q("select public.ks_beleg_mahnungen_fuehren() r"))[0].r;
    expect(r.gesetzt).toBe(0);
    expect((await q("select count(*)::int n from public.notifications where typ = 'tankbeleg_mahnung' and zurueckgezogen_am is null"))[0].n).toBe(n);
  });
});

describe("L6 v2 · ④ le CHECK", () => {
  it("une famille sans meneur reste refusée (23514)", async () => {
    let code = "ok";
    try { await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung','uk-bedarf','uk-leerstand'] where id = 1"); } catch (e) { code = e.code; }
    expect(code).toBe("23514");
  });
});
