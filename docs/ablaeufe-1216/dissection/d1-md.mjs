// DISSECTION-1 · rédige D1.md à partir de D1.json (une section par module).
// Usage : node docs/ablaeufe-1216/dissection/d1-md.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const D1 = JSON.parse(readFileSync(path.join(HIER, "D1.json"), "utf8"));
const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const modulVon = (id) => String(id).split(".")[0];
const MODUL_TITEL = { app: "src/legacy/App.jsx", befehle: "src/lib/befehle.js · befehle.metier.js" };

const L = [];
const m = D1.meta;
L.push("# DISSECTION-1 — gestes qui écrivent et Abläufe, lus dans le code réel", "");
L.push(`Stand : ${m.stand}. Périmètre : ${m.perimetre}.`, "");
L.push("## Méthode", "");
L.push("- Inventaire déterministe des appels d'écriture par grep : `d1-inventar.mjs` (KV `sSet`/`sEntfernen`/`sSeriell`/`dualSchreiben`, Supabase `rpc`/`insert`/`update`/`upsert`/`delete`, `fetch`, stockage navigateur, `befehlDefinieren`, appels des commandes métier, setters persistants de App.jsx, appels `xRepository.verbe(` hors verbes de lecture).");
L.push("- Chaque ligne de l'inventaire est rangée dans un geste, un signal, une technique ou un faux positif (`nonEcritures`) ; le banc `tests/ablaeufe-1216/d1-dissection.test.js` relit le code et rougit s'il en manque une.");
L.push("- Le code autour de chaque appel a été lu (fonction, composant, bouton, garde de droit), puis les gestes enchaînés en Abläufe en suivant les appels et la navigation.");
L.push(`- Profil : ${m.regle_profil}`);
L.push(`- Ablauf : ${m.regle_ablauf}`);
L.push(`- Paie : ${m.paie}.`, "");
L.push("## Totaux", "");
L.push(`- Gestes : **${m.n_gestes}** · Abläufe : **${m.n_ablaeufe}** · techniques : **${m.n_techniques}** · faux positifs : **${(D1.nonEcritures || []).length}**`, "");
L.push("| Profil | Gestes (responsable) | Gestes (peutAussi) |", "|---|---:|---:|");
const auch = {};
for (const g of D1.gestes) for (const p of g.peutAussi || []) auch[p] = (auch[p] || 0) + 1;
for (const p of [...new Set([...Object.keys(m.decompte_profils), ...Object.keys(auch)])].sort((a, b) => (m.decompte_profils[b] || 0) - (m.decompte_profils[a] || 0)))
  L.push(`| ${p} | ${m.decompte_profils[p] || 0} | ${auch[p] || 0} |`);
L.push("");

const module = [...new Set(D1.gestes.map((g) => modulVon(g.id)))];
const abl = (mod) => D1.ablaeufe.filter((a) => a.id.split(".")[1] === mod || (a.schritte || []).some((s) => modulVon(s.geste) === mod && a.id.split(".")[1] === mod));
for (const mod of module) {
  const gs = D1.gestes.filter((g) => modulVon(g.id) === mod);
  L.push(`## Module ${MODUL_TITEL[mod] || "src/modules/" + mod}`, "");
  const z = {}; for (const g of gs) z[g.profil] = (z[g.profil] || 0) + 1;
  L.push(`${gs.length} gestes — par profil : ${Object.entries(z).sort((a, b) => b[1] - a[1]).map(([p, n]) => `${p} ${n}`).join(", ")}.`, "");
  L.push("### Gestes", "", "| id | Geste | Écran · bouton | Écrit | Déclencheur | Profil (peutAussi) | Droit | Signaux | Suivants |", "|---|---|---|---|---|---|---|---|---|");
  for (const g of gs) {
    const ecrit = (g.ecrit || []).map((e) => `${e.art}:${e.cible}`).join("<br>");
    const sig = (g.signaux || []).map((s) => `${s.devrait ? "⚠ devrait : " : ""}${s.type || ""} ${s.quoi || ""}${s.ou ? ` (${s.ou})` : ""}`).join("<br>");
    L.push(`| \`${g.id}\` | ${esc(g.titre_de)} | ${esc(g.ecran)}${g.bouton ? ` · « ${esc(g.bouton)} »` : ""} | ${esc(ecrit)} | ${esc(g.declencheur)} | **${g.profil}**${(g.peutAussi || []).length ? ` (${g.peutAussi.join(", ")})` : ""} | ${esc(g.droit)} | ${esc(sig)} | ${esc((g.suivants || []).join(", "))} |`);
  }
  L.push("");
  const as = abl(mod);
  if (as.length) {
    L.push("### Abläufe", "");
    for (const a of as) {
      L.push(`- **${a.id}** — ${esc(a.titre_de)}`);
      (a.schritte || []).forEach((s, i) => L.push(`  ${i + 1}. \`${s.geste}\` · ${s.profil} · ${esc(s.ecran)}${s.frist ? ` · Frist : ${esc(s.frist)}` : ""}${(s.teile || []).length ? ` · teile : ${s.teile.map((t) => `[${t.join(", ")}]`).join(" ")}` : ""}`));
      if ((a.weiter || []).length) L.push(`  → weiter : ${a.weiter.join(", ")}`);
    }
    L.push("");
  }
  const zw = gs.filter((g) => g.doutes);
  if (zw.length) { L.push("### Doutes", ""); for (const g of zw) L.push(`- \`${g.id}\` : ${esc(g.doutes)}`); L.push(""); }
}
const rest = D1.ablaeufe.filter((a) => !module.some((mod) => abl(mod).includes(a)));
if (rest.length) { L.push("## Abläufe transverses", ""); for (const a of rest) { L.push(`- **${a.id}** — ${esc(a.titre_de)} : ${(a.schritte || []).map((s) => `\`${s.geste}\` (${s.profil})`).join(" → ")}${(a.weiter || []).length ? ` → weiter ${a.weiter.join(", ")}` : ""}`); } L.push(""); }

L.push("## Signaux qui manquent (le code devrait prévenir et ne le fait pas)", "");
for (const g of D1.gestes) for (const s of g.signaux || []) if (s.devrait) L.push(`- \`${g.id}\` (${g.profil}) : ${esc(s.quoi)}`);
L.push("");
L.push("## Gestes techniques (hors catalogue)", "", "| id | Raison | Lieux |", "|---|---|---|");
for (const t of D1.techniques) L.push(`| \`${t.id}\` | ${esc(t.raison)} | ${(t.appels || []).length} |`);
L.push("");
L.push("## Faux positifs du grep (pas des écritures métier)", "");
const nz = {}; for (const n of D1.nonEcritures || []) nz[n.raison] = (nz[n.raison] || 0) + (n.appels || []).length;
for (const [r, n] of Object.entries(nz)) L.push(`- ${esc(r)} — ${n} ligne(s)`);
L.push("");
L.push("## Lecture intégrale", "");
L.push("Chaque fichier du périmètre (`perimetre-d1.txt`) a été lu de la ligne 1 à la dernière, par tranches, avec un constat par tranche : `registre-lecture.json`. Preuve : `node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/registre-lecture.json $(cat docs/ablaeufe-1216/dissection/perimetre-d1.txt)` → « LECTURE INTÉGRALE PROUVÉE ». Paie : exclue (non ouverte).", "");
if ((D1.bugs || []).length) { L.push("## Bugs et incohérences relevés à la lecture", ""); for (const b of D1.bugs) L.push(`- [${b.lot}] ${esc(b.text)}`); L.push(""); }
L.push("## Doutes généraux", "");
for (const d of D1.doutes || []) L.push(`- ${esc(d)}`);
L.push("");
writeFileSync(path.join(HIER, "D1.md"), L.join("\n"));
console.log(`D1.md : ${L.length} lignes`);
