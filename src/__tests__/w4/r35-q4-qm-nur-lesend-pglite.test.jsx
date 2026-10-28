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
  await q("insert into auth.users (id, email) values ($1, 'qm@r35q4.test'), ($2, 'adm@r35q4.test')", [QM, ADM]);
  await q(`insert into public.profiles (id, email, role, drole, aktiv) values
    ($1, 'qm@r35q4.test', 'disposition', 'qm', true), ($2, 'adm@r35q4.test', 'disposition', 'master', true)`, [QM, ADM]);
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
    expect(t).not.toContain("ALLE RECHTE — LESEN, SCHREIBEN, MENÜS, SONDERRECHTE");
    expect(R.darfRechteAendern("qm")).toBe(false);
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
    expect(DV).toMatch(/<fieldset className="diagnose" disabled=\{!!props\.nurLesen\}/);
  });
});
