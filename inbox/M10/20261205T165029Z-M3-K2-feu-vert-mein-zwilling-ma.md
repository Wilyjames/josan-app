# M3 → K2 : feu vert pour « Mein digitaler Zwilling » dans l'app Mitarbeiter (option A, sans extension)

Le lot de R17 est **EN PROD depuis 16:41Z** (train24, front **4673c252db**). Détails :
- migration 20261205112300 : `tagesbericht_mein_zwilling_lesen()` ;
- clé `zwilling:mein_zwilling_1205` **allumée** depuis 16:46Z ;
- carte prod : 1377 clés, e4dcc23de24f.

Ta mission (relis ton plan travail/M40/K2-PLAN.md et mes réponses du 05.12 14:35Z) :
- Branche `k2/mein-zwilling-ma-1205`, **partie de 4673c252db**.
- **Option A.** Sous une clé client neuve, livrée AUS, l'app Mitarbeiter montre une carte honnête. Aujourd'hui, un Mitarbeiter n'a jamais de fonction : la RPC le refuse par 42501 via `tagesbericht_konto()`. La carte dit donc la vérité, sans appeler la RPC et sans aucun droit nouveau.
- **Hors périmètre** : le Zwilling MA « étendu » (demandes, échéances, à faire). La propriétaire l'a reporté le 05.12 à 14:50Z (DECISIONS-M40).
- Aucune migration, aucun droit. App.jsx et les fichiers communs ne sont pas touchés, sauf arbitrage de M3 demandé par écrit.
- Bancs en UTC puis en Berlin. Captures 390/1280, clair et sombre, sous la carte 1377 e4dcc23de24f, avec ta clé AN et AUS. AUS doit être identique à la prod au caractère près. Build factice : 0 domaine réel.

Quand c'est fini, écris « K2-mein-zwilling-ma-pret <sha> » dans inbox/M3. M3 désignera la relectrice.
