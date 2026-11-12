// =============================================================================
//  M3.audit-admin · 12.11.2026 — LA LISTE DES NOMS, relue dans les sources MESURÉES.
//  Les noms de src/lib/demoData.js sont de VRAIS collègues (constat M3.audit-gf) : une liste écrite
//  à la main vieillit et en oublie — une liste écrite à la main en oublie toujours.
//  Le masqueur ET la porte lisent CETTE fonction, donc ils ne peuvent pas être en désaccord :
//  tout ce que la porte surveille, le masqueur l'a déjà remplacé.
//  Volontairement LARGE : masquer un nom de lieu ne coûte qu'un peu de lisibilité dans un texte de
//  40 caractères, laisser passer un nom de personne coûte une règle permanente.
// =============================================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const CLEF = /(?:\bname|anzeigename|vorname|nachname|mitarbeiterName|erstellerName|fahrer)\s*:\s*"([^"]{3,40})"/g;
// 12.11 (M3.audit-admin) : un mot GÉNÉRIQUE n'est pas quelqu'un, par quelque chemin qu'il entre.
// Le compte de démonstration et les gabarits d'essai en fournissent : gardés, ils mettent un mot
// courant sous surveillance PARTOUT — la porte s'est ainsi refusée à son propre code. Elle vaut
// pour les DEUX chemins d'entrée (moitié d'un nom composé, et civilité suivie d'un mot), sans quoi
// la liste traite le même mot différemment selon la façon dont elle l'a trouvé. Un nom composé
// reste surveillé EN ENTIER, formes collées comprises : on ne perd rien sur une personne, parce que
// personne ne s'appelle ainsi. GÉNÉRIQUE SEULEMENT : pas un seul nom propre ici.
const GENERIQUE = /^(MA|Test|Demo|Admin|Alt|Neu|Neuer|Jetzt|Nacht|Lager|Einsatz|Weg|Zahl|PM|TL|Niemand|Unbekannt|System|Server|Standard|Muster|Beispiel|Vorlage|Gast)$/i;
const COMPOSE = /^[A-ZÄÖÜ][a-zäöüß]{2,}(?:[- ][A-ZÄÖÜ][a-zäöüß]{2,})+$/;   // « Prénom Nom », pas un nom de fichier

// 12.11 (M3.audit-admin) : un `name:` ne nomme pas toujours quelqu'un. Un INTITULÉ DU MÉTIER se
// reconnaît à sa STRUCTURE, sans liste de vocabulaire à tenir : son objet porte un `code` ou un
// `kuerzel` à côté du nom (`{ code: "150", kuerzel: "SA", name: "<intitulé>" }`, lib/funktionen.js).
// Une personne n'a ni code de fonction ni sigle. Pris pour un nom, l'intitulé ferme la porte sur un
// RÉSUMÉ qui cite un onglet de l'app — et une porte qui crie pour rien finit par être désarmée.
const VOISIN = /(?:\bcode|kuerzel|kürzel)\s*:/;
const chose = (t, i) => {
  const deb = t.lastIndexOf("{", i), fin = t.indexOf("}", i);
  if (deb < 0 || fin < 0 || fin - deb > 400) return false;
  return VOISIN.test(t.slice(deb, fin));
};

/** Les noms à masquer, lus dans <racine>/src/lib. Lève si la racine ne donne rien. */
export function nomsDe(racine) {
  const noms = new Set();
  const fichiers = execFileSync("git", ["ls-files", "src/lib"], { encoding: "utf8", cwd: racine })
    .split("\n").filter((x) => /\.js$/.test(x) && !/__tests__/.test(x));
  for (const fi of fichiers) {
    let t = "";
    try { t = fs.readFileSync(racine + "/" + fi, "utf8"); } catch { continue; }
    for (const m of t.matchAll(CLEF)) {
      const v = m[1].trim();
      if (!COMPOSE.test(v) || chose(t, m.index)) continue;
      noms.add(v);
    }
    for (const m of t.matchAll(/(?:Hr\.|Fr\.|Herr|Frau)\s([A-ZÄÖÜ][a-zäöüß]{2,})/g)) if (!GENERIQUE.test(m[1])) noms.add(m[1]);
  }
  // chaque moitié compte : un nom de famille seul doit tomber comme le nom complet…
  // …SAUF une moitié GÉNÉRIQUE (voir GENERIQUE plus haut). Une porte qui crie sur son propre
  // vocabulaire finit désarmée, et ce jour-là il n'y a plus personne derrière.
  for (const n of [...noms]) for (const p of n.split(/[- _.]/)) if (p.length > 2 && !GENERIQUE.test(p)) noms.add(p);
  if (!noms.size) throw new Error("aucun nom relu dans " + racine + "/src/lib — la liste ne sait pas ce qu'elle garde");
  // 12.11 (constat buero) : la sonde COLLE les textes voisins — un nom ressort sous la forme
  // « <Prénom><Nom>2… » ou « <prénom>_<nom> ». Chaque nom donne donc aussi ses formes collées,
  // et la recherche se fait en SOUS-CHAÎNE insensible à la casse (voir `motifDe`).
  for (const n of [...noms]) {
    const parts = n.split(/[- _.]/).filter(Boolean);
    if (parts.length < 2) continue;
    for (const j of ["", "_", "-", "."]) noms.add(parts.join(j));
  }
  // les plus longs d'abord : le nom complet se remplace avant son prénom
  return [...noms].sort((a, b) => b.length - a.length);
}

/** Le motif qui attrape UN nom partout où il est peint : sous-chaîne, casse ignorée, séparateur
 *  libre entre les morceaux (espace, _, -, ., ou rien). Pas de \b : la sonde colle « Nom2 ». */
export function motifDe(nom) {
  const ech = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = nom.split(/[- _.]/).filter(Boolean).map(ech);
  return new RegExp(parts.join("[ _.-]?"), "gi");
}

/** Le motif pour un TEXTE écrit à la main (rapport, rendu, message), pas pour une mesure de sonde.
 *  Deux différences, et elles comptent :
 *   · MOT ENTIER — la prose ne colle pas les mots ; sans cela « Arbeiter » (moitié d'un libellé de
 *     fonction) se déclenche à l'intérieur de « Mitarbeiter », et la porte devient du bruit ;
 *   · CASSE RESPECTÉE pour un nom d'un seul mot — un nom de personne s'écrit capitalisé ; « josan »
 *     dans une clef de stockage ou « JOSAN » dans un identifiant ne sont pas quelqu'un.
 *  Un nom composé garde la tolérance de séparateur et la casse libre : il ne peut pas être fortuit.
 */
export function motifTexteDe(nom) {
  const ech = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = nom.split(/[- _.]/).filter(Boolean).map(ech);
  const corps = parts.join("[ _.-]?");
  return parts.length > 1 ? new RegExp(`(?<![\\p{L}])${corps}(?![\\p{L}])`, "iu")
                          : new RegExp(`(?<![\\p{L}])${corps}(?![\\p{L}])`, "u");
}
