# zwilling:nacht_woche_1224 — le Zwilling répète aussi les six jours après demain (compte 4, ZWILLING-SMART-3, 24.12.2026)

**Clé** : `read_from["zwilling:nacht_woche_1224"] = "an"`. Lue par `src/modules/zwillingNacht/schalter.js` (`nachtWocheAn()`), nulle part ailleurs. Ne compte que si `zwilling:nacht_probe_1224` est « an ».
**Profil** : qui voit déjà le Wochenplan. Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → la ligne ne parle que de demain, comme avant. SQL : `update public.app_config set value = value - 'zwilling:nacht_woche_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026, 15:47, concept accepté à 16:05, point 2 : « la nuit il simule demain et la semaine » (prets/SMART-ZWILLING-TIEF-1224.md, T3).

## Ce qu'elle change
- Sous la phrase de demain : « In den 6 Tagen danach: 50 Ersatzpläne bereit, 8 Ausfälle von Hand zu regeln. » et, s'il y en a : « Für 2 Ausfälle gibt es noch keine volle Lösung. »
- « Ansehen » : un jour par ligne (« Mo., 28.12. · 11 bereit · 2 von Hand »). Seules les pannes sans solution entière sont nommées : c'est ce qu'il faut voir d'avance.
- Le calcul : pour chaque jour, le même appel que pour demain (`probeRechnen` → SIMKERN). Un essai tient l'égalité jour par jour.
- Où il tourne : dans le navigateur, dans le Worker, après que la phrase de demain est à l'écran. Mesuré au banc (monde inventé) : 0,35 à 1,95 s par jour, hors du fil de l'écran. Aucune lecture ni écriture de plus sur le serveur.

## Ce qu'elle ne fait pas
- L'appareil ne garde pas la semaine en mémoire : elle est recalculée à chaque ouverture de la Lage.
- La nuit sur le serveur : faite le 25.12 (migration 20261224017700, avec `zwilling:nacht_server_1224`). La clé est alors aussi lue par la base.

**Empfehlung: an**, après un regard sur l'écran réel.

Banc : `src/modules/zwillingNacht/__tests__/woche-1224.test.jsx`.
