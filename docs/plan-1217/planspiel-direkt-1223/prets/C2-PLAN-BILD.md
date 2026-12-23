# C2-PLAN-BILD · ligne 5 · Teile `bau`, `bsplan`, `bs_alt`

## PRÊT : la première ouverture en deux temps · c2/direkt-oeffnen-1223 @ c642a48f4ae (contient la tête de h96 @ a1829afc77b et les calculs de K2)
Partage avec C2-VITESSE, accepté par COORD2 : à elle ce qui suit un changement (`wellen.js`), à moi l'ouverture sans lecture d'avant.

Dans l'app montée, monde inventé, médiane de 3. « Maintenant » : clés de la production plus `planspiel:fassung_1223` et `fix:v2_fahrzeug_kette_1223`, rien d'autre.

| Clic → | h96 @ 3ed3b0b17dc | mon lot seul @ 172fc29c030 | K2 seul @ 984dfa1a739 | **Maintenant** |
|---|---|---|---|---|
| première image de la ville, 1440 | 16,5 s | 5,3 s | 8,0 s | **5,2 s** |
| tout est lu, 1440 | 17,1 s | 15,6 s | 11,9 s | **11,8 s** |
| première image, 390 | pas mesuré | 6,2 s (un essai) | pas mesuré | **5,1 s** |
| tout est lu, 390 | pas mesuré | pas mesuré | pas mesuré | **11,7 s** |

Les trois premières colonnes viennent d'autres bases et la mesure de K2 avait en plus `planspiel:innen_modell_1222` : l'ordre de grandeur est sûr, pas le dixième.
Zusage d'un autre écran → visible (`direkt-beweis.mjs`, un essai) : 8,3 s, contre 14,9 s avant. La limite de 5 s n'est pas tenue ; la suite est chez C2-VITESSE.

**Rouvrir avec la dernière lecture** (le cas de la production). Processeur du banc freiné 2,5 fois pour s'approcher des durées de COORD2 ; deux réouvertures par version :

| Clic → | h96 en ligne @ a1829afc77b | avec ce lot |
|---|---|---|
| la ville, avec la dernière lecture | 1,9 à 2,1 s | 1,9 s |
| « Direkt » | **32,0 à 32,9 s** | **23,7 s** |
| dont `szenen` | 12,6 s | 6,9 s |
| `profilstand` · `motorenlesen` · `wochenpruefung` | 5,6 · 5,2 · 5,9 s | 2,8 · 2,7 · 1,5 s |

Ici le gain vient des calculs de K2. Les deux temps ne jouent pas : ils servent seulement quand aucune lecture n'est rangée. Ce qui tient encore : tout se calcule sur un seul fil, et `szenen` ne part qu'à 15,6 s, après la chaîne `quellen` → `bau` → Fälle.
Deux suites possibles : montrer les maisons fraîches vers 8 s aussi à la réouverture, le reste gardant l'ancienne lecture avec son heure ; calculer `szenen` dans un Worker (essai de K2 dans `probe.js`).

- **D'abord** : Plan, Mitarbeiter, Baustellen, Fuhrpark, Fahrten, Unterkunft, Material, Kraftstoff, LN, Verwaltung, QM, Anträge, Kommunikation, Sakra. **Ensuite** : Finanzen, Projekte, Geschäftsführung, Statistik, Werkstatt, Fälle, Motoren et le reste.
- Ce qui manque est dit « wird gelesen », jamais 0. Ce premier état n'est ni rangé en base, ni gardé pour la réouverture, ni donné à l'autopilote.
- **Corrigé dans la réunion** : si une lecture tombait entre les deux temps, l'annonce immédiate des pannes (`gibAusfall`) effaçait la liste « wird gelesen », donc un faux 0 possible. Une épreuve le garde.
- État final égal à celui d'un seul passage : 140 valeurs sur 140, direction et Administrator. Aucune clé de paie en plus.
- `planspielFassung`, `planspiel1215/host` et serveur du direct : 3952 tests sur 3952. `direkt-beweis.mjs` vert. Page livrée dans la branche : `pruefen-direkt.mjs` 223/223.

**À poser** : la branche seule. Mon patch de page est déjà dans `seite/` (79c44f35715) et dans la page rebâtie de la tête.
Pas essayé avec `wellen.js`, qui n'est pas encore poussé.
À vérifier par C2-PLAN-DESIGN : une fois tout lu, à 1440, la carte dit « Freigegeben 0/22 » alors que « Bilanz » dit « nicht gelesen ». C'était déjà le cas avant ce lot.
Refaire, dans `scripts/planspiel-direkt-1223/` : `oeffnen-zeit.mjs --dist <dist> --karte <CLES.tsv> --mal 3 [--breite 390]` et `oeffnen-gleich.mjs <CLES.tsv> [--drole master]`.

### Pour COORD4 et K2 : ce que j'ai pris de c4/direkt-h96-tempo-1223
- **Pris** : tous les calculs plus courts (`weltGemerkt` et `kern/merk.js`, `kernMerk`, `leseMerk1223.js`, simkern, optimum, stunde, wirtschaft et les autres Teile), et 7981650dbf0 : `kosten` et `wirtschaft` après `quellen`, avec son épreuve. Ce sont eux qui ramènent « tout est lu » de 15,6 à 11,8 s. Merci.
- **Pas pris** : le découpage en deux temps de K2 (`vorn.js`, `spaet` et `zwischen` dans `lauf.js`, `zweiZeiten`, `vorab`, `unterwegs`) et l'ordre « chemin le plus long », qui vit avec lui. Il n'y a qu'un découpage : `direkt/oeffnen.js`. La ville y arrive plus tôt ; dans celui de K2, les Fälle étaient déjà dans la première image.
- `probe.js` et `tempo.mjs --zwei` visent maintenant `oeffnen.js`.

## Livré avant : les Teile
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

## 23.12.2026 — h96c, étape 1 (réouverture)
- **sha : `dc409eca6a96eba95af6014e707079a1645b7d36`** sur `c2/direkt-oeffnen-1223`, h96c `c8df5beecde` fusionnée.
- Réouverture : ville gardée, puis maisons neuves (`host/plaetze.js`), le reste avec son ancienne heure ; `szenen` dans un Worker ; `einzel` groupe ses lectures.
- Banc 1440 sans frein : maisons neuves 6,2–6,9 s (avant 13,6–16,6) ; complet 12,7–14,2 s (avant 13,6–16,7). 360×780 ×4 : pas encore mesuré.
- 934/934 après réunion, 141 valeurs égales, page 223/223.
- En cours, étape 2 : le moteur entier dans un Worker.

## 23.12.2026 — h96e, étape 2 (le moteur dans un Worker)
- **sha : `258f6fc8ea4fab77583da560f65544130e79191c`** sur `c2/direkt-oeffnen-1223`, h96e `630a1ddafe2` fusionnée. Les deux vagues (C2-VITESSE) passent par le Worker.
- `host/arbeiter.js` (côté écran) ; `direkt/arbeiter/` (côté Worker). Session prêtée sans jeton de renouvellement ; le client du Worker refuse toute écriture ; carte prêtée, jamais lue = rien d'allumé ; fermer = `terminate()` ; Worker impossible = même moteur dans la page, dit dans la console.
- Même résultat : D1, D2, D3 identiques, chefin et master (1,66 million de caractères ; seules les heures de lecture diffèrent).
- 360×780, ×4, réouverture : ville à 3,1–3,4 s ; blocage ensuite 0,9–1,3 s en tout (étape 1 : 17–18 s) ; le plus long 269–272 ms. Le frein du banc ne ralentit PAS le Worker : « complet » 13,5–14,2 s est optimiste pour un téléphone.
- **Pas atteint** : moins de 200 ms par morceau (un ou deux passent au-dessus, quand la page construit la ville : C2-PLAN-DESIGN) ; 3 s dépassées de 0,1 à 0,4 s.
- `assets/` : 376 fichiers, limite 400 (`public/sw.js`).
- Qui ajoute une lecture serveur au moteur : relancer `scripts/planspiel-direkt-1223/lese-rufe.mjs`, sinon le Worker la refuse (r34-lese-aufrufe le vérifie, hors suite par défaut).

## 23.12.2026 — h96f, le moteur attend quand on quitte
- **sha : `92516bdaea9edcc2aadc99f85d2d470049c1d369`** sur `c2/direkt-oeffnen-1223`, h96f `97b98711216` fusionnée.
- `host/halten.js` : quitter le Planspiel laisse le moteur 5 minutes dans son Worker, sans demande au serveur ; au retour, son dernier état, puis seulement ce qui a sonné. Déconnexion, autre compte, autre profil connecté, ou moteur retombé dans la page : arrêté.
- Banc du va-et-vient : `scripts/planspiel-direkt-1223/hin-und-her.mjs` (onglets toutes les 2 s, trois allers-retours, profil, déconnexion). Un seul Worker ; au retour 0 à 53 demandes du moteur (avant : environ 270 à 350, app comprise).
- vitest UTC et Berlin : 6907 verts, un rouge (b6bis, `messen17.mjs`) classé ensuite et vert. r34-lese-aufrufe 5/5.
- **Ouvert, page** : le bandeau dit « Live » quand une source est tombée ; l'hôte la nomme et la fenêtre l'affiche (`ausfall-app.mjs`, 7 rouges à 1440). Morceaux de 200 à 510 ms aux changements d'onglet.

## 23.12.2026, soir — Verlauf, code de forme, deuxième ville (FINI)
- **sha : `ee55aad657d6c9b731a913b69c17a1200b322b0e`** sur `c2/direkt-oeffnen-1223`, h98 `2b19eb5259d` fusionnée. Le lot Verlauf (`1ad8f16676e`) est déjà dans h97d.
- Verlauf : tranches de temps, 6 à la fois, puis seulement la fin (`direkt/verlaufSpeicher.js`, `teile/verlaufRoh.js`). Banc, 20 000 entrées inventées : 5,8 s à l'ouverture, 0,7 s à chaque minute.
- Dernière lecture gardée : code `FORM` dans `host/letzte.js` ; à changer à la main quand la forme de D1, D2 ou D3 change. Aucune épreuve ne le détecte.
- Deuxième ville : `direkt-kern.js#gleich` ignorait déjà l'heure, mais pas `sUhr`, `hUhr` ni les bornes de « die nächste Stunde ». Une ville était donc bâtie chaque minute pour rien. Banc, trois minutes au repos : 5 cadres avant, 3 après. Un vrai changement bâtit toujours une ville ; au plus tard après 15 minutes aussi.
- `arbeiter-gleich` : chefin égal (h97c + lot Verlauf), master égal sur ce sha. `kette` 390 : tout vert sur ce sha ; 1440 : tout vert avant h98.
- Outils nouveaux : `ruhe.mjs` (ce qui change au repos), `minute.mjs` (ce qui tourne à chaque minute), `viele-eintraege.mjs`, `zeitachse.mjs` reconnaît `/stadt`.

### Reste ouvert
- Premier paquet sous 5 s : pas atteint au banc (ville 6,3 s, tout lu 11,7 s avec 20 000 entrées) ; « mes cas » attendent le Verlauf entier. Production : pas mesurée après h97d.
- 360×780 ×4 sous 150 ms : pas atteint (243 ms à l'ouverture, 270 à 370 ms à une nouvelle lecture).
- `tafelR`, `rand`, `lageMass`, `zeitleiste`, et la liste des vingt clics les plus lents : pas faits.
- Une seule horloge pour les mouvements dans les maisons (Pause et vitesse) : pas fait.
- `ausfall-app.mjs` 1440 : un rouge, « Finanzen fällt: das Band der Seite sagt es » (le bandeau dit encore « wird gelesen »).
- `hin-und-her.mjs` : 4 rouges, « nicht gelesen » dans des textes de la ville (Fahrzeit).
- `pruefen-direkt.mjs`, partie navigateur : ne va pas au bout avec mes données d'essai (délai au premier affichage), ancienne page comprise ; à rejouer avec les données de SEITE.
- `kern-seite.test.js` rouge depuis h98 : quatre clés nommées par la page servie manquent dans la liste.
- Vitest hors Planspiel : `keine-quelle-1221` ×4, `b3-qualis`, `stufe-v1` rouges.
- Demandes en double côté écran `state:notif*` et `hinweise`.
- Côté serveur, proposé à C2-VITESSE-SERVEUR : `zwilling_regler_ziel` et `zwilling_frist_wirkung` en un appel groupé, page de `verlauf_seite_brut` plus grande que 500.
