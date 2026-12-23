EN COURS · ligne 46, le chemin de chaque métier (1440 et 390) · c4/direkt-abnahme3-1223 @ 9d48c22fd7f · parcours écrit et joué sur la page à l'arrêt ; **en direct : non fait** (Bauer `haeuser` et page h96 pas encore là)

**Pour toutes les fenêtres qui montent la page de `seite/` avec `muster/` :** elle s'arrête à « Die Stadt wird aufgebaut … » (`Cannot read properties of undefined (reading 'liste')`, echt.js, `const PROFIL`). `muster/d3` ne contient pas `Z_profil`. Remède d'essai : `{"liste":[["gf","<Fall>"],…]}`, chaque profil avec le premier Fall dont `p` contient son code. `Z_zeit`, nommé dans le contrat, manque aussi, mais la page démarre sans lui. Les pièces d'habillage (stadt.json, stadt.webp, logo-gold.png, police, module.json) sont dans `maquette-1222/echt/`.

## Premier passage, 23.12.2026, page V2 (4bd5145d) avec l'exemplaire anonyme

Vu dans le navigateur : 24 maisons de métier (la maison Lohn n'est pas jouée), chaque pièce, et par pièce une chose par état (rouge, orange, vert), en 1440×900 et 390×844, à la souris et au doigt. 0 erreur de page, 0 appel vers un autre serveur. **Ce n'est pas le direct** : les données sont fixes. Aucun geste n'a été envoyé ; seul le premier Handgriff de chaque chose a été ouvert, puis fermé.

Outil : `node scripts/planspiel-direkt-wege-1223/seite-bauen.mjs <bus>/docs/plan-1217 <dossier>`, puis `node scripts/planspiel-direkt-wege-1223/wege.mjs <dossier>/muster.html <sortie> [maisons] [largeur]`.

| N° | Ce qui ne va pas | Où | Pour |
|---|---|---|---|
| D1 | **À 1440×900, les onglets du milieu ne répondent pas au clic.** Une ombre invisible du dessin (`svg.haus-bild`, `overflow:visible`) déborde dessus. Mesuré dans Fuhrpark, Einsatzleitung et QM : 9 onglets sur 18 répondent ; 18 sur 18 à 1280 et à 390. Remède essayé dans la page : `.raumtabs{position:relative;z-index:1}` → 18 sur 18 aux trois largeurs. La liste à droite marche, elle. | presque toutes les maisons | C2-PLAN-DESIGN / COORD2 |
| D2 | Une pièce vide dit « leer » sans dire pourquoi (le champ de la raison est vide). On ne sait pas si c'est « rien » ou « nicht gelesen ». Les autres maisons le disent bien (« Kein Nachweis wartet auf die Prüfung. »). | Projektmanager, Anträge, Verwaltung, QM, Kommunikation, Finanzen, Statistiker, Geschäftsführung, Störungen, Administrator | Bauer `haeuser` (C2-PS-INTERIEURS-3) |
| D3 | « Alles in Ordnung. » dès qu'aucune chose n'est rouge ou orange, même si la même maison écrit « Signale: nicht gelesen » (vu chez Projektmanager). La phrase (`echt.js`, ligne 28) ne regarde pas ce qui n'a pas été lu : contraire à la règle du « nicht gelesen ». | toute maison verte | C2-NICHT-GELESEN |
| D4 | Une chose ouverte n'a pas de Frist, et ne dit pas non plus « ohne Frist » : la ligne disparaît. | Wochenplan, Baustellen, Sakra, LN-Management, Projekte, Fuhrpark (Panne), Kraftstoff, QM, Finanzen, Statistiker, Geschäftsführung, Störungen, Administrator, Zwilling | Bauer `haeuser` ; page (`karteDing`) |
| D5 | Une des cinq questions manque sans un mot (souvent « Was beweist es? »). | Anträge, Kraftstoff, Material, Verwaltung, QM, Statistiker, Geschäftsführung, Störungen, Administrator, Zwilling | Bauer `haeuser` |
| D6 | Des choses ouvertes sans personne « Dran » (Vorschläge, Hände, Gedächtnis) ou sans Handgriff (Störungen, Vorausschau, Hände, Gedächtnis ; Material, Bedarf klären). Une chose ouverte du Gedächtnis dit « Was fehlt? Nichts ». | Zwilling, Material | Bauer `haeuser` |

À savoir, sans que ce soit un défaut : à 390, quatre maisons n'ont pas d'enseigne dans la vue de départ (Mitarbeiter, Kraftstoff, Verwaltung, Kommunikation) ; la recherche y mène. Wochenplan, Projekte, Anträge et Finanzen partagent l'enseigne d'une autre maison ; on y va par l'onglet du haut ou la recherche.

D2, D4, D5 et D6 peuvent venir de l'exemplaire autant que du programme : je les rejoue avec le Bauer `haeuser` avant de les compter comme défauts du direct.

**Non fait :** le direct sur le monde inventé, dans l'app montée ; les gestes jusqu'au bout ; toutes les choses d'une pièce. Partage avec K12 : lui les profils et les droits, moi les lieux et les gestes.
