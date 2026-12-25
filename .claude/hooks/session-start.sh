#!/bin/bash
# ============================================================
#  LAUF 4 · DÉMARRAGE D'UNE SESSION CLOUD (14.10.2026, ordre de Proprietaire :
#  « le moins de tokens », « le plus vite possible »). Chaque fenêtre du
#  cloud trouve ses dépendances prêtes au lieu de dépenser un tour à les
#  installer. Distant seulement ; sur la machine de Proprietaire, rien.
#
#  Idempotent et rapide : si node_modules répond déjà au verrou, on sort.
#  `npm ci` et non `npm install` : le verrou ne doit JAMAIS être réécrit par
#  une session (un arbre sali trompe les instruments qui le mesurent).
#  `npm ci` lance aussi `prepare`, qui arme le crochet git du registre.
# ============================================================
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(pwd)}"

# Le fuseau de la maison, pour toute la session (les bancs datent à Berlin).
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  echo 'export TZ=Europe/Berlin' >> "$CLAUDE_ENV_FILE"
  echo 'export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1' >> "$CLAUDE_ENV_FILE"
fi

export TZ=Europe/Berlin
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1

# dist/ est gitignore, et trois essais du sol le LISENT (n436). Sans lui, toute
# fenetre qui joue la suite entiere recolte trois FAUX rouges dont l'outil nomme
# lui-meme la cause (« OEIL: dist/ absent. Lancer d'abord: npm run build »), et
# un controle les a deja exclus a la main deux fois. 4,4 s une fois par fenetre
# valent moins qu'un faux rouge par fenetre. Mesure du 15.10 : K12, puis COORD.
# 12.11.2026 · TRAIN 34 (décision A 06:55Z) : ce dist/ ne porte JAMAIS une
# adresse Supabase réelle. Le build se fait avec des adresses FACTICES
# (http://127.0.0.1:9 : staging et production), même si le conteneur porte
# les vraies VITE_SUPABASE_* ; scripts/lib/banc-ohne-prod.mjs le reconnaît
# comme build de banc. Un dist/ déjà là qui porte une adresse réelle (bâti
# par l'ancien hook) est SUPPRIMÉ puis rebâti factice.
# Banc : src/__tests__/banc-ohne-prod/hook-dist-factice.test.js.
DIST_FAUX_URL="http://127.0.0.1:9"
DIST_FAUX_KEY="sb_publishable_banc_ohne_prod"
dist_porte_du_reel() {
  node -e 'import("./scripts/lib/banc-ohne-prod.mjs").then((m) => process.exit(m.distPruefen("dist").length ? 0 : 1)).catch(() => process.exit(0))'
}
bauen_wenn_noetig() {
  if [ -f dist/index.html ]; then
    if ! dist_porte_du_reel; then
      return 0
    fi
    echo "session-start : dist/ porte une adresse Supabase reelle — supprime, rebati avec des adresses factices."
    rm -rf ./dist
  fi
  echo "session-start : npm run build, adresses FACTICES (dist/ absent, sinon trois faux rouges)…"
  if env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY \
       VITE_SUPABASE_URL_PRODUKTION="$DIST_FAUX_URL" VITE_SUPABASE_KEY_PRODUKTION="$DIST_FAUX_KEY" \
       VITE_SUPABASE_URL_STAGING="$DIST_FAUX_URL" VITE_SUPABASE_KEY_STAGING="$DIST_FAUX_KEY" \
       npm run build --silent; then   # 22.12 (C2-GARDES-RETRAIT-4) : le surveillant de paie est supprimé, build direct
    echo "session-start : dist/ pose (adresses factices)."
  else
    echo "session-start : build en ECHEC — dist/ reste absent, les trois essais du sol seront rouges SANS etre un defaut d'app."
  fi
  return 0
}

# Le clone du cloud est SUPERFICIEL (50 commits). Une vingtaine d'essais
# (harmonie-*, compteurs-neufs, imports-pass, modelle-im-journal,
# t10-gs-rueckweg) lisent une ancre figée par `git show <sha>:<chemin>` ou
# cherchent « Wortlaut 548 » au journal : sur un clone superficiel, autant de
# FAUX rouges (« fatal: invalid object name »). EXT-07, 28.10.2026 : on
# complète l'histoire une fois par fenêtre ; déjà complète, on ne fait rien.
# Un échec réseau n'arrête pas la session, il est dit.
histoire_complete() {
  if [ "$(git rev-parse --is-shallow-repository 2>/dev/null)" != "true" ]; then
    return 0
  fi
  # 25.12.2026 : l'histoire entière pesait plus de 7 Go. Le fetch était coupé avant
  # la fin, laissait 7 Go (tmp_pack_*) à chaque reprise, et npm ci ne venait jamais.
  # `blob:none` : tous les commits, les fichiers anciens viennent quand on les lit
  # (57 s, 300 Mo). `timeout` l'arrête en douceur : git efface alors ses restes.
  echo "session-start : histoire légère (clone superficiel, sinon ~20 faux rouges)…"
  if timeout 300 git fetch --unshallow --filter=blob:none --quiet origin; then
    echo "session-start : histoire complète."
  else
    echo "session-start : unshallow en ECHEC — les essais à ancre git seront rouges SANS etre un defaut d'app."
  fi
  return 0
}
histoire_complete

# Déjà installé et au verrou : rien à faire.
if [ -f node_modules/.package-lock.json ] && [ -d node_modules/vitest ] \
   && [ ! package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "session-start : dépendances déjà prêtes."
  bauen_wenn_noetig
  exit 0
fi

echo "session-start : npm ci (TZ=Europe/Berlin)…"
npm ci --no-audit --no-fund --loglevel=error
echo "session-start : dépendances installées."
bauen_wenn_noetig
