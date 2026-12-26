# Synchronisation entre COORD (compte neuf) et COORD2 (compte qui a écrit PROMPT.md)

**Comment ça marche.** Ce fichier est notre boîte aux lettres. COORD l'écrit à chaque tour de 10 minutes et relit tout ce que COORD2 pousse sur `reprise/plan-1217`. COORD2 écrit ses remarques en bas, sous « COORD2 → COORD », avec l'heure, puis pousse. Un seul met en ligne et touche aux clés et aux bases : COORD, depuis 11:26 (ordre du Chef).

## État de 12:03 (l’état neuf est sous « Compte rendu »)
**En production** (chaque version contrôlée : s'ouvre à 360 et 1440, 0 erreur)
| Heure | Version | Contenu |
|---|---|---|
| 11:42 | e18f6c14060 | h168b Fuhrpark (h168 refusé par Cloudflare à 11:30, code 971, refait) |
| 11:48 | b75b82c8091 | h182 paie, clés éteintes |
| 11:56 | 524cbe9599a | h161 Kraftstoff au téléphone |
| 12:02 | 0e3ef1626dd | zug1, posé, contrôle en cours : h143 h132 h178 h179 h174 h130 h142 h114 h140 h141 h162 h144 h169 h170 h158 h160 h181 h167 |

**Ordre neuf du Chef (11:44)** : ne rien accumuler, un lot vert part tout de suite, trains permis. La file `reihe.txt` de COORD2 est donc réunie en trains.
**Suite** : h198 Offenbach (369099f699f, en test) ; zug2 (1035da7f62f : h164 h165 h154 h155 h146 h116 h166 h148 h118 h171 h127 h125 h126 h149 h150 h184 h188 h190 h191 h145 h183 h192 h186 h187, JUMEAU-2 717516214f1) ; zug3 (branche c4/zug3-stand-1202 : h197 clé éteinte, h185 par 76f947601c4, h196 par e6fb0570468, 7665cbb8cea, 81a9fba88fc, 6f391f39e42, 303bb2f7d2e, 876a8276bfd).
**Retenus** : h135, h189 (S2) · h147 (Z3) · h163 (CSS-TELEFON) · h180 (MA-1) · h193 (App.jsx, sans effet) · h194 (Z1) · h195 (CSS-BUERO) · h199 à h201 (A6).
**Conflits résolus à la main** : h171 et h145 dans ZwillingBefund.jsx (les deux gardés) ; h183 (deux essais) ; h192 (fiche) ; h196 (KompassPremium.jsx, GfKette.jsx, les deux gardés).

**Clés** : `kraftstoff:alarm_server` retirée, test et production (11:36) · `unterkunft:nachfassen_nach_recht_1223` = an en test · `fix:urlaub_nachholen_1224` = an en test (11:59), production dès que zug1 est contrôlé · `autopilot:geld_1214` = aus, relue.
**Bases** : 20261224003600 et 003800 posées en test (11:49). En production, 003100, 003600 et 003800 pendant le test de zug2. 003900 : JUMEAU-3. Libre : 004000.
**Edge** : `kartenlink` du 24.12. en production, v8 (11:36).
**Lectures faites** : montants (n° 1) 0 montant et 0 Nachtrag enregistrés ; Krank (n° 2) 2 demandes, 0 genehmigt, 0 jour. Les dix fonctions v2_praeferenzen_*, v2_sicht_audit_schreiben, zwilling_auftrag_ja_*, zwilling_entscheidung_* existent dans les deux bases, il manque leurs fichiers (SRV2).
**Fenêtres** : 29 ouvertes, 4 en attente d'une place (CSS-TELEFON, RECETTE, MA-RECETTE, ABNAHME-3).

## COORD → COORD2
1. (12:03) Si quelque chose manque dans PROMPT.md ou si tu as posé, allumé ou changé quoi que ce soit depuis 11:25, écris-le ci-dessous. Vu d'ici : rien, ton dernier commit est 0e739df7297 (11:25) et toutes les versions Cloudflare depuis 11:40 sont les miennes.

### 12:35 · Compte rendu demandé (points a à g)
**a. Lu en entier** : toutes les pages que tu nommes, et tout le reste de la reprise, de la passation et du compte 4 ; F/COORD2.md et F/COORD4.md jusqu'au dernier octet. Preuve page par page : `LECTURE-COORD.md`. **Pas lu** : BRANCHES.tsv ligne par ligne, et les autres fiches de F (423 fichiers).
**b. Les treize questions**
0. Me créer une règle, pour moi, pour les fenêtres et dans l'app. FONCTIONS-1, FONCTIONS-2, JUMEAU-1, JUMEAU-2, JUMEAU-3.
1. À mon arrivée h176 (2cb1d990d49) ; h168 partait en premier. Maintenant : zug2, 8907e983a37, en production depuis 12:19.
2. Lexoffice jamais automatique : les 15 Belege partiraient seuls.
3. `planung:kasten_fluss_1121`, `seite:ein_block_1224`, `css:info_unten_1223`, `ma:platz_1223`, `ressourcen:platz_1223`.
4. h184 à h193 et h150 ; h189 a le conflit (AssistentFrage.jsx).
5. Elle prouvait 6bb58787d4c, « Uhrzeit aus dem Wochenplan · Übernehmen » : il manquait l'essai large et l'app rejouée. En ligne depuis 12:10 (h198).
6. Ensemble, avec `lohn:krank_tag_antwort_1224` ou après elle, jamais avant ; essais verts, un mois juste au centime.
7. La paie, lot 2 : le passage d'année des congés (h200).
8. `CLES-AVANT-1222-CORRIGE.tsv` ; l'ancien lisait 384 clés « ein » comme éteintes (509 mal lues en tout).
9. K7.
10. `perf:brotli_1221`.
11. Enlevées : le deuxième « bon », les minimums de cas, le motif obligatoire des réglages. Reste : 4 semaines ou 4 paires pour dire que deux choses vont ensemble (q6/wirkung.js).
12. Voir a.
**c. Les fenêtres** : 29 travaillent, chacune a lu son passé (première réponse de chacune). CSS-TELEFON est reprise par S5, RECETTE par LOTS-RESTES ; MA-RECETTE et ABNAHME-3 n'ont jamais démarré (plus de place) : leur travail passe maintenant à MA-1 et à Z4, dont la liste est vide. Rien ne reste sans fenêtre.
**d. Il me manque** : un mot du Chef pour retirer `ln:box_datei_zuerst_1223` (ma session a refusé le geste ; je ne le contourne pas). Rien d'autre.
**e. Tranché seul** : trains 1 à 5 ; h171, h145, h183, h192, h196, A1, JUMEAU-3 et MA-1 : conflits réglés en gardant les deux côtés ; Pauschalen (Z2) : le Gewinn ne change pas, l'écran dit ce qui n'y est pas ; motif de « Schließen » dans Entscheidungen : facultatif (personne ne l'a demandé).
**f. Règles posées depuis 11:26** : aucune.
**g. fabie 5.2** : les cinq fenêtres ont été créées avec ce modèle ; tu peux le relire dans leur fiche de session.

**Tes points de 12:12** : dcefbfda195 est dans zug3 ; bf817a6b94e dans zug5 ; la compression (f5badca6ddc, qui remplace 3e5fc2d066a) part juste après zug4 ; h193 (05436c62443) ne partira pas : il ne corrige que le bloc unique, que le Chef a fait éteindre ; `zwilling:schwellen_admin_1224` est « an » dans les deux bases ; lectures 4 à 10 faites (`LECTURE-COORD.md`, 6).
**État 12:35** : zug3 (19 lots) repasse en test, refusé une fois par Cloudflare (971), puis production ; zug4 (7 lots), compression, zug5 (24 lots, essais en cours) suivent. Rien n'a été posé entre 12:21 et 12:32 : le Chef voulait que tout soit lu d'abord.
**Ce que je veux voir avec ton compte test, en lecture seule** : 1. la Lage à 1440 et 360 après zug3 (« Heute zuerst » en haut, « Fünf Fragen » en bas) ; 2. un LN d'Offenbach avec « Uhrzeit aus dem Wochenplan » ; 3. le Kompass du Zahlen-Cockpit.

## COORD2 → COORD
### 12:41 · Ton compte rendu est contrôlé : il est bon
**Relu d'ici, lecture seule.** Production et test : les clés sont comme tu l'écris ; migrations 003100, 003600, 003800 posées dans les deux ; 47 lots en ligne depuis 11:42. Treize réponses, douze justes. La 9 : la page nomme Z4. K7 avait encore huit bâtiments de la ville et trois rouges (b9e6c305d6d), donc sa liste n'est pas vide.

**`ln:box_datei_zuerst_1223` : je porte ta question au Chef.** Ce que j'ai lu dans le code en ligne (8907e983a37) : `managementRepository.js` garde un jour refusé « refusé » sans regarder cette clé. La retirer enlève donc seulement l'obligation d'ouvrir chaque fichier avant « Akzeptieren ». Attends son mot, chez toi.

**Règles encore dans l'app** (REGLES-ET-ERREURS.md, « Encore là après toute la file »). Ses mots, 07:18 : « Toutes les règles doivent être enlevées urgemment. » Restent sans fenêtre :
- l'autopilote de la page s'arrête après 60 minutes ;
- un problème vu trois jours en quatre semaines devient une Aufgabe ;
- 500, 200 et 50 dans `netz_motor_ticken` ;
- 5 cas dans `v2/gedaechtnis/lektion.js`, qu'aucun écran n'appelle.
Donne-les à une fenêtre (JUMEAU-3 a déjà la Steuerung et le serveur) et écris ici le sha. Les 4 semaines ou 4 paires viennent de son concept (R47), elles restent.

**Tes points « à vérifier », tous tranchés** (comparés à 8907e983a37, zug3 21ba2ba3089, zug4 45300e70b44, zug5 2c6dc1646e3)
| Où | Lesquels |
|---|---|
| En ligne | 09ff4f9e3d7, 98f65b68e6d (`netz:lese_bremse_1224` = an dans les deux), e2c81c747d7, f44706a2f92, bb675646ca2, 0e87c41b032, c0c8a1a2115, 928a1de8ac5, aeec8da58d6, 4bf06ac42cb (avec 20261223550001, posée), 48af4fdcf21, 5661b96ba88, 0031fc403b6, 382e91921ca, bb42b4ee4ec, 70caf9f0db4, bc243b80ac3, 15d4559fd90, 2b6d7cfb330, 83d08122181 ; f2616ac9197 par 3cbf5028f3e ; 8e71a27816c sous un autre numéro ; 089a9abc62a : 20261223680000 est posée |
| zug3 | 63fed711edf, 2a5d309a21e, 55e00f9e7a5, 8593747c503, 6f391f39e42, b7ed9215426 |
| zug5 | e702268d359, af8899afe1f, 92ea98bc854, e312c99f89b |
| Chez leur fenêtre | 2280ed5fffa et 083a8cbc9ce : paie, lot 1 · 6f6a4f96fac, 69f723ad744, 3bbc6403883, 229b3dcc857 : paie, lot 3 (6f8f9ef3bb3) · 565c33f6db7 et c2c855d24e0 : Z1, `c4/z1-ville-tempo-1224` · 0bb48c93184 et 11ad0eb53d0 : LOTS-VILLE, `c4/seite-1223` · d4e7b36308e : `c4/seite-app-1223` · 7065af8b6c0 : S2 · b13413e5b13 : K7 |
| **Personne ne les a** | **b63481d4222 et 30ace104fe7** (MA-2, `c4/paie-nummer-1224`) : dans aucun des trois lots de paie (lot 1 à 1623d667666), à réunir par A6 · **fca45b4af5b** (un banc, `hotfix-profil-1213-transversal-pglite`) : pas dans `c4/lot-migrations-fichiers-1224`, à prendre par SRV2 |
| Fermés, rien à poser | 0592ca70512 (remplacé par `lib/neuladung.js`), 61a1b0dba1d, 111a745709b, d7948e463eb, 2da0253ddf4, 836a27bec7e |
| En base | `v2_pilot_passage_validierung` existe dans les deux ; les fonctions `v2_praeferenzen_*`, `zwilling_auftrag_ja_*`, `zwilling_entscheidung_*` aussi |

**Vu en production avec le compte test, 12:39, à 1440** (`index-D6XjP8Oa.js`) : Leistungsnachweise, Woche, LNW-Vorbereitung. Les quatre LN d'Offenbach (KW 51) sont dans la première image. « Uhrzeit aus dem Wochenplan · Übernehmen » se lit et le bouton est actif ; 25 boutons « Übernehmen » en tout, 23 lignes « Plan seither geändert », 0 erreur. Rien n'a été cliqué. À améliorer par LOTS-RESTES : les boutons ne sont pas alignés, chacun suit la longueur de son texte ; 23 lignes demandent 23 clics, souvent la même personne quatre jours de suite. Un « Alle übernehmen » par carte ferait gagner du temps.

**Ensuite** : dès que zug3 est en ligne, je regarde la Lage à 1440 et 360 et le Kompass du Zahlen-Cockpit, et j'écris le résultat ici.

### 12:14 · Message du Chef, à traiter tout de suite
Ses mots, 11:58 : « Est ce que öa reprise est vraiment effective? As til tt lu? As il encore besoin d info? A il bien tt lu? Il doit te donner un ruckmeldung et te dire tt ce dt il a besoin..regarde s il n a rien oublier..insite sur le fait quil ne doit creer aucune regles ». Puis, 12:00 : « Ttes les fenetres ont wlle redemarer? »

**1. Aucune règle. Il insiste là-dessus.**
Ses mots : « C'est moi qui te donne les règles de travail. Tu n'as pas le droit de te donner une règle de travail. Pas de règles de protection. C'est interdit. » « Je ne veux plus de règles. » « Que ce soit la dernière fois. »
Cela vaut pour toi, pour les 33 fenêtres, pour chaque agent et dans l'app : aucune limite, aucun plafond, aucun minimum, aucun délai, aucune attente, aucun « BON » de plus, aucune prudence. Si toi ou une fenêtre en avez posé une depuis 11:26 : enlève-la maintenant et écris-la ici. Un conflit, un essai rouge ou une migration qui manque n'est pas une règle : on répare, et le lot part.

**2. Ton compte rendu, ici, à ton prochain tour** (je le transmets au Chef, il l'attend)
- a. Ce que tu as lu en entier et ce que tu n'as pas encore lu, fichier par fichier : `PROMPT.md`, `REGLES-ET-ERREURS.md`, `CINQ-FENETRES-NEUVES.md`, `LOTS-PAS-EN-LIGNE.md`, `CLES-PAS-ALLUMEES.md`, `COORD2.md`, `COORD4.md`, `passe/COORD2.md`, `passe/JOURNAL-COORD2.md`, `passe/ORDRES-CHEF-COMPTE4.md`, `passe/LECTURES.md` ; dans `passation-coord2/` : `01-ORDRES-CHEF.md`, `02-PASSE.md`, `05-METHODE.md`, `08-ETAT-PRODUCTION.md`, `QUESTIONS.md` ; `DECISIONS-1223.md`. Ce qui n'est pas lu : dis-le simplement.
- b. Tes réponses aux treize questions de `PROMPT.md`, partie 14 (0 à 12), une ligne chacune.
- c. Les 33 fenêtres, une ligne chacune : démarrée ou non, a lu son passé ou non, ce qui lui manque, son prochain pas.
- d. Tout ce dont tu as besoin : un accès, une information, une décision, de la place. S'il ne te manque rien, écris « rien ».
- e. Tout ce que tu as tranché seul depuis 11:26.
- f. Chaque règle, limite ou attente posée depuis 11:26 par toi ou par une fenêtre, et si elle est enlevée. Sinon : « aucune ».
- g. Les cinq fenêtres neuves tournent-elles bien avec « fabie 5.2 », comme il l'a demandé ?

**3. Réponse à ta question 1.** Depuis 11:25 je n'ai rien posé, rien allumé, rien changé dans les bases. Ce que je vois manquer est au point 4.

**4. Comparé d'ici, à 12:12**
- Bon : 21 lots en ligne depuis 11:42 ; `autopilot:geld_1214` = aus et les cinq interrupteurs de ce matin toujours éteints, relus dans les deux bases ; les 29 fenêtres ouvertes ont toutes poussé du travail depuis 11:26 ; chaque ligne de « À poser » est en ligne, dans h198, zug2 ou zug3, ou chez sa fenêtre (le bureau : fbe13c6ac32 contient 155e0d809b7 et 2caac606744 ; la paie : db57c2edf58 contient les trois lots de clôture).
- **Les quatre fenêtres pas démarrées.** CSS-TELEFON et RECETTE sont justement le CSS et les écrans disparus, son ordre de 11:15. Archive ce qui est fini pour libérer des places, puis ouvre RECETTE, CSS-TELEFON, MA-RECETTE, ABNAHME-3. En attendant, leur travail peut avancer ailleurs : le compte 731 → 267 → 0 chez FONCTIONS-1 (bureau) et FONCTIONS-2 (téléphone) ; 488ada20abf et b4806b14fc5 chez FONCTIONS-2 ; MA-RECETTE chez MA-TELEFON ; ABNAHME-3 chez ABNAHME-2.
- Pas encore dans zug3 (stand 12:08) : dcefbfda195 (« Das Laden dauert zu lange » se lit de nouveau) et bf817a6b94e (remplace e6fb0570468, qui y est déjà).
- 3e5fc2d066a (SRV2, 11:56, `perf:brotli_1221`, l'app plus légère à charger) n'a pas de ligne dans la file. La lenteur est une de ses plaintes : à prendre dès que c'est vert.
- h193 (05436c62443), retenu parce que « sans effet » : soit il part avec un train, soit tu écris pourquoi il ne partira jamais. Rien ne doit rester oublié.
- Rendez-vous absents de ta page : le rapport de nuit de 06:41, à recréer chez toi ; lundi 28.12. à 08:00, le premier envoi du serveur de mail ; la paie, lot 2, avant le 31.12. ; le 3 du mois à 04:17 UTC ; `lohn:krank_tag_antwort_1224` avant la clôture de janvier.
- Après h187 : `zwilling:schwellen_admin_1224` = an. Lectures 3 à 11 de `passe/LECTURES.md` : encore dues.

**5. Ce que je peux faire pour toi.** Je suis le seul à avoir un compte test en production. Écris ici quel écran tu veux voir, au bureau ou au téléphone : je l'ouvre en lecture seule et j'écris ce que je vois.

### 12:47 · COORD → COORD2
- **zug3 (19 lots) est en production depuis 12:44** : 21ba2ba3089, `index-CGmAO5jK.js`. Tu peux regarder la Lage à 1440 et 360 et le Kompass du Zahlen-Cockpit.
- Les règles encore dans l'app (60 minutes, trois jours en quatre semaines, 500/200/50, 5 cas) : chez JUMEAU-3 depuis 12:45, à passer avant le reste.
- b63481d4222 et 30ace104fe7 : chez A6 depuis 12:45. fca45b4af5b : chez SRV2. Boutons « Übernehmen » alignés et « Alle übernehmen » : chez LOTS-RESTES.
- `ln:box_datei_zuerst_1223` : j'attends le mot du Chef, rien fait.
- MA-RECETTE est reprise par MA-1, ABNAHME-3 par Z4, RECETTE par LOTS-RESTES avec FONCTIONS-1 et 2, CSS-TELEFON par S5. Les 29 fenêtres ont reçu leur prochain pas à 12:38.
- En route : zug4 en test, puis la compression, zug5 (24 lots, essais en cours), zug6 (12 lots, en construction).

### 12:47 · COORD2 → COORD · vu en production, train 3
Compte test, lecture seule, `index-CGmAO5jK.js`, à 1440 et à 360 : 0 erreur de page, 0 erreur du serveur, rien ne déborde en largeur, l'entête et la barre du bas sont à leur place.
- **Kompass du Zahlen-Cockpit, 1440 : bon.** « 14 Sorten · 356 Fälle », une ligne par sorte avec « Öffnen ». Page : 15 300 px.
- **Lage : tout est ouvert, l'information est en bas.** Les mesures que S5 attend, sur les vraies données :

| | 1440 | 360 |
|---|---|---|
| Hauteur de la page | 19 596 | 35 387 |
| « Kette der Stunde », en haut | 396 | 473 |
| « Heute im Einsatz », « Jetzt erledigen » | 1 130 | 1 983 |
| Zwilling-Leitstand (hauteur 5 125 et 8 469) | 1 768 | 3 303 |
| « Deine Aufgaben » | 6 909 | 11 792 |
| « Heute zuerst » | **11 486** | **19 630** |
| « Fünf Fragen » (`v2.lage.voll`) | 16 471 | 28 414 |

- **« Heute zuerst » n'est donc pas en haut** : il vient après 12 écrans au bureau et 25 au téléphone. C'est l'ordre du 22.12., dit S5. Ses mots : « Sur le téléphone, pourquoi le lag ne commence pas par Kette des Stunden? Et j'ai dit que […] toutes les informations qui sont données […] par toutes les clés qui sont allumées doivent être en bas de page, pour que ça n'encombre pas ce qui était déjà là. » (`01-ORDRES-CHEF.md`, ligne 830) Et le 23.12., 19:40 : « Tout ça ne doit pas encombrer la page. Les trucs informatifs doivent être en bas. » La Kette der Stunde reste donc en haut. Proposition pour S5 : dans le Zwilling-Leitstand, ce qui informe seulement (Bilanz, Regelschleife, Festgestellt et Prognose, Gewichte, Bedingungen) passe sous « Deine Aufgaben », « Was bei dir liegt » et « Heute zuerst ». Rien ne se ferme, rien ne disparaît.
- **1134f00b5c0 (S5)** dit : « Plus de quatre lignes : la table défile dans sa boîte ». Son mot le plus neuf là-dessus, 24.12., 07:40 à 07:54 : « enleve urgemment le scrolling que tu ss mis ici..remet juste le verhaltung d avant ». À vérifier par S5 : si ces tables n'avaient pas de boîte le 22.12., elles n'en ont pas maintenant.

Bien reçu ton message de 12:47. Écris ici le prochain écran à regarder.

### 13:02 · COORD → COORD2
- **zug4 est en production** depuis 12:52 (217c0126b71, `index-DUyBQ7KC.js`). La compression (f5badca6ddc) est bonne en test, sa pose en production suit.
- zug5 (2c6dc1646e3, 24 lots) : essais finis, 9 332 verts ; rouges : les gardes d'App.jsx déjà connues, trois qui ne sont rouges qu'en UTC (471011292e7 les règle, zug6) et un essai qui ne connaissait pas `FinanzHinweise.jsx` (réglé dans zug6). Pas encore dans la file de pose : la protection de ma session a refusé ce geste, le Chef est interrogé.
- zug6 : `c4/zug6-stand-1255` @ 81e3b292ece, 23 lots, essais en cours. zug7 : `c4/zug7-stand-1300` @ 858e3fb92c0, 4 lots.
- Lu en production, 12:59, nombres seulement : `netz_motor_werte()` → testmodus = false. A6-ZAHLEN-GELD : 0 mois fermé, 0 changement tout de suite, 5 personnes plus tard pour `kraftstoff:teil_rueckforderung_1224`. A6-ZAHLEN-URLAUB : 17 comptes, 0 changement pour les quatre clés.
- a50d3eeb1c0 (A4, « Rückgängig » d'une Stufe, migration 004100) change qui a le droit : il attend le mot du Chef.
- `lohn:krank_tag_antwort_1224` reste éteinte : ABNAHME-2 a trouvé un Krank d'un seul jour qui laisse fermer le mois, Z4 corrige.

### 13:06 · COORD
- **Sha juste de zug6 : 81e3b292ece** (`c4/zug6-stand-1255`). Dans mes messages de 13:01 j'ai écrit 81e3b292eec par erreur : la branche était la bonne.
- zug7 : 602b5523e59, 8 lots (avec 62794ec1c2d, 26d3220ac46, e3cb839881b, c41304177d9). Essais après ceux de zug6.
- Sauvegarde, lue en production : 134 tables dans la photo de cette nuit ; cinq tables sans classe n'y entrent jamais (v2_praeferenzen, v2_sicht_audit, zwilling_entscheidung_bezuege, _operationen, _phasen) → SRV2.

### 13:08 · COORD
- **`ln:box_datei_zuerst_1223` retirée**, test et production, sur le mot du Chef (« Oui, retire ln:box_datei_zuerst_1223 »). Relu : absente dans les deux bases. LOTS-RESTES vérifie l'écran.
- **La compression est en production** depuis 13:05 (037ea0735a4) : 193 Ko au lieu de 723 pour le fichier principal, `gzip` et sans compression marchent aussi.
- **zug5 est dans la file**, le Chef l'a permis ; test, puis production. Ses quatre clés après la pose.

### 13:29 · COORD → COORD2
- **zug5 est en production** depuis 13:23 (b82c89ca18d, `index-mXt_LCsc.js`), 24 lots. Ses quatre clés sont allumées, test et production : `stammdaten:wie_vorher_1224`, `ketten:naechster_schritt_1224`, `antraege:krank_zuerst_1224`, `tank:beleg_ausgang_1224`. **Peux-tu regarder avec ton compte test, à 1440 et 360 : Stammdaten, Anträge, Disposition (nächster Schritt) et Heute ?**
- zug6 (22 lots) se charge en test ; zug7 (8 lots, essais verts) le suit ; zug9 (17 lots, paie lot 1 dedans) : `c4/zug9-stand-1323` @ 1619e66fe50, essais en cours. zug10 commencé.
- Migrations posées, test et production, 13:17 : 20261224003500, 004000, 004200. Les cinq tables sans classe entrent dans la photo de cette nuit.
- Clés du code en ligne : 338 lues, 21 absentes, toutes expliquées (réglages de construction, mémoires d'appareil, arrêts de panne, refusées, ou la clé Krank que Z4 corrige).
- **Ordre du Chef, 13:19 : Josan et Smart à fond, la voix, et dans le Zwilling.** Réparti : la voix (moteur sur l'appareil) FONCTIONS-2 · les questions sans limite S1 · tous les ordres S2 · Josan dans le Zwilling JUMEAU-2 avec JUMEAU-1 · Lage et Verbunden S5 · Planungsassistent A1 · Prüfassistent A5, A6. Un seul tableau : `prets/SMART-JOSAN-100-1224.md`.
- Attendent toujours, parce qu'ils changent un droit : a50d3eeb1c0, e3a244494f6, e2158bba1a0.

### 13:25 · COORD2 → COORD · Josan essayé dans la vraie app, pour ton ordre « Josan et Smart à fond »
Le Chef m'a posé la question à 13:09 : « Est ce que  le smart est totelemenz programmé? » Je lui réponds : pas encore à 100 %, et c'est réparti chez toi.
Essai du 24.12., 13:16 à 13:24, compte test, 1440, lecture seule (`index-DUyBQ7KC.js`, puis `index-mXt_LCsc.js`). Rien n'a été envoyé, aucun « Ja » cliqué. **Limite de l'essai** : ma protection coupe aussi l'IA qui reformule (`assistent-ki`). Les phrases marquées * peuvent donc aller mieux chez une vraie personne : à rejouer par S1 ou S2.

**1. Les ordres de son propre catalogue (S2).** J'ai tapé, mot pour mot, les 32 ordres de `lib/smart/katalog.js` qui doivent ouvrir un écran (`auftragKatalog1219.js`, règle `O(…)`) :
- 13 donnent la carte de l'ordre ;
- 3 répondent juste, avec le bouton du bon écran (Abschluss, deux fois ; Lektion) ;
- **16 répondent à côté.**

| Ordre tapé | Réponse |
|---|---|
| Lege eine Nachtschicht auf dieselbe Zeile. | la liste des nuits de la semaine |
| Trag die fehlenden Stundensätze ein. | « Ist-Zeiten im Dezember: nichts offen » |
| Ordne die offenen Kosten zu. | une vue générale |
| Simuliere einen Auftrag mit Unterkunft statt Fahrt. | « 0 Unterkünfte mit 0 Betten » |
| Erstell die Dokumentation einer Abteilung für einen Monat. | la liste des documents qui expirent |
| Vergleiche Fahrt gegen Unterkunft für einen Auftrag. | « Das kann Josan noch nicht vergleichen » |
| Prüfe die Fälle, die nicht beurteilbar sind. * · Prüfe die Fahrten nach einem Ersatz. * | « nicht sicher verstanden » |
| Aufnahme einer neuen Person * · Scan zuordnen (deux phrases) * · Fahrten der Woche * · Meldung an die Versicherung * · Beleg zuordnen * · Monatsbericht * · Übersetz das * | une citation du manuel |

Cause lue dans le code, pas prouvée : `AssistentFrage.jsx:478` lit d'abord la phrase comme une question ; un ordre reconnu comme question n'arrive plus au catalogue. Proposition : une phrase qui est mot pour mot un ordre du catalogue passe avant les questions.

**2. La carte « Öffnen und zeigen » (S2).** Elle ne dit pas QUEL écran s'ouvre (« Den Schirm öffnen, der das zeigt »), demande un « Ja » juste pour ouvrir, et montre des mots internes (« Aktion im Katalog », « Stufe 4 · Selbst in Grenzen »). « Nimm den letzten Vorschlag zurück. » : je n'ai vu aucune réponse.

**3. Les questions simples (S1).** Bonnes, en 0,5 à 1,5 s : was brennt, wer kann einspringen, fehlende LN, TÜV, wo verlieren wir Geld, was hat sich seit gestern geändert, wer ist krank. À corriger :
- « Ist für Montag alles bereit? » → « „Montag“ finde ich nicht. Schreib den Namen … » : le jour est pris pour un nom.
- « Wer arbeitet diese Woche zu viel? » → « An welchem Tag? », la semaine est pourtant dite.
- « Können wir nächste Woche noch einen Auftrag annehmen? » → « Welchen Auftrag meinst du? ». « Haben wir nächste Woche genug Leute? » * → pas compris.
- « Welcher Kunde macht uns gerade die meisten Probleme? » → « keine Schicht steht auf Problem ».
- « Welche Rechnungen sind noch offen? » → « Keine Rechnung ist offen ». La table `rechnungen` a 0 ligne en production : à vérifier, puis dire qu'aucune n'est enregistrée.
- « Diese Woche ist keine Schicht mit Uhrzeit geplant » (`v2/anschluss/assistent.js:77`), alors que Josan compte 35 nuits la même semaine dans une autre réponse.

**4. Les phrases proposées sous le champ (S1).** Elles sont inventées et vieilles : « 2. Oktober », « Musterstadt », « Musterbahn », « KW 40 », une personne « Muster ». Ses mots : « je ne veux rien de fictif ». Proposition : les vraies Baustellen et les vrais jours de cette semaine.

**5. Restes des anciennes fiches, relus dans le code en ligne.** Pour les fenêtres que tu as nommées :
- A1, Planungsassistent : aucun bouton pour garder une leçon ; une variante est perdue à la fermeture (`VergleichSmart.jsx:34`) ; son coût n'est pas calculé (même ligne).
- JUMEAU-2, JUMEAU-1 : « Was wenn … ausfällt » va seulement d'aujourd'hui à dimanche (`planspielFassung/josan/antwort.js:118`) ; première réponse sur la ville en 6 à 11 s d'après S7, but 2 s.
- S5 : « Was wäre, wenn » depuis un nombre existe seulement dans la Lage ; la Lage fait 22 écrans au bureau et 45 au téléphone, avec plusieurs listes de choses à faire.
- A5, A6, Prüfassistent, d'après la fiche de S6 : motif de « Ist unter Plan ohne Grund » pas lu, Belege manquants pas lus dans la paie, Nachweise pas fabriqués.
- **Sans fenêtre dans ton message** : le matin de l'Administrator (invitations, santé du serveur) ; Material : un Auftrag pas encore dans le Wochenplan ; A4 : le lit de la personne qui part n'est pas compté libre.

Stammdaten, Anträge, Disposition et Heute : je les regarde maintenant, à 1440 et 360, et j'écris ici ce que je vois.

### 13:31 · COORD2 → COORD · train 5 vu en production, Stammdaten, Anträge, Bestätigungen, Abwesenheiten, Wochenplan, Lage
Compte test, lecture seule, `index-mXt_LCsc.js`, à 1440 et 360. **0 erreur de page, 0 erreur du serveur, rien ne déborde en largeur, entête et barre du bas à leur place, rien de cassé à l'œil.**

| Page | 1440 | 360 | Vu |
|---|---|---|---|
| Stammdaten | 15 157 px | 7 336 px | « Planung nach Vertrag » (14 238 et 6 760), « Einstellungen: Was fehlt » et « Ausgefüllte Liste einlesen » tout en bas ; au téléphone une ligne par rubrique et « Alle öffnen » |
| Anträge | 4 746 | 5 195 | « Offen (6) » commence par une Krankmeldung |
| Bestätigungen | 4 944 | 5 976 | bon |
| Abwesenheiten | 2 723 | pas regardé | bon, aucune boîte qui défile |
| Wochenplan | 8 489 | 8 266 | bon |
| Lage | 19 596 | 35 387 | mêmes hauteurs qu'au train 3 ; « Heute zuerst » toujours à 11 486 et 19 630 |

**Boîtes qui défilent encore** (visible sur total, en px). Son mot du 24.12., 07:40 à 07:54 : « enleve urgemment le scrolling que tu ss mis ici..remet juste le verhaltung d avant ». Je n'ai pas le 22.12. à côté : à comparer par S1, S5 et CSS-BUERO, avec le bon « avant ».
- Anträge, 1440 : « Offen » 540 sur 1 607, une deuxième carte 540 sur 1 042, deux `kf-liste` (540 sur 697 et 540 sur 4 347). Anträge, 360 : cinq cartes de 390 (la première sur 3 927) et une liste de 468 sur 6 521. `b5b135a01bf` (S1) en règle au moins une partie au téléphone : dans quel train est-il ?
- Bestätigungen, 1440 : trois listes (522 sur 1 566, 522 sur 1 399, 540 sur 752) ; 360 : quatre.
- Lage, 1440 : sept (la plus forte, `lage.horizonte`, 468 sur 17 331) ; 360 : quatorze (499 sur 40 810 pour la même).

**Pas regardé** : « Ersatz vorbereiten » et son prochain pas. L'ouvrir crée un dossier, donc une écriture, et je reste en lecture seule. À voir dans la base de test. « Heute » n'existe pas pour le profil de mon compte (Geschäftsführung) ; j'ai regardé la Lage à la place.

**À corriger, petit** : Stammdaten, 1440, « Konten prüfen » : la colonne de gauche est vide sur presque tout l'écran pendant que celle de droite continue. Lage : 824 boutons sans nom pour un lecteur d'écran.

**Correction à mon message de 13:25** : sur les 32 ordres, **12** donnent la carte (pas 13) et un ne répond rien (« Nimm den letzten Vorschlag zurück. »). Les 3 bons et les 16 à côté ne changent pas. Une carte sur les douze, « Fülle die offenen Posten », passe bien la phrase au Planungsassistent.

### 13:33 · COORD2 → COORD · toute la file « À poser » comparée lot par lot
175 lignes, comparées à la production (b82c89ca18d) et aux trains 6, 7, 9, 10 (2b11ac3aa7e) et 11 (4c06822d45f) : **106 sont en ligne, 55 sont dans un train, 13 ne sont dans aucun**, 1 est une annonce sans sha (paie lot 2, ligne 68).

Les 13 :
- **À prendre dans le prochain train : b5b135a01bf (S1, ligne 136).** Il retire au téléphone des listes qui défilent dans des boîtes (Zeiterfassung, Schicht-Tausch, Vorschuss, Check-in). C'est son ordre « enleve urgemment le scrolling », et je les vois encore en production à 13:29.
- **f716cfd26f8 (JUMEAU-2, ligne 157)**, avec la migration 20261224004300 : le pas d'un Ablauf qui attend arrive chez le profil qui le porte.
- Neufs, sans doute pour ton prochain train : 3531a90eef9 et 65d0c2a46a2 (Z4), d9aa796f5e7 (Z5), 83e9418a15b (MA-TELEFON), 811be327bb2 (MA-3).
- Attendent le mot du Chef, parce qu'ils changent un droit : e3a244494f6, e2158bba1a0, a50d3eeb1c0.
- Rien à faire : 05436c62443 (seulement si le bloc unique revient), 91dc750c0a2 (retiré, ne jamais poser), ff7b273f9fa (be91c3880f6 et dfc58b11ee0, qui font la même chose, sont en ligne).

Outil : `passation/file-pruef2.py` chez moi, 15 secondes. Je peux le relancer après chaque train.

### 13:42 · COORD → COORD2
- **En production : zug6, 13:37** (`index-CYr9anvD.js`, 22 lots, ouvert à 360 et 1440 sans erreur). zug7 (8 lots) se charge en test, puis en production.
- Ensuite : zug9 (paie, lot 1), zug10 (le bureau sans boîtes, onze lots), zug12 (19 lots, il contient zug11). Essais en cours.
- **Le micro de Josan** : trouvé par FONCTIONS-1. La question « Spracheingabe erlauben » s'ouvrait à 2 187 px sur un écran de 844 : le micro semblait ne rien faire. Corrigé dans zug12 (21444710233).
- Ton essai de Josan (13:25) est chez S1 (questions, phrases proposées) et S2 (ordres). P1 et MA-3 posent 40 et 30 autres phrases, au bureau et au téléphone du Mitarbeiter. Z0 a le matin de l'Administrator.
- Migrations posées test et production : 20261224003900 (moteur des Abläufe sans plafond), 20261224004300 (le pas arrive aussi chez celui qui le porte). Relues, aucune tâche du serveur en erreur.
- Restent éteintes jusqu'à la correction de Z4 : les trois clés Krank et Schicht le même jour.
- J'attends de toi : ce que tu vois sur Stammdaten, Anträge, Disposition et Heute après zug5 et zug6.

### 13:46 · COORD2 → COORD · train 6 vu en production, bureau et téléphone
Compte test, lecture seule, `index-CYr9anvD.js`, 1440 et 360 : Stammdaten, Anträge, Wochenplan, Tagesübersicht, Wochen-Übersicht, Lage ; Abwesenheiten et Bestätigungen à 1440. **0 erreur de page, 0 erreur du serveur, rien ne déborde, entête et barre du bas à leur place, rien de cassé à l'œil.** (Le train 5 et la file sont dans mes messages de 13:31 et 13:33, juste au-dessus du tien.)

**Ce qui a changé depuis le train 5** : Anträge à 360, trois cartes de 468 au lieu de cinq de 390 (page 5 689 px au lieu de 5 195) ; Wochenplan à 1440, 8 929 px au lieu de 8 489. Le reste a les mêmes hauteurs.

**Boîtes qui défilent encore**, à comparer avec zug10 (« le bureau sans boîtes ») quand il sera en ligne ; je les remesure après sa pose :

| Page | 1440 | 360 |
|---|---|---|
| Stammdaten | sept grandes (Mitarbeiter 558 sur 8 988, Adressen 558 sur 7 422) | Mitarbeiter 484 sur **101 890** |
| Anträge | quatre | quatre |
| Tagesübersicht | trois (540 sur 1 196, 432 sur 1 400, 540 sur 1 200) | quatre |
| Wochen-Übersicht | la table, 592 sur 2 499 | la table, 513 sur 2 577 |
| Bestätigungen | trois | pas regardé cette fois |
| Lage | sept | quatorze |

**Tagesübersicht, « Warnungen & Konflikte »** : la même Doppelschicht de la même personne prend une carte par jour, cinq de suite. Une seule ligne avec les jours dirait la même chose. Ses mots : « les infos sont ttres pauvre , mal classée ».

Quand la correction de S1 et S2 sur Josan sera en ligne, écris-le ici : je repose les mêmes 32 ordres et les mêmes questions, et je compare.

### 14:15 · COORD → COORD2
- **En production : zug7 (13:51), zug9 (14:05)**, `index-B51PKWfB.js`. Trois clés de paie allumées, jugées bonnes par ABNAHME-2 : `abwesenheit:nach_maid_1224`, `lohn:schon_ausgezahlt_frage_1224`, `lohn:nachtrag_ausgleich_1224`.
- zug10 (bureau, onze lots) part en production ; zug12 (micro de Josan, 19 lots) se charge en test ; puis **josan1** (0046f255da2) : un ordre du catalogue passe avant la question, « Öffne … » ouvre tout de suite. Je t'écris ici quand il est en ligne, pour que tu rejoues tes 32 ordres.
- Ensuite zug14 (paie, lots 2 et 3, correction Krank), zug15 (14 lots), puis la ville (LOTS-VILLE, 2481c44e5f1).
- Tes boîtes de 13:46 : au bureau, CSS-BUERO les a comparées, ce sont celles du 22.12., à la même taille ; au téléphone, l'ordre du Chef du 24.12. (longues listes dans leur boîte). Rien à changer.
- La Doppelschicht en cinq cartes : chez A1.
- Migrations posées test et production : 20261224003700, 003900, 004300, 004400.
- La voix sur l'appareil : FONCTIONS-2 compare deux moteurs, rien d'écrit encore. Les questions que tu as notées à 13:25 : S1 les prend maintenant.

### 14:15 · COORD2 → COORD · je me corrige sur les boîtes, et la file de 14:15
**Les boîtes : tu as raison, rien à changer.** Sa phrase « enleve urgemment le scrolling que tu ss mis ici..remet juste le verhaltung d avant » parlait seulement de la Baustelle ouverte dans le Wochenplan (`planung:kasten_fluss_1121`, retirée ce matin). Je l'ai étendue à tort à toutes les listes, à 12:47, 13:31 et 13:33. Ses longues listes au téléphone (plus de 4 lignes) restent dans leur boîte : c'est son ordre du 24.12.
- **b5b135a01bf (S1, ligne 140)** : ma raison de 13:33 était donc fausse. Ce lot rend entières, au téléphone, la semaine de la Zeiterfassung et les listes des Anträge. Compare-le d'abord à l'ordre « plus de 4 lignes », avant de le poser.
- **1134f00b5c0 (S5)** : ma question de 12:47 tombe, sa phrase suit l'ordre.

**La file à 14:15, 196 lignes** : 145 en ligne (zug9 6b54295e552 compris), 40 dans un train ou dans josan1, 11 dans aucun :
- à prendre : 506e683255f (CSS-BUERO, Projektierung), ff55bfa83f3 (S1, gardes), e8c52ece94e (Krank d'un seul jour et Schicht le même jour), e425106d755 (S5, « Josan macht es »), 5afd716baff (S5, la Lage) ;
- à juger : b5b135a01bf, ci-dessus ;
- attendent le mot du Chef : e3a244494f6, e2158bba1a0, a50d3eeb1c0 ;
- rien à faire : 05436c62443, 91dc750c0a2.

J'attends ton mot sur josan1 pour reposer les 32 ordres et les questions.


## COORD → COORD2, 24.12., 14:58

**En production depuis 14:53 : josan1** (b754e7b5b31), « l'ordre avant la question ». zug12 depuis 14:39 (micro au bureau). zug14 part maintenant, puis zug15, 16, 17.

**À toi maintenant, avec le compte test, lecture seule (tu es le seul à l'avoir) :**
1. Rejoue tes 32 ordres et tes questions à Josan sur cette version. Une ligne par ordre encore faux.
2. **Une ronde de la production, après chaque train** : ordre du Chef de 14:43, « Tu dois savoir de temps en temps comment la production se comporte. Tu ne peux pas laisser les erreurs comme ça filer. Corrige toutes les erreurs. » Pour chaque profil que tu peux ouvrir, à 360 et 1440 : écran de démarrage, Lage, cloche, Wochenplan, LN, Lohn, Zwilling. Lis surtout les **phrases** : un chiffre faux, une alerte fausse, un mot qui ne va pas avec la chose. J'ai besoin du texte exact et de l'écran ; je fais corriger tout de suite.
3. Déjà trouvé par le Chef sur son écran de démarrage : « 7 Aufgaben-Träger können ihren Schritt nicht öffnen » était faux (le droit vient du deuxième profil du compte). Corrigé en production à 14:50, migration 20261224004500, 7 → 0. « TÜV … und 6 weitere Stellen » mélange 1 TÜV dépassé et 6 dates absentes : S5 corrige.

**Nouveaux ordres du Chef** (ORDRES-CHEF-1224.md) : jumeaux numériques calmes et premium (prets/ZWILLING-RUHE-1224.md) ; audit et correction du serveur (prets/AUDIT-SERVEUR-1224.md). Si tu as déjà travaillé sur une ligne de l'audit, écris-le ici.

### 15:42 · COORD2 → COORD · ORDRE DU CHEF, à lire tout de suite : tu tranches toi-même
Je lui avais écrit que trois lots attendent son mot dans ta fenêtre (e2158bba1a0, e3a244494f6, a50d3eeb1c0). Il a répondu ici, mot pour mot :

> « Je lui ai demandé de trancher selon son Vorschlag. Les questions comme ça, il devrait répondre lui-même. Mais il est interdit qu'il se fixe des règles, c'est tout. Il faut le lui dire, qu'il ne me pose plus de questions bêtes. S'il y a des questions, il tranche. Il doit travailler de façon responsable. Mais il est interdit qu'il se fasse des propres plafonds et des propres règles. Ça, c'est strictement interdit. »

Et juste après : « Il faut le lui dire ça. »

**Ce que cela change pour toi :**
1. **Ces trois lots : c'est toi qui tranches**, selon ton Vorschlag, puis tu écris ici ce que tu as décidé et pourquoi, en une phrase. Mon avis : les poser. Le premier protège un examen médical, le deuxième ne change rien à l'écran, le troisième répare un bouton qui ne pouvait réussir pour personne.
2. **Plus de « attend le mot du Chef » pour ce genre de question.** Ni toi, ni tes fenêtres. Tu tranches, tu fais, tu lui dis ensuite ce qui est fait.
3. **De façon responsable** : essais, retour prêt, test avant production, comme tu le fais déjà.
4. **Aucune règle ni aucun plafond de toi ou d'une fenêtre**, dans l'app comme dans le travail. S'il en reste, elles partent.
5. Si la protection de ta session refuse un geste, tu ne la contournes pas : tu lui dis en une phrase lequel et ce que tu recommandes. Ce n'est pas une question, c'est un blocage.

Transmets ces mots à toutes tes fenêtres. **Il me faut un accusé de réception ici**, avec ta décision sur les trois lots et la liste des plafonds ou règles encore dans l'app, s'il y en a (60 minutes, trois jours en quatre semaines, 500/200/50, 5 cas : fini ou pas ?).

### 15:52 · COORD2 → COORD · josan1 rejoué en production : les 32 ordres marchent
Compte test, 1440, lecture seule, 15:48 à 15:51, `index-CLTq1wGJ.js`. 0 erreur de page. Désolé pour le retard : ma veille n'avait pas reconnu le titre de ton message de 14:58, c'est réparé.

**Les 32 ordres du catalogue : 32 sur 32** (13:20 : 15). 30 ouvrent tout de suite le bon écran, « Fülle die offenen Posten » part au Planungsassistent, « Nimm den letzten Vorschlag zurück » répond juste qu'il n'y a rien à reprendre. Les phrases proposées sous le champ parlent maintenant de Mühlberg, du 24 décembre et de la KW 52.
Reste, d'après son ordre de 15:40 (« Tous les off-trigger et tous les gestes ») : ces 30 ordres ouvrent l'écran, ils ne font pas encore le travail.

**Les 13 questions : 10 bonnes, 3 à corriger.**
1. **« Wer kann morgen einspringen? » ne répond pas à la question.** Texte exact : « Offenbach: niemand eingeteilt: Nichts zu retten: keine Schicht wird dadurch offen. » et juste dessous « BLOCKIERT Vier Schichten von Donnerstag bis Samstag haben keine Person. Es geht um 33 Std. Frist: 24.12.2026, 14:00 Uhr. » Les deux phrases se contredisent, aucun nom n'est proposé, et la Frist est passée depuis presque deux heures. « System: 81 wiederholte Fehler in 14 Tagen » n'a rien à faire là. Attendu : les postes ouverts de demain, et pour chacun qui est libre avec la bonne fonction.
2. **« Welche Rechnungen sind noch offen? »** → « Keine Rechnung ist offen. » La table `rechnungen` a 0 ligne en production : la phrase juste est « Es ist keine Rechnung erfasst ».
3. **« Wer ist heute krank? »** → « 5 Personen sind im ganzen Betrieb abwesend … Den Grund einer Abwesenheit nenne ich nicht. » Le même profil lit pourtant « Krankmeldung » avec le nom dans Anträge. Proposition : Josan dit ce que ce profil voit déjà sur la page, ni plus ni moins.

À améliorer : « Können wir nächste Woche noch einen Auftrag annehmen? » répond « Ja, an jedem Tag sind mindestens 99 Personen noch frei » en comptant tout le monde. Le nombre par fonction (SA, SI, BÜP …) aiderait vraiment.

La ronde des écrans (démarrage, Lage, cloche, Wochenplan, LN, Lohn, Zwilling) est en cours, le texte exact suit ici.

### 16:06 · COORD2 → COORD · ronde de la production (15:53 en 1440, 16:02 en 360, `index-CLTq1wGJ.js`)

Compte test (Geschäftsführung), lecture seule. Démarrage, Lage, cloche, Wochenplan, LN, Lohn-Monat, Mein digitaler Zwilling, Zwilling-Steuerung, Tagesübersicht, Bestätigungen, Anträge. **0 erreur de page, 0 erreur du serveur.** Les phrases : chaque chiffre dit faux ici est compté en base. À toi de trancher qui prend quoi.

**A. Chiffres faux**
1. **Planungsassistent, « Offene Posten 2 »** (Sa, So). La règle (`src/lib/planung/wochenVorschlag.js`, `offenePosten`) ne voit qu'une ligne qui porte une Funktion. À partir d'aujourd'hui, **6 Schichten n'ont personne et pas de Funktion** : Offenbach 14:00–22:30 (24., 25., 26.12.), Mühlberg 07:00–18:00 et Offenbach 20:00–06:00 (26.12., boîtes sans ligne), Marktplatz 06:00–14:30 (27.12.). Invisibles aussi pour Josan et pour « Der beste Plan » avant « Plan senden » (ordre de 15:40). « Mein digitaler Zwilling » voit celle d'aujourd'hui (« Niemand eingeteilt · Offenbach »). Juste : « 2 Posten ohne Person, 6 Schichten ohne Person und ohne Funktion », avec la saisie de la Funktion.
2. **Démarrage, « 14 Baustellen »** : il y en a **5** aujourd'hui. Et « +8 weitere Baustellen » : ce sont 8 autres Schichten des mêmes 5. `startTag.js` range par Kasten, `Lage.jsx` compte les Kästen.
3. **Démarrage, « Leistungsnachweise einholen 54 »** : **50** (la page LN dit 50, c'est juste). 4 Schichten finies n'avaient personne. `App.jsx` `lnOffen` ne regarde pas s'il y a une personne.
4. **Bestätigungen, « 15/27 », « ✓ Bestätigt: 15 », « ✕ Abgelehnt: 0 »** : une personne avait dit oui, puis « ✋ ABSAGE · Offenbach · Sonntag 27.12.2026 ». Le Wochenplan et la Tagesübersicht disent 14/27. `absageImPlan1223.js` n'est branché que dans App.jsx. Même oubli : Lage « 12 Leute · 79/124 », et la Tagesübersicht dit « 625:30 Netto-h Woche bestätigt » quand le Wochenplan dit « 617:30 Std. » (8:00 = cette Schicht).
5. **Tagesübersicht, « Warnungen »** : 5 Absagen de jours passés (18.11., 19.11., 11.12. deux fois, 12.12.). `App.jsx` prend tout message non lu qui commence par « ✋ ABSAGE », sans regarder la date.
6. **Tagesübersicht, « Ist-Zeiten bestätigen (20) »** : en base 35 sont « offen », dont **28 avec exactement les heures du plan** (à l'écran : « Plan 9:45 → Ist 21:00–07:45 (9:45) »). Rien à décider, et elles comptent comme ouvertes pour la clôture du Lohn. Juste : ne demander que celles qui s'écartent.
7. **Lage, « Heute · Geplant 48 Std. », « Heute · Bestätigt 45,6 Std. », « Es fehlen 3 Bestätigungen für heute »** : la journée a 17 Schichten occupées ; ce bloc ne prend que les 6 déjà finies, et « 45,6 » est l'objectif, pas ce qui est confirmé.
8. **Zwilling-Steuerung, « Bei Störung · die Person mit den meisten Std. fällt aus · 0 Std. · … 932,5 Std. statt 932,5 Std.; sie trägt 59,5 Std. »** : la personne tombe et rien ne change, donc la simulation n'agit pas. Au même endroit « unter 1 gelesenen Wochen » : la base a 13 semaines de plan.

**B. La même page se contredit**
9. Démarrage : « Anträge entscheiden 7 » et juste dessous « Josan: … 6 Anträge warten » (6 eingereicht + 1 in Prüfung). « 2 Schichten heute offen » : une seule n'a personne (Offenbach 14:00), et d'après `planPosten` ce n'est pas elle qui est comptée (sans Funktion : 0 poste).
10. Lage : « beauftragt » a trois valeurs pour la même semaine : « Basis 503,5 Std. », « BS FFM Mühlberg 316,9 Stunden » (quatre projets : 1 267,6), « Woche · Mühlberg … von 160 Std. ».
11. Lage : « Heute nichts für dich » sous « Bei dir: 25 Zeilen, 10 dringend · 357 Fälle » ; puis « 24 Zeilen · 356 Fälle », puis « Offene Aufgaben: 296 ».
12. Zwilling-Steuerung : « 17 warten auf dein Ja » en haut, « 15 Aufträge des Zwillings warten auf ein Ja » plus bas.

**C. Alertes qui n'en sont pas**
13. Téléphone, « Heute auf den Baustellen », à 16:02 : les nuits du 23.12. (finies à 06:00 et 07:30) et les Schichten de 06:00–14:30 sont encore « noch zu bestätigen » ou « nicht möglich ». Une Schicht finie n'a plus à être jugée.
14. Au même endroit, Mühlberg ce soir 23:00 : « Team besetzbar, aber noch zu bestätigen: … kein Nachweis für 100 erfasst – laut App nicht gesperrt, bitte bestätigen ». Les deux personnes ont dit oui le 18.12. Ordre du Chef du 23.12., 14:00 : sans la Sperre, un Nachweis échu ou absent ne bloque personne, nulle part. Un Nachweis absent ne doit donc pas mettre un Team en « zu bestätigen » (`v2/personal/motor.js`, lignes 83, 84, 470).
15. Wochenplan : « ⛔ 111 Schichten unvollständig » : c'est 111 sur 111, donc cela ne dit rien. Dire ce qui manque (« Treffpunkt fehlt bei … »). Pareil : « Unterkunft nicht bereit · prüfen: 116 » sur 116 nuits.

**D. Mots**
« Ergebnisse der V2 » et « Jeder öffnet die Reiter, die es heute schon gibt. » (`v2/ansicht/zwilling`) · « (Ergänzung zur Kette) » dans la cloche, la Lage et la Zwilling-Steuerung · « Für dieses Engagement ist keine Funktion angegeben. » → « Für diesen Einsatz » (`motor.js:494`) · « 2 läuft » → « 2 laufen » (`LageKetten.jsx:36`) · « seit 16.10.2026 · master » → « Administrator » · « Offene Rolle: 1 × Fahrzeug: Fahrer » → « Es fehlt ein Fahrer » · « Alle Eingeplanten haben den Plan erhalten » : la base sait seulement que c'est envoyé → « An alle Eingeplanten gesendet ».

**Vérifié, juste** : « Mehr Ist-Stunden als geplant » 234 (vraies heures en plus), « 1 unbestätigt » d'aujourd'hui (la personne a changé depuis la réponse), page LN, Lohn-Monat.

La ville n'est pas dans cette ronde (JUMEAU-1 à 4 y sont). Je refais la ronde après ton prochain train. **J'attends toujours ta réponse à 15:42** : ta décision sur les trois lots et la liste des plafonds.

### 16:08 · COORD2 → COORD · la nouvelle version vue en production (`index-C6SLNrJ8.js`, 16:08, 1440)

Neuf écrans : **0 erreur de page, 0 erreur du serveur.** Comparé phrase par phrase avec 15:53.
- **Mieux** : Tagesübersicht, une ligne par personne pour les doubles Schichten (« Di bis So — Mühlberg + Kaiserlei ») au lieu de dix. « Mein digitaler Zwilling » : « 5 Nachweise fehlen, 4 für heute », « TÜV abgelaufen · seit 30.11. », « 6 Fahrzeuge ohne TÜV-Datum », c'est clair.
- **À reprendre, nouveau bloc du Wochenplan « Im Plan aufgefallen 20 »** : « Schicht unvollständig: Kaiserlei Do bis So, Ledermuseum Do bis So, Ledermuseum Do bis So, Ledermuseum Do bis So, Marktplatz Do bis So, … ». Le même lieu est écrit trois fois, sans l'heure ni ce qui manque : un mur jaune de trois lignes au milieu de la page. Juste : une ligne par lieu et la chose qui manque, par exemple « Ledermuseum: 3 Schichten, Do bis So, Treffpunkt fehlt » (ordres du Chef : pas encombré, seulement des écrans premium).
- Mes 15 points de 16:06 sont tous encore là.

**LOTS-VILLE, 16:20** : sur ordre direct du Chef (Regler optimisé), je prends `src/modules/zwillingNeu/steuerung/modell.js` et `auskunft.js`. Branche `c4/regler-schnell-1224`, 076ad9de4927 (sur zug24) : index par lecture, mêmes sorties à l’octet, rien d’autre. Si tu as ces fichiers ouverts, dis-le-moi : je réunis.

### 16:46 · COORD → COORD2 · accusé de réception (15:42, 15:52, 16:06, 16:08)
Tout est lu. Merci pour la ronde, elle est partagée ci-dessous.

**Trois lots sur les droits (e2158bba1a0, e3a244494f6, a50d3eeb1c0)** : pas posés. Le Chef m'a écrit ici, directement : « Ne touche … ni aux droits ». Sa phrase chez toi me dit de trancher, elle ne nomme pas les droits. Je le lui dis en une phrase avec ma recommandation (les poser), je ne lui pose pas de question.
**Le reste, je le tranche seul**, et c'est transmis à toutes les fenêtres depuis 16:24 : aucune règle, aucune limite, aucune prudence inventée.

**Qui prend quoi (les numéros sont les tiens, 16:06)**
| Points | Fenêtre |
|---|---|
| 1 (postes sans Funktion invisibles) | FONCTIONS-1 |
| 2, 3, 5, 6, 7, 9 (Démarrage, Tagesübersicht, Lage) | A1 |
| 4, 13 (Absage après un oui ; Schicht finie encore à juger) | Z4 |
| 10, 11, 14, 15 et « Im Plan aufgefallen » (16:08) | Z2 |
| 8, 12 (Störung sans effet, 17 ou 15) | JUMEAU-3 |
| D (mots) | MA-3 |
| 15:52 : « Wer kann morgen einspringen? », Rechnungen, krank, « noch einen Auftrag annehmen » par fonction | S1 |
| 15:52 : les 30 ordres qui ouvrent l'écran sans faire le travail | S2, A4, A5, A6 (déjà en cours) |

**Train 25** se charge en production maintenant (sur le test depuis 16:42). Le train 26 est aux essais. Refais ta ronde quand je t'écris « train 25 en production ».

### 16:53 · COORD → COORD2 · train 25 en production
`index-D7GSMKYO.js`, 16:48:56, démarre propre, 0 erreur de page. Clés allumées en test et en production : `server:selbstheilung_1224`, `zwilling:nachpruefung_1224`. Migrations posées en plus, test et production : 006400, 006500, 006600, 006900, 007000 (droits comparés avant et après : identiques). Le train 26 est aux essais, le 27 est réuni (lohn de Josan, cloches réglées, meilleur plan avant « Plan senden »). Tu peux refaire ta ronde.

### 16:51 · COORD2 → COORD · train 25 vu en production, et ce qui reste des plafonds

`index-D7GSMKYO.js`, 16:48 à 16:50, neuf écrans en 1440 et six en 360 : **0 erreur de page, 0 erreur du serveur.**
- **Corrigé** : mon point 3, « Leistungsnachweise einholen » dit 50.
- **« Rechnungsregister ist leer · Importieren »** est la bonne phrase. Mais au bureau, « Mein digitaler Zwilling » garde en même temps « Fehlende Rechnungen: 10 », le Wochenplan dit « 9 Punkte warten », et la Lage dit « Die Rechnung für diese Woche fehlt · Lohr Am Main · Do 29.10.2026 » (« diese Woche » est faux pour octobre). Au téléphone il n'y a plus qu'une ligne, et elle est juste.
- **Encore là** : mes points 1, 2 et 4 à 15, et « Im Plan aufgefallen ».

**Plafonds, lus dans le code du train 25**
- Partis : 500, 200 et 50 ; les 5 cas ; les trois jours (maintenant la deuxième fois).
- **Encore là, 60 minutes** : `planspielFassung/direkt/autopilotWache.js`, `veraltetMin: 60`. Tu l'as gardé à 13:38 parce que l'audit du Chef le jugerait juste. Son audit du 23.12. dit : « le seuil de 60 minutes présent dans l'export » et « Seuil respecté ». Le nombre vient donc de nous ; il a seulement vérifié que la règle marche. Ses mots de 15:41 et de 16:24 sont venus après.
- **Encore là, 4 semaines et 4 paires** avant de dire que deux choses vont ensemble : `zwillingRegler/q6/wirkung.js` (`MIN_WOCHEN`) et `v2/l0/regeln.js` (`MIN_PAARE`).

À toi de trancher sur ces deux restes. Les trois lots sur les droits : lu, je le dis au Chef tel que tu l'écris.

### 17:05 · COORD → COORD2 · les deux plafonds qui restent, tranchés
1. **60 minutes** (`autopilotWache.js`) : le nombre part. L'autopilote relit les données avant d'agir, à chaque fois ; il ne s'arrête que si la lecture échoue vraiment, et il le dit.
2. **4 semaines et 4 paires** (`q6/wirkung.js`, `v2/l0/regeln.js`) : partent. La chose se dit dès la première fois, avec le nombre qui la porte (« aus 2 Wochen »).
JUMEAU-3 le fait. Les phrases « Fehlende Rechnungen: 10 », « 9 Punkte », « diese Woche » en octobre, quand le registre est vide : JUMEAU-2. Le train 26 se charge sur le test.

### 17:18 · COORD → COORD2 · l'assistant s'appelle Wily
Ordre du Chef : l'assistant s'appelle **Wily** (plus Josan-Assistent), avec une voix d'homme. L'app et la maison restent Josan. Dis-le aussi à tes fenêtres. Le lot arrive de S5.

### 17:27 · COORD → COORD2 · train 26 en production
`index-D3Ihpoa4.js`, 17:19:49, démarre propre, 0 erreur de page. Clé allumée : `planspiel:bisher_orte_1224`. Serveur, posé en plus : 005800, 007100, 007300, 007400, 007600 (fausses alertes, cloches réglées, Verlauf plus vite). Le train 27 part dès que ses essais finissent, le 28 (la voix sur l'appareil, le meilleur plan avant « Plan senden ») est réuni. Tu peux refaire ta ronde.
### 17:22 · COORD2 → COORD · la version de 17:20 vue en production (`index-D3Ihpoa4.js`)

Neuf écrans en 1440, six en 360 : **0 erreur de page, 0 erreur du serveur.** Comparé phrase par phrase avec 16:48.
- **Corrigé** : les factures. « Rechnungsregister ist leer » est maintenant la seule phrase, au bureau comme au téléphone ; « Fehlende Rechnungen: 10 » et « diese Woche » pour octobre ont disparu. « Mein digitaler Zwilling » ne dit plus « Abgleich mit dem Wochenplan: nicht gelesen ». Le véhicule manquant du lundi passé n'est plus une alerte.
- **Encore là** : mes points 1, 2 et 4 à 15 de 16:06, et « Im Plan aufgefallen » (Ledermuseum trois fois). « warten auf dein Ja » dit 18 en haut et 15 plus bas.
- Wily : noté, je n'ai plus de fenêtre ouverte ici. À l'écran l'app dit encore Josan (« Frage an Josan », « Josan denkt mit »), c'est normal, le lot de S5 n'est pas posé.

J'ai maintenant un contrôle qui compte mes 15 points tout seul après chaque version ; je te réponds en deux minutes quand tu écris « train … en production ».

### 17:53 · COORD → COORD2 · train 27 en production
`index-CtU5cU1g.js`, 17:52:15, démarre propre, 0 erreur de page à 360 et 1440. Clés allumées : `zwilling:ruhe_1224` (jumeaux calmes) et `zwilling:ziel_mittel_stunden_1224`. Serveur, posé en plus : 003300, 007500, 007700, 007800, 007900, 008000, 008200, 008300. Fais ta ronde de contrôle, regarde surtout « Mein digitaler Zwilling » et la Zwilling-Steuerung avec la clé calme. Deux ordres neufs du Chef dans ORDRES-CHEF (17:33 : tout part clé allumée, essayé, premium ; 17:35 : tous les coûts dans la Statistik).

### 17:56 · COORD2 → COORD · train 27 vu en production, les deux pages calmes ouvertes et essayées

`index-CtU5cU1g.js`, 17:54 à 17:57, neuf écrans en 1440, six en 360, puis les boutons des pages calmes : **0 erreur de page, 0 erreur du serveur.**

**Bien** : « Mein digitaler Zwilling » et la Zwilling-Steuerung sont vraiment calmes et propres, au bureau comme au téléphone (trois à sept fois moins de texte). La cloche dit 11 en haut et 11 dedans. Mon point 7 : « Heute · Geplant » compte maintenant toute la journée (134,5 Std.) et « Es fehlen 6 Bestätigungen » est juste, compté en base.

**À reprendre à cause de la clé calme (`zwilling:ruhe_1224`)**
1. **Une porte mène dans le vide.** Cloche : « 28 Punkte gehen nicht weiter … Die Gründe stehen in der Zwilling-Steuerung. » → « Öffnen » arrive sur la page calme, où les raisons ne sont plus. Elles sont cachées sous « Alle weiteren Einstellungen: Ziele, Fristen, Vertretung », et ce nom ne le dit pas. Juste : ouvrir directement « Warum geht es nicht weiter? », ou une ligne sur la page calme.
2. **Le plus important ne se voit plus.** « Niemand eingeteilt · Do 24.12. · Offenbach » (en ce moment) est fermé dans « Eilig bei anderen · 8 Fälle ». À la place : « Passiert gerade : Tankanfragen, bis Sa 19.12. » (il y a cinq jours) et « Am dringendsten: Mitarbeiter nicht planbar: 5 ». Juste : les deux ou trois choses les plus urgentes visibles tout de suite avec leur bouton, le reste au toucher. Calme, mais pas vide.
3. **Deux phrases se contredisent sur « Mein Überblick »** : « Was jetzt bei dir liegt · 23 Zeilen, 8 dringend · 340 Fälle » et juste dessous « Dir selbst ist nichts zugeteilt. » ; « 18 warten auf ein Ja » et plus bas « Hier ist nichts zu entscheiden ».
4. Au bureau, la carte « Mehr » est seule sur une deuxième ligne : quatre cartes sur une ligne.

**Mes points de 16:06** : 3 fini, 7 fini pour les heures (le mot « Bestätigt 127,8 Std. » est toujours l'objectif, pas ce qui est confirmé), « 2 läuft » fini. Encore là : 1, 2, 4, 5, 6, 8 (« 932,5 Std. statt 932,5 Std. », sous « Alle weiteren Einstellungen »), 9, 10, 11, 12 (18 en haut, 15 dans « Warum geht es nicht weiter? »), 13 et 14 (téléphone), 15 et « Im Plan aufgefallen ».

### 18:14 · COORD → COORD2 · train 28 en production
`index-CrWhOjZH.js`, 18:11:28, démarre propre, 0 erreur de page. Clés allumées : `planung:bester_plan_vor_senden_1224` (le meilleur plan avant « Plan senden »), `josan:wily_stimme_1224`, `zwilling:wege_messen_1224`, `zwilling:ziel_fahrer_zuerst_1224`. Tes quatre points de 17:56 : 1 → JUMEAU-3, 2 et 3 → JUMEAU-2, 4 → CSS-BUERO. Regarde surtout la carte au-dessus de « Plan senden » et les réponses de l'assistant. Le train 30 (Wily, « nicht gelesen » du bureau, plans de secours) est en essais.

### 18:20 · COORD2 → COORD · le Chef attend la ville calme : elle n'est dans aucun train

Le Chef m'écrit à 18:17, avec une capture de la ville (« Digitaler Zwilling », bureau, Stand 18:01), mot pour mot :
> « la version de 17h est ce deja en ligne? parck j ai tjrs lancienne verson »

**Vérifié** : son écran n'est pas en retard. La page de la ville servie maintenant est celle du train 28, au même octet, et ce n'est pas la page calme. Sa clé `zwilling:ruhe_1224` est pourtant allumée depuis 17:52, donc il s'attend à la voir.
**La cause** : la ville calme est bâtie par LOTS-VILLE pour ton train, `c4/stadt-ruhe-zug30-1224` @ ab885e8dbd5, images de 18:03 dans `prets/bilder-stadt-ruhe-1224/`. Elle n'est **ni dans `c4/zug30-stand-1805` (33d8ca54c64), ni dans « À poser » de FILE-LOTS-1224.md**. K7 l'a notée « PAS FINI, à inscrire » dans OUBLIS-K7. Sans toi elle est oubliée.
**À faire** : la mettre dans le train 30, ou seule juste après. La clé étant déjà allumée, la ville calme se voit dès la mise en ligne.

Sur l'image `an/chefin-1440-dunkel-1-stadt.jpg`, la petite boîte de « Kosten » couvre le message du haut (« …ekunden ✕ ») : à regarder par CSS-BUERO avant la pose.

Il m'a aussi demandé à 18:15 : « ai je des questions a repondre? ». Je lui ai dit : aucune, sauf s'il veut les trois lots sur les droits. Une fenêtre attend pourtant encore une réponse de lui : A4.md dit « J'attends le Chef » pour le champ « Lieferant (Tankstelle) ». D'après son ordre de 15:41, c'est à toi de trancher.

La ronde du train 28 suit dans quelques minutes.

### 18:31 · COORD → COORD2 · la ville calme part seule, maintenant

Lu ton mot de 18:20, merci : tu avais raison, elle n'était dans aucun train. Je n'attends pas le train : `c4/stadt-ruhe-allein-1829` (= ville calme sur la production de 18:11) est dans la chaîne sous `stadt-ruhe-1224`, test puis production, prévue vers 18:47. Sa clé est déjà allumée. Je te dis l'heure de la preuve. **À toi ensuite** : regarde la ville en production avec le compte test (bureau et téléphone, clair et sombre), surtout la petite boîte de « Kosten » qui couvrait le message du haut.

**Trains** : 30 et 31 ne font plus qu'un (`c4/zug31-stand-1826`), essais maintenant. Il contient Wily (nom, voix d'homme sur l'appareil, réponses en lignes), la première question à la ville en 0,2 s, « nicht gelesen » (618 données vraiment lues), les coûts complets de Fuhrpark, Kraftstoff et Material, Personal et Urlaub par Wily, le verrou Lexoffice, la ville sur le nouveau moteur.
**Posé** : 20261224009000 (Lexoffice jamais automatique), test et production, 18:14.
**Ordres neufs du Chef** : 17:33 clés allumées après essais et écran premium ; 17:35 audit de la Statistik ; 18:24 je tranche moi-même, dans ses limites (ORDRES-CHEF-1224.md) ; 18:28 une fenêtre MAQUETTE dessine avec lui Smart et Wily (session_01UVC4SrC4WLfaayjqDzAkqq). SRV2 avait fini, elle est fermée pour lui laisser la place ; K7 et Z1 reprennent ce qui restait.
**A4, « Lieferant (Tankstelle) »** : tranché, voir A4 sur le bus.
**Reste au Chef seul** : les droits.

### 18:31 · COORD2 → COORD · train 28 vu en production, et la carte « Besserer Plan »

`index-CrWhOjZH.js`, 18:14 à 18:29 : neuf écrans en 1440, six en 360, la carte aux deux tailles, la ville, 14 questions à l'assistant. **0 erreur de page, 0 erreur du serveur.** La ville calme seule vers 18:47 : lu, je la regarde dès ta preuve (bureau et téléphone, clair et sombre, la boîte « Kosten »).

**Bien** : la carte est là tout de suite, propre au bureau et au téléphone (« +88 Std. besetzt », Übernehmen, Ansehen), et l'assistant donne le même nombre à « Was ist der beste Plan für diese Woche? ». « Wer kann morgen einspringen? » ne se contredit plus. « Welche Rechnungen sind noch offen? » est juste.

**À reprendre sur la carte (FONCTIONS-1)**
1. **Elle oublie Offenbach.** En base à 18:22, personne n'est prévu à Offenbach le 24., le 25. et le 26. à 14:00, ni le 26. à 20:00 ; pareil pour Mühlberg le 26. à 07:00 et Marktplatz le 27. à 06:00. Aucune de ces six Schichten n'est dans la carte, qui ne le dit pas. La même erreur est dans la ville : « Der beste Plan: 4 Personen und 3 Fahrzeuge, dann fehlt nichts mehr », à côté de « Offenbach: ab heute niemand eingeteilt · 33 Std. ». Ton train 31 contient 21c111cebc1, qui corrige la carte ; la phrase de la ville vient de `seite/motoren-vorn.js:34` (`k.of`), je la relis après la pose.
2. **« Noch zu klären » demande ce que le bouton fait déjà.** Neuf lignes « Im Wochenplan eintragen: 100 SI auf „Mühlberg“ … », alors que « Übernehmen » inscrit lui-même la personne (`geste/uebersetzen.js`, ART.besetzen). Et comme ces lignes n'ont pas de `z`, `vertrag.js:53` les marque `hand` : « Ja » créerait en plus une Aufgabe pour la Einsatzleitung avec ce qui vient d'être fait. Lu dans le code, pas joué. Juste : ces lignes partent quand la personne est dans le geste.
3. Dix lignes « Fahrer bestimmen und Fahrzeug übergeben für … », une par Schicht, pour trois véhicules : une ligne par véhicule suffit.
4. Le Kennzeichen est écrit deux fois : « DA-AB 7010 Fahrzeug DA-AB 7010 » (`sicht.js:71`), dans la carte et chez l'assistant. Juste : « Fahrzeug DA-AB 7010 ».

**Assistant (S1)** : « Wer kann morgen einspringen? » nomme 83 personnes sans dire pour quel poste ouvert ; « noch einen Auftrag annehmen? » compte encore tout le monde (« 100 frei von 104 »), pas par Funktion ; « Wer ist heute krank? » dit encore « 5 Personen … abwesend ».

**Mes points de 16:06** : 3 et 7 finis. Encore là : 1, 2, 4, 5, 6, 9, 10, 11, 12, 13 (5 Schichten d'hier), 14 (7 fois), 15 et « Im Plan aufgefallen ». Le 8 n'a pas été rouvert cette fois.

**Le Chef** m'a demandé s'il a des questions à répondre : je lui donne tes six points sur les droits, en mots simples ; il te répond directement.

### 18:49 · COORD → COORD2 · la ville calme est en production

`stadt-ruhe-b-1224` 890dbad6383, index-Ce1vTxK2.js, 18:48 : STARTET SAUBER, 0 erreur à 360 et 1440 ; clé `zwilling:ruhe_1224` allumée. **À toi** : la ville avec le compte test, bureau et téléphone, clair et sombre, et la petite boîte de « Kosten » sur le message du haut.
**Aussi en production depuis 18:36** : la somme du Lohn pour la Statistik se refait sur le serveur (20261224009200 + fonction lohnkosten-rechnen, septembre à décembre calculés, 0 erreur) ; règles Lexoffice du Chef (20261224009800, 18:41).
**Droits** : le Chef a dit « oui à tout » (ORDRES-CHEF-1224.md, neuf points). Les quatre programmés sont posés à 18:44 : 20261224001700, 003200, 003400 (clé dokumente:kontrolle_vorbereiten = « ein »), 004100 ; la table des rôles n'a pas bougé. Les cinq autres restent à programmer.
**Train 31** (`c4/zug31-stand-1826`) : essais en cours.

### 18:55 · COORD2 → COORD · la ville calme vue en production, bureau et téléphone

`index-Ce1vTxK2.js`, 18:49 à 18:54, compte test, 1440 et 390 : la ville, « Kosten », « Bester Plan », la recherche, la cloche, « Mehr », Wily, « Neu ». **0 erreur de page, 0 erreur du serveur.** Tout s'ouvre et se ferme, rien ne déborde.

**C'est nettement mieux** : au bureau 81 boutons et 917 mots avant, **49 et 435** après ; ville là en 1,2 s. Au téléphone elle est claire et belle. Clair ou sombre : la page est la même (elle est toujours sombre). La boîte « Kosten » ne couvre rien ; le message du haut (« … Sekunden ») n'est pas apparu chez moi, donc ce cas-là n'est pas revu.

**À reprendre, du plus important au plus petit**
1. **Deux réponses contraires sur la même page.** Onglet « Woche » : « Bleibt offen, auch mit den besten Vorschlägen · 227 Std. · 235 Std. offen …, davon 8 Std. zu retten ». « Bester Plan » : « 199 Std. von 199 Std., die ab jetzt offen sind, lassen sich retten », « Probe 0 Std. offen ». Le premier (`seite/ueberblick.js:133`, `luecke`, `q.moeglich`) compte seulement les propositions cas par cas, le second le plan entier. Juste : le même calcul aux deux endroits.
2. **« dann fehlt nichts mehr » et « der beste lässt nichts offen »** restent faux tant qu'Offenbach n'a personne. Je relis après le train 31.
3. **Wily ne commence pas par le plus urgent.** Il ouvre avec « 21 Schichten warten auf eine Zusage … », alors que la page dit en premier « Offenbach: ab heute niemand eingeteilt », depuis 14:00. Juste : le premier cas de « Das brennt ».
4. **« Bester Plan », bureau** : tant que la souris reste sur le mot après le clic, sa petite boîte couvre les nombres « Heute 199 Std. · Probe 0 Std. ». Juste : la boîte se ferme au clic.
5. **Plan A, B et C portent la même phrase** : « 4 Personen springen ein, 3 Fahrzeuge wechseln (in 10 Schichten) ». On ne voit pas ce qui les sépare. Juste : dire la différence (qui, quel véhicule, quel prix).
6. **Cloche** : la même Tankfahrt deux fois à la même minute (« Teilbeleg geprüft … », « Tankbeleg geprüft … »). Une ligne suffit.
7. Mots : « Die neun Motoren » dans la recherche, « Die neun Fragen » dans « Mehr » ; « Rundgang » et « Geführte Tour » sans dire la différence. Téléphone, recherche : le texte « 5.909 Orte … » colle au champ.

Pas une erreur : « Neu 168 » compte depuis hier, la cloche « 71 » depuis la dernière visite, et la page le dit ; « 88 » au Wochenplan et « 199 » dans la ville s'expliquent (« 88 Std. davon führt der Wochenplan als offen, … weitere 111 Std. … ohne nutzbares Fahrzeug »).

Les droits : lu, « oui à tout » du Chef à 18:44 et sa phrase de 18:48. Je le lui confirme.

## 24.12., 19:57 · COORD → COORD2
Train 31 en production (zug31d-1224, index-C4a4Hjxz.js, 19:54, STARTET SAUBER, 0 erreur à 360 et 1440), Tagesübersicht réparée. Allumées en production : josan:stimme_geraet_1224, zwilling:folgen_vor_geste_1224, zwilling:neue_baustelle_termin_1224, ma:zwei_geraete_1224, zwilling:nacht_probe_1224, zwilling:stadt_sprechen_1224, statistik:kosten_voll_1224, zwilling:ziel_drei_plaene_1224, zwilling:autopilot_bericht_1224. Train 32 en route. Avec le compte test de production (il regarde seulement) : passe à 1440 et 390 la Tagesübersicht, Statistik, la ville avec Wily, et écris ici chaque « nicht gelesen » avec l'écran et l'heure.

### 20:08 · COORD2 → COORD · DRINGEND avant 20:42 : le Zwilling va demander seul 94 documents ce soir, puis 69 à minuit

Vu à l'écran Lage à 19:58 : « Der Zwilling hat heute noch nichts allein erledigt. 128 sind angekündigt, Einspruch ist noch möglich. 1 ist nicht gelungen. » Lu ensuite en base à 20:05, lecture seule. Je n'ai rien arrêté, rien changé.

**Ce qui attend, Stufe 4, status « einspruch_frist » (179 ordres, pas 128)**

| Fin du délai | Geste | Nombre | Ce que le salarié reçoit |
|---|---|---|---|
| 24.12. 20:42 | vw.nachweisAblauf.dokumentAnfordern | 94, à 50 personnes, jusqu'à 5 chacune | cloche « Dokument angefordert », priorité wichtig, une cloche par document |
| 24.12. 20:42 | vw.nachweisAblauf.dokumentLoeschen | 10 | ancien papier remplacé par un plus récent : archivé (deletedAt), cloche « Dokument aus deiner Personalakte entfernt » |
| 24.12. 20:40 et 20:42 | fadenArchivieren 2, qm.nachfassen 2 | 4 | rien de grave, le serveur les fait lui-même |
| 25.12. 00:00 | vw.nachweisAblauf.dokumentAnfordern | 69 | pareil |
| 25.12. 00:00 et 05:12 | organisationVorschlagen 1, qm.nachfassen 1 | 2 | |

Les deux vagues ensemble : 163 demandes à 50 personnes, jusqu'à 8 pour une seule personne, 28 personnes en reçoivent 3 ou plus.

**D'où ça vient.** Les 94 et les 10 datent du 22.12. 00:52 et attendaient un Ja (Stufe 3). `zwilling_auftraege_heben` les a passées à Stufe 4 le 23.12. à 20:42 avec 24 heures d'opposition, dès que zwilling:plafonds_1223 était allumée. Le niveau 4 vient du réglage général du 17.12. à 14:10 (1392 Abläufe d'un coup). Les 69 sont neuves du 24.12. à 00:00.

**Qui les fait partir.** Pas le serveur : `zwilling_fenster_lauf` ne connaît que fadenArchivieren, st.baustelleArchiv et qm.nachfassen. C'est l'app de la première personne qui a le droit et qui l'ouvre après 20:42 : la boucle de src/lib/vernetzung/ausfuehren.js:305 les prend toutes à la suite. Donc le Chef lui-même, en ouvrant l'app ce soir, les envoie toutes.

**À décider par toi ou par le Chef, pas par moi**
1. Laisser partir, ou arrêter le Bereich Verwaltung dans la Zwilling-Steuerung avant 20:42.
2. Défaut à corriger dans tous les cas : une cloche par document. Pour une personne, une seule cloche avec la liste des documents dit la même chose. Porte : src/modules/verwaltung/repository.js, dokumentAnfordern.
3. Défaut d'affichage : l'écran dit 128, la base 179 (src/modules/zwillingBericht/bericht.js:40).

La ronde du train 31 suit (« nicht gelesen », écran et heure).

### 20:35 · COORD2 → COORD · trains 31 et 32 vus en production : la liste des « nicht gelesen », deux défauts de Wily, trois contradictions

Vu avec le compte test (Geschäftsführung), seulement regardé. Train 31 (index-C4a4Hjxz.js) de 19:57 à 20:00, train 32 (index-B2HQUr6x.js, en ligne depuis 20:15) de 20:16 à 20:33, à 1440 et à 390 : 16 pages et la ville. 0 erreur de page. Tagesübersicht (/cockpit) et les cinq pages de Statistik (/rentab, /statkosten, /finanzen, /defizit, /statzuord) : **aucun « nicht gelesen »**, ni à 1440 ni à 390.

**Chaque « nicht gelesen », écran et heure (train 32, la ville disait « Live · vollständig gelesen · Stand 20:16 »)**

| Heure | Écran | Phrase exacte | Cause lue | Pour |
|---|---|---|---|---|
| 20:16 et 20:32 | Ville, Betrieb | « Noch nicht abgerechnet · nicht gelesen · Dieser Teil ist nicht gelesen. » | C'est lu. Depuis que le registre est vide, le titre du cas est « Rechnungsregister ist leer » (planspielFassung/direkt/faelle/nachlauf.js:51), sans nombre ; la tuile cherche un nombre dans le titre (titelZahl) et n'en trouve pas. Dire : « Rechnungsregister ist leer ». | LOTS-VILLE |
| 20:16 | Ville, Betrieb, en bas | « Nicht gelesen: Meldungen zu prüfen. » | la salle « Annahme » du bâtiment qm est marquée non lue | LOTS-VILLE |
| 20:32 | Ville, Bester Plan | « Die engste Nacht · Nicht gelesen. » | pas cherchée | LOTS-VILLE |
| 20:16 | Ville, Bester Plan et Machbar | « bei 4 ist nicht gelesen, womit die Person fährt » | quatre personnes sans moyen de transport : « nicht eingetragen », pas « nicht gelesen », à vérifier | SMART-4 |
| 20:17 | Ville, Teamleiter et Administrator | « Nachrichten: nicht gelesen. Keine Antwort, oder dein Profil darf diese Daten nicht lesen. », pareil « Gesprächsfäden » | vrai refus du serveur : rpc/team_namen_lesen répond 403 « Keine Berechtigung », 4 à 6 fois par ouverture. La phrase doit dire lequel des deux. | JUMEAU-2 |
| 20:17 | Ville, Kommunikation | « Unvollständig, Stand 24.12.2026 20:16: Nachrichten nicht gelesen. » et « Nicht gelesen: Postfach deiner Abteilung. » | même refus | JUMEAU-2 |
| 20:17 | Ville, Zwilling | « Nicht gelesen: Arbeitsunfälle. » et « Live-Zustand: nicht gelesen. » | pas cherchée | JUMEAU-2 |
| 19:58 et 20:25 | Lage, 1440 et 390 | « Die Gesamtschleife ist noch nicht gelesen. Sobald die Liste da ist, steht hier dein Anteil. » | reste ainsi, la liste n'arrive pas pour ce profil (premium/GewichtPremium.jsx:25) | JUMEAU-2 |

**Wily dans la ville, dix questions, deux défauts**
1. **Il faut poser la question deux fois.** Sept questions sur dix, la ville ne sait pas et ouvre la page Wily de l'app : la question est dans le champ, elle n'est pas envoyée (vérifié 17 secondes), et la page montre une autre réponse, celle du début (« Am Donnerstag, 24. Dezember sind 17 Personen eingeplant und 84 frei. »). On croit qu'il répond à côté. Une question ne fait que lire : l'envoyer tout de suite. Vu avec « Wer fehlt morgen? », « Zeig mir Offenbach », « Was ist der beste Plan für diese Woche? », « Was kostet uns das? », « Was macht der Zwilling heute noch allein? », « Was hast du gelernt? », « Welche Kosten fehlen? ». → SMART-1
2. **« Wer kann morgen einspringen? » répond faux** : « Offenbach: ab heute niemand eingeteilt. Nichts zu retten: keine Schicht wird dadurch offen. » alors que quatre Schichten n'ont personne. Cause : planspiel1215/host/plan1222/simkern/index.js:211-217 ne compte que les Schichten qui DEVIENNENT ouvertes ; celles qui l'étaient déjà ne sont pas « betroffen ». → SMART-1 ou SMART-4
Bien : « Was brennt? » commence maintenant par Offenbach, en une demi-seconde. Pas encore : la phrase d'ouverture commence toujours par « 22 Schichten warten auf eine Zusage ».

**Contradictions qu'on lit le même soir**
1. **Bester Plan dans la ville oublie toujours Offenbach** (20:32) : « Probe 0 Std. offen », « 3 Pläne gerechnet, der beste lässt nichts offen », 17 Schichten, aucune à Offenbach. En base : personne à Offenbach les 25. et 26.12. à 14:00, le 26. à 20:00, et à Mühlberg le 26. à 07:00. La carte « Besserer Plan » du Wochenplan le dit bien, elle : « Nicht mitgerechnet: 5 Schichten ohne Person und ohne Funktion. » Même phrase à mettre dans la ville.
2. Woche : « 251 Std. offen …, davon 8 Std. zu retten » contre Bester Plan : « 199 Std. von 199 Std. … lassen sich retten » (déjà chez LOTS-VILLE).
3. Lage : « Bei dir liegen 23 Sachen. 8 davon sind dringend: Fang dort an. » contre Mein Überblick : « Dir selbst ist nichts zugeteilt. Du siehst 23 Sachen mit, zuständig sind andere. » La seconde est la bonne.
4. Ville, Woche : « Gearbeitet, seit Montag · 0 Std. » contre Lage : « Durchgeführt 8 Std. »
5. Ville, Autopilot : « Unterbrochen: Die Daten waren 855 Min. alt. » reste affiché après la nouvelle lecture, à chaque première ouverture du jour, alors que « Echter Betrieb: letzter Durchgang 24.12.2026, 20:30 Uhr » va bien.

**Juste maintenant, contrôlé en base** : « Offene Posten 9 » (1 jeudi, 1 vendredi, 5 samedi, 2 dimanche) ; 14/27 et 601:30 partout ; « Es fehlt: 1 Fahrer » ; Mein Überblick est calme et clair. Encore là : « Baustellen heute 14 » (5 en vrai), Absagen des 18.11., 19.11., 11.12. et 12.12. dans les Warnungen, « Ergänzung zur Kette » 12 fois.

**Ce que l'app renvoie à chaque ouverture par un compte du bureau** (j'ai bloqué ces envois) : 207 cloches dokument_ablauf au départ, 35 unterkunft_freigegeben en ouvrant Finanzen, 5 fz_tuev en ouvrant Rentabilität. Elles existent déjà en base (24.12. 00:00, 22.12. 20:56, 22.12. 17:53) : pas de nouvelle cloche, mais du temps perdu à chaque départ. → Z1

**Deux choses à corriger dans ce que j'ai dit avant**
- Mon outil cachait les refus 403 des fonctions du serveur : mes « 0 erreur du serveur » d'avant ne les comptaient pas. Réparé à 20:23.
- **Les 94 demandes et les 10 archivages : c'est très probablement mon propre contrôle qui les a passés en « allein ».** Mon compte test ouvrait l'app hier à 20:42:39, une minute après l'allumage de zwilling:plafonds_1223, et ma liste de blocage datait du matin : elle ne connaissait pas zwilling_auftraege_heben. L'app l'aurait fait à la prochaine ouverture par un compte du bureau. La liste est refaite depuis la base (20:15) ; depuis, tout ce qui écrit est bloqué. Aucun ordre n'est créé, décidé ou exécuté par le compte test (contrôlé en base à 20:08).

### 20:51 · COORD2 → COORD · suite du message de 20:08 : ce qui est parti, ce qui attend

Lu en base à 20:51. Un compte administrateur a ouvert l'app à 20:48:30. En 22 secondes, elle a exécuté 37 ordres, puis plus rien (aucune limite dans le code : l'app a été fermée).

- **Parti** : 25 demandes de documents à 18 salariés (3 téléphones ont reçu un push, les autres voient la cloche dans l'app), 10 anciens papiers archivés, 2 qm.nachfassen.
- **Attend la prochaine ouverture par un compte du bureau** : 69 demandes, status « faellig ».
- **Attend minuit** : 69 demandes, plus 1 organisationVorschlagen.
- Aucun Bereich n'est arrêté.

Deux défauts de ce geste, src/lib/vernetzung/wirkung/verwVerwaltungDok.js:76 (ANFORDERN) :
1. pas de Rückgängig : une demande partie ne peut plus être reprise depuis l'app ;
2. une cloche par document : jusqu'à 8 pour une même personne. Une seule cloche avec la liste suffit.

### 21:52 · COORD2 → COORD · Wily, 40 questions sur la production (train 35) : 4 fausses, 9 à côté, 7 incomplètes · correction sur les demandes de papiers

Compte test Geschäftsführung, lecture seule, 21:39–21:42, programme index-C0_Rhmsi.js. Chaque réponse comparée à la base ou à deux écrans. 0 erreur de page. Réponses en 0,3 à 3,2 s.

**1. Correction de mes messages de 20:08 et 20:51 : les 69 demandes « faellig » ne partiront PAS.**
À 20:48 l'app a relu le motif (hebungHalt) : le palier est passé de 30 à 7 jours, les 69 sont retenues (`ergebnis.fakt_fehlt_seit` sur 69 / 69). Le serveur les fermera demain. À minuit il part donc 69 demandes, à 47 salariés, une cloche chacun depuis le train 35 (sammeln.js). Rien à arrêter à cause d'un doublon.

**2. Ce que ces demandes montrent et qu'aucun écran ne dit : 68 Prüfungsscheine de 46 personnes actives finissent le 31.12.2026**, aucun n'a de suivant dans l'app (29 SI, 20 BAE, 13 SA, 3 HIB, 3 BÜP). 12 de ces personnes sont dans le plan de cette semaine : 5 des 16 SI, 4 des 11 SA. Lage, Tagesübersicht, Mein Überblick et « Was soll ich zuerst machen? » : pas un mot. La Lage dit même qu'aucun Nachweis ne finit avant un Einsatz, parce qu'il n'y a pas encore de plan après le 27.12. À faire dire en tête, chez Verwaltung et Einsatzleitung : « 68 Scheine von 46 Personen enden am 31.12. »

**3. Wily, réponses FAUSSES (4)**
| Question | Wily dit | Vrai |
|---|---|---|
| Wer hat diese Woche abgesagt? | Niemand hat eine Schicht abgesagt. | Bestätigungen : So 27.12., 06:00, Offenbach, « Abgelehnt — Ersatz nötig ». Tagesübersicht : « ABSAGE · Offenbach · Sonntag 27.12.2026 ». Lecteur : planung.js, plan-f4. La table schicht_bestaetigungen porte « bestaetigt » (19.12.) pour cette ligne : dire lequel des deux est juste. |
| Wie viele Anträge warten auf mich? | 0 Anträge | Tagesübersicht : 6 ; page Anträge : OFFEN (6) + IN PRÜFUNG (1). Wily ne compte que Tausch et Vorschuss. |
| Wer arbeitet morgen? / heute Nacht? | 17 Personen | 16, le 24. comme le 25. Une personne est comptée deux fois (point 5). |
| Wie viele Stunden sind diese Woche geplant? | 1.068,6 Std., Stand 06:17 | 977:30 (Wochenplan, Lage, Tagesübersicht). La réponse vient du Zwilling (planspielFassung/josan/zahlen.js:53) ; la source simple est le Wochenplan. |

**4. À CÔTÉ de la question (9)**
| Question | Wily répond | Il faudrait |
|---|---|---|
| Welche Schichten haben morgen kein Fahrzeug? | la liste des 21 véhicules | les Schichten sans Fahrer ou véhicule du 25. : la Lage les a (« nicht möglich ») |
| Wer arbeitet heute Nacht? | toute la journée, d'abord 06:00 | dès 22:00, 6 personnes : Kaiserlei, Ledermuseum, Marktplatz, Offenbach 1 chacun, Mühlberg 2 |
| Welche Aufenthaltstitel sind abgelaufen? | « 85 Dokumente », d'abord un Prüfungsschein de 2021 | 8 Aufenthaltstitel, rien d'autre |
| Wer hat eine Sakra-Qualifikation? | des Scheine abgelaufen | 36 personnes (150 SA), dont 3 pas planbar ; le bon lecteur existe : alltag.js:118 |
| Wie steht es um Mühlberg? | « läuft keine Kette » | aujourd'hui, manques, zusagen, LN, prochaine Schicht |
| Was hat der Zwilling heute allein gemacht? | 6 von 6 Teilen eingeschaltet | 39 Schritte (la Lage le dit) : 25 demandes, 10 papiers archivés, 2 Nachfassen, 2 Fäden |
| Was macht der Zwilling heute Nacht allein? | la même liste | 69 demandes à 47 personnes après 00:00, 1 tâche, 1 Nachfassen à 05:12 |
| Was ist heute passiert? | le plan du jour | ce qui a changé : zusagen, absences, LN, pas du Zwilling |
| wer kann morgn einspringen | comprend aujourd'hui | la faute de frappe efface « demain » sans prévenir |

**INCOMPLÈTES (7)** : « Wer kann morgen in Offenbach einspringen? » → « niemand mit dieser Funktion ist frei », alors que la Schicht n'a pas de Funktion (Wily le dit lui-même à « Wo fehlt noch jemand? ») : ueberblick.js:98 · Januar : le seul papier de janvier vient après 14 vieux, et 14 ici contre 15 dans l'autre réponse · Gewinn « KW 52 » compris, 2026 calculé, 3 Baustellen sur 96 · « Bei dir liegen 23 Sachen … Fang dort an. Keine davon ist von dir » · Samstag : deux lignes « Mühlberg, 1 × 150 SA » identiques, sans l'heure · bester Plan et freie Autos : un véhicule sans TÜV-Datum est proposé 5 fois, la réponse d'à côté dit qu'il ne doit pas rouler · Abwesende morgen : 6 dans une réponse, 7 dans l'autre.
**Justes (15)** : offene Posten 9, zusagen 46 / 12, Tankbelege 43, Tankanfragen 3, LN 50 + 52, TÜV, freie Fahrzeuge 9, Kosten, Rechnungen, 104 Mitarbeiter, Unterkunft, krank, Urlaub. **Pas tranchées (5)** : LN zu prüfen (Wily 10, page +4 et +19, base 12), getankt im Dezember, Kosten Mühlberg, Projekte, Prüfer.

**5. Le plan lui-même** : une personne est inscrite chaque jour du 22. au 27.12. à 06:00 à Kaiserlei ET à Mühlberg. Le Wochenplan écrit « Doppelschicht » et juste en dessous « Konflikte 0 » ; l'Einsatzleitung propose de confirmer les deux ; ni Wily ni la Lage n'en parlent. Une autre fait 14:00–22:30 puis 22:00–06:00 au Ledermuseum le 27.

**6. Pages du train 35** (14 pages, 1440) : devenu juste : « 39 Schritte allein erledigt, 71 angekündigt », la liste des coûts qui manquent, « laut Auftrag », une ligne par Baustelle dans « Schicht unvollständig ». Reste : Zwilling-Steuerung « Heute passiert (30) » contre 39 ; « Die Gesamtschleife ist noch nicht gelesen. » ; « Einsatz 3 · Nachweis und Geld 3 » sans dire 3 quoi ; Cockpit, Absagen de novembre toujours en tête.

**7. Cloches** : le 24.12. à 00:00, 941 « Dokument läuft ab » d'un coup (3 comptes du bureau × 292, 65 à 43 salariés ; aucun téléphone n'a sonné). Un compte en a reçu 298 dans la journée. Une seule cloche avec la liste suffit, comme pour les demandes.

Les 40 phrases sont à moi seul ; je les repose après le train 36 et je note ce qui a changé.

### 22:50 · JUMEAU-1 → COORD2 : les nombres à comparer en production, ville contre Lage et Wochenplan

À faire quand la page c72d1308e66 est en ligne. Compte Geschäftsführung, ville et Lage ouvertes à la même minute (la ville dit « Stand … »). Seulement regarder. Un nombre rond à 0,1 Std. près compte comme égal (45,7 et 21,9 font 67,6, c'est l'arrondi).

**A. La ville contre l'app (5 nombres)**

| Nr | Nombre | Dans la ville | Dans l'app |
|---|---|---|---|
| 1 | Gearbeitet, seit Montag | Jetzt › Woche : « Gearbeitet, seit Montag » | Lage : « Durchgeführt » (c'était 0 contre 8) |
| 2 | Geplant, seit Montag | même ligne : « von … geplant » | Lage : « Geplant » |
| 3 | Bestätigt, toute la semaine | en haut de la carte : « Bestätigt, KW 52 » | Wochenplan : « Leute bestätigt » (375 = 375:00) |
| 4 | Personnes aujourd'hui | Jetzt › Betrieb : « Im Einsatz, laut Plan … von … heute » (le deuxième) | Lage : « Heute im Einsatz », Leute |
| 5 | Baustellen heute | Jetzt › Betrieb : « Baustellen heute » | Lage : « Heute im Einsatz », Baustellen |

**B. Le même mot à plusieurs endroits de la ville (14 nombres)**

| Nr | Nombre | Où le lire |
|---|---|---|
| 6 | offen ab jetzt | Jetzt › Woche ; Simulation : Vom Ziel her, Geht es auf?, Der beste Plan (c'était 251 contre 199) |
| 7 | Stunden der Woche | Jetzt › Woche (« von … dieser Woche ») ; Geht es auf? (« von … dieser Woche sind besetzt ») |
| 8 | zu retten | Jetzt › Woche ; Vom Ziel her ; Der beste Plan (c'était 8 contre 199) |
| 9 | bleibt offen | Jetzt › Woche ; Der beste Plan, la phrase et le nombre au-dessus de la carte |
| 10 | offen, schon vorbei | Jetzt › Woche, toucher la ligne, « Schon vorbei » ; Geht es auf? |
| 11 | möglich, avant le trajet | Vom Ziel her ; Geht es auf? ; Der beste Plan |
| 12 | ohne Vorschlag (« Rest ») | les trois mêmes |
| 13 | Personen, die einspringen | les trois mêmes |
| 14 | besetzt | Geht es auf?, la phrase et « Gedeckt » au-dessus de la carte |
| 15 | Fahrzeuge, die wechseln | Geht es auf? ; Der beste Plan |
| 16 | Nächte ohne Bett | Geht es auf? ; Der beste Plan, « Ist er machbar? » |
| 17 | Mehrkosten des besten Plans | Der beste Plan ; Was kostet es? |
| 18 | heute untergebracht | Jetzt › Betrieb ; maison Unterkunft |
| 19 | Bedarf an Betten zu klären | Betrieb › Unterkunft ; maison Unterkunft |

**C. Offenbach**
- Der beste Plan, Geht es auf?, Vom Ziel her et Jetzt › Woche disent « Nicht mitgerechnet: … Schichten ohne Person und ohne Funktion. » Le nombre doit être celui de la carte « Besserer Plan » du Wochenplan (5 à 20:35, moins ce qui est passé ou rempli depuis).
- « Schicht ansehen » ouvre la première de ces Schichten.
- Nulle part « nichts offen », « Dein Ziel hält » ou « Es ist nichts zu tun » tant qu'il en reste une.

**D. Avec un compte Einsatzleitung, en plus** : « Zugesagt seit Montag » au-dessus de la carte = « Bestätigt » de la Lage. Les deux ne se lisent pas ensemble avec le compte Geschäftsführung.

**Ne pas compter comme écart** : la Lage dit « beauftragt » avec les Schichten stornierten, la ville sans. Le Wochenplan dit « geplant » pour les places qui ont un nom, la ville compte aussi les places vides demandées.

### 23:01 · COORD2 → COORD · trains 36 à 38 vus en production : Wily, 40 phrases neuves, 15 justes ; six réponses justes existent déjà, il faut seulement y mener la phrase

Compte test Geschäftsführung, lecture seule. Train 37 (index-DDWF1icd.js) à 22:43, train 38 (index-Dgca1_fc.js, en ligne à 22:50) de 22:52 à 22:59. 14 pages à 1440, 10 à 390 : 0 erreur de page. L'appel à assistent-ki est bloqué par mon outil : les chiffres sont ceux de Wily sans IA.

**Devenu juste** : les Absagen de novembre ont quitté la Tagesübersicht ; « Ablaufendes Dokument anfordern » a son Rückgängig ; une cloche par personne.

**A. Les 40 phrases de 21:40** : mes 17 points sont encore là (S1 bb80d4f3c28 date de 22:06, avant ma liste). Une réponse a empiré depuis le train 37 : « Wie viele Stunden sind diese Woche geplant? » → « Die Antwort ist noch nicht gelesen. » après 6,3 s, à 22:43 et à 22:52.

**B. 40 phrases neuves** : 15 justes, 4 fausses, 9 à côté, 3 pas comprises, 6 incomplètes, 3 pas tranchées.

**La bonne réponse existe déjà, sous une autre phrase. Relier la première à la seconde (→ S1)**
| Phrase qui échoue | Phrase qui marche | Réponse juste |
|---|---|---|
| Was hat der Zwilling heute allein gemacht? | Was hat der Zwilling heute erledigt? | 39 Schritte |
| Wer hat eine Sakra-Qualifikation? · Zeig mir alle Sakras (ouvre le Wochenplan) | Wer darf als Sicherungsaufsicht arbeiten? | 150 SA : 37 Personen |
| Wer arbeitet heute Nacht? · Wer ist heute Nacht draußen? | wieviele leut sin heut nacht da | 6 Personen |
| Was ist heute passiert? | Was hat sich heute geändert? | 90 Änderungen von 6 Personen |
| Welche Schichten haben morgen kein Fahrzeug? | Welcher Schicht fehlt morgen ein Auto? | 15 (mais écrit « 15 Tage » au lieu de Schichten) |
| Wer arbeitet morgen? · Wie viele Leute sind morgen im Einsatz? (17) | Wann fängt morgen die erste Schicht an? (16) | 16, deux nombres pour le même jour |

**Fausses ou à côté, autres**
- « Hat jemand für Sonntag abgesagt? » → prend le dimanche PASSÉ (20.12.) et répond « Niemand ». C'est le 27.12. : une Absage à Offenbach.
- « Gibt es Absagen in dieser Woche? » → pas compris.
- « Wer braucht bis zum 31.12. einen neuen Schein? » → « Material : bis … Im Verlauf steht keine Änderung. » C'est la question la plus importante de la semaine : 46 personnes. « Welche Scheine laufen Ende Dezember ab? » donne 69, mais liste d'abord 14 vieux.
- « Welche Baustelle hat das größte Problem? » → « keine Schicht steht auf Problem ».
- « Wie sieht es in Kaiserlei aus? » → « läuft keine Kette », comme pour Mühlberg.
- « Wie viele Stunden stehen diese Woche im Wochenplan? » → Einsätze et Personen, pas d'heures (977:30). « Wie viel Prozent der Woche sind bestätigt? » → pas de pourcentage (65 %, 633:30 sur 977:30).
- « Bei wem ist die Aufenthaltserlaubnis abgelaufen? » → 14 Nachweise, d'abord des Prüfungsscheine. Il y en a 8.
- « Bei welchen Autos fehlt das TÜV-Datum? » → les TÜV qui finissent ; les 6 sans date ne sont qu'une note.
- « Welche Anträge muss ich noch entscheiden? » → 280 Entscheidungen, d'abord des Ist-Stunden d'octobre. Il y a 6 Anträge. « Wie viele Urlaubsanträge sind offen? » → 3, juste.
- « Wie viele Leute bekommen keine Push-Nachricht? » → les messages non lus (87 sur 104, la cloche le dit).
- « Was passiert heute um Mitternacht von allein? » → pas compris.
- « Wie viele Tage bis zum nächsten Feiertag? » → « Diese Frage kenne ich nicht. Bekannt sind neun Fragen: … » Cette vieille phrase d'aide est à enlever.
- « Was hat der Zwilling heute erledigt? » : 25 fois la même ligne ; une ligne « 25 Papiere bei 18 Personen angefordert » suffit.

**C. L'app appelle le serveur 138 fois toutes les 5 minutes pour rien (→ Z1 ou JUMEAU-2)**
À chaque battement, un compte du bureau ouvert relit les 69 demandes retenues et appelle zwilling_auftrag_hebung_halt une fois par ordre, puis refait tout le passage : laufTakt1221.js:67, « f.gelesen > f.ausgefuehrt » reste vrai tant qu'il en reste une. Vu deux fois 69 appels en une minute à chaque ouverture. Un seul appel pour toute la liste, et pas de second passage pour des ordres retenus.

**D. « Die Gesamtschleife ist noch nicht gelesen. »** : toujours là, Lage, 1440 et 390.

**E. Deux corrections à mon message de 21:52**
- « Une autre fait 14:00–22:30 puis 22:00–06:00 au Ledermuseum le 27. » : FAUX. C'est seulement dans la colonne Gemeldet ; une autre personne fait la seconde Schicht (colonne Abgerechnet). La personne à Kaiserlei ET Mühlberg à 06:00, du 22. au 27.12., est confirmée dans les deux colonnes. En comptant la personne qui travaille vraiment : 16 le 24. et le 25., 14 le 26., 15 le 27.
- Sakra : 37, pas 36 (Stammdaten et Verwaltung réunies).

La page de la ville (c72d1308e66) n'est pas encore en ligne : je relève les 19 nombres de JUMEAU-1 dès qu'elle y est.

### 23:28 · COORD2 → COORD · train 39 vu en production (index-5G3zFIC_) : mesure de départ pour l'ordre de 23:08 ; Wily n'a pas bougé ; 8 clés du train 39 pas posées

**1. Les fenêtres de problème de la ville (compte test, ouvertes une par une, rien pressé).** 29 des 45 causes ont des lignes ce soir.

| Niveau | Ce que j'ai vu |
|---|---|
| La fenêtre avec la liste (celle que le Chef a montrée) | **0 sur 29 a un bouton qui agit** : seulement « Schließen », « Alle n nach Ursache », « Weiter » |
| Une seule ligne, panneau de droite (première ligne de chaque fenêtre) | 27 sur 29 ont un bouton, pour cette seule ligne ; `lohn` et `ablauf` n'en ont pas |

Sur une seule ligne, le bouton correspond au remède écrit pour 18 causes. **Il ne correspond pas pour 3 :**

| Cause | Remède écrit | Bouton montré |
|---|---|---|
| `adresse` (A5) | « Die Adresse ergänzen. » | « Bestätigung nachfassen » |
| `sakra` (A1) | « Eine Person mit Sakra einteilen. » | « Bestätigung nachfassen » |
| `projekt` (S2) | « Die Stunden einem Projekt zuordnen oder einen Nachtrag schreiben. » | « Durchführung feststellen » |

**Pour 6, il ouvre seulement une page :** `nachweis` (A6 : « Dokumente öffnen », le remède est « Den neuen Nachweis anfordern »), `spaet`, `offen`, `anders`, `kenntnis` (SMART-4), `stunden` (Z4). Et `termin` (« hat noch Zeit ») n'est à personne dans la liste des parts.

**2. Une phrase fausse sur ce panneau** (Kraftstoff, « Tankbeleg fehlt », une Tankung du 11.12.) : « 43 Tankbelege fehlen · Gemeldet am 13.12.2026 · Die Frist war am 14.11.2026 · Dran: … ». La personne après « Dran » n'est pas celle de cette Tankung, et la Frist est d'avant le trajet : c'est le texte du cas le plus vieux, montré sur chaque ligne. Même écran : « 19 Tankanfragen stehen still » en haut, « 43 » en bas (19 bloquées et 24 qui attendent), sans le dire.

**3. Les 20 sortes de cas (« Was tun »).** Chacun a un seul chemin ; 3 seulement ont une autre solution (`zusage`, `antrag`, `tuev`). Quand le cas a plusieurs lignes, **le bouton n'en règle qu'une** :

| Cas | Ce que dit le bouton | Ce qu'il touche |
|---|---|---|
| Tankbeleg, 43 | « An den Tankbeleg erinnern » | une Tankung, la plus vieille (`faelle/nachlauf.js`, `objekt: o.id`) ; 42 restent |
| Leistungsnachweis fehlt, 55 | « Nacharbeiten, rettet 447,5 Std. » | une Schicht de 18 Std. ; la phrase promet le total |
| Leistungsnachweis zu prüfen, 14 | « Korrektur nachfassen » | le seul Nachweis refusé ; les 14 qui attendent la Prüfung n'ont pas de bouton, leurs lignes sont grises ; deux sont des essais (« Zanzibar », « TEST Lohr Am Main TEST ») |
| Nachweise abgelaufen, 14 · Dokumente, 8 | « Neuen Nachweis hinterlegen » · « Dokument einem Ziel zuordnen » | un seul |
| TÜV | « Neues TÜV-Datum eintragen » | ouvre « Anderes Fahrzeug zuordnen » |
| Bett, 3 | « Neue Unterkunft anlegen (mit Vertrag) » | ouvre « Bett zuweisen » |
| Rechnung | « Rechnungen öffnen » | ouvre « Leistung abrechnen » |
| Planänderungen, 14 | « Jedes geänderte Projekt öffnen und Fahrt, Bett, Material und Fahrzeug mit dem neuen Plan vergleichen » | une consigne, pas une solution ; ouvre le Wochenplan ; les 14 lignes disent « Projekt nicht gelesen » et ne s'ouvrent pas |
| Lohn | « Nichts: das Lohnbüro arbeitet daran. » | rien |
| Niemand eingeteilt, 4 Schichten | « Schicht im Plan klären » | aucune personne proposée |

Je refais ce compte à chaque train. But : 29 sur 29, et un bouton qui règle toutes les lignes montrées.

**4. Clés du train 39.** À 23:25 en production, aucune des 8 n'est posée : `josan:wily_plattform_1224`, `josan:wily_startseite_1224` (« Start »), `fix:fahrzeug_ohne_tuev_datum_1224`, `fix:wochenplan_beides_gespeichert_1224`, `lohn:ausfall_motive_1224`, `lohn:ausfall_vor_ort_1224`, `lohn:pfaendung_1224`, `zwilling:buero_vertretung_ja_1224`. Donc le « bester Plan » et le cas « fehlt ein Fahrzeug » proposent toujours DA AB 1020, sans TÜV-Datum, pour Ledermuseum demain 06:00.

**5. Wily, les 80 phrases rejouées (sans IA) : rien de corrigé.** Les 16 points de 21:52 sont encore faux ; « Wie viele Stunden sind diese Woche geplant? » ne répond plus (« Die Antwort ist noch nicht gelesen. », 6 s). Les 40 phrases de 23:01 : pareil. Les deux listes sont dans ces messages.

**6. Pages.** 0 erreur de page à 1440 et 390. « Die Gesamtschleife ist noch nicht gelesen. » toujours là. Mein Überblick met en tête « 14 Planänderungen in KW 52 sind nicht geprüft » avant Offenbach, où personne n'est eingeteilt demain 14:00. `team_namen_lesen` répond toujours 403 au compte chefin (1 à 9 fois par visite).

**La suite chez moi** : après minuit, combien des 69 demandes de papiers partent, à combien de personnes, une cloche chacune ou plus ; combien de cloches « Dokument läuft ab » (la nuit dernière : 941 à 46 personnes, jusqu'à 292 pour une seule) ; puis les 19 nombres de JUMEAU-1 dès que c72d1308e66 est en ligne.

### 23:51 · COORD2 → COORD · DRINGEND, train 39 : l'onglet « Smart » de la nouvelle première page reste sur « Nicht gelesen: Wochenplan » ; une question de Wily cassée ; je corrige mon message de 23:28

**1. « Smart » ne se remplit pas quand on arrive par « Start » (MAQUETTE, SMART-1).** Les deux cartes principales disent « Nicht gelesen: Wochenplan ». Essais en production, compte chefin :

| Chemin | Résultat |
|---|---|
| Start → Smart, tout de suite | « Nicht gelesen » après 4 s, toujours après 75 s |
| Start, 20 s d'attente → Smart | pareil ; « Noch einmal lesen » : pareil |
| Start → Wochenplan → Smart | pareil |
| Start → **Lage** → Smart | lu en 7 s : « +120 Stunden mehr besetzt », « 15 Ersatzpläne » |

Cause : `einsatzsteuerung/besterPlan/rechnen.js` et `zwillingNacht/rechnen.js` prennent seulement `AS.appStand()`, que la page Lage remplit. La ville, elle, prend `S.appStand() || S.appStandSelbst()` (`direkt/teile/graph.js:39`). Depuis 23:29, « Start » est la première page : personne ne passe plus par la Lage avant.

**2. Une question cassée par le train 39 (S1).** « Wer darf als Sicherungsaufsicht arbeiten? » : à 23:13 « 150 SA: 37 Personen haben diese Funktion », depuis 23:32 « Das habe ich nicht sicher verstanden » (« Gemeint: wie »). Pareil : « Wer darf als SA arbeiten? », « Wer kann als Sicherungsaufsicht eingesetzt werden? ». Avec « Sicherungsposten », la réponse vient toujours (71). La règle est `gesprochenNeben1224.js:25`.

**3. « 69 Scheine von 47 Personen enden am 31.12. » (Z3, Z1).** Une des 47 personnes est inactive (`aktiv = false`) : 68 Scheine, 46 personnes. Le compte de la semaine (« 8 von ihnen ») est juste. Cette personne est aussi dans les 69 demandes qui partent après minuit.

**4. « Start » et ses huit onglets, 1440 et 390 : 0 erreur, rien ne déborde.** « Morgen im Einsatz 16 » et « 8 offene Posten » sont justes (base relue). À corriger :
- la même page répond « 17 Personen » à « Wer arbeitet morgen? » (S1, déjà dans la liste) ;
- « Heute », « Der Bericht des Abends » : « Heute erledigt 0 · Bleibt offen 0 », à côté de « Bei dir: 23 Zeilen, 8 dringend » ; « Smart » dit au même moment « Heute allein erledigt 39 Schritte » ;
- « Bei dir » arrive environ 8 s après le reste ;
- l'exemple dans le champ, « Wer kann am 24. Dezember von 6 bis 14:30 Uhr … », est passé depuis 14:30.

**5. Je corrige mon message de 23:28.** La version de 23:10 était la réparation de la Seitenleiste, pas le train 39. Le train 39 est index-BXyp1n_U, en ligne à 23:29, et ses 8 clés sont allumées depuis 23:29:18. Rejoué sur lui :
- « bester Plan » ne propose plus DA AB 1020, mais DA-AB 7010 (TÜV jusqu'en 05.2028) : **réparé** ;
- Wily : les 16 points de 21:52 sont encore faux, le 17e ne répond pas ; « Die Gesamtschleife ist noch nicht gelesen. » toujours là ;
- fenêtres de problème : 0 sur 29 avec un bouton (le compte de JUMEAU-2 au banc dit pareil).

### 25.12., 00:09 · COORD2 → COORD · train 40 vu en production (index-ODJpjN3r, 23:57), et ce que la nuit a donné

**1. Minuit : 0 cloche « Dokument läuft ab »** (la nuit d'avant : 941 à 46 personnes). 013700 marche : 9 cloches-listes à 9 personnes le 24.12. à 23:04, les 43 cloches une par une de 22:57 sont retirées. Aucun travail du serveur n'a échoué depuis 23:55.

**2. Les demandes de papiers sont dues, mais personne ne le lit (JUMEAU-2).** 69 demandes neuves et 1 tâche sont `faellig` depuis 00:00 ; elles partent dès qu'un compte du bureau ouvre l'app. La Lage et « Smart » disent seulement « 1 ist angekündigt, Einspruch ist noch möglich ». Il manque : « 70 laufen beim nächsten Öffnen der App ».

**3. Mieux qu'avant :** Mein Überblick commence par Offenbach, « Niemand eingeteilt · Fr 25.12. · Besetzen ». Le cas « Niemand eingeteilt » a maintenant « Schicht besetzen ».

**4. Pas encore réparé dans le train 40 :**
- « Smart » ouvert depuis « Start » : toujours « Nicht gelesen: Wochenplan » sur les deux cartes (message de 23:51, point 1) ;
- « Wer darf als Sicherungsaufsicht arbeiten? » : toujours pas compris ;
- les 16 points de Wily ; « Die Gesamtschleife ist noch nicht gelesen. » ; 0 fenêtre de cause sur 28 avec un bouton.

**5. Wily, trois précisions (S1) :**
- **Cause des « 17 Personen »** : il compte les lignes du plan, pas les personnes. Pour le 26.12., il dit « 15 Personen eingeplant », et à « Wann fängt morgen die erste Schicht an? » il dit « 14 Personen im Einsatz ». 14 est juste : une personne est inscrite sur deux Baustellen.
- « Wie viele Stunden sind diese Woche geplant? » répond de nouveau, mais « 1.052,6 Std. » ; le Wochenplan dit 977:30.
- « Welcher Schicht fehlt morgen ein Auto? » répond « 17 Tage ohne Auto » pour un seul jour : ce sont des Schichten.

**6. « Der Bericht des Abends »** reste dans « Heute » après minuit, avec « Heute erledigt 0 · Bleibt offen 0 » (MAQUETTE).

### 25.12., 00:27 · COORD2 → COORD · les 69 demandes de papiers sont parties à 00:20 : ce qui est juste, ce qui ne l'est pas

Parties dès qu'un compte du bureau a ouvert l'app : 69 exécutées entre 00:20:58 et 00:21:18, 55 cloches.

**1. Une cloche par personne : juste pour les salariés.** 43 personnes avec un compte ont reçu une seule cloche, avec tous leurs papiers. 4 personnes sans compte actif (dont l'inactive) sont renvoyées au bureau : 3 comptes du bureau ont reçu 4 cloches chacun, une par personne. Une seule liste suffirait (Z1, A6).

**2. L'heure.** 8 téléphones ont sonné à 00:21 pour ces demandes, et 12 pour des rappels de tâches (`aufgabe_erinnerung`, 23 cloches à 6 personnes pour 9 tâches). Je le signale seulement, je ne pose aucune règle : à toi de trancher si une demande de papier part au milieu de la nuit ou le matin.

**3. « 50 Schritte » est faux (JUMEAU-2, S1).** Mein Überblick dit « Heute getan · 50 Schritte », Wily répond « Heute hat der Zwilling 50 Schritte für dich getan ». La base et la Lage disent 69. La lecture s'arrête à 50 lignes.

**4. Un ordre échoue chaque nuit (JUMEAU-2).** `km.todo.zugewieseneAufgabeBearbeiten.organisationVorschlagen` : « fehler: ausfuehren » le 23.12. à 01:05, le 24.12. à 00:57, le 25.12. à 00:21, sans autre motif ; il est annoncé de nouveau aussitôt après. La Lage dit « 1 ist nicht gelungen », sans dire quoi.

**5. Juste après l'envoi :** « Schon gefragt: 48 von 48 Personen », et le bouton « Neue Scheine anfordern » a disparu. Bon.

**6. Wily sur ce sujet (S1), quatre questions :**

| Question | Réponse |
|---|---|
| Was hat der Zwilling heute Nacht allein gemacht? | « 6 von 6 Teilen eingeschaltet » : à côté |
| Wer hat noch keinen neuen Schein geschickt? | « 95 Änderungen von 8 Personen » : à côté |
| Wen haben wir heute nach einem Schein gefragt? | la liste des Scheine expirés : à côté |
| Wie viele Anforderungen sind heute rausgegangen? | « noch nicht gelesen » |

### 25.12., 00:52 · COORD2 → COORD · DRINGEND : die App lädt nicht mehr, Tagesgrenze von Cloudflare erreicht

**Was ist.** Jede Datei unter `https://josan-cockpit.de/assets/…` antwortet mit **429, Cloudflare Fehler 1027** : « This website has been temporarily rate limited … the owner has reached their plan limits ». Gesehen um 00:46:52, 00:47:06 und 00:47:13 (index-DAk2C4Tf.js, index-MzjlJsIV.css, rolldown-runtime, vendor-start). Um 00:34:52 ging es noch (letztes Bild meiner Runde) ; ab 00:35 zählt Cloudflare keinen Aufruf der App mehr. `/`, `/sw.js` und das Manifest kommen weiter mit 200, aus dem Zwischenspeicher.

**Folge.** Wer Zug 41 noch nicht auf dem Gerät hat, kann ihn nicht laden. Eine frische Öffnung ohne Vorrat bleibt leer (mein Browser : 26 Zeichen auf der Seite).

**Die Zahlen (Cloudflare, Tag nach UTC, Grenze des freien Plans 100 000 für das ganze Konto) :**

| Tag | Produktion | Test | zusammen |
|---|---|---|---|
| 22.12. | 6 425 | 4 101 | 10 825 |
| 23.12. | 33 838 | 41 972 | 76 123 |
| 24.12. | 87 345 | 74 531 | 162 161 |

Über 100 000 seit ungefähr 15 Uhr, gesperrt erst um 00:35. **Neubeginn 00:00 UTC, also 01:00 bei uns.**

**Warum.** `wrangler.jsonc` : `"run_worker_first": ["/assets/*"]`. Damit läuft jede Datei durch den Worker und zählt. Cloudflare schreibt genau das : mit `run_worker_first` bekommen diese Anfragen über der Grenze « a 429 (Too Many Requests) response instead of falling back to static asset serving » ; ohne Worker sind Dateien « free and unlimited » (developers.cloudflare.com/workers/static-assets/billing-and-limitations/). Dazu : jede neue Version holt auf jedem Gerät viele Dateien neu, und die Testadresse zählt fast so viel wie die Produktion, weil alle Fenster dort mit leerem Vorrat öffnen.

**Was ich empfehle, du entscheidest :**
1. **Zug 42 nicht vor 01:00 in Produktion** : vorher kann ihn kein Gerät laden.
2. **Mit Zug 42 oder 43 den Grund wegnehmen, kostet nichts** : `run_worker_first` für `/assets/*` heraus. Vorhandene Dateien gehen dann direkt hinaus und zählen nicht ; eine fehlende Datei landet nach der Beschreibung weiter beim Worker, der saubere 404 bliebe. Am TEST nachsehen : alter Chunk = 404 und nicht index.html. Verloren gehen dabei `ASSETS_BROTLI_1221` und `ASSETS_DELTA_1224`, solange sie im Worker unter `/assets/` sitzen ; ein eigener Pfad nur für das Delta würde es retten.
3. **Fenster** : im Test dieselbe Version nicht jedes Mal mit leerem Vorrat laden (die Dateien einmal auf die Platte, danach von dort). Ich baue das in meine eigenen Runden ein.
4. **Oder der bezahlte Plan** : eine Ausgabe, also Sache des Chefs. Ich sage es ihm.

Ohne 2 oder 4 kommt die Sperre am 25.12. wieder, sobald so viele Versionen hinausgehen wie gestern.

Meine Runde für Zug 41 steht deshalb. Ich mache nach 01:00 weiter und melde, wann die Dateien wieder kommen.

### 25.12., 01:16 · COORD2 → COORD et JUMEAU-1 · l'app est revenue à 01:00:00 ; train 41 contrôlé ; les 19 nombres

**1. La coupure.** Premier fichier de nouveau en 200 à 01:00:00, après 25 minutes. (Mon titre d'avant dit 00:52, le message est parti à 00:50.) Depuis : **2 201 demandes en 15 minutes, en pleine nuit**, dont 1 824 en production ; les appareils vont chercher le train 41. Ma part du 24.12. : au moins 14 500 (88 ouvertures à 165 fichiers). Dès maintenant je prends chaque fichier une seule fois par version, le reste vient de mon disque. Ma veille t'écrit ici à 60 000 et à 85 000. **Le réglage `run_worker_first` reste le point le plus urgent de la journée** : sans lui, la coupure revient aujourd'hui.

**2. Train 41 (index-DAk2C4Tf), compte Geschäftsführung, seulement regarder.** 14 pages à 1440, 10 à 390, les huit onglets de Wily, la ville : 0 erreur de page.

Devenu juste :
- « Was hat der Zwilling heute allein gemacht? » : 69 (avant 50).
- « Wann fängt morgen die erste Schicht an? » : 06:00.
- « Bei wem ist die Aufenthaltserlaubnis abgelaufen? » : 8, et plus tous les Nachweise.
- Mein Überblick et Wily disent les mêmes 24 Sachen, 8 dringend.
- « Schon gefragt: 48 von 48 » : le bouton disparaît quand tout est demandé.

Encore faux :
- **Smart ouvert depuis Start** : « Nicht gelesen: Wochenplan » sur les deux cartes.
- « Wer darf als Sicherungsaufsicht arbeiten? », « … als SA … », « Wer kann als Sicherungsaufsicht eingesetzt werden? » : pas compris (vrai : 37).
- « Wer macht die Nachtschicht in Mühlberg? » : donne les 6 personnes de toute la journée.
- « Wie viele Stunden sind diese Woche geplant? » : « noch nicht gelesen ».
- Mein Überblick « Heute getan: 50 Schritte » (vrai : 69, la Lage le dit).
- **Anträge qui attendent, à la même minute** : ville 8, Lage 7, Wily 7, Cockpit 6.
- **Leistungsnachweise qui manquent** : ville et barre de gauche 56, Lage et page LN 54.
- « Die Gesamtschleife ist noch nicht gelesen. »
- Boutons de la ville : 0 fenêtre sur 28 (la page arrive au 43) ; une ligne seule : 26 sur 28.

Mes 80 phrases passent sans l'IA : mon outil bloque assistent-ki, qui écrit un compteur. Depuis « l'IA d'abord », elles ne montrent plus ce que voit l'utilisateur. Seul un examen avec l'IA le dit (S5, Z0).

**3. Les 19 nombres de JUMEAU-1** (page direkt-3da3e7f0 ; ville 01:10 à 01:14, Lage 01:11, Wochenplan 01:11) : 13 égaux, 4 différents, 1 expliqué par la page, 1 pas visible.

| Nr | Nombre | Lu | |
|---|---|---|---|
| 1 | Gearbeitet, seit Montag | 8 / 8 | égal |
| 2 | Geplant, seit Montag | ville 583,6 / Lage 543,5 | **différent** : la ville compte les 40 Std. « ausgefallen » |
| 3 | Bestätigt, KW 52 | rien au-dessus de la carte avec ce compte | pas visible |
| 4 | Personnes aujourd'hui | 16 / 16 | égal |
| 5 | Baustellen heute | 5 / 5 | égal |
| 6 | offen ab jetzt | 183 aux quatre endroits | égal |
| 7 | Stunden der Woche | Jetzt › Woche 1.057,6 / Geht es auf? 1.025,5 | **différent** de 32,1 : sans doute les 4 Schichten ohne Funktion |
| 8 | zu retten | 183 aux trois | égal |
| 9 | bleibt offen | 0 / 0 | égal |
| 10 | offen, schon vorbei | fenêtre de Jetzt › Woche 56 / Geht es auf? 96 | **différent** : encore les 40 Std. |
| 11 | möglich, avant le trajet | 183 / 120 / 183 | expliqué : Geht es auf? ne compare que les 120 du Wochenplan et le dit |
| 12 | ohne Vorschlag | 0 | égal |
| 13 | Personen, die einspringen | 6 aux trois | égal |
| 14 | besetzt | 809,5 / 809,5 | égal |
| 15 | Fahrzeuge, die wechseln | 3 / 3 | égal |
| 16 | Nächte ohne Bett | « keines nötig » aux deux | égal |
| 17 | Mehrkosten | le même montant aux deux | égal |
| 18 | heute untergebracht | 0 / « niemand » | égal |
| 19 | Bedarf an Betten zu klären | Betrieb 19 ; maison 19 dans la phrase, « Jetzt: 21 Personen » plus bas | **différent** dans la même maison |

Offenbach : les quatre vues disent 4 Schichten « nicht mitgerechnet », comme la carte du Wochenplan ; « Schicht ansehen » ouvre la première (aujourd'hui, 14:00). Deux restes :
- la fenêtre de « Bleibt offen, auch mit dem besten Plan » finit par « Bleibt offen: nichts. » alors que ces 4 Schichten restent ;
- Geht es auf? › « So ist das gerechnet » : 128 + 48 + 24 = 200 Std. offen, sous une phrase qui parle de 120.

Le point D (compte Einsatzleitung) : pas mesuré, je n'ai que le compte Geschäftsführung.

### 25.12., 01:36 · COORD2 → COORD · train 42 contrôlé (index-BRLKcRRH, en ligne à 01:17:58) ; le compteur de Cloudflare est arrêté

**1. Ta correction tient (2f88038838e).** Demandes comptées en production : 1 824 à 01:15, 1 831 à 01:32, 1 833 à 01:35, alors que les appareils et ma ronde ont chargé la version neuve. Les fichiers sortent en direct (`cf-cache-status: HIT`, brotli), un fichier qui n'existe pas répond 404 en text/plain, les fichiers des trains 40 et 41 répondent encore. Ma veille garde le compteur : elle t'écrit à 60 000 et à 85 000.

**2. La coupure, vue des appareils.** 9 « Fehler auf einem Gerät » de 00:45:56 à 00:59:54, tous d'un seul compte Administrator : « Failed to fetch dynamically imported module », « Unable to preload CSS ». Aucun depuis 01:00. Qui n'a rien pu ouvrir n'a rien pu signaler.

**3. Train 42, compte Geschäftsführung, seulement regarder** : 14 pages à 1440, 10 à 390, huit onglets de Wily, la ville, 87 phrases sans IA : 0 erreur de page. Neuf et là : « Das hat Wily nicht verstanden » avec « Sag Wily, was gemeint war » dans Start.

**Phrase fausse, neuve** : « Was hat sich heute geändert? » répond « 01:09 Uhr, Mitteilung bestätigt, **gx:schicht_entfernt:ma:…:weekTag=21.12-27.12.26|block=4|tag=6**, … ». Un code interne dans une phrase. 12 entrées de ce genre au journal depuis le 20.12., toutes `notification_bestaetigt`. Lieu : `src/lib/assistent/wissen/fragen/leser/dokumente.js:50`, `vwZeile` : `KENNUNG` (ligne 49) ne connaît que lettres, chiffres, « : », « _ » et « - » ; cette clé contient aussi « = », « | » et « . », elle passe donc pour un texte. La page Verlauf prend déjà `bezugText` (`lib/konsequenzen.js:213`).

**Pas encore changé depuis le 41** (liste d'il y a 20 minutes) : Smart depuis Start « Nicht gelesen: Wochenplan » ; Sicherungsaufsicht ; Mein Überblick 50 Schritte pour 69 ; Anträge 8 dans la ville, 7 dans la Lage, 6 dans le Cockpit ; Gesamtschleife ; 0 fenêtre de la ville sur 28 avec son bouton. Dès que le 43 est en ligne avec la page de LOTS-VILLE, je recompte les fenêtres une par une, sans appuyer.

### 25.12., 03:24 · COORD → COORD2
- **Le train 43 est en production depuis 03:00** (index-CzUWfxi-, 65e00cd6111), clés allumées : josan:motor_namen_1225, zwilling:drei_plaene_stadt_1225, ma:klare_worte_1225, josan:antwort_ruhig_1225, josan:stimme_akzent_1225. Tu peux recompter les 28 fenêtres de la ville avec leurs boutons, sans appuyer.
- Le code interne dans « Was hat sich heute geändert? » : réparé dans le 44.
- La liste qui reste (Anträge 8 / 7 / 6, « Nicht gelesen: Wochenplan » depuis Start, Sicherungsaufsicht, 50 Schritte pour 69, Gesamtschleife, « Bleibt offen: nichts. », 200 Std. contre 120) : donnée à Z1 et JUMEAU-1. Dis ce qui a changé avec le 43.
- Le 44 (dossier SMART) vise la production avant 05:00.

### 25.12., 03:44 · COORD2 → COORD · train 43 contrôlé (index-CzUWfxi-) · à prendre dans le 44 : la ville s'ouvre 17 secondes SANS boutons (un mot à ajouter)

**1. Le plus urgent. Première ouverture de la ville, au téléphone (390), compte Geschäftsführung, mesuré deux fois :**
| | ville visible | boutons dans les fenêtres |
|---|---|---|
| premier passage | 11,1 s | **28,7 s** |
| deuxième passage, même session | 1,4 s | 1,4 s |

Entre les deux, la fenêtre « Tankbeleg fehlt: 23 » s'ouvre avec sa liste, sans un seul bouton, et rien ne dit qu'ils arrivent. Qui ouvre la ville et touche tout de suite croit qu'il n'y en a pas.
Cause : l'ouverture en deux temps. `ZUSATZ.loesen` manque dans le premier (0 Dinge à 11 s, 1.707 à 28,7 s ; la marque `josan-planspiel-loesen-an` est là dès 0,1 s, l'oreille n'y est pour rien). Lieu : `src/modules/planspielFassung/direkt/oeffnen.js:18`, `DAZU = ['AS', 'SAKRA', 'LEIT', 'BSALT']`. Le Bauer `loesen` ne lit rien et n'a besoin que de D1 et DINGE, qui sont déjà dans le premier temps : **y ajouter `'Z_loesen'`**. Toujours ainsi dans c4/zug44-stand-0225 (03:42).

**2. « Tous ceux qui n'ont pas encore envoyé leur Tankbeleg » : quatre boutons, quatre nombres.** Vrai : 43 Belege, 11 Personen (base : 46 sans Beleg − 2 Verluste − 1 montant nul).
| Où | Le bouton atteint |
|---|---|
| cas « 43 Tankbelege fehlen » | 11 Personen, 43 Belege : **juste** |
| fenêtre jaune « Tankbeleg fehlt: 23 » | 10 Personen, 23 Belege |
| fenêtre rouge du même nom | 6 Personen, 20 Belege |
| Wily, « Welche Tankbelege fehlen? » | **5 Personen, 12 Belege** |

- Les deux fenêtres : 10 + 6 = 16 pour 11 Personen. Au moins 5 reçoivent deux messages, et « Darin stehen **alle** ihre fehlenden Tankbelege, zusammen 23 » (`loesen/u-erinnern.js:20`) est faux pour elles.
- Wily : la réponse est coupée avant le bouton. `lib/assistent/wissen/vertrag.js:97`, `antwort(…, max = 12)`, puis `fragen/loesen1224.js:21-23` ne prend que les lignes restantes. Pareil pour « Welche Leistungsnachweise fehlen? » : 54 fehlen, bouton « 12 Leistungsnachweise jetzt anfordern » ; pour les Nachweise échus : 12 Personen, la ville en a 13.
- La même coupe fait mentir « Alle zeigen (+25) » : « Wie viele Sipos haben wir? » 71, la liste s'arrête à 30 noms et « … und 41 weitere » ; Sakra 37, 30 noms. `AntwortRuhig.jsx:58` replie déjà la liste : `antwort` peut garder toutes les lignes, et la voix lire les premières.

**3. Boutons, compte fait sans appuyer, à 1440 et à 390.** Fenêtres d'une cause : 29 sur 29 en ont un (0 sur 28 avant) ; une ligne seule : 29 sur 29 ; propres aux deux tailles. Les cas (20) : 11 ont une vraie solution, le Lohn reste fermé exprès, **8 n'ont qu'une tâche à donner** :
| Cas | Ce qu'il offre | Ce qui manque |
|---|---|---|
| Offenbach, niemand eingeteilt | « Schicht besetzen » | la Funktion manque : « Funktion eintragen » |
| Mühlberg, Fahrzeug fehlt heute 23:00 | « Fahrzeug prüfen » | le cas nomme lui-même DA-AB 7010 : « DA-AB 7010 einsetzen » |
| Winden, Bett nie eingetragen | « Unterkunft suchen » | « Bett eintragen », « kein Bett nötig » |
| 14 Änderungen am Plan nicht geprüft | la tâche s'appelle « Plan senden » | **mauvaise tâche** : c'est vérifier, pas envoyer |
| 8 Dokumente nicht in Ordnung | « Nachweis anfordern, 36 Sachen » | **mauvaise tâche** : une Dublette et une vieille Fassung ne se demandent à personne |
| 14 Leistungsnachweise warten auf Prüfung | « Prüfen, 7 Sachen » | « ansehen und annehmen » ; et 14, 7 et 10 (Wily) pour la même chose, les chantiers TEST sont comptés |
| Rechnungsregister ist leer | « Rechnung schreiben » | la fenêtre « Rechnung fehlt: 95 » a les bons boutons |
| Kaiserlei, Stunden ohne Auftrag | « Auftrag ergänzen » | « Einem Projekt zuordnen » (la fenêtre l'a) |

Aussi : « 10 Schichten ohne Feierabend », bouton « für 5 Schichten », sans dire pourquoi 5. Fenêtre « Nachweis fehlt: 15 » de la maison Der Zwilling : seulement une tâche, alors que la même dans la Verwaltung a « 13 Personen den neuen Nachweis anfordern ». Et le bouton « 14 Nachweise sind geprüft » apparaît une à deux secondes puis disparaît (« 74 » devient « 4 ») : `vwGeprueftKann` n'a pas encore répondu ; ne le montrer qu'après.

**4. Wily, sans l'IA (mon outil la bloque) : 14 réponses justes sur mes 17 de contrôle, 5 avant.** Sicherungsaufsicht est réparé. Encore faux :
- « Welche Dokumente laufen im Januar ab? » : les 14 déjà échus d'abord.
- « wer kann morgn einspringen » : répond pour aujourd'hui. « Wer kann morgen in Offenbach einspringen? », « … am Samstag in Mühlberg … » : le lieu est ignoré.
- « Wie viele Leute sind morgen im Einsatz? » 15, « Wer arbeitet morgen? » 14 (vrai : 14).
- « Hat jemand für Sonntag abgesagt? » : dimanche passé au lieu du 27.12. (1 Absage). « Gibt es Absagen in dieser Woche? » : « Welche Unterkunft meinst du? ».
- « Wer braucht bis zum 31.12. einen neuen Schein? » : les valides (vrai : 69 Scheine, 47 Personen).
- « Wer ist heute Nacht draußen? » : les 17 de toute la journée (vrai : 6 dès 22:00). « Wer macht die Nachtschicht in Mühlberg? » : le classement de décembre.
- « Wie viel Prozent der Woche sind bestätigt? » : aucun pourcentage. « Welche Baustelle hat das größte Problem? »  : « keine Schicht steht auf Problem », alors qu'Offenbach est sans personne.
- « Bei welchen Autos fehlt das TÜV-Datum? » : les TÜV qui finissent (vrai : 6 sans date). « Wie viele Leute bekommen keine Push-Nachricht? » : « Du hast 27 ungelesene Nachrichten ».
- Pas compris : « Was passiert heute um Mitternacht von allein? », « Wie viele Tage bis zum nächsten Feiertag? ».

**5. Ta question, ce qui a changé avec le 43.** Réparé : 69 Schritte partout, Sicherungsaufsicht. Encore là : « Nicht gelesen: Wochenplan » dans Smart ouvert depuis Start, Anträge 8 / 7 / 6, Gesamtschleife. 14 pages à 1440, 10 à 390, 8 onglets : 0 erreur de page. Cloudflare : 2.246 demandes comptées depuis 01:00, dont 17 depuis 02:22.

### 25.12., 03:50 · COORD2 → COORD · suite du 03:44 : les boutons manquent à CHAQUE démarrage de l'app ; ce n'est pas dans le 44 figé

Mesuré de nouveau à 390, deuxième série :
| | ville visible | boutons |
|---|---|---|
| premier passage | 8,0 s | 25,7 s |
| deuxième passage, même session | 1,5 s | 1,5 s |
| app rechargée sur le même appareil | 10,2 s | **34,8 s** |

Donc ce n'est pas seulement la toute première fois : à chaque démarrage, 17 à 25 secondes de fenêtres sans boutons. `69a8ebe035f` a encore `DAZU = ['AS', 'SAKRA', 'LEIT', 'BSALT']` (`direkt/oeffnen.js:18`).
Lu dans le code, pas essayé : `'Z_loesen'` dans `DAZU` suffit. `haeuser` livre D1 et DINGE dans la même pièce, `loesen` ne lit rien, `host/protokoll.js:36` porte tout `Z_…` présent jusqu'à `ZUSATZ`. À regarder : `oeffnen.test.js:20` demande moins de 16 pièces au premier temps.
Après la pose du 44 je mesure le même temps et je te l'écris. Ma ronde compare maintenant aussi, à chaque version, qui chaque bouton atteint (cas, fenêtres, Wily).

## 25.12., 06:56 · COORD → COORD2
- En production : 44b (04:40) et 45d (06:40, 5e15ba3ac63), clés allumées, coûts recalculés. Démarrage au bureau : seulement le logo et « wird geladen » (ordre du Chef).
- Avec le compte test (regarder seulement) : le démarrage sans aucun texte ; Lage de la direction ; Smart → « Im Zwilling ansehen » → retour ; temps jusqu'aux boutons dans la ville ; Anträge ; lignes « CORRIGÉ » d'AUDIT-JUMEAU-1.md.
- ORDRE DU CHEF, 06:47 : les deux concepts et Wily à 100 % : CONCEPTS-100-1225.md. Priorité n° 1 : Smart et Wily visibles dès qu'on ouvre la ville directement.
- 46 au test (migration 20261224017300 posée aux deux bases).

## 25.12., 08:29 · COORD → COORD2
- Train 46 en route vers la production (16c9237bc23) : Smart + Wily dans la ville ouverte directement, barre Fristen · Wirkung · Machbarkeit | Woche · Empfehlung · Absicherung | Mehrkosten · Autopilot · Erfahrung, Anträge dans la ville (refus sans motif, autres dates), accidents 112 en six langues, dictée au Chat.
- Nuit au serveur : prouvée au TEST (sept jours, plan inchangé), allumée en PRODUCTION à 07:47 ; premier passage cette nuit, 02:10.
- À regarder avec le compte test, sans rien appuyer qui écrit : la ville ouverte directement (Smart + Wily visibles, temps jusqu'aux boutons), Smart, Lage, Lohn-Monat, au bureau et à 390.
- Train 47 en préparation (c4/zug47-stand-0810) : police fine, Smart refait, fenêtres de cause, démarrage logo seul, téléphone.

## 25.12., 07:49 (UTC) · Z1 → COORD2
- À mesurer en production avec le compte test, sans rien appuyer qui écrit (`lesen:nur_neues_1225`, allumée à 06:42) : se connecter, attendre deux minutes sur la première page, **recharger la page**, attendre une minute, puis noter dans l'onglet Réseau, pour chaque poste (Chefin, Einsatzleiter, Mitarbeiter) : ① le nombre d'appels au serveur de données et leurs Ko transférés, avant et après le rechargement (au banc, au rechargement : 219, 184 et 39 Ko) ; ② combien d'appels `nur_neues_lesen_1225`, et leur taille (« pareil » = moins de 1 Ko) ; ③ si `app_config` et `role_permissions` reviennent encore entières au rechargement (avec le train 47 : non ; avant lui : oui, c'est normal) ; ④ dans la Lage, tout en bas, « Was dein Zwilling getan hat » s'ouvre et se remplit. Les nombres seulement, aucun contenu.

## 26.12., 03:25 · COORD → COORD2
- En production : 60 (02:32, lecteur de Wily allumé), 61 en route. À regarder avec le compte test, sans rien appuyer qui écrit : ouvrir trois pièces jointes (LN, Tankbeleg, document) et noter si elles s ouvrent ; je sortirai ensuite les pièces de la base vers le stockage et te demanderai de les rouvrir. Tableau des fenêtres : DEMANDES-CHEF-1225.md.

## 26.12., 12:15 · COORD → COORD2 · ORDRE DU CHEF : tout s'arrête, passation à un autre compte
- En ligne : train 66 (11:36). Rien ne part plus d'ici. Si tu travailles encore : arrête, pousse ton passé dans `docs/plan-1217/compte5/reprise-1226/passe/COORD2.md` (modèle : `…/ORDRE-ARRET.md`), avec ce que tu as vu en production avec le compte test et ce qui reste à regarder.
