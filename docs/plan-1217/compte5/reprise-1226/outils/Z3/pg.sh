#!/bin/bash
: "${S:?Arbeitsordner setzen}"; cd ${BAUM:-$S/base21}
ARBRE=$PWD BANK_AUSSCHLUSS_EINZELN=an TZ=Europe/Berlin npx vitest run --config $S/bus/docs/plan-1217/compte4/reprise-1224/SRV2-outils/vt.config.mjs --maxWorkers=${W:-1} "$@"
