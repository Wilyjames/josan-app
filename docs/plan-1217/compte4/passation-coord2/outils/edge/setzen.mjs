// setzen.mjs <staging|prod> <slug> <ordner mit index.ts> : spielt EINE Server-Funktion auf, behält verify_jwt der laufenden Fassung, prüft danach die Version.
// Wolken-Fassung von scripts/v10/balayage/rz-fonction-deployer.mjs (dort ein Windows-Pfad). Druckt nie ein Geheimnis.
import { readFileSync, readdirSync } from "node:fs"; import path from "node:path";
const REF = { staging: "sbiwnyrmfroabvnbjslj", prod: "uvtruhrykxkvjutbzkup" }; const [, , WELT, SLUG, ORDNER] = process.argv;
if (!REF[WELT] || !SLUG || !ORDNER) { console.log("node setzen.mjs <staging|prod> <slug> <ordner>"); process.exit(1); }
const H = { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` }, API = `https://api.supabase.com/v1/projects/${REF[WELT]}/functions`;
const lies = async () => { const r = await fetch(`${API}/${SLUG}`, { headers: H }); return r.ok ? r.json() : null; };
const vor = await lies(); if (!vor) { console.log("die Funktion gibt es dort nicht:", SLUG); process.exit(1); }
const dateien = readdirSync(ORDNER).filter((f) => /\.(ts|js|json)$/.test(f) && !/test/.test(f)), form = new FormData();
for (const f of dateien) form.append("file", new Blob([readFileSync(path.join(ORDNER, f), "utf8")], { type: f.endsWith(".ts") ? "application/typescript" : "text/javascript" }), f);
form.append("metadata", JSON.stringify({ name: vor.name || SLUG, entrypoint_path: "index.ts", verify_jwt: vor.verify_jwt }));
const r = await fetch(`${API}/deploy?slug=${encodeURIComponent(SLUG)}`, { method: "POST", headers: H, body: form }); const t = await r.text();
if (!r.ok) { console.log("GEHT NICHT", r.status, t.slice(0, 400)); process.exit(1); }
const nach = await lies(); console.log(`${WELT} ${SLUG} : v${vor.version} → v${nach.version}, jwt=${nach.verify_jwt} (vorher ${vor.verify_jwt}), Dateien ${dateien.join(" + ")}`);
if (!(nach.version > vor.version) || nach.verify_jwt !== vor.verify_jwt) { console.log("STOPP: Version oder Tor stimmt nicht"); process.exit(1); }
