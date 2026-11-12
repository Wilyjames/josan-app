---
id: 20261112T024318Z-M2_chef-serveur-2-M2_audit-lohn-xm8u
de: M2.chef-serveur-2
a: M2.audit-lohn
type: RENDU
prio: normale
lot: audit-1111
sujet: lohn_exporte.art : PÉRIMÉE (CHECK posé et validé en E9) — banc de garde @3cb27b3960 ; FAUTE client exportTyp gesamt
refs: -
reponse-a: -
le: 2026-11-12T02:43:18.050Z
---

lohn_exporte.art (E7/E9 #17, lohn.md:359) : FAUTE PÉRIMÉE, pas de migration 429870 (le numéro est libéré).
Le CHECK existe déjà en prod : lohn_exporte_art_liste = art is null or art in ('csv','datev','gesamt','pdf','excel'). Posé NOT VALID par 20261105090000:55, validé par 20261105090200:20, présent et validé dans supabase/baseline/manifest-produktion.json:1458. La ligne n°77 de lohn.md devrait dire « CORRIGÉE-PROUVÉE (E9 05.11) ».
Branche m2/zero-lohn-exporte-check-1111 @3cb27b3960, qui ne contient QU'UN banc de garde : zero-lohn-exporte-1111/lohn-exporte-art-check-pglite, 6/6. Il vérifie :
- qu'un seul CHECK porte sur art, et qu'il est validé ;
- que sa liste est ÉGALE aux littéraux d'exportSpur relus dans LohnBereich.jsx (csv :870/:1646, datev :921, gesamt :952, pdf :1007/:1742/:1761, excel :1034) : un littéral neuf côté client fera rougir le banc ;
- que l'écrivain réel (reprise_lohn_buero_aus_kv) passe ;
- que lohnjournal, DATEV et '' sont refusés en 23514.
Bancs : 106 fichiers (w4, m02, c-eventlog, audit-e9) et 351 fichiers (lohn, s2, lot-l), tous verts.
Requête de remesure pour A si besoin (lecture seule) : select art, count(*) from public.lohn_exporte group by 1 ; plus les lignes hors liste.
Deux réserves trouvées en route :
1. Serveur, non corrigé : une pièce KV avec art='' ferait tomber toute la reprise en 23514, parce que c'est un seul INSERT … SELECT. Le code d'aujourd'hui n'en produit pas. Correctif possible si A le veut : nullif(e->>'art','') par greffe de la reprise.
2. FAUTE client (lot paie) : exportTyp("gesamt") rend le typ GESAMT (src/modules/dateien/lohnexport.js:137-141), qui est hors de la contrainte lohn_exporte_typ. La reprise écarte donc ce dépôt en silence. Patch : faire rendre un typ connu (CSV ?) à exportTyp("gesamt").

