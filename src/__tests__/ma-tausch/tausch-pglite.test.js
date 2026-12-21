// ============================================================
//  07.11.2026 · LAUF 4 · B.k7 — « TAUSCH AN MICH » (MA v22) UNTER EINEM
//  ECHTEN POSTGRES. Eine MA schlägt den Tausch IHRER Schicht EINEM Kollegen
//  vor ; der Kollege nimmt an oder lehnt ab ; nur die Genehmigung der
//  Disposition zählt ; der Plan bleibt, wie er ist. Die Refus : nicht
//  Inhaberin, Kollege nicht wählbar (ohne Orakel), doppelter Tausch, Quote.
//  Am Ende : fünf Mutanten der Garden, jeder in einer zurückgerollten
//  Transaktion — jeder muss die verbotene Geste durchlassen (= getötet).
//  Rot ohne 20261108200000. Alles ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const TAUSCH = "20261108200000_ma_tausch_an_kollegen.sql";
// VAGUE 3 · F3 (C22, 30.11) : 20261130230300 archive la voie (RPC client révoquées). Ce banc garde la voie d'AVANT ;
// l'archivage a son banc : src/__tests__/v3-f3/c22-team-tausch-archiviert-pglite.test.js.
export const ARCHIV = "20261130230300_team_tausch_archiviert.sql";

const uid = (i) => `00000000-0000-4000-8000-0000071108${String(i).padStart(2, "0")}`;
const MEHR = {
  dora:  { sub: uid(1), email: "dora.dahl@tausch.test",          maId: "dora-d",  name: "Dora Dahl" },     // Büro
  emil:  { sub: uid(2), email: "p-emil@josan-test.invalid",      maId: "emil-e",  name: "Emil Ernst" },    // Testkonto
  fritz: { sub: uid(3), email: "fritz.frey@tausch.test",         maId: "fritz-f", name: "Fritz Frey" },    // ohne Fiche
  gina:  { sub: uid(4), email: "gina.gross@tausch.test",         maId: "gina-g",  name: "Gina Gross" },    // ausgetreten
  lena:  { sub: uid(6), email: "lena.leitung@tausch.test", role: "buero", drole: "teamleiter", name: "Lena Leitung" },     // trägt das Recht, ist aber KEINE Dispo
  vera:  { sub: uid(5), email: "vera.verwaltung@tausch.test", role: "disposition", drole: "verwaltung", name: "Vera Verwaltung" }, // Dispo OHNE sonder.antrag_tausch
};

const z = (fn, name, id) => [fn, name, "", "", id];
const leer = () => ["", "", "", "", ""];
// Die Tage zählen nach der Uhr der Datenbank (now(), Berlin) : die Wochen werden zur Laufzeit datiert.
const tagIso = (plus) => { const t = new Date(); t.setUTCHours(12, 0, 0, 0); t.setUTCDate(t.getUTCDate() + plus); return t.toISOString().slice(0, 10) + "T00:00:00.000Z"; };
const nachHeute = (() => { const w = new Date().getUTCDay() || 7; return 8 - w; })();     // der nächste Montag : 1 bis 7 Tage
const annaWoche = (tag, monday) => ({ tag, monday, blocks: [
  { a: "Baustelle A", p: [
    [0, 1, 2, 3, 4, 5, 6].map(() => z("100", "Anna Arndt", "anna-a")),
    [leer(), z("100", "Ben Bauer", "ben-b"), leer(), leer(), leer(), leer(), leer()]] }] });
const WOCHE = annaWoche("KW45", tagIso(nachHeute + 7));       // ganz in der Zukunft (auch um Mitternacht)
const VORBEI = annaWoche("KW44", tagIso(nachHeute - 14));     // ganz vorbei
const HEUTE = annaWoche("HEUTE", tagIso(0));                  // d0 = heute

let db;
const setzen = (key, value) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(value)]);
const planText = async () => (await eins(db, "select value from public.app_state where key = 'plan:week:KW45'")).value;

async function wer(name, fn) {
  if (!MEHR[name]) return als(db, name, fn);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MEHR[name].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const fehler = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code}:${e.message}`; } };
const vorschlagen = (id, d, an, pi = 0, grund = null) =>
  eins(db, "select public.team_tausch_vorschlagen($1, 'KW45', 0, $2, $3, $4, $5) as r", [id, d, pi, an, grund]).then((x) => x.r);
const antworten = (id, ja, grund = null) => eins(db, "select public.team_tausch_antworten($1, $2, $3) as r", [id, ja, grund]).then((x) => x.r);
const zurueck = (id) => eins(db, "select public.team_tausch_zurueckziehen($1) as r", [id]).then((x) => x.r);
const entscheiden = (id, ja, grund = null) => eins(db, "select public.team_tausch_entscheiden($1, $2, $3) as r", [id, ja, grund]).then((x) => x.r);
const lesen = () => eins(db, "select public.team_tausch_lesen() as r").then((x) => x.r);

beforeAll(async () => {
  expect(migrationsListe()).toContain(TAUSCH);
  db = await weltAufbauen({ ohne: [ARCHIV] });
  for (const k of Object.values(MEHR)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, true)",
      [k.sub, k.email, k.role || "mitarbeiter", k.drole || null, k.maId || null, k.name]);
  }
  await setzen("app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt" }, { id: "ben-b", name: "Ben Bauer" }, { id: "cem-c", name: "Cem Cakir" },
    { id: "dora-d", name: "Dora Dahl", einsatzbereich: "buero" }, { id: "emil-e", name: "Emil Ernst" },
    { id: "gina-g", name: "Gina Gross", austritt: "2020-01-31" }] });
  await setzen("plan:week:KW45", WOCHE);
  await setzen("plan:week:KW44", VORBEI);
  await setzen("plan:week:HEUTE", HEUTE);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tausch · vorschlagen", () => {
  it("die Inhaberin schlägt ihre Schicht EINEM Kollegen vor ; dieselbe Id zweimal = ein Tausch", async () => {
    const r = await wer("anna", () => vorschlagen("t-1", 1, "ben-b", 0, "Arzttermin"));
    expect(r).toMatchObject({ id: "t-1", typ: "tausch", status: "vorgeschlagen", neu: true,
      schicht: { woche: "KW45", bi: 0, d: 1, pi: 0, schluessel: "KW45_0_1_0" },
      von: { profil: KONTEN.anna.sub, ma: "anna-a" }, an: { profil: KONTEN.ben.sub, ma: "ben-b" }, grund: "Arzttermin" });
    expect(await wer("anna", () => vorschlagen("t-1", 1, "ben-b"))).toMatchObject({ id: "t-1", neu: false });
    expect((await eins(db, "select count(*)::int n from public.team_tausch_verlauf where tausch_id = 't-1'")).n).toBe(1);
  });

  it("REFUS : nicht die Inhaberin (Ben schlägt Annas Schicht vor)", async () => {
    expect(await wer("ben", () => fehler(vorschlagen("t-ben", 2, "anna-a")))).toBe("42501:Nicht deine Schicht");
    expect(await wer("ben", () => fehler(vorschlagen("t-ben2", 1, "anna-a", 1)))).toBe("ok");      // seine eigene : ja
  });

  it("REFUS : Kollege nicht wählbar — Büro, Testkonto, ohne Fiche, ausgetreten, deaktiviert, Dispo, unbekannt, ich : EIN Refus", async () => {
    const ziele = ["dora-d", "emil-e", "fritz-f", "gina-g", "cem-c", "niemand-x", "anna-a", "", null];
    const r = [];
    for (const [i, an] of ziele.entries()) r.push(await wer("anna", () => fehler(vorschlagen(`t-nw-${i}`, 2, an))));
    expect(new Set(r)).toEqual(new Set(["42501:Kollege nicht wählbar"]));
  });

  it("REFUS : eine vergangene Schicht, und die von heute, wird nicht vorgeschlagen", async () => {
    const in_ = (woche, id, d) => eins(db, "select public.team_tausch_vorschlagen($1, $2, 0, $3, 0, 'ben-b', null) as r", [id, woche, d]);
    expect(await wer("anna", () => fehler(in_("KW44", "t-vorbei", 3)))).toBe("22023:Nur eine künftige Schicht (ab morgen)");
    expect(await wer("anna", () => fehler(in_("HEUTE", "t-heute", 0)))).toBe("22023:Nur eine künftige Schicht (ab morgen)");
    expect(await wer("ben", () => fehler(in_("KW44", "t-vorbei-ben", 3)))).toBe("42501:Nicht deine Schicht");   // nie fremd, auch nicht vorbei
  });

  it("REFUS : kein zweiter offener Tausch auf derselben Schicht", async () => {
    expect(await wer("anna", () => fehler(vorschlagen("t-doppel", 1, "ben-b")))).toBe("23505:Für diese Schicht läuft schon ein Tausch");
  });

  it("Dispo, deaktiviertes Konto, Testkonto, anon schlagen nichts vor", async () => {
    for (const w of ["tom", "cem", "emil"]) expect((await wer(w, () => fehler(vorschlagen("t-x-" + w, 2, "ben-b")))).split(":")[0]).toBe("42501");
    expect(await als(db, null, () => code(vorschlagen("t-anon", 2, "ben-b")))).toBe("42501");
  });

  it("die Tabellen sind zu (RLS ohne Policy, revoke)", async () => {
    // le décor rend les droits de table de Supabase (grant … to authenticated) : c'est la RLS sans policy qui tient
    for (const t of ["team_tausch", "team_tausch_verlauf"]) {
      expect(await eins(db, "select c.relrowsecurity as rls, (select count(*)::int from pg_policies p where p.tablename = c.relname) as pol from pg_class c where c.oid = to_regclass($1)", [`public.${t}`]))
        .toEqual({ rls: true, pol: 0 });
      expect(await wer("anna", () => db.query(`select * from public.${t}`).then((r) => r.rows))).toEqual([]);
      expect(await als(db, null, () => code(db.query(`select * from public.${t}`)))).toBe("42501");
    }
    expect(await wer("anna", () => db.query("update public.team_tausch set status = 'genehmigt'").then((r) => r.affectedRows))).toBe(0);
    for (const f of ["team_tausch_ma_konto(uuid)", "team_tausch_dispo_konto(uuid)", "team_tausch_kollege(text)", "team_tausch_pruefen_hinfaellig(text)",
      "team_tausch_inhaber(text, int, int, int, text, text, boolean)", "team_tausch_anzeige_name(text, text)"]) {
      expect(await eins(db, "select has_function_privilege('authenticated', $1, 'execute') as a, has_function_privilege('anon', $1, 'execute') as n", [`public.${f}`]))
        .toEqual({ a: false, n: false });
    }
    for (const f of ["team_tausch_vorschlagen(text, text, int, int, int, text, text)", "team_tausch_lesen()"]) {
      expect(await eins(db, "select has_function_privilege('anon', $1, 'execute') as n, p.prosecdef as sd from pg_proc p where p.oid = to_regprocedure($1)", [`public.${f}`]))
        .toEqual({ n: false, sd: true });
    }
  });
});

describe("Tausch · antworten, entscheiden", () => {
  it("die Dispo entscheidet NICHT, solange der Kollege nicht angenommen hat", async () => {
    expect((await als(db, "tom", () => fehler(entscheiden("t-1", true)))).split(":")[0]).toBe("55000");
  });

  it("nur der genannte Kollege antwortet", async () => {
    for (const w of ["anna", "cem", "dora", "tom"]) expect((await wer(w, () => fehler(antworten("t-1", true)))).split(":")[0]).toBe("42501");
    expect(await wer("dora", () => fehler(antworten("unbekannt", true)))).toBe(await wer("dora", () => fehler(antworten("t-1", true))));
  });

  it("ACCORD : Ben nimmt an → Anfrage an die Dispo ; die Dispo genehmigt ; der Plan bleibt unberührt", async () => {
    const vorher = await planText();
    expect(await wer("ben", () => antworten("t-1", true))).toMatchObject({ status: "angenommen", neu: true });
    expect(await planText()).toBe(vorher);
    for (const w of ["anna", "ben", "alt", "probe", "vera", "lena"]) expect((await wer(w, () => fehler(entscheiden("t-1", true)))).split(":")[0]).toBe("42501");
    const r = await als(db, "tom", () => entscheiden("t-1", true, "passt"));
    expect(r).toMatchObject({ status: "genehmigt", entscheid_grund: "passt", neu: true });
    expect(await als(db, "eva", () => entscheiden("t-1", true))).toMatchObject({ status: "genehmigt", neu: false });
    expect((await als(db, "eva", () => fehler(entscheiden("t-1", false)))).split(":")[0]).toBe("55000");
    expect(await planText()).toBe(vorher);
    const v = (await db.query("select aktion, profil from public.team_tausch_verlauf where tausch_id = 't-1' order by id")).rows;
    expect(v.map((x) => x.aktion)).toEqual(["vorgeschlagen", "angenommen", "genehmigt"]);
  });

  it("nach der Genehmigung ist die Schicht wieder frei ; zurückziehen geht nicht mehr", async () => {
    expect((await wer("anna", () => fehler(zurueck("t-1")))).split(":")[0]).toBe("55000");
  });

  it("ablehnen, zurückziehen (nur die Vorschlagende), hinfällig wenn die Schicht nicht mehr ihr gehört", async () => {
    await wer("anna", () => vorschlagen("t-2", 2, "ben-b"));
    expect(await wer("ben", () => antworten("t-2", false, "kann nicht"))).toMatchObject({ status: "abgelehnt", antwort_grund: "kann nicht" });
    await wer("anna", () => vorschlagen("t-3", 3, "ben-b"));
    expect((await wer("ben", () => fehler(zurueck("t-3")))).split(":")[0]).toBe("42501");
    expect(await wer("anna", () => zurueck("t-3"))).toMatchObject({ status: "zurueckgezogen" });
    await wer("anna", () => vorschlagen("t-4", 4, "ben-b"));
    const w = structuredClone(WOCHE); w.blocks[0].p[0][4] = z("100", "Cem Cakir", "cem-c");
    await setzen("plan:week:KW45", w);
    expect(await wer("ben", () => antworten("t-4", true))).toMatchObject({ status: "hinfaellig" });
    await setzen("plan:week:KW45", WOCHE);
    // angenommen, dann verschwindet die Schicht aus dem Plan : die Genehmigung macht ihn hinfällig, der Plan bleibt
    await wer("anna", () => vorschlagen("t-6", 6, "ben-b"));
    expect(await wer("ben", () => antworten("t-6", true))).toMatchObject({ status: "angenommen" });
    const w2 = structuredClone(WOCHE); w2.blocks[0].p[0][6] = leer();
    await setzen("plan:week:KW45", w2);
    const vorher = await planText();
    expect(await als(db, "tom", () => entscheiden("t-6", true))).toMatchObject({ status: "hinfaellig", neu: false });
    expect(await planText()).toBe(vorher);
    expect((await db.query("select aktion from public.team_tausch_verlauf where tausch_id = 't-6' order by id")).rows.map((x) => x.aktion))
      .toEqual(["vorgeschlagen", "angenommen", "hinfaellig"]);
    await setzen("plan:week:KW45", WOCHE);
  });

  it("LESEN : der MA seine Tausche, mit « fuer_dich » ; die Dispo alle ; sonst niemand", async () => {
    await wer("anna", () => vorschlagen("t-5", 5, "ben-b"));
    const b = await wer("ben", () => lesen());
    expect(b.sicht).toBe("ma");
    expect(b.eintraege.every((e) => e.an.profil === KONTEN.ben.sub || e.von.profil === KONTEN.ben.sub)).toBe(true);
    expect(b.eintraege.find((e) => e.id === "t-5")).toMatchObject({ rolle: "an", fuer_dich: true });
    expect(b.eintraege.find((e) => e.id === "t-ben2")).toMatchObject({ rolle: "von", fuer_dich: false });
    const d = await wer("dora", () => lesen());
    expect(d.eintraege).toEqual([]);
    const e = await als(db, "eva", () => lesen());
    expect(e.sicht).toBe("dispo");
    expect(e.eintraege.map((x) => x.id)).toEqual(expect.arrayContaining(["t-1", "t-2", "t-3", "t-4", "t-5", "t-ben2"]));
    for (const w of ["cem", "alt", "probe", "emil", "vera", "lena"]) expect((await wer(w, () => fehler(lesen()))).split(":")[0]).toBe("42501");
    expect(await als(db, null, () => code(lesen()))).toBe("42501");
  });

  it("REFUS : Quote — höchstens 5 offene Vorschläge je Person", async () => {
    // offen : t-5 (d5) ; dazu d2, d3, d4, d6 → 5 offen ; d0 = der sechste
    for (const [id, d] of [["q-2", 2], ["q-3", 3], ["q-4", 4], ["q-6", 6]]) await wer("anna", () => vorschlagen(id, d, "ben-b"));
    expect(await wer("anna", () => fehler(vorschlagen("q-0", 0, "ben-b")))).toBe("54000:Zu viele Tausch-Vorschläge");
  });

  it("Lena trägt sonder.antrag_tausch, ist aber kein Dispo-Konto : das Recht allein öffnet nichts", async () => {
    expect(await wer("lena", () => eins(db, "select public.authorize('sonder.antrag_tausch') as a"))).toEqual({ a: true });   // sonst wäre der Fall leer
  });

  it("dieselbe Anzeige wie team_anzeige_name (m-k1) : nie eine Adresse", async () => {
    const proben = [["Anna  Arndt", "a@x.test"], ["ben.bauer@x.test", "ben.bauer@x.test"], ["", "carl.cohn+1@x.test"], [null, null], ["  ", ""]];
    for (const [n, e] of proben) {
      const r = await eins(db, "select public.team_tausch_anzeige_name($1, $2) as a, public.team_anzeige_name($1, $2) as b", [n, e]);
      expect(r.a, JSON.stringify([n, e])).toBe(r.b);
    }
    const t = (await als(db, "eva", () => lesen())).eintraege.find((x) => x.id === "t-1");
    expect(t.von.name).toBe("Anna Arndt");
    expect(JSON.stringify(t)).not.toMatch(/@/);
  });

  it("die zwei Tabellen haben ihre Klasse (wache1)", async () => {
    const r = (await db.query("select tabelle, klasse from public.tabellen_klassen where tabelle like 'team_tausch%' order by 1")).rows;
    expect(r).toEqual([{ tabelle: "team_tausch", klasse: "betrieb" }, { tabelle: "team_tausch_verlauf", klasse: "betrieb" }]);
  });
});

// ------------------------------------------------------------
//  MUTANTEN : jede Garde einzeln entfernt (in einer Transaktion, danach
//  zurückgerollt). Die verbotene Geste muss DURCHGEHEN — so beweist der Banc,
//  dass er genau diese Garde hält.
// ------------------------------------------------------------
async function mutant(fn, alt, neu, geste, extraSql = null) {
  const def = (await eins(db, "select pg_get_functiondef(to_regproc($1)) as d", [`public.${fn}`])).d;
  expect(def.split(alt).length - 1, `${fn} : « ${alt} » einmal`).toBe(1);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    if (extraSql) await db.exec(extraSql);
    return await geste();
  } finally { await db.exec("rollback"); }
}

describe("Tausch · Mutanten (jeder getötet)", () => {
  it("M1 ohne Inhaber-Garde : Ben schlägt Annas Schicht vor", async () => {
    expect(await mutant("team_tausch_inhaber", "z.pi = p_pi and z.eigen", "z.pi = p_pi",
      () => wer("ben", () => fehler(vorschlagen("m1", 0, "anna-a"))))).toBe("ok");
  });
  it("M2 ohne Büro-Garde : Dora (Büro) wird wählbar", async () => {
    expect(await mutant("team_tausch_kollege", "= 'buero' then return null", "= 'nie' then return null",
      () => wer("anna", () => fehler(zurueck("q-6").then(() => vorschlagen("m2", 6, "dora-d")))))).toBe("ok");
  });
  it("M3 ohne Doppel-Garde : ein zweiter offener Tausch auf derselben Schicht", async () => {
    expect(await mutant("team_tausch_vorschlagen", "raise exception 'Für diese Schicht läuft schon ein Tausch'", "raise notice 'doppelt'",
      () => wer("anna", () => fehler(zurueck("q-6").then(() => vorschlagen("m3", 5, "ben-b")))),
      "drop index public.team_tausch_eine_offene_je_schicht")).toBe("ok");
  });
  it("M4 ohne Quote : der sechste offene Vorschlag geht durch", async () => {
    expect(await mutant("team_tausch_vorschlagen", "'angenommen')) >= 5", "'angenommen')) >= 50",
      () => wer("anna", () => fehler(vorschlagen("m4", 0, "ben-b"))))).toBe("ok");
  });
  it("M5 Dispo ohne Annahme des Kollegen : die Dispo genehmigt einen nur vorgeschlagenen Tausch", async () => {
    expect(await mutant("team_tausch_entscheiden", "if t.status <> 'angenommen' then", "if t.status not in ('angenommen', 'vorgeschlagen') then",
      () => als(db, "tom", () => fehler(entscheiden("t-5", true))))).toBe("ok");
  });
  it("M7 Dispo-Lesen ohne das Recht : Vera (Verwaltung) liest alle Tausche", async () => {
    expect(await mutant("team_tausch_dispo_konto", "and public.authorize('sonder.antrag_tausch')", "",
      () => wer("vera", () => fehler(lesen())))).toBe("ok");
  });
  it("M8 ohne Zukunfts-Garde : eine vergangene Schicht wird vorgeschlagen", async () => {
    expect(await mutant("team_tausch_vorschlagen", "raise exception 'Nur eine künftige Schicht (ab morgen)'", "raise notice 'vorbei'",
      () => wer("ben", () => fehler(eins(db, "select public.team_tausch_vorschlagen('m8', 'KW44', 0, 1, 1, 'anna-a', null)"))))).toBe("ok");
  });
  it("M9 Dispo-Tür ohne die Rolle : Lena (Büro, mit dem Recht) liest alle Tausche", async () => {
    expect(await mutant("team_tausch_dispo_konto", "p.role = 'disposition' and ", "",
      () => wer("lena", () => fehler(lesen())))).toBe("ok");
  });
  it("M6 ohne Empfänger-Garde : Dora antwortet auf Bens Tausch", async () => {
    expect(await mutant("team_tausch_antworten", "if not found or t.an <> ich then", "if not found then",
      () => wer("dora", () => fehler(antworten("t-5", true))))).toBe("ok");
  });
});
