// ============================================================
//  A5 (23.12.2026) — « Eskalation: Dokument läuft ab » dit qui et quel document (20261223540200), seulement à qui voit
//  déjà cette pièce dans l'écran Nachweise. « Laisse les droits tels que c'est » : chaque profil lit les mêmes cloches qu'hier,
//  avec le nom en plus là où il le lit déjà. Base de bout en bout, données INVENTÉES, aucun envoi.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, code, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261223540200_eskalation_dokument_nennt_1223.sql", INVERSE = "supabase/rollback/20261223540200_eskalation_dokument_nennt_1223_inverse.sql";
const U = (n) => `e0000000-0000-4000-8000-00000154${String(n).padStart(4, "0")}`;
const TYPEN = [{ id: "eSi", name: "Prüfschein Muster", kategorie: "pruefung" }, { id: "eMed", name: "Untersuchung Muster", kategorie: "medizinisch" }, { id: "eFremd", name: "Unbekannter Schein", kategorie: "pruefung" }];
const DOK = { si: U(40), med: U(41), fremd: U(42) };
const S = { dokumentTypen: TYPEN.slice(0, 2), schulungen: [], maDokumente: [["ed-si", "eSi"], ["ed-med", "eMed"]].map(([id, typId]) => ({ id, mitarbeiterId: "ema", typId, ablaufAm: "2026-12-30" })) };
const TITEL = "Eskalation: Dokument läuft ab", SI = "Ada Beispiel · Prüfschein Muster — bis 30.12.2026.";
let db; const q = async (t, p) => (await db.query(t, p)).rows;
const probe = async (fn) => { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } };
const faellig = async (dok, rolle, typ = "dokument_ablauf") => { await q("update public.erinnerungen set aktiv = false"); await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle) values ($1::public.erinnerung_typ, 'ma_dokumente', $2, now() - interval '1 minute', 2, $3::public.rolle)", [typ, dok, rolle]); expect((await q("select public.erinnerungen_verarbeiten() n"))[0].n).toBe(1); };
const zeilen = (typ = "eskalation_dokument_ablauf") => q("select p.drole wer, n.titel, n.text, n.quelle_id, n.daten, n.prioritaet::text p, n.ref_id from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.typ = $1 order by p.drole, n.created_at", [typ]);
const eine = async (dok, rolle, wer) => { await faellig(dok, rolle); const l = (await zeilen()).filter((x) => x.wer === wer); expect(l.length).toBe(1); return l[0]; };
const rollen = async () => Object.fromEntries((await q("select drole, rolle::text r from public.profiles where drole is not null")).map((x) => [x.drole, x.r]));
const GEHEIM = /Ada|Prüfschein|Untersuchung|Unbekannter/;
const gestern = (id, titel, text, an = "dispo:verwaltung", typ = "dokument_ablauf") => q("insert into public.notifications (empfaenger_id, an, quelle_id, typ, titel, text, daten) values ($1, $2, $3, $7, $4, $5, $6::jsonb)", [KONTEN.verwaltung.sub, an, id, titel, text, JSON.stringify({ textTeile: [{ v: text }], bleibt: 1 }), typ]);
const lesen = (w, typ) => als(db, w, () => q("select * from public.glocke_meldungen($1::text[]) order by quelle_id", [[typ]]));
const koerper = async () => (await q("select md5(pg_get_functiondef('public.glocke_meldungen(text[])'::regprocedure)) m"))[0].m;
let R, VOR, KOERPER;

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
  KOERPER = await koerper(); await spielen(db, MIG);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("20261223540200 · die Eskalation nennt Person und Dokument", () => {
  it("vorher: weder Person noch Dokument", () => { for (const z of Object.values(VOR)) { expect(z.titel).toBe(TITEL); expect(z.text).not.toMatch(/Ada|Prüfschein/); } });
  it("Verwaltung liest Person und Nachweis; der Rest des Textes bleibt; ein medizinischer Nachweis bleibt ohne Namen", async () => probe(async () => {
    const z = await eine(DOK.si, R.verwaltung, "verwaltung"); expect(z.titel).toBe(TITEL); expect(z.text).toBe(`${SI} ${VOR.verwaltung.text}`); expect(z.p).toBe(VOR.verwaltung.p); expect(z.daten).toBeNull(); expect(z.quelle_id).toMatch(/^dok-ablauf:ed-si:2026-12-30:esk-/);
    await q("delete from public.notifications"); const m = await eine(DOK.med, R.verwaltung, "verwaltung"); expect([m.text, m.daten]).toEqual([VOR.verwaltung.text, VOR.verwaltung.daten]); expect(m.quelle_id).toMatch(/^[0-9a-f-]{36}$/);
  }));
  it("Qualitätsmanagement: den Prüfschein ja, den medizinischen nie, einen unbekannten Typ auch nicht", async () => probe(async () => {
    expect((await eine(DOK.si, R.qm, "qm")).text).toContain(SI); await q("delete from public.notifications");
    for (const d of [DOK.med, DOK.fremd]) { const z = await eine(d, R.qm, "qm"); expect(z.text).toBe(VOR.qm.text); expect(JSON.stringify(z)).not.toMatch(/Ada|Untersuchung|Unbekannter|esk_dok|ed-(?:si|med|fremd)/); await q("delete from public.notifications"); }
  }));
  it("wer die Nachweise nicht hat, behält die Glocke von gestern, Zeichen für Zeichen", async () => probe(async () => {
    const z = await eine(DOK.si, R.teamleiter, "teamleiter"); expect([z.titel, z.text, z.p, z.daten, z.ref_id]).toEqual([VOR.teamleiter.titel, VOR.teamleiter.text, VOR.teamleiter.p, VOR.teamleiter.daten, VOR.teamleiter.ref_id]); expect(z.quelle_id).toMatch(/^[0-9a-f-]{36}$/);
  }));
  it("die Umleitung (concept:signale_v2_1216) an die Verwaltung: die Kopie nennt beides, je Empfänger beurteilt", async () => probe(async () => {
    await q("update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"concept:signale_v2_1216\":\"an\"}'::jsonb where key = 'read_from'");
    await faellig(DOK.si, R.teamleiter); const l = await zeilen(); expect(l.map((x) => x.wer)).toContain("verwaltung");
    for (const z of l) { expect(JSON.stringify(z)).not.toMatch(/esk_dok/); if (z.wer === "verwaltung") { expect(z.text).toContain(SI); expect(z.daten.signal_umgeleitet_von).toBe("teamleiter"); } else if (!["master", "chefin"].includes(z.wer)) expect(z.text).not.toMatch(GEHEIM); }
    await q("delete from public.notifications"); await faellig(DOK.med, R.teamleiter); expect(JSON.stringify(await zeilen())).not.toMatch(/Ada|Untersuchung|esk_dok/);
  }));
  it("alle Profile, drei Nachweise, drei Empfänger : dieselben Glocken wie gestern, der Name nur dort, wo ihn das Profil schon liest", async () => probe(async () => {
    const felder = (l) => l.map(({ an, typ, prioritaet, titel, ziel, deadline, daten }) => ({ an, typ, prioritaet, titel, ziel, deadline, daten }));
    const wer = [...DROLES, "ma"], spiel = async (dok, rolle) => { await q("delete from public.notifications"); await faellig(dok, rolle); const o = {};
      for (const w of wer) o[w] = { glocke: await lesen(w, "eskalation_dokument_ablauf"), tabelle: (await als(db, w, () => q("select titel, text, prioritaet::text p, daten from public.notifications order by text"))) }; return o; };
    expect(DROLES.length).toBe(15); let genannt = 0;
    for (const [k, dok] of Object.entries(DOK)) for (const rolle of ["verwaltung", "qm", "teamleiter"]) {
      const nachher = await spiel(dok, R[rolle]); await db.exec("savepoint a"); await db.exec(fs.readFileSync(INVERSE, "utf8")); const vorher = await spiel(dok, R[rolle]); await db.exec("rollback to savepoint a");
      for (const w of wer) {
        const wo = `${k} an ${rolle}, gelesen von ${w}`, v = vorher[w], n = nachher[w];
        expect(felder(n.glocke), wo).toEqual(felder(v.glocke)); expect(n.tabelle.map(({ text, ...x }) => [x, text === undefined]), wo).toEqual(v.tabelle.map(({ text, ...x }) => [x, text === undefined])); expect(JSON.stringify(v), wo).not.toMatch(GEHEIM);
        const nenntErwartet = k === "si" && ["verwaltung", "qm"].includes(rolle);   // der Empfänger sieht diesen Nachweis im Bildschirm Nachweise
        for (const [i, z] of n.glocke.entries()) { expect(z.text, wo).toBe(nenntErwartet ? `${SI} ${v.glocke[i].text}` : v.glocke[i].text); genannt += nenntErwartet ? 1 : 0; }
        for (const [i, z] of n.tabelle.entries()) expect([v.tabelle[i].text, `${SI} ${v.tabelle[i].text}`], wo).toContain(z.text);
      }
    }
    expect(genannt).toBeGreaterThan(20);   // das ganze Büro liest alle Glocken, wie gestern
    // … und wer hier den Namen liest, liest ihn schon heute in « Dokument läuft ab » desselben Nachweises
    await q("delete from public.notifications"); await gestern("dok-ablauf:ed-si:2026-12-30:7", "Dokument läuft ab", "Ada Beispiel · Prüfschein Muster — bis 30.12.2026");
    for (const w of DROLES) expect((await lesen(w, "dokument_ablauf")).map((x) => x.text), w).toEqual(["Ada Beispiel · Prüfschein Muster — bis 30.12.2026"]);
  }));
  it("die Glocken « dok-ablauf: » und « dok-ablauf-ma: » und die Funktion glocke_meldungen bleiben, wie sie sind", async () => probe(async () => {
    expect(await koerper()).toBe(KOERPER);
    await gestern("dok-ablauf:ed-si:2026-12-30:7", "Dokument läuft ab", "Ada Beispiel · Prüfschein Muster — bis 30.12.2026"); await gestern("dok-ablauf-ma:ed-si:2026-12-30:7", "Dein Dokument läuft ab", "Prüfschein Muster — gültig bis 30.12.2026", "ma:ema");
    const alle = async () => { const o = {}; for (const w of [...DROLES, "ma"]) o[w] = await lesen(w, "dokument_ablauf"); return o; }, nachher = await alle();
    await db.exec("savepoint a"); await db.exec(fs.readFileSync(INVERSE, "utf8")); expect(await alle()).toEqual(nachher); await db.exec("rollback to savepoint a"); expect(nachher.material).toHaveLength(2);
  }));
  it("das Telefon eines medizinischen Nachweises zeigt keinen Namen", async () => probe(async () => {
    await faellig(DOK.med, R.verwaltung); const push = (await q("select * from public.push_faellige_beanspruchen(50)")).filter((x) => x.typ === "eskalation_dokument_ablauf"); expect(JSON.stringify(push)).not.toMatch(/Ada|Untersuchung/);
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
    expect((await q("select count(*)::int n from pg_proc where proname like 'eskalation_dok%1223'"))[0].n).toBe(0); expect(await koerper()).toBe(KOERPER);
  }));
});
