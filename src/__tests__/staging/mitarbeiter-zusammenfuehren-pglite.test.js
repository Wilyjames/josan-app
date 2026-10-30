// ============================================================
//  K3-DUPLIKATE-WERKZEUG · 30.10.2026 — DAS ZUSAMMENFÜHR-SKRIPT
//  scripts/staging/mitarbeiter-zusammenfuehren.mjs AUF PGlite (alle Migrationen).
//
//  ① Vorschau schreibt nie : Fingerabdruck aller FK-Tabellen + sicherungen
//     vorher = nachher, und die Vorschau zählt richtig.
//  ② Umhängen aller Domänen : Zuweisungen, Bestätigungen (Schicht/Woche),
//     Lohn/Stunden (Sätze, Ist-Zeiten, Stunden-Aggregat), Abwesenheiten
//     (Urlaub) und eine NUR für die Bank angelegte Tabelle mit FK — sie
//     steht in keiner Liste, also findet das Skript sie über den Katalog.
//     Eine Kollision (Urlaub am selben Tag) bleibt am Duplikat, gemeldet.
//  ③ Sicherung vorhanden : eine Zeile in public.sicherungen, die die
//     umgehängten Zeilen VOR der Änderung trägt.
//  ④ Idempotenz : ein zweiter Lauf ändert nichts und legt keine Sicherung an.
//  ⑤ Zweites Login nur gemeldet : Profil und auth-Verknüpfung am Duplikat
//     bleiben, das Skript meldet sie.
//  ⑥ CLI : Prod-Ref ohne --prod → Exit 2 ; keine/fremde Ref → Exit 2 ;
//     kein Token → Exit 1 ; alles vor jedem Netzaufruf.
//  ⑦ Unklares Paar (beide aktiv) → Exit 3, nichts geschrieben.
//  ⑧ Ausgabe : keine ids, keine Namen.
//  ⑨ (Befund 1 K4-PRÜFER-Y) verbuchte Zuweisungen, ohne und mit Ziel-agg am
//     selben Tag : agg_ma_stunden wird NICHT direkt umgehängt, die Trigger
//     buchen um ; die Summe beider Fichen bleibt gleich, alles steht am Ziel ;
//     ein zweiter Lauf ist ein No-Op.
//  ⑩ (Befund 2) ma_konten bleibt mit den Bewegungen am Duplikat, gemeldet.
//  ⑪ (Befund 7) Kopien ohne FK werden gezählt, nicht angeglichen.
//  ⑫ Vorbedingungen für --ja (Auflagen K4-PRÜFER-Y, H1 K3-PRÜFER-B) :
//     ohne RÜCKFALL-Entscheid, mit zu großer Sicherung, ohne frische
//     Gesamtsicherung oder mit beiden Entscheiden → Exit 3, nichts geschrieben ;
//     --duplikat-ablegen setzt deleted_at am Duplikat (⑨), die Fiche davor
//     steht in der Sicherung.
//  ⑬ Stunden-Wache : verändert ein Trigger die agg-Summe beider Fichen,
//     rollt die ganze Transaktion zurück (Exit 1, Fingerabdruck gleich).
//  ⑥ Prod nur mit --prod UND Paare-Datei (--paar → Exit 2).
//  ⑭ Rückweg aus der Sicherung von ⑨ : Zuweisungen zurück aufs Duplikat,
//     Stunden folgen über die Trigger auf den Stand vorher, das Ablegen ist
//     aufgehoben ; ein zweiter Rückweg ändert nichts ; Vorschau schreibt nie.
//  ⑮ (Befund 1 K3-PRÜFER-B) Login am Duplikat : --duplikat-ablegen wird
//     verweigert (Exit 3) ; die Login-Wache in der Transaktion rollt einen
//     Schreib-Block, der das Login trennen würde, ganz zurück (ZM004) ; mit
//     --rueckfall-hinnehmen bleibt das Profil ; der Rückweg verknüpft ein
//     getrenntes Login aus der Sicherung wieder.
//  ⑫ auch (Befund 2) : eine Demo- oder leere Sicherung zählt nicht als
//     Gesamtsicherung.
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { zusammenfuehren, rueckweg, schreibBlock, auslassGrund, KATALOG, paareLesen, zugangPruefen, PRODUKTION, STAGING } from "../../../scripts/staging/mitarbeiter-zusammenfuehren.mjs";

const SKRIPT = "scripts/staging/mitarbeiter-zusammenfuehren.mjs";
let db;
const u = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const AKTIV = u(1), DUP = u(2), AKTIV2 = u(3), BEIDE_AKTIV = u(4), LOGIN = u(90);
const ZIEL3 = u(11), DUP3 = u(12), ZIEL4 = u(21), DUP4 = u(22), ZIEL5 = u(31), DUP5 = u(32), ZIEL6 = u(41), DUP6 = u(42), LOGIN6 = u(91), LOGIN7 = u(92);
const NAMEN = ["Erfundene Person Eins", "Erfundene Person Zwei", "Erfundene Person Drei", "Erfundene Person Vier", "Erfundene Person Fünf", "Erfundene Person Sechs",
  "Erfundene Person Sieben", "Erfundene Person Acht", "Erfundene Person Neun", "Erfundene Person Zehn",
  "Erfundene Person Elf", "Erfundene Person Zwölf"];

const lesen = async (q) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(q)).rows; } finally { await db.exec("rollback"); }
};
const schreiben = async (q) => { await db.exec(q); };
const zeilen = [];
const log = (s) => zeilen.push(String(s));
let lauf9 = null;
const lauf = (opts) => zusammenfuehren({ lesen, schreiben, log, fehler: (...a) => log(a.join(" ")), ...opts });
const n = async (q, p = []) => (await db.query(q, p)).rows[0].n;

async function fkTabellen() {
  return (await db.query(`select distinct c.conrelid::regclass::text t from pg_constraint c where c.contype = 'f' and c.confrelid = 'public.mitarbeiter'::regclass`)).rows.map((r) => r.t);
}
async function fingerabdruck() {
  const out = {};
  for (const t of [...await fkTabellen(), "public.sicherungen", "public.mitarbeiter"].sort()) {
    const r = (await db.query(`select count(*)::int as n, coalesce(md5(string_agg(x::text, '|' order by x::text)), '-') as h from ${t} x`)).rows[0];
    out[t] = `${r.n}:${r.h}`;
  }
  return out;
}
const amDup = async (t, col = "mitarbeiter_id") => n(`select count(*)::int n from ${t} where ${col} = $1`, [DUP]);
const amAktiv = async (t, col = "mitarbeiter_id") => n(`select count(*)::int n from ${t} where ${col} = $1`, [AKTIV]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec("reset role");
  await db.query(`insert into public.mitarbeiter (id, name, aktiv) values ($1, $2, true), ($3, $4, false), ($5, $6, true), ($7, $8, true), ($9, $10, true), ($11, $12, false),
    ($13, $14, true), ($15, $16, false), ($17, $18, true), ($19, $20, false), ($21, $22, true), ($23, $24, false)`,
    [AKTIV, NAMEN[0], DUP, NAMEN[1], AKTIV2, NAMEN[2], BEIDE_AKTIV, NAMEN[3], ZIEL3, NAMEN[4], DUP3, NAMEN[5],
      ZIEL4, NAMEN[6], DUP4, NAMEN[7], ZIEL5, NAMEN[8], DUP5, NAMEN[9], ZIEL6, NAMEN[10], DUP6, NAMEN[11]]);
  // Eine frische Gesamtsicherung (nicht vom Werkzeug) : Vorbedingung für --ja.
  await db.query(`insert into public.sicherungen (art, quelle, inhalt) values ('manuell', 'bank-gesamt', '{"state:erfunden": 1}'::jsonb)`);
  // ⑮ ein Duplikat mit eigenem Login.
  await db.query(`insert into auth.users (id, email) values ($1, 'erfunden6@example.invalid')`, [LOGIN6]);
  await db.query(`insert into public.profiles (id, email, mitarbeiter_uuid) values ($1, 'erfunden6@example.invalid', $2)
    on conflict (id) do update set mitarbeiter_uuid = excluded.mitarbeiter_uuid`, [LOGIN6, DUP6]);
  // … und ein Login am Ziel (der Rückweg darf es nicht anfassen).
  await db.query(`insert into auth.users (id, email) values ($1, 'erfunden7@example.invalid')`, [LOGIN7]);
  await db.query(`insert into public.profiles (id, email, mitarbeiter_uuid) values ($1, 'erfunden7@example.invalid', $2)
    on conflict (id) do update set mitarbeiter_uuid = excluded.mitarbeiter_uuid`, [LOGIN7, ZIEL6]);
  // Zweites Login-Konto am Duplikat.
  await db.query(`insert into auth.users (id, email) values ($1, 'erfunden@example.invalid')`, [LOGIN]);
  await db.query(`insert into public.profiles (id, email, mitarbeiter_uuid) values ($1, 'erfunden@example.invalid', $2)
    on conflict (id) do update set mitarbeiter_uuid = excluded.mitarbeiter_uuid`, [LOGIN, DUP]);
  // Planung : Woche, Baustelle, Schicht, Zuweisung.
  const w = (await db.query(`insert into public.plan_wochen (tag) values ('02.11-08.11.26') returning id`)).rows[0].id;
  const b = (await db.query(`insert into public.baustellen (name) values ('Erfundene Baustelle') returning id`)).rows[0].id;
  const s = (await db.query(`insert into public.schichten (baustelle_id, datum, woche_id) values ($1, '2026-11-02', $2) returning id`, [b, w])).rows[0].id;
  await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)`, [s, DUP]);
  // Bestätigungen.
  await db.query(`insert into public.schicht_bestaetigungen (woche_tag, namens_schluessel, schicht_key, mitarbeiter_id, schicht_id) values ('02.11-08.11.26', 'erfunden', 'k0', $1, $2)`, [DUP, s]);
  await db.query(`insert into public.wochen_bestaetigungen (woche_tag, namens_schluessel, mitarbeiter_id) values ('02.11-08.11.26', 'erfunden', $1)`, [DUP]);
  // Lohn / Stunden.
  await db.query(`insert into public.lohn_stundensaetze (mitarbeiter_ref, art, satz, mitarbeiter_id) values ('erfunden', 'grundlohn', 15, $1)`, [DUP]);
  await db.query(`insert into public.ist_zeiten (woche_tag, block_idx, tag_idx, pos_idx, mitarbeiter_id) values ('02.11-08.11.26', 0, 0, 0, $1)`, [DUP]);
  await db.query(`insert into public.agg_ma_stunden (mitarbeiter_id, tag) values ($1, '2026-11-02')`, [DUP]);
  // Abwesenheiten : zwei Tage am Duplikat, einer davon kollidiert mit der aktiven Fiche.
  await db.query(`insert into public.urlaub_buchungen (mitarbeiter_id, tag) values ($1, '2026-12-01'), ($1, '2026-12-02'), ($2, '2026-12-02')`, [DUP, AKTIV]);
  // Eine Tabelle, die in keiner Liste steht : nur der Katalog kennt sie.
  await db.exec(`create table public.bank_nur_katalog (id serial primary key, wer uuid references public.mitarbeiter (id))`);
  await db.query(`insert into public.bank_nur_katalog (wer) values ($1), ($1)`, [DUP]);
  // Konto am Duplikat (Befund 2).
  await db.query(`insert into public.ma_konten (mitarbeiter_id) values ($1)`, [DUP]);
  // Kopien ohne FK (Befund 7) : ein Lohnsatz trägt die id als Text, app_state nennt sie.
  await db.query(`insert into public.lohn_stundensaetze (mitarbeiter_ref, art, satz) values ($1, 'grundlohn', 16)`, [DUP]);
  await db.query(`insert into public.app_state (key, value) values ('bank:kopie', $1)`, [JSON.stringify({ pers: [DUP] })]);
  // ⑨ verbuchte Zuweisungen : DUP3 an zwei Tagen (450 min), ZIEL3 am zweiten Tag selbst.
  const verbucht = async (wer, datum) => {
    const sid = (await db.query(`insert into public.schichten (baustelle_id, datum, woche_id, von, bis, status) values ($1, $2, $3, '07:00', '15:00', 'geplant') returning id, version`, [b, datum, w])).rows[0];
    await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, status, bestaetigte_version) values ($1, $2, 'bestaetigt', $3)`, [sid.id, wer, sid.version]);
  };
  await verbucht(DUP3, "2026-11-03");
  await verbucht(DUP3, "2026-11-04");
  await verbucht(ZIEL3, "2026-11-04");
  // ⑫ ein Paar mit einer Zeile ; ⑬ ein Paar an einer Tabelle, deren Trigger die Stunden verfälscht.
  await db.query(`insert into public.bank_nur_katalog (wer) values ($1)`, [DUP4]);
  await db.query(`insert into public.bank_nur_katalog (wer) values ($1)`, [DUP6]);
  await db.exec(`create table public.bank_stoerer (id serial primary key, wer uuid references public.mitarbeiter (id))`);
  await db.query(`insert into public.bank_stoerer (wer) values ($1)`, [DUP5]);
  await db.exec(`create function public.bank_stoerer_fn() returns trigger language plpgsql as $f$ begin
      perform public.agg_ma_stunden_delta(new.wer, date '2026-11-20', 60, 1); return new; end $f$;
    create trigger bank_stoerer_trg before update on public.bank_stoerer for each row execute function public.bank_stoerer_fn();`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("K3-DUPLIKATE · scripts/staging/mitarbeiter-zusammenfuehren.mjs", () => {
  it("① Vorschau schreibt nie, und zählt", async () => {
    const vorher = await fingerabdruck();
    const r = await lauf({ paare: [[DUP, AKTIV]], ja: false });
    expect(await fingerabdruck()).toEqual(vorher);
    expect(r.exit).toBe(0);
    expect(r.geschrieben).toBe(false);
    expect(r.paare[0].zeilen).toBe(9);
    expect(r.paare[0].spalten["public.agg_ma_stunden.mitarbeiter_id"]).toBeUndefined();
    expect(r.paare[0].ausgelassen).toEqual({ "public.agg_ma_stunden.mitarbeiter_id": 1, "public.ma_konten.mitarbeiter_id": 1, "public.profiles.mitarbeiter_uuid": 1 });
    // ⑪ Kopien ohne FK : gezählt.
    expect(r.paare[0].kopien["public.lohn_stundensaetze.mitarbeiter_ref"]).toBe(1);
    expect(r.paare[0].kopien["public.app_state (value)"]).toBe(1);
    expect(zeilen.join("\n")).toMatch(/KOPIE ohne FK public\.lohn_stundensaetze\.mitarbeiter_ref : 1/);
    expect(r.paare[0].spalten["public.bank_nur_katalog.wer"]).toBe(2);
    expect(r.paare[0].spalten["public.profiles.mitarbeiter_uuid"]).toBeUndefined();
    // Auflagen in der Vorschau : Stunden, Rückfall, Größe der Sicherung, Alter der Gesamtsicherung.
    expect(r.paare[0].rueckfall).toEqual({ namensgleich: false });
    expect(r.paare[0].stunden.duplikat).toEqual({ min: 0, anz: 0 });
    const t = zeilen.join("\n");
    expect(t).toMatch(/STUNDEN agg_ma_stunden vorher/);
    expect(t).toMatch(/RÜCKFALL : das Duplikat ist nicht abgelegt/);
    expect(t).toMatch(/SICHERUNG des Skripts geschätzt : \d+\.\d\d MB/);
    expect(r.vorbed.mb).toBeGreaterThan(0);
    expect(r.vorbed.sicherungH).toBeLessThan(1);
  });

  it("② ③ mit --ja : alle Domänen umgehängt, Kollision bleibt, Sicherung vorher", async () => {
    const sVorher = await n(`select count(*)::int n from public.sicherungen`);
    const r = await lauf({ paare: [[DUP, AKTIV]], ja: true, rueckfallHinnehmen: true });
    expect(r.exit).toBe(0);
    expect(r.geschrieben).toBe(true);
    for (const t of ["public.zuweisungen", "public.schicht_bestaetigungen", "public.wochen_bestaetigungen", "public.lohn_stundensaetze", "public.ist_zeiten"]) {
      expect([t, await amDup(t)]).toEqual([t, 0]);
      expect([t, await amAktiv(t)]).toEqual([t, 1]);
    }
    expect(await amDup("public.bank_nur_katalog", "wer")).toBe(0);
    expect(await amAktiv("public.bank_nur_katalog", "wer")).toBe(2);
    // Urlaub : 12-01 umgehängt, 12-02 kollidiert und bleibt am Duplikat (nichts gelöscht).
    expect(await amDup("public.urlaub_buchungen")).toBe(1);
    expect(await amAktiv("public.urlaub_buchungen")).toBe(2);
    expect(r.ergebnis.umgehaengt).toBe(8);
    // Ausgelassen : das Aggregat (offene Zuweisung, nichts verbucht) und das Konto bleiben.
    expect(await amDup("public.agg_ma_stunden")).toBe(1);
    expect(await amDup("public.ma_konten")).toBe(1);
    // Kopien ohne FK : nicht angeglichen.
    expect(await n(`select count(*)::int n from public.lohn_stundensaetze where mitarbeiter_ref = $1`, [DUP])).toBe(1);
    expect(r.ergebnis.konflikte).toBe(1);
    // Sicherung : genau eine neue Zeile, sie trägt die Zeilen VOR der Änderung.
    expect(await n(`select count(*)::int n from public.sicherungen`)).toBe(sVorher + 1);
    const s = (await db.query(`select art::text, quelle, inhalt from public.sicherungen where quelle = 'mitarbeiter-zusammenfuehren'`)).rows;
    expect(s).toHaveLength(1);
    expect(s[0].art).toBe("manuell");
    const vorAenderung = s[0].inhalt.zeilen["public.zuweisungen.mitarbeiter_id"];
    expect(vorAenderung).toHaveLength(1);
    expect(vorAenderung[0].mitarbeiter_id).toBe(DUP);
    // Befund 3 : die Sicherung trägt beide Fichen und auch die ausgelassenen Zeilen beider Fichen.
    expect(s[0].inhalt.fichen.map((f) => f.id).sort()).toEqual([AKTIV, DUP]);
    expect(s[0].inhalt.zeilen["public.urlaub_buchungen.mitarbeiter_id"]).toHaveLength(3);
    expect(s[0].inhalt.zeilen["public.agg_ma_stunden.mitarbeiter_id"]).toHaveLength(1);
    // Beide Fichen bestehen weiter, unverändert (Rückfall hingenommen : nichts abgelegt).
    expect(await n(`select count(*)::int n from public.mitarbeiter where id in ($1, $2) and deleted_at is null`, [DUP, AKTIV])).toBe(2);
    expect(r.ergebnis.abgelegt).toBe(0);
  });

  it("④ Idempotenz : ein zweiter Lauf ändert nichts", async () => {
    const vorher = await fingerabdruck();
    const r = await lauf({ paare: [[DUP, AKTIV]], ja: true, rueckfallHinnehmen: true });
    expect(r.exit).toBe(0);
    expect(r.geschrieben).toBe(false);
    expect(await fingerabdruck()).toEqual(vorher);
  });

  it("⑤ zweites Login nur gemeldet, Profil unberührt", async () => {
    const r = await lauf({ paare: [[AKTIV, DUP]], ja: false });
    expect(r.paare[0].login).toEqual({ duplikat: 1, duplikat_auth: 1, aktiv: 0, aktiv_auth: 0 });
    expect(await n(`select count(*)::int n from public.profiles where id = $1 and mitarbeiter_uuid = $2`, [LOGIN, DUP])).toBe(1);
    expect(zeilen.join("\n")).toMatch(/LOGIN/);
  });

  it("⑦ unklares Paar (beide aktiv) → Exit 3, nichts geschrieben", async () => {
    await db.query(`insert into public.urlaub_buchungen (mitarbeiter_id, tag) values ($1, '2026-12-24')`, [BEIDE_AKTIV]);
    const vorher = await fingerabdruck();
    const r = await lauf({ paare: [[AKTIV2, BEIDE_AKTIV], [DUP, AKTIV]], ja: true });
    expect(r.exit).toBe(3);
    // Ein Duplikat in zwei Paaren (zwei mögliche Ziele) : ebenfalls unklar.
    expect((await lauf({ paare: [[DUP, AKTIV], [DUP, AKTIV2]], ja: true })).exit).toBe(3);
    expect(await fingerabdruck()).toEqual(vorher);
  });

  it("⑨ verbuchte Zuweisungen : Stunden-Summe gleich, alles am Ziel, zweiter Lauf No-Op", async () => {
    const agg = async (wer) => (await db.query(`select coalesce(sum(netto_min), 0)::int as min, coalesce(sum(bestaetigt), 0)::int as anz from public.agg_ma_stunden where mitarbeiter_id = $1`, [wer])).rows[0];
    const vorDup = await agg(DUP3), vorZiel = await agg(ZIEL3);
    expect(vorDup.min).toBeGreaterThan(0);
    expect(vorZiel.min).toBeGreaterThan(0);
    const r = await lauf({ paare: [[DUP3, ZIEL3]], ja: true, ablegen: true });
    lauf9 = { schluessel: r.schluessel, vorDup, vorZiel };
    expect(r.exit).toBe(0);
    expect(r.geschrieben).toBe(true);
    // Stunden-Wache im Ergebnis : vorher = nachher.
    expect(r.ergebnis.agg_nach).toEqual(r.ergebnis.agg_vor);
    // --duplikat-ablegen : deleted_at am Duplikat, das Ziel unberührt ; die Fiche davor steht in der Sicherung.
    expect(r.ergebnis.abgelegt).toBe(1);
    expect(await n(`select count(*)::int n from public.mitarbeiter where id = $1 and deleted_at is not null`, [DUP3])).toBe(1);
    expect(await n(`select count(*)::int n from public.mitarbeiter where id = $1 and deleted_at is null`, [ZIEL3])).toBe(1);
    const fichen = (await db.query(`select inhalt->'fichen' as f from public.sicherungen where quelle = 'mitarbeiter-zusammenfuehren' order by erstellt_am desc, created_at desc limit 1`)).rows[0].f;
    expect(fichen.find((f) => f.id === DUP3).deleted_at).toBeNull();
    const nachDup = await agg(DUP3), nachZiel = await agg(ZIEL3);
    expect(nachDup).toEqual({ min: 0, anz: 0 });
    expect(nachZiel).toEqual({ min: vorDup.min + vorZiel.min, anz: vorDup.anz + vorZiel.anz });
    // Je Tag : der Tag ohne Ziel-agg und der Tag mit Ziel-agg.
    const tag = async (wer, t) => (await db.query(`select coalesce(sum(netto_min), 0)::int as m from public.agg_ma_stunden where mitarbeiter_id = $1 and tag = $2`, [wer, t])).rows[0].m;
    expect(await tag(ZIEL3, "2026-11-03")).toBe(vorDup.min / 2);
    expect(await tag(ZIEL3, "2026-11-04")).toBe(vorDup.min);
    expect(await n(`select count(*)::int n from public.zuweisungen where mitarbeiter_id = $1`, [DUP3])).toBe(0);
    const vorher = await fingerabdruck();
    const r2 = await lauf({ paare: [[DUP3, ZIEL3]], ja: true, ablegen: true });
    expect(r2.exit).toBe(0);
    expect(r2.geschrieben).toBe(false);
    expect(r2.paare[0].rueckfall).toBeNull();
    expect(await fingerabdruck()).toEqual(vorher);
  });

  it("⑫ Vorbedingungen für --ja : Rückfall-Entscheid, Größe, Gesamtsicherung → Exit 3, nichts geschrieben", async () => {
    const vorher = await fingerabdruck();
    const p = [[DUP4, ZIEL4]];
    expect((await lauf({ paare: p, ja: true })).exit).toBe(3);
    expect((await lauf({ paare: p, ja: true, ablegen: true, rueckfallHinnehmen: true })).exit).toBe(3);
    expect((await lauf({ paare: p, ja: true, rueckfallHinnehmen: true, maxMb: 0.000001 })).exit).toBe(3);
    expect((await lauf({ paare: p, ja: true, rueckfallHinnehmen: true, sicherungMaxH: 0 })).exit).toBe(3);
    expect(await fingerabdruck()).toEqual(vorher);
    expect(zeilen.join("\n")).toMatch(/VORBEDINGUNG : RÜCKFALL-Entscheid fehlt/);
    // Befund 2 : ist die echte Sicherung alt, zählen eine frische Demo- und eine frische leere Sicherung nicht.
    await db.query(`update public.sicherungen set erstellt_am = now() - interval '48 hours' where quelle = 'bank-gesamt'`);
    await db.query(`insert into public.sicherungen (art, quelle, welt, inhalt) values ('manuell', 'bank-demo', 'demo', '{"state:x": 1}'::jsonb), ('manuell', 'bank-leer', 'real', '{}'::jsonb)`);
    const alt = await lauf({ paare: p, ja: true, rueckfallHinnehmen: true });
    expect(alt.exit).toBe(3);
    expect(alt.vorbed.sicherungH).toBeGreaterThan(47);
    // Der Tabellen-Weg der App (inhalt {} + sicherung_tabellen) zählt als echte Sicherung.
    const app = (await db.query(`insert into public.sicherungen (art, quelle, inhalt) values ('manuell', 'bank-app', '{}'::jsonb) returning id`)).rows[0].id;
    await db.query(`insert into public.sicherung_tabellen (sicherung_id, tabelle, anzahl, zeilen) values ($1, (select tabelle from public.tabellen_klassen limit 1), 0, '[]'::jsonb)`, [app]);
    const mitApp = await lauf({ paare: p, ja: false });
    expect(mitApp.vorbed.sicherungH).toBeLessThan(1);
    expect(zeilen.join("\n")).toMatch(/quelle bank-app/);
    await db.query(`delete from public.sicherungen where id = $1`, [app]);
    await db.query(`update public.sicherungen set erstellt_am = now() where quelle = 'bank-gesamt'`);
    await db.query(`delete from public.sicherungen where quelle in ('bank-demo', 'bank-leer')`);
    expect(zeilen.join("\n")).toMatch(/art manuell, quelle bank-gesamt/);
    // Die externe Gesamtsicherung ersetzt die Altersprüfung — und dann wird geschrieben.
    const r = await lauf({ paare: p, ja: true, rueckfallHinnehmen: true, sicherungMaxH: 0, gesamtsicherungExtern: true });
    expect(r.exit).toBe(0);
    expect(r.geschrieben).toBe(true);
    expect(await n(`select count(*)::int n from public.bank_nur_katalog where wer = $1`, [ZIEL4])).toBe(1);
  });

  it("⑬ Stunden-Wache : verfälscht ein Trigger die agg-Summe, rollt alles zurück (Exit 1)", async () => {
    const vorher = await fingerabdruck();
    const r = await lauf({ paare: [[DUP5, ZIEL5]], ja: true, rueckfallHinnehmen: true });
    expect(r.exit).toBe(1);
    expect(r.geschrieben).toBe(false);
    expect(await fingerabdruck()).toEqual(vorher);
    expect(zeilen.join("\n")).toMatch(/sqlstate ZM002/);
  });

  it("⑭ Rückweg aus der Sicherung : alles zurück, Stunden wie vorher, zweiter Rückweg No-Op", async () => {
    const agg = async (wer) => (await db.query(`select coalesce(sum(netto_min), 0)::int as min, coalesce(sum(bestaetigt), 0)::int as anz from public.agg_ma_stunden where mitarbeiter_id = $1`, [wer])).rows[0];
    const rw = (opts) => rueckweg({ lesen, schreiben, log, fehler: (...a) => log(a.join(" ")), schluessel: lauf9.schluessel, ...opts });
    const vorher = await fingerabdruck();
    expect((await rw({ ja: false })).exit).toBe(0);
    expect(await fingerabdruck()).toEqual(vorher);
    const r = await rw({ ja: true });
    expect(r.exit).toBe(0);
    expect(r.zurueck).toBe(2);
    expect(r.fichen).toBe(1);
    expect(await n(`select count(*)::int n from public.zuweisungen where mitarbeiter_id = $1`, [DUP3])).toBe(2);
    expect(await n(`select count(*)::int n from public.mitarbeiter where id = $1 and deleted_at is null`, [DUP3])).toBe(1);
    expect(await agg(DUP3)).toEqual(lauf9.vorDup);
    expect(await agg(ZIEL3)).toEqual(lauf9.vorZiel);
    expect(await n(`select count(*)::int n from public.sicherungen where source_key = $1 and verwendet_am is not null`, [lauf9.schluessel])).toBe(1);
    const nach = await fingerabdruck();
    const r2 = await rw({ ja: true });
    expect(r2.zurueck).toBe(0);
    expect(r2.fichen).toBe(0);
    const nach2 = await fingerabdruck();
    delete nach["public.sicherungen"]; delete nach2["public.sicherungen"];   // nur das Rückweg-Protokoll wächst
    expect(nach2).toEqual(nach);
    expect((await rw({ schluessel: "kein schluessel!" })).exit).toBe(3);
  });

  it("⑮ Login am Duplikat : ablegen verweigert, Login-Wache, hinnehmen lässt das Profil, Rückweg verknüpft wieder", async () => {
    const profil = async () => (await db.query(`select mitarbeiter_uuid::text as m from public.profiles where id = $1`, [LOGIN6])).rows[0].m;
    const vorher = await fingerabdruck();
    // (a) --duplikat-ablegen verweigert.
    const r = await lauf({ paare: [[DUP6, ZIEL6]], ja: true, ablegen: true });
    expect(r.exit).toBe(3);
    expect(zeilen.join("\n")).toMatch(/--duplikat-ablegen verweigert — das Duplikat hat ein Login/);
    expect(zeilen.join("\n")).toMatch(/ABLEGEN NICHT MÖGLICH/);
    expect(await fingerabdruck()).toEqual(vorher);
    // Die Login-Wache, unabhängig von (a) : ein Schreib-Block mit Ablegen rollt ganz zurück.
    const kat = await lesen(KATALOG);
    const eins = kat.filter((k) => Number(k.breite) === 1);
    let code = null;
    try { await schreiben(schreibBlock([[DUP6, ZIEL6]], eins.filter((k) => !auslassGrund(k)), eins, "bank-wache-" + "x".repeat(8), { ablegen: true })); }
    catch (e) { code = e.code; }
    expect(code).toBe("ZM004");
    expect(await fingerabdruck()).toEqual(vorher);
    expect(await profil()).toBe(DUP6);
    // --rueckfall-hinnehmen : umgehängt, das Profil bleibt am Duplikat.
    const h = await lauf({ paare: [[DUP6, ZIEL6]], ja: true, rueckfallHinnehmen: true });
    expect(h.exit).toBe(0);
    expect(h.geschrieben).toBe(true);
    expect(await profil()).toBe(DUP6);
    // Rückweg : ein (von außen) getrenntes Login des Duplikats wird aus der Sicherung wieder verknüpft —
    // ein Login des Ziels, das nach dem Lauf getrennt wurde, bleibt getrennt.
    await db.query(`update public.profiles set mitarbeiter_uuid = null where id in ($1, $2)`, [LOGIN6, LOGIN7]);
    const rw = await rueckweg({ lesen, schreiben, log, fehler: (...a) => log(a.join(" ")), schluessel: h.schluessel, ja: true });
    expect(rw.exit).toBe(0);
    expect(rw.login).toBe(1);
    expect(rw.zurueck).toBe(1);
    expect(await profil()).toBe(DUP6);
    expect(await n(`select count(*)::int n from public.profiles where id = $1 and mitarbeiter_uuid is null`, [LOGIN7])).toBe(1);
    expect(await n(`select count(*)::int n from public.bank_nur_katalog where wer = $1`, [DUP6])).toBe(1);
  });

  it("⑧ Ausgabe ohne ids und Namen", () => {
    const t = zeilen.join("\n");
    for (const x of [AKTIV, DUP, AKTIV2, BEIDE_AKTIV, LOGIN, ZIEL3, DUP3, ZIEL4, DUP4, ZIEL5, DUP5, ZIEL6, DUP6, LOGIN6, LOGIN7, ...NAMEN, "erfunden@", "erfunden6@", "erfunden7@"]) expect(t).not.toContain(x);
  });

  it("Paare : Datei/Argument, nur uuids, kein Paar mit sich selbst", () => {
    expect(paareLesen(`${DUP} ${AKTIV}\n# Kommentar\n\n${u(5)},${u(6)}\n`)).toEqual([[DUP, AKTIV], [u(5), u(6)]]);
    expect(paareLesen(JSON.stringify([[DUP, AKTIV]]))).toEqual([[DUP, AKTIV]]);
    expect(() => paareLesen("abc def")).toThrow();
    expect(() => paareLesen(`${DUP} ${DUP}`)).toThrow();
    expect(() => paareLesen(`${DUP} ${AKTIV}\n${AKTIV} ${DUP}`)).toThrow();
  });

  it("⑥ CLI : Prod ohne --prod oder ohne Paare-Datei → 2, fremde Ref → 2, kein Token → 1 — ohne Netz", () => {
    expect(zugangPruefen(["--ref", PRODUKTION], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", PRODUKTION, "--prod", "--paare", "/x"], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBeUndefined();
    // Prod nur mit Paare-Datei (Auflage 5) : --paar oder gar keine Paare → 2.
    expect(zugangPruefen(["--ref", PRODUKTION, "--prod"], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", PRODUKTION, "--prod", "--paar", "a:b"], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", STAGING], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBeUndefined();
    expect(zugangPruefen(["--ref", "abcdefghijklmnopqrst"], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen([], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", STAGING], {}).exit).toBe(1);
    const env = { ...process.env, SUPABASE_ACCESS_TOKEN: "x", SUPABASE_PROJECT_REF: "", NODE_OPTIONS: "--import=data:text/javascript,globalThis.fetch=()=>{process.stderr.write('NETZ');process.exit(9)}" };
    const k = (args, e = env) => spawnSync(process.execPath, [SKRIPT, ...args], { env: e, encoding: "utf8" });
    const p = k(["--ref", PRODUKTION, "--paar", `${DUP}:${AKTIV}`, "--ja"]);
    expect(p.status).toBe(2);
    expect(p.stderr).not.toContain("NETZ");
    expect(k(["--paar", `${DUP}:${AKTIV}`]).status).toBe(2);
    const pp = k(["--ref", PRODUKTION, "--prod", "--paar", `${DUP}:${AKTIV}`, "--ja"]);
    expect(pp.status).toBe(2);
    expect(pp.stderr).not.toContain("NETZ");
    expect(k(["--ref", STAGING, "--paar", `${DUP}:${AKTIV}`], { ...env, SUPABASE_ACCESS_TOKEN: "" }).status).toBe(1);
    expect(k(["--ref", STAGING, "--paar", "kein-paar"]).status).toBe(3);
  });
});
