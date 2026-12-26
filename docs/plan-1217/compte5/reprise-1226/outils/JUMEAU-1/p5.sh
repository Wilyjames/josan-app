#!/bin/bash
# p.sh <session> <<< code   (ou p.sh <session> fichier.js)
if [ -n "$2" ]; then curl -s --max-time 280 --noproxy '*' -X POST --data-binary @"$2" http://127.0.0.1:7715/$1; else curl -s --max-time 280 --noproxy '*' -X POST --data-binary @- http://127.0.0.1:7712/$1; fi; echo
