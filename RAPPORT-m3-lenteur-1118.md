# RAPPORT m3/lenteur-1118 — « toute l'application est devenue lente » (M3.lent, 18.11)

Ordre du propriétaire : savoir pourquoi tout est lent, vérifier TOUTE l'application (chaque Abteilung, chaque module,
côté Mitarbeiter et côté Dispo, et les interrupteurs), corriger. Base : asm/hf-1129c-cand3 @f42bf423ec (prod actuelle),
comparée à origin/hf/1125 @272d4f03fd. Local seulement (vite, Playwright, faux Supabase du boot-bank). Droits : aucun.

## Verdict en une phrase
En local, la prod actuelle n'est PAS plus lente que hf/1125 : même paquet, même CPU, mêmes requêtes, rien qui tourne
au repos. La lenteur vue par le propriétaire ne vient donc pas d'une régression du code client entre les deux ; elle
n'a pas pu être reproduite ici. Aucun correctif de code applicatif n'est livré (corriger sans cause mesurée aurait été
un pari). Ce rapport livre les mesures, les bancs, et les contrôles à faire là où je n'ai pas accès (prod).

## Mesures (cause cherchée → preuve → chiffre)
| question | banc | hf/1125 | f42bf423ec |
|---|---|---|---|
| paquet JS (vite build) | taille dist/assets | 115 fichiers, 24,31 Mo, 5,75 Mo gz | 121 fichiers, 24,70 Mo, 5,90 Mo gz (+2,6 %) |
| CSS | idem | 376 Ko / 52,7 Ko gz | 387 Ko / 54,5 Ko gz |
| Dispo, 18 Abteilungen, CPU par changement (démo, à chaud, interrupteurs éteints) | banc-dispo.cjs | 5 589 ms au total | 5 454 ms |
| idem avec la carte prod (483 clés « an/ein » de prod-karte-hf1124d.json injectées) | banc-dispo.cjs | 5 743 ms | 5 717 ms |
| Mitarbeiter, 6 onglets, CPU par changement (démo, carte prod) | banc-ma.cjs | 399 ms au total | 447 ms (30–160 ms par onglet) |
| CPU au repos, 10 s sans geste (Dispo) | repos.cjs | 25 ms | 27–30 ms |
| démarrage Mitarbeiter, faux Supabase, 120 MA | boot-bank | 17 requêtes au menu, 28 au calme, 203 Ko | 17 / 28 / 203 Ko |
| Mitarbeiter, requêtes par onglet (2e passage) | boot-bank + tour | Heute 8, Plan 2, Stunden 3, Team 10, Tank 9, Material 2 | identique |
| Mitarbeiter, build de prod, CPU ×4, RTT 150 ms : clic → premier changement d'écran | boot-bank | — | 21–143 ms ; l'écran n'attend pas le réseau (pareil à RTT 400 ms) |
| Dispo, build de prod, CPU ×4, RTT 150 ms, somme « clic → gros changement » des 18 Abteilungen | boot-bank | 6 163 ms | 7 294 ms (écart = bruit de Verwaltung & System, 2 994 contre 4 458 ms sur un passage) |
| démarrage Dispo (master) | boot-bank | 17 req au menu, 57 au calme | 18 / 57 |

## Les interrupteurs (app_config)
- La carte est lue UNE fois au démarrage puis toutes les 5 minutes (une requête, 4 lignes) ; `schalterAn()` est une
  lecture en mémoire. Pas de lecture par rendu ni par écran (src/data/backendFlag.js, ladeKonfig).
- Coût mesuré des clés allumées : +2 à +5 % de CPU par changement d'Abteilung (5 454 → 5 717 ms). Pas la cause.
- À savoir : chaque CHANGEMENT de la carte vide le cache de lectures de tous les postes dans les 5 minutes
  (queryClient.js, cacheQuelle). Les jours où l'on bascule beaucoup de clés, chaque poste relit tout à chaque bascule.

## Points lourds en valeur absolue (présents AUSSI dans hf/1125 — pas une régression)
Monde du banc : 120 MA, build de prod, CPU ×4.
1. Verwaltung & System : 20 700 nœuds, 3,4–4,1 s de tâches longues. Avec la carte prod en démo l'écran tombe à
   2 240 nœuds / 0,4 s : à confirmer en prod.
2. Disposition : `rpc dokumente_koepfe_stand_seit` rend la liste ENTIÈRE (8 Mo dans le monde du banc ; 2,2 Mo relevés
   en prod le 15.11) dès que le serveur répond « ganz, zug null » (état des têtes pas « frais ») ; 1,0–1,2 s de tâches
   longues. À VÉRIFIER EN PROD (lecture seule) : la réponse porte-t-elle un `zug` non nul ? Sinon chaque poste Dispo
   retélécharge tout à chaque rechargement.
3. Lohn & Gehalt : 0,9–1,2 s de tâches longues à l'ouverture (calcul de paie : pas touché, signalé à M3).
4. Personal : 5 677 nœuds, 0,65–0,7 s. Controlling : 0,63 s. Unterkunft : le contenu arrive après le réseau (0,8–0,9 s).
5. Kraftstoff : 7 s d'activité = le voyant d'alerte qui pulse 3 fois (voulu, ~70 ms/s).

## Ce que je n'ai pas pu mesurer (hors de ma portée : prod)
- Le temps de réponse réel du serveur (Supabase) : si chaque requête passe de 150 ms à 1 s, tout devient lent sans une
  ligne de code changée. À regarder : p95 de `app_state_eigen_viele_lesen`, `kv_tabellen_lesen`, `plan_woche_lesen`,
  `team_*`, `dokumente_koepfe_stand_seit` ; CPU de la base ; déclencheurs de miroir (34 miroirs allumés).
- Le nombre de déploiements : chaque hotfix change les noms de fichiers ; chaque appareil retélécharge alors le paquet
  (5,9 Mo gz) et se recharge. Plusieurs hotfix par jour = démarrages lents répétés sur téléphone.
- Les clés allumées APRÈS le relevé hf1124d (la carte compte ~930 clés, le relevé 851) : je n'ai pas leur liste.

## Outils livrés (scripts/lenteur/1118/, aucun code applicatif touché)
- banc-dispo.cjs, banc-ma.cjs : CPU par changement d'Abteilung / d'onglet, avec injection facultative d'une carte.
- repos.cjs : CPU au repos + profil. prof-vue.cjs, prof-top.cjs : profil CPU d'une vue.
- Défaut du boot-bank relevé (non corrigé ici) : son sélecteur de menu ne connaît plus la barre du Mitarbeiter
  (`nav.mx-tabbar button, aside.mx-side nav button`) → le tour MA visite 0 vue.

## SUITE 18.11 (après l'ordre « corrige ») — base hf/1129e @0083a3cfb2
Mesure prod de M6 : app_state = 67 Mo, des clés `file:*` de 1,5 à 2,9 Mo ; le staging et mon banc n'ont presque pas de pièces.
Remesuré ici : la Mitarbeiter-Ansicht ouverte par un master change d'onglet en 10–36 ms, 0 à 8 petites requêtes.

### Cause lue dans le code (pas mesurable sans les pièces de prod)
`src/modules/chat/components/ChatAnhang.jsx` : chaque bulle avec pièce jointe lisait `getFile(dateiId)` à CHAQUE montage —
la pièce entière, sans mémoire. Monté dans TeamFil (Team MA), MaChatSchichten, DispoChatFaeden, DispoTeamPanel.
Même forme pour les deux photos du matériel côté MA (`MaterialMaBereich.jsx`, UebergabeFoto et DokumentLink).
Un fil avec 10 photos de prod = 15 à 29 Mo retéléchargés à chaque retour sur l'onglet, sur les 6 connexions du navigateur.

### Correctif (clé NEUVE `perf:datei_ansicht_merken`, AUS par défaut = au bit près comme avant)
- `src/lib/dateiGemerkt.js` : mémoire de session par compte pour les pièces AFFICHÉES (5 min, 48 Mo, lecture en vol partagée ;
  jamais une pièce absente ni une erreur ; oubliée à l'écriture/suppression locale et au changement de compte).
- `ChatAnhang.jsx` : lit par cette mémoire et, allumé, seulement quand la bulle approche de l'écran (600 px).
- `MaterialMaBereich.jsx` : les deux photos affichées au montage lisent par cette mémoire (2 lignes remplacées).
- Comportement visible changé (d'où la clé) : une pièce supprimée sur un AUTRE appareil peut rester ≤ 5 min dans une vignette.
- Fiche : docs/schalter/perf-datei-ansicht-merken.md. Aucune clé posée par moi.

### Preuves
- Banc `src/__tests__/lenteur-1118/datei-gemerkt.test.js` : 10/10 verts (éteint = 2 lectures pour 2 montages ; allumé = 1).
- Sonde navigateur `scripts/lenteur/1118/sonde-chat-anhang.cjs` (vite dev) : ÉTEINT vert (bulle hors écran lue tout de suite,
  0 pièce gardée) ; ALLUMÉ vert (bulle hors écran pas lue avant d'approcher ; remontage sans relecture ; 2 pièces gardées).
- 337 bancs de garde et voisins (ceux qui lisent ces fichiers, les registres, la racine, scripts/) : 3 945 verts, 1 rouge
  DÉJÀ rouge sur la base 0083a3cfb2 intacte (`hotfix-team-glocke-1111/team-glocke-pglite`, SQL, sans rapport).
- eslint propre sur les fichiers touchés (l'erreur react-refresh de MaterialMaBereich.jsx l.744 existe sur la base).
- Gain attendu en prod, allumé : octets des pièces × (montages − 1) ; à chiffrer par M6 (nombre de messages avec pièce
  dans les fils actifs) puis à mesurer AN/AUS au staging avec des pièces de taille prod.

### Lot 2 (même clé `perf:datei_ansicht_merken`) — les autres pièces lues entières au montage
Six fichiers, une ligne remplacée chacun (+ l'import), aucun numéro de ligne décalé : bulle audio (AudioBlase.jsx,
KommAudio.jsx), photo de l'Ablageort (MaterialBlattFoto.jsx), photo de contrôle de la Rückgabe (MaterialVerfolgung.jsx),
vignette d'un Mangel (KontrolleErfassung.jsx), vignette du Baustellen-Postfach (BaustellenPostfach.jsx).
Laissés tels quels, exprès : la Vorschau du LN-Postfach (pièce d'une décision) et tous les clics « öffnen ».
Preuves : banc lenteur-1118 10/10 (cas ⑩ étendu) ; 154 bancs voisins → 2 467 verts, 2 rouges DÉJÀ rouges sur 0083a3cfb2
intacte (parcours-016 / preuves-1111 `postfach-start-kw` ③ : dépendent de la date du jour) ; eslint propre.

### Écarté par mesure (18.11)
- Volume du plan : `allEinsaetze` sur 19 semaines = 0,7 ms (65 kB), 3,2 ms (257 kB), 5,5 ms (769 kB) ; prod = 96 kB.
- Invalidation « globale toutes les 15 s » : App.jsx:1796 n'est prise que pour `tout` ; le tic des 2 min et
  visibilitychange passent par versionsTout (clés changées seulement ; passe complète toutes les 30 min).

### Lot 3 — la marque dès la première lecture (clé NEUVE `perf:ma_katalog_marke_sofort`, AUS par défaut), SANS migration
Mesure prod (M6) : `dokumente_ketten_der_ids` 1 974 ms en moyenne, max 7 954 ms. Cause client : la 1re lecture passe par les
portes d'avant (sans marque) → les chaînes ne sont pas gardées → la 2e lecture les RELIT. Les portes `…_seit(null)`
(20261111106000) rendent déjà « réponse d'avant || {marke} » : allumé, la 1re lecture les appelle tout de suite
(`src/lib/dokument/maKatalogSeit.js`, `sofortHolen`, une ligne remplacée + un bloc au pied du fichier).
Avant / après (banc `src/__tests__/lenteur-1118/ma-katalog-marke-sofort.test.js`, 9/9) — deux lectures de suite, Mitarbeiter :
éteint = 5 appels dont 2 × dokumente_ketten_der_ids ; allumé = 4 appels dont 1 × dokumente_ketten_der_ids (≈ −2 s en prod
par chargement). Même réponse (comparée à la référence éteinte) ; écriture serveur, autres racines, autre compte, porte
absente, porte en 5xx : couverts. Banc d'origine lot-f (ma-katalog-seit) vert sans y toucher ; 9 bancs voisins, 76 verts.

### Lot 4 — le retour au premier plan ne relance plus la salve des tables (clé NEUVE `perf:sichtbar_ruhe`, AUS par défaut)
Mesure au banc (boot-bank vite-dev, master, écran Lage, 120 MA, 3 minutes de repos) : 95 requêtes du démarrage au calme, puis
au tour du filet 42 requêtes d'un coup dont 22 × `rpc kv_tabellen_lesen` (prod : 121 ms de moyenne, 57 932 appels).
`src/lib/versionsTout.js` : ce tour part toutes les 2 minutes ET à CHAQUE `visibilitychange` visible, même après deux
secondes dans une autre fenêtre — les mots du propriétaire : « d'un onglet à un autre, d'une fenêtre à une autre ».
Allumé : un retour moins de 60 s après la dernière invalidation des racines ne les réinvalide pas ; le relevé des versions
d'app_state part toujours ; le filet de 2 minutes, le premier tour et le tour complet des 30 minutes ne changent pas.
Avant / après (banc `src/__tests__/lenteur-1118/sichtbar-ruhe.test.js`, 7/7) : trois retours en 10 s = 3 salves (éteint),
1 salve (allumé). Bancs existants de versionsTout : verts sans y toucher (11 fichiers, 71 tests). 147 bancs de registres
de clés : 1 973 verts, 1 rouge déjà rouge sur la base (team-glocke-pglite).
Reste à faire sur ce point : regrouper les 22 `kv_tabellen_lesen` d'un même tour en un seul appel (lot suivant).

### CORRECTION du lot 4 (chiffre) et « regrouper les 22 appels »
Les 22 × `kv_tabellen_lesen` venaient de la carte de MON banc (sans `chat:bilanz = server`). La prod porte cette clé.
Rejoué avec la carte prod (948 clés, CARTE-prod-948-0753.json) : la salve du filet / du retour au premier plan = 21 petites
requêtes (13 Ko) en 6 vagues enchaînées, 1,5 s à 100 ms l'aller-retour. Il n'y a donc PAS 22 appels à regrouper en prod ;
le frein du lot 4 épargne ces 21 requêtes à chaque retour rapproché. Fiche et commentaire corrigés.

### Lot 5 — au repos, le compte SMART se lit au lieu de se réécrire (sans clé : aucun changement visible)
Mesuré au banc (carte prod, master, 3 min de repos) : chaque minute, 2 × `rpc smart_konto_schreiben` + 3 × `josan_gedaechtnis_lesen`
par onglet ouvert, sans aucun geste. Cause : `modules/smart/auftragRepository.js`, `abgleichen` — au 2e passage (stand connu)
la liste était RÉÉCRITE sans condition (l'écriture servait de détection de conflit), 2 écritures par minute et par onglet,
et un `stand` qui monte pour rien. Correctif : liste inchangée sur l'appareil depuis le dernier passage → on LIT le compte
(un changement d'ailleurs se voit à la lecture) ; une saisie locale part toujours tout de suite.
Avant / après (banc `src/__tests__/lenteur-1118/smart-konto-liest-statt-schreibt.test.js`) : 3 rechargements au repos =
6 écritures (rouge sur 0083a3cfb2) → 0 écriture, 6 lectures (vert). Bancs SMART existants : 5 fichiers verts (dont PGlite).

## Lot 6 — la liste de documents entière ne redescend plus à chaque démarrage

- Cause : quand le serveur répond « ganz = true, zug = null » (le cas de la prod, mesure M6), rien n'était gardé sur l'appareil ; chaque démarrage à froid rappelait la porte et recevait la liste entière (2,2 Mo en prod).
- Correctif : la réponse entière est gardée sur l'appareil, par compte (`kopfBasisGeraet.js` : `kopfGanzLaden` / `kopfGanzMerken`). Au démarrage, `kopfStand.js` lit la tête de la ligne (`sKopf`, quelques octets) : même version ET même heure → la copie sert, aucun appel de la porte. Sinon la porte, comme avant.
- Sans clé : la réponse est une fonction pure de la ligne (migration 20261103171000) ; même version + même heure = même réponse. Autre compte, tête illisible, copie de plus de trois jours, sortie : jamais la copie.
- Banc : `src/__tests__/lenteur-1118/koepfe-ganz-geraet.test.js` (10 cas) + les 9 bancs existants des têtes : 117 tests verts.
- Mesure locale (banc) : rechargement, ligne inchangée → 0 appel de la porte au lieu de 1. Gain réel en prod : à mesurer par M6 au staging.

## Lot 7 — Verwaltung & System : le tableau Mitarbeiter ne pose plus toutes ses lignes d'un coup (clé `perf:stamm_ma_zeilen`, AUS)

- Cause : l'écran pose 8 061 nœuds, dont 5 101 pour le seul tableau « Mitarbeiter (120) », et 843 champs de saisie (7 par personne) dans la même tâche.
- Correctif : les 20 premières lignes tout de suite, les suivantes quand la page les approche (`StammMaZeile`, sur `SichtbarZeilen`). Recherche, « + Mitarbeiter », impression : comme avant. Clé éteinte : même DOM (banc ③ et preuve T36-E2).
- Banc T36-E1 (texte figé octet pour octet) : les trois endroits changés sont déclarés dans `src/__tests__/t36/_design-stamm-5.js`, comme F1 et T44-I1 avant. Fixture inchangée. À juger par CTRL.
- Mesure (boot-bank, build de prod, carte prod, 120 MA, CPU×4, aller-retour 150 ms ; 2 passages avant, 2 après — pas 5) :

| Verwaltung & System | clé éteinte | clé allumée |
|---|---|---|
| nœuds | 8 061 | 4 568 |
| champs de saisie | 936 | 236 |
| premier affichage | 1 025 – 1 169 ms | 604 – 622 ms |
| plus longue tâche | 1 172 ms | 605 ms |
| écran stable | 3 391 – 3 566 ms | 2 192 – 2 578 ms |

- Reste lourd sur cet écran, non touché : « Vertragliche Wochenstunden » (874 nœuds) ; et, écran Personal, « Übersicht — alle Mitarbeiter × Dokumenttypen » (4 112 nœuds, 795 ms de tâche longue à CPU×4).

## Non fait, et pourquoi

- « Regrouper les 22 appels » : sans objet. Avec la carte de prod (`chat:bilanz = server`) la salve fait 21 requêtes, sans les 22 `kv_tabellen_lesen` ; ils venaient de la carte du banc.
- « Garder les onglets Mitarbeiter montés » : refusé par mesure et par risque. Mesure : changer d'onglet Mitarbeiter prend 10 à 160 ms en local, il n'y a rien à gagner. Risque : un onglet monté fait tourner ses effets même caché — `MaChat` (App.jsx l.21385 et suivantes) pose la quittance de lecture des messages de la Dispo dans un effet ; monté en fond, il marquerait « lu » ce que la personne n'a pas vu.
- Le propriétaire a répondu à M6 (08:29Z) que l'app n'est plus lente depuis 1129e (mois clos lus en parallèle, en prod 07:03Z).

## Lot 6, suite — passé sous clé `perf:koepfe_ganz_geraet` (AUS)

À la demande de M3 (sujet de droits). Éteinte : la copie de l'appareil n'est jamais lue, la porte est appelée comme avant (banc ⑪).
Droits : la tête de ligne se lit sous la même règle que la porte (`app_state_lesbar`) ; droit retiré → tête illisible → copie non servie (banc ⑤) ; par compte, vidée à la sortie et au changement de compte. Le lien « droit retiré → tête illisible » est lu dans les migrations, pas joué sur une vraie base : à vérifier par R9 au staging avant d'allumer. Fiche : docs/schalter/perf-koepfe-ganz-geraet.md. La mention « sans clé » du lot 6 ci-dessus ne vaut plus.
