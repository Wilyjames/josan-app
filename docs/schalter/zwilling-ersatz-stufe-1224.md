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
- Lot 6b et 6c (24.12.) : l'ordre échu attend que l'app ait lu le plan ; **n'importe quel écran du bureau ouvert suffit** (la coque prête le plan, `hand/leihe.js`), l'écran de la personne ne change pas. Une seule exécution, même avec trois postes ouverts : la réservation du serveur est obligatoire pour ce geste. Personne ne doit être en train de taper dans cette semaine. Aucun bureau ouvert : l'ordre attend ; après le début de la Schicht il n'écrit plus (« Nichts geschrieben: Die Schicht hatte schon begonnen. »).
- **Délai d'Einspruch (COORD, 20:15)** : 24 h ; sinon il finit au plus tard 2 h avant le début de la Schicht (heures entières, 1 h au minimum). S'il ne reste pas une heure : aucun ordre pour tout ce plan ; « Übernehmen » reste, la Lage montre la carte « Ersatz jetzt entscheiden » devant « Bei dir » (avec `zwilling:schon_ausgefallen_1224`), et l'Einsatzleitung reçoit une cloche par Schicht, sans nom.
- **Lot 6d (COORD, 21:59)** : l'heure dite est l'heure exacte (« um … Uhr »). Le serveur regarde les délais finis chaque minute (migration 20261224013500 ; rien de fini : il sort aussitôt), et l'app se réveille juste après cette minute. Sans la migration : le passage d'avant, toutes les 5 min côté app, 15 min côté serveur ; la phrase dirait alors une heure trop tôt, donc poser la migration avant ou avec le train.
- **La cloche « Ersatz jetzt entscheiden » se retire seule** quand la personne absente ne tient plus la case (ou que la Schicht n'est plus au plan) : un poste du bureau ouvert le voit dans le plan qu'il tient déjà, en 30 s au plus. Aucun bureau ouvert : elle reste jusqu'au prochain.
- **Lot 6f (MA-TELEFON, ordre du Chef de 23:08)** : sur la carte « Ersatz jetzt entscheiden », le bouton doré nomme la personne et agit lui-même (« … einsetzen »). La carte dit ensuite « Ersatz eingesetzt », avec « Zum Wochenplan » et « Rückgängig ». Aucun message ne part : c'est « Plan senden » qui l'annonce. « Ersatzplan ansehen » ouvre la feuille.
- **Lot 6g (même ordre ; clé commune `zwilling:loest_alles_1224`)** : deux autres noms au plus, sur la carte et dans la feuille (« Oder jemand anderes einsetzen »), seulement s'ils couvrent la Schicht aussi bien. Un clic inscrit cette personne ; ce que Wily avait annoncé est retiré d'abord. Pour un véhicule tombé : un autre véhicule, par la feuille « Übernehmen » de l'app. Clé éteinte : un seul nom, comme avant.
- **Retouches de CSS-BUERO et MA-TELEFON (25.12.)** : dans la feuille, quand le plan n'inscrit qu'une personne, le bouton doré dit qui (« … einsetzen ») et l'inscrit lui-même, avec « Rückgängig ». Un véhicule ou plusieurs personnes : « Übernehmen » et sa liste, comme avant. « Ansehen » devient « Ersatzplan ansehen ».
- Semaine changée entre-temps, semaine ou mois fermés, droit absent, plan pas lu : rien n'est écrit, et le compte rendu le dit par une phrase fixe (« Nichts geschrieben: … »).
- **25.12.** : la phrase dit la vraie raison. Avant, un Ersatz en congé ou sans Nachweis valable donnait « Die Woche oder der Monat ist geschlossen » ; maintenant « Der Ersatz darf für diese Schicht nicht eingeplant werden », et « keine Abwesenheit eingetragen » quand l'absence manque.
- Le reste du plan (lit, trajet, « Plan senden ») reste à la personne.

## Depuis les ordres du Chef du 25.12., 13:18 et 14:55 (clé `planung:nur_einsatzleitung_1225` allumée)
- **De façon standard, l'Ersatz est une question** : niveau 3, aucun ordre annoncé, aucun délai. « … einsetzen » et « Rückgängig » restent à tous ceux dont c'est le travail.
- **Niveau 4 réglé exprès** pour cet Ablauf ou pour le Bereich Planung : comme plus haut, annoncé, puis fait. Un niveau 4 seulement hérité ne suffit pas.
- La carte « Ersatz jetzt entscheiden » se montre dès le niveau 3. Elle dit « Wily setzt niemanden allein ein. » ; au niveau 4 elle dit que c'est l'heure qui manque.
- Essais : `src/modules/zwillingNacht/__tests__/nur-vorschlag-1225.test.jsx`. Banc : `stufe.mjs` avec `EILT=1 VORSCHLAG=1`, et avec `AN=planung:nur_einsatzleitung_1225` (niveau 4 réglé exprès).

## Ce qu'elle ne fait pas
- Elle ne change aucun niveau : le niveau réglé est lu, jamais écrit. C'est le Chef qui met 4 à l'écran.
- La migration 20261224011100 ne lève pas le plafond du serveur si un niveau au-dessus de 1 est déjà enregistré pour cet Ablauf : elle le dit dans un avis, et COORD décide.
- Sans la migration, le serveur refuse tout ordre au-dessus de 1 : la carte reste celle d'aujourd'hui.

**Empfehlung: an**, après la pose de la migration 20261224011100 et le contrôle du niveau enregistré.

Banc : `src/__tests__/zwilling-nacht-1224/ersatz-deckel-pglite.test.js` (clé, niveau déjà enregistré, 1 → 4 pour cet Ablauf seul, inverse), `src/modules/zwillingNacht/__tests__/ersatz-stufe-1224.test.jsx` (53 essais), `src/modules/zwillingBericht/__tests__/bericht-1224.test.jsx`.
De bout en bout dans l'app montée, monde inventé : `scripts/zwilling-nacht-1224/stufe.mjs` (annonce, délai, exécution, Rückgängig ; `NEIN=1` : « Nicht einsetzen » ; `EILT=1` : trop tard pour un délai ; trois postes ouverts, un seul écrit).
