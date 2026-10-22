// ============================================================
//  SIM5 — X16 (langues) · releve STATIQUE des clefs tt() encore manquantes
//  dans une des cinq langues traduites (fr/en/tr/pl/ro — l'allemand est la
//  langue source, la clef EST le texte allemand), pour les modules touches
//  par X16 d'apres ROUTAGE.jsonl, par proprietaire (PERIMETRES-SIM5.md).
//
//  Demande (coordinateur cloud, 22.10 14h31) : aucune correction, aucun
//  compte — un script qui lit les sources, pas une relecture a la main.
//
//  Ce que le banc officiel (src/__tests__/i18n.coverage.test.js) couvre
//  DEJA, et que ce script ne refait pas en double : il parcourt TOUT
//  `src/**/*.jsx` et verifie chaque tt() contre les cinq dictionnaires —
//  VERT au 22.10 (10/10 tests, confirme par cette passe). Ce que ce
//  banc officiel NE couvre PAS : les `tt()` ecrits dans des fichiers
//  `.js` (logic.js, repository.js, etc. — son `fichiersJsx()` ne lit que
//  `.jsx`). C'est exactement la ou ce script porte son effort.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import auto from "../../../../../../src/i18n.auto.js";

const traverse = traverseModule.default || traverseModule;
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const RACINE = path.resolve(new URL(".", import.meta.url).pathname, "../../../../../../");
const SRC = path.join(RACINE, "src");

// Memes termes internationaux que le banc officiel (pour ne pas re-signaler
// une dette deja jugee non due) — copie figee, src/__tests__/i18n.coverage.test.js.
const TERMES_INTERNATIONAUX = new Set([
  "Josan Cockpit", "Josan", "JOSAN", "Cockpit", "COCKPIT", "Josan-Bahnbetrieb",
  "SharePoint", "WhatsApp", "Facebook", "Instagram", "TikTok", "CSV", "TXT",
  "DATEV-Export", "PIN", "E-Mail", "Reset", "OK", "TÜV", "LN", "RE", "LO",
  "KW", "h", "L", "km", "€/h", "n", "M", "wchip", "kf-item",
  "Romuald Wilfrid Nya", "/h", "J-30", "J-7", "System-Health",
]);

// Proprietaires O1-O8 : PERIMETRES-SIM5.md lignes 92-98 (O1-O7) + CONSIGNES-SIM5.md
// §0 bis n°6 (O8, ce matin : src/styles.js + src/components/). Chemins relatifs a src/.
const PROPRIETAIRES = [
  { id: "O1", chemins: ["legacy/App.jsx", "modules/schale", "modules/navigation", "AuthGate.jsx"] },
  { id: "O2", chemins: ["lib/lohn.js", "lib/lohnsaetze.js", "lib/geld.js", "lib/roles.js", "lib/torwache.js", "lib/storage.js", "lib/lnw.js", "lib/funktionen.js", "lib/arbzg.js", "lib/dates.js"] },
  { id: "O3", chemins: ["modules/einsatzsteuerung", "modules/bestaetigung", "modules/durchfuehrung", "modules/zeitbefund", "modules/abwesenheit", "modules/antraege", "modules/abschluss", "modules/phasec", "data/repositories/planung.js"] },
  { id: "O4", chemins: ["modules/lohn", "modules/verwaltung", "modules/dateien", "modules/datencenter", "modules/dokumentation", "modules/pflichten", "data/repositories/stammdatenTabellen.js"] },
  { id: "O5", chemins: ["modules/ln", "modules/projekte", "modules/statistik", "modules/audit", "modules/notation", "data/repositories/auditMappe.js"] },
  { id: "O6", chemins: ["modules/material", "modules/kraftstoff", "modules/fuhrpark", "modules/unterkunft", "modules/fahrgemeinschaft"] },
  { id: "O7", chemins: ["modules/koordination", "modules/todo", "modules/chat", "modules/anschlaege", "modules/notifications", "modules/verlauf", "modules/assistent", "modules/smart", "modules/ketten", "modules/erfahrung"] },
  { id: "O8", chemins: ["styles.js", "components"] },
];

// D'apres ROUTAGE.jsonl (32 lignes ABW-X16-LANG-*) : les proprietaires reellement
// cites par un ecart X16, des deux cotes (de/vers). O2 n'y figure jamais (ses
// fichiers sont de la logique pure, aucune JSX/tt()).
const PROPRIETAIRES_X16 = ["O1", "O3", "O4", "O5", "O6", "O7", "O8"];

function proprietaireDe(cheminRelatifSrc) {
  for (const p of PROPRIETAIRES) {
    for (const c of p.chemins) {
      if (cheminRelatifSrc === c || cheminRelatifSrc.startsWith(c + path.sep) || cheminRelatifSrc.startsWith(c + "/")) {
        return p.id;
      }
    }
  }
  return null; // hors des perimetres nommes (ex. src/data/* hors des deux fichiers cites, src/i18n*.js, etc.)
}

function fichiersSource(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__" || entry.name === "node_modules") return [];
      return fichiersSource(file);
    }
    if (/\.(js|jsx)$/.test(entry.name) && !/\.test\.js$/.test(entry.name)) return [file];
    return [];
  });
}

/** Rend une Map cle -> Set(numero de ligne), ou { erreur } si le parse echoue. */
function clesDuFichierAvecLignes(file) {
  const cles = new Map();
  let code;
  try { code = fs.readFileSync(file, "utf8"); } catch { return cles; }
  let ast;
  try {
    ast = parse(code, { sourceType: "module", plugins: ["jsx"], errorRecovery: true });
  } catch (e) {
    return { erreur: e.message };
  }
  traverse(ast, {
    CallExpression(p) {
      const callee = p.node.callee;
      if (callee.type === "Identifier" && callee.name === "tt" && p.node.arguments[0]?.type === "StringLiteral") {
        const cle = p.node.arguments[0].value;
        if (!cles.has(cle)) cles.set(cle, new Set());
        cles.get(cle).add(p.node.loc ? p.node.loc.start.line : null);
      }
    },
  });
  return cles;
}
function clesDuFichier(file) {
  const r = clesDuFichierAvecLignes(file);
  if (r && r.erreur) return r;
  return new Set(r.keys());
}

// Reference de routage (PERIMETRES-SIM5.md lignes 16-20) : quelle ligne de
// MESURE (S1-S5) ouvre quels comptes — utile pour dire, pour un module
// touche hors de O1-O8, QUI peut le relever reellement a l'ecran. Un module
// partage (ex. lib/*, modules/gemeinsam) n'a souvent AUCUNE ligne unique :
// c'est note tel quel, pas force vers une seule.
const LIGNES_MESURE_S1_S5 = [
  { ligne: "S1", branche: "sim5/kampagne", comptes: "p-rolle-master, chefin, teamleiter, einsatzleiter, verwaltung, p-sim5-m01..m05", porte: "les 144 etapes des 29 chapitres ; SEULE ligne a ouvrir un compte salarie (X16 volet salarie lui revient explicitement)" },
  { ligne: "S2", branche: "sim5/mesure-s2", comptes: "p-rolle-lohn, lnb, qm", porte: "contre-epreuve independante des ecarts des autres lignes" },
  { ligne: "S3", branche: "sim5/mesure-s3", comptes: "p-rolle-projektmanager, statistiker, kraftstoff", porte: "les 80 controles profil x salarie ; X01/X02/X03" },
  { ligne: "S4", branche: "sim5/mesure-s4", comptes: "p-rolle-fuhrpark, material", porte: "les 56 oracles numeriques ; X17/X19/X04" },
  { ligne: "S5", branche: "sim5/mesure-s5", comptes: "p-rolle-unterkunft, fahrgemeinschaft", porte: "X16 langues et 375 px (sur SES DEUX comptes), X12/X14/X18/X15, chapitre 29" },
];

function main() {
  const tousFichiers = fichiersSource(SRC);
  const parProprietaire = {};
  for (const id of PROPRIETAIRES_X16) parProprietaire[id] = { fichiers_js: 0, fichiers_jsx: 0, cles: new Map() /* cle -> Set(fichiers) */, erreurs_parse: [] };
  // Hors-perimetre : groupe par MODULE (les deux premiers segments du chemin
  // sous src/), cle -> Set("fichier:ligne"), pour router vers une ligne de
  // mesure si jamais un manque y apparaissait.
  const horsPerimetreParModule = new Map();
  let fichiersHorsPerimetreCount = 0;
  let fichiersHorsPerimetreJs = 0, fichiersHorsPerimetreJsx = 0;
  const horsPerimetreErreurs = [];
  let totalFichiersJs = 0;

  for (const file of tousFichiers) {
    const rel = path.relative(SRC, file);
    const owner = proprietaireDe(rel);
    const estJs = file.endsWith(".js") && !file.endsWith(".jsx");

    if (!owner || !PROPRIETAIRES_X16.includes(owner)) {
      fichiersHorsPerimetreCount++;
      const module = rel.split(path.sep).slice(0, 2).join("/");
      const res = clesDuFichierAvecLignes(file);
      if (res && res.erreur) { horsPerimetreErreurs.push(`${rel} : ${res.erreur}`); continue; }
      if (estJs) fichiersHorsPerimetreJs++; else fichiersHorsPerimetreJsx++;
      if (!horsPerimetreParModule.has(module)) horsPerimetreParModule.set(module, new Map());
      const parModule = horsPerimetreParModule.get(module);
      for (const [cle, lignesNum] of res) {
        if (!/[A-Za-zÀ-ž]/.test(cle) || TERMES_INTERNATIONAUX.has(cle)) continue;
        if (!parModule.has(cle)) parModule.set(cle, new Set());
        for (const n of lignesNum) parModule.get(cle).add(`${rel}:${n ?? "?"}`);
      }
      continue;
    }

    if (estJs) totalFichiersJs++;
    const res = clesDuFichier(file);
    if (res && res.erreur) { parProprietaire[owner].erreurs_parse.push(`${rel} : ${res.erreur}`); continue; }
    if (estJs) parProprietaire[owner].fichiers_js++; else parProprietaire[owner].fichiers_jsx++;
    for (const cle of res) {
      if (!/[A-Za-zÀ-ž]/.test(cle) || TERMES_INTERNATIONAUX.has(cle)) continue;
      if (!parProprietaire[owner].cles.has(cle)) parProprietaire[owner].cles.set(cle, new Set());
      parProprietaire[owner].cles.get(cle).add(rel);
    }
  }

  // ---- Verification des cinq dictionnaires (proprietaires O1-O8) ----
  const manquesParProprietaire = {};
  let totalClesVerifiees = 0;
  let totalManques = 0;
  for (const id of PROPRIETAIRES_X16) {
    const manques = [];
    for (const [cle, fichiers] of parProprietaire[id].cles) {
      totalClesVerifiees++;
      const manqueDans = LANGUES.filter((l) => !Object.prototype.hasOwnProperty.call(auto[l] || {}, cle));
      if (manqueDans.length) {
        manques.push({ cle, manque_dans: manqueDans, fichiers: [...fichiers].sort() });
        totalManques++;
      }
    }
    manquesParProprietaire[id] = manques.sort((a, b) => a.cle.localeCompare(b.cle));
  }

  // ---- Verification des cinq dictionnaires (hors perimetre, par module) ----
  const manquesHorsPerimetreParModule = new Map();
  let totalClesHorsPerimetre = 0;
  let totalManquesHorsPerimetre = 0;
  for (const [module, cles] of horsPerimetreParModule) {
    const manques = [];
    for (const [cle, emplacements] of cles) {
      totalClesHorsPerimetre++;
      const manqueDans = LANGUES.filter((l) => !Object.prototype.hasOwnProperty.call(auto[l] || {}, cle));
      if (manqueDans.length) {
        manques.push({ cle, manque_dans: manqueDans, emplacements: [...emplacements].sort() });
        totalManquesHorsPerimetre++;
      }
    }
    if (manques.length) manquesHorsPerimetreParModule.set(module, manques.sort((a, b) => a.cle.localeCompare(b.cle)));
  }

  return {
    parProprietaire, manquesParProprietaire, totalFichiersJs, totalClesVerifiees, totalManques,
    tousFichiersCount: tousFichiers.length,
    horsPerimetre: {
      fichiersCount: fichiersHorsPerimetreCount, fichiersJs: fichiersHorsPerimetreJs, fichiersJsx: fichiersHorsPerimetreJsx,
      modulesCount: horsPerimetreParModule.size, erreurs: horsPerimetreErreurs,
      totalCles: totalClesHorsPerimetre, totalManques: totalManquesHorsPerimetre,
      manquesParModule: manquesHorsPerimetreParModule,
    },
  };
}

const r = main();

const lignes = [];
lignes.push("# X16 — clefs tt() encore manquantes dans une des cinq langues traduites");
lignes.push("");
lignes.push(`Mesure statique du ${new Date().toISOString()}, script \`scripts/sim5/_x16-couverture-i18n.mjs\` (lecture seule, aucun compte, aucune correction).`);
lignes.push("");
lignes.push("**Portee** : les sept proprietaires effectivement cites par un ecart X16 dans `ROUTAGE.jsonl` (32 lignes `ABW-X16-LANG-*`) — O1, O3, O4, O5, O6, O7, O8. **O2 n'y figure jamais** (fichiers de logique pure, sans JSX ni `tt()`) et n'est donc pas releve ici.");
lignes.push("");
lignes.push(`**Ce que le banc officiel \`src/__tests__/i18n.coverage.test.js\` couvre deja** : tous les \`tt()\` des fichiers \`.jsx\` de \`src/\` — VERT au 22.10 (10/10 tests rejoues avant cette passe, avec les quatre autres bancs i18n : \`i18n.doublons\`, \`i18n.logik\`, \`i18n.material-antraege\`, \`i18n-tardif-les-841-ko-ne-partent-plus-au-demarrage\` — 38/38 tests verts au total). **Ce que ce script ajoute** : les \`tt()\` ecrits dans des fichiers \`.js\` (logic.js, repository.js, etc.), que le banc officiel ne parcourt pas (son \`fichiersJsx()\` ne lit que \`.jsx\`).`);
lignes.push("");
lignes.push(`Fichiers source scannes au total : ${r.tousFichiersCount} (dont ${r.horsPerimetre.fichiersCount} hors des huit perimetres O1-O8, voir plus bas). Clefs \`tt()\` distinctes verifiees dans les sept perimetres X16 : ${r.totalClesVerifiees}. **Clefs manquantes dans au moins une langue (O1-O8) : ${r.totalManques}.**`);
lignes.push("");
lignes.push(`**Suite du 22.10 15h11 (coordinateur cloud)** : meme verification etendue aux ${r.horsPerimetre.fichiersCount} fichiers HORS des huit perimetres (${r.horsPerimetre.fichiersJsx} \`.jsx\` + ${r.horsPerimetre.fichiersJs} \`.js\`, repartis sur ${r.horsPerimetre.modulesCount} regroupements de module — les deux premiers segments du chemin sous \`src/\`). Clefs \`tt()\` distinctes verifiees hors perimetre : ${r.horsPerimetre.totalCles}. **Clefs manquantes dans au moins une langue (hors perimetre) : ${r.horsPerimetre.totalManques}.**`);
lignes.push("");
lignes.push(`**TOTAL GENERAL (O1-O8 + hors perimetre) : ${r.totalClesVerifiees + r.horsPerimetre.totalCles} clefs tt() verifiees sur ${r.tousFichiersCount} fichiers, ${r.totalManques + r.horsPerimetre.totalManques} manquante(s).**`);
lignes.push("");

for (const id of ["O1", "O3", "O4", "O5", "O6", "O7", "O8"]) {
  const p = r.parProprietaire[id];
  const manques = r.manquesParProprietaire[id];
  lignes.push(`## ${id}`);
  lignes.push("");
  lignes.push(`Fichiers lus : ${p.fichiers_jsx} \`.jsx\` + ${p.fichiers_js} \`.js\` ; ${p.cles.size} clef(s) \`tt()\` distincte(s) trouvee(s).`);
  if (p.erreurs_parse.length) {
    lignes.push("");
    lignes.push(`⚠ ${p.erreurs_parse.length} fichier(s) non analyse(s) (erreur de parsing Babel, releve ici plutot que tu) :`);
    for (const e of p.erreurs_parse) lignes.push(`- ${e}`);
  }
  lignes.push("");
  if (!manques.length) {
    lignes.push("**Aucune clef manquante relevee.**");
  } else {
    lignes.push("| Clef (texte allemand) | Manque dans | Fichier(s) |");
    lignes.push("|---|---|---|");
    for (const m of manques) {
      lignes.push(`| \`${m.cle.replace(/\|/g, "\\|")}\` | ${m.manque_dans.join(", ")} | ${m.fichiers.map((f) => "`" + f + "`").join(", ")} |`);
    }
  }
  lignes.push("");
}

lignes.push("## Hors des huit périmètres O1-O8");
lignes.push("");
lignes.push(`${r.horsPerimetre.fichiersCount} fichiers (${r.horsPerimetre.fichiersJsx} \`.jsx\` + ${r.horsPerimetre.fichiersJs} \`.js\`), ${r.horsPerimetre.modulesCount} regroupements de module (\`src/lib/*\` en grande majorite — dont beaucoup de « voisins » d'O2 jamais nommes un par un dans PERIMETRES-SIM5.md, plus \`src/modules/gemeinsam\`, \`src/modules/diagnose\`, \`src/modules/tutorial\`, \`src/data/*\` hors des deux fichiers cites, \`src/i18n.js\`/\`src/i18n.auto.js\` eux-memes).`);
lignes.push("");
if (r.horsPerimetre.erreurs.length) {
  lignes.push(`⚠ ${r.horsPerimetre.erreurs.length} fichier(s) non analyse(s) (erreur de parsing Babel) :`);
  for (const e of r.horsPerimetre.erreurs) lignes.push(`- ${e}`);
  lignes.push("");
}
if (!r.horsPerimetre.manquesParModule.size) {
  lignes.push("**Aucune clef manquante relevee, dans aucun des modules hors perimetre.**");
  lignes.push("");
  lignes.push("Consequence directe : rien a router vers une ligne de mesure pour CETTE sous-question precise de X16 (clef tt() sans traduction) — il n'existe aucune instance a l'ecran a demander a qui que ce soit. Le tableau de reference ci-dessous reste utile pour la PROCHAINE fois qu'un ecart de ce type apparaitrait ici (ou pour les autres sous-questions de X16 — depassement 375 px, troncature — qui, elles, restent ouvertes et deja routees au fil de `ROUTAGE.jsonl`).");
} else {
  lignes.push("| Module (`src/...`) | Clef (texte allemand) | Manque dans | Emplacement(s) (fichier:ligne) |");
  lignes.push("|---|---|---|---|");
  for (const [module, manques] of r.horsPerimetre.manquesParModule) {
    for (const m of manques) {
      lignes.push(`| \`${module}\` | \`${m.cle.replace(/\|/g, "\\|")}\` | ${m.manque_dans.join(", ")} | ${m.emplacements.map((e) => "`" + e + "`").join(", ")} |`);
    }
  }
}
lignes.push("");

lignes.push("## Reference — quelle ligne SIM5 peut relever un module à l'écran");
lignes.push("");
lignes.push("X16 ne se ferme qu'à l'écran (mesure réelle sous un compte), jamais par ce script seul. Pour un module HORS des huit périmètres O1-O8, aucun correcteur n'est nommé — mais une mesure peut encore s'y faire si une des cinq lignes S1-S5 ouvre un compte dont un écran charge ce module. Table de référence (PERIMETRES-SIM5.md) :");
lignes.push("");
lignes.push("| Ligne | Branche | Ses comptes | Ce qu'elle mesure |");
lignes.push("|---|---|---|---|");
for (const l of LIGNES_MESURE_S1_S5) lignes.push(`| ${l.ligne} | \`${l.branche}\` | ${l.comptes} | ${l.porte} |`);
lignes.push("");
lignes.push("**Un module de `src/lib/*` (la grande majorité du hors-périmètre) n'appartient à AUCUNE ligne de mesure en particulier** : ce sont des utilitaires partagés, importés par des écrans de plusieurs comptes à la fois (ex. `lib/dokument` est lu par la Verwaltung — S1 — ET par chaque salarié — aussi S1 — mais potentiellement par d'autres écrans selon le fichier). Router un module partagé vers UNE seule ligne forcerait une fausse précision. **Avec zéro manque relevé cette passe, la question ne se pose pas concrètement** : si un manque apparaissait un jour dans un de ces fichiers, la bonne marche serait de lire QUEL écran l'importe réellement (`grep -rl` sur le nom du module depuis les composants d'écran) avant de router, plutôt que de router par dossier seul.");
lignes.push("");

lignes.push("## Note de methode");
lignes.push("");
lignes.push("Memes exclusions que le banc officiel (`TERMES_INTERNATIONAUX` — noms de maison, sigles, unites deja juges non traduisibles). Un fichier hors des huit perimetres nommes (ex. `src/data/repositories/*` autres que les deux cites, `src/i18n*.js` lui-meme, `src/App.jsx` racine s'il existe) n'est rattache a AUCUN proprietaire nomme par PERIMETRES-SIM5.md — regroupe par MODULE (section « Hors des huit perimetres » ci-dessus) plutot que par ligne de correction, puisqu'aucune n'est designee pour lui.");
lignes.push("");
lignes.push("**⚠ Ce que ce script NE mesure PAS** : il ne verifie que les clefs DEJA passees a `tt(\"...\")`. Les textes ecrits en dur, JAMAIS passes par `tt()`, sont une famille de defaut DIFFERENTE et DEJA TRACEE ailleurs — ex. `ROUTAGE.jsonl` (`ABW-X16-LANG-01/04/07/10/13` etc.), ou `src/modules/datencenter/logic.js` porte `AUTO_NAME.anfrage` (« Anhang Anfrage ») en constante brute, jamais passee a `tt()`. Verifie sur cette passe (grep cible) : **aucun `tt()` n'existe dans `logic.js`** (0 occurrence), donc ce fichier precis ne pouvait de toute facon pas apparaitre dans les tableaux ci-dessus — sa dette reste entierement dans `ROUTAGE.jsonl`, pas ici. Un recensement des textes hors `tt()` demanderait un script distinct (et un risque de faux positifs plus eleve : texte technique, log, nom de variable).");
lignes.push("");

fs.writeFileSync(path.join(RACINE, "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/X16-RESTE.md"), lignes.join("\n") + "\n");
console.log("ECRIT : docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/X16-RESTE.md");
console.log(`fichiers scannes=${r.tousFichiersCount} hors_perimetre=${r.horsPerimetre.fichiersCount} cles_O1-O8=${r.totalClesVerifiees} manques_O1-O8=${r.totalManques} cles_hors_perimetre=${r.horsPerimetre.totalCles} manques_hors_perimetre=${r.horsPerimetre.totalManques}`);
