# RAPPORT — a/l-refus-3-1111 (A.l-refus, lot 3)

Branche partie de la tête du train, origin/coord/train-ecrans-5 @145305cc56.

## 1. P100-11 : fehlerKlartext lit error.code (VERT)
`codeSatz(e)` passe avant les règles de texte.
- Codes Auth (weak_password, same_password, invalid_credentials, email_*, user_*, otp_expired, session_*, refresh_token_*, over_*_rate_limit) : une phrase allemande.
- SQLSTATE et PGRST : ils passent par les règles existantes.
- weak_password de composition : « Das Passwort muss Kleinbuchstaben, Großbuchstaben, Ziffern und Sonderzeichen enthalten. » Une règle de texte couvre aussi les appelants qui ne passent que `error.message`.
- Banc `src/__tests__/l-refus-3/p100-11-fehlercode-zuerst.test.js` : 5 rouges avant, 6/6 verts après. Bancs voisins : 15 fichiers, 184 tests verts.
- FAUTES (appelants qui passent `error.message` et perdent le code) : App.jsx:3606 et :21654, ProfilMaquette.jsx:231.

## 2. PR-ma-f-04 : contraste de komm12 (VERT)
- Nouveau jeton `--wa-knopf-tx` : clair #008069 (4,89:1 sur blanc), sombre #00a884 (4,72:1 sur #202c33).
- Seule l'heure d'un fil non lu le prend ; les surfaces gardent #00a884. Nombre de lignes inchangé.
- Banc `src/__tests__/l-refus-3/pr-ma-f-04-kontrast.test.js` : 1 rouge avant, 4/4 verts après.
- Banc de M2 : le describe f-04 est vert, PR-ma-f-05 reste rouge (ma-app.js, une autre faute, pas à moi).

## 3. PR-lohn-l-01, 3e cas : allEinsaetze 8× à l'ouverture de Lohn (aucun appelant src/lib, aucune modification)
Sur le chemin d'ouverture de Lohn (LohnBereich, vue lohnauto), `allEinsaetze` est atteint par `lohnEinsaetzeAus` (lohnMonatQuelle.js), à trois endroits :
- LohnBereich.jsx:2653 ;
- `useLohnMonatQuellen` (lohnMonatQuelle.js:190) ;
- `lnAbgleichVergleich.js:46`.
Le wagon de M2 m2/zero-pr-lohn-l-01-1111 @895a9c97c1 les fait passer par `allEinsaetzeGemerkt`.

Aucun appelant de src/lib n'est sur ce chemin :
- woche.js `einsaetzeImZeitraum`, `ruheVerstoesse`, `nextShifts` et geld.js `buildGeld` ne sont pas importés par le module Lohn ;
- les appels d'App.jsx sont mémorisés par version de `data` (`gemerkt`), ou bien sont dans d'autres vues (MonatView, LohnMonatView, Statistik).
Donc pas de FAUTE à émettre pour ce chemin, et aucun changement dans woche.js.

Banc `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (m2/p-lohn-l-1111), joué sur une fusion d'essai de cette branche et du wagon de M2 :
- 3 cas sur 4 verts, dont le 4e, `lohnEinsaetzeAus` : la source de la paie ne relit plus le plan ;
- le 3e cas reste ROUGE, comme le veut la décision de A.chef-lib : il appelle `allEinsaetze(data)` nu huit fois, et `allEinsaetze` reste frais (l-woche 5 ; les scénarios 7A/9B mutent une semaine en place). Il n'est pas retiré du contrat.

## Migrations
Aucune.

## POINT D'ARRÊT
Points 1 et 2 verts et poussés. Point 3 rendu : analyse faite, aucun changement src/lib, la correction est dans le wagon de M2. Lot 3 fini.
