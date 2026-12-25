// ============================================================
//  M3 vague 3 · F1 point 3 (30.11.2026) · C43 — l'escalade d'une Aufgabe se RÉARME pour un nouveau porteur
//  (20261130193000 : le porteur dans l'id, serveur et navigateur). PGlite, toutes les migrations ; un seul monde :
//  SANS 193000 (le rouge, mesuré), puis AVEC.
//   ① ROUGE sans 193000 : escaladée, répondue (retirée), réattribuée à une autre Abteilung et restée sans
//      réponse → aucune escalade (la garde 133000 garde l'ancienne ligne retirée) ;
//   ② AVEC : la réattribution ouvre un nouvel épisode (nouvel id, cloche kritisch chez le poseur) ; l'ancien
//      reste retiré ;
//   ③ le MÊME porteur qui retombe « offen » : rien ne revit (133000 tient toujours) ;
//   ④ parité : le soll serveur = aufgabeEskalationNotifikationen du navigateur, ids compris (avec, sans porteur,
//      porteur personne seule).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { aufgabeEskalationNotifikationen, aufgabeEskalationId, aufgabeEskalationTraeger } from "../../modules/notifications/ereignisse.js";
import { eskalationsFaelligeAufgaben, aufgabePoseur } from "../../modules/koordination/logic.js";

const MIG = "20261130193000_f1_eskalation_traeger.sql";
const JETZT = "2026-12-10T09:00:00.000Z";
let db, ver = 119300;
const todo = (status, besitzerRolle = "lohn", extra = {}) => ({ id: "e1", quelle: "zugewiesen", status, zugewiesenVon: "teamleiter", besitzerRolle,
  titel: "Abrechnung prüfen", createdAt: "2026-12-09T07:00:00.000Z", ...extra });
async function kv(wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ('state:koordination', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify({ ziele: [], berichte: [], ...wert }), ver]);
}
const lauf = async () => (await eins(db, "select public.aufgabe_eskalation_fuehren($1::timestamptz) r", [JETZT])).r;
const chezTom = async () => (await db.query("select quelle_id, zurueckgezogen_am is null lebt from public.notifications where typ = 'aufgabe_eskaliert' and empfaenger_id = $1 order by quelle_id", [KONTEN.tom.sub])).rows;

// le scénario : escaladée chez lohn, répondue, réattribuée à material sans réponse, puis material répond et retombe
const szenario = async (praefix) => {
  const t = (s, r, x) => todo(s, r, { id: praefix, ...x });
  await kv({ todos: [t("offen", "lohn")] });
  const r0 = await lauf();
  await kv({ todos: [t("in_arbeit", "lohn")] });
  const r1 = await lauf();
  await kv({ todos: [t("zugewiesen", "material")] });   // réattribuée, sans réponse
  const r2 = await lauf();
  const nachUmzuweisung = (await chezTom()).filter((g) => g.quelle_id.startsWith(`aufgabe-eskal:${praefix}:`));
  await kv({ todos: [t("in_arbeit", "material")] });
  const r3 = await lauf();
  await kv({ todos: [t("offen", "material")] });           // même porteur, retombe
  const r4 = await lauf();
  const ende = (await chezTom()).filter((g) => g.quelle_id.startsWith(`aufgabe-eskal:${praefix}:`));
  return { r0, r1, r2, nachUmzuweisung, r3, r4, ende };
};

const PROFIL = "20261224006800_eskalation_profilname_1224.sql";   // 25.12 : le nom du profil dans le texte se pose sur le corps en vigueur : après MIG, sinon MIG l'efface
const rot = {}, gruen = {};
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, "20261130196100_eskalation_ab_uebergabe.sql", "20261130198200_g4_eskalation_episode.sql", "20261208021000_netz_frist_mindest.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208021500_zwilling_mein_profil_schritte.sql", PROFIL] });   // vague 4 G4 : 198200 (épisode dans l'id, banc v4-g4) repart de 196100 — hors de ce monde   // vague 4 G1 : 196100 (délai depuis la réattribution, banc v4-g1) repart du corps de 193000 — hors de ce monde
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
    update public.app_config set value = value || '{"koordination:eskalation_server_1130":"an"}'::jsonb where key = 'read_from'`);
  Object.assign(rot, await szenario("r1"));
  rot.mitMig = migrationsListe().includes(MIG);
  if (rot.mitMig) { await spielen(db, MIG); await spielen(db, MIG); await spielen(db, PROFIL); }   // rejouable
  Object.assign(gruen, await szenario("g1"));
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("F1 · 3 — l'escalade se réarme pour un nouveau porteur", () => {
  it("① SANS 193000 : la tâche réattribuée sans réponse ne s'escalade plus (rouge mesuré)", () => {
    expect(rot.r0).toMatchObject({ lauf: "gelaufen", geschrieben: 1 });
    expect(rot.r1).toMatchObject({ zurueckgezogen: 1 });
    expect(rot.r2).toMatchObject({ geschrieben: 0, bleibt_zurueckgezogen: 1 });
    expect(rot.nachUmzuweisung.filter((g) => g.lebt)).toHaveLength(0);
  });

  it("② AVEC : la réattribution ouvre un nouvel épisode ; l'ancien reste retiré", () => {
    expect(rot.mitMig).toBe(true);
    expect(gruen.r0).toMatchObject({ geschrieben: 1 });
    expect(gruen.r1).toMatchObject({ zurueckgezogen: 1 });
    expect(gruen.r2).toMatchObject({ geschrieben: 1 });
    expect(gruen.r2.bleibt_zurueckgezogen).toBe(0);
    expect(gruen.nachUmzuweisung).toEqual([
      { quelle_id: "aufgabe-eskal:g1:teamleiter:lohn", lebt: false },
      { quelle_id: "aufgabe-eskal:g1:teamleiter:material", lebt: true }]);
  });

  it("③ le même porteur qui retombe « offen » : rien ne revit", () => {
    expect(gruen.r3).toMatchObject({ zurueckgezogen: 1 });
    expect(gruen.r4).toMatchObject({ geschrieben: 0, bleibt_zurueckgezogen: 1 });
    expect(gruen.ende.every((g) => !g.lebt)).toBe(true);
  });

  it("④ parité : le soll serveur = la fabrique du navigateur, ids compris", async () => {
    const TODOS = [todo("offen", "lohn", { id: "p1" }), todo("offen", "", { id: "p2", besitzerId: " konto-7 " }),
      todo("zugewiesen", null, { id: "p3", deadline: "2026-12-12" }), todo("offen", "  material ", { id: "p4", gesetztVon: "chefin" })];
    await kv({ todos: TODOS });
    const js = aufgabeEskalationNotifikationen(eskalationsFaelligeAufgaben(TODOS, new Date(JETZT)), { poseurVon: aufgabePoseur })
      .map((n) => ({ quelle_id: n.id, an: n.an, titel: n.titel, text: n.text })).sort((a, b) => (a.quelle_id < b.quelle_id ? -1 : a.quelle_id > b.quelle_id ? 1 : 0));
    expect(js.map((x) => x.quelle_id)).toEqual(["aufgabe-eskal:p1:chefin:lohn", "aufgabe-eskal:p1:teamleiter:lohn",
      "aufgabe-eskal:p2:chefin:konto-7", "aufgabe-eskal:p2:teamleiter:konto-7", "aufgabe-eskal:p3:chefin", "aufgabe-eskal:p3:teamleiter",
      "aufgabe-eskal:p4:chefin:material"]);
    const srv = (await db.query("select quelle_id, an, titel, text from public.aufgabe_eskalation_soll($1::timestamptz) order by quelle_id collate \"C\"", [JETZT])).rows;
    expect(srv).toEqual(js);
    expect(aufgabeEskalationId("x", "chefin", aufgabeEskalationTraeger({}))).toBe("aufgabe-eskal:x:chefin");
  });
});
