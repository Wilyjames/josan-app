#!/bin/bash
# Mutants du relecteur C.rel-sante sur f7bb26c07. Usage : depuis la racine du dépôt.
E=src/modules/diagnose/errorLog.js
M=$(ls supabase/migrations/20261108120000_*.sql)
B2=src/__tests__/sante-prod/s2-client-fehler-an-server.test.js
B1=src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js
run() { # nom fichier banc sed-expr
  local n=$1 f=$2 b=$3 x=$4
  cp "$f" /tmp/mut.bak; sed -i "$x" "$f"
  if cmp -s "$f" /tmp/mut.bak; then echo "$n : NON APPLIQUÉ"; return; fi
  if timeout 600 npx vitest run "$b" >/tmp/mut.out 2>&1; then echo "$n : SURVIT"; else echo "$n : tué ($(grep -o '[0-9]* failed' /tmp/mut.out | head -1))"; fi
  cp /tmp/mut.bak "$f"
}
run M1-url-param $E $B2 's/\.replace(URL_PARAM_RE, "\$1")//'
run M2-zahl-7   $E $B2 's/const ZAHL_RE = \/\\d{4,}\/g/const ZAHL_RE = \/\\d{7,}\/g/'
run M3-demo     $E $B2 's/if (DEMO || _imVersand) return;/if (_imVersand) return;/'
run M4-plafond  $E $B2 's/SERVER_MAX_PRO_SITZUNG = 10/SERVER_MAX_PRO_SITZUNG = 11/'
run M5-empreinte-brute $E $B2 's/const abdruck = `${details.kategorie}|${details.quelle}|${details.message}`/const abdruck = String(eintrag.message)/'
run M6-stack    $E $B2 's/message: fehlerBereinigen(eintrag.message),/message: fehlerBereinigen(eintrag.message), stack: String(eintrag.stack||""),/'
run M7-sperre-0 $E $B2 's/SERVER_SPERRE_MS = 10 \* 60 \* 1000/SERVER_SPERRE_MS = 0/'
run M8-sans-troncature $E $B2 's/\.slice(0, max);/;/'
run Q1-rajeunit $M $B1 's/on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;/on conflict (empfaenger_id, quelle_id) where quelle_id is not null do update set text = excluded.text, created_at = now(), gelesen_am = null;/'
run Q2-cle-uuid $M $B1 's/coalesce(nullif(d.source_key, .*), d.id::text) as kv_id,/d.id::text as kv_id,/'
run Q3-autre-destinataire $M $B1 "s/glocke_empfaenger('dispo:verwaltung')/glocke_empfaenger('dispo:planung')/"
run Q4-retour-benachrichtige $M $B1 "0,/perform set_config('josan.intern', 'on', true);/s//perform public.benachrichtige_rolle('verwaltung', 'dokument_ablauf', 'wichtig', 'Dokument läuft ab', r.typ_name, 'ma_dokumente', r.id); perform set_config('josan.intern', 'on', true);/"
# --- sur l'arbre fusionné t24 + lot (droits-fuites) ---
# Q5 : le texte de l'Einsatzleiter nomme le type ; Q6 : le repère « DROITS-FUITES Ma-2 » disparaît.
