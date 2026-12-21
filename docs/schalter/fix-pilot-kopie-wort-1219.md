# fix:pilot_kopie_wort_1219 — V2 · Pilot : kein Wort „Kopie“ im Plan, wenn echte Daten AN (compte 2, I148i)

**Profil** : nur die Geschäftsführung (chefin) und der Administrator (master) sehen den Bildschirm „Pilot · Plan und Stand“ — sie lesen „nur fiktive Daten“ / „auf fiktiven Daten“ statt „nur Kopie“ / „auf der Kopie“; alle anderen Profile sehen den Bildschirm nicht.

**Clé** : `read_from["fix:pilot_kopie_wort_1219"] = "an"` — livrée **AUS** (absente), client seulement. Elle n'agit qu'avec
`concept:v2_echte_daten_1217` AN. Lue par `pilotKopieWortAn` (`src/modules/v2/ansicht/pilot/kopieWort.js`), appliquée par
`kopieWort` aux deux textes rendus du plan dans `src/modules/v2/ansicht/pilot/V2Pilot.jsx` (colonne « Wer · wie » des
cinq phases, colonne « Was » des sept jours). L'écran lui-même demande `concept:v2_pilot_1219`. **Empfehlung: an** — en même
temps que `concept:v2_echte_daten_1217` (hotfix7b : pas de mot « Kopie » sur le chemin réel).

**Pourquoi** (constat I148h, banc `src/__tests__/c2-seul-moteurs-1216-tete-1219`) : avec echte_daten AN, le plan du pilote
(`src/modules/v2/pilot/plan.js`) affiche encore « nur Kopie » (phase Referenz, l.44) et « Die Frage der ersten Tranche auf der
Kopie » (jour 2, l.242). C'est de la prose de méthode, mais c'est le mot que le hotfix7b retire du chemin réel.

**Ce que fait la clé (AN, avec echte_daten AN)** : deux tournures, remplacées par les mots du concept (aucun wording inventé) :
- « nur Kopie » → « nur fiktive Daten » (concept 17.3, phase Référence : « Données fictives stables et scénarios datés ») ;
- « auf der Kopie » → « auf fiktiven Daten » (concept 17.4 : « La première revue utilise des données fictives »).
Rien d'autre ne change : pas de CSS, pas de donnée. Avec echte_daten AUS, l'écran est sur la copie : le texte d'hier reste vrai et reste.

Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne touche ni la paie ni les projets.

**Rückweg** : clé absente ou ≠ "an" (ou echte_daten AUS) → `kopieWort` rend la même chaîne : l'App est identique, à l'octet,
pour tous les profils (banc ci-dessous). Rien n'est écrit ni lu en base : aucune donnée, aucune migration, rien à défaire.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (`pilotKopieWortAn` = la clé ET `v2EchteDatenAn`, `kopieWort.js`) ; les deux
remplacements sont fixés dans `ERSATZ` (`kopieWort.js`), source concept 17.3 et 17.4.

## Preuve
`src/__tests__/c2-pilot-kopie-wort-1219/pilot-kopie-wort-1219.test.jsx` : AUS = octet (15 profils, clé absente / "aus" / "AN" /
echte_daten AUS) ; AN + echte_daten AN : 0 « Kopie » dans le Pilot ; les deux phrases du concept présentes ; AN + echte_daten AUS :
le texte d'hier ; Mitarbeiter : rien.
