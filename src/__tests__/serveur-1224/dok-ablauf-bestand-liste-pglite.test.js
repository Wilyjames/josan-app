// ============================================================
//  Z1 (24.12.2026) · 20261224015000 : les cloches « Dokument läuft ab » déjà posées et non lues, réunies en une liste par compte ; une seule fois, rien d'effacé (PGlite, monde de banc).
//   Lues, acquittées, seules et celles des salariés restent ; le retour rouvre ce que personne n'a touché.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224015000_dok_ablauf_bestand_liste_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const frei = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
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
const glocken = (wo = "true") => q(`select empfaenger_id e, an, typ, quelle_id qid, titel, text, daten, created_at c, gelesen_am g, push_ergebnis p, zurueckgezogen_am z from public.notifications where ${wo} order by quelle_id, empfaenger_id`);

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
  await db.exec(INV);
  tag7 = (await q(`select to_char(${HEUTE} + 7, 'DD.MM.YYYY') d, 'dok-ablauf-liste:' || ${HEUTE} l`))[0];
}, 300000);
afterAll(async () => { await db?.close(); });

const E = [1, 2, 3].map((n) => u(5, n));
const einzeln = (e, i, mehr = {}) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, gelesen_am, bestaetigt_am) values ($1, $2, 'dokument_ablauf', 'wichtig', 'Dokument läuft ab', 'Staplerschein läuft in 7 Tagen ab.', $3, $4, $5)", [e, mehr.an || "dispo:verwaltung", `${mehr.an ? "dok-ablauf-ma" : "dok-ablauf"}:${docs[i].id}:${docs[i].d}:7`, mehr.gelesen || null, mehr.ok || null]);
const bild = () => glocken().then((l) => l.map(({ c, ...x }) => x));

describe("die Glocken von gestern : eine Liste je Konto", () => {
  it("① nur Ungelesenes, je Konto sein eigener Text ; ein zweites Mal geschieht nichts ; der Rückweg öffnet sie wieder", async () => {
    await welt(VIER); const jetzt = new Date().toISOString();
    await frei(async () => {
      for (const [n, e] of E.entries()) await q("insert into public.profiles (id, email, rolle, role, drole, aktiv) values ($1, $2, 'verwaltung', 'disposition', 'verwaltung', true) on conflict (id) do nothing", [e, `z1-v${n}@bank.test`]);
      for (let i = 0; i < 8; i++) { await einzeln(E[0], i); await einzeln(E[1], i, i < 5 ? { gelesen: jetzt } : i === 5 ? { ok: jetzt } : {}); }
      await einzeln(E[2], 0); await einzeln(E[2], 1, { an: "ma:z1-ma0" }); await einzeln(E[2], 2, { an: "ma:z1-ma0" });
    });
    const vor = await bild(); await db.exec(MIG); const nach = await glocken(), von = (e) => nach.filter((x) => x.e === e), liste = (e) => von(e).filter((x) => x.typ === "dokument_ablauf_liste");
    expect(liste(E[0])).toHaveLength(1); expect(liste(E[0])[0]).toMatchObject({ titel: "8 Dokumente laufen ab", qid: "dok-ablauf-liste:bestand-1224", p: "nur_glocke", z: null, g: null, text: `Ablauf am ${tag7.d} · 3 Personen: Anna Probe (3), Bert Muster (2), Cora Beispiel (1) · dazu 2 weitere, Namen in der Verwaltung` });
    expect(liste(E[1])[0]).toMatchObject({ titel: "2 Dokumente laufen ab", text: `Ablauf am ${tag7.d} · Namen in der Verwaltung` }); expect(liste(E[2])).toEqual([]);
    expect(von(E[0]).filter((x) => !x.z)).toHaveLength(1); expect(von(E[1]).filter((x) => x.z)).toHaveLength(2); expect(von(E[2]).filter((x) => x.z)).toEqual([]);
    expect(nach.filter((x) => x.typ === "dokument_ablauf")).toHaveLength(vor.length);                          // nichts gelöscht
    expect((await q("select count(*)::int n from public.dok_ablauf_gesagt_1224 where liste = 'dok-ablauf-liste:bestand-1224'"))[0].n).toBe(8);
    await db.exec(MIG); expect(await glocken()).toEqual(nach);
    await q("select public.dok_glocken_geregelt_1224()"); expect((await glocken()).filter((x) => x.typ === "dokument_ablauf_liste" && !x.z)).toHaveLength(2);
    await db.exec(INV); expect(await bild()).toEqual(vor); await db.exec(INV); expect(await bild()).toEqual(vor);
    await db.exec(MIG); await frei(() => db.exec("update public.ma_dokumente set deleted_at = now()")); await q("select public.dok_glocken_geregelt_1224()"); expect((await glocken()).filter((x) => x.typ === "dokument_ablauf_liste" && !x.z)).toEqual([]);
  }, 300000);
  it("② nichts da : nichts geschieht ; von außen zu", async () => {
    await db.exec(INV); await welt([[0, "frei", 7]]); await db.exec(MIG); expect(await glocken()).toEqual([]);
    expect((await q("select has_table_privilege('authenticated', 'public.dok_ablauf_gebuendelt_1224', 'select') f"))[0].f).toBe(false);
  }, 300000);
  it("③ 20261224015300 : wer die Verwaltung nicht im Profil hat, und die Kopien ohne Papier : höchstens eine Liste je Konto ; der Rückweg gibt alles zurück", async () => {
    const M3 = lies("supabase/migrations/20261224015300_dok_ablauf_bestand_rest_1224.sql"), I3 = lies("supabase/rollback/20261224015300_dok_ablauf_bestand_rest_1224_inverse.sql");
    await db.exec(INV); await welt(VIER); const F = u(5, 9), G = u(5, 8), KEY = "dok-ablauf-liste:bestand-1224";
    const kopie = async (e, n, tage, mehr = {}) => { for (let i = 0; i < n; i++) await q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, created_at, gelesen_am) values ($1, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig', 'Dokument läuft ab', $2, gen_random_uuid()::text || ':sv2:verwaltung', timestamptz '2026-12-24 00:00+01', $3)", [e, `Ein Nachweis läuft in ${tage} Tagen ab.`, mehr.gelesen || null]); };
    await frei(async () => {
      await q("update public.ma_dokumente set ablauf_am = '2026-12-31'"); docs = docs.map((x) => ({ ...x, d: "2026-12-31" }));
      for (const [e, r] of [[F, "chefin"], [G, "lohn"]]) await q("insert into public.profiles (id, email, rolle, role, drole, aktiv) values ($1, $2, $3::public.rolle, 'disposition', $4, true) on conflict (id) do nothing", [e, `z1-${r}@bank.test`, "geschaeftsfuehrung", r]);
      for (let i = 0; i < 3; i++) { await einzeln(E[0], i); await einzeln(F, i); }                        // F : kein Verwaltungsprofil, 015000 lässt ihn
      await db.exec("update public.notifications set created_at = timestamptz '2026-12-24 00:00+01'");
      await kopie(E[0], 8, 7); await kopie(E[1], 8, 7); await kopie(G, 2, 30); await kopie(E[2], 1, 7, { gelesen: new Date().toISOString() });
    });
    await db.exec(MIG); const vor = await bild(), listen = async () => (await glocken()).filter((x) => x.typ === "dokument_ablauf_liste" && !x.z), offenE = async (e) => (await glocken()).filter((x) => x.e === e && x.typ === "dokument_ablauf" && !x.z);
    expect((await listen()).map((x) => x.e)).toEqual([E[0]]); expect(await offenE(F)).toHaveLength(3); expect((await listen())[0].titel).toBe("3 Dokumente laufen ab");
    await db.exec(M3); const l = Object.fromEntries((await listen()).map((x) => [x.e, x])); expect(Object.keys(l).sort()).toEqual([E[0], E[1], F].sort());
    expect(l[E[0]]).toMatchObject({ titel: "8 Dokumente laufen ab", an: "dispo:verwaltung", g: null, qid: KEY }); expect(l[E[1]].titel).toBe("8 Dokumente laufen ab"); expect(l[F]).toMatchObject({ titel: "3 Dokumente laufen ab", an: `konto:${F}`, p: "nur_glocke" });
    for (const e of [E[0], E[1], F, G]) expect(await offenE(e)).toEqual([]);                                  // G : 30 Tage nach dem 24. läuft nichts ab, seine Kopien gehen ohne Liste
    expect((await glocken()).filter((x) => x.e === E[2])).toHaveLength(1); expect((await glocken()).length).toBe(vor.length + 2);
    const nach = await glocken(); await db.exec(M3); expect(await glocken()).toEqual(nach); await q("select public.dok_glocken_geregelt_1224()"); expect(await listen()).toHaveLength(3);
    await db.exec(I3); expect(await bild()).toEqual(vor); await db.exec(I3); expect(await bild()).toEqual(vor); await db.exec(M3); expect(await listen()).toHaveLength(3);
  }, 300000);
  it("④ 20261224015500 : die Glocken von früher, die ihr Papier in ref_id tragen ; ohne Dokumentenrecht nur die Zahl ; der Rückweg gibt alles zurück", async () => {
    const M3 = lies("supabase/migrations/20261224015300_dok_ablauf_bestand_rest_1224.sql"), M5 = lies("supabase/migrations/20261224015500_dok_ablauf_bestand_ref_1224.sql"), I5 = lies("supabase/rollback/20261224015500_dok_ablauf_bestand_ref_1224_inverse.sql");
    await db.exec(INV); await welt(VIER); const H = u(5, 7), KEY = "dok-ablauf-liste:bestand-1224";
    const alt = (e, i, mehr = {}) => q("insert into public.notifications (id, empfaenger_id, an, typ, prioritaet, titel, text, ref_tabelle, ref_id, quelle_id, created_at) values (gen_random_uuid(), $1, $2, 'dokument_ablauf', 'wichtig', 'Dokument läuft ab', $3, 'ma_dokumente', $4, gen_random_uuid()::text, timestamptz '2026-12-24 00:00+01')", [e, `konto:${e}`, mehr.text || "Ein Nachweis läuft in 7 Tagen ab.", docs[i].uuid]);
    await frei(async () => {
      await q("update public.ma_dokumente set ablauf_am = '2026-12-31'"); await q("update public.ma_dokumente set ablauf_am = '2027-12-31' where source_key = 'd5'"); docs = docs.map((x) => ({ ...x, d: "2026-12-31" }));
      await q("insert into public.profiles (id, email, rolle, role, drole, aktiv) values ($1, 'z1-el@bank.test', 'einsatzleiter', 'disposition', 'einsatzleiter', true) on conflict (id) do nothing", [H]);
      for (let i = 0; i < 3; i++) await einzeln(E[0], i); await db.exec("update public.notifications set created_at = timestamptz '2026-12-24 00:00+01'");
      for (let i = 0; i < 6; i++) { await alt(H, i); await alt(E[0], i); } await alt(E[1], 0, { text: "Etwas anderes." });
    });
    await db.exec(MIG); await db.exec(M3); const listen = async () => Object.fromEntries((await glocken()).filter((x) => x.typ === "dokument_ablauf_liste" && !x.z).map((x) => [x.e, x])), einzelne = async () => (await glocken()).filter((x) => x.typ === "dokument_ablauf" && !x.z).length, vor = await bild();
    expect(Object.keys(await listen())).toEqual([E[0]]); expect(await einzelne()).toBe(13);
    const recht = (await q("select public.hat_recht_fuer($1, 'ansicht.dokumente') and public.hat_recht_fuer($1, 'dokumente.select') r", [H]))[0].r;
    await db.exec(M5); const l = await listen(); expect(await einzelne()).toBe(0); expect(l[E[0]].titel).toBe("5 Dokumente laufen ab"); expect(l[E[0]].text).toContain("Anna Probe (3), Bert Muster (2)");   // d5 : neues Datum, geregelt
    expect(l[H]).toMatchObject({ titel: "5 Dokumente laufen ab", an: `konto:${H}`, qid: KEY, p: "nur_glocke" }); if (recht) expect(l[H].text).toContain("Anna Probe"); else expect(l[H].text).toBe("Nachweise der Mitarbeiter laufen ab.");
    expect(l[E[1]].titel).toBe("1 Dokument läuft ab");
    const nach = await glocken(); await db.exec(M5); expect(await glocken()).toEqual(nach); await db.exec(I5); expect(await bild()).toEqual(vor); await db.exec(I5); expect(await bild()).toEqual(vor);
    await frei(() => q("delete from public.role_permissions where permission in ('ansicht.dokumente', 'dokumente.select')")); await db.exec(M5); expect((await listen())[H]).toMatchObject({ titel: "5 Dokumente laufen ab", text: "Nachweise der Mitarbeiter laufen ab." });
  }, 300000);
});
