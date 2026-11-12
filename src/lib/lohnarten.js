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
//  22.10.2026 · ORDRE DE LE PROPRIÉTAIRE (15 h 05, chantier Istzeiten) — LE PLANCHER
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
//  au lohnmanager ». Der BEZAHLTE AZK-Abbau ist eine LINIE des Blocks 1000,
//  die naechste freie Nummer nach dem Plancher (1006) ; Betrag = Stunden x
//  Grundlohn, nur aus bezahlbarem Guthaben (modules/lohn/azkAuszahlungRegel.js).
//  Der Aufbau hat KEINE Linie : seine Stunden sind im Einsatzlohn bezahlt.
//  Gleiche Doktrin wie oben : die Nummer lebt HIER, nie in der Porte, die sie
//  schreibt (Defekt n°292).
// ============================================================
export const AZK_ABBAU_LOHNART = 1007;
export const AZK_ABBAU_BEZEICHNUNG = "AZK-Abbau (bezahlt, Grundlohn)";
// 04.11.2026 · LN-ABGLEICH (Inhaber : « les azk sont payer le mois suivant ») — ab dem Stichtag
// `azkFolgemonatAb` : der Aufbau wird im Monat EINBEHALTEN (negative Linie, wie « AZK Aufbau (-) »
// der Lohnnachweise) und im Folgemonat AUSGEZAHLT. Die nächsten freien Nummern nach 1007.
export const AZK_AUFBAU_VORMONAT_LOHNART = 1008;
export const AZK_AUFBAU_VORMONAT_BEZEICHNUNG = "AZK-Aufbau Vormonat (ausgezahlt, Grundlohn)";
export const AZK_AUFBAU_EINBEHALT_LOHNART = 1009;
export const AZK_AUFBAU_EINBEHALT_BEZEICHNUNG = "AZK-Aufbau (einbehalten, Grundlohn)";
// 04.11.2026 · LN-ABGLEICH — der AUSGLEICH eines wieder geöffneten Monats im Folgemonat
// (modules/lohn/lohnAusgleich.js) : 1012 zieht den AZK-Aufbau ab, der nach der alten Regel
// schon ausgezahlt war und den 1008 jetzt noch einmal auszahlen würde (keine Stunde zweimal) ;
// 1013 ist der Rest « neu − bereits ausgezahlt ». 1010/1011 gehören dem Büro (buero.js).
export const AUSGLEICH_AZK_LOHNART = 1012;
export const AUSGLEICH_AZK_BEZEICHNUNG = "AZK-Aufbau Vormonat bereits ausgezahlt (Verrechnung)";
export const AUSGLEICH_VORMONAT_LOHNART = 1013;
export const AUSGLEICH_VORMONAT_BEZEICHNUNG = "Ausgleich Vormonat (Nachberechnung, bereits ausgezahlt verrechnet)";
// 05.11.2026 · LN-ABGLEICH — der Ausgleich des BÜRO (modules/lohn/bueroAusgleich.js) : in einem Monat der Liste
// « nach der alten Regel ausgezahlt » (sd.bereitsAusgezahltAlt) ist das Büro-Brutto alt ausgezahlt ; der erste nicht
// ausgezahlte Folgemonat trägt « Büro neu − Büro alt » auf der Büro-Zeile der Person. Die nächste freie Nummer nach
// 1013 (1010/1011 = Bürolohn, 1012/1013 = Ausgleich Baustelle).
export const BUERO_AUSGLEICH_LOHNART = 1014;
export const BUERO_AUSGLEICH_BEZEICHNUNG = "Büro-Ausgleich Vormonat (Nachberechnung, bereits ausgezahlt verrechnet)";
