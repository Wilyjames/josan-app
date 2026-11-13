#!/bin/bash
# M2.chef-serveur-2 · lanceur de banc conforme (règle M2 16:04Z) : env -u (VITE_SUPABASE_* + proxys), jamais npx.
# Usage : bash lanceur.sh <racine-arbre> <fichier.test.js>   (un fichier, nommé)
set -u
R="${1:?racine}"; F="${2:?fichier}"
[ -n "$F" ] || { echo "liste vide : rien"; exit 0; }
V="$R/node_modules/.bin/vitest"
[ -x "$V" ] || { echo "lanceur : $V absent — rien lancé" >&2; exit 3; }
grep -qE "playwright|chromium|puppeteer|executablePath" "$R/$F" && { echo "lanceur : $F touche un navigateur — refusé" >&2; exit 4; }
U=()
for n in $(compgen -e | grep -E '^VITE_SUPABASE'); do U+=(-u "$n"); done
for n in npm_config_https_proxy npm_config_proxy NPM_CONFIG_HTTPS_PROXY NPM_CONFIG_PROXY YARN_HTTPS_PROXY YARN_HTTP_PROXY \
         GLOBAL_AGENT_HTTPS_PROXY GLOBAL_AGENT_HTTP_PROXY DOCKER_HTTPS_PROXY DOCKER_HTTP_PROXY ELECTRON_GET_USE_PROXY; do U+=(-u "$n"); done
cd "$R" && exec env "${U[@]}" TZ=Europe/Berlin "$V" run "$F" --maxWorkers=1
