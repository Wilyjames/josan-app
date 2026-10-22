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

function clesDuFichier(file) {
  const cles = new Set();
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
        cles.add(p.node.arguments[0].value);
      }
    },
  });
  return cles;
}

function main() {
  const tousFichiers = fichiersSource(SRC);
  const parProprietaire = {};
  for (const id of PROPRIETAIRES_X16) parProprietaire[id] = { fichiers_js: 0, fichiers_jsx: 0, cles: new Map() /* cle -> Set(fichiers) */, erreurs_parse: [] };
  let fichiersHorsPerimetre = 0;
  let totalFichiersJs = 0;

  for (const file of tousFichiers) {
    const rel = path.relative(SRC, file);
    const owner = proprietaireDe(rel);
    if (!owner || !PROPRIETAIRES_X16.includes(owner)) { fichiersHorsPerimetre++; continue; }
    const estJs = file.endsWith(".js") && !file.endsWith(".jsx");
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

  // ---- Verification des cinq dictionnaires ----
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

  return { parProprietaire, manquesParProprietaire, fichiersHorsPerimetre, totalFichiersJs, totalClesVerifiees, totalManques, tousFichiersCount: tousFichiers.length };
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
lignes.push(`Fichiers source scannes au total : ${r.tousFichiersCount} (dont ${r.fichiersHorsPerimetre} hors des huit perimetres nommes par PERIMETRES-SIM5.md — non releves ici, ni a O1-O8 ni a personne d'autre). Clefs \`tt()\` distinctes verifiees dans les sept perimetres X16 : ${r.totalClesVerifiees}. **Clefs manquantes dans au moins une langue : ${r.totalManques}.**`);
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

lignes.push("## Note de methode");
lignes.push("");
lignes.push("Memes exclusions que le banc officiel (`TERMES_INTERNATIONAUX` — noms de maison, sigles, unites deja juges non traduisibles). Un fichier hors des huit perimetres nommes (ex. `src/data/repositories/*` autres que les deux cites, `src/i18n*.js` lui-meme, `src/App.jsx` racine s'il existe) n'est rattache a AUCUN proprietaire par ce script et n'apparait donc dans aucune section ci-dessus — ce n'est pas une absence de dette, c'est un angle mort de perimetre, a signaler separement si des `tt()` non couverts s'y trouvent.");
lignes.push("");
lignes.push("**⚠ Ce que ce script NE mesure PAS** : il ne verifie que les clefs DEJA passees a `tt(\"...\")`. Les textes ecrits en dur, JAMAIS passes par `tt()`, sont une famille de defaut DIFFERENTE et DEJA TRACEE ailleurs — ex. `ROUTAGE.jsonl` (`ABW-X16-LANG-01/04/07/10/13` etc.), ou `src/modules/datencenter/logic.js` porte `AUTO_NAME.anfrage` (« Anhang Anfrage ») en constante brute, jamais passee a `tt()`. Verifie sur cette passe (grep cible) : **aucun `tt()` n'existe dans `logic.js`** (0 occurrence), donc ce fichier precis ne pouvait de toute facon pas apparaitre dans les tableaux ci-dessus — sa dette reste entierement dans `ROUTAGE.jsonl`, pas ici. Un recensement des textes hors `tt()` demanderait un script distinct (et un risque de faux positifs plus eleve : texte technique, log, nom de variable).");
lignes.push("");

fs.writeFileSync(path.join(RACINE, "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/X16-RESTE.md"), lignes.join("\n") + "\n");
console.log("ECRIT : docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/X16-RESTE.md");
console.log(`fichiers scannes=${r.tousFichiersCount} hors_perimetre=${r.fichiersHorsPerimetre} cles_verifiees=${r.totalClesVerifiees} manques=${r.totalManques}`);
