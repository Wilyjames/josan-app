// ============================================================================
//  B-07 · K1E-03 · C15 · TÜR E21-SERVER (Befund 38-9) — der Server prüft
//  „Antrag entscheiden" (sonder.antrag_*) und „Woche abrechnen"
//  (sonder.woche_abrechnen). Schalter `e21`, Standard AUS.
// ============================================================================
//  ⓪ die Zuordnung Typ → Recht ist wörtlich die des Clients (ENTSCHEID_RECHT) ;
//  ① AUS (Standard): jeder Schreibversuch der Liste endet genau wie ohne die
//    Migration (heute) ;
//  ② EIN: wer das Recht nicht hat, entscheidet keinen bestehenden Antrag und
//    rechnet keine Woche ab ; alles andere wie heute (nur Entzug) ;
//  ③ der Schalter: Zeile e21 AUS ; AUS → EIN → AUS kehrt zurück ; die Rechte
//    bleiben einstellbar (Recht geben → geht, Recht nehmen → zu).
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031160600_c15_e21_server_entscheiden.sql";
const OHNE_ENV = (process.env.C15_OHNE || "").split(",").filter(Boolean);
const U = {
  einsatzleiter: "00000000-0000-4000-8000-0000c15e2101", // ohne sonder.woche_abrechnen (schreibt state:abschluss heute)
  lohn: "00000000-0000-4000-8000-0000c15e2102",          // ohne sonder.woche_abrechnen (schreibt state:abschluss heute)
  chefin: "00000000-0000-4000-8000-0000c15e2103",        // GF: sonder.antrag_krank + woche_abrechnen ; urlaub/sonstige im Editor genommen (Fixture)
  ma: "00000000-0000-4000-8000-0000c15e2104",
};
const AN = [
  { id: "a1", typ: "urlaub", name: "Anna Muster", status: "beantragt" },
  { id: "a2", typ: "krank", name: "Anna Muster", status: "beantragt" },
  { id: "a3", typ: "sonstige", name: "Anna Muster", status: "beantragt" },
  { id: "a4", typ: "urlaub", name: "Anna Muster", status: "genehmigt" },
  { id: "a5", typ: "werkzeug", name: "Anna Muster", status: "beantragt" },
];
const mit = (id, felder) => AN.map((a) => (a.id === id ? { ...a, ...felder } : a));
const AB = { KW43: { abgerechnet: true, ts: "2026-10-26T10:00:00Z" }, KW44: { abgerechnet: false } };
const START = { "state:antraege": AN, "demo:state:antraege": AN, "state:abschluss": AB };
// [name, wer, art, key, wert]
const VERSUCHE = [
  ["urlaub-genehmigen-gf-ohne", "chefin", "upsert", "state:antraege", mit("a1", { status: "genehmigt" })],
  ["urlaub-ablehnen-gf-ohne", "chefin", "upsert", "state:antraege", mit("a1", { status: "abgelehnt" })],
  ["urlaub-genehmigen-demo-gf-ohne", "chefin", "upsert", "demo:state:antraege", mit("a1", { status: "genehmigt" })],
  ["sonstige-genehmigen-gf-ohne", "chefin", "upsert", "state:antraege", mit("a3", { status: "genehmigt" })],
  ["unbekannter-typ-genehmigen-gf-ohne", "chefin", "upsert", "state:antraege", mit("a5", { status: "genehmigt" })],
  ["urlaub-zuruecknehmen-gf-ohne", "chefin", "upsert", "state:antraege", mit("a4", { status: "beantragt" })],
  ["krank-genehmigen-gf", "chefin", "upsert", "state:antraege", mit("a2", { status: "genehmigt" })],
  ["urlaub-entfallen-gf-ohne", "chefin", "upsert", "state:antraege", mit("a4", { status: "entfallen" })],
  ["urlaub-pruefung-gf-ohne", "chefin", "upsert", "state:antraege", mit("a1", { status: "pruefung" })],
  ["urlaub-text-gf-ohne", "chefin", "upsert", "state:antraege", mit("a4", { detail: "nur ein Text" })],
  ["neu-schon-genehmigt-gf-ohne", "chefin", "upsert", "state:antraege", [...AN, { id: "a9", typ: "urlaub", name: "Anna Muster", status: "genehmigt", quelle: "buero" }]],
  ["urlaub-genehmigen-el", "einsatzleiter", "upsert", "state:antraege", mit("a1", { status: "genehmigt" })],
  ["woche-abrechnen-lohn", "lohn", "upsert", "state:abschluss", { ...AB, KW44: { abgerechnet: true } }],
  ["woche-zuruecksetzen-el", "einsatzleiter", "upsert", "state:abschluss", { ...AB, KW43: { abgerechnet: false, ruecksetzGrund: "x" } }],
  ["woche-neu-abgerechnet-el", "einsatzleiter", "upsert", "state:abschluss", { ...AB, KW45: { abgerechnet: true } }],
  ["woche-weg-el", "einsatzleiter", "upsert", "state:abschluss", { KW44: AB.KW44 }],
  ["woche-loeschen-el", "einsatzleiter", "delete", "state:abschluss"],
  ["woche-abrechnen-chefin", "chefin", "upsert", "state:abschluss", { ...AB, KW44: { abgerechnet: true } }],
  ["woche-anderes-feld-el", "einsatzleiter", "upsert", "state:abschluss", { ...AB, KW44: { abgerechnet: false, notiz: "n" } }],
  ["ma-urlaub-genehmigen", "ma", "upsert", "state:antraege", mit("a1", { status: "genehmigt" })],
  ["service-urlaub-genehmigen", null, "upsert", "state:antraege", mit("a1", { status: "genehmigt" })],
  ["service-woche-abrechnen", null, "upsert", "state:abschluss", { ...AB, KW44: { abgerechnet: true } }],
];
const ZU = ["urlaub-genehmigen-gf-ohne", "urlaub-ablehnen-gf-ohne", "urlaub-genehmigen-demo-gf-ohne", "sonstige-genehmigen-gf-ohne",
  "unbekannter-typ-genehmigen-gf-ohne", "urlaub-zuruecknehmen-gf-ohne", "woche-abrechnen-lohn", "woche-zuruecksetzen-el",
  "woche-neu-abgerechnet-el", "woche-weg-el"];

async function bauen(mitNeu) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if ((mitNeu || f !== NEU) && !OHNE_ENV.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  for (const [drole, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, drole + "@c15.test"]);
    if (drole === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Anna Muster')", [id, drole + "@c15.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, drole + "@c15.test", drole]);
  }
  // Fixture (in BEIDEN Welten gleich) — der Befund 38-9 selbst: der GF wurden im Rechte-Editor
  // sonder.antrag_urlaub und sonder.antrag_sonstige genommen (sonder.antrag_krank bleibt). Heute
  // versteckt das nur den Knopf; die GF schreibt state:antraege weiter (EL und Lohn hält in dieser
  // Saat schon die RLS auf state:antraege auf — gemessen, sie bleiben als „wie heute" in der Liste).
  await q("delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission in ('sonder.antrag_urlaub', 'sonder.antrag_sonstige')");
  for (const [k, v] of Object.entries(START))
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  /** Ein Versuch in einer Transaktion, die zurückgerollt wird: Ergebnis = ok | SQLSTATE. */
  const versuch = async ([, wer, art, key, wert]) => {
    await db.exec("begin");
    try {
      if (wer) {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
        await db.exec("set local role authenticated");
      }
      const r = art === "delete"
        ? await db.query("delete from public.app_state where key = $1 returning key", [key])
        : await db.query(`insert into public.app_state (key, value) values ($1, $2)
                            on conflict (key) do update set value = excluded.value returning key`, [key, JSON.stringify(wert)]);
      return r.rows.length ? "ok" : "0 Zeilen";
    } catch (e) { return "fehler " + (e.code || "?"); }
    finally { await db.exec("rollback"); }
  };
  const alle = async () => { const out = {}; for (const v of VERSUCHE) out[v[0]] = await versuch(v); return out; };
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e21'", [an]);
  return { db, q, versuch, alle, schalte };
}

let A, heute, aus, ein, rechte, editor;
beforeAll(async () => {
  const OHNE = await bauen(false);
  heute = await OHNE.alle();
  await OHNE.db.close();
  A = await bauen(true);
  aus = await A.alle();
  await A.schalte(true); ein = await A.alle();
  // Einstellbar: der GF sonder.antrag_urlaub zurückgeben → geht ; ihr sonder.antrag_krank nehmen → zu.
  const V = Object.fromEntries(VERSUCHE.map((v) => [v[0], v]));
  await A.q("insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung', 'sonder.antrag_urlaub') on conflict do nothing");
  const gegeben = await A.versuch(V["urlaub-genehmigen-gf-ohne"]);
  await A.q("delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = 'sonder.antrag_urlaub'");
  await A.q("delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = 'sonder.antrag_krank'");
  const genommen = await A.versuch(V["krank-genehmigen-gf"]);
  await A.q("insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung', 'sonder.antrag_krank') on conflict do nothing");
  editor = { gegeben, genommen };
  await A.schalte(false);
  rechte = Object.fromEntries((await A.q(`select r.rolle::text r, array_agg(r.permission order by r.permission) p from public.role_permissions r
      where r.permission like 'sonder.antrag_%' or r.permission in ('sonder.woche_abrechnen', 'antraege.vorschuss_entscheiden') group by 1`)).map((x) => [x.r, x.p]));
}, 900_000);
afterAll(async () => { if (A) await A.db.close(); });

describe("C15 · E21 · ⓪ Voraussetzungen", () => {
  it("Typ → Recht ist wörtlich ENTSCHEID_RECHT des Clients (unbekannt → sonder.antrag_sonstige)", () => {
    const logic = fs.readFileSync(path.join(MIG, "..", "..", "src", "modules", "antraege", "logic.js"), "utf8");
    const sql = fs.readFileSync(path.join(MIG, NEU), "utf8");
    const client = {};
    for (const m of logic.matchAll(/(\w+): \["([\w.]+)", \[/g)) client[m[1]] = m[2];
    expect(Object.keys(client).sort()).toEqual(["gespraech", "krank", "sonstige", "tausch", "urlaub", "vorschuss"]);
    for (const [typ, recht] of Object.entries(client)) {
      const explizit = sql.match(new RegExp(`when '${typ}' +then '([\\w.]+)'`));
      expect(explizit ? explizit[1] : sql.match(/else '([\w.]+)' end;/)[1], typ).toBe(recht);
    }
    expect(logic).toMatch(/if \(rechtOderStandard\("sonder\.antrag_sonstige"/);
  });
  it("die Probe-Profile tragen die Rechte, die ihr Kommentar sagt (Saat + Fixture)", () => {
    expect(rechte.geschaeftsfuehrung).toEqual(expect.arrayContaining(["sonder.antrag_krank", "sonder.woche_abrechnen"]));
    for (const p of ["sonder.antrag_urlaub", "sonder.antrag_sonstige"]) expect(rechte.geschaeftsfuehrung, p).not.toContain(p);
    for (const n of ["einsatzleiter", "lohn"]) expect(rechte[n] || [], n).not.toContain("sonder.woche_abrechnen");
  });
  it("heute (ohne die Migration) gehen die Wege auf: die GF entscheidet Urlaub ohne sonder.antrag_urlaub, Lohn und EL rechnen Wochen ab (der Befund)", () => {
    for (const n of ZU) expect(heute[n], n).toBe("ok");
  });
});

describe("C15 · E21 · ① Schalter AUS = heute", () => {
  it("jeder Versuch endet wie ohne die Migration", () => {
    expect(Object.keys(aus).length).toBe(VERSUCHE.length);
    expect(aus).toEqual(heute);
  });
});

describe("C15 · E21 · ② Schalter EIN", () => {
  it("ohne das Typ-Recht bzw. sonder.woche_abrechnen: zu (42501)", () => {
    for (const n of ZU) expect(ein[n], n).toBe("fehler 42501");
  });
  it("alles andere wie heute: mit Recht, kein Entscheid (pruefung, entfallen), neuer Eintrag, anderes Feld, MA, service", () => {
    for (const [n] of VERSUCHE) if (!ZU.includes(n)) expect(ein[n], n).toBe(heute[n]);
    expect(ein["krank-genehmigen-gf"]).toBe("ok");
    expect(ein["urlaub-entfallen-gf-ohne"]).toBe("ok");
    expect(ein["neu-schon-genehmigt-gf-ohne"]).toBe("ok");
    expect(ein["woche-abrechnen-chefin"]).toBe("ok");
  });
});

describe("C15 · E21 · ③ der Schalter", () => {
  it("eine Zeile e21, Standard AUS", async () => {
    expect(await A.q("select tuer, scharf from public.app_state_c15_schalter where tuer = 'e21'")).toEqual([{ tuer: "e21", scharf: false }]);
  });
  it("die Rechte bleiben einstellbar: geben → geht, nehmen → zu", () => {
    expect(editor).toEqual({ gegeben: "ok", genommen: "fehler 42501" });
  });
  it("AUS → EIN → AUS: wieder wie heute", async () => {
    await A.schalte(true); await A.schalte(false);
    expect(await A.alle()).toEqual(heute);
  });
});
