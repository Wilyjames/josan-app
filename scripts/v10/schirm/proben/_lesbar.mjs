// ============================================================
//  CE QUE LA SONDE LIT A L'ECRAN — 03.09.2026 (soir)
//
//  Deux aveuglements d'INSTRUMENT, tous deux mesures le meme soir sur
//  le build local (SCHIRM-COULOIR-A-RONDE2.json) :
//
//  ① K-1397 · lohn-verlauf-temoin cherchait /grundlohn geaendert/ dans
//     `e.aktion`. L'app ecrit « Grundlohn geändert » : majuscule et
//     UMLAUT. Le motif ne pouvait matcher AUCUNE entree, jamais. La
//     sonde a donc rendu « une entree n'existe pas » en IMPRIMANT les
//     entrees qui existaient, et « 0 entree » la ou il y en avait deux.
//     Une accusation portee contre l'app par un motif impossible.
//
//  ② K-1569 · cinq sondes cherchent la section par
//     un motif qui ne nommait que STUNDENLÖHNE. L'ecran du module rend
//     « STUNDENSÄTZE (BRUTTO €/H) — JE MITARBEITER & FUNKTION »
//     (src/modules/lohn/components/LohnBereich.jsx l.1143, traduit dans
//     les six langues), l'ecran legacy rend « STUNDENLÖHNE (BRUTTO €/H)
//     — JE MITARBEITER & FUNKTION » (src/legacy/App.jsx l.6689). La
//     sonde ne connaissait qu'un des deux noms.
//
//  LECON DE K-1778 : une regle recopiee est une regle sans garde. Le
//  motif vit ICI, en une seule place, et les sondes l'IMPORTENT — le
//  banc verifie en plus qu'aucune sonde ne garde une copie aveugle.
//  Fonctions PURES : aucun `page`, aucun navigateur, aucun etat.
// ============================================================

/** Replie un libelle d'ecran pour la COMPARAISON seule : minuscules,
 *  umlauts developpes (ä→ae …), espaces normalises. Ne sert jamais a
 *  RE-AFFICHER un texte — ce qu'on montre au lecteur reste ce que
 *  l'ecran a dit, a l'octet. */
export function faltet(s) {
  return String(s == null ? "" : s)
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
    .replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue")
    .replace(/ß/g, "ss")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Vrai si `text` porte `muster`, umlauts et casse mis de cote. Les
 *  deux cotes sont replies : « Grundlohn geändert » porte bien
 *  « grundlohn geaendert ». */
export function portenHandlung(text, muster) {
  return faltet(text).includes(faltet(muster));
}

/** L'ACTION du Verlauf que R01 · A13 suit. Un seul nom, ici. */
export const VERLAUF_GRUNDLOHN = "Grundlohn geändert";

/** Les DEUX noms sous lesquels la table des taux horaires se rend :
 *  le module d'aujourd'hui et l'ecran legacy. On les nomme tous les
 *  deux — on n'en devine aucun, on n'en invente aucun. */
export const SEC_STUNDEN_TITEL = [
  "STUNDENSÄTZE (BRUTTO €/H) — JE MITARBEITER & FUNKTION",
  "STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION",
];

/** Le motif, comme CHAINE : les sondes le passent en argument a
 *  `page.evaluate` (une closure ne traverse pas le pont). */
export const SEC_STUNDEN_MUSTER = "(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER";

/** Vrai si le titre de section lu a l'ecran est celui des taux
 *  horaires, quel que soit celui des deux ecrans qui l'a rendu. */
export function istStundenSektion(titel) {
  return new RegExp(SEC_STUNDEN_MUSTER).test(String(titel == null ? "" : titel));
}
