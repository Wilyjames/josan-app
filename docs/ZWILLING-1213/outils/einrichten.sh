#!/usr/bin/env bash
# einrichten.sh — prépare l'atelier dans une session neuve. À lancer une fois, depuis /home/user/josan-app.
# Ne touche à aucune base, ne déploie rien. Crée seulement des arbres de travail git et installe les dépendances.
set -u
R=/home/user/josan-app; BASE=449f664082
cd $R || { echo "STOP : dépôt absent sous $R"; exit 2; }
for v in SUPABASE_ACCESS_TOKEN CLOUDFLARE_API_TOKEN VITE_SUPABASE_URL_STAGING VITE_SUPABASE_KEY_STAGING VITE_SUPABASE_URL_PRODUKTION VITE_SUPABASE_KEY_PRODUKTION VITE_VAPID_PUBLIC_KEY; do
  [ -n "${!v:-}" ] && echo "ok   $v présent" || echo "MANQUE $v  (sans lui : pas de pose, pas de lecture de base — le dire à la propriétaire)"
done
git fetch -q origin "+refs/heads/m3/glocke-leicht-1210:refs/remotes/origin/m3/glocke-leicht-1210" "+refs/heads/m3/zwilling-konzept-1213:refs/remotes/origin/m3/zwilling-konzept-1213" "+refs/heads/coord/bus-1111:refs/remotes/origin/coord/bus-1111" || { echo "STOP : fetch"; exit 2; }
[ "$(git rev-parse --short=10 origin/m3/glocke-leicht-1210)" = $BASE ] && echo "ok   base = $BASE" || echo "ATTENTION : la base a bougé : $(git rev-parse --short=10 origin/m3/glocke-leicht-1210) (relire REGELN §2 avant de continuer)"
[ -d /home/user/bus ]       || git worktree add -q /home/user/bus -B coord/bus-1111 origin/coord/bus-1111
[ -d /home/user/wt-cmp ]    || git worktree add -q --detach /home/user/wt-cmp origin/m3/glocke-leicht-1210
[ -d /home/user/wt-z1 ]     || git worktree add -q -b z1/zwilling-regler-1213 /home/user/wt-z1 origin/m3/glocke-leicht-1210
[ -d /home/user/wt-konzept ]|| git worktree add -q --detach /home/user/wt-konzept origin/m3/zwilling-konzept-1213
[ -e /home/user/wt-cmp/node_modules ] || (cd /home/user/wt-cmp && npm ci --no-audit --no-fund >/dev/null 2>&1 && echo "ok   npm ci (wt-cmp)")
[ -e /home/user/wt-z1/node_modules ]  || ln -s /home/user/wt-cmp/node_modules /home/user/wt-z1/node_modules
mkdir -p /home/user/pose /home/user/z1outils /dev/shm/z1tmp
cp /home/user/wt-konzept/docs/ZWILLING-1213/outils/* /home/user/z1outils/
echo "Atelier : code /home/user/wt-z1 · concept /home/user/wt-konzept/docs/ZWILLING-1213 · bus /home/user/bus · contrôle paie /home/user/wt-cmp"
