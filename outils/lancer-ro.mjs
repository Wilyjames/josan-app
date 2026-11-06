// Exécute un fichier { nom: sql } (outil --abfragen) sur la prod par la voie READ-ONLY de Supabase.
// Autorisé par Wilfrid (06.11). N'affiche aucune valeur : seulement nom, statut, nombre de lignes.
import fs from "node:fs";
const [entree, sortie] = process.argv.slice(2);
const ref = new URL(process.env.VITE_SUPABASE_URL_PRODUKTION).hostname.split(".")[0];
const q = JSON.parse(fs.readFileSync(entree, "utf8").replace(/^argv.*\n/, ""));
const out = {};
for (const [nom, sql] of Object.entries(q)) {
  if (!/^\s*(select|with)\b/i.test(sql) || /;\s*\S/.test(sql)) { console.log(nom, "REFUS : pas un select unique"); process.exit(2); }
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query/read-only`, {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.SUPABASE_ACCESS_TOKEN, "content-type": "application/json" },
    body: JSON.stringify({ query: sql }),
  });
  const txt = await r.text();
  if (!r.ok) { console.log(nom, "statut", r.status, txt.slice(0, 200).replace(/[\w.+-]+@[\w.-]+/g, "{email}")); out[nom] = { fehler: r.status }; continue; }
  const j = JSON.parse(txt);
  out[nom] = j;
  console.log(nom, "statut", r.status, "lignes", Array.isArray(j) ? j.length : typeof j);
  await new Promise((s) => setTimeout(s, 300));
}
fs.writeFileSync(sortie, JSON.stringify(out));
