// ============================================================
//  17.11.2026 · HF17 — « VORBEREITETE LN AUFRÄUMEN » : le runbook docs/r9/LN-VORBEREITET-AUFRAEUMEN.sql,
//  joué TEL QUEL (ses blocs, lus du fichier) sur une base PGlite au schéma complet.
//  Ordre du propriétaire (17.11) : « tout ce qui traîne dans l'app doit être gelöscht » — par archivage, sans DELETE.
//  LE DÉCOR (inventé) :
//    U  u1 Entwurf                                   → jamais utilisée : archivée
//    V  v1 → v2 « zu ergänzen »                      → jamais utilisée : les 2 fiches archivées
//    P  p1 Entwurf, champs de la couche « plan »     → jamais utilisée : archivée
//    S  s1 unterschrieben (Unterschrift) → s2 Entwurf → gardée (toute la chaîne, s2 compris)
//    G  g1 gesendet                                  → gardée
//    A  a1 Entwurf avec une Ausgabe                  → gardée
//    H  h1 Entwurf, un champ rempli à la main        → gardée
//    Q  q1 « zu ergänzen », une Pflicht quittancée    → gardée
//    K  k1 « zu ergänzen », son Kasten a un LN papier reçu (state:ln) → gardée (décision M6, par prudence)
//    T  t1 déjà archivée                             → inchangée
//    C  c1 Checkliste Entwurf                        → pas un LNW : inchangée
//   ① Vorschau : 3 chaînes / 4 fiches, rien d'écrit ; ② non rempli, compte faux, LN commandé → refus, rien d'écrit ;
//   ③ passage : sauvegarde, « archiviert » + pas de verlauf, aucune fiche ne sort, le reste au caractère près ;
//   ④ même lauf rejoué → refus ; ⑤ retour : tout revient.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { setzen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const KEY = "state:dokumente";
const SQL = fs.readFileSync(path.resolve(process.cwd(), "docs", "r9", "LN-VORBEREITET-AUFRAEUMEN.sql"), "utf8");
const block = (von, bis) => SQL.slice(SQL.indexOf(von), bis ? SQL.indexOf(bis) : undefined).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const VORSCHAU = block("-- ① VORSCHAU", "-- ② LE PASSAGE").trim().replace(/;\s*$/, "");
const PASSAGE = block("-- ② LE PASSAGE", "-- ③ CONTRÔLE");
const passage = (lauf, ketten, fiches) => PASSAGE.replace("'ln-aufraeumen-REMPLIR'", `'${lauf}'`)
  .replace(/v_ketten {2}integer := -1;/, `v_ketten  integer := ${ketten};`).replace(/v_fiches {2}integer := -1;/, `v_fiches  integer := ${fiches};`);

const fiche = (id, { wurzel = id, version = 1, vorgaenger = null, zustand = "Entwurf", felder = {}, vorlage = "LNW-INFRAGO", mehr = {} } = {}) => ({
  id, wurzel, vorgaenger, version, vorlage, zustand, sids: [], felder, tabellen: {}, zuErgaenzen: [],
  akte: null, zeitraum: { von: "2026-10-26", bis: "2026-11-01" }, baustelle: "26.10-01.11.26|" + id,
  erstelltAm: `2026-10-2${version}T08:00:00.000Z`, geaendertAm: `2026-10-2${version}T08:00:00.000Z`, verlauf: [], ...mehr });
const LISTE = [
  fiche("dok-u1"),
  fiche("dok-v1", { zustand: "zu ergänzen" }), fiche("dok-v2", { wurzel: "dok-v1", version: 2, vorgaenger: "dok-v1", zustand: "zu ergänzen" }),
  fiche("dok-p1", { felder: { auftraggeber: { wert: "Kunde X", schicht: "plan" } } }),
  fiche("dok-s1", { zustand: "unterschrieben", mehr: { unterschriften: [{ rolle: "kunde", name: "TEST-Kunde", am: "2026-10-30T10:00:00.000Z" }] } }),
  fiche("dok-s2", { wurzel: "dok-s1", version: 2, vorgaenger: "dok-s1" }),
  fiche("dok-g1", { zustand: "gesendet" }),
  fiche("dok-a1", { mehr: { ausgabe: { am: "2026-10-30T10:00:00.000Z", an: "TEST" } } }),
  fiche("dok-h1", { felder: { bemerkung: { wert: "von Hand", schicht: "hand" } } }),
  fiche("dok-q1", { zustand: "zu ergänzen", mehr: { zuErgaenzen: [{ feld: "sakra", label: "Sakra", pflicht: true, quittung: { motiv: "geklärt", am: "2026-10-30T10:00:00.000Z" } }] } }),
  fiche("dok-k1", { zustand: "zu ergänzen", mehr: { baustelle: "19.10-25.10.26|4" } }),
  fiche("dok-t1", { zustand: "archiviert" }),
  fiche("dok-c1", { vorlage: "JOS-QM-CL-BAU-001" }),
];
const WEG = ["dok-p1", "dok-u1", "dok-v1", "dok-v2"];

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const liste = async () => { await q("select public.dokumente_blob_nachziehen($1)", [KEY]); return JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value); };
const spielen = async (sql) => { try { await db.exec(sql); return null; } catch (e) { await db.exec("rollback").catch(() => {}); return { code: e.code, message: String(e.message || e) }; } };
const laeufe = async () => (await q("select count(*)::int n from public.audit_q14c_laeufe"))[0].n;

const LN = { "19.10-25.10.26|4|2": { st: "whatsapp", ts: "2026-10-22T08:00:00.000Z" }, "19.10-25.10.26|4|box": { typ: "vorschlag" }, "26.10-01.11.26|0|lnart": { art: "papier" },
  "26.10-01.11.26|dok-u1|3": { ts: "2026-10-29T08:00:00.000Z" } };   // un rec SANS statut ne protège rien : u1 est archivée quand même
beforeAll(async () => { db = await r32Base(); await setzen(db, KEY, LISTE); await setzen(db, "state:ln", LN); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("HF17 · vorbereitete LN aufräumen — le runbook joué tel quel", () => {
  it("① Vorschau : 3 chaînes / 4 fiches à archiver, les gardées nommées, rien d'écrit", async () => {
    const vorher = (await q("select version, value from public.app_state where key = $1", [KEY]))[0];
    const z = Object.fromEntries((await q(VORSCHAU)).map((r) => [r.klasse.slice(0, 1), r]));
    expect(z["6"]).toMatchObject({ ketten: 3, fiches: 4, entwurf: 2, zu_ergaenzen: 2 });
    expect(z["0"]).toMatchObject({ ketten: 1, fiches: 0 });
    expect(z["1"]).toMatchObject({ ketten: 2, fiches: 3 });   // S (2 fiches) et G
    expect(z["2"]).toMatchObject({ ketten: 1, fiches: 1 });   // A
    expect(z["3"]).toMatchObject({ ketten: 2, fiches: 2 });   // H et Q
    expect(z["4"]).toMatchObject({ ketten: 1, fiches: 1 });   // K : le papier du même Kasten
    expect((await q("select version, value from public.app_state where key = $1", [KEY]))[0]).toEqual(vorher);
  });
  it("② non rempli, ou compte faux : refus, rien d'écrit", async () => {
    expect((await spielen(PASSAGE)).code).toBe("22023");
    const r = await spielen(passage("TEST-ln-falsch", 3, 5));
    expect(r.code, r.message).toBe("P0001");
    expect(await laeufe()).toBe(0);
    expect((await liste()).filter((d) => d.zustand === "archiviert").map((d) => d.id)).toEqual(["dok-t1"]);
  });
  it("② un LN vorbereitet commandé (choix du LN-Manager) : refus, rien d'écrit", async () => {
    await setzen(db, "state:ln", { ...LN, "26.10-01.11.26|0|lnart": { art: "vorbereitet", ts: "2026-11-13T08:00:00.000Z" } });
    const r = await spielen(passage("TEST-ln-bestellt", 3, 4));
    expect(r.code, r.message).toBe("P0001"); expect(r.message).toContain("commandé");
    expect(await laeufe()).toBe(0);
    await setzen(db, "state:ln", LN);
  });
  it("③ le passage : sauvegarde, puis « archiviert » — aucune fiche ne sort, le reste au caractère près", async () => {
    const vor = Object.fromEntries((await liste()).map((d) => [d.id, JSON.stringify(d)]));
    const r = await spielen(passage("TEST-ln-1", 3, 4));
    expect(r, r && r.message).toBeNull();
    const L = await liste();
    expect(L.map((d) => d.id).sort()).toEqual(LISTE.map((d) => d.id).sort());   // aucun DELETE
    for (const d of L) {
      if (WEG.includes(d.id)) {
        expect(d.zustand, d.id).toBe("archiviert");
        expect(d.verlauf.at(-1)).toMatchObject({ nach: "archiviert", wer: "Koordination (LN aufräumen)" });
        expect(d.verlauf.at(-1).grund).toContain("nicht gelöscht");
      } else expect(JSON.stringify(d), d.id).toBe(vor[d.id]);
    }
    expect((await q("select ergebnis from public.audit_q14c_laeufe where lauf = 'TEST-ln-1'"))[0].ergebnis).toMatchObject({ ketten: 3, fiches: 4, archiviert: 4 });
    const s = await q("select id, zustand_vorher, art from public.audit_q14c_sicherung where lauf = 'TEST-ln-1' order by id");
    expect(s.map((x) => x.id)).toEqual(WEG);
    expect(s.every((x) => x.art === "ln_vorbereitet_unbenutzt")).toBe(true);
    const z = Object.fromEntries((await q(VORSCHAU)).map((x) => [x.klasse.slice(0, 1), x]));
    expect(z["6"]).toBeUndefined(); expect(z["0"]).toMatchObject({ ketten: 4 });
  });
  it("④ le même lauf rejoué : refus", async () => {
    expect((await spielen(passage("TEST-ln-1", 0, 0))).code).toBe("23505");
  });
  it("⑤ le retour : chaque fiche revient telle qu'elle était", async () => {
    expect((await q("select public.audit_q14c_lnw_rueckweg('TEST-ln-1') r"))[0].r).toMatchObject({ zurueck: 4 });
    const L = Object.fromEntries((await liste()).map((d) => [d.id, d]));
    for (const d of LISTE) { expect(L[d.id].zustand, d.id).toBe(d.zustand); expect(L[d.id].verlauf, d.id).toEqual(d.verlauf); }
  });
  it("le runbook ne contient aucun DELETE, aucun DROP, aucun TRUNCATE", () => {
    const code = SQL.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+(table|function)|truncate)\b/i);
  });
});
