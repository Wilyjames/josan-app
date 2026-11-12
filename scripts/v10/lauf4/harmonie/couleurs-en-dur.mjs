// ============================================================
//  LES COULEURS EN DUR HORS DES VARIABLES DE THÈME.
//
//  Ordre de le propriétaire du 12.10 : « le dark mode doit être corrigé et optimisé
//  pour toute l'application ». Une couleur écrite en hex ou en rgb() DANS un
//  composant ne suit aucun thème : elle reste la même en clair et en sombre.
//  Elle se relève même sans défaut visible aujourd'hui, parce qu'elle est la
//  cause de demain.
//
//  `src/styles.js` est le GABARIT du thème : ses couleurs y sont à leur place,
//  et le fichier est donc hors du relevé. Les bancs aussi.
//
//   node scripts/v10/lauf4/harmonie/couleurs-en-dur.mjs [--ecrire]
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const SORTIE = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-FARBEN-HART.jsonl");
const ECRIRE = process.argv.includes("--ecrire");

// Ce qui est une couleur posée à la main. `currentColor`, `transparent` et les
// variables (`var(--x)`) n'en sont pas : elles suivent le thème.
const MOTIFS = [
  { art: "hex", re: /#[0-9a-fA-F]{3,8}\b/g },
  { art: "rgb", re: /rgba?\(\s*\d{1,3}\s*[,\s]/g },
  { art: "hsl", re: /hsla?\(\s*\d{1,3}\s*[,\s]/g },
];

const fichiers = [];
const marcher = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) { if (!/^(__tests__|node_modules)$/.test(e.name)) marcher(p); continue; }
    if (!/\.(jsx|js)$/.test(e.name)) continue;
    if (/(^|[\\/])styles\.js$/.test(p)) continue;        // le gabarit du thème
    if (/\.test\.js$/.test(e.name)) continue;            // les bancs
    fichiers.push(p);
  }
};
marcher(join(W, "src"));

const lignes = [];
for (const p of fichiers) {
  const texte = readFileSync(p, "utf8");
  const parLigne = texte.split("\n");
  const trouves = [];
  for (const [i, l] of parLigne.entries()) {
    // Une couleur dans un COMMENTAIRE n'est pas rendue à l'écran.
    const sansCommentaire = l.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");
    for (const m of MOTIFS) {
      const found = sansCommentaire.match(m.re);
      if (found) trouves.push({ ligne: i + 1, art: m.art, valeurs: [...new Set(found)].slice(0, 4), extrait: sansCommentaire.trim().slice(0, 90) });
    }
  }
  if (!trouves.length) continue;
  const rel = relative(W, p).split("\\").join("/");
  // TOUTES NE SONT PAS DES DÉFAUTS, et les livrer en bloc ferait travailler
  // pour rien. Une couleur ne doit suivre le thème que si un ÉCRAN la rend :
  //   · un QR doit rester noir sur blanc, sinon il ne se lit plus ;
  //   · un gabarit de document (PDF, Excel) sort de l'app et n'a pas de thème ;
  //   · un fichier de traductions porte des libellés, pas du style.
  // Ce tri se dit dans la ligne, il ne se cache pas : la portée est nommée et
  // le motif avec elle, pour qu'on puisse me contredire.
  const portee =
    /\/i18n|\.auto\.js$/.test(rel) ? { quoi: "traduction", pourquoi: "fichier de libelles : une couleur y est du texte, pas du style" }
    : /QrCode/.test(rel) ? { quoi: "hors-theme-voulu", pourquoi: "un QR doit rester noir sur blanc pour se lire" }
    : /nachweisVorlage|\/lib\/files\.js$|vorlage|pdf|excel/i.test(rel) ? { quoi: "document", pourquoi: "gabarit d un document qui sort de l app : il n a pas de theme" }
    : { quoi: "ecran", pourquoi: "rendu par un ecran : doit suivre le theme" };
  lignes.push({
    klasse: portee.quoi === "ecran" ? "B" : "INFO",
    portee: portee.quoi, portee_motif: portee.pourquoi,
    lot: "M3-FARBEN-HART", art: "farbe_hart_im_komponenten",
    datei: rel, anzahl: trouves.length,
    valeurs_distinctes: [...new Set(trouves.flatMap((t) => t.valeurs))].slice(0, 12),
    exemples: trouves.slice(0, 4),
    cause: "une couleur ecrite en dur dans un composant ne suit aucun theme : elle est la meme en clair et en sombre. Relevee meme sans defaut visible aujourd hui (ordre du 12.10).",
    korrektur_proposee: "remplacer par la variable de theme qui porte ce role (src/styles.js tient le gabarit et les tons de [data-theme=dark]). M3 ne corrige pas ici.",
  });
}
lignes.sort((a, b) => (a.portee === b.portee ? b.anzahl - a.anzahl : a.portee === "ecran" ? -1 : 1));

const total = lignes.reduce((s, l) => s + l.anzahl, 0);
const ecran = lignes.filter((l) => l.portee === "ecran");
const aPart = lignes.filter((l) => l.portee !== "ecran");
console.log(`${fichiers.length} fichiers lus · ${lignes.length} portent une couleur en dur · ${total} occurrences`);
console.log(`  dont A L ECRAN (classe B) : ${ecran.length} fichiers, ${ecran.reduce((s, l) => s + l.anzahl, 0)} occurrences`);
console.log(`  mises A PART (INFO) : ${aPart.length} fichiers, ${aPart.reduce((s, l) => s + l.anzahl, 0)} occurrences — ${[...new Set(aPart.map((l) => l.portee))].join(", ")}`);
for (const l of lignes.slice(0, 16)) console.log(`  ${String(l.anzahl).padStart(5)}  [${l.portee.padEnd(16)}] ${l.datei}  ${l.valeurs_distinctes.slice(0, 3).join(" ")}`);
if (ECRIRE) {
  writeFileSync(SORTIE, lignes.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
  console.log("ecrit : " + relative(W, SORTIE).split("\\").join("/"));
}
