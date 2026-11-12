// ============================================================
//  LOT D · FELD-MERGE 104200 — die WÄCHTER-Domänen (Baustellen-Projekte, Planungsfälle) unter PGlite.
//  Die Wächter-Zeile (KERN v2i) lehnte die zweite Geste am selben Eintrag ab, bevor ein Feld zusammengeführt
//  wurde. Jetzt : ändert die Geste NACH der Zusammenführung nur gewöhnliche Felder und Stempel vorhandener
//  Einträge gegenüber dem gespeicherten Stand, geht sie ohne Wächter-Zeilen. Der Schutz gegen Dubletten bleibt :
//   ① ohne Zusage (waechter_neutral = false) und bei Schalter AUS : der Wächter wie heute (Parität)
//   ② mit Zusage : zwei Personen, derselbe Eintrag, verschiedene gewöhnliche Felder → beide bleiben
//   ③ der Wächter BLEIBT bei : Regel-Feld geändert, Geburt, Entfernen, Geste ohne Zusammenführung, Teil ohne Zusage
//   ④ echte Domänen projekte und planungsfaelle (Regeln der Migration)
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261111104200_lot_d_feld_merge_waechter_neutral.sql";
const KEY = "state:lotdprobe";
const Z = "p:probe|1|kunde";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (obj) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(obj)]);
const tuerText = (fn, wer, aend, key = KEY, ent = null) => als(db, wer, () => q(`select public.${fn}($1, $2::jsonb, $3::jsonb)::text r`, [key, JSON.stringify(aend), ent == null ? null : JSON.stringify(ent)])).then((r) => r[0].r, (e) => "FEHLER " + e.code + " " + e.message);
const tuer = async (wer, aend, key = KEY, ent = null) => { const t = await tuerText("kv_zeilen_setzen_felder", wer, aend, key, ent); if (t.startsWith("FEHLER")) throw new Error(t); return JSON.parse(t); };
const stand = async (key = KEY) => (await q("select value, version from public.app_state where key = $1", [key]))[0];
const liste = async (key = KEY) => JSON.parse((await stand(key)).value);
const wv = async (bereich, key = KEY) => ((await q("select version from public.kv_zeilen_waechter where schluessel = $1 and bereich = $2", [key, bereich]))[0] || {}).version ?? null;
const P = { id: "p1", titel: "Probe", pnr: "1", kunde: "Kunde", status: "offen", anforderungen: "", bemerkung: "", updatedAt: "t0" };
const A = (id, alt, neu, v) => ({ teil: "", id, alt, neu: neu == null ? null : JSON.stringify(neu), basis_v: v });
const W = (bereich, v) => ({ teil: "*waechter", id: bereich, basis_v: v });
const zusage = (an) => q("update public.kv_feld_merge_regeln set waechter_neutral = $1 where domaene = 'lotd'", [an]);

async function neuAnfang(ein = true) {
  await q("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify([P, { id: "p2", titel: "Andere", pnr: "2", kunde: "Kunde", status: "offen", anforderungen: "" }])]);
  await schalter(ein ? { "schreib_zeile.lotd": "ein", "feld_merge.lotd": "ein" } : { "schreib_zeile.lotd": "ein" });
  return (await stand()).version;
}

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen();
  await q("update public.profiles set drole = 'einsatzleiter' where id = any($1::uuid[])", [[KONTEN.tom.sub, KONTEN.eva.sub]]);
  await q("insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values ($1, 'schreiben.plan', 'banc lot-d') on conflict (muster) do nothing", [KEY]);
  await q(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('lotd', '^state:lotdprobe$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'LOT-D-Bank')`);
  await q(`insert into public.kv_feld_merge_regeln (domaene, teil, gewoehnlich, sensibel, stempel, atome, rest)
           values ('lotd', '', '{anforderungen,bemerkung}', '{titel,pnr,kunde,status}', '{updatedAt}', '[["titel","pnr","kunde"]]', 'sensibel')`);
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do nothing", [KEY]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("① ohne Zusage, oder Schalter AUS : der Wächter wie heute", () => {
  it("Standard der Spalte : false ; die zweite Geste am selben Eintrag wird vom Wächter abgelehnt, nichts geschrieben", async () => {
    expect((await q("select waechter_neutral w from public.kv_feld_merge_regeln where domaene = 'lotd'"))[0].w).toBe(false);
    const v = await neuAnfang();
    expect((await tuer("tom", [A("p1", P, { ...P, anforderungen: "zwei Sipos" }, v), W(Z, v)])).ok).toBe(true);
    const vorher = await stand();
    const r = await tuer("eva", [A("p1", P, { ...P, bemerkung: "Zufahrt Nord" }, v), W(Z, v)]);
    expect(r).toMatchObject({ ok: false, grund: "konflikt", teil: "*waechter", id: Z, waechter: true });
    expect(await stand()).toEqual(vorher);
  });
  it("Schalter AUS, Zusage gegeben : Antwort und Stand Zeichen für Zeichen wie kv_zeilen_setzen", async () => {
    await zusage(true);
    try {
      const v = await neuAnfang(false);
      expect(JSON.parse(await tuerText("kv_zeilen_setzen_felder", "tom", [A("p1", P, { ...P, anforderungen: "zwei Sipos" }, v), W(Z, v)])).ok).toBe(true);
      const aend = [A("p1", P, { ...P, bemerkung: "Zufahrt Nord" }, v), W(Z, v)];
      const lauf = async (fn) => { await db.exec("begin"); try { const r = await tuerText(fn, "eva", aend); return JSON.stringify({ r, s: await stand(), w: await wv(Z) }); } finally { await db.exec("rollback"); } };
      const alt = await lauf("kv_zeilen_setzen"), neu = await lauf("kv_zeilen_setzen_felder");
      expect(neu).toBe(alt);
      expect(JSON.parse(JSON.parse(alt).r)).toEqual({ ok: false, grund: "konflikt", teil: "", id: "p1" });   // AUS : der Konflikt der Zeile, wie heute
    } finally { await zusage(false); }
  });
});

describe("② mit Zusage : derselbe Eintrag, verschiedene gewöhnliche Felder → beide bleiben", () => {
  beforeAll(() => zusage(true));
  afterAll(() => zusage(false));
  it("Tom : Anforderungen ; Eva (gleiche Basis) : Bemerkung → beide gespeichert, der Bereich wird nicht neu gebucht", async () => {
    const v = await neuAnfang();
    await tuer("tom", [A("p1", P, { ...P, anforderungen: "zwei Sipos", updatedAt: "t1" }, v), W(Z, v)]);
    const wTom = await wv(Z);
    const r = await tuer("eva", [A("p1", P, { ...P, bemerkung: "Zufahrt Nord", updatedAt: "t2" }, v), W(Z, v)]);
    expect(r.ok).toBe(true); expect(r.waechter_neutral).toBe(true); expect(r.fusion.map((f) => f.id)).toEqual(["p1"]);
    expect((await liste())[0]).toEqual({ ...P, anforderungen: "zwei Sipos", bemerkung: "Zufahrt Nord", updatedAt: "t2" });
    expect(await wv(Z)).toBe(wTom);
  });
  it("dasselbe gewöhnliche Feld : die letzte Schreibung gilt, mit Hinweis — auch hier ohne Wächter-Ablehnung", async () => {
    const v = await neuAnfang();
    await tuer("tom", [A("p1", P, { ...P, bemerkung: "von Tom" }, v), W(Z, v)]);
    const r = await tuer("eva", [A("p1", P, { ...P, bemerkung: "von Eva" }, v), W(Z, v)]);
    expect(r.ok).toBe(true); expect(r.fusion[0].hinweise).toEqual(["bemerkung"]);
    expect((await liste())[0].bemerkung).toBe("von Eva");
  });
});

describe("③ der Schutz gegen Dubletten bleibt", () => {
  beforeAll(() => zusage(true));
  afterAll(() => zusage(false));
  const ablehnung = async (evasGeste, vorbereiten) => {
    const v = await neuAnfang();
    await tuer("tom", [A("p1", P, { ...P, anforderungen: "zwei Sipos" }, v), W(Z, v)]);
    if (vorbereiten) await vorbereiten(v);
    const vorher = await stand();
    const r = await tuer("eva", evasGeste(v));
    expect(await stand()).toEqual(vorher);
    return r;
  };
  it("ich ändere ein Regel-Feld (Titel) : zusammenführbar, aber NICHT neutral → der Wächter lehnt ab", async () => {
    const r = await ablehnung((v) => [A("p1", P, { ...P, titel: "Andere", pnr: "2" }, v), W(Z, v), W("p:andere|2|kunde", v)]);
    expect(r).toMatchObject({ ok: false, teil: "*waechter", waechter: true });
  });
  it("ich ändere den Status (sensibel, nicht gewöhnlich) an einem anderen Feld als Tom → der Wächter lehnt ab", async () => {
    const r = await ablehnung((v) => [A("p1", P, { ...P, status: "abgeschlossen" }, v), W(Z, v)]);
    expect(r).toMatchObject({ ok: false, teil: "*waechter", waechter: true });
  });
  it("meine Geste legt AUCH einen Eintrag an (mögliche Dublette) → der Wächter lehnt ab", async () => {
    const r = await ablehnung((v) => [A("p1", P, { ...P, bemerkung: "b" }, v), A("p9", null, { id: "p9", titel: "Probe", pnr: "1", kunde: "Kunde" }, v), W(Z, v)]);
    expect(r).toMatchObject({ ok: false, teil: "*waechter", waechter: true });
    expect((await liste()).some((e) => e.id === "p9")).toBe(false);
  });
  it("meine Geste entfernt einen Eintrag, oder kündigt Entfernungen an → der Wächter lehnt ab", async () => {
    const p2 = { id: "p2", titel: "Andere", pnr: "2", kunde: "Kunde", status: "offen", anforderungen: "" };
    const r = await ablehnung((v) => [A("p1", P, { ...P, bemerkung: "b" }, v), A("p2", p2, null, v), W(Z, v)]);
    expect(r).toMatchObject({ ok: false, teil: "*waechter" });
    const v = await neuAnfang();
    await tuer("tom", [A("p1", P, { ...P, anforderungen: "x" }, v), W(Z, v)]);
    expect(await tuer("eva", [A("p1", P, { ...P, bemerkung: "b" }, v), W(Z, v)], KEY, { ids: ["p2"] })).toMatchObject({ ok: false, teil: "*waechter" });
  });
  it("eine ANDERE Person hat im Bereich eine Zeile angelegt, mein Eintrag ist unberührt (keine Zusammenführung) → der Wächter wie heute", async () => {
    const v = await neuAnfang();
    await tuer("tom", [A("p7", null, { id: "p7", titel: "Probe", pnr: "1", kunde: "Kunde" }, v), W(Z, v)]);
    const aend = [A("p1", P, { ...P, bemerkung: "b" }, v), W(Z, v)];
    const lauf = async (fn) => { await db.exec("begin"); try { return await tuerText(fn, "eva", aend); } finally { await db.exec("rollback"); } };
    const alt = await lauf("kv_zeilen_setzen"), neu = await lauf("kv_zeilen_setzen_felder");
    expect(neu).toBe(alt);
    expect(JSON.parse(neu)).toMatchObject({ ok: false, teil: "*waechter" });
  });
  it("ohne Wächter-Zeile in der Geste : keine Marke waechter_neutral, die Zusammenführung wie in 104000", async () => {
    const v = await neuAnfang();
    await tuer("tom", [A("p1", P, { ...P, anforderungen: "x" }, v)]);
    const r = await tuer("eva", [A("p1", P, { ...P, bemerkung: "b" }, v)]);
    expect(r.ok).toBe(true); expect("waechter_neutral" in r).toBe(false);
  });
  it("die Prüfzeile *blob bleibt in der Geste (eine Schreibung an der Tür vorbei wird weiter erkannt)", async () => {
    const v = await neuAnfang();
    await tuer("tom", [A("p1", P, { ...P, anforderungen: "x" }, v), W(Z, v)]);
    const r = await tuer("eva", [A("p1", P, { ...P, bemerkung: "b" }, null), W(Z, null), { teil: "*blob", id: "", pruefen: true }]);
    expect(r).toMatchObject({ ok: false, grund: "konflikt", teil: "*blob", fremd: true });   // ohne basis_v : sicher abgelehnt, wie heute
  });
});

describe("④ die echten Domänen", () => {
  it("die Regeln der Migration : projekte und planungsfaelle tragen die Zusage, koordination nicht ; kein Regel-Feld ist gewöhnlich", async () => {
    const r = await q("select domaene, teil, waechter_neutral w, gewoehnlich g, stempel s from public.kv_feld_merge_regeln where domaene <> 'lotd' order by 1, 2");
    expect(Object.fromEntries(r.map((x) => [x.domaene + "/" + x.teil, x.w]))).toEqual({ "koordination/entscheidungen": false, "koordination/todos": false, "koordination/ziele": false, "planungsfaelle/": true, "projekte/": true });
    const frei = (d) => { const x = r.find((y) => y.domaene === d); return [...x.g, ...x.s]; };
    for (const f of ["titel", "pnr", "kunde", "angelegt"]) expect(frei("projekte")).not.toContain(f);
    for (const f of ["quelle", "status", "tag", "name", "schichtKey"]) expect(frei("planungsfaelle")).not.toContain(f);
  });
  it("wiederholbar ; eine von Hand zurückgenommene Zusage kommt nicht wieder", async () => {
    await q("update public.kv_feld_merge_regeln set waechter_neutral = false, notiz = 'von Hand zurückgenommen' where domaene = 'planungsfaelle'");
    await spielen(db, MIG);
    expect((await q("select waechter_neutral w from public.kv_feld_merge_regeln where domaene = 'planungsfaelle'"))[0].w).toBe(false);
    expect((await q("select waechter_neutral w from public.kv_feld_merge_regeln where domaene = 'projekte'"))[0].w).toBe(true);
    await q("update public.kv_feld_merge_regeln set waechter_neutral = true where domaene = 'planungsfaelle'");
  });
  for (const [dom, key, e0, bereich, f1, f2, regel] of [
    ["projekte", "state:projekte", { id: "pj1", titel: "Umbau Probe", pnr: "P-9", kunde: "Probe AG", anforderungen: "", sollPersonal: "", angelegt: "2026-11-01T08:00:00.000Z" }, "p:umbau probe|p-9|probe ag", { anforderungen: "Sakra ab 6 Uhr" }, { sollPersonal: "2 Sipos" }, { titel: "Umbau Probe 2" }],
    ["planungsfaelle", "state:planungsfaelle", { id: "f1", tag: "09.11-15.11.26", name: "Anna Arndt", schichtKey: "0_1", day: 1, beschreibung: "", status: "offen", quelle: "abwesenheit" }, "pf:09.11-15.11.26|anna arndt|0_1", { beschreibung: "Ersatz gesucht" }, { notiz: "ruft zurück" }, { status: "entschieden" }],
  ]) {
    it(`${dom} : zwei Personen am selben Eintrag, zwei Beschreibungs-Felder → beide bleiben ; ein Regel-Feld → Wächter wie heute`, async () => {
      await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify([e0])]);
      await schalter({ ["schreib_zeile." + dom]: "ein", ["feld_merge." + dom]: "ein" });
      await q("update public.profiles set drole = $2 where id = any($1::uuid[])", [[KONTEN.tom.sub, KONTEN.eva.sub], dom === "projekte" ? "projektmanager" : "einsatzleiter"]);   // projekte.write : administrator, geschaeftsfuehrung, projektmanager
      const v = (await stand(key)).version;
      const r1 = await tuer("tom", [A(e0.id, e0, { ...e0, ...f1 }, v), W(bereich, v)], key);
      expect(r1.ok, JSON.stringify(r1)).toBe(true);
      const r2 = await tuer("eva", [A(e0.id, e0, { ...e0, ...f2 }, v), W(bereich, v)], key);
      expect(r2.ok, JSON.stringify(r2)).toBe(true); expect(r2.waechter_neutral).toBe(true);
      expect((await liste(key))[0]).toEqual({ ...e0, ...f1, ...f2 });
      const vorher = await stand(key);
      const r3 = await tuer("tom", [A(e0.id, e0, { ...e0, ...regel }, v), W(bereich, v)], key);   // Tom, alte Basis : ein Regel-Feld
      expect(r3).toMatchObject({ ok: false, teil: "*waechter", waechter: true });
      expect(await stand(key)).toEqual(vorher);
    });
  }
});
