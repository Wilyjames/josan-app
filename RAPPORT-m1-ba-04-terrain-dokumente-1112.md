# RAPPORT M1.ba-04 · TERRAIN « Documents et échéances » (12.11.2026)

Branche `m1/ba-04-terrain-dokumente-1112`, depuis la prod 33 @8ccb1e3112. Bancs vitest seulement, aucun navigateur.

| Geste | Verdict | Où |
|---|---|---|
| MA dépose un Nachweis (permis, G25, Schulung, A1) EN LIGNE, avec photo ou PDF | MARCHE | ma-profil/ProfilMaquette.jsx `addQuali` → state:qualis ; `accept="image/*,application/pdf"` (le téléphone propose l'appareil photo) |
| MA dépose SANS RÉSEAU, sans fichier | MARCHE | la ligne part en file (`rueckmeldung` → WARTET_TEXT) |
| MA dépose SANS RÉSEAU, AVEC photo | **CASSÉ → CORRIGÉ** | prod 33 : `saveFile` jette (n°416, un binaire n'attend pas), message brut « Failed to fetch », RIEN écrit. Corrigé : la ligne part sans le fichier, marquée `dateiNachreichen`, texte allemand, bouton « Datei nachreichen » (règle K1-OFFLINE de la Krankmeldung, `anhangOderOhneNetz`) |
| Le bureau voit la pièce, la reprend, la valide ou la refuse avec motif | MARCHE | verwaltung/BefaehigungFelder.jsx (`nachweisUebernehmen`) ; verwaltung/repository.js:1276 `dokumentPruefen` (motif obligatoire hors « geprüft », Verlauf, cloche `dok-pruefung:<id>` au MA) |
| Le MA voit la réponse | **PARTIEL → CORRIGÉ** | prod 33 : seule la cloche ; « Meine Nachweise » affichait « gültig » en vert pour une pièce UNGÜLTIG, et rien pour « noch nicht geprüft ». Corrigé : pastille geprüft / unklar / ungültig / noch nicht geprüft + motif de SA cloche (ma-profil/nachweisStand.js, même règle que la Plansperre `dokumentPruefung`) ; registre illisible → aucune pastille |
| Échéance affichée chez le MA | MARCHE | ProfilMaquette « gültig bis », « noch N Tage », « abgelaufen » |
| Alerte avant expiration : pour qui, combien de jours | MARCHE, réserve | verwaltung/repository.js:2610 `dokumentAblaufMelden` : paliers du TYPE (`warnungTage`, défaut [30, 7], réglable ex. [60, 30, 7]) puis « abgelaufen » ; à `dispo:verwaltung` ET au porteur `ma:<id>` (ziel : sa Personalakte), une fois par palier. RÉSERVE : déclenchée au boot d'une session Dispo (App.jsx:1425 `ablaufBootErlaubt`) et à l'écran Verwaltung — aucun cron serveur : si aucun Dispo n'ouvre l'app, pas de cloche. Décision propriétaire (A) |
| Dispo ne peut plus planifier un MA au document obligatoire expiré | MARCHE | verwaltung/logic.js:271 `maPlanbar` (expiré / non contrôlé / unklar / ungültig bloquent ; réglage Funktion × Dokumenttyp, PlansperreJeFunktion.jsx, hotfix 11.11 ; miroir serveur) |

Bancs : `src/modules/ma-profil/__tests__/ba04-dok-nachweis-verdikt-offline.test.js` — ROUGE 4/6 sur la prod 33, VERT 6/6.
Non-régression : ma-profil/* + parcours-006 + preuves p006 (61), 18 autres bancs qui montent ProfilMaquette (109 + 2 expected fail), 5 bancs de langue (30).
Interrupteur : aucun — le correctif ne retire aucun droit et ne réduit rien de ce qu'un profil voit.
