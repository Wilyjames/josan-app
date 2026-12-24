// liest Stand (Version, verify_jwt, Datum) und den Quelltext der Server-Funktionen ; druckt nie ein Geheimnis
import { mkdirSync, writeFileSync } from "node:fs";
const REF = { staging: "sbiwnyrmfroabvnbjslj", prod: "uvtruhrykxkvjutbzkup" }; const T = process.env.SUPABASE_ACCESS_TOKEN;
for (const [w, ref] of Object.entries(REF)) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/functions`, { headers: { Authorization: `Bearer ${T}` } });
  if (!r.ok) { console.log(w, "LISTE", r.status); continue; }
  for (const f of (await r.json()).sort((a, b) => a.slug.localeCompare(b.slug))) {
    const b = await fetch(`https://api.supabase.com/v1/projects/${ref}/functions/${f.slug}/body`, { headers: { Authorization: `Bearer ${T}` } });
    const buf = Buffer.from(await b.arrayBuffer()); mkdirSync(new URL(`./jetzt/${w}/`, import.meta.url), { recursive: true }); writeFileSync(new URL(`./jetzt/${w}/${f.slug}.bin`, import.meta.url), buf);
    console.log(w.padEnd(8), f.slug.padEnd(30), "v" + String(f.version).padEnd(4), new Date(f.updated_at).toISOString().slice(0, 16), "jwt=" + f.verify_jwt, "eszip/body", b.status, buf.length, b.headers.get("content-type"));
  }
}
