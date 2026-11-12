#!/usr/bin/env bash
# Copie à l'identique de origin/m2/chef-profils-2-1111:scripts/profils-1111/ (lanceur-piège de M2, exigé par A …1mqz §4, N=0).
# LANCEUR SÛR pour tout navigateur local (alerte A …mr93, règle …acuw du 12.11).
# - vide les variables Supabase de l'environnement (4 + 2 anciennes) ;
# - force TOUT le trafic sortant (HTTP_PROXY/HTTPS_PROXY/ALL_PROXY, Chromium et node compris) vers un PROXY-PIÈGE local
#   (proxy-piege.mjs, 127.0.0.1:$PIEGE_PORT) qui REFUSE tout (HTTP, CONNECT donc wss, upgrade) et note l'hôte de chaque tentative ;
# - NO_PROXY = 127.0.0.1, localhost, .localhost seulement ;
# - affiche à la fin « tentatives sortantes : N » (N doit valoir 0) et le journal (hôtes seuls, jamais de clé).
# ATTENTION : src/supabase.js porte l'hôte de prod en dur comme repli ; ce lanceur ne remplace pas ?demo / PGlite / hôte *.staging.localhost.
# Usage : scripts/profils-1111/lanceur-sur.sh <commande…>     (PIEGE_PORT, PIEGE_LOG facultatifs)
D=$(cd "$(dirname "$0")" && pwd); P=${PIEGE_PORT:-18999}; L=${PIEGE_LOG:-/tmp/piege-$$.log}; : > "$L"
node "$D/proxy-piege.mjs" "$P" "$L" & PP=$!; sleep 1
env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY \
  HTTPS_PROXY=http://127.0.0.1:$P HTTP_PROXY=http://127.0.0.1:$P https_proxy=http://127.0.0.1:$P http_proxy=http://127.0.0.1:$P ALL_PROXY=http://127.0.0.1:$P all_proxy=http://127.0.0.1:$P \
  NO_PROXY=127.0.0.1,localhost,.localhost no_proxy=127.0.0.1,localhost,.localhost "$@"; c=$?
kill $PP 2>/dev/null; wait $PP 2>/dev/null; n=$(wc -l < "$L"); echo "tentatives sortantes : $n"; [ "$n" -gt 0 ] && cut -d' ' -f2- "$L" | sort | uniq -c | head -20; exit $c
