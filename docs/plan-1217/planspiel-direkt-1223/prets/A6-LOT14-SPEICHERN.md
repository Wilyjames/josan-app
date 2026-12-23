# A6 · lot 14 · Material, Unterkunft, QM : remplir et enregistrer

- Branche `c4/app-a6-leitung-1223`, sha `c04bc54ccbc50696b953f1353429c421f83ca69a`. Aucune clé, aucune migration.
- **Méthode** : 25 formulaires et gestes remplis dans l'app montée (monde inventé), avec un serveur qui refuse (403), en panne (500) ou coupé, puis normal, puis page rechargée. Tous les formulaires n'ont pas eu les trois pannes ; le 403 et un envoi normal ont été joués partout, sauf la ligne de matériel de la semaine.

## Trouvé et corrigé (4)
1. **Serveur en panne : l'écran annonçait un échec pour une donnée gardée.** Unterkunft et Material : la saisie était bien gardée et partait après, mais le formulaire restait ouvert avec un texte technique. Cause : la trace au Verlauf tombait, et le geste avec elle. Maintenant la trace attend sur l'appareil, comme sans réseau. Un vrai refus (403) reste un refus. Vaut pour tous les modules qui attendent leur trace.
2. **Material, message à l'équipe du jour** : refusé par le serveur, le texte disparaissait, la cloche partait et l'écran disait « gesendet ». Maintenant le texte revient, et rien n'est annoncé.
3. **Abweichung** : la « Begründung » de l'évaluation était enregistrée, mais montrée nulle part. Elle se lit sur la fiche.
4. **Mots** : la barre du refus disait « Weitere Daten » pour les Abweichungen, l'Audit et cinq données d'Unterkunft ; elle les nomme. Le refus d'une Abweichung disait « Nichtkonformität ».

## Juste, prouvé
Refus 403 : message visible et formulaire gardé. Après rechargement, la saisie est là : Unterkunft (maison neuve et changée, Belegung, Zuordnung, Vertrag, Kandidat), Material (Artikel, Miete, Verlust, Rückgabe, Storno), QM (Abweichung et ses cinq étapes, Audit). Deux clics ne créent pas de doublon. Page rechargée pendant la panne : la saisie d'une Abweichung reste et part au retour.

## Pas corrigé, à décider
- **Perte réelle : une ligne de matériel tapée dans la semaine.** Sans `fix:plan_funkloch_1223`, serveur coupé ou en panne : la ligne reste à l'écran, ne part jamais, et disparaît au rechargement. Avec la clé, la coupure est réglée ; **la panne 5xx ne l'est pas**. Même chemin que toute la semaine : pour la fenêtre du Wochenplan.
- Disposition : deux envois de messages (App.jsx, lignes 14400 et 14603) disent « gesendet » avant la réponse du serveur, comme le point 2.
- Bureau, serveur en panne : rien ne dit que la saisie attend encore. C'est l'ordre du 16.10 et du 22.10 (pas de barre jaune en ligne) ; pas touché.

**Tests** : 6 542 joués, 20 rouges. 18 sont identiques sans mes changements, 1 était un test à adapter (fait, vert), 1 est passé vert rejoué seul. Ensuite 309 rejoués sur la version finale : 1 rouge, de la base (Gate Sweep ①). Essais du lot : 10, dont 9 rouges avant. Les bancs pglite et la série entière n'ont pas été joués.
**Pas vérifié** : Kaution et Schlüssel, photos et fichiers joints, Ausgabe de matériel (rien en stock dans le monde inventé), Entscheidung festhalten.
