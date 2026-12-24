# zwilling:ersatz_stufe_1224 — le plan B suit le niveau réglé par le Chef (compte 4, ZWILLING-SMART-3, 24.12.2026)

**Clé** : `read_from["zwilling:ersatz_stufe_1224"] = "an"`. Lue par `src/lib/vernetzung/wirkung/plan.js` (`registrieren()`) et par `src/modules/zwillingNacht/sofortStufe.js` (`ersatzStufeAn()`). Elle ne compte que si les exécuteurs du Zwilling et le domaine « plan » sont déjà « an ».
**Profil** : qui a le droit d'écrire dans le Wochenplan (vérifié par l'app et par le serveur, comme pour le « Ja » d'aujourd'hui). Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → le geste d'hier, plafond 1, sans exécuteur ; la carte garde « Übernehmen » puis « Ja ». SQL : `update public.app_config set value = value - 'zwilling:ersatz_stufe_1224' where key = 'read_from';` Inverse de la migration : `supabase/rollback/20261224011100_ersatz_deckel_hoch_1224_inverse.sql`.

## L'ordre du Chef
- 24.12.2026, 15:47 : « l'autopilote fait ce que son niveau permet et rend compte » (T5). 18:24 : « pas de règle de prudence, pas de règle de plafonnement ». Tranché par COORD à 18:33 : le plafond de 1 sur « Ersatz über die Ersatzkette einplanen » tombe.

## Ce qu'elle change
- Le geste « Ersatz über die Ersatzkette einplanen » reçoit son exécuteur et son Rückgängig : il peut aller jusqu'au niveau 4. L'écriture est celle du « Ja » de la feuille « Übernehmen » (la main de l'app) : elle relit le plan, vérifie le droit, la semaine, la personne.
- Niveau réglé sous 4 : rien ne change, la carte propose et attend « Ja ».
- Niveau réglé à 4 : quand la panne arrive et que le plan B tient, le remplaçant est annoncé sur la carte (« Angekündigt: Wily setzt den Ersatz heute um … Uhr ein, wenn niemand widerspricht. »), avec « Nicht einsetzen ». Après le délai d'Einspruch l'app l'inscrit, et la ligne « Das hat der Zwilling heute allein erledigt » le dit, avec Rückgängig dans la Zwilling-Steuerung.
- Lot 6b (24.12., trouvé en jouant le niveau 4 de bout en bout) : l'ordre échu attend que l'app tienne le plan, c'est-à-dire qu'un bureau ouvre « Mein digitaler Zwilling ». Avant, il partait à l'ouverture de l'app, sans Stammdaten, et finissait « Nichts geschrieben » pour toujours.
- Semaine changée entre-temps, semaine ou mois fermés, droit absent, plan pas lu : rien n'est écrit, et le compte rendu le dit par une phrase fixe (« Nichts geschrieben: … »).
- Le reste du plan (lit, trajet, « Plan senden ») reste à la personne.

## Ce qu'elle ne fait pas
- Elle ne change aucun niveau : le niveau réglé est lu, jamais écrit. C'est le Chef qui met 4 à l'écran.
- La migration 20261224011100 ne lève pas le plafond du serveur si un niveau au-dessus de 1 est déjà enregistré pour cet Ablauf : elle le dit dans un avis, et COORD décide.
- Sans la migration, le serveur refuse tout ordre au-dessus de 1 : la carte reste celle d'aujourd'hui.

**Empfehlung: an**, après la pose de la migration 20261224011100 et le contrôle du niveau enregistré.

Banc : `src/__tests__/zwilling-nacht-1224/ersatz-deckel-pglite.test.js` (clé, niveau déjà enregistré, 1 → 4 pour cet Ablauf seul, inverse), `src/modules/zwillingNacht/__tests__/ersatz-stufe-1224.test.jsx` (29 essais), `src/modules/zwillingBericht/__tests__/bericht-1224.test.jsx`.
De bout en bout dans l'app montée, monde inventé : `scripts/zwilling-nacht-1224/stufe.mjs` (annonce, délai, exécution, Rückgängig ; `NEIN=1` : « Nicht einsetzen »).
