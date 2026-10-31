// 03.09.2026 (midi) — LES LOHNARTEN DE RETENUE, UNE SEULE VERITE, DANS LIB.
// 2000 = Abzuege (avances, carburant), 2001 = Rundung (l arrondi de l Auszahlung,
// Q49). Elles vivaient dans src/modules/lohn/logic.js et la sentinelle, qui est
// une bibliotheque, les importait a l envers des couches (lib -> modules). Ici,
// les deux les lisent au meme endroit et aucun cycle ne peut naitre.
export const ABZUG_LOHNARTEN = Object.freeze([2000, 2001]);

// ============================================================
//  05.09.2026 · BEFUND LNS-005 — LE NUMERO DU VMA VIENT DE LA TABLE DE LA
//  MAISON, PAS D UN CHOIX D EXPORT.
//
//  Le bloc 1000 est celui du Lohn : 1000 Grundlohn Baustelle (lib/lohn.js
//  #LOHNART_GRUNDLOHN), 1001..1004 les absences payees (logic.js
//  #KATEGORIE_LOHNART), 1010/1011 le Buero (buero.js). 1005 est le premier
//  numero LIBRE de ce bloc — il est pose ICI, une fois, a cote des autres,
//  et jamais dans la porte qui l ecrit (c est exactement le defaut n°292 :
//  un numero attribue a la volee par un export change tout seul).
//
//  IL RESTE SAISISSABLE, comme celui d une regle de Zuschlag (Wortlaut 159
//  ③ : « le steuerberater doit avoir la possiblite de mettre ses numero lui
//  meme apres ») : `sd.vma.lohnart` gagne quand il est pose. Ce nombre-ci
//  n est que le defaut de la maison.
// ============================================================
export const VMA_LOHNART = 1005;
/** Le libelle allemand de la ligne, un seul pour toutes les portes (DATEV,
 *  CSV, PDF, Nachweis) : deux orthographes feraient deux colonnes chez le
 *  Steuerberater. */
export const VMA_BEZEICHNUNG = "Verpflegungsmehraufwand (VMA)";

// ============================================================
//  22.10.2026 · ORDRE DE WILFRID (15 h 05, chantier Istzeiten) — LE PLANCHER
//  DE PAIE : « on bezahlt tjr 8 stunden … les stunden qui sont inferieur a 8
//  doivent etre majorer automatiquement a 8 ». L'Aufstockung est une LIGNE
//  PROPRE du bloc 1000 (1006, premier numero libre apres le VMA), jamais une
//  falsification des minutes : les heures reelles restent reelles partout.
//  Meme doctrine que le VMA ci-dessus : le numero vit ICI, une fois, et
//  jamais dans la porte qui l ecrit (defaut n°292).
// ============================================================
export const MINDEST_LOHNART = 1006;
/** Le libelle allemand de la ligne, un seul pour toutes les portes (DATEV,
 *  CSV, PDF) : deux orthographes feraient deux colonnes chez le
 *  Steuerberater. */
export const MINDEST_BEZEICHNUNG = "Mindestverguetung 8 h (Aufstockung)";

// ============================================================
//  31.10.2026 · B-13 (K1E-17) — DAS AZK-GELD. Inhaber, 31.10.2026 (K1E-17,
//  docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md) : « l azk ab/aufbau
//  c est par rapport au grundlohn..c est payer mais laisse tout ces parametre
//  au lohnmanager ». Je Richtung eine LINIE des Blocks 1000, die naechsten
//  freien Nummern nach dem Plancher (1006) ; Betrag = Stunden x Grundlohn.
//  Ob sie entsteht, entscheiden die Einstellungen des Lohn-Managers
//  (modules/lohn/azkAuszahlungRegel.js). Gleiche Doktrin wie oben : die Nummer
//  lebt HIER, nie in der Porte, die sie schreibt (Defekt n°292).
// ============================================================
export const AZK_ABBAU_LOHNART = 1007;
export const AZK_ABBAU_BEZEICHNUNG = "AZK-Abbau (bezahlt, Grundlohn)";
export const AZK_AUFBAU_LOHNART = 1008;
export const AZK_AUFBAU_BEZEICHNUNG = "AZK-Aufbau (ausgezahlt, Grundlohn)";
