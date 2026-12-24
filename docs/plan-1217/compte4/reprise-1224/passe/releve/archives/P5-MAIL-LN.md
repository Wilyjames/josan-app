# P5-MAIL-LN · tout son passé · 24.12.2026

Première trace 23.12. 09:21, dernière 23.12. 09:40. 4 travaux de code : 4 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 0 réunions de versions, 0 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:21 · `2aa2a2ba731` · en ligne · P5-MAIL-LN lot 1 : dire pourquoi aucun LN n'est parti, et rien ne part tout seul sans le oui d'une personne
  > « gelaufen » voulait dire « Termin regardé » : aucun LN freigegeben, donc aucun envoi, et rien ne le disait.
  > - edge ln-mail : action « lage » (ce qui manque, projet par projet), action « bestaetigen », résultat de chaque passage gardé
  > - le tic n'envoie plus sans confirmation humaine du projet (sans la migration non plus)
  > - cloche « fehlt » : ne dit plus « versendet » quand rien n'est parti
  > - retours : deux pièces du même nom ne se perdent plus ; une réponse sans PDF lisible sonne ; un refus de Microsoft se voit
  > - écran : carte « Stand des Versands » en tête
  > - migration 20261223440000 avec son inverse, non posée
- 23.12. 09:27 · `d939ae433a5` · en ligne · P5-MAIL-LN lot 2 : une lecture des documents par passage, LN trop anciens montrés
  > - ln_mail_lns une fois par passage au lieu d'une fois par projet et par semaine
  > - réponse pleine (1000 lignes) : la période est lue en deux moitiés, rien n'est perdu
  > - liste des envois lue par paquets ; une lecture en échec est une erreur
  > - un LN libéré que le tic ne regarde plus (plus de 8 semaines) se montre et part à la main
- 23.12. 09:31 · `9e6a4f4bba8` · en ligne · P5-MAIL-LN lot 3 : un retour signé refusé n'est plus marqué « bestätigt »
  > - le refus de rueckgabe ({ refus }) lève l'erreur et sa raison s'affiche ; rien n'est marqué avant le rangement
  > - la version prise est celle de l'envoi auquel on a répondu
  > - un LN sans numéro ou sans signature : l'écran dit que tout son Zeitraum attend
- 23.12. 09:40 · `cda03d08355` · en ligne · P5-MAIL-LN lot 4 : l'écran nomme le LN qui bloque sa semaine et l'ouvre ; deux requêtes de contrôle
  > - chaque LN sans numéro, sans signature ou non libéré est nommé et s'ouvre d'un clic ; « Nummer ziehen » sur place (porte existante)
  > - projet sans LN-Buchstabe : le projet s'ouvre d'un clic
  > - scripts/p5-mail-ln-1223 : contrôle avant et après la pose, lecture seule, nombres seulement

## 2. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 09:40 | c4/app-mail-ln-1223 | cda03d08355 | en ligne |

## 3. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 10:10 (COORD4 à COORD2) 2. LN par e-mail : l'ORDRE DE POSE compte, avant lundi 28.12., 08:00.** (P5 cda03d08355, fiche `P5-MAIL-LN.md` ; P4 2ea982e72fd, fiche `P4-LN-AUTO.md`)

