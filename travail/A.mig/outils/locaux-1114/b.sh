#!/bin/bash
cd /home/user/josan-app
for k in "$@"; do r=$(git branch -r | grep -- "$k" | head -3 | tr -s ' ' | tr '\n' ' '); echo "[$k] ${r:-AUCUNE}"; done
