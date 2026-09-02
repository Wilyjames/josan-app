// ============================================================
//  UN NOM DE CHANTIER N'EST PAS UNE ADRESSE.
//
//  Le carnet d'adresses est incomplet — en production il est même VIDE.
//  Quatre endroits comblaient ce trou par `baustellenAdr[b] || b`, c'est-à-
//  dire en envoyant le NOM du chantier (« T12-C », « FINALTEST-BAU-002 ») au
//  géocodeur. Or un géocodeur rend presque toujours « quelque chose », et le
//  repli Photon n'a même pas de filtre pays : le nom devenait un lieu, et le
//  lieu devenait des kilomètres, des litres, des euros.
//
//  Cette fonction est le seul point de passage autorisé. Elle rend "" quand
//  l'adresse manque — et "" est une réponse que tous les calculs en aval
//  savent déjà traiter : `maBedarfStufe` rend « pruefen », `fgAnalyse` rend
//  une économie nulle, la matrice affiche « OHNE STARTADRESSE ».
//
//  Ne jamais rétablir de repli ici. L'absence d'adresse est une information ;
//  la remplacer par une devinette la détruit.
// ============================================================

// 02.09.2026, agents — « la porte des adresses ne normalise pas comme le reste
// de la maison (Unicode NFC/NFD) ». Le carnet est saisi au clavier Windows
// (« Höchst », ö PRÉCOMPOSÉ) et le nom du chantier arrive du plan par un
// copier-coller Excel/macOS (o + U+0308) : les deux s'affichent IDENTIQUES et
// ne se reconnaissaient pas — la matrice disait « OHNE STARTADRESSE » alors
// que l'adresse était enregistrée. C'est la MÊME question que pose déjà
// `baustelleCascade.js#norm`, la norme de la maison pour un nom de chantier :
// une seule autorité pour « ce nom désigne-t-il le même chantier ».
const norm = (v) => String(v ?? "").replace(/\s+/g, " ").trim().toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** L'adresse ENREGISTRÉE d'un chantier, ou "" — jamais son nom.
 *  @param {Record<string,string>} buch le carnet (stammdaten.baustellenAdr)
 *  @param {string} baustelle le nom du chantier
 *  @returns {string} l'adresse, ou "" si aucune n'est enregistrée */
export function baustellenAdresse(buch, baustelle) {
  if (!buch || !baustelle) return "";
  const adr = buch[baustelle];
  if (typeof adr === "string" && adr.trim()) return adr.trim();
  // n°399 (K-0263, reproduit trois fois en production) : le carnet PORTAIT
  // l'adresse (« Hauptstrasse 1, 69117 Heidelberg » pour P-R08-BAUSTELLE,
  // confirmée depuis Kraftstoff → Adressen), et l'Unterkunft répondait
  // « keine Adresse hinterlegt » — le nom lui arrivait par un champ libre,
  // et une clef se cherchait au caractère près. Le NOM se reconnaît sans
  // égard à la casse ni aux blancs ; l'ADRESSE, elle, reste ce qu'elle est :
  // "" quand elle manque — ce n'est pas un repli sur le nom.
  const gesucht = norm(baustelle);
  if (!gesucht) return "";
  for (const [name, wert] of Object.entries(buch)) {
    if (norm(name) === gesucht && typeof wert === "string" && wert.trim()) return wert.trim();
  }
  return "";
}

export default baustellenAdresse;
