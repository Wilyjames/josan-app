// LE CATALOGUE VISE-T-IL UNE PRISE DE GROUPE SANS PORTÉE ? —
//   node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/groupe-au-catalogue.mjs
//
// POURQUOI. `prise-de-groupe.mjs` compte les prises de l'APP qui désignent un groupe (145 le 15.10).
// Il ne dit pas si le CATALOGUE en vise une. J'en ai trouvé une à la main — le dernier pas de
// `tor-fahrgemeinschaftenRepository-bestaetigen` cliquait `fg.bestaetigen` sans portée alors que le
// bouton est rendu une fois par proposition. Une trouvaille à la main n'est pas un contrôle : un
// instrument qu'on n'applique pas systématiquement ne protège de rien. Celui-ci applique le même
// test aux 155 gabarits, pas à ceux que j'ai eu l'idée de regarder.
//
// LE TEST, PAR OCCURRENCE ET NON PAR SÉLECTEUR. Pour chaque `[data-anker="X"]` d'un sélecteur, si X
// est une prise de groupe, l'occurrence n'est acceptable que si elle est DISCRIMINÉE :
//   - soit un discriminant la PRÉCÈDE dans le sélecteur (`[data-x-key="${...}"] [data-anker="X"]`),
//   - soit un discriminant la SUIT IMMÉDIATEMENT, collé, dans le même composé
//     (`[data-anker="X"]:has-text("${...}")`, `[data-anker="X"][data-wert="..."]`).
// Sinon le pas trouve N éléments et tombe en mode strict dès que la liste en affiche deux.
// Discriminants reconnus : `${`, `:has(`, `:has-text(`, `:text-is(`, `:nth-`, `data-wert=`, `>` .
//
// CE QU'IL NE PRÉTEND PAS. Il hérite de la cécité de `prise-de-groupe.mjs` (texte, pas arbre React) :
// un discriminant posé par un composant enfant lui fait appeler « de groupe » une prise qui n'en est
// pas une. Toute sortie est À RELIRE, jamais un verdict.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const R = process.cwd();

// ---- 1. les prises de groupe de l'app (même test que prise-de-groupe.mjs) ----
const jsx = [];
(function w(d) { for (const e of readdirSync(d)) { const p = join(d, e);
  if (e === "node_modules" || e === "__tests__" || e === "diagnose") continue;
  if (statSync(p).isDirectory()) w(p); else if (/\.jsx$/.test(e)) jsx.push(p.slice(R.length + 1)); } })(join(R, "src"));
const ANCRE_CONST = /data-anker="([^"]+)"/g;
const INTERPOLE = /(data-[a-z-]+|testId)=\{/;
const groupeOu = new Map();   // ancre -> [fichier:ligne]
for (const f of jsx) {
  const src = readFileSync(join(R, f), "utf8");
  const blocs = [];
  for (let i = 0; (i = src.indexOf(".map(", i)) !== -1; i += 5) {
    let d = 0, j = i + 4;
    for (; j < src.length; j++) { const c = src[j]; if (c === "(") d++; else if (c === ")") { d--; if (d === 0) break; } }
    blocs.push([i, j]);
  }
  ANCRE_CONST.lastIndex = 0; let m;
  while ((m = ANCRE_CONST.exec(src))) {
    const pos = m.index;
    const dedans = blocs.filter(([a, b]) => a < pos && pos < b).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).pop();
    if (!dedans) continue;
    if (INTERPOLE.test(src.slice(dedans[0], dedans[1]))) continue;
    const l = groupeOu.get(m[1]) || []; l.push(`${f}:${src.slice(0, pos).split("\n").length}`); groupeOu.set(m[1], l);
  }
}

// ---- 2. chaque occurrence d'ancre dans chaque sélecteur du catalogue ----
const DISCR = /\$\{|:has\(|:has-text\(|:text-is\(|:nth-|data-wert=/;
const CHAMPS = ["klick", "doppelklick", "fuelle", "waehle", "lies", "warte", "zeichne", "bestaetige", "lade", "geh"];
const DIR = join(R, "scripts/v10/lauf4/ecran/rezepte");
const noms = readdirSync(DIR).filter((e) => e.endsWith(".json")).sort();
const nus = []; let occGroupe = 0, occTotal = 0, pasLus = 0;
let selTotal = 0, selSansAncre = 0, aveugle = 0;   // recensement de l'angle mort
for (const n of noms) {
  const g = JSON.parse(readFileSync(join(DIR, n), "utf8"));
  for (const [i, pas] of (g.schritte || []).entries()) {
    for (const c of CHAMPS) {
      const sel = pas[c];
      if (typeof sel !== "string") continue;
      selTotal++;
      if (!sel.includes("data-anker=")) {
        selSansAncre++;
        if (!DISCR.test(sel)) aveugle++;   // ni ancre ni discriminant : hors de portée du test
        continue;
      }
      pasLus++;
      const re = /\[data-anker="([^"]+)"\]/g; let m;
      while ((m = re.exec(sel))) {
        occTotal++;
        if (!groupeOu.has(m[1])) continue;
        occGroupe++;
        const avant = sel.slice(0, m.index);
        const apres = sel.slice(m.index + m[0].length);
        const colle = /^(:|\[)/.test(apres);
        if (DISCR.test(avant)) continue;                        // porté par ce qui précède
        if (colle && DISCR.test(apres.split(" ")[0])) continue;  // discriminé dans le même composé
        nus.push({ n, pas: i + 1, geste: c, ancre: m[1], sel });
      }
    }
  }
}
console.log(`${noms.length} gabarits · ${pasLus} pas à sélecteur d'ancre · ${occTotal} occurrences de [data-anker] · ${occGroupe} visent une prise de GROUPE de l'app`);
console.log(`${nus.length} occurrence(s) de groupe SANS DISCRIMINANT — le pas trouve N éléments\n`);
for (const x of nus) {
  console.log(`  ${x.n}  pas ${x.pas} (${x.geste})  ->  ${x.ancre}`);
  console.log(`        sel : ${x.sel.length > 150 ? x.sel.slice(0, 150) + "…" : x.sel}`);
  console.log(`        app : ${(groupeOu.get(x.ancre) || []).slice(0, 3).join("  ")}`);
}
console.log(`\nANGLE MORT MESURÉ : ${selTotal} sélecteurs en tout, ${selSansAncre} sans aucun [data-anker] (ils visent par classe).`);
console.log(`Sur ces ${selSansAncre}, ${aveugle} ne portent AUCUN discriminant : le test ne peut rien en dire — une classe rendue`);
console.log(`dans une itération désigne un groupe tout autant qu'une ancre, et rien dans le texte du sélecteur ne le révèle.`);
console.log(`\nÀ RELIRE — hérite de la cécité au texte de prise-de-groupe.mjs. Jamais un verdict.`);
