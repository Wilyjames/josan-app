// ============================================================
//  29.10.2026 · K4-NOTIF-WERKZEUGE (Koordinator #43 6501224852) —
//  supabase/functions/backfill/index.ts, PHASE 3 (Glocke), unter
//  read_from["notifications:kv"] = "aus".
//
//  Phase 3 spielt `state:notifv2` per notification_upsert in die Tabelle
//  `notifications`. Unter « aus » ist diese Kopie EINGEFROREN und die Tabelle
//  die Quelle : ein Rückspiel würde den Stand vom Abschalten über die Tabelle
//  legen (notification_upsert holt eine zurückgezogene Zeile zurück und setzt
//  sie ungelesen). Die Phase liest dann die Tabelle (Zählung), nicht die Kopie.
//  Der Schalter wird GELESEN (app_config.read_from), nie angenommen.
//
//  Der Block wird aus index.ts GESCHNITTEN (koerperAb), von den Typen befreit
//  (vite transformWithOxc) und mit einem gefälschten Service-Client GESPIELT.
//  Kein Deploy, kein Projekt.
//   ① aus : kein Lesen von state:notifv2/notifstatus, kein notification_upsert,
//     die Tabelle wird gezählt ;
//   ② an (Schlüssel fehlt) und ③ notifications = kv : wie heute ;
//   ④ app_config unlesbar : die Phase bricht ab, ohne die Kopie zu spielen ;
//   ⑤ die Statistik nennt die Quelle.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import { koerperAb } from "../_fenster.js";

const TS = readFileSync(new URL("../../../supabase/functions/backfill/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const ANKER = 'if (p3) await phaseLauf("p3", async () =>';

let phase3;
beforeAll(async () => {
  const i = TS.indexOf(ANKER);
  expect(i, "Phase 3 in backfill/index.ts nicht gefunden").toBeGreaterThan(-1);
  const block = koerperAb(TS, i);   // de l'ancre à l'accolade appariée, ancre incluse
  const koerper = block.slice(block.indexOf("{"));
  expect(koerper).toContain("notification_upsert");
  const { code } = await transformWithOxc(`(async function phase3(admin, kv, stats, clean, imEnum) ${koerper})`, "phase3.ts", { lang: "ts" });
  phase3 = new Function("return " + code.trim().replace(/;$/, ""))();
});

const clean = (s) => String(s ?? "").trim();
const imEnum = (w, erlaubt, sonst) => { const x = clean(w); return erlaubt.includes(x) ? x : sonst; };
const PROFIL = { id: "p-1", role: "disposition", drole: "verwaltung", droles: [], mitarbeiter_id: null, aktiv: true };

function spielen({ karte, configFehler = null }) {
  const spur = { kv: [], rpc: [], from: [] };
  const ergebnis = (tabelle, st) => {
    if (tabelle === "app_config") return configFehler ? { data: null, error: { message: configFehler } } : { data: karte === undefined ? null : { value: karte }, error: null };
    if (tabelle === "profiles") return { data: [PROFIL], error: null };
    if (tabelle === "notifications") return st.count ? { data: null, count: 3, error: null } : { data: null, error: null };
    return { data: null, error: null };
  };
  const admin = {
    from(tabelle) {
      const st = { count: false };
      spur.from.push(tabelle);
      const b = {
        select(_c, opt) { if (opt && opt.count) st.count = true; return b; },
        eq() { return b; }, is() { return b; }, not() { return b; }, like() { return b; }, in() { return b; },
        update() { return b; },
        maybeSingle() { return Promise.resolve(ergebnis(tabelle, st)); },
        then(ok, nein) { return Promise.resolve(ergebnis(tabelle, st)).then(ok, nein); },
      };
      return b;
    },
    rpc(name, args) { spur.rpc.push([name, args]); return Promise.resolve({ data: "nid-1", error: null }); },
  };
  const kv = async (key) => {
    spur.kv.push(key);
    if (key === "state:notifv2") return [{ id: "n-1", an: "dispo:verwaltung", typ: "dokument_ablauf", titel: "FIT läuft ab", text: "eingefroren" }];
    if (key === "state:notifstatus") return {};
    return null;
  };
  const stats = {};
  return { spur, stats, lauf: () => phase3(admin, kv, stats, clean, imEnum) };
}

describe("backfill Phase 3 unter notifications:kv = aus", () => {
  it("① aus : die Tabelle wird gelesen, die eingefrorene Kopie weder gelesen noch zurückgespielt", async () => {
    const w = spielen({ karte: { notifications: "tables", "notifications:kv": "aus" } });
    await w.lauf();
    expect(w.spur.kv).not.toContain("state:notifv2");
    expect(w.spur.kv).not.toContain("state:notifstatus");
    expect(w.spur.rpc.map((x) => x[0])).not.toContain("notification_upsert");
    expect(w.spur.from).toContain("notifications");
    expect(w.stats.nfQuelle).toBe("tabelle");
    expect(w.stats.nfTabelle).toBe(3);
    expect(String(w.stats.nfHinweis)).toMatch(/notifications:kv = aus/);
  });

  for (const [name, karte] of [["② an (Schlüssel fehlt)", { notifications: "tables" }], ["③ notifications = kv", { notifications: "kv", "notifications:kv": "aus" }], ["②bis keine Karte", undefined]]) {
    it(name + " : wie heute — die Kopie wird gespielt", async () => {
      const w = spielen({ karte });
      await w.lauf();
      expect(w.spur.kv).toContain("state:notifv2");
      const upserts = w.spur.rpc.filter((x) => x[0] === "notification_upsert");
      expect(upserts.length).toBe(1);
      expect(upserts[0][1].p_quelle_id).toBe("kv:n-1");
      expect(w.stats.nfNotifs).toBe(1);
    });
  }

  it("⑤ die Statistik nennt die Quelle (kv / tabelle)", async () => {
    const an = spielen({ karte: { notifications: "tables" } });
    await an.lauf();
    expect(an.stats.nfQuelle).toBe("kv");
  });

  it("④ app_config unlesbar : der Schalter wird nicht angenommen — die Phase bricht ab, ohne die Kopie zu spielen", async () => {
    const w = spielen({ karte: undefined, configFehler: "permission denied" });
    await expect(w.lauf()).rejects.toThrow(/app_config/);
    expect(w.spur.kv).not.toContain("state:notifv2");
    expect(w.spur.rpc).toEqual([]);
  });
});
