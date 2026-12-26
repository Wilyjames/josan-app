// Der ECHTE wily-hoeren auf TEST. Wie die App : ohneStille → packen (ADPCM) → sprache de. node echt.mjs <aus.json> <plan.json>
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const REF = "sbiwnyrmfroabvnbjslj", U = process.env.VITE_SUPABASE_URL_STAGING || "", K = process.env.VITE_SUPABASE_KEY_STAGING; if (!U.includes(REF)) throw new Error("nur TEST");
export async function anmelden() {
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query/read-only`, { method: "POST", headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ query: "select u.email, (select count(*) from public.edge_drossel where konto='00000000-0000-4000-8000-000000000025' and am>=date_trunc('day',now() at time zone 'utc')) as heute from public.profiles p join auth.users u on u.id=p.id where p.drole='chefin' and p.aktiv is not false and u.email like '%.invalid' order by u.email limit 1" }) });
  const j = await r.json(); if (!r.ok || !j[0]) throw new Error("Konto " + r.status + " " + JSON.stringify(j).slice(0, 200)); console.log("TEST-Tageszähler vorher:", j[0].heute, "/ 200");
  const a = await fetch(`${U}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: K, "Content-Type": "application/json" }, body: JSON.stringify({ email: j[0].email, password: process.env.JOSAN_V10_KAMPAGNE_PASSWORT }) });
  if (!a.ok) throw new Error("Anmeldung " + a.status); return (await a.json()).access_token;
}
export async function hoeren(token, body) { const t0 = Date.now(), r = await fetch(`${U}/functions/v1/wily-hoeren`, { method: "POST", headers: { apikey: K, Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(process.env.REGION ? { "x-region": process.env.REGION } : {}), Origin: "https://josan-app-staging.josan-cockpit.workers.dev" }, body: typeof body === "string" ? body : JSON.stringify(body) }); const d = await r.json().catch(() => ({})); return { status: r.status, ms: Date.now() - t0, region: r.headers.get("x-sb-edge-region"), ...d }; }
if (/echt\.mjs$/.test(process.argv[1]) && process.argv[2]) {
  const S = path.dirname(path.dirname(new URL(import.meta.url).pathname)), { ohneStille, packen } = await import(pathToFileURL(S + "/wg/src/modules/assistent/ohrServer.js"));
  const token = await anmelden(), P = JSON.parse(fs.readFileSync(process.argv[3])), aus = [], e = (s) => String(s || "").toLowerCase().replace(/ß/g, "ss").replace(/[^\p{L}\d ]/gu, "").split(/\s+/).filter(Boolean);
  const abstand = (a, b) => { const d = a.map((_, i) => [i]); d.push([a.length]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
  for (const x of P) {
    const b = fs.readFileSync(S + "/voix/" + x.datei), q = new Int16Array(b.buffer.slice(b.byteOffset + 44, b.byteOffset + b.length)), f = ohneStille(Float32Array.from(q, (v) => v / 32768));
    const r = await hoeren(token, { ton: Buffer.from(packen(f)).toString("base64"), art: "adpcm", werte: f.length, sprache: "de" });
    const a = e(x.satz), h = e(r.text), w = abstand(a, h), z = { ...x, gesendetS: +(f.length / 16000).toFixed(1), kB: Math.round(f.length / 2 / 1024 * 4 / 3), ...r, worte: a.length, fehler: w, genau: w === 0 }; aus.push(z); fs.writeFileSync(process.argv[2], JSON.stringify(aus, null, 1));
    console.log(z.genau ? "✓" : "✗", x.stimme.slice(0, 14).padEnd(14), x.laerm ? "Lärm" : "still", r.status, r.ms + "ms", "guete", r.guete, "|", x.satz, "→", r.text ?? r.error); if (r.status !== 200) break;
  }
  const m = aus.map((z) => z.ms).sort((a, b) => a - b), n = (l) => `${l.filter((z) => z.genau).length}/${l.length} Sätze, ${l.reduce((s, z) => s + z.worte - Math.min(z.worte, z.fehler), 0)}/${l.reduce((s, z) => s + z.worte, 0)} Worte`;
  console.log("alle", n(aus)); for (const [t, f] of [["ruhig", (z) => !z.laerm], ["Lärm", (z) => z.laerm], ["ohne Akzent", (z) => !z.akzent], ["Akzent", (z) => z.akzent]]) console.log(t, n(aus.filter(f)));
  console.log("ms min/median/max", m[0], m[m.length >> 1], m.at(-1), "über 3000:", m.filter((x) => x > 3000).length, "Neuronen", aus.reduce((s, z) => s + (z.neuronen || 0), 0).toFixed(1), "Anfragen", aus.length);
}
