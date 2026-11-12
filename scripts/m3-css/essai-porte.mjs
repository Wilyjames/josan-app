// =============================================================================
//  M3.audit-dispo — AUTO-ESSAI DE LA PORTE. Il tire ses cas de la liste réelle des noms
//  et n'en affiche JAMAIS aucun : seulement un compte et « tenu / RATÉ ».
//  node essai-porte.mjs <racine du worktree d'audit>
// =============================================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const racine = process.argv[2] || ".";
const CLEFS = "(name|vorname|nachname|nachName|anzeigeName|voll|person|akteur|mitarbeiter|ma|kontakt|melder|empfaenger|absender|unterschrift)";
let brut = "";
try { brut = execFileSync("git", ["-C", racine, "grep", "-hoE", `${CLEFS}\\s*:\\s*"[^"]{2,40}"`, "--", "src"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }); } catch { /* vide */ }
const NICHT = /^(MA-|Test|Demo|Admin|Alt|Du|Jetzt|Nacht|Lager|Einsatz|Weg|Zahl|PM|TL|Neuer |Niemand|Unbekannt|System|Server|Standard)/i;   // GÉNÉRIQUE SEULEMENT : pas un seul nom propre en dur ici — la porte commune y verrait un nom, et elle aurait raison de se méfier d'une liste de noms écrite dans le dépôt. Un lieu ou un intitulé qui reste dans la liste ne coûte qu'un peu de sur-masquage.
const paires = [];
for (const m of brut.matchAll(/"([^"]{2,40})"/g)) {
  const v = m[1].trim();
  if (!v || NICHT.test(v)) continue;
  const mots = v.split(/[\s,./_-]+/).filter((w) => /^[A-ZÄÖÜ][\wÄÖÜäöüß'’-]{2,}$/.test(w) && !/\d/.test(w) && !NICHT.test(w));
  if (mots.length >= 2) paires.push(mots.slice(0, 2));
}
if (!paires.length) { console.error("essai impossible : aucune paire prénom+nom lue dans " + racine); process.exit(2); }

// un échantillon : les 12 premières paires distinctes
const vus = new Set(), ech = [];
for (const p of paires) { const k = p.join(" "); if (vus.has(k)) continue; vus.add(k); ech.push(p); if (ech.length === 12) break; }

// pour chaque paire, les 7 formes que la sonde peut rendre dans un texte « t » ou un sélecteur
const cas = [];
for (const [a, b] of ech) {
  cas.push(`${a} ${b}`);                                  // le nom tel quel
  cas.push(`${a.toLowerCase()}-${b.toLowerCase()}@x.de`);  // un mailto
  cas.push(`${a}${b}`);                                    // une forme collée, bosse de casse
  cas.push(`${b}${a}3`);                                   // deux noms collés, puis un chiffre
  cas.push(`${a.toUpperCase()} ${b.toUpperCase()}`);       // tout en capitales
  cas.push(`Herr ${b}`);                                   // civilité
  cas.push(`x3${b}`);                                      // collé derrière un chiffre
}
const doc = { cases: [{ ecran: "stamm", largeur: 390, theme: "hell", statut: "defauts", defauts: cas.map((t, i) => ({ critere: "contraste", selecteur: `div.c${i}`, mesure: `« ${t} » 3.1:1 (seuil 4.5)` })) }] };
// des témoins qui ne DOIVENT PAS être touchés : ce sont des sélecteurs et des mots de l'app
const temoins = ["div.wochenplan > div.lage-tabs", "button[data-anker=\"plan.schicht-detail\"]", "header.kopf-leiste", "div.modal-bg > div.modal"];
doc.cases[0].defauts.push(...temoins.map((s, i) => ({ critere: "hscroll", selecteur: s, mesure: `scrollWidth ${1500 + i} > 390` })));

const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "porte-")), "essai.json");
fs.writeFileSync(f, JSON.stringify(doc, null, 1));
let sortie = 0, log = "";
try { log = execFileSync("node", [new URL("./porte-deux-regimes.mjs", import.meta.url).pathname, f, racine], { encoding: "utf8" }); }
catch (e) { sortie = e.status || 1; log = (e.stdout || "") + (e.stderr || ""); }
const apres = JSON.parse(fs.readFileSync(f, "utf8"));
const def = apres.cases[0].defauts;
const mesures = def.slice(0, cas.length);
const rate = mesures.filter((d) => !/\[masqué\]/.test(d.mesure));
const temoinsApres = def.slice(cas.length);
const abimes = temoinsApres.filter((d) => /\[masqué\]/.test(d.selecteur));

console.log(log.trim());
console.log(`essai : ${cas.length} formes réelles (12 paires × 7 écritures) · masquées ${cas.length - rate.length}/${cas.length} · porte code ${sortie}`);
if (rate.length) console.log(`RATÉ : ${rate.length} forme(s) non masquée(s) — écritures n° ${[...new Set(rate.map((d) => +d.selecteur.replace("div.c", "") % 7))].join(", ")} (0=tel quel 1=mailto 2=collé 3=collé+chiffre 4=capitales 5=civilité 6=chiffre+nom)`);
if (abimes.length) console.log(`SUR-MASQUAGE : ${abimes.length} témoin(s) de sélecteur abîmé(s) sur ${temoins.length}`);
if (!rate.length && !abimes.length && sortie === 0) console.log("TENU : toutes les écritures masquées, aucun sélecteur témoin abîmé, porte ouverte.");
if (rate.length || abimes.length) process.exit(1);
fs.rmSync(path.dirname(f), { recursive: true, force: true });
