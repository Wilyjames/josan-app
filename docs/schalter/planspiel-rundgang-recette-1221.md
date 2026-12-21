# planspiel:rundgang_recette_1221

**Clé** : `read_from["planspiel:rundgang_recette_1221"]` = "an". AUS par défaut. Clé **client** seulement (aucune migration, aucune lecture de la base).
Retour : clé absente ou différente de "an" → le Steuerpult tel quel, à l'octet (rendu) ; le morceau du Rundgang n'est pas téléchargé.
Côté écran, n'agit que là où `planspiel:pupitre_1217` est « an » (le Steuerpult sous la ville du Planspiel).

**Profil** : Geschäftsführung (`chefin`) und Administrator (`master`). Andere Profile: nichts.

**Pourquoi** : ordre n°138 du Chef (« tout le concept dans le Planspiel ») ; carte du concept K-PLANSPIEL-CARTE, lot L12 P-RUNDGANG-RECETTE : §3.3, §3.4, §18.1–18.5, §20.1–20.7 n'avaient aucun écran (bancs et documents seulement).

**Ce que fait la clé** : sous le Steuerpult, « Rundgang der Prüfungen », cinq onglets, sur une COPIE (données fictives) :
- « Sechs Versuche » (§3.3) : E1–E6 ; « Jetzt nachspielen » recalcule maintenant par la règle commune V2 (`src/modules/v2/l0/regeln.js`) : valeur attendue, valeur obtenue, date simulée, comparaison faite par le code.
- « Zwei alte Fälle » (§3.4) : H2 (R07, 90 nuits) rejoué ; H1 (R04) non rejoué ici (moteur Personal) : le dernier lauf de recette vaut.
- « 60 Fälle » (§18.1–18.4) : chaque cas, son attendu, son dernier lauf de recette (`src/modules/v2/recette/geprueft.gen.js` : version, date, UTC n/n, Berlin n/n) ; les cas ouverts par un essai se rejouent avec lui.
- « Nachweise je Lieferung » (§18.5) : par livraison, les cas à prouver, combien sont verts au dernier lauf, les pièces à garder.
- « Verweise » (§20.1–20.7) : le relevé des références (`referenzen20.gen.json`, généré par `scripts/planspiel-rundgang-1221/referenzen-gen.mjs` avec le moteur `src/modules/v2/referenzen/referenzen20.js`) et les limites du §20.7.

**Ce que la clé ne fait PAS** : aucune lecture de la base, aucune écriture, aucun envoi ; aucune donnée réelle (seulement les données fictives des bancs) ; aucune paie ; Projekte non touché.

**Rückweg** : `update public.app_config set value = value - 'planspiel:rundgang_recette_1221' where key = 'read_from';` → le Steuerpult d'avant, à l'octet.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**

**Fichiers** : `src/modules/planspiel1215/host/schalter.js` (`rundgangRecetteAn`), `host/pupitre/{Pupitre.jsx, RundgangPlatz.jsx}`, `host/pupitre/rundgang/{Rundgang.jsx, nachspielen.js, faelleDe.js, referenzen20.gen.json}`, `scripts/planspiel-rundgang-1221/referenzen-gen.mjs`.

**Bancs** : `src/modules/planspiel1215/host/pupitre/__tests__/rundgang-recette-1221.test.jsx` (AUS à l'octet, AN : les quatorze parties), pupitre-*, pilot-173-174, en `TZ=UTC` et `TZ=Europe/Berlin`. Captures 390 : `docs/plan-1217/compte3/captures-planspiel-rundgang-recette-1221/`.
