# P3-PROJEKT-AUTO · tout son passé · 24.12.2026

Première trace 23.12. 09:25, dernière 23.12. 10:55. 9 travaux de code : 9 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 0 réunions de versions, 5 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:25 · `790810e691e` · en ligne · P3-PROJEKT-AUTO : l'automatisation des projets marche sans danger (clé wirkung_projekte toujours éteinte)
  > - deux déclencheurs : Mehrleistung gemeldet → Nachtrag à 0 € ; Nachtrag prêt → in Prüfung (après un Ja)
  > - plus d'ordre vide, ni de second Nachtrag ou de seconde Dokumentation par une suite
  > - le plafond réglé est lu à l'enregistrement (l'indice du tableau passait à la place de la clé)
  > - un seul poste exécute (20261223420000), seulement avec le droit « nachtrag »
  > - Rückgängig complet : la Mehrleistung redevient « gemeldet »
  > - niveaux du serveur (20261223421000), 124200 figée sur son gel
- 23.12. 09:32 · `de44065f6e9` · en ligne · P3-PROJEKT-AUTO : essai dans le monde entier des migrations, niveaux du serveur corrigés
  > - 20261223421000 pose le niveau même sans ligne existante, et passe sans AUTO-MAX
  > - une proposition de Freigabe reste possible quand la fin nomme l'élément
  > - bancs PGlite inscrits, inverse de 120400 : 420000 défaite d'abord
- 23.12. 09:34 · `70ffe8f138b` · en ligne · P3-PROJEKT-AUTO : liste des bancs PGlite régénérée après fusion de h96d
- 23.12. 09:56 · `62dbdf30ad8` · en ligne · P3-PROJEKT-AUTO lot 2 : un LV-Alarm prépare un Nachtrag chiffré, toujours après un Ja (clé wirkung_projekte toujours éteinte)
- 23.12. 10:02 · `dcc320753b2` · en ligne · P3-PROJEKT-AUTO lot 3 : un Nachtrag qui dort est proposé à la lecture, rien n'est écrit (clé wirkung_projekte toujours éteinte)
- 23.12. 10:09 · `518f59c49bb` · en ligne · P3-PROJEKT-AUTO : une seule réservation, celle de Z5-SERVER (20261223205000 à l'octet, diff appliqué) ; 20261223420000 retirée ; trois gestes rejouables
- 23.12. 10:12 · `e0d1624de2f` · en ligne · P3-PROJEKT-AUTO : build réparé (lecture du LV-Alarm par sGetStand : une source tombée arrête, jamais une liste vide) ; fiche de fix:vernetzung_einmal_1223
- 23.12. 10:25 · `1ed7a646fb1` · en ligne · P3-PROJEKT-AUTO lot 4 : trois lignes (Aushang non confirmé, Nachweis manquant, Behinderung), aucun message, aucune écriture
- 23.12. 10:54 · `c4a45c68277` · en ligne · P3-PROJEKT-AUTO : la carte des ordres des projets dans « Mein Zwilling » (Ja, Nein, Einspruch), lisible au téléphone ; nombre vrai ; register.js cite la bonne ligne

## 2. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 10:54 | c4/app-projekt-auto-1223 | c4a45c68277 | en ligne |

## 3. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 09:35 · P3-PROJEKT-AUTO : PRÊT lot 1, fiche et tableau
- 23.12. 09:35 · P3-PROJEKT-AUTO : total des tests corrigé dans la fiche
- 23.12. 10:00 · P3-PROJEKT-AUTO : lot 2 PRÊT, requête de comptage, réservation unique (celle de Z5)
- 23.12. 10:12 · P3-PROJEKT-AUTO : lots 1 à 3 PRÊT sur la tête réparée, réservation de Z5 seule
- 23.12. 10:55 · P3-PROJEKT-AUTO : FINI, lots 1 à 4, vrais clics 8 sur 8, images

## 4. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/P3-PROJEKT-AUTO.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/P3-PROJEKT-AUTO.md` (11 Ko)
- `docs/plan-1217/planspiel-direkt-1223/captures/P3-PROJEKT-AUTO/` : 2 autres fichiers

