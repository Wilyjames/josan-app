// ============================================================
//  Z1 (24.12.2026) · 20261224013700 : « Dokument läuft ab », une cloche par personne et par jour, avec la liste ; ce qui est dit ne repart plus (PGlite, monde de banc).
//   Le passage de minuit, l'envoi de l'app (ancienne et neuve), le papier médical, le papier seul, le retrait, les droits, le retour exact.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224013700_dok_ablauf_eine_glocke_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); const r = await fn(); await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); throw e; } };
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
const buero = KONTEN.find((k) => k.drole === "verwaltung") || KONTEN.find((k) => k.drole === "chefin"), ma = KONTEN.find((k) => k.role === "mitarbeiter");
const HEUTE = "(now() at time zone 'Europe/Berlin')::date", u = (p, i) => `${p}0000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
const TYP = { frei: u(7, 1), med: u(7, 2), fremd: u(7, 3) }, KV = { frei: "t-frei", med: "t-med", fremd: "t-fremd" };
const WER = ["Anna Probe", "Bert Muster", "Cora Beispiel", "Dirk Erfunden"];
let docs = [], tag7, w = 0;   // event_log ist unlöschbar : jede Welt hat eigene Papiere
/** n papiers : [personne, type, jours] */
const welt = (liste) => frei(async () => {
  await db.exec("delete from public.notifications; delete from public.erinnerungen; delete from public.ma_dokumente; delete from public.waechter_gemerkt_1223 where aufgabe = 'ablauf-je-person'");
  await db.exec("do $$ begin if to_regclass('public.dok_ablauf_gesagt_1224') is not null then delete from public.dok_ablauf_gesagt_1224; end if; end $$");
  docs = []; w++;
  for (const [i, [wer, t, in_]] of liste.entries()) {
    const d = (await q(`select (${HEUTE} + $1::int)::text d`, [in_]))[0].d; docs.push({ id: `d${i}`, uuid: u(8, w * 1000 + i), ma: `z1-ma${wer}`, typ: t, d, in_ });
    await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, created_at, daten) values ($1, $2, $3, $4, $5, '2026-01-02', $6)", [u(8, w * 1000 + i), u(9, wer), TYP[t], d, `d${i}`, { ablaufAm: d }]);
  }
  await q("insert into public.app_state (key, value) values ('state:verwaltung', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({
    dokumentTypen: [{ id: "t-frei", name: "Staplerschein", kategorie: "fahrerlaubnis", warnungTage: [30, 7] }, { id: "t-med", name: "Impfbuch", kategorie: "medizinisch", warnungTage: [30, 7] }],
    maDokumente: docs.map((x) => ({ id: x.id, mitarbeiterId: x.ma, typId: KV[x.typ], ablaufAm: x.d })) })]);
});
const VIER = [[0, "frei", 7], [0, "frei", 7], [0, "frei", 7], [1, "frei", 7], [1, "frei", 7], [2, "frei", 7], [3, "med", 7], [3, "fremd", 7]];
const pruefen = () => q("select public.dokumente_ablauf_pruefen() r").then((x) => x[0].r.alerts);
const glocken = (wo = "true") => q(`select empfaenger_id e, an, typ, quelle_id qid, titel, text, daten, created_at c, gelesen_am g, push_ergebnis p, zurueckgezogen_am z from public.notifications where ${wo} order by quelle_id, empfaenger_id`);
const offen = () => glocken("zurueckgezogen_am is null");
const empf = async () => [...new Set((await q("select public.glocke_empfaenger('dispo:verwaltung')::text e")).map((x) => x.e))].sort();
const app = (x, stufe = String(x.in_)) => ({ an: "dispo:verwaltung", typ: "dokument_ablauf", prioritaet: "wichtig", id: `dok-ablauf:${x.id}:${x.d}:${stufe}`, titel: "Dokument läuft ab", text: `Wer · Was — bis ${x.d}`, ziel: { view: "dokumente" } });
const senden = (k, l) => als(k, async () => (await q("select public.glocke_senden($1::jsonb) r", [JSON.stringify(l)]))[0].r);
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await q("update public.app_config set value = value || '{\"concept:signale_v2_1216\":\"an\",\"glocke:keine_auferstehung_1064\":\"an\"}' where key = 'read_from'");
  await frei(async () => {
    for (const [i, n] of WER.entries()) await q("insert into public.mitarbeiter (id, name, source_key) values ($1, $2, $3)", [u(9, i), n, `z1-ma${i}`]);
    for (const [k, n, kat] of [["frei", "Staplerschein", "sonstiges"], ["med", "Impfbuch", "medizinisch"], ["fremd", "Unbekanntes", "sonstiges"]])
      await q("insert into public.dokument_typen (id, name, kategorie, warnung_tage, source_key) values ($1, $2, $3::public.dokument_kategorie, '{30,7}', $4)", [TYP[k], n, kat, KV[k]]);
  });
  await db.exec(lies("supabase/rollback/20261226011100_unbeantwortet_drei_einsatzleitung_1226_inverse.sql"));   // 20261226011100 vient après 015100 : défaite d'abord
  await db.exec(lies("supabase/rollback/20261224015100_dok_eskalation_eine_glocke_1224_inverse.sql"));   // le lot suivant a son propre essai
  tag7 = (await q(`select to_char(${HEUTE} + 7, 'DD.MM.YYYY') d, 'dok-ablauf-liste:' || ${HEUTE} l`))[0];
}, 300000);
afterAll(async () => { await db?.close(); });

describe("« Dokument läuft ab » : eine Glocke, mit der Liste", () => {
  it("① Mitternacht : eine je Person des Büros statt einer je Papier ; niemand Medizinisches genannt ; ein zweiter Lauf schweigt", async () => {
    await db.exec(INV); await welt(VIER); expect(await pruefen()).toBe(8); const E = await empf(); expect(E.length).toBeGreaterThan(0);
    const alt = await offen(); expect(alt.filter((x) => x.qid?.startsWith("dok-ablauf:")).length).toBe(8 * new Set(alt.map((x) => x.e)).size);
    await db.exec(MIG); await welt(VIER); expect(await pruefen()).toBe(8);
    const neu = await glocken(); expect(neu.map((x) => x.e).sort()).toEqual([...new Set(alt.map((x) => x.e))].sort());
    for (const g of neu) {
      expect(g).toMatchObject({ an: "dispo:verwaltung", typ: "dokument_ablauf_liste", qid: tag7.l, titel: "8 Dokumente laufen ab", p: "nur_glocke", z: null });
      expect(g.text).toBe(`Ablauf am ${tag7.d} · 3 Personen: Anna Probe (3), Bert Muster (2), Cora Beispiel (1) · dazu 2 weitere, Namen in der Verwaltung`);
      expect(g.daten).toMatchObject({ anzahl: 8, personen: 3 });
    }
    expect((await q("select count(*)::int n from public.erinnerungen where typ = 'dokument_ablauf'"))[0].n).toBe(8);
    expect(await pruefen()).toBe(0); expect(await glocken()).toEqual(neu);
  }, 300000);
  it("② die App sendet nach : Gesagtes bleibt still, Neues kommt in dieselbe Liste, ein drittes Mal ändert nichts", async () => {
    await welt([...VIER, [2, "frei", -1], [1, "frei", -3]]); await pruefen(); const vor = await offen();
    const l = docs.map((x) => app(x, x.in_ < 0 ? "abgelaufen" : undefined));
    expect(await senden(buero, l.slice(0, 8))).toMatchObject({ geschrieben: 0, empfaenger: 0, unveraendert: 8 }); expect(await offen()).toEqual(vor);
    await db.exec("update public.notifications set gelesen_am = now()");
    await senden(buero, l); const nach = await offen(); expect(nach).toHaveLength(vor.length);
    for (const g of nach) { expect(g.titel).toBe("10 Dokumente laufen ab oder sind abgelaufen"); expect(g.text).toContain("Anna Probe (3), Bert Muster (3), Cora Beispiel (2)"); expect(g.text).toContain("Ablauf vom "); expect(g.g).toBeNull(); }
    await senden(buero, l); expect(await offen()).toEqual(nach);
    // ein Papier, das der Server nicht kennt, und jede andere Glocke gehen durch wie gestern
    const r = await senden(buero, [{ ...app(docs[0]), id: "dok-ablauf:gibtsnicht:2026-12-31:7" }, { an: "dispo:verwaltung", typ: "z1_probe", id: "z1:1", titel: "Probe", text: "x" }]); expect(r.geschrieben).toBe(2);
  }, 300000);
  it("③ ein einziges Papier : die Glocke von gestern, vom Server wie von der App", async () => {
    await welt([[0, "frei", 7]]); await pruefen(); let o = (await offen()).filter((x) => x.qid === `dok-ablauf:d0:${docs[0].d}:7`); expect(o.length).toBeGreaterThan(0); expect(o[0]).toMatchObject({ typ: "dokument_ablauf", titel: "Dokument läuft ab", text: "Staplerschein läuft in 7 Tagen ab." });
    await db.exec("select set_config('josan.intern', 'on', false); update public.notifications set zurueckgezogen_am = now(); select set_config('josan.intern', '', false)");
    await senden(buero, [app(docs[0])]); expect(await offen()).toEqual([]);                       // zurückgezogen und schon gesagt : sie kommt nicht wieder (207 am Tag)
    await welt([[0, "frei", 7]]); expect((await senden(buero, [app(docs[0])])).geschrieben).toBe(1); o = await offen(); expect(o[0]).toMatchObject({ typ: "dokument_ablauf", text: `Wer · Was — bis ${docs[0].d}` });
    await db.exec(INV); await welt([[0, "frei", 7]]); await senden(buero, [app(docs[0])]); const alt = await offen(); await db.exec(MIG); expect(o.map(({ c, ...x }) => x)).toEqual(alt.map(({ c, ...x }) => x));
  }, 300000);
  it("④ was schon da war, zählt als gesagt ; die Glocke des Mitarbeiters geht nur einmal", async () => {
    await db.exec(INV); await db.exec("drop table public.dok_ablauf_gesagt_1224"); await welt(VIER); await pruefen();
    await db.exec("select set_config('josan.intern', 'on', false); update public.notifications set zurueckgezogen_am = now(); select set_config('josan.intern', '', false)");
    await db.exec(MIG); const vor = await glocken(); await senden(buero, docs.map((x) => app(x))); expect(await glocken()).toEqual(vor); expect(vor.length).toBeGreaterThan(7);
    await frei(() => q("update public.profiles set mitarbeiter_id = 'z1-ma0' where id = $1", [ma.id]));
    const an = (x) => ({ an: "ma:z1-ma0", typ: "dokument_ablauf", prioritaet: "wichtig", id: `dok-ablauf-ma:${x.id}:${x.d}:7`, titel: "Dein Dokument läuft ab", text: "t", ziel: { tab: "profil" } });
    expect((await senden(buero, [an(docs[0]), an(docs[1])])).geschrieben).toBe(2); expect(await senden(buero, [{ ...an(docs[0]), text: "anders" }, an(docs[1])])).toMatchObject({ geschrieben: 0, unveraendert: 2 });
    const lesen = (k, d, m) => als(k, async () => (await q("select public.dok_ablauf_gesagt_lesen_1224($1, $2) r", [d, m]))[0].r);
    expect(await lesen(buero, ["d0", "d3"], ["z1-ma0", "z1-ma1"])).toEqual({ gesagt: [`dok-ablauf-ma:d0:${docs[0].d}:7`, `dok-ablauf:d0:${docs[0].d}:7`, `dok-ablauf:d3:${docs[3].d}:7`], ohneKonto: ["z1-ma1"] });
    await expect(lesen(ma, ["d0"], [])).rejects.toMatchObject({ code: "42501" });
    for (const f of ["dok_ablauf_buendeln_1224('[]')", "dok_ablauf_liste_setzen_1224('{}')", "dok_ablauf_sagen_1224('[]')", "dok_ablauf_liste_text_1224('x')", "dok_ablauf_listen_geregelt_1224()"]) await expect(als(buero, () => q(`select public.${f}`))).rejects.toMatchObject({ code: "42501" });
    await expect(als(buero, () => q("select * from public.dok_ablauf_gesagt_1224"))).rejects.toMatchObject({ code: "42501" });
  }, 300000);
  it("⑤ die Liste geht, wenn alles geregelt ist, nicht vorher", async () => {
    await welt([[0, "frei", 7], [1, "frei", 7]]); await pruefen(); const nacht = () => q("select public.dok_glocken_geregelt_1224() n").then((x) => x[0].n), n0 = (await offen()).length;
    expect(await nacht()).toBe(0); expect(await offen()).toHaveLength(n0);
    await frei(() => db.exec("update public.ma_dokumente set deleted_at = now() where source_key = 'd0'")); expect(await nacht()).toBe(0);
    await frei(() => q(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, created_at) values ($1, $2, $3, ${HEUTE} + 400, 'neu', '2026-02-01')`, [u(8, 999999), u(9, 1), TYP.frei]));
    expect(await nacht()).toBe(n0); expect(await offen()).toEqual([]); await senden(buero, docs.map((x) => app(x))); expect(await offen()).toEqual([]);
  }, 300000);
  it("⑥ sehr viele Personen : der Text bleibt kurz ; jedes Bürokonto liest die Liste", async () => {
    await frei(async () => { for (let i = 10; i < 150; i++) await q("insert into public.mitarbeiter (id, name, source_key) values ($1, $2, $3) on conflict do nothing", [u(9, i), `Person Nummer ${i}`, `z1-ma${i}`]); });
    await welt(Array.from({ length: 140 }, (_, i) => [i + 10, "frei", 7])); await pruefen(); const g = (await offen())[0]; expect(g.titel).toBe("140 Dokumente laufen ab"); expect(g.text.length).toBeLessThan(1800); expect(g.text).toMatch(/^Ablauf am .* · 140 Personen: .* und \d+ weitere$/);
    for (const k of KONTEN.filter((x) => x.role === "disposition").slice(0, 4)) { const m = await als(k, () => q("select quelle_id, text from public.glocke_meldungen(array['dokument_ablauf_liste'])")); expect(m.every((x) => !/Staplerschein|Impfbuch/.test(x.text))).toBe(true); if (k.id === buero.id) expect(m).toHaveLength(1); }
  }, 300000);
  it("⑦ noch einmal gesetzt ; zurück ; ein fremder Text bleibt", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand();
    const a = new Map(JSON.parse(vor).map((x) => [x.f, x.d])), anders = JSON.parse(nach).filter((x) => a.get(x.f) !== x.d).map((x) => x.f);
    expect(anders.filter((f) => a.has(f))).toEqual(["dok_glocken_geregelt_1224(uuid,timestamp with time zone)", "dokumente_ablauf_pruefen()", "glocke_senden(jsonb)"]); expect(anders.filter((f) => !a.has(f))).toHaveLength(6);
    await db.exec(INV); expect(await stand()).toBe(vor); await db.exec(MIG); expect(await stand()).toBe(nach);
  }, 300000);
});
