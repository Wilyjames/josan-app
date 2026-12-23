PRÊT · Teil `einzel` (EINZEL, STAMM) · c2/direkt-einzel-1223 @ f9d2c6061dd · égalité 216/216 à l'octet · 1 900 ms (script d'origine 57 700 ms sur le même monde inventé : 96 Baustellen, 120 personnes, 1 796 Schichten) · 19 requêtes au lieu de plus de 2 500
PRÊT · Bauer `haeuser` (D1, KENN) · même branche, même sha · égalité à l'octet avec bauen.mjs : 75 943/75 943 et 73 140/73 140 valeurs · 100 ms

Tests du dossier : 22/22 en UTC et Berlin. Base 339836e4ede. Pas essayé : la vraie base, et un navigateur.

**Besoins de `haeuser`** : BAU, EINZEL, STAMM ; `gern` : SAKRA (forme de C2-PS-INNEN-W2), BSALT (forme de bs-alt.json). `gern` demande le socle de c2/direkt-lauf-1223 ou de c2/direkt-rest-1223 pour l'ordre ; avec le premier socle il est ignoré, sans casse.
**Fichier partagé** : `form/worte.js` est la copie exacte de celui de c2/direkt-rest-1223 (aucun conflit).
**Écarts voulus** :
1. bauen.mjs plantait dès la onzième Baustelle active de la semaine (10 places écrites). Ici chacune a sa place ; jusqu'à 10, les places du dessin n'ont pas bougé.
2. Une maison non lue reste debout : chaque pièce et la réponse disent « Nicht gelesen. », `fehlt: 1`, et D1.ng = [[maison, raison] …]. Une personne ou une Baustelle non lue : pareil.
3. Sans les Schichten de l'Einsatzleitung, D1 est une erreur dite : sinon les 7 Bahnhöfe et les 8 ponts seraient faux.
4. « 1 Schicht hat noch keine Fahrt. » au singulier.

**Pour C2-PLAN-BILD (bs_alt)** : `direkt/innenViele.js` rend aussi une autre semaine sans relire : `const v = await innenViele('baustelle', { profil: K.profil, heute: K.heute, q: K.Q, quellen: K.IQ }); (await v.lies(id, { kw })).modell.modell1222`. Égal à innenLesen, testé ; 84 Baustellen prenaient 22 s, ici environ 1 s.
**Pour C2-PLAN-DESIGN** : la page écrit encore en dur « von 121 Schichten » (`echt.js`, ponts et Lohnbuchhaltung) et « 234 offen » (`KURZN`) : ces nombres doivent venir de D1.bruecke et de D2.

EN COURS · un contrôle de la Réserve.
