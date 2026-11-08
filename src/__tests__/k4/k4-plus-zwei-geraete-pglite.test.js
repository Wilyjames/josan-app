// ============================================================
//  29.10.2026 · K4-PLUS (Leitstand K4 ; Koordinator #43 6493588420) —
//  ZWEI GERÄTE LEGEN GLEICHZEITIG AN : « + Baustelle » (addB), Wochenmatrix
//  « ＋ Baustelle » (addForDay), « + Woche » (addWeek) und « Woche kopieren »
//  (copyWeek). Dasselbe Rennen, das K4-DUPLIKAT-KOLLISION bei `dupB` fand
//  (zwei stille Kopien, verschobene Magazine) — hier für die Anlege-Gesten.
//
//  AUFBAU (Muster : K4-DUPLIKAT, src/__tests__/k4/duplikat-zwei-geraete-pglite
//  auf fix/k4-duplikat-zwei-geraete) : zwei Geräte = zwei Modulgraphen,
//  getrennt per AsyncLocalStorage, auf EINER PGlite mit allen Migrationen,
//  Planung aus den Tabellen (read_from = tables), 40 ms Latenz je Aufruf.
//  Die Gesten sind die DATENPFADE von App.jsx, ohne React :
//   · addB / addForDay : `mut` → updateWeek → schreibFile (400 ms) →
//     writeWeekZusammengefuehrt (App.jsx:2366, die Porte des Bildschirms) ;
//   · addWeek / copyWeek : die neue Woche an den Bildschirm, dann
//     `persistAll` (App.jsx:2284) : writeIndex(alle Tags) + writeWeek JEDER
//     geladenen Woche (die Stammdaten-Schreibung von persistAll ist hier
//     ausgelassen — sie hat ihre eigene CAS-Folge).
//
//  ERWARTET : jede Anlage genau einmal oder eine sichtbare Absage ; keine
//  stille zweite Kopie ; keine fremde Eingabe überschrieben ; die Magazine
//  mit Kasten-Position (state:elkontrolle, state:dateien_status) hängen an
//  IHREM Kasten.
//
//  BEFUND (gemessen, 3.5.5 wie nach K4-PLUS) : die ANLAGE hält — beide Kästen
//  stehen genau einmal, die Magazine stimmen ; ③ ④ enden mit einer sichtbaren
//  Absage des zweiten Geräts (« Die Woche muss zuerst neu geladen werden »,
//  « Dieser Kasten wurde gerade von jemand anderem geändert »), nichts wird
//  still überschrieben. OFFEN (kein Fix hier, berührt die Fusion, an der
//  K4-DUPLIKAT arbeitet) : nach der Fusion von ① ② steht B's neuer Kasten
//  HINTER dem von A ; B's offener Kasten (Index) zeigt dann A's Kasten. B's
//  nächste Eingabe landet dort und kommt als SICHTBARER Konflikt zurück
//  (`setPlanKonflikte`) ; B's eigener Kasten bleibt leer stehen.
//
//  Fälle :
//   ① addB auf beiden Geräten gleichzeitig (+ Nachspiel : jedes Gerät tippt
//     den Titel in SEINEN neuen Kasten) ;
//   ② addForDay (Tag 2) auf beiden Geräten gleichzeitig (+ Nachspiel) ;
//   ③ « + Woche » : beide legen dieselbe neue Woche an, nachdem A in einer
//     schon geladenen Woche etwas eingetragen hat ;
//   ④ « Woche kopieren → +7 » : beide kopieren dieselbe Woche gleichzeitig.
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
const GERAET_A = "00000000-0000-4000-8000-0000d4a10001";
const GERAET_B = "00000000-0000-4000-8000-0000d4a10002";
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
    const W = await import("../../lib/woche.js");
    const TM = await import("../../lib/tagMarken.js");
    const SID = await import("../../lib/schichtId.js");
    const SF = await import("../../lib/schreibfile.js");
    const D = { name, S, P, W, TM, SID, toasts: [], schirm: null, wochen: [] };
    D.file = SF.schreibFile({
      // App.jsx:2366-2376 : `r.woche` wird die Wahrheit des Bildschirms ; die ungelösten Konflikte gehen
      // sichtbar an den Bildschirm (`setPlanKonflikte`) — hier als « warn » mitgeschrieben.
      schreiben: async (tag, w) => { const r = await P.planungRepository.writeWeekZusammengefuehrt(tag, w); if (r && r.woche) D.schirm = r.woche;
        if (r && r.konflikte && r.konflikte.length) D.toasts.push(["warn", "Konflikt: " + r.konflikte.map((k) => k.pfad || k.path || JSON.stringify(k).slice(0, 60)).join(", ")]); return r; },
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
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, `plus-${n}@k4.test`]);
    await G.db.query(`insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')`, [id, `plus-${n}@k4.test`]);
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
const mutieren = (D, fn) => { const w = klon(D.schirm); fn(w); D.schirm = w; D.file.plane(w.tag, w); };

async function wocheAnlegen(tag) {
  const blocks = TITEL.map((t, n) => ({ ...A.W.emptyBlock(), addr: "", rechnr: "", titles: Array(7).fill(t),
    days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `k4p-${tag}-${n}-${i}`, status: "", kritisch: "", ln: "", lo: "", re: "" })),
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
  for (const D of [A, B]) D.schirm = await im(D, () => D.P.planungRepository.readWeek(tag));
}

async function endstand(tag) {
  await A.file.spuelen(); await B.file.spuelen();
  await schlaf(500);
  const woche = await im(A, () => A.P.planungRepository.readWeek(tag, { basis: false }));
  const titel = (woche ? woche.blocks : []).map((b) => b.titles[0] || "");
  const falsch = [];
  for (const k of MAGAZINE) {
    const rows = (await G.db.query(`select value from public.app_state where key = $1`, [k])).rows;
    const v = rows[0] ? (typeof rows[0].value === "string" ? JSON.parse(rows[0].value) : rows[0].value) : {};
    for (const [kk, e] of Object.entries(v || {})) {
      if (!kk.startsWith(tag + "|")) continue;
      const i = Number(kk.split("|")[1]);
      if (titel[i] !== e.titel) falsch.push(`${k} ${kk} → ${e.titel}, Kasten ${i} ist ${titel[i]}`);
    }
  }
  return { woche, titel, falsch };
}
const log = (s) => globalThis.process.stdout.write(s + "\n");
const sag = (D) => JSON.stringify(D.toasts.map(([art, t]) => art + ":" + String(t).slice(0, 70)));

// ---------- ① ② Kasten anlegen ----------
//  Der Datenpfad von addB (App.jsx:8139) und addForDay (App.jsx:8350) : ein
//  leerer Kasten ans Ende, `kastenAngelegt`, die Entprellung schreibt.
const addB = (D) => im(D, async () => { mutieren(D, (w) => { w.blocks.push(D.W.emptyBlock()); }); });
const addForDay = (D, d) => im(D, async () => { mutieren(D, (w) => { const nb = D.W.emptyBlock(); D.TM.markeSetzen(nb.days[d], "geplant", true); w.blocks.push(nb); }); });

function kastenGleichzeitig(tag, geste) {
  return async () => {
    await wocheAnlegen(tag);
    A.toasts.length = 0; B.toasts.length = 0;
    const iA = A.schirm.blocks.length, iB = B.schirm.blocks.length;
    await Promise.all([geste(A), geste(B)]);
    const e0 = await endstand(tag);
    // Nachspiel : jedes Gerät tippt den Titel in den Kasten, den ES eben angelegt hat (auf SEINEM Bildschirm).
    for (const [D, i] of [[A, iA], [B, iB]]) await im(D, async () => {
      const j = D.schirm.blocks.length > i ? i : D.schirm.blocks.length - 1;
      mutieren(D, (w) => { w.blocks[j].titles = Array(7).fill("Neu " + D.name); }); await D.file.spuelen();
    });
    const e = await endstand(tag);
    log(`[K4-PLUS ${tag}] Server direkt ${JSON.stringify(e0.titel)} · nach Nachspiel ${JSON.stringify(e.titel)} · Magazine falsch ${e.falsch.length} · Meldungen A=${sag(A)} B=${sag(B)}`);
    // Die ANLAGE selbst : beide Kästen stehen, keiner verloren, keiner doppelt (gemessen : grün schon in 3.5.5).
    expect(e0.titel).toEqual([...TITEL, "", ""]);
    const neu = e.titel.filter((t) => t.startsWith("Neu ") || t === "");
    // Kein Kasten verloren, keiner doppelt : die vier alten in Ordnung, dazu genau die zwei neuen —
    // ODER ein Gerät hat es GESAGT (dann genau einer).
    expect(e.titel.slice(0, 4)).toEqual(TITEL);
    const gesagt = [...A.toasts, ...B.toasts].some(([art]) => art === "err" || art === "warn");
    if (gesagt) expect(neu.length).toBeGreaterThanOrEqual(1);
    else expect(neu.sort()).toEqual(["Neu A", "Neu B"]);
    expect(e.falsch).toEqual([]);
  };
}

// ---------- ③ ④ Woche anlegen / kopieren ----------
//  persistAll (App.jsx:2284) : writeIndex(alle Tags des Geräts) + writeWeek jeder Woche des Geräts.
const persistAll = (D, weeks) => im(D, async () => {
  const fehler = [];
  try { await D.P.planungRepository.writeIndex(weeks.map((w) => w.tag)); } catch (e) { fehler.push("index: " + e.message); }
  for (const w of weeks) { try { await D.P.planungRepository.writeWeek(w.tag, w); } catch (e) { fehler.push(w.tag + ": " + e.message); } }
  if (fehler.length) D.toasts.push(["err", fehler.join(" · ")]);
});
const addWeek = (D, tag) => { const w = { tag, monday: tag + "T00:00:00.000Z", blocks: [] }; D.wochen = [...D.wochen.filter((x) => x.tag !== tag), w]; return persistAll(D, D.wochen); };
const copyWeek = (D, quelle, ziel) => im(D, async () => {
  const src = D.wochen.find((w) => w.tag === quelle);
  const blocks = klon(src.blocks); blocks.forEach((b) => { b.rechnr = ""; b.days.forEach((x) => { x.status = ""; x.ln = ""; x.lo = ""; x.re = ""; }); });
  const w = D.SID.wocheMitNeuenSids({ tag: ziel, monday: ziel + "T00:00:00.000Z", blocks });
  D.wochen = [...D.wochen, w];
  return persistAll(D, D.wochen);
});
async function beideLaden(tags) {
  for (const D of [A, B]) {
    D.wochen = [];
    for (const t of tags) D.wochen.push(await im(D, () => D.P.planungRepository.readWeek(t)));
  }
}
async function indexLesen() { return im(A, () => A.P.planungRepository.listWeeks()); }

describe("K4-PLUS · zwei Geräte legen gleichzeitig an", () => {
  it("① « + Baustelle » (addB) auf beiden Geräten gleichzeitig", kastenGleichzeitig("2027-02-01", addB), 90000);
  it("② Wochenmatrix « ＋ Baustelle » (addForDay, Tag 2) auf beiden Geräten gleichzeitig", kastenGleichzeitig("2027-02-08", (D) => addForDay(D, 2)), 90000);

  it("③ « + Woche » : beide legen dieselbe Woche an — nachdem A in einer geladenen Woche eingetragen hat", async () => {
    const alt = "2027-03-01", neu = "2027-03-08";
    await wocheAnlegen(alt);
    await beideLaden([alt]);
    A.toasts.length = 0; B.toasts.length = 0;
    // A trägt in der geladenen Woche etwas ein (die Entprellung schreibt) ; B hält die Woche von vorher.
    A.schirm = A.wochen[0];
    await im(A, async () => { mutieren(A, (w) => { w.blocks[0].addr = "A trug ein"; }); await A.file.spuelen(); });
    A.wochen = [A.schirm];
    await Promise.all([addWeek(A, neu), addWeek(B, neu)]);
    await schlaf(500);
    const idx = await indexLesen();
    const e = await endstand(alt);
    const wNeu = await im(A, () => A.P.planungRepository.readWeek(neu, { basis: false }));
    log(`[K4-PLUS + Woche] Index ${JSON.stringify(idx)} · ${alt} Kasten 0 addr=${JSON.stringify(e.woche.blocks[0].addr)} · ${neu} da=${!!wNeu} · Meldungen A=${sag(A)} B=${sag(B)}`);
    expect((idx || []).filter((t) => t === neu)).toHaveLength(1);
    expect(wNeu).toBeTruthy();
    // Die Eintragung von A darf B's « + Woche » nicht still überschreiben.
    const gesagtB = B.toasts.some(([art]) => art === "err" || art === "warn");
    if (!gesagtB) expect(e.woche.blocks[0].addr).toBe("A trug ein");
    expect(e.titel.slice(0, 4)).toEqual(TITEL);
  }, 90000);

  it("④ « Woche kopieren → +7 » : beide kopieren dieselbe Woche gleichzeitig", async () => {
    const quelle = "2027-04-05", ziel = "2027-04-12";
    await wocheAnlegen(quelle);
    await beideLaden([quelle]);
    A.toasts.length = 0; B.toasts.length = 0;
    await Promise.all([copyWeek(A, quelle, ziel), copyWeek(B, quelle, ziel)]);
    await schlaf(500);
    const idx = await indexLesen();
    const z = await im(A, () => A.P.planungRepository.readWeek(ziel, { basis: false }));
    const titel = (z ? z.blocks : []).map((b) => b.titles[0]);
    const sids = (z ? z.blocks : []).flatMap((b) => b.days.map((x) => x.sid)).filter(Boolean);
    const q = await endstand(quelle);
    log(`[K4-PLUS Woche kopieren] Index ${JSON.stringify(idx)} · Ziel ${JSON.stringify(titel)} · Sids eindeutig ${new Set(sids).size === sids.length} (${sids.length}) · Quelle ${JSON.stringify(q.titel)} · Meldungen A=${sag(A)} B=${sag(B)}`);
    expect((idx || []).filter((t) => t === ziel)).toHaveLength(1);
    expect(titel, "die Zielwoche trägt die Kästen der Quelle genau einmal").toEqual(TITEL);
    expect(new Set(sids).size).toBe(sids.length);
    expect(q.titel).toEqual(TITEL);
    expect(q.falsch).toEqual([]);
  }, 90000);
});
