# Tagesbericht · concept v6 (version de travail pour M8 et M3)

Ordre direct du propriétaire (SUIVI 1065n). GO du propriétaire : « ok programme c est top » (24.11, ~21:00Z), répartition confirmée à M8 (QCM), 10 agents sur ordre « M8.Ctr lance les 10 agents », confirmé à M8.ctrl (QCM « 10 agents tout de suite »).
**Ce texte ne contient aucun nom de personne et aucune donnée du classeur.** Les personnes sont désignées par leur fonction.

## 1. Vision
Le classeur Excel des rapports du jour du bureau passe dans le cockpit. Chaque compte bureau écrit **un** rapport, depuis son **profil principal**, **par tâche fixe** (les tâches du classeur), avec trois champs par tâche : *Erledigt*, *Geplant*, *Zielbezug & Hindernisse*. La Geschäftsführung et l'Administrator lisent tout, ont le tableau d'équipe (la feuille « Cockpit » du classeur transposée), un calendrier d'équipe et le référentiel. Plus tard : dialogue avec la GF par Team Dispo, réserve de travail de la KW proposée à partir des points ouverts du cockpit, fonctions vivantes (remplaçants, passation), objectifs, brouillon automatique.

## 2. Garde-fous
- **Aucun lien avec la paie** : aucune lecture ni écriture de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel, Zeiterfassung dans la Stufe A. Les heures du rapport n'entrent dans aucun calcul. Deux liens prévus plus tard, en **lecture seule**, nommés ici et soumis au **OUI M3 écrit** le moment venu : (a) les absences validées pour préremplir Urlaub/Krank (étape B ou C) ; (b) le nombre d'actions du profil Lohn pour le brouillon (étape F) — jamais un montant ni une heure de paie.
- Personne ne lit le rapport d'un collègue. Un remplaçant ne voit jamais le statut privé du titulaire (seulement « la fonction est à couvrir ce jour-là »).
- DSGVO : finalité, durée de conservation à décider (proposé : 3 ans), information à la première ouverture. Betriebsrat associé s'il existe.
- Chaque étape derrière sa clé, absente = AUS, retour par "aus" (UPDATE ||, jamais de retrait).

## 3. Stufe A (lots 1 à 4) — ce qui est programmé maintenant
| Lot | Contenu | Pose (M8) |
|---|---|---|
| 1 | migration 20261124210000_tagesbericht_basis (+ inverse) : 8 tables (fonctions, tâches datées, affectations haupt/vertretung datées, réglages par personne, réglage bureau, jours, entrées, correspondance signal→tâche vide), RPC lire / écrire son jour / équipe / référentiel ; logique pure ; données ; clé `tagesbericht:modul` | migration staging → sonde → prod ; clé plus tard |
| 2 | « Mein Tagesbericht » : vues Jahr, Monat, KW, Tag ; saisie par tâche ; enregistrement auto ; 2 appareils (version, 40001) | deploy |
| 3 | GF : Team-Cockpit (tuiles, cartes personnes, matrices jours/heures, status-spiegel, légende), Team-Kalender, lecteur, référentiel (fonctions, tâches, affectations, passation datée, heures standard, couleurs) | deploy |
| 4 | migration 20261124220000_tagesbericht_import (+ inverse) : reprise de l'historique du classeur par RPC tracée (leitung), un jour existant n'est jamais écrasé, quelle = 'classeur' ; script local classeur → ops ; compte bureau neuf | migration ; référentiel puis import par la RPC, au staging d'abord ; compte bureau neuf |

## 4. Serveur (lot 1)
- Tables : RLS activée, aucune policy, tout revoké pour anon/authenticated, `tabellen_klassen` posées, jamais de DELETE (`archiviert_am`), `korrekturen` garde l'ancienne valeur.
- RPC SECURITY DEFINER, refus 42501 sans la clé :
  `tagesbericht_lesen(profil, von, bis)` soi, ou un autre avec `sonder.vollzugriff` ; `tagesbericht_tag_schreiben(datum, tag, version)` soi seulement, tâches de SES fonctions en vigueur ce jour (haupt, ou vertretung) ; `tagesbericht_team(von, bis)`, `tagesbericht_stamm_lesen()`, `tagesbericht_stamm_schreiben(ops)` (tout ou rien) : `sonder.vollzugriff`.
- **Droits : aucun droit neuf, aucun retiré.** Lecture de tout et référentiel = droit EXISTANT `sonder.vollzugriff` (prod : administrator, geschaeftsfuehrung). Rapport propre = tout compte bureau actif (`profiles.role = 'disposition'`). Un compte Mitarbeiter n'entre jamais.
- 40001 sur version dépassée ; un jour écrit > 7 jours après sa date est marqué `nachgetragen` ; date future refusée.

## 5. Client
- Module `src/modules/tagesbericht/` ; contrat commun `docs/tagesbericht/VERTRAG-STUFE-A.md` (dans le dépôt, sans nom ni donnée).
- Câblage par `schalter.js` sur le modèle de projektierung : clé AUS = menus et vues d'hier, mêmes objets. Vue « Mein Tagesbericht » au profil principal seulement ; vue « Tagesberichte Team » pour `sonder.vollzugriff`.
- App.jsx, styles.js, roles.js : un seul agent (A10), remplacement de lignes seulement, dans les bornes ; s'il lui faut un jeton du coordinateur, il livre le patch écrit au lieu d'éditer.
- Règles de calcul : jour saisi = texte dans un des trois champs, ou Urlaub/Krank/Frei ; Soll = lundi–vendredi sans fériés Rheinland-Pfalz, jusqu'à aujourd'hui, depuis la première affectation ; week-end à part ; heure manquante signalée et hors moyenne ; heure standard par personne.

## 6. Découpage des 10 agents (un agent = ses fichiers, base 6c621b0b56)
A1 serveur lot 1 + banc PGlite + inverse · A2 logique pure · A3 repository, hooks, schalter, démo · A4 saisie du jour · A5 vues Jahr/Monat/KW · A6 Team-Cockpit · A7 Team-Kalender + lecteur + espace GF · A8 référentiel GF · A9 styles premium (`src/styles/tagesbericht.js`, une ligne de qualitaet.js) · A10 câblage, fiche de clé, migration d'import + script local.
Commits M8.ctrl|M8.ctrl sans trailer ; aucune pose par les agents ; M8.ctrl rassemble, rejoue tous les bancs, puis un RENDU par lot à M8 et M3.

## 7. Après la Stufe A (rappel, non programmé)
B Team Dispo (Rückmeldung GF en fil, « braucht GF », passer une tâche à un collègue, Zielgespräch en Termin) · C réserve de la KW (points ouverts des modules → tâches proposées, un propriétaire par signal, moins de cloches) · D fonctions vivantes (remplaçants, Übergabe, échéances) · E objectifs et jauges · F brouillon / saisie éclair / Josan · G chaînes, apprentissage, commandement. Chaque étape : sa clé, son lot, sa relecture.

## 8. Décisions après la pré-lecture M3 (buw1, 21:12Z)
- **Qui est « leitung »** : `sonder.vollzugriff` est testé EN PREMIER (profil existant et actif), quel que soit `profiles.role`. Ensuite, compte `disposition` actif = « buero ». Sinon refus. En prod (lecture 21:13Z), tous les comptes qui ont `sonder.vollzugriff` sont `disposition` : aucun effet réel, l'ordre est simplement plus robuste. Un compte Mitarbeiter n'a jamais `sonder.vollzugriff`, puisque rollen_von rend ['mitarbeiter'].
- **Donnée personnelle visible** : `tagesbericht_team` et `tagesbericht_stamm_lesen` rendent l'**e-mail du compte**, à la leitung seulement, pour nommer la personne quand la liste des comptes n'a pas de nom. Les textes d'un rapport ne sont lisibles que par la personne et par la leitung.
- Le banc du lot 1 porte un cas nommé par refus et l'aller/retour/re-aller ; ses codes de sortie seront donnés au RENDU.
