// Sonde jetable : propose une table allemand -> francais pour le contenu des
// notices, tiree des libelles que l'application affiche. A relire a la main :
// le genre et le nombre des articles francais en dependent.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "inhalt");
const compte = new Map();
for (const f of readdirSync(DIR)) {
  const s = readFileSync(resolve(DIR, f), "utf8");
  for (const m of s.matchAll(/\b([A-ZÄÖÜ][a-zäöüß]{2,}(?:-[A-ZÄÖÜa-zäöüß]+)*)\b/g))
    compte.set(m[1], (compte.get(m[1]) || 0) + 1);
}
const FR = new Set(["Les","Une","Des","Chaque","Aucun","Aucune","Cette","Elle","Cela","Pour","Dans","Sur",
  "Par","Avec","Sans","Tout","Toute","Toutes","Tous","Quand","Lorsque","Application","Notice","Version",
  "Cockpit","Josan","Mise","Direction","Service","Profil","Semaine","Jour","Heure","Nombre","Total",
  "Montant","Date","Nom","Type","Statut","Objectif","Etat","État","Effet","Regle","Règle","Point","Cas",
  "Ligne","Case","Ecran","Écran","Menu","Cle","Clé","Vue","Liste","Table","Champ","Bouton","Onglet","Zone",
  "Bloc","Bandeau","Resultat","Résultat","Consequence","Conséquence","Exemple","Remarque","Attention",
  "Important","Avant","Apres","Après","Ensuite","Enfin","Puis","Donc","Ainsi","Meme","Même","Autre",
  "Premier","Premiere","Première","Deuxieme","Deuxième","Nouveau","Nouvelle","Ancien","Fichier","Document",
  "Photo","Image","Capture","Rapport","Journal","Message","Demande","Reponse","Réponse","Decision",
  "Décision","Controle","Contrôle","Saisie","Depot","Dépôt","Chantier","Mission","Missions","Facture",
  "Projet","Formation","Note","Source","Retour","Compte","Comptes","Stock","Trajet","Trajets"]);

const lignes = [];
for (const [t, n] of [...compte.entries()].sort((a, b) => b[1] - a[1])) {
  if (FR.has(t)) continue;
  const fr = ttFor("fr", t);
  if (fr === t && !/[äöüßÄÖÜ]/.test(t)) continue;      // ni traduit ni allemand : on laisse
  lignes.push(`  ${JSON.stringify(t)}: ${JSON.stringify(fr === t ? "" : fr)},   // ${n}`);
}
writeFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "_carte.json.mjs"),
  "// Table proposee — valeur vide = aucune traduction dans l'app, a decider.\nexport default {\n"
  + lignes.join("\n") + "\n};\n", "utf8");
console.log(`${lignes.length} termes proposes dans scripts/handbuch/_carte.json.mjs`);
