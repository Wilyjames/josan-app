// ============================================================
//  QCM 30.10.2026 · LOS-N1 — DIE SERVERSEITE DER ENTSCHEIDE E1 UND E2,
//  auf PGlite mit ALLEN Migrationen gespielt, durch dieselbe Tür wie die App
//  (`select public.glocke_senden($1::jsonb)` als `authenticated`).
//
//   E1  « Salarié seulement vers la Dispo et vers lui-même ;
//        pas d'écrasement entre expéditeurs »
//        + die benannte Ausnahme der Notfall-Glocke (Auflage des
//          Koordinators, weitergegeben von K1-QCM-LOS-D, #36 20:11Z):
//          « die Notfall-Glocke an den Sakra geht durch, eine andere Glocke
//            an den Sakra wird abgelehnt ».
//   E2  « Cloches « équipe » et « confirmation » en double → L'app seule, et
//        retirer les anciennes cloches du serveur »
//
//  WARUM SERVERSEITIG UND NICHT NUR AUF DEM CLIENT: das Tor des Clients
//  (`absender.js`) ist ein Spiegel. Wer die Tür direkt ruft — ein alter
//  Build, ein zweiter Tab, ein Werkzeug — kommt nur an dieser Funktion
//  vorbei. Deshalb wird HIER gemessen, was wirklich geschrieben wird.
//
//  DATEN ERFUNDEN. Dekor und Reihenfolge der Migrationen: das Modell des
//  Hauses (`_pglite-dekor.js`, dieselbe Quelle wie db-test und db-manifest).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG_E2_DATEI = path.join(process.cwd(), "supabase", "migrations",
  "20261031123601_qcm_e2_glocke_nur_aus_der_app.sql");

const DISPO  = "00000000-0000-4000-8000-00000e100001";   // Einsatzleitung
const DISPO2 = "00000000-0000-4000-8000-00000e100002";   // zweiter Büro-Platz (andere Marke)
const MA1    = "00000000-0000-4000-8000-00000e100003";   // der Salarié
const MA2    = "00000000-0000-4000-8000-00000e100004";   // der Sakra derselben Schicht

let db, M1, M2, B1;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const un = async (sql, p) => (await q(sql, p))[0];
const wert = async (sql, p) => Object.values((await un(sql, p)) || {})[0];
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)",
  [JSON.stringify({ sub, role: "authenticated" })]);
/** `glocke_senden`, genau wie der Client sie ruft. */
const senden = async (liste) => (await un("select public.glocke_senden($1::jsonb) as r", [JSON.stringify(liste)])).r;
/** 07.11.2026 · glocke-droits — ein Sachverhalt im Magasin, wie die App ihn ablegt. */
const sachverhalt = async (key, wert) => {
  const vorher = await wert0("select current_setting('request.jwt.claims', true) as c");
  await db.query("select set_config('request.jwt.claims', '', false)");   // hors session : la pose de l'app, pas le geste testé
  await db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
    [key, JSON.stringify(wert)]);
  await db.query("select set_config('request.jwt.claims', $1, false)", [vorher || ""]);
};
const wert0 = async (sql) => Object.values((await db.query(sql)).rows[0] || {})[0];
/** Eine Woche (packWeek), deren HEUTIGER Tag in Kasten 0 die Zellen `zellen` trägt. */
const heutigeWoche = (zellen) => {
  const berlin = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d);
  const heute = berlin(new Date());
  const wt = (new Date(heute + "T12:00:00Z").getUTCDay() + 6) % 7;
  const montag = berlin(new Date(Date.parse(heute + "T12:00:00Z") - wt * 864e5));
  return { tag: "KW-QCM", monday: new Date(montag + "T00:00:00+01:00").toISOString(), blocks: [{ a: "", t: Array(7).fill("BS QCM"),
    p: zellen.map((z) => Array.from({ length: 7 }, (_, d) => (d === wt ? z : ["", "", "", ""]))) }] };
};
const zeilen = (wo = "true", p = []) =>
  q(`select n.typ, n.an, n.quelle_id, n.absender_id, n.titel, n.text, n.zurueckgezogen_am
       from public.notifications n where ${wo} order by n.typ, n.titel`, p);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec("set timezone to 'UTC'");
  await supabaseTischrechte(db);

  M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-001', 'Erster Mann') returning id");
  M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-002', 'Zweiter Mann') returning id");
  B1 = await wert("insert into public.baustellen (name) values ('BS QCM') returning id");

  await db.exec(`
    insert into auth.users (id, email) values
      ('${DISPO}',  'leitung@beispiel.de'),
      ('${DISPO2}', 'leitung2@beispiel.de'),
      ('${MA1}',    'ma1@beispiel.de'),
      ('${MA2}',    'ma2@beispiel.de');
  `);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'leitung@beispiel.de',  'disposition', 'einsatzleiter', '{}', true, null, null),
      ($2, 'leitung2@beispiel.de', 'disposition', 'einsatzplaner', '{}', true, null, null),
      ($3, 'ma1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-001', $5),
      ($4, 'ma2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-002', $6)`,
    [DISPO, DISPO2, MA1, MA2, M1, M2]);
}, 300000);

afterAll(async () => { if (db) await db.close(); });

beforeEach(async () => {
  await db.exec("delete from public.notifications");
  await db.exec("delete from public.erinnerungen");
  await db.exec("delete from public.zuweisungen");
  await db.exec("delete from public.schichten");
});

// ============================================================
//  E1 ① — das Ziel
// ============================================================
describe("E1 ① der Server zieht die Grenze, nicht nur der Client", () => {
  beforeEach(() => als(MA1));

  it("① die Disposition und er selbst kommen an", async () => {
    const r = await senden([
      { id: "e1:dispo", an: "dispo", typ: "nachricht", titel: "An die Dispo" },
      { id: "e1:dispo-rolle", an: "dispo:einsatzleiter", typ: "nachricht", titel: "An die Leitung" },
      { id: "e1:selbst", an: "ma:MA-001", typ: "nachricht", titel: "An mich" },
    ]);
    expect(r.empfaenger).toBeGreaterThanOrEqual(3);
    const ids = (await zeilen()).map((z) => z.quelle_id);
    expect(new Set(ids)).toEqual(new Set(["e1:dispo", "e1:dispo-rolle", "e1:selbst"]));
  });

  it("② eine SELBST VERFASSTE Glocke an einen Fremden wird VERWEIGERT, und nichts ist geschrieben", async () => {
    await expect(senden([{ id: "e1:fremd", an: "ma:MA-002", typ: "mitteilung", titel: "An den anderen" }]))
      .rejects.toThrow(/der Sachverhalt nennt/);
    await expect(senden([{ id: "e1:fremd2", an: "ma:MA-002", typ: "anschlag", titel: "An den anderen" }]))
      .rejects.toThrow(/der Sachverhalt nennt/);
    expect(await zeilen()).toHaveLength(0);
  });

  it("② bis — was die APP aus dem Sachverhalt adressiert, kommt an (Schichttausch, Fahrgemeinschaft)", async () => {
    /* Server und Client ziehen dieselbe Grenze. Die beiden Familien hat der
       Inhaber selbst bestellt (antraege/repository.js:407, fahrgemeinschaft/
       repository.js:636) — ein Refus hier hielte den Mann an der Straße. */
    /* 07.11.2026 · glocke-droits (Entscheid A) : der Server liest den
       Sachverhalt selbst — ohne ihn kein Versand an einen Kollegen. */
    await expect(senden([{ id: "tausch-anfrage:t1", an: "ma:MA-002", typ: "tausch_anfrage", titel: "Schichttausch" }]))
      .rejects.toThrow(/der Sachverhalt nennt/);
    await sachverhalt("state:sonstige_antraege", { antraege: [
      { id: "t1", typ: "tausch", mitarbeiterId: "MA-001", zielMitarbeiterId: "MA-002", status: "kollege", name: "Erster Mann" }] });
    await sachverhalt("state:fahrgemeinschaft", { fahrten: [
      { id: "f1", fahrer: { maId: "MA-002" }, mitfahrer: [{ maId: "MA-001" }], baustelle: "BS QCM", datum: "2026-11-09" }] });
    const r = await senden([
      { id: "tausch-anfrage:t1", an: "ma:MA-002", typ: "tausch_anfrage", titel: "Schichttausch" },
      { id: "fg-empfang:f1:MA-001", an: "ma:MA-002", typ: "fahrgemeinschaft_empfang", titel: "Mitfahrer bestätigt" },
    ]);
    expect(r.empfaenger).toBeGreaterThanOrEqual(2);
    expect((await zeilen()).map((z) => z.typ).sort())
      .toEqual(["fahrgemeinschaft_empfang", "tausch_anfrage"]);
  });

  it("③ ein Konto, der Rundruf und eine unbekannte Adressform werden VERWEIGERT", async () => {
    await expect(senden([{ id: "e1:konto", an: "konto:" + DISPO, typ: "nachricht", titel: "An ein Konto" }]))
      .rejects.toThrow(/Keine Berechtigung/);
    await expect(senden([{ id: "e1:alle", an: "ma:*", typ: "nachricht", titel: "An alle" }]))
      .rejects.toThrow(/Keine Berechtigung/);
    await expect(senden([{ id: "e1:form", an: "chat:k1", typ: "nachricht", titel: "Falsche Form" }]))
      .rejects.toThrow(/Keine Berechtigung/);
    expect(await zeilen()).toHaveLength(0);
  });

  it("④ die BENANNTE AUSNAHME: die Notfall-Glocke an den Sakra geht durch, eine selbst verfasste an ihn nicht", async () => {
    /* 07.11.2026 · glocke-droits (Entscheid A) : nur an den Sakra, den der
       Server im Plan von heute neben dem Melder findet. */
    await expect(senden([{ id: "ma-notfall:MA-001", an: "ma:MA-002",
      typ: "ma_notfall", prioritaet: "kritisch", titel: "Notfall auf der Schicht" }])).rejects.toThrow(/der Sachverhalt nennt/);
    await sachverhalt("plan:week:KW-QCM", heutigeWoche([["150 SA", "Zweiter Mann", "", "", "MA-002", ""], ["300 SAS", "Erster Mann", "", "", "MA-001", ""]]));
    const r = await senden([{ id: "ma-notfall:MA-001", an: "ma:MA-002",
      typ: "ma_notfall", prioritaet: "kritisch", titel: "Notfall auf der Schicht" }]);
    expect(r.empfaenger).toBe(1);
    expect((await zeilen())[0]).toMatchObject({ typ: "ma_notfall", an: "ma:MA-002" });
    await expect(senden([{ id: "nicht-notfall:MA-001", an: "ma:MA-002",
      typ: "mitteilung", titel: "Nur so" }])).rejects.toThrow(/der Sachverhalt nennt/);
    expect(await zeilen()).toHaveLength(1);
  });

  it("⑤ die Ausnahme öffnet keinen Rundruf und kein Konto", async () => {
    await expect(senden([{ id: "notfall-alle", an: "ma:*", typ: "ma_notfall", titel: "Notfall" }]))
      .rejects.toThrow(/Keine Berechtigung/);
    await expect(senden([{ id: "notfall-konto", an: "konto:" + DISPO, typ: "ma_notfall", titel: "Notfall" }]))
      .rejects.toThrow(/Keine Berechtigung/);
  });

  it("⑥ das Büro verliert nichts — es schickt weiter an jeden", async () => {
    await als(DISPO);
    const r = await senden([
      { id: "buero:ma", an: "ma:MA-002", typ: "schicht_zuweisung", titel: "Neue Schicht" },
      { id: "buero:konto", an: "konto:" + MA1, typ: "nachricht", titel: "An ein Konto" },
    ]);
    expect(r.empfaenger).toBeGreaterThanOrEqual(2);
  });
});

// ============================================================
//  E1 ② — kein Überschreiben zwischen Absendern
// ============================================================
describe("E1 ② die Glocke des einen wird nicht zur Glocke des anderen", () => {
  it("⑦ ein Mitarbeiter überschreibt die Glocke des Büros NICHT, und der Refus wird genannt", async () => {
    await als(DISPO);
    await senden([{ id: "gemeinsam:1", an: "ma:MA-001", typ: "nachricht",
      titel: "Vom Büro", text: "der erste Satz" }]);
    const vorher = await zeilen("n.quelle_id = 'gemeinsam:1'");
    expect(vorher).toHaveLength(1);

    await als(MA1);
    const r = await senden([{ id: "gemeinsam:1", an: "ma:MA-001", typ: "nachricht",
      titel: "Vom Mitarbeiter", text: "der zweite Satz" }]);
    expect(r.fremder_absender).toEqual(["gemeinsam:1"]);
    const nachher = await zeilen("n.quelle_id = 'gemeinsam:1'");
    expect(nachher).toHaveLength(1);
    expect(nachher[0].titel).toBe("Vom Büro");
    expect(nachher[0].text).toBe("der erste Satz");
    expect(nachher[0].absender_id).toBe(DISPO);
  });

  it("⑧ und das Büro übernimmt die Glocke eines Mitarbeiters nicht", async () => {
    await als(MA1);
    await senden([{ id: "meine:MA-001", an: "dispo:einsatzleiter", typ: "nachricht",
      titel: "Vom Mann", text: "mein Satz" }]);
    await als(DISPO);
    const r = await senden([{ id: "meine:MA-001", an: "dispo:einsatzleiter", typ: "nachricht",
      titel: "Vom Büro", text: "anderer Satz" }]);
    expect(r.fremder_absender).toEqual(["meine:MA-001"]);
    const z = await zeilen("n.quelle_id = 'meine:MA-001'");
    expect(z[0].titel).toBe("Vom Mann");
    expect(z[0].absender_id).toBe(MA1);
  });

  it("⑨ seine EIGENE Glocke schreibt er weiter fort — die Regel ist kein Maulkorb", async () => {
    await als(MA1);
    await senden([{ id: "meine:MA-001", an: "dispo", typ: "nachricht", titel: "Erst so" }]);
    const r = await senden([{ id: "meine:MA-001", an: "dispo", typ: "nachricht", titel: "Dann so" }]);
    expect(r.fremder_absender).toEqual([]);
    const z = await zeilen("n.quelle_id = 'meine:MA-001'");
    expect(z[0].titel).toBe("Dann so");
  });

  it("⑩ die Haus-Glocken der Wächter behalten ihre Bauart: zwei Büro-Plätze, eine Glocke", async () => {
    await als(DISPO);
    await senden([{ id: "fz-tuev:FZ1:2026-12-31:60", an: "dispo",
      typ: "fz_tuev", titel: "TÜV-Termin planen", text: "B-JS 1 — TÜV läuft ab" }]);
    const vorher = await zeilen("n.quelle_id like 'fz-tuev:%'");
    expect(vorher).toHaveLength(2);                 // beide Büro-Plätze lesen sie
    await als(DISPO2);
    const r = await senden([{ id: "fz-tuev:FZ1:2026-12-31:60", an: "dispo",
      typ: "fz_tuev", titel: "TÜV läuft JETZT ab", text: "B-JS 1 — TÜV läuft ab" }]);
    expect(r.fremder_absender).toEqual([]);
    const z = await zeilen("n.quelle_id like 'fz-tuev:%'");
    expect(z).toHaveLength(2);
    expect(z.map((x) => x.titel)).toEqual(["TÜV läuft JETZT ab", "TÜV läuft JETZT ab"]);
  });
});

// ============================================================
//  E2 — « L'app seule, et retirer les anciennes cloches du serveur »
// ============================================================
describe("E2 der Trigger schickt die doppelten Glocken nicht mehr", () => {
  const schicht = () => wert(
    `insert into public.schichten (baustelle_id, datum, von, bis, typ)
     values ($1, current_date + 7, time '07:00', time '15:00', 'Tagschicht') returning id`, [B1]);

  it("⑪ eine neue Zuweisung „offen\" schickt KEINE `schicht_zuweisung` mehr — die Relance bleibt", async () => {
    const S = await schicht();
    const Z = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [S, M2]);
    expect(await zeilen("n.typ = 'schicht_zuweisung'")).toHaveLength(0);
    const rel = await q(`select aktiv from public.erinnerungen
      where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = $1`, [Z]);
    expect(rel).toHaveLength(1);
    expect(rel[0].aktiv).toBe(true);
  });

  it("⑫ die Antwort des Mannes schickt KEINE `zuweisung_status` mehr, und die Relance geht aus", async () => {
    const S = await schicht();
    const Z = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [S, M2]);
    await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 1 where id = $1`, [Z]);
    expect(await zeilen("n.typ = 'zuweisung_status'")).toHaveLength(0);
    const rel = await q(`select aktiv from public.erinnerungen where ref_id = $1`, [Z]);
    expect(rel.every((r) => r.aktiv === false)).toBe(true);
  });

  it("⑬ eine geänderte Schicht schickt KEINE `schicht_geaendert` mehr, und die Relance wird neu gesetzt", async () => {
    const S = await schicht();
    const Z = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [S, M2]);
    await db.query(`update public.erinnerungen set aktiv = false where ref_id = $1`, [Z]);
    await db.query(`update public.schichten set von = time '13:00' where id = $1`, [S]);
    expect(await zeilen("n.typ = 'schicht_geaendert'")).toHaveLength(0);
    const rel = await q(`select aktiv from public.erinnerungen where ref_id = $1 and aktiv`, [Z]);
    expect(rel.length).toBeGreaterThanOrEqual(1);
  });

  // AUD E6 ⑤ (05.11.2026, Entscheid des Inhabers « une cloche par fait », 20261105040400) : die dritte
  // Familie, die QCM E2 bewusst stehen liess, fällt jetzt auch — die App sendet « Baustelle storniert »
  // (stornoNotifikationen, mit Ziel) ; der Server löscht nur noch die Relance.
  it("⑭ die dritte Familie (seit AUD E6 ⑤): eine stornierte Baustelle klingelt nur noch aus der App, die Relance erlischt", async () => {
    const S = await schicht();
    const Z = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [S, M2]);
    await db.query(`update public.schichten set status = 'storniert' where id = $1`, [S]);
    expect(await zeilen("n.typ = 'schicht_storniert'")).toHaveLength(0);
    expect(await q(`select 1 from public.erinnerungen where ref_id = $1 and aktiv`, [Z])).toHaveLength(0);
  });

  it("⑮ und die App selbst klingelt weiter — „l'app seule\" heißt nicht „niemand\"", async () => {
    await als(DISPO);
    const r = await senden([{ id: "schicht-zuweisung:MA-002:w1:b0:t0", an: "ma:MA-002",
      typ: "schicht_zuweisung", prioritaet: "wichtig", titel: "Neue Schicht zugewiesen" }]);
    expect(r.empfaenger).toBe(1);
    expect(await zeilen("n.typ = 'schicht_zuweisung'")).toHaveLength(1);
  });
});

describe("E2 die alten Server-Glocken werden zurückgezogen — und nur sie", () => {
  it("⑯ der Datenschritt der Migration trifft die drei Familien des Servers, nicht die Glocken der App", async () => {
    const text = fs.readFileSync(MIG_E2_DATEI, "utf8");
    const i = text.indexOf("do $$");
    expect(i, "der Datenschritt steht in der Migration").toBeGreaterThan(0);
    const schritt = text.slice(i);

    // drei Glocken des SERVERS (ref_tabelle gesetzt, kein Absender) …
    await db.query(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, ref_tabelle, ref_id)
      values ($1, 'schicht_zuweisung', 'wichtig', 'Alt 1', 'zuweisungen', gen_random_uuid()),
             ($1, 'schicht_geaendert', 'wichtig', 'Alt 2', 'zuweisungen', gen_random_uuid()),
             ($1, 'zuweisung_status',  'info',    'Alt 3', 'zuweisungen', gen_random_uuid())`, [DISPO]);
    // … eine Glocke der APP (Absender gesetzt, Kennung gesetzt) …
    await db.query(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id, absender_id)
      values ($1, 'schicht_zuweisung', 'wichtig', 'Aus der App', 'schicht-zuweisung:MA-002:x', $1)`, [DISPO]);
    // … und eine Glocke der dritten Familie, die bleiben MUSS.
    await db.query(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, ref_tabelle, ref_id)
      values ($1, 'schicht_storniert', 'wichtig', 'Storno', 'zuweisungen', gen_random_uuid())`, [DISPO]);

    await db.exec(schritt);

    const weg = await zeilen("n.zurueckgezogen_am is not null");
    expect(weg.map((z) => z.titel)).toEqual(["Alt 2", "Alt 1", "Alt 3"]);
    const bleibt = await zeilen("n.zurueckgezogen_am is null");
    expect(bleibt.map((z) => z.titel).sort()).toEqual(["Aus der App", "Storno"]);
    // nichts ist gelöscht
    expect(await wert("select count(*)::int as n from public.notifications")).toBe(5);
    // und ein zweiter Lauf findet nichts mehr
    const vorher = await wert("select count(*)::int as n from public.notifications where zurueckgezogen_am is not null");
    await db.exec(schritt);
    expect(await wert("select count(*)::int as n from public.notifications where zurueckgezogen_am is not null")).toBe(vorher);
  });
});
