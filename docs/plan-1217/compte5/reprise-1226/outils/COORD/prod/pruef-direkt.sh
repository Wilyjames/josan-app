#!/bin/bash
# pruef-direkt.sh <adresse> <ordner> : die beiden Seiten des Direkten (Bühne und Stadt), mit ihren Regeln und den richtigen Dateinamen
U=$1; D=$2; ok=1
for q in direkt stadt; do s=$(curl -s -o /tmp/pd.$$ -D /tmp/pe.$$ -w '%{http_code}' "$U/planspiel-fassung/$q"); [ "$s" = 200 ] || s=$(curl -sL -o /tmp/pd.$$ -D /tmp/pe.$$ -w '%{http_code}' "$U/planspiel-fassung/$q.html")
  fehl=""; for n in $(grep -oE '[a-z]+-[0-9a-f]{8}\.(js|css)' $D/$q.html | sort -u); do grep -q "$n" /tmp/pd.$$ || fehl="$fehl $n"; done
  grep -qi '^content-security-policy:' /tmp/pe.$$ && c=ja || c=nein; f=$(grep -i '^x-frame-options\|frame-ancestors' /tmp/pe.$$ | tr -d '\r' | cut -c1-60 | head -1)
  if [ "$s" = 200 ] && [ -z "$fehl" ] && [ $c = ja ]; then echo "ok    $q · $s · CSP $c · $f"; else echo "FEHLT $q · $s · CSP $c · fehlt:$fehl"; ok=0; fi; done; rm -f /tmp/pd.$$ /tmp/pe.$$; [ $ok = 1 ] && echo "DIREKT DA" || echo "DIREKT NICHT GANZ DA"
