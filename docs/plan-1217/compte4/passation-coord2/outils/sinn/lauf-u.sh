#!/bin/bash
S=/tmp/claude-0/s/431028195639/scratchpad; export KOPIE=$S/sinn/lauf-zwei6 JOSAN_APP=$S/wt-geste ZEICHEN=160
bash $S/sinn/lauf-h96i.sh h96im test-40-spielen test-41-aufbau test-35-dingkarte test-36-innen test-24-erstes-oeffnen test-23-stadt test-39-groessen:1440 $(cd $KOPIE/abnahme; ls | grep -E "^test-(45|46|47|48|49)" | sed 's/.mjs//')
echo U-FERTIG
