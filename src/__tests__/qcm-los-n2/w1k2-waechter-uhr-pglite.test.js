// ============================================================
//  QCM LOS-N2 · Q-143 (ID W1K.2) — « Cloches automatiques sans navigateur
//  ouvert ». Antwort des Inhabers: « a) Oui, tâche serveur (1–2 jours de
//  travail) ».
//
//  DIESE BANK SPIELT DIE MIGRATION DES DEPOTS, so wie sie geschrieben ist,
//  unter einem echten Postgres (PGlite, im Speicher), auf einem Dekor, das
//  den Zustand der beiden Welten nachstellt: die drei Server-Aufgaben des
//  17./18.07 existieren, pg_cron nicht (PGlite kennt sie nicht), und niemand
//  hat je einen Schalter umgelegt.
//
//  WAS SIE HÄLT:
//   ① Angewendet ändert die Migration NICHTS am Verhalten: der Schalter ist
//      unten, der Tick rendet « aus », keine Aufgabe wird angefasst.
//   ② Schalter oben → die drei Aufgaben laufen, genau einmal, in der
//      Reihenfolge, die sie brauchen (erst die Dokumente, dann die
//      Eskalation), und der Puls hält fest, was jede getan hat.
//   ③ Eine Aufgabe, die wirft, hält die anderen NICHT auf; ihr Grund steht
//      im Puls, und der Lauf heißt « teilweise ».
//   ④ Eine Aufgabe, die es in dieser Welt nicht gibt, ist kein Fehler.
//   ⑤ Der Browser und der Server führen nie dieselbe Glocken-Familie:
//      `uebernommen` ist leer und nimmt nur die vier bekannten Namen.
//   ⑥ Die Türen sind zu: niemand ruft den Tick von außen, der Stand ist
//      lesbar, die Tabelle ist niemandem gegeben.
//   ⑦ Zweimal angewendet ändert sich nichts, und der Schalter bleibt unten.
//
//  WAS DAS DEKOR NACHAHMT (und was diese Bank darum NICHT beweist): die drei
//  Aufgaben sind hier Attrappen, die ihren Aufruf eintragen — ihr Inhalt
//  lebt in ihren eigenen Migrationen und Bänken. pg_cron fehlt; der Block,
//  der den Takt stellt, nimmt darum seinen „absent“-Zweig, und genau das
//  wird geprüft.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const DATEI = "20261031122000_w1k2_waechter_uhr.sql";
const UHR = fs.readFileSync(path.join(MIG, DATEI), "utf8").replace(/\r\n/g, "\n");

/** Das Dekor: die Rollen, die Tabelle der Klassen, und die drei Aufgaben als
 *  Attrappen, die ihren Aufruf in `laeufe` eintragen. */
const DECOR = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  create table public.tabellen_klassen (tabelle text primary key, klasse text not null,
    begruendung text not null, quelle_key text, ordnung int not null default 0,
    geaendert_am timestamptz not null default now());
  create table public.laeufe (nr serial primary key, aufgabe text not null, am timestamptz not null default clock_timestamp());
  create function public.dokumente_ablauf_pruefen() returns jsonb language plpgsql as $f$
    begin insert into public.laeufe (aufgabe) values ('dokumente_ablauf');
      return jsonb_build_object('alerts', 2); end $f$;
  create function public.erinnerungen_verarbeiten() returns int language plpgsql as $f$
    begin insert into public.laeufe (aufgabe) values ('erinnerungen'); return 5; end $f$;
  create function public.event_log_partitionen_vorbereiten(p_monate int default 3) returns void language plpgsql as $f$
    begin insert into public.laeufe (aufgabe) values ('event_log_partitionen'); end $f$;
`;

async function welt({ ohne = [], wirft = [] } = {}) {
  const db = new PGlite();
  await db.exec(DECOR);
  for (const n of ohne) {
    if (n === "event_log_partitionen") await db.exec("drop function public.event_log_partitionen_vorbereiten(int);");
    else if (n === "dokumente_ablauf") await db.exec("drop function public.dokumente_ablauf_pruefen();");
    else await db.exec("drop function public.erinnerungen_verarbeiten();");
  }
  for (const n of wirft) {
    if (n === "erinnerungen")
      await db.exec(`create or replace function public.erinnerungen_verarbeiten() returns int language plpgsql as $f$
        begin insert into public.laeufe (aufgabe) values ('erinnerungen'); raise exception 'Tabelle weg'; end $f$;`);
    if (n === "dokumente_ablauf")
      await db.exec(`create or replace function public.dokumente_ablauf_pruefen() returns jsonb language plpgsql as $f$
        begin insert into public.laeufe (aufgabe) values ('dokumente_ablauf'); raise exception 'Tabelle weg'; end $f$;`);
  }
  await db.exec(UHR);
  return db;
}
const eins = async (db, sql) => (await db.query(sql)).rows[0];
const alle = async (db, sql) => (await db.query(sql)).rows;
const uhr = (db) => eins(db, "select * from public.waechter_uhr where id = 1");
const gelaufen = async (db) => (await alle(db, "select aufgabe from public.laeufe order by nr")).map((r) => r.aufgabe);

// ============================================================
describe("① angewendet ändert sie nichts: der Schalter ist unten", () => {
  let db;
  beforeAll(async () => { db = await welt(); });
  afterAll(async () => { await db.close(); });

  it("die Uhr hat genau eine Zeile, aus, ohne geführte Familie", async () => {
    const u = await uhr(db);
    expect(u.aktiv).toBe(false);
    expect(u.uebernommen).toEqual([]);
    expect(u.letzter_lauf).toBe(null);
    expect((await alle(db, "select id from public.waechter_uhr")).length).toBe(1);
  });

  it("der Tick rendet « aus » und ruft keine einzige Aufgabe", async () => {
    expect((await eins(db, "select public.waechter_uhr_ticken() as v")).v).toBe("aus");
    expect(await gelaufen(db)).toEqual([]);
  });

  it("…und er hat trotzdem geschlagen: der Puls zeigt, dass die Uhr lebt", async () => {
    const u = await uhr(db);
    expect(u.letzter_tick).not.toBe(null);
    expect(u.letzter_lauf).toBe(null);
    expect(u.letzter_lauf_ok).toBe(null);
  });

  it("pg_cron fehlt hier — die Migration nimmt ihren „absent“-Zweig, ohne zu werfen", async () => {
    expect((await alle(db, "select 1 from pg_catalog.pg_extension where extname = 'pg_cron'")).length).toBe(0);
  });
});

// ============================================================
describe("② Schalter oben: die drei Aufgaben laufen", () => {
  let db;
  beforeAll(async () => {
    db = await welt();
    await db.exec("update public.waechter_uhr set aktiv = true where id = 1;");
  });
  afterAll(async () => { await db.close(); });

  it("der Lauf heißt « gelaufen » und jede Aufgabe lief genau einmal", async () => {
    expect((await eins(db, "select public.waechter_uhr_ticken() as v")).v).toBe("gelaufen");
    expect(await gelaufen(db)).toEqual(["dokumente_ablauf", "erinnerungen", "event_log_partitionen"]);
  });

  it("die Reihenfolge ist die, die die Sache braucht: erst anlegen, dann eskalieren", async () => {
    const l = await gelaufen(db);
    expect(l.indexOf("dokumente_ablauf")).toBeLessThan(l.indexOf("erinnerungen"));
  });

  it("der Puls hält fest, was jede getan hat", async () => {
    const u = await uhr(db);
    expect(u.letzter_lauf_ok).toBe(true);
    expect(u.letzter_grund).toBe(null);
    expect(u.letzte_zahlen).toEqual({ dokumente_ablauf: { alerts: 2 }, erinnerungen: 5,
      event_log_partitionen: "ok" });
    expect(u.letzter_lauf).not.toBe(null);
  });

  it("ein zweiter Tick läuft wieder — eine Uhr, die einmal schlägt, ist keine", async () => {
    await db.exec("delete from public.laeufe;");
    expect((await eins(db, "select public.waechter_uhr_ticken() as v")).v).toBe("gelaufen");
    expect((await gelaufen(db)).length).toBe(3);
  });
});

// ============================================================
describe("③ eine Aufgabe, die wirft, hält die anderen nicht auf", () => {
  let db;
  beforeAll(async () => {
    db = await welt({ wirft: ["erinnerungen"] });
    await db.exec("update public.waechter_uhr set aktiv = true where id = 1;");
  });
  afterAll(async () => { await db.close(); });

  it("der Lauf heißt « teilweise », und die beiden anderen sind gelaufen", async () => {
    expect((await eins(db, "select public.waechter_uhr_ticken() as v")).v).toBe("teilweise");
    expect(await gelaufen(db)).toContain("dokumente_ablauf");
    expect(await gelaufen(db)).toContain("event_log_partitionen");
  });

  it("der Grund steht im Puls, beim Namen der Aufgabe", async () => {
    const u = await uhr(db);
    expect(u.letzter_lauf_ok).toBe(false);
    expect(u.letzter_grund).toBe("aufgabe_fehlgeschlagen");
    expect(String(u.letzte_zahlen.erinnerungen)).toMatch(/^fehler: /);
    expect(u.letzte_zahlen.event_log_partitionen).toBe("ok");
  });

  it("die erste, die wirft, verhindert die zweite nicht", async () => {
    const db2 = await welt({ wirft: ["dokumente_ablauf"] });
    await db2.exec("update public.waechter_uhr set aktiv = true where id = 1;");
    expect((await eins(db2, "select public.waechter_uhr_ticken() as v")).v).toBe("teilweise");
    expect(await gelaufen(db2)).toContain("erinnerungen");
    await db2.close();
  });
});

// ============================================================
describe("④ eine Aufgabe, die es nicht gibt, ist kein Fehler", () => {
  it("sie wird als « fehlt » vermerkt, die anderen laufen, der Lauf bleibt gut", async () => {
    const db = await welt({ ohne: ["dokumente_ablauf"] });
    await db.exec("update public.waechter_uhr set aktiv = true where id = 1;");
    expect((await eins(db, "select public.waechter_uhr_ticken() as v")).v).toBe("gelaufen");
    const u = await uhr(db);
    expect(u.letzte_zahlen.dokumente_ablauf).toBe("fehlt");
    expect(u.letzte_zahlen.erinnerungen).toBe(5);
    expect(u.letzter_lauf_ok).toBe(true);
    await db.close();
  });
});

// ============================================================
describe("⑤ Browser und Server führen nie dieselbe Familie", () => {
  let db;
  beforeAll(async () => { db = await welt(); });
  afterAll(async () => { await db.close(); });

  it("heute führt der Server keine: die Liste ist leer", async () => {
    expect((await uhr(db)).uebernommen).toEqual([]);
  });

  it("sie nimmt die vier Namen der Glocken-Präfixe", async () => {
    await db.exec(`update public.waechter_uhr
      set uebernommen = array['ks-beleg-mahnung','uk-bedarf','uk-leerstand','uk-freigabe'] where id = 1;`);
    expect((await uhr(db)).uebernommen).toEqual(["ks-beleg-mahnung", "uk-bedarf", "uk-leerstand", "uk-freigabe"]);
  });

  it("und keinen erfundenen — ein Tippfehler ließe eine Familie doppelt läuten", async () => {
    await expect(db.exec(`update public.waechter_uhr set uebernommen = array['ks-beleg-mahnungen'] where id = 1;`))
      .rejects.toThrow(/waechter_uhr_familien/);
  });

  it("`waechter_uhr_stand()` sagt, was der Browser wissen muss", async () => {
    await db.exec(`update public.waechter_uhr set uebernommen = array['uk-leerstand'], aktiv = true where id = 1;`);
    const s = (await eins(db, "select public.waechter_uhr_stand() as v")).v;
    expect(s.aktiv).toBe(true);
    expect(s.uebernommen).toEqual(["uk-leerstand"]);
    expect(Object.keys(s).sort()).toEqual(["aktiv", "letzter_grund", "letzte_zahlen",
      "letzter_lauf_alter_s", "letzter_lauf_ok", "letzter_tick_alter_s", "uebernommen"].sort());
  });
});

// ============================================================
describe("⑥ die Türen", () => {
  let db;
  beforeAll(async () => { db = await welt(); });
  afterAll(async () => { await db.close(); });

  const darf = async (rolle, was) => (await eins(db,
    `select has_function_privilege('${rolle}', '${was}', 'execute') as v`)).v;

  it("den Tick ruft niemand von außen — auch service_role nicht", async () => {
    for (const r of ["anon", "authenticated", "service_role"])
      expect(await darf(r, "public.waechter_uhr_ticken()"), r).toBe(false);
  });

  it("den Stand liest das angemeldete Konto, anon nicht", async () => {
    expect(await darf("authenticated", "public.waechter_uhr_stand()")).toBe(true);
    expect(await darf("anon", "public.waechter_uhr_stand()")).toBe(false);
  });

  it("die Tabelle selbst ist niemandem gegeben, und RLS ist an", async () => {
    for (const r of ["anon", "authenticated", "service_role"])
      expect((await eins(db, `select has_table_privilege('${r}', 'public.waechter_uhr', 'select') as v`)).v, r).toBe(false);
    expect((await eins(db, `select relrowsecurity as v from pg_catalog.pg_class
      where oid = 'public.waechter_uhr'::regclass`)).v).toBe(true);
  });

  it("die Uhr steht in der Klassen-Tabelle als System-Einstellung", async () => {
    expect((await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'waechter_uhr'")).klasse)
      .toBe("system");
  });
});

// ============================================================
describe("⑦ zweimal angewendet", () => {
  it("ändert nichts, und der Schalter bleibt, wo er war", async () => {
    const db = await welt();
    await db.exec("update public.waechter_uhr set aktiv = true, uebernommen = array['uk-bedarf'] where id = 1;");
    await db.exec(UHR);
    const u = await uhr(db);
    expect(u.aktiv, "ein zweiter Lauf legt den Schalter nicht um").toBe(true);
    expect(u.uebernommen).toEqual(["uk-bedarf"]);
    expect((await alle(db, "select id from public.waechter_uhr")).length).toBe(1);
    expect((await alle(db, "select tabelle from public.tabellen_klassen where tabelle = 'waechter_uhr'")).length).toBe(1);
    await db.close();
  });
});

// ============================================================
describe("⑧ die Hausregeln der Migration", () => {
  it("sie ist NEU und liegt im Block ab 20261031112000", () => {
    expect(DATEI >= "20261031112000").toBe(true);
    expect(fs.existsSync(path.join(MIG, DATEI))).toBe(true);
  });

  it("sie installiert keine Erweiterung — die Uhr des Push hat das am 25.09 getan", () => {
    expect(UHR).not.toMatch(/create extension/i);
  });

  it("sie fasst kein Recht an: kein `role_permissions`, kein Entzug", () => {
    expect(UHR).not.toMatch(/role_permissions/);
    expect(UHR).not.toMatch(/\bdrop (table|column|policy|function)\b/i);
  });

  it("ihre beiden Funktionen sind security definer mit leerem Suchpfad", () => {
    for (const f of ["waechter_uhr_ticken", "waechter_uhr_stand"]) {
      const b = UHR.slice(UHR.indexOf("function public." + f));
      expect(b.slice(0, 400), f).toMatch(/security definer/);
      expect(b.slice(0, 400), f).toMatch(/set search_path = ''/);
    }
  });

  it("sie steht im Manifest als ausstehend, mit ihren Objekten", () => {
    const abw = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "supabase", "baseline",
      "manifest-abweichungen.json"), "utf8"));
    const ids = abw.ausstehend["20261031122000"];
    // 03.11 : seit sie in der Produktion liegt, steht sie im Manifest der Produktion (und « ausstehend » ist geräumt)
    const prod = fs.readFileSync(path.resolve(process.cwd(), "supabase", "baseline", "manifest-produktion.json"), "utf8");
    if (!Array.isArray(ids)) { expect(prod, "weder ausstehend noch in der Produktion").toContain('"20261031122000"'); expect(prod).toMatch(/waechter_uhr_ticken\(\)/); expect(prod).toMatch(/waechter_uhr_stand\(\)/); return; }
    expect(ids).toContain("tabelle:waechter_uhr");
    expect(ids).toContain("funktion:waechter_uhr_ticken()");
    expect(ids).toContain("funktion:waechter_uhr_stand()");
  });
});
