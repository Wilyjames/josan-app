# Banc de RECETTE (compte 4)

Données inventées. Rien ne touche la vraie base. Rien à installer si `node_modules` est là : Chromium et Playwright sont déjà dans la machine.

## Monter
1. Bâtir : `BANK_TMP=<dossier> node bauen.mjs <arbre> <dossier>/dist` (code de sortie 0, sinon l'ancien `dist` reste et on juge du vieux).
2. Ouvrir : `BANK_TMP=<dossier> node offen.mjs --arbre <arbre> --dist <dossier>/dist --karte <CLES-PROD….tsv> --port 4801`. Prêt quand la dernière ligne du journal est `offen` (la première fois : 40 s).
3. Jouer : `curl -s --data-binary @gesten/<x>.js http://127.0.0.1:4801/`. Le corps est une fonction async avec `bank, S, neu, sql, kv, tippe, log`. `S` garde les sessions ouvertes par nom.
4. Tournée : `node rundgang.mjs --arbre … --dist … --karte … --aus <dossier> --teile 2` (186 vues, 7 min), puis `node vergleich.mjs avant/stand.jsonl apres/stand.jsonl avant2/stand.jsonl`.

Un arbre = un dossier `BANK_TMP`, un port. Pour comparer deux arbres à la minute près, copie le même `welt-….tar` : un monde bâti plus tôt a d'autres âges (« 26 Std. », « 2 Std. »).

## Mitarbeiter
`neu("a", "mitarbeiter", 390)` = Enno Sandmark (Schicht aujourd'hui, conducteur avec véhicule). Une autre personne : `neu("b", "mitarbeiter", 390, { person: "pa-ma-01" })` ; `--personen pa-ma-01,…` choisit qui a un compte (sans l'option : 01 Alba, 02 Bruno, 03 Cleo). Alba, Bruno et Enno sont sur la même Baustelle. `scripts/planspiel-abnahme-1222/welt-voll.mjs` a un monde avec Unterkunft. « Rien cette semaine », « nuit avec Unterkunft » et « compte neuf » : à ajouter.

## Faux rouges, à ne pas compter
- 404 `admin-accounts` et toute fonction Edge : pas simulées.
- « nichts blockiert », faits absents, « wird berechnet » : environ 100 faits sont publiés pendant la session ; regarder encore après 20 s.
- « Guten Tag » contre « Guten Morgen », « vor N Min. ».
- Six bancs `*-browser.test.jsx` cherchent un autre navigateur.

## Ce que le banc ne fait pas comme la production
Il ne reprend que les clés « an » et « ein » : 338 valeurs manquent, surtout le rangement (`kvs:…`, `eigen_…`, `dateien`). `offen.mjs` et `rundgang.mjs` remettent la cloche en tables ; sans cela elle s'écrit dans l'ancien magasin et un refus ne se voit pas.
