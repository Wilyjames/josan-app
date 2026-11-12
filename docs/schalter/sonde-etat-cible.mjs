// M2.t-serveur · T12 — compare la sortie de sonde-etat-cible.sql à ETAT-CIBLE.json. Aucun réseau, aucun secret.
//   node docs/schalter/sonde-etat-cible.mjs <prod|staging> <fichier ist.json>
//   ist.json = la valeur de la colonne `ist` (un objet JSON), copiée telle quelle.
// Code de sortie : 0 = aucun écart, 1 = écart(s), 2 = usage.
import fs from "node:fs";
import { abweichungen, bericht } from "../../src/data/schalterEtatCible.js";
const [welt, datei] = process.argv.slice(2);
if (!["prod", "staging"].includes(welt) || !datei) { console.error("usage : node docs/schalter/sonde-etat-cible.mjs <prod|staging> <ist.json>"); process.exit(2); }
const cible = JSON.parse(fs.readFileSync(new URL("./ETAT-CIBLE.json", import.meta.url), "utf8"));
const ist = JSON.parse(fs.readFileSync(datei, "utf8"));
const liste = abweichungen(cible, ist, welt);
console.log(bericht(liste, welt));
process.exit(liste.length ? 1 : 0);
