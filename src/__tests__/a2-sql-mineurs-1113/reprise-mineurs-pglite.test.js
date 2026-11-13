// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURES de l'audit SQL sur les reprises ponctuelles :
//  FAUTE-A2-sql-19..22 (R1-R4), -09, -10. Migration 20261113432850_a2m_reprise_mineurs.sql.
//  DONNÉES INVENTÉES (KV écrit par le banc, déclencheurs du miroir coupés le temps de l'écrire),
//  PGlite locale. Rouge sans la migration : M_ROT=1.
//  R1 « 12,50 » repris à 12.5 au lieu d'annuler toute la reprise ;
//  R2 mois clos sans photo : entre OUVERT, son verlauf aussi, et une ligne le compte ;
//  R3 deux fiches au même nom : la reprise ne casse plus, aucun lien inventé ;
//  R4 mouvement d'article inconnu / type inconnu : comptés, type pas inventé ;
//  09 une semaine reprise puis rétrécie au KV : passage refusé (P0001), rien effacé ;
//  10 compteurs : jours additionnés ; un rejeu n'est pas « ohne erkannten Mann ».
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, code } from "../droits-fuites/_basis.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432850_a2m_reprise_mineurs.sql";
const ROT = process.env.M_ROT === "1";
let db;
const rows = async (sql, p) => (await db.query(sql, p)).rows;
async function kv(key, value) {
  await db.exec("set session_replication_role = replica");
  try {
    await db.query("insert into public.app_state (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(value)]);
  } finally { await db.exec("set session_replication_role = origin"); }
}
const ma = async (name, sk) => (await rows("insert into public.mitarbeiter (name, source_key) values ($1, $2) returning id", [name, sk]))[0].id;

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await basisAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // rejouable : une seconde fois (la greffe 09 s'arrête à sa marque)
}, 600000);
afterAll(async () => { await db?.close(); });

describe("R1 / R2 — reprise_lohn_buero_aus_kv", () => {
  it("R1 : « 12,50 » est repris à 12.5 ; R2 : le mois clos sans photo entre ouvert, verlauf compris, et c'est compté", async () => {
    await ma("R1 Erfunden", "ma-a2m-r1");
    await kv("state:lohnsaetze", { loehne: { "ma-a2m-r1": { std: "12,50" } } });
    await kv("state:bueroabschluss", { "2026-08": { status: "geschlossen", verlauf: [{ aktion: "geschlossen", akteur: "erfunden", ts: "2026-09-01T08:00:00Z" }] } });
    const r = await rows("select tabelle, uebernommen::int n from public.reprise_lohn_buero_aus_kv('')");
    const t = Object.fromEntries(r.map((x) => [x.tabelle, x.n]));
    expect((await rows("select satz::text s from public.lohn_stundensaetze where source_key = 'state:lohnsaetze|loehne|ma-a2m-r1|grundlohn'"))[0].s).toMatch(/^12\.50*$/);
    expect(await rows("select status::text s from public.buero_monatsabschluss where monat = '2026-08'")).toEqual([{ s: "offen" }]);
    expect((await rows("select count(*)::int n from public.buero_abschluss_verlauf where monat = '2026-08'"))[0].n).toBe(1);
    expect(t.buero_monatsabschluss_ohne_foto_offen).toBe(1);
  });
});

describe("R3 — reprise_durchfuehrung_aus_kv", () => {
  it("deux fiches vivantes au même nom : la reprise passe, la ligne n'a pas de lien inventé", async () => {
    await ma("Doppel Name", "ma-a2m-r3a");
    await ma("doppel name", "ma-a2m-r3b");
    await ma("Einzel Name", "ma-a2m-r3c");
    await kv("state:anwesen", { "2026-W46_0_1_0": { st: "vorort", name: "Doppel Name", ts: "2026-11-10T07:00:00Z" },
                                "2026-W46_0_1_1": { st: "vorort", name: "Einzel Name", ts: "2026-11-10T07:05:00Z" } });
    expect(await code(db.query("select public.reprise_durchfuehrung_aus_kv()"))).toBe("ok");
    const z = await rows("select pos_idx, mitarbeiter_id is not null hat from public.anwesenheit_selbstmeldungen where woche_tag = '2026-W46' order by pos_idx");
    expect(z).toEqual([{ pos_idx: 0, hat: false }, { pos_idx: 1, hat: true }]);
  });
});

describe("R4 — reprise_material_aus_kv", () => {
  it("article inconnu et type inconnu : comptés ; le type n'est pas inventé", async () => {
    await kv("state:material", {
      inventar: [{ id: "art-a2m-1", name: "Bohrhammer erfunden" }],
      bewegungen: [
        { id: "bw-a2m-1", artikelId: "art-a2m-1", typ: "ausgabe", menge: 1 },
        { id: "bw-a2m-2", artikelId: "art-a2m-1", typ: "leihe", menge: 1 },
        { id: "bw-a2m-3", artikelId: "art-a2m-unbekannt", typ: "ausgabe", menge: 1 },
      ],
    });
    const r = (await rows("select public.reprise_material_aus_kv() r"))[0].r;
    expect(r.bewegungen).toBe(1);
    expect(r.bewegungen_ohne_artikel).toBe(1);
    expect(r.bewegungen_typ_unbekannt).toBe(1);
    expect((await rows("select count(*)::int n from public.material_bewegungen where source_key = 'bw-a2m-2'"))[0].n).toBe(0);
  });
});

describe("09 — uebernahme_plan_woche", () => {
  const block = (titel) => ({ t: [titel], a: "", d: [["07:00-16:00"], null, null, null, null, null, null], p: [] });
  it("une semaine reprise puis rétrécie au KV : refus P0001, rien effacé ; à forme égale : rejouée", async () => {
    await kv("plan:week:2026-W40", { monday: "2026-09-28", blocks: [block("BS-A2M-1 erfunden"), block("BS-A2M-2 erfunden")] });
    expect((await rows("select public.uebernahme_plan_woche('2026-W40') n"))[0].n).toBe(2);
    expect((await rows("select public.uebernahme_plan_woche('2026-W40') n"))[0].n).toBe(2);   // même forme : rejeu
    await kv("plan:week:2026-W40", { monday: "2026-09-28", blocks: [block("BS-A2M-1 erfunden")] });
    expect(await code(db.query("select public.uebernahme_plan_woche('2026-W40')"))).toBe("P0001");
    expect((await rows("select count(*)::int n from public.schichten where source_key like 'plan:2026-W40:%'"))[0].n).toBe(2);
  });
  it("la greffe garde les marques d'avant (g6) et ne laisse qu'une définition", async () => {
    const d = (await rows("select pg_get_functiondef('public.uebernahme_plan_woche(text)'::regprocedure) d"))[0].d;
    expect(d).toContain("plan_zeile_ma_aufloesen(v_pz ->> 4, v_pz ->> 1)");
    expect(d).toContain("/* 20261113432470 09");
    expect(d.split("/* 20261113432470 09").length).toBe(2);
  });
});

describe("10 — compteurs des reprises Verwaltung / Anträge", () => {
  it("uebernahme_verwaltung additionne les jours de tous les salariés", async () => {
    await ma("V1 Erfunden", "ma-a2m-v1");
    await ma("V2 Erfunden", "ma-a2m-v2");
    await kv("state:verwaltung", { urlaubKonto: {
      "ma-a2m-v1": { jahr: 2026, anspruch: 26, gebuchteAntraege: { "ant-1": { tageListe: ["2026-07-01", "2026-07-02"] } } },
      "ma-a2m-v2": { jahr: 2026, anspruch: 26, gebuchteAntraege: { "ant-2": { tageListe: ["2026-07-06"] } } } } });
    const r = (await rows("select public.uebernahme_verwaltung() r"))[0].r;
    expect(r.urlaub_konten).toBe(2);
    expect(r.urlaub_tage).toBe(3);
  });
  it("uebernahme_antraege : un rejeu n'est pas « ohne erkannten Mann »", async () => {
    await ma("A1 Erfunden", "ma-a2m-a1");
    await kv("state:antraege", [{ id: "a2m-ant-1", typ: "urlaub", maId: "ma-a2m-a1", name: "A1 Erfunden", von: "2026-08-03", bis: "2026-08-04", status: "genehmigt" }]);
    expect((await rows("select public.uebernahme_antraege() r"))[0].r.presence).toBe(1);
    const r2 = (await rows("select public.uebernahme_antraege() r"))[0].r;
    expect(r2.ohne_erkannten_mann).toBe(0);
    expect(r2.schon_uebernommen).toBe(1);
  });
});
