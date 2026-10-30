// ============================================================
//  QCM D12 (30.10.2026) — DIE RECOPIE IN DIE NEUEN TABELLEN FÜLLT NUR
//  LEERE ZEILEN, UND ES GIBT EINE PROBE.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID D12) : « Recopie vers les
//  nouvelles tables sans écraser ». Antwort, wörtlich : « a) Seulement les
//  lignes vides, avec essai ».
//
//  Diese Bank spielt ALLE Migrationen in eine PGlite-Basis und ruft
//  `backfill_woche_ersetzen` ECHT auf. Nichts ist gestellt: die Funktion,
//  die Rechte und die Fremdschlüssel sind die des Depots.
//   ① der Aufruf mit VIER Argumenten — der der schon deployten Edge-Funktion
//     v12 — landet auf `nur_leere = true`: die Migration allein hält das
//     Überschreiben an;
//   ② eine Zeile, die es nicht gibt, wird eingefügt (`neu`);
//   ③ eine Zeile, die LEER ist, wird gefüllt (`gefuellt`);
//   ④ eine Zeile, die etwas trägt, bleibt Byte für Byte, wie sie war
//     (`uebersprungen`) — das ist der Vorfall vom 29.10. im Staging;
//   ⑤ `p_nur_leere => false` schreibt wieder alles, und das muss der
//     Aufrufer ausdrücklich schreiben;
//   ⑥ « avec essai » : `p_probe => true` schreibt NICHTS — kein Foto, keine
//     Zeile, keine Zuweisung — und zählt dasselbe, was der Lauf danach tut;
//   ⑦ `schichten` und `zuweisungen` zählen, was der KV ANBIETET, damit die
//     Prüfung der Edge-Funktion (`bilan ≠ soll ⇒ Abbruch`) sich durch den
//     Schalter nicht verschiebt;
//   ⑧ was „leer“ heisst, liest die Verweise aus `pg_constraint`: eine Zeile,
//     an der nur eine Zuweisung hängt, ist nicht leer;
//   ⑨ fotografiert wird genau das, was geschrieben wird;
//   ⑩ die Rechte bleiben: weder anon noch authenticated dürfen rufen.
//  Kein Deploy, kein Projekt. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const T = "kw45d12";
const PRAEFIX = `plan:${T}:`;

let db, BST, MA, MA2;
const q = async (sql, p) => (await db.query(sql, p)).rows;

/** Eine Schicht, wie `weekToRows` sie dem Backfill anbietet. */
const soll = (bi, tag, { notiz = null, typ = null, von = null, bis = null, zuweisungen = [] } = {}) => ({
  source_key: `${PRAEFIX}b${bi}:t${tag}`,
  baustelle_id: BST,
  datum: "2026-11-02",
  von, bis, typ,
  status: "geplant",
  kritisch: false,
  notiz,
  zuweisungen,
});

const ruf = (schichten, extra = "") =>
  q(`select public.backfill_woche_ersetzen($1, $2::jsonb${extra}) as b`,
    [T, JSON.stringify(schichten)]).then((r) => r[0].b);

const zeileVon = (key) => q(`select source_key, typ, von, bis, notiz, status, kritisch, version
  from public.schichten where source_key = $1`, [key]).then((r) => r[0] || null);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(readFileSync(SEED, "utf8"));
  BST = (await q(`insert into public.baustellen (source_key, name) values ('bst:d12-gleis', 'D12 Gleis') returning id`))[0].id;
  MA = (await q(`insert into public.mitarbeiter (source_key, name, funktionen) values ('ma-d12', 'Probe Bea', '{SIPO}') returning id`))[0].id;
  MA2 = (await q(`insert into public.mitarbeiter (source_key, name, funktionen) values ('ma-d12-b', 'Probe Cem', '{SAKRA}') returning id`))[0].id;
}, 300000);

beforeEach(async () => {
  await db.exec(`delete from public.backfill_sicherungen;
                 delete from public.schichten where left(source_key, ${PRAEFIX.length}) = '${PRAEFIX}';`);
});

describe("D12 ① der Aufruf der deployten v12 landet auf dem sicheren Weg", () => {
  it("vier Argumente: nur_leere ist true, ohne dass der Aufrufer es schreibt", async () => {
    const b = await ruf([soll(0, 0)], ", false, null");
    expect(b.nur_leere).toBe(true);
    expect(b.probe).toBe(false);
  });
  it("die alte Signatur mit vier Argumenten ist weg — sie wäre sonst zweideutig", async () => {
    const n = await q(`select count(*)::int n from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
      where ns.nspname = 'public' and p.proname = 'backfill_woche_ersetzen'`);
    expect(n[0].n).toBe(1);
  });
});

describe("D12 ② + ③ was leer ist, wird gefüllt", () => {
  it("eine Zeile, die es nicht gibt, wird eingefügt", async () => {
    const b = await ruf([soll(0, 0, { typ: "Gleisbau", notiz: '{"v2kv":{"bi":0,"t":0}}' })]);
    expect(b).toMatchObject({ neu: 1, gefuellt: 0, uebersprungen: 0, schichten: 1 });
    expect(await zeileVon(`${PRAEFIX}b0:t0`)).toMatchObject({ typ: "Gleisbau" });
  });
  it("eine LEERE Zeile wird gefüllt", async () => {
    await q(`insert into public.schichten (source_key, baustelle_id, datum) values ($1, $2, '2026-11-02')`,
      [`${PRAEFIX}b1:t0`, BST]);
    const b = await ruf([soll(1, 0, { typ: "Weichenbau", von: "07:00", bis: "16:00" })]);
    expect(b).toMatchObject({ neu: 0, gefuellt: 1, uebersprungen: 0 });
    expect(await zeileVon(`${PRAEFIX}b1:t0`)).toMatchObject({ typ: "Weichenbau" });
  });
});

describe("D12 ④ was etwas trägt, wird NICHT überschrieben", () => {
  it("eine Zeile mit Notiz bleibt Byte für Byte, wie sie war", async () => {
    const key = `${PRAEFIX}b2:t0`;
    await q(`insert into public.schichten (source_key, baustelle_id, datum, typ, von, bis, notiz)
             values ($1, $2, '2026-11-02', 'Neuer Stand', '06:00', '15:00', $3)`,
      [key, BST, '{"v2kv":{"bi":2,"t":0,"z":{"hinweise":[{"text":"vom Planer heute"}]}}}']);
    const vorher = await zeileVon(key);
    const b = await ruf([soll(2, 0, { typ: "Alter KV-Stand", von: "08:00", bis: "17:00",
      notiz: '{"v2kv":{"bi":2,"t":0}}' })]);
    expect(b).toMatchObject({ neu: 0, gefuellt: 0, uebersprungen: 1 });
    expect(await zeileVon(key)).toEqual(vorher);
  });
  it("der Vorfall vom 29.10.: mehrere Zeilen mit Inhalt, keine wird angefasst", async () => {
    for (const bi of [3, 4, 5]) {
      await q(`insert into public.schichten (source_key, baustelle_id, datum, typ) values ($1, $2, '2026-11-02', $3)`,
        [`${PRAEFIX}b${bi}:t0`, BST, `Stand ${bi}`]);
    }
    const b = await ruf([soll(3, 0, { typ: "alt" }), soll(4, 0, { typ: "alt" }), soll(5, 0, { typ: "alt" })]);
    expect(b).toMatchObject({ uebersprungen: 3, gefuellt: 0, neu: 0, schichten: 3 });
    for (const bi of [3, 4, 5])
      expect((await zeileVon(`${PRAEFIX}b${bi}:t0`)).typ).toBe(`Stand ${bi}`);
  });
  it("die Zuweisungen einer übersprungenen Zeile bleiben auch stehen", async () => {
    const key = `${PRAEFIX}b6:t0`;
    const id = (await q(`insert into public.schichten (source_key, baustelle_id, datum, typ)
                         values ($1, $2, '2026-11-02', 'Stand') returning id`, [key, BST]))[0].id;
    await q(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SIPO')`, [id, MA]);
    const b = await ruf([soll(6, 0, { zuweisungen: [] })]);
    expect(b.uebersprungen).toBe(1);
    expect((await q(`select count(*)::int n from public.zuweisungen where schicht_id = $1`, [id]))[0].n).toBe(1);
  });
});

describe("D12 ⑤ wer trotzdem nachziehen will, schreibt es ausdrücklich", () => {
  it("p_nur_leere => false schreibt wieder alles", async () => {
    const key = `${PRAEFIX}b7:t0`;
    await q(`insert into public.schichten (source_key, baustelle_id, datum, typ) values ($1, $2, '2026-11-02', 'Neuer Stand')`,
      [key, BST]);
    const b = await ruf([soll(7, 0, { typ: "KV gewinnt" })], ", false, null, false");
    expect(b).toMatchObject({ nur_leere: false, uebersprungen: 0 });
    expect((await zeileVon(key)).typ).toBe("KV gewinnt");
  });
});

describe("D12 ⑥ « avec essai »: die Probe schreibt nichts", () => {
  it("p_probe => true lässt die Tabelle und das Fotoalbum unberührt", async () => {
    const key = `${PRAEFIX}b8:t0`;
    await q(`insert into public.schichten (source_key, baustelle_id, datum, typ) values ($1, $2, '2026-11-02', 'Stand')`,
      [key, BST]);
    const vorher = await zeileVon(key);
    const b = await ruf([soll(8, 0, { typ: "alt" }), soll(9, 0, { typ: "neu" })], ", false, null, true, true");
    expect(b).toMatchObject({ probe: true, schichten: 2, neu: 1, uebersprungen: 1, gesichert: 0, entfernt: 0 });
    expect(await zeileVon(key)).toEqual(vorher);
    expect(await zeileVon(`${PRAEFIX}b9:t0`)).toBe(null);
    expect((await q(`select count(*)::int n from public.backfill_sicherungen`))[0].n).toBe(0);
  });
  it("die Probe zählt dasselbe, was der Lauf danach tut", async () => {
    const key = `${PRAEFIX}b8:t1`;
    await q(`insert into public.schichten (source_key, baustelle_id, datum, typ) values ($1, $2, '2026-11-02', 'Stand')`,
      [key, BST]);
    const koerper = [soll(8, 1, { typ: "alt" }), soll(9, 1, { typ: "neu" })];
    const probe = await ruf(koerper, ", false, null, true, true");
    const lauf = await ruf(koerper, ", false, null, true, false");
    for (const k of ["schichten", "zuweisungen", "neu", "gefuellt", "uebersprungen", "fehlend", "altformat"])
      expect([k, lauf[k]]).toEqual([k, probe[k]]);
  });
  it("die Probe sagt, was ein Löschlauf löschen WÜRDE, und löscht nicht", async () => {
    await q(`insert into public.schichten (source_key, baustelle_id, datum) values ($1, $2, '2026-11-02')`,
      [`${PRAEFIX}b99:t0`, BST]);
    const b = await ruf([soll(0, 0)], ", true, null, true, true");
    expect(b.fehlend).toBe(1);
    expect(b.wuerde_entfernen).toBe(1);
    expect(b.entfernt).toBe(0);
    expect(await zeileVon(`${PRAEFIX}b99:t0`)).not.toBe(null);
  });
});

describe("D12 ⑦ die Bilanz der Edge-Funktion verschiebt sich nicht", () => {
  it("`schichten` und `zuweisungen` zählen, was der KV anbietet", async () => {
    const koerper = [
      { ...soll(0, 1, { zuweisungen: [{ mitarbeiter_id: MA, funktion: "SIPO" }] }) },
      { ...soll(0, 2, { zuweisungen: [{ mitarbeiter_id: MA, funktion: "SIPO" }, { mitarbeiter_id: MA2, funktion: "SAKRA" }] }) },
    ];
    const b = await ruf(koerper);
    // Die Edge-Funktion wirft, wenn bilan.schichten ≠ Körperlänge oder
    // bilan.zuweisungen ≠ Summe der angebotenen Zuweisungen.
    expect(b.schichten).toBe(koerper.length);
    expect(b.zuweisungen).toBe(3);
  });
  it("auch wenn jede Zeile übersprungen wird, stimmt die Bilanz", async () => {
    for (const t of [3, 4]) {
      await q(`insert into public.schichten (source_key, baustelle_id, datum, typ) values ($1, $2, '2026-11-02', 'Stand')`,
        [`${PRAEFIX}b0:t${t}`, BST]);
    }
    const koerper = [soll(0, 3, { zuweisungen: [{ mitarbeiter_id: MA, funktion: "SIPO" }] }), soll(0, 4)];
    const b = await ruf(koerper);
    expect(b).toMatchObject({ schichten: 2, zuweisungen: 1, uebersprungen: 2 });
  });
});

describe("D12 ⑧ was „leer“ heisst, wird aus pg_constraint gelesen", () => {
  it("eine Zeile, an der nur eine Zuweisung hängt, ist NICHT leer", async () => {
    const id = (await q(`insert into public.schichten (source_key, baustelle_id, datum)
                         values ($1, $2, '2026-11-02') returning id`, [`${PRAEFIX}b0:t5`, BST]))[0].id;
    expect((await q(`select public.backfill_schicht_leer($1) as l`, [id]))[0].l).toBe(true);
    await q(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SIPO')`, [id, MA]);
    expect((await q(`select public.backfill_schicht_leer($1) as l`, [id]))[0].l).toBe(false);
  });
  it("eine Zeile, die es nicht gibt, ist die leerste Form", async () => {
    expect((await q(`select public.backfill_schicht_leer('00000000-0000-4000-8000-00000000dead') as l`))[0].l).toBe(true);
    expect((await q(`select public.backfill_schicht_leer(null) as l`))[0].l).toBe(true);
  });
  it("jede eigene Spalte, die etwas trägt, macht die Zeile nicht leer", async () => {
    for (const [spalte, wert] of [["typ", "'Gleisbau'"], ["von", "'07:00'"], ["bis", "'16:00'"],
      ["kritisch", "true"], ["notiz", "'{}'"], ["status", "'abgeschlossen'::public.schicht_status"]]) {
      const id = (await q(`insert into public.schichten (source_key, baustelle_id, datum)
                           values ($1, $2, '2026-11-02') returning id`, [`${PRAEFIX}bz:${spalte}`, BST]))[0].id;
      expect((await q(`select public.backfill_schicht_leer($1) as l`, [id]))[0].l).toBe(true);
      await db.exec(`update public.schichten set ${spalte} = ${wert} where id = '${id}'`);
      expect([spalte, (await q(`select public.backfill_schicht_leer($1) as l`, [id]))[0].l]).toEqual([spalte, false]);
      await db.exec(`delete from public.schichten where id = '${id}'`);
    }
  });
});

describe("D12 ⑨ fotografiert wird genau das, was geschrieben wird", () => {
  it("eine übersprungene Zeile kommt nicht ins Fotoalbum", async () => {
    const leerKey = `${PRAEFIX}b0:t6`, vollKey = `${PRAEFIX}b1:t6`;
    await q(`insert into public.schichten (source_key, baustelle_id, datum) values ($1, $2, '2026-11-02')`, [leerKey, BST]);
    await q(`insert into public.schichten (source_key, baustelle_id, datum, typ) values ($1, $2, '2026-11-02', 'Stand')`, [vollKey, BST]);
    const b = await ruf([soll(0, 6, { typ: "füllt" }), soll(1, 6, { typ: "prallt ab" })]);
    expect(b).toMatchObject({ gefuellt: 1, uebersprungen: 1, ueberschrieben: 1 });
    const fotos = await q(`select zeile->>'source_key' as k from public.backfill_sicherungen where tabelle = 'schichten'`);
    expect(fotos.map((f) => f.k)).toEqual([leerKey]);
  });
});

describe("D12 ⑩ die Rechte bleiben, wie sie waren", () => {
  it("weder anon noch authenticated dürfen die zwei Funktionen rufen", async () => {
    for (const fn of ["backfill_woche_ersetzen(text, jsonb, boolean, uuid, boolean, boolean)",
      "backfill_schicht_leer(uuid)"]) {
      for (const rolle of ["anon", "authenticated", "public"]) {
        const r = await q(`select has_function_privilege($1, $2, 'execute') as darf`, [rolle, "public." + fn]);
        expect([fn, rolle, r[0].darf]).toEqual([fn, rolle, false]);
      }
      const s = await q(`select has_function_privilege('service_role', $1, 'execute') as darf`, ["public." + fn]);
      expect([fn, s[0].darf]).toEqual([fn, true]);
    }
  });
});
