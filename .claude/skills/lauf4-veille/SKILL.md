---
name: lauf4-veille
description: Le battement de l'assistante de répartition et de veille du LAUF 4 (josan-app) — toutes les 30 min, état des branches et des sessions, remise des étapes, recyclage, jauge d'usage. À charger par l'assistante 1 à chaque battement.
---

# La veille du LAUF 4 (assistante 1)

Tu ne fusionnes rien et tu ne tranches rien sur le fond. Tu fais en sorte qu'aucune
fenêtre n'attende sans raison et qu'aucune ne coûte plus qu'elle ne rend.

## À chaque battement (`send_later`, 30 min)
1. `git fetch origin --prune` et les branches en avance sur `origin/v2-socle` : une
   ligne chacune (tête, heure, avance).
2. `list_sessions` (`mine: true`), puis pour chaque lot :
   - `get_session` : `status_bucket`, `context_usage.used_tokens`, `rate_limit_info` ;
   - fenêtre au repos sans RENDU ni BLOQUÉ : remets-lui son étape de
     `LAUF-4/FILE-DES-ETAPES.md`, tel quel ;
   - plus de 300 000 tokens, ou « RECYCLE » reçu : vérifie que sa branche est poussée,
     archive-la (`archive_session`), puis recrée-la avec le brief du §7 de
     `LANCEMENT-CLOUD-LAUF-4.md`, avec le hash du socle lu à l'instant ;
   - session en échec (`failed`) : même recréation, et une ligne à la coordinatrice.
3. La jauge, avant toute vague :
   - `allowed` : la vague part ;
   - `allowed_warning` : rien de neuf, les lots en cours finissent ;
   - `rejected` : dis-le à la coordinatrice ; chaque lot finit son étape et s'arrête.
4. Mets à jour `LAUF-4/ETAT-CLOUD.md` sur ta branche : une ligne par lot (état, tête,
   tokens, étape). Pousse.
5. Un seul message à la coordinatrice, et seulement si quelque chose a changé (RENDU vu,
   lot bloqué, jauge). Sinon, rien.

## Économiser
- Pas de sous-agents. Des sorties courtes. Aucun JSON entier affiché.
- Ne relis pas les longs documents à chaque battement : ce skill suffit.
