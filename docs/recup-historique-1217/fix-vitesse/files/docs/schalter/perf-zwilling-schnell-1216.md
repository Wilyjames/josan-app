# `perf:zwilling_schnell_1216` — « Mein digitaler Zwilling » plus léger (clé client)

FIX-VITESSE, 16.12.2026 (audit 3 D2, point 7 de la mission). Clé client lue par `schalterAn` (`read_from["perf:zwilling_schnell_1216"]`).
Seul « an » allume ; toute autre valeur ou une erreur = AUS. Aucune migration, aucune donnée, aucune formule touchée.

## Le défaut (performance seulement)
Au téléphone (390, CPU ×4), l'écran du jumeau prend ≈ 2,5 s ; la 2e ouverture ne profite presque pas du cache :
- `verlusteJeGlied` (pertes du maillon ouvert) tournait à chaque rendu, donc à chaque frappe dans « Neues Soll » ;
- « Was wäre wenn? » rejouait `simulieren` sur une copie profonde de la semaine à chaque rendu ;
- la bande effaçait (`null`) puis redéposait son stand à chaque changement : deux réveils de tous les lecteurs, dont
  l'aperçu d'impact de chaque case du Wochenplan ;
- `useLeitstandDaten` (8 appelants) relançait ≈ 12 lectures à chaque montage d'un onglet.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| le code d'hier ; rendu identique au caractère près (banc ③) | mêmes chiffres, mêmes textes ; pertes et simulation mémoïsées ; un dépôt de la bande sans effacement, un dépôt identique sans réveil ; lectures du Leitstand gardées 90 s par jour et profil, `neu()` (après un geste) relit et remplace |

Allumer : `read_from["perf:zwilling_schnell_1216"] = "an"`. Retour : la remettre à « aus » (ou l'ôter) ; effet au
prochain chargement de la carte, rien à nettoyer (la garde vit en mémoire de l'onglet).

## Bancs
- `src/__tests__/fix-vitesse-1216/zwilling-schnell.test.jsx` : zeitGarde (90 s, frisch, échec non gardé), dépôt identique sans réveil, AN = AUS au caractère près (Leitstand simple et premium, maillon ouvert ; Was wäre wenn plan et Ablauf ; bande). UTC et Europe/Berlin.
- Mesure navigateur : rapport `docs/fix-1216/rapports/FIX-VITESSE.md`.
