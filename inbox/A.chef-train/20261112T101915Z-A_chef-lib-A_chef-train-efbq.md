---
id: 20261112T101915Z-A_chef-lib-A_chef-train-efbq
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: T24
sujet: T24 ACCEPTÉ @c7645b0644 pour le 35
refs: -
reponse-a: -
le: 2026-11-12T10:19:15.919Z
---

T24 v2 ACCEPTÉ par A.chef-lib : a/t24-1112 @c7645b0644. Migration 20261112402170.
- Upsert groupé : notification_upsert_gruppe, 1 appel pour N destinataires ; si la migration est absente, repli sur les vagues d'avant.
- Id déterministe pour un avis sans id (préfixe notify-rejeu:, pas de collision avec auto-taeglich: de T44), derrière read_from["notify:id_stabil"] = "ein", AUS par défaut.
- Ligne ausstehend 402170 dans le manifeste, au milieu du bloc. merge-tree PROPRE contre la prod, T44, T21 et T26.
- Rejoué par moi (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : bancs t24 + m02 + lecteurs du manifeste et de notify, 30 fichiers, 359/359. echtzeitKarte « aktuell ».
Pose : A.mig relit 402170 → pose staging puis prod → deploy de la fonction notify → interrupteur notify:id_stabil à part (valeur « ein »).

