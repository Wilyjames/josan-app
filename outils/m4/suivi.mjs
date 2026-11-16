// Contrôleur du plan M4. Usage (depuis le bus) :
//   node outils/m4/suivi.mjs check            -> rouge/vert, exit 1 si rouge
//   node outils/m4/suivi.mjs fait <id> <preuve> <controle>   -> marque FAIT (heure = maintenant UTC) puis check
//   node outils/m4/suivi.mjs suivant          -> les étapes prêtes à partir
//   node outils/m4/suivi.mjs md               -> écrit travail/M4/plan/suivi/SUIVI-MAITRE.md
import fs from "node:fs";
const F = "travail/M4/plan/suivi/ETAPES.json";
const J = JSON.parse(fs.readFileSync(F, "utf8"));
const E = J.etapes, by = Object.fromEntries(E.map((e) => [e.id, e]));
const [cmd, ...a] = process.argv.slice(2);
const now = new Date();
function md5Vagues() {
  const t = fs.readFileSync("travail/M4/controle/VAGUES-43.md", "utf8"), m = {};
  for (const l of t.split("\n")) { const r = l.match(/^\| (V[0-9b.]+)[^|]*\| [0-9]+ \| [0-9]+ \| ([0-9a-f]{12}) \|/); if (r) m[r[1]] = r[2]; }
  return m;
}
function check() {
  const rouge = [], jaune = [], ids = new Set(), MV = md5Vagues();
  for (const e of E) {
    if (ids.has(e.id)) rouge.push(`${e.id} : id en double`); ids.add(e.id);
    for (const p of e.apres) if (!by[p]) rouge.push(`${e.id} : après inconnu ${p}`);
    if (["FAIT", "EN_COURS"].includes(e.etat)) for (const p of e.apres) if (by[p] && by[p].etat !== "FAIT") rouge.push(`R3 ${e.id} ${e.etat} alors que ${p} est ${by[p].etat}`);
    if (e.etat === "FAIT") {
      if (!e.heure) rouge.push(`R2 ${e.id} FAIT sans heure`);
      if (!e.preuve) rouge.push(`R2 ${e.id} FAIT sans preuve`);
      else if (/^travail\//.test(e.preuve) && !fs.existsSync(e.preuve.split(" ")[0])) rouge.push(`R2 ${e.id} preuve absente : ${e.preuve}`);
      if (!e.controle || e.controle === "—" && e.type === "geste") rouge.push(`R2 ${e.id} FAIT sans 2e contrôle`);
    }
    if (e.attendu && /^V/.test(e.id) && e.etat !== "FAIT") {   // une étape FAITE garde le md5 de son moment
      const v = e.id.replace(/\.[a-z]$/, ""), k = v.startsWith("V5b.") ? v : v.split(".")[0];
      const ref = k === "V5b.12" ? MV["V5b.12"] || MV["V5b.11"] : MV[k];
      if (ref && ref !== e.attendu) rouge.push(`R5 ${e.id} attend ${e.attendu} mais VAGUES-43 dit ${ref}`);
      if (!ref) jaune.push(`R5 ${e.id} : md5 introuvable dans VAGUES-43 (${k})`);
    }
    if (e.etat !== "FAIT" && e.prevu && now - new Date(e.prevu.replace(/Z$/, ":00Z").replace(/:00:00Z$/, ":00Z")) > 30 * 60e3) jaune.push(`R6 ${e.id} en retard (prévu ${e.prevu})`);
  }
  return { rouge, jaune };
}
const pret = () => E.filter((e) => e.etat === "A_FAIRE" && e.apres.every((p) => by[p] && by[p].etat === "FAIT"));
if (cmd === "fait") {
  const [id, preuve, controle] = a; const e = by[id]; if (!e) { console.error("id inconnu"); process.exit(2); }
  const bloque = e.apres.filter((p) => by[p].etat !== "FAIT"); if (bloque.length) { console.error(`REFUS R3 : ${id} attend ${bloque.join(", ")}`); process.exit(1); }
  if (!preuve || !controle) { console.error("REFUS R2 : preuve et contrôle obligatoires"); process.exit(1); }
  Object.assign(e, { etat: "FAIT", heure: now.toISOString().slice(0, 19) + "Z", preuve, controle });
  fs.writeFileSync(F, JSON.stringify(J, null, 1));
}
if (cmd === "md") {
  const o = ["# SUIVI-MAITRE (généré par outils/m4/suivi.mjs depuis ETAPES.json — ne pas éditer à la main)", "", ...J.regles.map((r) => "- " + r), ""];
  let ph = "";
  for (const e of E) { if (e.phase !== ph) { ph = e.phase; o.push(`\n## ${ph}\n| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |\n|---|---|---|---|---|---|---|`); }
    o.push(`| ${e.id} | ${e.quoi.replace(/\|/g, "/")} | ${e.qui} | ${e.controle} | ${e.etat} | ${e.heure || e.prevu} | ${e.preuve} |`); }
  fs.writeFileSync("travail/M4/plan/suivi/SUIVI-MAITRE.md", o.join("\n") + "\n");
}
const { rouge, jaune } = check();
const n = (s) => E.filter((e) => e.etat === s).length;
console.log(`SUIVI ${now.toISOString().slice(0, 16)}Z : ${E.length} étapes · FAIT ${n("FAIT")} · EN_COURS ${n("EN_COURS")} · A_FAIRE ${n("A_FAIRE")} · ROUGE ${rouge.length} · JAUNE ${jaune.length}`);
for (const r of rouge) console.log("ROUGE " + r);
for (const j of jaune) console.log("JAUNE " + j);
if (cmd === "suivant" || cmd === "check") console.log("PRÊTES : " + pret().map((e) => e.id).join(", "));
process.exit(rouge.length ? 1 : 0);
