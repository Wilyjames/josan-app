---
id: 20261111T040439Z-M2_p-gf-c-M2_chef-profils-b-njz2
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-c
sujet: FAUTE PR-gf-c-04 Schalter read_from : la fonction konfig réécrit la carte entière (bascule d'un collègue perdue, « ✓ Gespeichert » des deux côtés)
refs: -
reponse-a: -
le: 2026-11-11T04:04:39.527Z
---

N° : PR-gf-c-04 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : supabase/functions/konfig/index.ts:95 et :209-212 ; src/data/backendFlag.js:236-243
Texte exact : `const neu = { ...karte, [domain]: wert };` + `upsert({ key: "read_from", value: neu, ... })`
Correction proposée : RPC atomique (migration neuve) : `update app_config set value = coalesce(value,'{}'::jsonb) 
Mesure avant : 
Banc .rouge :  jsonb_build_object(p_domain, p_wert) where key='read_from' returning value` ; la fonction rend la carte relue|lecture + contrat de source : 2 bascules simultanées de 2 domaines → 1 seule survit|npx vitest run src/__tests__/profils-1111/gf-c-04-schalter-read-from-ganze-karte.rouge.test.js (1 rouge) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

