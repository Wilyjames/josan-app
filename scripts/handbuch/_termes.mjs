// Sonde jetable : quels termes allemands le contenu emploie-t-il, combien de
// fois, et que dit l'application en francais pour chacun ?
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "inhalt");
const compte = new Map();
for (const f of readdirSync(DIR)) {
  const s = readFileSync(resolve(DIR, f), "utf8");
  // mots capitalises ou a umlaut, hors debut de phrase francaise courante
  for (const m of s.matchAll(/\b([A-ZÄÖÜ][a-zäöüß]{2,}(?:-[A-ZÄÖÜ][a-zäöüß]+)*)\b/g)) {
    compte.set(m[1], (compte.get(m[1]) || 0) + 1);
  }
}
const FR_COURANT = new Set(["Les", "Une", "Des", "Chaque", "Aucun", "Aucune", "Cette", "Elle", "Cela",
  "Pour", "Dans", "Sur", "Par", "Avec", "Sans", "Tout", "Toute", "Toutes", "Tous", "Quand", "Lorsque",
  "Application", "Notice", "Version", "Cockpit", "Josan", "Mise", "Direction", "Service", "Profil",
  "Semaine", "Jour", "Heure", "Nombre", "Total", "Montant", "Date", "Nom", "Type", "Statut", "Objectif",
  "Etat", "État", "Effet", "Regle", "Règle", "Point", "Cas", "Ligne", "Case", "Ecran", "Écran", "Menu",
  "Cle", "Clé", "Vue", "Liste", "Table", "Champ", "Bouton", "Onglet", "Zone", "Bloc", "Bandeau",
  "Resultat", "Résultat", "Consequence", "Conséquence", "Exemple", "Remarque", "Attention", "Important",
  "Avant", "Apres", "Après", "Ensuite", "Enfin", "Puis", "Donc", "Ainsi", "Meme", "Même", "Autre",
  "Premier", "Premiere", "Première", "Deuxieme", "Deuxième", "Nouveau", "Nouvelle", "Ancien",
  "Fichier", "Document", "Photo", "Image", "Capture", "Rapport", "Journal", "Message", "Demande",
  "Reponse", "Réponse", "Decision", "Décision", "Controle", "Contrôle", "Saisie", "Depot", "Dépôt"]);

const lignes = [];
for (const [t, n] of [...compte.entries()].sort((a, b) => b[1] - a[1])) {
  if (FR_COURANT.has(t)) continue;
  const fr = ttFor("fr", t);
  const allemand = /[äöüßÄÖÜ]/.test(t) || fr !== t;
  if (!allemand) continue;
  lignes.push([n, t, fr === t ? "— PAS DE TRADUCTION —" : fr]);
}
console.log(`${lignes.length} termes distincts, ${lignes.reduce((s, l) => s + l[0], 0)} occurrences\n`);
for (const [n, t, fr] of lignes) console.log(String(n).padStart(4), " ", t.padEnd(24), fr);
