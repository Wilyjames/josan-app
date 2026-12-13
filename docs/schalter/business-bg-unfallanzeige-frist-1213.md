# business:bg_unfallanzeige_frist_1213 — BG-Unfallanzeige sous 3 jours (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, HAUT 9)** : Arbeitsunfall avec Arbeitsunfähigkeit → BG-Unfallanzeige obligatoire sous 3 jours (§ 193 SGB VII). L'app montrait seulement « BG-Unfallanzeige prüfen » dans le Verbandbuch : aucune règle, aucune cloche, aucun cron.

- **AN** :
  - file : règle `bg_anzeige_frist` (« BG-Unfallanzeige prüfen (Frist 3 Tage) »), propriétaire **Verwaltung**, écran `medizinisch`, **comptée au menu**. Source : le Verbandbuch (`verbandbuch_lesen`, Verwaltung et Lohn seulement ; un refus se tait) → un fait par déclaration non archivée, arbeitsunfähig, sans décision BG ; échéance = jour de l'accident + 3 jours ;
  - serveur (`20261213200200`, pg_cron `n3-bg-frist` chaque jour 06:17 UTC, horloge des gardiens en marche) : cloche à `dispo:verwaltung` dès la déclaration (`wichtig`, `kritisch` après l'échéance) ; dès J+3, cloche `kritisch` à `dispo:chefin` (la GF) ; retirée (jamais effacée) dès que la décision BG est posée ou la ligne archivée.
- **Aucune donnée de santé** dans les textes : ni nom, ni corps, ni Hergang, ni le mot « arbeitsunfähig » — le jour, la Baustelle, l'échéance.
- **AUS** : rien ; le Verbandbuch d'hier.
- **Retour** : `read_from["business:bg_unfallanzeige_frist_1213"]` ≠ « an » ; inverse `supabase/rollback/20261213200200_n3_bg_frist_inverse.sql` (refuse tant que la clé est AN).

Fichiers : `src/modules/arbeitsunfall/bgFrist1213.js`, `src/lib/entscheidungen.js` (`N3_REGELN`), `src/hooks/useC2Quellen.js`.
Banc : `src/__tests__/n3-circuits-1213/c-arbeitsunfall-bg-pglite.test.js`.
