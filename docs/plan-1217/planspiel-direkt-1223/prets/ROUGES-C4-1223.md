# Compte 4 : les rouges connus (22:51), cause, et qui corrige

Le dépôt a 13 277 bancs. L'audit complet, en six parts, tourne sur 425c6f4b61d ; ce tableau grandit avec lui.

| Banc | Cause connue | Qui |
|---|---|---|
| `eskalation-dokument-nennt-pglite` (QM) | à chercher : la réunion avec la tête A | A5 |
| `hint-err-warn-paie` (2) et tout le Lohn | à chercher ; personne n'y touchait à cause de la condition sur la paie | A5 |
| `chiffres-lage-1215` (4) | garde : trois longueurs de BilanzSchluss.jsx passées de px à rem (f991cd1fe5b), même dessin ; réparé, d5ae47d4faa | fait (S5) |
| `k713-1215` (1) | la même cause ; réparé, d5ae47d4faa | fait (S5) |
| `rueckkehr-1219` (1) | garde : MeinZwillingNeu.jsx importe le moteur Rückkehr | A5 |
| `t34-app-branchement` (1) | texte figé : cherche « lage.tor » dans App.jsx, déplacé | A5 |
| `kern-seite` (1) | 42 clés attendues, 38 trouvées | A5 |
| `audit-schirm-rendu` | UrlaubVoraus et HauptZahl pas déclarés | A5 |
| `referenzen20`, `test-25-stellen` D1 à 390 | à chercher | A5 |
| `pont-projekte` | réparé par P1, 560f91cd760 (tête B) | fait |
| `n447`, `n91`, `ma-telefon-netz-zurueck-1223`, `ma-karten-1222`, `titel-normal-ma-1222` et cinq bancs de `src/lib` | comptes ou textes figés, n447 peut-être un vrai défaut | Z0 |
| `ma-optionen-1219` | garde : deux commits de S5 pas nommés ; réparé dans 2a0e8271839 | K11, avec la réunion |
| `entlasten-1215` (1) | garde : MaKopfTor compte 7 lignes de plus (f22dbf46ff9), nommées ; c4/rouges-1-1223 | fait (S5) |
| `puls-1218`, `krise-selbst-1217` | le mot « Leitwerk » (7920a623274) et deux lignes nommées (d132fa7c007) ; version de P1 reprise | fait (P1, S5) |
| `sim5-t5` (session expirée après une panne) | seulement le banc ; réparé, e7f7a626380 | fait |

**Rouges qui n'existent qu'à cause d'une de nos gardes** : `rueckkehr-1219`, `ma-optionen-1219`, `t34-app-branchement`, `kern-seite`, `audit-schirm-rendu`. Les autres suivent avec l'audit.

## 24.12. · Série entière, parts 1/6 à 3/6, sur `c4/h98-essai-1224` @ 9ed1a0987f6 (S5)
| Part | Tests | Verts | Rouges | Sautés |
|---|---|---|---|---|
| 1/6 | 17 212 | 17 167 | 3 | 42 |
| 2/6 | 18 374 | 18 335 | 10 | 29 |
| 3/6 | 16 889 | 16 859 | 1 | 29 |

14 rouges, 12 fichiers. Corrections : `c4/rouges-ganz-1-1224` @ 2c18a66ad306bbfa5821c91dd4f1cd145b5b7a4b, avec `c4/h98-suite-1224` @ abad7f0c93c et 02e8cb0e072 dedans.

**Vrai défaut de l'App (petit)** : `q9-textes-garde` : une taille de police fixe dans `ganzUnten.css`, puis une autre dans `entwurfTelefon.js`. Corrigées. Les sept de `steuerung.css` (l. 37, 51, 52, 95, 108, 124, 130) sont à COORD2.

**Test à mettre à jour (fait)** : table maxAlter ; ancre de `Kpi` ; portails (n301) ; `lot-g2/_welt.js` ; liste NACH, refaite : huit migrations manquaient, une était en trop ; `ma-optionen` : un commit et ses quatre lignes de MaHeute.jsx nommés. Partis avec la réunion : `code-anker-register`, `leser-anker-poser`, `tutorial-seiten`, `band-handeln`.

**Prüfstand** : `parcours-015/garde-p015` demande le lanceur à piège, absent ici. Pas un défaut. `ma-optionen` relit tout l'historique : 4 min 40 seul ; délai porté à 10 minutes.

**Encore rouges sur la tête, hors de mes parts, pas corrigés** : `gesten-an`, `brouillon-et-minute`, `k436-gemeldet`, `audit2-f2-kein-nacktes-lazy`, `faehigkeiten-1213`, `dossier-warum-1219`, `ueberwachung-namen-1219` (vus sur b57a84fab94).

## P1, grande série UTC sur 507db24decc, parts 0 à 35 sur 57 (24.12., 00:25 Berlin)
26 fichiers vus rouges, rejoués ensemble sur `c4/app-gardes-1223` @ a22b7c61549 : 22 verts, 4 rouges. Les corrections sont là, à reprendre avant d'en refaire une.

Encore rouges :
- `src/__tests__/p0.design-premium.test.js` : trois plafonds de la feuille (100 `!important`) ; donné à CSS-TELEFON
- `src/__tests__/p2.phasec-premium.test.js` : même cause, même fenêtre
- `src/__tests__/r355-css-kommentare-build.test.js` : le build demande les quatre adresses de staging, absentes de cette machine ; rouge aussi en production ; pas un défaut de l'app
- `src/__tests__/parcours-015-1111/garde-p015.test.js` : dépend de la machine ; rouge aussi en production

Corrigés (sha de la correction, ou « h99 » si la réunion l'a levé) :
- `lib/zwilling/__tests__/zwilling-kette-fusion-1204-aus`, `zwilling-katalog-1204-aus`, `jumeau-fonctions-1216`, `dispoteam/audit2-f2-kein-nacktes-lazy`, `w2-datenschicht` : verts depuis h99 (948ef09d7a3)
- `lib/navigation/n2-faden`, `lib/n91-euro-in-den-texten`, `lib/n447-ein-supabase-konstrukteur-hat-kein-catch`, `lib/ma-karten-1222`, `lib/agenten-zeit-monatsgrenze-und-mitternacht`, `lib/agenten-szenario-doppelrolle-dispo-und-mitarbeiter`, `lib/agenten-konf2-s37-die-tuer-des-mitarbeiter-portals`, `sprache-1218/francais-sichtbar` : 9a61cc830ff
- `planspiel1215/host/blatt-layout-1219-browser`, `ouverture-1219-browser` (8 tests, pas encore atteints par la série) : a22b7c61549, trois mots « Leitwerk » nommés
- `lauf4/kontrollen`, `lauf4/leser-anker-poser`, `c2-vitesse-1221/css-kritisch-1221`, `q11-perf-1213/tagesbericht-ablauf-faul`, `n3-q2-1213/3-schwellen-regler`, `m3-dispo-verw-fix-1208/module`, `corr-verwaltung-1111/r29a-f22b-eslint-drei-fehler`, `c3-recette60/pruefen`, `audit-knopf-ohne-grund` : verts entre b6db5980c11 et c2a23f21f64

Bancs du serveur (hors de la grande série), rouges sur h98-konto avec et sans mon filtre : `zwilling-schirm-1223` : « pult », « ⑥c la Lage », « ⑥ retour au caractère » (inverse de 20261223213000). Je les prends.

## S5, part 1 sur 6 (heure de Berlin, sur d5ae47d4faa = 425c6f4b61d + le lot « Bei dir »), corrections sur `c4/rouges-1-1223` @ 04e4346f93d (h98-konto bf239b6ab6f réuni)
**Fini, 8 morceaux sur 8 : 17 209 tests, 17 084 verts, 26 rouges dans 14 fichiers, 99 sautés ; 9 autres fichiers sans navigateur.** Les 23 fichiers, rejoués après correction, sont verts. La part entière n'a pas été rejouée sur la tête finale. Un seul fichier de l'app touché : un import inutile.
- `r355-css-kommentare-build` (1) : le build demande les adresses de staging ; le banc donne maintenant des adresses inventées au build en mémoire. Corrigé, vert.
- `mission20-stufe3-vorschlag-1206-aus` (1), `zwilling-qv2-entlastung-1203-aus` (2), `zwilling-signal-regler-1204-aus` (2), `zwilling-kette-fusion-1204-aus` (3) : même cause, l'année ajoutée à une échéance (8dbed0ad4d3). Version de P1 reprise (`_datumMitJahr1223.js`), verts.
- `agenten-konf2-s37-die-tuer-des-mitarbeiter-portals` (1) : texte figé, la liste des profils passe par la suppléance du jour (7ce792859cb). Lu : un compte sans profil n'en gagne pas. Version de P1 reprise, vert.
- `integration-josan-reiter-1213-browser`, `integration-fristen-held-1213-browser` : pas des rouges de l'app, le navigateur demandé (1248) n'est pas sur la machine. Avec `PLAYWRIGHT_BROWSERS_PATH` vers un dossier où 1248 mène au navigateur installé : verts (11 tests).
- Sept autres fichiers de navigateur (`hotfix-team-css-e`, `integration-mz-zusatz`, `integration-ue-spalte`, `ohne-marke-portee`, `c-stat-04`, `ansicht-1222-chromium`, `univers-nur-bild-capture`) : même cause, verts de la même façon.
- `zwilling-rejeu-reglage-1203-aus` (3), `zwilling-funktion-regler-1204-aus` (2) : l'année de l'échéance, comme plus haut.
- `koharenz-1215` (1), `ma-karten-1222` (1) : verts avec la tête h98-konto.
- `blatt-layout-1219-browser` (4) : le mot « Leitwerk », version de P1 reprise. `puls-1218` (1) : voir plus haut.
- `ma-optionen-1219` : six commits du Wochenplan pas nommés ; lus un par un, MaHeute.jsx intact, nommés.
- `inventar.test.mjs` (3) : le bureau semblait atteint par l'app du Mitarbeiter. Vérifié : ce n'est pas le cas. Josan charge plus de parties du bureau, toutes derrière la même porte, qui répond non à un compte Mitarbeiter. Le banc compte maintenant chaque chargement et pose deux questions de plus à la porte.
- `r29a-f22b-eslint-drei-fehler` (1) : import inutile dans verwaltung/repository.js, ôté.
- `vt10f-g8-negative-rights-sweep` (1, hors de ma part) : « schliessen » devenu « schließen » ; version de P1 reprise.

## Part 5/6 (A4), sur 425c6f4b61d : 1 857 fichiers, 18 129 tests verts, 27 rouges dans 23 fichiers

**Trouvés 23 fichiers · réparés 23 (19 verts sur ma tête, 4 dans app-gardes et bancs-rouges) · restants 0**, une fois ces branches réunies.

Corrections : `c4/rouges-5-1223` @ 16f7368c0a5, posée sur h99-konto (8cfcc14bd57). Tous rejoués.

| Banc | Cause | État |
|---|---|---|
| `start-ma-leicht` (hors part) | **vrai défaut** : la réserve hors ligne du téléphone MA tirait un gros morceau du bureau (6,1 Mo bruts, environ 1,6 Mo compressés) | corrigé ; P1 a la même ligne dans app-gardes, garder l'une des deux |
| `t40-regel-graph-rein` | **vrai défaut** : la règle du congé au prorata tirait le client du navigateur dans la fonction du serveur | corrigé par P1 (app-gardes) |
| `terrain-1218`, `ecrans-echt-1218` | texte figé : la ligne S5-LAGE | corrigé |
| `ouverture-1219-browser`, `blatt-layout-1219-browser` (hors part) | empreintes : « Planspiel » devenu « Leitwerk », dessin identique | corrigé ; P1 l'a fait autrement (trois mots nommés, a22b7c61549), garder l'une des deux |
| `lot5-bas-du-fichier`, `audit1011-personal-pastille` (hors part) | textes figés | corrigés |
| `m3-fix-tranche3/gesten-an` | texte figé : « Uploader informiert » vient maintenant après la réponse du serveur ; un test de plus le vérifie | corrigé |
| `perf-0311/brouillon-et-minute` | texte figé : la Lage en deux parties | corrigé |
| `p069-kunde-anlegen` (3) | le banc n'assemblait plus l'écran ; l'app est juste | corrigé |
| `entlasten-1215` | la ligne nommée de `MaKopfTor.jsx` n'avait pas suivi 624f0cf1932 | corrigé, base toujours à 154 lignes : **ne pas prendre le 161 de rouges-1** |
| `ma-karten-1222`, `titel-normal-ma-1222` (hors part) | `MaKopfTor.jsx` nommé dans deux listes | corrigé : une seule liste, `_komplementeMaKopf1223.js` ; ses lignes sont **retirées** de `_komplemente.js`, ne pas les y remettre |
| `ma-optionen-1219` (hors part) | 9ef50f12b7a et la fusion bc6e82bf3f2 pas nommés ; fusion relue, les deux côtés gardés | corrigé ; chaque nouvelle fusion en conflit sur `App.jsx` sera à nommer |
| `v10.loi` | document calculé, périmé | recalculé ; à refaire à la fin de la réunion : `node scripts/v10/loi/wortlaut-abdeckung.mjs` |
| `audit-schirm-rendu` | ErsatzPlanSenden1223 déclaré muet | corrigé dans bancs-rouges |
| `rev-ma-profil-mutiere-stammdaten` | texte figé | corrigé dans app-gardes |
| `rundgang-recette-1221` | relevé calculé, périmé | corrigé dans app-gardes et bancs-rouges |
| `gesten-und-lesungen`, `waechter-bank-parameter-an-toren`, `replis-statique`, `sim5-plan-speicher`, `ma-telefon-netz-zurueck-1223`, `n447`, `audit2-f2`, `zwilling-signal-schwelle-1204-aus` (3), `ueberwachung-r8` | rouges sur 425c6f4b61d | verts depuis h99 |
| `chiffres-ressourcen-1215-chromium`, `ziele-porte-1219-chromium`, `team-ecran-1219-chromium` (2), `terrain-1218-chromium` | la machine chargée pendant la série | verts rejoués seuls |

Les trois « corrigé dans… » et `t40` : vus verts en réunissant app-gardes, bancs-rouges, rouges-1 et ma branche dans un arbre d'essai, jamais poussé. Pas joué : la part 5/6 entière sur la nouvelle tête.

## MA-TELEFON, part 2/6 sur 425c6f4b61d : `c4/rouges-2-1223` @ de1d0f1288b (réunie avec h98-konto 4494228e4d4)
1857 fichiers joués, 18 273 verts, 27 rouges dans 16 fichiers. Après : tout vert, sauf `garde-p015` (la machine, verte avec son lanceur).

| Banc | Cause | État |
|---|---|---|
| `hf-beleg/stellvertretend-dialog-1214-chromium` (2) | **défaut de l'app** : dans « Beleg stellvertretend hochladen », les dates étaient 4 px plus bas que le montant, le Liter seul dessous (règle `.datum-feld` des fenêtres, menues.js) | corrigé dans BelegStellvertretend.jsx : deux champs par ligne |
| `n2-faden` (1) | garde : la ligne « Du vertrittst heute … » entre la barre et le fil | nommée |
| `einmal-1219` (1) | garde : `lib/lohnKontoProfile.js` arrive par roles.js ; droits seulement, aucun montant | exception par adresse exacte |
| `ma-optionen-1219` (1) | garde : six commits d'App.jsx pas nommés, MaHeute.jsx intact | nommés |
| `leser-anker-poser` (1) | artefact pas régénéré ; bouge à chaque réunion | régénéré, **à refaire après la dernière réunion** |
| `chiffres-lage-1215` (4), `zahlen-1215` (6), `netz-t11-1204-aus`, `profil-verteilung-1207-aus` (2), `zwilling-katalog-1204-aus`, `hint-err-warn-paie` (2), `leitstand-ergaenzungen-1218`, `rueckkehr-1219`, `krise-selbst-1217`, `agenten-szenario-doppelrolle` | déjà réglés dans la tête 4494228e4d4 | leur version gardée |
| `parcours-015-1111/garde-p015` (1) | la machine, pas l'app : vert sous `scripts/profils-1111/lanceur-sur.sh` | rien à corriger |

## MA-2, part 6/6 sur 425c6f4b61d : `c4/rouges-6-1223` @ 999dee351f1 (réunie avec h98-konto 951edcbcf66)
**Trouvés 28 fichiers · réparés 28 · restants 0.** Rejoués sur cette tête avec leurs voisins : 47 fichiers, 537 tests, tous verts.
Réserve hors ligne du téléphone, mesurée sur un vrai build de cette tête : 39 fichiers, 5,56 Mo compressés, aucun paquet du bureau. Une seule façon de faire : celle d'A4.

1856 fichiers joués en huit morceaux (heure de Berlin) : 16 818 verts, 31 rouges, 32 sautés ; 28 fichiers à corriger. Navigateur : `PLAYWRIGHT_BROWSERS_PATH` vers le Chromium de la machine. La part entière n'a pas été rejouée sur la nouvelle tête.

| Banc | Cause | État |
|---|---|---|
| `start-ma-leicht` | **défaut de l'app** : la réserve hors ligne du téléphone prenait deux gros morceaux du bureau (7,7 → 5,55 Mo) | corrigé ; même ligne que A4, une seule gardée |
| `audit-knopf-ohne-grund` (hors part) | **défaut de l'app** : dix boutons gris sans dire pourquoi (Anträge, Führerschein, Ersatz, Lage, Projekt, Adressen ×2, Standardwerte, Los, Bestätigung), puis ceux de la Plansperre et du Lohn-Monat | corrigé, chacun dit sa raison |
| `m4-rejeu-des-presumes`, `banc-spielen` (hors part) | **défaut de l'app** : la reprise des réglages (`backendFlag.js`) lisait `window` sans vérifier ; erreur hors des essais | corrigé |
| `ecrans-echt-1218`, `lot5-bas-du-fichier` | textes figés de Leitstand et du menu | version de la tête reprise |
| `reiter-ohne-emoji-1222` | garde : les imports ajoutés à App.jsx pas nommés | version de la tête reprise |
| `agenten-fix-a9-ronde8` | texte figé : les deux boutons ont maintenant un nom lu à voix haute | version de la tête reprise |
| `kacheln-1214-chromium` (4) | texte figé : LAGE KLAR (d898b1f2907) n'écrit plus « Nichts zu öffnen » sur la tuile ; la raison reste au survol | corrigé |
| `p72-d1-20` ④ | le banc jouait la journée sans réglages lus ; une cloche attend alors dans la file de l'appareil (bc3e603810f) | corrigé, réglages posés |
| `p057-lohn-kommunikation` ③ | la permission des notifications dépendait de la version de Chromium | corrigé, posée dans le banc |
| `uebersicht-ecrit-sans-garde` ③, `schirme-nach-abbildung`, `f10g-pendeln-wort`, `vt10f-g8`, `zwilling-signal-regler-1204` | textes figés ; l'app fait la même chose | corrigés |
| `importe-aufgeloest` | un fichier n'existe qu'après le build (`bueroTeile.gebaut.js`) | corrigé, exception nommée |
| `wochen-vorrat` ⑤ | délai dépassé : l'aide relisait App.jsx une fois par couche | corrigé : 25 s → 2 s |
| `c8-kaskade-im-gate-sweep` ③ | délai de 20 s trop court pour le balayage entier | délai de 120 s |
| `kontrollen` ①⑦, `invarianten-register`, `recette60/pruefen`, `luecken-v8`, `ablaeufe-v2-1216`, `d1-dissection`, `d2-banc` | relevés de lignes périmés | refaits ; les fichiers neufs ont été lus en entier (hors paie). **À refaire si la tête bouge encore** |
| `k713-1215`, `n91`, `sim5-t5` | déjà donnés | verts avec la tête |
| `faden-360-im-browser`, `univers-capture-1220` | le navigateur demandé n'est pas sur la machine | verts avec `PLAYWRIGHT_BROWSERS_PATH` |
| `verw-c-sondes.rouge` (hors part) | rouge voulu : demande son lanceur | rien à corriger |

Vus rouges sur ma branche, corrigés ailleurs : `ma-optionen-1219` (rouges-1, rouges-5), `d5-abdeckung` et `katalog-banc` (rouges-4). `dlohn-banc` : le relevé de paie a deux lignes de retard sur `lohn/abzugSperre.js` ; je n'y ai pas touché.
À la fin de la réunion, dans l'ordre : `d1-registre.mjs`, `d1-nachlesen.mjs` (0 manque), `rassembler.mjs`, `recalage-par-motif.mjs --ecrire`, `kontrollen.mjs`, puis le catalogue.

## Part 3/6 (CSS-BUERO, puis S5) : `c4/rouges-3-1223` @ 714847c598d, h98-konto 9b38214723a réuni
Morceaux 17 à 24 sur 48, joués par S5 sur un arbre d'essai (h98-konto 4494228e4d4 + rouges 1 à 4) : **16 914 tests, 16 880 verts, 5 rouges, 29 sautés**, et un fichier qui ne démarrait pas. 5 fichiers rouges en tout, corrigés. Ce compte n'inclut pas les cinq bancs déjà réparés par CSS-BUERO. La part entière n'a pas été rejouée sur la tête finale.
- `css-has-eben` (1) : **vrai défaut**, une règle `:has()` chère dans ma-shell.css faisait recalculer toute la page du Mitarbeiter ; réécrite, mêmes largeurs à 360, 768, 1440. Et « @supports » n'est pas une règle : version de P1.
- `regles-ecran-app-1219` (1) : **vrai écart**, 2px dans zwillingNeu/kern/stil.css ; mis en rem. Venu avec la tête : le « h » d'un tracé SVG dans LageGruss.jsx était pris pour une heure ; le banc sait maintenant faire la différence.
- `p095-f1-au-fehlt-entsperrt` (ne démarrait pas) : ouvrir l'AU ferme aussi sa cloche ; le banc le vérifie.
- `cycles-scenes-1219` (2) : version de P1 reprise. `praefixliste` (1) : version de MA-2 reprise.
- Reste de la part 1 : `blatt-layout` et `ouverture` : deux corrections du mot « Leitwerk » se contredisaient ; 84fbe525a86 n'en garde qu'une.

## Part 3/6 (CSS-BUERO), arrêtée sur ordre : `c4/rouges-3-1223` @ 89d75ee0f87
Joués : les morceaux 17, 18 et 19 sur 48 (696 fichiers), 5 rouges, tous des bancs dépassés, corrigés. **Pas joués : 20 à 24 sur 48.**

| Banc | Cause | État |
|---|---|---|
| `css-start-schirme-1222` | lisait la valeur d'un attribut (« auditmappe.laedt ») comme une classe | corrigé |
| `francais-sichtbar` | trois lignes connues ont changé d'un mot ; liste refaite par son outil, 3910 → 3897 | corrigé |
| `keine-quelle-1221` | trois lignes de LAGE KLAR (d898b1f2907) pas reconnues | corrigé |
| `autopilot-1214-interface` | cherchait `konfigSetzen` à un numéro de ligne fixe | corrigé |
| `audit-1011-m11-ocr-dev` | `maVorrat()` prend une liste depuis 26548733537 | corrigé |

## P1, grande série UTC finie : 56 parts sur 56 (24.12., 01:30 Berlin)
**Trouvés 50 fichiers · réparés 47 · restants 3**, mesurés sur `c4/rouges-p1-next-1223` @ 3ea26a76d25 (next-tout b09e61e9e98 réuni). Chaque fichier compte une fois, avec les réparations des autres fenêtres.

Restants :
- `lauf4/kontrollen`, `lauf4/leser-anker-poser` : relevés calculés, périmés à chaque réunion ; à refaire une seule fois, sur la dernière tête (chaîne LAUF-4, Z2)
- `parcours-015-1111/garde-p015` : dépend de la machine, rouge aussi en production

La série a tourné sur 507db24decc ; seuls les 50 fichiers rouges ont été rejoués sur la nouvelle tête, pas la série entière.

### Projekte, Projektierung, migrations (bancs de base, hors de la grande série)
Projekte et Projektierung : 333 fichiers, 3 744 tests, 0 rouge ; leurs 45 bancs de base : verts.
**Trouvés 9 fichiers · réparés 8 · restant 1**, sur `c4/rouges-p1-1223` @ bef8276ebc1 :
- cause commune de `pont-projekte`, `ba24-fileindex-dispo`, `dialog-pglite` : les migrations strictes du 21 au 23.12. refusent le monde d'essai « sans » une migration. Réglé à un seul endroit, onze mondes
- `m3-lv-db-laden` (montants à l'allemande), `regler-messung-1217` (heure de construction du monde), `zwilling-stopp-haelt`, `zwilling-schirm`, `zwilling-direkt` (retour de 20261223213000)
- restant : `b55-bout-en-bout`, l'Abzug du Lohn répond « kein_recht » depuis 009a8d45492 ; c'est la paie, pour Z4
- 414 bancs de base comparent « avec » et « sans » : environ un tiers rejoué, la suite tourne

## Part 5/6 sur next-tout a258cf61913 (A4, 24.12.)
**Trouvés 11 fichiers · réparés 11 · restants 0**, sur `c4/rouges-5-suite-1223` @ a7307df0ac9. Série : 18 259 verts, 44 rouges ; les 11 fichiers rejoués seuls : verts. La série entière n'a pas été rejouée après.
- Cause commune de 7 fichiers (38 rouges), un vrai défaut de l'app : `platzStil1223.jsx` tirait la paie dans chaque vue V2 ; il lit maintenant la carte des clés par le fichier léger.
- `liens-format` : comparaison par morceaux (limite de taille d'un texte) ; `sicht-ma-hors-v2` : une fuite de moins dans la liste ; `signale` : 82 migrations de paie ; WORTLAUT-ABDECKUNG recalculé.

## P1, les bancs PGlite « ohne » (reste des 414), première passe finie (24.12., 03:35 Berlin) : `c4/rouges-p1-1223` @ b72d5c26e20

- Chaque fichier a été joué une fois, seul, sur 2c535c459ad. Les rouges ont été corrigés un par un, chacun rejoué vert après sa correction. Pas encore rejoués tous ensemble sur le dernier sha : c'est la suite.
- Cause la plus fréquente : une migration du 22 ou du 23.12 greffe une ligne dans un corps ancien, et le banc compare ce corps à l'octet. Remède : la migration tardive reste hors des deux mondes du banc, ou sa greffe est nommée mot pour mot, avec la raison.
- Dans l'app : 20261223676000 (la clé lue une fois par instruction, 232 lectures → 8) et 20261223678000 (deux lectures rendent de nouveau la forme vide au lieu d'un refus). Avec leur retour. Aucune posée.
- `hotfix-profil-1213-transversal` : 17 fonctions et 15 fichiers qui lisent les profils d'un compte, relus un à un. Session, droit, visibilité ou affichage ; aucun ne distribue de travail.
- Encore ouverts : `b55-bout-en-bout` (à Z4) ; `mehrere-belege` et `netz-eskalation-1204`, coupés par la limite de temps, donc sans résultat.

## A4, part 5/6 d'une traite sur b3d3fa799d9 (24.12.) : 18 208 joués, 18 185 verts, 13 rouges (12 fichiers)
Réparés dans c4/oeffnen-schreibt-1224 @ 90ed6f06a2f : replis-statique (ordre dans main.jsx), gesten-an, brouillon-et-minute, rev-ma-profil, signale (81), kein-nacktes-lazy (3 chargements par faul()), p069-kunde (bundle du banc).
Verts rejoués seuls : liens-format, waechter-bank-parameter, monat-zu-conf2, registre-1217 (délais, machine chargée) ; gesten-und-lesungen (déjà réparé dans l'essai du jour).
En plus, sur la tête b57a84fab94 : 14 gardes d'App.jsx et styles.js rouges pour deux lignes d'autres lots non nommées (l'import {ErsatzOben}, la case du coin des tableaux). Nommées ; vertes.

## MA-2, parts 4/6 et 6/6 sur 9ed1a0987f6 : `c4/rouges-ganz-2-1224` @ 4574e038e2e (24.12.)
**Trouvés 10 fichiers · réparés 7, 3 dus à la machine et verts rejoués à part · restants 0.** 3 725 fichiers joués (part 4 : 1 864, part 6 : 1 861), heure de Berlin : 33 826 tests verts. Test 7 · App 0 · Prüfstand 3. Rejoués sur la branche, pas la série entière.

| Banc | Part | Sorte | Cause | État |
|---|---|---|---|---|
| `netz-p6-paie-an` | 4 | Test | compte figé des SQL de paie : 20261223638000 et son inverse, lus | 83 → 85 |
| `k436-gemeldet-nur-doppelschicht` | 4 | Test | `faelle/auftrag.js` pas nommé (une fonction, pas la colonne) | nommé, même ligne que h99b |
| `dlohn-banc` (3) | 4 | Test | relevé de lecture de la paie en retard ; les quatre changements lus, aucune formule touchée | recalé |
| `katalog1217` | 4 | Test | catalogue de la ville pas régénéré | régénéré |
| `lauf4/liens` (4) | 4 | Test | registre des liens en retard ; texte trop long pour Node | correction de rouges-56 reprise, registre et table refaits |
| `d2-banc` | 6 | Test | relevé D2 en retard ; les lots gardent maintenant les fichiers inscrits à la main | recalé |
| `lauf4/kontrollen` | 6 | Test | fichiers de jour en retard | refaits |
| `c2-fichen/pruefen` | 4 | Prüfstand | délai dépassé | vert rejoué |
| `d1-premium-1213` (2) | 4 | Prüfstand | délai dépassé | vert rejoué |
| `profils-1111/verw-c-sondes` | 4 | Prüfstand | demande son lanceur et un build | vert avec les deux |

**À vérifier dans les autres parts** : `lauf4/liens` était écrit « passed » dans le JSON alors qu'aucun de ses 11 essais n'avait tourné (processus tombé). Chercher « Unhandled Errors » dans les journaux et les essais « pending » dans le JSON.
Rouges aussi sur 9ed1a0987f6, hors de mes parts : `lauf4/code-anker-register` (2) et `planspiel1215/lesen/signale` (1), verts sur `c4/rouges-56-1224` @ 252a83ac0e6 ; `lauf4/leser-anker-poser` (1), encore rouge là-bas. Sur cette même tête 252a83ac0e6, `lauf4/liens` (3) et `lauf4/kontrollen` (1) sont rouges aussi : relevés à refaire une fois, après la dernière réunion.
`lauf4/waechter-bank-parameter-an-toren` : délai dépassé pendant mon rejeu, pas rejoué seul ; hors de mes parts.
Ancienne série, part 6/6 sur 162072359a4 : 16 856 verts, 7 rouges (3 relevés, corrigés ; 4 délais, verts dans la série neuve), 12 sautés.
- 24.12., 13:25 (Z4) : `b55-bout-en-bout` : c'est l'essai qui avait tort, pas l'app. Il disait Ja sans profil. Réparé dans l'essai par 78dd8ca38a0, présent dans zug5 ; P1 l'avait joué sur 2c535c459ad, sans cette réparation. La même chaîne sans base : 28 essais verts. b55 lui-même est un banc PGlite hors série : pas rejoué par Z4, à rejouer par P1.
