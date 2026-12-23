# SRV1-FEHLER · refus et erreurs réels de production, puis droits d'accès

## PRÊT, lots 1 et 2 : `c4/app-srv-fehler-1223` @ c0b0532272a (base `reprise/c2-h96-tete-1223` @ 3ad4ba9ac80, fusionnée)

**Le plus grave, trouvé en route : une saisie du Tagesbericht se perdait.** Écrire dans le jour d'aujourd'hui, puis passer à un jour futur dans la seconde et demie : aujourd'hui partait au serveur sans ses heures ni ses textes. Corrigé, banc rouge puis vert.

**Lot 1, l'app ne demande plus ce que le serveur lui refuse** (sous `fix:refus_vorab_1218`, déjà allumée : rien à basculer)
- `arbeitsunfaelle_eigene` (64) et `verbandbuch_lesen` (41) : le passage automatique des Abläufe les demandait dans chaque session de bureau. Ils ne partent plus que pour qui a le droit.
- `tagesbericht_vertretungsplan` (7), `vernetzung_ereignis_melden`, `zwilling_fristen_wirksam` : même règle.
- `ma_chat_*` : ouvrir une conversation neuve faisait un refus, et ce seul refus coupait Umfragen, Termine et Status dans **toutes** les conversations jusqu'au rechargement. Un fil refusé ne touche plus que lui-même.
- Un autre compte qui se connecte dans le même onglet n'hérite plus des refus du précédent.
- Un suppléant garde les droits que le serveur lui donne pour la journée (avant, l'app pouvait dire non à sa place).

**Lot 2, Tagesbericht** (sans clé : erreurs certaines)
- La perte décrite plus haut.
- « Speichern » avec Von sans Bis : rien ne part, l'écran le dit (avant : erreur 400).
- Un Urlaub ou Frei posé d'avance par erreur ne pouvait plus être retiré : le serveur refusait toujours. Corrigé par la migration.

## À poser par COORD2
1. L'app.
2. Migration `20261223600000_tagesbericht_voraus_zuruecknehmen.sql` (retour dans `supabase/rollback/`). Elle change une condition du corps en vigueur, s'arrête sans rien changer si ce corps n'est pas celui attendu, et passe deux fois sans effet. Droits inchangés. Sans elle, le retrait d'un Urlaub posé d'avance reste refusé, comme aujourd'hui ; le reste marche.

## Joué
- Neuf : `srv1-refus-vorab-1223`, `voraus-zuruecknehmen-1223-pglite`, 3 cas dans `tag-editor` (rouges sans la correction).
- Après la fusion de la tête : 257 essais sur 257 (mes bancs et leurs voisins directs).
- Avant la fusion : chat, Arbeitsunfall et `src/lib/__tests__` 6 374 sur 6 374 ; vernetzung 388 sur 388 ; Tagesbericht 3 135 sur 3 136, le dernier a dépassé 20 s sous charge et passe seul (22 sur 22).

## Pas joué
- L'app montée dans un navigateur : **pas de capture avant et après**. À voir par RECETTE : Tagesbericht (aujourd'hui, puis demain) et une conversation neuve avec une Umfrage dans une autre.
- La suite entière.
- La baisse des refus en production : à lire dans les journaux 24 h après la pose. Attendu : 0 pour ces fonctions, sauf un fil de chat pas encore enregistré.

## Droits d'accès : relecture finie, aucun trou trouvé
Base montée avec les 1 688 migrations de la tête et les clés de production.
- 0 table sans RLS ; 0 fonction `SECURITY DEFINER` sans `search_path` ; 1 seule fonction exécutable sans connexion, voulue (elle contrôle chaque requête).
- 1 035 fonctions appelables, essayées avec quatre comptes inventés (Mitarbeiter, Kraftstoff, direction, compte désactivé) et des arguments vides. Lu ensuite : gardes des écritures, gardes sensibles à une valeur vide, politiques, fonctions Edge.
- Limite : essai avec des arguments vides, puis lecture du code. Pas d'essai avec les données d'une autre personne, fonction par fonction.

**À vérifier par COORD2 en production, lecture seule** (le dépôt ne dit pas l'état réel) :
```sql
select tuer, scharf from public.app_state_c15_schalter order by 1;   -- attendu : e42_40 = true (compte désactivé) ; dire l'état de e22_14
select * from public.konto_gueltig_sperre_luecken();                 -- attendu : vide
```

## Soir du 23.12. : 13 trouvés, 12 corrigés, 1 restant (n° 13, page du Planspiel, chez COORD2)
