# BESOIN · L5 P-V2-WENN-R3 — une ligne dans `V2_HOSTS` (src/modules/v2/zeit/__tests__/zeit.test.js)

> **CADUC (21.12, reprise n°146)** : la vue L5 monte maintenant ReglerPanel (hôte déjà inscrit) et n'importe plus rien de la V2 ; aucune ligne de L5 dans `treffer`. Cette ligne V2_HOSTS n'est plus demandée.

Demandé par COORD3 (21.12, après le RENDU L5). Pas posé par la fenêtre K-PS-WENN : la règle du compte 3 interdit à une fenêtre de lot de modifier une garde ou un banc de garde (« le code revient au banc, jamais le banc au code »). À poser par qui en a le droit (coordination, au train), comme les lignes « CORRIGÉ-BANC inter-lots ».

## Côté code (fait, branche c3/planspiel-wenn-r3-1221)

Une seule porte vers la V2 : `src/modules/planspiel1215/host/WennR3Ansicht1221.jsx`, quatre cibles, plus aucune autre (clés lues par leur nom dans `lib/schalterKarte.js`). La vue n'est chargée que par `import()` dans `host/innenAnsichten.js#ZUSATZ_ANSICHTEN`, demandé par le moteur des intérieurs seulement quand `wennR3Was` rend l'intérieur `wennr3` (clé `planspiel:v2_wenn_r3_1221` AN + Leitung).

Sortie actuelle de `treffer` pour ce lot (UTC et Europe/Berlin, identique) :

```
src/modules/planspiel1215/host/WennR3Ansicht1221.jsx → ansicht/zwilling/V2Zwilling.jsx
src/modules/planspiel1215/host/WennR3Ansicht1221.jsx → ansicht/V2Vergleich.jsx
src/modules/planspiel1215/host/WennR3Ansicht1221.jsx → ansicht/V2Krise.jsx
src/modules/planspiel1215/host/WennR3Ansicht1221.jsx → ansicht/selbst/KatalogVergleich.jsx
```

## La ligne à ajouter dans `V2_HOSTS` (mot pour mot)

```js
    "src/modules/planspiel1215/host/WennR3Ansicht1221.jsx": ["ansicht/zwilling/V2Zwilling.jsx", "ansicht/V2Vergleich.jsx", "ansicht/V2Krise.jsx", "ansicht/selbst/KatalogVergleich.jsx"],   // L5 P-V2-WENN-R3 (planspiel:v2_wenn_r3_1221) : AUS = vue jamais chargée, rien rendu, rien lu (banc planspiel1215/host/__tests__/wenn-r3-1221.test.jsx ①, UTC + Berlin)
```

Après cette ligne : aucune ligne de L5 dans `treffer`. Il ne reste que celles des autres lots (L6 `gedaechtnisOrtAnsicht1221.jsx`, `ficheVertrag1221.js`, `pupitre/PilotPult.jsx`), déjà en prod.

Pourquoi pas zéro cible côté code : la vue ne peut pas aller sous `src/modules/v2` (là, zeit.test ne la verrait pas), car `V2Zwilling.jsx` atteint la paie (`BueroEcht.jsx → supabase.js → backendFlag.js → lohnEntscheide1111.js`), et la garde `keine-paie` (cliquet) passerait au rouge. Un fichier relais dans v2 serait rouge pour la même raison : `keine-paie` suit aussi `import()`.
