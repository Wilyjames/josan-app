// ============================================================
//  M2.s-flotte · S-FLOTTE-03 = P023-D1 (11.11.2026) — les montants Kraftstoff
//  ne partent plus vers l'Einsatzleitung. Migration 20261111422100,
//  interrupteur AUS « kraftstoff:geld_einsatzleitung_maske » (app_config.read_from).
//
//  ① AVANT (sans la migration) : la faute — la part de state:fuelreq de
//    l'Einsatzleitung porte les montants de tout le monde.
//  ② APRÈS, AUS : app_state_eigen_spec_von rend la même chose pour TOUTES les
//    clés et les 16 rôles ; la part de chaque rôle est identique.
//  ③ AN : l'Einsatzleitung ne reçoit plus aucun montant, garde tout le reste
//    (km, statut, ids, noms, Belege, verbrauch) ; les 15 autres rôles : identiques.
//  ④ AN : l'Einsatzleitung réécrit sa part, les montants restent au serveur.
//  ⑤ RETOUR : AUS, tout redevient comme avant ; une autre valeur que « an » = AUS.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111422100_s_flotte_kraftstoff_geld_einsatzleitung_maske.sql";   // Paquet GO 34 ④ (choix (2) d'A.mig, 11:01Z) : 429410 greffe le corps de 422100 → le monde « ohne » l'exclut avec elle
const KEY = "state:fuelreq";
// chaque montant semé est un nombre unique en « x7.7x » : on les retrouve par leur texte
const GELD = ["17.71", "27.72", "37.73", "47.74", "57.75", "67.76", "77.77", "87.78", "97.79", "107.7", "117.71", "127.72", "137.73", "147.74"];
const FUEL = {
  anfragen: [
    { id: "f1", maId: "anna-a", name: "Anna Arndt", schichtId: "15.11-21.11.26_0_1_0", km: 62, kmEinfach: 31, status: "genehmigt",
      betragVorschlag: 17.71, betragFreigegeben: 27.72, revisionen: [{ id: "rv1", ts: "2026-11-10T08:00:00Z", aktion: "freigabe_korrigiert", betragAlt: 37.73, betragNeu: 27.72 }] },
    { id: "f2", maId: "bert-b", name: "Bert Beispiel", km: 40, status: "offen", betragVorschlag: 47.74 },
  ],
  transaktionen: [{ id: "t1", anfrageId: "f1", betrag: 57.75, betragGesendet: 57.75, aufrechnung: 7.7, ts: "2026-11-10T09:00:00Z", status: "gesendet" }],
  belege: [{ id: "b1", transaktionId: "t1", maId: "anna-a", belegBetrag: 67.76, ocrBetrag: 77.77, verbuchtDifferenz: -1, kmStand: 12345, status: "geprueft",
    dateiId: "d1", ocrTickets: [{ ticketNr: "T1", station: "ARAL", datum: "2026-11-10", betrag: 87.78, menge: 30 }] }],
  bewegungen: [{ id: "bw1", maId: "anna-a", betrag: 97.79, grund: "tankbeleg_differenz" }],
  lohnabzuege: [{ id: "l1", maId: "bert-b", maName: "Bert Beispiel", betrag: 107.7, monat: "2026-11" }],
  rueckzahlungen: [{ id: "r1", maId: "anna-a", maName: "Anna Arndt", betrag: 117.71 }],
  belegverluste: [{ id: "v1", maId: "anna-a", rueckforderungBetrag: 127.72 }],
  chats: [{ id: "c1", transaktionId: "t1", text: "Bitte Beleg nachreichen" }],
  konten: { "anna-a": { saldo: 137.73, aufrechnungFreigeschaltet: true } },
  verbrauchRegeln: { wegToleranzProzent: 5, schwelleProzent: 10, preisEurL: 147.74 },
};
const geld = (t) => GELD.filter((n) => String(t || "").includes(n));

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(FUEL)]);
  return db;
}
const teil = (db, n) => als(db, n, async () => (await db.query("select public.app_state_eigen_lesen($1) w", [KEY])).rows[0].w);
const rest = (db, n) => als(db, n, async () => (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0]?.value ?? null);
// app_state_eigen_spec_von n'est pas ouverte à `authenticated` (fonction interne) : on la lit
// sous le jeton du compte, sans changer de rôle SQL.
async function specs(db, n) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[n].sub, role: "authenticated" })]);
  try {
    return (await db.query("select jsonb_object_agg(g, public.app_state_eigen_spec_von(g)) s from (select grundschluessel g from public.app_state_eigen_spec union select 'plan:week:15.11-21.11.26') x")).rows[0].s;
  } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const schalter = (db, wert) => db.query(
  "insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kraftstoff:geld_einsatzleitung_maske', $1::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('kraftstoff:geld_einsatzleitung_maske', $1::text)", [wert]);

describe("S-FLOTTE-03 · P023-D1 : montants Kraftstoff et Einsatzleitung", () => {
  let alt, neu; const vorher = {}, specVorher = {};
  beforeAll(async () => {
    alt = await welt([MIG, "20261111429410_m2_kraftstoff_ma_doppel_lesen.sql", "20261118150000_lohn_sakra_zeitbefunde_server.sql", "20261118150100_lohn_sakra_zeitbefunde_tempo.sql", "20261118150300_lohn_sakra_zb_ma_id.sql"]);   // LOHN 18.11 : 150000 greffe le corps de 429410 → exclue avec elle (150100 la suit ; 150300 greffe la ligne de 150000)
    neu = await welt([]);
    for (const n of Object.keys(KONTEN)) { vorher[n] = { rest: await rest(alt, n), teil: await teil(alt, n) }; specVorher[n] = await specs(alt, n); }
  }, 240000);
  afterAll(async () => { await alt?.close(); await neu?.close(); });

  it("① AVANT : la part de l'Einsatzleitung porte les montants Kraftstoff de tout le monde (la faute)", () => {
    expect(vorher.einsatzleiter.rest).toBeNull();
    expect(geld(vorher.einsatzleiter.teil.value)).toEqual(expect.arrayContaining(["17.71", "27.72", "47.74", "57.75", "67.76", "77.77", "87.78"]));
  });

  it("② APRÈS, AUS : spec_von et la part de chaque rôle sont identiques à l'avant", async () => {
    for (const w of [null, "AN", "ein", "true"]) {
      if (w) await schalter(neu, w);
      for (const n of Object.keys(KONTEN)) {
        expect(await specs(neu, n), n + " " + w).toEqual(specVorher[n]);
        expect(await teil(neu, n), n + " " + w).toEqual(vorher[n].teil);
        expect(await rest(neu, n), n + " " + w).toBe(vorher[n].rest);
      }
    }
  });

  it("③ AN : l'Einsatzleitung sans aucun montant, tout le reste intact ; les autres rôles inchangés", async () => {
    await schalter(neu, "an");
    const t = await teil(neu, "einsatzleiter");
    expect(geld(t.value)).toEqual([]);
    const w = JSON.parse(t.value);
    expect(w.anfragen.map((a) => [a.id, a.maId, a.name, a.km, a.status])).toEqual([["f1", "anna-a", "Anna Arndt", 62, "genehmigt"], ["f2", "bert-b", "Bert Beispiel", 40, "offen"]]);
    expect(w.anfragen[0].schichtId).toBe("15.11-21.11.26_0_1_0");
    expect(w.anfragen[0].revisionen).toEqual([{ id: "rv1", ts: "2026-11-10T08:00:00Z", aktion: "freigabe_korrigiert" }]);
    expect(w.belege[0]).toMatchObject({ id: "b1", transaktionId: "t1", kmStand: 12345, status: "geprueft", dateiId: "d1" });
    expect(w.belege[0].ocrTickets).toEqual([{ ticketNr: "T1", station: "ARAL", datum: "2026-11-10", menge: 30 }]);
    expect(w.verbrauchRegeln).toEqual({ wegToleranzProzent: 5, schwelleProzent: 10 });
    expect(w.chats).toEqual(FUEL.chats);
    expect(w.konten).toEqual({ "anna-a": {} });
    expect(version(t)).toBe(vorher.einsatzleiter.teil.version);
    for (const n of Object.keys(KONTEN).filter((x) => x !== "einsatzleiter")) {
      expect(await teil(neu, n), n).toEqual(vorher[n].teil);
      expect(await rest(neu, n), n).toBe(vorher[n].rest);
    }
  });

  it("④ AN : l'Einsatzleitung réécrit sa part, aucun montant n'est perdu", async () => {
    const t = await teil(neu, "einsatzleiter");
    const w = JSON.parse(t.value);
    w.anfragen[0].bearbeitungNotiz = "gesehen";
    w.anfragen.push({ id: "f3", maId: "anna-a", name: "Anna Arndt", km: 10, status: "offen", betragVorschlag: 999.99 });
    expect(await code(als(neu, "einsatzleiter", () => neu.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), t.version])))).toBe("ok");
    const voll = JSON.parse((await neu.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
    expect(voll.anfragen[0]).toMatchObject({ betragVorschlag: 17.71, betragFreigegeben: 27.72, bearbeitungNotiz: "gesehen" });
    expect(voll.anfragen[0].revisionen).toEqual(FUEL.anfragen[0].revisionen);
    expect(voll.anfragen[1]).toEqual(FUEL.anfragen[1]);
    expect(voll.anfragen[2].betragVorschlag, "elle ne pose plus de montant").toBeUndefined();
    for (const k of ["transaktionen", "belege", "bewegungen", "lohnabzuege", "rueckzahlungen", "belegverluste", "konten", "verbrauchRegeln"])
      expect(voll[k], k).toEqual(FUEL[k]);
  });

  it("④b AN : la Begründung de la semaine (c-kraft, wochenBegruendungSpeichern = {...S, wochenBegruendungen}) écrite par l'Einsatzleitung survit, montants compris", async () => {
    const t = await teil(neu, "einsatzleiter");
    const w = JSON.parse(t.value);
    expect(w.wochenBegruendungen, "c-kraft lit les Begründungen dans la part").toBeUndefined();
    // le geste de c-kraft (src/modules/kraftstoff/repository.js:1192) : la valeur LUE, plus la clé du haut
    const neuW = { ...w, wochenBegruendungen: { "2026-W46": { text: "Mehr Fahrten zur Baustelle Nord", akteur: "EL", akteurId: "x", rolle: "einsatzleiter" } }, ausgabeKlassen: { "2026-W46": "hoch" } };
    expect(await code(als(neu, "einsatzleiter", () => neu.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(neuW), t.version])))).toBe("ok");
    const voll = JSON.parse((await neu.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
    expect(voll.wochenBegruendungen["2026-W46"].text).toBe("Mehr Fahrten zur Baustelle Nord");
    expect(voll.ausgabeKlassen["2026-W46"]).toBe("hoch");
    expect(voll.anfragen[0]).toMatchObject({ betragVorschlag: 17.71, betragFreigegeben: 27.72 });
    for (const k of ["transaktionen", "belege", "konten", "verbrauchRegeln"]) expect(voll[k], k).toEqual(FUEL[k]);
    // l'Einsatzleitung relit sa Begründung ; un profil d'argent aussi
    expect(JSON.parse((await teil(neu, "einsatzleiter")).value).wochenBegruendungen["2026-W46"].text).toBe("Mehr Fahrten zur Baustelle Nord");
    const lohn = (await rest(neu, "lohn")) ?? (await teil(neu, "lohn"))?.value;
    expect(String(lohn)).toContain("Mehr Fahrten zur Baustelle Nord");
  });
  it("⑤ RETOUR : AUS, l'Einsatzleitung relit les montants", async () => {
    await schalter(neu, "aus");
    expect(geld((await teil(neu, "einsatzleiter")).value)).toEqual(expect.arrayContaining(["17.71", "27.72", "57.75", "67.76"]));
  });
});
function version(t) { return t.version; }
