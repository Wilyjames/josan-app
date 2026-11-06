import fs from "node:fs";
const R = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const out = [];
function walk(n, pfad, befunde) {
  if (!n || typeof n !== "object") return;
  const p = pfad.join(".") || "(racine)";
  const f = n.form;
  if (f === "frei") befunde.push(`${p}: forme « frei » (contenu libre)`);
  if (f === "ganz") befunde.push(`${p}: forme « ganz » (valeur entière, clé seule)`);
  if (f === "anhaengen" && !n.eigen) befunde.push(`${p}: « anhaengen » sans auteur (ajout de contenu libre)`);
  if (f === "karte" && n.schluessel && !n.wert && !n.eigen) befunde.push(`${p}: karte jugée par la CLÉ « ${n.schluessel} », contenu de l'entrée libre`);
  if (f === "karte" && n.norm && !n.schluessel) befunde.push(`${p}: karte « norm » sans règle de clé`);
  const s = JSON.stringify([n.schluessel, n.eigen, n.neu, n.fremd_wenn] ?? []);
  if (/name:|\{name\}/.test(s)) befunde.push(`${p}: identité par le NOM (${s.match(/[a-z_]*:?[^"]*\{?name\}?[^"]*/i)?.[0]}) → homonymes`);
  if (n.neu === "immer") befunde.push(`${p}: neu « immer » (création libre)`);
  if (n.fremd_wenn === "immer") befunde.push(`${p}: fremd_wenn « immer » (toute entrée d'autrui ouverte à la règle fremd)`);
  if (n.fremd && n.fremd.form === "frei") befunde.push(`${p}: fremd « frei » (entrées d'autrui modifiables librement)`);
  if (n.rest && n.rest.form === "frei") befunde.push(`${p}: rest « frei »`);
  for (const [k, v] of Object.entries(n)) {
    if (k === "teile" && v && typeof v === "object") for (const [t, tv] of Object.entries(v)) walk(tv, [...pfad, t], befunde);
    else if (["wert", "fremd", "eigen_regel", "rest"].includes(k) && v && typeof v === "object") walk(v, [...pfad, k], befunde);
  }
}
for (const [k, r] of Object.entries(R).sort()) { const b = []; walk(r, [], b); if (b.length) out.push({ k, b: [...new Set(b)] }); }
for (const { k, b } of out) console.log(`- ${k}\n    ${b.join("\n    ")}`);
console.error(`${out.length}/${Object.keys(R).length} règles signalées`);
