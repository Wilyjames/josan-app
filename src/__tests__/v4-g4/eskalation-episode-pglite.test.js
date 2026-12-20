// ============================================================
//  M3 vague 4 · G4 point 4 (a) (30.11.2026) · C43 — l'escalade se réarme quand le porteur d'avant revient
//  (A → B → A) : sous read_from["koordination:eskalation_episode_1130"] = "an", l'id porte l'épisode (uebergabeAm)
//  — serveur aufgabe_eskalation_soll (20261130198200) et navigateur ereignisse.js aufgabeEskalationId, parité.
//  PGlite, toutes les migrations ; un seul monde : SANS 198200 (le rouge, mesuré), puis AVEC.
//  G4_OHNE=1 : la migration n'est pas posée. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import process from "node:process";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, eins, KONTEN } from "../team-t2k/_welt.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { aufgabeEskalationNotifikationen, ESKALATION_EPISODE_SCHALTER } from "../../modules/notifications/ereignisse.js";
import { eskalationsFaelligeAufgaben, aufgabePoseur, ESKALATION_AB_UEBERGABE_SCHALTER } from "../../modules/koordination/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const MIG = "20261130198200_g4_eskalation_episode.sql";
const JETZT = "2026-12-10T09:00:00.000Z";
const h = (n) => new Date(Date.parse(JETZT) + n * 3600e3).toISOString();
let db, ver = 198200;
const todo = (extra = {}) => ({ id: "u1", quelle: "zugewiesen", status: "zugewiesen", zugewiesenVon: "teamleiter", besitzerRolle: "material",
  titel: "Gerüst prüfen", createdAt: h(-48), ...extra });
async function kv(wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ('state:koordination', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify({ ziele: [], berichte: [], ...wert }), ver]);
}
const schalter = async (k, an) => db.exec(`update public.app_config set value = (value - '${k}') ${an ? `|| '{"${k}":"an"}'::jsonb` : ""} where key = 'read_from'`);
const soll = async (zeit) => (await db.query("select quelle_id, an, titel, text from public.aufgabe_eskalation_soll($1::timestamptz) order by quelle_id collate \"C\"", [zeit])).rows;
const lauf = async (zeit) => (await eins(db, "select public.aufgabe_eskalation_fuehren($1::timestamptz) r", [zeit])).r;
const chezTom = async (p) => (await db.query("select quelle_id, zurueckgezogen_am is null lebt from public.notifications where typ = 'aufgabe_eskaliert' and empfaenger_id = $1 and quelle_id like $2 order by quelle_id", [KONTEN.tom.sub, `aufgabe-eskal:${p}:%`])).rows;
const browser = (todos, zeit, karte) => {
  schalterLeserSetzen(() => karte);
  try {
    return aufgabeEskalationNotifikationen(eskalationsFaelligeAufgaben(todos, new Date(zeit)), { poseurVon: aufgabePoseur })
      .map((n) => ({ quelle_id: n.id, an: n.an, titel: n.titel, text: n.text })).sort((a, b) => (a.quelle_id < b.quelle_id ? -1 : a.quelle_id > b.quelle_id ? 1 : 0));
  } finally { schalterLeserSetzen(null); }
};
// A → B → A : posée il y a 48 h chez material (escaladée), donnée à lohn à h(1), rendue à material à h(2)
async function hinUndZurueck(p) {
  await kv({ todos: [todo({ id: p })] });
  const a = await lauf(JETZT);
  await kv({ todos: [todo({ id: p, besitzerRolle: "lohn", uebergabeAm: h(1) })] });
  const b = await lauf(h(1.5));
  await kv({ todos: [todo({ id: p, besitzerRolle: "material", uebergabeAm: h(2) })] });
  const vorFrist = await lauf(h(25));
  const nachFrist = await lauf(h(27));
  return { a, b, vorFrist, nachFrist, tom: await chezTom(p), soll: await soll(h(27)) };
}
const PROD_MD5 = "6a6f8cc56b4b82a926e0449f6ec9461f";
const md5 = async () => (await eins(db, "select md5(prosrc) m from pg_proc where proname = 'aufgabe_eskalation_soll'")).m;
const attr = async () => eins(db, "select prosecdef, proconfig::text cfg, proacl::text acl, provolatile v from pg_proc where proname = 'aufgabe_eskalation_soll'");

const rot = {}, gruen = {};
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, "20261208021000_netz_frist_mindest.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208021500_zwilling_mein_profil_schritte.sql"] });   // M3-DF (08.12) : 021000 repose aufgabe_eskalation_soll de ce corps (+ lignes « -- lot FM ») — hors de ce monde ; ajout de liste
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
    update public.app_config set value = value || '{"koordination:eskalation_server_1130":"an"}'::jsonb where key = 'read_from'`);
  await schalter(ESKALATION_AB_UEBERGABE_SCHALTER, true);
  await schalter(ESKALATION_EPISODE_SCHALTER, true);
  rot.md5 = await md5(); rot.attr = await attr();
  rot.lauf = await hinUndZurueck("r1");
  if (process.env.G4_OHNE !== "1") { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
  gruen.md5 = await md5(); gruen.attr = await attr();
  gruen.lauf = await hinUndZurueck("g1");
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("G4 · 4a — l'escalade se réarme pour le porteur qui revient (clé koordination:eskalation_episode_1130)", () => {
  it("le monde SANS porte le corps de production (md5 6a6f8cc5…) ; le premier épisode part chez material", () => {
    expect(rot.md5).toBe(PROD_MD5);
    expect(rot.lauf.a).toMatchObject({ lauf: "gelaufen", geschrieben: 1 });
    expect(rot.lauf.b).toMatchObject({ zurueckgezogen: 1 });   // teamleiter (tom) ; la chefin n'a pas de compte dans ce monde
  });
  it("① SANS 198200 : rendue à material, la tâche n'est plus jamais escaladée (rouge mesuré)", () => {
    expect(rot.lauf.soll.map((r) => r.quelle_id)).toEqual(["aufgabe-eskal:r1:chefin:material", "aufgabe-eskal:r1:teamleiter:material"]);
    expect(rot.lauf.nachFrist).toMatchObject({ geschrieben: 0, bleibt_zurueckgezogen: 1 });
    expect(rot.lauf.tom).toEqual([{ quelle_id: "aufgabe-eskal:r1:teamleiter:material", lebt: false }]);
  });
  it("② AVEC, clé AN : rien avant uebergabeAm + 24 h, puis un NOUVEL épisode part chez material", () => {
    expect(gruen.md5).not.toBe(PROD_MD5);
    expect(fs.readFileSync("supabase/migrations/" + MIG, "utf8")).toContain(gruen.md5);
    expect(gruen.lauf.vorFrist).toMatchObject({ geschrieben: 0 });
    expect(gruen.lauf.nachFrist).toMatchObject({ geschrieben: 1 });
    const ep = "aufgabe-eskal:g1:teamleiter:material:" + h(2);
    expect(gruen.lauf.tom).toEqual([{ quelle_id: "aufgabe-eskal:g1:teamleiter:material", lebt: false }, { quelle_id: ep, lebt: true }]);
  });
  it("③ clé AUS : le soll de 196100, octet pour octet", async () => {
    const T = [todo({ id: "a1", uebergabeAm: h(-30) }), todo({ id: "a2" })];
    await kv({ todos: T });
    await schalter(ESKALATION_EPISODE_SCHALTER, false);
    const aus = await soll(JETZT);
    expect(aus.map((r) => r.quelle_id)).toEqual(["aufgabe-eskal:a1:chefin:material", "aufgabe-eskal:a1:teamleiter:material",
      "aufgabe-eskal:a2:chefin:material", "aufgabe-eskal:a2:teamleiter:material"]);
    await schalter(ESKALATION_EPISODE_SCHALTER, true);
  });
  it("④ parité : soll serveur = navigateur, clés AN/AUS, toutes les formes de uebergabeAm", async () => {
    const TODOS = [
      todo({ id: "p1", uebergabeAm: h(-30) }),                                // ISO de l'app
      todo({ id: "p2", uebergabeAm: Date.parse(h(-30)) }),                    // ms : pas d'épisode
      todo({ id: "p3", uebergabeAm: "kaputt" }),                              // illisible : pas d'épisode
      todo({ id: "p4", uebergabeAm: "2026-12-08T09:00:00Z" }),                // ISO sans millisecondes : pas d'épisode
      todo({ id: "p5", besitzerRolle: "", besitzerId: "konto-9", uebergabeAm: h(-25) }),
      todo({ id: "p6" }),                                                     // jamais réattribuée
    ];
    await kv({ todos: TODOS });
    for (const ep of [true, false]) for (const ab of [true, false]) {
      await schalter(ESKALATION_EPISODE_SCHALTER, ep); await schalter(ESKALATION_AB_UEBERGABE_SCHALTER, ab);
      const karte = { ...(ep ? { [ESKALATION_EPISODE_SCHALTER]: "an" } : {}), ...(ab ? { [ESKALATION_AB_UEBERGABE_SCHALTER]: "an" } : {}) };
      for (const zeit of [JETZT, h(30)]) expect(await soll(zeit), `épisode ${ep} · ab_uebergabe ${ab} · ${zeit}`).toEqual(browser(TODOS, zeit, karte));
    }
    await schalter(ESKALATION_EPISODE_SCHALTER, true); await schalter(ESKALATION_AB_UEBERGABE_SCHALTER, true);
    expect((await soll(JETZT)).map((r) => r.quelle_id)).toContain("aufgabe-eskal:p1:teamleiter:material:" + h(-30));
  });
  it("⑤ droits et attributs identiques ; l'inverse rend le corps de production", async () => {
    expect(gruen.attr).toEqual(rot.attr);
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261130198200_g4_eskalation_episode_inverse.sql", "utf8")));
    expect(await md5()).toBe(PROD_MD5);
    expect(await attr()).toEqual(rot.attr);
  });
});
