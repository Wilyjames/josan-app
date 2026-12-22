# Fiches prêtes à jouer (C2-PLAN-ABNAHME)

Écrites avant l'essai. Les colonnes « Obtenu » et « Verdict » se remplissent sur la version de contrôle h94, jamais avant. Clés : `controle/CLES-CONTROLE-H94.tsv`. Tout est inventé.

## A · Les 14 métiers (AU-2.9, AU-7.7, AU-8.8)

Direction et les 14 autres comptes du bureau. Référence « aujourd'hui » relevée pour tous (clés de la prod). Largeur : 1440 pour l'inventaire, 390 pour l'ouverture et les six questions.

Pour chaque métier, cinq contrôles :

| N° | Contrôle | Attendu | Refus si |
|---|---|---|---|
| M1 | Ouvrir la ville | la ville d'abord, aucun panneau ouvert, son bâtiment allumé | panneau qui couvre, erreur de page |
| M2 | Ouvrir tous les lieux et les six questions, puis comparer à aujourd'hui | aucun lieu, onglet ou bouton perdu ; un écart dû aux droits est écrit | lieu manquant, liste vide sans raison |
| M3 | Rester deux minutes en ouvrant des lieux | on reste dans la ville | l'app se recharge ou change d'écran |
| M4 | « Mein Platz » sur une base neuve | trois priorités au plus, puis « Mehr » ; ce qui n'est pas lu est dit | « erreicht » ou « Alles erledigt » sans mesure |
| M5 | Chercher ce que le rôle ne doit pas voir | « nicht für dein Profil » | montant, motif d'absence ou donnée de paie visible |

Ordre : Teamleiter, Material, Projektmanager (l'app s'y est rechargée ou arrêtée), puis Einsatzleitung, Administrator, Verwaltung, Lohn, LN, QM, Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft, Statistiker. À part : le Mitarbeiter, dans sa propre app.

## B · Lundi 05:40 à 05:52 (AU-10.1 à 10.6)

Banc : `scripts/c2-montag-1222/` de C2-LUECKEN-A (horloge réglable, plusieurs écrans ouverts, temps réel). Lundi 28.12.2026. Enno est attendu de 07:00 à 15:00, soit 7,5 Std. ; il conduit, il a un lit. Quatre écrans restent ouverts tout du long : Direction 1440, Einsatzleitung 1440, Enno 390, un remplaçant 390.

| N° | Heure et geste | Attendu | Refus si |
|---|---|---|---|
| L0 | 05:39, rien | aucune Schicht d'Enno en défaut ; noter les heures de chaque écran | l'état de départ est déjà rouge |
| L1 | 05:40, Enno se déclare absent sur son téléphone | **un** incident, **7,5 Std.** menacées une seule fois, trois dépendances (trajet, lit, justificatif) | 15 ou 22,5 Std., trois incidents, le motif privé visible hors de son cercle |
| L2 | 05:41, chercher un remplaçant | les trois personnes possibles ; les autres exclues avec **leur** raison : pas de permis, preuve non saisie, preuve expirée, malade, en congé, déjà prise | « kein Ersatz » pour une case inconnue ; une personne déjà prise proposée |
| L3 | 05:43, retenir une option et la transmettre | l'option, ses hypothèses, les accords attendus ; heures sûres = **0**, gain possible 7,5 à part | un poste vert parce qu'une tâche existe ; deux envois |
| L4 | 05:44, relire les quatre écrans | même fait, mêmes minutes, « wartet auf Antwort » | un écran ancien qui ne dit pas son retard |
| L5 | 05:52, le remplaçant accepte sur son téléphone ; trajet et lit vérifiés | vert seulement quand tout est réuni ; exécution et LN encore ouverts | vert à l'heure dite sans la réponse, ou malgré un trajet manquant |
| L6 | après la Schicht : heures, LN déposé, refusé, corrigé | prévu contre réel dans le **même** dossier ; l'essai d'origine reste lisible | dossier introuvable, essai écrasé |

Relire la base après L1, L3, L5 et L6 : demande, plan, trajet, lit, envois. Compter les envois : un par personne.

## C · Les douze contre-épreuves (AU-10.C1 à C12)

| N° | Geste injecté | Attendu | Refus si |
|---|---|---|---|
| C1 | 05:47, le premier remplaçant refuse | son option expire, repli proposé, refus gardé | l'option reste choisie |
| C2 | voiture prise par un autre poste entre la liste et le « Ja » | conflit nommé, nouvel accord | écrasement muet |
| C3 | panne au deuxième pas | état partiel ; reprise du reste une seule fois | deux affectations ou deux envois |
| C4 | lit occupé, la personne ne peut venir que la veille | option conditionnelle ou impossible | « möglich » sans la nuit réglée |
| C5 | trois absences, une voiture en panne, un cinquième chantier | gain net par chantier, postes confirmés protégés | un trou déplacé sans le dire |
| C6 | une radio pour deux postes en même temps | quantité insuffisante, transfert si possible | la même radio deux fois |
| C7 | preuve qui expire à 12:00 ; trajet qui passe minuit | contrôle sur toute la durée, bon jour de départ | contrôle au début seulement |
| C8 | LN refusé, bonne pièce jointe deux fois | une seule correction, même dossier | deux corrections |
| C9 | droit retiré avant l'accord | refus clair, base identique | écriture, ou détail sensible montré |
| C10 | source en panne, puis correction tardive | « unvollständig » avec l'heure, puis deux versions | valeur inventée ou zéro |
| C11 | titulaire absent, suppléant agit, titulaire revient | un seul changement de porteur dans chaque sens ; fini et ouvert séparés | tâches en double |
| C12 | R04 et R07 rejoués | les résultats attendus des cas d'origine | un écart sans explication |

## D · Le film complet (AU-11.7)

Un seul fil, sans aide : retrouver le problème en 30 secondes, simuler, faire valider par la bonne personne, vérifier plan, trajet, lit, téléphone et bureau, puis lire le lendemain ce qui a été gagné. À jouer en dernier, quand B est bon.
