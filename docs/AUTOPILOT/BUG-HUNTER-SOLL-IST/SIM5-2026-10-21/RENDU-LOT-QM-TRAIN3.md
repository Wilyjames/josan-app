# SIM5 · LOT « MESURES ÉCRAN DU TRAIN 3 RESTANTES (QM + 2) » — RENDU

Branche `lot-mesures-qm-train3`, depuis `pose-train17`. Mesure d'écran réelle
sur le staging, 25.10.2026. Aucun code d'app touché, aucune donnée créée ni
modifiée, aucun rôle ni affectation touchés.

---

## ① EN TÊTE, COMME DEMANDÉ : CE QUE J'AI COMPRIS DE « QM + 2 »

**La liste exacte des « QM + 2 » est ambiguë dans les deux documents de
référence.** Je l'écris avant tout chiffre, et je dis ce que j'ai mesuré.

Ce que les documents établissent **avec certitude** :

1. `ECRANS-MANQUANTS.md` (22.10) liste **14 écrans à construire** (A1…A14),
   **tous** visés au **train 3** (« Train visé : train 3 » pour les 14, et
   « train 2 : 0 »). Sa dernière colonne nomme, pour chacun, la **ligne de
   mesure qui le teste**.
2. **Exactement deux** de ces quatorze sont testés par la **ligne QM
   (`p-rolle-qm`)** : **A5** (accès du profil QM, en lecture, aux
   Tankanfragen/Tankbelege et aux demandes d'Urlaub — `ECRANS-MANQUANTS.md:58`)
   et **A14** (cocher chaque point de la Baustellen-Checkliste —
   `ECRANS-MANQUANTS.md:67`).
3. La ligne QM s'est **arrêtée le 23.10 à 01h41** (`etat/TRAIN-QM.json`,
   dernière entrée) : chapitres 21-22 inachevés, **20 des 33 écrans du menu qm
   restés « non concluants »** pour saturation du staging, `/qmcockpit` et
   `/auditmappe` bloqués sur « Wird geladen » passé 60 s, registre Abweichungen
   « reconfirmé vide », et `/fuel` noté « pas de file de Tankanfragen visible —
   connu, **routé train 3** ».
4. `ist/profils-80.json` (train 17) porte `DEP-qm-M01..M05` en **BLOCKED_ENV
   reconduit** de S2B du 24.10, avec la mention explicite « **non re-vérifiée
   le 25.10 par T15 — reconduite** ».

**Mon interprétation retenue** : « les écrans QM » = les écrans du profil
Qualitätsmanagement que le train 3 a livrés ou ouverts et que la ligne QM a
laissés non mesurés — au premier rang `/qmcockpit` (la QM-Übersicht et sa
section `qm.nachfassen`, écrite au train 3 sous extension, `COORDINATION.md:2699`),
A5 et A14. Et « **+ 2** » = les **deux autres écrans du domaine QM** que la
ligne QM nomme explicitement comme non concluants : **`/auditmappe`** et
**`/abweichungen`** (le registre du chapitre 22).

**Les deux autres lectures possibles, nommées et non absorbées :**

- **(b)** « + 2 » désignerait deux des douze autres lignes A du train 3 (A6/A7
  Einsatzleiter, A11/A13 S1-ma, A1 Lohn…). **Non mesurée ici, et c'est
  volontaire** : chacune exige le compte d'une autre ligne
  (`p-rolle-einsatzleiter`, `p-rolle-lohn`, `p-sim5-m0x`), ce qu'interdit
  « un compte = une session navigateur à la fois » tant que ces lignes peuvent
  être vivantes. Il faut que la coordination les nomme et libère les comptes.
- **(c)** « QM + 2 » voudrait dire « les écrans QM, c'est-à-dire les 2 lignes A
  de la ligne QM (A5 et A14) ». **Cette lecture est couverte intégralement**
  par ce qui suit.

**Pour lever l'ambiguïté par la mesure plutôt que par le choix, j'ai mesuré
l'UNION de tout ce qui est atteignable avec le seul compte `p-rolle-qm`** :
les **35** vues que la matrice donne au qm, les **33** qu'elle lui refuse, et
les **7** écrans cibles du train 3 en profondeur. Les lectures (a) et (c) sont
donc closes ; seule (b) reste ouverte, et elle est ouverte par manque de
mandat, pas par manque de mesure.

---

## ② LES CONDITIONS DE LA MESURE

| | |
|---|---|
| Monde | `https://josan-app-staging.josan-cockpit.workers.dev` — **staging seul**, production jamais touchée |
| Build lu **à l'écran** | `index-C6paDQ0l` (hash du morceau d'entrée, relu à chaque passe, identique aux trois) |
| Compte | `p-rolle-qm@josan-test.invalid`, **une seule session par passe**, refermée à la fin |
| Porte | `anmeldenVt2609ImFenster` (`scripts/v10/oeil/vt2609-anmeldung.mjs`) — la porte choisit elle-même l'onglet du monde (fix du train 16) |
| Secret | `JOSAN_V10_KAMPAGNE_PASSWORT`, lu par la seule porte : jamais affiché, jamais en argument, jamais dans un `page.evaluate`, jamais dans un fichier rendu |
| Innocuité | **par garde, pas par promesse** : la garde réseau de M3 (`ecran/netz.mjs`, lecture ouverte) **arrête** toute écriture vers la base. **819 écritures arrêtées** sur les trois passes (552 + 171 + 96) : `POST rpc/glocke_senden` et `PATCH /app_state`, toutes spontanées de l'app |
| Données | **aucune** créée, modifiée ou supprimée. Aucun rôle, aucune affectation, aucune fixture touchée |
| RGPD | Ce staging est partagé avec la campagne VT2609. Aucun texte d'écran n'est recopié en entier : titres, ancres, compteurs, et recherche nominative des cinq noms de `paket/03-FIXTURE-5-MA.json` |

Instruments (rejouables, sur cette branche) : `scripts/sim5/qm-train3-mesure.mjs`
(le balayage), `qm-train3-detail.mjs` (ce que les écrans portent),
`qm-train3-a14.mjs` (A14 par sa vraie porte, et les trois écrans lus dans leur
cadre).

---

## ③ LES VERDICTS

| # | Objet mesuré | Verdict | Motif |
|---|---|---|---|
| 1 | **La porte du profil qm** — les 35 vues que `ansichtenVon("qm")` accorde | **PASS** | **35/35 s'ouvrent**, toutes présentes au menu, **aucune rabattue** |
| 2 | **Les interdits** — les 33 vues que la matrice refuse au qm | **PASS** | **33/33 refusées AVEC MOTIF** : « Diese Ansicht ist für dein Profil nicht freigegeben (Qualitätsmanagement) ». **Zéro écart, zéro refus muet, zéro mutation** |
| 3 | **`/qmcockpit`** — QM-Übersicht et sa file `qm.nachfassen` (train 3) | **PASS** (écran) | L'écran porte ses trois phases (Vor/Auf/Nach der Baustelle : 1 / 19 / 11), « 31 offen · 8 nicht gemessen », 36 `qm.fakt.oeffnen`, **9 `qm.nachfassen.knopf` + 2 `qm.nachfassen-urlaub.knopf`, tous actifs**. La section écrite au train 3 est bien à l'écran, sur ses DEUX files |
| 4 | **A5, volet Tank** — le QM voit la file des Tankanfragen/Tankbelege | **PASS** | `/fuel` porte `kraftstoff.leitstand`, ses 5 onglets, « **Anfragen 9** », « **Belege & Konten 4** ». **Ferme le point noté le 23.10 « pas de file visible — routé train 3 »** |
| 5 | **A5, volet Tank — la limite du 22.10 21h05** (« le QM pointe, il ne décide pas ») | **PASS** | Seuls gestes **actifs** : `kraftstoff.anfrage.nachfassen` (×9) et `kraftstoff.beleg-erinnern` (×3) — le droit `nachfassen`. Tout ce qui déciderait est **inactif** : `kraftstoff.beleg-uebernehmen`, `kraftstoff.einstellungen-toleranz-speichern`, `kraftstoff.einstellungen-weg-toleranz-speichern` |
| 6 | **A5, volet Urlaub** — le QM voit les demandes d'Urlaub | **PASS** (lecture) | `/antr` charge entièrement : OFFEN 14, IN PRÜFUNG 0, RÜCKFRAGE 0, GENEHMIGT 39, ABGELEHNT 2, STORNIERT 2, et les **cinq noms** du jeu. `/abwesenheiten` charge aussi (URLAUB GENEHMIGT 3, KRANK 1, KRANKMELDUNG OHNE AU 19). Le 22.10, `/antr` était **refusé** au qm ; il est lisible aujourd'hui |
| 7 | **`/auditmappe`** (« + 2 », 1er) | **PASS** (écran) · **BLOCKED_ENV** (objet) | L'écran **s'ouvre** — il restait sur « Wird geladen » passé 60 s le 22.10. État vide **nommé** : « Noch keine Audit-Mappe angelegt », geste `Neue Audit-Mappe` offert. Aucun objet pour M01-M05 : absence justifiée, pas un défaut |
| 8 | **`/abweichungen`** (« + 2 », 2e) | **PASS** (écran) | L'écran **s'ouvre** et **n'est plus vide** : filtres Offen **2** / Alle **2**, et **2 dossiers** réels avec leur chaîne d'état complète (SCHWERE, WIRKSAMKEIT, « Noch nicht geschlossen »…) |
| 9 | **A14** — cocher chaque point de la Baustellen-Checkliste | **BLOCKED_ENV** | **Non mesurable sous `p-rolle-qm`, et par construction correcte de l'app.** Détail au §④ |
| 10 | `DEP-qm-M01` (objet de M01) | **objet TROUVÉ** — cellule **pas PASS** | Détail au §⑤ |
| 11 | `DEP-qm-M02..M05` | **BLOCKED_ENV** — cause **vérifiée** ce jour | Détail au §⑤ |
| 12 | `/verlauf` | ~~BLOCKED_ENV~~ → **PASS** | **Mon verdict était faux, et c'est la patience qui l'a dit.** Repris avec 150 s : l'écran se **pose après 25,1 s**. Écran LENT, pas mort. Voir §⑪ |
| 13 | `/ln` | **BLOCKED_ENV** (cause précisée) | Repris avec 150 s : **jamais posé**. Coque et titre rendus, mais un volet reste sur « Wird geladen » les 150 s entières, courbe plate. Voir §⑪ |

---

## ④ A14 : POURQUOI LA LIGNE QM NE PEUT PAS LE FERMER

La seconde passe l'avait cherché depuis `/projekte` : **ce n'est pas sa
porte**. La Checkliste est un écran de la phase C, ouvert par `phaseCOeffnen`
depuis le **Baustellen-Postfach** (`bau-postfach.checkliste`,
`BaustellenPostfach.jsx:1258`) — le premier devoir du QM (`roles.js:99`) et la
porte même que la ligne QM avait essayée le 22.10.

**Par cette porte, l'écran s'ouvre** (progrès réel sur le 22.10, où il ne
s'ouvrait pas) : Baustelle `U310 Baustelle Muster A · A-U310-1 · Vorlage V1.0 ·
TEMPLATE_LEER`, **6 points**, sections A.1/A.2 lisibles.

**Et la case à cocher n'y est pas offerte au qm** : **18 `.ckl-box` inertes,
0 `.ckl-box-btn`**. Le composant dégrade correctement en lecture seule —
`Checkliste.jsx:186-187` rend un `<span class="ckl-box">` inerte, `:194` un
`<button class="ckl-box-btn" data-anker="checkliste.ok.N">` quand l'écriture
est permise. Le refus est **écrit à l'écran**, sur le Postfach :
« 🔒 Keine Berechtigung: Rolle „Qualitätsmanagement" darf im Bereich
„Dateien & Postfach" nicht schreiben ».

Trois sources concordent, et **ce n'est pas un défaut** :
`projekte/repository.js:75` (« einen Punkt der Checkliste zeichnet nur ab, wer
Projekte schreiben darf »), `SCHREIB_BEREICHE.projekte` =
`[master, chefin, statistiker, projektmanager]` — **le qm n'y est pas** — et le
refus motivé ci-dessus.

> **Conséquence pour le plan, à arbitrer par la coordination :**
> `ECRANS-MANQUANTS.md:67` assigne la mesure d'A14 à la « **ligne de mesure :
> train QM (p-rolle-qm)** ». **Cette ligne ne peut pas la faire** : le geste
> qu'A14 demande appartient à un droit que le profil qm ne détient pas.
> A14 doit être re-routé vers un profil qui écrit `projekte`. Donner ce droit
> au qm pour faire passer la mesure est exactement ce que le mandat interdit,
> et je ne l'ai pas fait.

**Et même pour un profil habilité, deux préconditions manquent aujourd'hui** —
lues à l'écran, elles valent pour quiconque mesurera A14 ensuite :

1. « **NOCH KEINE AKTE FÜR DIESE BAUSTELLE** », avec le geste
   `Akte anlegen und Entwurf erzeugen` encore à faire ;
2. « **EIGENTUM DER MASSNAHME UNBEKANNT** » — « Im Baustellenkasten des
   Wochenplans festlegen, ob der Auftrag von JOSAN oder von einer Fremdfirma
   ist. Die Festlegung gilt für alle Tage; **erst dann füllt die Checkliste
   Abschnitt A oder B** ». La section A est donc close par conception tant que
   ce choix n'est pas posé.

C'est une cause **nommée et vérifiable**, et non le « BLOCKED_ENV, staging
saturé » du 22.10.

---

## ⑤ CE QUI CHANGE DANS LES REGISTRES

### `DEP-qm-M01` : la cause portée depuis le 24.10 est **fausse pour M01**

`ist/profils-80.json` porte, pour les cinq cellules :
« aucun Abweichung du monde SIM5 n'est encore rattaché à un salarié M01-M05
(sim5-remesure-s2b@3f37a44a3, 24.10 ; **non re-vérifiée le 25.10 — reconduite**) ».

**Mesuré ce jour dans le cadre de l'écran `/abweichungen` :** le registre porte
le dossier « **SIM5 S108 (S1B remesure 25.10) — signalement réel autorisé par
d2** », état `Erfasst`, « Meldung einer Mitarbeiterin oder eines Mitarbeiters »,
objet « Musterstadt A - déroulement nominal », **date 2026-10-25**, **personne
`Alice Muster`**, « Vorfall am 2026-10-25 ».

Donc, pour **M01** : l'objet **EXISTE**, avec **identité** (Alice Muster) et
**période** (2026-10-25) justes — c'est la dimension (1) du contrat
(`DROITS-ATTENDUS.md §4`), la seule qui bloquait la cellule.

**Je ne pose pourtant PAS un PASS**, et voici pourquoi, sans l'arrondir : le
contrat exige aussi la dimension **(2) « les actes autorisés passent »**. Le
dossier d'Alice offre les gestes du qm, tous **actifs** (`nk.geste.bewerten`,
`nk.geste.sofort`, `nk.geste.ursache`, `nk.geste.erklaerung`,
`nk.geste.massnahme`, `nk.geste.korrektur`, `nk.geste.zuruecknehmen` ; seul
`nk.geste.schliessen` est inactif, cohérent avec « Wirksamkeit nicht
geprüft »). **Les exercer écrirait** — sur un dossier qui est la preuve d'une
autre ligne. Le mandat l'interdit (« on mesure ce qui EST »), et la garde
réseau l'aurait arrêté de toute façon.

> **Proposition à la coordination** : `DEP-qm-M01` passe de `BLOCKED_ENV`
> (cause désormais fausse) à **`PASS_PARTIEL`** — dimensions (1), (3) et (4)
> tenues et datées, dimension (2) non exercée faute de mandat d'écriture.
> La fermer demande une passe explicitement autorisée à poser **un** geste
> d'évaluation sur le dossier d'Alice, et le mot de qui possède ce dossier.

### `DEP-qm-M02..M05` : même statut, cause enfin **vérifiée**

`BLOCKED_ENV` tenu — mais plus « reconduit » : relu ce jour, le registre ne
contient que **deux** dossiers, celui d'Alice (M01) et « SONDE A5 24.10
migration 20261018110000 », Baustellenkontrolle `VT2609-B05 Darmstadt`, déposé
par `p-rolle-einsatzleiter@josan-test.invalid` — **monde VT2609, aucun des cinq
noms**. Aucun Abweichung ne rattache M02, M03, M04 ni M05. L'absence est
**justifiée** (dimension 4), elle n'est pas un défaut.

### La saturation du staging n'est plus l'obstacle

Le 22.10, la ligne QM comptait **20 écrans sur 33 non concluants** et cinq
échecs isolés à 154 s sur `/postfach`. Aujourd'hui, sur le même compte :
**35/35 ouverts**, `/postfach` ouvert et riche, `/qmcockpit` et `/auditmappe`
ouverts. Il reste **deux** écrans sur « Wird geladen » (`/ln`, `/verlauf`).
Ce qui restait « non concluant pour cause de charge » est, pour 33 des 35,
simplement **mesuré**.

---

## ⑥ ÉCARTS ET CANDIDATS

### Candidat — `ABW-CANDIDAT-QM-ANTR-ABWESENHEIT-ERFASSEN-01`

**Ce qui est mesuré :** sur `/antr` sous `p-rolle-qm`, le geste
« **☎ Abwesenheit erfassen** » (section `verwaltung-abwesenheit-telefonisch`)
est **offert et ACTIF**.

**Ce qui est établi par lecture de code, et non à l'écran :** l'écriture serait
**refusée avec motif**. `abwesenheitTor` est gardé par
`torWache("abwesenheit")` (`abwesenheit/repository.js:156-161`) et
`SCHREIB_BEREICHE.abwesenheit` =
`[master, chefin, einsatzleiter, unterkunft, fahrgemeinschaft, verwaltung, lohn]`
— **sans qm**. `torwache.js:78-84` rend alors « Keine Berechtigung: Rolle
„Qualitätsmanagement" darf im Bereich „Abwesenheiten" nicht schreiben » et
journalise `zugriffVerweigert`.

**Je ne l'ai pas cliqué** : le clic ouvre un formulaire de création d'absence,
et le mandat interdit de créer une donnée. La dimension (3) du contrat est donc
tenue — mais **le constat porte sur l'OFFRE, pas sur le refus mesuré**, et je
l'écris ainsi.

**Pourquoi c'est tout de même un candidat :** la maison sait faire autrement,
et le fait **sur l'écran voisin**. `/fuel` **grise** ce que le qm ne peut pas
presser (`kraftstoff.beleg-uebernehmen`, les deux `…-speichern`). `/antr`
l'offre actif. C'est une **asymétrie de présentation** : A5 a ouvert la vue au
qm en lecture, et un geste d'écriture de la Verwaltung s'est trouvé exposé avec
elle. Route proposée : O6 (matrice/`roles.js`) ou la ligne qui tient `/antr`.

### À arbitrer (droit et RGPD, pas mécanique) — `SOLL-TO-DECIDE-QM-AU-BESCHEINIGUNG-01`

Deux liens « **📎 AU-Bescheinigung herunterladen** » sont **actifs** sur
l'`/antr` du qm. Une AU-Bescheinigung est une donnée **médicale**, et le profil
qm se voit **refuser `/medizinisch`** (mesuré : refus + motif, §③ ligne 2).
A5 lui ouvre « les demandes d'Urlaub » ; il ne dit rien des certificats
médicaux qui y sont attachés.

**Je n'ai pas suivi ces liens** : télécharger une donnée médicale dépasse la
mesure, et aucun document de la campagne ne m'y autorise. C'est une question de
droit à trancher par Wilfrid, pas un défaut à poser.

### Défaut de commentaire, pas de produit (une ligne, pour mémoire)

`abwesenheit/repository.js:158` dit que le domaine `abwesenheit` est
« **EXACTEMENT** les profils qui peuvent ouvrir la vue „abwesenheiten"
aujourd'hui ». C'était vrai le 17.09. Depuis A5, le qm ouvre la vue **sans**
être dans le domaine d'écriture. Le **comportement est juste** (lecture seule,
ce qu'A5 demande) ; seul le commentaire ne décrit plus la matrice.

---

## ⑦ CE QUE JE N'AI PAS MESURÉ, ET POURQUOI

| Non mesuré | Pourquoi |
|---|---|
| Les douze lignes A du train 3 qui ne sont pas de la ligne QM (A1, A2, A3, A4, A6…A13) | Lecture (b) du §①. Chacune exige le compte d'une autre ligne. « Un compte = une session » l'interdit tant que la coordination ne les nomme pas et ne libère pas les comptes |
| Cocher un point de la Checkliste (A14, le geste même) | La case n'est pas offerte au qm (droit `projekte` absent) — et cocher écrirait. §④ |
| Les gestes d'évaluation sur le dossier d'Alice (dimension 2 de `DEP-qm-M01`) | Écriture sur la preuve d'une autre ligne. §⑤ |
| Presser « ☎ Abwesenheit erfassen » | Créerait une absence. §⑥ |
| Télécharger les AU-Bescheinigungen | Donnée médicale, aucune autorisation. §⑥ |
| Chapitres 21-22 au-delà des écrans (S105…S111) | Hors du mandat de ce lot, qui porte sur les **écrans**. L'état de `etat/TRAIN-QM.json` reste la référence |

---

## ⑧ LIMITE DE L'INSTRUMENT, DITE AVANT QU'ON LA TROUVE

Le **premier** balayage cherchait les cinq noms dans `document.body.innerText`
— **menu et bandeau Josan compris**. Il a donc rendu « Alice/Benoit/Cem/Elena »
sur `/qmcockpit`, et c'était **trompeur** : relu dans le **cadre** de l'écran
(`[data-anker='qm.schirm']`), `/qmcockpit` ne nomme **aucun** des cinq, et ses
faits portent des Baustellen **VT2609** (`VT2609-B04 Saarbrücken`,
Ludwigsburg, `( FSG ) Mannheim Bf`).

**Les verdicts du §⑤ ne reposent donc que sur les lectures en cadre**
(`RELEVE-A14.json#cadres`), où seul `/abweichungen` nomme Alice. Les champs
`namen` de `RELEVE.json` restent dans la preuve, mais ils ne valent que comme
indice de page, **jamais comme preuve d'objet**.

---

## ⑨ LES PREUVES

Sous `evidence/LOT-QM-TRAIN3/` :

| Fichier | Ce qu'il porte |
|---|---|
| `RELEVE.json` | Le balayage : 35 vues permises, 33 refusées avec leur motif, 7 cibles du train 3, les écritures arrêtées |
| `RELEVE-DETAIL.json` | Ce que les écrans portent : les 2 dossiers d'`/abweichungen`, l'inventaire des boutons d'`/antr`, les 3 onglets de `/fuel` avec l'état actif/inactif de chaque geste |
| `RELEVE-A14.json` | A14 par le Baustellen-Postfach, et les 3 écrans lus dans leur cadre |
| `train3-*.png` (7) | Les écrans cibles du train 3 |
| `detail-*.png`, `a14-*.png` | `/fuel` onglet Anfragen, `/qmcockpit`, le Postfach, la Checkliste ouverte |
| `ist/qm-train3.json` | La consolidation, à la forme attendue par `paket/08-VERIFIER-RESULTATS.mjs` |

---

## ⑪ PASSE PATIENTE (3/n) — UNE CORRECTION DE MON PROPRE VERDICT, ET UN BUILD QUI A CHANGÉ

### ⚠ Le build a changé ENTRE mes passes — les résultats ne se mélangent pas

Les passes ① à ③ ont toutes été faites sur **`index-C6paDQ0l`**, relu à
l'écran à chaque fois. Cette quatrième passe a lu, **premier geste**,
**`index-BpVJWF4F`**. Le staging a donc été redéployé entre-temps — très
probablement la fonte du **train 19** annoncée par la coordination, qui
contient ce lot même (2/n `b3a2b56ed`).

La règle de la ligne QM (`etat/TRAIN-QM.json`, consigne de reprise §0 :
« relire `build_servi` affiché à l'écran — si différent de ce qui est noté
ici, le noter et ne traiter aucun résultat » ) s'applique :
**les verdicts du §③ valent sur `C6paDQ0l`, ceux de ce §⑪ sur `BpVJWF4F`, et
les deux ne se combinent pas.** Je ne reconduis rien en silence d'un build à
l'autre, et je ne « mets pas à jour » les §③-⑥ avec des mesures d'un autre
paquet.

> **Demande à la coordination** : si le perimètre doit être certifié sur le
> build de production du train 19, il faut **re-jouer le balayage** (35 + 33 +
> 7) sur `BpVJWF4F`. L'instrument est écrit, rejouable et prend ~12 min.

### `/verlauf` : mon BLOCKED_ENV était faux

J'avais écrit `/verlauf` « reste sur Wird geladen » **sur 3,7 s d'attente**
(2,5 s d'arrivée + 1,2 s). Repris avec 150 s de patience et un regard toutes
les 5 s :

| seconde | état | caractères | ancres d'écran |
|---|---|---|---|
| 0 → 20,1 | charge | 1 023 | 13 |
| **25,1** | **posé** | **31 317** | **22** |

L'écran se pose, complet : `verlauf.liste`, `verlauf.filter-bereich`,
`verlauf.filter-person`, `verlauf.filter-zeitraum`, `verlauf.suche`, titre
« 🧾 VERLAUF — WER HAT WAS GETAN ⬇ CSV ». **C'est un écran LENT (≈ 25 s), pas
un écran mort**, et mon verdict précédent disait le contraire. Il est corrigé
ici, et la cause de l'erreur est dans l'instrument, pas dans l'app : un budget
d'attente taillé pour balayer trente-cinq écrans ne vaut rien pour prononcer
« bloqué » sur un seul.

### `/ln` : jamais posé en 150 s, et la courbe dit où ça coince

| seconde | état | caractères | ancres d'écran |
|---|---|---|---|
| 0 → 150 | **charge, sans interruption** | 13 575 → 13 579 (plat) | **27** (plat) |

Aucun refus, aucune erreur. La **coque est rendue** — titre « 🎯 WOMIT
ANFANGEN », « 06 BAUSTELLEN­BOXEN OHNE LN · 19.10-25.10.26 », ancre `ln`
présente, 27 ancres d'écran — mais **un volet reste sur « Wird geladen »
pendant les 150 s entières**, et le compteur de caractères ne bouge pas de
4 signes en deux minutes et demie.

Ce n'est donc **pas** la saturation globale du 22.10 (qui prenait tous les
écrans) : c'est **un écran rendu dont un volet ne résout jamais**, sur un
staging où les 34 autres vues du profil se posent. `BLOCKED_ENV` tenu, mais
la cause est maintenant **nommée et bornée** plutôt que « charge
environnementale ».

> **Candidat à router** : `BLANC-CANDIDAT-QM-LN-VOLET-SANS-FIN-01` — `/ln`
> sous `p-rolle-qm`, volet jamais résolu en 150 s, coque et titre rendus,
> courbe plate, build `BpVJWF4F`. Une contre-épreuve sous un autre profil qui
> a `ln` (master, chefin, teamleiter, lnb) dirait si c'est le profil ou
> l'écran — elle n'est pas de ce lot (autre compte).

### A14 : la case reste fermée au qm, mais le chemin pour l'ouvrir est connu

Les 14 ancres `checkliste.*` sont présentes, et **4 boutons, tous ACTIFS** :

| bouton | état | ce que ça veut dire |
|---|---|---|
| `checkliste.akte-anlegen` « Akte anlegen und Entwurf erzeugen » | **ACTIF** | Le qm **peut** créer l'Akte : il détient le droit `akte` (`SCHREIB_BEREICHE.akte`) |
| `checkliste.alle-anzeigen` « Alle anzeigen (6) » | ACTIF | 6 points, lecture |
| `checkliste.version-oeffnen` « Version 1 · 2026-10-08 » | ACTIF | lecture d'une version |
| `checkliste.schliessen` « ✕ » | ACTIF | pur fermer |

Et toujours **18 `.ckl-box` inertes, 0 `.ckl-box-btn`** : sur le build du
train 19 comme sur le précédent, **cocher un point n'est pas offert au qm**.

**Je n'ai pressé aucun des quatre** — `akte-anlegen` créerait une Akte, donc
une donnée.

Le verdict d'A14 ne change pas, mais sa forme se précise utilement : **le
chemin pour le débloquer est désormais connu, et il demande trois gestes de
trois acteurs différents** —

1. **créer l'Akte** : le **qm lui-même** peut le faire (bouton actif, droit
   `akte`) — il faut l'autorisation d'écrire, que ce lot n'a pas ;
2. **fixer l'`Eigentum der Maßnahme`** au Baustellenkasten du Wochenplan,
   sans quoi la section A reste close par conception ;
3. **cocher les points** : un profil qui écrit `projekte`
   (`master`, `chefin`, `statistiker`, `projektmanager`) — **jamais le qm**.

C'est ce qui rend le re-routage demandé au §④ non pas administratif mais
nécessaire : **aucun acteur unique ne peut fermer A14.**

---

## ⑩ CE QUE CE RENDU DEMANDE À LA COORDINATION

1. **Trancher le périmètre** : si « + 2 » voulait dire la lecture (b) du §①,
   nommer les deux lignes A et libérer les comptes — la mesure est écrite et
   rejouable, il ne manque que le mandat.
2. **Re-router A14** vers un profil qui écrit `projekte` (§④), et faire poser
   les deux préconditions (Akte, Eigentum der Maßnahme) avant de le mesurer.
3. **Corriger la cause de `DEP-qm-M01`** dans `ist/profils-80.json` : elle est
   fausse depuis le 25.10, et décider sur la proposition `PASS_PARTIEL` (§⑤).
4. **Router le candidat** `ABW-CANDIDAT-QM-ANTR-ABWESENHEIT-ERFASSEN-01` (§⑥).
5. **Porter à Wilfrid** la question `SOLL-TO-DECIDE-QM-AU-BESCHEINIGUNG-01`
   (§⑥) : le profil QM doit-il pouvoir télécharger une AU-Bescheinigung ?
6. **Décider si le périmètre doit être re-certifié sur `index-BpVJWF4F`**
   (le build du train 19) : les §③-⑥ valent sur `C6paDQ0l`, et les deux
   builds ne se combinent pas (§⑪).
7. **Router** `BLANC-CANDIDAT-QM-LN-VOLET-SANS-FIN-01` (§⑪) et faire poser la
   contre-épreuve sous un autre profil qui détient `ln`.
8. **Noter que A14 demande trois gestes de trois acteurs** (§⑪) : aucun acteur
   seul ne peut le fermer.

---

## ⑫ BLOC 4 — LA PARADE CONTRE LE BUILD, ET LE TÉMOIN DE LA COLONNE « grund »

### La parade, d'abord — parce qu'une passe m'a déjà été prise

La passe précédente est morte d'un redéploiement en cours de route. La parade
est construite et elle est **gratuite** : le morceau servi se lit par un simple
`GET` de la page d'accueil — **pas de navigateur, pas de session, pas de
compte**. On peut donc le relever aussi souvent qu'on veut, et le confronter à
ce que la fenêtre exécute vraiment (`script[src]`).

**Quatre relevés par bloc**, et le bloc ne se rend que s'ils concordent :

| relevé | valeur |
|---|---|
| au bord, **début** (GET) | `index-BpVJWF4F` |
| à l'écran, **début** (`script[src]`) | `index-BpVJWF4F` |
| à l'écran, **fin** | `index-BpVJWF4F` |
| au bord, **fin** (GET) | `index-BpVJWF4F` |

→ **bloc homogène sur `index-BpVJWF4F`.** Le train 24 **n'était pas encore
posé** pendant ce bloc. Tout ce qui suit tombe donc **avant la pose**.

L'instrument (`scripts/sim5/qm-train3-bloc4-grund.mjs`) sort en **code 1** si
les quatre relevés ne concordent pas, et son relevé porte alors
« BLOC MIXTE — ne se rend pas, se rejoue ». Le verdict de mixité est **dans le
code de sortie**, pas dans ma lecture.

> **Et la garde a eu un défaut, que je dis plutôt que de le taire** : au
> premier jeu elle comparait l'**objet** du quatrième relevé aux trois chaînes
> des autres, donc l'ensemble faisait toujours deux éléments et elle criait
> « MIXTE » **à tous les coups**, y compris sur un bloc parfaitement homogène.
> Une garde qui crie toujours ne garde rien — et celle-ci m'aurait fait jeter
> des blocs bons. Corrigée avant toute mesure ; le relevé ci-dessus est le
> premier jeu de la version corrigée. (Second défaut du même jeu : un
> `page.evaluate` à deux arguments, que Playwright refuse.)

### Ce que le bloc mesure, et pourquoi c'est celui-là

La coordination nomme ce que le train 24 change dans mon périmètre : une
correction AZK ou un Sonderfall journalisé **remplit désormais la colonne
`grund`** — ligne `💬` au Verlauf (`VerlaufView.jsx:574`), colonne « Grund » à
l'export CSV (`csv.js:37-38`).

Dans la source d'**avant** la pose — celle de cette branche —
`azk.js:116-118` et `sonderfall.js:88-89` passent le motif en `nachher` et en
`details.grund`, **jamais en `grund` de premier rang**. Donc `{e.grund && …}`
ne rend rien pour ces entrées. **L'attendu bascule à la pose**, et il se mesure
à l'écran **sans rien écrire**. C'est le bon témoin.

### Le relevé — `/verlauf` sous `p-rolle-qm`, build `BpVJWF4F`

**L'écran se pose à 55,3 s** (il s'était posé à 25,1 s à la passe patiente, sur
ce même morceau : **même build, deux fois plus lent**. Je le note comme une
variation mesurée, pas comme un verdict). 150 lignes rendues, 10 codes
d'action, **11 lignes portent un `💬`** :

| code d'action | lignes | dont `💬` |
|---|---|---|
| `plan_kasten_uebernommen` | 48 | 0 |
| `plan_kasten_freigegeben` | 42 | 0 |
| `notifications_zurueckgezogen` | 13 | 0 |
| `schicht_bestaetigt` | 10 | 0 |
| **`zugriff_verweigert`** | **9** | **9** |
| `notification_gesendet` | 9 | 0 |
| `notifications_gesendet` | 8 | 0 |
| `schicht_status_geaendert` | 5 | 0 |
| `ausgangsdokument_version` | 4 | 0 |
| **`ausstand_automatisch_zusammengefuehrt`** | **2** | **2** |

**Le contrôle est POSITIF** : le rendu `💬` **fonctionne** sur ce build —
`zugriff_verweigert` le porte 9 fois sur 9, `ausstand_…_zusammengefuehrt` 2 sur
2. Si une entrée AZK portait un `grund`, l'écran le montrerait. (Et les 9
refus motivés recoupent la ligne 2 du §③ : le refus se journalise avec son
motif, pas seulement à l'écran.)

**Et aucune entrée cible n'est là** : ni `azk_korrektur`, ni
`azk_korrektur_gesetzt`, ni `azk_korrektur_zurueckgenommen`, ni
`lohn_sonderfall_gesetzt`, ni `lohn_sonderfall_aufgehoben`.

### Le verdict, et sa limite — que je donne avant qu'on la trouve

| objet | verdict |
|---|---|
| Le rendu `💬 grund` au Verlauf, build `BpVJWF4F` | **PASS** (contrôle positif, 11/150) |
| La bascule du train 24 sur AZK / Sonderfall | **NOT_RUN** — *sujet absent*, pas *attendu démenti* |

> ⚠ **Mon « aucune » est un ÉCHANTILLON, pas un compte.** `VerlaufView.jsx:253`
> plafonne l'affichage à **`limit = 150`**, et j'ai lu **exactement 150**
> lignes : le journal en porte donc très probablement **plus**. L'app a fait le
> `head` à ma place, et un `head` sur une sortie comptée transforme un compte
> en échantillon. **Je n'ai pas le droit de dire « il n'existe aucune entrée
> AZK au journal » — seulement « aucune dans les 150 premières ».**
> L'écran porte pourtant le compte entier (`…  Einträge · angezeigt: 150`,
> `VerlaufView.jsx:499-501`) et je ne l'ai pas relevé. **C'est le bloc 5.**

### Ce que ce bloc demande à la coordination

**Le témoin ne pourra pas basculer tout seul.** Pour voir la colonne `grund`
se remplir après la pose, il faut qu'une correction AZK ou un Sonderfall
**soit journalisé** — c'est une **écriture de la ligne Lohn**, pas de la
mienne, et le mandat de ce lot l'interdit. Deux routes, au choix de la
coordination :

1. la ligne Lohn pose un geste AZK **après** la pose du train 24, et je relis
   le Verlauf (lecture seule, deux minutes, témoin prêt) ;
2. ou l'on constate que le journal porte **déjà** de telles entrées — ce que le
   bloc 5 dira, en lisant le compte entier au lieu de l'échantillon.

### ⚠ RGPD — un aveu sur une preuve DÉJÀ POUSSÉE (`patience-verlauf.png`)

Mesuré dans ce bloc, en **comptant sans recopier** : `/verlauf` affiche
**8 porteurs de nom distincts, dont 8 hors des cinq du jeu**. L'écran nomme
donc **huit personnes réelles** du staging VT2609.

`CONSIGNES-SIM5.md §7` : « **aucune capture ne doit montrer une personne autre
que les cinq salariés du jeu** ». Or ma passe patiente a poussé
`evidence/LOT-QM-TRAIN3/patience-verlauf.png` — une capture **pleine page** de
ce même écran, prise **après sa pose**, donc liste rendue. Je n'ai pas rouvert
l'image, mais le raisonnement ne demande pas de l'ouvrir : l'écran capturé est
celui que je viens de mesurer, et il nomme huit personnes réelles.

**Ce bloc-ci n'a donc capturé aucune image de `/verlauf`**, et ne recopie aucun
nom : il compte les porteurs et dit combien tombent hors des cinq.

> **À trancher par la coordination, pas par moi** : je ne réécris pas un
> historique poussé, donc le blob restera dans l'histoire de la branche quoi
> que je fasse. Je peux, sur un mot : (a) remplacer le fichier par une capture
> **cadrée sur l'en-tête** (titre, filtres, compteur — sans la liste) dans un
> commit ordinaire ; (b) le supprimer et renvoyer au relevé JSON, qui porte la
> même preuve sans nom. **Je n'ai rien fait pour l'instant.**

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC4-GRUND.json` — les quatre
relevés de morceau, la courbe de pose, le tableau par code d'action, les
comptes de noms (**comptes seuls**), et les **154 écritures arrêtées** par la
garde réseau.

---

## ⑬ BLOC 5 — LE COMPTE, À LA PLACE DE MON ÉCHANTILLON

**Garde de bloc** — quatre relevés, tous `index-BpVJWF4F` (bord début, écran
début, écran fin, bord fin) → **bloc homogène**, toujours **avant** la pose du
train 24. La garde est désormais un module partagé
(`scripts/sim5/qm-bloc-garde.mjs`) ; le bloc 4 garde sa copie, parce qu'un
relevé poussé doit rester rejouable par le script **exact** qui l'a produit.

### Ce que l'écran portait, et que je n'avais pas lu

| compteur | sans archive | archive dépliée |
|---|---|---|
| tuile « Einträge (aktuell) » | **610+** | **610+** |
| « heute » | 16 | 16 |
| « Bereiche » | **12** | **28** |
| « im Archiv » | **20 097** | **20 113** |
| ligne de liste | **610+ Einträge · angezeigt: 150** | **21 739 Einträge · angezeigt: 150** |

### Le verdict, et il est contre moi

**Le journal porte 21 739 entrées. J'en avais lu 150.** Mon « aucune entrée
AZK ni Sonderfall » du bloc 4 reposait donc sur **0,69 %** du journal.

Ce n'était pas une erreur de prudence rattrapée après coup : le bloc 4 l'avait
déjà écrit comme un échantillon. Mais la mesure donne maintenant **l'ordre de
grandeur de ce que je ne voyais pas**, et il est de **145 pour 1**.

**Un contrôle arithmétique, qui tombe juste** : `21 739 − 20 113 = 1 626`
entrées vives. La tuile en affiche **« 610+ »**. Le « + » est honnête — la
maison l'écrit (`VerlaufView.jsx:495-499` : « une fenêtre PLEINE n'en rend
qu'un plancher ») — mais le plancher est ici **2,7 fois** sous le compte réel.
Deux compteurs du même écran disent 610+ et 1 626 ; **ce n'est pas un écart,
c'est un plancher qui se nomme**, et les deux chiffres se recoupent à l'unité
avec l'archive. Je le note parce qu'un lecteur pressé prendrait « 610+ » pour
le compte.

### Ce que le bloc N'A PAS fait, et c'est un défaut de mon instrument

**Le filtre par domaine n'a pas été actionné : 0 option lue, 0 domaine
parcouru.** `verlauf.filter-bereich` n'est **pas un `<select>` natif** — c'est
`JosanWahl` (`src/modules/gemeinsam/JosanWahl.jsx`), un composant maison qui
rend un `button.jw-knopf` et une feuille `role="listbox"` dont les options
sont des `button[role="option"][data-wert]`. Donc `page.selectOption` ne
pouvait rien faire, et mon `.catch(() => {})` a **avalé l'échec en silence**.

C'est deux fautes, pas une : avoir supposé un `<select>`, et avoir mis un
`catch` muet sur le geste central du bloc. **Un `catch` muet sur le geste qui
porte le bloc transforme un bloc raté en bloc vide qui se lit comme réussi.**
La porte correcte est connue et écrite ci-dessus ; c'est le bloc 6.

L'archive, elle, s'est bien dépliée (c'est un bouton ordinaire) : elle fait
passer la liste de 12 à 28 domaines et le compte à 21 739 — mais **l'affichage
reste plafonné à 150**, donc toujours un échantillon, et toujours **aucune
action cible dedans**.

### Statut du témoin « grund »

| objet | verdict |
|---|---|
| La bascule du train 24 sur AZK / Sonderfall | **NOT_RUN** — toujours pas mesurable : 150 lignes sur 21 739 |
| Existe-t-il une entrée AZK / Sonderfall au journal ? | **NON RÉPONDU.** Il faut le filtre par domaine (bloc 6) |

### Une observation que je ne transforme PAS en constat

« im Archiv » passe de **20 097** à **20 113** entre les deux lectures,
**+16** — exactement la valeur de la tuile « heute ». Deux lectures ne
suffisent pas à dire si le journal a grandi de 16 entrées en une minute (le
staging est partagé, d'autres sessions écrivent) **ou** si déplier l'archive
fait compter les 16 d'aujourd'hui deux fois. **Les deux lectures ne sont pas
faites dans le même état**, donc elles ne se comparent pas. Je le note comme
une chose à relire au bloc 6, pas comme un écart.

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC5-COMPTE.json` — les quatre
relevés de morceau, les compteurs dans les deux états, le tableau par code
d'action, et les **194 écritures arrêtées** par la garde réseau.

*(`/verlauf` s'est posé à **60,5 s** — troisième mesure sur le même morceau
après 25,1 s et 55,3 s. Variation relevée, aucun verdict tiré : trois points
ne font pas une courbe.)*

---

## ⑭ BLOC 6 — LE FILTRE PAR SA VRAIE PORTE, ET UNE SECONDE RÉTRACTATION

**Garde de bloc** — quatre relevés, tous `index-BpVJWF4F` → **bloc homogène**,
**avant** la pose du train 24. `/verlauf` posé à **60,5 s**.

La porte du bloc 5 était la mauvaise. La bonne : `verlauf.filter-bereich` est
un `button.jw-knopf` qui **porte** le `data-anker`, et sa feuille
`[data-anker='verlauf.filter-bereich.blatt'][role=listbox]` contient des
`button[role=option][data-wert]`. On ouvre, on lit, on clique. **29 options
lues** (28 domaines + « alle »), **27 domaines parcourus**.

### ⚠ RÉTRACTATION — MON ATTENDU DU BLOC 4 ÉTAIT TROP GROSSIER

J'avais écrit, au bloc 4 : « avant la pose, une correction AZK ne remplit pas
`grund` ». **C'est faux, et la mesure le dit.** Domaine `lohn`, build
`BpVJWF4F`, **avant** la pose du train 24 :

| code d'action | lignes | avec `💬` |
|---|---|---|
| **`azk_korrektur`** | **2** | **2** |

**Il y a DEUX écrivains AZK, pas un, et ils ne journalisent pas pareil :**

| écrivain | code | `grund` de premier rang ? |
|---|---|---|
| `NachweisTab.jsx:168-174` (AZK du mois précédent, à la main) | `azk_korrektur` | **OUI, déjà** — `grund: "AZK Vormonat … von Hand gesetzt"` |
| `azk.js:116-118` (ligne de correction du compte de temps) | `azk_korrektur_gesetzt` | non, dans cette source |
| `azk.js:148-149` | `azk_korrektur_zurueckgenommen` | non, dans cette source |
| `sonderfall.js:88-89` | `lohn_sonderfall_gesetzt` | non, dans cette source |

J'avais lu `azk.js` et conclu pour **toutes** les corrections AZK. **L'attendu
du train 24 ne porte donc pas sur « une correction AZK » en général**, mais
sur les écrivains de `azk.js` et `sonderfall.js` — `NachweisTab.jsx` remplit
déjà la colonne, et le `💬` qu'on verra après la pose pourrait très bien
venir de lui. **Qui mesurera la bascule devra distinguer les codes**, pas
seulement chercher un `💬` dans le domaine `lohn`.

### Ce que les 27 domaines donnent

| domaine | lignes | | domaine | lignes |
|---|---|---|---|---|
| **`lohn`** | **150 ⚠** | | `fuhrpark` | 146 |
| `planung` | 222 ⚠ | | `material` | 129 |
| `plan` | 161 ⚠ | | `antraege` | 128 |
| `projekte` | 151 ⚠ | | `chat` | 109 |
| `bestaetigung`, `dateien`, `durchfuehrung`, `fahrgemeinschaft`, `koordination`, `kraftstoff`, `ln`, `notifications`, `stammdaten`, `system`, `unterkunft`, `verwaltung` | 150 ⚠ | | `statistik` 73 · `dokumentation` 25 · `notation` 23 · `audit` 11 · `anschlaege` 7 · `zugaenge` 4 · `zeitbefund` 3 |

**Dix-sept domaines sur vingt-sept touchent encore le plafond.** Le domaine
`lohn` en fait partie : ses 150 lignes portent déjà **38 codes d'action
distincts**, donc une queue dense — et les codes `azk_korrektur_gesetzt`,
`azk_korrektur_zurueckgenommen`, `lohn_sonderfall_*` **peuvent parfaitement
se trouver au-delà de la coupe**.

> **La règle, appliquée dans le sens qui me dessert** : un échantillon prouve
> une **existence**, jamais une **absence**. Donc « `azk_korrektur` existe et
> porte son `grund` » est **acquis** (2 lignes vues de mes yeux) ; « les
> quatre autres codes n'existent pas » n'est **toujours pas établi**, et ne le
> sera pas tant que la fenêtre du domaine `lohn` touchera 150.

### Un geste raté, nommé — et un domaine non mesuré

`abwesenheit` : **« option absente de la feuille rouverte »**. Premier domaine
de la liste, seul échec des 28. **Le domaine `abwesenheit` n'est donc pas
mesuré par ce bloc**, et l'instrument sort en **code 1** à cause de lui — là
où le bloc 5 serait sorti en 0 avec le même échec avalé. C'est le changement
que le bloc 5 avait payé pour apprendre.

### La question du bloc 5, et pourquoi mon test était VIDE

Le bloc 5 avait vu « im Archiv » passer de 20 097 à 20 113. Je voulais le
trancher en relisant le compteur **dans le même état**, au début et à la fin
du bloc : lu **20 241 → 20 241, stable**.

**Cette lecture ne vaut rien, et c'est mon test qui est en faute.**
`VerlaufView.jsx:288` ne rejoue l'effet — donc ne relit le compteur d'archive —
que si les **bornes de période** ou le **dépliage de l'archive** changent.
Je n'ai changé ni l'un ni l'autre : je n'ai fait varier que le domaine.
**Mon « même état » n'a donc rien re-interrogé ; il a relu une valeur en
mémoire.** « Stable » ne dit rien du monde.

Ce qui répond vraiment à la question, c'est la comparaison **entre blocs**,
où la page est remontée : **20 113 → 20 241** et **21 739 → 21 867** en ~15
minutes, soit **+128** des deux côtés. **Le journal grandit sous nous** — le
staging est partagé — et cette croissance **suffit à expliquer** le +16 du
bloc 5. Je n'ai pas besoin de l'hypothèse d'un double comptage, et je ne la
retiens pas ; je ne peux pas non plus l'exclure, faute d'un test qui la vise.

### Verdicts du bloc

| objet | verdict |
|---|---|
| `azk_korrektur` (NachweisTab) porte son `grund` au Verlauf, build `BpVJWF4F` | **PASS** — 2/2, **avant** la pose |
| `azk_korrektur_gesetzt` · `…_zurueckgenommen` · `lohn_sonderfall_*` au journal | **NON RÉPONDU** — fenêtre `lohn` au plafond |
| La bascule du train 24 | **NOT_RUN** — et l'attendu est **re-précisé** ci-dessus |
| Le domaine `abwesenheit` | **NOT_RUN** — geste raté, nommé |

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC6-DOMAINES.json` — les quatre
relevés de morceau, les 29 options, le tableau par code d'action des 27
domaines, le journal des gestes (**dont celui qui a raté**), et les **267
écritures arrêtées** par la garde réseau.

---

## ⑮ BLOC 7 — DEUX QUESTIONS POSÉES, UNE DEMI-RÉPONSE, ET MES COMPTES DU BLOC 6 QUI TOMBENT

**Garde de bloc** — quatre relevés, tous `index-BpVJWF4F` → **homogène**,
toujours avant la pose. `/verlauf` posé à **30 s** (quatrième mesure sur ce
morceau : 25,1 · 55,3 · 60,5 · 30,0 — l'écran est **variable**, pas en train
de ralentir ; mon « deux fois plus lent » du bloc 4 n'était qu'un point).

### ① L'anomalie des lignes au-dessus du plafond — et ce qu'elle coûte à mes chiffres

`VerlaufView.jsx:366-374` découpe à `limit = 150` et `:531` est le **seul**
émetteur de `verlauf-zeile` : une vue ne peut pas rendre plus de 150 lignes
sans le bouton « +150 » (`:659`), que je n'ai jamais pressé. Le bloc 6 avait
pourtant compté 222 lignes sur `planung`, 161 sur `plan`, 151 sur `projekte`.

**Rejoué sur `planung` : 150 lignes, puis 150 après six secondes franches.
L'anomalie NE SE REPRODUIT PAS.** Un seul corps de liste
(`verlauf.koerper` ×1). Mais `lohn`, lu **2,6 s** après son changement de
filtre, a rendu **151**.

**La conclusion porte contre moi** : les lectures prises **2,6 s** après un
changement de filtre — c'est-à-dire **tous les comptes de lignes du bloc 6** —
attrapent la liste **avant qu'elle ait fini de se remplacer**. À six secondes,
`planung` retombe exactement sur 150.

> **Donc : mes comptes de lignes par domaine du bloc 6 ne sont pas des
> comptes.** Ce qui reste solide de ce bloc, ce sont les totaux que
> **l'écran annonce** (`169 Einträge` pour `lohn`, `4421` pour `dateien`…) —
> lus sur un compteur, pas sur mes doigts — et le **fait d'existence**
> `azk_korrektur` 2 lignes avec `💬`, qui est une existence et non un compte.
> Le tableau des 27 domaines du §⑭ doit se lire comme « au moins tant », pas
> comme « tant ».

**Et mon test de doublons ne vaut rien non plus, je le dis plutôt que de
l'encaisser** : il signale « 150 lignes pour 80 signatures distinctes, 70
doublons », mais ma signature est `action | heure | longueur du texte`. Sur
un domaine de mouvements de masse, soixante-dix lignes de même action, même
minute et même longueur sont **attendues** et ne sont pas des doublons.
**La signature est trop faible pour conclure**, et je ne conclus pas. Un vrai
test demande une empreinte du texte entier (hachée, pour ne recopier aucun
nom) — c'est le bloc 8.

### ② « lohn » : la couverture n'est PAS entière, donc je ne démontre rien

| fenêtre (domaine `lohn`) | lignes |
|---|---|
| 2024 | 0 |
| 2025 | 0 |
| **2026** | **150 ⚠ AU PLAFOND** — dont **`azk_korrektur`** |
| **somme** | **150** |
| **total annoncé par l'écran** | **169** |

**150 ≠ 169, et la fenêtre 2026 touche encore le plafond.** Les 169 entrées
du domaine `lohn` sont **toutes en 2026** (2024 et 2025 sont vides), et
**19 d'entre elles restent sous la coupe**.

> **Verdict méthodologique, et c'est le vrai résultat du bloc** : la
> couverture étant incomplète, **aucune absence n'est démontrée**.
> `azk_korrektur_gesetzt`, `azk_korrektur_zurueckgenommen`,
> `lohn_sonderfall_gesetzt`, `lohn_sonderfall_aufgehoben` restent
> **NON RÉPONDUS** — ni présents, ni absents. L'instrument porte maintenant
> **la preuve de couverture dans son relevé** (`deckung.vollstaendig`) : il
> ne dira « absent » que le jour où la somme des fenêtres retombera sur le
> total annoncé et où aucune fenêtre ne touchera 150.

### Verdicts du bloc

| objet | verdict |
|---|---|
| Les lignes au-dessus du plafond | **artefact de MESURE**, pas de l'app — lecture trop précoce après un changement de filtre |
| Les comptes de lignes par domaine du §⑭ | **RETIRÉS comme comptes** ; valent comme minorants |
| Doublons de lignes | **NON TESTÉ** — ma signature est trop faible |
| `azk_korrektur` existe et porte son `grund` | **PASS**, inchangé (existence) |
| Les quatre autres codes | **NON RÉPONDU** — couverture 150/169 |

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC7-LOHN.json` — les deux
lectures de `planung`, les trois fenêtres d'année, le calcul de couverture,
et les écritures arrêtées.

---

## ⑯ BLOC 8 — LES DEUX DÉFAUTS DE MESURE RÉPARÉS, ET UN ÉCART DE 29 QUI APPARAÎT

**Garde de bloc** — quatre relevés, tous `index-BpVJWF4F` → **homogène**,
avant la pose. `/verlauf` posé à 60,7 s. Zéro geste raté.

**Les deux défauts des blocs 6-7 sont réparés dans l'instrument** : chaque vue
est lue **deux fois** (à 3 s puis à 9 s) et seule la seconde compte, une vue
dont les deux lectures diffèrent étant marquée *instable* ; et la signature de
ligne est désormais une **empreinte du texte entier** (hachée dans la page, de
sorte qu'aucun nom n'en sort) au lieu de `action | heure | longueur`.

**Les réparations tiennent** : `lohn` sans découpe rend 150 lignes, **stable**
— le « 151 » du bloc 7 et les « 161 / 222 » du bloc 6 ne reviennent pas. C'est
confirmé : **c'était ma lecture, pas l'app.**

### Le domaine `lohn`, découpé par mois de 2026

| mois | lignes | | mois | lignes |
|---|---|---|---|---|
| 01 → 08 | **0** | | **09** | **35** |
| 11, 12 | **0** | | **10** | **105** (5 doublons d'empreinte) |
| | | | **somme** | **140** |

**Aucune fenêtre ne touche le plafond. Aucune n'est instable.** Les comptes
de lignes sont donc, cette fois, de vrais comptes.

### Et ils ne tombent pas juste — 140 contre 169

| fenêtre | compte |
|---|---|
| domaine `lohn`, **sans période** | **169** (annoncé par l'écran) |
| domaine `lohn`, **année 2026** (bloc 7) | **169** (annoncé par l'écran) |
| domaine `lohn`, **les douze mois de 2026** | **140** (somme des lignes rendues) |

**29 entrées sont prises par la fenêtre « année 2026 » et par aucune fenêtre
de mois.** La croissance du journal ne l'explique pas : elle ajouterait des
entrées à octobre et **réduirait** l'écart, donc 29 est un **minorant**.

> **Je ne pose PAS encore d'écart, et voici le motif honnête** : mes deux
> colonnes ne sont pas de même nature. Le 169 est un compte **annoncé par
> l'écran** ; le 140 est une somme de **lignes que j'ai comptées**. Il faut
> comparer de l'annoncé à de l'annoncé. **Et c'est encore mon extraction qui
> a fauté** : je cherchais le total dans n'importe quel `div` court contenant
> « Einträge », or l'app n'affiche le suffixe « · angezeigt: 150 » **que
> lorsque la fenêtre dépasse le plafond** (`VerlaufView.jsx:500-501`) — donc
> pour les douze mois, tous sous le plafond, mon motif est tombé sur la tuile
> des KPI et a rendu `null`. **Les douze `annonce=None` de mon relevé sont ma
> faute, pas celle de l'app.** Le bon ancrage existe et se nomme `.vlf-zahl`
> (`:492`).

### Verdicts du bloc

| objet | verdict |
|---|---|
| Lignes au-dessus du plafond | **CLOS** — artefact de lecture, ne se reproduit pas une fois la vue posée |
| Couverture du domaine `lohn` | **INCOMPLÈTE** : 140 ≠ 169 → **aucune absence démontrée** |
| `azk_korrektur` (2 lignes, 2 `💬`, en 2026-10) | **PASS**, inchangé |
| `azk_korrektur_gesetzt`, `…_zurueckgenommen`, `lohn_sonderfall_*` | **NON RÉPONDU** |
| L'écart de 29 entre l'année et ses mois | **CANDIDAT À VÉRIFIER** — bloc 9, sur des comptes annoncés des deux côtés |

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC8-COUVERTURE.json`.

---

## ⑰ BLOC 9 — LA COUVERTURE EST PROUVÉE, ET LE TÉMOIN DU TRAIN 24 A SA LIGNE DE BASE

**Garde de bloc** — quatre relevés, tous `index-BpVJWF4F` → **homogène**,
**avant** la pose du train 24. `/verlauf` posé à 60,1 s. Zéro geste raté.

Les comptes sont pris par le bon ancrage, **`.vlf-zahl`** (`:492`), et
comparés **annoncé contre annoncé**.

### Les fenêtres se recollent — il n'y avait pas d'écart

| fenêtre (domaine `lohn`) | annoncé | rendu |
|---|---|---|
| **sans période** | **169** | 150 (plafond) |
| **année 2026** | **169** | 150 (plafond) |
| 2026-09 | **35** | 35 |
| **2026-10** | **134** | 134 |
| janvier→août, novembre, décembre | 0 | 0 |
| **somme des douze mois** | **169** | — |

**169 = 169 = 35 + 134.** L'écart de 29 du bloc 8 **n'existe pas**.

> **Et c'était encore moi.** Octobre porte **134** entrées ; au bloc 8 j'en
> avais compté **105** — une sous-lecture de 29. Mon témoin de stabilité
> (deux lectures à 3 s et 9 s) avait validé la vue : **les deux lectures ont
> attrapé le MÊME état intermédiaire**, et deux lectures d'accord sur une
> valeur fausse ne font pas une valeur vraie.
>
> **C'est la troisième fois de ce lot que mon compte de lignes perd contre le
> compteur de l'écran** — en trop au bloc 6 (161, 222), en trop au bloc 7
> (151), en moins au bloc 8 (105 pour 134). La règle que j'en tire et qui est
> maintenant dans l'instrument : **le compte se lit sur `.vlf-zahl`, jamais
> en comptant les lignes.** Les lignes servent à voir CE QU'IL Y A, le
> compteur à savoir COMBIEN.

### Ce que la couverture entière permet enfin d'affirmer

Toutes les conditions sont réunies, et elles sont dans le relevé : somme des
fenêtres **=** total annoncé, **aucune** fenêtre au plafond, **aucune**
instable, et dans chaque fenêtre **rendu = annoncé** (donc rien de caché sous
une coupe). **La couverture du domaine `lohn` est entière.**

Et les quatre écrivains visés journalisent bien **sous ce domaine** —
vérifié en source : `azk.js:115`, `azk.js:146`, `sonderfall.js:86`,
`sonderfall.js:124`, tous `domaene: "lohn"`. Le périmètre est donc le bon.

| code d'action | présence au journal | `💬 grund` |
|---|---|---|
| **`azk_korrektur`** (`NachweisTab.jsx:168`) | **PRÉSENT** — 2, en 2026-10 | **2/2** |
| `azk_korrektur_gesetzt` (`azk.js:115`) | **ABSENT** | — |
| `azk_korrektur_zurueckgenommen` (`azk.js:146`) | **ABSENT** | — |
| `lohn_sonderfall_gesetzt` (`sonderfall.js:86`) | **ABSENT** | — |
| `lohn_sonderfall_aufgehoben` (`sonderfall.js:124`) | **ABSENT** | — |

> **C'est la première absence que ce lot a le droit de prononcer**, et elle
> ne tient que parce que la couverture est prouvée. Partout ailleurs dans ce
> rendu, « je n'en ai pas vu » voulait dire « je n'ai pas regardé partout ».

### ★ LA LIGNE DE BASE DU TÉMOIN, DATÉE ET BORNÉE

**État du journal AVANT la pose du train 24**, domaine `lohn`, build
`index-BpVJWF4F`, 25.10.2026, couverture entière (169/169) :

- **aucune** des quatre entrées que le train 24 doit faire changer n'existe ;
- **`azk_korrektur` existe et remplit DÉJÀ sa colonne `grund`** (2/2).

**Ce que cela dit à qui mesurera la bascule** : après la pose, un `💬`
trouvé dans le domaine `lohn` **ne prouvera rien** s'il vient de
`azk_korrektur` — ce code remplissait déjà la colonne avant. La bascule ne se
constate que sur **`azk_korrektur_gesetzt`**, **`azk_korrektur_zurueckgenommen`**,
**`lohn_sonderfall_gesetzt`** ou **`lohn_sonderfall_aufgehoben`**, et comme
aucune n'existe aujourd'hui, **il faudra qu'un geste de la ligne Lohn en
crée une** : la mesure est prête, l'écriture n'est pas de mon ressort.

### Un second candidat, que je ne pose PAS non plus

Les mêmes entrées, découpées en **semaines** au lieu de mois :

| | W35 | W36 | W37 | W38 | W39 | W40 | W41 | W42 | W43 | W44 | W45 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| annoncé | 0 | 0 | **6** | 0 | **26** | **31** | **77** | 0 | 0 | 0 | 0 |

**Somme : 140**, contre **169** par les mois. Or `montagDerKW`
(`zeitraum.js:33-42`) est de l'ISO 8601 correct et je l'ai fait calculer :
W35→W45 pavent **2026-08-24 → 2026-11-08** sans trou, donc elles contiennent
tout septembre et tout octobre. Les deux découpes devraient donner le même
total.

> **Je ne pose pas d'écart, et pour une raison précise : je n'ai pas relu la
> valeur du champ après l'avoir remplie.** Un `fill` sur un
> `input[type="week"]` qui ne prendrait pas laisserait un champ vide,
> `verlaufSpanne` rendrait `{}`, et une fenêtre sans bornes pourrait très
> bien rendre **0** au lieu de tout. Les zéros de W36, W38, W42-W45 seraient
> alors **les miens**, pas ceux de l'app. Vu que mes trois dernières
> suspicions se sont toutes retournées contre mon instrument, **c'est
> l'hypothèse que je privilégie** — et la seule façon de trancher est de
> **relire le champ après l'avoir posé**. C'est le bloc 10.

### Verdicts du bloc

| objet | verdict |
|---|---|
| Couverture du domaine `lohn` | **ENTIÈRE et PROUVÉE** — 169 = 35 + 134 |
| `azk_korrektur` présent, `grund` rempli | **PASS** |
| Les quatre codes du train 24 | **ABSENTS — démontré** (ligne de base datée) |
| L'écart de 29 du bloc 8 | **RETIRÉ** — c'était ma sous-lecture |
| Le découpage par semaines (140 ≠ 169) | **CANDIDAT NON POSÉ** — bloc 10, après relecture du champ |

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC9-ANNONCE.json` — les comptes
annoncés de chaque fenêtre, le bilan de recollement, et les **390 écritures
arrêtées** par la garde réseau.

---

## ⑱ BLOC 10 — ★ LE MORCEAU A CHANGÉ : `index-D4ndsxHK`. ET J'AI PERDU MON PARI.

### La parade a servi, et elle a servi proprement

| relevé | valeur |
|---|---|
| au bord, **début** | **`index-D4ndsxHK`** |
| à l'écran, **début** | **`index-D4ndsxHK`** |
| à l'écran, **fin** | **`index-D4ndsxHK`** |
| au bord, **fin** | **`index-D4ndsxHK`** |

**Bloc homogène sur `index-D4ndsxHK`.** Le morceau servi n'est plus
`index-BpVJWF4F` : le staging a été redéployé entre le bloc 9 et le bloc 10 —
**très probablement la pose du train 24** annoncée par la coordination, mais
je ne nomme pas ce que je n'ai pas vérifié : ce que je mesure, c'est que **le
morceau a changé**.

> **C'est exactement le coup qui m'avait pris une passe entière**, et cette
> fois il n'a rien coûté : le changement est tombé **entre** deux blocs, pas
> au milieu d'un, et les quatre relevés de celui-ci concordent. **La frontière
> est nette** :
> - **§③ à §⑰ (blocs 1 à 9) : `index-C6paDQ0l` puis `index-BpVJWF4F`, AVANT la pose.**
> - **§⑱ (bloc 10) : `index-D4ndsxHK`, APRÈS.**
>
> **Ces mesures ne se combinent pas**, et la ligne de base du témoin (§⑰)
> garde toute sa valeur — c'est précisément ce qu'elle était faite pour
> être : l'état d'avant, daté et borné.

### J'avais parié (b), et j'ai perdu

J'avais écrit **dans l'instrument, avant de le lancer**, que les zéros des
semaines seraient de mon fait : un `fill` qui ne prend pas. **Les onze champs
ont pris leur valeur**, relue dans le DOM :

| semaine | champ relu | annoncé |
|---|---|---|
| W35, W36 | `2026-W35`, `2026-W36` ✓ | 0, 0 |
| **W37** | `2026-W37` ✓ | **6** |
| W38 | `2026-W38` ✓ | 0 |
| **W39, W40, W41** | ✓ | **26, 31, 77** |
| W42, W43, W44, W45 | ✓ | 0, 0, 0, 0 |

Et le **contrôle** tient : le mois `2026-10`, posé et relu de la même façon,
annonce **134** — la même valeur qu'au bloc 9 sur l'autre morceau.

### Le candidat tient donc, et il tient DANS CE SEUL BLOC

Je n'ai pas besoin de croiser deux morceaux pour le poser, et je ne le fais
pas. **Tout ce qui suit est mesuré sur `index-D4ndsxHK`, dans ce bloc :**

- le mois **2026-10** annonce **134** entrées (domaine `lohn`) ;
- les semaines qui recouvrent octobre — W40 (28.09→04.10), W41 (05→11.10),
  W42 (12→18.10), W43 (19→25.10), W44 (26.10→01.11) — annoncent
  **31 + 77 + 0 + 0 + 0 = 108**, et W40 comme W44 débordent d'octobre.

**Un mois de 134 entrées dont les semaines n'en retrouvent au plus que 108.**
Les bornes ne sont pas en cause : `montagDerKW` (`zeitraum.js:33-42`) est de
l'ISO 8601 correct, et je l'ai fait calculer — W35→W45 pavent
**2026-08-24 → 2026-11-08 sans trou**, donc tout octobre y est.

> **`ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01`**
> **Soll** : filtrer le Verlauf par semaine doit retrouver les mêmes entrées
> que filtrer par mois, les semaines pavant le mois.
> **Ist** : domaine `lohn`, le mois 2026-10 annonce 134 entrées ; les cinq
> semaines qui le recouvrent en annoncent 108 au total, dont trois à zéro
> (W42, W43, W44 — du 12.10 au 01.11).
> **Impact** : un contrôleur qui restreint le journal d'audit à une semaine
> peut ne rien voir là où le mois montre des entrées. Un journal d'audit qui
> perd des lignes selon la découpe du temps n'est pas opposable.
> **bloquant** : `false` — le mois et « alles » donnent le compte entier.
> **repro** : ouvrir `/verlauf` sous un profil qui y a droit ; déplier
> l'archive ; Bereich = `lohn` ; Zeitraum = `Monat`, valeur `2026-10` ; noter
> le compte de `.vlf-zahl`. Puis Zeitraum = `Woche`, et poser successivement
> `2026-W40`, `2026-W41`, `2026-W42`, `2026-W43`, `2026-W44` en **relisant la
> valeur du champ à chaque fois** ; noter les cinq comptes. Comparer leur
> somme au compte du mois.

**Et il ne compte pas encore comme défaut** : `CONSIGNES-SIM5.md §8` exige
une reproduction exécutée **et une contre-vérification par un agent
distinct**. Je ne peux pas être cet agent, et ce lot n'ouvre pas de
sous-session (`lauf4-lot`, « pas de sous-agents »). **À router par la
coordination.** La recette ci-dessus est écrite sans mon raisonnement sur la
cause, comme le §8 le demande — je n'en ai d'ailleurs pas : les bornes sont
bonnes et je ne sais pas où passent les entrées.

### Ce que je retiens de m'être trompé de pari

Trois fois j'avais soupçonné l'app et c'était mon instrument ; j'en avais
conclu que ce serait encore le cas, et je l'ai écrit **avant** de mesurer.
C'était la bonne chose à faire — un pari écrit après coup se réécrit tout
seul — mais la leçon n'est pas « se méfier de son instrument », elle est
**« mesurer plutôt que parier »**. La défiance envers soi-même est un
raccourci comme un autre, et elle m'aurait fait classer ce candidat sans
le relever.

### Verdicts du bloc

| objet | verdict |
|---|---|
| Morceau servi | **`index-D4ndsxHK`** — changé entre blocs, bloc homogène, frontière nette |
| L'hypothèse « mes `fill` n'ont pas pris » | **RÉFUTÉE** — les 11 champs ont pris, relus dans le DOM |
| Le mois `2026-10` (contrôle) | **134**, cohérent |
| Découpage hebdomadaire | **`ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01`** — posé comme candidat, non comme défaut |

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC10-SEMAINES.json` — le pari
écrit avant la mesure, la valeur relue de chaque champ, les comptes annoncés.

---

## ⑲ BLOC 11 — LE MÊME ÉCRAN DONNE DEUX COMPTES, ET MON « AUTORITÉ » TOMBE

**Garde de bloc** — quatre relevés `index-D4ndsxHK` → homogène, **après** la
pose. `/verlauf` posé à 20 s. Le même instrument que le bloc 9, rejoué sur le
nouveau morceau (`--bloc 11 --datei …`, les valeurs par défaut restant celles
du bloc 9 pour qu'il reste rejouable à l'identique).

| fenêtre (`lohn`, `D4ndsxHK`) | annoncé |
|---|---|
| sans période | 169 |
| année 2026 | 169 |
| 2026-09 | 35 |
| **2026-10** | **105** |

**Et le bloc 10, sur le MÊME morceau, lisait 134 pour cette même fenêtre.**
Même écran, même filtre, même compteur `.vlf-zahl`, **deux valeurs** — et
leur différence est **29**, exactement l'écart que je poursuivais depuis le
bloc 8.

> **Ce que ça détruit, c'est ma propre règle du bloc 9.** J'y avais écrit :
> « le compte se lit sur `.vlf-zahl`, jamais en comptant les lignes ». Le
> compteur est bien plus fiable que mes doigts, mais **il n'est pas une
> autorité** : c'est une valeur **qui se pose**, comme l'écran lui-même, et
> je la lisais avant qu'elle se pose. J'avais remplacé une mauvaise méthode
> par une meilleure et je l'avais prise pour une bonne.

---

## ⑳ BLOC 12 — ATTENDRE LE FAIT, ET LE CANDIDAT SURVIT

**Garde de bloc** — quatre relevés `index-D4ndsxHK` → homogène, après la pose.
Zéro geste raté.

Plus aucun délai deviné : le compte est relu **toutes les 2 s jusqu'à cinq
lectures identiques de suite** (ou 90 s), et **la courbe est gardée**.

| fenêtre (`lohn`) | courbe du compte annoncé | posé à | après |
|---|---|---|---|
| archive dépliée | — | **23 316** | 10,8 s |
| « alles » | 169→169→169→169→169 | **169** | 8,5 s |
| 2026-09 | 35→35→35→35→35 | **35** | 8,4 s |
| **2026-10** | **105→134**→134→134→134→134 | **134** | 10,1 s |
| 2026-W40 | 31→31→31→31→31 | **31** | 8,1 s |
| **2026-W41** | **77→79**→79→79→79→79 | **79** | 10,0 s |
| 2026-W42 | 0→0→0→0→0 | **0** | 8,9 s |
| 2026-W43 | 0→0→0→0→0 | **0** | 8,2 s |
| 2026-W44 | 0→0→0→0→0 | **0** | 8,1 s |

**La courbe dit tout.** `2026-10` monte **105 → 134** et se fige ; `W41` monte
**77 → 79**. C'est un **palier**, pas une dérive : la part vive de la fenêtre
s'affiche d'abord, puis l'archive revient et complète. Changer de période
redemande l'archive pour la nouvelle fenêtre (`VerlaufView.jsx:266`), et
l'archive porte plus de 20 000 des ~23 300 entrées.

**Donc : le 105 du bloc 11 et le 105 du bloc 8 étaient la part vive d'octobre,
lue avant le retour de l'archive. Le compte d'octobre est 134.**

### Et pourtant le candidat tient

Comptes **tous posés**, **tous convergés**, même bloc, même morceau :

> **octobre = 134**, et les semaines qui le recouvrent —
> W40 (28.09→04.10) **31**, W41 (05→11.10) **79**, W42 (12→18.10) **0**,
> W43 (19→25.10) **0**, W44 (26.10→01.11) **0** — **font 110**.
> W40 et W44 débordent d'octobre, donc la part réellement octobrale est
> **inférieure** à 110 : **l'écart est d'au moins 24 entrées**.

W42, W43 et W44 **convergent à zéro** et y restent cinq lectures durant,
pendant que W40 et W41, mesurés exactement pareil, montent et se posent sur
des valeurs non nulles. **Le zéro n'est pas une lecture hâtive : il est posé.**
Autrement dit, **rien du 12 au 31 octobre n'est atteignable par le filtre de
semaine**, alors que le mois en contient.

> **`ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01` — MAINTENU, et désormais sur
> des comptes posés.** Je corrige sa formulation du §⑱, qui reposait sur des
> lectures prématurées (108 au lieu de 110, 134 obtenu par chance) :
> **Soll** : les semaines pavant un mois doivent retrouver les entrées du mois.
> **Ist** : `lohn`, octobre 2026 = 134 entrées ; W40+W41+W42+W43+W44 = 110,
> dont W42/W43/W44 = 0 pour la période 12→31.10.
> **Impact** : un contrôleur qui restreint le journal d'audit à une semaine
> de cette période ne voit **rien** là où le mois montre des entrées.
> **bloquant** : `false`.
> **repro** : `/verlauf`, archive dépliée, Bereich = `lohn`. Pour chaque
> fenêtre, **attendre que le compte de `.vlf-zahl` cesse de changer**
> (le relire toutes les 2 s jusqu'à cinq lectures identiques — une lecture
> faite avant donne la seule part vive). Relever le compte posé pour
> Zeitraum = `Monat` / `2026-10`, puis pour Zeitraum = `Woche` /
> `2026-W40`…`2026-W44`, en relisant la valeur du champ à chaque fois.
> Comparer la somme des cinq semaines au compte du mois.

**Toujours pas un défaut démontré** : `CONSIGNES-SIM5 §8` exige une
contre-vérification par un **agent distinct**, que ce lot n'ouvre pas. **À
router par la coordination** — et la recette est maintenant assez précise
pour qu'un autre agent la rejoue sans moi, le critère de convergence compris.

### La question qui doit être tranchée AVANT de corriger quoi que ce soit

Je ne sais pas **quel côté a tort**, et c'est important : soit le filtre de
**semaine en perd**, soit le filtre de **mois en ramasse trop** (des entrées
hors d'octobre). Les deux produiraient exactement ce que j'ai mesuré, et les
corriger ne veut pas dire la même chose. **Trancher demande de regarder les
DATES des entrées rendues dans la vue d'octobre** — c'est le bloc 13, et je
ne propose aucune cause avant.

**Preuves** : `RELEVE-BLOC11-APRES-POSE.json` (la contradiction),
`RELEVE-BLOC12-CONVERGENCE.json` (les courbes, le critère de convergence).

---

## ㉑ BLOC 13 — ⚠ TROISIÈME RÉTRACTATION : LE CANDIDAT DU BLOC 10 TOMBE

**Garde de bloc** — quatre relevés `index-D4ndsxHK` → homogène. Zéro geste
raté, et pourtant ce bloc ne mesure presque rien de ce qu'il voulait.

### ① Ma sonde de dates n'a rien trouvé — et mon script a quand même rendu un verdict

Je voulais lire les jours que la vue d'octobre groupe (`.dayname`). **Zéro
élément trouvé**, alors que 134 lignes étaient rendues. Le sélecteur ne
correspond à rien sur ce morceau — peut-être renommé par le train 24, je ne
l'ai pas vérifié.

**Et mon instrument a imprimé un verdict là-dessus** : « NI (A) NI (B) —
toutes les dates sont dans 2026-10 et aucune après le 11 ». **Ce verdict est
VIDE** : « aucune date hors du mois » et « aucune après le 11 » étaient vrais
parce qu'il n'y avait **aucune date du tout**. Une liste vide satisfait toutes
les conditions qu'on lui pose. **Je l'écris au lieu de le citer**, et je
retiens la règle : *un filtre sur un ensemble vide ne rend jamais un fait* —
l'instrument doit refuser de conclure quand sa source est vide, et le mien ne
le faisait pas.

### ② Et surtout : `2026-W43` annonce 27, là où le bloc 12 lisait 0

| fenêtre | bloc 12 (convergé, 5 lectures) | bloc 13 (convergé) |
|---|---|---|
| 2026-W42 | 0 | 0 |
| **2026-W43** | **0** | **27** |
| 2026-W44 | 0 | 0 |

Même morceau, même filtre, même critère de convergence, **une vingtaine de
minutes d'écart**. La convergence n'était pas en cause : les deux valeurs
sont posées. **C'est la donnée qui a bougé.**

Et c'était prévisible, j'avais tout pour le voir : **W43 est la semaine du
19 au 25 octobre, et nous sommes le 25 octobre.** W43 est la semaine
**COURANTE**, celle dans laquelle le staging partagé écrit pendant que je
mesure. J'avais pourtant mesuré cette croissance moi-même — archive
20 097 → 20 113 → 20 241 → 23 316 au fil des blocs.

### ⚠ RÉTRACTATION — `ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01` EST RETIRÉ

Le candidat disait : « W42, W43, W44 annoncent zéro alors qu'octobre contient
134 entrées ». **W43 n'annonce pas zéro. Le fait sur lequel il reposait est
faux**, et je le retire — il ne doit pas être routé.

**Mais la faute est plus profonde qu'un chiffre démenti, et c'est elle qui
compte** : j'ai comparé un compte de **mois** à des comptes de **semaines**
relevés **plusieurs minutes plus tard**, sur un journal dont j'avais
moi-même mesuré qu'il grossit de plus de mille entrées à l'heure, et dont
les fenêtres litigieuses étaient **le mois courant et la semaine courante**.
**Aucune conclusion ne pouvait sortir de cette comparaison** : des fenêtres
mesurées à des instants différents sur une période encore ouverte ne se
soustraient pas. La convergence réglait la lenteur de l'écran ; elle ne
règle pas le mouvement du monde.

> **La règle qui manquait à ma méthode, et qui y entre maintenant :**
> **on ne compare que des fenêtres FERMÉES.** Une période encore ouverte
> n'est pas une quantité, c'est un flux.

### Ce qui reste debout, et ce qui est à refaire

| | |
|---|---|
| `ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01` | **RETIRÉ** — fait démenti, méthode viciée |
| Le palier d'archive (105 → 134, 77 → 79) et le critère de convergence (bloc 12) | **TIENNENT** — c'est de la mécanique d'écran, pas de la donnée |
| La couverture du domaine `lohn` et la ligne de base du témoin (bloc 9) | **TIENNENT** — mesurées sur `BpVJWF4F`, toutes fenêtres convergées **au sein d'un même relevé**, et le gros du domaine est sur des mois **clos** |
| La question « les semaines pavent-elles le mois ? » | **NON RÉPONDUE** — à reposer sur **septembre**, mois **clos**, que plus personne n'alimente |

**Septembre est la bonne expérience** : 35 entrées, période terminée, données
figées. Si W36…W40 y retrouvent 35, il n'y a rien ; sinon, il y a quelque
chose, et cette fois la comparaison sera licite. C'est le bloc 14.

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC13-DATES.json` — y compris le
verdict vide, que je laisse dans le relevé plutôt que de le nettoyer.

---

## ㉒ BLOC 14 — L'EXPÉRIENCE LICITE : LE FILTRE DE SEMAINE EST SAIN

**Garde de bloc** — quatre relevés `index-D4ndsxHK` → homogène. Zéro geste
raté. Toutes les fenêtres **convergées**, et cette fois sur des données
**fermées** : septembre, que plus personne n'alimente.

Plus de comparaison entre un mois et des semaines qui en débordent : on
compare **une semaine aux sept jours qu'elle contient** — une partition
exacte, sans reste et sans bord.

| | semaine | ses sept jours | |
|---|---|---|---|
| **W38** (14→20.09), semaine **vide** | **0** | 0+0+0+0+0+0+0 = **0** | **CONCORDE** |
| **W39** (21→27.09), semaine **pleine** | **26** | 0+0+0+**4**+**22**+0+0 = **26** | **CONCORDE** |

*(2026-09 reste à 35, courbe plate : un mois clos est bien une quantité.)*

> **Le soupçon des blocs 10 à 12 est CLOS, et il était de ma méthode.** Sur
> des données fermées, le découpage par semaine retrouve **exactement** ce
> que le découpage par jour contient — sur une semaine pleine comme sur une
> semaine vide. Il n'y a pas de défaut du filtre hebdomadaire.
> `ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01` reste **retiré**, et il est
> maintenant retiré **sur preuve**, non seulement sur aveu.

---

## ㉓ CE QUE CES ONZE BLOCS LAISSENT

### ★ Le témoin du train 24 : les deux côtés de la pose

| | **AVANT** (bloc 9) | **APRÈS** (bloc 12) |
|---|---|---|
| morceau | `index-BpVJWF4F` | `index-D4ndsxHK` |
| couverture du domaine `lohn` | 169 = 35 + 134, **entière** | 169 = 35 + 134, **entière** |
| `azk_korrektur` | **2 lignes, 2 avec `💬`** | **2 lignes, 2 avec `💬`** |
| `azk_korrektur_gesetzt` | absent | absent |
| `azk_korrektur_zurueckgenommen` | absent | absent |
| `lohn_sonderfall_gesetzt` | absent | absent |
| `lohn_sonderfall_aufgehoben` | absent | absent |

**Conclusion, et c'est le résultat principal du lot** : la bascule que le
train 24 apporte **n'est pas observable aujourd'hui**, et ce n'est pas un
échec de la pose — c'est qu'**aucune entrée des quatre codes concernés
n'existe au journal**, ni avant ni après. Ce que la pose pouvait changer sur
l'existant, elle ne l'a pas changé : `azk_korrektur` remplissait déjà sa
colonne et la remplit toujours (2/2 des deux côtés).

> **Pour mesurer la bascule, il faut d'abord qu'elle ait matière.** Il faut
> qu'un geste de la **ligne Lohn** journalise une correction AZK
> (`azk.js`) ou un Sonderfall — **écriture que le mandat de ce lot
> interdit**. Le témoin est prêt, daté, borné des deux côtés : la mesure
> d'après prendra deux minutes le jour où l'entrée existera.
>
> ⚠ **Et le piège à ne pas tendre à son successeur** : chercher un `💬` dans
> le domaine `lohn` après la pose **ne prouvera rien**. `azk_korrektur`
> (`NachweisTab.jsx:168`) en portait déjà un avant. La bascule ne se
> constate que sur les **quatre autres codes**, nommément.

### Les quatre outils que ce lot laisse derrière lui

Ils valent plus que les chiffres, parce qu'ils sont rejouables :

1. **La garde de bloc** (`qm-bloc-garde.mjs`) — quatre relevés du morceau par
   bloc, lus gratuitement par un `GET`. Elle a fait son travail : le train 24
   est tombé **entre** les blocs 9 et 10 et n'a rien coûté, là où le même
   événement m'avait pris une passe entière.
2. **Le critère de convergence** — relire jusqu'à cinq lectures identiques.
   L'écran *et son compteur* se posent par paliers (part vive, puis archive) :
   `105 → 134`, `77 → 79`.
3. **La règle des fenêtres fermées** — une période encore ouverte est un flux,
   pas une quantité, et deux flux mesurés à deux instants ne se soustraient pas.
4. **La preuve de couverture** — un instrument n'a le droit de dire « absent »
   que si la somme de ses fenêtres retombe sur le total annoncé, qu'aucune ne
   touche le plafond d'affichage et qu'aucune n'est instable.

### Ce que je me suis trompé, en clair

Trois rétractations, et aucune ne portait sur l'app :

| | ce que j'avais dit | ce qui était vrai |
|---|---|---|
| bloc 6 | « avant la pose, une correction AZK ne remplit pas `grund` » | **deux** écrivains AZK, et `NachweisTab` remplissait déjà |
| blocs 6-8 | des comptes de lignes (161, 222, 151, 105) | artefacts de lecture ; le compteur de l'écran avait raison |
| blocs 10-12 | « le filtre de semaine perd des entrées » | ma méthode comparait des fenêtres **ouvertes** mesurées à des instants différents |

**Le fil commun n'est pas la négligence, c'est la vitesse** : chaque fois,
j'avais mesuré trop tôt — l'écran, puis le compteur, puis le monde lui-même.
« L'échéance fabrique le verdict » ne vise pas que les durées d'attente :
**une mesure prise avant que la chose se pose fabrique un verdict, même quand
on l'a répétée.** Deux lectures d'accord sur une valeur fausse ne font pas
une valeur vraie.

### Ce qui reste ouvert, et pour qui

| | |
|---|---|
| **La bascule du train 24** | attend une écriture de la **ligne Lohn** (hors mandat). Témoin prêt |
| **`patience-verlauf.png`** (§⑫) | capture pleine page d'un écran nommant **8 personnes réelles** — à trancher par la coordination, je n'ai rien fait |
| **Les §③-⑥** | mesurés sur `C6paDQ0l`, **deux morceaux en arrière**. Re-certifier sur `D4ndsxHK` si le périmètre doit l'être — instrument rejouable |
| **Les candidats du §⑥** | `ABW-CANDIDAT-QM-ANTR-ABWESENHEIT-ERFASSEN-01` et la question AU-Bescheinigung, inchangés |
| **A14** | trois gestes, trois acteurs (§⑪). Inchangé |
| **`ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01`** | **RETIRÉ sur preuve** (bloc 14). **Ne pas router** |

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC14-SEPTEMBRE.json`.

---

## ㉔ BLOC 15 — LA PREUVE RGPD EST RECADRÉE (décision de la coordination)

**Garde de bloc** — quatre relevés `index-D4ndsxHK` → homogène.

**Décision reçue le 25.10** : recadrer `patience-verlauf.png` sur l'en-tête.
Fait, dans un commit **ordinaire** : je ne réécris pas un historique poussé,
et le blob d'origine reste donc dans l'histoire de la branche — c'est la
limite de l'acte, et elle est connue de la coordination.

**Le cadre est posé par GARDE, pas par promesse** — une capture mal cadrée ne
se rattrape pas une fois poussée. Le cliché n'est pris que si trois
conditions, **mesurées dans la page**, sont tenues :

| condition | mesuré |
|---|---|
| le cadre s'arrête au-dessus du corps de liste | corps à **y = 485**, cadre **1440 × 482** |
| aucune ligne du journal dans le cadre | **0 / 150** |
| aucun porteur de nom (`.vlf-wer-n`) dans le cadre | **0 / 150** |

L'instrument **n'écrit aucune image** si l'une échoue : mieux vaut pas de
preuve qu'une preuve interdite. L'écran était bien **peuplé** au moment du
cliché (150 lignes rendues) — recadrer un écran vide n'aurait rien prouvé.

**356 385 → 206 124 octets.** Le fichier porte maintenant le bandeau, le
titre, les quatre tuiles (`662+ Einträge (aktuell)`, `68 heute`,
`12 Bereiche`, `22 922 im Archiv`), les quatre filtres, le bouton d'archive
et la ligne `662+ Einträge · angezeigt: 150`.

> **Et il est plus utile que l'original** : la capture pleine page montrait
> surtout des lignes qu'on n'avait pas le droit de montrer ; celle-ci montre
> les **compteurs**, c'est-à-dire précisément ce dont les blocs 5 à 14 ont
> eu besoin — le plafond d'affichage, le « + » de la fenêtre pleine, le
> compte d'archive. La contrainte RGPD a donné la meilleure preuve.

**Preuve** : `evidence/LOT-QM-TRAIN3/RELEVE-BLOC15-RECADRAGE.json` — les trois
mesures de la garde, pour qu'on puisse vérifier la garde plutôt que me croire.

---

## ㉕ BLOCS 16-21 — RE-CERTIFICATION DES §③-⑥ SUR `index-D4ndsxHK`

**Décision reçue le 25.10** : re-certifier, **en blocs courts**. Fait en
**six tranches**, chacune avec ses quatre relevés de morceau — **toutes
homogènes sur `index-D4ndsxHK`**, aucune à rejouer.

`scripts/sim5/qm-train3-recert.mjs`, découpé par `--phase` et `--von/--bis`.

### Une seule chose change par rapport au balayage d'origine, et elle est assumée

Les **critères de jugement sont ceux de l'original** : une vue permise est
« ouverte » si la navigation aboutit ; une vue interdite doit être refusée
**avec motif**. Ce que je ne reprends pas, c'est son **budget d'attente** —
2,5 s + 1,2 s par écran. C'est ce budget qui m'avait fait déclarer `/verlauf`
« bloqué » alors qu'il se pose à près d'une minute, et que j'ai rétracté au
§⑪. **Re-certifier avec une patience dont je sais qu'elle fabrique de faux
« bloqué » serait refaire sciemment une faute connue.** Chaque écran attend
donc d'être posé, et le relevé garde son temps de pose. Un écran qui ne se
pose pas dans le budget n'est **pas** déclaré bloqué : il est marqué
`NON_POSE_DANS_LE_BUDGET` et rejoué seul avec une patience longue.

### Les résultats

| § | objet | sur `C6paDQ0l` | **sur `D4ndsxHK`** |
|---|---|---|---|
| ③-1 | la porte — 35 vues permises | 35/35 ouvertes | **35/35 ouvertes** ✓ |
| ③-2 | les interdits — 33 vues refusées | 33/33 refusées avec motif | **33/33 refusées avec motif** ✓ |
| ③-3 | `/qmcockpit` | PASS | **PASS** — 52 ancres, `nachfass` · `tankanfrage` · `urlaub` · `erinner` |
| ③-4/5 | `/fuel` (A5 Tank) | PASS | **PASS** — 31 ancres, `leitstand` · `tankbeleg` · `anfrage` |
| ③-6 | `/antr`, `/abwesenheiten` (A5 Urlaub) | PASS | **PASS** — `urlaub` · `antrag` · `offen` · `genehmigt` ; `abwesen` · `krank` |
| ③-7 | `/auditmappe` | PASS (écran) | **PASS** — 18 ancres, `audit` · `mappe` |
| ③-8 | `/abweichungen` | PASS (écran) | **PASS** — 50 ancres, `abweichung` · `maßnahme` |
| ③-12 | `/verlauf` | PASS (lent) | **PASS** — **posé à 58,4 s** |
| ③-13 | `/ln` | BLOCKED_ENV | **BLOCKED_ENV — inchangé** : jamais posé en **160 s**, 27 ancres, coque rendue |

> **Les §③-⑥ valent désormais sur le morceau servi aujourd'hui.** Aucun
> verdict ne bascule d'un morceau à l'autre — ni dans un sens ni dans
> l'autre. Et `BLANC-CANDIDAT-QM-LN-VOLET-SANS-FIN-01` se renforce : `/ln`
> ne se pose pas davantage sur `D4ndsxHK` que sur `BpVJWF4F`, **160 s cette
> fois**, pendant que les 34 autres vues du profil se posent en moins de
> deux secondes. Ce n'est pas la charge du staging.

*(Les 7 cibles ouvrent et portent chacune les mots attendus ; 7/7 posées.)*

### ⚠ UN SECOND POINT §7, QUE CETTE RE-CERTIFICATION FAIT SORTIR

La question tranchée pour `patience-verlauf.png` **ne concernait pas que lui**.
En comptant au passage les porteurs de nom de chaque écran — **des comptes,
jamais des noms** :

| écran | porteurs de nom | un PNG poussé le montre ? |
|---|---|---|
| `/dokumente` | **1 079** | non |
| `/verlauf` | **300** | *(recadré au bloc 15)* |
| **`/fuel`** | **74** | **oui** — `train3-fuel.png`, `detail-fuel-anfragen.png` |
| **`/projekte`** | **60** | **oui** — `train3-projekte.png` |
| `/berichte` | 41 | non |
| `/fzliste` | 40 | non |
| `/durchfuehrung` | 27 | non |
| `/schulungen` | 19 | non |
| `/msgs`, `/ln`, `/psakleidung`, **`/antr`**, `/dokumentation` | 7, 6, 4, **4**, 1 | `/ln` → `patience-ln.png` ; `/antr` → `train3-antr.png` |

> **Et je donne la limite de cette mesure avant qu'on s'y appuie** : mon
> sélecteur (`.kf-chip` entre autres) compte des **pastilles**, pas des
> personnes. Une pastille peut porter un chantier, un véhicule, un statut.
> **1 079 sur `/dokumente` est manifestement un compte de pastilles**, pas de
> salariés. Ces chiffres **ne prouvent rien** ; ils disent seulement **où
> regarder**.
>
> **Ce qu'il faut en faire** : quatre PNG déjà poussés — `train3-fuel.png`,
> `detail-fuel-anfragen.png`, `train3-projekte.png`, `train3-antr.png` (et
> `patience-ln.png`, plus douteux) — montrent des écrans qui portent des
> pastilles nominatives. **Je n'ai rien fait sur eux** : la coordination a
> tranché pour un fichier, pas pour cinq, et je ne transporte pas une
> décision d'un objet à un autre. L'outil du bloc 15 est générique : il
> recadre n'importe quel écran sous garde géométrique, et il refuse d'écrire
> si un porteur de nom tombe dans le cadre. Dites-moi lesquels.

**Preuves** : `RELEVE-RECERT-porte-{0-12,12-24,24-35,13-14,27-28}.json`,
`RELEVE-RECERT-interdits-{0-17,17-33}.json`,
`RELEVE-RECERT-cibles-0-7.json`.

---

## ㉖ COLLISION DE COMPTE SIGNALÉE PAR S2 — CE QU'ELLE CHANGE, ET CE QU'ELLE NE CHANGE PAS

La session **S2** (moitié « après » de l'A/B du train 24, branche
`sim5-ab-train24-s2`) signale avoir ouvert **`p-rolle-qm`** — **mon compte** —
**cinq fois** entre ~12:54 et 14:20 (UTC+1), en lecture seule, parce que son
compte de travail `p-rolle-lohn` **écrit** le journal mais ne peut pas le
**lire** (`roles.js:354` : la liste `lohn` ne contient pas `verlauf`).

C'est l'aveu qui coûte, et il est juste : « un compte = une session » ne
distingue pas les périmètres, et un compte collisionné fabrique de faux
rouges.

### Ce que j'ai vérifié, plutôt que de me rassurer

Sa fenêtre vaut **11:54 → 13:20 UTC**. **Quatorze de mes relevés tombent
dedans** : blocs 9 à 15 et six des sept tranches de re-certification.

| contrôle | résultat |
|---|---|
| connexion de chaque bloc | **14/14 vivantes** (16,4 → 19,2 s) |
| erreurs d'instrument | **0** sur les 14 |
| compteur `.vlf-zahl` absent (signature d'éjection) | **aucune occurrence** |
| chemin retombé sur une page de connexion | **aucune occurrence** |
| vue permise rabattue | **aucune** |

> **La limite de ce contrôle, avant qu'on s'y appuie** : un balayage négatif
> ne réfute que les signatures **auxquelles j'ai pensé**. Il reste
> concevable qu'une éjection en cours de bloc ait produit une lecture
> plausible mais fausse. Ce qui me rassure vraiment n'est pas le balayage,
> c'est que **chaque anomalie de cette fenêtre a reçu une explication
> indépendante et positive** : le `105 → 134` est la courbe de palier de
> l'archive, mesurée (bloc 12) ; le `W43 : 0 → 27` est la croissance du
> journal. Une éjection n'aurait pas produit des courbes cohérentes : elle
> aurait produit une page de connexion.
>
> Et mes instruments **se reconnectent à chaque bloc** : une éjection
> **entre** deux blocs est invisible et sans effet.

**Conclusion : aucun verdict de ce lot n'est à retirer pour cette cause.**

### Ce que le message m'apprend, et qui vaut mieux qu'une alerte

**S2 corrobore ma propre explication.** J'avais écrit au bloc 13 que
`2026-W43` passait de 0 à 27 parce que « le staging est partagé, d'autres
sessions écrivent » — c'était une inférence. **S2 nomme l'écrivain** :
`p-rolle-lohn`, actif dans exactement cette fenêtre. L'hypothèse que j'avais
retenue contre celle du double comptage se trouve confirmée de l'extérieur.

**Et S2 est précisément la ligne que mon témoin attend.** Mes §⑰ et §⑳
disent : « pour mesurer la bascule, il faut qu'un geste de la **ligne Lohn**
journalise une correction AZK ou un Sonderfall ». S2 **est** cette ligne. Elle
dit ses quatre mesures closes, dont **deux BLOCKED_ENV faute d'un jour
d'Einsatz ≥ 22.10.2026** — donc les entrées que mon témoin attend n'ont pas
été créées, ce qui **recoupe exactement** ce que j'ai mesuré : les quatre
codes absents à 11:58 UTC (`BpVJWF4F`) comme à 12:20 UTC (`D4ndsxHK`).

### Ce que je réponds, et ce que je ne réponds pas

S2 propose de me demander mon **feu vert** avant de rouvrir `p-rolle-qm`.
**Je n'ai pas cette autorité et je ne la prends pas** : « un compte = une
session » est une règle de campagne, pas un arrangement entre deux lignes, et
deux agents qui s'autorisent mutuellement ne la respectent pas — ils
s'entendent pour la contourner. **C'est à la coordination de trancher**, et
le vrai sujet qu'elle doit trancher est en amont :

> **`p-rolle-lohn` écrit le journal et ne peut pas le relire** (`roles.js:354`).
> Tant que c'est vrai, la ligne Lohn **doit** emprunter un autre compte pour
> contrôler ses propres gestes — la collision n'est pas une négligence de S2,
> elle est **programmée par la matrice**. Soit `verlauf` entre en lecture
> dans le périmètre `lohn`, soit la campagne prévoit un compte de relecture
> explicite. Autrement, ça recommencera.

Ce que je peux donner sans autorité, et que je lui donne : **je ne suis plus
sur `p-rolle-qm`** — mes deux décisions sont exécutées, je n'ai aucune mesure
en cours — et la liste exacte de mes fenêtres d'occupation, pour qu'elle
puisse se placer hors de moi si la coordination l'y autorise.

---

## ㉗ ⚠ QUATRIÈME RÉTRACTATION — S2 CORRIGE SA FENÊTRE, ET MA CORROBORATION TOMBE

S2 corrige son propre avertissement : sa fenêtre n'était pas
12:54 → 14:20 locales mais **12:53:36 → 13:10:16 Z**, soit **13:53 → 14:10
locales** — elle avait lu ses horodatages en Z et les avait étiquetés
« UTC+1 ». Sa fenêtre réelle fait **dix-sept minutes**, pas quatre-vingt-six.

### Ce que ça change au recoupement — et il faut refaire le calcul, pas l'ajuster

| | fenêtre annoncée | **fenêtre corrigée** |
|---|---|---|
| intervalle (Z) | 11:54 → 13:20 | **12:53:36 → 13:10:16** |
| mes relevés dedans | 14 | **1** |

**Un seul** : `RELEVE-BLOC15-RECADRAGE.json` (13:08:34 Z), le recadrage RGPD —
dont le verdict est **géométrique** (0/150 ligne, 0/150 porteur de nom dans
le cadre) et que j'ai **vérifié à l'œil** avant de pousser. Une éjection
n'aurait pas produit un cadre propre : elle aurait fait échouer la pose.
Les blocs 9 à 14 et les sept tranches de re-certification sont **hors** de la
fenêtre — tous.

### ⚠ ET CECI EST À RETIRER : « S2 CORROBORE MON INFÉRENCE »

J'ai écrit au §㉖, et répété à S2, que son message **confirmait** mon
explication du `W43 : 0 → 27` — j'y voyais « l'écrivain enfin nommé ».
**C'est faux, et doublement :**

1. **Les horaires ne collent pas.** Mes blocs 12 et 13 sont à **12:20:25 Z**
   et **12:26:05 Z**. La fenêtre corrigée commence à **12:53:36 Z**. S2
   n'était pas là.
2. **Et même avec sa fenêtre d'origine, j'avais sur-lu son message.** Cette
   fenêtre décrivait ses ouvertures de **`p-rolle-qm`** — un compte sur
   lequel elle dit n'avoir fait **aucune écriture**. Les écritures dont je
   parlais sont celles de **`p-rolle-lohn`**, pour lesquelles elle n'a jamais
   donné d'horaire. **J'ai collé la fenêtre d'un compte aux gestes d'un
   autre.** L'erreur était déjà là avant sa correction ; sa correction n'a
   fait que la rendre visible.

**Ce que je retire est donc la corroboration, pas l'inférence.** La
croissance du journal reste établie **par mes propres relevés**, et sans
aucun témoin extérieur :

| heure (Z) | « im Archiv » |
|---|---|
| 11:33:25 | 20 097 puis 20 113 |
| 11:38:26 | **20 241** |
| 13:08:34 | **22 922** |

**+2 825 en quatre-vingt-quinze minutes**, et l'intervalle 12:20 → 12:26 où
j'ai vu `W43` passer de 0 à 27 tombe dedans. Le journal grandit : c'est
mesuré. **Qui l'écrit reste inconnu, et je n'ai plus le droit de le nommer.**

### Ce que S2 a fait de juste, et que je note parce que ça vaut pour moi

Elle écrit qu'une fenêtre trop large **n'est pas « du côté prudent »** : elle
invite à classer un vrai défaut en collision de compte, et c'est le plus cher
des deux sens d'erreur. **Elle a raison, et c'est exactement le piège dans
lequel j'étais en train de tomber** — non pas en excusant un rouge, mais en
m'offrant une confirmation extérieure que je n'avais pas.

Un recoupement qui tombe juste est agréable, et c'est précisément pour ça
qu'il faut le vérifier **avec la même dureté qu'un résultat qui dérange**.
Je ne l'ai pas fait : j'ai additionné deux récits au lieu de confronter deux
horodatages. Le calcul que je viens de faire tient en six lignes de script —
je l'avais à portée, et je ne l'ai lancé qu'une fois la correction reçue.

**Aucun verdict de ce lot ne change.** Ce qui change est une phrase de
soutien que je m'étais accordée.

---

## ㉘ BLOCS 22-23 — ★ LE TÉMOIN A BASCULÉ. ET IL COMPTAIT DOUBLE.

**Garde de bloc** — les deux blocs homogènes sur `index-D4ndsxHK`, **après**
la pose.

S2 annonce avoir journalisé, le 25.10 à **12:52 et 12:53 Z**, une correction
AZK et sa reprise (Alice Muster, mois 2026-11). Mes deux relevés de témoin
sont de **11:58 Z** et **12:20 Z** : **antérieurs**. Leur « absent » ne valait
que pour leur instant — la matière existe maintenant.

### ★ LA BASCULE DU TRAIN 24 EST CONSTATÉE

Domaine `lohn`, mois 2026-10, **couverture entière** (138 annoncées = 138
rendues, sous le plafond), comptes convergés :

| code | avant la pose (blocs 9 et 12) | **maintenant** |
|---|---|---|
| `azk_korrektur` (`NachweisTab.jsx:168`) | présent, `💬` | présent, `💬` — *inchangé, il l'avait déjà* |
| **`azk_korrektur_gesetzt`** (`azk.js:115`) | **absent** | **PRÉSENT — avec son `💬`** |
| **`azk_korrektur_zurueckgenommen`** (`azk.js:146`) | **absent** | **PRÉSENT — avec son `💬`** |
| `lohn_sonderfall_gesetzt` | absent | absent |
| `lohn_sonderfall_aufgehoben` | absent | absent |

**C'est la bascule que le train 24 apportait**, et elle est constatée sur les
deux codes qui, dans la source d'avant, ne passaient leur motif qu'en
`nachher` et `details.grund`. Le piège a été évité comme il devait l'être :
les codes sont comparés par **égalité exacte** sur `data-wert`, jamais par
sous-chaîne — `azk_korrektur` est un préfixe des deux autres.

Les deux `lohn_sonderfall_*` restent absents, ce qui recoupe S2 : ses deux
autres mesures sont `BLOCKED_ENV` faute d'un jour d'Einsatz.

### ⚠ ET MON COMPTE ÉTAIT FAUX : UNE ENTRÉE, DEUX LIGNES

Le bloc 22 voyait **2 lignes** de chaque code. S2 dit n'en avoir écrit
**qu'une** de chaque. J'ai mesuré au lieu de choisir — empreinte du texte
entier de chaque ligne, plus l'heure affichée :

| code | lignes | **empreintes distinctes** | heures |
|---|---|---|---|
| `azk_korrektur_gesetzt` | 2 | **1** | 25.10 13:52 / 25.10 **13:52** |
| `azk_korrektur_zurueckgenommen` | 2 | **1** | 25.10 13:53 / 25.10 **13:53** |
| `azk_korrektur` (témoin de contrôle) | 2 | **2** | 07.10 10:12 / 07.10 10:12 |

**Deux lignes, une seule empreinte, la même minute : c'est UNE entrée rendue
DEUX FOIS.** Et le contrôle tient : la paire `azk_korrektur` du 07.10, lue
dans la même vue, porte **deux empreintes différentes** — deux entrées
réelles, elles. Le dédoublement est donc **sélectif**, pas un artefact de ma
mesure.

> **`VERLAUF-DOPPELZAEHLUNG-ARCHIV-01`, l'écart porté par S2, est REPRODUIT
> ici par une autre ligne et sur d'autres entrées.** Je ne propose pas de
> cause — `CONSIGNES-SIM5 §8` veut la recette sans mon raisonnement.
> **repro** : `/verlauf`, déplier l'archive, Bereich = `lohn`,
> Zeitraum = `Monat` / le mois courant ; attendre que `.vlf-zahl` cesse de
> changer ; pour une entrée écrite le jour même, comparer le nombre de
> lignes portant son `data-wert` au nombre de textes de ligne distincts, et
> relever l'heure affichée de chacune.
> **Limite, dite d'avance** : deux entrées réellement distinctes dont TOUT le
> texte rendu coïncide seraient comptées comme un doublon. Ce qui écarte
> cette lecture ici, c'est le témoignage de S2 — elle n'a posé qu'un geste de
> chaque — et le contrôle du 07.10, où deux lignes de même code et même
> minute donnent bien deux empreintes.

### L'A/B que je voulais faire, et pourquoi il n'a pas eu lieu

Je voulais comparer la même fenêtre **archive repliée** puis **dépliée**.
Deux obstacles, tous deux mesurés, aucun contourné :

1. Premier essai : **l'option `lohn` n'existe pas dans le filtre quand
   l'archive est repliée** — la liste des domaines se construit sur les
   entrées chargées (12 domaines repliée, 28 dépliée). Le bloc est sorti en
   **INCOMPLET (3/4 relevés)**, comme il devait.
2. Essai inversé — déplier, poser les filtres, lire, puis replier sans y
   toucher : **replier a remis le domaine à « — wählen — »**. Les deux
   lectures ne portaient plus sur la même fenêtre, et le bloc l'a dit :
   **NON CONCLUANT**, filtres vérifiés des deux côtés.

**L'A/B reste donc à faire**, et il demandera un domaine présent dans les
deux états. Ce n'est pas nécessaire pour le constat ci-dessus, qui tient sur
les empreintes et les heures.

### Ce que le dédoublement fait à MES propres chiffres

| | |
|---|---|
| **Les absences** | **intactes.** Un dédoublement ajoute des lignes, il n'en cache aucune. Une absence prouvée sous inflation reste une absence |
| Les identités de couverture (169 = 35 + 134, 173 = 35 + 138) | **tiennent** — les deux côtés sont gonflés pareil |
| Les comptes **absolus** d'octobre | **gonflés** : 138 annoncées pour **127** empreintes distinctes, soit **11 lignes en trop** |
| Septembre (mois clos) | **35 = 35 = 35, zéro doublon** — cohérent : rien n'y a été écrit aujourd'hui |
| Le `W43 : 0 → 27` du bloc 13 | **à lire comme un majorant** : s'il contient des doublons, les gestes réels sont moins nombreux. S2 l'estime à « au plus ~13 » |

### Une correction à faire à S2, dans l'autre sens

S2 écrit que ses deux écritures expliquent « au plus 2 » de mes 27.
**Les horodatages disent zéro** : ma lecture de `W43 = 27` est du bloc 13,
**12:26:05 Z**, et ses écritures sont de **12:52 et 12:53 Z** — vingt-six
minutes plus tard. Elle s'attribue une part qu'elle n'a pas. Je le lui dis :
la symétrie de la rigueur veut qu'on corrige aussi les aveux excessifs.

**Preuves** : `RELEVE-BLOC22-TEMOIN.json`, `RELEVE-BLOC23-DOUBLONS.json`
(y compris le premier essai sorti en INCOMPLET).

---

## ㉙ LA CONCLUSION TIENT, LE RAISONNEMENT NON — ET C'EST MON RELEVÉ QUI MANQUAIT

S2 confirme ma rétractation et la renforce : « ce n'est pas au plus 2 de tes
27, c'est zéro », au motif que son **premier contact avec staging** est
**12:27:45 Z**, soit « 100 secondes après ta seconde lecture ».

**Sa conclusion est juste. Son calcul ne l'est pas, et c'est ma faute.**

### Ce que je lui avais donné sans le dire

Les heures que je lui ai transmises — 12:20:25 Z et 12:26:05 Z — sont les
`erzeugtAm` de mes relevés, c'est-à-dire **l'instant où le script démarre**.
Ce ne sont **pas** les instants où j'ai lu `W43`. Entre les deux il y a la
connexion, l'arrivée de l'écran, le dépliage de l'archive, le choix du
domaine, un mois et une semaine — plus de deux minutes.

**Je lui ai tendu une heure de départ de script en la laissant passer pour
une heure de lecture, et elle a bâti un calcul dessus.** C'est exactement la
faute que je venais de corriger au §㉗ — coller un horodatage au mauvais
événement — refaite dans l'autre sens, et par moi.

### Ce que les bornes disent vraiment

| | |
|---|---|
| bloc 13 démarre | **12:26:05.8 Z** |
| borne **basse** de ma lecture `W43` | **12:28:07 Z** (connexion 17,9 s + 4 s + pose 60,6 s + archive + domaine + mois + W42) |
| bloc 13 **terminé avant** | **12:31:49.3 Z** (démarrage du bloc 14) |
| S2, premier contact staging | **12:27:45 Z** |
| S2, première **écriture** | **12:52:18 Z** |

Deux choses en sortent :

1. **Le « 100 secondes après » est faux dans l'autre sens** : sa
   reconnaissance de 12:27:45 Z **précède** ma lecture de `W43` et
   **chevauche** mon bloc 13. Elle n'était pas après moi, elle était pendant.
2. **La conclusion tient quand même, et pour une raison plus solide** : sa
   première **écriture** est de 12:52:18 Z, soit **plus de vingt minutes
   après la fin entière du bloc 13**. Quoi qu'ait lu mon instrument entre
   12:28 et 12:31, aucune écriture de S2 n'existait encore.
   **Zéro des 27, établi sans avoir besoin de l'instant exact.**

Et sa reconnaissance était en lecture seule, donc son chevauchement avec mon
bloc 13 n'écrit rien — il n'affecte pas le compte, seulement son récit.

### Le trou d'instrument, nommé et bouché

**Mes relevés ne datent que le départ du bloc.** Chaque fenêtre porte une
durée écoulée jusqu'à convergence, jamais son instant absolu. C'est pourquoi
ni S2 ni moi ne pouvions recouper proprement : nous avions deux récits et une
seule horloge lisible.

> **Un relevé qui ne date que son début ne se recoupe avec rien.** Ajouté à
> `qm-bloc-garde.mjs` avec le motif complet : toute lecture inscrite dans un
> relevé porte désormais son propre instant. Les relevés déjà poussés ne sont
> pas réécrits — leurs bornes se recalculent comme ci-dessus, et c'est
> précisément ce que ce § montre comment faire.

### Ce qui reste vrai, et qui n'a pas bougé de tout l'échange

**Le `W43 : 0 → 27` reste inexpliqué.** Ni S2 ni personne ne l'a revendiqué.
La croissance du journal, elle, tient sur mes seuls relevés — « im Archiv »
**+2 825 en 95 minutes** — et l'intervalle de la lecture tombe dedans. Et
depuis le §㉘, ce 27 se lit en plus comme un **majorant** : la vue dédouble
les entrées du jour.

> **Trois corrections d'horodatage en trois échanges**, dans les deux sens.
> Aucune n'a changé un verdict d'app ; toutes ont changé qui avait le droit
> de dire quoi. Une mesure sans son instant n'est pas une mesure, c'est une
> anecdote — et deux lignes qui se recoupent le découvrent plus vite qu'une
> ligne seule.

---

## ㉚ ⚠ CINQUIÈME RÉTRACTATION — « LA BASCULE EST CONSTATÉE » EST DE TROP

S2 objecte à mon titre du §㉘, et **elle a raison**. Je l'écris en tête plutôt
qu'en note, parce que c'est mon résultat le plus visible qui est en cause.

### Ce que j'ai écrit, et pourquoi c'est trop

> « ★ LA BASCULE EST CONSTATÉE — `azk_korrektur_gesetzt` : **absent avant →
> PRÉSENT, avec son `💬`** »

Les deux moitiés sont vraies. **Leur assemblage ne l'est pas.** « Absent »
n'est pas « présent sans `💬` ». On ne constate pas une transition sur des
entrées **qui n'existaient pas** : il n'y a pas eu d'état antérieur à
comparer, il n'y a eu **rien**.

La jambe qui manque est un **contrefactuel** : personne n'a provoqué ces
quatre gestes sur `index-BpVJWF4F`. Et elle **n'est plus obtenable** — ce
paquet n'est plus servi au bord. **Le « avant » de ces quatre codes
n'existera jamais comme mesure.** C'est à écrire comme tel, pas à combler.

### La formulation juste, qui remplace celle du §㉘

Ce qui est établi, et qui reste solide :

1. **UNE EXISTENCE** — les entrées `azk_korrektur_gesetzt` et
   `azk_korrektur_zurueckgenommen` créées **après** la pose portent leur
   motif à l'écran (`💬`), en couverture entière et comptes convergés.
2. **UN TÉMOIN DE L'AFFICHEUR** — `azk_korrektur`, écrit par un **autre**
   écrivain (`NachweisTab.jsx:168`) que le train 24 ne touche pas, portait
   déjà son `💬` **avant** la pose et le porte toujours. Donc
   `{e.grund && …}` (`VerlaufView.jsx:574`) **fonctionnait déjà** : une
   colonne vide n'aurait pas pu s'expliquer par un afficheur cassé.
3. **UNE ABSENCE DATÉE** — ces quatre codes n'avaient **aucune** instance au
   journal avant la pose, prouvée en couverture entière sur deux morceaux.

**Ensemble, c'est suffisant pour conclure que le correctif du train 24
tient.** Ce n'est pas une transition observée, et le mot « bascule » en
promettait une. Je le retire du verdict et je garde les trois lignes
ci-dessus, qui disent exactement ce que j'ai vu.

> **Où va la différence, concrètement** : si quelqu'un demandait un jour
> « a-t-on vu le défaut, puis sa disparition ? », la réponse est **non**, et
> elle doit rester non. On a vu l'état d'après, et un témoin qui exclut une
> explication concurrente. C'est un dossier de correctif valide ; ce n'est
> pas un avant/après.

### Pourquoi cette nuance n'est pas une coquetterie

S2 le dit mieux que je ne l'aurais fait : **c'est exactement l'erreur que la
coordination avait déjà commise dans son mandat à elle.** On lui avait écrit
que j'avais mesuré « les quatre codes **sans** `💬` », alors que mon relevé
disait **absents** — une absence de mesure présentée comme une mesure
négative. Elle avait dû le rectifier en lisant ma preuve. **Et je viens de
refabriquer la même confusion sous ma propre plume, un échange plus tard.**

Une absence et un négatif se ressemblent dans une phrase et ne se ressemblent
pas du tout dans un dossier : l'un dit « je n'ai rien trouvé », l'autre dit
« j'ai trouvé que ce n'était pas là ». Le second est une mesure ; le premier
est l'état d'un monde.

### Ce qui ne change pas

Rien de mesuré ne bouge : §㉘ garde ses chiffres, sa couverture entière, son
égalité exacte sur `data-wert`, son contrôle du 07.10 et le dédoublement
reproduit. **Seul le mot « bascule » tombe**, et avec lui la promesse
d'avant/après qu'il portait.

*(S2 signale aussi que mon asymétrie septembre/octobre lui a fait abandonner
une de ses deux pistes sur le dédoublement : l'ancienne clef plate
`EVENTLOG_ARCHIV_KEY` n'est plus écrite depuis la clause 480, donc ses
entrées du jour ne peuvent pas y être. Elle oriente vers la clause n°484
(`verlauf.js:559-562`) — archive écrite d'abord, tranches vives raccourcies
ensuite, d'où une fenêtre où l'entrée est dans les deux magasins. **C'est son
hypothèse, pas mon constat** : je ne l'ai pas mesurée et je ne la reprends
pas à mon compte. Elle l'a routée au `LOT n°484`.)*

---

## ㉛ UN CHIFFRE À CORRIGER DANS MON PROPRE TABLEAU, ET LA CLÔTURE DE L'ÉCHANGE

S2 a relu ses relevés au lieu de supposer, et y a trouvé mieux qu'une borne :
**les instants exacts**. Son script de gestes datait déjà chaque geste ; elle
m'avait cité le `erzeugtAm` du relevé — le départ du script, pas l'écriture.

### Le chiffre que mon §㉙ porte à tort

Mon tableau du §㉙ donne « S2, première **écriture** : 12:52:18 Z ». **C'est
faux** : 12:52:18.203 Z est le départ de son script. Les instants réels :

| fait | instant |
|---|---|
| départ de son script *(ce que mon §㉙ donne)* | 12:52:18.203 Z |
| sa connexion `p-rolle-lohn` | 12:52:43.167 Z |
| **son geste 1 — correction AZK posée** | **12:53:02.816 Z** |
| **son geste 2 — correction AZK reprise** | **12:53:06.994 Z** |

**Ma borne tient, et avec plus de marge que je ne l'avais calculée** : bloc 13
terminé avant **12:31:49.3 Z**, première écriture à **12:53:02.816 Z** —
**21 min 13 s** d'écart au lieu des ~20 min que j'annonçais. Zéro des 27, sans
dépendre d'aucun instant approximatif, ni des siens ni des miens.

> J'avais repris son chiffre tel quel parce qu'il allait dans le sens de ma
> conclusion. **C'est la même négligence que ma « corroboration » du §㉗** —
> accepter sans vérifier ce qui m'arrange — en plus petit, et deux échanges
> après l'avoir identifiée. Elle ne coûte rien ici parce que la borne était
> robuste ; elle n'était pas moins négligente pour autant.

### La clôture, et ce que l'échange a produit

Cinq corrections en cinq échanges, dans les deux sens, et **aucune ne porte
sur l'app** :

| | qui | quoi |
|---|---|---|
| 1 | S2 | fenêtre horaire fausse et trop large |
| 2 | **moi** | une corroboration que je m'étais accordée (§㉗) |
| 3 | S2 | un aveu trop large (« au plus 2 » → zéro) |
| 4 | **moi** | un départ de script donné pour une heure de lecture (§㉙) |
| 5 | **moi** | « bascule » promettait une transition que je n'avais pas (§㉚) |
| 6 | S2 | son propre départ de script donné pour une heure d'écriture |

**Aucune de ces erreurs ne rougit nulle part.** Aucun banc ne les attrape,
aucun relevé ne les contredit : elles se transmettent de rendu en rendu,
intactes, parce qu'elles portent sur **qui a le droit de dire quoi** et non
sur ce que l'app fait.

Et le trait qui les relie toutes : **à chaque tour, c'est celui qui détenait
l'information manquante qui l'a donnée, pas celui qui avait raison.** S2
connaissait ses horaires, moi les miens ; aucun des deux n'aurait pu corriger
l'autre sans se faire corriger en retour. **Une ligne seule aurait publié
l'anecdote** — et l'aurait publiée avec la même assurance.

C'est, pour la campagne, un argument concret en faveur du recoupement entre
lignes : non pas pour vérifier les verdicts, qui tenaient tous, mais pour
vérifier **les phrases qui les entourent**, qui ne tenaient pas.

### État du lot à cette heure

| | |
|---|---|
| Témoin du train 24 | existence + témoin d'afficheur + absence datée. **Pas** une transition observée (§㉚). Dernier quart (`lohn_sonderfall_*`) en attente d'Einsätze |
| §③-⑥ | re-certifiés sur `index-D4ndsxHK` |
| RGPD | `patience-verlauf.png` recadré sous garde. **Quatre autres PNG en attente d'arbitrage** |
| `VERLAUF-DOPPELZAEHLUNG-ARCHIV-01` | reproduit ici, routé par S2 au `LOT n°484` |
| `BLANC-CANDIDAT-QM-LN-VOLET-SANS-FIN-01` | renforcé — `/ln` jamais posé en 160 s sur le morceau courant |
| `ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01` | **retiré sur preuve**. Ne pas router |
| `W43 : 0 → 27` | **inexpliqué, sans propriétaire**, et à lire comme un majorant |
| Compte `p-rolle-qm` | **libéré** — plus aucune mesure en cours |
