FINI · Bauer `kom` + prévisions datées · c4/direkt-prognose-1223 @ 4a0dca13939 · égalité 3/3 · 12 à 31 ms (base du banc)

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
