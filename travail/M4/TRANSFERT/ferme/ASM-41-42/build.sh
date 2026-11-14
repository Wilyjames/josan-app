#!/bin/bash
# build de banc ; code de sortie = celui de vite
. ~/ferme/envbanc.sh; env $UNSET $BUILDENV npx vite build > /tmp/claude-0/build-$$.log 2>&1; rc=$?
grep -E 'UNRESOLVED|MISSING|built in|rror' /tmp/claude-0/build-$$.log | grep -v INEFFECTIVE | head -5; exit $rc
