# I150d · C2-ALLUMAGE-POST-POSE — peut-on allumer fix:ma_nur_id_1219 et fix:assistent_ma_abwesend_1219 ?

Banc : `scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs` (Chromium réel, aucune requête réseau), monde et carte :
`welt.mjs`. Tête d'essai : `reprise/pose-1218-n-essai` @ 94624ae905.

Arbre jetable : cette tête, plus `reprise/c2-seul-ma-nur-id-1219` @ 14df6423d8. Cette branche contient déjà
`reprise/c2-seul-assistent-ma-1219` @ f083af401d. Le conflit sur `fichenIndex` et `schalterManifest` est réglé par leurs scripts.

## Verdicts

| Clé | Verdict | Pourquoi |
|---|---|---|
| `fix:assistent_ma_abwesend_1219` | **ALLUMER** | Pour le MA, l'assistant ne dit plus de motif (« Abwesend », « Weitere Abwesenheiten gemeldet »), sans nouvelle violation. Pour la Disposition et la GF, la page est identique à l'octet. Clé AUS = l'octet de la tête nue. |
| `fix:ma_nur_id_1219` @ 14df6423d8 | **NE PAS ALLUMER** tel quel | La bande « Mein Zwilling » (raccord7, AN en prod) montre encore à l'homonyme l'item d'Anna « Jetzt zuerst · Schicht bestätigen · Baustelle Nord » : 3 rouges, en UTC et en Berlin. Cet item vient de `useBestaetigung`, qui lit au nom, et `zwillingMa/quellen.js` ne le filtre pas. Les patchs I157 01 et 02 (zones interdites), essayés dans l'arbre jetable, ne le ferment pas. |
| `fix:ma_nur_id_1219` + `reprise/c2-seul-ma-nur-id-quellen-1219` @ 79810f27f9 | **ALLUMER**, sous la condition ci-dessous | Le correctif tient en 2 lignes dans `src/modules/zwillingMa/quellen.js`, hors zone interdite : la liste du circuit de confirmation passe par `ich()` sous la clé. Le banc passe 11/11 en UTC et en Berlin. |

**Condition pour `fix:ma_nur_id_1219` (BESOIN COMPTE 1, lecture seule en prod) :** sous AN, une case du plan sans `maId`
n'appartient plus à AUCUN Mitarbeiter, homonyme ou non. Dans le banc, l'homonyme, dont la case n'a pas de maId, voit
« KW 51 · keine Einsätze ». Avant l'allumage, il faut compter en prod les cases de la semaine en cours et de la suivante qui ont
un nom (`gemeldet`) mais pas de `maId`. Si ce nombre n'est pas 0, ces Mitarbeiter verront un plan vide.

## Mesures (chaque fichier seul, `--maxWorkers=1`)

| Arbre | UTC | Europe/Berlin |
|---|---|---|
| Tête nue (relève `referenz-basis.json`) | 11/11 | 11/11 (sha identiques à UTC) |
| Jetable, sans correctif quellen | 8/11, 3 rouges `maZwilling/homonym` (`an-nur-id`, `an-beide`) | idem |
| Jetable, avec correctif quellen | **11/11**, grep vide | **11/11**, grep vide |
| Jetable, patchs I157 01+02 sans correctif quellen | 8/11, les mêmes 3 rouges | — |

Dans l'arbre jetable, les bancs voisins sont verts en UTC et en Berlin : `assistent-ma-1219` 18/18, `ma-nur-id-1219` 9/9,
`t36/e1-maplan-gleicher-text` 3/3. Sur la branche du correctif : `ansicht-1208` 9/9, `kette-1208` 38/38,
`raccord7-1213` 14/14, `hotfix-kette-1213` 15/15, `d1-premium-1213` 43/43, `lesungen-gebuendelt` 8/8 et
`planspiel-code-vorladen` 20/20, en UTC et en Berlin.

Ce que couvre le banc : 124 rendus, 0 requête, 0 erreur de page, et la porte A61 remplie (faul, hatRecht et meineProfile sont des fonctions).
- Carte PROD exacte : 214 clés. C'est l'extrait de prod (221 clés « an »), moins les 33 clés V2 éteintes, plus les 4 clés V2 que la COORD dit AN, avec raccord7 AN. Les deux clés en sont absentes.
- Réglages joués :
  - prod ;
  - les 5 formes de AUS (clé absente, "aus", "AUS", "", false) ;
  - nur-id seule, abwesend seule, les deux ;
  - pour l'assistant, chacun aussi avec les 3 clés josan: allumées.
- Profils : MA (Anna et son homonyme), Disposition (einsatzleiter) et GF (chefin).
- Écrans : raccord7 MaZwilling, MaPlan (vue empruntée pour le bureau), ZwillingMaFiche et l'assistant (`wissenStellen`).

| Écran / profil | prod | nur-id | abwesend | les deux (+ correctif) |
|---|---|---|---|---|
| MaZwilling · Anna | ∅ | ∅ | ∅ | ∅ |
| MaZwilling · homonyme | autre : Baustelle Nord | ∅ | autre | ∅ |
| MaPlan · Anna | autre : Gleis Zweitanna | ∅ | autre | ∅ |
| MaPlan · homonyme | autre : Baustelle Nord | ∅ | autre | ∅ |
| Assistant · Anna | motif (Urlaub, Krankmeldungen) + autre | motif | autre | ∅ |
| Assistant · homonyme | motif (Urlaub) | motif | ∅ | ∅ |
| MaPlan, ZwillingMaFiche · Disposition, GF | ∅ | ∅ | ∅ | ∅ |
| Assistant · Disposition, GF | motif | motif (identique) | motif (identique) | motif (identique) |

∅ = 0 montant, 0 motif, 0 ville, personne d'autre, 0 bandeau Kopie. Les 4 règles sont vérifiées pour le MA ; pour le bureau,
le banc vérifie montant, motif et Kopie.

## Défauts trouvés qui existaient déjà (sans lien avec les deux clés, identiques sous AUS et sous AN)
1. **Assistant, bureau (Disposition, GF)** : les réponses à « Wer ist heute abwesend? », « Wie steht mein Antrag? » et aux questions voisines
   montrent « Urlaub », « krank » et « Krankmeldungen ». La règle « jamais de motif d'absence, seulement abwesend » n'est donc pas tenue
   côté bureau. Le banc ne fait que relever ce défaut, il ne l'asserte pas.
2. **MaPlan (MA)** : l'en-tête de semaine affiche « 6 Einsätze · 40:30 h ». Il faudrait « Std. », jamais « h ». MaPlan.jsx n'est pas épinglé,
   mais la règle n'a pas été corrigée dans ce lot.

Aucun fichier de paie n'est lu, importé ni ouvert par ce banc. Le banc ne modifie aucun fichier épinglé ni aucune zone interdite.
