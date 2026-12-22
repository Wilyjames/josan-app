# « Ersatz vorbereiten » sur h93b : l'heure d'un collègue, avant et après la correction (K11, 22.12.2026)

App montée, chefin, base inventée, clés CLES-PROD-1222-1130, Do 24.12., Beispielhausen Bf. « Avant » = de45199782f. « Après » = le même code plus 0eb7b468bd0 (cherry-pick local sans conflit, jamais poussé).
Dans chaque essai le collègue écrit le plan par la fonction de l'app, la fenêtre ouverte ne l'a pas encore reçu. L'heure est relue en base toutes les 0,25 s pendant 15 s.

| Geste | 1440 avant | 1440 après | 390 avant | 390 après |
|---|---|---|---|---|
| « Ausführen » | PERDU, 1 fois sur 1 (09:00 redevient 07:00 après 1,6 s) | gardé, 2 sur 2 | PERDU, 2 sur 2 (après 1,6 et 2,3 s) | gardé, 2 sur 2 |
| « Zurückziehen » | PERDU, 1 sur 2 (11:00 redevient 10:00 après 2,1 s) | gardé, 2 sur 2 | PERDU, 2 sur 2 (12:00 redevient 07:00 après 1,8 s) | gardé, 2 sur 2 |
| Sans collègue : Ersatz écrit, puis retiré | juste | juste | juste | juste |

- « Zurückziehen » 1440 avant, l'essai où l'heure est restée : cause pas vérifiée. Probable : la fenêtre s'était mise à jour seule entre-temps ; c'est arrivé aussi en « après » au passage 2 (1440 et 390), donc là « Zurückziehen » ne prouve rien. Preuve de « Zurückziehen » après : le passage 3, où la fenêtre était en retard (1440 : 11:00, 390 : 11:00, base 12:00).
- Autres Schichten de la semaine : inchangées, comparées après chaque geste avec collègue (« après » 1440 et 390, « avant » 390). Sans collègue, après le retrait, la Schicht ne diffère du début que par la marque de dernière modification (date et rôle) et deux champs vides.
- La fenêtre montre la bonne heure après chaque geste corrigé. Aucun refus affiché.
- Capture `plan-aus-avant-apres-390.png` : à gauche avant (07:00-15:00), à droite après (09:00-17:00), Kira Vorlage posée dans les deux.

Pas essayé : une annonce temps réel qui arrive pendant l'écriture ; une saisie en cours dans la fenêtre pendant le geste (couvert par un test, pas à l'écran) ; le bouton « Rückgängig » de la carte « Diese Änderung im Überblick » ; la suite complète ; le portage de COORD4 (branche pas encore poussée à 17:05Z).
