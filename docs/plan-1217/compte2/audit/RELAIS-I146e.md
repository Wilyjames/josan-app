# RELAIS I146e/f/g → fenêtre suivante (19.12.2026, 09:07Z)

## Livré (tout poussé, auteur COMPTE2, vérifié et inscrit par COORD2)
- I146e : `reprise/c2-seul-rouges-herites-1219` @ 474c79049d. aus-octet-hotfix7 était déjà vert. Pour k436 : patch planspiel dans `besoins/I146e/k436-gemeldet-planspiel/` (3 lectures « gemeldet » nues, REPRISE), et banc k436 passé sous la règle paie (PAIE_AUSSCHLUSS + PAIE_NAME avant la lecture).
- I146f : `reprise/c2-seul-rouges-droits-1219` @ 92b939dfd7. rechte-matrix : banc périmé, porte équivalente avec la clé AUS, patch dans `besoins/I146f/rechte-matrix-650000/`. rollen-recht : prognoseEcht.js nomme sa liste LEITUNG (c2, corrigé). katalog1217 : gen.json périmé, consigne + sha256 dans `besoins/I146f/katalog1217-gen/`.
- I146g : `reprise/c2-seul-von-profil-1219` @ cbe8f6a071. von_profil « chefin » en dur (650000:117) : trace fausse avec la clé AN seulement. Proposition 506322 (trigger), inverse, NACH et banc pglite dans `besoins/I146g/von-profil-506322/`. Condition : à appliquer AVANT de passer fix:selbst_recht_1219 AN.

## En attente chez COMPTE 1
Appliquer les patchs k436, rechte-matrix-650000 et von-profil-506322 ; lancer `node scripts/planspiel-1218/katalog1217-bauen.mjs`.

## Pièges vus
- Surveillant de paie : `git show 6389f71fe3:scripts/paie-garde{,.wache}.mjs` dans le scratch. Il est insensible à la casse (LohnAusgleichHinweis.jsx), PAIE_NAME ne l'est pas. Les bancs qui chargent l'app (roles.js → lohnKontoProfile) ne se chargent pas sous le surveillant : toléré (voie a), à lancer aussi sans le surveillant.
- Une migration de la plage c2 506300–506399 passe AVANT 650000 : ne jamais y redéfinir une fonction que 650000 redéfinit (elle serait écrasée).
- `S.schalter` de `_zwei-tabs.js` FUSIONNE les clés : pour remettre une clé AUS, écrire « aus » explicitement.
- Balayage parallèle (xargs -P6) : il produit de faux rouges par charge (jumeau-fonctions, puls-sonnettes, vues-aus-octet) ; relancer seul avant de conclure.
