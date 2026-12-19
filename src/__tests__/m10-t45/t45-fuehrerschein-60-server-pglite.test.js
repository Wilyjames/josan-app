// ============================================================
//  M10 · LOT T4a (04.12.2026) — le palier 60 jours du PERMIS posé par le serveur (20261204200110).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (ids « fs-* », noms « Test … »).
//   ① AUS (clé absente, « aus ») et fz02 AUS : rien lu, rien écrit ; hors de 06:xx : rien
//   ② AN, horloge des gardiens arrêtée : rien
//   ③ AN : le palier 60 SEUL, parité avec fuehrerscheinWaechter.js#fuehrerscheinMeldungen (ids, textes, ziel),
//      « normal » → info ; rejouer = 0 ligne
//   ④ sources illisibles : « nicht_gelesen » ; verwaltung absente : ohne_verwaltung ; rien écrit
//   ⑤ volume : 1 500 permis au palier 60 — plafond 500, < 1 s
//   ⑥ droits · ⑦ inverse
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, code } from "../droits-fuites/_basis.js";
import { fuehrerscheinMeldungen, namenAusFuhrpark } from "../../modules/fuhrpark/fuehrerscheinWaechter.js";

const J = "2026-12-04T05:00:00.000Z";
const SCHLUESSEL = "fuhrpark:fuehrerschein_60_server_1204"; const FZ02 = "fuhrpark:fz02_fristen_glocken";
const FP = {
  fahrzeuge: [], protokolle: [], fahrzeugAnfragen: [],
  zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "fs-a", mitarbeiterName: "Test Fahrer A" }],
  fuehrerscheine: { "fs-a": { gueltigBis: "2027-01-20" }, "fs-b": { gueltigBis: "2027-02-02" }, "fs-c": { gueltigBis: "2027-01-03" },
    "fs-d": { gueltigBis: "2027-02-03" }, "fs-e": { gueltigBis: "kaputt" } },
};
const VERW = { maDokumente: [{ id: "dok-fs-anna-a", mitarbeiterId: "anna-a", typId: "typ-fuehrerschein", ablaufAm: "2027-01-25" }] };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const ticken = async (jetzt = J, morgens = false) => (await q("select public.fuhrpark_fs60_ticken($1::timestamptz, $2) r", [jetzt, morgens]))[0].r;
const zeilen = () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel from public.notifications where typ = 'fz_fuehrerschein' and quelle_id like 'fz-fs:%:60:%' order by quelle_id, empfaenger_id");
const alle = async () => (await q("select count(*)::int n from public.notifications"))[0].n;

beforeAll(async () => {
  db = await basisAufbauen();
  await setzen("state:fuhrpark", FP); await setzen("state:verwaltung", VERW);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T4a Führerschein 60 · ① AUS : hier, à l'octet", () => {
  it("clé absente / « aus » : aus ; clé AN sans fz02 : fz02_aus ; hors 06:xx : nicht_jetzt ; aucune ligne", async () => {
    const n0 = await alle();
    await schalter(FZ02, "an");
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter(SCHLUESSEL, "aus");
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter(SCHLUESSEL, "an"); await schalter(FZ02, null);
    expect(await ticken()).toEqual({ lauf: "fz02_aus" });
    await schalter(FZ02, "an");
    expect(await ticken("2026-12-04T07:29:00.000Z", true)).toEqual({ lauf: "nicht_jetzt" });
    expect(await alle()).toBe(n0);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T4a Führerschein 60 · ② horloge arrêtée", () => {
  it("uhr_aus, rien écrit", async () => {
    const n0 = await alle();
    await schalter(SCHLUESSEL, "an");
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    try { expect(await ticken()).toEqual({ lauf: "uhr_aus" }); } finally { await q("update public.waechter_uhr set aktiv = true where id = 1"); }
    expect(await alle()).toBe(n0);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T4a Führerschein 60 · ③ AN : le palier 60, comme le navigateur", () => {
  it("parité avec fuehrerscheinMeldungen (palier 60) ; rejouer = 0 ligne", async () => {
    await schalter(SCHLUESSEL, "an");
    const r = await ticken(J, true);
    expect(r.lauf).toBe("gelaufen");
    const karte = Object.fromEntries((await q("select ma_id, gueltig_bis from public._fz_fs_karte($1::jsonb, $2::jsonb)", [JSON.stringify(FP), JSON.stringify(VERW)]))
      .map((x) => [x.ma_id, { gueltigBis: x.gueltig_bis }]));
    const js = fuehrerscheinMeldungen(karte, namenAusFuhrpark(FP), new Date(J)).filter((m) => m.id.includes(":60:"));
    expect(js.map((m) => m.id).sort()).toEqual([
      "fz-fs:anna-a:2027-01-25:60:dispo:fuhrpark", "fz-fs:anna-a:2027-01-25:60:ma:anna-a",
      "fz-fs:fs-a:2027-01-20:60:dispo:fuhrpark", "fz-fs:fs-a:2027-01-20:60:ma:fs-a",
      "fz-fs:fs-b:2027-02-02:60:dispo:fuhrpark", "fz-fs:fs-b:2027-02-02:60:ma:fs-b"]);
    const z = await zeilen();
    expect([...new Set(z.map((x) => x.quelle_id))].sort()).toEqual(js.filter((m) => !["ma:fs-a", "ma:fs-b"].includes(m.an)).map((m) => m.id).sort());
    for (const m of js) for (const x of z.filter((y) => y.quelle_id === m.id))
      expect([x.an, x.titel, x.text, x.ziel, x.p]).toEqual([m.an, m.titel, m.text, m.ziel, "info"]);
    expect(z.find((x) => x.quelle_id === "fz-fs:fs-a:2027-01-20:60:dispo:fuhrpark").text).toBe("Test Fahrer A — Führerschein läuft in weniger als 2 Monaten ab (2027-01-20).");
    expect(z.filter((x) => x.an === "ma:anna-a").map((x) => x.empfaenger_id)).toEqual([KONTEN.ma.sub]);
    expect(r.soll).toBe(6);
    expect(r.ohne_empfaenger).toBe(2);       // ma:fs-a et ma:fs-b n'ont pas de compte (comme le navigateur : personne)
    const n = z.length;
    expect((await ticken(J, true)).gesetzt).toBe(0);
    expect((await zeilen()).length).toBe(n);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T4a Führerschein 60 · ④ ce qui ne se lit pas", () => {
  it("illisible → nicht_gelesen ; verwaltung absente → ohne_verwaltung ; rien écrit", async () => {
    await schalter(SCHLUESSEL, "an");
    const n0 = await alle();
    await setzen("state:verwaltung", "{kaputt");
    expect(await ticken()).toEqual({ lauf: "nicht_gelesen" });
    await setzen("state:verwaltung", { andere: 1 });
    expect(await ticken()).toEqual({ lauf: "ohne_verwaltung" });
    await setzen("state:verwaltung", VERW);
    await setzen("state:fuhrpark", "[kaputt");
    expect(await ticken()).toEqual({ lauf: "nicht_gelesen" });
    expect(await alle()).toBe(n0);
    await setzen("state:fuhrpark", FP);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T4a Führerschein 60 · ⑤ volume", () => {
  it("1 500 permis au palier 60 : plafond 500, < 1 s", async () => {
    const fs60 = Object.fromEntries(Array.from({ length: 1500 }, (_, i) => [`v${i}`, { gueltigBis: "2027-01-22" }]));
    await setzen("state:fuhrpark", { ...FP, fuehrerscheine: fs60 });
    await schalter(SCHLUESSEL, "an");
    const r = await ticken();
    if (process.env.T45_ZEIGEN) process.stdout.write(`FS60 VOLUMEN ${JSON.stringify(r)}\n`);
    expect(r.soll).toBe(3002);
    expect(r.gesetzt).toBe(500);
    expect(r.dauer_ms).toBeLessThan(1000);
    await setzen("state:fuhrpark", FP);
    await schalter(SCHLUESSEL, null);
  }, 120000);
});

describe("T4a Führerschein 60 · ⑥ droits", () => {
  it("personne n'exécute la règle ni le tick", async () => {
    for (const k of ["fuhrpark", "chefin", "master", "ma"]) {
      expect(await als(db, k, () => code(q("select * from public._fz_fs60_soll('{}'::jsonb, '{}'::jsonb, now())")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public.fuhrpark_fs60_ticken(now(), false)")))).toBe("42501");
    }
  });
});

describe("T4a Führerschein 60 · ⑦ inverse", () => {
  it("les deux fonctions tombent, aucune ligne effacée", async () => {
    const n0 = await alle();
    await db.exec("update public.app_config set value = value - 'fuhrpark:tuev_60_server_1204' - 'fuhrpark:fuehrerschein_60_server_1204' - 'fuhrpark:adac_frist_1204' - 'material:miete_ende_server_1204' - 'material:bestand_niedrig_server_1204' where key = 'read_from'");   // M10-A1 intégration 4 : les inverses refusent 55000 sous clé AN (banc a1-t45-inverse-garde) — on éteint d'abord, comme la fiche le demande
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261204200110_fuhrpark_fuehrerschein_60_server_inverse.sql"), "utf8")));
    expect((await q("select to_regprocedure('public.fuhrpark_fs60_ticken(timestamptz, boolean)') a, to_regprocedure('public._fz_fs60_soll(jsonb, jsonb, timestamptz)') b"))[0]).toEqual({ a: null, b: null });
    expect((await q("select to_regprocedure('public._fz_fs_karte(jsonb, jsonb)') k"))[0].k).not.toBeNull();
    expect(await alle()).toBe(n0);
  });
});
