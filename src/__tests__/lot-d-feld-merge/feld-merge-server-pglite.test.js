// ============================================================
//  LOT D · FELD-MERGE (11.11.2026) — die neue Tür kv_zeilen_setzen_felder unter einem echten
//  Postgres (PGlite, ALLE Migrationen), zwei Dispo-Konten an DERSELBEN Zeile einer Probe-Domäne.
//   ① Schalter AUS : Antwort UND gespeicherter Stand Zeichen für Zeichen wie kv_zeilen_setzen
//   ② verschiedene Felder → beide bleiben (KV-Kopie und kv_zeilen)
//   ③ dasselbe gewöhnliche Feld → die letzte Schreibung gilt, Hinweis nur für die andere Person
//   ④ dasselbe sensible Feld → abgelehnt, benannt, nichts geschrieben, `aktuell` = der gespeicherte Eintrag
//   ⑤ Stempel, Atome, nicht genannte Felder, Wiederholung derselben Geste, Teil ohne Regel
//   ⑥ Rechte : nichts geöffnet (Tabellen, anon, Helfer nur innerhalb der Tür, Mitarbeiter wie heute)
//   ⑦ die Migrationen : wiederholbar, löschen nichts, role_permissions und Policies unverändert
//  Alle Daten erfunden.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = ["20261111104000_lot_d_feld_merge_kern.sql", "20261111104100_lot_d_feld_merge_regeln.sql", "20261111104200_lot_d_feld_merge_waechter_neutral.sql"];
const KEY = "state:lotdprobe";
const RECHTE = `select md5(coalesce((select string_agg(to_jsonb(r)::text, '|' order by to_jsonb(r)::text) from public.role_permissions r), '')) rp,
                       md5(coalesce((select string_agg(to_jsonb(p)::text, '|' order by to_jsonb(p)::text) from pg_policies p
                                      where p.tablename not like 'kv_feld_merge%'), '')) pol`;
let db, rechteVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (obj) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(obj)]);
const EIN = { "schreib_zeile.lotd": "ein", "feld_merge.lotd": "ein" };
const AUS = { "schreib_zeile.lotd": "ein" };
const tuer = (fn, wer, aend, key = KEY) => als(db, wer, () => q(`select public.${fn}($1, $2::jsonb)::text r`, [key, JSON.stringify(aend)])).then((r) => JSON.parse(r[0].r));
const tuerText = (fn, wer, aend, key = KEY) => als(db, wer, () => q(`select public.${fn}($1, $2::jsonb)::text r`, [key, JSON.stringify(aend)])).then((r) => r[0].r, (e) => "FEHLER " + e.code + " " + e.message);
const stand = async (key = KEY) => (await q("select value, version from public.app_state where key = $1", [key]))[0];
const eintrag = async (id, teil = "", key = KEY) => { const w = JSON.parse((await stand(key)).value); return (teil ? w[teil] : w).find((e) => e.id === id); };
const zeile = async (id, teil = "") => (await q("select daten, geaendert_von from public.kv_zeilen where schluessel = $1 and teil = $2 and eintrag_id = $3", [KEY, teil, id]))[0];
const A = (id, alt, neu, extra = {}) => ({ teil: "", id, alt, neu: neu == null ? null : JSON.stringify(neu), ...extra });
const BASIS = { id: "e1", ort: "Gleis 4", bemerkung: "", kontakt: "Frau Probe", stunden: 8, von: "06:00", bis: "14:00", status: "offen", updatedAt: "t0", frei: "x" };

async function neuAnfang() {
  await q("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify([BASIS, { id: "e2", ort: "Halle", stunden: 4 }])]);
  await schalter(EIN);
}

beforeAll(async () => {
  for (const m of MIG) expect(migrationsListe()).toContain(m);
  db = await weltAufbauen({ ohne: MIG });
  rechteVorher = (await q(RECHTE))[0];
  for (const m of MIG) await spielen(db, m);
  await q("update public.profiles set drole = 'einsatzleiter' where id = any($1::uuid[])", [[KONTEN.tom.sub, KONTEN.eva.sub]]);
  await q("insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values ($1, 'schreiben.plan', 'banc lot-d') on conflict (muster) do nothing", [KEY]);
  await q(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('lotd', '^state:lotdprobe$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'LOT-D-Bank')`);
  await q(`insert into public.kv_feld_merge_regeln (domaene, teil, gewoehnlich, sensibel, stempel, atome, rest)
           values ('lotd', '', '{ort,bemerkung,kontakt}', '{stunden,status}', '{updatedAt}', '[["von","bis"]]', 'sensibel')`);
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do nothing", [KEY]);
  await neuAnfang();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("① Schalter AUS : Zeichen für Zeichen die heutige Tür", () => {
  const FAELLE = () => [
    ["neuer Eintrag", [A("n1", null, { id: "n1", ort: "Neu" })]],
    ["anderer Eintrag, kein Konflikt", [A("e2", { id: "e2", ort: "Halle", stunden: 4 }, { id: "e2", ort: "Halle 2", stunden: 4 })]],
    ["dieselbe Zeile, veralteter Stand, anderes Feld", [A("e1", { ...BASIS, ort: "veraltet" }, { ...BASIS, ort: "veraltet", bemerkung: "meins" })]],
    ["dieselbe Zeile, veralteter Stand, sensibles Feld", [A("e1", { ...BASIS, stunden: 7 }, { ...BASIS, stunden: 9 })]],
    ["Prüfzeile", [{ teil: "", id: "e1", alt: BASIS, pruefen: true }, A("e2", { id: "e2", ort: "Halle", stunden: 4 }, { id: "e2", ort: "Halle", stunden: 5 })]],
    ["Entfernen", [A("e2", { id: "e2", ort: "Halle", stunden: 4 }, null)]],
    ["leere Liste (Fehler 22023)", []],
    ["unbekannter Teil (Fehler 22023)", [{ teil: "gibtsnicht", id: "x", alt: null, neu: "{}" }]],
  ];
  for (const modus of ["feld_merge fehlt", "feld_merge = aus", "Regel fehlt (anderer Schlüssel der Domäne ohne Regel-Teil)"]) {
    it(`${modus} : Antwort und Stand gleich`, async () => {
      await neuAnfang();
      await schalter(modus === "feld_merge fehlt" ? AUS : modus === "feld_merge = aus" ? { ...AUS, "feld_merge.lotd": "aus" } : EIN);
      if (modus.startsWith("Regel fehlt")) await q("update public.kv_feld_merge_regeln set domaene = 'lotd_weg' where domaene = 'lotd'");
      try {
        for (const [name, aend] of FAELLE()) {
          const lauf = async (fn) => {
            await db.exec("begin");
            try {
              const r = await tuerText(fn, "tom", aend);
              if (r.startsWith("FEHLER")) { await db.exec("rollback"); await db.exec("begin"); }
              const s = await q("select value, version from public.app_state where key = $1", [KEY]);
              const z = await q("select teil, eintrag_id, daten::text d, version, geaendert_von from public.kv_zeilen where schluessel = $1 order by teil, eintrag_id", [KEY]);
              return JSON.stringify({ r, s, z });
            } finally { await db.exec("rollback"); }
          };
          const alt = await lauf("kv_zeilen_setzen"), neu = await lauf("kv_zeilen_setzen_felder");
          expect(neu, name).toBe(alt);
        }
      } finally { await q("update public.kv_feld_merge_regeln set domaene = 'lotd' where domaene = 'lotd_weg'"); }
    });
  }
  it("AUS : dieselbe Zeile bleibt ein benannter Konflikt, ohne Feld-Merge, ohne Hinweis", async () => {
    await neuAnfang(); await schalter(AUS);
    expect((await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ort: "Gleis 5" })])).ok).toBe(true);
    const r = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...BASIS, bemerkung: "Schlüssel beim Pförtner" })]);
    expect(r).toEqual({ ok: false, grund: "konflikt", teil: "", id: "e1" });
    expect((await eintrag("e1")).bemerkung).toBe("");
    expect((await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n).toBe(0);
  });
});

describe("② verschiedene Felder derselben Zeile : beide bleiben", () => {
  it("Tom ändert den Ort, Eva (gleicher gelesener Stand) die Bemerkung → beide gespeichert", async () => {
    await neuAnfang();
    const r1 = await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ort: "Gleis 5" })]);
    expect(r1.ok).toBe(true); expect(r1.fusion).toBeUndefined();
    const v = (await stand()).version;
    const r2 = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...BASIS, bemerkung: "Schlüssel beim Pförtner" })]);
    expect(r2.ok).toBe(true);
    expect(r2.fusion).toEqual([{ teil: "", id: "e1", hinweise: [], daten: expect.any(String) }]);
    const e = await eintrag("e1");
    expect(e).toEqual({ ...BASIS, ort: "Gleis 5", bemerkung: "Schlüssel beim Pförtner" });
    expect(Object.keys(e)).toEqual(Object.keys(BASIS));                    // die Reihenfolge der Felder bleibt
    expect((await stand()).version).toBe(v + 1);
    const z = await zeile("e1");
    expect(z.daten).toEqual(e); expect(z.geaendert_von).toBe(KONTEN.eva.sub);   // die Zeile folgt der KV-Kopie
    expect(JSON.parse(r2.fusion[0].daten)).toEqual(e);
    expect((await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n).toBe(0);
    expect(await eintrag("e2")).toEqual({ id: "e2", ort: "Halle", stunden: 4 });   // der Nachbar unberührt
  });
  it("ein sensibles Feld (Stunden) und ein anderes Feld : beide bleiben — nur DASSELBE Feld wird abgelehnt", async () => {
    await neuAnfang();
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, stunden: 9 })]);
    const r = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...BASIS, kontakt: "Herr Muster" })]);
    expect(r.ok).toBe(true);
    expect(await eintrag("e1")).toMatchObject({ stunden: 9, kontakt: "Herr Muster" });
  });
  it("ich entferne ein Feld, die andere fügt eines hinzu ; beide setzen dasselbe Feld auf DENSELBEN Wert", async () => {
    await neuAnfang();
    const { frei, ...ohne } = BASIS; void frei;
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, neuVonTom: 1, status: "geprueft" })]);
    const r = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...ohne, status: "geprueft" })]);
    expect(r.ok).toBe(true);
    const e = await eintrag("e1");
    expect(e.neuVonTom).toBe(1); expect("frei" in e).toBe(false); expect(e.status).toBe("geprueft");
  });
  it("zwei Zeilen in einer Geste : die eine wird zusammengeführt, die andere geht wie heute", async () => {
    await neuAnfang();
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ort: "Gleis 5" })]);
    const r = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...BASIS, kontakt: "K" }), A("e2", { id: "e2", ort: "Halle", stunden: 4 }, { id: "e2", ort: "Halle", stunden: 5 })]);
    expect(r.ok).toBe(true); expect(r.fusion.map((f) => f.id)).toEqual(["e1"]);
    expect(await eintrag("e1")).toMatchObject({ ort: "Gleis 5", kontakt: "K" });
    expect((await eintrag("e2")).stunden).toBe(5);
  });
});

describe("③ dasselbe gewöhnliche Feld : die letzte Schreibung gilt, die andere Person bekommt einen Hinweis", () => {
  it("Ort von beiden geändert → Evas Wert steht, Toms anderes Feld bleibt, Hinweis nur für Tom, ohne Werte", async () => {
    await neuAnfang();
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ort: "Gleis 5", kontakt: "Tom-Kontakt" })]);
    const r = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...BASIS, ort: "Gleis 7" })]);
    expect(r.ok).toBe(true); expect(r.fusion[0].hinweise).toEqual(["ort"]);
    expect(await eintrag("e1")).toMatchObject({ ort: "Gleis 7", kontakt: "Tom-Kontakt" });
    const h = await q("select schluessel, teil, eintrag_id, feld, verlierer, gewinner, gesehen_am from public.kv_feld_merge_hinweise");
    expect(h).toEqual([{ schluessel: KEY, teil: "", eintrag_id: "e1", feld: "ort", verlierer: KONTEN.tom.sub, gewinner: KONTEN.eva.sub, gesehen_am: null }]);
    const lesen = (wer) => als(db, wer, () => q("select public.kv_feld_merge_hinweise_lesen() r")).then((x) => x[0].r);
    const tom = await lesen("tom");
    expect(tom).toEqual([{ id: expect.any(Number), schluessel: KEY, teil: "", eintrag: "e1", feld: "ort", am: expect.any(String) }]);
    expect(JSON.stringify(tom)).not.toContain("Gleis");                    // kein Wert im Hinweis
    expect(await lesen("eva")).toEqual([]);                                // die Gewinnerin liest nichts
    expect(await lesen("anna")).toEqual([]);                               // ein Mitarbeiter liest nichts
    expect((await als(db, "eva", () => q("select public.kv_feld_merge_hinweise_gesehen($1) n", [tom[0].id])))[0].n).toBe(0);   // fremde Hinweise quittiert niemand
    expect((await als(db, "tom", () => q("select public.kv_feld_merge_hinweise_gesehen($1) n", [tom[0].id])))[0].n).toBe(1);
    expect(await lesen("tom")).toEqual([]);
    expect((await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n).toBe(1);   // die Spur bleibt
  });
  it("Stempel (updatedAt) von beiden gesetzt : meine gilt, KEIN Hinweis, das andere Feld bleibt", async () => {
    await neuAnfang(); const vor = (await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n;
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ort: "Gleis 5", updatedAt: "t1" })]);
    const r = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...BASIS, bemerkung: "b", updatedAt: "t2" })]);
    expect(r.ok).toBe(true); expect(r.fusion[0].hinweise).toEqual([]);
    expect(await eintrag("e1")).toMatchObject({ ort: "Gleis 5", bemerkung: "b", updatedAt: "t2" });
    expect((await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n).toBe(vor);
  });
});

describe("④ dasselbe sensible Feld : abgelehnt, benannt, nichts geschrieben", () => {
  const abgelehnt = async (toms, evas, feld) => {
    await neuAnfang();
    expect((await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ...toms })])).ok).toBe(true);
    const vorher = await stand(), zVorher = await zeile("e1"), hin = (await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n;
    const r = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...BASIS, ...evas }), A("e2", { id: "e2", ort: "Halle", stunden: 4 }, { id: "e2", ort: "Halle", stunden: 6 })]);
    expect(r).toEqual({ ok: false, grund: "konflikt", teil: "", id: "e1", feld, sensibel: true, aktuell: expect.any(String) });
    expect(JSON.parse(r.aktuell)).toEqual({ ...BASIS, ...toms });           // der aktuelle Wert kommt mit
    expect(await stand()).toEqual(vorher);                                  // nichts geschrieben, auch nicht die zweite Zeile der Geste
    expect(await zeile("e1")).toEqual(zVorher);
    expect((await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n).toBe(hin);
  };
  it("Stunden von beiden geändert", () => abgelehnt({ stunden: 9 }, { stunden: 7 }, "stunden"));
  it("Status von beiden geändert, dazu ein gewöhnliches Feld von mir : die ganze Schreibung wird abgelehnt", () => abgelehnt({ status: "geprueft" }, { status: "abgelehnt", ort: "Gleis 9" }, "status"));
  it("Atom [von, bis] : sie ändert `bis`, ich `von` → zusammen oder gar nicht", () => abgelehnt({ bis: "15:00" }, { von: "07:00" }, "von"));
  it("nicht genanntes Feld (rest = sensibel)", () => abgelehnt({ frei: "tom" }, { frei: "eva" }, "frei"));
  it("JSON null und fehlendes Feld sind verschieden : sie entfernt, ich setze → abgelehnt", async () => {
    const { stunden, ...ohne } = BASIS; void stunden;
    await neuAnfang();
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, ohne)]);
    const r = await tuer("kv_zeilen_setzen_felder", "eva", [A("e1", BASIS, { ...BASIS, stunden: 7 })]);
    expect(r).toMatchObject({ ok: false, feld: "stunden", sensibel: true });
  });
});

describe("⑤ Grenzen der Zusammenführung", () => {
  it("dieselbe Geste noch einmal (Antwort verloren) : nichts wird doppelt geschrieben, kein zweiter Hinweis", async () => {
    await neuAnfang();
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ort: "Gleis 5" })]);
    const geste = [A("e1", BASIS, { ...BASIS, ort: "Gleis 7", bemerkung: "b" }, { geste: "g-eva-1" })];
    const r1 = await tuer("kv_zeilen_setzen_felder", "eva", geste);
    const v = (await stand()).version, h = (await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n;
    const r2 = await tuer("kv_zeilen_setzen_felder", "eva", geste);
    expect(r1.ok).toBe(true); expect(r2.ok).toBe(true); expect(r2.schon).toBe(true);
    expect((await stand()).version).toBe(v);
    expect((await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n).toBe(h);
  });
  it("gelöschter Eintrag, einfacher Wert, Prüfzeile, CAS über version : keine Zusammenführung, der Konflikt der Tür", async () => {
    await neuAnfang();
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e2", { id: "e2", ort: "Halle", stunden: 4 }, null)]);
    expect(await tuer("kv_zeilen_setzen_felder", "eva", [A("e2", { id: "e2", ort: "Halle", stunden: 4 }, { id: "e2", ort: "Halle 2", stunden: 4 })]))
      .toEqual({ ok: false, grund: "konflikt", teil: "", id: "e2" });
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ort: "Gleis 5" })]);
    expect(await tuer("kv_zeilen_setzen_felder", "eva", [{ teil: "", id: "e1", alt: BASIS, pruefen: true }, A("n9", null, { id: "n9" })]))
      .toEqual({ ok: false, grund: "konflikt", teil: "", id: "e1", pruefen: true });
    expect((await tuer("kv_zeilen_setzen_felder", "eva", [{ ...A("e1", BASIS, { ...BASIS, bemerkung: "b" }), version: 1 }])).ok).toBe(false);
    expect((await eintrag("e1")).bemerkung).toBe("");
  });
  it("die reine Funktion : Reihenfolge des gespeicherten Eintrags, meine neuen Felder dahinter, Werte unverändert im Text", async () => {
    const regel = { gewoehnlich: ["a"], sensibel: ["s"], stempel: [], atome: [], rest: "sensibel" };
    const f = async (alt, neu, ist) => (await q("select public.kv_feld_merge_drei($1::jsonb, $2, $3, $4::jsonb) r", [JSON.stringify(alt), JSON.stringify(neu), ist, JSON.stringify(regel)]))[0].r;
    const r = await f({ id: "1", a: "x", s: 1.50 }, { id: "1", a: "meins", s: 1.50, z: "ä\"neu" }, '{"s":1.50,"id":"1","a":"x","srv":[1,{"k":"v"}]}');
    expect(r.ok).toBe(true);
    expect(r.text).toBe('{"s":1.50,"id":"1","a":"meins","srv":[1,{"k":"v"}],"z":"ä\\"neu"}');
    expect(r.meine.sort()).toEqual(["a", "z"]);
    expect(await f({ id: "1" }, [1], '{"id":"1"}')).toEqual({ ok: false, feld: "" });
  });
});

describe("⑥ Rechte : nichts geöffnet", () => {
  it("die Tabellen : kein Zugriff für authenticated / anon ; die Tür ist INVOKER ; anon ruft nichts", async () => {
    for (const t of ["kv_feld_merge_regeln", "kv_feld_merge_hinweise"]) {
      for (const r of ["anon", "authenticated"]) for (const p of ["select", "insert", "update", "delete"]) {
        expect((await q("select has_table_privilege($1, $2, $3) a", [r, "public." + t, p]))[0].a, `${t} ${r} ${p}`).toBe(false);
      }
      expect((await q("select relrowsecurity r from pg_class where oid = $1::regclass", ["public." + t]))[0].r).toBe(true);
    }
    expect((await q("select prosecdef d from pg_proc where proname = 'kv_zeilen_setzen_felder'"))[0].d).toBe(false);
    for (const f of ["kv_zeilen_setzen_felder(text, jsonb, jsonb)", "kv_feld_merge_hinweise_lesen(timestamptz)", "kv_feld_merge_hinweise_gesehen(bigint)",
      "kv_feld_merge_hinweis_buchen(text, text, text, text[], uuid)", "kv_feld_merge_letzter(text, text, text)", "kv_feld_merge_regel(text, text)", "feld_merge_an(text)"]) {
      expect((await q("select has_function_privilege('anon', $1, 'execute') a", ["public." + f]))[0].a, f).toBe(false);
    }
  });
  it("die Helfer außerhalb der Tür : kein Hinweis zu fälschen, kein Schreiber zu erfahren", async () => {
    await neuAnfang();
    await tuer("kv_zeilen_setzen_felder", "tom", [A("e1", BASIS, { ...BASIS, ort: "Gleis 5" })]);
    const code = await als(db, "eva", () => q("select public.kv_feld_merge_hinweis_buchen($1, '', 'e1', '{ort}', $2::uuid)", [KEY, KONTEN.tom.sub])).then(() => "ok", (e) => e.code);
    expect(code).toBe("42501");
    expect((await als(db, "eva", () => q("select public.kv_feld_merge_letzter($1, '', 'e1') u", [KEY])))[0].u).toBe(null);
  });
  it("ein Mitarbeiter-Konto : dieselbe Antwort wie an der heutigen Tür, nichts geschrieben", async () => {
    await neuAnfang(); const vorher = await stand();
    const aend = [A("e1", BASIS, { ...BASIS, ort: "MA" })];
    const alt = await tuerText("kv_zeilen_setzen", "anna", aend), neu = await tuerText("kv_zeilen_setzen_felder", "anna", aend);
    expect(neu).toBe(alt);
    expect(await stand()).toEqual(vorher);
  });
  it("role_permissions und Policies bestehender Tabellen : unverändert durch die Migrationen", async () => {
    expect((await q(RECHTE))[0]).toEqual(rechteVorher);
  });
});

describe("⑦ die Migrationen", () => {
  it("wiederholbar ; löschen nichts ; ersetzen die heutige Tür nicht ; eine angepasste Regel bleibt", async () => {
    const tuerVorher = (await q("select md5(prosrc) m from pg_proc where proname = 'kv_zeilen_setzen'"))[0].m;
    await q("update public.kv_feld_merge_regeln set notiz = 'von Hand' where domaene = 'koordination' and teil = 'todos'");
    const n = (await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n;
    for (const m of MIG) await spielen(db, m);
    expect((await q("select notiz from public.kv_feld_merge_regeln where domaene = 'koordination' and teil = 'todos'"))[0].notiz).toBe("von Hand");
    expect((await q("select count(*)::int n from public.kv_feld_merge_hinweise"))[0].n).toBe(n);
    expect((await q("select md5(prosrc) m from pg_proc where proname = 'kv_zeilen_setzen'"))[0].m).toBe(tuerVorher);
    for (const m of MIG) {
      const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", m), "utf8").replace(/--.*$/gm, "");
      expect(sql).not.toMatch(/\b(delete\s+from|truncate|drop\s+(table|function|column))\b/i);
      expect(sql).not.toMatch(/function\s+public\.kv_zeilen_setzen\s*\(/i);
    }
  });
  it("die ersten Regeln : die Dispo-Domänen sind angemeldet, jede mit rest = sensibel", async () => {
    const r = await q("select domaene, teil, rest from public.kv_feld_merge_regeln where domaene <> 'lotd' order by 1, 2");
    expect(r.map((x) => x.domaene + "/" + x.teil)).toEqual(["koordination/entscheidungen", "koordination/todos", "koordination/ziele", "planungsfaelle/", "projekte/"]);
    expect(r.every((x) => x.rest === "sensibel")).toBe(true);
    const d = await q("select r.domaene from public.kv_feld_merge_regeln r where r.domaene <> 'lotd' and not exists (select 1 from public.kv_zeilen_domaenen d where d.domaene = r.domaene)");
    expect(d).toEqual([]);                                                  // jede Regel zeigt auf eine am KERN angemeldete Domäne
  });
  it("koordination (echte Domäne, echter Schlüssel) : zwei Personen an derselben Aufgabe, Titel und Beschreibung → beide bleiben ; Status → abgelehnt", async () => {
    const K = "state:koordination";
    const t0 = { id: "t1", titel: "Sperrung prüfen", beschreibung: "", status: "offen", baustelle: "Probe-Nord", updatedAt: "a" };
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [K, JSON.stringify({ todos: [t0], ziele: [], berichte: [] })]);
    await schalter({ "schreib_zeile.koordination": "ein", "feld_merge.koordination": "ein" });
    const g = (wer, neu) => als(db, wer, () => q("select public.kv_zeilen_setzen_felder($1, $2::jsonb)::text r", [K, JSON.stringify([{ teil: "todos", id: "t1", alt: t0, neu: JSON.stringify(neu) }])])).then((r) => JSON.parse(r[0].r), (e) => ({ fehler: e.code, text: e.message }));
    const r1 = await g("tom", { ...t0, titel: "Sperrung Gleis 3 prüfen", updatedAt: "b" });
    if (r1.fehler || r1.grund === "aus") { console.warn("[lot-d] koordination in dieser Welt nicht über die Tür schreibbar :", JSON.stringify(r1)); }
    expect(r1.ok).toBe(true);
    const r2 = await g("eva", { ...t0, beschreibung: "mit Sakra abstimmen", updatedAt: "c" });
    expect(r2.ok).toBe(true);
    const t = JSON.parse((await stand(K)).value).todos[0];
    expect(t).toMatchObject({ titel: "Sperrung Gleis 3 prüfen", beschreibung: "mit Sakra abstimmen", updatedAt: "c" });
    expect((await g("tom", { ...t0, status: "erledigt" })).ok).toBe(true);   // Tom, noch auf dem alten Stand : sein Status geht durch, Titel und Beschreibung bleiben
    const r4 = await g("eva", { ...t0, status: "blockiert" });
    expect([r4.ok, r4.sensibel, r4.feld]).toEqual([false, true, "status"]);
  });
});
