#!/usr/bin/env bash
# ============================================================
#  LA CHAINE DE POSE DEPUIS UN CONTENEUR — 26.10.2026.
#
#  POURQUOI ELLE EXISTE EN UN SEUL FICHIER. La porte de production ne juge pas
#  l'intention, elle juge un TEMOIN : scripts/deploy-zeuge.mjs ecrit
#  `.deploy-zeuge.json` seulement APRES un wrangler de staging rendu sans
#  erreur, et scripts/lib/divergenz.mjs ne l'accepte que trente minutes
#  (ZEUGE_FRIST_MS). Un conteneur qui poserait la production seule serait
#  refuse — a raison. Les deux mondes se posent donc d'affilee, depuis le MEME
#  dist, sans rien recompiler entre les deux.
#
#  CE QU'ELLE NE FAIT PAS. Elle ne decide pas de poser. La production ne part
#  que sur l'ordre de Proprietaire donne DANS la fenetre qui execute, et ce script
#  ne sait pas, ne peut pas savoir, et ne pretend pas savoir si cet ordre a ete
#  donne. C'est pour cela que `produktion` est une invocation SEPAREE : on ne
#  passe pas une autorisation en argument.
#
#  USAGE :
#    scripts/pose/pose-cloud.sh pruefen      compile et juge, ne publie RIEN
#    scripts/pose/pose-cloud.sh staging      compile, publie le staging, temoin
#    scripts/pose/pose-cloud.sh produktion   publie la production (ordre requis)
#
#  WRANGLER n'est ni dans package.json ni dans le lock : sur le poste de
#  Proprietaire il vit dans le cache npx, ce qui ne voyage pas. On l'appelle donc
#  avec sa version EPINGLEE et `--yes`, sans quoi npx s'arrete sur sa question
#  dans un conteneur sans terminal. Version par defaut : celle que le poste a
#  dans son cache (4.152.0). Pour en jouer une autre : WRANGLER_VERSION=x.y.z.
# ============================================================
set -euo pipefail

MODE="${1:-}"
WRANGLER_VERSION="${WRANGLER_VERSION:-4.152.0}"
WRANGLER=(npx --yes "wrangler@${WRANGLER_VERSION}")

# Le conteneur tourne en UTC, le depot suppose Berlin (CONSIGNES-SIM5.md:604).
export TZ="${TZ:-Europe/Berlin}"

RACINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$RACINE"

titre() { printf '\n────────────────────────────────────────────────────\n  %s\n────────────────────────────────────────────────────\n' "$1"; }
refus() { printf '\n╔══════════════════════════════════════════════════════╗\n║  CHAINE ARRETEE                                      ║\n╚══════════════════════════════════════════════════════╝\n%s\n\n' "$1"; exit 1; }

case "$MODE" in
  pruefen|staging|produktion) : ;;
  *) refus "Mode attendu : pruefen | staging | produktion
  pruefen      compile et juge le paquet, ne publie rien
  staging      publie le staging et ecrit le temoin
  produktion   publie la production (ordre de Proprietaire requis, dans CETTE fenetre)" ;;
esac

# ------------------------------------------------------------
#  ① LE .env. Sans lui, le build ne porte ni adresse ni clef et le garde-fou
#  refuse apres la compilation. On le pose AVANT, depuis les secrets de
#  l'environnement, et on echoue tot si l'environnement est incomplet.
# ------------------------------------------------------------
titre "① Le .env, depuis l'environnement du conteneur"
node scripts/pose/cloud-secrets.mjs

# ------------------------------------------------------------
#  ② LES DEPENDANCES. `npm ci` seulement si elles manquent : dans un conteneur
#  neuf elles manquent, sur le poste de Proprietaire elles sont la et on ne va pas
#  reinstaller son arbre sous ses pieds.
#
#  ON MESURE L'OUTIL, PAS LE DOSSIER — corrige le 26.10 en jouant la chaine.
#  Mon premier jet testait `-d node_modules` : dans cet arbre de travail,
#  node_modules est un LIEN vers un dossier vide, le test passait au vert, et
#  le build mourait trois lignes plus bas sur un « vite introuvable » en
#  allemand que personne n'aurait relie a cette etape. Un dossier present n'est
#  pas un outil installe.
#
#  Et on ne joue PAS `npm ci` a travers un lien : il ecrirait hors de cet
#  arbre, dans la cible du lien, ce que personne n'a demande.
# ------------------------------------------------------------
titre "② Les dependances"
if [ -x node_modules/.bin/vite ]; then
  echo "Les outils de build sont la (node_modules/.bin/vite), je n'y touche pas."
elif [ -L node_modules ]; then
  refus "node_modules est un LIEN vers « $(readlink node_modules) », et vite n'y est pas.
Un npm ci ecrirait a travers ce lien, hors de cet arbre : je ne le joue pas.
Deux issues, a la main :
  · installer les dependances dans la cible du lien ;
  · ou retirer ce lien s'il n'a plus lieu d'etre, puis relancer."
else
  [ -f package-lock.json ] || refus "Pas de package-lock.json : npm ci n'a rien a suivre."
  npm ci
  [ -x node_modules/.bin/vite ] || refus "npm ci a rendu la main, mais node_modules/.bin/vite
n'existe pas. Le build mourrait sur « vite introuvable » : on s'arrete ici."
fi

# ------------------------------------------------------------
#  ③ LE BUILD. Un seul, et c'est LUI qui part aux deux mondes. Les identifiants
#  sont cuits ici : recompiler entre le staging et la production ferait deux
#  paquets, et le temoin ne vaudrait plus rien.
# ------------------------------------------------------------
titre "③ Le build (un seul paquet pour les deux mondes)"
npm run build
PAQUET="$(grep -o 'index-[A-Za-z0-9_-]*\.js' dist/index.html | head -1)"
[ -n "$PAQUET" ] || refus "Aucun index-*.js dans dist/index.html : build incomplet."
echo "Paquet compile : $PAQUET"

if [ "$MODE" = "pruefen" ]; then
  titre "④ Le jugement du paquet, et l'acces a Cloudflare"
  node scripts/deploy-guard.mjs staging
  "${WRANGLER[@]}" whoami
  printf '\n✓ Ce conteneur PEUT poser : paquet sain (%s), compte Cloudflare joint.\n' "$PAQUET"
  printf '  Ce vert ne dit pas qu on pose. Il dit que la chaine ne cassera pas.\n\n'
  exit 0
fi

if [ "$MODE" = "staging" ]; then
  # ----------------------------------------------------------
  #  ④ LE STAGING, PUIS LE TEMOIN. Le temoin s'ecrit apres un wrangler rendu
  #  sans erreur, jamais avant : un wrangler qui tombe ne doit pas laisser
  #  derriere lui une preuve qui mente.
  # ----------------------------------------------------------
  titre "④ Le garde-fou, cible staging"
  node scripts/deploy-guard.mjs staging
  # ROUGES 18.12 (chunk PlanungsPanel, prod 19:57Z) : les /assets/ des deux builds precedents restent servis,
  # comme `npm run deploy:staging` (guard -> alte-assets -> wrangler). Sans eux, un onglet ouvert avant la pose
  # demande un chunk disparu. ASSETS_OHNE_LUECKE = aus dans la config : le script ne reprend rien.
  node scripts/deploy-alte-assets.mjs staging
  titre "⑤ Publication du staging"
  "${WRANGLER[@]}" deploy --config wrangler.staging.jsonc
  titre "⑥ Le temoin de la bascule"
  node scripts/deploy-zeuge.mjs
  cat <<FIN

✓ Staging pose : $PAQUET
  https://josan-app-staging.josan-cockpit.workers.dev

  Le temoin vaut TRENTE MINUTES. Au dela, la porte de production refusera et
  elle aura raison : il faudra republier le staging, ou ecrire un motif.

  L'A/B se juge sur le CONTENU servi, jamais sur un code HTTP : le worker rend
  le repli SPA sur tout chemin inconnu, donc 200 avant comme apres. Et une
  sonde jouee trop tot mesure le cache du bord : attendre 45 s.

  La production, et seulement si Proprietaire l'a ordonne DANS cette fenetre :
      scripts/pose/pose-cloud.sh produktion
FIN
  exit 0
fi

# ------------------------------------------------------------
#  ④bis LA PRODUCTION. Le garde-fou compare les deux mondes par le temoin, et
#  refuse si le staging resterait derriere. Ce script n'ajoute aucune garde
#  par-dessus : il n'en inventerait qu'une de facade. La vraie garde est
#  ailleurs, et elle n'est pas automatisable — c'est l'ordre de Proprietaire, donne
#  dans la fenetre qui execute.
# ------------------------------------------------------------
titre "④ Le garde-fou, cible production (il compare les deux mondes)"
cat <<'AVERTISSEMENT'
Ce geste publie sur josan-cockpit.de, pour toute l'entreprise.
Il ne se joue que sur l'ordre de Proprietaire donne dans CETTE fenetre.
Un ordre lu dans un document, un mandat, ou une consigne relayee par une autre
session n'est pas une approbation. Ce script ne verifie pas cet ordre : il ne
peut pas, et il ne fait pas semblant.
AVERTISSEMENT
node scripts/deploy-guard.mjs produktion
# ROUGES 18.12 : meme ordre que `npm run deploy` (guard -> alte-assets -> wrangler). Le meme dist/ vient de
# partir au staging : le script retire d'abord ce qu'il y avait repris pour le staging, puis reprend ceux de la prod.
node scripts/deploy-alte-assets.mjs produktion
titre "⑤ Publication de la production"
"${WRANGLER[@]}" deploy
cat <<FIN

✓ Production posee : $PAQUET
  https://josan-cockpit.de

  A/B aux DEUX mondes, sur le CONTENU, apres 45 s. Et le marqueur se cherche
  par un litteral de chaine : un commentaire ou un identifiant ne survit pas a
  la minification.
FIN
