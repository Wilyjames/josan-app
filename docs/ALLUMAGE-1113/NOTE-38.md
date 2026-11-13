# NOTE pour le train 38 — deux retraits sortis de C4 (M1.allumage, 13.11 05:40Z)

Mesures : M1, en PROD, sur 60 jours (SQL-LECTURE Q10 et Q11), le 13.11 vers 05:35Z.

## 198 · `stunden_ohne_plan_write` — À REVOIR, avec un compteur serveur sous AUS
- Retrait : les rôles qui ont `plan.write` sans `plan.anlegen` (materialwirtschaft, kraftstoff, fuhrpark, ln_manager) perdent l'écriture des 6 clés d'heures (ist, wa, conf, conf2, durchfuehrung, anwesen). ln_manager garde `wa` (décision n° 18).
- Mesure Q10 : kraftstoff 75, ln_manager 21 et fuhrpark 3 lignes `plan · zugriff_verweigert` ; 1 seule écriture réelle (ln_manager · `plan_zusammengefuehrt`) ; 7 lignes dans d'autres domaines.
- Lecture : ces rôles se font déjà presque toujours refuser. Mais une écriture REST directe d'app_state ne passe pas forcément par event_log. Le chiffre ne prouve donc pas l'absence d'usage.
- Pour le 38 : poser, sous AUS, un compteur côté serveur dans `app_state_dispo_schreib_urteil`. Il compte par rôle et par clé les écritures que le retrait refuserait, sans rien refuser ni rien écrire d'autre. On mesure 7 jours, puis on décide. Il faut aussi vérifier si la seule écriture d'ln_manager (`plan_zusammengefuehrt`) touche une clé d'heures autre que `wa`.

## 197 · `plan:treffpunkt_nur_uk_kraft` — NON tel quel
- Retrait : Einsatzleitung, Teamleiter et les autres planificateurs ne modifient plus le Treffpunkt (restent master, chefin, unterkunft, kraftstoff).
- Mesure Q11 : lignes du journal qui citent le Treffpunkt, par rôle : einsatzleiter 7776, administrator 2387, geschaeftsfuehrung 805, sans rôle 793, ln_manager 71, materialwirtschaft 12.
- Limite : la recherche porte sur le texte du payload. Une écriture de plan qui TRANSPORTE le champ Treffpunkt compte aussi, même si elle ne le change pas. Le chiffre mesure donc les écritures de plan qui portent un Treffpunkt, pas les changements eux-mêmes. Cela suffit à montrer que l'Einsatzleitung est au cœur de ce chemin.
- Décision M1 (05:35Z) : 197 reste en D. Pas de clé au 38 sans un nouveau périmètre. Il faudrait au minimum : garder l'Einsatzleitung parmi ceux qui écrivent, puis mesurer les vrais changements (comparer l'ancien et le nouveau `tp`) avant toute nouvelle fiche.

## Sans-npx · ce qui reste pour le 38 (M1, 06:00Z)
- **Garde `src/__tests__/sondes-garde/sonde-lauf.test.js`, test « aucun vite enfant sauf hors lanceur (SONDE_BASIS) » (l.124-127).** Aujourd'hui, elle ne reconnaît qu'un enfant de la forme `spawn("npx", ["vite"…`. Il faut l'étendre pour qu'elle reconnaisse aussi la forme locale, `spawn("node", ["node_modules/vite/bin/vite.js"…` (et `spawnSync`). On étend la règle, on ne retire rien : la forme npx reste reconnue.
- **Ensuite, et seulement ensuite**, remplacer les 6 `scripts/maquette/team-{breiten,k9-ziele,palette-1920-sombre,palette-porte,porte,taps}.mjs` : `spawn("npx", ["vite", …` devient `spawn("node", ["node_modules/vite/bin/vite.js", …`. Ils gardent leur garde `SONDE_BASIS` sur la même ligne.
- **Preuve :** sonde-lauf vert avant et après. Un témoin rouge prouve que la garde étendue attrape un vite local sans `SONDE_BASIS`. Le banc navigateur des 6 scripts va à nav37.
- **Reste en npx, décision M1 :** wrangler (package.json deploy*, pose-cloud.sh, porte.mjs). Il ne sert qu'au déploiement, que fait M1 hors du piège, et ce n'est pas un banc. Aucune nouvelle dépendance.
- **Encore ouverts :** esbuild (ext31-outbox-chromium.cjs, pas installé en local), portes.mjs (forme épinglée par portes-menage:50), course.mjs (Windows), les .ps1.
