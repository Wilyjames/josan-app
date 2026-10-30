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
import { zusammenfuehren, paareLesen, zugangPruefen, PRODUKTION, STAGING } from "../../../scripts/staging/mitarbeiter-zusammenfuehren.mjs";

const SKRIPT = "scripts/staging/mitarbeiter-zusammenfuehren.mjs";
let db;
const u = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const AKTIV = u(1), DUP = u(2), AKTIV2 = u(3), BEIDE_AKTIV = u(4), LOGIN = u(90);
const NAMEN = ["Erfundene Person Eins", "Erfundene Person Zwei", "Erfundene Person Drei", "Erfundene Person Vier"];

const lesen = async (q) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(q)).rows; } finally { await db.exec("rollback"); }
};
const schreiben = async (q) => { await db.exec(q); };
const zeilen = [];
const log = (s) => zeilen.push(String(s));
const lauf = (opts) => zusammenfuehren({ lesen, schreiben, log, ...opts });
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
  await db.query(`insert into public.mitarbeiter (id, name, aktiv) values ($1, $2, true), ($3, $4, false), ($5, $6, true), ($7, $8, true)`,
    [AKTIV, NAMEN[0], DUP, NAMEN[1], AKTIV2, NAMEN[2], BEIDE_AKTIV, NAMEN[3]]);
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
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("K3-DUPLIKATE · scripts/staging/mitarbeiter-zusammenfuehren.mjs", () => {
  it("① Vorschau schreibt nie, und zählt", async () => {
    const vorher = await fingerabdruck();
    const r = await lauf({ paare: [[DUP, AKTIV]], ja: false });
    expect(await fingerabdruck()).toEqual(vorher);
    expect(r.exit).toBe(0);
    expect(r.geschrieben).toBe(false);
    expect(r.paare[0].zeilen).toBe(10);
    expect(r.paare[0].spalten["public.bank_nur_katalog.wer"]).toBe(2);
    expect(r.paare[0].spalten["public.profiles.mitarbeiter_uuid"]).toBeUndefined();
  });

  it("② ③ mit --ja : alle Domänen umgehängt, Kollision bleibt, Sicherung vorher", async () => {
    const sVorher = await n(`select count(*)::int n from public.sicherungen`);
    const r = await lauf({ paare: [[DUP, AKTIV]], ja: true });
    expect(r.exit).toBe(0);
    expect(r.geschrieben).toBe(true);
    for (const t of ["public.zuweisungen", "public.schicht_bestaetigungen", "public.wochen_bestaetigungen", "public.lohn_stundensaetze", "public.ist_zeiten", "public.agg_ma_stunden"]) {
      expect([t, await amDup(t)]).toEqual([t, 0]);
      expect([t, await amAktiv(t)]).toEqual([t, 1]);
    }
    expect(await amDup("public.bank_nur_katalog", "wer")).toBe(0);
    expect(await amAktiv("public.bank_nur_katalog", "wer")).toBe(2);
    // Urlaub : 12-01 umgehängt, 12-02 kollidiert und bleibt am Duplikat (nichts gelöscht).
    expect(await amDup("public.urlaub_buchungen")).toBe(1);
    expect(await amAktiv("public.urlaub_buchungen")).toBe(2);
    expect(r.ergebnis.umgehaengt).toBe(9);
    expect(r.ergebnis.konflikte).toBe(1);
    // Sicherung : genau eine neue Zeile, sie trägt die Zeilen VOR der Änderung.
    expect(await n(`select count(*)::int n from public.sicherungen`)).toBe(sVorher + 1);
    const s = (await db.query(`select art::text, quelle, inhalt from public.sicherungen where quelle = 'mitarbeiter-zusammenfuehren'`)).rows;
    expect(s).toHaveLength(1);
    expect(s[0].art).toBe("manuell");
    const vorAenderung = s[0].inhalt.zeilen["public.zuweisungen.mitarbeiter_id"];
    expect(vorAenderung).toHaveLength(1);
    expect(vorAenderung[0].mitarbeiter_id).toBe(DUP);
    // Beide Fichen bestehen weiter, unverändert.
    expect(await n(`select count(*)::int n from public.mitarbeiter where id in ($1, $2)`, [DUP, AKTIV])).toBe(2);
  });

  it("④ Idempotenz : ein zweiter Lauf ändert nichts", async () => {
    const vorher = await fingerabdruck();
    const r = await lauf({ paare: [[DUP, AKTIV]], ja: true });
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

  it("⑧ Ausgabe ohne ids und Namen", () => {
    const t = zeilen.join("\n");
    for (const x of [AKTIV, DUP, AKTIV2, BEIDE_AKTIV, LOGIN, ...NAMEN, "erfunden@"]) expect(t).not.toContain(x);
  });

  it("Paare : Datei/Argument, nur uuids, kein Paar mit sich selbst", () => {
    expect(paareLesen(`${DUP} ${AKTIV}\n# Kommentar\n\n${u(5)},${u(6)}\n`)).toEqual([[DUP, AKTIV], [u(5), u(6)]]);
    expect(paareLesen(JSON.stringify([[DUP, AKTIV]]))).toEqual([[DUP, AKTIV]]);
    expect(() => paareLesen("abc def")).toThrow();
    expect(() => paareLesen(`${DUP} ${DUP}`)).toThrow();
    expect(() => paareLesen(`${DUP} ${AKTIV}\n${AKTIV} ${DUP}`)).toThrow();
  });

  it("⑥ CLI : Prod ohne --prod → 2, fremde Ref → 2, kein Token → 1 — ohne Netz", () => {
    expect(zugangPruefen(["--ref", PRODUKTION], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", PRODUKTION, "--prod"], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBeUndefined();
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
    expect(k(["--ref", STAGING, "--paar", `${DUP}:${AKTIV}`], { ...env, SUPABASE_ACCESS_TOKEN: "" }).status).toBe(1);
    expect(k(["--ref", STAGING, "--paar", "kein-paar"]).status).toBe(3);
  });
});
