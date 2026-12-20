# zeit:meldung_folge_1130

- **Clé** : `app_config.read_from["zeit:meldung_folge_1130"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteurs** : `src/modules/zeitMeldung/folge.js` (`zeitMeldungFolgeAn`), appelé par la suite unique de la décision
  (`abwesenheit/wirkung.js#abwesenheitWirkung`) et par la sentinelle `zeitMeldung/components/FolgeWaechter.jsx`
  (montée par `AbwesenheitWaechter`, sans ligne d'App.jsx). Aucune migration : le serveur ne lit pas cette clé.
- **État à la livraison** : AUS (M3 lot L2, vague 2, 30.11.2026). Suppose `zeit:nachmeldung_reklamation` = an.
- **Manque comblé (C09)** : une Nachmeldung ou une Reklamation « genehmigt » ne déclenchait rien ; le MA lisait
  « wird eingeplant / wird korrigiert » et personne n'était chargé de le faire.

## AUS (défaut)
Aujourd'hui, à l'identique : aucune tâche, aucune lecture du Zeitbefund, aucune marque.

## AN
- Accord d'une **Nachmeldung** → tâche `zeit_meldung_folge` (wichtig) à `dispo:einsatzleiter` : saisir la Schicht et l'Ist
  du jour ; le bouton ouvre la Durchführung sur la semaine du jour.
- Accord d'une **Reklamation** → tâche à `dispo:lohn` : la correction (mois clos : « späte Korrektur mit Grund »).
- Retrait de l'accord → la tâche est retirée.
- La sentinelle (toutes les 5 min, chez le profil qui porte la suite) LIT `state:zeitbefunde` : Ist saisie pour ce jour et
  cette personne (Nachmeldung), ou correction posée après l'accord (Reklamation) → l'Antrag reçoit `folge.erledigtAm`
  (le statut stocké reste « genehmigt »), la tâche est retirée, une ligne au Verlauf ; le MA lit « erledigt ».

## Ce qui ne change pas
Aucune heure, aucun Ist, aucune correction n'est écrite automatiquement ; aucun calcul de paie ne lit `folge`.
La garde de forme du serveur et ses statuts ne bougent pas.

## Preuve
`src/__tests__/m3-l2-v2-1130/zeit-meldung-folge.test.js`, `…/zeit-meldung-folge-tor-pglite.test.js` (droits de prod).

## Retour arrière
Retirer la valeur. Les marques `folge` déjà posées restent (lecture seule pour le MA).
