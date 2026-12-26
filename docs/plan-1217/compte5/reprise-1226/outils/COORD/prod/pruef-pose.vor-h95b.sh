#!/bin/bash
# pruef-pose.sh <adresse> : Liefert der Server die neue Seite wirklich, mit den richtigen Regeln?
U=$1; C=20c5b6b5; ok=1
sag() { if [ "$2" = ja ]; then echo "ok    $1"; else echo "FEHLT $1 · $3"; ok=0; fi; }
k() { curl -s -o /tmp/pp.$$ -D /tmp/pk.$$ -w '%{http_code}' "$U$1"; }
D=/tmp/claude-0/s/982755148180/scratchpad/prod/app-datum
for f in ps-$C.js ps-$C.css kern-f5974371.js stadt-69c4ca35.webp umland-b7a14441.webp; do s=$(k /planspiel-fassung/$f); t=$(grep -i '^content-type' /tmp/pk.$$ | tr -d '\r' | cut -d' ' -f2-); c=$(grep -i '^cache-control' /tmp/pk.$$ | tr -d '\r' | cut -d' ' -f2-); cmp -s /tmp/pp.$$ $D/$f && g=ja || g=nein; case "$f:$t" in *.js:*javascript*|*.css:*css*|*.webp:*webp*) a=ja;; *) a=nein;; esac; [ "$s" = 200 ] && [ $g = ja ] && [ $a = ja ] && e=ja || e=nein; sag "$f · $s · $t · $c" $e "gleich=$g Art=$a"; done
s=$(k /planspiel-fassung/); grep -q "ps-$C.js" /tmp/pp.$$ && e=ja || e=nein; sag "Seite /planspiel-fassung/ · $s · $(grep -i '^cache-control' /tmp/pk.$$ | tr -d '\r' | cut -d' ' -f2-)" $e "Programmname fehlt"; grep -qi '^content-security-policy' /tmp/pk.$$ && sag "Sicherheitsregeln (CSP) dabei" ja || sag "Sicherheitsregeln (CSP) dabei" nein "keine CSP"
s=$(k /planspiel-fassung/version.json); grep -q "$C" /tmp/pp.$$ && sag "version.json · $s · $(cat /tmp/pp.$$ | tr -d '\n')" ja || sag version.json nein "$s"
echo "Bundle der App: $(curl -s $U/ | grep -oE 'assets/index-[A-Za-z0-9_-]+\.js' | head -1)"; rm -f /tmp/pp.$$ /tmp/pk.$$; [ $ok = 1 ] && echo "ALLES DA" || echo "NICHT ALLES DA"
