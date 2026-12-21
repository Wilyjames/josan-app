// ============================================================
//  A.mig · 19.11.2026 · train 45 · T45.4 — Projektierung : QUI LIT, QUI ÉCRIT les clés du module,
//  mesuré à TOUTES les portes, sous la carte read_from COMPLÈTE (toutes les clés connues allumées,
//  app_state.lesbar_ohne_else = ein, projektierung:modul = an) et les droits de PRODUCTION.
//  Clés : state:projektierung_index, state:projektierung_regelwerk, la famille projektierung:dossier:*,
//  et leurs jumelles demo:*.
//  Portes de lecture : la table (RLS), app_state_lesbar, app_state_eigen_lesen, kv_zeilen_lesen.
//  Porte d'écriture : app_state_schreibbar.
//  ATTENDU (20261116100000, en prod depuis le 17.11) : seuls les porteurs de schreiben.plan
//  (master, chefin, einsatzleiter) lisent et écrivent ; les 12 autres profils Dispo et le Mitarbeiter :
//  RIEN, à aucune porte. Ce banc est une GARDE : une clé allumée plus tard qui rouvrirait une porte
//  le fait rougir.
//  ROUGE sans 20261116100000 : PROJ_ROT=1.
//  DONNÉES INVENTÉES.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

const ROT = process.env.PROJ_ROT === "1";
const KEYS = ["state:projektierung_index", "state:projektierung_regelwerk", "projektierung:dossier:d1",
  "demo:state:projektierung_index", "demo:state:projektierung_regelwerk", "demo:projektierung:dossier:d1"];
const PLAN = ["master", "chefin", "einsatzleiter"];
const GEHEIM = "GEHEIM-PROJ-1119";

let db;
const mess = {};
beforeAll(async () => {
  db = await basisAufbauen(ROT ? { ohne: ["20261116100000_projektierung_kv_rechte.sql"] } : {});
  await db.exec("set session_replication_role = replica");
  for (const k of KEYS)
    await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now()) on conflict (key) do update set value = excluded.value",
      [k, JSON.stringify(k.includes("_index") ? [{ id: "d1", titel: GEHEIM }] : { notiz: GEHEIM })]);
  await db.exec("set session_replication_role = origin");
  const cles = (await db.query("select coalesce(jsonb_object_agg(m.muster, 'an'), '{}'::jsonb) v from public.app_state_lese_rest m")).rows[0].v;
  await db.query("insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify({ ...cles, "app_state.lesbar_ohne_else": "ein", "projektierung:modul": "an" })]);
  for (const wer of Object.keys(KONTEN)) {
    mess[wer] = await als(db, wer, async () => {
      const o = { plan: (await db.query("select public.authorize('schreiben.plan') v")).rows[0].v };
      for (const k of KEYS) {
        const tabelle = (await db.query("select count(*)::int n from public.app_state where key = $1", [k])).rows[0].n;
        const lesbar = (await db.query("select public.app_state_lesbar($1) v", [k])).rows[0].v;
        const eigen = (await db.query("select public.app_state_eigen_lesen($1) v", [k])).rows[0].v;
        const zeilen = String((await db.query("select public.kv_zeilen_lesen(array[$1]) v", [k])).rows[0].v).includes(GEHEIM);
        const schreibbar = (await db.query("select public.app_state_schreibbar($1) v", [k])).rows[0].v;
        o[k] = { tabelle, lesbar, eigen: eigen != null, zeilen, schreibbar };
      }
      return o;
    });
  }
}, 600000);

describe("T45.4 · Projektierung : droits serveur mesurés à toutes les portes", () => {
  it("le monde : schreiben.plan = master, chefin, einsatzleiter — et personne d'autre", () => {
    expect(Object.keys(mess).filter((w) => mess[w].plan).sort()).toEqual([...PLAN].sort());
  });

  for (const k of KEYS) {
    it(`${k} : lu et écrit par schreiben.plan seul ; aucune autre porte ouverte`, () => {
      for (const [wer, o] of Object.entries(mess)) {
        const soll = PLAN.includes(wer)
          ? { tabelle: 1, lesbar: true, eigen: false, zeilen: false, schreibbar: true }
          : { tabelle: 0, lesbar: false, eigen: false, zeilen: false, schreibbar: false };
        expect([wer, o[k]]).toEqual([wer, soll]);
      }
    });
  }
});
