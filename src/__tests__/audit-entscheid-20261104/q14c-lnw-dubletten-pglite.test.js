// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT entscheid-daten — Q14c (AUD-D08-407 /
//  AUD-D08-415), décision du propriétaire 04.11 ~06:10 : « archiver les 64
//  racines LNW doubles et versions identiques consécutives, après
//  sauvegarde ». Banc PGlite, schéma complet. L'OUTIL est préparé, le passage
//  appartient à la coordination (staging puis prod).
//  LE DÉCOR (inventé, vorlage LNW-FWD) :
//    A  a1 unterschrieben, Unterschrift, sids s1 s2      → gardée (Unterschrift)
//    B  b1 → b2, sids s2 s3                               → doublon de A : archivée
//    C  c1, sid s3 (relié à A par B)                      → doublon : archivée
//    D  d1 gesendet, sid s1                               → doublon GESENDET : gardée, comptée
//    E  e1 = e2 ≠ e3 (felder), sid s9                     → e1 archivée (copie de e2)
//    F  f1 (Unterschrift) = f2, sid s8                    → rien (haltegrund)
//    G  g1 dans dokumente_versionen = g2 dans la clé      → g1 archivée (colonne)
//    Q  q1 = q2, vorlage JOS-QM                           → rien (pas un LNW)
//   ① trocken (défaut) : compte, n'écrit RIEN ;
//   ② scharf : sans lauf / avec un « erwartet » faux → refus, rien écrit ;
//   ③ scharf : sauvegarde (clé entière + chaque fiche), zustand « archiviert »
//     + pas de verlauf, aucune fiche ne quitte la liste, Papierkorb inchangé,
//     les autres fiches au caractère près ; rejoué → 0 ;
//   ④ rueckweg : tout revient ; ⑤ aucun droit client.
//  ROUGE SANS LA MIGRATION : AUD_Q14C_OHNE=1. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { setzen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261104100300_audit_q14c_lnw_dubletten_archivieren.sql";
const OHNE = process.env.AUD_Q14C_OHNE === "1";
const KEY = "state:dokumente";

const fiche = (id, { wurzel = id, version = 1, vorgaenger = null, zustand = "Entwurf", sids = [], felder = {}, vorlage = "LNW-FWD", mehr = {} } = {}) => ({
  id, wurzel, vorgaenger, version, vorlage, zustand, sids, felder, tabellen: {}, zuErgaenzen: [],
  akte: null, zeitraum: { von: "2026-10-26", bis: "2026-11-01" }, baustelle: "26.10-01.11.26|" + id,
  erstelltAm: `2026-10-2${version}T08:00:00.000Z`, geaendertAm: `2026-10-2${version}T08:00:00.000Z`, verlauf: [], ...mehr });
const UNTERSCHRIFT = { unterschriften: [{ rolle: "kunde", name: "AUDIT-Kunde", am: "2026-10-30T10:00:00.000Z" }] };
const LISTE = [
  fiche("dok-a1", { zustand: "unterschrieben", sids: ["s1", "s2"], mehr: UNTERSCHRIFT }),
  fiche("dok-b1", { sids: ["s2", "s3"], felder: { k: 1 } }),
  fiche("dok-b2", { wurzel: "dok-b1", version: 2, vorgaenger: "dok-b1", sids: ["s2", "s3"], felder: { k: 1 } }),
  fiche("dok-c1", { sids: ["s3"] }),
  fiche("dok-d1", { zustand: "gesendet", sids: ["s1"] }),
  fiche("dok-e1", { sids: ["s9"], felder: { x: 1 } }),
  fiche("dok-e2", { wurzel: "dok-e1", version: 2, vorgaenger: "dok-e1", sids: ["s9"], felder: { x: 1 } }),
  fiche("dok-e3", { wurzel: "dok-e1", version: 3, vorgaenger: "dok-e2", sids: ["s9"], felder: { x: 2 } }),
  fiche("dok-f1", { sids: ["s8"], felder: { z: 1 }, mehr: UNTERSCHRIFT }),
  fiche("dok-f2", { wurzel: "dok-f1", version: 2, vorgaenger: "dok-f1", sids: ["s8"], felder: { z: 1 } }),
  fiche("dok-g2", { wurzel: "dok-g1", version: 2, vorgaenger: "dok-g1", sids: ["s7"], felder: { y: 1 } }),
  fiche("dok-q1", { vorlage: "JOS-QM-CL-BAU-001", felder: { q: 1 } }),
  fiche("dok-q2", { wurzel: "dok-q1", version: 2, vorgaenger: "dok-q1", vorlage: "JOS-QM-CL-BAU-001", felder: { q: 1 } }),
];
const G1 = fiche("dok-g1", { sids: ["s7"], felder: { y: 1 } });

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const nachziehen = async () => { if ((await q("select to_regprocedure('public.dokumente_blob_nachziehen(text)') is not null x"))[0].x) await q("select public.dokumente_blob_nachziehen($1)", [KEY]); };
const liste = async () => { await nachziehen(); return JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value); };
const lauf = (trocken = true, name = null, erwartet = null) => q("select public.audit_q14c_lnw_aufraeumen($1, $2, $3, $4) r", [KEY, trocken, name, erwartet]).then((r) => r[0].r);
const papierkorb = async () => (await q("select count(*)::int n from public.papierkorb"))[0].n;
const ERWARTET = { wurzel_dubletten: 2, wurzel_dubletten_fiches: 3, wurzel_gehalten: 1, gruppen: 1,
  version_kopien_schluessel: 1, version_kopien_archiv: 1, zu_archivieren: 5 };

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  // Le décor pose les droits Supabase APRÈS les migrations : on rejoue celle-ci
  // par-dessus (rejouable), comme sur la vraie base (REVOKE après la création).
  if (!OHNE) await db.exec(__anwenden(() => fs.readFileSync(path.resolve(process.cwd(), "supabase", "migrations", MIGRATION), "utf8")));
  await setzen(db, KEY, LISTE);
  await q(`insert into public.dokumente_versionen (key, id, wurzel, vorgaenger, version, vorlage, zustand, daten_text)
           values ($1, 'dok-g1', 'dok-g1', null, 1, 'LNW-FWD', 'Entwurf', $2)`, [KEY, JSON.stringify(G1)]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q14c · archiver les LNW doubles et les versions copiées — outil, à sec par défaut", () => {
  it("① trocken : les nombres, et rien d'écrit", async () => {
    const vorher = (await q("select version, value from public.app_state where key = $1", [KEY]))[0];
    expect(await lauf()).toMatchObject({ ...ERWARTET, trocken: true });
    const nachher = (await q("select version, value from public.app_state where key = $1", [KEY]))[0];
    expect(nachher).toEqual(vorher);
    expect((await q("select count(*)::int n from public.audit_q14c_laeufe"))[0].n).toBe(0);
    const plan = await q("select art, quelle, id from public.audit_q14c_lnw_plan($1)", [KEY]);
    expect(plan.map((r) => `${r.art}:${r.quelle}:${r.id}`).sort()).toEqual([
      "version_kopie:archiv:dok-g1", "version_kopie:state:dok-e1",
      "wurzel_dublette:state:dok-b1", "wurzel_dublette:state:dok-b2", "wurzel_dublette:state:dok-c1",
      "wurzel_gehalten:state:dok-d1"]);
  });

  it("② scharf sans lauf, ou avec un « erwartet » faux : refus, rien d'écrit", async () => {
    expect((await fehler(lauf(false, null, 5))).code).toBe("22023");
    const r = await fehler(lauf(false, "AUDIT-q14c-falsch", 4));
    expect(r.code, r.message).toBe("P0001");
    expect((await q("select count(*)::int n from public.audit_q14c_laeufe"))[0].n).toBe(0);
    expect((await liste()).every((d) => d.zustand !== "archiviert")).toBe(true);
  });

  it("③ scharf : sauvegarde, puis « archiviert » — aucune fiche ne sort, le reste au caractère près", async () => {
    const korb = await papierkorb();
    const vorText = (await q("select value from public.app_state where key = $1", [KEY]))[0].value;
    const r = await lauf(false, "AUDIT-q14c-1", 5);
    expect(r).toMatchObject({ ...ERWARTET, trocken: false, archiviert_schluessel: 4, archiviert_archiv: 1 });
    const L = await liste();
    expect(L.map((d) => d.id).sort()).toEqual(LISTE.map((d) => d.id).sort());
    const z = Object.fromEntries(L.map((d) => [d.id, d]));
    for (const id of ["dok-b1", "dok-b2", "dok-c1", "dok-e1"]) {
      expect(z[id].zustand, id).toBe("archiviert");
      expect(z[id].verlauf.at(-1)).toMatchObject({ nach: "archiviert", wer: "Koordination (Audit Q14c)" });
    }
    for (const d of LISTE.filter((x) => !["dok-b1", "dok-b2", "dok-c1", "dok-e1"].includes(x.id)))
      expect(z[d.id], d.id).toEqual(d);
    expect(await papierkorb(), "aucune fiche au Papierkorb").toBe(korb);
    const g1 = (await q("select zustand, daten_text from public.dokumente_versionen where key = $1 and id = 'dok-g1'", [KEY]))[0];
    expect(g1).toEqual({ zustand: "archiviert", daten_text: JSON.stringify(G1) });
    const lf = (await q("select vorher_text from public.audit_q14c_laeufe where lauf = 'AUDIT-q14c-1'"))[0];
    expect(JSON.parse(lf.vorher_text)).toEqual(JSON.parse(vorText));
    const s = await q("select quelle, id, zustand_vorher from public.audit_q14c_sicherung where lauf = 'AUDIT-q14c-1' order by quelle, id");
    expect(s.map((x) => `${x.quelle}:${x.id}:${x.zustand_vorher}`)).toEqual([
      "archiv:dok-g1:Entwurf", "state:dok-b1:Entwurf", "state:dok-b2:Entwurf", "state:dok-c1:Entwurf", "state:dok-e1:Entwurf"]);
    expect(await lauf()).toMatchObject({ zu_archivieren: 0, wurzel_gehalten: 1 });
    expect((await fehler(lauf(false, "AUDIT-q14c-1", 0))).code, "un lauf ne repasse pas").toBe("23505");
  });

  it("④ rueckweg : chaque fiche revient", async () => {
    expect((await q("select public.audit_q14c_lnw_rueckweg('AUDIT-q14c-1') r"))[0].r).toMatchObject({ zurueck: 5 });
    const z = Object.fromEntries((await liste()).map((d) => [d.id, d]));
    for (const d of LISTE) expect(z[d.id], d.id).toEqual(d);
    expect((await q("select zustand from public.dokumente_versionen where id = 'dok-g1'"))[0].zustand).toBe("Entwurf");
  });

  it("⑤ aucun droit client : ni l'outil, ni la sauvegarde", async () => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.master, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try {
      for (const s of ["select public.audit_q14c_lnw_aufraeumen('state:dokumente')",
        "select * from public.audit_q14c_lnw_plan('state:dokumente')",
        "select public.audit_q14c_lnw_rueckweg('x')",
        "select count(*) from public.audit_q14c_sicherung", "select count(*) from public.audit_q14c_laeufe"])
        expect((await fehler(q(s)))?.code, s).toBe("42501");
    } finally { await db.exec("reset role"); }
  });
});
