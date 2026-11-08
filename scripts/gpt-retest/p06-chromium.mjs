// =============================================================================
// scripts/gpt-retest/p06-chromium.mjs — K3-FIX-GPT-RETEST (30.10.2026, Audit
// GPT P06, #20 6522711419) : `src/lib/outboxIdb.js` gegen ein ECHTES
// IndexedDB (Chromium, Playwright), lokal. Die vitest-Bänke ersetzen die
// Datenbank durch einen Speicher ; hier läuft der wahre `idbBackend`.
//   node scripts/gpt-retest/p06-chromium.mjs            (EXIT 0 = grün)
// Prüft : ① AUS → IndexedDB nie geöffnet ; ② AN → Migration in die Datenbank
// `josan-outbox`, Sicherung `:migriert`, Schlüssel entfernt ; ③ Saisie nach
// dem Start → eine Zeile in IndexedDB, localStorage unberührt ; ④ Neuladen
// (neuer Tab, gleiche Platte) → die Datei kommt aus IndexedDB ; ⑤ Rückweg AUS
// → die Datei zurück in localStorage, Datenbank leer, Marke weg.
// Kein Netz, kein Konto, kein Staging : eine leere Seite unter http://lokal.test.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const QUELLE = path.join(process.cwd(), "src", "lib", "outboxIdb.js");
const KEY = "ausstand:schreiben";

/** Im Browser : ein Tab = ein frischer Import des Moduls mit den Haken von storage.js (gekürzt). */
const TAB = `
  window.tab = async (n) => {
    const O = await import("/outboxIdb.js?tab=" + n);
    let cache = null;
    const lesen = () => { if (cache) return cache; try { cache = JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}) || "{}"); } catch { cache = {}; } return cache; };
    const hooks = { key: ${JSON.stringify(KEY)}, lesen, setzen: (o) => { cache = o; },
      lsSchreiben: (o) => { try { localStorage.setItem(${JSON.stringify(KEY)}, JSON.stringify(o)); return true; } catch { return false; } } };
    lesen(); O.outboxStarten(hooks); await O.outboxBereit();
    const schreiben = async (k, v) => { cache = { ...lesen(), [k]: v }; if (!O.outboxSchreiben()) hooks.lsSchreiben(cache); await O.outboxDepot(); };
    return { O, lesen, schreiben };
  };
  window.idbAlle = () => new Promise((ok, nein) => {
    const r = indexedDB.open("josan-outbox", 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains("ausstand")) r.result.createObjectStore("ausstand"); };
    r.onerror = () => nein(r.error);
    r.onsuccess = () => { const d = r.result; const s = d.transaction("ausstand", "readonly").objectStore("ausstand");
      const k = s.getAllKeys(); k.onsuccess = () => { d.close(); ok(k.result.sort()); }; k.onerror = () => nein(k.error); };
  });
  window.idbDbs = async () => (indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name) : null);
`;

export async function pruefen({ log = () => {} } = {}) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const befunde = [];
  const ja = (bed, t) => { log(`  ${bed ? "✓" : "✗"} ${t}`); if (!bed) befunde.push(t); };
  try {
    const ctx = await browser.newContext();
    await ctx.route("http://lokal.test/**", (route) => {
      const u = new URL(route.request().url());
      if (u.pathname === "/outboxIdb.js") return route.fulfill({ contentType: "text/javascript", body: fs.readFileSync(QUELLE, "utf8") });
      return route.fulfill({ contentType: "text/html", body: `<!doctype html><meta charset="utf-8"><script>${TAB}</script>` });
    });
    const seite = async () => { const p = await ctx.newPage(); await p.goto("http://lokal.test/"); return p; };
    const alt = { "state:a": { json: "\"a\"", grund: "netz", am: 1 }, "state:b": { json: "\"b\"", grund: "netz", am: 1 } };

    // ① AUS
    let p = await seite();
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(alt)]);
    const r1 = await p.evaluate(async () => { const t = await window.tab(1); await t.schreiben("state:c", { json: "\"c\"", grund: "netz" }); return { z: t.O.outboxZustand(), dbs: await window.idbDbs() }; });
    ja(r1.z.modus === "aus" && !(r1.dbs || []).includes("josan-outbox"), "① AUS : IndexedDB nie geöffnet, Datei in localStorage");
    await p.close();

    // ② AN : Migration
    p = await seite();
    await p.evaluate(() => localStorage.setItem("v2:outbox_idb", "1"));
    const r2 = await p.evaluate(async (KEY) => { const t = await window.tab(2); return { z: t.O.outboxZustand(), idb: await window.idbAlle(),
      ls: localStorage.getItem(KEY), sich: Object.keys(JSON.parse(localStorage.getItem(KEY + ":migriert") || "{}")).sort(), marke: localStorage.getItem("ausstand:outbox-idb") }; }, KEY);
    ja(r2.z.modus === "idb", "② AN : modus idb");
    ja(JSON.stringify(r2.idb) === JSON.stringify(["state:a", "state:b", "state:c"]), "② AN : drei Einträge in IndexedDB");
    ja(r2.ls === null && r2.sich.length === 3 && r2.marke === "1", "② AN : Sicherung :migriert (3), Schlüssel entfernt, Marke gesetzt");

    // ③ Saisie
    const r3 = await p.evaluate(async (KEY) => { const t = await window.tab(3); await t.schreiben("state:d", { json: "\"d\"", grund: "netz" }); return { idb: await window.idbAlle(), ls: localStorage.getItem(KEY) }; }, KEY);
    ja(r3.idb.includes("state:d") && r3.ls === null, "③ Saisie : in IndexedDB, localStorage unberührt");
    await p.close();

    // ④ Neuladen
    p = await seite();
    const r4 = await p.evaluate(async () => { const t = await window.tab(4); return Object.keys(t.lesen()).sort(); });
    ja(JSON.stringify(r4) === JSON.stringify(["state:a", "state:b", "state:c", "state:d"]), "④ neuer Tab : die Datei kommt aus IndexedDB (4)");

    // ⑤ Rückweg AUS
    await p.evaluate(() => localStorage.removeItem("v2:outbox_idb"));
    const r5 = await p.evaluate(async (KEY) => { await window.tab(5); return { ls: Object.keys(JSON.parse(localStorage.getItem(KEY) || "{}")).sort(), idb: await window.idbAlle(), marke: localStorage.getItem("ausstand:outbox-idb") }; }, KEY);
    ja(r5.ls.length === 4 && r5.idb.length === 0 && r5.marke === null, "⑤ Rückweg AUS : 4 in localStorage, IndexedDB leer, Marke weg");
    await p.close();
  } finally { await browser.close(); }
  return { gruen: befunde.length === 0, befunde };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  pruefen({ log: (t) => console.log(t) })
    .then((r) => { console.log(r.gruen ? "GRÜN" : "ROT : " + r.befunde.length); process.exit(r.gruen ? 0 : 1); })
    .catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
