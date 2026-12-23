# C2-UEBUNG : l'exercice complet sur un chantier d'essai (audit 11.6)

Fenêtre C2-JAHRESWECHSEL. Base `c2/jahreswechsel-1223` @ 3529a75a22f (h97 @ 0fad5020b90 et mes dates). Pas commencé.

## L'exercice en dix lignes
1. Monde inventé sur le banc (vraie app, base jetable, clés de la production H96) : chantier « Übungsheim Abzweig », client « Kunde Übung », jour J et lendemain, 08:00 à 16:00, deux personnes.
2. 05:00 : l'Anfrage urgente du client arrive. 05:15 : elle devient Projekt.
3. 05:30 : la Schicht est planifiée pour J et J+1, et envoyée à l'équipe. 05:50 : les deux disent oui.
4. 06:10 : une personne annule pour J. 06:20 : l'Einsatzleitung met un Ersatz. 06:30 : il dit oui, la Fahrt est prête.
5. 08:00 : Check-in des deux. 12:00 : milieu de journée, rien à faire ne doit s'afficher à tort.
6. 16:00 : fin. 16:15 : Tagesbericht envoyé. 16:40 : LN signé et déposé. 17:00 : LN accepté.
7. 18:00 : la Rechnung est prête à écrire. 20:00 : rien ne doit rester ouvert pour J.
8. J+1, 05:00 et 08:00 : la personne qui avait annulé pour J est toujours prévue ; rien de J ne revient comme urgent.
9. À chaque heure, deux lectures de la même base : l'app (Chefin, Einsatzleitung, et le téléphone de la personne) et le Planspiel (ville, maison, cas, qui est dran, délai). Même chose dite : oui ou non.
10. Un écart = un défaut : je le corrige, ou je le donne à la fenêtre qui a la partie. Chaque ligne du tableau dit si le geste est cliqué dans l'app ou posé dans la base.
