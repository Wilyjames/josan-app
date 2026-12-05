// ============================================================
//  AUDIT L6 · VAGUE 2 (30.11.2026) — le tick du matin du Fuhrpark (20261130161200) :
//  la fin de police (J-30, J-7, J0) et la facture qui attend la Leitung depuis 3 jours.
//  PGlite, toutes les migrations, droits de production. Un seul monde : SANS 161200 (le rouge), puis AVEC.
//  DONNÉES INVENTÉES (flotte, ids).
//   ① SANS : les deux clés AN, rien ne sonne (ni police ni relance) — le rouge
//   ② AVEC, les deux clés AUS : la réponse et les écritures sont celles de 160100 (permis seul)
//   ③ Versicherung AN : J-30 / J-7 / J0 vers dispo:fuhrpark pour un véhicule actif dont la dernière
//      police a un `bis` et aucune police ouverte ; stillgelegt, police ouverte, déjà finie, > 30 j,
//      sans police → rien ; rejouer = 0 ligne
//   ④ Leitung AN : relance à dispo:chefin quand la cloche fz-panne-leitung a 3 jours (pas avant) ;
//      sans cloche d'origine → rien ; décidée → la relance se RETIRE (zurueckgezogen_am), aucune ligne effacée
//   ⑤ personne n'exécute les deux règles
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, code } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const M = "20261130161200_fuhrpark_versicherung_und_leitung_erinnerung.sql";
const J = "2026-11-30T05:00:00.000Z";   // 06:00 Berlin
const tagMs = 86400000;
const FZ = (id, o = {}) => ({ id, kennzeichen: "X-" + id, status: "verfuegbar", ...o });
const VS = (id, fahrzeugId, bis, o = {}) => ({ id, fahrzeugId, versicherungsnummer: "V-" + id, von: "2025-01-01", bis, status: "aktiv", ...o });
const FP = {
  fahrzeuge: [FZ("F30"), FZ("F7"), FZ("F0"), FZ("FOFFEN"), FZ("FSTILL", { status: "stillgelegt" }), FZ("FALT"), FZ("F45"), FZ("FOHNE"), FZ("FTS")],
  versicherungen: [
    VS("v30", "F30", "2026-12-20"),                                   // J+20 → 30
    VS("v7a", "F7", "2025-12-31"), VS("v7b", "F7", "2026-12-05"),     // la plus tardive : J+5 → 7
    VS("v0", "F0", "2026-11-30"),                                     // J0
    VS("vo1", "FOFFEN", "2026-12-03"), VS("vo2", "FOFFEN", null),     // une police ouverte : rien
    VS("vst", "FSTILL", "2026-12-03"),                                // stillgelegt : rien
    VS("valt", "FALT", "2026-11-27"),                                 // déjà finie : rien
    VS("v45", "F45", "2027-01-14"),                                   // 45 j : rien
    VS("vts", "FTS", "2026-12-07T10:00:00.000Z"),                     // horodatage → jour de Berlin, J+7 → 7
  ],
  ereignisse: [
    { id: "E-alt", fahrzeugId: "F30", typ: "panne", panneStatus: "an_leitung" },     // cloche il y a 4 jours
    { id: "E-grenze", fahrzeugId: "F7", typ: "panne", panneStatus: "an_leitung" },   // il y a 3 jours pile
    { id: "E-neu", fahrzeugId: "F0", typ: "panne", panneStatus: "an_leitung" },      // il y a 2 jours 23 h
    { id: "E-ohne", fahrzeugId: "F0", typ: "panne", panneStatus: "an_leitung" },     // aucune cloche (ère KV)
    { id: "E-erl", fahrzeugId: "F0", typ: "panne", panneStatus: "erledigt" },        // décidée
  ],
  protokolle: [], zuordnungen: [], fahrzeugAnfragen: [], fuehrerscheine: {},
};
const VERW = { maDokumente: [] };
let db; const rot = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const schalter = (cle, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${cle}' where key = 'read_from'`);
const VERS = "fuhrpark:versicherung_frist_glocke_1130", LEIT = "fuhrpark:an_leitung_erinnerung_1130", FZ02 = "fuhrpark:fz02_fristen_glocken";
const ticken = async () => (await q("select public.fuhrpark_fristen_ticken($1::timestamptz, false) r", [J]))[0].r;
const zeilen = (typ, prefix) => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am from public.notifications where typ = $1 and quelle_id like $2 order by quelle_id, empfaenger_id", [typ, prefix + "%"]);
const alle = async () => (await q("select count(*)::int n from public.notifications"))[0].n;
async function ursprung(ereignis, vorMs) {   // la cloche « zur Freigabe » de panneStatusSetzen, posée il y a vorMs
  await q("select set_config('josan.intern', 'on', false)");
  await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, created_at)
           values ($1, 'dispo:chefin', 'fz_panne', 'wichtig', 'Reparatur-Rechnung zur Freigabe', 'X', '{"view":"fzereignis"}', $2, $3)`,
  [KONTEN.chefin.sub, "fz-panne-leitung:" + ereignis, new Date(Date.parse(J) - vorMs).toISOString()]);
  await q("select set_config('josan.intern', '', false)");
}

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M, "20261205100930_fuhrpark_fristen_lot3_d10.sql"] });   // M12 lot 3 (05.12, décision M3) : 100930 redéfinit fuhrpark_fristen_ticken, qui appelle _fz_vers_soll de 161200 — absente de ce monde
  await setzen("state:fuhrpark", FP); await setzen("state:verwaltung", VERW);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await ursprung("E-alt", 4 * tagMs); await ursprung("E-grenze", 3 * tagMs); await ursprung("E-neu", 3 * tagMs - 3600000); await ursprung("E-erl", 10 * tagMs);
  await schalter(VERS, true); await schalter(LEIT, true); await schalter(FZ02, false);
  rot.antwort = await ticken();
  rot.vers = await zeilen("fz_versicherung", "fz-vers:");
  rot.leit = await zeilen("fz_panne", "fz-panne-leitung-erinnerung:");
  await schalter(FZ02, true);
  rot.fsNur = await ticken();   // 160100, permis seul (les deux nouvelles clés n'existent pas pour elle)
  await schalter(FZ02, false);
  await spielen(db, M); await spielen(db, M);   // rejouable
  await schalter(VERS, false); await schalter(LEIT, false);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("L6 v2 · ① SANS 161200 : la police qui finit et la facture qui attend ne sonnent pas (rouge)", () => {
  it("les deux clés AN, fz02 AUS : le tick ne fait rien", () => {
    expect(rot.antwort).toEqual({ lauf: "fz02_aus" });
    expect(rot.vers).toEqual([]);
    expect(rot.leit).toEqual([]);
  });
});

describe("L6 v2 · ② AVEC, clés AUS : 160100 mot pour mot", () => {
  it("fz02 AUS → fz02_aus ; fz02 AN → mêmes clés de réponse, permis seul", async () => {
    const n0 = await alle();
    expect(await ticken()).toEqual({ lauf: "fz02_aus" });
    expect(await alle()).toBe(n0);
    await schalter(FZ02, true);
    try {
      const r = await ticken();
      expect(Object.keys(r).sort()).toEqual(Object.keys(rot.fsNur).sort());
      expect(r.fs_soll).toBe(rot.fsNur.fs_soll);
      expect((await zeilen("fz_versicherung", "fz-vers:")).length).toBe(0);
      expect((await zeilen("fz_panne", "fz-panne-leitung-erinnerung:")).length).toBe(0);
    } finally { await schalter(FZ02, false); }
  });
});

describe("L6 v2 · ③ Versicherung AN", () => {
  it("J-30, J-7, J0 vers dispo:fuhrpark, et rien d'autre", async () => {
    await schalter(VERS, true);
    const r = await ticken();
    expect(r.lauf).toBe("gelaufen");
    expect(r.fs_lauf).toBe("fz02_aus");
    expect(r.vers_soll).toBe(4);
    const z = await zeilen("fz_versicherung", "fz-vers:");
    const fp = z.filter((x) => x.empfaenger_id === KONTEN.fuhrpark.sub);
    expect(fp.map((x) => x.quelle_id)).toEqual([
      "fz-vers:F0:2026-11-30:0:dispo:fuhrpark", "fz-vers:F30:2026-12-20:30:dispo:fuhrpark",
      "fz-vers:F7:2026-12-05:7:dispo:fuhrpark", "fz-vers:FTS:2026-12-07:7:dispo:fuhrpark"]);
    expect(z.every((x) => x.an === "dispo:fuhrpark")).toBe(true);
    expect(z.some((x) => x.empfaenger_id === KONTEN.chefin.sub || x.empfaenger_id === KONTEN.ma.sub)).toBe(false);
    const f7 = fp.find((x) => x.quelle_id.startsWith("fz-vers:F7:"));
    expect([f7.titel, f7.text, f7.p, f7.ziel]).toEqual(["Versicherung endet in weniger als 1 Woche",
      "X-F7 — Versicherung bis 05.12.2026, keine Anschluss-Police erfasst.", "kritisch", { view: "fzversicherung" }]);
    expect(fp.find((x) => x.quelle_id.startsWith("fz-vers:F0:")).titel).toBe("Versicherung endet HEUTE");
    expect(fp.find((x) => x.quelle_id.startsWith("fz-vers:F30:")).p).toBe("wichtig");
    const n = z.length;
    expect((await ticken()).vers_gesetzt).toBe(0);
    expect((await zeilen("fz_versicherung", "fz-vers:")).length).toBe(n);
  });
  it("une police neuve ouverte fait taire la suite (aucune nouvelle cloche le lendemain)", async () => {
    const neu = { ...FP, versicherungen: [...FP.versicherungen, VS("v7c", "F7", null)] };
    const soll = await q("select o_quelle from public._fz_vers_soll($1::jsonb, $2::timestamptz)", [JSON.stringify(neu), J]);
    expect(soll.map((x) => x.o_quelle).some((x) => x.startsWith("fz-vers:F7:"))).toBe(false);
    await schalter(VERS, false);
  });
});

describe("L6 v2 · ④ an_leitung AN : la relance après 3 jours", () => {
  it("à dispo:chefin, pour la cloche de 3 jours et plus ; pas avant ; sans cloche d'origine, rien", async () => {
    await schalter(LEIT, true);
    const r = await ticken();
    expect(r.leitung_soll).toBe(2);
    const z = await zeilen("fz_panne", "fz-panne-leitung-erinnerung:");
    expect([...new Set(z.map((x) => x.quelle_id))]).toEqual(["fz-panne-leitung-erinnerung:E-alt:2026-11-26", "fz-panne-leitung-erinnerung:E-grenze:2026-11-27"]);
    expect(z.every((x) => x.an === "dispo:chefin")).toBe(true);
    expect(z.some((x) => x.empfaenger_id === KONTEN.chefin.sub)).toBe(true);
    expect(z.some((x) => x.empfaenger_id === KONTEN.fuhrpark.sub)).toBe(false);
    const alt = z.find((x) => x.quelle_id.includes("E-alt") && x.empfaenger_id === KONTEN.chefin.sub);
    expect([alt.titel, alt.text, alt.p, alt.ziel]).toEqual(["Reparatur-Rechnung wartet auf Freigabe",
      "X-F30 — seit 26.11.2026 bei der Leitung, noch ohne Entscheidung.", "wichtig", { view: "fzereignis" }]);
    expect((await ticken()).leitung_gesetzt).toBe(0);
  });
  it("décidée : la relance se retire, rien n'est effacé", async () => {
    const n0 = await alle();
    await setzen("state:fuhrpark", { ...FP, ereignisse: FP.ereignisse.map((e) => (e.id === "E-alt" ? { ...e, panneStatus: "freigegeben" } : e)) });
    const r = await ticken();
    expect(r.leitung_zurueck).toBeGreaterThan(0);
    const z = await zeilen("fz_panne", "fz-panne-leitung-erinnerung:");
    expect(z.filter((x) => x.quelle_id.includes("E-alt")).every((x) => x.zurueckgezogen_am !== null)).toBe(true);
    expect(z.filter((x) => x.quelle_id.includes("E-grenze")).every((x) => x.zurueckgezogen_am === null)).toBe(true);
    expect(await alle()).toBe(n0);
    await setzen("state:fuhrpark", FP); await schalter(LEIT, false);
  });
});

describe("L6 v2 · ⑤ droits", () => {
  it("personne n'exécute les règles ni le tick", async () => {
    for (const k of ["fuhrpark", "chefin", "master"]) {
      expect(await als(db, k, () => code(q("select * from public._fz_vers_soll('{}'::jsonb, now())")))).toBe("42501");
      expect(await als(db, k, () => code(q("select * from public._fz_leitung_soll('{}'::jsonb, now())")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public.fuhrpark_fristen_ticken(now(), false)")))).toBe("42501");
    }
  });
});
