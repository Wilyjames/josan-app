# HOTFIX 3 — « Regler & Simulation » (branche `z1/hotfix-regler-1213`, 13.12.2026)

## La plainte
Capture de la prod (1440 px, clair), onglet « Ziele » : « Kette der Stunde » en 6 cartes plates — Geplant 98,1 %,
Bestätigt 91,7 %, **Durchgeführt 0 % « Engpass »**, **Nachgewiesen 0 %**, Freigegeben / Bilanz « nicht gemessen »,
« (abgeleitet) » répété partout — puis une grille de dizaines de cartes vides « Keine Schritte in den letzten 4 Wochen ».

## Ce qui était faux, et pourquoi
1. **Les chiffres (Durchgeführt / Nachgewiesen 0 %, faux Engpass)** : la mesure d'hier (`stundenKette.js#wocheMessen`) se
   croyait « lue » dès que l'app posait un état de Durchführung VIDE (`{}`) ; chaque Schicht valait 0 h « durchgeführt »,
   et Nachgewiesen, borné par ce 0, valait 0. **Corrigé à la source par HF1** (`fix:stundenkette_wahrheit_1213`, branche
   `z1/hotfix-kette-1213`, fusionnée ici deux fois) — non dupliqué. L'écran premium **consomme la même mesure**
   (`ketteBerechnen`). Clé de vérité éteinte, une seule garde d'AFFICHAGE (`reglerPremium/modell.js#ketteZiele`) : un
   maillon à 0 h derrière un maillon qui a des heures est « noch nicht erfasst » (ni 0 %, ni goulot, ni écart).
   Résultat sur le monde de la capture : **Engpass = Bestätigt (− 67,2 h)**, Durchgeführt / Nachgewiesen « noch nicht erfasst ».
2. **Le design** : aucune hiérarchie, aucun objectif, barres sans sens, répétition creuse, grille de cartes vides.

## Ce qui est livré (clé neuve `zwilling:regler_premium_1213`, AUS par défaut ; AUS = l'écran d'aujourd'hui, mêmes props)
- **Ziele** : l'objectif général en tête (« Jede beauftragte Stunde bis zur Bilanz bringen. ») et un chiffre fort
  (**91,7 % der Stunden ohne Verlust · −55,6 h unter Soll**) ; la chaîne en **flux continu** (Ist noir / offen hachuré /
  perte rouge, repère Soll doré, perte en heures entre maillons, écart au Soll en heures, goulot encadré de rouge),
  « Was hilft? » + lien vers l'écran d'action par maillon, gestes Soll de la Leitung ; les **objectifs d'Ablauf triés par
  écart** (Ist, Soll, tendance 12 semaines, levier rejoué, « Stellschrauben → ») ; les **23 sans activité en UNE ligne**
  dépliable. Détail d'un objectif : 12 semaines contre le Soll, variantes de Frist avec leur effet, **avant / après côte à côte**.
- **Szenarien** : Ersatz-Simulation en avant / après (lignes sans destinataire, charge par profil) ; **deux scénarios
  enregistrés côte à côte** (A / B, chacun rejoué). Effet dans l'unité du simulateur (lignes, étapes en retard) : le
  simulateur ne mesure pas d'heures, aucune heure n'est inventée.
- **Selbstständigkeit** : répartition sur les 5 niveaux, **échelle de 5 marches** par ligne, **ce qui manque pour monter**
  (règles du serveur : 3 = ≥ 10 exécutions ≤ 10 % corrigées ; 4 = ≥ 30, ≤ 5 %, 0 erreur ; plafonds ; 5 « später »).
- **Übersicht** : chiffres clés + tableau premium (filtres « Heute abwesend », « Ohne Vertretung ») ; **Verlauf** :
  chronologie par jour de Berlin, filtres, mots sans identifiant technique (Soll de la chaîne en %, plus « 1 »).
- Chargement (squelette) et échec du panneau premium ; états vides élégants partout.
- **Moniteur 2560×1080 / 1920** (règle ajoutée le 13.12 pendant le travail) : page élargie, deux colonnes par onglet.
- Langage commun réutilisable : `src/modules/zwillingRegler/premium/` (stil.js, bausteine.jsx, zahlen.js) — même
  sémantique que `kettePremium/` de HF1, pour HF4 (`z1/hotfix-digzw-1213`) et D1 (`z1/d1-premium-zwilling-1213`), qui
  n'existaient pas encore sur le dépôt : je les ai donc créés en premier.
- Branchement : `etape7/ReglerSeite.jsx` = 1 import + **1 ligne par onglet** (`<Wahl p={…Premium} a={…} …/>`) + 2 lignes
  (chargement, échec). App.jsx : **aucune ligne**. Fiche : `docs/schalter/zwilling-regler-premium-1213.md`.

## Fichiers (sha)
- `d59a9764b1` : premium/, reglerPremium/, ReglerSeite.jsx (lignes 26, 191-197), scène `__tests__/browser/hotfix-regler.*`.
- `2c14212052` : bancs `__tests__/hotfix-regler-1213.test.jsx` + monde `hotfix-regler-1213.welt.js`, fiche, relectures.
- `cd04994876` : fusion de `z1/hotfix-kette-1213` (conflit `design.klassen-existieren` résolu : r36 + feuilles premium).
- `2d400e2a68` : 2560/1920, captures. (+ commit du rapport.)
- `src/__tests__/design.klassen-existieren.test.js` : mes deux feuilles `<style>` déclarées (comme ReglerSeite / r36).

## Preuves
- Banc `hotfix-regler-1213.test.jsx` (16 cas) sur le monde de la capture (HF1) : 98,1 % / 91,7 % ; Durchgeführt et
  Nachgewiesen « nicht_erfasst », jamais 0 % ; Engpass = 3 (67,2 h) ; −55,6 h ; Lücke 87,2 h ; même chose sous la clé de
  vérité (offen ne creuse pas l'écart) ; 26 Abläufe → 3 triés, 23 en une ligne ; AUS = grille d'aujourd'hui ; AN = aucune
  carte vide, ni `<select>` ni champ date ; échelle, A/B, Verlauf ; règles maison (jetons, pas de message brut).
- Captures relues une à une (`docs/z1-rapports/captures-hotfix-regler-1213/`, 90 fichiers) : AVANT / APRÈS des 5 onglets +
  détail, 390 / 1440 / 1920 / 2560, clair / sombre, vides, échec ; aucun débordement horizontal mesuré. Défauts trouvés à la
  relecture et corrigés : césure dans le héros, « Durchgeführ-t » à 390, onglets coupés à 390, badge en capitales, A/B
  empilé et mots coupés à 390, « keine Vertretung » ×12, Soll « 1 » au lieu de « 97 % », titre de scénario en double,
  « Vorsc… » tronqué, colonne étroite à 2560, bouton retour centré.

## Bancs (UTC puis Europe/Berlin)
Périmètre : `src/modules/zwillingRegler` (tout, dont mes 16 cas), `src/__tests__/design*` (12 bancs design),
`n301-das-kreuz-lag-unter-der-kopfzeile`, `gruppe-zwilling-1213` (les bancs qui citent les fichiers touchés).
- **UTC** : 43 fichiers, **496 / 499 verts**. **Europe/Berlin** : 43 fichiers, **496 / 499 verts**.
- Les 3 rouges : `concept-reste-1213-aus.test.jsx` (clé absente / « aus » / « AN ») — divergence de la **bande**
  (`etape5/ZwillingModulBand.jsx`) et de la **Kette** (`components/StundenKette.jsx`), fichiers que je n'ai pas touchés ;
  **mêmes 3 rouges sur la base HF1 `2c14212052`** (mesuré dans un worktree). Mesure clé par clé sur ma branche :
  **regler = identique à l'octet**, regelkreis = identique ; band, kette = différents (hérités).
- Après renommage `zpl-*` et fusion de HF4 (`3bd764d438`), même périmètre sans les 10 autres bancs design : UTC 375 / 378,
  Europe/Berlin 375 / 378 — les 3 mêmes rouges hérités, rien de neuf.
- Bancs design : verts (mes 3 tailles hors échelle passées sur `--fs-*`, mes feuilles déclarées).
- Lint : mes fichiers propres (les 4 avertissements `set-state-in-effect` de `ReglerSeite.jsx` existaient déjà).

## Langage commun avec HF4 et D1 (message de Z1 en cours de route)
- HF4 (`z1/hotfix-digzw-1213`) : **fusionnée** dans ma branche, sans conflit (`3bd764d438`).
- D1 (`z1/d1-premium-zwilling-1213`) : D1 pose sa feuille `zp-*` (`premium/stil.js`, dans `<head>`). Ma première feuille
  utilisait le même préfixe et le même chemin : **9 classes en collision** (`.zp`, `.zp-held`, `.zp-zahl`…). Corrigé
  (`zpl-*`, fichiers `premium/leitstandStil.js` / `leitstandBausteine.jsx`) ; capture identique au pixel après renommage.
  La fusion de D1 n'est **pas faite** : elle entre en conflit avec la fusion du jour (via HF1) sur
  `etape4/ProfilRegelkreis.jsx` et `etape5/ZwillingModulBand.jsx` — fichiers de D1 / HF1, pas les miens ; je n'ai pas
  tranché à leur place. Sur mes fichiers, seule la ligne de `design.klassen-existieren.test.js` est à combiner.

## Suite (13.12, après le message de Z1) — les 8 onglets, le kit commun Zp, le moniteur 2560 × 1080
- **Kit commun D1** : `premium/stil.js` (feuille `zp-*`) et `premium/Teile.jsx` repris tels quels de
  `z1/d1-premium-zwilling-1213` (mêmes blobs : aucun conflit à la fusion de D1). Chaque écran premium du Regler est
  enveloppé dans `<Zp>` (cadre `ReglerHuelle`, chargement, échec) ; réutilisés : `ZpKette`, `ZpStatus`, `ZpErst`, `ZpAktion`.
  Défaut relevé dans le kit D1 (`premium/stil.js` l. 66-68, règle tronquée : chaque valeur de `ZpKette` en rouge) —
  corrigé **chez moi seulement** sous `.zpl`, fichier de D1 non touché ; **à corriger par D1**.
- **Trois onglets de fix2 en premium** (une ligne `Wahl` chacun dans `ReglerSeite.jsx`, AUS = l'onglet de fix2 à l'octet) :
  - **Glieder** : le maillon qui freine (goulot parmi les maillons MESURÉS seulement : « Bestätigt », −7 Pkt.), « Jetzt
    zuerst » (son levier le plus fort → Fristen), la chaîne d'un coup d'œil (`ZpKette`), chaque maillon Ist / Soll
    (source) / Erreichbar, tendance, Stellschrauben avec la valeur en vigueur et les maillons touchés ; Freigegeben /
    Bilanz « nicht gemessen », jamais 0 % ; sans historique : un état vide, pas six « nicht gemessen ».
  - **Fristen** : « 2 von 11 eingestellt », les réglées d'abord, filtre segmenté par sorte, formulaire à côté (boutons
    segmentés, bouton gelé qui dit pourquoi), « Ziel » plus jamais répété ; 2 colonnes à 1920, 3 à 2560.
  - **Vergleich** : A | B côte à côte, « Beide durchspielen », verdict en une phrase et chiffre fort (0 : 3), chaque
    mesure Heute | A | B avec l'écart et « besser » ; état vide élégant avant le calcul.
- **Selbstständigkeit** reprend l'échelle unique du Netz de fix2 (`useNetzStufen` : « Gilt: Stufe n · von der Leitung · Netz … »).
- **Moniteur** : à 2560 × 1080 et 1920 × 1080 l'essentiel de Glieder, Fristen, Vergleich tient dans 1080 px (deux colonnes) ;
  1440 et 390 relus ; clair et sombre.
- Fichiers neufs : `reglerPremium/GliederPremium.jsx`, `FristenPremium.jsx`, `VergleichPremium.jsx`, `modellVoll.js` ;
  banc `__tests__/hotfix-regler-1213-voll.test.jsx` (9 cas) ; monde : `leitstand()`, `FRISTEN`, `planWochen()`.
- Commits : `fc762f4713` (code), `6de0672628` / `528e6ee9a1` (Fristen compact + captures), + ce rapport.
- **Captures** (`captures-hotfix-regler-1213/`) : AVANT / APRÈS des 8 onglets + détail d'objectif, 2560 / 1920 / 1440 /
  390, clair / sombre, + vide Glieder ; relues ; **aucun débordement** mesuré. Défauts trouvés et corrigés à la relecture :
  colonne gauche vide à 2560 (Glieder), « Leistungsnachweis-e » coupé à 390, « nicht gemessen » ×3 par ligne, filtre
  écrasé en colonne, titres comprimés, « Ziel » en double, page plus haute que 1080 (Fristen), « 100 » vs « 100 SI »
  dans la scène, colonne vide avant le calcul (Vergleich), « heute » répété sous la colonne Heute.
- **Bancs** : `hotfix-regler-1213-voll` 9/9 et `hotfix-regler-1213` 16/16 (UTC et Berlin) ; périmètre zwillingRegler +
  design + n301 : UTC 404/409 → après corrections design 546/550 en **Europe/Berlin** (52 fichiers). Rouges, tous
  hérités : `concept-reste-1213-aus` ×3 (mêmes rouges sur le commit poussé avant ce travail, vérifié dans un worktree) ;
  `design.schrift-einheitlich` : tailles 11/12/24/28 px dans `leitstand/Leitstand.jsx`, `ReglerVoll.jsx`,
  `ProfilZieleVoll.jsx`, `components/VerteilungRegler.jsx` (fichiers de fix2, arrivés par la fusion) — pas les miens.
- Bancs : le contrôle « jetons de la maison » de mon banc ne lit plus que MES pièces de `premium/` (le kit D1 a ses bancs) ;
  la feuille `premium/stil.js` déclarée dans `design.klassen-existieren` (comme chez D1).

## Reste
- `concept-reste-1213-aus` : 3 rouges hérités (bande + Kette d'avant HF1 / fusion), à signaler à HF1 / C-reste.
- Szenarien « effet en heures » : le simulateur serveur (`zwilling_szenario_vorschau`) ne compte que des lignes et des
  étapes ; une conversion en heures demanderait une mesure serveur neuve (hors hotfix).
- Pose : clé AUS ; à allumer après la PORTE, avec `fix:stundenkette_wahrheit_1213` de HF1.

## Suite — le Leitstand en ULTRA PREMIUM (clé `zwilling:leitstand_premium_1213`, AUS par défaut)
- Demande : « Fais aussi le Leitstand en ultra premium avec le kit Zp ». Fiche : `docs/schalter/zwilling-leitstand-premium-1213.md`.
- Même lecture, mêmes calculs, mêmes ports que la vue d'hier ; une ligne `Wahl` dans `leitstand/Leitstand.jsx`. Kit Zp de D1
  (cadre `<Zp>`, ZpStatus, ZpAktion) + pièces `zpl-` + feuille propre `zls-` ; les jetons `--tbd-*` via `section.tb-modul[data-design]`.
- Écran : héros (maillon qui perd le plus, part jusqu'au bout, fraîcheur, Zeitraum en puces), 4 tuiles, chaîne en flux
  (pertes entre maillons, Soll sur chaque barre, maillon ouvert avec pertes et gestes Soll), exceptions par heures avec l'âge
  (Q6), poids des profils, conditions. 2560 et 1920 : trois colonnes, l'essentiel sous 1080 px ; 1440 : deux ; 390 : une.
- Défauts vus en captures et corrigés : rendu sans jetons (cadre `tb-modul` manquant), colonne de droite rétrécie,
  1920 en deux colonnes (exceptions sous 1080 → seuil trois colonnes à 1500 px), Zeitraum coupé sur deux lignes à 390.
- Captures avant/après 2560/1920/1440/390 × clair/sombre + maillon ouvert : `captures-leitstand-premium-1213/` (aucun débordement).
- Banc `leitstand-premium-1213` 5/5 (modèle = chiffres d'hier ; AN monté ; maillon ouvert ; AUS au caractère près ; Leitstand
  éteint = rien). `design.klassen-existieren` lit la nouvelle feuille. zwillingRegler + design : 438/438 UTC et Berlin ;
  smart + design : 487/487 UTC et Berlin.

## Suite — demande Z1 après la fusion (13.12)
- Fusion `z1/zwilling-fusion-1213` mergée deux fois (b41169beb9, 57eaf2e554) ; conflits : `design.klassen-existieren`
  (les deux feuilles gardées), scène leitstand (`?premium=1` et `?prem=1`), `premium/Teile.jsx` (ZpUmschalter de D1 + mon ZpAktion).
- Deux Leitstand premium coexistent : D1 sous `zwilling:premium_ueberall_1213` (dans `LeitstandAnsicht`), le mien sous
  `zwilling:leitstand_premium_1213` (export par défaut, prioritaire si les deux clés sont AN). À trancher par Z1.
- D1 vérifié en capture : « Qualitätsmanagement » entier (1440/390) ; trou à 1440 sous « Gewicht der Profile » corrigé
  (colonne de droite empilée, `data-stapel`, entre 860 et 1499 px) — ea22c9a38e.
- `audit-gesten-und-gardes` : ③ `je_profil` est écrit par le serveur (`zwilling_vertretung_last`, migration
  20261213090000 l. 571, rendu par `zwilling_szenario_vorschau`) → nommé dans `SERVEUR_SQL` avec sa preuve relue ;
  ① `ZpAktion` nomme son `onClick` (le bouton porte son geste en clair). Banc 6/6.
- Q6 côté client sous `zwilling:q6_konzept_1213` : carte « vom Fakt zur Prognose » + onglet « Einstellen » (≤ 3 par profil) ;
  banc `q6-einstellen-prognose-1213` 6/6 ; tableau Q6 mis à jour (15.14, 15.15, 16.4, 16.6).
- Bancs zwillingRegler + smart + design + audit : 896/897 UTC et Berlin. Le rouge : `katalog-ueberall-1213-schirm` ①,
  **hérité de la fusion** (rouge aussi sur `origin/z1/zwilling-fusion-1213`, vérifié en worktree) : règles CSS
  `.zvr-ueber[data-hf2]` ajoutées sans clé dans la feuille de `VerteilungRegler` (HF2) — pas touché ici.
- Capture DigZw (demande Z1) : `captures-digzw-1213/` — onglet « Übersicht » du Digitaler Zwilling, avant (`p=0`) / après
  (`zwilling:digzw_premium_1213`), 2560/1920/1440/390, clair/sombre, scène pilotée comme son banc (horloge fixée,
  `__magasin` puis `__start`). Aucun débordement. Défaut vu, à HF4 (non touché) : à 2560 le héros « Übersicht » reste seul
  dans une colonne gauche étroite (~330 px de haut) — tout le reste est à droite, la colonne gauche est vide dessous.
- Fusion `0b059e45f8`+ remergée sans conflit ; la colonne de tête du Regler à 2560 est laissée à HF2.
- Décision Z1 : mon Leitstand premium est LE Leitstand. Vérifié : clés `leitstand_premium` + `premium_ueberall` AN → un seul
  Leitstand monté (le mien), celui de D1 absent — banc `leitstand-premium-1213` (6/6) et capture par l'export par défaut
  (`?montiert=1`, comme `Lage`) : `captures-leitstand-premium-1213/beide-schluessel-an-*`.
- Q6 16.2 réalisé côté client (LN incomplet dans l'impact d'absence) ; 16.3 relu et précisé.
- Q6 serveur (demande Z1 « le reste serveur ») : 15.6 curseur libre (640100, fe9886804a) ; 15.11 rejeu par levier (640200,
  a0f9b785dd) ; 16.3 moteur de remplacement serveur (640300) et 16.6 + annexe 6 (640400) — voir le tableau Q6 et la fiche.
  Bancs zwillingRegler + zwillingZustand + smart + design + audit + vertretung-pglite : 1053/1054 UTC et Berlin (le rouge
  hérité `design.schrift-einheitlich` = `diagnose/components/ClientFehlerTafel.jsx` fontSize:12, signalé à Z1).
