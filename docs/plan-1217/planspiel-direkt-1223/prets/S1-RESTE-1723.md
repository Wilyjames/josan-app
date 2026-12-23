# S1 : restes d'ABNAHME-2 et de MA-2

Branche `c4/smart-josan-fragen-1223` @ 7ac964e78de : contient `c4/app-gesamt-1223` @ 2a344601f4a et les réponses de S2 (`c4/smart-josan-handeln-1223` @ 2a6d205c14a). Aucune clé, aucune migration, App.jsx pas touché.

| Point | Résultat |
|---|---|
| Lohn, « Welche Abweichungen sind offen? » | corrigé : même file que la Lage. Détail dans S1-ABNAHME2-ZWEI-PUNKTE.md |
| « Was blockiert uns? » | compris : même réponse que « Was brennt heute? ». Aussi « Was hält uns auf? », « Woran hängt es? ». Seulement clé `josan:zwilling_eins_1223` allumée |
| « Welche Aufgaben sind überfällig? » refusé | chacun lit les siennes ; Josan dit que celles des autres ne sont pas montrées. Qui a « Alle Aufgaben » : comme hier |
| Absent compté « frei » (Piet Entwurf) | déjà couvert par 95f1d4b3a0a, absent de la tête jouée par MA-2 (eec79b33092). Rejoué chez Statistiker, Unterkunft, Material : 11 frei, Piet absent |
| Titre « Was jetzt bei dir liegt » alors que rien n'est à lui | chez Josan : « Was im Betrieb offen ist ». Dans la Lage : passé à S5, avec le bouton « Zur Lage » |
| Geschäftsführung : « abwesend » sans motif | c'est la règle I150e pour « Wer ist heute abwesend? ». Pas touché |

## Heures en danger : d'où viennent les trois nombres
Lu dans la ville montée (KLAR.gefahr), 23.12., 17:46, monde inventé :
- **180** : la tuile de la ville. Elle compte aussi Beispielhausen, lundi 28.12. (22,5). `S1-klar-woche.patch` l'enlève.
- **157,5** : Josan, et la tuile avec le patch. Le Wochenplan rouge et les cas, jusqu'à dimanche.
- **112,5** : la maison Wochenplan. Elle ne compte que les Schichten que le moteur trouve ouvertes. Il manque Musterstadt, deux Schichten de 22,5 (Prüfungsschein manquant) : seul le cas les connaît. 157,5 − 45 = 112,5.

Le patch ne règle donc que 180 contre 157,5. Pour 112,5, il faut que la phrase de la maison Wochenplan compte comme la tuile, ou dise « ohne Fälle » : c'est à COORD2.

À savoir : le cas Prüfungsschein vient des faits partagés. Tant qu'aucun poste ne l'a publié, la ville et Josan comptent 112,5 tous les deux.

## Tests
Assistant, Josan de la ville, profils, faits partagés, gestes : 2605 verts en UTC et à Berlin. `integration-josan-reiter-1213-browser` ne démarre pas ici. Les deux questions nouvelles vues dans l'app montée à 360 : Statistiker et Geschäftsführung.

## À trancher
Material remplace Fuhrpark aujourd'hui : sa Lage montre deux TÜV, Josan refuse la question du TÜV. Répondre élargirait ce que Josan montre à un remplaçant. Pas touché.
