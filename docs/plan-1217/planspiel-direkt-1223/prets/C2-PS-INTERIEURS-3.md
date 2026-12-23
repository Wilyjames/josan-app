PRÊT · Teil `einzel` + Bauer `haeuser` · c2/direkt-einzel-1223 @ c28617402f6 · contient h96 @ 77d1bd000a4 et c2/direkt-rechte-1223 @ e2500c4c7c1 · égalité 192/192 à l'octet · 2,1 s au lieu de 62 s sur le même monde inventé · 19 requêtes

## Dernières corrections avant h96 (ordre du 23.12, 02:07Z)
1. **L'heure** : `einzel` suit `uhr` et prend l'heure de `K.jetzt`. Épreuve M2 : VERTE dans une réunion d'essai sur h96, **à condition que `bau` et `sakra` suivent aussi `uhr`** (ajouté dans l'essai seulement). C2-PLAN-BILD l'a fait pour `bau` @ e1096e3e8b9, pas encore dans h96. Pour `sakra`, ni h96 ni c2/direkt-sakra-1223 ne l'ont : un mot à ajouter dans `tabellen` (C2-PS-INNEN-W2).
2. **Schichten annulées** : l'Einsatzleitung de D1 ne les compte plus.
3. **Droits** : ce que le profil n'a pas le droit de lire dit « für dein Profil nicht sichtbar » (maison Verwaltung chez Einsatzleitung) ; une vraie panne dit toujours « nicht gelesen ». C2-KONZEPT-RECHTE avait écrit la même chose en parallèle : il ne reste qu'une règle, son `rechteHaus.js`, complétée (un mot ne compte que dans une maison qui lit cette source ; les phrases des pièces aussi).
4. **Vitesse** : `einzel` se sert de la mémoire de lecture de K2, partagée avec `bau` ; même JSON qu'avant.
5. **Objets bloqués sans pièce** : une ligne « Blockiert, aber in keinem Raum: … » les nomme. Avec le point 2, c'est la seule différence voulue avec bauen.mjs.

**Tests** : 5 464 verts, 2 rouges, en UTC et à Berlin (planspielFassung, planspiel1215/host et lesen). Les 2 rouges sont dans `lesen/__tests__/ablaeufe-v2-1216.test.js` et existent à l'identique sur h96 @ 77d1bd000a4 seul. L'égalité de `einzel` a été mesurée juste avant la fusion de rechte (fddcded2a65) ; celle de `haeuser` et M2, sur la branche finale.
**Fusions de h96 (11 fichiers en conflit) et de rechte (3), résolues** : dans `innenW3Lesen1222.js`, les chiffres Projekte de h96 (`projektVertrag`) sont gardés et calculés une fois par passage ; dans `rechte.test.js`, le contrôle de la paie est celui de h96, plus deux tests de c2/direkt-rechte-1223 ; `fichenIndex.json` et `schalterManifest.json` sont régénérés. La branche contient une version antérieure de c2/direkt-bau-1223. **c2/direkt-bau-1223 @ e1096e3e8b9 entre en conflit avec ma branche** (`innen.js`, `hilfe/innenLauf.js`, `teile/bau.js`) : `leser` d'un côté, `merk` de l'autre ; il faut garder les deux.
**Pas essayé** : la vraie base, et un navigateur.

---
# Première livraison (@ be74247c27b), pour mémoire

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
