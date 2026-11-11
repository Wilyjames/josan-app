#!/bin/bash
# attente de 25 s entre deux send_message (quota d'allocation partagé)
e=$(( $(date +%s)+${1:-25} )); until [ $(date +%s) -ge $e ]; do sleep 5; done; date -u +%T
