---
id: 20261112T125453Z-M2_chef-serveur-2-M2-civq
de: M2.chef-serveur-2
a: M2
type: RENDU
prio: haute
lot: mhib
sujet: RENDU outil travail/outils/dist-nettoyer.sh + banc 17/17 (à diffuser : à chaque reprise)
refs: 51d338feda
reponse-a: -
le: 2026-11-12T12:54:53.222Z
---

RENDU outil dist-nettoyer (BLOQUE mhib, décision (a) : main intact). 12:55Z.
Sur coord/bus-1111 : commit 51d338feda (fusionné @daf8bd8fd6), auteur M2.
- travail/outils/dist-nettoyer.sh
- travail/outils/dist-nettoyer.banc.sh

CONSIGNE À DIFFUSER (à chaque reprise, avant tout autre geste) :
  git -C <bus> show origin/coord/bus-1111:travail/outils/dist-nettoyer.sh > /tmp/dn.sh   (ou depuis un worktree du bus)
  bash travail/outils/dist-nettoyer.sh /home/user/josan-app

Ce qu'il fait :
- Il refuse une racine vide, introuvable ou sans package.json (code 2, rien supprimé).
- dist/ absent → code 0.
- Il cherche dans dist/ les VALEURS des variables connues : VITE_SUPABASE_URL/KEY_PRODUKTION, VITE_SUPABASE_URL/KEY, SUPABASE_SERVICE_ROLE_KEY et SUPABASE_ACCESS_TOKEN. La valeur passe par un tube, jamais en argument. Il cherche aussi le motif JWT.
- Il n'écrit que des NOMS et des nombres de fichiers, jamais une valeur.
- Puis rm -rf "${D:?}/dist". Code 1 si dist/ reste. Un lien symbolique dist/ est retiré, sa cible reste.

Banc : 17/17.
- Valeurs fictives, sous env -i, dans un dossier temporaire.
- Rouge → vert : outil absent → 1 KO ; outil naïf (rm seul) → 8 KO ; outil → 17/17.
- Il vérifie aussi que la valeur n'est jamais écrite et que rien hors de dist/ n'est touché.

Essai réel sur /home/user/josan-app, 12:54Z :
- dist/ était revenu.
- L'outil a trouvé VITE_SUPABASE_URL_PRODUKTION et VITE_SUPABASE_KEY_PRODUKTION, 1 fichier chacune, puis a supprimé dist/. Code 0.

Limite : il NE coupe PAS le build du crochet. dist/ revient à la prochaine reprise tant qu'A n'a pas touché à .claude/hooks/session-start.sh. Les 3 essais du sol qui lisent dist/ (n436) seront rouges sans dist/ : ce n'est pas un défaut d'app.

