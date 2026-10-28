// EXT-31 · 3.5.5 · P06 — l'outbox sur un VRAI IndexedDB (Chromium, localhost) :
// migration, rechargement, retour au Schalter éteint. Rien n'est commité.
// Usage : node scripts/r355/ext31-outbox-chromium.cjs
const os = require("os"), { execFileSync } = require("child_process");
const dir = require("fs").mkdtempSync(require("path").join(os.tmpdir(), "ext31-idb-"));
execFileSync("npx", ["esbuild", "src/lib/outboxIdb.js", "--bundle", "--format=iife", "--global-name=OB", "--outfile=" + dir + "/ob.js"], { stdio: "inherit" });
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

const srv = http.createServer((q, r) => { const f = q.url === "/ob.js" ? "ob.js" : null;
  r.writeHead(200, { "content-type": f ? "text/javascript" : "text/html" });
  r.end(f ? fs.readFileSync(path.join(dir, f)) : "<!doctype html><script src='/ob.js'></script>"); });
srv.listen(0, async () => {
  const url = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium" });
  const p = await b.newPage(); const aus = {};
  const lauf = (fn) => p.evaluate(fn);
  const hooks = `(() => { let c = null; const K = "ausstand:schreiben";
    const lesen = () => c || (c = JSON.parse(localStorage.getItem(K) || "{}"));
    return { key: K, lesen, setzen: (o) => { c = o; }, lsSchreiben: (o) => { localStorage.setItem(K, JSON.stringify(o)); return true; },
      neu: (k, v) => { c = { ...lesen(), [k]: v }; return OB.outboxSchreiben(); } }; })()`;
  const idbAlle = `new Promise((ok) => { const r = indexedDB.open("josan-outbox", 1); r.onsuccess = () => { const s = r.result.transaction("ausstand").objectStore("ausstand"); const q = s.getAllKeys(); q.onsuccess = () => { r.result.close(); ok(q.result.sort()); }; }; })`;
  await p.goto(url);
  await lauf(() => { localStorage.clear(); localStorage.setItem("v2:outbox_idb", "1");
    localStorage.setItem("ausstand:schreiben", JSON.stringify({ "state:a": { json: "1" }, "state:b": { json: "2" }, "state:c": { json: "3" } })); });
  aus.migration = await p.evaluate(`(async () => { const h = ${hooks}; window.H = h; await OB.outboxStarten(h);
    const ok = h.neu("state:d", { json: "4" }); await OB.outboxDepot();
    return { schreibenIdb: ok, zustand: OB.outboxZustand(), ls: localStorage.getItem("ausstand:schreiben"), migriert: !!localStorage.getItem("ausstand:schreiben:migriert"), marke: localStorage.getItem("ausstand:outbox-idb"), idb: await ${idbAlle} }; })()`);
  await p.reload();
  aus.nachReload = await p.evaluate(`(async () => { const h = ${hooks}; await OB.outboxStarten(h); return { schluessel: Object.keys(h.lesen()).sort(), zustand: OB.outboxZustand() }; })()`);
  await p.reload();
  await lauf(() => localStorage.setItem("v2:outbox_idb", "0"));
  aus.schalterAus = await p.evaluate(`(async () => { const h = ${hooks}; await OB.outboxStarten(h); await OB.outboxBereit();
    return { ls: Object.keys(JSON.parse(localStorage.getItem("ausstand:schreiben"))).sort(), marke: localStorage.getItem("ausstand:outbox-idb"), idb: await ${idbAlle}, migriertNochDa: !!localStorage.getItem("ausstand:schreiben:migriert") }; })()`);
  console.log(JSON.stringify(aus, null, 1));
  await b.close(); srv.close();
});
