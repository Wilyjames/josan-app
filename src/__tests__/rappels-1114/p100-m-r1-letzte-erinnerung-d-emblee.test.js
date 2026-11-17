// ============================================================
//  P100 part m-R1 (train 42, couloir RAPPELS) — 14.11.2026.
//
//  L'ITEM, mot pour mot (PLAN-3 l.125, PLAN-2 l.175, registre TRAIN-42.txt
//  l.56 et l.68) : « “Letzte Erinnerung” d'emblée après 3 jours ». La source
//  du chiffre est une ligne d'audit, pas une décision du propriétaire :
//  travail/M4/audit/ORDRES-LOT-13.md l.232 → « audit-notifications:
//  AUDIT-notifications.md:254 | 2026-11-07 | m-R1 : après 3 jours, “Letzte
//  Erinnerung” d'emblée SANS PALIER 1 | PAS EN PROD | jamais écrit ».
//
//  CE BANC NE CODE RIEN, ET C'EST LE POINT. Mesuré le 14.11 : le seuil est
//  DÉJÀ posé, côté serveur, dans une migration du 06.11 —
//  supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql
//   · l.329 : v_tage := v_heute - (x.gesendet at time zone 'Europe/Berlin')::date
//   · l.330 : v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end
//   · l.332-333 : v_stufe := greatest(v_stufe, coalesce(v_alt, 0)) — un palier ne
//     redescend jamais, et `greatest` ne fait que MONTER : à J+3, une personne
//     JAMAIS rappelée reçoit 2 directement, sans passer par 1.
//   · l.336 : le titre « Letzte Erinnerung: Schicht bestätigen » quand v_stufe = 2.
//  La ligne d'audit est du 07.11, donc écrite APRÈS la migration : elle était
//  fausse le jour où elle a été écrite. (CTRL la porte à M4, ce n'est pas à moi.)
//
//  CE QUI MANQUAIT VRAIMENT : la PREUVE du cas exact. Le banc D4
//  (ma-erreichbarkeit/d4-bestaetigung-erinnerung-pglite.test.js l.153) prouve
//  J+3 → palier 2 APRÈS un palier 1 existant ; grep « d'emblée | sans palier |
//  ohne Stufe 1 » sur src/__tests__/ma-erreichbarkeit/ → aucune ligne. Le
//  PREMIER passage à J+3, sans aucune cloche posée, n'était attesté nulle part :
//  le seuil était tenu par le SQL sans témoin. Ce banc est ce témoin.
//
//  AUCUN code, AUCUNE migration, AUCUN interrupteur : je ne réécris pas une
//  migration posée. Si le banc sortait rouge, la cause serait nommée et portée
//  chez A.mig par le coordinateur (GO de CTRL, 17:54Z).
//  DONNÉES INVENTÉES. Décor et harnais sur le modèle du banc D4.
// ============================================================
process.env.TZ = "Europe/Berlin";   // le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 7700;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const ID = (n) => `00000000-0000-4000-8000-00000mr1000${n}`.replace("00000mr1", "0000ab71");
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-09";
//  Deux personnes, deux dates d'envoi, un seul monde : au PREMIER passage du
//  banc (08.11), Anna est à J+3 sans aucune cloche, Bert à J+1.
const GES_ANNA = "2026-11-05T09:00:00.000Z";   // 05.11, 10:00 à Berlin → 08.11 = J+3
const GES_BERT = "2026-11-07T09:00:00.000Z";   // 07.11, 10:00 à Berlin → 08.11 = J+1
const lauf = async (jetzt) => (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, [jetzt])).r;
const lebend = async () => (await q(`select quelle_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:%' and zurueckgezogen_am is null order by 1`)).map((x) => x.quelle_id);
/** TOUTES les lignes, retirées comprises : c'est ainsi qu'on prouve qu'un palier 1 n'a JAMAIS existé. */
const jeGeschrieben = async () => (await q(`select quelle_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:%' order by 1`)).map((x) => x.quelle_id);
const zeile = async (quelle) => eins(`select an, titel, text, daten, ziel, zurueckgezogen_am from public.notifications where quelle_id = $1`, [quelle]);
const tagRoh = (status = "") => ["07:00-15:00", "Kunde", "A-1", "", "", "", status];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const A2 = `bestaetigung-erinnerung:${TAG}:m1:2`;
const A1 = `bestaetigung-erinnerung:${TAG}:m1:1`;
const B1 = `bestaetigung-erinnerung:${TAG}:m2:1`;
const B2 = `bestaetigung-erinnerung:${TAG}:m2:2`;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const [i, [name, m]] of [["Anna Eins", "m1"], ["Bert Zwei", "m2"]].entries()) {
    await db.exec(`insert into auth.users (id, email) values ('${ID(i + 1)}', '${m}@mr1.test');
      insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(i + 1)}', '${m}@mr1.test', 'mitarbeiter', null, '{}', true, '${m}');
      insert into public.mitarbeiter (name, source_key) values ('${name}', '${m}');`);
  }
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  //  Les deux Schichten sont le SAMEDI de la semaine (14.11) : aucun passage du banc
  //  n'a lieu après leur début, donc rien n'est écarté pour cette raison.
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, ["Strecke m-R1"])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, $3) returning id`,
    [TAG, MONTAG, JSON.stringify({ tag: TAG })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 6) returning id`, [w])).id;
  const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
    values ($1, ($2::date + 5), $3, $4, 0, 5, $5, true) returning id`, [bs, MONTAG, w, b, JSON.stringify(tagRoh())])).id;
  await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, 0, $2)`, [s, JSON.stringify(zelle("Anna Eins", "m1"))]);
  await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, 1, $2)`, [s, JSON.stringify(zelle("Bert Zwei", "m2"))]);
  await kv("state:wa", { [`${TAG}_anna eins`]: GES_ANNA, [`${TAG}_bert zwei`]: GES_BERT });
  await kv("state:conf2", {});   // personne n'a répondu
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("m-R1 ① — à J+3, le PREMIER passage écrit « Letzte Erinnerung », jamais le palier 1", () => {
  it("le monde de départ est bien vierge : aucune cloche de rappel", async () => {
    expect(await jeGeschrieben(), "rien n'est posé avant le premier passage").toEqual([]);
  });

  it("08.11 (Anna à J+3, Bert à J+1) : Anna reçoit DIRECTEMENT le palier 2", async () => {
    const r = await lauf("2026-11-08T06:23:00Z");   // 07:23 à Berlin — pas la nuit
    expect(r).toMatchObject({ lauf: "gelaufen" });
    expect(r.erinnert, "deux personnes, deux cloches").toBe(2);
    expect(await lebend(), "Anna au palier 2 d'emblée, Bert au palier 1").toEqual([A2, B1]);
    expect(await jeGeschrieben(), "AUCUN palier 1 pour Anna n'a JAMAIS été écrit — même retiré").toEqual([A2, B1]);
  });

  it("la cloche d'Anna porte le Wortlaut du palier 2, et son palier dans les données", async () => {
    const n = await zeile(A2);
    expect(n.titel).toBe("Letzte Erinnerung: Schicht bestätigen");
    expect(n.an).toBe("ma:m1");
    expect(n.daten).toEqual({ erinnerung: 2 });
    expect(n.ziel).toEqual({ tab: "plan", weekTag: TAG });
    expect(n.zurueckgezogen_am, "elle est vivante").toBeNull();
    expect(n.text, "aucun compte dans le texte : la cloche reste stable").not.toMatch(/\d/);
  });

  it("la cloche de Bert dit « Erinnerung », pas « Letzte » — le seuil tient des deux côtés", async () => {
    const n = await zeile(B1);
    expect(n.titel).toBe("Erinnerung: Schicht bestätigen");
    expect(n.daten).toEqual({ erinnerung: 1 });
  });

  it("rejeu le même jour : rien de neuf, rien de retiré", async () => {
    expect((await lauf("2026-11-08T12:00:00Z")).erinnert).toBe(0);
    expect(await lebend()).toEqual([A2, B1]);
    expect(await jeGeschrieben()).toEqual([A2, B1]);
  });
});

describe("m-R1 ② — les contrôles négatifs : J+2 n'invente rien, J+3 monte Bert à son tour", () => {
  it("09.11 (Bert à J+2) : RIEN DE NEUF — son palier 1 reste, Anna ne bouge pas", async () => {
    expect((await lauf("2026-11-09T06:23:00Z")).erinnert).toBe(0);
    expect(await lebend(), "le palier 2 ne vient pas à J+2").toEqual([A2, B1]);
    expect(await jeGeschrieben()).toEqual([A2, B1]);
  });

  it("10.11 (Bert à J+3) : il passe au palier 2, et son palier 1 se retire", async () => {
    expect((await lauf("2026-11-10T06:23:00Z")).erinnert).toBe(1);
    expect(await lebend()).toEqual([A2, B2]);
    expect((await zeile(B2)).titel).toBe("Letzte Erinnerung: Schicht bestätigen");
    expect((await zeile(B1)).zurueckgezogen_am, "le palier 1 ne reste pas à côté du 2").not.toBeNull();
  });

  it("et un palier ne redescend jamais : rejeu à J+4, le 2 d'Anna et de Bert tient", async () => {
    expect((await lauf("2026-11-11T06:23:00Z")).erinnert).toBe(0);
    expect(await lebend()).toEqual([A2, B2]);
  });
});
