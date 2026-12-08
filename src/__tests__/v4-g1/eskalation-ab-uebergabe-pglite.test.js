// ============================================================
//  M3 vague 4 · G1 point 2 (30.11.2026) · C43 — le délai d'escalade d'une Aufgabe court depuis la RÉATTRIBUTION
//  (20261130196100 : aufgabe_eskalation_soll ; navigateur koordination/logic.js aufgabeEskalationAb ; le client date
//  la réattribution, repository.js todoSpeichern → uebergabeAm). Interrupteur neuf AUS :
//  read_from["koordination:eskalation_ab_uebergabe_1130"].
//  PGlite, toutes les migrations ; un seul monde : SANS 196100 (le rouge, mesuré), puis AVEC.
//   ① ROUGE sans 196100 (clé AN) : une tâche posée il y a 48 h, réattribuée il y a 1 h, est escaladée tout de suite
//      chez le poseur et la Geschäftsführung (le nouveau porteur n'a eu aucun délai) ;
//   ② AVEC, clé AN : rien avant uebergabeAm + 24 h ; à uebergabeAm + 24 h, l'escalade du nouveau porteur part ;
//   ③ AVEC, clé AUS (absente) : exactement le soll d'avant (createdAt) ;
//   ④ parité : le soll serveur = la fabrique du navigateur (eskalationsFaelligeAufgaben + naechsteEskalationsZeit),
//      clé AN et AUS, uebergabeAm ISO / ms / illisible / plus ancien que la pose / absent.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { aufgabeEskalationNotifikationen } from "../../modules/notifications/ereignisse.js";
import { eskalationsFaelligeAufgaben, naechsteEskalationsZeit, aufgabePoseur, ESKALATION_AB_UEBERGABE_SCHALTER } from "../../modules/koordination/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const MIG = "20261130196100_eskalation_ab_uebergabe.sql";
const JETZT = "2026-12-10T09:00:00.000Z";
const h = (n) => new Date(Date.parse(JETZT) + n * 3600e3).toISOString();
let db, ver = 196100;
const todo = (extra = {}) => ({ id: "u1", quelle: "zugewiesen", status: "zugewiesen", zugewiesenVon: "teamleiter", besitzerRolle: "material",
  titel: "Gerüst prüfen", createdAt: h(-48), uebergabeAm: h(-1), ...extra });
async function kv(wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ('state:koordination', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify({ ziele: [], berichte: [], ...wert }), ver]);
}
const schalter = async (an) => db.exec(`update public.app_config set value = (value - 'koordination:eskalation_ab_uebergabe_1130')
  ${an ? `|| '{"koordination:eskalation_ab_uebergabe_1130":"an"}'::jsonb` : ""} where key = 'read_from'`);
const soll = async (zeit) => (await db.query("select quelle_id, an, titel, text from public.aufgabe_eskalation_soll($1::timestamptz) order by quelle_id collate \"C\"", [zeit])).rows;
const lauf = async (zeit) => (await eins(db, "select public.aufgabe_eskalation_fuehren($1::timestamptz) r", [zeit])).r;
const chezTom = async (p) => (await db.query("select quelle_id, zurueckgezogen_am is null lebt from public.notifications where typ = 'aufgabe_eskaliert' and empfaenger_id = $1 and quelle_id like $2 order by quelle_id", [KONTEN.tom.sub, `aufgabe-eskal:${p}:%`])).rows;
const browser = (todos, zeit, an) => {
  schalterLeserSetzen(() => (an ? { [ESKALATION_AB_UEBERGABE_SCHALTER]: "an" } : {}));
  try {
    return aufgabeEskalationNotifikationen(eskalationsFaelligeAufgaben(todos, new Date(zeit)), { poseurVon: aufgabePoseur })
      .map((n) => ({ quelle_id: n.id, an: n.an, titel: n.titel, text: n.text })).sort((a, b) => (a.quelle_id < b.quelle_id ? -1 : a.quelle_id > b.quelle_id ? 1 : 0));
  } finally { schalterLeserSetzen(null); }
};

const rot = {}, gruen = {};
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, "20261130198200_g4_eskalation_episode.sql", "20261208021000_netz_frist_mindest.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208021500_zwilling_mein_profil_schritte.sql"] });   // vague 4 G4 : 198200 repart de ce corps (banc v4-g4) — hors de ce monde
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
    update public.app_config set value = value || '{"koordination:eskalation_server_1130":"an"}'::jsonb where key = 'read_from'`);
  await schalter(true);
  await kv({ todos: [todo({ id: "r1" })] });
  rot.soll = await soll(JETZT);
  rot.lauf = await lauf(JETZT);
  rot.tom = await chezTom("r1");
  rot.mitMig = migrationsListe().includes(MIG);
  if (rot.mitMig) { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
  await kv({ todos: [todo({ id: "g1" })] });
  gruen.soll0 = await soll(JETZT);
  gruen.lauf0 = await lauf(JETZT);
  gruen.soll22 = await soll(h(22));
  gruen.lauf22 = await lauf(h(22));
  gruen.soll23 = await soll(h(23) );
  gruen.lauf23 = await lauf(h(23));
  gruen.tom = await chezTom("g1");
  await schalter(false);
  await kv({ todos: [todo({ id: "a1" })] });
  gruen.aus = await soll(JETZT);
  await schalter(true);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("G1 · 2 — le délai d'escalade court depuis la réattribution (clé koordination:eskalation_ab_uebergabe_1130)", () => {
  it("① SANS 196100 : réattribuée il y a 1 h, escaladée tout de suite (rouge mesuré)", () => {
    expect(rot.soll.map((r) => r.quelle_id)).toEqual(["aufgabe-eskal:r1:chefin:material", "aufgabe-eskal:r1:teamleiter:material"]);
    expect(rot.lauf).toMatchObject({ lauf: "gelaufen", geschrieben: 1 });
    expect(rot.tom).toEqual([{ quelle_id: "aufgabe-eskal:r1:teamleiter:material", lebt: true }]);
  });

  it("② AVEC, clé AN : rien avant uebergabeAm + 24 h, puis l'escalade du nouveau porteur part", () => {
    expect(rot.mitMig).toBe(true);
    expect(gruen.soll0).toEqual([]);
    expect(gruen.lauf0).toMatchObject({ lauf: "gelaufen", geschrieben: 0 });
    expect(gruen.soll22).toEqual([]);
    expect(gruen.lauf22).toMatchObject({ geschrieben: 0 });
    expect(gruen.soll23.map((r) => r.quelle_id)).toEqual(["aufgabe-eskal:g1:chefin:material", "aufgabe-eskal:g1:teamleiter:material"]);
    expect(gruen.lauf23).toMatchObject({ geschrieben: 1 });
    expect(gruen.tom).toEqual([{ quelle_id: "aufgabe-eskal:g1:teamleiter:material", lebt: true }]);
  });

  it("③ AVEC, clé AUS : le soll d'avant (createdAt), octet pour octet", () => {
    expect(gruen.aus.map((r) => r.quelle_id)).toEqual(["aufgabe-eskal:a1:chefin:material", "aufgabe-eskal:a1:teamleiter:material"]);
  });

  it("④ parité : soll serveur = navigateur, clé AN et AUS, toutes les formes de uebergabeAm", async () => {
    const TODOS = [
      todo({ id: "p1" }),                                                    // ISO, il y a 1 h
      todo({ id: "p2", uebergabeAm: Date.parse(h(-30)) }),                    // ms, il y a 30 h
      todo({ id: "p3", uebergabeAm: "kaputt" }),                              // illisible → createdAt
      todo({ id: "p4", uebergabeAm: h(-60) }),                                // plus ancien que la pose → createdAt
      todo({ id: "p5", uebergabeAm: undefined, besitzerRolle: "lohn" }),      // absent → createdAt
      todo({ id: "p6", uebergabeAm: h(-23.5), besitzerRolle: "", besitzerId: "konto-9" }),
      todo({ id: "p7", createdAt: h(-2), uebergabeAm: undefined }),           // trop jeune de toute façon
    ];
    await kv({ todos: TODOS });
    for (const an of [true, false]) {
      await schalter(an);
      for (const zeit of [JETZT, h(0.6), h(23), h(30)]) {
        const srv = await soll(zeit);
        expect(srv, `clé ${an ? "AN" : "AUS"} à ${zeit}`).toEqual(browser(TODOS, zeit, an));
      }
    }
    await schalter(true);
    expect(browser(TODOS, JETZT, true).map((x) => x.quelle_id)).toEqual(["aufgabe-eskal:p2:chefin:material", "aufgabe-eskal:p2:teamleiter:material",
      "aufgabe-eskal:p3:chefin:material", "aufgabe-eskal:p3:teamleiter:material", "aufgabe-eskal:p4:chefin:material", "aufgabe-eskal:p4:teamleiter:material",
      "aufgabe-eskal:p5:chefin:lohn", "aufgabe-eskal:p5:teamleiter:lohn"]);
    // le réveil du navigateur suit la même règle : la prochaine échéance est uebergabeAm(p6) + 24 h
    schalterLeserSetzen(() => ({ [ESKALATION_AB_UEBERGABE_SCHALTER]: "an" }));
    try { expect(new Date(naechsteEskalationsZeit(TODOS, new Date(JETZT))).toISOString()).toBe(h(0.5)); }
    finally { schalterLeserSetzen(null); }
    expect(new Date(naechsteEskalationsZeit(TODOS, new Date(JETZT))).toISOString(), "AUS : depuis createdAt (p7)").toBe(h(22));
  });
});
