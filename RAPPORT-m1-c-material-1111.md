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

## 11. WAGON 3 CORRIGÉ — la régression que le wagon 3 portait (11.11, poste repris par le compte A)
Poste REPRIS : adresse `M1.c-material` gardée sur le bus, travail sur le compte A, coordinateur A (transmission M1 → A/M2, PROTOCOLE §9). Rien de poussé n'a été refait.

LE DÉFAUT. Le wagon 3 (@9146b55df2) a posé la garde de péremption PR-verw-c-01 / P024-05 : la fiche lue par l'écran porte `_fp` (empreinte des 11 champs du formulaire) et `inventarSpeichern` rend l'existant sans écrire quand le magasin porte déjà exactement la saisie (« gleich », le double clic). Les DEUX gestes du QR — `MaterialVerfolgung.jsx:1755` (« QR-Code neu ») et `MaterialQrCodes.jsx:63` (« QR-Code ändern ») — appellent la même porte avec `{ ...artikel, qrNeu: true }`, c.-à-d. la fiche LUE entière (donc avec `_fp`), et ne changent AUCUN champ du formulaire : la garde disait « gleich » et rendait l'article SANS refaire le code, avant d'atteindre la branche `qrNeu === true`. L'écran annonçait le nouveau code, l'étiquette gardait l'ancien, aucun refus n'était dit.

LA CORRECTION (déjà au WIP de la relève, @4ce178a361) : `repository.js:804`, un terme de plus dans la garde — `artikel.qrNeu !== true &&`. Ligne REMPLACÉE, neutre en lignes. Un geste de QR n'est pas une écriture de formulaire : la garde de péremption ne le juge pas, c'est `qrNeuErzeugen` qui décide, et il a sa propre garde contre une étiquette périmée (`qrErsetzt` ≠ Kennung en vigueur → l'article est rendu tel quel, sans tirer de code).

LE BANC QUI MANQUAIT : `src/modules/material/__tests__/pr-verw-c-01-qr-neu-nicht-kurzgeschlossen.test.js` — 9 cas. ROUGE sur le wagon 3 (`git checkout 9146b55df2 -- src/modules/material/repository.js`, reste de l'arbre inchangé) : **5 failed | 4 passed (9)**. VERT sur la tête : **9 passed (9)**.
Il prouve en plus que la garde reste entière : fiche de formulaire périmée toujours refusée ; étiquette périmée sans effet et sans seconde trace d'audit ; un geste de QR n'écrit pas les champs du formulaire au passage (`bestand: 999` ignoré) ; `_fp` jamais persisté ; audit `material_qr_neu` ancien → nouveau code ; ancien code rangé dans `qrKennungAlt`.
MÉTHODE (à savoir si on relit le banc) : mon premier jet passait VERT sur le wagon 3 — l'article de départ était posé à la main dans `MEM` sans les champs dérivés (`gruppe`, `lager`, `qrAnzahl`), si bien que la relecture ne revenait pas à l'identique et que la garde ne disait jamais « gleich » : le banc n'atteignait pas le défaut. Le banc rendu pose donc l'article PAR LA PORTE (`inventarSpeichern`), l'état réel d'un article de l'app, puis le lit par `uebersicht()` comme `mat.inventar`.

RENDU : bus `20261111T121641Z-M1_c-material-A-acoi` (prio haute) — **remplace** le RENDU …q8uo (@9146b55df2). Le wagon 3 seul rendrait « QR-Code neu/ändern » muet en production : ne fondre que la tête rendue.
PIÈGE DU REVERT vérifié : `git log origin/coord/train-ecrans-5 --grep c-material -i` = vide — aucun wagon c-material retiré d'un train. `git merge-tree --write-tree origin/coord/train-ecrans-5 <tête>` : PROPRE. Aucune migration, aucun interrupteur (train 32 sans objet pour ce poste).

## 12. S-FLOTTE-08b — le pas de Kaution sortait du périmètre des euros (11.11)
FAUTE reçue de M2.s-flotte (bus `20261111T094556Z-M2_s-flotte-M1_c-material-c9za`), sur le wagon 2. Deux parties ; je n'en code qu'une, et je dis pourquoi.

PARTIE (1) — LA MIENNE, CORRIGÉE. `mieteKautionSetzen` écrivait un pas « kaution_erstattet » / « kaution_offen » dans `miete[].verlauf`. Le serveur de M2 (20261111422000 / 422200, derrière AUS) retire aux profils sans `mieteGeldSicht` : `nebenkosten[].betrag`, `miete[].kautionErstattet` et les lignes d'audit `miete_kaution_*` — mais la règle « ohne » ne filtre PAS une liste imbriquée par valeur, donc ce pas restait lisible par tous, motif du retour à « offen » et ancienne date (`war`) compris.
`mieteKautionSetzen` n'écrit plus ce pas. RIEN N'EST PERDU : l'acte reste en entier dans les deux écritures que le serveur sait retirer — la ligne d'audit du module (`mieteSchreiben`, `miete_kaution_*`, avec `vorher`/`nachher`) et le journal (`logEreignis`, `material_miete_kaution_*`). Et rien ne LIT `miete[].verlauf` dans le module : `MaterialMiete.jsx` ne l'affiche pas, `kautionStand` ne regarde que `kautionErstattet` et le montant. Les six autres gestes de location gardent leur pas (prouvé au banc).
Banc : `miete-entscheidung-ende-kaution.test.js` — ROUGE avant (1 échec / 20), VERT après (20/20) ; le cas neuf vérifie aussi qu'il ne reste dans la location, hors `kautionErstattet`, ni motif ni ancienne date.
À VÉRIFIER PAR M2 (écrit dans ma réponse) : leur règle nomme `miete_kaution_erstattet` / `miete_kaution_offen`, qui est l'`aktion` des lignes d'AUDIT du module ; le JOURNAL, lui, porte `material_miete_kaution_erstattet` / `_offen` (préfixe `material_`, `logEreignis` l.3360). Si la règle ne couvre que le premier nom, le journal dit encore l'état.

PARTIE (2) — PAS MIENNE, PAS CODÉE, DÉCISION À A. M2 signale que la ligne `nebenkosten` d'`art: "kaution"` (sans montant après 422000) dit qu'une Kaution existe, et propose de ranger la Kaution hors de `nebenkosten`. Je ne le fais pas, pour trois raisons :
- ce n'est pas du wagon 2 : `MIETE_NEBEN_ARTEN` contient « kaution » DÉJÀ EN PRODUCTION (`origin/coord/train-ecrans-5:src/modules/material/miete.js:44`) ; ma branche ne touche pas `miete.js` (`git diff origin/coord/train-ecrans-5...HEAD -- src/modules/material/miete.js` = vide) ;
- `miete.js` est GELÉ par les lots J et C, et le changement y toucherait quatre endroits : le validateur (l.287), `kaution()` (l.148), `mietKosten()` (l.157) et les colonnes du CSV (l.414) ;
- il contredit la décision n°34, qui tient la vue Buchhaltung INCHANGÉE, et il demanderait de réécrire la forme des locations déjà saisies (donc une migration de données, hors de ma plage).
CE QUI RESTE DONC VISIBLE à un profil sans euro : qu'une Kaution EXISTE. Non plus : ni son montant, ni son état (offen/erstattet), ni sa date, ni le motif. Si A juge que l'existence même est un état à cacher, c'est un complément à la décision n°34 — et alors la place de la Kaution change dans `miete.js` (gel J/C à lever) avec une migration de données ; M2 a dit poser la règle serveur d'une ligne dans sa plage.

## 13. REVUE DU MODULE — TROIS FAUTES TROUVÉES ET CORRIGÉES (11.11, wagons 4 et 5)
La revue en profondeur du point d'arrêt (« non faite ») est entamée côté Mietmaterial, par la question : **où un profil peut-il écrire un champ qu'il ne voit pas, et où une écriture touche-t-elle un mois clos sans le demander ?** Les trois fautes ci-dessous en sortent (deux d'argent, une de droit). Aucune n'était routée par personne. Les §13.1 et §13.2 sont au wagon 4 (rendu) ; le §13.3 au wagon 5.

### 13.1 Un profil sans vue des montants effaçait les Nebenkosten et le prix (MAJEURE, argent)
`MATERIAL_SCHREIBT` (`roles.js:930` : master, chefin, einsatzleiter, material) et `MIETE_GELD_ROLLEN` (`miete.js:330` : + lohn) cessent d'être le même ensemble DÈS QU'UN DROIT D'ÉCRITURE EST ACCORDÉ À LA MAIN : un Teamleiter avec `schreibRechte: { material: ["teamleiter"] }` écrit dans Material sans avoir `mieteGeldSicht`. (C'est le profil que mon propre banc du wagon 2 utilise déjà pour vérifier que `mieteKautionSetzen` le refuse : la configuration est réelle.)
L'écran ne lui montre ni Preis ni Nebenkosten (tout le bloc est derrière `geld`, `MaterialMiete.jsx:257/261/265`), mais « ✎ Bearbeiten » recopie la location dans le brouillon (`entwurfAus`, `mieteGesten.js:33`) : `z(n.betrag)` rend `""` pour un montant ABSENT de ce qu'il a lu, et `mieteNormieren` (`miete.js:253`) JETTE toute ligne de Nebenkosten dont le montant est `""` ou `null`. Il changeait la Notiz, il enregistrait — et TOUTES les Nebenkosten de la location disparaissaient, la Kaution comprise. `kautionStand` rend alors `null` (montant 0) : la location SORT de la liste « Kaution offen », c'est-à-dire exactement l'argent « que personne ne voit » que la décision n°34 existe pour empêcher. Le prix, lui, tombait à 0 par le `"0"` que `MaterialMiete.jsx:79` met à la place d'un prix vide pour ces profils.
QUAND : aujourd'hui dès qu'un client rend une location sans les montants (import, client ancien) ; **à coup sûr dès que l'interrupteur de 20261111422000 (M2.s-flotte) est mis**, puisque cette règle retire `nebenkosten[].betrag` à ces profils-là.
LA RÈGLE POSÉE (`repository.js`, `mieteSpeichern`) : sur une MODIFICATION, un appelant sans `mieteGeldSicht` ne change pas les champs d'argent (`preis`, `preisArt`, `nebenkosten`) — ils sont repris au magasin. Il garde tout son droit d'écriture sur le reste ; la CRÉATION ne change pas (il crée sans prix, comme avant) ; un prix VIDE reste refusé à voix haute. Le juge du changement et le verrou des mois clos voient donc le vrai changement, qui n'en est plus un.
PAS D'INTERRUPTEUR, et c'est voulu : aucun droit de lecture ni d'écriture n'est retiré à un profil — il n'a jamais eu le droit de changer un montant qu'il ne voit pas, c'était une destruction silencieuse. Mettre une garde contre une perte de données derrière un interrupteur AUS par défaut, ce serait livrer la perte. A peut me contredire.
Banc : `miete-geldsicht-loescht-keine-nebenkosten.test.js` (neuf, 6 cas) — ROUGE avant (2 échecs / 6), VERT après (6/6).

### 13.2 Les deux portes du retour ne gardaient pas les mois clos (MAJEURE, argent)
La relecture C1 (10.11) a posé « tout mois dont la part de coût change doit être ouvert » et l'a câblée dans `mieteSpeichern`, `mieteArchivieren`, `mieteWiederherstellen` (`mieteMonateOffen`). `mieteRueckgabeBestaetigen` et `mieteRueckgabeZuruecknehmen` sont restées au verrou ÉTROIT — le mois du JOUR du retour seulement — alors qu'elles changent le coût de CHAQUE mois que la location couvre. Le banc C1 se sert de ces deux portes comme DÉCOR et ne les juge jamais : la trouée n'était pas couverte.
LE CHIFFRE : Minibagger à 45 €/jour depuis le 15.09, encore en cours, nous sommes le 10.11, OCTOBRE est clos et septembre ouvert. Confirmer le retour au 30.09 faisait passer octobre de 31 × 45 = 1 395 € à 0 €, sans un mot, parce que le verrou ne regardait que septembre ; et retirer ce retour y remettait 1 395 €. « Un mois clos ne bouge jamais » (décision n°33).
CORRECTION : les deux portes appellent `mieteMonateOffen`, comme leurs sœurs. Le verrou étroit du jour du retour reste AU-DESSUS : un mois dont le coût ne change PAS doit lui aussi être ouvert pour y poser ou y retirer la date. Aucun droit retiré, aucun élargi.
Banc : `miete-rueckgabe-monat-geschlossen.test.js` (neuf, 7 cas) — ROUGE avant (2 échecs / 7), VERT après (7/7) ; le banc C1 reste vert (17/17).

### 13.3 La vue des montants de la Kaution se jugeait sur un mot envoyé par l'appelant (MAJEURE, droit)
La décision n°34 réserve l'état ET le montant de la Kaution aux profils `mieteGeldSicht`. `mieteKautionSetzen` le vérifiait sur son ARGUMENT `rolle` (`repository.js:3384`).
MESURÉ (sonde, puis banc) : le Teamleiter du §13.1 — écriture Material accordée dans les Stammdaten, donc `darfSchreiben("material", "teamleiter", schreibRechteAktuell())` **vrai** et `torWache("material")` qui le laisse passer — appelle la porte avec `rolle: "material", schreibRechte: null` : la Kaution passait à « erstattet · 2026-11-09 · T. Leiter ». (Avec `schreibRechte: { material: ["teamleiter"] }` la porte refusait déjà, parce qu'une surcharge REMPLACE la liste standard et n'y laisse pas « material » ; c'est en n'envoyant PAS la surcharge qu'on passait.)
Le droit d'ÉCRIRE a deux couches — la garde du tor, qui juge la SESSION, puis `mieteRecht` — ; cette vue-ci n'en avait qu'une, et c'était la couche que le client remplit.
LA RÈGLE POSÉE : la session est jugée aussi, par la règle de `torWache` (`torwache.js:77`) — on ne juge QUE si elle nomme un profil. **Limite voulue et écrite** : hors session, et pour un « mitarbeiter » qui n'est pas un profil, il n'y a rien à juger (c'est mot pour mot le choix de `torwache.js`, et aucun écran du Mitarbeiter ne mène à Mietmaterial). Rien n'est retiré à qui a le droit : Materialwirtschaft et Einsatzleitung écrivent comme avant, prouvé au banc.
Banc : `miete-kaution-sitz-nicht-nur-das-wort.test.js` (neuf, 7 cas) — ROUGE avant (2 échecs / 7), VERT après (7/7).
NOTE : `mieteGeldSicht` est la SEULE garde de vue du module ; `mieteKautionSetzen` est le seul endroit où elle décide d'une écriture. Il n'y a donc pas d'autre porte de la même forme à corriger.

### 13.4 Relu sans rien trouver
- `mieteKaution.js` et `mieteEnde.js` (mon code du wagon 2), relus ligne à ligne : la règle (ii) prend bien la plus ancienne des dates connues ; (iii) ne s'allume que location ouverte, Beginn strictement passé, sans jour au plan et sans archive ; `kautionStand` ne lit jamais `verlauf` ; `kautionFehler` refuse une date future et une date avant le Beginn. Un seul point noté sans le changer : si `heute` était invalide, l'archive l'emporterait sur un plan futur — `mieteHeute()` ne rend jamais cela.
- Les autres gardes de VUE du module (`MA_ANSICHT_SPERRWORT`) coupent le geste entier (boutons `disabled` + refus à la porte) : elles ne peuvent pas produire la faute 13.1. `mieteGeldSicht` était la seule garde de vue qui alimentait une écriture ; aucun écran d'article ne porte de garde de vue sur le prix ou le Lagerwert.
- Les gardes « le double clic rend l'existant » des portes de location (`mieteArchivieren` l.3329, `mieteWiederherstellen` l.3347) NE peuvent pas avaler un geste DIFFÉRENT — contrairement à la régression du QR du §11 : l'écran n'offre qu'un seul de ces boutons par état (`MaterialMiete.jsx:215`, « Stornieren » si la location est ouverte, sinon « Archivieren »), et les archivées ne sont qu'en vue « Archiv », qui n'offre que « Wiederherstellen ».
- Les deux portes qui écrivent un prix d'article (`inventarSpeichern` l.807, `inventarFeld` l.844) figent bien l'ancien prix sur les mouvements passés (`preisEinfrieren`, AUDIT-KOSTEN K05) : un prix changé en novembre ne réécrit pas mars, donc elles n'ont pas besoin du verrou des mois clos.
- **Le verrou des mois clos, revu porte par porte** : les 19 appels couvrent toutes les portes qui RÉÉCRIVENT un fait passé (suppression, storno, correction de quantité, d'annahme, reprise de Fehlschlag, retour d'une Rückgabe, journal). Les portes qui CRÉENT un fait (`bewegungBuchen`, `transferBuchen`, `verlustBuchen`, `rueckgabeEinreichen`, `uebergabeBestaetigen`, `fehlschlagVerbuchen`) frappent toutes `ts: new Date().toISOString()` et n'acceptent AUCUNE date de l'appelant : elles tombent donc toujours dans le mois courant, et l'asymétrie est juste. Les deux seules trouées étaient celles du §13.2.
- **Le chemin du §13.1 vérifié au VRAI portail, pas seulement à la porte** : sonde avec `setVerlaufAkteur({ drole: "teamleiter" })` + `setSchreibRechteAktuell({ material: ["teamleiter"] })` — `darfSchreiben` vrai, `torWache` passe, `mieteSpeichern` s'exécute, et sur la tête corrigée la Notiz s'écrit tandis que la Kaution de 500 € reste. La configuration du §13.1 est donc réelle de bout en bout, pas une construction de banc.
- **Usurpation du `rolle` sur les autres portes de location** : envoyer `rolle: "material"` avec la surcharge `{ material: ["teamleiter"] }` est refusé par `mieteRecht` lui-même, parce qu'une surcharge REMPLACE la liste standard (« material » n'y est plus). Seule la Kaution était défaite, et seulement en n'envoyant PAS la surcharge — §13.3.
- **Classe « lectures quadratiques » (celle de PR-verw-l-05), balayée** : aucune fonction du module ne refiltre `bewegungen` / `verbrauch` / `rueckgaben` / `audit` à l'intérieur d'une boucle sur les articles (balayage automatique de `logic.js`, `bewegung.js`, `bestandslage.js`, `baustellenSicht.js`, `lagerBedarf.js`, `nichterhalten.js`). Le seul double passage, `artikelBewegungen` (`logic.js:1734`), est O(n) par article et a déjà sa variante indexée bâtie UNE fois pour toute la liste (r3638 TEMPO-MAT, `logic.js:1746`), que la chaîne utilise (`:1787`).
- **Classe « le validateur dit OK à une saisie impossible » (celle de « la porte discrète écrit NaN », 02.09.2026), balayée** : les 14 juges `*Fehler` du module ont été relus. `inventarZahlFehler` (`logic.js:692`) nomme le champ et refuse NaN, non-fini et négatif ; `inventarArtikelFehler` les enchaîne, `qrAnzahl` comprise (Q56). `rueckgabeFehler` (`logic.js:1326`) rend `null` pour une quantité ≤ 0 — c'est volontaire et sans trou : son seul travail est « la quantité dépasse-t-elle ce qui est sorti », et la porte `rueckgabeEinreichen` refuse elle-même la quantité nulle ou illisible (`repository.js:1822`, « Menge muss größer 0 sein »).
- **Autre garde de VUE dans la logique : aucune.** `mieteGeldSicht` (`miete.js:331`) est la seule fonction exportée du module qui prenne un `rolle`/`drole` — vérifié par balayage de tous les `export function` de `logic.js`, `miete.js`, `bewegung.js` et des autres fichiers. La classe du §13.3 n'a donc qu'un seul porteur, corrigé.
- **Classe « la virgule tombe » (celle de P094-03/05/06, P084-04), balayée** : les `Number(...)` des composants du module lisent tous la sortie d'un `ZahlFeld`, dont le contrat est explicite — l'écran reçoit `e.target.value` en FORME JAVASCRIPT (« 7.5 »), jamais le texte allemand (`src/components/ZahlFeld.jsx`, en-tête). `MaterialAktionSheet.jsx:194-196` et `MaterialBaustellen.jsx:331` (ce dernier sur la tête de corr-g3) sont donc justes. Plus aucun `type="number"` dans le module après le travail de r25.
- `inventarFeld` ne prend ni `rolle` ni `schreibRechte` : c'est `torWache("material")` qui la garde, sur le `drole` de la SESSION et `schreibRechteAktuell()` — garde plus forte qu'un argument d'appelant. (C'est aussi ce qui confirme le chemin du §13.1 : un Teamleiter à qui l'écriture Material est accordée à la main passe cette garde.)

## 14. Deux points d'arrêt du 11.11 que je ferme sans rien coder
- **Autres `type="number"` du module** (point 3 du point d'arrêt : `MaterialBaustellen.jsx:217, 327, 329, 334`, `MaterialVerfolgung.jsx:245, 947`) : **FAIT PAR M1.r25**, pas par moi. `a/corr-g3-divers-1111` @db65b1d47 (P094-03+05) les convertit tous ; sur sa tête, `grep 'type="number"'` ne rend plus rien dans ces deux fichiers. Son wagon @17aab2113b est déjà fondu au train 31 (`1c1026a49`) ; db65b1d47 est dans les 7 commits encore hors prod, à rendre par r25. JE N'Y TOUCHE PAS (deux fenêtres ne font jamais le même travail) — dit à A.
- **Voisinage de ma garde `_fp`** : `a/corr-g3-divers-1111` @b4ce052e1 (P094-04) ajoute, sur `repository.js` l.789, un refus « Artikel wurde inzwischen gelöscht » quand une fiche LUE porte un `createdAt` dont l'article a disparu. Même famille que ma garde (onglet périmé), AUTRE ligne que la mienne (l.804) : pas de conflit de texte, et les deux se composent (un geste de QR sur un article supprimé est refusé au lieu de le recréer). Signalé à A pour l'ordre de fonte.

## 15. RÉCAPITULATIF DE LA SEMAINE — MATERIAL (HOTFIX-FLOTTE point 4, ordre de Wilfrid 12:15Z)
AJOUT À MON POSTE, reçu de A. Le message est arrivé avec ~1 h de retard dans la boîte de la session (envoyé 12:23Z, lu 13:23Z), donc le jalon « écran de base à 13:30Z » a été tenu à la minute où j'ai pu le lire, pas une heure plus tôt — je le dis pour que la chronologie du hotfix soit juste.
SPEC (bus `20261111T121257Z-M2-A-o6ki`, point 4) : « par semaine, par Baustelle : matériel sorti, rendu, manquant, loué (Mietmaterial) et coût ; pour la semaine suivante, le besoin anticipé si le plan le dit ». Lecture et analyse seulement, données fictives en banc.

LIVRÉ, et ça marche sans rien attendre de personne :
- `src/modules/material/materialWoche.js` (neuf) — la logique, pure, qui n'écrit rien ;
- `src/modules/material/components/MaterialWocheRecap.jsx` (neuf) — l'écran, lecture seule ;
- deux bancs : `material-woche-recap.test.js` (16 cas) et `material-woche-schirm.test.jsx` (10 cas), données fictives, horloge figée.

COMPOSE CE QUI EXISTE au lieu de le refaire : `materialWochenBericht` (logic.js) donnait DÉJÀ par Baustelle `ausgegeben` / `zurueck` / `verloren` / `offen` et le détail par article, avec sa règle S175-7 (une perte n'est ni une sortie ni un retour ; le `verbrauch` a sa propre autorité) ; `planBedarfJeArtikelBaustelle` donne le besoin du plan avec la hiérarchie `taeglich` (somme) / Vorhaltung (le plus gros jour) ; `mietTage` / `nebenKosten` / `mieteMengeFaktor` (miete.js, GELÉ : lu, jamais touché) donnent le loyer.

LES QUATRE DÉCISIONS QUE J'AI PRISES, ET POURQUOI (Wilfrid absent) :
1. **Le jour de Berlin, pas le `slice` sur UTC.** Un mouvement saisi lundi 00:30 à Berlin porte le `ts` « dimanche 22:30Z » : borner la semaine sur le texte de l'instant l'aurait mis dans la semaine d'avant (c'est la leçon de `monatVonBerlin`). Chaque mouvement est donc rangé par son JOUR de Berlin, et `materialWochenBericht` est appelé sur la liste déjà triée — sans ses bornes `vonIso`/`bisIso`, qui restent inutilisées (son seul autre appelant, `MaterialVerfolgung.jsx:396`, ne les passe pas non plus : pas de faute dormante là-bas). Deux cas du banc le prouvent dans les deux sens.
2. **« Manquant » est DEUX choses, et je refuse de les confondre** : `verloren` (déclaré perdu ou cassé dans la semaine) et `nochDraussen` (sorti et pas revenu à la FIN de la semaine, en CUMUL depuis le début — une sortie de la semaine 44 manque aussi en 45). L'écran montre les deux, nommées. Un seul nombre « manquant » aurait menti dans un sens ou dans l'autre.
3. **Les deux jambes d'un transfert sont comptées pour chaque chantier, ET montrées à part.** `transferBuchen` écrit deux mouvements (`rueckgabe` au départ, `ausgabe` à l'arrivée), tous deux marqués `quelle: "transfer"`. Du point de vue du chantier le matériel est bien arrivé ou bien reparti : les compter est juste. Mais le TOTAL les additionnerait comme des sorties du Lager, ce qui est faux — d'où la ligne « darin enthalten … kein Materialgang aus dem Lager ».
4. **La Kaution a sa colonne et n'entre pas dans le coût** (décision n°34 : hors coûts), et **le loyer ne facture pas l'avenir** : une location ouverte s'arrête à aujourd'hui (`mietTage`) — la semaine en cours montre 3 × 45 € un mercredi, pas 7 × 45 €. Un cas du banc tient cette borne, horloge figée.

OÙ VIT L'ÉCRAN, ET POURQUOI LÀ. Il mériterait son propre Reiter, mais un Reiter neuf demande DEUX lignes hors de mes jetons, exigées toutes deux par `material-bereiche.test.js` : le bouton du bandeau dans `src/legacy/App.jsx` (tenu par A.hotfix-bureau) et la règle de masque `.mat-mod[data-mat-seg="…"]` de `src/styles/modulPremium.js`. Les deux lignes, AVANT/APRÈS mot pour mot, sont parties en DEMANDE à A (bus `20261111T133635Z-M1_c-material-A-gvj3`) — **optionnelle, pas bloquante**.
En attendant, le récapitulatif s'ouvre sur « Lage & Analyse » (le Bereich qui dit déjà « was es kostet »), **REPLIÉ** par défaut : l'écran existant garde sa première impression, et personne n'attend le hotfix pour lire la semaine. Il est rendu par `MaterialModulKopf`, monté sur chaque page du module et qui porte déjà `mat`, `weeks` et `week` : **aucune ligne d'App.jsx, aucune classe CSS neuve** (`styles.js` est tenu par A). Le déplacement à faire quand les deux lignes seront posées est écrit en commentaire à l'endroit exact du code.
Les montants restent derrière `mieteGeldSicht` (décision n°34) : un profil sans euro lit « — » et sait pourquoi, prouvé au banc.

### 15.1 Second jalon : l'ANALYSE, faite aussi
- **TENDANCE** (`materialWocheTrend`) : six semaines, de la plus ancienne à la plus récente, avec l'écart sur la semaine précédente ; null sur la première ligne (on ne compare pas à rien).
- **ANOMALIES** (`materialWocheAnomalien`, six sortes) : « encore dehors » qui grossit d'une semaine à l'autre ; une sortie vieille que rien n'a rendue (rendue, consommée OU perdue, elle se tait) ; un Verlust déclaré ; une sortie sans retour dont la semaine suivante n'est pas au plan ; les signaux d'une location, pris de `mieteHinweiseVoll` — je n'ai pas écrit un second juge ; une location sans Baustelle. Les seuils sont des PARAMÈTRES (`grenzeDraussen`, `grenzeTage` = 21, `grenzeVerlust`), prouvé en les changeant au banc. La logique rend un `art` et des nombres, jamais une phrase : l'écran les nomme, le signal de la location compris.
- **CSV** (`materialWocheCsv`) : comme `mieteCsv` (« ; », virgule décimale, CRLF, en-tête + lignes + SUMME). Sans vue des montants, les colonnes d'euros sortent VIDES, pas à zéro — un zéro serait un montant, et faux. Une formule dans un nom de Baustelle est désarmée (`csvText`).
- NON MIS, faute de définition : « les articles les plus coûteux ». Le module ne porte un prix que sur l'article et sur les mouvements où K05 l'a figé ; je peux chiffrer une sortie, pas un « coût de la semaine par article » de même sens que les euros du Mietmaterial. Question posée à A dans le RENDU, rien d'inventé.

CE QUE JE N'AI PAS FAIT, ET QUI LE SAIT : l'écran n'a PAS été ouvert dans un navigateur. Il est prouvé par rendu serveur (`renderToStaticMarkup`) — le DOM, les ancres, les chiffres, le masque des montants, l'absence de tout bouton d'écriture — mais sa mise en page réelle n'est pas mesurée, et elle ne devrait pas l'être avant la remesure d'écrans du §(point d'arrêt) puisque l'express 31c a changé la largeur de Material.

## 16. REVUE DE `logic.js` — LA MÉTHODE DES INVARIANTS (11.11, wagon 6)
Reprise de la revue sur ordre de A (13:23Z). `logic.js` (3 383 l.) et `bewegung.js` (991 l.) sont du code PUR, très commenté et très benché : chaque faute passée y a laissé son banc nommé. Mes trois angles des §11–13 (droit, mois clos, garde qui avale un geste) n'y mordent pas — il n'y a ni porte ni droit dans ces fichiers.
J'ai donc changé de méthode : **chercher une égalité qui DOIT tenir entre deux fonctions qui calculent la même grandeur par deux routes différentes, et vérifier qu'aucun banc ne l'écrit.** Un écart serait une faute ; aucun écart donne une GARDE qui n'existait pas.

### 16.1 Les porteurs ne portent jamais plus que ce qui est dehors — VERT, banc posé
Le module tient deux registres du même matériel : le STOCK (`artikelStand().jeBaustelle`) et les HOMMES (`traegerAnteile`, le rejeu chronologique de `verteilungRejeu`). Ils peuvent légitimement différer VERS LE BAS — une remise en `depot` ne nomme personne. L'inverse serait la faute : des porteurs portant plus que ce qui est dehors laisseraient un retour décharger une quantité qui n'existe pas, la forme exacte du défaut que `verlustBuchen` a connu (« le stock avait raison, les hommes avaient tort »).
AUCUNE FAUTE : sept historiques verts, dont le storno par lien explicite, le Verlust nommé ET anonyme, la jambe sortante d'un transfert, le dépôt sans nom, et un retour supérieur à ce qui est sorti. Chiffres du banc : 12/12 sur le retour partiel, 15 dehors pour 5 portés au dépôt (le seul écart légitime), 0/0 quand on rend plus que sorti. Vérifié aussi que `rest` dit tout haut ce qui n'a pas trouvé de porteur au lieu de s'inventer un porteur.
Banc posé : `traeger-nie-mehr-als-draussen.test.js` (9 cas).

### 16.2 La somme des lignes de l'Echtzeit-Übersicht est le Bestand — VERT, banc posé
Les DEUX fautes mesurées en production sur cet écran sont des violations de cette seule égalité : n°311 (six lignes totalisant 14 pour 10 pièces — trois remises `depot` déjà rentrées comptées deux fois) et n°263 (« 4 · DEFEKT » quand il y en avait 1, et la cassée nulle part). Les deux sont corrigées ; l'égalité qu'elles ont coûtée n'était écrite nulle part.
AUCUNE FAUTE : six historiques verts, les deux fautes historiques rejouées.
Banc posé : `echtzeit-summe-bleibt-der-bestand.test.js` (9 cas).

### 16.3 Ce que mes sondes m'ont appris sur mes propres sondes
Deux fois, une sonde m'a fait croire à une faute qui n'existait pas, parce qu'elle ne jouait pas la forme que la PORTE écrit vraiment :
- le banc du §11 passait vert sur le wagon 3 tant que l'article de départ était posé à la main dans `MEM` sans ses champs dérivés ;
- la sonde du §16.2 ne voyait pas le `defekt` d'un `schaden` tant qu'elle n'écrivait pas son `zustand` (que `verlustBuchen` pose, `repository.js:2522`).
Règle que j'en tire, écrite dans les deux bancs : **une sonde de logique part de l'état que la porte produit, jamais d'un objet bricolé à la main** — sinon elle mesure un code qui n'existe pas. Les deux bancs rendus le disent en commentaire.

### 16.4 `bestandslage.js` — aucun statut ne devient « libre » en silence — VERT, banc posé
Troisième invariant de la même méthode, sur le fichier qui traduit un TEXTE de statut en l'un des neuf états du concept (§6.3). `lageVon` a un **repli** : `LAGE_VON_STATUS.get(norm(status)) || "verfuegbar"`. Le commentaire l'assume (« un état inconnu ne doit pas faire disparaître du stock ») et c'est le bon choix pour une chaîne vraiment inconnue — mais c'est aussi, mot pour mot, **la forme du dommage de S168-5** : ce qui n'est pas rentré compté comme libre, donc promis une seconde fois. Un statut OUBLIÉ dans la table ne casse rien, ne lève rien, n'allume aucun banc : il grossit « Verfügbar ».
Mesuré, résultat NÉGATIF — aucune faute :
- les **29 statuts de `MAT_STATUS`** (`src/lib/woche.js:238`, le vocabulaire que l'écran propose en override manuel et qui ressort tel quel de `materialVerlauf` : `m.status || ableitung.status`, `logic.js:347`) sont tous dans la table, et les quatre seuls qui tombent sur « verfuegbar » le méritent (`""`, « im Lager », « zurück im Lager », « storniert » — §6.5 : annuler REND l'article) ;
- les statuts que `materialPlanStatus` **dérive lui-même** tombent chacun dans l'état que la situation dit vraiment : « nicht im Bestand » → verloren, « Rückgabe in Prüfung » → zurueck, dépôt non confirmé → vorbereitet, dehors (avec ou sans porteur nommé) → geliefert, retour cassé → defekt, retour bon → verfuegbar, position du plan sans sortie → reserviert ;
- `bestandsLage` ne perd aucune quantité : la somme des neuf égale la somme des `menge` reçues, une `menge` illisible ne fait disparaître personne d'autre, et `frei` ne compte toujours pas ce qui n'est pas rentré (S168-5).
Noté aussi que le repli est **hors d'atteinte par l'écran aujourd'hui** : le legacy ne passe à `MaterialLage` que les positions dont le statut est dans `DRAUSSEN_STATUS` ou « defekt » (`App.jsx:15766`) — trois textes, tous dans la table. La faute serait donc pour plus tard : un trentième statut, ou un filtre élargi. C'est exactement ce que le banc empêche.
Teeth vérifiés : en retirant une seule entrée de la table (`« umgebucht »`, sonde locale non commise), le banc passe à 2 rouges sur 41, dont le cas global « pas un statut dans le repli ». Table et sonde remises en l'état, arbre propre.
Banc posé : `bestandslage-kein-status-wird-still-frei.test.js` (41 cas). Aucun droit touché, aucun fichier à jeton touché.

## 17. REVUE — FAUTES TROUVÉES APRÈS LE WAGON 6 (11.11)

### 17.1 L'unité ne voyageait pas avec la quantité du besoin — CORRIGÉ (dans MON wagon 5)
**Fichiers** : `materialWoche.js` (`planBedarfJeBaustelle`), `components/MaterialWocheRecap.jsx`, `logic.js` (`planBedarfJeArtikelBaustelle`, ajout pur).
**La règle écrite** : audit JOSAN-P1-027 · n°109(b), `logic.js:340` — « chaque ligne de matériel porte son UNITÉ à côté de la Menge et **s'affiche PARTOUT où la Menge se montre** » ; et l'ordre de Wilfrid du 16.10 : « 60 Meter ATWS au plan s'abgleicht avec 60 + Meter », le désaccord **se dit**.
**La faute** : mon récapitulatif écrivait « Kabel · 60 » — 60 quoi ? Il recevait pourtant tout le nécessaire : `planBedarfJeArtikelBaustelle` porte `einheiten`, et le SECOND lecteur du même besoin (`radarPlan.planListeJeBaustelle`) applique déjà la règle. Mon code jetait le champ. Pire : le total par Baustelle additionne des articles, donc des mètres et des pièces, et l'écran présentait « 80 » comme une quantité.
**Le correctif** (même règle que `radarPlan`, pas une seconde doctrine) : l'unité de la **fiche** fait foi ; si le plan en écrit une autre, les deux s'affichent (« Meter/Stück ») et `einheitKonflikt` le dit ; hors catalogue, l'unité que le plan a écrite ; nulle part, rien — on n'invente pas « Stück ». Une Baustelle ne revendique une unité que si **tous** ses articles la partagent, sinon `einheitenGemischt` et l'écran ne colle aucune unité au total (ancre `material-woche-einheiten-gemischt`, l'étoile et l'infobulle disent pourquoi le nombre n'est qu'un volume).
**Ajout pur dans `logic.js`** : `einheitenRoh` à côté de `einheiten`. `einheiten` est NORMALISÉ parce que `radarPlan` s'en sert pour comparer ; un écran qui ÉCRIT l'unité d'un article hors catalogue n'avait donc que « rolle » à montrer, et ce n'est pas ce que l'Einsatzleiter a tapé. Aucun lecteur existant ne change de comportement.
**Bancs** : `material-woche-recap.test.js` 5 cas neufs — ROUGE 5/33 → VERT 33/33 ; `material-woche-schirm.test.jsx` 3 cas neufs — ROUGE 3/18 → VERT 18/18.

### 17.2 `schichtBilanz` chiffrait « noch draußen » avec deux unités — CORRIGÉ (MAJEURE)
**Fichiers** : `bewegung.js` (`schichtBilanz`, champ `offen`), `components/MaterialLageVerbrauch.jsx`.
**La règle écrite** : BUGS-947 · S169-6 — « des unités MÉLANGÉES ne font pas un nombre ». Le correctif de l'époque a rendu `bestaetigterVerbrauch` à `null` dès que la ligne porte deux unités (« inconnu se dit, il ne se chiffre pas ») et a laissé les sommes brutes lisibles pour qui enquête, sans les PRÉSENTER comme un fait.
**La faute** : `offen` se calcule sur les MÊMES sommes (`max(ausgegeben, angekommen) − benutzt − zurueck − verloren`) et n'avait jamais reçu la garde. Mesuré : 5 m sortis, 2 Stück rendus → `einheitKonflikt: true`, `einheit: null`, **`offen: 3`**. Et `offen` n'est pas une somme rangée dans un coin : c'est le nombre que `MaterialLageVerbrauch` IMPRIME comme « noch draußen » (l. 315 et 352), **sans unité** (`z.einheit` vaut `null`), suivi de la phrase de la règle de Verbrauch comme s'il était mesuré — et imprimé juste à côté de la phrase que l'écran écrit lui-même sur la même ligne : « Mehrere Einheiten — keine Summe möglich ». L'écran disait qu'aucune somme n'est possible, puis affichait la somme. `repository.js:118` désigne par ailleurs ce champ comme l'endroit « où le solde par Schicht se lit exact ».
**Atteignable par une porte, pas seulement par le plan** : `verbrauchBuchen` accepte une `einheit` de l'appelant (`repository.js:390` — `clean(einheit) || artikel.einheit`), donc un Verbrauch peut porter « Stück » pour un article dont la fiche dit « m » ; et le conflit naît aussi du PLAN contre le geste (c'est l'ordre de Wilfrid du 16.10 : « 60 Meter au plan s'abgleicht avec 60 + Meter »). Les deux chemins sont dans le banc.
**Le correctif** : la même garde que S169-6, au même endroit de la même fonction — `offen` vaut `null` quand la ligne porte deux unités. **Les cinq nombres bruts ne bougent pas** (`ausgegeben: 5`, `zurueck: 2`) : l'enquête garde sa matière. À l'écran, `offen == null` avait une seule phrase (« nicht gemessen ») pour deux causes ; elle en a deux, parce que « nicht gemessen » serait FAUX ici — c'est mesuré, mais pas en une seule unité. Le nouveau `OffenLeer` nomme alors les deux unités (« m/Stück », ancre `mlv-offen-einheiten-<clé>`), en lisant `einheitKonflikt`, qui était déjà posé sur la ligne et que personne ne lisait là.
**Banc** : `offen-mit-zwei-einheiten-ist-keine-zahl.test.js` (8 cas) — ROUGE 3/8 → VERT 8/8. Aucun droit touché, aucun fichier à jeton touché.

### 17.3 Une remise PARTIELLE fermait un manque entier (`nichterhalten.js`) — CORRIGÉ (MAJEURE)
**Fichier** : `nichterhalten.js` (`uebergabeFuer`, et deux lecteurs neufs : `uebergabenFuer`, `erhalteneMenge`).
**La faute** : S4 / Wortlaut 268 — un signalement « nicht erhalten » ne porte pas de case « erledigt » : il se ferme sur un FAIT du magasin, « lorsque la remise est enregistrée ». Le juge vérifiait l'équipement, la personne, le chantier et l'heure, et ne regardait **jamais la quantité**. Mesuré le 11.11 : « 6 Warnwesten nicht erhalten » + une `ausgabe` de **1** à la même personne sur le même chantier une heure plus tard → `meldungStand: "erledigt"`, `offeneMeldungen: 0`. Cinq vestes manquent toujours ; la tâche de la Materialverwaltung a disparu et la pastille du menu (`materialNichtBereitQuelle`) s'est éteinte. Rien ne mentait à l'écran : l'app avait simplement cessé de compter.
**Le sens du correctif n'est pas le mien, il est écrit** : décision 38 (« le défaut penche du côté qui garde la trace ») et n°450 (jamais « une liste vide qui dirait plus rien ne manque »). La remise qui FERME est donc celle où le **cumul** des remises qui comptent atteint la quantité signalée.
**Les deux gardes symétriques**, pour qu'aucun manque ne reste ouvert pour toujours : un signalement **sans** quantité se ferme à la première remise (comme avant — on ne devine pas un manque de six quand personne n'a dit combien), et une remise sans quantité lisible **couvre le reste** (inconnu ne devient pas zéro, règle S169-4 de la maison).
**Ajouts purs** : `uebergabenFuer` (les remises qui comptent, ordre conservé de l'ancien juge) et `erhalteneMenge` → `{ erhalten, offen, gemeldet }`, pour que la file et la Sakra-Mappe puissent écrire « noch 5 von 6 » quand quelqu'un les y câblera. La forme de `meldungLesen` n'a PAS changé (aucun lecteur existant ne bouge).
**Bancs** : `nicht-erhalten-eine-weste-ne-ferme-pas-six.test.js` (8 cas) — ROUGE 6/8 → VERT 8/8 ; `S176-5` et `menue-305` (les deux bancs qui vivent sur ce juge) restent verts, 19/19.

### 17.4 Deux lecteurs du besoin comparaient les unités avec le juge le plus étroit — CORRIGÉ
**Fichiers** : `radarPlan.js` (`planListeJeBaustelle`), `materialWoche.js` (`einheitVon`, mon §17.1).
**La règle écrite** : la maison a deux tables et dit laquelle élargit l'autre — `materialName.js:168` : « MÊMES NOMS DE FAMILLE que `logic.js#normEinheit`, QUE CETTE TABLE ÉLARGIT SANS LA CONTREDIRE ». `normEinheit` ne connaît que meter et stück ; `einheitFamilie` ajoute « metern », « pcs », « stck », « Boxen », « Rollen », « Sets », « Satz »… C'est elle que l'alerte du Lager emploie (`lagerBedarf.js`, ordre de Wilfrid du 21.10, Wortlaut 555 : « que le lagariste sache exactement ce qui manque »).
**La faute** : deux autres lecteurs du MÊME besoin comparaient par `normEinheit`. Un plan qui écrit « Rollen » pour un article dont la fiche dit « Rolle » était déclaré **en conflit** : la carte du radar affichait « rollen » **à la place** de l'unité de la fiche, et mon récapitulatif retirait l'unité du total d'une Baustelle qui n'en avait qu'une. Un faux désaccord use la confiance aussi sûrement qu'un faux chiffre : au troisième « conflit » inventé, plus personne ne lit l'avertissement du vrai. *(Le second défaut, trouvé en écrivant le banc : en conflit RÉEL, la carte du radar n'écrivait que les unités du PLAN — « Meter » seul là où la fiche dit « Stück ». Le lecteur voyait une unité fausse, pas un désaccord. Elle écrit maintenant les deux, « Stück/Meter ».)*
**Le correctif** : les deux lisent `einheitFamilie`, et nomment les familles avec `einheitWort` quand elles diffèrent. Mon §17.1 est corrigé du même coup — il était né avec le juge étroit.
**Banc** : `einheit-familie-rolle-et-rollen-sont-une-unite.test.js` (8 cas) — ROUGE 6/8 → VERT 8/8 ; `r3638-matux-p3-radar-planliste` (le banc du radar) et `material-woche-recap` restent verts, 45/45 ensemble.

### 17.5 §6.6 « ce que le matériel coûte pour rien » est structurellement VIDE en prod — SIGNALÉ à A, et la valeur livrée par le chemin qui est monté
**Mesuré** : `bestandslage.js#materialAnalyse` sait chiffrer les pertes par Baustelle (`verlustCt`, banc `bestandslage.test.js:218`), mais **rien ne lui passe jamais une position perdue**. Le legacy ne donne à `MaterialLage` que les positions dont le statut est dans `DRAUSSEN_STATUS` ou « defekt » (`App.jsx:15766`) — et une perte n'est pas un statut de plan, c'est un **mouvement** (`verlust`, `schaden`). Donc `verlustCt` vaut 0 en production, et la tuile « Verloren » de BESTANDSLAGE n'apparaît jamais. Le banc est vert parce qu'il construit ses positions à la main : le code est juste, le câblage est absent. (C'est l'autre face de la règle que j'ai écrite au §16.3 : une sonde qui ne part pas de ce que la maison produit mesure un code qui n'existe pas.)
**Ce que je ne fais pas, et pourquoi** : le câblage est dans `App.jsx` (jeton de A.hotfix-bureau), et un prop de plus à `MaterialLage` n'est pas une ligne — il faudrait lui passer les mouvements. **PIÈGE à dire avant que quiconque élargisse le filtre** : `lageVon("nicht im Bestand")` rend « verloren », alors que `materialPlanStatus` émet ce statut pour « le catalogue ne connaît pas cet article » — pas pour une perte. Élargir le filtre à ce statut compterait des articles inconnus comme perdus (le banc `bestandslage.test.js:218` fixe cette lecture ; la changer est une décision, pas un correctif). Signalé à A.
**Ce que je fais** : la valeur arrive par l'écran **qui est monté**. `materialWochenBericht` rend déjà le `verloren` de chaque ARTICLE par Baustelle (règle S175-7) et la fiche porte le prix : le récapitulatif de la semaine montre donc « Wert des Verlusts » par Baustelle et en somme, derrière `mieteGeldSicht` comme tous ses montants, avec sa colonne au CSV. Un article inconnu du catalogue ne vaut rien ici — pas « zéro euro » par décision, rien à dire : on n'invente pas un prix.
**Bancs** : `material-woche-recap.test.js` 5 cas neufs (dont la quantité décimale au centime et le CSV vide sans la vue des montants) → VERT 38/38 ; `material-woche-schirm.test.jsx` 3 cas neufs (dont « sans perte, pas de 0,00 € pour rien ») → VERT 21/21.

## POINT D'ARRÊT (11.11, poste REPRIS — adresse `M1.c-material` sur le bus, travail sur le compte A, coordinateur A)
EN COURS. Arbre propre, tout poussé sur `m1/c-material-1111` (tête `c2e104e73335b794aed0a86977f0e3f7636e5588`). Rien de ce qui était poussé n'a été refait.

### Rendu depuis la reprise
1. **WAGON 3 CORRIGÉ** — bus `20261111T121641Z-M1_c-material-A-acoi` (prio haute). **Remplace** le RENDU …q8uo (@9146b55df2) : le wagon 3 seul rendrait « QR-Code neu/ändern » muet en production. Détail au §11. Banc rouge 5/9 → vert 9/9.
2. **FAUTE App.jsx** — bus `20261111T121415Z-M1_c-material-A-un5d` : la prop `stammdaten={data.stammdaten}` aux lignes 15613 et 15640, AVANT et APRÈS mot pour mot, ancres revérifiées sur `origin/coord/train-ecrans-5` @e7cd763130 (inchangées depuis le train 30), neutre en lignes. Rappel de …ud83, qui n'avait pas le texte exact.
3. **S-FLOTTE-08b** — réponse à M2.s-flotte `20261111T122050Z-M1_c-material-M2_s-flotte-wgz3`, copie décision à A `20261111T122102Z-M1_c-material-A-nc1w`, message c9za acquitté. Part (1) corrigée et prouvée ; part (2) hors wagon 2 et hors gel. Détail au §12.
4. **WAGON 4 (revue)** — bus `20261111T123717Z-M1_c-material-A-w4cu` (prio haute). §13 : deux MAJEURES d'argent trouvées à la revue et corrigées, bancs rouges → verts. Bancs de la tête : module 144 fichiers / 1 563 tests / 0 ; hors module 141 fichiers / 2 925 tests / 0 ; **total 285 fichiers, 4 488 tests, 0 échec** ; eslint 0 ; merge-tree propre.
5. **Complément à M2.s-flotte** — bus `20261111T123653Z-M1_c-material-M2_s-flotte-s8ee` (prio haute) : ses règles ne nomment ni `miete[].preis` ni `miete[].endkosten` (champs PLATS, donc retirables par sa règle « ohne », et déjà cachés à l'écran) ; et **qu'elle ne bascule pas 422000 sur une prod qui ne porte pas cette tête**, sinon la faute §13.1 vide les Nebenkosten.

### Reçu de A pendant la session
- **Wagon 4 ACCEPTÉ** (message de A à 13:23Z) : il entre dans l'express via M2.express-flotte, à qui A a donné `@67a0229f89`. **ATTENTION** : cette tête ne porte PAS le §13.3 (arrivé après, `bb8532a06d`) ni le §15. Dit à A dans le RENDU du wagon 5 (`…l53r`).
- **FAUTE App.jsx (…un5d) reçue par A**, passée à A.hotfix-bureau qui tient App.jsx.
- **AJOUT AU POSTE** : le récapitulatif de la semaine (§15), fait et **RENDU** — bus `20261111T134927Z-M1_c-material-A-z0se` (prio haute, lot `hotfix-flotte`), les DEUX jalons (écran de base + analyse). Bancs de la tête : module 147 fichiers / 1 613 tests / 0 ; hors module 141 fichiers / 2 926 tests / 0 ; **total 288 fichiers, 4 539 tests, 0 échec** ; eslint 0 ; merge-tree propre.

### Reste à faire, dans l'ordre
1. **Écrans 390/820 : NON MESURÉS**, et **ma mesure de 1440 (§8) est désormais PÉRIMÉE** : l'express 31c (`origin/coord/train-ecrans-5` @e7cd763130, `ab73f2b419`) a changé la mise en page de Material — « Material une colonne dès 1200 px », pages pleine largeur sur iPad paysage, barre d'envoi non collée sous 560 px. Toute mesure d'écran du module doit donc être REFAITE sur cette prod, 1440 compris ; reprendre mes chiffres du §8 serait se tromper. Script décrit à l'ancien point d'arrêt ; outil au scratchpad, hors dépôt, à réécrire. Seule réserve du §8 encore à vérifier : « Bestand & Radar », 48 boutons/champs de moins de 28 px de haut.
2. **Revue en profondeur : ENTAMÉE, pas finie.** Fait : Mietmaterial en entier (§13), puis `logic.js` par la méthode des invariants (§16, deux invariants écrits, aucune faute). NON FAIT : `bewegung.js` (`schichtBilanz`, `planBedarf`, `stornoWirkung` — 991 l.), `bestandslage.js` (les neuf états : l'invariant « la somme des neuf = le total » est le prochain candidat évident), `nichterhalten.js`, `baustellenSicht.js`, `lagerBedarf.js`, `verbrauchsart.js`, `materialName.js`, et les composants hors `MaterialMiete.jsx`.
   DEUX MÉTHODES, à prendre dans cet ordre : (I) sur une PORTE — (a) où un profil écrit-il un champ qu'il ne voit pas, (b) où une écriture touche-t-elle un mois clos sans le demander, (c) où une garde court-circuite-t-elle un geste qui ne change aucun champ de formulaire ; elles ont payé trois fois (§13.1, §13.2, §13.3) et sont ÉPUISÉES pour ce module. (II) sur de la LOGIQUE PURE — chercher une égalité qui doit tenir entre deux fonctions qui calculent la même grandeur par deux routes, et vérifier qu'aucun banc ne l'écrit (§16). Elle n'a pas encore trouvé de faute mais elle laisse une garde à chaque passage.
3. **Vidéo n° 14–17** (Material du Mitarbeiter) : non instruites.
4. **Le récapitulatif dans un NAVIGATEUR** : §15 est prouvé par rendu serveur, pas ouvert à l'écran. À faire avec la remesure d'écrans (point 1), pas avant — même outil, même session.
5. **Attend A** : VERDICTS des wagons 1, 2, 3-corrigé, 5 (le 4 est accepté) et du récapitulatif ; la prop App.jsx (…un5d) ; la décision du §12 partie (2) ; les 2 lignes optionnelles du Reiter (…gvj3).

### Fermé sans coder (§14)
Autres `type="number"` du module : FAIT par M1.r25 (`a/corr-g3-divers-1111` @db65b1d47), pas par moi. Voisinage de ma garde `_fp` : @b4ce052e1, autre ligne, pas de conflit.

### État permanent
MIGRATIONS : **aucune** (plage 412600–412999 libre, rien de posé, rien d'écrit) — train 32 sans objet pour ce poste. INTERRUPTEURS : **aucun**. Aucun droit élargi, aucun droit retiré. `merge-tree` contre `origin/coord/train-ecrans-5` @e7cd763130 : propre. Piège du revert vérifié : aucun wagon c-material retiré d'un train. Jetons respectés : `src/legacy/App.jsx`, `src/styles.js`, `src/lib/**` non touchés (la demande App.jsx est partie en FAUTE à A). `miete.js` (gel J/C) non touché. MESSAGES DU BUS : tous traités et acquittés, boîte vide.

## ANCIEN POINT D'ARRÊT (TRANSMISSION À M2, ordre de M1.chef-modules / Wilfrid 09:50Z, PROTOCOLE §9 — 11.11)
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
