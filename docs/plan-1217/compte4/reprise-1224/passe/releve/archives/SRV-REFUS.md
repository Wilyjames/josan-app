# SRV-REFUS · tout son passé · 24.12.2026

Première trace 23.12. 09:21, dernière 23.12. 09:30. 2 travaux de code : 2 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 0 réunions de versions, 0 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:21 · `15930535216` · en ligne · fix(refus): l'app ne demande plus ce que le serveur lui refuse (Unfälle, Verbandbuch, Vertretungsplan, chat)
  > Production, 24 h : arbeitsunfaelle_eigene 64x, verbandbuch_lesen 41x, tagesbericht_vertretungsplan 7x, ma_chat_*.
  > Un fil de chat refusé n'éteint plus Umfragen, Termine et Status des autres fils ; la mémoire d'un refus porte le
  > compte ; la suppléance du jour est regardée avant de dire non. Droits du serveur inchangés.
- 23.12. 09:30 · `33c692e502e` · en ligne · fix(tagesbericht): la saisie d'aujourd'hui part entière quand on passe à un jour futur ; plus de 400 évitable
  > - Changer de jour pendant la frappe vers un jour futur envoyait aujourd'hui sans heures ni textes (jour jugé : le neuf).
  > - « Speichern » avec Von sans Bis, ou un jour futur jamais enregistré sans statut : rien ne part, l'écran le dit.
  > - 20261223600000 (jamais posée ici, avec son retour) : une absence posée d'avance sur son propre jour se retire.

