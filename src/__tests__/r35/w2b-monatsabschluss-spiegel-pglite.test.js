// ============================================================
//  R35 · W2′ (b) — state:monatsabschluss dit « 2026-10 geschlossen
//  (erzwungen) », public.monatsabschluesse n'a aucune ligne pour 2026-09/10.
//  CAUSE : la table n'a qu'une reprise (12.09), ni miroir ni écrivain.
//  RÈGLE : monatsabschluesse est le MIROIR du KV (gabarit ③) ; éteint par
//  défaut, il rattrape l'existant par kv_spiegel_angleichen et suit ensuite
//  chaque écriture. ROUGE avant 20261029190000 : le domaine n'existe pas.
//  (Mois de 2026-08/09 : le déclencheur refuse un mois futur.)
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];
let v = 100;
const kv = (wert) => { v += 1; return db.query(
  `insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, $2)
   on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(wert), v]); };
const schalter = (an) => db.query(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
   on conflict (key) do update set value = excluded.value`, [JSON.stringify(an ? { monatsabschluss: "an" } : {})]);
const zeile = (m) => eins(`select status::text, erzwungen, geschlossen_von_name, geschlossen_am, wiedergeoeffnet_grund
  from public.monatsabschluesse where kanal = 'baustelle' and monat = $1`, [m]);
const paritaet = async () => (await eins("select public.kv_spiegel_angleichen('monatsabschluss', false) r")).r.paritaet;

const AUG = { status: "offen", verlauf: [] };
const SEP = { status: "geschlossen", erzwungen: true, geschlossenVon: "le propriétaire", geschlossenAm: "2026-09-08T09:15:00.000Z",
  verlauf: [{ id: "v1", aktion: "geschlossen", akteur: "le propriétaire", ts: "2026-09-08T09:15:00.000Z", erzwungen: true }] };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec("set timezone to 'UTC'");
}, 240000);

describe("R35 · W2′ — monatsabschluesse suit state:monatsabschluss", () => {
  it("① le constat : un mois clos dans le KV, aucune ligne — la parité le compte", async () => {
    await kv({ "2026-08": AUG, "2026-09": SEP });
    expect(await zeile("2026-09")).toBeUndefined();
    expect(await paritaet()).toMatchObject({ kv: 2, fehlt: 2 });
  });

  it("② miroir éteint (défaut) : écrire le KV ne touche pas la table", async () => {
    await kv({ "2026-08": AUG, "2026-09": { ...SEP, notiz: "x" } });
    expect(await zeile("2026-09")).toBeUndefined();
  });

  it("③ le rattrapage (angleichen) pose 2026-09 geschlossen, erzwungen, par qui et quand — parité nulle", async () => {
    await eins("select public.kv_spiegel_angleichen('monatsabschluss', true) r");
    expect(await zeile("2026-09")).toMatchObject({ status: "geschlossen", erzwungen: true, geschlossen_von_name: "le propriétaire" });
    expect(new Date((await zeile("2026-09")).geschlossen_am).toISOString()).toBe("2026-09-08T09:15:00.000Z");
    expect(await zeile("2026-08")).toMatchObject({ status: "offen", erzwungen: false });
    expect(await paritaet()).toMatchObject({ kv: 2, tabelle: 2, fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
  });

  it("④ allumé, il suit : rouvrir 2026-09 (avec motif) arrive dans la table, sans erreur", async () => {
    await schalter(true);
    await kv({ "2026-08": AUG, "2026-09": { status: "offen", geschlossenVon: null, geschlossenAm: null, erzwungen: false,
      wiedergeoeffnetVon: "le propriétaire", wiedergeoeffnetAm: "2026-10-28T10:00:00.000Z", wiedergeoeffnetGrund: "Korrektur" } });
    expect(await zeile("2026-09")).toMatchObject({ status: "offen", erzwungen: false, wiedergeoeffnet_grund: "Korrektur" });
    expect(await paritaet()).toMatchObject({ fehlt: 0, abweichend: 0, fehler_24h: 0 });
  });
});
