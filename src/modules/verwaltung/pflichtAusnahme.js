// ============================================================
//  HOTFIX SPERRE (10.11.2026) — BAHNARZT UND PSYCHO SPERREN HELFER, BAHNERDER
//  UND SAS NICHT.
//
//  Ordre du propriétaire (Proprietaire, 10.11.2026), mot pour mot : « La fonction
//  SAS et Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le
//  Psycho. Donc, quand on va mettre la Sperre, ça ne doit pas être un facteur
//  bloquant pour ces trois fonctions-là. »
//
//  CE QUE ÇA CHANGE. « Bahnarzt-Untersuchung » et « Psychologische
//  Untersuchung » sont des pièces `pflicht: true` : exigées de tout le monde,
//  leur absence ou leur péremption fermait TOUTES les fonctions (n°75). Elles
//  continuent de fermer Sipo, HiBa, Sakra et les autres ; elles ne ferment
//  plus 200 Helfer, 250 Bahnerder (BAE) ni 300 SAS. Toute AUTRE pièce Pflicht
//  (Aufenthaltstitel, Arbeitserlaubnis …) ferme toujours tout, ces trois
//  fonctions comprises.
//
//  UNE SEULE SOURCE côté client : ce fichier. `istVoraussetzung` et
//  `betroffeneFunktionen` (verwaltung/logic.js) le lisent, et par eux toutes
//  les portes (plan, radar, paie). Côté serveur, la même règle est écrite dans
//  la migration 20261110111100 (planbar_medizinisch rend `ausser`, le miroir
//  ma_voraussetzung_offen / ma_gesperrte_funktionen la suit) ; le banc
//  hotfix-sperre-medizin-pglite compare les deux.
//
//  LE TYPE SE RECONNAÎT À SON NOM : le catalogue ne donne à ces deux pièces ni
//  identifiant fixe ni clé (les ids sont tirés au semis). Le nom est lu en
//  minuscules, « ä » replié en « a » (« Bahnärztliche Untersuchung » compte).
//  Les fonctions se reconnaissent à leur CODE : un renommage de sigle
//  (ARB → HELFER, BE → BAE) ne déplace pas la règle.
//
//  Module-feuille, sans import.
// ============================================================
export const PFLICHT_AUSNAHME = Object.freeze({
  /** Fragments de nom (minuscules, « ä » → « a ») qui désignent les deux pièces. */
  typNamen: Object.freeze(["bahnarzt", "psycholog"]),
  /** Codes des fonctions que ces pièces ne ferment pas : Helfer, Bahnerder, SAS. */
  funktionen: Object.freeze(["200", "250", "300"]),
});

const AUSGENOMMEN = new Set(PFLICHT_AUSNAHME.funktionen);
const nameNorm = (s) => String(s == null ? "" : s).toLowerCase().replace(/ä/g, "a");

/** Ce type est-il un Pflicht que Helfer, Bahnerder et SAS ne doivent pas ? */
export const istPflichtAusnahmeTyp = (typ) => {
  if (!typ || !typ.pflicht) return false;
  if (typ.pflichtAusnahme === true) return true;   // 24.12.2026 : le nom est masqué (« Pflichtuntersuchung »), le masque a gardé la réponse (medizinSicht.js)
  const n = nameNorm(typ.name);
  return PFLICHT_AUSNAHME.typNamen.some((f) => n.includes(f));
};

/** Cette clé de fonction (normalisée par `fnSchluessel`) est-elle exemptée ? */
export const istAusgenommeneFunktion = (schluessel) => AUSGENOMMEN.has(String(schluessel));

/** Pour un Pflicht exempté et un homme qui exerce `schluessel` (clés
 *  normalisées, liste NON vide) : les fonctions qu'il lui ferme encore — `[]`
 *  quand toutes sont exemptées. Rend `null` quand l'exemption ne se pose pas
 *  (autre type, question « pour quelqu'un ») : l'appelant garde alors la règle du Pflicht, qui ferme tout. Un homme SANS
 *  fonction n'arrive pas ici avec une liste vide : logic.js le lit Helfer POUR CETTE QUESTION SEULE (`ausnahmeSchluessel`, LOT I du 11.11.2026). */
export function pflichtRestFunktionen(typ, schluessel) {
  if (!Array.isArray(schluessel) || !schluessel.length || !istPflichtAusnahmeTyp(typ)) return null;
  return schluessel.filter((k) => !AUSGENOMMEN.has(String(k)));
}

/** La précision que l'écran ajoute à la pastille « Pflicht » de ces deux pièces. */
export const PFLICHT_AUSNAHME_TEXT = "gilt nicht für Helfer, Bahnerder (BAE) und SAS";
