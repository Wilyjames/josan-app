#!/bin/bash
# ============================================================
#  M2.chef-serveur-2 · 12.11.2026 — BANC de travail/outils/dist-nettoyer.sh.
#  Lancer : bash travail/outils/dist-nettoyer.banc.sh   (sortie 0 = vert)
#  Tout se passe dans un dossier temporaire avec des valeurs FICTIVES ;
#  aucune vraie clé n'est lue ni écrite (les variables réelles sont
#  écrasées pour chaque cas par env -i).
# ============================================================
set -u
ICI="$(cd "$(dirname "$0")" && pwd)"
OUTIL="$ICI/dist-nettoyer.sh"
T="$(mktemp -d)"; trap 'rm -rf "${T:?}"' EXIT
ok=0; ko=0
pass() { echo "  ok  $1"; ok=$((ok+1)); }
fail() { echo "  KO  $1"; ko=$((ko+1)); }

FAUX_URL="https://fictif000000000000.supabase.co"
FAUX_KEY="fictif-cle-produktion-0123456789abcdef"
lancer() { # $1 = dossier racine ; reste = variables en plus
  local d="$1"; shift
  env -i PATH="$PATH" HOME="$T" \
    VITE_SUPABASE_URL_PRODUKTION="$FAUX_URL" VITE_SUPABASE_KEY_PRODUKTION="$FAUX_KEY" \
    "$@" bash "$OUTIL" "$d" 2>&1
}

echo "dist-nettoyer · banc"
[ -f "$OUTIL" ] || { echo "  KO  outil absent : $OUTIL"; echo "0 ok, 1 KO"; exit 1; }

# ① dist/ avec une clé prod : signalée par NOM, valeur jamais écrite, dist/ supprimé.
R1="$T/r1"; mkdir -p "$R1/dist/assets" "$R1/src"; echo {} > "$R1/package.json"
echo "const u=\"$FAUX_URL\",k=\"$FAUX_KEY\";" > "$R1/dist/assets/app.js"
echo "garde" > "$R1/src/garde.txt"
out="$(lancer "$R1")"; rc=$?
[ $rc -eq 0 ] && pass "① code 0" || fail "① code $rc"
echo "$out" | grep -q "VITE_SUPABASE_KEY_PRODUKTION" && pass "① clé nommée" || fail "① clé non nommée"
echo "$out" | grep -q "VITE_SUPABASE_URL_PRODUKTION" && pass "① URL nommée" || fail "① URL non nommée"
echo "$out" | grep -qF "$FAUX_KEY" && fail "① VALEUR de clé écrite" || pass "① valeur jamais écrite"
echo "$out" | grep -qF "$FAUX_URL" && fail "① VALEUR d'URL écrite" || pass "① URL jamais écrite"
[ ! -e "$R1/dist" ] && pass "① dist/ supprimé" || fail "① dist/ encore là"
[ -f "$R1/src/garde.txt" ] && pass "① rien d'autre touché" || fail "① src/ touché"

# ② dist/ sans clé (ex. build staging) : supprimé quand même, « 0 clé prod ».
R2="$T/r2"; mkdir -p "$R2/dist"; echo {} > "$R2/package.json"; echo "rien" > "$R2/dist/index.html"
out="$(lancer "$R2")"; rc=$?
[ $rc -eq 0 ] && [ ! -e "$R2/dist" ] && pass "② supprimé sans clé" || fail "② rc=$rc ou dist/ encore là"
echo "$out" | grep -q "0 clé prod" && pass "② dit 0 clé prod" || fail "② compte absent"

# ③ JWT quelconque (clé non fournie en variable) : repéré par motif.
R3="$T/r3"; mkdir -p "$R3/dist"; echo {} > "$R3/package.json"
echo 'x="eyJhbGciOiJIUzI1NiJ9fictif.eyJyb2xlIjoiYW5vbiJ9fictif.sig"' > "$R3/dist/a.js"
out="$(env -i PATH="$PATH" HOME="$T" bash "$OUTIL" "$R3" 2>&1)"; rc=$?
echo "$out" | grep -q "JWT" && pass "③ JWT repéré" || fail "③ JWT non repéré"
echo "$out" | grep -q "eyJhbGci" && fail "③ JWT écrit" || pass "③ JWT jamais écrit"
[ ! -e "$R3/dist" ] && pass "③ dist/ supprimé" || fail "③ dist/ encore là"

# ④ dist/ absent : code 0, rien à faire.
R4="$T/r4"; mkdir -p "$R4"; echo {} > "$R4/package.json"
out="$(lancer "$R4")"; rc=$?
[ $rc -eq 0 ] && echo "$out" | grep -q "absent" && pass "④ absent, code 0" || fail "④ rc=$rc"

# ⑤ racine vide ou introuvable : refus, rien supprimé.
out="$(env -i PATH="$PATH" HOME="$T" bash "$OUTIL" "" 2>&1)"; rc=$?
[ $rc -ne 0 ] && pass "⑤ racine vide refusée" || fail "⑤ racine vide acceptée"
out="$(env -i PATH="$PATH" HOME="$T" bash "$OUTIL" "$T/nexiste-pas" 2>&1)"; rc=$?
[ $rc -ne 0 ] && pass "⑤ racine introuvable refusée" || fail "⑤ racine introuvable acceptée"

# ⑥ racine sans package.json : refus (on ne vide pas un dossier quelconque).
R6="$T/r6"; mkdir -p "$R6/dist"; touch "$R6/dist/x"; rm -f "$R6/package.json"
out="$(env -i PATH="$PATH" HOME="$T" bash "$OUTIL" "$R6" 2>&1)"; rc=$?
[ $rc -ne 0 ] && [ -e "$R6/dist/x" ] && pass "⑥ hors projet refusé, rien supprimé" || fail "⑥ rc=$rc"

# ⑦ dist/ est un lien symbolique : le lien part, la cible reste.
R7="$T/r7"; mkdir -p "$R7" "$T/cible"; echo {} > "$R7/package.json"; touch "$T/cible/garde"; ln -s "$T/cible" "$R7/dist"
out="$(lancer "$R7")"; rc=$?
[ ! -e "$R7/dist" ] && [ -f "$T/cible/garde" ] && pass "⑦ lien retiré, cible intacte" || fail "⑦ rc=$rc"

echo "$ok ok, $ko KO"
[ $ko -eq 0 ]
