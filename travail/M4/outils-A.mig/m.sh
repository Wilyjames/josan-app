#!/bin/bash
cd /home/user/josan-app; P=origin/coord/train-ecrans-5
for k in "$@"; do r=$(git ls-tree -r --name-only $P supabase/migrations | grep -- "$k" | head -2 | tr '\n' ' '); echo "[$k] ${r:-AUCUNE}"; done
