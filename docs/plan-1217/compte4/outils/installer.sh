#!/bin/bash
# COMPTE 4 · installe node_modules quand cdn.sheetjs.com est refusé par le réseau de la session (npm ci : 403).
# Tout vient du verrou, sauf xlsx : 0.18.5 du registre npm à la place de 0.20.3, dans node_modules SEULEMENT.
# package.json et package-lock.json sont remis à l'identique. Conséquence : un essai qui juge l'Excel lui-même n'est pas probant ici.
# Usage : bash installer.sh <racine du dépôt>
set -euo pipefail
cd "${1:-.}"
git diff --quiet -- package.json package-lock.json || { echo "package.json ou package-lock.json déjà modifié : arrêt."; exit 1; }
remettre() { git checkout -q -- package.json package-lock.json; }
trap remettre EXIT
node -e '
const fs=require("fs");
for (const f of ["package.json","package-lock.json"]) {
  const j=JSON.parse(fs.readFileSync(f,"utf8"));
  if (j.dependencies) delete j.dependencies.xlsx;
  if (j.packages) { delete j.packages[""].dependencies.xlsx; delete j.packages["node_modules/xlsx"]; }
  fs.writeFileSync(f, JSON.stringify(j,null,2));
}'
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
npm ci --no-audit --no-fund --loglevel=error
remettre; trap - EXIT
T=$(mktemp -d); (cd "$T" && npm pack xlsx@0.18.5 --silent >/dev/null && tar xzf xlsx-0.18.5.tgz)
rm -rf node_modules/xlsx && mv "$T/package" node_modules/xlsx && rm -rf "$T"
touch node_modules/.package-lock.json
echo "node_modules prêt (xlsx 0.18.5 local). Ensuite : relancer .claude/hooks/session-start.sh pour dist/."
