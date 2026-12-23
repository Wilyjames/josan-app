// ============================================================
//  PROJEKTIERUNG · LE WORTLAUT IMPRIMÉ SUR LA FEUILLE ET DANS L'ABSCHNITT 3
//
//  Ce fichier ne porte QUE des textes qui partent tels quels dans un
//  document allemand : la feuille de Projektierung annexée au Sicherungsplan
//  (Vordruck 132.0118V10 de la DB) et les réponses de l'Abschnitt 3 que le
//  planificateur recopie dans le SiPla-Workflow.
//
//  Ce ne sont ni des libellés d'écran ni des messages : ce sont les mots
//  d'un document de sécurité lu par la BzS et par le chantier. Les traduire
//  en ferait un autre document. Ils sont donc ici, nommés un par un, et nulle
//  part ailleurs — même doctrine que `lib/lnwVordruck.js`. Tout ce que
//  l'ÉCRAN dit au planificateur (alertes, états, boutons) passe par `tt()`.
//
//  Chaque phrase est celle des feuilles signées lues pour le concept
//  (docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, sections 4.4 et 4.5), à une
//  correction près : « Kommunikation » y était écrit « komunikation ».
// ============================================================

export const EINSCHALTUNG_HFE = "HFE";
export const EINSCHALTUNG_TD = "TD";
export const WARNSIGNAL_WA2 = "WA2";
/** La maison, écrite par défaut dans la colonne « Firma » des lignes Planer et Planprüfer (ordre du propriétaire, 17.11.2026). */
export const FIRMA_VORGABE = "Josan GmbH";
export const ZENTRALE_BEI_DEN_VERSICHERTEN = "bei den Versicherten";
export const STOERSCHALL_SIEHE_SEITE_1 = "siehe 1. Seite";
export const AUFTRAGSORT_FREIE_STRECKE = "Freie Strecke";

/** La légende sous le dessin, selon ce qui déclenche le signal. */
/** La légende du plan de voies repris du Sicherungsplan, avec les symboles de la maison posés dessus. */
export const LEGENDE_LAGEPLAN = "Lageplanskizze";
export const LEGENDE_HFE = "Schema: km-Achse maßstäblich. HFE = Sicherungsposten mit Handschalter am Beginn der Annäherungsstrecke, WG = Warngeber, je Richtung einer oder mehrere, ZP = Zentrale.";
export const LEGENDE_TD = "Schema: km-Achse maßstäblich. TD = technische Detektion (Einschaltpunkt) am Beginn der Annäherungsstrecke, WG = Warngeber, je Richtung einer oder mehrere, ZP = Zentrale.";
/** Rien n'est encore décidé : la légende ne nomme aucun moyen d'enclenchement. */
export const LEGENDE_OFFEN = "Schema: km-Achse maßstäblich. Einschaltung noch nicht festgelegt (offen) am Beginn der Annäherungsstrecke, WG = Warngeber, je Richtung einer oder mehrere, ZP = Zentrale.";
export const LEGENDE_SIPO = "Schema: km-Achse maßstäblich. Sipo = Sicherungsposten: Außenposten am Beginn der Annäherungsstrecke, Innenposten bei den Versicherten.";

export const BESONDERHEITEN = "Projektierung umfasst die Gesamtausdehnung der Baustelle, die Position der Einschaltstellen müssen unter Berücksichtigung der Annäherungsstrecke dem Arbeitsabschnitt angepasst werden";

export const BEMERKUNG_FEST = "feste Arbeitsstelle";
export const BEMERKUNG_WANDERND = "kontinuierlich wandernde Arbeitsstelle\nwandernd der Arbeit, HFE werden dem Arbeitsfortschritt angepasst, ständige Kommunikation mit dem Sakra vor Ort.";
export const bemerkungPunktuell = (anzahl) => `punktuelle Arbeitsstelle (${anzahl} Arbeitsorte)\nHFE werden dem jeweiligen Arbeitsort angepasst, ständige Kommunikation mit dem Sakra vor Ort.`;

export const ROT_PUNKTUELLE_WARNUNG = "Punktuelle Warnung im Arbeitsbereich";
export const rotFest = (meter) => `Länge der festen Arbeitsstelle: ${meter} m`;
export const rotWanderndUndFest = (wandernd, fest) => `Arbeitsstelle wandernd ${wandernd} m, ${rotFest(fest)}`;

/** Les réponses fixes de l'Abschnitt 3. */
export const A3_SIEHE_TABELLE = "siehe Tabelle nach Punkt 3.8";
export const A3_ENTFAELLT = "entfällt";
export const A3_SIEHE_PROJEKTIERUNG = "Siehe Projektierung";
export const A3_ABSPERRPOSTEN = "Asp mit direktem Zugriff auf die Versicherten";
export const A3_ANLAGE = "Projektierung ATWS";
