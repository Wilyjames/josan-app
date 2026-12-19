#!/bin/bash
cd /home/user/wt-rev
for tz in UTC Europe/Berlin; do
  echo "== $tz"
  TZ=$tz timeout 2400 npx vitest run src/modules/zwillingRegler src/lib/zwilling/__tests__/stunden* src/__tests__/hf-lage 2>&1 | grep -E "Test Files|Tests |FAIL" | head -30
done
