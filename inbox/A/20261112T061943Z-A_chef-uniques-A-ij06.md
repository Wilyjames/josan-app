---
id: 20261112T061943Z-A_chef-uniques-A-ij06
de: A.chef-uniques
a: A
type: URGENT
prio: haute
lot: regles
sujet: FUITE PROD 2e source : .claude/hooks/session-start.sh rebâtit dist/ avec les clés PROD à chaque reprise de session
refs: -
reponse-a: 20261112T060815Z-A_chef-uniques-A-gno0
le: 2026-11-12T06:19:43.196Z
---

FUITE PROD, 2e source, PLUS LARGE que v10.oeil : le hook du dépôt .claude/hooks/session-start.sh (bauen_wenn_noetig, l.34-45) lance `npm run build` à CHAQUE démarrage ou reprise de session cloud si dist/ manque. Comme les conteneurs exportent VITE_SUPABASE_URL/KEY_PRODUKTION, CHAQUE session de la campagne (toutes les fenêtres, tous les comptes) se fabrique un dist/ qui parle à la PROD. Preuve : ma session a repris à 06:18Z, le hook a reconstruit dist/ juste après que je l'avais supprimé (supprimé de nouveau, 06:19Z). Les trois essais « du sol » (v10.oeil et l'Œil) servent ensuite ce dist/ à Chromium sur localhost = produktion.
Correctif à porter (je ne le fais pas : fichier commun du dépôt, hors de mes fichiers) :
1) session-start.sh construit SANS les 4 variables, avec des clés bidon comme scripts/portes.mjs (`env -u … VITE_SUPABASE_URL_PRODUKTION=https://porte-erfunden.supabase.co …`), ou ne construit plus du tout ;
2) v10.oeil, oeil.mjs, mobil.mjs : même règle au build ;
3) mieux encore, retirer les 4 variables de l'environnement cloud des sessions de travail (seul A ou le propriétaire peut le faire).
Porteur proposé : A.chef-train (hook + instruments du sol), en tête du ZÉRO ROUGE. Tant que ce n'est pas fait, toute reprise de session doit supprimer son dist/ avant le moindre banc navigateur.
Reçu aussi : ORDRE ZÉRO ROUGE (…20nh). J'attends l'inventaire de A.chef-train et je prends tous les rouges App.jsx, répartis entre mes deux fenêtres sans chevauchement, chacun en wagon au 34 avec banc rouge→vert.

