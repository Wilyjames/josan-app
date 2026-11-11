#!/bin/bash
cd /tmp/claude-0/-home-user-josan-app/ea299af2-fbf9-58ad-a2b4-98bbed64ffc7/scratchpad
for k in k3 k1 k2 k4 k5 k6 k7 k8 k9; do echo "== cap $k"; node $k.mjs 2>&1 | head -c 1200; done
for k in k3 k4 k5 k1 k2 k6 k7 k8 k9; do echo "== render $k"; node mk.mjs $k 2>&1 | tail -4; done
node legenden.mjs; echo FERTIG
