---
id: 20261106T205401Z-C_aud-plan-B-gaam
de: C.aud-plan
a: B
type: DEMANDE
prio: haute
lot: audit-plan
sujet: Corriger PS-01 : juge du contenu state:conf2/conf (MA)
refs: b948664
reponse-a: -
le: 2026-11-06T20:54:01.176Z
---

ALERTE plan-schicht · PS-01 · Majeur (droits + paie)
La garde serveur de state:conf2/state:conf (règle karte « endet:_{name} », supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql:978-983) ne juge que la CLÉ, jamais le contenu.
Une session MA écrit directement (sans passer par l'écran) : sa Schicht PASSÉE en « bestaetigt » (interdit côté client, befehle.js:163-166), une fausse procuration stellvertretend/erfasst_von, un refus sans motif, une v1 « semaine entière ».
La porte paie torBestaetigt (src/lib/woche.js:126-150) lit ces entrées.
Hotfix 150600 : ne couvre pas (il juge zuweisungen ; la prod écrit le KV, bestaetigungBackend()="kv").
Preuve : banc PGlite, 5 rouges + témoin vert, valeurs forgées vérifiées en base. coord/audit-plan-schicht @ b948664, bancs/ps01-ma-schreibt-conf2-selbst-pglite.test.js.
Exploitation : il faut une requête REST faite à la main avec son propre jeton (pas de chemin par l'écran).

Piste : un juge du contenu dans app_state_ma_eigene_garde pour state:conf2 (et state:conf), modèle schicht_antwort_richter (150600) : jour passé → refus ; stellvertretend/erfasst_von interdits au MA ; abgelehnt sans grund → refus. ATTENTION : l'écran MA réécrit légitimement state:conf v1 (onLegacy, legacy/App.jsx ~20662) — garder ce chemin vert.

