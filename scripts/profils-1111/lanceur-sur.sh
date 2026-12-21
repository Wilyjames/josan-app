#!/usr/bin/env bash
# v2 (13.11, train 37, OUI M2 03:40Z) : MASQUE UN SEUL AVERTISSEMENT, UNDICI-EHPA (« EnvHttpProxyAgent is experimental »),
#   que R1 (NODE_USE_ENV_PROXY=1) fait écrire à chaque node enfant sur stderr ; il rougissait les bancs qui exigent
#   un stderr vide (banc-vergleich ②, n486 ④). Rien d'autre n'est masqué ; le compte des tentatives est inchangé.
# LANCEUR SÛR pour tout navigateur local (alerte A …mr93, règle …acuw du 12.11).
# - vide les variables Supabase de l'environnement (4 + 2 anciennes) ;
# - force TOUT le trafic sortant (HTTP_PROXY/HTTPS_PROXY/ALL_PROXY, Chromium et node compris) vers un PROXY-PIÈGE local
#   (proxy-piege.mjs, 127.0.0.1:$PIEGE_PORT) qui REFUSE tout (HTTP, CONNECT donc wss, upgrade) et note l'hôte de chaque tentative ;
# - NO_PROXY = 127.0.0.1, localhost, .localhost seulement ;
# - affiche à la fin « tentatives sortantes : N » (N doit valoir 0) et le journal (hôtes seuls, jamais de clé).
# 12.11.2026 · TROU DES PROXYS D'OUTILS (M1 URGENT, bus dd6de1133d ; M2.t-urgent) : npm/npx, yarn, global-agent,
#   docker, java et gcloud lisent LEURS variables (npm_config_https_proxy, YARN_HTTPS_PROXY, GLOBAL_AGENT_*,
#   DOCKER_*_PROXY, JAVA_TOOL_OPTIONS -D…proxy…, CLOUDSDK_PROXY_*) : elles gardaient le proxy du conteneur
#   et ces outils sortaient À CÔTÉ du piège (faux zéro). Désormais :
#   ① TOUTE variable dont le nom contient « proxy » (toute casse) est RETIRÉE, puis les noms connus sont reposés
#     sur le piège ; JAVA_TOOL_OPTIONS/JAVA_OPTS/_JAVA_OPTIONS qui citent un proxy sont remplacées ;
#   ② npm/yarn hors ligne (npm_config_offline, YARN_ENABLE_OFFLINE_MODE) ;
#   ③ npx, npm exec/x, pnpm dlx/exec, yarn dlx, bunx sont REFUSÉS (code 2) : un paquet téléchargé puis lancé
#     échappe au compte. Lancer vitest par `node node_modules/vitest/vitest.mjs run …` ;
#   ④ GARDE : avant de lancer, s'il reste une variable *proxy* qui vise autre chose que 127.0.0.1:$PIEGE_PORT
#     (le proxy du conteneur écoute AUSSI sur 127.0.0.1, sur un autre port) → REFUSÉ (code 2).
#   ⑤ (relecture chef-serveur-2) R1 NODE_USE_ENV_PROXY=1 : sans lui, fetch()/https de node 22 IGNORENT HTTPS_PROXY
#     (supabase-js sortait en direct, faux zéro) ; R2 port libre tiré au hasard, piège attendu par la preuve « prêt »
#     (son PID), refus si port pris ou piège mort ; R3 TOUTES les VITE_SUPABASE* et SUPABASE_* retirées.
#   Limite (R4) : le refus de npx ne lit que la commande lancée ; un « env npx » ou un script qui appelle npx passe,
#     mais npm est hors ligne (②) : rien ne se télécharge.
#   Banc : src/__tests__/piege-proxys-1112/lanceur-proxys.test.js
# ATTENTION : src/supabase.js porte l'hôte de prod en dur comme repli ; ce lanceur ne remplace pas ?demo / PGlite / hôte *.staging.localhost.
# Usage : scripts/profils-1111/lanceur-sur.sh <commande…>     (PIEGE_PORT, PIEGE_LOG facultatifs)
D=$(cd "$(dirname "$0")" && pwd); L=${PIEGE_LOG:-/tmp/piege-$$.log}
# R2 : port libre tiré par le système (sauf PIEGE_PORT imposé)
P=${PIEGE_PORT:-$(node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{process.stdout.write(String(s.address().port));s.close()})')}

# ③ refus des lanceurs de paquets, AVANT tout (rien ne part, pas de piège à monter)
b=$(basename -- "${1:-}")
case "$b" in
  npx|bunx|pnpx) echo "lanceur-sur : REFUSÉ « $b » (un paquet téléchargé échappe au piège) — node node_modules/<outil>/… à la place" >&2; exit 2 ;;
  npm|pnpm|yarn) case "${2:-}" in exec|x|dlx) echo "lanceur-sur : REFUSÉ « $b ${2} » (un paquet téléchargé échappe au piège)" >&2; exit 2 ;; esac ;;
esac

# ① tout nom *proxy* retiré, puis reposé sur le piège
for v in $(compgen -e); do case "${v,,}" in *proxy*) unset "$v" ;; esac; done
T=http://127.0.0.1:$P; LOOP=127.0.0.1,localhost,.localhost
for v in HTTPS_PROXY HTTP_PROXY ALL_PROXY https_proxy http_proxy all_proxy \
         npm_config_https_proxy npm_config_proxy NPM_CONFIG_HTTPS_PROXY NPM_CONFIG_PROXY \
         YARN_HTTPS_PROXY YARN_HTTP_PROXY GLOBAL_AGENT_HTTPS_PROXY GLOBAL_AGENT_HTTP_PROXY \
         DOCKER_HTTPS_PROXY DOCKER_HTTP_PROXY; do export "$v=$T"; done
for v in NO_PROXY no_proxy npm_config_noproxy NPM_CONFIG_NOPROXY GLOBAL_AGENT_NO_PROXY DOCKER_NO_PROXY; do export "$v=$LOOP"; done
export CLOUDSDK_PROXY_TYPE=http CLOUDSDK_PROXY_ADDRESS=127.0.0.1 CLOUDSDK_PROXY_PORT=$P
for v in JAVA_TOOL_OPTIONS JAVA_OPTS _JAVA_OPTIONS; do
  case "${!v:-}" in *[Pp]roxy*) export "$v=-Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=$P -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=$P -Dhttp.nonProxyHosts=localhost|127.0.0.1" ;; esac
done
# R1 : node 22 n'applique HTTPS_PROXY à fetch()/https QUE avec ce drapeau (① l'a retiré : on le repose)
export NODE_USE_ENV_PROXY=1
# v2 : seul le code UNDICI-EHPA est tu (voir l'en-tête) ; NODE_OPTIONS existant gardé.
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--disable-warning=UNDICI-EHPA"
# ② gestionnaires de paquets hors ligne
export npm_config_offline=true YARN_ENABLE_OFFLINE_MODE=1
# R3 : TOUTES les variables Supabase (VITE_SUPABASE*, SUPABASE_* : clé de service, jeton d'accès…)
for v in $(compgen -e); do case "$v" in VITE_SUPABASE*|SUPABASE_*) unset "$v" ;; esac; done

# ④ garde : aucune variable *proxy* (ni java) ne vise un autre hôte que le piège ; aucune valeur n'est imprimée
reste=$(PIEGE_P=$P node -e '
// le proxy du CONTENEUR écoute AUSSI sur 127.0.0.1 : on exige 127.0.0.1 ET le port du piège
const p=process.env.PIEGE_P,bad=[];
for(const[k,v]of Object.entries(process.env)){
  if(k==="PIEGE_P")continue;
  if(!/proxy|java_tool_options|^_?java_opts$|^_java_options$/i.test(k))continue;
  if(/no_?proxy$/i.test(k)||/^(npm_config_offline|YARN_ENABLE_OFFLINE_MODE)$/.test(k))continue;
  const s=String(v);
  if(/java/i.test(k)){
    if([...s.matchAll(/proxyHost=(\S+)/gi)].some(m=>m[1]!=="127.0.0.1")||[...s.matchAll(/proxyPort=(\S+)/gi)].some(m=>m[1]!==p))bad.push(k);
    continue;
  }
  if(/proxy_?port$/i.test(k)){if(s!==p)bad.push(k);continue;}
  if(/proxy_?(address|host)$/i.test(k)){if(s!=="127.0.0.1")bad.push(k);continue;}
  if(/proxy_?type$/i.test(k))continue;
  if(s.includes("://")){let u=null;try{u=new URL(s);}catch{}if(!u||u.hostname!=="127.0.0.1"||u.port!==p)bad.push(k);continue;}
  if(/^(0|1|true|false|on|off|yes|no)?$/i.test(s))continue;
  bad.push(k);
}
process.stdout.write(bad.join(" "));')
if [ -n "$reste" ]; then echo "lanceur-sur : REFUSÉ — variables proxy hors piège : $reste" >&2; exit 2; fi

: > "$L"; rm -f "$L.pret"
node "$D/proxy-piege.mjs" "$P" "$L" & PP=$!
for _ in $(seq 1 100); do [ -s "$L.pret" ] && break; kill -0 $PP 2>/dev/null || break; sleep 0.05; done
if [ "$(cat "$L.pret" 2>/dev/null)" != "$PP" ] || ! kill -0 $PP 2>/dev/null; then
  echo "lanceur-sur : REFUSÉ — le piège n'écoute pas sur 127.0.0.1:$P (port pris ou piège mort)" >&2; kill $PP 2>/dev/null; exit 2
fi
"$@"; c=$?
kill $PP 2>/dev/null; wait $PP 2>/dev/null; rm -f "$L.pret"; n=$(wc -l < "$L"); echo "tentatives sortantes : $n"; [ "$n" -gt 0 ] && cut -d' ' -f2- "$L" | sort | uniq -c | head -20; exit $c
