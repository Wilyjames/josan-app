// ============================================================
//  AUDIT 05.11.2026 · LOT E6 · ③ bis — « Fehlende Unterschrift anfordern »
//  (famille manuelle ln-unterschrift:*) suit la règle de « LN zur
//  Unterschrift » : rappel à J+2 puis J+4, deux au plus, retiré dès que signé
//  ou refusé. Migration 20261105050100.
//  La demande vient du CLIENT, inchangé (unterschriftGlocken, par
//  glocke_senden) ; le serveur lit la Fassung depuis l'id de la cloche.
//  J+1 rien · J+2 premier · J+4 second (le premier se retire) · J+6 rien de
//  plus · rejouer n'écrit rien · signé → retiré · refusé → retiré · nouvelle
//  version → retiré · source illisible / interrupteur → rien · la tâche
//  quotidienne l'appelle.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { unterschriftGlocken } from "../../modules/ln/unterschriftAnfordern.js";
import { maZielTab } from "../../modules/notifications/maZiel.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 9500;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const MA1 = "00000000-0000-4000-8000-00000000e6c1";
const MA2 = "00000000-0000-4000-8000-00000000e6c2";
const LN = "00000000-0000-4000-8000-00000000e6c3";
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const ab = () => db.exec(`select set_config('request.jwt.claims', '', false)`);

// P1 : version 1 ; P2 : sans version (l'id dit « v ») ; P3 : wurzel ≠ id, version 2
const DOKS = [
  { id: "P1", wurzel: "P1", version: 1, zustand: "gesendet", unterschriften: [] },
  { id: "P2", zustand: "gesendet", unterschriften: [] },
  { id: "P3b", wurzel: "P3", version: 2, vorgaenger: "P3", zustand: "gesendet", unterschriften: [] },
];
// le dossier du Postfach : wurzel = txt(dok.wurzel) || txt(dok.id), version = dok.version (brut)
const dossier = (d) => ({ id: d.wurzel || d.id, wurzel: d.wurzel || d.id, version: d.version, dokumentId: d.id });
const TEXT = "Bitte die fehlende Unterschrift auf dem Leistungsnachweis nachholen.";

const heutePlus = async (n) => (await eins(`select ((now() at time zone 'Europe/Berlin')::date + $1::int)::text t`, [n])).t;
const lauf = async (n) => (await eins(`select public.ln_unterschrift_fehlt_erinnern($1::date) r`, [await heutePlus(n)])).r;
const zeilen = async () => q(`select empfaenger_id, quelle_id, titel, text, ziel, daten, zurueckgezogen_am is null as lebt,
  push_gesendet_am is null and push_ergebnis is null as push_offen
  from public.notifications where quelle_id like 'ln-unterschrift:%' order by 2, 1`);
const lebend = async () => (await zeilen()).filter((x) => x.lebt).map((x) => x.quelle_id).sort();
async function sendeAlsLn(lot) {
  await als(LN);
  try { return (await eins(`select public.glocke_senden($1::jsonb) r`, [JSON.stringify(lot)])).r; } finally { await ab(); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ('${MA1}', 'ma1@e6c.test'), ('${MA2}', 'ma2@e6c.test'), ('${LN}', 'ln@e6c.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values
      ('${MA1}', 'ma1@e6c.test', 'mitarbeiter', null, '{}', true, 'm1'),
      ('${MA2}', 'ma2@e6c.test', 'mitarbeiter', null, '{}', true, 'm2'),
      ('${LN}', 'ln@e6c.test', 'disposition', 'lnb', '{}', true, null);
    insert into public.mitarbeiter (name, source_key) values ('Anna Eins', 'm1'), ('Bert Zwei', 'm2');
    insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
  `);
  await kv("state:dokumente", DOKS);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("E6 ③ bis · « Fehlende Unterschrift anfordern » : rappels J+2 / J+4, deux au plus, retrait", () => {
  it("la demande (client inchangé) part par glocke_senden ; J+0 et J+1 : aucun rappel", async () => {
    const lot = [
      ...unterschriftGlocken({ empfaenger: [{ name: "Anna", an: "ma:m1" }, { name: "Bert", an: "ma:m2" }], dossier: dossier(DOKS[0]), text: TEXT }),
      ...unterschriftGlocken({ empfaenger: [{ name: "Anna", an: "ma:m1" }], dossier: dossier(DOKS[1]), text: TEXT }),
      ...unterschriftGlocken({ empfaenger: [{ name: "Bert", an: "ma:m2" }], dossier: dossier(DOKS[2]), text: TEXT }),
    ];
    expect(lot.map((n) => n.id)).toEqual(["ln-unterschrift:P1:v1:ma:m1", "ln-unterschrift:P1:v1:ma:m2",
      "ln-unterschrift:P2:v:ma:m1", "ln-unterschrift:P3:v2:ma:m2"]);
    expect((await sendeAlsLn(lot)).geschrieben).toBe(4);
    expect(await lauf(0)).toMatchObject({ lauf: "gelaufen", anfragen: 4, erinnert: 0, zurueckgezogen: 0 });
    expect(await lauf(1)).toMatchObject({ anfragen: 4, erinnert: 0, zurueckgezogen: 0 });
    expect((await zeilen()).filter((x) => x.quelle_id.includes(":erinnerung:"))).toHaveLength(0);
  });
  it("J+2 : un premier rappel par demande ; rejouer (J+2, J+3) n'écrit rien ; dû au push, mène à « heute »", async () => {
    expect(await lauf(2)).toMatchObject({ erinnert: 4, zurueckgezogen: 0 });
    expect(await lauf(2)).toMatchObject({ erinnert: 0, unveraendert: 4, zurueckgezogen: 0 });
    expect((await lauf(3)).erinnert).toBe(0);
    const e = (await zeilen()).filter((x) => x.quelle_id.endsWith(":erinnerung:1"));
    expect(e).toHaveLength(4);
    expect(e.every((x) => x.lebt && x.push_offen && x.titel === "Erinnerung: Leistungsnachweis: Unterschrift fehlt"
      && x.text === TEXT && x.daten.erinnerung === 1)).toBe(true);
    expect(maZielTab(e[0].ziel)).toBe("heute");
  });
  it("J+4 : le second rappel, le premier se retire ; J+6 (et après) : rien de plus, jamais un troisième", async () => {
    expect(await lauf(4)).toMatchObject({ erinnert: 4, zurueckgezogen: 4 });
    expect(await lauf(4)).toMatchObject({ erinnert: 0, zurueckgezogen: 0 });
    const z = await zeilen();
    expect(z.filter((x) => x.quelle_id.endsWith(":erinnerung:1") && x.lebt)).toHaveLength(0);
    expect(z.filter((x) => x.quelle_id.endsWith(":erinnerung:2") && x.lebt)).toHaveLength(4);
    expect(z.find((x) => x.quelle_id.endsWith(":erinnerung:2")).daten.erinnerung).toBe(2);
    expect(await lauf(6)).toMatchObject({ erinnert: 0, zurueckgezogen: 0 });
    expect(await lauf(20)).toMatchObject({ erinnert: 0, zurueckgezogen: 0 });
    expect((await zeilen()).filter((x) => /:erinnerung:[3-9]$/.test(x.quelle_id))).toHaveLength(0);
  });
  it("signé par m1 (sa maId) : SA demande et ses rappels se retirent ; celle de m2 reste", async () => {
    await kv("state:dokumente", [{ ...DOKS[0], unterschriften: [{ zone: "sakra", name: "Anna Eins", maId: "m1", zeit: "2026-11-06T07:00:00Z" }] }, DOKS[1], DOKS[2]]);
    const r = await lauf(6);
    expect(r.zurueckgezogen).toBe(2);
    const z = await zeilen();
    expect(z.filter((x) => x.quelle_id.startsWith("ln-unterschrift:P1:v1:ma:m1")).every((x) => !x.lebt)).toBe(true);
    expect(z.filter((x) => x.quelle_id.startsWith("ln-unterschrift:P1:v1:ma:m2") && x.lebt)).toHaveLength(2);
    expect((await lauf(6)).zurueckgezogen).toBe(0);
  });
  it("signé par son NOM (sans maId ni geraet) : retiré", async () => {
    await kv("state:dokumente", [{ ...DOKS[0], unterschriften: [{ zone: "sakra", name: " bert zwei ", zeit: "2026-11-06T07:00:00Z" }] }, DOKS[1], DOKS[2]]);
    expect((await lauf(6)).zurueckgezogen).toBe(2);
    expect((await lebend()).filter((x) => x.startsWith("ln-unterschrift:P1:"))).toEqual([]);
  });
  it("refusé (zustand abgelehnt) : la demande et ses rappels se retirent", async () => {
    await kv("state:dokumente", [DOKS[0], { ...DOKS[1], zustand: "abgelehnt" }, DOKS[2]]);
    expect((await lauf(6)).zurueckgezogen).toBe(2);
    expect((await lebend()).filter((x) => x.startsWith("ln-unterschrift:P2:"))).toEqual([]);
    expect(await lebend()).toEqual(["ln-unterschrift:P3:v2:ma:m2", "ln-unterschrift:P3:v2:ma:m2:erinnerung:2"]);
  });
  it("une nouvelle version de la chaîne : retiré", async () => {
    await kv("state:dokumente", [DOKS[0], DOKS[1], DOKS[2], { id: "P3c", wurzel: "P3", version: 3, vorgaenger: "P3b", zustand: "entwurf" }]);
    expect((await lauf(6)).zurueckgezogen).toBe(2);
    expect(await lebend()).toEqual([]);
  });
  it("une demande renvoyée avec un autre texte : le délai repart, au plus deux rappels", async () => {
    await kv("state:dokumente", DOKS);
    const lot = unterschriftGlocken({ empfaenger: [{ an: "ma:m2" }], dossier: dossier(DOKS[2]), text: TEXT + " Danke." });
    expect((await sendeAlsLn(lot)).geschrieben).toBe(1);
    expect(await lauf(1)).toMatchObject({ erinnert: 0 });
    expect(await lebend()).toEqual(["ln-unterschrift:P3:v2:ma:m2"]);
    expect(await lauf(2)).toMatchObject({ erinnert: 1 });
    expect(await lauf(4)).toMatchObject({ erinnert: 1, zurueckgezogen: 1 });
    expect(await lebend()).toEqual(["ln-unterschrift:P3:v2:ma:m2", "ln-unterschrift:P3:v2:ma:m2:erinnerung:2"]);
  });
  it("une Fassung disparue de state:dokumente : retiré", async () => {
    await kv("state:dokumente", [DOKS[0], DOKS[1]]);
    expect((await lauf(6)).zurueckgezogen).toBe(2);
    expect(await lebend()).toEqual([]);
  });
  it("source illisible : rien ; interrupteur « ln:unterschrift_server » : rien", async () => {
    await kv("state:dokumente", "{kaputt");
    expect((await lauf(5)).lauf).toBe("quelle_unlesbar");
    await kv("state:dokumente", { kaputt: true });
    expect((await lauf(5)).lauf).toBe("quelle_unlesbar");
    await kv("state:dokumente", DOKS);
    await db.exec(`update public.app_config set value = value || '{"ln:unterschrift_server":"aus"}'::jsonb where key = 'read_from'`);
    expect((await lauf(5)).lauf).toBe("aus");
    await db.exec(`update public.app_config set value = value - 'ln:unterschrift_server' where key = 'read_from'`);
  });
  it("la tâche quotidienne ma_fristen_glocken l'appelle dans son propre bloc", async () => {
    const r = (await eins(`select public.ma_fristen_glocken($1::date) r`, [await heutePlus(0)])).r;
    expect(Object.keys(r).sort()).toEqual(["bestaetigung", "dokumente", "ln_unterschrift", "ln_unterschrift_fehlt", "unterweisung"]);   // 5e bloc : 20261106120600 (LAUF 4 · D4)
    expect(r.ln_unterschrift_fehlt.lauf).toBe("gelaufen");
  });
});
