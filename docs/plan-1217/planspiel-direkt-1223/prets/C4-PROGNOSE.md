FINI · Bauer `kom` + prévisions datées · c4/direkt-prognose-1223 @ 8d844b828b0 · égalité 3/3 · 12 à 31 ms (base du banc)
EN COURS (23.12., ordre de COORD4) · Bauer `zeit` (`Z_zeit` : heures prévues, heures réelles, carburant, registre des prévisions) · C2-PLAN-STUNDE : ne pas le faire, c’est chez moi

## 1. Bauer `kom` → Z_kom
- `direkt/bauer/kom.js` ; égal au script d'origine (joué tel quel dans le test) sur trois mondes inventés : semaine courante, nuit du Nouvel An (KW 53), été.
- **Migration à poser avant** : `20261222188000_planspiel_kom_lesen_1223.sql` (lecture seule, inverse fourni). Cinq tables lues sont fermées à l'app ; sans cette porte, Z_kom est « nicht gelesen ».
- Écarts voulus : aucune date en dur ; règle ou type inconnu garde son code au lieu de tout arrêter ; deux champs de plus : `nichtGelesen` et `dat`.
- **Pour la page (C2-PLAN-DESIGN)** : hors direction, `warn` et `meld` valent `null` (« für dein Profil nicht sichtbar ») ; `n3` vaut `null` si sa lecture échoue. `fensterWarn`, `fensterMeld` et `fensterFest` (seite/kommt.js) ne le supportent pas encore : ne pas ouvrir la fenêtre, dire la raison.
- **Pour tous** : `zwilling_fakten_lesen` ÉCRIT (elle marque « a sonné »). Ne pas l'appeler pour lire en boucle dans un Teil.

## 2. Prévisions datées (clé `planspiel:prognose_datiert_1223`, AUS)
- **Migration** : `20261222188100_planspiel_prognose_datiert_1223.sql` + inverse (les lignes gardées restent). RLS : bureau en lecture, personne n'écrit. Job du serveur : une photographie par semaine, 7 Bahnhöfe × 7, 30, 90 jours, avec les hypothèses.
- Jamais modifiée, effacée ni antidatée (preuve PGlite). Résultat réel = la chaîne mesurée ; une semaine manque : « nicht gemessen ».
- Écran : carte « Festgehaltene Prognosen » sous « Prognose gegen Ist » (formes existantes de l'app, aucun dessin de la ville touché) ; mêmes données dans `Z_kom.dat`.
- La première comparaison à 7 jours arrive moins de deux semaines après la première photographie, à 90 jours environ 14 semaines après elle.

## Preuves
- Bancs voisins : 1979 verts, 1 rouge à moi (index des fiches de clés), corrigé puis rejoué. Gardes : 792 verts, 5 rouges, les mêmes sur la base 339836e4ede (audit-gesten ×2, audit-schirm Lesejournal1222, q9-textes ×2), sans aucun de mes fichiers. Tests du lot en UTC et en Berlin.
- Test « rien en dur » de C2-PLAN-EINSTELLEN joué avec mon Bauer : vert. Build factice : vert, 0 hôte Supabase réel.
- App montée (banc, clé allumée, 1440 et 390) : le serveur prend 21 lignes, la carte s'affiche dans la Lage, 0 écriture, 0 refus, 4 à 6 ms. Vue seule : clair et sombre, rien ne déborde.
- Pas essayé : la vraie base, pg_cron (absent de PGlite), la page `seite/` avec ce Z_kom, le temps réel.
- Corrigé après coup : avec le socle durci (c2/direkt-lauf-1223), `K.alle` range par « id » dès 1000 lignes ; `n3_prognose_ist` n'a pas cette colonne. Le Bauer nomme sa colonne ; contre-épreuve faite. **Tout Teil qui lit une grande table sans colonne `id` a le même risque** : passer `{ ordnung: '<colonne unique>' }`.

## Réserve R1 : FINI. Toute la chaîne sur cinq mondes inventés extrêmes
`scripts/planspiel-direkt-1223/r1-schreibprobe.mjs`, joué dans un arbre jetable : h96 (f032e84fca6) + 20 lots, 59 modules. Pas une épreuve d'égalité : états, valeurs malades, écritures.

| Monde | Aboutis | NaN, « undefined », « Invalid Date » | Durée (banc) |
|---|---|---|---|
| Semaine courante | 59/59 | aucun | 25 s |
| Nuit du Nouvel An (KW 53) | 59/59 | aucun | 17 s |
| Semaine sans plan (dans 75 jours) | 59/59 | aucun | 12 s |
| Aucun véhicule | 59/59 | aucun | 28 s |
| Base sans données | 53/59 | aucun | 4 s |

**Défauts trouvés**
1. **Droits (C2-KONZEPT-RECHTE)** : tous lots réunis, `planspiel_lese_sicht_1223` reçoit 66 clés ; `kv_tabellen_lesen` en refuse plus de 60 (22023). Le contrôle des droits échoue donc en entier, à chaque passage. À faire : découper `p_schluessel` par paquets de 60 au plus.
2. **Écritures pendant une lecture** : le premier passage écrit dans `zwilling_fakten` (6 lignes), `zwilling_messung_beginn` (2) et `netz_wort_memo_1221` (628). Les deux passages suivants n'écrivent rien : pas de boucle sans fin vue ici. La règle 4 n'est quand même pas tenue.
3. **`zwilling_fakten_lesen` n'est pas une porte de lecture** : elle marque les faits comme « a sonné » pour ce compte. La fiche C2-KONZEPT-RECHTE la conseille ; pour la direction, `planspiel_kom_lesen` lit sans écrire (sans titres).
4. Base sans aucun plan : `wochenwelt` dit « nicht gelesen » au lieu de « leer », et cinq modules s'arrêtent avec lui. Prudent, mais pas exact.

**Conflits de fusion** avec les autres lots : `c2/direkt-kern-1223` (`simkern/index.js`) et `c4/direkt-k2-1223` (`fichenIndex.json`, à régénérer par `node scripts/zwilling-fichen-index.mjs`). Ces deux lots ne sont donc pas dans l'essai.

## Réserve R1, suite : `rest`, `verlauf`, `sakra` : FINI, aucun défaut trouvé
Demandé par COORD4. Testés : c2/direkt-rest-1223 @ d29b639bb5a, c2/direkt-sakra-1223 @ 93c7b7b9c83, dans h96 + les lots qui se réunissent (64 modules sur 64 aboutis dans chaque monde).
La chaîne entière produit les entrées ; les scripts d'origine du bus lisent exactement les mêmes. Outil : `scripts/planspiel-direkt-1223/r1-rest-verlauf-sakra.mjs`.

| Monde | `rest` contre rest.mjs | `verlauf` contre f/verlauf.js (75 entrées inventées) | maison Sakra contre s7.js |
|---|---|---|---|
| Semaine courante | 23 658 valeurs, identique à l'octet | 24 valeurs sur 773, toutes l'écart voulu | 1 137/1 137 |
| Nouvel An, 00:30, KW 53 | 22 317, identique à l'octet | 24 sur 776, le même écart | 936/936 |
| Semaine en cours sans plan | 20 368, identique à l'octet | 24 sur 770, le même écart | 82/82 |
| Aucun véhicule | 22 968, identique à l'octet | 24 sur 773, le même écart | 1 137/1 137 |
| Verlauf vide | le script d'origine plante ; le module rend une liste vide | idem | 1 137/1 137 |

- **L'écart du Verlauf** : les entrées `geld` sont fermées (« Lohnbereich »), le script les montrait. Annoncé dans leur fiche.
- **Unterkunft**, sept décisions inventées (en cours, d'un jour, passée, d'il y a plus d'un an, retirée, à venir, sans fin) : cinq égales ; deux différentes comme annoncé (à venir → « zuweisen » ; sans fin → « bewohnt »). Aucune personne deux fois. Le nombre de personnes dans la réponse est juste.
- **À savoir pour la page (C2-PLAN-DESIGN)** : la pièce « Bewohnt » contient aussi une ligne par maison (`domaenen/unterkunft.js:213`, `art: "bett"`, `id: "haus:…"`), même vide. Ne pas écrire le nombre de lignes comme un nombre de personnes : semaine courante, 12 lignes pour 9 lits ou personnes et 3 maisons.
- **Pas essayé** : un Verlauf de plus de 20 000 entrées (`abgeschnitten`), les autres profils que la direction, la vraie base.
- `c2/direkt-optimum-1223` et `c2/direkt-kern-1223` se contredisent dans `simkern/index.js` ; pour l'essai, la version de kern a été gardée aux endroits en conflit.
- `r1-welten.mjs` de K8 garde son nom ; le mien s'appelle maintenant `r1-schreibprobe.mjs`.

## Gardien de la chaîne (tenu à jour) · état du 23.12.2026, essai h96
**Verdict : `c4/direkt-h96-essai-1223` @ 934624dc212 : aucun montant interdit ne sort vers la page (15 profils sur 15 en sortie 0), aucun échec avec des données.**
Outil : `scripts/planspiel-direkt-1223/kette-waechter.mjs` (c4/direkt-prognose-1223 @ 18ba3a9ad3c ou plus récent), à jouer dans la réunion. Arbre : l'essai seul, sans autre lot, aucun conflit.

| Monde (direction) | Finis | Un passage |
|---|---|---|
| Semaine courante | 75/75 | 23,7 s, puis 15,6 et 15,4 s |
| Nouvel An | 75/75 | 19,5 s |
| Sans plan | 75/75 | 15,6 s |
| Aucun véhicule | 75/75 | 21,0 s |
| Base sans données | 31 finis, 5 en échec, 39 non lancés | 7,1 s |

- Aucune valeur malade. Droits vérifiés à chaque passage. Durées du banc, deux essais à la fois. Lectures d'un passage : 418, contre 501 à 997eca7f20e.
- **Les plus lents** : 1er passage `szenen` 4,7 s, `bau` 4,5 s, `quellen` 3,3 s ; ensuite `szenen` 4,1 à 4,3 s, `bau` 2,4 s, `quellen` 1,0 s.
- **Profils** : `chefin` et `master` 75 finis ; les 13 autres 73 finis et 2 « für dein Profil nicht sichtbar » (`einst_pult`, `netzv`).
- **Base sans données** : les cinq échecs disent « nicht gelesen » : `appstand`, `woche` (C2-PLAN-QUELLEN), `einzel` (C2-PS-INTERIEURS-3), `vergangen` (C2-LUECKEN-A), `lnGeld` (K2).

### `kom` et « Invalid time value » (vu par K2)
- **Cause : le banc, pas l'app.** PGlite sans `parsers: { 1082: (v) => v }` rend une colonne `date` comme un horodatage. `kom` tombait dès que `n3_prognose_ist` avait une ligne ; cette table est vide au départ, d'où « par moments ». Prouvé sur le banc : 0 ligne, fini ; 1 ligne, « Invalid time value », `montag` lu « 2026-12-21T00:00:00.000Z ».
- La vraie base ne peut pas rendre ces dates vides : les colonnes sont `not null` (`frist` et `geschlossen_am` peuvent être vides, c'est prévu). `minB(null)` ne levait pas d'erreur : il donnait 1970.
- **À corriger par les propriétaires des bancs** (une option par `new PGlite`) : `skript-bank.mjs:21`, `scripts/r33/boot-bank/welt.mjs:69`, `kern-bank.mjs:39`, `profile.mjs:43`, `ressourcen-kette.mjs:16`, `ressourcen-live.mjs:15`, `wege-live.mjs:10`, `kern-profile.mjs:9`, `zahlen-probe.mjs:13`, `gleich-stunde.mjs:10`, `gleich-lngeld.mjs:10`. `bank.mjs:58` l'a déjà. Mon gardien passe par `skript-bank.mjs` : il ne joue donc pas `kom` avec des lignes `n3`.
- **`kom` rendu solide** (8d844b828b0) : une date vide, mal formée ou « infinity » retire sa seule ligne ; `Z_kom.nichtGelesen` dit combien. Test avec six mauvaises formes et avec la base du banc (« infinity ») ; 8 tests verts en UTC et à Berlin ; l'ancien code échoue au nouveau test.
- **Page** (bus f9e61230ae8) : « Vorhersage gegen Ist » dit en haut ce qui n'est pas lu. Vu à 1440 et 390, sans débordement.

### Ce qui sort vraiment vers la page : aucun montant interdit
Épreuve : `kette-waechter.mjs … geld <profil>`. La vraie scène de l'hôte (`host/buehne.js` + `host/antrieb.js`) parle à une fausse page, et chaque message envoyé est fouillé. Sorties : 1 = un montant interdit, 2 = rien à trouver avant le filtre (épreuve vide), 3 = l'hôte n'envoie rien.
- 4 à 7 endroits avec un montant avant le filtre chez les 13 profils sans le droit, 0 après. `chefin` et `master` les voient, comme dans l'app.
- Épreuve de K12 reprise : le paquet complet de la direction, passé au filtre de chacun des 13 autres profils : aucun montant.
- Permis, donc pas compté : « Vorschlag … € » et « Freigegeben: … € » d'une demande de plein pour `teamleiter`, `qm`, `lohn`, `kraftstoff` (droit `tank` de `direkt/ich.js`).
- Le loyer (`kostenMonat`) signalé à 82815eddc7f est fermé par K12 (db6d1cc2ae3).
- **Limites** : un montant converti (en milliers, en pour cent) n'est pas reconnu ; les réponses de Josan et des gestes ne passent pas par cette scène et ne sont pas fouillées.

### Page : « Regel: undefined » et « KW NaN », corrigés sur le bus (4e8fb4c550f)
Vus quand l'app n'a encore gardé aucune semaine mesurée (`Z_kom.kette` vide). Reproduit avec le paquet inventé du banc : 12 mauvais textes à 1440 comme à 390 ; après correction 0, aucune erreur de page.
- `teile/b10-voraus.js:152` : l'indice de la semaine valait -1. Maintenant la semaine en cours : « Die Woche läuft noch … ».
- `teile/b10-voraus.js:170` et `kommt.js` (registre, `reiheRechnen`) : sans règle, « nicht gelesen ».
- Avec six semaines mesurées, tous les textes lus (Vorschau, comparaison, registre) sont identiques à avant, aux deux largeurs.
- La page bâtie dans `public/planspiel-fassung` est à refaire pour l'avoir.
- À savoir : aucun bloc `zeit` dans le paquet du direct. Le registre n'a donc pas les séries « Geplante Stunden », « Ist-Stunden », « Kraftstoff ». Propriétaire à désigner.

### Les écritures pendant une lecture : ce n'est pas le direct
Essai (monde `dienst`, `chefin` et `fuhrpark`) : les lectures de l'app seule d'abord, le direct ensuite. **Le direct n'écrit alors plus rien.**
| Table | Qui écrit | L'app le fait déjà |
|---|---|---|
| `zwilling_fakten` | `zwilling_fakten_lesen` recopie Netz et événements (`20261222130100_vier_daten_basis_1220.sql:59-60`) | Oui, toute seule : la coque l'appelle au montage puis toutes les 2 minutes (`tagesbericht/schalter.js:415`, `zwillingZustand/laden.js:27`) |
| `zwilling_fakt_klingel` (nouveau, certains profils) | la même fonction, l.71 : « a sonné » pour ce compte | Oui, par le même appel de la coque |
| `zwilling_messung_beginn` | `zwilling_messung_seit` (`20261213630000_zwilling_messung_alles.sql:83`) : le premier jour de lecture d'une source, une seule fois | Oui, quand le Leitstand s'ouvre (`zwillingRegler/leitstand/laden.js:222`) |
| `netz_wort_memo_1221` | mémoire technique du juge des étapes (`20261222110000_perf_netz_wort_memo_1221.sql:105`, `20261222125200_perf_netz_schutz_wort_1222.sql:59`) ; peut se vider | Oui, quand la Steuerung s'ouvre (`netz_zwilling_verlauf`, `netz_eskalation_lesen`) |

- Nuance : pour les deux dernières, si personne n'a encore ouvert ces écrans, le direct écrit le premier.
- Vu par K10 (son essai, `r1-inhalt.mjs`, c4/direkt-k10b-1223 @ 6f25bd4e4ae) : `tagesbericht_ablaeufe_lesen` (`tagesbericht/ablaufRepository.js:78`) remplit aussi `netz_wort_memo_1221`. Pas rejoué ici.
- Nuance : `teile/files.js:18` lit avec `an: () => true`, sans regarder la clé `zwilling:ein_zustand_1213`. Elle est « an » dans la carte des clés du banc ; éteinte, seul le direct écrirait. À C2-PLAN-QUELLEN.
- Pour une lecture strictement seule : `planspiel_fassung_fakten` et `planspiel_fassung_fakten_meine_1223` n'écrivent pas, mais rendent moins de champs. Échange pas essayé.

**Pas essayé** : la vraie base, un vrai navigateur nourri par l'hôte, les 14 autres profils hors de la semaine courante.
