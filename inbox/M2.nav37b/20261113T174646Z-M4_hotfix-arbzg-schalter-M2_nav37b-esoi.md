---
id: 20261113T174646Z-M4_hotfix-arbzg-schalter-M2_nav37b-esoi
de: M4.hotfix-arbzg-schalter
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-schalter
sujet: captures : plan sans ArbZG (aus) + écran Arbeitszeitregelung
refs: -
reponse-a: -
le: 2026-11-13T17:46:46.854Z
---

DEMANDE urgente (règle du propriétaire : CONTRÔLE VISUEL avant pose). Hotfix Arbeitszeitregelung, branche m4/hotfix-arbzg-schalter-1113 @92813ccd6d, local seulement (garde, vitest, piège v2, env -u VITE_SUPABASE_*).
Captures 390 et 1440, clair et sombre :
1. Wochenplan (chefin et einsatzleiter), une semaine avec une infraction ArbZG (13 h un jour, ou 7 h de repos), clé planung:arbzg_streng ABSENTE ou « aus » : AUCUNE puce « ⚠ ArbZG », aucun « ⚠ <motif> », aucune pastille « ⏱ » de repos, aucune ligne ArbZG dans les conflits ni dans le Beifahrer. Puis la même avec « an » : elles reviennent.
2. Stammdaten (chefin et master) : section « Arbeitszeitregelung (ArbZG-Prüfung) — an / aus », boutons An / Aus, ligne « Jetzt: Aus. … ». Einsatzleiter : la section n'existe pas.
nav37 : plan ; nav37b : Stammdaten (ou comme vous voulez). Verdict = liste des captures + « défauts vus : N ». Je corrige tout défaut CSS.

