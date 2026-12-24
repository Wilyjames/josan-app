# Les lectures en production encore dues · 24.12.2026

SELECT seulement, dans `begin transaction read only; … ; commit;`, résultat en **nombres** seulement : jamais un nom, un numéro, un montant. La commande : `node docs/plan-1217/outils/qfull.mjs <projet> "<sql>"` (P/`05-METHODE.md`). Un 502 : recommencer. Les fichiers sont dans F.

| N° | Ce qu'on veut savoir | Fichier | Pour qui | Pourquoi c'est utile au Chef |
|---|---|---|---|---|
| 1 | Combien de montants tapés « 1.250 » ont été rangés 1,25 (LN, Nachtrag) avant la correction f792368cbf8 | `P1-montants-lecture.sql` | P1 | des factures peut-être mille fois trop petites. **Le plus important.** Rien n'est corrigé sans son oui |
| 2 | Combien de jours Krank tombent sur un jour où une Schicht était prévue, depuis le 01.11. | `lohn-krank-zuschlaege-zaehlen-1224.sql` | Z4, A6 | dit combien de personnes la clé `lohn:krank_tag_antwort_1224` touche |
| 3 | Combien de personnes les deux clés de paie du lot 1 touchent (`lohn:nachtrag_ausgleich_1224`, `lohn:schon_ausgezahlt_frage_1224`) | à écrire par A6 | A6 | à lire avant de les allumer |
| 4 | Kaiserlei : la Schicht 20:00 à 06:00 manque-t-elle au LN ? 6 lignes au LN, 7 personnes au plan | à écrire par LOTS-RESTES | LOTS-RESTES | ses LN d'Offenbach |
| 5 | Les deux LN archivés comptés sous Kaiserlei sont-ils du site « Offenbach » ? | à écrire par LOTS-RESTES | LOTS-RESTES | pareil |
| 6 | D'autres LN préparés gardent-ils un vieux manque d'heure ? | à écrire par LOTS-RESTES (sa page, point 5) | LOTS-RESTES | le bouton de h198 les aiderait aussi |
| 7 | Les LN préparés par modèle : combien au bureau, signés, libérés, avec une Pflicht ouverte | `P4-LN-AUTO.md`, l. 35 et suivantes | P1 | dit où les LN automatiques s'arrêtent |
| 8 | L'état des portes du serveur, et les trous de la porte « compte désactivé » | `SRV1-FEHLER.md`, l. 41 (deux SELECT) | Z5 | attendu : `e42_40` = vrai, deuxième liste vide |
| 9 | Quels postes portent `sonder.vollzugriff` : le nombre de comptes, pas les noms | `COMPTE-RESTES-1224.md`, ligne K12 | Z5 | un droit très large ; ne rien changer, le dire |
| 10 | La sauvegarde, le temps réel, le journal d'écriture, les tâches de fond, les plus grosses tables, les tables mortes (G1 à G6) | `SRV3-GRUND-lecture.sql` | SRV2 | dit ce qui rend l'app lente. Prendre une photo le matin et une le soir |
| 11 | Temps et poids de la lecture de `planspiel_fassung` (nombre et octets, jamais les identifiants) | à écrire par Z1 | Z1 | la ville qui s'ouvre lentement |

**Déjà lues le 24.12., ne pas refaire** : les décomptes perdus (0), les trajets de Tank en double (2 personnes, 0 différence), les personnes actives qui portent le même nom (0), les nombres de R/`COORD2.md`, partie « Lu en production aujourd'hui ».
