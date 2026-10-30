// ============================================================
//  INHABER 30.10.2026 ~20:55Z : « ok active le stockage et nettoie l'index ».
//  `scripts/daten/fileindex-bereinigen.mjs` — DAS DATEI-INDEX BEREINIGEN, auf
//  PGlite gespielt (nur lokal, keine Welt wird berührt).
//
//  BEFUND (lib/fileindex.js, Kopf) : `state:fileindex` wuchs nur. Zeilen ohne
//  Datei lassen eine Wiederherstellung scheitern, Dateien ohne Zeile gehen bei
//  ihr verloren. Bis heute gab es KEIN Werkzeug, das beide Richtungen auf dem
//  Server abgleicht (nur dort lassen sich die `file:%` auflisten).
//
//  Was der Banc hält :
//   · die Vorschau schreibt nichts (Tabelle vorher = nachher, read only) ;
//   · a (Zeile ohne Datei) und b (Datei ohne Zeile) stimmen ;
//   · keine Datei wird gelöscht, die Waisen werden nur gezählt ;
//   · --erwartet weicht ab → Exit 2, nichts geschrieben ;
//   · der Rückweg ist byte-gleich ;
//   · CAS : Kollision → neu gelesen ; gleiche Zahlen → geschrieben (die Zeile
//     der App bleibt), andere Zahlen → Exit 2 ;
//   · die Ausgabe trägt keine id und keinen Namen.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";

const SKRIPT = new URL("../../../scripts/daten/fileindex-bereinigen.mjs", import.meta.url);
const laden = () => import(/* @vite-ignore */ SKRIPT.href);

let pg;
const tuer = () => ({
  async lesen(sql) {
    await pg.exec("begin transaction read only");
    try { return (await pg.query(sql)).rows; } finally { await pg.exec("rollback"); }
  },
  async schreiben(sql) { return (await pg.query(sql)).rows; },
});
const datei = (name) => JSON.stringify({ name, type: "application/pdf", data: "data:application/pdf;base64,JVBERi0x" });
const alles = async () => (await pg.query("select key, value, version::text v from public.app_state order by key")).rows;
const wert = async (k) => ((await pg.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value;

// Die Welt : 5 Dateien (f1..f5), davon f5 von keinem Wert genannt (Waise) ;
// der Index nennt f1, f2 (als Objekt mit Namen), f3, tot1, tot2 (zweimal),
// ein Objekt ohne id ; f4 und f5 fehlen ; file:leer ist null.
async function welt() {
  await pg.exec(`create table public.app_state (key text primary key, value text,
    updated_at timestamptz not null default now(), version bigint not null default 0)`);
  const index = JSON.stringify(["f1", { id: "f2", name: "Krankmeldung Müller.pdf" }, "f3", "tot1", "tot2", "tot2", { name: "ohne id" }]);
  await pg.query("insert into public.app_state (key, value, version) values ('state:fileindex', $1, 7)", [index]);
  for (const id of ["f1", "f2", "f3", "f4", "f5"]) await pg.query("insert into public.app_state (key, value) values ($1, $2)", ["file:" + id, datei("Akte " + id)]);
  await pg.query("insert into public.app_state (key, value) values ('file:leer', 'null'), ('file:tot1', null)");
  await pg.query("insert into public.app_state (key, value) values ('state:ln', $1), ('state:antraege', $2)",
    [JSON.stringify({ "x|0|1": { fileId: "f1" }, "x|0|2": { fileId: "f2" } }), JSON.stringify([{ id: "a1", fileId: "f3" }, { id: "a2", anhang: "file:f4" }])]);
  // demo-Raum : unberührt vom echten Lauf
  await pg.query("insert into public.app_state (key, value) values ('demo:state:fileindex', '[\"d-tot\"]'), ('demo:file:d1', $1)", [datei("demo")]);
  return index;
}

beforeEach(async () => { pg = new PGlite(); });
afterEach(async () => { await pg.close(); });

describe("fileindex-bereinigen — Vorschau, Plan, Waisen", () => {
  it("die Vorschau schreibt NICHTS und zählt a, b, Waisen und Gesamt richtig", async () => {
    const { bereinigen } = await laden();
    await welt();
    const vorher = await alles();
    const e = await bereinigen(tuer(), {});
    expect(e.exit).toBe(0);
    expect(await alles(), "Vorschau = keine Schreibung").toEqual(vorher);
    expect(e.bericht).toMatchObject({ modus: "vorschau", zeilen: 7, dateien: 5, a: 4, a_ids: 2, a_ohne_id: 1, b: 2, doppelt: 0, zeilen_nachher: 5, waisen: 1 });
    expect(e.weiter).toBe("--ja --erwartet a=4,b=2");
  });

  it("die Vorschau läuft read only : eine Schreibung in ihrer Tür würde abgewiesen", async () => {
    await welt();
    await expect(tuer().lesen("update public.app_state set value = '[]' where key = 'state:fileindex'"))
      .rejects.toThrow(/read-only/i);
  });

  it("die Ausgabe trägt keine Datei-id und keinen Namen", async () => {
    const { bereinigen } = await laden();
    await welt();
    const t = JSON.stringify(await bereinigen(tuer(), {}));
    for (const s of ["f1", "f2", "f4", "f5", "tot1", "tot2", "Müller", "Akte", "ohne id"]) expect(t).not.toContain(s);
  });

  it("ein unlesbares Index (keine Liste) → Exit 1, nichts geschrieben", async () => {
    const { bereinigen } = await laden();
    await welt();
    await pg.query("update public.app_state set value = '{\"f1\":1}' where key = 'state:fileindex'");
    const vorher = await alles();
    const e = await bereinigen(tuer(), { ja: true, erwartet: "a=0,b=0" });
    expect(e.exit).toBe(1);
    expect(await alles()).toEqual(vorher);
  });
});

describe("fileindex-bereinigen — Schreiben, Abweichung, Nachher, Rückweg", () => {
  it("--ja ohne passendes --erwartet → Exit 2, nichts geschrieben", async () => {
    const { bereinigen } = await laden();
    await welt();
    const vorher = await alles();
    expect((await bereinigen(tuer(), { ja: true, erwartet: "a=4,b=1" })).exit).toBe(2);
    expect((await bereinigen(tuer(), { ja: true })).exit).toBe(2);
    expect(await alles()).toEqual(vorher);
  });

  it("--ja --erwartet a=4,b=2 : tote Zeilen raus, fehlende rein, KEINE Datei angefasst, Sicherung da ; --nachher a=0,b=0", async () => {
    const { bereinigen } = await laden();
    await welt();
    const dateienVorher = (await alles()).filter((z) => z.key.startsWith("file:") || z.key.startsWith("demo:"));
    const e = await bereinigen(tuer(), { ja: true, erwartet: "a=4,b=2", lauf: "L1" });
    expect(e.exit, JSON.stringify(e.bericht)).toBe(0);
    expect(e.bericht).toMatchObject({ geschrieben: true, neue_version: "8", sicherung: "L1" });
    expect(JSON.parse(await wert("state:fileindex"))).toEqual(["f1", { id: "f2", name: "Krankmeldung Müller.pdf" }, "f3", "f4", "f5"]);
    const dateienNachher = (await alles()).filter((z) => z.key.startsWith("file:") || z.key.startsWith("demo:"));
    expect(dateienNachher, "keine Datei, kein Demo-Schlüssel berührt — auch die Waise f5 nicht").toEqual(dateienVorher);
    expect(await wert("state:fileindex:sicherung:L1")).toBeTruthy();
    const n = await bereinigen(tuer(), { nachher: true });
    expect(n.exit).toBe(0);
    expect(n.bericht).toMatchObject({ a: 0, b: 0, waisen: 1, dateien: 5 });
  });

  it("--rollback <id> --ja : danach steht GENAU das alte Index da (byte-gleich)", async () => {
    const { bereinigen, zurueck } = await laden();
    const alt = await welt();
    expect((await bereinigen(tuer(), { ja: true, erwartet: "a=4,b=2", lauf: "L2" })).exit).toBe(0);
    expect(await wert("state:fileindex")).not.toBe(alt);
    const v = await zurueck(tuer(), { id: "L2" });
    expect(v.exit).toBe(0);
    expect(await wert("state:fileindex"), "Vorschau des Rückwegs schreibt nichts").not.toBe(alt);
    const r = await zurueck(tuer(), { id: "L2", ja: true });
    expect(r.exit, JSON.stringify(r.bericht)).toBe(0);
    expect(r.bericht.byte_gleich).toBe(true);
    expect(await wert("state:fileindex")).toBe(alt);
  });

  it("--rollback mit beschädigter Sicherung → Exit 1, nichts geschrieben", async () => {
    const { bereinigen, zurueck } = await laden();
    await welt();
    await bereinigen(tuer(), { ja: true, erwartet: "a=4,b=2", lauf: "L3" });
    const s = JSON.parse(await wert("state:fileindex:sicherung:L3"));
    await pg.query("update public.app_state set value = $1 where key = 'state:fileindex:sicherung:L3'", [JSON.stringify({ ...s, wert: s.wert.replace("f1", "fX") })]);
    const vorher = await wert("state:fileindex");
    expect((await zurueck(tuer(), { id: "L3", ja: true })).exit).toBe(1);
    expect(await wert("state:fileindex")).toBe(vorher);
  });

  it("--sicherung allein legt den alten Wert ab und ändert das Index nicht", async () => {
    const { bereinigen } = await laden();
    const alt = await welt();
    const e = await bereinigen(tuer(), { nurSicherung: true, lauf: "S1" });
    expect(e.exit).toBe(0);
    expect(await wert("state:fileindex")).toBe(alt);
    expect(JSON.parse(await wert("state:fileindex:sicherung:S1")).wert).toBe(alt);
  });
});

describe("fileindex-bereinigen — CAS gegen die App, die parallel schreibt", () => {
  it("Kollision mit GLEICHEN Zahlen : neu gelesen, geschrieben, die neue Zeile der App bleibt", async () => {
    const { bereinigen } = await laden();
    await welt();
    const e = await bereinigen(tuer(), { ja: true, erwartet: "a=4,b=2", lauf: "K1", vorDemSchreiben: async (versuch) => {
      if (versuch !== 1) return;
      // die App legt dazwischen eine NEUE Datei ab und indexiert sie (sSeriell, version + 1)
      await pg.query("insert into public.app_state (key, value) values ('file:f6', $1)", [datei("neu")]);
      await pg.query("update public.app_state set value = $1, version = version + 1 where key = 'state:fileindex'",
        [JSON.stringify(["f1", { id: "f2", name: "Krankmeldung Müller.pdf" }, "f3", "tot1", "tot2", "tot2", { name: "ohne id" }, "f6"])]);
    } });
    expect(e.exit, JSON.stringify(e.bericht)).toBe(0);
    expect(e.bericht.kollisionen).toBe(1);
    expect(JSON.parse(await wert("state:fileindex"))).toEqual(["f1", { id: "f2", name: "Krankmeldung Müller.pdf" }, "f3", "f6", "f4", "f5"]);
    expect((await pg.query("select count(*)::int n from public.app_state where key like 'state:fileindex:sicherung:%'")).rows[0].n, "eine Sicherung, keine aus dem verworfenen Versuch").toBe(1);
  });

  it("Kollision mit ANDEREN Zahlen : Exit 2, nichts geschrieben (auch keine Sicherung)", async () => {
    const { bereinigen } = await laden();
    await welt();
    let nachApp;
    const e = await bereinigen(tuer(), { ja: true, erwartet: "a=4,b=2", lauf: "K2", vorDemSchreiben: async (versuch) => {
      if (versuch !== 1) return;
      // die App indexiert f4 nach (b sinkt auf 1) — ohne die Version zu heben : der md5 fängt es
      await pg.query("update public.app_state set value = $1 where key = 'state:fileindex'",
        [JSON.stringify(["f1", { id: "f2", name: "Krankmeldung Müller.pdf" }, "f3", "tot1", "tot2", "tot2", { name: "ohne id" }, "f4"])]);
      nachApp = await alles();
    } });
    expect(e.exit).toBe(2);
    expect(e.bericht.abbruch).toMatch(/a=4,b=1/);
    expect(await alles()).toEqual(nachApp);
  });
});
