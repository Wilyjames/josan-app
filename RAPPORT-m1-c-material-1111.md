# RAPPORT — M1.c-material (material + Mietmaterial) — branche `m1/c-material-1111`

Base : `origin/coord/train-ecrans-5` @ac82d59cc (train 29). Chef : M1.chef-modules.

## 1. MIETMATERIAL — proposition sur les trois questions ouvertes (pour M1, qui tranche)

### 1.0 Ce que j'ai lu avant d'écrire (rien d'inventé)
- **Le Wortlaut (`docs/ANFORDERUNGEN-WORTLAUT.md`) ne contient AUCUNE clause Mietmaterial** : zéro occurrence de « Miet », « Kaution », « loué ». La seule parole de Wilfrid sur le sujet est le verbatim du 10.11 recopié en tête de `src/modules/material/miete.js:4-10` : « Le matériel qu'on prend parfois ne nous appartient pas. […] un matériel qu'on a loué, on doit s'assurer qu'à la fin du chantier ou à la fin de l'utilisation […] ce matériel-là doit être remis là où on a loué. […] on doit mettre le prix, on doit même suivre aussi même les costings du matériel. On doit mettre le temps d'utilisation. […] une partie réellement qui s'occupe de la Buchhaltung du matériel et du suivi du retour. » Ce verbatim n'est pas dans le fichier Wortlaut (manque à signaler à A : c'est son fichier).
- Les questions, mot pour mot (`coord/uebergabe:UEBERGABE-A-1111.md:57`) : « Mietmaterial : vue Buchhaltung pour la Lohnbuchhaltung ? remboursement de la Kaution ? date de fin de Baustelle = clôture du projet ? » ; et `PASSATION-COORDINATEUR-1111.md:68` : « ouvrir la vue Buchhaltung à la Lohnbuchhaltung ? Qui lit les montants au Personalbuch ? ».
- Décision acquise n° 34 (`DECISIONS-1111.md:41`) : « Mietmaterial : vue Buchhaltung pour la Lohnbuchhaltung / montants au Personalbuch | NON aux deux (aucun montant montré à un profil de plus). »
- **M1 a déjà publié une DECISION Mietmaterial sur le bus à 03:40:38Z** (`inbox/A/20261111T034038Z-M1-A-sisj.md`, copie M2), avant ma proposition. Ce qui suit la confronte au code : accord sur 1 et 2, une réserve sur 3, et trois contraintes de fichiers que la DECISION ne connaissait pas.
- État du code : Mietmaterial est dans le train 29 (tiroir `state:material.miete`, 5 portes `_mieteTor` dans `repository.js:3196-3328`, juges purs `miete.js`, écran `MaterialMiete.jsx`). Lot A (lignes, interrupteur `material:miete_zeilen`, migration 20261111101000) n'est PAS dans `coord/train-ecrans-5` (candidate train 30). Lot J remplace la liste `MIETE_GELD_ROLLEN` par le droit `material.miete_geld` (même semence).

### 1.1 Vue Buchhaltung
- **Clause** : Wortlaut muet ; verbatim du 10.11 : « une partie réellement qui s'occupe de la Buchhaltung du matériel et du suivi du retour » (= la Materialwirtschaft, pas la paie). Décision n° 34 : NON.
- **Proposition** : INCHANGÉE. Aucun profil de plus. Fait étonnant relevé : la Lohnbuchhaltung est DÉJÀ dans la liste qui lit les montants (`miete.js:327` `MIETE_GELD_ROLLEN = master, chefin, lohn, material, einsatzleiter`), mais elle n'ouvre pas le module material → la question « ouvrir à la Lohnbuchhaltung » portait sur l'ACCÈS à l'écran, et la n° 34 dit non. Je ne retire pas `lohn` de la liste (ce serait réduire un droit ; et le Lot J en fait un droit réglable).
- **Raison** : n° 34 acquise ; le Lot J donne déjà à A le levier (droit `material.miete_geld`).
- **Effet** : écrans 0, base 0, droits 0. **Interrupteur : aucun.**
- **Note pour après le VERDICT du Lot J** : `MaterialMiete.jsx:36` `GELD_HINWEIS` nomme en dur les cinq profils ; dès que le droit est réglable, cette phrase peut mentir. À corriger chez moi quand J est fondu (phrase sans liste de profils).

### 1.2 Kaution
- **Clause** : verbatim « on doit mettre le prix, on doit même suivre aussi même les costings du matériel » + « suivi du retour ». Le code dit déjà (`miete.js:44-45`, écran l. 232) : « Die Kaution wird hinterlegt und zurückgefordert — sie zählt nicht zu den Kosten » — mais rien ne suit le « zurückgefordert ».
- **Proposition** (= point 2 de la DECISION, précisé) :
  - Par location qui porte une Kaution > 0 : un état **« Kaution offen » / « Kaution erstattet »** avec le jour (Berlin), l'auteur, une note ; réversible avec motif (« Erstattung zurücknehmen », Grund Pflicht) ; trace dans `verlauf`, `audit` et l'Eventlog (sans montant, comme la relecture C6).
  - Geste offert sur la carte et dans la table **dès que le retour est confirmé** (avant le retour : rien à réclamer) ; possible aussi dans le même geste que « Rückgabe bestätigen » (case à cocher).
  - Vue Buchhaltung : un chiffre « Kaution offen » (somme + nombre) et un filtre « nur offene Kaution » ; CSV : deux colonnes ajoutées EN FIN (« Kaution erstattet am », « Kaution erstattet von »).
  - Une location rendue dont la Kaution est ouverte **ne s'archive pas en silence** : la question d'archivage le dit (« Kaution noch offen ») — avertissement, pas refus.
  - La Kaution reste HORS coûts : `mietKosten`, `kostenImMonat`, Statistik inchangés ; donc **pas de contrôle de mois clos** sur ce geste (aucun coût d'aucun mois ne bouge).
- **Raison** : une Kaution non rendue est de l'argent dehors que personne ne voit ; c'est le « suivi du retour » appliqué à l'argent déposé.
- **Effet** — écrans : `MaterialMiete.jsx` (carte, table, chiffre). Base : aucun schéma, deux champs de plus dans l'objet location (`kautionErstattetAm`, `kautionErstattetVon`, + note) ; **aucune migration** ; avec le Lot A allumé, la location part en ligne par la même porte (rien à ajouter au serveur : la ligne est l'objet entier). Droits : écrit par qui écrit déjà Mietmaterial (`materialRechtFehler`) ; montré seulement à `mieteGeldSicht` (les autres profils ne voient ni le montant ni l'état — sinon « Kaution offen » révélerait qu'un montant existe… en fait l'état seul ne révèle aucun euro : je propose de montrer l'ÉTAT à tous ceux qui ouvrent l'onglet et le MONTANT aux seuls profils d'argent ; à trancher).
- **Interrupteur : aucun** (rien n'est retiré à personne, aucun calcul ne change).
- **Contrainte de fichiers (inconnue de la DECISION)** : `miete.js` est dans les lots J et C, `repository.js` dans le lot C. Tant qu'ils n'ont pas leur VERDICT je n'y écris pas. Le code Kaution tient donc dans des fichiers NEUFS : `mieteKaution.js` (juges purs) et `mieteKautionTor.js` (porte `seriellesRepository(MATERIAL_KEY, …)` — même file `sSeriell` par clé que `_mieteTor`, donc sérialisée avec les 5 autres) ; seul `MaterialMiete.jsx` (libre) est modifié. Les colonnes CSV (`mieteCsv` est dans `miete.js`) attendent le VERDICT de J et C.

### 1.3 Fin de Baustelle
- **Clause** : verbatim « à la fin du chantier **ou à la fin de l'utilisation** […] ce matériel-là doit être remis là où on a loué ».
- **Aujourd'hui** : la fin = dernier jour PLANIFIÉ de la Baustelle dans le Wochenplan (`logic.js:1894 baustelleEnden`, lu par `miete.js:206 mieteEndeVon`) ; l'alerte « Baustelle beendet — Mietmaterial noch nicht zurückgegeben » s'allume le lendemain. L'écran ne reçoit que `weeks` (`App.jsx:15640`), pas les projets.
- **Ce que « clôture du projet » veut dire dans le code** : il n'existe PAS de clôture ; il existe « Archivieren » (`projekt.archiviert / archiviertAm`, audit 10.11 m1) qui « CACHE sans jamais supprimer, et qu'on peut défaire » — un geste de rangement, pas un fait de chantier — et la suppression d'un Kasten (`baustelleEntfallenAm`, S77), que le radar du matériel PROPRE lit déjà (`logic.js:2099-2125`).
- **Proposition** :
  1. Le dernier jour planifié reste LA fin (inchangé).
  2. L'archivage du projet vaut fin **quand le plan ne dit rien de plus tard** : sans aucun jour planifié → la date d'archivage ; avec un dernier jour planifié déjà passé → inchangé (le plan a déjà sonné). **Réserve sur la DECISION** (« la plus ancienne des deux dates ») : si le projet est archivé alors que le plan porte encore des jours À VENIR, la plus ancienne ferait sonner « Baustelle beendet » sur un chantier qui tourne ; le verbatim dit « à la fin de l'utilisation » → je propose que le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui. Seul ce cas diffère de la DECISION.
  3. **Trou réel trouvé** (par analogie S77, à ajouter) : une Baustelle retirée ENTIÈREMENT du plan (Kasten supprimé) n'a plus de dernier jour → une location dessus ne reçoit JAMAIS « Baustelle beendet » ; seule la date de retour prévue sonne. Proposition : une location ouverte dont la Baustelle n'a aucun jour planifié et dont le Beginn est passé reçoit le signal « Baustelle nicht (mehr) im Plan ».
- **Raison** : le plan prévient à temps ; l'archive est le seul autre fait daté ; le Kasten supprimé est le cas où plus rien ne sonne.
- **Effet** — écrans : textes d'alerte de l'onglet Mietmaterial et compteur de l'en-tête (`MaterialModulKopf.jsx`) ; base : aucune écriture ; une LECTURE de plus (`state:projekte`, déjà chargée par l'app) ; droits : aucun. Jointure projet ↔ Baustelle par `gehoertZuProjekt` (`projekte/logic.js:75`), le juge existant, pas un second.
- **Interrupteur : aucun** (une alerte de plus ne réduit rien ; aucun calcul de coût : `mietTage` compte jusqu'au retour réel, pas jusqu'à la fin de Baustelle).
- **Contraintes** : (a) passer les projets à l'écran = une prop dans `App.jsx:15640` (compte A) OU une lecture par le hook du module projekte depuis `MaterialMiete.jsx` (pas de fichier partagé) → je prends le hook ; (b) `mieteHinweise` / `mieteEndeVon` sont dans `miete.js` (lots J, C) → la fabrique « fin » neuve vit dans un fichier neuf `mieteEnde.js` et l'écran l'appelle à la place de `mieteEndeVon` ; aucun changement de `miete.js` avant VERDICT.

### 1.4 Ce que j'attends de M1
Confirmer ou corriger : (i) 1.2 « état visible à tous, montant aux profils d'argent » ; (ii) 1.3 point 2 (le plan l'emporte s'il porte un jour à venir) contre « la plus ancienne des deux » ; (iii) 1.3 point 3 (Baustelle sortie du plan). Je n'écris pas ce code avant la réponse ; la revue continue.

## 2. REVUE COMPLÈTE material

### 2.1 Fautes routées vers le module (relevé complet, relu dans git)
- Reçues sur le bus : P024-01, 02, 04, 05, 06, 07, 08 (M1.r15a) ; INFO de M1.r25 (P034-02 + migration 307100 s'écrivent sur `a/corr-g3-divers-1111`).
- **Déjà corrigées sur `a/corr-g3-divers-1111` (wagon de M1.r25, non fondu) — PAS refaites** : P024-01, 02 (= P094-05) et P024-04 (= P094-03) par db65b1d470 ; P064-01..08 par 9c11f1a1a0 ; P074-F1/F2 par 8b4641766c ; P014-1..4 par b40b304cdf ; P084-02/03 par 4d4244fece ; P084-04 par f6548e101f ; P094-04 par b4ce052e16 ; P004-01/03/06 par 513d498907 + 0a708b8559 ; F63 par 065b8dee1a. F7 (lot J) par b41c851b51.
- **Corrigées ici (wagon 1)** : P024-06, P024-07, P094-06 part `BaustellenQr.jsx:145`.
- **Gelées (fichier dans un lot non fondu), à faire après VERDICT** : P024-05 (`repository.js:805`), P024-08 (`MaterialAktionSheet.jsx`), P094-06 part `MaterialMaBereich.jsx:259`. P034-02 et P004-02 : attribuées à M1.r25.
- **Vidéo n° 14 à 17** (Material du Mitarbeiter, sans ligne citée) : touchent `MaterialMaBereich.jsx` (gelé) ; à instruire après VERDICT.

### 2.2 Défauts trouvés par la revue et corrigés (wagon 1, tête 156b79e9c8)
| n° | gravité | fichier | défaut | banc |
|---|---|---|---|---|
| P024-06 | MAJEUR | bewegung.js:345, 409 | retour et jambe de transfert fusionnés comme double scan → « Noch draußen 6 » au lieu de 2 | p024-06-07… (7 rouges / 8 avant) |
| P024-07 | MAJEUR | bewegung.js:645, 678 | retour de compensation d'un storno compté en « Zurück » → « Noch draußen 0 » au lieu de 1 | idem |
| M1C-01 | MAJEUR | baustellenQr.js:91, BaustellenQr.jsx | feuille Ausgabe du Baustellen-QR : le renvoi après un refus partiel reposait la sortie déjà écrite (stock et coût doublés) → clef par envoi et par article | m1c-01… (5 rouges / 8 avant) |
| M1C-02 | mineur | BaustellenQr.jsx | garde du double clic = état React → ref synchrone | idem |
| M1C-03 | MAJEUR | BaustellenQr.jsx:145 | `type="number"` : « 5,5 » → 55 → ZahlFeld (= P094-06) | idem |
| eslint | — | MaterialLageVerbrauch.jsx:485 | react-refresh/only-export-components → `verbrauchEreignis.js` | eslint exit 1 → 0 |

### 2.3 En cours
Revue en profondeur des fichiers libres (logique et composants), écrans 390/820/1440 au Chromium local (banc de démarrage PGlite, réseau coupé hors localhost).

## 3. Fichiers gelés par un lot (pas touchés avant VERDICT)
- Lot J : `miete.js`, `schreibZeile.js`.
- Lot C : `baustelleArtikelweise.js`, `logic.js`, `miete.js`, `repository.js`, `components/MaterialAktionSheet.jsx`, `MaterialMaBereich.jsx`, `MaterialVerfolgung.jsx`, `MaterialVorschlaege.jsx`, `__tests__/agenten-material-stille-entscheidungen.test.js`, `__tests__/r3638-matux-p2-kpi-klickbar.test.js`.
- Lots K, H, L : rien dans `src/modules/material/**`.

## 4. Migrations
Aucune (plage 20261111412600–412999 intacte).

## 5. Bancs (codes nus)
| quand | commande | résultat |
|---|---|---|
| avant (ac82d59cc) | `npx vitest run src/modules/material` | 132 fichiers, 1482 tests, 0 rouge, exit 0 |
| avant | `npx eslint src/modules/material` | 1 erreur, exit 1 |
| wagon 1 (156b79e9c8) | `npx vitest run src/modules/material` | 134 fichiers, 1498 tests, 0 rouge, exit 0 |
| wagon 1 | + 7 bancs hors module lisant bewegung.js / MaterialLageVerbrauch.jsx | exit 0 |
| wagon 1 | `npx eslint src/modules/material` | exit 0 |

## 6. RENDU
- Wagon 1 : bus `20261111T035544Z-M1_c-material-A-lqfv` — 0 derrière / 3 devant, merge-tree propre, aucune migration.

## 7. Signalé (règle §7)
Les 4 premiers commits de la branche (jusqu'à 548453920d) portent une ligne « Co-Authored-By » avec un nom de modèle, posée par défaut par le harnais avant que la règle me soit rappelée. Laissés tels quels (aucun force-push). Les commits suivants ne la portent plus.

## 8. Écrans 3 tailles (mesure du 11.11, profil material, Chromium local, PGlite)
- 1440 : 18 écrans mesurés (5 Bereiche et leurs Reiter) — aucun débordement horizontal, aucun élément hors vue, 0 erreur de page, 0 appel hors localhost. « Bestand & Radar » : 48 boutons/champs de moins de 28 px de haut (à regarder). Ouverture d'un Bereich : 6,0 à 8,3 s montre en main, dont 1,5 s + 1,5 s par Reiter d'attente du script (pas une mesure de lenteur fiable, à refaire proprement).
- 390 et 820 : NON MESURÉS — mon script n'a pas trouvé l'entrée « Material » (navigation repliée dans le tiroir `aside.side`) ; à refaire en ouvrant le tiroir. Outil : scratchpad (hors dépôt), à réécrire.

## 9. WAGON 2 — Mietmaterial selon la DÉCISION adoptée (bus …M1-A-sisj + …qs4m), 11.11
Relève (§8) de l'ancienne session ; merge `origin/coord/train-ecrans-5` (train 30 @7e8b6d789f), jamais rebase. VERDICT wagon 1 (ack A lqfv) : « en file train 31, PRÊT au hash rendu ».
- (ii) `mieteEnde.js` (neuf) : `mieteEndeLeser(weeks, stammdaten, heute)` — le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui ; sinon l'archive de la Baustelle (`stammdaten.baustellenArchiv`, la seule « Archivieren » réversible d'une Baustelle) vaut fin ; fin = la plus ancienne des dates connues.
- (iii) même fichier : signal en lecture seule `nicht_im_plan` (« Baustelle nicht (mehr) im Plan ») : location ouverte, Beginn < aujourd'hui, Baustelle sans aucun jour planifié et non archivée. Aucun statut stocké ne change ; compté dans `faellig` pour que l'en-tête = la liste d'alertes (relecture C7).
- (i) `mieteKaution.js` (neuf) : `kautionStand`, `kautionFehler`, `kautionOffenListe` ; porte `mieteKautionSetzen` (fin de `repository.js`, même `seriellesRepository(MATERIAL_KEY)` → même file `sSeriell`, même `torWache`, même droit ; EN PLUS `mieteGeldSicht(rolle)` ; double clic = existant ; retour à « offen » = motif ; hors coûts : aucun mois clos). Champ `kautionErstattet = { am, von, ts }` ; `mieteSpeichern` le garde.
- Écran `MaterialMiete.jsx` : état + date de la Kaution sur la carte, case « Kaution erstattet » dans « Rückgabe bestätigen », bouton « Kaution erstattet » après coup (date), « Kaution wieder offen » (motif), liste « Kaution offen » en Buchhaltung — tout derrière `geld` ; tuile « Baustelle nicht im Plan ». `MaterialModulKopf.jsx` : même leser.
- Interrupteur : AUCUN. Rien n'est retiré à un profil : le montant de la Kaution était déjà réservé à `mieteGeldSicht` ; l'état est neuf et suit la même règle ; les signaux s'ajoutent. Pas de calcul de paie.
- `miete.js` (gel J/C) : NON touché (enveloppé). Sans migration.
- BESOIN côté A (App.jsx, compte A seul) : passer `stammdaten={data.stammdaten}` à `<MaterialMiete …>` (l.15640) et à `<MaterialModulKopf …>` (l.15613). Sans cette prop, la règle (ii) de l'archive reste inerte (le plan seul, comme avant) ; (i) et (iii) marchent déjà.
- Inventaire des portes `k1-material-baustelle-basis.json` : + `mieteKautionSetzen` (même précédent que le 10.11 ; la liste des droits est inchangée).
- Bancs : `miete-entscheidung-ende-kaution.test.js` (18, rouge avant : modules absents), `miete-entscheidung-schirm.test.jsx` (6). `vitest src/modules/material` + `lot-a/miete-zeilen-pglite` : 137 fichiers, 1548 tests, 0. eslint material : 0.

## 10. WAGON 3 — fautes de la boîte (11.11)
| Faute | Fichier | Correction | Banc (rouge avant → vert) |
|---|---|---|---|
| P094-06 (zey6), part MaBereich | `MaterialMaBereich.jsx:259` | « Angenommen » : `type="number"` → `ZahlFeld` (« 2,5 » = 2.5) | `p094-06-v15-ma-bereich-felder.test.js` |
| V-15 (zmju) | `MaterialMaBereich.jsx:655` | champ fichier natif caché, bouton « Foto aufnehmen oder wählen » + nom du fichier ; NEUTRE EN LIGNES (l'ancre l.665 des fichiers de jour du Gate Sweep ne bouge pas) | même banc |
| PR-verw-c-01 (0bvp) = P024-05 | `repository.js` l.334, l.804 (neutres) + fin de fichier | empreinte de LECTURE `_fp` (posée par `uebersicht`, jamais persistée, ôtée par `sSet`) ; `inventarSpeichern` refuse « Der Artikel wurde inzwischen geändert — bitte neu öffnen » si un champ du formulaire a changé au magasin depuis ; double clic = existant ; fiche sans `_fp` = comme avant. Sans toucher App.jsx | `pr-verw-c-01-artikel-veraltet.test.js` (6) |
| PR-verw-c-02 (ap23) | `baustellenQr.js`, `BaustellenQr.jsx:128` | ① déjà au wagon 1 (clef `ruf` par envoi, `${ruf}:${artikelId}`, M1C-01) — prouvé ; ② la feuille ôte de `mengen` les lignes déjà écrites (`ohneGebuchteZeilen`) | `pr-verw-c-02-ausgabe-lot-wiederholt.test.js` (3) |
| PR-verw-l-05 (ssum) | `baustellenSicht.js`, `logic.js:2416-2423` (neutres) | index des mouvements bâti une fois (article × Baustelle trié, article, id), passé à `traegerAnteile` (paramètres facultatifs, résultat identique) et à `einheitenAufBaustelle` | `pr-verw-l-05-traeger-je-position.test.js` (banc de M2 repris, borne 12 inchangée) |
| P024-08 (ltd6) | `MaterialAktionSheet.jsx:9, :32` (neutres) | Échap ferme la fiche (pas pendant un envoi, pas si une boîte au-dessus a pris la touche) | `p024-08-aktionsheet-escape.test.js` |

CHIFFRES PR-verw-l-05 : lectures de `artikelId` 87 960 = 244,3 par mouvement → ≤ 12 (banc vert) ; temps (Node, 400 articles / 1 200 mouvements, moyenne de 5 rendus) 168,6 ms → 46,3 ms.
NON TOUCHÉ (lignes modifiées par a/corr-g3-divers-1111, M1.r25, non fondu) : les autres `type="number"` du module — `MaterialBaustellen.jsx:217, 327, 329, 334`, `MaterialVerfolgung.jsx:245, 947` (même classe que P094-06, côté Lager) ; à reprendre après le VERDICT de corr-g3.
Le banc de M2 pour PR-verw-c-01 (`verw-c-01…rouge`) bâtit la fiche depuis `MEM` et non par `uebersicht` (le chemin réel de l'écran) : il reste rouge par construction ; mon banc joue le chemin de l'écran. Le banc `verw-c-02…rouge` appelle `baustellenAusgabeBuchen` sans `ruf` (l'écran le passe depuis le wagon 1).
ltd6 (P024) : P024-05 et P024-08 faites ici ; le reste fait au wagon 1 ou sur corr-g3.
BANCS JOUÉS : `vitest src/modules/material` + `src/__tests__/lauf4/kontrollen.test.js` + les 136 bancs hors module qui importent `modules/material` : 277 fichiers, 4 382 tests, code 0 ; eslint `src/modules/material` : 0. Migrations : aucune.

## POINT D'ARRÊT (TRANSMISSION À M2, ordre de M1.chef-modules / Wilfrid 09:50Z, PROTOCOLE §9 — 11.11)
ARRÊTÉ. Arbre propre, tout poussé sur `m1/c-material-1111` (tête : dernier commit, « WIP … transmission M2 »).

FAIT (rendus au chef) :
- Wagon 2 @de0e213479 — Mietmaterial selon la décision (§9 ci-dessus).
- Wagon 3 @9146b55df2 — fautes de la boîte (§10 ci-dessus). Bancs : 277 fichiers, 4 382 tests, 0 ; eslint 0.
- WIP (dernier commit, APRÈS le wagon 3) : `repository.js:804` ajoute `artikel.qrNeu !== true &&` à la garde PR-verw-c-01. RAISON : les gestes « QR-Code neu/ändern » (`MaterialQrCodes.jsx:63`, `MaterialVerfolgung.jsx:1755`) recopient la fiche LUE (avec `_fp`) ; sans cette condition, la garde voyait « gleich » et rendait l'article SANS refaire le QR (régression du wagon 3). Banc à écrire (rouge sur 9146b55df2, vert ici) : lire l'article par `uebersicht()`, appeler `inventarSpeichern({ ...lu, rolle: "material", qrNeu: true, qrErsetzt: matQrKennung(lu) })`, attendre un code changé (`matArtikelCode`) ; puis rejouer `vitest src/modules/material` + les bancs hors module qui importent `modules/material` et rendre ce wagon à A AVANT ou AVEC le wagon 3.

RESTE À FAIRE (pour M2) :
1. Le banc QR ci-dessus, puis rendre le WIP.
2. BESOIN A : `stammdaten={data.stammdaten}` à `<MaterialMiete …>` (App.jsx:15640) et `<MaterialModulKopf …>` (App.jsx:15613) — sinon la règle « archive de Baustelle » reste inerte.
3. Après VERDICT de a/corr-g3-divers-1111 : les autres `type="number"` du module (`MaterialBaustellen.jsx:217, 327, 329, 334`, `MaterialVerfolgung.jsx:245, 947`) → `ZahlFeld` (classe P094-06).
4. Écrans 390/820 : NON MESURÉS. Script prêt (lancé, interrompu par l'ordre d'arrêt, aucun résultat) : réutilise `src/__tests__/mod-mab3-1111/harnisch.mjs` (`starten({ viewport })`, `materialWelt()`, `saeen`), se connecte avec `KONTEN.find(k => k.drole === "material")` de `scripts/r33/boot-bank/welt.mjs` (mot de passe `PASSWORT` du même fichier), ouvre « Material » (lien visible, sinon bouton de menu), clique chaque Bereich (`MAT_BEREICHE`, matBereiche.js) puis chaque Reiter (`MAT_REITER_LABEL`), mesure `document.documentElement.scrollWidth > innerWidth`, éléments hors vue (hors parents à overflow auto/scroll/hidden), boutons < 32 px, erreurs de page, appels hors localhost ; captures par Reiter. Le monde semé ajoute `miete` (2 locations, l'une avec Kaution, l'autre rendue).
5. Revue en profondeur (logique, composants) : non faite. Vidéo n° 14–17 : non instruites.

MESSAGES DU BUS : tous traités et acquittés (zey6, zmju, 0bvp, ap23, ssum, ltd6, qdn6, xmeb ; lsy0 acquitté avant). Aucun non traité.
MIGRATIONS : aucune. INTERRUPTEURS : aucun.

## ANCIEN POINT D'ARRÊT (SAUVEGARDE §8, ordre de M1.chef-modules relève, 11.11 ~08:45Z)
ARRÊTÉ. Arbre propre, tout poussé. Tête : voir le dernier commit de `m1/c-material-1111`.

FAIT : proposition Mietmaterial (§1) ; wagon 1 rendu à A (bus 20261111T035544Z-M1_c-material-A-lqfv, tête 156b79e9c8, pas encore de VERDICT lu) ; eslint 0.

MIETMATERIAL — TRANCHÉ PAR M1 (message de l'ancien chef, 03:55Z), RIEN ENCORE CODÉ :
- (i) Kaution : état ET montant visibles aux SEULS profils `mieteGeldSicht`.
- (ii) le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui ; « Archivieren » ne vaut fin que sans jour planifié à venir.
- (iii) signal en lecture seule « Baustelle nicht (mehr) im Plan » pour une location ouverte, Beginn passé, Baustelle sans aucun jour au plan.
- Fichiers : neufs `mieteKaution.js` (+ porte sur la file `sSeriell` de MATERIAL_KEY), `mieteEnde.js`, + `MaterialMiete.jsx` ; `miete.js` gelé (lot J) ; colonnes CSV après les VERDICTS.
- GEL corrigé par M1 : le lot C ne gèle dans material que le banc qu'il a écrit → `repository.js` et `logic.js` sont libres côté C (vérifier `git log origin/coord/train-ecrans-5..origin/a/lot-c-sid-1111 -- src/modules/material`). Restent gelés par corr-g3 (M1.r25) les lignes qu'il a nommées.

FAUTES REÇUES SUR LE BUS, NON TRAITÉES (non acquittées) :
- 20261111T035158Z-M1_r17b…zey6 — P094-06 : part `BaustellenQr.jsx:145` DÉJÀ FAITE au wagon 1 ; part `MaterialMaBereich.jsx:259` à faire.
- 20261111T040405Z-A_q-f22b…qdn6 — F22b eslint material, 1 erreur : DÉJÀ FAITE au wagon 1 (exit 0), reste à acquitter.
- 20261111T040513Z-M2_v13…xmeb — SIGNAL : P064-01…08 corrigées seulement dans la tête WIP de corr-g3 (9c11f1a1a), hors wagon → à reprendre ou faire entrer.
- 20261111T041453Z-M2_p-verw-c…0bvp — PR-verw-c-01 : fiche d'article périmée écrase le stock (10 au lieu de 25) — même cause que P024-05 (`repository.js:805`).
- 20261111T041457Z-M2_p-verw-c…ap23 — PR-verw-c-02 : Ausgabe par lot renvoyée = 2 mouvements pour 1 geste (non lue en détail).
- Acquittées mais ouvertes : P024-05 (`repository.js:805`), P024-08 (`MaterialAktionSheet.jsx`, Échap).
- Vidéo n° 14 à 17 (Material du Mitarbeiter) : non instruites.

REVUE : les deux relectures en profondeur des fichiers libres (logique, composants) ont été coupées par la limite d'usage, sans résultat → à relancer. Écrans 390/820 à mesurer.

SUITE, dans l'ordre : coder Kaution + fin de Baustelle (bancs rouges d'abord) → wagon 2 ; P024-05 / PR-verw-c-01 ; PR-verw-c-02 ; P024-08 ; P094-06 part MaBereich ; relectures ; écrans 390/820.
