// ============================================================
//  07.11.2026 · T2-k — DIE ANFORDERUNG (v13) UNTER EINEM ECHTEN POSTGRES.
//  Die Disposition stellt eine Anforderung (7 Typen, Frist PFLICHT) an
//  Mitarbeiter ; jeder antwortet für sich ; « Erinnern » klingelt (Glocke +
//  Push) nur bei denen ohne Antwort und zählt die Relancen ; die
//  Auto-Erinnerung (2 h vor der Frist, dann einmal nach der Frist) läuft nur
//  als Server ; « Für dich » bekommt die Fälligkeit VOM SERVER, zur Lesezeit
//  neu gerechnet (Dringend / Heute & morgen / Später). Nie das Wort « Aufgabe »
//  beim Mitarbeiter. Rot ohne 20261108203000. Alles ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, KONTEN, T2K } from "./_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

let db;
const stellen = (args) => eins(db, "select public.team_anforderung_stellen($1, $2, $3::timestamptz, $4::text[], $5::jsonb) as r",
  [args.id, args.typ, args.frist, args.an, JSON.stringify(args.details || {})]).then((x) => x.r);
const inStunden = (h) => new Date(Date.now() + h * 3600e3).toISOString();
const glocken = (wer) => db.query("select typ, titel, text, quelle_id from public.notifications where empfaenger_id = $1 order by created_at, quelle_id", [KONTEN[wer].sub]).then((r) => r.rows);

beforeAll(async () => {
  expect(migrationsListe()).toContain(T2K);
  db = await weltAufbauen();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("T2-k · Anforderung stellen", () => {
  it("ein aktives Dispo-Konto stellt eine Anforderung an zwei Mitarbeiter, je eine Zeile, je eine Glocke", async () => {
    const r = await als(db, "tom", () => stellen({ id: "anf-1", typ: "ln_anfordern", frist: inStunden(30),
      an: [KONTEN.anna.sub, "ma:ben-b"], details: { text: "LN KW 45 bitte", bezug: { baustelle: "BS-014" }, geheim: "weg" } }));
    expect(r).toMatchObject({ id: "anf-1", neu: true, empfaenger: 2 });
    expect(r.ohne_konto).toEqual([]);
    const a = await eins(db, "select von, typ, details from public.team_anforderung where id = 'anf-1'");
    expect(a.von).toBe(KONTEN.tom.sub);
    expect(a.details).toEqual({ text: "LN KW 45 bitte", bezug: { baustelle: "BS-014" } });   // liste blanche
    const g = await glocken("anna");
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ typ: "team_anforderung", titel: "Neue Anfrage der Disposition" });
    expect(g[0].text).toContain("Leistungsnachweis");
    expect(JSON.stringify(g)).not.toMatch(/Aufgabe/);
    expect(JSON.stringify(g)).not.toContain("LN KW 45");          // nie der Text in der Glocke
  });

  it("dieselbe Id zweimal = eine Anforderung, keine zweite Glocke", async () => {
    const r = await als(db, "tom", () => stellen({ id: "anf-1", typ: "ln_anfordern", frist: inStunden(30), an: [KONTEN.anna.sub] }));
    expect(r).toMatchObject({ id: "anf-1", neu: false });
    expect(await glocken("anna")).toHaveLength(1);
  });

  it("Frist PFLICHT und in der Zukunft ; Typ aus den sieben ; mindestens ein Empfänger", async () => {
    expect(await als(db, "tom", () => code(stellen({ id: "x1", typ: "ln_anfordern", frist: null, an: [KONTEN.anna.sub] })))).toBe("22023");
    expect(await als(db, "tom", () => code(stellen({ id: "x2", typ: "ln_anfordern", frist: inStunden(-3), an: [KONTEN.anna.sub] })))).toBe("22023");
    expect(await als(db, "tom", () => code(stellen({ id: "x3", typ: "aufgabe", frist: inStunden(3), an: [KONTEN.anna.sub] })))).toBe("22023");
    expect(await als(db, "tom", () => code(stellen({ id: "x4", typ: "ln_anfordern", frist: inStunden(3), an: [] })))).toBe("22023");
    expect(await als(db, "tom", () => code(stellen({ id: "x5", typ: "checkliste", frist: inStunden(3), an: [KONTEN.anna.sub], details: { punkte: [] } })))).toBe("22023");
  });

  it("ein Dispo-Konto, ein deaktivierter oder ein Testkonto-Empfänger zählt nicht ; ein MA ohne Konto kommt in ohne_konto", async () => {
    const r = await als(db, "tom", () => stellen({ id: "anf-2", typ: "verfuegbarkeit_abfragen", frist: inStunden(50),
      an: [KONTEN.eva.sub, KONTEN.cem.sub, "ma:niemand", "ma:ben-b"] }));
    expect(r).toMatchObject({ neu: true, empfaenger: 1 });
    expect(r.ohne_konto.sort()).toEqual([KONTEN.cem.sub, KONTEN.eva.sub, "ma:niemand"].sort());
    expect(await glocken("cem")).toHaveLength(0);
  });

  it("Mitarbeiter, deaktiviertes Konto, Testkonto und anon stellen NICHTS", async () => {
    for (const wer of ["anna", "alt", "probe"]) {
      expect(await als(db, wer, () => code(stellen({ id: "nein-" + wer, typ: "ln_anfordern", frist: inStunden(5), an: [KONTEN.ben.sub] })))).toBe("42501");
    }
    expect(await als(db, null, () => code(stellen({ id: "nein-anon", typ: "ln_anfordern", frist: inStunden(5), an: [KONTEN.ben.sub] })))).toBe("42501");
    expect((await eins(db, "select count(*)::int as n from public.team_anforderung where id like 'nein-%'")).n).toBe(0);
  });
});

describe("T2-k · Antwort je Empfänger, Lesen", () => {
  it("der Mitarbeiter antwortet NUR für sich ; die Dispo sieht « 1 von 2 erledigt »", async () => {
    const r = await als(db, "anna", () => eins(db, "select public.team_anforderung_antworten('anf-1', $1::jsonb) as r",
      [JSON.stringify({ beleg: "datei-123", text: "hochgeladen", fremd: 1 })]));
    expect(r.r).toMatchObject({ status: "erledigt" });
    const d = (await als(db, "eva", () => eins(db, "select public.team_anforderungen_lesen() as r"))).r;
    const a1 = d.anforderungen.find((x) => x.id === "anf-1");
    expect(a1).toMatchObject({ erledigt: 1, gesamt: 2, typ: "ln_anfordern", von_name: "Tom" });
    const anna = a1.empfaenger.find((e) => e.profil === KONTEN.anna.sub);
    expect(anna).toMatchObject({ status: "erledigt" });
    expect(anna.antwort).toEqual({ beleg: "datei-123", text: "hochgeladen" });
    expect(a1.empfaenger.find((e) => e.profil === KONTEN.ben.sub).status).toBe("offen");
  });

  it("ein Mitarbeiter, der nicht Empfänger ist, kann nicht antworten", async () => {
    expect(await als(db, "anna", () => code(db.query("select public.team_anforderung_antworten('anf-2', '{}'::jsonb)")))).toBe("42501");
  });

  it("Checkliste : erledigt erst, wenn alle Punkte abgehakt sind", async () => {
    await als(db, "tom", () => stellen({ id: "anf-3", typ: "checkliste", frist: inStunden(20), an: [KONTEN.ben.sub],
      details: { punkte: ["Absperrung", "Schilder", "Funk"] } }));
    const halb = await als(db, "ben", () => eins(db, "select public.team_anforderung_antworten('anf-3', '{\"punkte\":[0,2]}'::jsonb) as r"));
    expect(halb.r.status).toBe("offen");
    const ganz = await als(db, "ben", () => eins(db, "select public.team_anforderung_antworten('anf-3', '{\"punkte\":[0,1,2]}'::jsonb) as r"));
    expect(ganz.r.status).toBe("erledigt");
  });

  it("Verfügbarkeit : « nein » ist eine Antwort (erledigt), mit ja = false", async () => {
    const r = await als(db, "ben", () => eins(db, "select public.team_anforderung_antworten('anf-2', '{\"ja\":false}'::jsonb) as r"));
    expect(r.r.status).toBe("erledigt");
  });
});

describe("T2-k · Für dich : die Fälligkeit kommt vom Server", () => {
  it("Gruppen und Etiketten werden zur Lesezeit gerechnet ; erledigte stehen nicht in « offen »", async () => {
    await als(db, "tom", () => stellen({ id: "anf-4", typ: "schicht_bestaetigen", frist: inStunden(3), an: [KONTEN.ben.sub] }));
    await als(db, "tom", () => stellen({ id: "anf-5", typ: "wochenplan_senden", frist: inStunden(24 * 9), an: [KONTEN.ben.sub] }));
    // eine überfällige : Frist nachträglich in die Vergangenheit (Server-Sitzung, nur der Banc)
    await als(db, "tom", () => stellen({ id: "anf-6", typ: "aushang_lesebestaetigung", frist: inStunden(1), an: [KONTEN.ben.sub] }));
    await db.query("update public.team_anforderung set frist = now() - interval '2 hours' where id = 'anf-6'");
    const r = (await als(db, "ben", () => eins(db, "select public.team_fuer_dich_lesen() as r"))).r;
    const by = Object.fromEntries(r.offen.map((x) => [x.id, x]));
    expect(by["anf-4"].faelligkeit).toMatchObject({ gruppe: "dringend", ueberfaellig: false });
    expect(by["anf-4"].faelligkeit.etikett).toMatch(/^in \d Std\.$/);
    expect(by["anf-5"].faelligkeit.gruppe).toBe("spaeter");
    expect(by["anf-6"].faelligkeit).toMatchObject({ gruppe: "dringend", ueberfaellig: true, etikett: "Überfällig" });
    expect(by["anf-3"]).toBeUndefined();                            // erledigt
    expect(r.ueberfaellig).toBe(1);
    expect(r.offen.map((x) => x.id)).toEqual(["anf-6", "anf-4", "anf-1", "anf-5"]);   // nach Frist (anf-1 : Ben hat noch nicht geantwortet)
    expect(by["anf-4"].titel).toBe("Schicht bestätigen");
    expect(JSON.stringify(r)).not.toMatch(/Aufgabe/);
  });
});

describe("T2-k · Erinnern und Auto-Erinnerung", () => {
  it("« Erinnern » klingelt nur bei denen ohne Antwort, zählt die Relance, und nicht zweimal in 10 Minuten", async () => {
    const vorAnna = (await glocken("anna")).length;
    const r = await als(db, "eva", () => eins(db, "select public.team_anforderung_erinnern(array['anf-1']) as r"));
    expect(r.r).toBe(1);                                             // nur Ben
    expect((await glocken("anna")).length).toBe(vorAnna);
    const g = (await glocken("ben")).filter((x) => x.titel === "Die Disposition hat erinnert");
    expect(g).toHaveLength(1);
    expect((await als(db, "eva", () => eins(db, "select public.team_anforderung_erinnern(array['anf-1']) as r"))).r).toBe(0);
    const z = await eins(db, "select erinnert_zahl from public.team_anforderung_empfaenger where anforderung_id = 'anf-1' and profil = $1", [KONTEN.ben.sub]);
    expect(z.erinnert_zahl).toBe(1);
    expect(await als(db, "ben", () => code(db.query("select public.team_anforderung_erinnern(array['anf-1'])")))).toBe("42501");
  });

  it("Auto-Erinnerung : 2 h vor der Frist einmal, nach der Frist einmal — nur als Server", async () => {
    await db.query("update public.team_anforderung set frist = now() + interval '90 minutes' where id = 'anf-4'");
    expect(await als(db, "tom", () => code(db.query("select public.team_anforderung_auto_erinnern()")))).toBe("42501");
    const n1 = (await eins(db, "select public.team_anforderung_auto_erinnern() as n")).n;
    expect(n1).toBe(2);                          // anf-4 (vor Frist) + anf-6 (nach Frist)
    expect((await eins(db, "select public.team_anforderung_auto_erinnern() as n")).n).toBe(0);   // je Stufe einmal
    const t = (await glocken("ben")).map((x) => x.titel);
    expect(t).toContain("Frist läuft bald ab");
    expect(t).toContain("Frist abgelaufen");
    await db.query("update public.team_anforderung set frist = now() - interval '1 minute' where id = 'anf-4'");
    expect((await eins(db, "select public.team_anforderung_auto_erinnern() as n")).n).toBe(1);   // anf-4 nach Frist
  });
});

describe("T2-k · Zurückziehen", () => {
  it("nur der Absender ; danach weder Antwort noch Erinnern ; der MA sieht sie nicht mehr", async () => {
    expect((await als(db, "eva", () => eins(db, "select public.team_anforderung_zurueckziehen('anf-5') as r"))).r).toBe(false);
    expect((await als(db, "tom", () => eins(db, "select public.team_anforderung_zurueckziehen('anf-5') as r"))).r).toBe(true);
    expect(await als(db, "ben", () => code(db.query("select public.team_anforderung_antworten('anf-5', '{}'::jsonb)")))).toBe("22023");
    const r = (await als(db, "ben", () => eins(db, "select public.team_fuer_dich_lesen() as r"))).r;
    expect(r.offen.find((x) => x.id === "anf-5")).toBeUndefined();
    const z = await eins(db, "select count(*)::int as n from public.notifications where quelle_id like 'anf:anf-5:%' and zurueckgezogen_am is null");
    expect(z.n).toBe(0);
  });

  it("jede Geste hat ihre Zeile im Verlauf der Anforderung — nie der Text", async () => {
    const v = (await db.query("select aktion from public.team_anforderung_verlauf where anforderung_id = 'anf-1' order by am, aktion")).rows.map((x) => x.aktion);
    expect(v).toEqual(expect.arrayContaining(["gestellt", "beantwortet", "erinnert"]));
    const cols = (await db.query("select column_name from information_schema.columns where table_name = 'team_anforderung_verlauf'")).rows.map((x) => x.column_name);
    expect(cols).not.toContain("text");
  });
});
