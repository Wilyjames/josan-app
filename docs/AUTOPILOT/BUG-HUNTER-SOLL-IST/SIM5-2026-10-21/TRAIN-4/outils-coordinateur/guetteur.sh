#!/bin/bash
# Guetteur SIM5 : une ligne par nouvelle tête sim5/*, avec le sujet du commit
cd /home/user/josan-app
declare -A prev
while read -r sha ref; do prev[$ref]=$sha; done < <(git ls-remote origin 'refs/heads/sim5/*' 2>/dev/null)
while true; do
  sleep 60
  while read -r sha ref; do
    [ -z "$ref" ] && continue
    if [ "${prev[$ref]}" != "$sha" ]; then
      b=${ref#refs/heads/}
      git fetch -q origin "$b" 2>/dev/null || true
      echo "$b nouvelle tete ${sha:0:9} $(git log -1 --format=%s "$sha" 2>/dev/null | cut -c1-200)"
      prev[$ref]=$sha
    fi
  done < <(git ls-remote origin 'refs/heads/sim5/*' 2>/dev/null || true)
done
