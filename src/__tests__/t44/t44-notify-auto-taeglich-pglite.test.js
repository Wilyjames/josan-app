// ============================================================
//  T44 · 12.11.2026 — rappels quotidiens automatiques (migration 20261112402130).
//  ① AUS (interrupteur absent ou « aus ») : rien n'est lu ni écrit ;
//  ② chaque type sonne une fois : Unterweisung, LN à signer, Todo, document ;
//  ③ pas de doublon : deux passages le même jour = une cloche par objet ;
//  ④ un objet déjà sonné ce jour par son émetteur d'origine n'est pas doublé ;
//  ⑤ le lendemain : le rappel de la veille se retire, un seul ouvert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const TAG = "2026-11-12";
const MA1 = "00000000-0000-4000-8000-0000000044a1";
const MA2 = "00000000-0000-4000-8000-0000000044a2";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 44000;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const schalter = (w) => db.exec(`update public.app_config set value = ${w == null
  ? `value - 'notify:auto_taeglich'` : `value || '{"notify:auto_taeglich":"${w}"}'::jsonb`} where key = 'read_from'`);
const lauf = async (tag = TAG) => (await eins(`select public.notify_auto_taeglich($1::date) r`, [tag])).r;
const auto = async () => q(`select empfaenger_id, quelle_id, typ, titel, text, zurueckgezogen_am is null as lebt
  from public.notifications where quelle_id like 'auto-taeglich:%' order by quelle_id, empfaenger_id`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ('${MA1}', 'ma1@t44.test'), ('${MA2}', 'ma2@t44.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values
      ('${MA1}', 'ma1@t44.test', 'mitarbeiter', null, '{}', true, 'm1'),
      ('${MA2}', 'ma2@t44.test', 'mitarbeiter', null, '{}', true, 'm2');
    insert into public.mitarbeiter (name, source_key) values ('Anna Eins', 'm1'), ('Bert Zwei', 'm2');
    insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
  `);
  await kv("state:verwaltung", {
    dokumentTypen: [{ id: "t2", name: "G25" }],
    maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t2", ablaufAm: "2026-11-30", createdAt: "2026-07-01" }],   // 18 jours
    schulungen: [{ id: "s1", mitarbeiterId: "m1", thema: "Sicherheit Gleis", ablaufAm: "2026-11-20" }],                // 8 jours : entre deux paliers E6
  });
  await kv("state:koordination", { todos: [
    { id: "a1", status: "offen", besitzerId: MA2, titel: "Gerüst prüfen", deadline: "2026-11-11T00:00:00.000Z" },
    { id: "a2", status: "erledigt", besitzerId: MA2, titel: "Fertig", deadline: "2026-11-01T00:00:00.000Z" },
    { id: "a3", status: "offen", besitzerId: MA2, titel: "Später", deadline: "2026-12-01T00:00:00.000Z" },
  ], ziele: [], berichte: [] });
  // la demande LN (comme zurUnterschrift.js la pose), née l'avant-veille
  await db.exec(`select set_config('josan.intern', 'on', false);
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, created_at)
    values ('${MA2}', 'ma:m2', 'ln_unterschrift_angefordert', 'wichtig', 'Leistungsnachweis zur Unterschrift', 'A-17 bitte unterschreiben',
            '{"tab":"heute"}', 'ln-zur-unterschrift:L1:v1:ma:m2', '2026-11-10T08:00:00Z');
    select set_config('josan.intern', '', false);`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T44 · rappels quotidiens automatiques", () => {
  it("① AUS : interrupteur absent puis « aus » — rien n'est écrit", async () => {
    expect(await lauf()).toEqual({ lauf: "aus" });
    await schalter("aus");
    expect(await lauf()).toEqual({ lauf: "aus" });
    expect(await auto()).toHaveLength(0);
  });

  it("② chaque type sonne une fois : Unterweisung, LN, Todo, document", async () => {
    await schalter("an");
    const r = await lauf();
    expect(r).toMatchObject({ lauf: "gelaufen", geschrieben: 4, arten: { uw: 1, ln: 1, todo: 1, dok: 1 } });
    const z = await auto();
    expect(z.map((x) => [x.quelle_id.replace(/^(auto-taeglich:[^:]+:[a-z]+):.*$/, "$1"), x.empfaenger_id])).toEqual([
      [`auto-taeglich:${TAG}:dok`, MA1], [`auto-taeglich:${TAG}:ln`, MA2], [`auto-taeglich:${TAG}:todo`, MA2], [`auto-taeglich:${TAG}:uw`, MA1]]);
    expect(z.map((x) => x.quelle_id)).toEqual(expect.arrayContaining([`auto-taeglich:${TAG}:ln:ln-zur-unterschrift:L1:v1:ma:m2`,
      `auto-taeglich:${TAG}:todo:a1`, `auto-taeglich:${TAG}:uw:s1:2026-11-20:ma:m1`]));
    expect(z.find((x) => x.typ === "aufgabe_erinnerung").text).toBe("Aufgabe überfällig seit 11.11.2026: Gerüst prüfen");
    expect(z.find((x) => x.typ === "unterweisung_faellig").text).toContain("gültig bis 20.11.2026");
    expect(z.filter((x) => x.quelle_id.includes(":dok:"))[0].empfaenger_id).toBe(MA1);
  });

  it("③ pas de doublon : un second passage le même jour ne crée rien", async () => {
    const r = await lauf();
    expect(r).toMatchObject({ geschrieben: 0, unveraendert: 4, zurueckgezogen: 0 });
    expect(await auto()).toHaveLength(4);
  });

  it("④ déjà sonné aujourd'hui par l'émetteur d'origine (clic Todo) : pas doublé", async () => {
    const heute = (await eins(`select ((now() at time zone 'Europe/Berlin')::date)::text t`)).t;
    await kv("state:koordination", { todos: [{ id: "a9", status: "offen", besitzerId: MA2, titel: "Heute", deadline: `${heute}T00:00:00.000Z` }] });
    await db.exec(`select set_config('josan.intern', 'on', false);
      insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id)
      values ('${MA2}', 'konto:${MA2}', 'aufgabe_erinnerung', 'info', 'Aufgabe', 'Aufgabe heute fällig: Heute', '{"view":"todos"}', 'aufgabe:a9:erinnerung');
      select set_config('josan.intern', '', false);`);
    const r = await lauf(heute);
    expect(r.arten.todo || 0).toBe(0);
    expect(r.schon_heute).toBeGreaterThanOrEqual(1);
    expect((await auto()).filter((x) => x.quelle_id.endsWith(":todo:a9"))).toHaveLength(0);
  });

  it("⑤ le lendemain : un rappel neuf, celui de la veille retiré (un seul ouvert)", async () => {
    await kv("state:koordination", { todos: [{ id: "a1", status: "offen", besitzerId: MA2, titel: "Gerüst prüfen", deadline: "2026-11-11T00:00:00.000Z" }] });
    await lauf("2026-11-13");
    const a1 = (await auto()).filter((x) => x.quelle_id.endsWith(":todo:a1"));
    expect(a1.map((x) => [x.quelle_id.slice(14, 24), x.lebt])).toEqual([["2026-11-12", false], ["2026-11-13", true]]);
    expect((await auto()).filter((x) => x.lebt && x.quelle_id.includes(":todo:a1"))).toHaveLength(1);
  });
});
