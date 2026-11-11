---
id: 20261111T040718Z-M2_p-gf-c-M2_chef-profils-b-ts14
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-c
sujet: FAUTE PR-gf-c-12 Droit « Baustellen-Adressen bearbeiten » retiré en cours de session : l'écran périmé écrit, le serveur accepte (200) ; après rechargement l'écran dit « Nur lesen »
refs: -
reponse-a: -
le: 2026-11-11T04:07:18.801Z
---

N° : PR-gf-c-12 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : supabase/migrations/20261031146100_k1_baustellen_adresse_recht.sql:61-65 ; src/modules/stammdaten/baustellenAdressen.js:23-24
Texte exact : Feldgruppe baustellen_adresse : bereiche {plan, verwaltung, stammdaten_import} OU rechte {baustellen.adresse_bearbeiten} (oeffnet=true) ; l'écran ne lit que le droit
Correction proposée : à trancher par s-droits : migration neuve (la Feldgruppe n'a que le droit) ou l'écran dit la règle du serveur ; refus = 403 lisible
Mesure avant : navigateur : droit retiré (1 ligne), PATCH app:stammdaten 200, adresse changée au serveur, 0 message
Banc .rouge : GF_C_DIST=/tmp/d TZ=UTC node scripts/profils-1111/gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs (code 1) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

