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
