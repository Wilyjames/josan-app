// ============================================================
//  AUDIT 05.11.2026 · LOT E6 · ② ③ ④ — Unterweisung fällig (J-14, J-3, J) et
//  « Leistungsnachweis zur Unterschrift » (demande à la libération, rappels
//  J+2 / J+4, deux au plus, retrait dès que fait), la tâche quotidienne.
//  Migrations 20261105040100, 040200, 040300.
//  ② une cloche par palier, jamais répétée, le renouvellement fait taire,
//    groupe = chacun, source illisible → rien, interrupteur ;
//  ③ la cloche de la demande vient du client (zurUnterschriftGlocken, par
//    glocke_senden) ; le serveur rappelle à J+2 puis J+4 (le premier rappel se
//    retire au second), jamais un troisième ; signé (sa maId), refusé, nouvelle
//    version, libération retirée → la demande et ses rappels se retirent ;
//    les rappels sont dus à la chaîne push et mènent à « heute ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { zurUnterschriftGlocken, zurUnterschriftMelden, ZUR_UNTERSCHRIFT_PRAEFIX } from "../../modules/ln/zurUnterschrift.js";
import { LNW_VORLAGEN } from "../../lib/lnwVordruck.js";
import { maZielTab } from "../../modules/notifications/maZiel.js";

const TAG = "2026-11-05";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 9300;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const MA1 = "00000000-0000-4000-8000-00000000e6b1";
const MA2 = "00000000-0000-4000-8000-00000000e6b2";
const LN = "00000000-0000-4000-8000-00000000e6b3";
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const ab = () => db.exec(`select set_config('request.jwt.claims', '', false)`);

const SCHULUNGEN = [
  { id: "s1", mitarbeiterId: "m1", thema: "Sicherheit Gleis", von: "2025-11-19", ablaufAm: "2026-11-19" },   // J-14
  { id: "s2", mitarbeiterId: "m1", thema: "Erste Hilfe", ablaufAm: "2026-11-07" },                         // J-2 → palier 3
  { id: "s3", thema: "Brandschutz", ablaufAm: TAG },                                                          // groupe, le jour J
  { id: "s4", mitarbeiterId: "m2", thema: "brandschutz ", ablaufAm: "2027-11-05" },                           // m2 a renouvelé
  { id: "s5", mitarbeiterId: "m1", thema: "Alt", ablaufAm: "2026-11-08" },
  { id: "s6", mitarbeiterId: "m1", thema: "Alt", ablaufAm: "2027-11-08" },                                    // renouvelé
  { id: "s7", mitarbeiterId: "m2", thema: "Erste Hilfe", ablaufAm: "2026-11-06", deletedAt: "2026-11-01" },
  { id: "s8", mitarbeiterId: "m1", thema: "Ohne Datum" },
  { id: "s9", mitarbeiterId: "m2", thema: "Bald", ablaufAm: "2026-11-25" },
  { id: "s10", mitarbeiterId: "m2", thema: "Vorbei", ablaufAm: "2026-11-01" },
];
const uwLauf = async (tag = TAG) => (await eins(`select public.uw_faellig_glocken($1::date) r`, [tag])).r;
const uwZeilen = async () => q(`select empfaenger_id, quelle_id, prioritaet::text, titel, text, ziel, zurueckgezogen_am is null as lebt
  from public.notifications where quelle_id like 'uw-faellig:%' order by 1, 2`);

const LNW = LNW_VORLAGEN[0];
const frei = (version) => ({ art: "freigabe", am: "2026-11-01T10:00:00Z", von: "Lena Nachweis", version });
const DOKS = [
  { id: "L1", wurzel: "L1", version: 1, vorlage: LNW, zustand: "gesendet", anr: "A-17", felder: { baustelle: "Karlsruhe Gbf" },
    zeitraum: { von: "2026-10-26", bis: "2026-11-01" }, entscheidungen: [frei(1)], unterschriften: [] },
  { id: "L2", wurzel: "L2", version: 1, vorlage: LNW, zustand: "gesendet", entscheidungen: [frei(1)], unterschriften: [] },
  { id: "L3", wurzel: "L3", version: 1, vorlage: LNW, zustand: "gesendet", entscheidungen: [frei(1)], unterschriften: [] },
];
const heutePlus = async (n) => (await eins(`select ((now() at time zone 'Europe/Berlin')::date + $1::int)::text t`, [n])).t;
const lnLauf = async (n) => (await eins(`select public.ln_unterschrift_erinnern($1::date) r`, [await heutePlus(n)])).r;
const lnZeilen = async () => q(`select empfaenger_id, quelle_id, titel, ziel, daten, zurueckgezogen_am is null as lebt,
  push_gesendet_am is null and push_ergebnis is null as push_offen
  from public.notifications where quelle_id like 'ln-zur-unterschrift:%' order by 1, 2`);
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
    insert into auth.users (id, email) values ('${MA1}', 'ma1@e6b.test'), ('${MA2}', 'ma2@e6b.test'), ('${LN}', 'ln@e6b.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values
      ('${MA1}', 'ma1@e6b.test', 'mitarbeiter', null, '{}', true, 'm1'),
      ('${MA2}', 'ma2@e6b.test', 'mitarbeiter', null, '{}', true, 'm2'),
      ('${LN}', 'ln@e6b.test', 'disposition', 'lnb', '{}', true, null);
    insert into public.mitarbeiter (name, source_key) values ('Anna Eins', 'm1'), ('Bert Zwei', 'm2'), ('Carl Drei', 'm3');
    insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
  `);
  await kv("state:verwaltung", { maDokumente: [], dokumentTypen: [], schulungen: SCHULUNGEN });
  await kv("state:dokumente", DOKS);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("E6 ② · Unterweisung fällig : J-14, J-3, J — une cloche par palier", () => {
  it("le soll : la ligne la plus tardive par (homme, thème) ; le groupe vaut pour chacun ; le renouvellement fait taire", async () => {
    const s = await q(`select quelle_id, an, prioritaet, titel, text, ziel, daten from public.uw_faellig_soll($1::date) order by 2, 1`, [TAG]);
    expect(s.map((x) => [x.an, x.quelle_id])).toEqual([
      ["ma:m1", "uw-faellig:s1:2026-11-19:14"], ["ma:m1", "uw-faellig:s2:2026-11-07:3"], ["ma:m1", "uw-faellig:s3:2026-11-05:0"],
      ["ma:m3", "uw-faellig:s3:2026-11-05:0"]]);
    const s1 = s[0];
    expect(s1).toMatchObject({ prioritaet: "info", titel: "Deine Unterweisung läuft bald ab",
      text: "Sicherheit Gleis — gültig bis 19.11.2026 · Bitte vereinbare die Auffrischung mit der Verwaltung.", ziel: { tab: "profil" } });
    expect(s1.daten.textTeile.map((t) => t.v || t.t)).toEqual(["Sicherheit Gleis", "—", "gültig bis", "19.11.2026", "·",
      "Bitte vereinbare die Auffrischung mit der Verwaltung."]);
    expect(s[2]).toMatchObject({ prioritaet: "wichtig", titel: "Deine Unterweisung läuft heute ab" });
    expect(maZielTab(s1.ziel)).toBe("profil");
  });
  it("le serveur écrit ; m3 sans compte est compté ; rejouer n'écrit rien", async () => {
    const r = await uwLauf();
    expect(r).toMatchObject({ lauf: "gelaufen", soll: 4, geschrieben: 3, ohne_empfaenger: 1, zurueckgezogen: 0 });
    expect((await uwLauf()).geschrieben).toBe(0);
    expect(await uwZeilen()).toHaveLength(3);
  });
  it("le palier suivant sonne une fois, l'ancien reste ; entre deux paliers rien", async () => {
    expect((await uwLauf("2026-11-10")).geschrieben).toBe(0);           // s1 : 9 jours, toujours le palier 14
    const r = await uwLauf("2026-11-16");                                 // s1 : 3 jours → palier 3 ; s9 (m2) : 9 jours → palier 14
    expect(r.geschrieben).toBe(2);
    const z = (await uwZeilen()).filter((x) => x.quelle_id.startsWith("uw-faellig:s1:"));
    expect(z.map((x) => [x.quelle_id, x.lebt])).toEqual([["uw-faellig:s1:2026-11-19:14", true], ["uw-faellig:s1:2026-11-19:3", true]]);
    expect((await uwLauf("2026-11-16")).geschrieben).toBe(0);
  });
  it("une Auffrischung saisie : les cloches de l'ancienne échéance se retirent", async () => {
    await kv("state:verwaltung", { maDokumente: [], schulungen: [...SCHULUNGEN, { id: "s11", mitarbeiterId: "m1", thema: "Sicherheit Gleis", ablaufAm: "2028-11-19" }] });
    const r = await uwLauf("2026-11-16");
    expect(r.zurueckgezogen).toBe(2);           // s1 :14 et :3 ; s2 (échue) et s3 restent : elles font toujours foi
    const z = await uwZeilen();
    expect(z.filter((x) => x.quelle_id.startsWith("uw-faellig:s1:") && x.lebt)).toHaveLength(0);
    expect(z.filter((x) => !x.quelle_id.startsWith("uw-faellig:s1:") && x.lebt).map((x) => x.quelle_id).sort()).toEqual(
      ["uw-faellig:s2:2026-11-07:3", "uw-faellig:s3:2026-11-05:0", "uw-faellig:s9:2026-11-25:14"]);
  });
  it("source illisible : rien ; interrupteur : rien", async () => {
    const vor = await uwZeilen();
    await kv("state:verwaltung", { maDokumente: [], schulungen: "kaputt" });
    expect((await uwLauf()).lauf).toBe("quelle_unlesbar");
    await kv("state:verwaltung", "{kaputt");
    expect((await uwLauf()).lauf).toBe("quelle_unlesbar");
    expect(await uwZeilen()).toEqual(vor);
    await kv("state:verwaltung", { maDokumente: [], schulungen: SCHULUNGEN });
    await db.exec(`update public.app_config set value = value || '{"unterweisung:fristen_server":"aus"}'::jsonb where key = 'read_from'`);
    expect((await uwLauf()).lauf).toBe("aus");
    await db.exec(`update public.app_config set value = value - 'unterweisung:fristen_server' where key = 'read_from'`);
  });
});

describe("E6 ③ · LN zur Unterschrift : la demande (client), les rappels et le retrait (serveur)", () => {
  it("zurUnterschriftGlocken : une cloche par destinataire avec fiche, id déterministe, lien « heute »", () => {
    const lot = zurUnterschriftGlocken(DOKS[0], [{ name: "Anna", an: "ma:m1" }, { name: "Bert", an: "ma:m2" },
      { name: "Ohne Fiche", an: null }, { name: "Anna", an: "ma:m1" }, { an: "dispo:lnb" }]);
    expect(lot.map((n) => n.id)).toEqual([`${ZUR_UNTERSCHRIFT_PRAEFIX}L1:v1:ma:m1`, `${ZUR_UNTERSCHRIFT_PRAEFIX}L1:v1:ma:m2`]);
    expect(lot[0]).toMatchObject({ an: "ma:m1", typ: "ln_unterschrift_angefordert", prioritaet: "wichtig",
      titel: "Leistungsnachweis zur Unterschrift", ziel: { tab: "heute" }, dokumentId: "L1", wurzel: "L1", version: 1,
      text: "Leistungsnachweis · Karlsruhe Gbf · A-Nr. A-17 · 26.10.2026 – 01.11.2026 — bitte in der App unterschreiben." });
    expect(maZielTab(lot[0].ziel)).toBe("heute");
  });
  it("zurUnterschriftMelden : sonne après une libération posée, pas après un refus ni un « unveraendert »", async () => {
    const gesendet = [];
    const sende = async (l) => { gesendet.push(...l); };
    const leute = [{ an: "ma:m1" }];
    expect(await zurUnterschriftMelden({ refus: { code: "x" } }, { empfaenger: leute, sende })).toBe(0);
    expect(await zurUnterschriftMelden({ dokument: DOKS[0], unveraendert: true }, { empfaenger: leute, sende })).toBe(0);
    expect(await zurUnterschriftMelden({ dokument: DOKS[0] }, { empfaenger: leute, sende })).toBe(1);
    expect(await zurUnterschriftMelden({ dokument: DOKS[0] }, { empfaenger: leute, sende: async () => { throw new Error("weg"); } })).toBe(0);
    expect(gesendet.map((n) => n.id)).toEqual(["ln-zur-unterschrift:L1:v1:ma:m1"]);
  });
  it("la demande part par glocke_senden ; avant J+2 aucun rappel", async () => {
    const lot = [...zurUnterschriftGlocken(DOKS[0], [{ an: "ma:m1" }, { an: "ma:m2" }]),
      ...zurUnterschriftGlocken(DOKS[1], [{ an: "ma:m1" }]), ...zurUnterschriftGlocken(DOKS[2], [{ an: "ma:m2" }])];
    const r = await sendeAlsLn(lot);
    expect(r.geschrieben).toBe(4);
    const z = await lnZeilen();
    expect(z).toHaveLength(4);
    expect(z[0].daten).toMatchObject({ dokumentId: expect.any(String), wurzel: expect.any(String), version: 1 });
    const r1 = await lnLauf(1);
    expect(r1).toMatchObject({ lauf: "gelaufen", anfragen: 4, erinnert: 0, zurueckgezogen: 0 });
  });
  it("J+2 : un rappel par demande ; le rejouer n'écrit rien ; il est dû au push et mène à « heute »", async () => {
    const r = await lnLauf(2);
    expect(r).toMatchObject({ erinnert: 4, zurueckgezogen: 0 });
    expect((await lnLauf(3)).erinnert).toBe(0);
    const e = (await lnZeilen()).filter((x) => x.quelle_id.endsWith(":erinnerung:1"));
    expect(e).toHaveLength(4);
    expect(e.every((x) => x.lebt && x.push_offen && x.titel === "Erinnerung: Leistungsnachweis zur Unterschrift" && x.daten.erinnerung === 1)).toBe(true);
    expect(maZielTab(e[0].ziel)).toBe("heute");
  });
  it("J+4 : le second rappel, le premier se retire ; jamais un troisième", async () => {
    const r = await lnLauf(4);
    expect(r).toMatchObject({ erinnert: 4, zurueckgezogen: 4 });
    const z = await lnZeilen();
    expect(z.filter((x) => x.quelle_id.endsWith(":erinnerung:1") && x.lebt)).toHaveLength(0);
    expect(z.filter((x) => x.quelle_id.endsWith(":erinnerung:2") && x.lebt)).toHaveLength(4);
    const r9 = await lnLauf(9);
    expect(r9).toMatchObject({ erinnert: 0, zurueckgezogen: 0 });
    expect((await lnZeilen()).filter((x) => /:erinnerung:[3-9]$/.test(x.quelle_id))).toHaveLength(0);
  });
  it("signé par m1 : SA demande et ses rappels se retirent ; celle de m2 reste", async () => {
    await kv("state:dokumente", [{ ...DOKS[0], unterschriften: [{ zone: "sakra", name: "Anna Eins", maId: "m1", zeit: "2026-11-06T07:00:00Z" }] }, DOKS[1], DOKS[2]]);
    const r = await lnLauf(5);
    const z = await lnZeilen();
    const m1L1 = z.filter((x) => x.quelle_id.startsWith("ln-zur-unterschrift:L1:v1:ma:m1"));
    expect(m1L1.length).toBeGreaterThan(0);
    expect(m1L1.every((x) => !x.lebt)).toBe(true);
    expect(z.filter((x) => x.quelle_id.startsWith("ln-zur-unterschrift:L1:v1:ma:m2") && x.lebt)).toHaveLength(2);
    expect(r.zurueckgezogen).toBe(2);
  });
  it("refusé, nouvelle version, libération retirée : la demande et ses rappels se retirent", async () => {
    await kv("state:dokumente", [
      { ...DOKS[0], zustand: "abgelehnt" },
      DOKS[1], { ...DOKS[1], id: "L2b", version: 2, vorgaenger: "L2", entscheidungen: [] },
      { ...DOKS[2], entscheidungen: [frei(1), { art: "freigabe_zurueckgenommen", am: "2026-11-02T10:00:00Z", von: "Lena Nachweis", version: 1 }] },
    ]);
    const r = await lnLauf(5);
    expect(r.zurueckgezogen).toBe(2 + 2 + 2);
    expect((await lnZeilen()).filter((x) => x.lebt)).toHaveLength(0);
  });
  it("source illisible : rien ; interrupteur : rien", async () => {
    await kv("state:dokumente", "{kaputt");
    expect((await lnLauf(5)).lauf).toBe("quelle_unlesbar");
    await kv("state:dokumente", DOKS);
    await db.exec(`update public.app_config set value = value || '{"ln:unterschrift_server":"aus"}'::jsonb where key = 'read_from'`);
    expect((await lnLauf(5)).lauf).toBe("aus");
    await db.exec(`update public.app_config set value = value - 'ln:unterschrift_server' where key = 'read_from'`);
  });
});

describe("E6 ④ · la tâche quotidienne", () => {
  it("ma_fristen_glocken rend les trois passages, chacun dans son bloc", async () => {
    const r = (await eins(`select public.ma_fristen_glocken($1::date) r`, [TAG])).r;
    expect(Object.keys(r).sort()).toEqual(["bestaetigung", "dokumente", "ln_unterschrift", "ln_unterschrift_fehlt", "unterweisung"]);   // 4e bloc : 20261105050100 ; 5e bloc : 20261106120600 (LAUF 4 · D4)
    expect(r.dokumente.lauf).toBe("gelaufen");
    expect(r.unterweisung.lauf).toBe("gelaufen");
    expect(r.ln_unterschrift.lauf).toBe("gelaufen");
  });
});
