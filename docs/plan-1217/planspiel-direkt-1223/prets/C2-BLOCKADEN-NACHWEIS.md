# « An 263 Stellen geht es nicht weiter, 1934 warten » : la preuve, cause par cause (23.12.2026)

**En une phrase** : 263 → environ 12, et 1934 → environ 177. Ce qui reste est du vrai travail, avec une personne en face.

Les nombres « avant » viennent de la production, lus par COORD2 le 23.12. (`BLOCKADEN-263-1223.md`). Les nombres « après » sont **attendus, pas encore mesurés** : rien de ceci n'est posé.

## 1. À l'écran : avant → après

| Cause | Bloqué avant → après | En attente avant → après | Ce qui le règle | Qui |
|---|---|---|---|---|
| Messages de la cloche comptés comme des blocages | 206 → 0 | 1340 → 0 | l'app avec les lots 1 et 7, sans clé | C2-BLOCKADEN |
| Dossiers des Abläufe supprimés le 17.12. | 28 → 0 | 6 → 0 | l'app avec le lot 2, sans clé | C2-BLOCKADEN |
| Écarts d'heures d'octobre et novembre | 0 → 0 | 234 → 1 ligne | l'app avec le lot 10, sans clé | C2-BLOCKADEN |
| Nachweise expirés qui ne bloquent aucune Schicht | 17 → 0 | 0 → 17 rappels | la règle « sans Sperre, pas de blocage » | C2-SPERRE |
| Propositions du Zwilling | 0 → 0 | 202 → 8 questions | le regroupement par sorte | compte 4 (Z1) |
| Vrai travail (Tankbelege, Rechnungen, TÜV…) | 12 → 12 | 152 → environ 151 | une personne | voir `BLOCKADEN-263-1223.md`, G |
| **Somme** | **263 → 12** | **1934 → 177** | | |

Avec mes lots seuls : 263 → 29 et 1934 → environ 355. Le reste vient de C2-SPERRE et du compte 4.
Les messages ne disparaissent pas : ils ont leur propre ligne, « 22 Meldungen an dich ».

## 2. Dans la base : une seule requête de lecture
`docs/plan-1217/compte2/besoins/blockaden-1223-NACHWEIS.sql`. Elle se joue avant et après chaque pose et n'écrit rien. Elle rend 11 lignes : ce que c'est, avant, maintenant, attendu, et après quelle pose.

« Avant » : lu en production par COORD2 le 23.12.2026 à 17:08, avant toute pose.

| Ligne | Avant (23.12. 17:08) | Attendu | Après quoi |
|---|---|---|---|
| 1 · messages du compte le plus chargé, ancienne règle | 2006 | baisse avec la ligne 6 | – |
| 2 · le même compte, règle de l'app | 35 | 35 au plus, et les nouveaux | – |
| 3 · propositions sans réponse | 329 | chaque proposition finit à 14 jours | – |
| 4 · doublons parmi elles | 0 | 0 | 143000 + `selbst_aufraeumen` : pour l'avenir |
| 5 · propositions de plus de 14 jours | 0 | 0 | pareil |
| 6 · vieilles informations du bureau | 5071 | 0 | 143100 + `meldungen_ablegen`, 1000 par heure : environ 6 heures |
| 7 · messages chez des comptes fermés | 269 | 0 | 143100 + `selbst_aufraeumen`, 400 par heure : au premier passage |
| 8 · dossiers d'Abläufe supprimés | 28 | 0 | 143000, puis la fermeture **à la main** |
| 9 · constats que plus personne ne signale | 2 | 0 | 142000 + `selbst_aufraeumen`, 1 heure |
| 10 · retirés seuls, avec la raison | 0 | monte d'autant | – |
| 11 · clés allumées sur 5 | 0 | 5 | – |

**Ligne 2, 35 au lieu de 22** : ce ne sont pas 13 messages nouveaux. Le « 22 » avait été compté sur le compte du **Chef** (1 959 ouverts) ; la requête prend le compte **le plus chargé** (2 006 ouverts). Presque sûrement deux comptes différents : un seul des 35 messages date d'aujourd'hui. Pour comparer, garder 35 comme départ.

Les 35 (COORD2, 17:35) et ce qu'ils deviennent après 143100, 143200 et 144200 avec `meldungen_ablegen` allumée :
| Sorte | Nombre | Après |
|---|---|---|
| recht_geaendert, baustelle_geloescht, schicht_problem (octobre) | 11 | 0 |
| schicht_aenderung (30.10.) | 1 | 0, si sa semaine se lit |
| netz_motor (14. au 17.12.) | 7 | 0 à 7 : retiré quand l'étape est finie |
| aufgabe_zugewiesen (30.10.) | 1 | 0 si la tâche est finie |
| antrag_neu, ma_notfall, dispo_nachricht | 14 | réglés par C2-INFO-FAELLE |
| tagesbericht_erinnerung | 1 | reste : elle est d'aujourd'hui |
**Attendu avec ma règle seule : entre 15 et 24.** Le reste dépend de C2-INFO-FAELLE.

## 3. Ce que la requête ne peut pas dire
- Les lignes de l'écran (partie 1) sont comptées par l'app, pas par la base. Elles se vérifient sur la page, après la pose de l'app.
- Les 234 écarts d'heures restent dans la base : seul l'affichage les réunit. Ils se ferment quand la Lohnbuchhaltung les a vérifiés.
- La somme de 12 et 177 suppose les mêmes données que le 23.12. ; chaque jour en ajoute et en retire.

## 4. Pour que ça ne revienne pas
Chaque heure, le serveur range et compte (`zwilling-stau-waechter`). Après la première journée, `zwilling_stau_tage` donne un nombre par jour : c'est là qu'on voit si ça remonte.

## Essai
La requête est jouée dans `src/__tests__/c2-blockaden-1223/blockaden-pglite.test.js` (partie F) sur des données inventées : les lignes 4 à 9 tombent à 0, la ligne 10 monte de 4. Jamais jouée en production par moi.
