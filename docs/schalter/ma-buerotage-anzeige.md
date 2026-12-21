# `ma:buerotage_anzeige` — le Mitarbeiter voit ses Bürotage confirmés

**État livré : AUS.** Train 45, T45.3 (P60 b), partie client. La partie serveur est la migration
`20261119100100_p60b_buero_ma_eigene_tage.sql` (M6.a-mig), déjà en prod : la part « ma » de `state:buero`
donne au Mitarbeiter ses jours CONFIRMÉS, réduits à `{ id, maId, datum, geprueft }`.

| | Lecture de `state:buero` par le Mitarbeiter | Profil (Stunden) | Urlaubskonto du Mitarbeiter |
|---|---|---|---|
| **AUS** | comme aujourd'hui : pas « en part » (`kvEigen.eigenSchluessel`), la RLS rend 0 ligne, la liste reste `[]` | pas de bloc Bürotage | aucun jour Büro (diffère de celui du bureau) |
| **AN** | « en part » : ses jours confirmés | bloc « Bestätigte Bürotage » DANS la carte « Urlaub & Stundenkonto » : la date seule (QCM W1I.3) | compte ses jours Büro comme le bureau : un Urlaub posé un jour Büro confirmé est rendu (« verdrängt ») — **égal** au compte du bureau |

L'effet sur l'Urlaubskonto (signalé par M6.a-mig) est VOULU : sous AN, le Mitarbeiter lit le même solde
que la Verwaltung, qui lit déjà la ligne entière. Les autres lecteurs de `state:buero` côté MA
(`useUrlaubVorschau`) suivent de la même façon.

Ce qui ne change pas : la Dispo et le Lohn. Le chemin « en part » est le même que celui des autres clés
à part (`state:verf`, `state:wa`…) : si la ligne entière est lisible, elle est prise entière. À vérifier
au R9 staging : la Verwaltung (VerwaltungBereich) lit `state:buero` sans changement sous AN.
Note : avant le chargement de la carte des clés, la clé vaut AUS ; la lecture suivante (le profil relit
`state:buero` quand le compte Urlaub change) passe en part.

## Fichiers
- `src/lib/buerotageAnzeige.js` (neuf) — la clé.
- `src/lib/kvEigen.js` — `eigenSchluessel` : `state:buero` en part sous AN seulement (même nombre de lignes).
- `src/modules/maDesign2/stunden/Stunden.jsx` — le bloc, dans la carte Urlaub (les lignes de mise en page ne bougent pas).
- `src/modules/maDesign2/stil.js` — `.mx-q-buero` (jetons seulement).
- Non touché : l'ancien écran `MaStunden` d'App.jsx (fichier épinglé), qui porte déjà son bloc W1I.3.

## Bancs
- `src/__tests__/t45-p60b-client/buerotage-anzeige.test.js` — clé, porte de lecture, Urlaubskonto AUS/AN contre le bureau, montage.
- `src/__tests__/t45-p60b-client/buerotage-r9-browser.test.jsx` — le vrai Stunden, 390/1280, AUS/AN.
- Serveur : `src/__tests__/t45/p60b-buero-ma-part-pglite.test.js` (M6.a-mig).

## Allumage / retour
`read_from["ma:buerotage_anzeige"] = "an"` ; retour : retirer la clé. Aucune migration de plus, aucune donnée.
