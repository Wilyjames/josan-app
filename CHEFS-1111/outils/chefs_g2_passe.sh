#!/bin/bash
cd "$(dirname "$0")"
python3 -c "
import json;d=json.load(open('data.json'));d['passage']+=1;json.dump(d,open('data.json','w'),ensure_ascii=False)"
python3 etat.py 2>&1 | grep -v '^vus' ; python3 render.py | tail -1
sleep ${1:-55}; date -u +%H:%M:%S
