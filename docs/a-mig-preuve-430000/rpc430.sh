#!/bin/bash
D=/tmp/pg424; R=$D/req.sh; P="psql -h $D -p 54424 -U postgres -d j -tA -q"
K='{"role":"authenticated","sub":"00000000-0000-4000-8000-00000000a0a1"}'
zid() { $P -c "select z.id from public.zuweisungen z join public.schichten s on s.id = z.schicht_id where s.source_key = 'plan:09.11-15.11.26:b0:t$1'"; }
reset() { $P -c "update public.zuweisungen set status = 'offen', bestaetigte_version = null" >/dev/null; $P -c "delete from public.event_idempotenz where idempotenz_key like '%schicht_bestaetigen%'" >/dev/null 2>&1; }
for d in 0 1 3; do reset; echo "MA POST /rpc/schicht_bestaetigen jour $d : $($R authenticated "$K" POST /rpc/schicht_bestaetigen "select public.schicht_bestaetigen('$(zid $d)') r") | statut=$($P -c "select z.status from public.zuweisungen z join public.schichten s on s.id = z.schicht_id where s.source_key = 'plan:09.11-15.11.26:b0:t$d'")"; done
reset
echo "anon POST /rpc/schicht_bestaetigen jour 1 : $($R anon '{"role":"anon"}' POST /rpc/schicht_bestaetigen "select public.schicht_bestaetigen('$(zid 1)') r")"
