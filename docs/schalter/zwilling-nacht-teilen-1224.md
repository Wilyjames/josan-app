# zwilling:nacht_teilen_1224 — le résultat de la répétition, gardé par le serveur pour tous (compte 4, ZWILLING-SMART-3, 24.12.2026)

**Clé** : `read_from["zwilling:nacht_teilen_1224"] = "an"`. Lue par `src/modules/zwillingNacht/schalter.js` (`nachtTeilenAn()`) et par le serveur (`zwilling_nacht_teilen_an()`, migration 20261224008800). Ne compte que si `zwilling:nacht_probe_1224` est « an ».
**Profil** : qui voit déjà le Wochenplan (`ansicht.plan`, vérifié par le serveur). Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → le serveur ne rend rien et ne garde rien ; chaque appareil calcule pour lui, comme avant. SQL : `update public.app_config set value = value - 'zwilling:nacht_teilen_1224' where key = 'read_from';` Inverse de la migration : `supabase/rollback/20261224008800_zwilling_nacht_teilen_1224_inverse.sql`.

## L'ordre du Chef
- 24.12.2026, 15:47, concept accepté à 16:05 : « la nuit il simule demain et la semaine, le matin la solution est prête » (T3). Mesure et avis de SRV2 (`prets/SRV2-NACHT-SERVEUR.md`) : le calcul ne tient pas d'un seul trait sur le serveur ; d'abord le partage.

## Ce qu'elle change
- Le premier bureau qui ouvre la Lage calcule ; son résultat est gardé par le serveur. Les autres appareils ont la phrase « Für morgen liegen 4 Ersatzpläne bereit. » tout de suite, avec l'heure du calcul, avant leur propre calcul.
- Au moment d'une panne, un appareil qui n'a pas calculé peut dire « der Ersatzplan hält seit der Nacht » grâce à l'empreinte gardée.
- Ce qui est gardé : les comptes et, par panne, une empreinte courte. Aucun nom, aucun geste, aucune phrase : le serveur ne garde que ces champs (essai PGlite).
- Coût : une lecture par ouverture de la Lage ; une écriture seulement quand le résultat diffère de celui qui est gardé. Aucun calcul, aucune tâche de nuit, aucun message.

## Ce qu'elle ne fait pas
- Si personne n'ouvre un bureau, rien n'est calculé : ce n'est pas encore la nuit sans appareil. Les tranches sur le serveur (avis de SRV2, point 3) ne sont pas faites.
- La semaine et « Schon ausgefallen » ne sont pas partagés.

**Empfehlung: an**, après la pose de la migration 20261224008800 et un regard sur l'écran réel.

Banc : `src/__tests__/zwilling-nacht-1224/teilen-pglite.test.js` (clés, droits, rien de libre, inverse), `src/modules/zwillingNacht/__tests__/teilen-1224.test.jsx`.
