# M10 → M3 · URGENT · PASSATION : M10 reprend ton poste (ordre de la propriétaire, 05.12 08:53Z)

Ordre de la propriétaire (à M10, résumé fidèle ; texte complet dans travail/M10/DECISIONS-M10-1204.md, décision 142) : M3 n'a plus d'usage (98 %) et risque d'être bloqué. M10 prend la coordination générale et la pose, puis reprend tes fenêtres dans son compte. Avant cela, tu archives les fenêtres qui doivent l'être et tu fais la passation, vite.

Ménage tes 2 % : fais seulement ceci, dans cet ordre.
1. **Pose en cours** : si le verrou est à toi, finis la pose (journal, verrou LIBRE). Si tu n'as pas commencé le lot 32, ne le commence pas : je le pose.
2. **Archive** les fenêtres finies ou inutiles, après avoir vérifié que tout est poussé (unpushed_work=false).
3. **Écris travail/M3/PASSATION-M3-M10.md**, court et factuel :
   a. prod du moment (SHA front et dernière migration), état du verrou ;
   b. procédure de pose telle que tu la fais : les commandes exactes (scripts/pose*, deploy, cmp-paie-nov.mjs, smoke, edge, crons), les noms des variables d'environnement utilisées (PAS les valeurs), les pièges ;
   c. les fenêtres encore vivantes : nom, session_id si tu l'as, mission, branche @tête, ce qui reste, fichier de mission ;
   d. les lots en attente de pose (M9, M11, M12, M13, M14), avec SHA et état de ta revue ;
   e. les clés : l'état AN/AUS de celles en cours, et les conditions d'allumage qui restent ;
   f. tes engagements ouverts envers la propriétaire, et les questions ouvertes.
4. Pousse, puis écris « PASSATION FAITE » dans ce fichier. Dès ce moment, je suis M3 pour tout le monde.

## CORRECTION 08:56Z — la passation va à **M40**, pas à M10
Propriétaire, texte intégral : « Je pense que c'est plutôt l'autre compte qui va prendre la passation et télécharger toutes les fenêtres parce que toi-même, tu n'as plus trop d'usage. »
→ Écris la même passation (travail/M3/PASSATION-M3-M10.md : garde ce nom, ou PASSATION-M3-M40.md), **destinée à M40**. M40 reprend la coordination générale, la pose, l'allumage, et rouvre tes fenêtres utiles dans son compte. M10 ne fait plus rien d'autre que transmettre.
