# C2-PLAN-BILD · ligne 5 · Teile `bau`, `bsplan`, `bs_alt`

## LOT SUIVANT, PRÊT : la première ouverture en deux temps · c2/direkt-oeffnen-1223 @ 172fc29c030 (base h96 @ 3ed3b0b17dc)
Partage avec C2-VITESSE, accepté par COORD2 : à elle ce qui suit un changement (`wellen.js`), à moi l'ouverture sans lecture d'avant.

| Dans l'app montée, monde inventé, médiane de 3 | Avant | Après |
|---|---|---|
| Clic → première image de la ville, 1440 | **16,5 s** | **5,3 s** |
| Clic → tout est lu, 1440 | 17,1 s | 15,6 s |
| Clic → première image, 390 (un essai) | pas mesuré | 6,2 s |
| Zusage d'un autre écran → visible (`direkt-beweis.mjs`, un essai) | 14,9 s | 15,3 s : inchangé, c'est la part de `wellen.js` |

- **D'abord** : Plan, Mitarbeiter, Baustellen, Fuhrpark, Fahrten, Unterkunft, Material, Kraftstoff, LN, Verwaltung, QM, Anträge, Kommunikation, Sakra. **Ensuite** : Finanzen, Projekte, Geschäftsführung, Statistik, Werkstatt, Fälle, Motoren et le reste.
- Ce qui manque est dit « wird gelesen », jamais 0. Ce premier état n'est ni rangé en base, ni gardé pour la réouverture, ni donné à l'autopilote.
- État final égal à celui d'un seul passage : 138 valeurs sur 138, direction et Administrator. Aucune clé de paie en plus.
- Tests `planspielFassung` et serveur du direct : 817 sur 817. `direkt-beweis.mjs` vert.

**À poser ensemble** : la branche ET `prets/C2-PLAN-BILD-oeffnen-seite.patch` (page, source du bus), puis reconstruire la page. Sans le patch, la première image montre « Freigegeben 0/22 » et « Bilanz 0/22 » : un faux 0. Avec lui : `pruefen-direkt.mjs` 223/223. Il corrige aussi ces deux faux 0 quand « diese Stunde » tombe en panne.
Fichiers partagés avec C2-VITESSE : `dauerlauf.js`, `antrieb.js`, `buehne.js`, quelques lignes chacun. Pas essayé avec `wellen.js`, qui n'est pas encore poussé.
À vérifier par C2-PLAN-DESIGN : une fois tout lu, la carte dit « Freigegeben 0/22 » alors que « Bilanz » dit « nicht gelesen ». C'était déjà le cas avant ce lot.
Refaire : `oeffnen.mjs --dist <dist> --karte <CLES.tsv> --mal 3 [--breite 390]` et `oeffnen-gleich.mjs <CLES.tsv> [--drole master]`, dans `scripts/planspiel-direkt-1223/`.

PRÊT · bau, bsplan, bs_alt · c2/direkt-bau-1223 @ 7d647f545d0 (remplace e1096e3e8b9) · contient h96 @ 48fd4451927 et c2/direkt-lauf-serveur-1223 @ a7d592a669f. La fusion avec h96 se heurtait sur un fichier du banc (`scripts/r33/boot-bank/pgrest.mjs`, même correction des deux côtés) : réglé ici, version de h96 gardée
À REMESURER par C2-PLAN-ABNAHME (D3). **La limite de 5 s n'est pas prouvée** : `bau` seul ne suffira pas, voir « Ce qui reste ».

## À poser vite : un défaut de la fenêtre de lecture (`direkt/leseFenster.js`)
Quand `dispoteam/teamBuendel.js` se posait par-dessus pendant un passage, la fenêtre fermée restait en place. Elle resservait alors à toute l'app des réponses gardées jusqu'à 15 s, sans plus entendre le temps réel. Corrigé, avec un test. Fichier de C2-VITESSE-SERVEUR : à relire par cette ligne.
Au même endroit, `v2_erinnerungen_zurueckgezogen` (`stable` en base) comptait comme une écriture et vidait la fenêtre au milieu du passage.

## Relecture par maison
Après un changement, `bau` ne relit que les maisons qui en dépendent (`hilfe/orte.js`). Table inconnue, autre plan ou autre jour : tout est relu. Une maison mal lue est réessayée. L'heure seule (`uhr`, chaque minute) relit tout au plus toutes les 10 minutes : un « seit … » peut donc avoir 10 minutes de retard.
Mesures avec `quellen`, `appstand` et `bau`, réseau simulé 80 ms, comparées à une lecture entière du même état :

| Geste | Maisons relues | bau | Les trois Teile |
|---|---|---|---|
| Zusage, Absage | 14 sur 34 | 3,0 à 3,2 s contre 3,4 à 3,7 | 3,9 à 4,3 s contre 5,3 à 5,8 |
| Fahrzeug | 15 | 2,7 s contre 3,8 | 3,6 s contre 5,9 |
| Rechnung | 4 | 2,0 s contre 3,5 | 2,5 s contre 5,6 |
| Nachricht | 3 | 1,1 s contre 3,4 | 1,1 s contre 5,3 |

18 gestes joués (5 rejoués après la réunion avec h96), tous égaux à la lecture entière ; pas jouables dans ce monde : lits, documents, Signale. Refaire : `node scripts/planspiel-direkt-1223/bau-gesten.mjs <CLES.tsv> --wart 80`.
Aussi corrigé : un message à la Dispo (`state:dispomsgs`) ne réveillait pas `bau`.

## Ce qui reste pour les 5 s
Une Zusage touche les maisons les plus lourdes (Finanzen, Geschäftsführung, Statistik, Werkstatt) : elles comptent les heures confirmées. Le nombre de maisons n'est donc plus le frein.
1. **`haeuser` et `rest` attendent `BAU` en entier.** Décidé et partagé : ouverture ici (en haut), changements chez C2-VITESSE.
2. `mitFicheEintrag` : environ 0,45 s de calcul par passage. Pas touché, il sert aussi la porte de la paie.
3. `statistik/lohnkosten.js` lit les mois l'un après l'autre (6 allers-retours). Pas touché, même raison.

## Égalité avec le script d'origine (lecture entière)
| Teil | Égalité avec le script d'origine | Durée (réseau simulé 80 ms par requête) |
|---|---|---|
| bau | 34 lieux sur 34 ; 31 identiques, 3 avec l'écart voulu n° 1 | 7 à 10 s, contre 39 à 41 s ; avec la fenêtre de lecture du n° 3 : 5,8 s, 83 requêtes |
| bsplan | 6/6 (semaine sans plan), 0/0 ailleurs | 2 ms |
| bs_alt | 6/6 (semaine sans plan), 0/0 ailleurs | 1,6 s contre 6 s |

Trois mondes inventés : normal, semaine sans plan, aucun véhicule. Refaire : `node scripts/planspiel-direkt-1223/gleich-bau.mjs <ausfuhr> <CLES.tsv> --wart 80 [--welt leer|fuhrpark]`. Une bonne part de ces durées est la base du banc, dans le même processus : ce ne sont pas celles de la prod.
`src/modules/planspielFassung` et `c2-direkt-serveur-1223` : 696 tests verts sur 696. Pas rejoué sur cette version : la réunion complète des 71 Teile, et la suite entière de l'app.

## Écarts voulus
1. **Plus aucune paie d'une personne n'est lue.** Finanzen, Geschäftsführung et Statistik prenaient leurs coûts d'une lecture qui charge les taux et le compte d'heures. Ils viennent maintenant de `statistik/baustellenKosten1222.js` (sans taux) : seule entre la somme de travail déjà déposée par Baustelle (`state:lohnkosten`). Si elle manque, la page dit « Kosten unvollständig », pas une somme trop basse. La liste des Kosten à ranger reste identique (25 sur 25). Sur la réunion d'essai, aucun des 71 Teile ne lit plus ces clés.
2. Les Signale de la personne connectée sont lus (demande de C2-PS-INNEN-W1). Le script d'origine reçoit la même personne pour la comparaison.
3. `bsplan` : une Baustelle non lue n'est plus prise pour vide.

Un fichier de l'app change : `host/innen.js`, un paramètre facultatif `leser` pour `innenLesen`. Sans lui, même chemin qu'avant.

## Demandes reçues
| De | Demande | État |
|---|---|---|
| C2-VITESSE-SERVEUR | `gern: ['AS']` | fait |
| C4-ABNAHME-3 (M2) | `uhr` dans `tabellen` | fait ; bau relu en entier au plus toutes les 10 minutes. **Pas fait** : les maisons prennent toujours l'heure de la machine, pas `K.jetzt` |
| C2-PS-INNEN-W1 | `meldungenWer` | fait ; `innenViele.js` (n° 6) pas encore |
| C2-PLAN-PROFILE, C2-ROUGES-SUITE | table de paie dans bau | fait |
| C2-PS-INTERIEURS-3 | bs_alt par `innenViele` | pas pris : il ne lit pas encore les Signale. À reprendre ensuite, le gain serait net pour beaucoup de Baustellen vides |

## Pour les autres
- **C2-VITESSE-SERVEUR** : relire la correction de `leseFenster.js` (plus haut). Point chaud commun, `mitFicheEintrag` (`src/modules/bestaetigung/zellnameFiche.js:81`), environ 0,5 s par passage de bau. Il parcourt toute la carte des Zusagen pour chaque Schicht. Un index par semaine suffirait. Pas touché : c'est la règle des Zusagen, partagée par toute l'app.
- **C2-PLAN-QUELLEN** : `quellen` écrit encore pendant une lecture (`zwilling_messung_beginn`, `netz_wort_memo_1221`, et `zwilling_fakten` juste après). bau seul n'écrit rien.
- **Vos bancs** : `kern-bank.mjs` pose maintenant la personne connectée ; `festeUhr: false` pour mesurer un délai, sinon l'horloge figée fausse les attentes.
