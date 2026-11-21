# R9 LOCAL — kraftstoff:konto_verwaist_1119 — 2026-11-21T00:33Z — PASS

Monde : build de la base 5e218490a6 (adresse factice), PGlite boot-bank (toutes les migrations, RLS par compte), Chromium ; réseau hors 127.0.0.1 coupé. Carte read_from = celle du monde de banc + les 885 interrupteurs « an »/« ein » de la carte de prod du bus (1121T0003Z), sans la clé (AUS) puis avec la clé = "an" (AN). Les modes kv/tables/dual de prod ne sont PAS repris (le monde de banc garde les siens). Script : r9.mjs (ce dossier). Données inventées : 4 comptes carburant, dont 2 dont l'id n'est pas dans les Stammdaten (un sans Anfrage, un nommé par une Anfrage).

## Ce que fait la clé
Kraftstoff › Leitstand › Belege, liste « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG ». AUS : le nom vient des Anfragen, sinon l'id brut. AN : le nom vient d'abord des Stammdaten, et un compte dont l'id n'y est pas porte la puce orange « ⚠ nicht in den Stammdaten ». Affichage seul (LeitstandBelege.jsx:417 et :571, logic.js saldenListe:1004) ; pour tout profil qui ouvre ce volet.

## Mesures (profil kraftstoff)
| état | largeur | thème | lignes | puces | scrollWidth | requêtes jusqu'au volet | volet rouvert 2× |
|---|---|---|---|---|---|---|---|
| AUS | 1280 | clair / sombre | 4 | 0 | 1280 | 65 / 63 | 4 lignes, 0 puce |
| AUS | 390 | clair / sombre | 4 | 0 | 390 | 63 / 63 | 4 lignes, 0 puce |
| AN | 1280 | clair / sombre | 4 | 2 | 1280 | 63 / 63 | 4 lignes, 2 puces |
| AN | 390 | clair / sombre | 4 | 2 | 390 | 63 / 63 | 4 lignes, 2 puces |

- Requêtes : même liste AUS et AN (3 passages sur 4 identiques à l'unité ; le premier passage AUS a 2 lectures de plus, c'est le premier démarrage du monde). Par le code : la clé lit la carte déjà chargée et une liste déjà en mémoire, aucune requête.
- Aucune erreur de page, aucune écriture liée au volet, aucun appel hors 127.0.0.1 autre que les 2 polices coupées.
- Texte : « nicht in den Stammdaten » ; infobulle « Diese Kennung steht nicht in den Stammdaten — Name und Benachrichtigungen fehlen. » Allemand correct.
- Puce : 179 × 24 px à 1280 ; 193 × 44 px à 390 (elle passe sous le nom, rien ne déborde). Couleurs clair rgb(122,90,18) sur rgb(248,239,216), sombre rgb(217,160,91) sur rgb(58,47,20) : lisible.

## Droits (1280, clair)
| profil | AUS | AN |
|---|---|---|
| lohn, chefin | 4 lignes, montants | mêmes lignes et montants, noms + 2 puces |
| teamleiter | 4 lignes, montants « verborgen » | mêmes lignes, toujours « verborgen », noms + 2 puces |
| einsatzleiter | pas de volet (pas de vue) | pas de volet |
Aucun profil ne voit une ligne ou un montant de plus. (Pour ces profils le nombre de requêtes AN est plus bas que AUS : effet d'ordre, AUS était leur premier démarrage.)

## Remarques (aucune ne bloque)
1. HÉRITÉ, pas dû à la clé : à 390 px la plus petite cible du volet fait 24 px (« Verlauf (1) ▾ »), AUS comme AN. Pour M8.css-mobile.
2. L'infobulle (attribut title) ne se lit pas au doigt : sur téléphone seule la puce parle.
3. Avant d'allumer en prod, savoir combien de puces apparaîtront : MESURE proposée dans le RENDU.

## Captures (échelle 1 ; 1280 = la section, 390 = l'écran)
AUS-kraftstoff-{1280,390}-{hell,dunkel}.png · AN-kraftstoff-{1280,390}-{hell,dunkel}.png
