// ============================================================================
//  r3638 · K1-BAU-LNRUECK (01.11.2026, NOTFALL) — « ↩ An den LN-Manager
//  zurück » scheiterte mit 403 42501 auf app_state file:dokp-* (Tür e16 scharf).
//  Migration 20261101568000_r3638_ln_rueckgabe_datei.sql.
// ============================================================================
//  PGlite mit ALLEN Migrationen und den echten Policies, e16 SCHARF (wie Prod
//  seit 22:01Z), MA-Garde scharf (Standard). Rot ohne die Migration :
//    LNRUECK_OHNE=1 npx vitest run src/__tests__/r3638/ln-rueckgabe-datei-pglite.test.js
//  (a) MA-Sakra legt file:dokp-* seiner Rückgabe an → ok
//  (b) fremder MA (an keinem Dokument beteiligt) → weiter verweigert ;
//      Lesen fremder dokp-Dateien, state:dispomsgs, state:notifv2 → weiter zu
//  (c) MA überschreibt eine bestehende fremde Datei → verweigert
//  (d) die lnb-Archivierung (dokument_version_archivieren) läuft durch
//  (e) die alte Rückgabe aus der Warteschlange (Unterschrift + Rückgabe) geht
//      beim nächsten « Jetzt übertragen » durch
//  (f) der volle Kreislauf : Unterschrift → Rückgabe → der LN-Manager sieht sie
//  (g) R74 B1 (#20 6552276534) : was der MA selbst schreibt (Umlauf-Eintrag,
//      ausgabe/rueckmeldung.dateiId), öffnet KEINE fremde Datei zum Lesen
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261101568000_r3638_ln_rueckgabe_datei.sql";
const OHNE = process.env.LNRUECK_OHNE === "1";
const MA = "00000000-0000-4000-8000-00003638a001";      // Anna Muster, m-1 : Sakra von dok-1
const FREMD = "00000000-0000-4000-8000-00003638a002";   // Bert Beispiel, m-2 : an nichts beteiligt
const LNB = "00000000-0000-4000-8000-00003638a003";     // Profil lnb
const MGR = "00000000-0000-4000-8000-00003638a004";     // LN-Manager (master)
const PDF = { name: "LN.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" };
const U1 = { id: "u-1", maId: "m-1", name: "Anna Muster", von: "Anna Muster", zone: "sakra", am: "2026-11-01T01:00:00.000Z" };

const DOKS = [
  { id: "dok-1", wurzel: "dok-1", version: 1, vorlage: "LNW-FWD", zustand: "unterschrieben",
    umlauf: [{ id: "uml-1", maId: "m-1", von: "Anna Muster", am: "2026-11-01T00:50:00.000Z" }],
    unterschriften: [U1] },
  { id: "dok-alt", wurzel: "dok-alt", version: 1, vorlage: "LNW-FWD", zustand: "gesendet",
    umlauf: [{ id: "uml-2", maId: "m-1", von: "Anna Muster", am: "2026-10-31T21:00:00.000Z" }],
    unterschriften: [] },
  { id: "dok-x", wurzel: "dok-x", version: 1, vorlage: "LNW-FWD", zustand: "unterschrieben",
    umlauf: [{ id: "uml-3", maId: "m-9", von: "Zora Zufall" }],
    unterschriften: [{ id: "u-9", maId: "m-9", name: "Zora Zufall" }], ausgabe: { dateiId: "dokp-fremd" } },
  // eine Kette für die Archivierung : a-v1 ist abgelöst, ohne Unterschrift, ohne Ausgang
  { id: "a-v1", wurzel: "a", version: 1, vorlage: "JOS-QM-CL-BAU-001", zustand: "Entwurf" },
  { id: "a-v2", wurzel: "a", vorgaenger: "a-v1", version: 2, vorlage: "JOS-QM-CL-BAU-001", zustand: "Entwurf" },
  { id: "b-v1", wurzel: "b", version: 1, vorlage: "JOS-QM-CL-BAU-001", zustand: "Entwurf" },
  { id: "b-v2", wurzel: "b", vorgaenger: "b-v1", version: 2, vorlage: "JOS-QM-CL-BAU-001", zustand: "Entwurf" },
];

let db, q, als;
const fehler = (r) => (r && r.fehler) || "";

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && f === NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // Prod (Fehlermeldung « permission denied for table dokumente_versionen », Deploy
  // 01:35Z) : authenticated hat auf dem Archiv KEIN Tabellenrecht — wie ausgangsdokumente
  // (manifest-produktion.json : recht ausgangsdokumente authenticated = -).
  await db.exec("revoke all on public.dokumente_versionen, public.dokumente_auslagerung_laeufe from authenticated");
  q = async (sql, p) => (await db.query(sql, p)).rows;
  await q(`insert into auth.users (id, email) values ($1,'anna@ln.test'),($2,'bert@ln.test'),($3,'lnb@ln.test'),($4,'mgr@ln.test')`, [MA, FREMD, LNB, MGR]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1,'anna@ln.test','mitarbeiter','m-1','Anna Muster'),($2,'bert@ln.test','mitarbeiter','m-2','Bert Beispiel')", [MA, FREMD]);
  await q("insert into public.profiles (id, email, role, drole) values ($1,'lnb@ln.test','dispo','lnb'),($2,'mgr@ln.test','dispo','master')", [LNB, MGR]);
  const werte = {
    "app:stammdaten": { mitarbeiter: [{ id: "m-1", name: "Anna Muster", email: "anna@ln.test" }, { id: "m-2", name: "Bert Beispiel", email: "bert@ln.test" }, { id: "m-9", name: "Zora Zufall" }] },
    "state:dokumente": DOKS,
    "file:dokp-fremd": { ...PDF, name: "fremd.pdf" },
    "state:dispomsgs": [{ id: "d1", text: "intern" }],
    "state:notifv2": [{ id: "n1", an: "dispo:lohn", titel: "intern" }],
  };
  for (const [k, v] of Object.entries(werte))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  await q("update public.app_state_c15_schalter set scharf = true where tuer = 'e16'");
  als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e) }; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

/** Der Weg des Clients für eine neue Datei (supabase.js : upsert) — und die Relektüre (sKopf). */
const dateiAblegen = (sub, key, wert = PDF) => als(sub, async () => {
  await q("insert into public.app_state (key, value, updated_at) values ($1, $2, now()) on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at",
    [key, JSON.stringify(wert)]);
  const z = await q("select value from public.app_state where key = $1", [key]);
  return { gelesen: z.length ? JSON.parse(z[0].value).name : null };
});
const liest = (sub, key) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  return z.length ? z[0].value : null;
});
const dokSetzen = (sub, dok) => als(sub, async () => {
  const [{ version }] = await q("select version from public.app_state where key = 'state:dokumente'");
  const [r] = await q("select public.dokument_setzen('state:dokumente', $1, $2) as r", [JSON.stringify(dok), version]);
  return r.r;
});
const dokumente = async () => JSON.parse((await q("select value from public.app_state where key = 'state:dokumente'"))[0].value);

describe("r3638 · LN-Rückgabe · Vorbedingung", () => {
  it("e16 ist scharf und die MA-Garde ist scharf (wie Prod)", async () => {
    expect(await q("select scharf from public.app_state_c15_schalter where tuer = 'e16'")).toEqual([{ scharf: true }]);
    expect((await q("select scharf from public.app_state_ma_schalter"))[0].scharf).toBe(true);
  });
});

describe("(a) der MA-Sakra legt die PDF seiner Rückgabe an", () => {
  it("file:dokp-* neu → ok, und er liest sie zurück (sKopf)", async () => {
    const r = await dateiAblegen(MA, "file:dokp-rueck-a");
    expect(fehler(r)).toBe("");
    expect(r.gelesen).toBe("LN.pdf");
  });
  it("auch mit insert … returning (Weg « Clé neuve »)", async () => {
    const r = await als(MA, () => q("insert into public.app_state (key, value, version) values ('file:dokp-rueck-a2', $1, 1) returning version", [JSON.stringify(PDF)]));
    expect(fehler(r)).toBe("");
    expect(r[0].version).toBe(1);
  });
});

describe("(b) fremder MA / nicht zugewiesen → weiter verweigert", () => {
  it("der an keinem Dokument beteiligte MA legt keine file:dokp-* an (42501)", async () => {
    const r = await dateiAblegen(FREMD, "file:dokp-fremd-b");
    expect(fehler(r)).toMatch(/row-level security/);
    expect(await q("select 1 from public.app_state where key = 'file:dokp-fremd-b'")).toEqual([]);
  });
  it("die PDF eines fremden Dokuments, dispomsgs und notifv2 liest der MA weiter nicht", async () => {
    for (const k of ["file:dokp-fremd", "state:dispomsgs", "state:notifv2"]) expect(await liest(MA, k), k).toBe(null);
    expect(await liest(FREMD, "file:dokp-rueck-a")).toBe(null);
  });
  it("der Dispo-Leser sieht alles wie vorher", async () => {
    for (const k of ["file:dokp-fremd", "state:dispomsgs", "state:notifv2"]) expect(await liest(MGR, k), k).not.toBe(null);
  });
});

describe("(c) eine bestehende fremde Datei überschreibt der MA nicht", () => {
  it("upsert auf file:dokp-fremd → verweigert, die Datei bleibt", async () => {
    const r = await dateiAblegen(MA, "file:dokp-fremd", { ...PDF, name: "ueberschrieben.pdf" });
    expect(fehler(r)).not.toBe("");
    expect(JSON.parse((await q("select value from public.app_state where key = 'file:dokp-fremd'"))[0].value).name).toBe("fremd.pdf");
  });
  it("die Datei eines anderen MA (Autor) überschreibt er ebenso nicht", async () => {
    await q("insert into public.app_state (key, value, version) values ('file:dokp-c2', $1, 1)", [JSON.stringify({ ...PDF, name: "c2.pdf" })]);
    await q("insert into public.app_state_ma_dateiautor (key, profil) values ('file:dokp-c2', $1)", [FREMD]);
    const r = await dateiAblegen(MA, "file:dokp-c2", { ...PDF, name: "weg.pdf" });
    expect(fehler(r)).not.toBe("");
    expect(JSON.parse((await q("select value from public.app_state where key = 'file:dokp-c2'"))[0].value).name).toBe("c2.pdf");
  });
});

describe("(d) die lnb-Archivierung läuft durch", () => {
  it("dokument_version_archivieren als lnb → ok, a-v1 im Archiv", async () => {
    const r = await als(LNB, async () => {
      const [{ version }] = await q("select version from public.app_state where key = 'state:dokumente'");
      return (await q("select public.dokument_version_archivieren('state:dokumente', 'a-v1', $1) as r", [version]))[0].r;
    });
    expect(fehler(r)).toBe("");
    expect(r.ok).toBe(true);
    expect((await q("select id from public.dokumente_versionen where id = 'a-v1'")).length).toBe(1);
    expect((await dokumente()).map((d) => d.id)).not.toContain("a-v1");
  });
  it("ohne dateien.write archiviert niemand — die Wache nennt den Grund (auch ohne MA-Garde)", async () => {
    // Die MA-Garde (trg_15) würde das Schrumpfen der Liste ohnehin ablehnen ; aus,
    // damit hier allein die Wache der Tür gemessen wird (Mutation « Wache weg »).
    await q("update public.app_state_ma_schalter set scharf = false");
    const r = await als(MA, async () => {
      const [{ version }] = await q("select version from public.app_state where key = 'state:dokumente'");
      return (await q("select public.dokument_version_archivieren('state:dokumente', 'b-v1', $1) as r", [version]))[0].r;
    });
    await q("update public.app_state_ma_schalter set scharf = true");
    expect(fehler(r)).toMatch(/dateien\.write/);
    expect((await dokumente()).map((d) => d.id)).toContain("b-v1");
    expect((await q("select id from public.dokumente_versionen where id = 'b-v1'")).length).toBe(0);
  });
});

describe("(e) die alte Rückgabe aus der Warteschlange geht beim nächsten Übertragen durch", () => {
  it("Unterschrift (dokument_setzen) → PDF (file:dokp-*) → Rückmeldung, in dieser Reihenfolge wie unterwegs-sync", async () => {
    const alt = (await dokumente()).find((d) => d.id === "dok-alt");
    const u = { id: "u-alt", maId: "m-1", name: "Anna Muster", von: "Anna Muster", zone: "sakra", am: "2026-10-31T23:10:00.000Z", ereignisId: "ev-alt" };
    const s1 = await dokSetzen(MA, { ...alt, zustand: "unterschrieben", unterschriften: [u] });
    expect(fehler(s1)).toBe("");
    expect(s1.ok).toBe(true);
    const f = await dateiAblegen(MA, "file:dokp-rueck-e");
    expect(fehler(f)).toBe("");
    const jetzt = (await dokumente()).find((d) => d.id === "dok-alt");
    const rueck = { am: "2026-11-01T02:00:00.000Z", von: "Anna Muster", dateiId: "dokp-rueck-e", version: 1, unterschriften: 1 };
    const s2 = await dokSetzen(MA, { ...jetzt, ausgabe: { dateiId: "dokp-rueck-e", name: "LN.pdf" }, rueckmeldung: rueck });
    expect(fehler(s2)).toBe("");
    expect(s2.ok).toBe(true);
    expect((await dokumente()).find((d) => d.id === "dok-alt").rueckmeldung.dateiId).toBe("dokp-rueck-e");
  });
});

describe("(f) der volle Kreislauf : Unterschrift → Rückgabe → der LN-Manager sieht sie", () => {
  it("dok-1 : PDF, Rückmeldung, und der LN-Manager liest Fiche und PDF", async () => {
    const f = await dateiAblegen(MA, "file:dokp-rueck-f");
    expect(fehler(f)).toBe("");
    const d1 = (await dokumente()).find((d) => d.id === "dok-1");
    const rueck = { am: "2026-11-01T02:05:00.000Z", von: "Anna Muster", dateiId: "dokp-rueck-f", version: 1, unterschriften: 1 };
    const s = await dokSetzen(MA, { ...d1, ausgabe: { dateiId: "dokp-rueck-f", name: "LN.pdf" }, rueckmeldung: rueck });
    expect(fehler(s)).toBe("");
    expect(s.ok).toBe(true);
    const mgrDoks = JSON.parse(await liest(MGR, "state:dokumente"));
    expect(mgrDoks.find((d) => d.id === "dok-1").rueckmeldung.dateiId).toBe("dokp-rueck-f");
    expect(JSON.parse(await liest(MGR, "file:dokp-rueck-f")).name).toBe("LN.pdf");
    // und der MA liest seine PDF wieder — als ihr Autor, nicht über einen Zeiger (R74 B1)
    expect(await liest(MA, "file:dokp-rueck-f")).not.toBe(null);
  });
});

// R74-Probe (/home/user/k1/r74w/r74-probe.test.js) als feste Bank, ZULETZT : P1
// trägt den fremden MA in den Umlauf von dok-x ein (die Fälle davor messen ihn
// als unbeteiligt).
describe("(g) gefälschte Beteiligung öffnet keine fremde Datei (R74 B1)", () => {
  it("P1 : der fremde MA trägt sich per dokument_setzen in den Umlauf von dok-x ein — file:dokp-fremd bleibt zu", async () => {
    const x = (await dokumente()).find((d) => d.id === "dok-x");
    const s = await dokSetzen(FREMD, { ...x, umlauf: [...x.umlauf, { id: "uml-f", maId: "m-2", von: "Bert Beispiel", am: "2026-11-01T02:20:00.000Z" }] });
    expect(s && s.ok, JSON.stringify(s)).toBe(true);   // die Garde nimmt den Eintrag (älter als dieser Zweig, R74 N2)
    expect((await dokumente()).find((d) => d.id === "dok-x").umlauf.map((u) => u.maId)).toContain("m-2");
    expect(await liest(FREMD, "file:dokp-fremd")).toBe(null);
  });
  it("P2 : der MA zeigt mit ausgabe/rueckmeldung seines dok-1 auf eine fremde Datei — sie bleibt zu und unverändert", async () => {
    const d1 = (await dokumente()).find((d) => d.id === "dok-1");
    const s = await dokSetzen(MA, { ...d1, ausgabe: { dateiId: "dokp-fremd" }, rueckmeldung: { am: "2026-11-01T02:21:00.000Z", von: "Anna Muster", dateiId: "dokp-fremd" } });
    expect(s && s.ok, JSON.stringify(s)).toBe(true);
    expect(await liest(MA, "file:dokp-fremd")).toBe(null);
    const w = await dateiAblegen(MA, "file:dokp-fremd", { ...PDF, name: "ueber.pdf" });
    expect(fehler(w)).not.toBe("");
    expect(JSON.parse((await q("select value from public.app_state where key = 'file:dokp-fremd'"))[0].value).name).toBe("fremd.pdf");
  });
});
