// ============================================================
//  r35 Q4 (28.10.2026, Koordination ; ECRAN-TEST (6)) — QM SIEHT ALLES,
//  SCHREIBT NICHTS, wo die Ansichten seit dem Inhaber-Entscheid vom 27.10
//  offen sind (20261028030300 « QM sieht ALLE Menüs, aber nur LESEND »).
//
//  Gemessen auf Staging : p-rolle-qm öffnet stamm (Excel-Import, SharePoint-
//  Import), diagnose (Reparatur-Bereich), lohn, lohnmonat, speicher, kosten,
//  medizinisch, urlaubverw. Hier, in derselben Welt wie Staging (PGlite, alle
//  Migrationen, die Matrix role_permissions geladen) :
//   ① die Ansicht ist offen, und KEIN Schreibbereich, den ihre Gesten
//     brauchen (rechteModulKarte « schreibt »), ist QM offen — mit der
//     geladenen Matrix wie mit dem Code-Standard ;
//   ② der SERVER verweigert jede Direktschreibung auf die Schlüssel dieser
//     Ansichten (update, upsert ; urlaubverw : state:antraege) — der Wert
//     bleibt ; master schreibt (Gegenprobe) ;
//   ③ die Direktaufrufe der Stammdaten (rechte_setzen, mitarbeiter_umbenennen)
//     und des Plans (plan_woche_schreiben) verweigern QM ;
//   ④ der Schirm : in den Stammdaten fehlen Excel- und SharePoint-Import für
//     QM (mit Satz), master hat sie (ROT OHNE DEN FIX) ; die Rechte-Matrix
//     erscheint QM nicht (nur « Rechte ändern ») ; die Diagnose rendert für
//     QM jeden Knopf in einem gesperrten fieldset (Reparatur inklusive).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const QM = "00000000-0000-4000-8000-0000035e0001";
const ADM = "00000000-0000-4000-8000-0000035e0002";
const TL = "00000000-0000-4000-8000-0000035e0003";   // Inhaber 28.10 : der Teamleiter behält den Import
// Die Ansichten, die 030300 für QM öffnet und die schreibende Gesten tragen.
const ANSICHTEN = ["stamm", "diagnose", "lohn", "lohnmonat", "speicher", "kosten", "medizinisch", "urlaubverw"];
// Die Schlüssel, die diese Ansichten über ihre Türen schreiben (Repositories der Module).
const SCHLUESSEL = ["app:stammdaten", "state:verwaltung", "state:personalakte", "state:buero", "state:bueroabschluss",
  "state:lohnfreigabe", "state:lohnklaerung", "state:lohnkonditionen", "state:lohnkonfig", "state:lohnsonderfall",
  "state:lohnexporte", "state:azkkorrektur", "state:zeitbefunde", "state:monatsabschluss",
  "state:antraege"];   // urlaubverw / abwesenheiten : la porte abwesenheit écrit state:antraege

let db, R, K, zeilen;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
};
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const wert = async (k) => (await q("select value from public.app_state where key = $1", [k]))[0].value;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'qm@r35q4.test'), ($2, 'adm@r35q4.test'), ($3, 'tl@r35q4.test')", [QM, ADM, TL]);
  await q(`insert into public.profiles (id, email, role, drole, aktiv) values
    ($1, 'qm@r35q4.test', 'disposition', 'qm', true), ($2, 'adm@r35q4.test', 'disposition', 'master', true),
    ($3, 'tl@r35q4.test', 'disposition', 'teamleiter', true)`, [QM, ADM, TL]);
  for (const k of SCHLUESSEL)
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1",
      [k, JSON.stringify({ r35q4: "vorher" })]);
  zeilen = await q("select rolle::text as rolle, permission from public.role_permissions");
  R = await import("../../lib/roles.js");
  K = await import("../../lib/rechteModulKarte.js");
}, 600000);
afterAll(async () => {
  const { setRechteZeilen } = await import("../../lib/rechteSpeicher.js");
  setRechteZeilen([]);
  if (db) await db.close();
});

describe("r35 Q4 · ① die Ansicht ist offen, ihr Schreibbereich nicht", () => {
  for (const mitTabelle of [false, true]) {
    it(`${mitTabelle ? "mit der geladenen Matrix (role_permissions)" : "mit dem Code-Standard"}`, async () => {
      const { setRechteZeilen } = await import("../../lib/rechteSpeicher.js");
      setRechteZeilen(mitTabelle ? zeilen : []);
      try {
        const offen = [];
        for (const v of ANSICHTEN) {
          expect(R.ansichtenVon("qm"), v).toContain(v);
          for (const b of (K.MODUL_KARTE[v] || {}).schreibt || []) if (R.darfSchreiben(b, "qm")) offen.push(`${v} → ${b}`);
        }
        expect(offen).toEqual([]);
        // die Bereiche sind wirklich Schreibbereiche : master darf sie (sonst wäre die Probe leer)
        const alle = [...new Set(ANSICHTEN.flatMap((v) => (K.MODUL_KARTE[v] || {}).schreibt || []))];
        expect(alle.length).toBeGreaterThanOrEqual(6);
        for (const b of alle) expect(R.darfSchreiben(b, "master"), b).toBe(true);
      } finally { setRechteZeilen([]); }
    });
  }
});

describe("r35 Q4 · ② der Server verweigert die Direktschreibung", () => {
  for (const k of SCHLUESSEL) {
    it(`${k} : QM ändert nichts (update, upsert) ; master schon`, async () => {
      const r = await als(QM, () => q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key",
        [k, JSON.stringify({ r35q4: "qm" })]).catch((e) => e));
      expect(Array.isArray(r) ? r.length : 0, "update").toBe(0);
      await als(QM, () => fehler(q(`insert into public.app_state (key, value, version) values ($1, $2, 2)
        on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify({ r35q4: "qm" })])));
      expect(JSON.parse(await wert(k))).toEqual({ r35q4: "vorher" });
      const m = await als(ADM, () => q("update public.app_state set value = $2 where key = $1 returning key", [k, JSON.stringify({ r35q4: "vorher" })]));
      expect(m.length, "Gegenprobe master").toBe(1);
    });
  }
});

describe("r35 Q4 · ③ die Direktaufrufe der Stammdaten und des Plans", () => {
  it("rechte_setzen : QM darf keine Rechte setzen (auch sich selbst nicht)", async () => {
    const e = await als(QM, () => fehler(q("select public.rechte_setzen($1::jsonb)",
      [JSON.stringify([{ rolle: "qualitaetsmanagement", permission: "schreiben.verwaltung", an: true }])])));
    expect(e, "refus").toBeTruthy();
    expect((await q("select 1 from public.role_permissions where rolle = 'qualitaetsmanagement' and permission = 'schreiben.verwaltung'")).length).toBe(0);
  });
  it("mitarbeiter_umbenennen : QM benennt niemanden um", async () => {
    const e = await als(QM, () => fehler(q("select public.mitarbeiter_umbenennen('m-1', 'Anna Muster', 'Anna Neu')")));
    expect(e, "refus").toBeTruthy();
  });
  it("plan_woche_schreiben : QM schreibt keine Woche", async () => {
    const e = await als(QM, () => fehler(q("select public.plan_woche_schreiben('KW99', $1::jsonb, null) as r",
      [JSON.stringify({ tag: "KW99", monday: "2026-12-28T00:00:00.000Z", blocks: [] })]).then((rows) => {
      const r = rows[0] && rows[0].r; if (!r || r.ok !== true) throw new Error("verweigert: " + JSON.stringify(r)); })));
    expect(e, "refus").toBeTruthy();
  });
});

describe("r35 · Inhaber 28.10 — der Teamleiter behält den Stammdaten-Import (schreiben.stammdaten_import), qm nicht", () => {
  //  Was der Import in app:stammdaten schreibt (stammdatenZusammenfuehren) : neue
  //  und geänderte Mitarbeiter-Karten (Name, Telefon …), Baustellen, Kunden. Die
  //  Feldgruppen email / funktionen / lohn bleiben bei ihren eigenen Rechten.
  const vorher = { mitarbeiter: [{ id: "m-1", name: "Anna Muster", tel: "0170 1" }], baustellen: ["VT-1"] };
  const importiert = { mitarbeiter: [{ id: "m-1", name: "Anna Muster", tel: "0170 2" }, { id: "m-9", name: "Neu Importiert" }], baustellen: ["VT-1", "VT-2"] };
  beforeAll(async () => {
    await q("update public.app_state set value = $1, version = 1 where key = 'app:stammdaten'", [JSON.stringify(vorher)]);
  });
  it("① das Recht ist benannt und steht bei master, chefin, teamleiter — nicht bei qm", async () => {
    const k = await q("select standard from public.rechte_katalog where recht = 'schreiben.stammdaten_import'");
    expect(k[0].standard).toEqual(["master", "chefin", "teamleiter"]);
    const r = (await q("select rolle::text as r from public.role_permissions where permission = 'schreiben.stammdaten_import' order by 1")).map((x) => x.r);
    expect(r).toEqual(["administrator", "geschaeftsfuehrung", "teamleiter"]);
    const live = await q("select rolle::text as rolle, permission from public.role_permissions");
    const { setRechteZeilen } = await import("../../lib/rechteSpeicher.js");
    for (const z of [live, []]) {
      setRechteZeilen(z);
      try {
        expect(R.darfSchreiben("stammdaten_import", "teamleiter")).toBe(true);
        expect(R.darfSchreiben("stammdaten_import", "qm")).toBe(false);
      } finally { setRechteZeilen([]); }
    }
  });
  it("② der Server : der Teamleiter schreibt den importierten Blob ; qm wird verweigert (0 Zeilen, Upsert 42501)", async () => {
    //  Der Client schreibt app:stammdaten über app_state_eigen_schreiben (kvEigen.js) :
    //  der ganze Wert ist nur mit config.write lesbar, also auch nicht direkt änderbar.
    const neu = JSON.stringify(importiert);
    const qmR = await als(QM, () => fehler(q("select public.app_state_eigen_schreiben('app:stammdaten', $1, 1) as r", [neu])));
    expect(qmR && qmR.code, "qm über die Tür des Clients").toBe("42501");
    const qmU = await als(QM, () => q("update public.app_state set value = $1 where key = 'app:stammdaten' returning key", [neu]).catch((e) => e));
    expect(Array.isArray(qmU) ? qmU.length : 0, "qm update").toBe(0);
    const qmI = await als(QM, () => fehler(q(`insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 2)
      on conflict (key) do update set value = excluded.value`, [neu])));
    expect(qmI && qmI.code, "qm upsert").toBe("42501");
    expect(JSON.parse(await wert("app:stammdaten"))).toEqual(vorher);
    const tl = await als(TL, () => q("select public.app_state_eigen_schreiben('app:stammdaten', $1, 1) as r", [neu]).catch((e) => e));
    expect(Array.isArray(tl) ? tl[0].r : tl.message, "Teamleiter importiert").toEqual({ version: 2 });
    expect(JSON.parse(await wert("app:stammdaten"))).toEqual(importiert);
  });
  it("④ E-Mail (Koordination 28.10) : der TL-Import mit geänderter E-Mail — die E-Mail bleibt, der Rest geht durch ; verwaltung und master dürfen", async () => {
    const VW = "00000000-0000-4000-8000-0000035e0004";
    await q("insert into auth.users (id, email) values ($1, 'vw@r35q4.test') on conflict do nothing", [VW]);
    await q(`insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'vw@r35q4.test', 'disposition', 'verwaltung', true)
      on conflict (id) do nothing`, [VW]);
    const basis = { mitarbeiter: [{ id: "m-1", name: "Anna Muster", tel: "0170 1", email: "anna@josan.test" }], baustellen: ["VT-1"] };
    const mitMail = { mitarbeiter: [{ id: "m-1", name: "Anna Muster", tel: "0170 9", email: "fremd@boese.test" }], baustellen: ["VT-1", "VT-3"] };
    const setzen = async () => q("update public.app_state set value = $1, version = 1 where key = 'app:stammdaten'", [JSON.stringify(basis)]);
    const schreiben = (wer) => als(wer, () => q("select public.app_state_eigen_schreiben('app:stammdaten', $1, 1) as r", [JSON.stringify(mitMail)]).catch((e) => e));
    await setzen();
    const tl = await schreiben(TL);
    expect(Array.isArray(tl) ? tl[0].r : tl.message, "der Import geht durch").toEqual({ version: 2 });
    const v = JSON.parse(await wert("app:stammdaten"));
    expect(v.mitarbeiter[0].email, "die E-Mail bleibt").toBe("anna@josan.test");
    expect(v.mitarbeiter[0].tel, "der Rest ist übernommen").toBe("0170 9");
    expect(v.baustellen).toEqual(["VT-1", "VT-3"]);
    // eine REINE E-Mail-Änderung durch den TL : verweigert (nichts, was er hält, ändert sich)
    await setzen();
    const nurMail = await als(TL, () => fehler(q("select public.app_state_eigen_schreiben('app:stammdaten', $1, 1) as r",
      [JSON.stringify({ ...basis, mitarbeiter: [{ ...basis.mitarbeiter[0], email: "fremd@boese.test" }] })])));
    expect(JSON.parse(await wert("app:stammdaten")).mitarbeiter[0].email, `reine E-Mail-Änderung (${nurMail && nurMail.code})`).toBe("anna@josan.test");
    for (const wer of [VW, ADM]) {
      await setzen();
      const r = await schreiben(wer);
      expect(Array.isArray(r) || r.message, String(wer)).toBe(true);
      expect(JSON.parse(await wert("app:stammdaten")).mitarbeiter[0].email, `${wer} darf`).toBe("fremd@boese.test");
    }
  });
  it("⑤ der Client sagt es : importEmailBehalten behält die E-Mail und zählt", async () => {
    const { importEmailBehalten } = await import("../../lib/excel.js");
    const alt = { mitarbeiter: [{ id: "m-1", name: "A", email: "a@x" }, { id: "m-2", name: "B" }] };
    const neu = { mitarbeiter: [{ id: "m-1", name: "A2", email: "b@x" }, { id: "m-2", name: "B", email: "neu@x" }, { id: "m-3", name: "C", email: "c@x" }] };
    const r = importEmailBehalten(alt, neu, false);
    expect(r.behalten).toBe(3);
    expect(r.sd.mitarbeiter).toEqual([{ id: "m-1", name: "A2", email: "a@x" }, { id: "m-2", name: "B" }, { id: "m-3", name: "C" }]);
    expect(importEmailBehalten(alt, neu, true)).toEqual({ sd: neu, behalten: 0 });
    const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain('importEmailBehalten(oldSd,stammdatenZusammenfuehren(');
    expect(APP).toContain('tt("E-Mail nicht übernommen (nur Verwaltung)")');
  });
});

describe("r35 Q4 · ④ der Schirm bietet QM keine Geste an, die nur scheitern kann", () => {
  let h, renderToString;
  beforeAll(async () => {
    const ls = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
      removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { pathname: "/", search: "", hostname: "localhost", href: "http://localhost/" },
      history: { pushState: () => {}, replaceState: () => {} }, localStorage: globalThis.localStorage });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    ({ createElement: h } = await import("react"));
    ({ renderToString } = await import("react-dom/server"));
  }, 300000);
  afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  const stamm = async (drole) => {
    const { Stammdaten } = await import("../../legacy/App.jsx");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const noop = () => {};
    const html = renderToString(h(QueryClientProvider, { client: new QueryClient() }, h(Stammdaten, {
      data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] } }, drole,
      setStammdaten: noop, mutiereStammdaten: noop, onExport: noop, onImport: noop, toast: noop, hinweise: {}, qualis: [],
      setQualis: noop, clearWeeks: noop, importSharePoint: noop, demoOn: false, setDemoMode: noop, updateWeek: noop,
      mitarbeiterUmbenennen: noop })));
    return html.replace(/<!-- -->/g, "");
  };

  it("Stammdaten : QM sieht Export, aber weder Excel- noch SharePoint-Import — und den Satz, warum", async () => {
    const t = await stamm("qm");
    expect(t).toContain("Excel exportieren");
    expect(t).not.toContain("Excel importieren");
    expect(t).not.toContain("SharePoint importieren");
    expect(t).toContain("Import: nur mit Schreibrecht für die Einsatztabelle oder die Stammdaten.");
    // die Rechte-Matrix (beide Abschnitte) erscheint nur, wer « Rechte ändern » hat — Administrator allein
    expect(t).not.toContain("SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN");
    expect(t).not.toContain("Alle Rechte — Lesen, Schreiben, Menüs, Sonderrechte");
    expect(R.darfRechteAendern("qm")).toBe(false);
  }, 300000);

  it("Inhaber 28.10 : der Teamleiter sieht Excel- und SharePoint-Import (schreiben.stammdaten_import)", async () => {
    const t = await stamm("teamleiter");
    expect(t).toContain("Excel importieren");
    expect(t).toContain("SharePoint importieren");
    expect(t).not.toContain("stamm-import-nur-schreiber");
  }, 300000);

  it("Gegenprobe : master hat beide Importe", async () => {
    const t = await stamm("master");
    expect(t).toContain("Excel importieren");
    expect(t).toContain("SharePoint importieren");
    expect(t).not.toContain("stamm-import-nur-schreiber");
    expect(t).toContain("SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN");
  }, 300000);

  it("Diagnose : App.jsx gibt QM die Ansicht nur mit nurLesen, und DiagnoseView sperrt alles in einem fieldset", () => {
    const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toMatch(/view==="diagnose"&&drole!=="master"&&rechtOderStandard\("ansicht\.diagnose",drole,\["master","qm"\]\)&&<DiagnoseView \{\.\.\.props\} week=\{week\} drole=\{drole\} nurLesen\/>/);
    const DV = fs.readFileSync(new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
    // fix-gros2 (9ad1e3aad1, 08.12, read_from doku:fix_gros2_1208) : AUS = le fieldset grise TOUT comme avant ;
    // AN = le fieldset s'ouvre, et chaque geste d'écriture porte `nl` (= nurLesen) — QM reste sans geste d'écriture.
    expect(DV).toMatch(/<fieldset className="diagnose" disabled=\{fix \? false : !!props\.nurLesen\}/);
    expect(DV).toMatch(/const nl = fix && !!props\.nurLesen;/);
    expect((DV.match(/disabled=\{[^}]*\bnl\b[^}]*\}/g) || []).length).toBeGreaterThanOrEqual(10);
  });
});
