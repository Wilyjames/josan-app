#!/bin/bash
cd /home/user/wt-mp
for tz in UTC Europe/Berlin; do
  echo "== $tz"
  TZ=$tz timeout 3000 npx vitest run src/modules/zwillingRegler src/lib/zwilling src/lib/__tests__ src/modules/einsatzsteuerung src/modules/projekte src/__tests__/machbarkeit-paar-1215 src/__tests__/hf-abdeckung-1214 src/__tests__/hf-lage src/modules/assistent 2>&1 | grep -E "Test Files|Tests |FAIL" | head -30
done
