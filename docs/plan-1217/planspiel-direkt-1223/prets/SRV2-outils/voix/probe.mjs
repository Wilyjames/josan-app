import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire("/home/user/josan-app/")("playwright");
const cg = `/sys/fs/cgroup/cpu/voix25000`; fs.writeFileSync(cg + "/cgroup.procs", String(process.pid));
const b = await chromium.launch(), c = await b.newContext(), p = await c.newPage(); await p.goto("http://localhost:8123/");
const L = JSON.stringify(["bin", "angekommen", "morgen", "brauche", "ich", "zwei", "leute", "auf", "der", "baustelle", "in", "trage", "bitte", "für", "heute", "acht", "stunden", "ein", "pause", "von", "zwölf", "bis", "uhr", "dreißig", "und", "melde", "den", "bagger", "als", "defekt", "gestern", "sieben", "neun", "zehn", "schicht", "krank", "urlaub", "material", "fahrzeug", "[unk]"]);
console.log("LISTE", JSON.stringify(await p.evaluate((l) => window.vosk("/m/vosk-de.tar.gz", l), L)));
// l'app reste-t-elle fluide ? plus long blocage du fil principal pendant le démarrage
await p.reload(); console.log("RUCK", await p.evaluate(async () => { let mx = 0, l = performance.now(), an = true; const f = () => { const n = performance.now(); mx = Math.max(mx, n - l); l = n; if (an) setTimeout(f, 10); }; f(); await Vosk.createModel("/m/vosk-de.tar.gz"); an = false; return Math.round(mx); }));
// sans réseau : la page est là, le modèle est gardé
await p.reload(); await c.route("**/m/**", (r) => r.abort()); const neu = []; p.on("request", (r) => r.url().includes("/m/") && neu.push(r.url()));
console.log("OHNE NETZ", await p.evaluate(async () => { const a = performance.now(); try { await Promise.race([Vosk.createModel("/m/vosk-de.tar.gz"), new Promise((_, x) => setTimeout(() => x("60 s"), 60000))]); return Math.round(performance.now() - a); } catch (e) { return String(e); } }), neu.length);
await b.close();
