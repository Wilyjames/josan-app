// ============================================================
//  K4-DUPLIKAT-KOLLISION · 29.10.2026 — ZWEI GERÄTE DUPLIZIEREN DENSELBEN
//  BAUSTELLENKASTEN GLEICHZEITIG.
//
//  FRAGE. Hält die Kollisions-Sicherung von „Baustellenkasten duplizieren“
//  (`dupB`, src/legacy/App.jsx:8506ff), wenn zwei Geräte innerhalb der
//  Entprellung (400 ms, schreibFile) plus RTT bestätigen? Die Sicherung:
//  `wocheNochFrisch` vor und nach der Frage (lib/duplikationFrisch.js), der
//  Server-CAS `plan_woche_schreiben` (`struktur_geaendert`, Migration
//  20261022130000), die app_state-CAS samt Listen-Wache der Reindexierung
//  (lib/duplikationSchreiben.js) und der Schalter `duplikatGespeichert`
//  (Standard AUS, hier in BEIDEN Stellungen gemessen).
//
//  ERWARTET (Koordinator #43) : genau EIN Duplikat ODER eine sichtbare
//  Absage — nie zwei stille Kopien. Und die Magazine mit Kasten-Position
//  (state:elkontrolle, state:dateien_status) hängen danach an IHREM Kasten.
//
//  AUFBAU. Zwei Geräte = zwei Modulgraphen (storage.js, planung.js,
//  duplikationFrisch.js …), getrennt per AsyncLocalStorage (eigener Nutzer,
//  eigenes localStorage, eigener window.storage-Adapter), auf EINER PGlite
//  mit allen Migrationen, Planung aus den Tabellen (read_from = tables),
//  40 ms Latenz je Aufruf. `dupB` ist hier der DATENPFAD von App.jsx (ohne
//  React): Frische, Frage, Frische, Kopie, Speichern, Nachziehen — Fall ⑥
//  hält den Quelltext von App.jsx an genau dieser Reihenfolge fest.
//
//  ① Schalter AUS, beide bestätigen gleichzeitig : 1 Kopie ODER Absage, Magazine stimmen.
//  ② Schalter AN, dasselbe.
//  ③ nacheinander (B hat A's Kopie gelesen) : zwei gewollte Kopien, Magazine +2.
//  ④ ein Gerät allein : eine Kopie direkt daneben, Magazine +1.
//  ⑤ B bestätigt, während A's Schreibung schon läuft (versetzt um 150 ms).
//  (①②⑤ mit Nachspiel : danach arbeiten beide weiter, eine Eingabe je Gerät —
//   was ein Bildschirm still noch hält, kommt dabei an den Server.)
//  ⑥ Quelltext : dupB schreibt die Kopie über `duplikatAnlegen` VOR dem
//     Nachziehen und VOR dem Bildschirm.
//  ⑦ B ist langsam : A schreibt GANZ zwischen B's zweiter Frische und B's
//     Schreibung — hier hält nur die Vorbedingung gegen die RELESENE Woche.
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const ALS = new AsyncLocalStorage();
const GERAET_A = "00000000-0000-4000-8000-0000d4a00001";
const GERAET_B = "00000000-0000-4000-8000-0000d4a00002";
const TITEL = ["Alpha", "Beta", "Gamma", "Delta"];
const MAGAZINE = ["state:elkontrolle", "state:dateien_status"];
let G, A, B;
const adapter = {};
const lsMaps = { A: new Map(), B: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const klon = (x) => JSON.parse(JSON.stringify(x));

async function geraetLaden(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const P = await import("../../data/repositories/planung.js");
    const DF = await import("../../lib/duplikationFrisch.js");
    const DS = await import("../../lib/duplikationSchreiben.js");
    const BC = await import("../../lib/baustelleCascade.js");
    const SID = await import("../../lib/schichtId.js");
    const SP = await import("../../lib/schichtSpuren.js");
    const KN = await import("../../modules/ln/kastenNummern.js");
    const SF = await import("../../lib/schreibfile.js");
    const D = { name, S, P, DF, DS, BC, SID, SP, KN, toasts: [], schirm: null };
    D.file = SF.schreibFile({
      // App.jsx:2366 — die Porte, und `r.woche` wird die Wahrheit des Bildschirms.
      schreiben: async (tag, w) => { const r = await P.planungRepository.writeWeekZusammengefuehrt(tag, w); if (r && r.woche) D.schirm = r.woche; return r; },
      verzoegerung: 400,
      aufFehler: (e) => D.toasts.push(["err", String(e && e.message)]),
    });
    return D;
  });
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, n] of [[GERAET_A, "a"], [GERAET_B, "b"]]) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, `dispo-${n}@k4.test`]);
    await G.db.query(`insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')`, [id, `dispo-${n}@k4.test`]);
  }
  await G.db.query(`update public.app_config set value = jsonb_set(value, '{planung}', '"tables"') where key = 'read_from'`);
  Object.defineProperty(G, "sub", { configurable: true, get: () => (ALS.getStore() === "B" ? GERAET_B : GERAET_A), set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  A = await geraetLaden("A");
  B = await geraetLaden("B");
  G.latenz = 40;
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });

const im = (D, fn) => ALS.run(D.name, fn);

// ------------------------------------------------------------
//  Eine Woche mit vier Kästen und die zwei Magazine mit Kasten-Position,
//  jeder Eintrag nennt den Titel SEINES Kastens (die Probe am Ende).
// ------------------------------------------------------------
async function wocheAnlegen(tag) {
  const { emptyBlock } = await import("../../lib/woche.js");
  const blocks = TITEL.map((t, n) => ({ ...emptyBlock(), addr: "", rechnr: "", titles: Array(7).fill(t),
    days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `k4-${tag}-${n}-${i}`, status: "", kritisch: "", ln: "", lo: "", re: "" })),
    pers: [] }));
  await im(A, () => A.P.planungRepository.writeWeek(tag, { tag, monday: tag + "T00:00:00.000Z", blocks }));
  for (const k of MAGAZINE) {
    await im(A, async () => {
      const alt = await A.S.sGet(k, {});
      const neu = { ...(alt || {}) };
      TITEL.forEach((t, n) => { neu[`${tag}|${n}|k4`] = { titel: t }; });
      await A.S.sSet(k, neu);
    });
  }
  // Jedes Gerät öffnet die Woche (Bildschirm + Basis der Fusion).
  for (const D of [A, B]) D.schirm = await im(D, () => D.P.planungRepository.readWeek(tag));
}

// ------------------------------------------------------------
//  dupB — der Datenpfad von App.jsx:8506-8600, Zeile für Zeile, ohne React.
//  `updateWeek` (App.jsx:2409) = Kopie des Bildschirms, mutieren, planen.
// ------------------------------------------------------------
const mutieren = (D, fn) => { const w = klon(D.schirm); fn(w); D.schirm = w; D.file.plane(w.tag, w); };
function dupB(D, bi, { an, frageMs = 60, nachFrage = null }) {
  return im(D, async () => {
    const week = D.schirm;
    const toast = (t, art) => D.toasts.push([art || "ok", t]);
    const { ansEnde: dupEnde } = await D.KN.kastenDuplikatZiel(week, bi);
    if (!await D.DF.wocheNochFrisch(week)) { toast(D.DF.DUPLIZIEREN_VERALTET, "warn"); return "abgesagt"; }
    await schlaf(frageMs);   // frage({titel:"Baustellenkasten duplizieren?"}) — beide bestätigen
    if (!await D.DF.wocheNochFrisch(week)) { toast(D.DF.DUPLIZIEREN_VERALTET, "warn"); return "abgesagt"; }
    if (nachFrage) await nachFrage();   // ⑦ : ein langsames Gerät — zwischen zweiter Frische und Schreibung
    const dupVorher = D.DF.kastenKennungen(week);
    const kopieBauen = (quelle) => {
      const cp = klon(quelle);
      cp.days.forEach((d) => { d.status = ""; d.kritisch = ""; d.ln = ""; d.lo = ""; d.re = ""; });
      return D.SID.blockMitNeuenSids(D.SP.ausDerZeile(cp));
    };
    const dupGespeichert = dupEnde ? null : D.DF.duplikatGespeichert(week.tag, bi, dupVorher, { an, frist: 3000 });
    if (typeof D.DF.duplikatAnlegen === "function") {
      // NACH dem Fix (App.jsx) : die Kopie wird geschrieben, bevor irgendetwas rückt.
      const dupErg = await D.DF.duplikatAnlegen(week, bi, dupEnde ? week.blocks.length : bi + 1, kopieBauen);
      if (dupErg.woche) mutieren(D, (w) => { Object.keys(w).forEach((k) => delete w[k]); Object.assign(w, klon(dupErg.woche)); });
      if (!dupErg.ok) { toast(dupErg.text, dupErg.grund === "veraltet" ? "warn" : "err"); return "abgesagt"; }
    } else {
      // VOR dem Fix (Prod 3.5.5) : der Bildschirm bekommt die Kopie, die Entprellung schreibt.
      mutieren(D, (w) => { w.blocks.splice(dupEnde ? w.blocks.length : bi + 1, 0, kopieBauen(w.blocks[bi])); });
    }
    if (dupEnde) return "dupliziert";
    if (await dupGespeichert !== "ok") { toast(D.DF.DUPLIKAT_NICHT_NACHGEZOGEN, "err"); return "nicht-nachgezogen"; }
    const namen = ["state:hinweise", ...D.BC.DUPLIKATION_PIPE_SPEICHER, ...D.BC.DUPLIKATION_SCHICHT_SPEICHER.filter((k) => k !== "state:conf2")];
    const gelesen = await Promise.all(namen.map(async (k) => [k, await D.S.sGet(k, {})]));
    const neu = D.BC.nachDuplikationReindexieren({ weekTag: week.tag, wi: 0, speicher: Object.fromEntries(gelesen) }, bi);
    const paare = Object.entries(neu);
    const erg = await D.DS.duplikationSchreiben(paare, Object.fromEntries(gelesen));
    if (erg.some((r) => r && r.status === "rejected")) toast("Die Nummerierung konnte nicht überall nachgezogen werden — bitte die Seite neu laden.", "err");
    return "dupliziert";
  });
}

// Was der SERVER am Ende hält : die Woche (Tabellen) und die Magazine (app_state).
async function endstand(tag) {
  await A.file.spuelen(); await B.file.spuelen();
  await schlaf(500);
  const woche = await im(A, () => A.P.planungRepository.readWeek(tag, { basis: false }));
  const titel = woche.blocks.map((b) => b.titles[0]);
  const magazine = {};
  for (const k of MAGAZINE) {
    const rows = (await G.db.query(`select value from public.app_state where key = $1`, [k])).rows;
    const v = rows[0] ? (typeof rows[0].value === "string" ? JSON.parse(rows[0].value) : rows[0].value) : {};
    magazine[k] = Object.fromEntries(Object.entries(v || {}).filter(([kk]) => kk.startsWith(tag + "|")));
  }
  // Ein Eintrag `<tag>|<i>|k4` muss am Kasten i hängen, der seinen Titel trägt.
  const falsch = [];
  for (const [k, eintraege] of Object.entries(magazine)) {
    for (const [kk, v] of Object.entries(eintraege)) {
      const i = Number(kk.split("|")[1]);
      if (titel[i] !== v.titel) falsch.push(`${k} ${kk} → ${v.titel}, Kasten ${i} ist ${titel[i]}`);
    }
  }
  return { titel, kopien: titel.filter((t) => t === "Beta").length - 1, falsch };
}
const sichtbareAbsage = (D) => D.toasts.some(([art, t]) => art === "warn" && /nichts dupliziert/.test(t));

function gleichzeitig(tag, an, versatzB = 0) {
  return async () => {
    await wocheAnlegen(tag);
    A.toasts.length = 0; B.toasts.length = 0;
    const [ra, rb] = await Promise.all([dupB(A, 1, { an }), schlaf(versatzB).then(() => dupB(B, 1, { an }))]);
    const e0 = await endstand(tag);
    // Nachspiel : beide arbeiten weiter (eine gewöhnliche Eingabe im Kasten Alpha),
    // die Entprellung schreibt, was der Bildschirm noch hält.
    for (const D of [A, B]) await im(D, async () => { mutieren(D, (w) => { w.blocks[0].addr = "Nachspiel " + D.name; }); await D.file.spuelen(); });
    const e = await endstand(tag);
    const sag = (D) => JSON.stringify(D.toasts.map(([art, t]) => art + ":" + String(t).slice(0, 60)));
    globalThis.process.stdout.write(`[K4 ${tag} Schalter ${an ? "AN" : "AUS"}${versatzB ? " versetzt " + versatzB + " ms" : ""}] A=${ra} B=${rb} · Server direkt ${JSON.stringify(e0.titel)} · nach Nachspiel ${JSON.stringify(e.titel)} · Kopien ${e.kopien} · Magazine falsch ${e.falsch.length}${e.falsch.length ? " (" + e.falsch.join("; ") + ")" : ""} · Absage sichtbar A=${sichtbareAbsage(A)} B=${sichtbareAbsage(B)} · Meldungen A=${sag(A)} B=${sag(B)}\n`);
    // Nie zwei stille Kopien : genau eine Kopie, und das andere Gerät hat es GESAGT.
    expect(e.kopien).toBe(1);
    expect([ra, rb].filter((r) => r === "dupliziert").length).toBe(1);
    const verlierer = ra === "dupliziert" ? B : A;
    expect(sichtbareAbsage(verlierer)).toBe(true);
    // Die Magazine hängen an ihrem Kasten.
    expect(e.falsch).toEqual([]);
  };
}

describe("K4-DUPLIKAT-KOLLISION — zwei Geräte duplizieren denselben Kasten", () => {
  it("① Schalter AUS (Standard), beide bestätigen innerhalb der Entprellung", gleichzeitig("2026-11-30", false), 60000);
  it("② Schalter AN, beide bestätigen innerhalb der Entprellung", gleichzeitig("2026-12-07", true), 60000);

  it("③ nacheinander : B hat A's Kopie gelesen → zwei gewollte Kopien, Magazine +2", async () => {
    const tag = "2026-12-14";
    await wocheAnlegen(tag);
    expect(await dupB(A, 1, { an: false })).toBe("dupliziert");
    await A.file.spuelen(); await schlaf(500);
    B.schirm = await im(B, () => B.P.planungRepository.readWeek(tag));
    expect(await dupB(B, 1, { an: false })).toBe("dupliziert");
    const e = await endstand(tag);
    globalThis.process.stdout.write(`[K4 ${tag} nacheinander] Server ${JSON.stringify(e.titel)} · Magazine falsch ${e.falsch.length}\n`);
    expect(e.titel).toEqual(["Alpha", "Beta", "Beta", "Beta", "Gamma", "Delta"]);
    expect(e.falsch).toEqual([]);
  }, 60000);

  it("④ ein Gerät allein : eine Kopie direkt daneben, Magazine +1", async () => {
    const tag = "2026-12-21";
    await wocheAnlegen(tag);
    A.toasts.length = 0;
    expect(await dupB(A, 1, { an: false })).toBe("dupliziert");
    const e = await endstand(tag);
    expect(e.titel).toEqual(["Alpha", "Beta", "Beta", "Gamma", "Delta"]);
    expect(e.falsch).toEqual([]);
    expect(A.toasts.filter(([art]) => art !== "ok")).toEqual([]);
  }, 60000);

  it("⑤ B bestätigt 150 ms nach A (Schalter AUS)", gleichzeitig("2026-12-28", false, 150), 60000);

  it("⑦ B ist langsam : A schreibt ganz zwischen B's zweiter Frische und B's Schreibung (Schalter AUS)", async () => {
    const tag = "2027-01-04";
    await wocheAnlegen(tag);
    A.toasts.length = 0; B.toasts.length = 0;
    let ra;
    const rb = await dupB(B, 1, { an: false, nachFrage: async () => { ra = await dupB(A, 1, { an: false }); await A.file.spuelen(); } });
    const e0 = await endstand(tag);
    for (const D of [A, B]) await im(D, async () => { mutieren(D, (w) => { w.blocks[0].addr = "Nachspiel " + D.name; }); await D.file.spuelen(); });
    const e = await endstand(tag);
    globalThis.process.stdout.write(`[K4 ${tag} B langsam] A=${ra} B=${rb} · Server direkt ${JSON.stringify(e0.titel)} · nach Nachspiel ${JSON.stringify(e.titel)} · Magazine falsch ${e.falsch.length} · Absage sichtbar B=${sichtbareAbsage(B)}\n`);
    expect(ra).toBe("dupliziert");
    expect(rb).toBe("abgesagt");
    expect(sichtbareAbsage(B)).toBe(true);
    expect(e.kopien).toBe(1);
    expect(e.falsch).toEqual([]);
  }, 60000);

  it("⑥ Quelltext : dupB schreibt über duplikatAnlegen, bevor der Bildschirm und die Magazine rücken", () => {
    const app = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const von = app.indexOf("const kopieBauen=(quelle)=>{");
    expect(von).toBeGreaterThan(0);
    const stueck = app.slice(von, app.indexOf("const namen=[\"state:hinweise\"", von));
    const i = (s) => stueck.indexOf(s);
    expect(i("duplikatGespeichert(week.tag,bi,dupVorher)")).toBeGreaterThan(0);
    expect(i("await duplikatAnlegen(week,bi,dupEnde?week.blocks.length:bi+1,kopieBauen)")).toBeGreaterThan(i("duplikatGespeichert(week.tag,bi,dupVorher)"));
    expect(i("if(!dupErg.ok){")).toBeGreaterThan(i("await duplikatAnlegen("));
    expect(i("chatRepository.bloeckeVerschieben")).toBeGreaterThan(i("if(!dupErg.ok){"));
    expect(stueck).not.toMatch(/w\.blocks\.splice\(/);
  });
});
