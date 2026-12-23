// ============================================================
//  A5 (23.12.2026) — « Eskalation: Dokument läuft ab » dit qui et quel document (20261223540200), seulement à qui voit
//  déjà cette pièce dans l'écran Nachweise. Base de bout en bout, données INVENTÉES, aucun envoi.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, code, als, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261223540200_eskalation_dokument_nennt_1223.sql", INVERSE = "supabase/rollback/20261223540200_eskalation_dokument_nennt_1223_inverse.sql";
const U = (n) => `e0000000-0000-4000-8000-00000154${String(n).padStart(4, "0")}`;
const TYPEN = [{ id: "eSi", name: "Prüfschein Muster", kategorie: "pruefung" }, { id: "eMed", name: "Untersuchung Muster", kategorie: "medizinisch" }, { id: "eFremd", name: "Unbekannter Schein", kategorie: "pruefung" }];
const DOK = { si: U(40), med: U(41), fremd: U(42) };
const S = { dokumentTypen: TYPEN.slice(0, 2), schulungen: [], maDokumente: [["ed-si", "eSi"], ["ed-med", "eMed"]].map(([id, typId]) => ({ id, mitarbeiterId: "ema", typId, ablaufAm: "2026-12-30" })) };
const TITEL = "Eskalation: Dokument läuft ab", SI = "Ada Beispiel · Prüfschein Muster — bis 30.12.2026.", MED = "Ada Beispiel · Untersuchung Muster — bis 30.12.2026.", FREMD = "Ada Beispiel · Unbekannter Schein — bis 30.12.2026.";
let db; const q = async (t, p) => (await db.query(t, p)).rows;
const probe = async (fn) => { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } };
const faellig = async (dok, rolle, typ = "dokument_ablauf") => { await q("update public.erinnerungen set aktiv = false"); await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ($1::public.erinnerung_typ, 'ma_dokumente', $2, now() - interval '1 minute', 2, $3::public.rolle)", [typ, dok, rolle]); expect((await q("select public.erinnerungen_verarbeiten() n"))[0].n).toBe(1); };
const zeilen = (typ = "eskalation_dokument_ablauf") => q("select p.drole wer, n.titel, n.text, n.quelle_id, n.daten, n.prioritaet::text p, n.ref_id from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.typ = $1 order by p.drole, n.created_at", [typ]);
const eine = async (dok, rolle, wer) => { await faellig(dok, rolle); const l = (await zeilen()).filter((x) => x.wer === wer); expect(l.length).toBe(1); return l[0]; };
const rollen = async () => Object.fromEntries((await q("select drole, rolle::text r from public.profiles where drole is not null")).map((x) => [x.drole, x.r]));
let R, VOR;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  await db.exec("set session_replication_role = replica");
  for (const [i, t] of TYPEN.entries()) await q("insert into public.dokument_typen (id, name, kategorie, pflicht, source_key, daten) values ($1, $2, $3::public.dokument_kategorie, false, $4, $5::jsonb)", [U(1 + i), t.name, t.kategorie === "medizinisch" ? "medizinisch" : "sonstiges", t.id, JSON.stringify(t)]);
  await q("insert into public.mitarbeiter (id, name, funktionen, source_key) values ($1, 'Ada Beispiel', '{}', 'ema')", [U(20)]);
  for (const [i, [k, id]] of Object.entries(DOK).entries()) await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key) values ($1, $2, $3, '2026-12-30', $4)", [id, U(20), U(1 + i), "ed-" + k]);
  await q("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 99001) on conflict (key) do update set value = excluded.value, version = excluded.version", [JSON.stringify(S)]);
  await db.exec("set session_replication_role = origin");
  R = await rollen();
  VOR = await probe(async () => { const o = {}; for (const w of ["verwaltung", "qm", "teamleiter"]) o[w] = await eine(DOK.si, R[w], w); return o; });
  await spielen(db, MIG);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("20261223540200 · die Eskalation nennt Person und Dokument", () => {
  it("vorher: weder Person noch Dokument", () => { for (const z of Object.values(VOR)) { expect(z.titel).toBe(TITEL); expect(z.text).not.toMatch(/Ada|Prüfschein/); } });
  it("Verwaltung liest beides, auch bei einem medizinischen Nachweis; der Rest des Textes bleibt", async () => probe(async () => {
    const z = await eine(DOK.si, R.verwaltung, "verwaltung"); expect(z.titel).toBe(TITEL); expect(z.text).toBe(`${SI} ${VOR.verwaltung.text}`); expect(z.p).toBe(VOR.verwaltung.p); expect(z.daten).toBeNull(); expect(z.quelle_id).toMatch(/^dok-ablauf:ed-si:2026-12-30:esk-/);
    await q("delete from public.notifications"); expect((await eine(DOK.med, R.verwaltung, "verwaltung")).text).toContain(MED);
  }));
  it("Qualitätsmanagement: den Prüfschein ja, den medizinischen nie, einen unbekannten Typ auch nicht", async () => probe(async () => {
    expect((await eine(DOK.si, R.qm, "qm")).text).toContain(SI); await q("delete from public.notifications");
    for (const d of [DOK.med, DOK.fremd]) { const z = await eine(d, R.qm, "qm"); expect(z.text).toBe(VOR.qm.text); expect(JSON.stringify(z)).not.toMatch(/Ada|Untersuchung|Unbekannter|esk_dok|ed-/); await q("delete from public.notifications"); }
    expect((await eine(DOK.fremd, R.verwaltung, "verwaltung")).text).toContain(FREMD);
  }));
  it("wer die Nachweise nicht hat, behält die Glocke von gestern, Zeichen für Zeichen", async () => probe(async () => {
    const z = await eine(DOK.si, R.teamleiter, "teamleiter"); expect([z.titel, z.text, z.p, z.daten, z.ref_id]).toEqual([VOR.teamleiter.titel, VOR.teamleiter.text, VOR.teamleiter.p, VOR.teamleiter.daten, VOR.teamleiter.ref_id]); expect(z.quelle_id).toMatch(/^[0-9a-f-]{36}$/);
  }));
  it("die Umleitung (concept:signale_v2_1216) an die Verwaltung: die Kopie nennt beides, je Empfänger beurteilt", async () => probe(async () => {
    await q("update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"concept:signale_v2_1216\":\"an\"}'::jsonb where key = 'read_from'");
    await faellig(DOK.med, R.teamleiter); const l = await zeilen(); expect(l.map((x) => x.wer)).toContain("verwaltung");
    for (const z of l) { expect(z.daten.esk_dok).toBeUndefined(); if (z.wer === "verwaltung") { expect(z.text).toContain(MED); expect(z.daten.signal_umgeleitet_von).toBe("teamleiter"); } else if (!["master", "chefin"].includes(z.wer)) expect(z.text).not.toMatch(/Ada|Untersuchung/); }
  }));
  it("ein anderes Büro-Konto liest den medizinischen Nachweis auch über glocke_meldungen nicht, und das Telefon zeigt nur den Hinweis", async () => probe(async () => {
    await faellig(DOK.med, R.verwaltung); const lies = (w) => als(db, w, () => q("select text from public.glocke_meldungen(array['eskalation_dokument_ablauf'])"));
    expect((await lies("verwaltung")).map((x) => x.text).join()).toContain(MED);
    for (const w of ["qm", "teamleiter", "einsatzleiter", "material"]) expect(JSON.stringify(await lies(w))).not.toMatch(/Ada|Untersuchung/);
    const push = (await q("select * from public.push_faellige_beanspruchen(50)")).filter((x) => x.typ === "eskalation_dokument_ablauf"); expect(JSON.stringify(push)).not.toMatch(/Ada|Untersuchung/);
  }));
  it("dieselbe Glocke, noch ungelesen, kommt nicht zweimal; gelesen: sie kommt wieder; andere Typen unberührt", async () => probe(async () => {
    await faellig(DOK.si, R.verwaltung); await faellig(DOK.si, R.verwaltung); expect((await zeilen()).filter((x) => x.wer === "verwaltung").length).toBe(1);
    await q("update public.notifications set gelesen_am = now()"); await faellig(DOK.si, R.verwaltung); expect((await zeilen()).filter((x) => x.wer === "verwaltung").length).toBe(2);
    await faellig(DOK.si, R.verwaltung, "tankbeleg"); expect((await zeilen("eskalation_tankbeleg"))[0].text).not.toMatch(/Ada/);
  }));
  it("keine Funktion ist für die Konten der App offen; wiederholbar; die Umkehr gibt den Text von gestern", async () => probe(async () => {
    await db.exec("savepoint a"); expect(await code(als(db, "chefin", () => q("select * from public.eskalation_dokument_sache_1223($1, $2)", [DOK.si, KONTEN.chefin.sub])).catch(async (e) => { throw e; }))).toMatch(/42501|25P02/); await db.exec("rollback to savepoint a; reset role"); await q("select set_config('request.jwt.claims', '', false)");
    await spielen(db, MIG); expect((await eine(DOK.si, R.verwaltung, "verwaltung")).text).toContain(SI); await q("delete from public.notifications");
    await db.exec(fs.readFileSync(INVERSE, "utf8")); expect((await eine(DOK.si, R.verwaltung, "verwaltung")).text).toBe(VOR.verwaltung.text);
    expect((await q("select count(*)::int n from pg_proc where proname like 'eskalation_dok%1223'"))[0].n).toBe(0);
  }));
});
