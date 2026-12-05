// ============================================================
//  AUDIT L6 (30.11.2026) — Fuhrpark : la porte serveur du procès-verbal (signature, permis
//  expiré) et le tick serveur du permis. Migrations 20261130160000 et 20261130160100.
//  PGlite, toutes les migrations, droits de production (droits-fuites/_basis.js).
//  Un SEUL monde : d'abord SANS les deux migrations (le rouge : ce que la prod fait aujourd'hui),
//  puis on les joue et on rejoue les mêmes écritures (le vert).
//  DONNÉES INVENTÉES (flotte, comptes, ids, noms).
//   ① SANS : un PV neuf sans Unterschrift passe ; une Übernahme d'un permis expiré passe
//   ② AVEC : PV neuf sans Unterschrift → 42501 (le mot du navigateur) ; signé → ok ; un PV ancien
//      non signé n'est pas rejugé ; une révocation passe ; le serveur lui-même (sans claims) passe
//   ③ AVEC, fuhrpark:fs_sperre_server_1130 AUS : le permis expiré passe (comme aujourd'hui) ;
//      AN : Übernahme et Zuordnung vers un permis expiré → 42501 « abgelaufen seit » ; permis valide,
//      permis absent, conducteur inchangé → ok ; la pièce de la Verwaltung prime sur l'ancienne fiche
//   ④ tick : PARITÉ avec fuehrerscheinMeldungen (ids, titres, textes, ziel, priorité) aux paliers
//      30 / 7 / abgelaufen ; palier 60 au navigateur ; fz02 AUS → rien ; waechter_uhr AUS → rien ;
//      porte du matin ; rejouer = 0 ligne ; une ligne retirée ne ressuscite pas ; personne n'exécute
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { fuehrerscheinMeldungen, namenAusFuhrpark } from "../../modules/fuhrpark/fuehrerscheinWaechter.js";
import { fuehrerscheineSicht } from "../../lib/befaehigungen.js";

const M1 = "20261130160000_fuhrpark_protokoll_pflicht_server.sql";
const M2 = "20261130160100_fuhrpark_fuehrerschein_server_tick.sql";
const K = "state:fuhrpark", KV = "state:verwaltung";
const P = (o) => ({ fahrzeugId: "F1", kennzeichen: "X-L 6", zustand: "gut", km: 1000, ts: "2026-11-01T08:00:00.000Z", unterschriftId: "sig-1", ...o });
const START = {
  fahrzeuge: [{ id: "F1", kennzeichen: "X-L 6", mitarbeiterId: "ma-gut" }, { id: "F2", kennzeichen: "X-L 7", mitarbeiterId: "ma-alt" }],
  protokolle: [P({ id: "p0", art: "uebernahme", maId: "ma-gut", maName: "Gut Fahrer", unterschriftId: "" })],   // ancien, NON signé (legs)
  fuehrerscheine: { "ma-alt": { nummer: "A1", gueltigBis: "2020-01-01" }, "ma-ueber": { nummer: "U1", gueltigBis: "2020-01-01" } },
  zuordnungen: [],
};
const VERW = { maDokumente: [
  { id: "dok-fs-ma-gut", typId: "typ-fuehrerschein", mitarbeiterId: "ma-gut", ablaufAm: "2099-01-01" },
  { id: "dok-fs-ma-ueber", typId: "typ-fuehrerschein", mitarbeiterId: "ma-ueber", ablaufAm: "2099-06-30" },   // prime sur l'ancienne fiche expirée
] };
const mit = (neu) => ({ ...START, protokolle: [...START.protokolle, P({ id: "n1", ts: new Date().toISOString(), ...neu })] });
const FAELLE = {
  "PV neuf sans Unterschrift": [mit({ art: "rueckgabe", maId: "ma-gut", maName: "Gut Fahrer", unterschriftId: "" }), "sig"],
  "PV neuf signé": [mit({ art: "rueckgabe", maId: "ma-gut", maName: "Gut Fahrer" }), "ok"],
  "PV ancien non signé, écriture voisine": [{ ...START, fahrzeuge: START.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, notiz: "Winterreifen" } : f)) }, "ok"],
  "révocation du PV ancien non signé": [{ ...START, protokolle: START.protokolle.map((p) => ({ ...p, widerrufen: true })) }, "ok"],
  "Übernahme signée, permis expiré": [mit({ art: "uebernahme", fahrzeugId: "F1", maId: "ma-alt", maName: "Alt Fahrer" }), "fs"],
  "Zuordnung vers permis expiré": [{ ...START, fahrzeuge: START.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, mitarbeiterId: "ma-alt" } : f)) }, "fs"],
  "Übernahme, permis valide": [mit({ art: "uebernahme", fahrzeugId: "F2", maId: "ma-gut", maName: "Gut Fahrer" }), "ok"],
  "Übernahme, aucun permis connu": [mit({ art: "uebernahme", fahrzeugId: "F1", maId: "ma-niemand", maName: "Ohne Akte" }), "ok"],
  "Übernahme, Verwaltung valide, ancienne fiche expirée": [mit({ art: "uebernahme", fahrzeugId: "F1", maId: "ma-ueber", maName: "Ueber Fahrer" }), "ok"],
  "conducteur expiré inchangé, écriture voisine": [{ ...START, fahrzeuge: START.fahrzeuge.map((f) => (f.id === "F2" ? { ...f, notiz: "Kratzer" } : f)) }, "ok"],
  "Rückgabe du conducteur expiré": [{ ...mit({ art: "rueckgabe", fahrzeugId: "F2", maId: "ma-alt", maName: "Alt Fahrer" }), fahrzeuge: START.fahrzeuge.map((f) => (f.id === "F2" ? { ...f, mitarbeiterId: null } : f)) }, "ok"],
};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function schreibe(wert, wer = "fuhrpark") {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [K, JSON.stringify(START)]);
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KV, JSON.stringify(VERW)]);
    const lauf = async () => {
      await db.exec("savepoint s");
      try { const r = await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(wert), K]); return r.affectedRows === 0 ? "0 Zeilen" : "ok"; }
      catch (e) { await db.exec("rollback to savepoint s"); return e.code === "42501" ? (/Unterschrift/.test(e.message) ? "sig" : /abgelaufen seit 01\.01\.2020/.test(e.message) ? "fs" : e.message) : e.code + " " + e.message; }
    };
    return wer ? await als(db, wer, lauf) : await lauf();
  } finally { await db.exec("rollback"); }
}
const schalter = (cle, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${cle}' where key = 'read_from'`);
async function matrix() { const o = {}; for (const [k, [w]] of Object.entries(FAELLE)) o[k] = await schreibe(w); return o; }
const alleOk = Object.fromEntries(Object.keys(FAELLE).map((k) => [k, "ok"]));
const nurSig = Object.fromEntries(Object.entries(FAELLE).map(([k, [, e]]) => [k, e === "sig" ? "sig" : "ok"]));
const erwartet = Object.fromEntries(Object.entries(FAELLE).map(([k, [, e]]) => [k, e]));
let rot = null;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M1, M2] });
  await schalter("fuhrpark:fs_sperre_server_1130", true);
  rot = await matrix();   // la prod d'aujourd'hui
  await schalter("fuhrpark:fs_sperre_server_1130", false);
  for (let i = 0; i < 2; i++) { await spielen(db, M1); await spielen(db, M2); } await spielen(db, "20261205100200_fuhrpark_fs_datum.sql");   // rejouable : la seconde pose ne change rien ; D3 (M12 05.12) : la redéfinition qui SUIT M2 en prod, rejouée après lui
}, 600000);
afterAll(async () => { await db?.close(); });

describe("L6 · C34/C37 — la porte serveur du procès-verbal", () => {
  it("① SANS les migrations (la prod d'aujourd'hui) : tout passe, même sans Unterschrift et même permis expiré", () => {
    expect(rot).toEqual(alleOk);
  });
  it("② AVEC, fs_sperre AUS : seul le PV neuf sans Unterschrift est refusé (42501, le mot du navigateur)", async () => {
    await schalter("fuhrpark:fs_sperre_server_1130", false);
    expect(await matrix()).toEqual(nurSig);
  });
  it("② le serveur lui-même (sans claims) n'est pas jugé", async () => {
    expect(await schreibe(FAELLE["PV neuf sans Unterschrift"][0], null)).toBe("ok");
  });
  it("③ AVEC, fs_sperre AN : Übernahme et Zuordnung vers un permis expiré refusées ; le reste passe", async () => {
    await schalter("fuhrpark:fs_sperre_server_1130", true);
    try { expect(await matrix()).toEqual(erwartet); }
    finally { await schalter("fuhrpark:fs_sperre_server_1130", false); }
  });
  it("③ la carte du permis suit fuehrerscheineSicht (Verwaltung d'abord, dok-fs-<maId> gagne, ancienne fiche en repli)", async () => {
    const V = { maDokumente: [
      { id: "d-a1", typId: "typ-fuehrerschein", mitarbeiterId: "a", ablaufAm: "2027-01-01T00:00:00Z" },
      { id: "d-a2", typId: "typ-fuehrerschein", mitarbeiterId: "a", ablaufAm: "2028-01-01" },          // la PREMIÈRE gagne
      { id: "d-b1", typId: "typ-fuehrerschein", mitarbeiterId: "b", ablaufAm: "2027-02-02" },
      { id: "dok-fs-b", typId: "typ-fuehrerschein", mitarbeiterId: "b", ablaufAm: "2029-03-03" },       // dok-fs-<maId> gagne
      { id: "d-c", typId: "typ-fuehrerschein", mitarbeiterId: "c", ablaufAm: "2027-04-04", deletedAt: "2026-01-01" },
      { id: "d-d", typId: "typ-andere", mitarbeiterId: "d", ablaufAm: "2027-05-05" },
      { id: "d-e", typId: "typ-fuehrerschein", mitarbeiterId: "e", ablaufAm: null },
    ] };
    const FP = { fuehrerscheine: { c: { gueltigBis: "2026-12-12" }, e: { gueltigBis: "2020-01-01" }, f: { gueltigBis: "2026-06-06" } } };
    const r = await q("select ma_id, gueltig_bis from public._fz_fs_karte($1::jsonb, $2::jsonb) order by ma_id", [JSON.stringify(FP), JSON.stringify(V)]);
    const js = fuehrerscheineSicht(FP.fuehrerscheine, V);
    expect(Object.fromEntries(r.map((x) => [x.ma_id, x.gueltig_bis]))).toEqual(Object.fromEntries(Object.entries(js).map(([k, v]) => [k, v.gueltigBis ?? null])));
  });
});

// ------------------------------------------------------------
//  ④ le tick du permis
// ------------------------------------------------------------
const J = "2026-11-30T05:00:00.000Z";   // 06:00 à Berlin (hiver)
const FPT = {
  fahrzeuge: [], protokolle: [{ id: "pr", fahrzeugId: "F9", art: "uebernahme", maId: "anna-a", maName: "Anna Arndt", unterschriftId: "s" }],
  zuordnungen: [{ id: "z1", mitarbeiterId: "m-30", mitarbeiterName: "Dreissig Tage" }],
  fahrzeugAnfragen: [{ id: "a1", maId: "m-7", maName: "Sieben Tage" }],
  fuehrerscheine: { "m-alt": { gueltigBis: "2026-12-31" } },   // repli : écrasé par la Verwaltung ? non (pas de pièce) → 31 jours → 60 navigateur
};
const VT = { maDokumente: [
  { id: "dok-fs-anna-a", typId: "typ-fuehrerschein", mitarbeiterId: "anna-a", ablaufAm: "2026-12-05" },   // J+5 → 7
  { id: "dok-fs-m-30", typId: "typ-fuehrerschein", mitarbeiterId: "m-30", ablaufAm: "2026-12-20" },       // J+20 → 30
  { id: "dok-fs-m-7", typId: "typ-fuehrerschein", mitarbeiterId: "m-7", ablaufAm: "2026-11-20" },         // expiré
  { id: "dok-fs-m-60", typId: "typ-fuehrerschein", mitarbeiterId: "m-60", ablaufAm: "2027-01-15" },       // 46 j : navigateur seul
  { id: "dok-fs-m-heute", typId: "typ-fuehrerschein", mitarbeiterId: "m-heute", ablaufAm: "2026-11-30" }, // J : palier 7
] };
const PRIO = { kritisch: "kritisch", hoch: "wichtig", normal: "info" };
const setzen = async (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const ticken = async (jetzt = J, morgens = false) => (await q("select public.fuhrpark_fristen_ticken($1::timestamptz, $2) r", [jetzt, morgens]))[0].r;
const fs = () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am from public.notifications where typ = 'fz_fuehrerschein' order by quelle_id, empfaenger_id");

describe("L6 · C37 — le permis qui expire sonne sans navigateur (fuhrpark_fristen_ticken)", () => {
  beforeAll(async () => {
    await setzen(K, FPT); await setzen(KV, VT);
    await q("update public.waechter_uhr set aktiv = true where id = 1");
  });
  it("④ fz02 AUS : rien (le navigateur ne sonne pas non plus)", async () => {
    await schalter("fuhrpark:fz02_fristen_glocken", false);
    expect((await ticken()).lauf).toBe("fz02_aus");
    expect(await fs()).toEqual([]);
  });
  it("④ PARITÉ : le serveur rend ce que rend fuehrerscheinMeldungen aux paliers 30 / 7 / abgelaufen", async () => {
    const soll = await q("select o_an, o_quelle, o_prio, o_titel, o_text, o_ziel from public._fz_fs_soll($1::jsonb, $2::jsonb, $3::timestamptz) order by o_quelle", [JSON.stringify(FPT), JSON.stringify(VT), J]);
    const client = fuehrerscheinMeldungen(fuehrerscheineSicht(FPT.fuehrerscheine, VT), namenAusFuhrpark(FPT), new Date(J))
      .filter((n) => !/:60:/.test(n.id))
      .map((n) => ({ o_an: n.an, o_quelle: n.id, o_prio: PRIO[n.prioritaet], o_titel: n.titel, o_text: n.text, o_ziel: n.ziel }))
      .sort((a, b) => (a.o_quelle < b.o_quelle ? -1 : 1));
    expect(soll).toEqual(client);
    expect(soll.map((s) => s.o_quelle)).toEqual(expect.arrayContaining([
      "fz-fs:anna-a:2026-12-05:7:ma:anna-a", "fz-fs:m-30:2026-12-20:30:dispo:fuhrpark", "fz-fs:m-7:2026-11-20:abgelaufen:dispo:fuhrpark"]));
    expect(soll.some((s) => /m-60|m-alt/.test(s.o_quelle))).toBe(false);   // palier 60 : navigateur seul
  });
  it("④ fz02 AN : une cloche chez chaque profil, `an` renseigné ; rejouer = 0 ligne", async () => {
    await schalter("fuhrpark:fz02_fristen_glocken", true);
    const r1 = await ticken();
    expect(r1.lauf).toBe("gelaufen");
    expect(r1.fs_gesetzt).toBeGreaterThan(0);
    const zeilen = await fs();
    const fp = zeilen.filter((z) => z.empfaenger_id === KONTEN.fuhrpark.sub).map((z) => z.quelle_id).sort();
    expect(fp).toEqual(["fz-fs:anna-a:2026-12-05:7:dispo:fuhrpark", "fz-fs:m-30:2026-12-20:30:dispo:fuhrpark",
      "fz-fs:m-7:2026-11-20:abgelaufen:dispo:fuhrpark", "fz-fs:m-heute:2026-11-30:7:dispo:fuhrpark"]);
    const anna = zeilen.filter((z) => z.empfaenger_id === KONTEN.ma.sub);
    expect(anna.map((z) => [z.an, z.quelle_id, z.titel, z.text, z.p])).toEqual([["ma:anna-a", "fz-fs:anna-a:2026-12-05:7:ma:anna-a",
      "Führerschein läuft ab", "Dein Führerschein läuft in weniger als 1 Woche ab (05.12.2026). Bitte den neuen beim Fuhrpark vorlegen.", "kritisch"]]);
    expect(zeilen.find((z) => z.quelle_id === "fz-fs:m-30:2026-12-20:30:dispo:fuhrpark").text).toBe("Dreissig Tage — Führerschein läuft in weniger als 1 Monat ab (20.12.2026).");   // D3 (M12 05.12) : JJ.MM.AAAA
    const r2 = await ticken();
    expect(r2.fs_gesetzt).toBe(0);
    expect((await fs()).length).toBe(zeilen.length);
  });
  it("④ une ligne retirée (par le navigateur) ne ressuscite pas", async () => {
    await q("select set_config('josan.intern', 'on', false)");
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'fz-fs:m-30:2026-12-20:30:dispo:fuhrpark'");
    await q("select set_config('josan.intern', '', false)");
    await ticken();
    const z = (await fs()).filter((x) => x.quelle_id === "fz-fs:m-30:2026-12-20:30:dispo:fuhrpark");
    expect(z.length).toBeGreaterThan(0);
    expect(z.every((x) => x.zurueckgezogen_am !== null)).toBe(true);
  });
  it("④ la porte du matin (06:xx Berlin, été comme hiver) ; waechter_uhr AUS → rien", async () => {
    expect((await ticken("2026-11-30T04:00:00.000Z", true)).lauf).toBe("nicht_jetzt");   // 05:00 Berlin
    expect((await ticken("2026-11-30T05:00:00.000Z", true)).lauf).toBe("gelaufen");
    expect((await ticken("2026-07-01T04:00:00.000Z", true)).lauf).toBe("gelaufen");      // 06:00 Berlin (été)
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    try { expect((await ticken()).lauf).toBe("aus"); }
    finally { await q("update public.waechter_uhr set aktiv = true where id = 1"); }
  });
  it("④ une Verwaltung illisible ou absente : rien (jamais sur une lecture tombée)", async () => {
    await setzen(KV, { autre: 1 });
    try { expect((await ticken()).lauf).toBe("ohne_verwaltung"); }
    finally { await setzen(KV, VT); }
  });
  it("④ personne n'exécute ces fonctions", async () => {
    for (const wer of ["fuhrpark", "ma", "master"]) {
      const r = await als(db, wer, async () => { try { await db.query("select public.fuhrpark_fristen_ticken()"); return "ok"; } catch (e) { return e.code; } });
      expect(r, wer).toBe("42501");
    }
  });
});
