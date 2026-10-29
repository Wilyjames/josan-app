// ============================================================
//  K4-DUPLIKAT-KOLLISION · Nachtrag 29.10.2026 — DER OFFENE KASTEN NACH
//  DER FUSION (Befund K4-PLUS, Leitstand K4).
//
//  GEMESSENE URSACHE. Zwei Geräte legen im selben Augenblick einen Kasten an
//  (« + Baustelle » = `addB`, Wochenmatrix « ＋ » = `addForDay`). Beide
//  hängen lokal Index 4 an und öffnen ihn (`openKasten(4)`, App.jsx 8143 /
//  8355). Die Fusion legt A's Kasten auf 4, B's auf 5 ; B's Bildschirm
//  übernimmt `r.woche` (App.jsx:2370), aber `openBi` (App.jsx:7041) bleibt 4 :
//  B tippt in A's Kasten, die Fusion meldet « Konflikt blocks.4.titles »,
//  B's Kasten bleibt leer.
//
//  AUFBAU wie duplikat-zwei-geraete-pglite (zwei Modulgraphen, eine PGlite,
//  alle Migrationen, read_from planung = tables, 40 ms Latenz). Der Effekt
//  von `PlanEdit` wird nach jedem neuen Bildschirm gespielt — mit
//  `offenerKastenSchritt`, wenn App.jsx ihn aufruft (Fall ③), sonst wie in
//  3.5.5 (openBi bleibt).
//
//  ① addB auf beiden Geräten gleichzeitig : jeder tippt in SEINEN Kasten —
//     Endstand [Alpha, Beta, Gamma, Delta] + {Neu A, Neu B}, kein Konflikt.
//  ② addForDay (Tag 2) auf beiden Geräten gleichzeitig : dasselbe.
//  ③ Quelltext : PlanEdit ruft offenerKastenSchritt in einem Effekt auf
//     [week, openBi] ; addB und addForDay sind unverändert.
//  ④ die Regel selbst : ein GEWÄHLTER anderer Kasten wird nicht
//     zurückgeholt ; ein verschwundener Kasten bewegt nichts.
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
    const W = await import("../../lib/woche.js");
    const TM = await import("../../lib/tagMarken.js");
    const D = { name, S, P, DF, DS, BC, SID, SP, KN, W, TM, toasts: [], schirm: null, openBi: null, gemerkt: { bi: null, sid: null } };
    D.file = SF.schreibFile({
      // App.jsx:2366 — die Porte, und `r.woche` wird die Wahrheit des Bildschirms.
      // App.jsx:2366-2375 — `r.woche` wird der Bildschirm (React rendert neu → Effekt von PlanEdit),
      // und was die Fusion nicht entschied, kommt als Konflikt an die Oberfläche.
      schreiben: async (tag, w) => {
        const r = await P.planungRepository.writeWeekZusammengefuehrt(tag, w);
        if (r && r.woche) { D.schirm = r.woche; effekt(D); }
        if (r && r.konflikte && r.konflikte.length) D.toasts.push(["warn", "Konflikt " + r.konflikte.map((k) => k.pfad).join(",")]);
        return r;
      },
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

const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const EFFEKT_IN_APP = APP.includes("offenerKastenSchritt(offenGemerkt.current,openBi,week)");
let schritt = (g) => ({ gemerkt: g, setzen: null });   // 3.5.5 : openBi folgt nichts
function effekt(D) {
  // React : das Effekt läuft nach dem Rendern ; setzt es openBi, läuft es noch einmal.
  for (let n = 0; n < 3; n++) {
    const s = schritt(D.gemerkt, D.openBi, D.schirm);
    D.gemerkt = s.gemerkt;
    if (s.setzen == null) return;
    D.openBi = s.setzen;
  }
}
beforeAll(async () => {
  if (EFFEKT_IN_APP) ({ offenerKastenSchritt: schritt } = await import("../../lib/offenerKasten.js"));
});

async function wocheAnlegen(tag) {
  const blocks = TITEL.map((t, n) => ({ ...A.W.emptyBlock(), titles: Array(7).fill(t),
    days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `k4o-${tag}-${n}-${i}`, status: "", kritisch: "", ln: "", lo: "", re: "" })) }));
  await im(A, () => A.P.planungRepository.writeWeek(tag, { tag, monday: tag + "T00:00:00.000Z", blocks }));
  for (const D of [A, B]) { D.schirm = await im(D, () => D.P.planungRepository.readWeek(tag)); D.openBi = null; D.gemerkt = { bi: null, sid: null }; D.toasts.length = 0; effekt(D); }
}
const mutieren = (D, fn) => { const w = klon(D.schirm); fn(w); D.schirm = w; effekt(D); D.file.plane(w.tag, w); };
// App.jsx:8143 addB / 8355 addForDay — Kasten ans Ende, im selben Zug geöffnet.
const addB = (D) => im(D, async () => { const idx = D.schirm.blocks.length; mutieren(D, (w) => { w.blocks.push(D.W.emptyBlock()); }); D.openBi = idx; effekt(D); });
const addForDay = (D, d) => im(D, async () => { const idx = D.schirm.blocks.length; mutieren(D, (w) => { const nb = D.W.emptyBlock(); D.TM.markeSetzen(nb.days[d], "geplant", true); w.blocks.push(nb); }); D.openBi = idx; effekt(D); });

function gleichzeitig(tag, geste) {
  return async () => {
    await wocheAnlegen(tag);
    await Promise.all([geste(A), geste(B)]);
    await A.file.spuelen(); await B.file.spuelen(); await schlaf(300);
    const offen = { A: A.openBi, B: B.openBi };
    // Jeder tippt den Titel in den Kasten, den SEIN Bildschirm offen hält.
    for (const D of [A, B]) await im(D, async () => { mutieren(D, (w) => { w.blocks[D.openBi].titles = Array(7).fill("Neu " + D.name); }); await D.file.spuelen(); });
    await schlaf(300);
    const w = await im(A, () => A.P.planungRepository.readWeek(tag, { basis: false }));
    const titel = w.blocks.map((b) => b.titles[0] || "");
    const sag = (D) => JSON.stringify(D.toasts.map(([art, t]) => art + ":" + String(t).slice(0, 60)));
    globalThis.process.stdout.write(`[K4 offen ${tag}${EFFEKT_IN_APP ? "" : " (ohne Effekt, 3.5.5)"}] offen nach Fusion A=${offen.A} B=${offen.B} · Server ${JSON.stringify(titel)} · Meldungen A=${sag(A)} B=${sag(B)}\n`);
    expect(titel.slice(0, 4)).toEqual(TITEL);
    expect(titel.slice(4).sort()).toEqual(["Neu A", "Neu B"]);
    expect([...A.toasts, ...B.toasts].filter(([art]) => art === "warn" || art === "err")).toEqual([]);
  };
}

describe("K4-DUPLIKAT Nachtrag — der offene Kasten folgt seiner sid", () => {
  it("① addB auf beiden Geräten gleichzeitig", gleichzeitig("2027-02-01", addB), 60000);
  it("② addForDay (Tag 2) auf beiden Geräten gleichzeitig", gleichzeitig("2027-02-08", (D) => addForDay(D, 2)), 60000);

  it("③ Quelltext : der Effekt in PlanEdit, addB/addForDay unverändert", () => {
    expect(APP).toContain("const[openBi,setOpenBi]=useState(null);const offenGemerkt=useRef({bi:null,sid:null});useEffect(()=>{const s=offenerKastenSchritt(offenGemerkt.current,openBi,week);offenGemerkt.current=s.gemerkt;if(s.setzen!=null)setOpenBi(s.setzen);},[week,openBi]);");
    // 29.10.2026 · K4 (Shard 3, r356) : K4-PLUS (1b4282fb9) a refait le corps de addB (verrou doppelklick) — on ne fige
    // plus le texte de la geste ; on garde la PROPRIÉTÉ : le Nachtrag vit seul dans l'effet, les deux gestes ne le portent pas.
    const koerper = (n) => { const i = APP.indexOf("  const " + n + "="); expect(i, n).toBeGreaterThan(-1); return APP.slice(i, APP.indexOf("\n  const ", i + 1)); };
    for (const n of ["addB", "addForDay"]) {
      const k = koerper(n);
      expect(k, n + " ouvre toujours le Kasten neuf").toContain("openKasten(idx)");
      expect(k, n + " ne porte pas le Nachtrag").not.toMatch(/offenerKasten|offenGemerkt|setOpenBi/);
    }
    expect(APP.split("offenerKastenSchritt(").length - 1, "un seul appel : l'effet de PlanEdit").toBe(1);
  });

  it("④ die Regel : ein gewählter Kasten bleibt, ein verschwundener bewegt nichts", async () => {
    const { offenerKastenSchritt: s } = await import("../../lib/offenerKasten.js");
    const k = (sid) => ({ days: [{ sid }] });
    const w1 = { blocks: [k("a"), k("b"), k("c")] };
    let r = s(null, 1, w1); expect(r).toEqual({ gemerkt: { bi: 1, sid: "b" }, setzen: null });
    r = s(r.gemerkt, 2, w1); expect(r).toEqual({ gemerkt: { bi: 2, sid: "c" }, setzen: null });   // gewählt : bleibt
    r = s(r.gemerkt, 2, { blocks: [k("a"), k("x"), k("b"), k("c")] }); expect(r.setzen).toBe(3);   // eingeschoben : folgt
    r = s(r.gemerkt, 3, { blocks: [k("a"), k("b")] }); expect(r.setzen).toBe(null);                 // weg : nichts bewegt
    expect(s({ bi: 1, sid: "b" }, null, w1)).toEqual({ gemerkt: { bi: null, sid: null }, setzen: null });
  });
});
