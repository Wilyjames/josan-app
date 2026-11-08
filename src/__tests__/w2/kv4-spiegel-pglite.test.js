// ============================================================
//  PLAN KV (audit Welle 2) — LOT 4 : chat, LN, Akten, Qualis, WA, Notation,
//  Koordination, Geo, Lohn-Konfig… (migrations 2026102701xxxx).
//
//  L'outil commun (20261027010000_kv4_teile_werkzeug) et chaque domaine du
//  lot. Pour CHAQUE domaine, le même banc :
//   ① ÉTEINT par défaut : le KV s'écrit, aucune ligne ne naît ;
//   ② allumé : une ligne par entité, l'entrée entière dans `daten` ;
//   ③ une entité changée, une retirée : la table suit, les autres ne bougent pas ;
//   ④ une valeur illisible : l'écriture du KV PASSE, l'erreur va dans
//     kv_spiegel_fehler ;
//   ⑤ backfill (kv_spiegel_angleichen) puis parité : 0 écart.
//  Et la clause WHEN reste faite de constantes.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 900;
async function kv(key, wert) {
  v += 1;
  await db.query(
    `insert into public.app_state (key, value, version) values ($1, $2, $3)
     on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [key, typeof wert === "string" ? wert : JSON.stringify(wert), v]);
}
let an = {};
const schalter = (dom, wert = "an") => {
  an = { ...an, [dom]: wert };
  return db.query(
    `insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
     on conflict (key) do update set value = excluded.value`, [JSON.stringify(an)]);
};
const paritaet = async (dom) => (await eins("select public.kv_spiegel_angleichen($1, false) r", [dom])).r.paritaet;
const fehler = async (dom) => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = $1", [dom])).n;

// Un cas par domaine : la clé, une valeur de départ (forme mesurée en
// production, contenu inventé), une valeur suivante (une entité changée, une
// retirée), et ce que la table doit porter.
const FAELLE = [
  {
    dom: "chat", key: "chat:konv:b_test_b1", tabelle: "chat_kv_nachrichten",
    a: { messages: [
      { id: "c-1", ts: "2026-10-27T08:00:00Z", text: "Hallo", vonId: "ma1", vonName: "A", gelesenVon: [] },
      { id: "c-2", ts: "2026-10-27T08:01:00Z", text: "Ja", vonId: "ma2", vonName: "B", gelesenVon: ["ma1"] },
    ] },
    b: { messages: [
      { id: "c-1", ts: "2026-10-27T08:00:00Z", text: "Hallo", vonId: "ma1", vonName: "A", gelesenVon: ["ma2"] },
    ] },
    n: [2, 1], spalte: ["konv_id", "b_test_b1"],
  },
  {
    dom: "msgs", key: "state:msgs", tabelle: "chat_kv_nachrichten",
    a: [{ id: "m1", maId: "ma1", name: "A", from: "dispo", text: "x", ts: "1" }, { id: "m2", maId: "ma2", text: "y" }],
    b: [{ id: "m1", maId: "ma1", name: "A", from: "dispo", text: "x2", ts: "1" }],
    n: [2, 1], spalte: ["von_id", "ma1"],
  },
  {
    dom: "dispomsgs", key: "state:dispomsgs", tabelle: "chat_kv_nachrichten",
    a: [{ id: "d1", text: "intern" }, { id: "d2", text: "post" }],
    b: [{ id: "d2", text: "post!" }],
    n: [2, 1],
  },
  {
    dom: "ln", key: "state:ln", tabelle: "ln_kv_nachweise",
    a: { "19.10-25.10.26|8|1": { st: "neu", anr: "A1", baustelle: "X", fileId: "f1", tage: [1] },
      "19.10-25.10.26|8|2": { st: "geprueft", anr: "A1" } },
    b: { "19.10-25.10.26|8|1": { st: "geprueft", anr: "A1", baustelle: "X", fileId: "f1", tage: [1] } },
    n: [2, 1], spalte: ["file_id", "f1"],
  },
  {
    dom: "lnanfragen", key: "state:lnanfragen", tabelle: "ln_kv_anfragen",
    a: [{ id: "q1", key: "19.10-25.10.26|8", status: "offen", mahnungen: 1, empfaenger: [{ id: "ma1" }] },
      { id: "q2", key: "19.10-25.10.26|9", status: "offen", mahnungen: 0 }],
    b: [{ id: "q1", key: "19.10-25.10.26|8", status: "erledigt", mahnungen: 1, empfaenger: [{ id: "ma1" }] }],
    n: [2, 1], spalte: ["mahnungen", 1],
  },
  {
    dom: "akten", key: "state:akten", tabelle: "akten", zaehle: "select count(*)::int n from public.akten where daten is not null",
    a: { eintraege: [
      { nummer: "AKTE-2026-0001", schluessel: ["n:x"], baustelle: "X", kunde: "K", angelegtAm: "2026-10-01T00:00:00Z", ausgegangen: false },
      { nummer: "AKTE-2026-0002", schluessel: [], baustelle: "Y", ausgegangen: true },
    ] },
    b: { eintraege: [
      { nummer: "AKTE-2026-0001", schluessel: ["n:x", "a:1"], baustelle: "X", kunde: "K", angelegtAm: "2026-10-01T00:00:00Z", ausgegangen: true },
    ] },
    n: [2, 1], illisible: "{\"eintraege\": {\"x\": 1}}",   // K4-KV4-LEER (20261031099300) : `{}` ist leer, nicht unlesbar ; unlesbar = Objekt MIT Inhalt
    pruefe: async () => expect(await eins("select baustelle, ausgegangen, schluessel from public.akten where nummer = 'AKTE-2026-0002'"))
      .toMatchObject({ baustelle: "Y", ausgegangen: true, schluessel: [] }),
  },
  {
    dom: "qualis", key: "state:qualis", tabelle: "ma_kv_qualis",
    a: [{ id: "q1", maId: "ma1", name: "SAKRA", ablauf: "2027-01-01", fileId: "f" }, { id: "q2", maId: "ma2", name: "Sipo" }],
    b: [{ id: "q1", maId: "ma1", name: "SAKRA", ablauf: "2028-01-01", fileId: "f" }],
    n: [2, 1], spalte: ["ablauf", "2027-01-01"],
  },
  {
    dom: "psaq", key: "state:psaq", tabelle: "psa_quittungen",
    zaehle: "select count(*)::int n from public.psa_quittungen where daten is not null",
    a: { "19.10-25.10.26_8_1_1": { ts: "2026-10-20T07:00:00Z", name: "A" }, "19.10-25.10.26_8_1_2": { ts: "kein Datum", name: "B" } },
    b: { "19.10-25.10.26_8_1_1": { ts: "2026-10-20T07:05:00Z", name: "A" } },
    n: [2, 1],
    pruefe: async () => {
      const z = await eins("select bestaetigt_name, bestaetigt_am from public.psa_quittungen where einsatz_ref = '19.10-25.10.26_8_1_1'");
      expect(z.bestaetigt_name).toBe("A");
      expect(new Date(z.bestaetigt_am).toISOString()).toBe("2026-10-20T07:00:00.000Z");
    },
  },
  {
    dom: "wa", key: "state:wa", tabelle: "wochenplan_versand",
    zaehle: "select count(*)::int n from public.wochenplan_versand where daten is not null",
    a: { "19.10-25.10.26_anna probe": "2026-10-18T10:00:00Z", "19.10-25.10.26_bert probe": "2026-10-18T10:01:00Z" },
    b: { "19.10-25.10.26_anna probe": "2026-10-19T10:00:00Z" },
    n: [2, 1],
    pruefe: async () => expect(await eins("select kanal, name_schluessel from public.wochenplan_versand where woche_tag = '19.10-25.10.26' order by 2 limit 1"))
      .toMatchObject({ kanal: "whatsapp", name_schluessel: "anna probe" }),
  },
  {
    dom: "notifstatus", key: "state:notifstatus", tabelle: "notification_quittungen",
    zaehle: "select count(*)::int n from public.notification_quittungen where daten is not null",
    a: { "ma:1": { n1: { g: "2026-10-27T08:00:00Z" } }, "dispo:master": { n1: { g: "2026-10-27T08:00:00Z", b: "2026-10-27T08:10:00Z" } },
      altes: { g: "2026-10-01T00:00:00Z" } },
    b: { "ma:1": { n1: { g: "2026-10-27T08:00:00Z", b: "2026-10-27T09:00:00Z" } } },
    n: [3, 1],
    pruefe: async () => {
      const z = await eins("select bestaetigt_am from public.notification_quittungen where leser = 'dispo:master' and notif_source_id = 'n1'");
      expect(new Date(z.bestaetigt_am).toISOString()).toBe("2026-10-27T08:10:00.000Z");
      expect((await eins("select count(*)::int n from public.notification_quittungen where leser = 'global' and notif_source_id = 'altes'")).n).toBe(1);
      expect((await eins("select count(*)::int n from public.notifications")).n).toBe(0);
    },
  },
  {
    dom: "dokumentationen", key: "state:dokumentationen", tabelle: "dokumentationen",
    zaehle: "select count(*)::int n from public.dokumentationen where daten is not null",
    a: { zaehler: { "2026|EL": 2 }, eintraege: [
      { id: "DOK-2026-EL-0001-v1", nummer: "DOK-2026-EL-0001", version: 1, schluesselLinie: "einsatzleitung|monat|2026-10||",
        abteilungId: "einsatzleitung", art: "monat", schluessel: "2026-10", fingerprint: "f1", unterschied: ["Version 1"],
        gliederung: { Kopf: 2 }, erstelltAm: "2026-10-27T08:00:00Z", stand: "vorlaeufig", titel: "T" },
      { id: "DOK-2026-EL-0002-v1", nummer: "DOK-2026-EL-0002", version: 1, schluesselLinie: "einsatzleitung|woche|KW43||",
        abteilungId: "einsatzleitung", art: "woche", schluessel: "KW43", fingerprint: "f2" },
    ] },
    b: { zaehler: { "2026|EL": 2 }, eintraege: [
      { id: "DOK-2026-EL-0001-v1", nummer: "DOK-2026-EL-0001", version: 1, schluesselLinie: "einsatzleitung|monat|2026-10||",
        abteilungId: "einsatzleitung", art: "monat", schluessel: "2026-10", fingerprint: "f1", unterschied: ["Version 1"],
        gliederung: { Kopf: 2 }, erstelltAm: "2026-10-27T08:00:00Z", stand: "endgueltig", titel: "T", dateiId: "doku-1" },
    ] },
    n: [2, 1], illisible: "{\"eintraege\": 5}",
    pruefe: async () => {
      expect(await eins("select stand, unterschied, abteilung_id from public.dokumentationen where kv_id = 'DOK-2026-EL-0001-v1'"))
        .toMatchObject({ stand: "vorlaeufig", unterschied: ["Version 1"], abteilung_id: "einsatzleitung" });
      expect((await eins("select count(*)::int n from public.dokumentation_nummernkreise where kuerzel = 'EL'")).n).toBe(0);
    },
  },
  {
    dom: "lohnkonfig", key: "state:lohnkonfig", tabelle: "lohn_konfig",
    zaehle: "select count(*)::int n from public.lohn_konfig where daten is not null",
    a: { rundung: "viertel", nurBestaetigt: true, zielStundenWoche: 40, ausfallBezahltZuschlaege: false },
    b: { rundung: "halb", nurBestaetigt: true, zielStundenWoche: 40, ausfallBezahltZuschlaege: false },
    n: [4, 4], illisible: "[1]",
    pruefe: async () => expect((await eins("select wert from public.lohn_konfig where schluessel = 'zielStundenWoche'")).wert).toBe(40),
  },
  {
    dom: "lohnabschluss", key: "state:lohnabschluss", tabelle: "lohn_abrechnungsstand",
    zaehle: "select count(*)::int n from public.lohn_abrechnungsstand where daten is not null",
    a: { "2026-10": { ma1: "2026-10-30T10:00:00Z", ma2: "2026-10-30T10:05:00Z" } },
    b: { "2026-10": { ma1: null } },
    n: [2, 1], illisible: "[1]",
    pruefe: async () => expect(await eins("select monat, abgerechnet from public.lohn_abrechnungsstand where mitarbeiter_ref = 'ma2'"))
      .toMatchObject({ monat: "2026-10", abgerechnet: true }),
  },
  {
    dom: "lohnklaerung", key: "state:lohnklaerung", tabelle: "lohn_klaerungsfaelle",
    zaehle: "select count(*)::int n from public.lohn_klaerungsfaelle where daten is not null",
    a: [{ id: "k1", nummer: "1", monat: "2026-10", name: "Anna Probe", grund: "Stunden fehlen", status: "Klärung erforderlich", frist: "2026-11-05" },
      { id: "k2", nummer: "2", monat: "2026-10", name: "Bert Probe", grund: "Zuschlag" }],
    b: [{ id: "k1", nummer: "1", monat: "2026-10", name: "Anna Probe", grund: "Stunden fehlen", status: "Frage gesendet", frage: "?" }],
    n: [2, 1],
    pruefe: async () => expect(await eins("select nummer, frist, status from public.lohn_klaerungsfaelle where source_key = 'state:lohnklaerung|k1'"))
      .toMatchObject({ nummer: 1, status: "Klärung erforderlich" }),
  },
  {
    dom: "lohnkosten", key: "state:lohnkosten", tabelle: "lohnkosten_kv_perioden",
    a: { "2026-09": { "Baustelle A": 120000, _ts: "2026-10-01T00:00:00Z" }, "2026-10": { "Baustelle A": 5000 } },
    b: { "2026-10": { "Baustelle A": 7000 } },
    n: [2, 1], spalte: ["stand", "2026-10-01T00:00:00Z"], illisible: "[1]",
  },
  {
    dom: "erinner", key: "state:erinner", tabelle: "bestaetigung_erinnerungen",
    zaehle: "select count(*)::int n from public.bestaetigung_erinnerungen where daten is not null",
    a: { "19.10-25.10.26_Anna Probe": ["2026-10-18T10:00:00Z", "2026-10-19T10:00:00Z"], "19.10-25.10.26_Bert Probe": ["2026-10-18T10:00:00Z"] },
    b: { "19.10-25.10.26_Anna Probe": ["2026-10-18T10:00:00Z"] },
    n: [3, 1], illisible: "[1]",
    pruefe: async () => expect(await eins("select woche_tag, name from public.bestaetigung_erinnerungen where source_key like 'state:erinner|19.10-25.10.26_Bert%'"))
      .toMatchObject({ woche_tag: "19.10-25.10.26", name: "Bert Probe" }),
  },
  {
    dom: "koordination", key: "state:koordination", tabelle: "koordination_kv_eintraege",
    a: { todos: [{ id: "t1", titel: "A", status: "offen", besitzerRolle: "lohn" }], ziele: [{ id: "z1", text: "Z" }], berichte: [],
      entscheidungen: [{ id: "e1", grund: "g" }],
      entscheidungAufschuebe: [{ lfd: "e1|vertagt|2026-11-01", id: "e1" }, { lfd: "e1|vertagt|2026-11-08", id: "e1" }, { id: "alt" }] },
    b: { todos: [{ id: "t1", titel: "A", status: "erledigt", besitzerRolle: "lohn" }], ziele: [], berichte: [], entscheidungen: [{ id: "e1", grund: "g" }],
      entscheidungAufschuebe: [{ lfd: "e1|vertagt|2026-11-01", id: "e1" }] },
    n: [5, 3], spalte: ["besitzer", "lohn"],
    pruefe: async () => expect((await paritaet("koordination")).ohne_id).toBe(1),
  },
  {
    dom: "notation", key: "state:notation", tabelle: "notation_kv_eintraege",
    a: { regeln: { schwelle: 3 }, stellungnahmen: [], bewertungEreignisse: [{ id: "b1", mitarbeiterId: "ma1" }],
      notenVorschlaege: [{ id: "v1", mitarbeiterId: "ma1", status: "vorgeschlagen", delta: -1 }] },
    b: { regeln: null, stellungnahmen: [], bewertungEreignisse: [{ id: "b1", mitarbeiterId: "ma1" }],
      notenVorschlaege: [{ id: "v1", mitarbeiterId: "ma1", status: "angenommen", delta: -1 }] },
    n: [3, 2], spalte: ["mitarbeiter_id", "ma1"],
  },
  {
    dom: "rechnreg", key: "state:rechnreg", tabelle: "rechnung_kv_eintraege",
    a: { stand: "2026-10-01T00:00:00Z", rows: [{ nr: "R1", brutto: 100 }, { nr: "R2", brutto: 50 }] },
    b: { stand: "2026-10-02T00:00:00Z", rows: [{ nr: "R1", brutto: 110 }] },
    n: [3, 2], spalte: ["nr", "R1"],
  },
  {
    dom: "rechnungzuordnung", key: "state:rechnungzuordnung", tabelle: "rechnung_kv_eintraege",
    a: { "19.10-25.10.26|8": { nr: "R1", betrag: 100, bestaetigt: true }, "19.10-25.10.26|9": { nr: "R2", bestaetigt: false } },
    b: { "19.10-25.10.26|8": { nr: "R1", betrag: 90, bestaetigt: true } },
    n: [2, 1], spalte: ["bestaetigt", true], illisible: "[1]",
  },
  {
    dom: "bareme", key: "state:bareme", tabelle: "bareme",
    zaehle: "select count(*)::int n from public.bareme where daten is not null",
    a: { historie: [
      { abIso: "2026-10-20", wer: "A", strategie: "ausgewogen", baremId: "b1", gewichte: { x: 1 }, ohneWirkung: false },
      { abIso: "2026-10-20", wer: "A", strategie: "ausgewogen", baremId: "b1", gewichte: { x: 1 }, ohneWirkung: true },
      { abIso: "2026-10-27", wer: "B", strategie: "guenstig", baremId: "b2", gewichte: { x: 2 } },
    ] },
    b: { historie: [{ abIso: "2026-10-20", wer: "A2", strategie: "ausgewogen", baremId: "b1", gewichte: { x: 1 } }] },
    n: [2, 1], illisible: "{\"historie\": 1}",
    pruefe: async () => expect(await eins("select strategie, wer, ohne_wirkung from public.bareme where barem_id = 'b2'"))
      .toMatchObject({ strategie: "guenstig", wer: "B", ohne_wirkung: false }),
  },
  {
    dom: "dokumentregister", key: "state:dokumentregister", tabelle: "dokumentregister",
    zaehle: "select count(*)::int n from public.dokumentregister where daten is not null",
    a: [{ wurzel: "dr:datei:1", name: "A", richtung: "eingang", versionen: [{ versionId: "v1" }], zustand: { bearbeitung: "neu" }, herkunft: { modul: "x" }, modellVersion: 1 },
      { wurzel: "dr:datei:2", name: "B", richtung: "ausgang", versionen: [] }],
    b: [{ wurzel: "dr:datei:1", name: "A", richtung: "eingang", versionen: [{ versionId: "v1" }], zustand: { bearbeitung: "bearbeitet" }, herkunft: { modul: "x" }, modellVersion: 1 }],
    n: [2, 1], illisible: "{\"a\": 1}",
    pruefe: async () => expect(await eins("select richtung, zustand from public.dokumentregister where wurzel = 'dr:datei:2'"))
      .toMatchObject({ richtung: "ausgang", zustand: {} }),
  },
  {
    dom: "dokumentregister_zeiger", key: "state:dokumentregister_zeiger", tabelle: "dokumentregister_zeiger",
    zaehle: "select count(*)::int n from public.dokumentregister_zeiger where daten is not null",
    a: [{ id: "dr:datei:1>person:7>betrifft", wurzel: "dr:datei:1", ziel: { art: "person", id: "7" }, rolle: "betrifft", bestaetigt: true },
      { id: "dr:datei:1>akte:A>anlageZu", wurzel: "dr:datei:1", ziel: { art: "akte", id: "A" }, rolle: "anlageZu", sids: ["s1"] }],
    b: [{ id: "dr:datei:1>person:7>betrifft", wurzel: "dr:datei:1", ziel: { art: "person", id: "7" }, rolle: "betrifft", bestaetigt: false }],
    n: [2, 1], illisible: "{\"a\": 1}",
    pruefe: async () => expect(await eins("select ziel_art, ziel_id, sids from public.dokumentregister_zeiger where rolle = 'anlageZu'"))
      .toMatchObject({ ziel_art: "akte", ziel_id: "A", sids: ["s1"] }),
  },
  ...[["geo", "geo:0766eb320b6a12e6", { lat: 49.0, lon: 8.4 }, { lat: 49.1, lon: 8.4 }],
    ["geoadr", "geoadr:bda36b0d", { strasse: "Weg", hausnummer: "1", plz: "76131", ort: "K", punkt: { lat: 49, lon: 8 } }, { strasse: "Weg", plz: "76131" }],
    ["route", "route:44b874df", 12.5, 13]].map(([dom, key, a, b]) => ({
    dom, key, tabelle: "geo_cache", praefix: dom + ":", a, b, n: [1, 1], illisible: false,
    zaehle: "select count(*)::int n from public.geo_cache where key = $1 and kv_version is not null",
    verfaelsche: "update public.geo_cache set value = '{\"faux\":1}' where key = $1",
    pruefe: async () => expect((await eins("select value from public.geo_cache where key = $1", [key])).value).toEqual(a),
  })),
];

const zeilen = async (f) => {
  const sql = f.zaehle || `select count(*)::int n from public.${f.tabelle} where quelle = $1`;
  return (await eins(sql, sql.includes("$1") ? [f.key] : [])).n;
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Plan KV · lot 4 · l'outil commun kv4_teile", () => {
  it("lit liste, objet, valeur, sous un chemin ; absent ou null = rien ; autre forme = erreur", async () => {
    const spec = JSON.stringify([
      { teil: "t", pfad: ["todos"], form: "liste" },
      { teil: "z", pfad: ["zaehler"], form: "objekt" },
      { teil: "k", pfad: ["konfig"], form: "wert" },
      { teil: "a", pfad: ["akten"], form: "liste", id: "nummer" },
    ]);
    const r = await q("select teil, eintrag_id from public.kv4_teile($1, $2::jsonb) order by 1, 2", [JSON.stringify({
      todos: [{ id: "1" }, { id: "1", x: 2 }, { ohne: true }, "frei"], zaehler: { a: 1, b: 2 }, konfig: { r: 1 },
      akten: [{ nummer: "AKTE-2026-0001" }] }), spec]);
    expect(r.map((z) => z.teil + ":" + z.eintrag_id)).toEqual(["a:AKTE-2026-0001", "k:", "t:1", "z:a", "z:b"]);
    expect((await eins("select public.kv4_ohne_id($1, $2::jsonb) n", [JSON.stringify({ todos: [{ id: "1" }, { ohne: 1 }, "frei"] }), spec])).n).toBe(2);
    expect((await q("select * from public.kv4_teile('{}', $1::jsonb)", [spec])).length).toBe(0);
    expect((await q("select * from public.kv4_teile('null', $1::jsonb)", [spec])).length).toBe(0);
    expect((await eins("select public.kv4_lesbar($1, $2::jsonb) b", [JSON.stringify({ todos: { a: 1 } }), spec])).b).toBe(false);
    // K4-KV4-LEER (20261031099300) : ein LEERER Behälter in der falschen Form ist leer, nicht unlesbar
    expect((await eins("select public.kv4_lesbar($1, $2::jsonb) b", [JSON.stringify({ todos: {}, zaehler: [] }), spec])).b).toBe(true);
    expect((await q("select * from public.kv4_teile($1, $2::jsonb)", [JSON.stringify({ todos: {}, zaehler: [] }), spec])).length).toBe(0);
    expect((await eins("select public.kv4_lesbar('[1]', $1::jsonb) b", [spec])).b).toBe(false);
  });

  it("l'outil n'est ouvert à aucun rôle d'API", async () => {
    const r = await q(`select p.proname, has_function_privilege('authenticated', p.oid, 'execute') a,
                              has_function_privilege('anon', p.oid, 'execute') b
                         from pg_proc p where p.proname like 'kv4\\_%' or p.proname = any($1)`,
    [FAELLE.flatMap((f) => [`kvs_${f.dom}`, `kvs_${f.dom}_paritaet`])]);
    expect(r.length).toBeGreaterThan(5);
    for (const z of r) expect(z.a || z.b, z.proname).toBe(false);
  });
});

describe.each(FAELLE)("Plan KV · lot 4 · $dom ($key → $tabelle)", (f) => {
  it("① éteint : le KV s'écrit, aucune ligne", async () => {
    await kv(f.key, f.a);
    expect(await zeilen(f)).toBe(0);
  });

  it("② allumé : une ligne par entité, l'entrée entière dans daten", async () => {
    await schalter(f.dom);
    await db.query("delete from public.app_state where key = $1", [f.key]);   // allumer ne rattrape rien : la clé renaît
    await kv(f.key, f.a);
    expect(await zeilen(f)).toBe(f.n[0]);
    if (f.spalte) {
      const [s, w] = f.spalte;
      expect((await eins(`select count(*)::int n from public.${f.tabelle} where quelle = $1 and ${s} = $2`, [f.key, w])).n).toBeGreaterThan(0);
    }
    if (f.pruefe) await f.pruefe();
    expect(await paritaet(f.dom)).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
  });

  it("③ changée et retirée : la table suit", async () => {
    await kv(f.key, f.b);
    expect(await zeilen(f)).toBe(f.n[1]);
    expect(await paritaet(f.dom)).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
  });

  it("④ illisible : le KV s'écrit quand même, l'erreur est notée", async () => {
    const vorher = await fehler(f.dom);
    if (f.illisible === false) {
      // une clé = une valeur : toute valeur JSON se recopie telle quelle (app_state refuse le non-JSON)
      await kv(f.key, "\"kaputt\"");
      expect(await fehler(f.dom)).toBe(vorher);
      expect(await paritaet(f.dom)).toMatchObject({ fehlt: 0, abweichend: 0 });
      return;
    }
    await kv(f.key, f.illisible || "\"kaputt\"");
    expect((await eins("select value from public.app_state where key = $1", [f.key])).value).toBe(f.illisible || "\"kaputt\"");
    expect(await fehler(f.dom)).toBe(vorher + 1);
    expect((await paritaet(f.dom)).unlesbar).toBe(1);
  });

  it("⑤ backfill puis parité : 0 écart", async () => {
    await schalter(f.dom, "aus");
    await kv(f.key, f.a);                                  // éteint : la table a du retard
    if (f.verfaelsche) await db.query(f.verfaelsche, [f.key]);
    else if (f.zaehle) await db.query(`update public.${f.tabelle} set daten = '{"faux":1}' where daten is not null`);
    else await db.query(`update public.${f.tabelle} set daten = '{"faux":1}' where quelle = $1`, [f.key]);
    const r = (await eins("select public.kv_spiegel_angleichen($1, true) r", [f.dom])).r;
    expect(r.paritaet).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0, kv: f.n[0] });
    await schalter(f.dom);
  });
});

describe("Plan KV · lot 4 · le déclencheur", () => {
  it("la clause WHEN nomme les clés du lot, sans appel de fonction", async () => {
    const d = (await eins("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_95_kv_spiegel'")).d;
    const when = d.slice(d.indexOf("WHEN"), d.indexOf("EXECUTE"));
    for (const f of FAELLE) {
      const p = f.praefix || (f.dom === "chat" ? "chat:konv:" : f.key);
      expect(when, f.dom).toContain(`'${p}'`);
    }
    expect(when).not.toMatch(/kv_spiegel_an|\(\s*new\.key\s*\)/);
  });

  it("une table déjà là : le miroir n'efface jamais une ligne posée par une autre voie", async () => {
    await db.query("insert into public.psa_quittungen (einsatz_ref, bestaetigt_name) values ('hand-1', 'Hand')");
    await db.query("insert into public.akten (nummer, baustelle) values ('AKTE-2026-0999', 'Hand')");
    for (const d of ["psaq", "akten"]) {
      const p = (await eins("select public.kv_spiegel_angleichen($1, true) r", [d])).r.paritaet;
      expect(p).toMatchObject({ andere_quelle: 1, ueberzaehlig: 0, fehlt: 0 });
    }
    await kv("state:psaq", {});
    await kv("state:akten", { eintraege: [] });
    expect((await eins("select count(*)::int n from public.psa_quittungen where einsatz_ref = 'hand-1'")).n).toBe(1);
    expect((await eins("select count(*)::int n from public.akten where nummer = 'AKTE-2026-0999'")).n).toBe(1);
  });

  it("une entrée que la table refuse est notée, les autres passent, la parité le dit", async () => {
    const vorher = await fehler("lohnkonfig");
    await kv("state:lohnkonfig", { rundung: "viertel", nurBestaetigt: false, zielStundenWoche: 38, ausfallBezahltZuschlaege: true, neuerSchalter: 1 });
    expect(await fehler("lohnkonfig")).toBe(vorher + 1);
    expect((await eins("select wert from public.lohn_konfig where schluessel = 'zielStundenWoche'")).wert).toBe(38);
    expect(await paritaet("lohnkonfig")).toMatchObject({ fehlt: 1, abweichend: 0 });
  });

  it("une clé effacée du KV emporte ses lignes", async () => {
    const f = FAELLE[0];
    await kv(f.key, f.a);
    expect(await zeilen(f)).toBe(f.n[0]);
    await db.query("delete from public.app_state where key = $1", [f.key]);
    expect(await zeilen(f)).toBe(0);
  });
});
