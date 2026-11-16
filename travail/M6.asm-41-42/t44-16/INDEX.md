# t44-16 — 9 fiches de préparation (AUCUN geste)

Source lue : /root/v41b, branche asm/train-44 (le chemin /home/user/v41b n'existe pas ; le worktree asm/train-44 est /root/v41b). Lecture seule, aucun réseau, 2026-11-16.
État prod de départ : les 9 clés sont AUS/absentes (/home/user/bus/travail/M4/controle/LECTURE-HORS-READ_FROM-M4.md).
Bancs : un banc ciblé lancé par fiche (TZ=Europe/Berlin, variables Supabase retirées) — 9/9 verts.

| clé | lecteur principal | envoi/écriture ? | R9 ? | banc (lancé) | manque |
|---|---|---|---|---|---|
| notify.ohne_recht_nur_eigene (read_from, `"ein"`) | supabase/functions/notify/index.ts:241, :398-403 | OUI envoi (avis/push refusés en 403) | OUI | zero-aus-edge-1111/aus04-notify-ohne-recht — 6/6 | — |
| rechte_nur_aktives_profil (ligne app_config, `true`/`an`/`on`/`1`) | migr. 20261031123730 :114-116 (`rollen_von`) ; 20261103120000 :108-113 | OUI indirect (droits de lecture/écriture de toutes les policies + critère notify) | OUI | rechte/c14-nur-aktives-profil-pglite — 11/11 | comptage des comptes multi-profils ; aucun lecteur client |
| schreib_quittung (ligne app_config, `"an"`) | src/data/backendFlag.js:63, :72 ; src/lib/storage.js:2704-2705 ; src/supabase.js:942-960 | OUI écriture (lignes `schreib_quittungen`, file locale sans rejeu) | OUI | s03/s03-schreib-quittung-aktivierung — 6/6 | vérifier migration 20261030400100 posée en prod |
| VITE_RECHTE_RT_SITZUNG (`an`) | src/lib/rechte.js:214 (+123, 165-170) | NON | NON | m2-rechte-rt-1112/rechte-rt-sitzung — 7/7 | — |
| VITE_RECHTE_MA_EIGENE (`an`) | src/lib/rechte.js:60, :155 | NON (localStorage seul) | NON | l-revue-c-1111/pr-ma-l-05-rechte-ma-eigene — 4/4 | comptage droits hors catalogue |
| VITE_DATUM_STRENG (`an`) | src/lib/dates.js:719 (+45, 77, 224, 292-293, 683) | OUI indirect, prudence (monthKey/isoWeek rangent heures et €) | OUI | l-f19-1111/d1-d3-datum-streng — 5/5 | pas de fiche docs/schalter (notice RAPPORT-a-l-f19-1111.md:92) ; comptage des dates JJ.MM.AAAA |
| VITE_LOHN_REVUE_LIB (`an`) | src/lib/lohn.js:1073 (+173, 444, 451, 1074, 1248) | OUI indirect (montants de paie enregistrés après bascule) | OUI | l-revue-c-1111/lohn-schalter-g1-g6 — 5/5 | comptages de preuve (fiche existante) |
| VITE_VERTRAG_KOMMA (`an`) | src/lib/vertrag.js:50 (+57, 123, 278) | OUI indirect, prudence (Soll/congés/AZK) | OUI | mod-lib-1111/k7-k8-vertrag-unterweisung — 8/8 | comptage des textes à virgule |
| VITE_DUPLIKAT_NACH_SPEICHERN (`1`) | src/lib/duplikationFrisch.js:77, :83 ; src/legacy/App.jsx:8538, :8594 | OUI écriture (décalage des magasins app_state attendu ou annulé) | OUI | ext26/duplizieren-nach-speichern — 5/5 | pas de fiche docs/schalter |

## Rappels communs
- VITE_* = variable de BUILD : allumer = build avec la variable + déploiement front ; retour = rebuild sans + redéploiement. Pas de read_from. Les onglets ouverts gardent l'ancien code jusqu'au rechargement.
- Où poser la variable au build : à confirmer (lecture M4 : déploiements depuis wt-paie sans `.env` ; les fiches docs/schalter disent « Vercel → Environment Variables »). Aucune des 6 n'est dans `.env.example`.
- Valeurs : notify = `"ein"` ; rechte_nur_aktives_profil = `true` (pas `"ein"`) ; schreib_quittung = `"an"` (pas `"ein"`) ; VITE_* = `an` sauf DUPLIKAT = `1`.

## Hors des 6 VITE_*
VITE_DIAG_BACKFILL_TABLES (AUS en prod, src/modules/diagnose/backfill.js) et VITE_MA_SCHLANK (AN par le code en prod, src/lib/maSchlank.js) ne font pas partie des 6 VITE_* de ce lot : pas de fiche ici.

## Fichiers
01-notify-ohne_recht_nur_eigene.md · 02-rechte_nur_aktives_profil.md · 03-schreib_quittung.md · 04-VITE_RECHTE_RT_SITZUNG.md · 05-VITE_RECHTE_MA_EIGENE.md · 06-VITE_DATUM_STRENG.md · 07-VITE_LOHN_REVUE_LIB.md · 08-VITE_VERTRAG_KOMMA.md · 09-VITE_DUPLIKAT_NACH_SPEICHERN.md
