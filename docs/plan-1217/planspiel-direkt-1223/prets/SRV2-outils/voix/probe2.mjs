import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire("/home/user/josan-app/")("playwright"); const quota = process.argv[2];
if (quota) { const cg = `/sys/fs/cgroup/cpu/voix${quota}`; fs.mkdirSync(cg, { recursive: true }); fs.writeFileSync(cg + "/cpu.cfs_quota_us", quota); fs.writeFileSync(cg + "/cgroup.procs", String(process.pid)); }
const L = ["bin", "angekommen", "morgen", "brauche", "ich", "zwei", "leute", "auf", "der", "baustelle", "in", "trage", "bitte", "für", "heute", "acht", "stunden", "ein", "pause", "von", "zwölf", "bis", "uhr", "dreißig", "und", "melde", "den", "bagger", "als", "defekt", "gestern", "sieben", "neun", "zehn", "schicht", "krank", "urlaub", "material", "fahrzeug"];
const b = await chromium.launch(), c = await b.newContext(), p = await c.newPage(); p.on("console", (x) => console.log("  konsole", x.text().slice(0, 200))); p.on("pageerror", (e) => console.log("  fehler", String(e).slice(0, 200)));
let n = 0; p.on("request", (r) => { if (r.url().includes("/stimme/")) n++; });
await p.goto("http://localhost:8124/"); console.log("leer", await p.evaluate(() => G.stand()), "Anfragen", n);
let ab = 0; await c.route("**/teil-05*", (r) => (ab++ < 3 ? r.abort() : r.continue()));   // une coupure
console.log("Bruch", await p.evaluate(() => G.laden().catch((e) => e.code))); console.log("danach", await p.evaluate(() => G.stand())); n = 0;
console.log("weiter", await p.evaluate(async () => { const f = []; const t = performance.now(); await G.laden({ onFortschritt: (x) => f.push(+x.toFixed(2)) }); return [Math.round(performance.now() - t), f]; }), "Anfragen", n, await p.evaluate(() => G.stand()));
await c.unroute("**/teil-05*"); await c.route("**/stimme/**", (r) => r.abort()); n = 0;   // plus de réseau
const hoer = (l) => p.evaluate(async ({ l }) => { const o = []; for (const i of [1, 2, 3]) { const ton = new Float32Array(await (await fetch(`/a${i}.f32`)).arrayBuffer()), t0 = performance.now(), teil = []; const h = G.hoerer({ woerter: l, onTeil: (x) => teil.push(x) });
  for (let k = 0; k < ton.length; k += 4000) { h.ton(ton.subarray(k, k + 4000), 16000); await new Promise((r) => setTimeout(r, Math.max(0, t0 + (k + 4000) / 16 - performance.now()))); }
  const e = performance.now(), t = await h.fertig(); o.push([Math.round(performance.now() - e), teil.length, t]); } return o; }, { l });
console.log("Liste", JSON.stringify(await hoer(L))); console.log("frei", JSON.stringify(await hoer(null)));
await p.reload(); console.log("neu geladen, bereit", await p.evaluate(async () => { let mx = 0, l = performance.now(), an = true; const f = () => { const n = performance.now(); mx = Math.max(mx, n - l); l = n; if (an) setTimeout(f, 10); }; f(); const t = performance.now(); await G.bereit(); an = false; return { ms: Math.round(performance.now() - t), ruck: Math.round(mx) }; }), "Anfragen", n);
console.log("Lager", await p.evaluate(async () => (await navigator.storage.estimate()).usageDetails), "geloescht", await p.evaluate(async () => { await G.loeschen(); return [(await G.stand()).da, await G.hoerer().fertig().catch((e) => e.code), await G.bereit().catch((e) => e.code)]; }));
await b.close();
