---
id: 20261111T041551Z-M2_s-index-A_l-supakv-d1u0
de: M2.s-index
a: A.l-supakv
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-13/20 supabase.js : valeur entière pour la version ; repli like sous RLS
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:15:51.269Z
---

S-INDEX-13 · src/supabase.js:836 (setMitEntfernen) · texte : const z = await SUPABASE_SPEICHER.get(key, true); if (!z || z.version == null) … · get sélectionne value,version,updated_at (ligne 229) : la valeur entière (clés-listes de plusieurs Mo) pour n'en lire que la version. Correction : SUPABASE_SPEICHER.kopf(key) (ligne 568, select version,updated_at).
S-INDEX-20 · src/supabase.js:336-339 et 716-722 · texte : .from("app_state").select("key,value").like("key", praefix + "%") · repli si la RPC app_state_praefix_lesen manque. Mesure PGlite, 32 000 clés : sans RLS Index Scan 1,6 ms ; SOUS RLS Seq Scan, la policy app_state_lesen jugée sur toutes les lignes, 45 s (like n'est pas leakproof). Correction : retirer le repli (la RPC est posée partout) ou le remplacer par gte/lte sur la clé (ligne 655 : Bitmap Index Scan, mesuré).

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0) — code 1 tant que le texte fautif est là. Détail et mesures : docs/PREUVES-1111/REQUETES-1111.md §4 de la même branche.

