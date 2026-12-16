// DISSECTION-2 · rédige D2.md à partir de D2.json (une section par module).
// Usage : node docs/ablaeufe-1216/dissection/d2-md.mjs (après d2-zusammenfuehren.mjs)
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const D2 = JSON.parse(readFileSync(path.join(HIER, "D2.json"), "utf8"));
const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const modulVon = (id) => String(id).split(".")[0];
const MODUL_TITEL = {};
const RACINE = path.resolve(HIER, "../../..");

const L = [];
const m = D2.meta;
L.push("# DISSECTION-2 — gestes qui écrivent et Abläufe, lus dans le code réel", "");
L.push("Périmètre exact : `src/modules/tagesbericht/`, `src/modules/projektierung/`, `src/modules/projekte/`, `src/modules/ln/`, `src/modules/anschlaege/`, `src/modules/bautagebuch/`, `src/modules/dokumentation/`, `src/modules/notation/` — fichiers de code non-tests, liste dans `perimetre-d2.txt`.", "");
L.push(`Stand : ${m.stand}. Périmètre : ${m.perimetre}.`, "");
L.push("## Méthode", "");
L.push("- Extracteur canonique des appels d'écriture par grep : `tests/ablaeufe-1216/d2-appels.mjs` (KV `sSet`/`sEntfernen`/`sSeriell`/`dualSchreiben`, Supabase `.rpc(`/`insert`/`upsert`/`update`/`delete()`/`upload`/`functions.invoke`, plan `updateWeek`/`writeWeek*`, journal `logEreignis`, et tout appel `xRepository.y(` / `xRepo.y(`).");
L.push("- Chaque ligne de l'inventaire est rangée dans un geste, un signal, une technique ou un faux positif (`lectures`) ; le banc `tests/ablaeufe-1216/d2-banc.test.mjs` relit le code et rougit s'il en manque une.");
L.push("- Le code autour de chaque appel a été lu (fonction, composant, bouton, garde de droit), puis les gestes enchaînés en Abläufe en suivant les appels et la navigation.");
L.push(`- Profil : ${m.regle_profil}`);
L.push(`- Ablauf : ${m.regle_ablauf}`);
L.push(`- Paie : ${m.paie}.`, "");
L.push("## Totaux", "");
L.push(`- Gestes : **${m.n_gestes}** · Abläufe : **${m.n_ablaeufe}** · techniques : **${m.n_techniques}** · faux positifs : **${(D2.lectures || []).length}**`, "");
L.push("| Profil | Gestes (responsable) | Gestes (peutAussi) | Abläufe |", "|---|---:|---:|---:|");
const auch = {};
for (const g of D2.gestes) for (const p of g.peutAussi || []) auch[p] = (auch[p] || 0) + 1;
for (const p of [...new Set([...Object.keys(m.decompte_profils), ...Object.keys(auch)])].sort((a, b) => (m.decompte_profils[b] || 0) - (m.decompte_profils[a] || 0)))
  L.push(`| ${p} | ${m.decompte_profils[p] || 0} | ${auch[p] || 0} | ${(m.decompte_ablaeufe_profils || {})[p] || 0} |`);
L.push("");

const module = [...new Set(D2.gestes.map((g) => modulVon(g.id)))];
const abl = (mod) => D2.ablaeufe.filter((a) => a.id.split(".")[1] === mod || (a.schritte || []).some((s) => modulVon(s.geste) === mod && a.id.split(".")[1] === mod));
for (const mod of module) {
  const gs = D2.gestes.filter((g) => modulVon(g.id) === mod);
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
const rest = D2.ablaeufe.filter((a) => !module.some((mod) => abl(mod).includes(a)));
if (rest.length) { L.push("## Abläufe transverses", ""); for (const a of rest) { L.push(`- **${a.id}** — ${esc(a.titre_de)} : ${(a.schritte || []).map((s) => `\`${s.geste}\` (${s.profil})`).join(" → ")}${(a.weiter || []).length ? ` → weiter ${a.weiter.join(", ")}` : ""}`); } L.push(""); }

// B1 (17.12) — autonomie (D2bis) : classes, chaîne de chaque Ablauf, trous, Regler ohne Wirkung, Schutz, constats par domaine, anciens ids
const REF = JSON.parse(readFileSync(path.join(HIER, "d2-stufen-referenz.json"), "utf8"));
const ALT = JSON.parse(readFileSync(path.join(HIER, "d2-alt-zuordnung.json"), "utf8"));
L.push("## Autonomie (jumeau) — synthèse", "");
L.push(`- Classes des gestes : ${Object.entries(m.decompte_klassen || {}).map(([k, n]) => `${esc(k)} **${n}**`).join(" · ")}.`);
L.push(`- Trous (suite sans déclencheur) : **${m.n_trous}** · Regler ohne Wirkung (racine) : **${m.n_regler_ohne_wirkung}** · plafonds (Schutz) : **${(D2.schutz || []).length}** · constats de niveau : **${(D2.stufen_befunde || []).length}**.`);
L.push("- Référence commune des niveaux : `d2-stufen-referenz.json` (domaines " + Object.keys(REF.domaenen).join(", ") + ").", "");
L.push("### Chaîne de chaque Ablauf", "", "| Ablauf | Événement | Signal de fin | Suite | Niveau (stufe_kette) | Trous |", "|---|---|---|---|---|---:|");
for (const a of D2.ablaeufe) {
  const suite = (a.weiter_ausloesung || []).map((w) => `${w.ablauf} (${esc(w.wie)})`).join("<br>") || (a.weiter || []).join(", ");
  L.push(`| \`${a.id}\` | ${esc(a.ereignis && a.ereignis.was)} | ${esc(a.endSignal && a.endSignal.was)} | ${esc(suite)} | ${esc(a.stufe_kette && a.stufe_kette.regler)} | ${(a.trous || []).length} |`);
}
L.push("", "### Trous", "");
for (const a of D2.ablaeufe) for (const t of a.trous || []) L.push(`- \`${a.id}\` : ${esc(typeof t === "string" ? t : t.was || JSON.stringify(t))}`);
L.push("", "### Constats de niveau par domaine (référence)", "");
for (const [d, l] of Object.entries(REF.stufen_befunde || {})) { L.push(`#### ${d} (${l.length})`, ""); for (const b of l) L.push(`- [${b.lot}] ${esc(b.text)}`); L.push(""); }
L.push(`Le Netz a deux échelles : ${esc(REF.netz_skalen && REF.netz_skalen.befund)}`, "");
L.push("### Regler ohne Wirkung", "");
for (const r of D2.regler_ohne_wirkung || []) L.push(`- [${r.lot}] ${esc(r.text || r.was || JSON.stringify(r))}`);
L.push("", "### Plafonds (Schutz)", "");
for (const r of D2.schutz || []) L.push(`- [${r.lot}] ${esc(r.text || r.was || JSON.stringify(r))}`);
L.push("", "## Anciens Abläufe → D2 (`d2-alt-zuordnung.json`)", "", "| Ancien id | Verdict | Par | Raison |", "|---|---|---|---|");
for (const v of ALT.verdikte) L.push(`| \`${v.id}\` | ${v.verdikt}${v.dissection ? ` (${v.dissection})` : ""} | ${v.durch.join(", ")}${v.spuren ? `${v.durch.length ? "<br>" : ""}${v.spuren.length} fichier(s) à effacer` : ""} | ${esc(v.grund)} |`);
L.push("");
L.push("## Signaux qui manquent (le code devrait prévenir et ne le fait pas)", "");
for (const g of D2.gestes) for (const s of g.signaux || []) if (s.devrait) L.push(`- \`${g.id}\` (${g.profil}) : ${esc(s.quoi)}`);
L.push("");
L.push("## Gestes techniques (hors catalogue)", "", "| id | Raison | Lieux |", "|---|---|---|");
for (const t of D2.techniques) L.push(`| \`${t.id}\` | ${esc(t.raison)} | ${(t.appels || []).length} |`);
L.push("");
L.push("## Faux positifs du grep (pas des écritures métier)", "");
const nz = {}; for (const n of D2.lectures || []) nz[n.raison] = (nz[n.raison] || 0) + (n.appels || []).length;
for (const [r, n] of Object.entries(nz)) L.push(`- ${esc(r)} — ${n} ligne(s)`);
L.push("");
L.push("## Lecture intégrale", "");
L.push("Chaque fichier du périmètre (`perimetre-d2.txt`) a été lu de la ligne 1 à la dernière, par tranches, avec un constat par tranche : `registre-lecture.json` (assemblé depuis `d2-lots/*.json`, un lot par agent de lecture). Paie : `src/modules/dokumentation/buecher/lohn.js` exclue (paie), non ouverte.", "");
const perim = readFileSync(path.join(HIER, "perimetre-d2.txt"), "utf8").split("\n").filter(Boolean);
let preuve; try { preuve = execFileSync("node", ["scripts/lecture/registre-pruefen.mjs", "docs/ablaeufe-1216/dissection/registre-lecture.json", ...perim], { cwd: RACINE, encoding: "utf8" }); } catch (e) { preuve = String(e.stdout || e.message); }
L.push("Sortie de `node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/registre-lecture.json $(cat docs/ablaeufe-1216/dissection/perimetre-d2.txt)` :", "", "```", preuve.trim(), "```", "");
if ((D2.bugs || []).length) { L.push("## Bugs et incohérences relevés à la lecture", ""); for (const b of D2.bugs) L.push(`- [${b.lot}] ${esc(b.text)}`); L.push(""); }
L.push("## Doutes généraux", "");
for (const d of D2.doutes || []) L.push(`- ${esc(d)}`);
L.push("");
writeFileSync(path.join(HIER, "D2.md"), L.join("\n"));
console.log(`D2.md : ${L.length} lignes`);
