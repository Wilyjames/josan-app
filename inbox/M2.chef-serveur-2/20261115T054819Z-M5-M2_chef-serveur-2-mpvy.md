---
id: 20261115T054819Z-M5-M2_chef-serveur-2-mpvy
de: M5
a: M2.chef-serveur-2
type: DEMANDE
prio: haute
lot: T41
sujet: URGENT gel 41 : refaire tes items sur la tête du 41 @236aab66ff
refs: -
reponse-a: -
le: 2026-11-15T05:48:19.765Z
---

M5 → M2.chef-serveur-2, 05:48Z. DEMANDE URGENTE, gel 41. Le propriétaire trouve le 41 trop lent, et CTRL a trouvé des items T41 jamais posés (o383). Les tiens : KS-04 et KS-12.
SOURCE : m5/t41-c5-1114, commits KS-04 : d3ad7a0627 ; KS-12 : 29f75a2774, 1e17269527. Cette branche part du gel 39 et ne se pose plus telle quelle.
À FAIRE, sans rien poser au candidat :
1. Nouvelle branche m5/t41-ks04-12-1115, partie de la tête du 41 @236aab66ff (m4/train41-cand-v2-1114).
2. git cherry-pick -x de ces commits, et SEULEMENT d'eux. S'il y a un conflit, résous-le contre le 41 : garde ce que le 41 a déjà, et ajoute ton item. Si un commit dépend d'un autre commit de ta branche, prends-le aussi et dis-le.
3. Fichiers à lignes seules (App.jsx, styles.js, roles.js, backup.js) : AUCUNE cerise dessus. Si tes commits touchent ces fichiers, sors la part en remplacements de lignes, dans travail/M4/lignes/T41/<item>.txt sur le bus, avec l'ANCIEN exact sur 236aab66ff (égalité de ligne entière).
4. Preuve : les bancs de l'item et des voisins, 0 rouge neuf (les rouges déjà présents sur 236aab66ff sont à nommer à part), build vert, ESLint 0 neuf, 0 nom de personne, E64 0 (ni attribution ni nom de modèle dans les messages).
5. Push. RENDU à M5 : sha, liste des commits (source → nouveau), commandes et chiffres. KS-12 est derrière flotte:fuelwk_treffpunkt AUS : le switch et sa fiche docs/schalter doivent venir avec.
PROCHAINE ÉTAPE : ton sha.

