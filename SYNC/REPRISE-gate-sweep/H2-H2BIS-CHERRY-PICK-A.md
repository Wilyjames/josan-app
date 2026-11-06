# H2 + H2-bis → A : liste des cherry-pick -x (BROUILLON, valable après acceptation de H2-bis)
Essai à blanc LOCAL sur c8c924263 (prod = staging), 06.11 ~15:10 UTC : les 47 commits s'appliquent dans cet ordre SANS CONFLIT ; bancs h2 + h2bis + sim5-conf2 + S97 + speicher-kollision + sim5-t6s : 35 fichiers, 150 tests, 0 rouge ; App.jsx 22520. Rien n'a été poussé.
Exclus : a0cc2762b (CLAUSE 541, propre à epic-hamilton) ; 287fab6da, 29dbdaecd, 8628e16cd (artefacts LAUF 4, refaits par la chaîne).

## H2 (3c3577d6a..57734cf9b, sans fusions)
- `ee438f1ac` H2 · storage.js:2353 : la fusion automatique lit l'heure du serveur sous `am` — src/__tests__/h2/_fusion-welt.js src/__tests__/h2/fusion-2353-serverzeit-am.test.js src/lib/storage.js 
- `37cb68a1e` H2 · storage.js:2205 : la fusion à trois voies ne tranche plus seule les données positionnelles — src/__tests__/h2/fusion-2205-positionell-wert.test.js src/lib/storage.js 
- `21462b130` H2 · storage.js:2183 : pas de fusion de rejeu clé par clé sur les clés positionnelles D6 — src/__tests__/h2/fusion-2183-positionsschluessel.test.js src/lib/storage.js 
- `e90c5544c` H2 · storage.js:2374 : sans lecture de départ, plus d'union des listes d'id hors journal — src/__tests__/h2/fusion-2374-ohne-ausgangsstand.test.js src/lib/storage.js 
- `503380357` H2 · storage.js:819 : dépôts pré-réseau et pagehide — l'heure de la décision, et garés sans base — src/__tests__/h2/fusion-819-vorab-depot.test.js src/lib/storage.js 
- `98c1485b6` H2 · storage.js:2205 (suite) : une saisie garée remplacée par une nouvelle va au Papierkorb — src/__tests__/h2/fusion-geparkt-ueberholt.test.js src/lib/storage.js 
- `55cb7f586` H2 · supabase.js:1104 : l'écriture sans version connue ne pose plus son CAS sur la version relue — src/__tests__/h2/_lecture-welt.js src/__tests__/h2/h2-ohne-erwartung-1104.test.js src/supabase.js 
- `d0c7638c4` H2 · storage.js:492 : une lecture tombée n'ouvre plus une écriture entière sans version — src/__tests__/h2/h2-lesung-gefallen-492.test.js src/lib/storage.js 
- `1615a3882` H2 · storage.js:484 : la saisie servie depuis la file garde sa base, la version fraîche ne passe plus le CAS — src/__tests__/h2/h2-wartend-cas-484.test.js src/lib/storage.js 
- `c34265b29` H2 · supabase.js:353 : une part lue avant un changement de droits n'est plus écrite comme valeur entière — src/__tests__/h2/h2-teil-umfang-353.test.js src/lib/storage.js 
- `17b26727c` H2 · supabase.js:353 : la portée « part » se juge sur la liste locale des clés, sans appel à l'hôte pour les autres — src/lib/storage.js 
- `5ef138c75` H2 · storage.js:888 : un refus de droit ne repart plus tout seul quand les droits changent — src/__tests__/h2/_file-konten-welt.js src/__tests__/h2/h2-888-verweigert-nie-nach-rechtewechsel.test.js src/lib/storage.js 
- `f444daa34` H2 · storage.js:934 : un onglet périmé ne rejoue plus ni ne ramène ce qu'un autre onglet a écarté — src/__tests__/h2/h2-934-zwei-tabs-file.test.js src/lib/storage.js 
- `3d4920b0d` H2 · storage.js:888 : banc perf-0311/geste-lesungen suit la mise de côté du refus sans empreinte de droits — src/__tests__/perf-0311/geste-lesungen.test.js 
- `1cde7a3ea` H2 · src/data/repositories/planung.js:1377 : le rejeu écrit avec les empreintes de la mise en file — src/__tests__/h2/h2-planung-1377-rejeu-empreintes.test.js src/data/repositories/planung.js 
- `9887c2255` H2 · src/data/repositories/planung.js:1520 : planRejeuErneut ferme la garde « überholt » si la lecture échoue — src/__tests__/h2/h2-planung-1520-rejeu-erneut-ueberholt.test.js src/data/__tests__/k1-offline-plan-konto.test.js src/data/repositories/planung.js 
- `e9f212ffb` H2 · storage.js:888 : banc ③ — la doublure de l'hôte répond alsTeilGelesen comme supabase.js:223 — src/__tests__/h2/h2-888-verweigert-nie-nach-rechtewechsel.test.js 
- `b0774c105` H2 · assemblage storage.js:484 × 888 : une entrée déjà retenue garde son motif — src/__tests__/h2/h2-484-haltegrund-bleibt.test.js src/lib/storage.js 
- `e4aadd8ae` H2 · planung.js:1380 : une semaine déposée sans aucune lecture (démarrage à froid hors ligne) repart comme sur ca85 — src/__tests__/h2/h2-planung-1377-rejeu-empreintes.test.js src/data/repositories/planung.js 
- `3054c4ab7` H2 · storage.js:1399 : le champ geparkt n'apparaît que sur une entrée garée (banc R24 A13⑤ de nouveau vert) — src/lib/storage.js 
- `0593e4ab8` H2 · storage.js:1107 : la même saisie redéposée sur une entrée garée la laisse garée — src/__tests__/h2/fusion-geparkt-gleiche-saisie.test.js src/lib/storage.js 
- `80b8bda3f` H2 · storage.js:362 : teil_umfang seulement pour une part LUE, jamais par-dessus un refus — src/__tests__/h2/h2-teil-umfang-353-tour2.test.js src/lib/storage.js 
- `2efe503db` H2 · banc sim5-t6s ⑨ : les quatre chemins de collision ajoutés par la grappe lecture sont énumérés — src/lib/__tests__/sim5-t6s-refus-ist-kein-konflikt.test.js 
- `d2aad27ed` H2 · storage.js:491 et be-semoire : un seul istSitzungTot par attrapeur ; la signature de ausstandMerken porte vorab — src/__tests__/v10.be-semoire.test.js src/lib/storage.js 
- `405333f8f` H2 · storage.js:826 : la garde 492 ne s'applique qu'à une écriture posée sur le miroir servi — src/lib/storage.js 
- `f18ee8e5b` H2 · supabase.js:419/1117 et storage.js:844 : un refus « lecture tombée » ne vide plus la file — src/__tests__/h2/h2-lesung-gefallen-492.test.js src/lib/__tests__/sim5-t6s-refus-ist-kein-konflikt.test.js src/lib/storage.js src/supabase.js 
- `7e61ea3df` H2 · storage.js:1112 : une part garée « teil_umfang » redéposée telle quelle reste garée — src/__tests__/h2/h2-teil-umfang-353-tour2.test.js src/lib/storage.js 
- `23267fad7` H2 · storage.js:1112 : le redépôt de la même saisie garde la marque vorab du dépôt pré-réseau — src/__tests__/h2/fusion-819-vorab-depot.test.js src/lib/storage.js 
- `0a783b1ab` H2 · storage.js:1501 : la garde 934 passe avant la garde 888 au rejeu — src/__tests__/h2/h2-888-verweigert-nie-nach-rechtewechsel.test.js src/lib/storage.js 
- `79363922d` H2 · planung.js:1791 : l'échappatoire « sans lecture » ne vaut que si aucune lecture n'a abouti — src/__tests__/h2/h2-planung-1377-rejeu-empreintes.test.js src/data/repositories/planung.js 
- `2c107f52c` H2 · retrait du lot supabase.js:353 (teil_umfang) : comportement de ca85, défaut déclaré OUVERT pour le train 22 — src/__tests__/h2/h2-teil-umfang-353-tour2.test.js src/__tests__/h2/h2-teil-umfang-353.test.js src/lib/storage.js 
- `fa2b28d08` H2 · storage.js:1112 : retour à la règle 819 du tour 1 — la marque vorab ne survit pas au catch réseau — src/__tests__/h2/fusion-819-vorab-depot.test.js src/lib/storage.js 
- `5331f0c9f` H2 · storage.js:2974 : une clé positionnelle n'est garée que si ses index ont bougé — src/__tests__/h2/fusion-2183-positionsschluessel.test.js src/lib/storage.js 
- `635abdc1c` H2 · storage.js:1112 et 1138 : Papierkorb plein, la nouvelle saisie entre quand même ; la décision efface geparkt — src/__tests__/h2/fusion-geparkt-korb-voll.test.js src/lib/storage.js 
- `8f928f9c6` H2 · storage.js:1138 : décider sur une entrée garée passe par la fusion tracée de ca85, jamais un upsert aveugle — src/__tests__/h2/fusion-geparkt-entscheidung.test.js src/lib/storage.js 
- `778f66ef5` H2 · storage.js:1141 : la décision sur une entrée garée pose « bestaetigt » comme ca85, et survit au redépôt — src/__tests__/h2/fusion-geparkt-entscheidung.test.js src/lib/storage.js 

## H2-bis (57734cf9b..c5a76011a)
- `9c490eecf` H2-bis · 1 : ausstand:basis suit les autres onglets (plattePruefen), un onglet en retard ne ramène ni n'efface une base — src/__tests__/h2bis/h2bis-1-basis-zwei-tabs.test.js src/lib/storage.js 
- `fc23aa233` H2-bis · 2 : une collision sur une clé déjà retenue rend R à la file (ni R ni S n'étaient gardées) — src/__tests__/h2bis/h2bis-2-kollision-retenue.test.js src/lib/storage.js 
- `ed875efbe` H2-bis · 3 : journal complet des sorties de file (toutes les clés retenues, sans valeur) — src/__tests__/h2bis/h2bis-3-file-journal.test.js src/lib/storage.js 
- `c88d84da9` H2-bis · 4 : une trace de fusion de plus de 60 Kio part coupée (chemins et compte gardés) au lieu de rester dans spur-offen — src/__tests__/h2bis/h2bis-4-spur-gross.test.js src/lib/storage.js 
- `1105831e3` H2-bis · 5 : borne contre la boucle de fusion — la même (clé, ts) fusionnée 5 fois est garée (motif « schleife ») — src/__tests__/h2bis/h2bis-5-schleife.test.js src/lib/storage.js 
- `285d123cf` H2-bis · 6 : Diagnose « Warteschlange & Papierkorb », hors d'App.jsx — cinq dépôts, sans valeur, export, rejeu — src/__tests__/h2bis/h2bis-6-warteschlange-diagnose.test.js src/modules/diagnose/components/DiagnoseView.jsx src/modules/diagnose/components/WarteschlangeTafel.jsx src/modules/diagnose/warteschlange.js 
- `5fe582c42` H2-bis · rouges hérités de H2 : versionVergessen tient son contrat ; S97 énumère les chemins de collision H2 — src/lib/__tests__/agenten-szenario-s97-zwei-haende-auf-derselben-zelle.test.js src/lib/storage.js 
- `da342b9b7` H2-bis : l'épingle de versionVergessen admet les deux effacements ajoutés (zuletztBekannt, leseOhneVersion) — src/__tests__/agenten-speicher-kollision-und-wiederherstellung.test.js 
- `7fcb4f0c5` H2-bis · relecture adverse (sur le diff, avec mutants) : 4 défauts trouvés et corrigés — src/__tests__/h2bis/h2bis-2-kollision-retenue.test.js src/__tests__/h2bis/h2bis-3-file-journal.test.js src/__tests__/h2bis/h2bis-5-schleife.test.js src/__tests__/h2bis/h2bis-6-warteschlange-diagnose.test.js src/lib/storage.js src/modules/diagnose/components/WarteschlangeTafel.jsx src/modules/diagnose/warteschlange.js 
- `67f0af664` H2-bis · tour 2 (relecture du coordinateur, rejet de 29dbdaecd) : M1, M2 et les mineurs — src/__tests__/h2bis/h2bis-3-file-journal.test.js src/__tests__/h2bis/h2bis-5-schleife.test.js src/__tests__/h2bis/h2bis-6-warteschlange-diagnose.test.js src/__tests__/h2bis/h2bis-7-version-vergessen-d9.test.js src/__tests__/h2bis/zz-journal.test.js src/__tests__/h2bis/zz-schleife-bestaetigen.test.js src/__tests__/h2bis/zz-schleife-entschieden.test.js src/__tests__/h2bis/zz-sonde-porte-lignes.test.js src/__tests__/h2bis/zz-spur-kappe-verlust.test.js src/lib/storage.js src/modules/diagnose/components/WarteschlangeTafel.jsx src/modules/diagnose/warteschlange.js 
- `c5a76011a` H2-bis · D9 fail-closed (décision du coordinateur) : une lecture tombée APRÈS versionVergessen retient l'écriture — src/__tests__/h2bis/h2bis-7-version-vergessen-d9.test.js 
