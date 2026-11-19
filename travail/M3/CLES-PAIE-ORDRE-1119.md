# Clés de paie en prod, éteintes — ordre d'allumage (M3, 19.11 00:20Z)

Règles pour toutes : OUI écrit de M3 avant CHAQUE carte ; une clé par minute pleine (règle 05:33Z : lecteurs, R9, écriture 2×, vitesse AN/AUS, carte CTRL, err24, +5) ; paie corrigée par l'app, jamais par SQL ; AUS au premier écart. Avant chaque carte : relire la valeur réelle dans read_from (une clé déjà AN sort de la liste). Vague paie un jour ouvré, jamais pendant un Lohnlauf ouvert.
Pas de pose tant que 150400 (Zeitbefunde) n'est pas réglé : les clés ci-dessous viennent APRÈS les 3 clés Zeitbefunde.

| # | clé (lot) | prérequis | capture propriétaire | R9 attendu | signe d'arrêt |
|---|---|---|---|---|---|
| 1 | fehler:klartext_breit (I1) | aucun ; textes d'erreur seulement | non | message d'erreur lisible sur un refus Lohn (390 + 1280) ; aucun montant change | un écran Lohn blanc ou un texte vide ; err24 > 0 |
| 2 | abschluss:monat_veraendert_hinweis (PN-20) | garde mois clos AN (fait 00:06Z) | non | dans un mois clos modifié, l'avis s'affiche ; brut/versé identiques AN/AUS | avis sur un mois non modifié ; cmp brut ≠ |
| 3 | zeitbefund:zf06_restrisiken (P56) | clés Zeitbefunde AN et stables 24 h | non | les restes à risque visibles dans ZF06 ; aucun décompte changé | une case confirmée change d'état ; médiane porte MA > 88 ms |
| 4 | lohn:abrechnungen_gruppen (P12) | 1 à 3 stables | oui (liste Lohnabrechnungen groupée, AN vs AUS) | même nombre de lignes et même total, seul le regroupement change | un total ou un nombre de personnes diffère |
| 5 | verwaltung:loehne_nicht_purgen (VW-15) | aucun autre | non | sauvegarde Verwaltung d'une personne témoin : champs de paie gardés après enregistrement | un champ de paie vidé ou changé ; écriture refusée |
| 6 | lohn_nachweis_festsatz_zeile (P17) | aucun autre | OUI, AVANT (Nachweis d'un mois de test AN vs AUS) | total Lohnkosten identique ; seule la ligne « (implizit) » apparaît ; en-tête « Zus. Lohnk. Stunden » nommé dans ECARTS-PAIE-44 | total ≠ ; ligne implizit sans Festsatz |
| 7 | abwesenheit:auswirkungen_urlaub (P103) | aucun autre | non (texte) | la boîte de congé montre le texte d'impact ; la décision ne change pas | décision ou solde de congé changé |
| 8 | verwaltung:urlaub_unter_minimum (Hinweis minimum) | P54 PAS requis (avis seul) | non | avis pour un compte sous le minimum (date min(aujourd'hui, 31.12), non numérique = 0) ; aucun solde changé | avis sur un compte au-dessus du minimum ; solde changé |
| 9 | lohn:urlaub_regel puis lohn:urlaub_regel_tage (P54, ENSEMBLE dans la même minute) | 1 à 8 stables ; R9 PAIE complet au staging (travail/M5/R9/R9-PAIE-44*.{md,sql}) ; témoins en lecture seule (Teilzeit sans arbeitstage, Vollzeit AZK identique) | OUI, AVANT | soldes de congé Vollzeit identiques ; Teilzeit selon les jours posés ; einheit=personne 0 ; err24 = 0 + cmp | un solde Vollzeit change ; un Teilzeit sans arbeitstage change |
| 10 | lohn:gutschrift_personentage (T45 Gutschrift) | 9 AN et stable 1 jour | oui | Gutschrift par jours-personne sur un cas témoin ; aucun autre montant | montant hors du cas témoin changé |

Interdites ici : auth:ma_sitzung_id (P44b, ordre écrit du propriétaire), zeit:zf_mineurs (NON 5rzp), ist_schritte_schreiben_1117 (NON), et les clés interdites du propriétaire. P54b 35abf93394 n'est pas en prod et n'y va jamais.
