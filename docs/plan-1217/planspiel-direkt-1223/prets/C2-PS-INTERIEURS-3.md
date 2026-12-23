PRÊT · Teil `einzel` (EINZEL, STAMM) · c2/direkt-einzel-1223 @ be74247c27b · égalité 216/216 à l'octet · 1 900 ms (script d'origine 57 700 ms sur le même monde inventé : 96 Baustellen, 120 personnes, 1 796 Schichten) · 19 requêtes au lieu de plus de 2 500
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

**Tables** : `einzel` nomme ses clés du magasin une par une (`app_state#state:conf2` …), forme du socle de c2/direkt-lauf-1223.

## Réserve R1 et R2 : la chaîne réunie, puis un vrai changement dans la base inventée
Réunion locale, non poussée : h96 @ f032e84fca6 + c2/direkt-bau-1223 + c2/direkt-rest-1223 + cette branche. Aucun conflit. Petit monde du banc (6 Baustellen, 24 personnes), en Node, pas en navigateur.
- Un passage : 11,8 s, D1 et D2 livrés. Les trois plus lents : `bau` 5,2 s, `quellen` 4,0 s, `einst_katalog` 1,4 s. `einzel` 0,36 s, `haeuser` 0,09 s. Il manque encore AS, FILES, PROFIL15 et MOTTEIL2 : huit Teile sont « ausgelassen ».
- Une Durchführung passée à « nicht gearbeitet » : 16 valeurs de D1 changent, toutes sur cette personne et ses Schichten.
- Une Absage : la Schicht devient rouge, « hat abgelehnt », avec les remplaçants libres.
- Deux passages sans changement : 0 différence. Changement annulé : D1 redevient exactement celui d'avant.
- Du changement écrit à D1 : 5,9 à 6,2 s, dont l'essentiel est `quellen` + `bau`. **C'est au-dessus des 5 s demandées à C2-PLAN-ABNAHME.** → n° 1, n° 3, n° 5.

**Contradiction trouvée, pas corrigée (→ C2-PS-INNEN-W1)** : quand une personne n'a pas travaillé, la même phrase dit « Durchführung: 0 von 1 festgestellt » puis « Stunden: die Durchführung ist bei allen festgestellt ». Et un Leistungsnachweis « angenommen » pour une Schicht que personne n'a faite reste vert, sans question. Source : `lesen/innen/modell1222/domaenen/_w1.js`, lignes 237 et 260 ; l'app d'aujourd'hui le dit pareil.
**À savoir** : la liste des documents passe par le cache de l'écran LN (60 s, `W1_LESEN.lnDigital`) : un Leistungsnachweis signé peut arriver jusqu'à une minute plus tard dans la ville, si rien ne vide ce cache.

FINI pour la ligne 6.
