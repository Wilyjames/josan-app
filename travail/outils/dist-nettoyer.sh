#!/bin/bash
# ============================================================
#  M2.chef-serveur-2 · 12.11.2026 — DIST-NETTOYER (décision M2 (a) : on ne
#  touche pas à main). Le crochet .claude/hooks/session-start.sh rebâtit
#  dist/ à CHAQUE reprise, et le build y grave les URL et clés de PROD de
#  l'environnement. Cet outil dit ce qu'il a trouvé (NOMS de variables et
#  nombre de fichiers, JAMAIS une valeur), puis supprime dist/.
#
#  CONSIGNE : à lancer À CHAQUE REPRISE de fenêtre, avant tout autre geste :
#    bash travail/outils/dist-nettoyer.sh /home/user/josan-app
#  (argument = racine du dépôt ; sans argument : $CLAUDE_PROJECT_DIR, sinon .)
#  Banc : bash travail/outils/dist-nettoyer.banc.sh
#
#  Codes : 0 = dist/ absent ou supprimé ; 2 = racine refusée (vide,
#  introuvable, sans package.json) ; 1 = dist/ encore là après rm.
#  Les trois essais du sol qui lisent dist/ (n436) seront rouges tant que
#  dist/ manque : ce n'est pas un défaut d'app (voir le crochet).
# ============================================================
set -u

D="${1-${CLAUDE_PROJECT_DIR:-$(pwd)}}"
if [ -z "$D" ] || [ ! -d "$D" ]; then
  echo "dist-nettoyer : racine vide ou introuvable — rien fait." >&2; exit 2
fi
D="$(cd "$D" && pwd)"
if [ ! -f "$D/package.json" ]; then
  echo "dist-nettoyer : $D n'a pas de package.json — ce n'est pas un dépôt, rien fait." >&2; exit 2
fi
if [ ! -e "$D/dist" ] && [ ! -L "$D/dist" ]; then
  echo "dist-nettoyer : dist/ absent dans $D — rien à faire."; exit 0
fi

# Recherche : par VALEUR des variables connues (sans jamais l'écrire), puis
# par motif JWT. grep -F -f lit la valeur sur un tube, pas en argument.
prod=0
for nom in VITE_SUPABASE_URL_PRODUKTION VITE_SUPABASE_KEY_PRODUKTION \
           VITE_SUPABASE_URL VITE_SUPABASE_KEY SUPABASE_SERVICE_ROLE_KEY SUPABASE_ACCESS_TOKEN; do
  val="${!nom-}"
  [ "${#val}" -ge 8 ] || continue
  n="$(printf '%s\n' "$val" | grep -rlF -f - "$D/dist/" 2>/dev/null | wc -l)"
  if [ "$n" -gt 0 ]; then
    echo "dist-nettoyer : $nom trouvée dans $n fichier(s) de dist/."
    case "$nom" in *PRODUKTION*|SUPABASE_SERVICE_ROLE_KEY|SUPABASE_ACCESS_TOKEN) prod=$((prod+1));; esac
  fi
done
jwt="$(grep -rlE 'eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.' "$D/dist/" 2>/dev/null | wc -l)"
[ "$jwt" -gt 0 ] && echo "dist-nettoyer : motif JWT dans $jwt fichier(s) de dist/."
echo "dist-nettoyer : $prod clé prod nommée trouvée."

rm -rf "${D:?}/dist"
if [ -e "$D/dist" ] || [ -L "$D/dist" ]; then
  echo "dist-nettoyer : ÉCHEC, $D/dist encore là." >&2; exit 1
fi
echo "dist-nettoyer : dist/ supprimé ($D)."
exit 0
