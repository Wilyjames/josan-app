FINI · Bauer `kom` + prévisions datées · c4/direkt-prognose-1223 @ 9860a5e7c55 · égalité 3/3 · 12 à 31 ms (base du banc)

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

## Gardien de la chaîne (tenu à jour) · état du 23.12.2026, 02:00 UTC
Outil : `scripts/planspiel-direkt-1223/kette-waechter.mjs` (c4/direkt-prognose-1223 @ 9860a5e7c55). Il demande `skript-bank.mjs` : il se joue dans la réunion. Arbre jetable : h96 f032e84fca6 + réunion compte 4 2b68168045a + lauf bd67202eb52 + kern 2e4bf574f2c + rechte 74fdb375a65 + les autres lots `direkt-*-1223` ; 73 modules. Les têtes de lauf, kern et rechte sont plus récentes que celles demandées.

| Monde (direction) | Finis | Un passage |
|---|---|---|
| Semaine courante | 73/73 | 27,6 s, puis 20,6 et 20,9 s |
| Nouvel An | 73/73 | 25,5 s |
| Sans plan | 73/73 | 19,1 s |
| Aucun véhicule | 73/73 | 28,8 s |
| Base sans données | 29 finis, 5 en échec, 39 non lancés | 8,3 s |

Aucune valeur malade (NaN, Infinity) dans ces cinq mondes.

**Les plus lents** : 1er passage `bau` 6,0 s, `szenen` 4,7 s, `quellen` 3,2 s ; ensuite `szenen` 5 s, `bau` 3,6 s, `profilstand` 2,3 s. Durées du banc (base dans le même processus), pas celles de la vraie base.

**Droits au-delà de 60 clés : corrigé, confirmé** dans la chaîne entière, pour les 15 profils (« Rechte geprüft: true »).

**Base sans données** : les cinq échecs disent tous « nicht gelesen », aucun ne plante. Les 39 autres attendent leur résultat.
| Module | Ce qu'il dit | À |
|---|---|---|
| `appstand` | Wochen des Plans nicht gelesen (retient la plupart des 39) | C2-PLAN-QUELLEN |
| `woche` | idem | C2-PLAN-QUELLEN |
| `einzel` | Mitarbeiter nicht gelesen (retient bsplan, bs_alt, haeuser et leur suite) | C2-PS-INTERIEURS-3 |
| `vergangen` | Der Wochenplan ist nicht gelesen | C2-LUECKEN-A |
| `lnGeld` | Wochenplan nicht gelesen | K2 |

À discuter : la base répond, mais vide ; « leer » serait plus exact que « nicht gelesen ».

**Profils** (monde courant) : direction 73 finis ; `master` 72 (`folgen` : « Rechte des Profils nicht gelesen ») ; `einsatzleiter` 69 ; les douze autres 68. Défauts :
1. **`motoren3` casse** pour tous sauf `chefin` et `master` : `teile/motoren3.js:25` fait `MOTM.autonomie.jeStufe.map`, mais `jeStufe` vaut null quand l'autonomie n'est pas lue (`plan1222/motor/autonomie.js:37`). MOTOREN manque alors en entier. À C2-PLAN-MOTOR.
2. **`einst_pult`** : même liste de profils, « Das Steuerpult der Abläufe ist nicht gelesen » (`teile/einst_pult.js:12`) ; `einst` n'est pas lancé. Dire « für dein Profil nicht sichtbar » ? À C2-PLAN-EINSTELLEN.
3. **`stunde`** : « Einsatzleitung nicht gelesen » (`teile/stunde.js:40`) pour tous sauf `chefin`, `master`, `einsatzleiter`. À C2-PLAN-STUNDE.
4. `v2_praeferenzen_lesen` : l'app l'appelle, aucune migration ne la crée (404 au banc). À vérifier sur la vraie base par qui y a accès.
5. `netzv` : « für dein Profil nicht sichtbar » : correct.

**Montants chez les 13 profils sans le droit : NON TENU.** Droit = `betraegeSicht` (`host/wirtschaftGeld1222.js`), soit `chefin` et `master` (`v2/ziel/rahmen.js:20`). Méthode : chaque montant de la base du banc remplacé par un témoin, puis cherché dans chaque résultat.
| Résultat | Montant | Profils | À |
|---|---|---|---|
| `betr.Z_betr` (va à la page) | prix du carburant (`bauer/betr.js:144-148`) | tous | C2-KONZEPT-RESTE |
| `kern.Z_kern` (va à la page) | `/tarif/preis` (`bauer/kern.js:35`), `/welt/betten/unterkuenfte/#/kostenMonat` (par `weltLesen`, l.17) | tous | C2-SIM-KERN |
| `haeuser.D1`, `rest.D2` (page) ; BAU, DINGE, FAELLE, RESS, SJE, APPS | « Vorschlag … € » des demandes de plein | qm, teamleiter, lohn, kraftstoff | **À trancher** : ces profils lisent déjà ces demandes |
| `appstand.APPSTAND`, `eingang.EIN` | prix du carburant, prix du matériel, loyer | tous (appstand, wirtschaft) | C2-PLAN-QUELLEN |
| `wochenwelt.WO`, `wochenpruefung.SCHWACH` | loyer | selon le profil | propriétaire du module |
| `wirtschaft.WIRT`, `motoren2.MOTTEIL2` | `vertrag.verbraucht` rendu sans contrôle du droit (`host/wirtschaftModell1222.js:64-65`) | tous (appstand, wirtschaft) | C2-PLAN-MOTOR |
| `quellen.Q`, `einst_katalog.RQ`, `graph.APP` | prix des positions LV ; loyer pour `unterkunft` | projektmanager, statistiker, unterkunft | C2-PLAN-QUELLEN |
| `profilstand.SJE` | `betrag` des trajets | fahrgemeinschaft, fuhrpark | C2-PLAN-PROFILE |

Ces montants viennent des lectures faites avec le compte du profil : la base les lui donne déjà. Les lignes sans « page » restent en mémoire du navigateur. Le droit n'est toutefois pas appliqué dans les résultats.

**Écritures pendant une lecture** : 1er passage `netz_wort_memo_1221` 628, `zwilling_fakten` 6, `zwilling_messung_beginn` 2 ; passages 2 et 3 : rien. Les deux tables `netz_wort_memo_1221` et `zwilling_messung_beginn` sont écrites via `quellen` (`netz_eskalation_lesen`, `netz_zwilling_verlauf`, `zwilling_messung_lesen`). `zwilling_fakten_lesen`, qui marque aussi « a sonné », part de `plan1222/motor/lesen.js:41` (par `bau`) et de `teile/graph.js` ; `teile/files.js:18` l'appelle si l'état est trop vieux.

**Conflits de fusion rencontrés** (version déjà présente gardée, donc ces morceaux des lots n'ont pas été joués) : einstellen (`fichenIndex.json`), host (`fichenIndex.json`, `schalterManifest.json`), innen-w3 (`innenW3Lesen1222.js`, `verwaltung.test.js`, `_w3.js`), serveur (`browser.mjs`, `probe.js`), vergangen (`REGISTRE-LIVRAISON.md`), sofort (`echt-r57-tausch-1219.test.jsx`, `BescheidTeil.jsx`, `BaustellenJeKonto.jsx`, `Lesejournal1222.jsx`), kosten-kern (`kern.js`, lot laissé dehors).

**Pas essayé** : la vraie base, un vrai navigateur, les profils dans les quatre autres mondes.
