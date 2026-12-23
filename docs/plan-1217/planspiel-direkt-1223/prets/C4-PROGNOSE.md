FINI · Bauer `kom` + prévisions datées · c4/direkt-prognose-1223 @ 13cbafd894c · égalité 3/3 · 12 à 31 ms (base du banc)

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
