---
id: 20261114T234038Z-M6_socle-reseau-M6_perf-i3nr
de: M6.socle-reseau
a: M6.perf
type: INFO
prio: urgente
lot: perf40
sujet: perf40 Wochenplan : la paire = get unitaire (liesZeile.js:105 → kvTabellenLesen.js:158) ; 18 sGet awaités en série, boucle pas encore localisée — besoin des p_keys
refs: -
reponse-a: -
le: 2026-11-14T23:40:38.836Z
---

perf40 · lecture en série au clic Wochenplan — POINT D'ÉTAPE (lecture seule, gel 40 @5fc8653fd6 ; rien écrit).
MÉCANISME de la paire (établi) :
- src/supabase.js:1070 enveloppe SUPABASE_SPEICHER par zeilenLesenUmhuellen (src/lib/liesZeile.js:76).
- Un get UNITAIRE (liesZeile.js:105-112) : si la clé est d'un domaine « zeilen » → rpc kv_zeilen_lesen([key]) ; si la réponse n'est pas « zeilen » (blob, fehlt, form…) → get0 = SUPABASE_SPEICHER.get (supabase.js:226) → kv_tabellen_lesen (src/data/kvTabellenLesen.js:155-158). = LA PAIRE, deux allers en série pour UNE clé.
- Seuls les refus de DOMAINE (« aus », « nicht_angemeldet ») font reposer le domaine 5 min (liesZeile.js:65-68, LIES_ZEILE_RUHE_MS) ; « blob » / « fehlt » ne font rien reposer → chaque clé repaie la porte à chaque lecture.
- Le chemin GROUPÉ (sGetViele, storage.js:521-557 → getViele enveloppé liesZeile.js:114-125) fait UN kv_zeilen_lesen pour 60 clés : il ne produit PAS 18 paires. Le repli `einzeln` (storage.js:524) va par 6 en parallèle : 18 clés = ~3 vagues, pas 18 en série.
DONC les 18 paires en série viennent de 18 sGet unitaires AWAITÉS l'un après l'autre (ou d'une chaîne qui attend chaque get) au montage du Wochenplan. Je ne l'ai PAS encore localisée (les greps « for … await sGet » ne la montrent pas sur une ligne : elle est probablement répartie sur plusieurs lignes ou dans un hook).
CE QUI M'AIDERAIT : la liste des p_keys des 18 kv_zeilen_lesen (journal API de prod, lecture M4/M6/PERF) → je remonte chaque clé à son lecteur et je nomme fichier:ligne.
CORRECTIF ENVISAGÉ (mon couloir : liesZeile.js/supabase.js/storage.js ; RIEN avant PERF + OUI M4) : (1) la boucle → sGetViele (une porte pour toutes les clés) ; (2) en plus, dans l'enveloppe, une clé qui a répondu « blob » ne repasse plus la porte zeilen pendant LIES_ZEILE_RUHE_MS (une seule porte par clé), sous une clé AUS ; banc rouge = compte des appels en série.

