// ============================================================
//  HOTFIX FRISCHE WOCHE (31.10.2026, Basis r363.5) — UNBERÜHRTE KÄSTEN
//  KOLLIDIEREN NICHT MEHR.
//  plan_kasten_hash = md5 der GESENDETEN Form. Eine Woche ausserhalb von
//  leererTag (Feld fehlt → null im Paket) wurde so gespeichert ; die Relesung
//  gibt "" ; der unberührte Kasten ging mit anderer Prüfsumme zurück, der
//  erste Planer schrieb alle Kästen neu, der zweite bekam kasten_geaendert.
//   ① frische Woche (neu geschrieben) : zwei Planer, zwei Kästen → ok/ok ;
//      derselbe Kasten → genau ein kasten_geaendert.
//   ② (Prüfer a) Woche SCHON mit null gespeichert (alter Weg, direkt per
//      RPC) : schon das ERSTE Schreiben vergleicht kanonisch — ok/ok, die
//      unberührten Kästen werden nicht neu geschrieben.
//   ③ (Prüfer b) funktion ausserhalb des Katalogs (Import/Saat) bleibt beim
//      ersten Schreiben UND nach einer Geste an einem anderen Kasten erhalten.
//  Harness wie k4/duplikat-zwei-geraete-pglite : zwei Geräte = zwei
//  Modulgraphen, EINE PGlite mit allen Migrationen, read_from.planung = tables.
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
const GERAET_A = "00000000-0000-4000-8000-0000f3a00001";
const GERAET_B = "00000000-0000-4000-8000-0000f3a00002";
const SAAT_FUNKTION = "Saat-Sonderfunktion XY";   // absichtlich NICHT im Katalog
let G, A, B;
const adapter = {};
const lsMaps = { A: new Map(), B: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];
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
    return { name, S, P, W, schirm: null };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, n] of [[GERAET_A, "a"], [GERAET_B, "b"]]) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, `planer-${n}@fw.test`]);
    await G.db.query(`insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')`, [id, `planer-${n}@fw.test`]);
  }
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
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', '{"planung":"tables"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  A = await geraetLaden("A");
  B = await geraetLaden("B");
  G.latenz = 30;
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });

const TITEL = ["Alpha", "Beta", "Gamma", "Delta"];
// Absichtlich NICHT über leererTag : kunde/anr/… fehlen (wie eine Woche aus Import, Saat, altem Code)
function rohWoche(tag) {
  const blocks = TITEL.map((t, n) => ({ ...A.W.emptyBlock(), addr: "", rechnr: "", titles: Array(7).fill(t),
    days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `fw-${tag}-${n}-${i}`, status: "", kritisch: "", ln: "", lo: "", re: "" })),
    pers: n === 3 ? [{ perDay: Array.from({ length: 7 }, () => ({ funktion: SAAT_FUNKTION, gemeldet: "Muster, Max", abgerechnet: "", auto: "" })) }] : [] }));
  return { tag, monday: tag + "T00:00:00.000Z", blocks };
}
/** Neuer Weg : writeWeek des Repositorys (mit Fix : kanonische Form). */
const anlegenNeu = (tag) => im(A, () => A.P.planungRepository.writeWeek(tag, rohWoche(tag)));
/** Alter Stand : die Woche liegt schon mit null in den Tabellen (packWeek ohne Normalisierung, direkt an die RPC). */
async function anlegenAlt(tag) {
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: GERAET_A, role: "authenticated" })]);
  const r = (await G.db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [tag, JSON.stringify(A.W.packWeek(rohWoche(tag)))])).rows[0].r;
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  expect(r.ok).toBe(true);
}
const hashes = async (tag) => (await G.db.query("select inhalt_hash from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by block_index", [tag])).rows.map((r) => r.inhalt_hash);
async function gespeicherteFunktion(tag) {
  const k = (await G.db.query("select b.kasten, b.zeilen_anzahl, b.id from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 and b.block_index = 3", [tag])).rows[0];
  const z = (await G.db.query("select z.roh from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id where s.block_id = $1 and s.wochentag = 0 and z.zeilen_index = 0", [k.id])).rows[0];
  return z && z.roh ? z.roh[0] : undefined;
}
const uhr = (w, bi) => w.blocks[bi].days[0].uhrzeit;
async function geste(D, tag, bi, wert) {
  return im(D, async () => {
    const w = klon(D.schirm);
    w.blocks[bi].days[0].uhrzeit = wert;
    try {
      const r = await D.P.planungRepository.writeWeekZusammengefuehrt(tag, w);
      if (r && r.woche) D.schirm = r.woche;
      return r && r.konflikte && r.konflikte.length ? { konflikte: r.konflikte } : "ok";
    } catch (e) { return { code: e.code || e.message, kaesten: e.kaesten || null }; }
  });
}
async function beideOeffnen(tag) { for (const D of [A, B]) D.schirm = await im(D, () => D.P.planungRepository.readWeek(tag)); }

describe("HOTFIX frische Woche — unberührte Kästen kollidieren nicht", { timeout: 300000 }, () => {
  it("① frische Woche : zwei Planer sofort an zwei Kästen → ok/ok ; derselbe Kasten → genau ein kasten_geaendert", async () => {
    const tag = "2026-12-14";
    await anlegenNeu(tag);
    await beideOeffnen(tag);
    const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 1, "08:00 - 17:00")]);
    expect(erg).toEqual(["ok", "ok"]);
    const w = await im(A, () => A.P.planungRepository.readWeek(tag));
    expect([uhr(w, 0), uhr(w, 1), uhr(w, 2)]).toEqual(["06:00 - 15:00", "08:00 - 17:00", "07:00 - 16:00"]);

    const tag2 = "2026-12-21";
    await anlegenNeu(tag2);
    await beideOeffnen(tag2);
    const erg2 = await Promise.all([geste(A, tag2, 2, "06:00 - 15:00"), geste(B, tag2, 2, "10:00 - 19:00")]);
    expect(erg2.filter((x) => x === "ok").length).toBe(1);
    expect(erg2.find((x) => x !== "ok")).toEqual({ code: "kasten_geaendert", kaesten: [2] });
  });

  it("② (a) Woche schon mit null gespeichert : das ERSTE Schreiben vergleicht kanonisch — ok/ok, unberührte Kästen bleiben unangetastet", async () => {
    const tag = "2027-01-04";
    await anlegenAlt(tag);
    const vorher = await hashes(tag);
    await beideOeffnen(tag);
    const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 1, "08:00 - 17:00")]);
    expect(erg).toEqual(["ok", "ok"]);
    const nachher = await hashes(tag);
    expect(nachher[0]).not.toBe(vorher[0]);
    expect(nachher[1]).not.toBe(vorher[1]);
    expect([nachher[2], nachher[3]], "unberührt = nicht neu geschrieben").toEqual([vorher[2], vorher[3]]);
    const w = await im(A, () => A.P.planungRepository.readWeek(tag));
    expect([uhr(w, 0), uhr(w, 1), uhr(w, 2)]).toEqual(["06:00 - 15:00", "08:00 - 17:00", "07:00 - 16:00"]);

    const tag2 = "2027-01-11";
    await anlegenAlt(tag2);
    await beideOeffnen(tag2);
    const erg2 = await Promise.all([geste(A, tag2, 2, "06:00 - 15:00"), geste(B, tag2, 2, "10:00 - 19:00")]);
    expect(erg2.filter((x) => x === "ok").length).toBe(1);
    expect(erg2.find((x) => x !== "ok")).toEqual({ code: "kasten_geaendert", kaesten: [2] });
  });

  it("③ (b) funktion ausserhalb des Katalogs bleibt — beim ersten Schreiben und nach einer Geste an einem anderen Kasten", async () => {
    const tag = "2027-01-18";
    await anlegenNeu(tag);
    expect(await gespeicherteFunktion(tag), "erstes Schreiben").toBe(SAAT_FUNKTION);
    await beideOeffnen(tag);
    expect(await geste(A, tag, 0, "06:00 - 15:00")).toBe("ok");
    expect(await gespeicherteFunktion(tag), "nach Geste an Kasten 0").toBe(SAAT_FUNKTION);

    const tagAlt = "2027-01-25";
    await anlegenAlt(tagAlt);
    await beideOeffnen(tagAlt);
    expect(await geste(B, tagAlt, 1, "08:00 - 17:00")).toBe("ok");
    expect(await gespeicherteFunktion(tagAlt), "alte Woche, Geste an Kasten 1").toBe(SAAT_FUNKTION);
  });

  it("⑤ P1 : der Planer ändert GENAU den Kasten mit funktion ausserhalb des Katalogs (anderes Feld) → funktion bleibt ; ändert er die funktion selbst → seine", async () => {
    for (const [tag, anlegen] of [["2027-02-08", anlegenNeu], ["2027-02-15", anlegenAlt]]) {
      await anlegen(tag);
      await beideOeffnen(tag);
      // was der Schirm zeigt : der Text ausserhalb des Katalogs kommt als "" an (unpackWeek → normFunktion)
      expect(A.schirm.blocks[3].pers[0].perDay[0].funktion, "Schirm " + tag).toBe("");
      expect(await geste(A, tag, 3, "05:00 - 14:00"), tag).toBe("ok");
      expect(await gespeicherteFunktion(tag), "Geste im selben Kasten, " + tag).toBe(SAAT_FUNKTION);
      // die eigene Änderung der funktion gewinnt
      const r = await im(A, async () => { const w = klon(A.schirm); w.blocks[3].pers[0].perDay[0].funktion = "300 SAS"; try { await A.P.planungRepository.writeWeekZusammengefuehrt(tag, w); return "ok"; } catch (e) { return e.code || e.message; } });
      expect(r).toBe("ok");
      expect(await gespeicherteFunktion(tag), "funktion selbst geändert, " + tag).toBe("300 SAS");
    }
  });

  it("⑥ P2 : alte null-Woche, A fügt einen Kasten hinzu (B gleichzeitig an Kasten 1) → kein kasten_geaendert ; unberührte Kästen nicht neu geschrieben", async () => {
    const tag = "2027-02-22";
    await anlegenAlt(tag);
    const vorher = await hashes(tag);
    await beideOeffnen(tag);
    const hinzu = () => im(A, async () => {
      const w = klon(A.schirm); w.blocks.push({ ...A.W.emptyBlock(), titles: Array(7).fill("Epsilon") });
      try { const r = await A.P.planungRepository.writeWeekZusammengefuehrt(tag, w); if (r && r.woche) A.schirm = r.woche; return "ok"; } catch (e) { return { code: e.code || e.message, kaesten: e.kaesten || null }; }
    });
    const erg = await Promise.all([hinzu(), geste(B, tag, 1, "08:00 - 17:00")]);
    expect(erg.filter((x) => x && x.code === "kasten_geaendert"), JSON.stringify(erg)).toEqual([]);
    const nachher = await hashes(tag);
    expect(nachher.length).toBe(5);
    expect([nachher[0], nachher[2], nachher[3]], "unberührt = nicht neu geschrieben").toEqual([vorher[0], vorher[2], vorher[3]]);
    const w = await im(A, () => A.P.planungRepository.readWeek(tag));
    expect(w.blocks.map((b) => b.titles[0])).toEqual(["Alpha", "Beta", "Gamma", "Delta", "Epsilon"]);

    // allein, nacheinander : A fügt hinzu, dann B (hat vorher gelesen) an Kasten 2
    const tag2 = "2027-03-01";
    await anlegenAlt(tag2);
    const v2 = await hashes(tag2);
    await beideOeffnen(tag2);
    const r1 = await im(A, async () => { const x = klon(A.schirm); x.blocks.push({ ...A.W.emptyBlock(), titles: Array(7).fill("Epsilon") }); try { await A.P.planungRepository.writeWeekZusammengefuehrt(tag2, x); return "ok"; } catch (e) { return e.code; } });
    expect(r1).toBe("ok");
    const h2 = await hashes(tag2);
    expect(h2.slice(0, 4), "Kasten hinzu : alte Kästen nicht neu geschrieben").toEqual(v2);
    const r2 = await geste(B, tag2, 2, "09:00 - 18:00");
    expect(r2 === "ok" || (r2 && r2.code === "struktur_geaendert"), JSON.stringify(r2)).toBe(true);
  });

  it("④ kanonischPacken ist idempotent und reicht funktion durch (ohne Server)", () => {
    const w = rohWoche("2027-02-01");
    const k1 = A.P.kanonischPacken("2027-02-01-x", w);
    const k2 = A.P.kanonischPacken("2027-02-01-x", A.W.unpackWeek(k1));
    expect(k1.blocks[3].p[0][0][0]).toBe(SAAT_FUNKTION);
    // Kasten 3 (Saat-Funktion) : ohne gelesene Server-Form kann eine Relesung den Text nicht kennen — das deckt ⑤ mit Server ab
    expect(JSON.stringify(k1.blocks.slice(0, 3))).toBe(JSON.stringify(k2.blocks.slice(0, 3)));
    expect(JSON.stringify(k1.blocks[0])).not.toContain("null");
  });
});
