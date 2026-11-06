// ============================================================
//  06.11.2026 · LAUF 4 · LOT « notfall-sakra » — LE NOTFALL PARTAIT SANS SAKRA.
//
//  Relevé du contrôle de la prod (06.11) : `notfallSakra.js` lisait les
//  Stammdaten par `stammdatenSatzLesen`, qui demande à `mitarbeiter` treize
//  colonnes (pin, geburtstag, personalnr…) que le droit de colonne de
//  20260718400000_p5 (§11) ne donne PAS à `authenticated`. Réponse : 403
//  (42501) à chaque Notfall, la recherche du Sakra s'arrêtait en `null`, et
//  l'alerte ne partait qu'à l'Einsatzleitung.
//
//  Ce banc joue le VRAI chemin (Tür `sdLesen` réelle, client supabase réel
//  branché sur PGlite, toutes les migrations, rôle `authenticated`). Seul le
//  plan est un double : la semaine est posée telle que la porte la rend.
//  PAS de `supabaseTischrechte` : il rendrait la table entière et masquerait
//  précisément le droit de colonne que la prod applique.
//
//   ① la lecture du chemin Notfall répond 200, sans aucune colonne refusée ;
//   ② le Sakra de la Schicht est trouvé (cellule W1 avec maId) ;
//   ③ la Glocke part AUSSI à « ma:<id du Sakra> » ;
//   ④ les colonnes demandées par le chemin Notfall ⊂ grant de la migration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MONTAG = new Date(2026, 10, 23);
const DIENSTAG_MITTAG = new Date(2026, 10, 24, 12, 0, 0);
const zelle = (name, maId, funktion) => ({ gemeldet: name, maId, funktion });
const person = (name, maId, funktion, tag = 1) => ({
  name, perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? zelle(name, maId, funktion) : {})),
});
const WOCHE = {
  tag: "23.11-29.11.26", monday: MONTAG.toISOString(),
  blocks: [{
    titles: ["", "Baustelle Nord", "", "", "", "", ""],
    days: Array.from({ length: 7 }, (_, d) => (d === 1 ? { uhrzeit: "07:00-16:00" } : {})),
    pers: [person("Sakra Eins", "ma-sakra", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")],
  }],
};
vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: { listWeeks: async () => [WOCHE.tag], readWeek: async () => WOCHE },
}));

const MELDER = "00000000-0000-4000-8000-0000000e5a01";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const mitarbeiterFehler = () => G.protokoll.filter((p) => p.tabelle === "mitarbeiter" && p.status >= 400);

let S, M, T;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await roh("insert into auth.users (id, email) values ($1, 'helfer@notfall.test')", [MELDER]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'helfer@notfall.test', 'mitarbeiter', 'ma-helfer', 'Helfer Zwei')", [MELDER]);
  await roh(`insert into public.mitarbeiter (name, source_key, funktionen, aktiv, tel, pin) values
    ('Sakra Eins', 'ma-sakra', '{sakra}', true, '000', 'x'), ('Helfer Zwei', 'ma-helfer', '{helfer}', true, '000', 'y')`);
  G.sub = MELDER;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../modules/notifications/notfallSakra.js");
  M = await import("../../modules/notifications/maMeldung.js");
  T = await import("../../data/repositories/stammdatenTabellen.js");
}, 300000);
afterAll(async () => { await G.db?.close(); });

describe("Notfall-Sakra unter dem Spaltenrecht der Produktion", () => {
  it("① + ② der Sakra der Schicht wird gefunden, die Lesung von mitarbeiter antwortet 200", async () => {
    G.protokoll.length = 0;
    const sak = await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: { maId: "ma-helfer", name: "Helfer Zwei" } });
    expect(mitarbeiterFehler().map((p) => p.status + " " + p.fehler)).toEqual([]);
    expect(G.protokoll.some((p) => p.tabelle === "mitarbeiter" && p.status === 200)).toBe(true);
    expect(sak).toEqual({ id: "ma-sakra", name: "Sakra Eins" });
  });

  it("③ die Notfall-Glocke geht auch an ma:ma-sakra", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(DIENSTAG_MITTAG);
    const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
    setVerlaufAkteur({ maId: "ma-helfer", name: "Helfer Zwei" });
    const gesendet = [];
    try {
      const ok = await M.maMeldungSenden({ sendeAlle: async (l) => { gesendet.push(...l); } }, "notfall",
        { msgId: "m1", text: "Notfall auf der Baustelle" });
      expect(ok).toBe(true);
    } finally { vi.useRealTimers(); setVerlaufAkteur(null); }
    expect(gesendet.map((n) => n.an)).toContain("ma:ma-sakra");
  });

  it("④ die Spalten des Notfall-Wegs stehen alle im Grant der Migration (kein 42501 möglich)", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql"), "utf8");
    const m = sql.match(/grant select \(([^)]*)\)\s*on public\.mitarbeiter to authenticated/);
    expect(m).toBeTruthy();
    const grant = new Set(m[1].split(",").map((s) => s.trim()));
    const spalten = String(T.NOTFALL_MA_SPALTEN || "").split(",").filter(Boolean);
    expect(spalten.length).toBeGreaterThan(0);
    expect(spalten.filter((s) => !grant.has(s))).toEqual([]);
  });
});
