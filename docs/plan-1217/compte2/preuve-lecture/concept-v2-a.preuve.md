# Preuve de lecture — concept-v2.md (partie A)

- **Fichier** : /tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/coord-compte1/controle/concept-v2.md
- **Plage** : lignes 1 à 900 (sur 1800 ; lignes 901-1800 lues par une autre personne)
- **Méthode** : outil Read, 3 morceaux consécutifs de 300 lignes, sans trou ni chevauchement. Aucun autre fichier ouvert, rien modifié.

## Tableau des morceaux lus

| Plage lue | Fait précis cité (avec numéro de ligne) |
|---|---|
| 1-300 | L5 : « Concept V2, révision documentaire 2.1 · 15 décembre 2026 · Europe/Berlin ». L145 : « 211,5 ÷ 280,5 = 75,4 % … Le reliquat de 69 h porte sur la confirmation ». L229 (essai 6) : stock de 2 radios, saisie `Funkgerät: 2, Funkgerät: 2` → verdict attendu « Demande cumulée de 4, disponible 2, manque 2 ». L243 : référence passe de `9aa6f2ba71` à `e81c9f001b`, 119 commits supplémentaires. L274 : clé `hotfix:abdeckung_1214`. |
| 301-600 | L404 : gain combiné — lit seul 0 h, matériel seul 0 h, les deux +16 h. L456 : logement 22 h-2 h + matériel 0 h-6 h → 8 h distinctes, gain 2 h en levant le logement seul. L502 : intervalles « début inclus et fin exclue ». L531-532 : tableau A·SI (X et Y) / B·SA (X uniquement) → solution commune Y sur A, X sur B. L553 : « Une arrivée le 15 et un départ le 16 couvrent la nuit du 15 uniquement ». |
| 601-900 | L619 : prise de poste 22 h, 30 min de préparation + 75 min de trajet → préparation au plus tard à 20 h 15. L669 : totaux P0 320 €, P1 465 €, P2 545 €. L697 : lit à 70 € au lieu de 55 € → P1 passe à 480 €. L713 : si les 90 € de location sont dus, le repli coûte 410 €. L771 : libellé « 661 Aktionen laut Einstellung automatisch · 104 bleiben bei dir ». L823 : langues à tester — allemand, français, polonais, roumain, turc. L900 : dernière ligne lue = « Fin d’un chantier » dans le tableau 12.1. |

## Ce qui reste à faire / exigences du concept non encore livrées (lignes 1-900)

Selon le document lui-même (il ne livre aucun code, L9). La vérification contre le code n'a pas été faite (consigne : aucun autre fichier).

1. **Affectation commune toutes fonctions** : une personne et un créneau, SI/SA réunis, avec retour arrière sur un choix temporaire (L24, L206, L224, L527-534). Recette R01, R37-R39.
2. **Dates possibles pour l'équipe entière** : pas de cumul de journées libres dispersées (L25, L208, L225, L542-545). R40-R41.
3. **Logement par nuitée-personne** : une nuit réservée ne valide pas le séjour, 1/5 ou 19/20 à traiter (L26, L210, L226, L505, L553). R42-R43.
4. **Heures distinctes** : union des segments, pas de double comptage 8 h → 16 h, gain marginal et gain combiné (L27, L227, L400-413, L448-460). R44-R45.
5. **Alignement des semaines communes** avant Q6 : −1 sur 4 paires au lieu de +1 (L28, L228). R46-R47.
6. **Solde de stock par article, lieu et intervalle**, commun à tous les chantiers, et signalement des doublons de saisie (L29, L229, L554-555). R48-R49.
7. **Premier lot** : sur une copie de la semaine, ouvrir le conflit depuis *Lage*, comparer deux solutions et lister les postes impossibles, sans publier (L31).
8. **Revalidation des essais historiques** R04 (repos dimanche-lundi) et R07 (62 nuits sur 90) (L233).
9. **Navigation par tuiles** (`ce5534b662`, `dok/hf-tuiles-1215`) : la transmission du dossier, de la période et du retour à la liste reste à tester (L280).
10. **Registre de livraison par fonction** avec les états documenté → codé → intégré → testé → activé → observé (L282-284).
11. **Rejouer `hotfix:abdeckung_1214`** avec les deux valeurs de la clé et des dossiers complets, incomplets ou expirés (L276).
12. **Planning** : distinguer accord, inscription au plan, confirmation et résultat ; le passage automatique de l'échange reste désactivé (L250).
13. **Argent** : retirer toute promesse d'envoi des pièces carburant après 72 h (L252).
14. **Avertissement *Plan senden*** : afficher les lits prouvés et les nuits manquantes, « prêt » seulement si les besoins obligatoires sont vérifiés (L263).
15. **Moteur de faisabilité globale** en 9 étapes, avec 5 degrés de certitude (L476-484, L511-517) et un justificatif remis à la Disposition (L562).
16. **Dénominateurs et indicateurs V2** (L419-428) et rapprochement « Même périmètre » en trois gestes (L438-440).
17. **Jumeau inversé** : mandat, ordre d'arbitrage et mesures de fragilité (L578-613) ; limite de décision des options qui expirent (L617-619).
18. **Exercice chiffré du chapitre 09** comme recette de bout en bout : P0, P1 et P2, épreuve de résistance, écran de 16 h 40 avec coût évitable (L635-713). Parcours inaugural recommandé (L121).
19. **Libellés allemands** proposés pour *Lage*, *Deckung*, *Machbarkeit*, *Bedingungen*, *Mein digitaler Zwilling*, *Kraftstoff* et *Selbstständigkeit* (L764-771).
20. **Continuité de navigation** : rouvrir le dossier avec la date, le chantier et la vacation, et restituer les filtres au retour ; l'intention limitée à l'onglet ne suffit pas (L732, L773).
21. **Mein digitaler Zwilling** : blocs Responsabilité, Relais, Surveillance, Zéro réel, Lecture incomplète et Gain incertain (L791-798).
22. **Terrain hors connexion** : état « en attente d'envoi », revalidation de la version (L806).
23. **États à tester** : chargement, incomplet, concurrent, échec partiel, expert, accessibilité et 5 langues (L818-823).
24. **Fonctions de bureau** : 4 listes par scénario d'absence (L861-866) ; la suppléance expire, anciens liens compris (L872).
25. **Propagation** : un critère de clôture pour chaque événement source (L882-900, suite après L900).
