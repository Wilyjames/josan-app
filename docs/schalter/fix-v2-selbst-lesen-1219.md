# `fix:v2_selbst_lesen_1219` — V2 · die V2 liest ihre Quellen selbst (ohne geöffneten Wochenplan), nur lesend

**Clé** : `read_from["fix:v2_selbst_lesen_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Clé client seulement : aucune migration, aucune écriture (sSet jamais appelé), aucune notification, aucun réseau neuf
(la porte storage existante `sGet`). Agit seulement avec `concept:v2_echte_daten_1217` AN. Une clé `fix:` n'a pas de ligne plan.js.

**Relevé** (prod a40fa78ada, profil Administrateur, mobile) : « Mein digitaler Zwilling » — « Eigene Aufgaben noch nicht
vollständig geprüft », « Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen », Wochenplan / Stammdaten /
Qualifikationen / Mitarbeiter-Dokumente « nicht gelesen · Stand nicht gemessen » ; Lage « Quellen: 15 nicht gelesen ».
Cause : les écrans V2 ne lisaient que ce que le relais du Wochenplan avait déposé (anschluss/appStand.js).

**AN** (sans Wochenplan ouvert, droit « plan ») :
- la V2 lit elle-même, par `sGet`, en lecture seule : Stammdaten (`app:stammdaten` ; gardé SEULEMENT `mitarbeiter[].{id, name,
  kuerzel, gesperrteFunktionen}` — ces dernières réduites aux CODES connus (funktionsCode), jamais le texte —, liste fermée, rien d'imbriqué — K-REVUE-2 R1/(a)), Verfügbarkeit (`state:verf`), Abwesenheiten
  (`state:antraege` ; gardé SEULEMENT les absences `{maId, von, bis, status}` + `typ: "abwesend"` neutre, ni art ni grund ; status dans la liste fermée offen/eingereicht/rueckfrage/genehmigt/abgelehnt/storniert, sinon "" ; sans date valide → écartée — R2/(b)/(c)),
  Qualifikationen (`state:qualis`) ; et lance les parts déjà connues (zusatz.js : Fuhrpark, Material, Unterkünfte,
  Verwaltung → Mitarbeiter-Dokumente, Schulungen ; Zwilling-Katalog) ;
- dépôt À CÔTÉ du plan (`appStandSelbst`) : `appStand()` reste null tant qu'aucun Wochenplan n'est ouvert, donc aucun
  verdict ni « Keine eigene Aufgabe offen » n'est calculé sur une semaine non lue ;
- bandeau des sources et en-tête « Quellen » de la Lage : ces sources « gelesen · Stand hh:mm » ;
- restent « nicht gelesen », avec la raison : **Wochenplan** (lu seulement par la planification de l'app, qui passe par
  lib/woche.js — interdit à la V2) et **Vertretungsplan** (tagesbericht → woche.js / vertretungQuelle.js) ;
- le Wochenplan ouvert ensuite garde la main (le relais du plan remplace la lecture autonome).

**Profil** : Alle Profile mit Planrecht (Administrateur, Chefin, Einsatzleitung, Büro) — « Mein digitaler Zwilling » und
Lage zeigen Stammdaten, Qualifikationen, Abwesenheiten, Verfügbarkeit und Mitarbeiter-Dokumente als « gelesen » mit
Uhrzeit, auch ohne geöffneten Wochenplan. Der Wochenplan bleibt « nicht gelesen » mit Grund (« bitte die Woche öffnen »);
« Noch nicht vollständig geprüft » bleibt, bis die Woche geöffnet ist. Lohn wird nie gelesen.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — aucune source de paie n'est lue ni affichée par cette clé.

**Standardwerte** : clé absente = AUS ; une lecture au plus toutes les 5 minutes (« Neu lesen » passe la limite) ;
une erreur de lecture = la source reste « nicht gelesen », jamais une donnée inventée.

**Rückweg** : clé absente ou ≠ "an" → `selbstMelden` ne lit rien, `appStandSelbst()` rend null, `useSelbstStand` rend null :
QuellenBand et Lage rendent l'octet d'avant (banc ①, avant calculé par git + contre-épreuve).

**Fichiers** : `src/modules/v2/anschluss/selbstLesen.js`, `selbstHook.js` (neufs) ; `appStand.js`, `zusatz.js` (la porte `v2ZusatzMelden` passe aussi `sGet` à selbstLesen), `QuellenBand.jsx`,
`ansicht/lage/V2LageVoll.jsx` (lignes complétées). Aucun hôte épinglé touché.

**Bancs** : `src/modules/v2/anschluss/__tests__/selbst-lesen-pur-1219.test.js` (pur), `selbst-lesen-ecran-1219.test.jsx` (rendu).
