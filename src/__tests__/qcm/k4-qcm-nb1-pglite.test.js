// ============================================================
//  30.10.2026 · QCM LOS-NB1 — die drei Fälle, die AM SERVER entschieden
//  werden : K26.7d (wer sieht Notenpunkte je Person), K27.15b (der Maßstab
//  verlässt die MA-App, der Server rechnet) und K27.6b (das Korrekturrecht
//  wird auch am Server geprüft).
//  PGlite mit ALLEN Migrationen und der Saat, wie `supabase db reset`.
//  Jeder `describe` trägt den WORTLAUT der Inhaber-Antwort.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { puenktlichkeitDelta } from "../../modules/notation/logic.js";

const U = (i) => `00000000-0000-4000-8000-0000000d27${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, U(i)]));
const MA1 = U(80);

// Die ZEHN Profile ohne Menü Notation, die die Frage K26.7d namentlich nennt.
const ZEHN = ["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark",
  "verwaltung", "lohn", "material", "lnb", "projektmanager"];

const WERT = () => ({
  bewertungEreignisse: [
    { id: "e1", mitarbeiterId: "ma-1", quelle: "stellungnahme", delta: -5, notiz: "intern", createdAt: "2026-10-01" },
    { id: "e2", mitarbeiterId: "ma-1", quelle: "manuell", delta: -3, notiz: "auch intern", createdAt: "2026-10-02" },
  ],
  stellungnahmen: [],
  regeln: null,
  notenVorschlaege: [{ id: "v1", mitarbeiterId: "ma-1", quelle: "puenktlichkeit",
    status: "vorgeschlagen", minutenVerspaetung: 40, delta: 99,
    refTabelle: "checkins", refId: "c1" }],
});

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await q("select set_config('request.jwt.claims', '', false)");
  }
}
const roh = async () => JSON.parse((await q("select value from public.app_state where key = 'state:notation'"))[0].value);
const setze = async (wert) => q(
  "insert into public.app_state (key, value, version) values ('state:notation', $1, 1) on conflict (key) do update set value = excluded.value",
  [JSON.stringify(wert)]);
/** Was DIESES Konto von der Zeile sieht : die ganze Zeile, oder die Projektion. */
const sicht = (sub) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = 'state:notation'");
  if (z.length) return { ganz: true, wert: JSON.parse(z[0].value) };
  const e = (await q("select public.app_state_eigen_lesen('state:notation') e"))[0].e;
  return { ganz: false, wert: e && e.value != null ? JSON.parse(e.value) : null };
});
/** Eine Schreibung durch das Tor der Zeile. „0 Zeilen" = die RLS hat geschwiegen. */
const schreib = (sub, wert) => als(sub, async () => {
  try {
    const r = await q("update public.app_state set value = $1 where key = 'state:notation' returning key",
      [JSON.stringify(wert)]);
    return r.length ? "ok" : "stumm";
  } catch (e) { return "FEHLER: " + e.message; }
});
const darf = (sub, recht) => als(sub, async () => (await q("select public.authorize($1) ok", [recht]))[0].ok);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const ma = await q(`insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1') returning id, source_key`);
  await q("insert into auth.users (id, email) values ($1, $2)", [MA1, "ma-1@nb1.invalid"]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'ma-1', 'Anna Muster')",
    [MA1, "ma-1@nb1.invalid"]);
  await q("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [MA1, ma[0].id]);
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@nb1.invalid"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)",
      [KONTO[d], d + "@nb1.invalid", d]);
  }
  await setze(WERT());
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

// ------------------------------------------------------------
describe("K26.7d — « Non : leur donner seulement un résumé sans détail par personne (⚠ retrait de vue) »", () => {
  it("① die Projektion gibt eine ZUSAMMENFASSUNG : Anzahl und Datum, kein Name, keine Quelle, kein Delta", async () => {
    const v = (await sicht(KONTO.material)).wert;
    expect(v.bewertungEreignisse.length, "gezählt und datiert wird weiter").toBe(2);
    for (const e of v.bewertungEreignisse) {
      expect(Object.keys(e).sort()).toEqual(["createdAt", "id"]);
    }
  });

  it("② kein einziges der verschwiegenen Felder reist mehr mit", async () => {
    const v = (await sicht(KONTO.material)).wert;
    const verboten = ["mitarbeiterId", "maId", "maName", "quelle", "delta", "refTabelle", "refId", "erstelltVon", "notiz"];
    for (const f of verboten) {
      expect(v.bewertungEreignisse.some((e) => f in e), `« ${f} » darf nicht mehr mitreisen`).toBe(false);
    }
  });

  it("③ neun der zehn benannten Profile bekommen nur noch die Zusammenfassung", async () => {
    const ganz = [];
    for (const d of ZEHN) {
      const s = await sicht(KONTO[d]);
      if (s.ganz) { ganz.push(d); continue; }
      for (const e of s.wert.bewertungEreignisse) expect(Object.keys(e).sort(), d).toEqual(["createdAt", "id"]);
    }
    // ENTSCHIEDEN : « lohn » liest die Zeile weiter GANZ, über zwei BENANNTE
    // Ausnahmen der Lesematrix (`schreiben.durchfuehrung` bucht Bewertungen,
    // `schreiben.abschluss` archiviert alle Bücher). Die Antwort sagt
    // « retrait de VUE », nicht « retrait de droit » — und ein bestehendes
    // Recht ändert sich nur, wenn die Antwort es ausdrücklich sagt.
    expect(ganz, "genau eine benannte Ausnahme, und es ist der Lohn").toEqual(["lohn"]);
    expect(await darf(KONTO.lohn, "schreiben.abschluss")).toBe(true);
    expect(await darf(KONTO.lohn, "notation.daten_lesen")).toBe(false);
  });

  it("④ wer das Menü Notation hat, liest weiter alles — die Sicht wird NUR dort entzogen, wo sie nichts zu suchen hat", async () => {
    const s = await sicht(KONTO.einsatzleiter);
    expect(s.ganz).toBe(true);
    expect(s.wert.bewertungEreignisse[0].delta).toBe(-5);
    expect(s.wert.bewertungEreignisse[0].mitarbeiterId).toBe("ma-1");
  });

  it("⑤ die Erklärung des Rechts sagt dasselbe wie die Projektion — eine zweite Wahrheit wäre die falsche", async () => {
    const e = (await q("select erklaerung e from public.rechte_katalog where recht = 'notation.daten_lesen'"))[0].e;
    expect(e).toMatch(/ZUSAMMENFASSUNG/);
    expect(e).toMatch(/keine Notenpunkte je Person/);
  });
});

// ------------------------------------------------------------
describe("K27.15b — « Calculer au serveur et ne plus envoyer le barème »", () => {
  it("① « ne plus envoyer le barème » : die MA-Sicht trägt `regeln` nicht mehr", async () => {
    const teile = (await q("select spec -> 'teile' t from public.app_state_eigen_spec where grundschluessel = 'state:notation'"))[0].t;
    expect(teile.some((x) => x.feld === "regeln"), "der Maßstab ist aus der MA-Spezifikation heraus").toBe(false);
    // und die anderen Teile sind unberührt : die Stellungnahmen und die eigenen Vorschläge bleiben
    expect(teile.map((x) => x.feld).sort()).toEqual(["notenVorschlaege", "stellungnahmen"]);
    const v = (await sicht(MA1)).wert;
    expect(v, "der MA liest seine Zeile").toBeTruthy();
    expect("regeln" in v, "kein Maßstab im Telefon").toBe(false);
    expect("bewertungEreignisse" in v, "und keine Note (K27.15)").toBe(false);
  });

  it("② « calculer au serveur » : das Delta eines offenen Vorschlags wird nachgerechnet, was der Browser auch schickt", async () => {
    await setze(WERT());                       // delta: 99, 40 Minuten zu spät
    expect(await schreib(KONTO.einsatzleiter, WERT())).toBe("ok");
    const S = await roh();
    expect(S.notenVorschlaege[0].delta, "der Server rechnet, nicht das Telefon").toBe(-5);
    expect(S.notenVorschlaege[0].delta).toBe(puenktlichkeitDelta(40, null));
  });

  it("③ die Server-Rechnung ist der Spiegel der Hausregel — Stufe für Stufe", async () => {
    for (const [min, soll] of [[0, 1], [-5, 1], [3, 0], [5, 0], [10, -2], [15, -2], [40, -5]]) {
      const d = (await q("select public.notation_puenktlichkeit_delta(null, $1) d", [String(min)]))[0].d;
      expect(Number(d), `${min} Minuten`).toBe(puenktlichkeitDelta(min, null));
      expect(Number(d), `${min} Minuten (Wortlaut)`).toBe(soll);
    }
  });

  it("④ ein abgeschalteter Maßstab schaltet die Rechnung ab, ein UNLESBARER fällt auf den Standard zurück", async () => {
    const aus = (await q(`select public.notation_puenktlichkeit_delta('{"aktiv":{"puenktlichkeit":false}}'::jsonb, '40') d`))[0].d;
    expect(Number(aus), "aktiv:false → 0").toBe(0);
    const kaputt = (await q(`select public.notation_puenktlichkeit_delta('{"puenktlichkeit":{"starkDelta":"x"}}'::jsonb, '40') d`))[0].d;
    expect(Number(kaputt), "unlesbares Feld → Standard, nicht null").toBe(-5);
    const haus = (await q(`select public.notation_puenktlichkeit_delta('{"puenktlichkeit":{"starkDelta":-9}}'::jsonb, '40') d`))[0].d;
    expect(Number(haus), "der Maßstab des Hauses gilt").toBe(-9);
  });

  it("⑤ ein ENTSCHIEDENER Punkt wird NICHT nachgerechnet (K27.5) und ein angenommener Vorschlag auch nicht", async () => {
    const w = WERT();
    w.notenVorschlaege.push({ id: "v2", mitarbeiterId: "ma-1", quelle: "puenktlichkeit",
      status: "angenommen", minutenVerspaetung: 40, delta: -2, refTabelle: "checkins", refId: "c2" });
    await setze(w);
    expect(await schreib(KONTO.einsatzleiter, w)).toBe("ok");
    const S = await roh();
    expect(S.bewertungEreignisse.map((e) => e.delta), "die Vergangenheit bleibt").toEqual([-5, -3]);
    expect(S.notenVorschlaege.find((x) => x.id === "v2").delta,
      "ein angenommener Punkt ist entschieden — er wird nicht neu gerechnet").toBe(-2);
  });
});

// ------------------------------------------------------------
describe("K27.6b — « Non, vérifier aussi au serveur »", () => {
  it("① der Lohn schreibt die Zeile, hat aber das Korrekturrecht nicht — genau der gemessene Fall", async () => {
    expect(await darf(KONTO.lohn, "sonder.note_korrigieren")).toBe(false);
    await setze(WERT());
    expect(await schreib(KONTO.lohn, WERT()), "schreiben darf er").toBe("ok");
  });

  it("② ohne das Recht verschwindet kein gespeicherter Punkt", async () => {
    await setze(WERT());
    const w = WERT();
    w.bewertungEreignisse = w.bewertungEreignisse.filter((e) => e.id !== "e1");
    const r = await schreib(KONTO.lohn, w);
    expect(r).toMatch(/^FEHLER/);
    expect(r).toMatch(/Note korrigieren/);
    expect((await roh()).bewertungEreignisse.map((e) => e.id), "nichts wurde geschrieben").toEqual(["e1", "e2"]);
  });

  it("③ ohne das Recht ändert sich auch kein Delta — ein umgeschriebener Punkt ist derselbe Vorgang", async () => {
    await setze(WERT());
    const w = WERT();
    w.bewertungEreignisse[0].delta = -1;
    expect(await schreib(KONTO.lohn, w)).toMatch(/Note korrigieren/);
    expect((await roh()).bewertungEreignisse[0].delta).toBe(-5);
  });

  it("④ einen NEUEN Punkt buchen ist keine Korrektur — das bleibt ihm erlaubt", async () => {
    await setze(WERT());
    const w = WERT();
    w.bewertungEreignisse.push({ id: "e3", mitarbeiterId: "ma-1", quelle: "manuell",
      delta: -2, notiz: "neu", createdAt: "2026-10-03" });
    expect(await schreib(KONTO.lohn, w)).toBe("ok");
    expect((await roh()).bewertungEreignisse.map((e) => e.id)).toEqual(["e1", "e2", "e3"]);
  });

  it("⑤ wer das Recht HAT, korrigiert — die Wache ist ein Recht, keine Sperre", async () => {
    await setze(WERT());
    expect(await darf(KONTO.einsatzleiter, "sonder.note_korrigieren")).toBe(true);
    const w = WERT();
    w.bewertungEreignisse = w.bewertungEreignisse.filter((e) => e.id !== "e1");
    expect(await schreib(KONTO.einsatzleiter, w)).toBe("ok");
    expect((await roh()).bewertungEreignisse.map((e) => e.id)).toEqual(["e2"]);
  });

  it("⑥ die ganze Zeile zu löschen nimmt jeden Punkt weg — und die Zeile überlebt es", async () => {
    await setze(WERT());
    // GEMESSEN, nicht angenommen : welche Wache zuerst spricht. Für den Lohn
    // ist es die RLS — er hat auf `app_state` gar kein Löschrecht, die
    // Löschung trifft also 0 Zeilen und wirft nichts. Die Wache von K27.6b
    // ist das ZWEITE Schloss, für jeden Weg, der überhaupt löschen dürfte.
    const r = await als(KONTO.lohn, async () => {
      try { return { zeilen: (await q("delete from public.app_state where key = 'state:notation' returning key")).length }; }
      catch (e) { return { fehler: e.message }; }
    });
    expect(r.fehler ? r.fehler : `0 Zeilen (RLS), gelöscht: ${r.zeilen}`).toMatch(/Note korrigieren|0 Zeilen \(RLS\), gelöscht: 0/);
    expect((await roh()).bewertungEreignisse.length, "die Punkte sind noch da").toBe(2);
  });

  it("⑦ die Wache urteilt über den UNTERSCHIED, nicht über die Zeile : dieselbe Schreibung zweimal passt", async () => {
    await setze(WERT());
    expect(await schreib(KONTO.lohn, WERT())).toBe("ok");
    expect(await schreib(KONTO.lohn, WERT())).toBe("ok");
  });

  it("⑧ der DEMO-Raum ist nicht das Buch : dort leert das Haus im Ganzen, und die Wache schweigt", async () => {
    // Gemessen, weil es mich einen Nachbarn gekostet hat : mit der Wache auch
    // auf `demo:state:notation` wies sie `demoRaumLeeren` ab, die jede
    // `demo:`-Zeile auf `null` setzt — ein Übungsraum, der die Übung
    // verhindert. Der Entscheid schützt die ECHTE Note.
    await q(`insert into public.app_state (key, value, version) values ('demo:state:notation', $1, 1)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify(WERT())]);
    const r = await als(KONTO.einsatzleiter, async () => {
      try { return (await q("update public.app_state set value = 'null' where key = 'demo:state:notation' returning key")).length ? "ok" : "stumm"; }
      catch (e) { return "FEHLER: " + e.message; }
    });
    expect(r, "der Demo-Raum lässt sich leeren").toBe("ok");
    // … und das echte Buch ist davon unberührt geblieben.
    expect((await roh()).bewertungEreignisse.length).toBeGreaterThan(0);
  });
});
