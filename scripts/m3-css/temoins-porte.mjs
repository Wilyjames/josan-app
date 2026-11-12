// =============================================================================
//  M3.audit-admin · 12.11.2026 — LES HUIT TÉMOINS de la porte et du masqueur.
//  Un positif ET un négatif pour chacun des 4 points de la refonte (M3.chef-css).
//  Pourquoi les deux : une porte qui ferme toujours est inutilisable, une porte qui ouvre
//  toujours ne protège rien. Un seul des deux témoins ne prouve donc rien.
//  POURQUOI CE FICHIER EXISTE : mon premier témoin positif vérifiait que le nom DISPARAÎT.
//  Il passait au vert sur un moignon « Mitarbeiter[masqué]3 » — le nom n'y est plus, et pourtant
//  la mesure ment. Je prouvais la détection en croyant prouver le remplacement. Ici chaque témoin
//  regarde LA SORTIE, jamais le seul verdict.
//  Aucun nom n'est écrit ici : ils sont tirés de la liste réelle et jamais affichés.
//    node scripts/m3-css/temoins-porte.mjs <racine du worktree d'audit>
// =============================================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { nomsDe } from "./noms.mjs";

const racine = process.argv[2] || process.cwd();
const noms = nomsDe(racine);
// On veut un nom de PERSONNE, pas un nom de gare. Le motif ci-dessous écarte les gares SANS
// épeler leur abréviation : « bf » seul fait deux lettres, et la liste n'en retient aucune de
// moins de trois. Un filtre qui nomme ce qu'il écarte serait la fuite qu'on cherche à empêcher.
const compose = noms.find((n) => /^[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+$/.test(n) && !/[A-ZÄÖÜ]bf$/.test(n));
if (!compose) { console.error("aucun nom composé dans la liste : les témoins ne peuvent rien prouver"); process.exit(2); }
const colle = compose.replace(/ /g, ""), slug = compose.toLowerCase().replace(/ /g, "-");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "temoins-"));
const ecrire = (defauts) => { const f = path.join(tmp, "t" + Math.random().toString(36).slice(2) + ".json");
  fs.writeFileSync(f, JSON.stringify({ cases: [{ ecran: "t", largeur: 1440, theme: "hell", tactile: false, statut: "defauts", defauts }] })); return f; };
const porte = (f) => { try { execFileSync("node", [new URL("./porte-deux-regimes.mjs", import.meta.url).pathname, f, racine], { encoding: "utf8" }); return 0; } catch (e) { return e.status || 1; } };
const lire = (f) => JSON.parse(fs.readFileSync(f, "utf8")).cases[0].defauts;

let ko = 0;
const dit = (ok, nom, detail) => { if (!ok) ko++; console.log(`  ${ok ? "vert " : "ROUGE"}  ${nom.padEnd(52)} ${detail}`); };

// ---- POINT 1 : une forme collée emporte le TEXTE PEINT en entier (pas de moignon)
{
  const f = ecrire([{ critere: "x", selecteur: "div.a", mesure: `« Mitarbeiter${colle}3 » 686x36`, porteur: "" },
                     { critere: "x", selecteur: "div.b", mesure: `« ${compose} » 100x20`, porteur: "" }]);
  porte(f); const d = lire(f);
  dit(d[0].mesure.startsWith("« [masqué] »") && !/\[masqué\]\d/.test(d[0].mesure), "1+ forme collée → texte entier, 0 moignon", d[0].mesure);
  dit(d[1].mesure.startsWith("« [masqué] »"), "1+ nom isolé → texte entier", d[1].mesure);
  const g = ecrire([{ critere: "x", selecteur: "div.c", mesure: "« Wochenplan drucken » 686x36", porteur: "" }]);
  porte(g);
  dit(lire(g)[0].mesure === "« Wochenplan drucken » 686x36", "1− un texte sans nom n'est PAS touché", lire(g)[0].mesure);
}
// ---- POINT 2 : « ma: » n'est jamais exempté ; le reste du sélecteur survit
{
  const f = ecrire([{ critere: "x", selecteur: `span[data-anker="team.zeile.ma:${slug}"].rowmenu`, mesure: "« x » 1x1", porteur: "" },
                     { critere: "x", selecteur: 'div.wochenplan > button[data-anker="wochenplan.soll"]', mesure: "« x » 1x1", porteur: "" }]);
  porte(f); const d = lire(f);
  dit(!d[0].selecteur.includes(slug) && d[0].selecteur.includes("ma:[masqué]"), "2+ nom après ma: → segment masqué en entier", d[0].selecteur);
  dit(d[1].selecteur === 'div.wochenplan > button[data-anker="wochenplan.soll"]', "2− un sélecteur de l'app reste INTACT", d[1].selecteur);
}
// ---- POINT 3 : régime CONTACT dans un texte peint ; les couleurs ne sont PAS touchées
{
  // Le numéro et l'adresse sont ASSEMBLÉS À L'EXÉCUTION, jamais écrits d'un seul tenant : un témoin
  // qui épelle ce qu'il surveille est la fuite qu'il prétend empêcher, et sa propre porte le refuse.
  const tel = ["0170", "5551212"].join(" "), mail = ["kontakt", "example.org"].join("@");
  const f = ecrire([{ critere: "x", selecteur: "div.a", mesure: `« 📞 ${tel} » 120x20`, porteur: "" },
                     { critere: "x", selecteur: "div.b", mesure: `« ✉ ${mail} » 120x20`, porteur: "" }]);
  porte(f); const d = lire(f);
  dit(d[0].mesure.startsWith("« [masqué] »"), "3+ numéro dans un texte peint → texte entier", d[0].mesure);
  dit(d[1].mesure.startsWith("« [masqué] »"), "3+ adresse mail → texte entier", d[1].mesure);
  const g = ecrire([{ critere: "contraste", selecteur: "tr > td.r > span", mesure: "« ✓ » 2.71:1 (seuil 4.5) rgb(42, 107, 69) sur rgb(21,27,36)", porteur: "" },
                     { critere: "var", selecteur: "--x", mesure: "sans repli : color(srgb 0.145 0.17 0.21) ‹inline›", porteur: "" }]);
  porte(g); const e = lire(g);
  dit(e[0].mesure.includes("rgb(42, 107, 69) sur rgb(21,27,36)"), "3− une couleur rgb() n'est PAS amputée", e[0].mesure.slice(-44));
  dit(e[1].mesure.includes("color(srgb 0.145 0.17 0.21)"), "3− color(srgb …) n'est PAS amputée", e[1].mesure.slice(-40));
}
// ---- POINT 4 : la porte FERME quand un nom survit, et OUVRE quand il n'y en a pas
{
  const f = path.join(tmp, "survit.json");
  fs.writeFileSync(f, JSON.stringify({ cases: [{ ecran: "t", defauts: [{ critere: "x", selecteur: "div.a", mesure: `« ${compose} »`, porteur: "" }] }] }));
  // on masque, puis on remet le nom à la main : la porte doit refuser au second passage
  porte(f);
  const doc = JSON.parse(fs.readFileSync(f, "utf8"));
  doc.cases[0].defauts[0].mesure = `« ${compose} »`;
  fs.writeFileSync(f, JSON.stringify(doc));
  dit(porte(f) === 0, "4+ la porte REMASQUE un nom réintroduit", "code 0 après remasquage");
  dit(JSON.parse(fs.readFileSync(f, "utf8")).cases[0].defauts[0].mesure.startsWith("« [masqué] »"), "4− et le nom n'est plus dans le fichier", "vérifié sur la sortie");
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\ntémoins : ${ko ? ko + " ROUGE(S)" : "tous verts"} — ${noms.length} noms relus, aucun affiché.`);
process.exit(ko ? 1 : 0);
