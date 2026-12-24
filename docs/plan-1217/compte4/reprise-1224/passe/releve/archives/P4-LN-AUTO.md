# P4-LN-AUTO · tout son passé · 24.12.2026

Première trace 23.12. 09:12, dernière 23.12. 10:54. 13 travaux de code : 13 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 1 réunions de versions, 9 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:12 · `22af77487d9` · en ligne · LN Büro : signer puis libérer redevient possible quand une Pflichtangabe est ouverte ou qu'aucune Sakra n'est au plan
  > La signature du bureau attendait la Freigabe et la Freigabe attendait la signature : le LN restait bloqué, rien ne partait par e-mail.
- 23.12. 09:23 · `a792bec377f` · en ligne · LN-Postfach : un LN Büro signé mais non libéré n'est plus dit « versendet », la Lage nomme la Freigabe qui manque
- 23.12. 09:23 · `82961bd24b3` · en ligne · Projets : la facture confirmée au Kasten se reprend d'un clic au Los (clé projekte:abruf_rechnung_vorschlag_1223, éteinte)
- 23.12. 09:37 · `f117b5e1a9c` · en ligne · LN-Postfach : le bouton de libération d'un LN Büro dit avant le clic qu'il attend le bureau, la prochaine étape est nommée, les signatures aussi
- 23.12. 09:43 · `2ea982e72fd` · en ligne · Projets : la facture proposée apparaît aussi dans la table Erfassung du Los, là où un projet ordinaire la cherche (même clé, éteinte)
- 23.12. 10:05 · `6844ea80bfc` · en ligne · Banc des écrans vides : AbrufRechnungVorschlag déclaré (clé éteinte, il ne peint rien)
- 23.12. 10:05 · `b797267b28a` · en ligne · LN Büro : Sakra n'y manque plus, un vrai trou se confirme avec motif avant de signer, et la libération dit ce qui part, à qui et quand
- 23.12. 10:09 · `c06c0284e0c` · en ligne · Zwilling : avant le Ja, les mêmes faits que l'écran ; jamais un LN libéré avec un trou non confirmé
- 23.12. 10:09 · `7b77f9dd8eb` · en ligne · Compteur « Postfach » du serveur : Sakra ne compte plus pour un LN Büro (migration avec retour, non posée)
- 23.12. 10:13 · `239f843d719` · en ligne · Assemblage P4 + P5 joué : libérer, rien ne part, Ja dans « LN-Versand », départ au Termin (faux Microsoft)
- 23.12. 10:14 · `f04718568b7` · en ligne · Zwilling (V2) : « Abbrechen » avant le Ja n'est pas montré comme une erreur
- 23.12. 10:33 · `efc083ad591` · en ligne · LN-Versand : un oui tombe dès que destinataires, expéditeur ou Termin changent (en base) ; « Ja für diese Woche » ou « Ja, auch künftig »
- 23.12. 10:53 · `7ece663f0a6` · en ligne · LN document accepté au Postfach : la cloche « abrechenbar » sonne comme pour un dépôt papier (clé ln:abrechenbar_glocke_1130, déjà allumée)

## 2. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 10:53 | c4/app-ln-auto-1223 | 7ece663f0a6 | en ligne |

## 3. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 09:13 · P4-LN-AUTO : lot 1 prêt, pourquoi aucun LN Büro n'arrivait à la Freigabe
- 23.12. 09:30 · P4-LN-AUTO : lots 2 et 3 prêts, ordre de pose avec P5, inventaire
- 23.12. 09:46 · P4-LN-AUTO : lots 2 à 4 vus dans l'app montée, captures, inventaire
- 23.12. 09:47 · P4-LN-AUTO : nombre de gardes jouées corrigé
- 23.12. 09:47 · P4-LN-AUTO : 28 gardes jouées
- 23.12. 10:05 · P4-LN-AUTO : lot 5 prêt (points de COORD4), images, inventaire
- 23.12. 10:24 · P4-LN-AUTO : lot 6 prêt (Ja du Zwilling, compteur, assemblage avec P5)
- 23.12. 10:33 · P4-LN-AUTO : lot 7 prêt (le oui du LN-Versand tombe quand un réglage change)
- 23.12. 10:54 · P4-LN-AUTO : pose complète en une liste, lot 8 prêt

## 4. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 10:10 (COORD4 à COORD2) 2. LN par e-mail : l'ORDRE DE POSE compte, avant lundi 28.12., 08:00.** (P5 cda03d08355, fiche `P5-MAIL-LN.md` ; P4 2ea982e72fd, fiche `P4-LN-AUTO.md`)

### Restes des fenêtres fermées
- `P1-montants-lecture.sql` · `SRV3-GRUND-lecture.sql` (G1 à G6, avec la photo de 01:17 UTC) · la requête de `SRV1-FEHLER.md`, ligne 41 · celle de `P4-LN-AUTO.md`, ligne 35 · qui porte `sonder.vollzugriff`.

## 5. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/P4-LN-AUTO.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/P4-LN-AUTO.md` (18 Ko)
- `docs/plan-1217/compte4/captures/p4-ln-auto/` : 22 autres fichiers

