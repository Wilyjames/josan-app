import { readFileSync } from "node:fs";
const { refs } = await import(process.env.REPO + "/scripts/v10/balayage/sql-mondes.mjs");
const [w, slug] = process.argv.slice(2);
if (!["staging", "production"].includes(w) || !slug) throw new Error("usage: monde slug");
const h = { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN };
const base = `https://api.supabase.com/v1/projects/${refs[w]}/functions`;
const vor = await (await fetch(`${base}/${slug}`, { headers: h })).json();
if (typeof vor.verify_jwt !== "boolean") throw new Error("verify_jwt illisible, arrêt");
const src = readFileSync(new URL(`./${slug}/index.ts`, import.meta.url));
const fd = new FormData();
fd.append("metadata", JSON.stringify({ entrypoint_path: "index.ts", name: slug, verify_jwt: vor.verify_jwt }));
fd.append("file", new Blob([src], { type: "application/typescript" }), "index.ts");
const r = await fetch(`${base}/deploy?slug=${slug}`, { method: "POST", headers: h, body: fd });
const b = await r.text(); let j = {}; try { j = JSON.parse(b); } catch {}
console.log(w, slug, "deploy", r.status, "version", vor.version, "→", j.version, "jwt", vor.verify_jwt, "→", j.verify_jwt, r.ok ? "" : b.slice(0, 300));
