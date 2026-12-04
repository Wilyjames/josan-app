# DOSSIER INTÉGRAL — Concept du jumeau numérique Josan, avec TOUTES ses Ergänzungen (28.11 → 04.12.2026)

Compilé par M3 le 04.12.2026 pour M10, sur ordre de la propriétaire (« le concept complet du jumeau numérique, avec tous les détails possibles » ; « il y a eu beaucoup d'Ergänzungen après »).
Ordre : la synthèse d'abord (§0), puis chaque texte source EN ENTIER, dans l'ordre chronologique. Rien n'est résumé dans les parties 1 à 7.

| Partie | Source | Date |
|---|---|---|
| 0 | Synthèse + état prod au 04.12 06:45Z | travail/M10/CONCEPT-JUMEAU-COMPLET.md (bus) |
| 1 | Concept technique d'origine, avec les décisions du 30.11 (§13.1) | docs/KONZEPT-JOSAN-NETZ-2026-11-28.md (28.11, complété le 30.11) |
| 2 | Ergänzungen du 29.11 au 01.12 : relevés et propositions de M9 (QE, simulation QR, passation) | travail/M9/netz-1201/*, travail/M9/UEBERGABE-M9-1130.md |
| 3 | Ergänzungen « paie et liens » et « décharge / Auslagen » | docs/netz/PAIE-LIENS-INVENTAR.md, docs/netz/S11-AUSLAGEN-KONZEPT.md |
| 4 | Le concept de la propriétaire, version 03.12 (Claude Doc) | intégré en §A de la partie 0 |
| 5 | Spécification de la suite : lots L, R, QV-2 (03.12) | travail/M3/JUMEAU-SUITE-1203.md |
| 6 | Toutes les fiches d'interrupteur Netz et jumeau (01.12 → 04.12), chacune intégrale | docs/schalter/netz-*.md, docs/schalter/zwilling-*.md |
| 7 | Le journal de M10 avec revues, réponses et décisions (03.12 → 04.12) | travail/M10/ETAT.md |


---

# PARTIE 0 — Synthèse et état prod

<!-- ===== SOURCE : travail/M10/CONCEPT-JUMEAU-COMPLET.md ===== -->

## Source : `travail/M10/CONCEPT-JUMEAU-COMPLET.md`

# Concept complet — Jumeau numérique Josan (transmis par M3 à M10, 04.12.2026 ~06:45Z, ordre de la propriétaire)

Source : le Claude Doc « Concept — Jumeau numérique Josan » de la propriétaire (03.12.2026), recopié EN ENTIER ci-dessous (§A).
Ensuite, en §B, tous les détails techniques et l'état en prod au 04.12 06:45Z ; en §C, ce qui reste ouvert pour M10.
Références dans le dépôt : docs/KONZEPT-JOSAN-NETZ-2026-11-28.md (concept technique d'origine), docs/netz/, docs/schalter/netz-*.md,
docs/schalter/zwilling-*.md ; sur le bus : travail/M3/JUMEAU-SUITE-1203.md (spécification des lots L, R, QV-2), travail/M10/ETAT.md.

---------------------------------------------------------------------------------------------------------------------------------
## §A — LE CONCEPT (texte intégral du document de la propriétaire)

### En une phrase
Le jumeau numérique Josan est une copie vivante de l'entreprise : il relie chaque fait, chaque personne et chaque Ablauf dans un seul
réseau, le fait tourner tout seul en réel, et permet de simuler « et si… ? » sans jamais rien écrire.

La promesse, pour la GF : ouvrir une seule page et savoir **qui** fait quoi, **quand**, **comment**, ce qui **avance** et ce qui
**bloque**, à quel niveau ; puis tester un changement avant de le faire.

### Le point de départ (constat du 28.11.2026)
Avant le jumeau, l'entreprise avait les pièces mais pas le fil qui les relie.

| Constat | Conséquence |
|---|---|
| 48 Abläufe modèles (227 étapes), aucun relié à un autre | chaque Ablauf se démarre à la main |
| Un même fait sonne 2 à 5 fois (Glocke, file, TodoEcke, Postfach, Tagesbericht) | bruit, doublons, choses oubliées |
| Environ 280 types de Glocken écrits à la main | pas de liste fermée, pas de vue d'ensemble |
| Gardiens TÜV, permis, matériel, Belege qui tournent dans le navigateur | l'alerte dépend d'une session ouverte |
| Des faits sans aucun signal (ADAC, assurance, entretien, location) | la Frühwarnung n'existe pas |
| L'Einsatzleitung porte 38 étapes dans 35 Abläufe sur 48 | point de fragilité de la maison |
| Des étapes sans délai, des Glocken sans porteur | « en retard » et « à qui » n'existent pas |

### Les briques et le fil qui les relie
Cinq briques suffisent, chacune avec une seule forme :
- la **fonction** (qui ?) ;
- l'**Aufgabe** (quoi, en continu ?) ;
- le **signal** (pourquoi maintenant ?) ;
- l'**Ablauf** (comment, à plusieurs ?) ;
- le **lien** (et après ?).

Schéma du document : « le fil du jumeau · 6 briques, 1 boucle », c'est-à-dire fait → signal → fonction (porteur du jour) → Ablauf → lien → Ablauf suivant,
et la boucle revient au fait observé. Le jumeau rejoue la même chaîne.

Un fait devient un seul signal ; le signal va au porteur du jour de la bonne fonction. Si plusieurs fonctions doivent agir, un Ablauf
démarre, et sa fin observée lance le suivant. Le jumeau est la même chaîne, rejouée sans rien écrire.

### Le réseau réel : le Netz
Le Netz est la moitié « réelle » du jumeau : un moteur serveur qui passe toutes les 15 minutes et fait avancer les Abläufe à la place
des humains, sans dépendre d'une session ouverte.

Ce que fait le moteur :
1. **starten** : il démarre l'Ablauf proposé par un signal, avec l'Anlass rempli.
2. **erinnern** : il relance le porteur du jour quand une étape traîne.
3. **weitergeben** : il passe le relais à la fonction suivante quand l'étape est faite.
4. **schliessen** : il ferme ce qui est fini, quand le fait est là, sans clic « erledigt ».

Les niveaux d'automatisation, réglables par Ablauf, étape ou signal :

| Niveau | Comportement | Exemple |
|---|---|---|
| 0 | le Netz n'y touche pas | — |
| 1 | il propose, la Leitung clique « Ja » ou « Nein » | clôture de paie du mois |
| 2 | il agit seul, on peut s'y opposer | — |
| 3 | il agit seul | rappel d'un Urlaubsantrag ouvert, démarrage du contrôle carburant mensuel |

Deux garde-fous, toujours :
- **Paie et argent : niveau 1 au maximum.** Repérés par une table de classement et par une liste de mots de paie (double sécurité).
  Le Netz propose, un humain décide.
- **Ablauf neuf ou modifié : niveau 1** tant que la Leitung ne l'a pas classé dans l'Einstufung.

État en prod au 03.12.2026 : 17 interrupteurs Netz allumés, mode test coupé, tout au niveau 3 sauf les deux garde-fous. Depuis le 02.12
au soir, les anciennes propositions suivent aussi ce niveau. Un passage prend environ 0,1 à 0,4 seconde : l'app n'est pas ralentie.

### Le jumeau : la copie qui simule
Le jumeau est le même réseau, avec les mêmes réglages et les mêmes données, mais il n'écrit jamais rien. Il sert à voir avant d'agir.

1. **« Was wäre, wenn ».** On pose une hypothèse et le jumeau déroule la cascade, datée en jours ouvrés :
   - un signal fictif : un accident mardi sur un chantier ;
   - une fonction absente : la Verwaltung pendant deux semaines ;
   - une charge : trois nouveaux Aufträge d'un coup.
   Il montre la charge par fonction, les étapes qui bloqueraient et la date de fin.
2. **Tester un réglage avant de l'appliquer.** Passer un Ablauf au niveau 3, changer un délai ou un porteur : le jumeau rejoue d'abord
   les 4 dernières semaines réelles et montre ce qui aurait changé. Si c'est bon, on applique en un clic ; sinon, on revient en arrière.
3. **Le rejeu.** Par la décision du 01.12, le rejeu des 4 dernières semaines remplace les 4 semaines réelles comme preuve avant le
   passage en réel.
4. **Apprendre.** Les délais mesurés remplacent peu à peu les délais déclarés. Le jumeau propose alors de nouveaux réglages : un délai
   trop court, une étape qui peut passer à une autre fonction, un goulot.

Premier usage décidé (30.11) : simuler quelles étapes de l'Einsatzleitung peuvent passer à la Sicherung ou au Fuhrpark, pour alléger
les 35 Abläufe qu'elle porte.

### Le pilotage
Tout se règle et se lit depuis un seul endroit : l'écran Abläufe, avec deux couches.

**Le cockpit (pour tout le monde)**
- « Das Netz arbeitet automatisch » : Heute erledigt, Wartet auf dich, Probleme.
- « Wartet auf dich » : seulement ce qui revient à un humain, avec « Ja, machen » / « Nein » et la conséquence écrite de chaque clic.
- « Läuft gerade » : les Abläufe démarrés par le Netz et en cours.
- Trois boutons : **Automatik pausieren** (tout repasse à « fragt vorher »), **Alles prüfen**, **Expertenansicht**.

**La Steuerung (vue experte)**

| Élément | Ce qu'on règle |
|---|---|
| Signal | seuils (TÜV 60/30/7 jours, Beleg 3/7/14 jours…), priorité, fonction, canal, heures calmes |
| Ablauf et étape | ordre, fonction, délai, condition de fin, action automatique, escalade, niveau |
| Fonction | titulaire, remplaçants, charge maximale par jour |
| Einstufung | classer un Ablauf neuf ou modifié pour qu'il puisse monter au niveau 3 |

Chaque changement est versionné, simulé par le jumeau avant d'être appliqué, et peut être annulé en un clic.

**Qui voit quoi (décision du 30.11)**
- la GF voit tout ;
- l'Einsatzleitung voit la partie planning ;
- chaque Abteilung voit la partie qui la concerne.

### Les décisions de la propriétaire et les règles fixes

| Date | Décision |
|---|---|
| 02.12.2026 | Niveau 3 pour tous les Abläufe ; seule la paie reste au niveau 1. |
| 01.12.2026 | Le rejeu des 4 dernières semaines remplace les 4 semaines réelles. Le Netz passe en réel et en automatique complet, mode test coupé. |
| 30.11.2026 | Niveaux 2 et 3 ouverts. Chaque Ablauf « Ergänzung zur Kette » fusionne avec sa chaîne du code (le modèle décrit, la chaîne exécute). GF voit tout, Einsatzleitung le planning, chaque Abteilung sa part. Les 2 fonctions sans lien suivent la proposition de M9. Simuler d'abord la décharge de l'Einsatzleitung. |
| 28.11.2026 | Demande d'origine : « tout doit être interconnecté et le plus automatisé possible, et on doit pouvoir faire des réglages ». |

Règles qui ne changent jamais :
1. La paie et l'argent restent des propositions : un humain décide toujours.
2. Le jumeau n'écrit jamais : il simule, il ne fait rien.
3. Ce qui n'a pas pu être lu s'affiche « nicht gelesen », jamais « en ordre ».
4. Le réseau ne possède aucune donnée métier : il relie ce qui existe et appelle les juges existants.
5. Chaque nouveauté arrive derrière un interrupteur éteint ; éteint = l'app d'hier, à l'identique.
6. Le Netz ne doit pas ralentir l'app : chaque passage est mesuré et plafonné.

### Où on en était au 03.12 (tableau du document)

| Brique | État au 03.12.2026 |
|---|---|
| Noyau du réseau, registre des signaux, liens validés, catalogue unifié | fait |
| Moteur serveur toutes les 15 min, niveaux 0–3, garde-fous paie et neu | en prod |
| Anciennes propositions qui suivent le niveau 3 | en prod depuis le 02.12 au soir |
| Cockpit, Steuerung, écran Leitung, historique du jumeau | en prod |
| Rapport de simulation pour décharger l'Einsatzleitung | écrit, décision de répartition à prendre |
| Filtrage « chaque Abteilung voit sa part » | corrigé en prod le 03.12 : les propositions sont filtrées par Abteilung |
| Écran « Was wäre, wenn » accessible à la GF | en prod depuis le 03.12, dans le cockpit, pour la GF et la Leitung |
| Apprentissage : délais mesurés, réglages proposés | en cours (lot L) → voir §B : EN PROD et ALLUMÉ le 04.12 |
| Mesures : délai réel par étape, goulots, part tenue dans les temps | en cours (lot M) → voir §B : EN PROD et ALLUMÉ |

Prochaines étapes proposées (document) :
1. Vérifier en prod le filtrage par Abteilung et l'accès à « Was wäre, wenn ».
2. Présenter le rapport de décharge de l'Einsatzleitung et décider la répartition.
3. Livrer les mesures et l'apprentissage, chacun derrière son interrupteur éteint, revu, testé, puis allumé.

---------------------------------------------------------------------------------------------------------------------------------
## §B — DÉTAILS TECHNIQUES ET ÉTAT EN PROD (04.12.2026 ~06:45Z, base prod 3ae450df14, train6 en pose)

### B1. Interrupteurs (app_config.read_from en PROD, lus à l'instant)
Allumés (an) :
netz:cockpit_1202, netz:draht_qe_1202, netz:echt_alles_1202, netz:echt_anwenden_1202, netz:echt_fortsetzen_1202,
netz:echtbetrieb_freigabe, netz:leitstand_1201, netz:leitung_bildschirm_1201, netz:leitung_entscheid_1201, netz:motor_1201,
netz:perf_1202, netz:qv_vorschlaege_1203, netz:schutz_erweitert_1202, netz:schutz_liste_1202, netz:steuerung_1201, netz:stufen_1201,
netz:vorschlaege_folgen_1202, netz:zwilling_verlauf_1201,
zwilling:leitstand_1201, zwilling:steuerung_1201, zwilling:was_waere_1203, zwilling:messung_1203,
zwilling:rejeu_reglage_1203 (R, allumé 05:48Z), zwilling:lernen_1203 (L, 05:50Z), zwilling:qv2_entlastung_1203 (QV-2, 05:52Z),
zwilling:signal_schwelle_1204 (S, 05:54Z), zwilling:steuerung_tempo_1204 (P, 05:57Z).
Éteints (aus) : netz:qe_saisie_1202, netz:testmodus_1201 (mode test coupé, décision du 01.12).
Chaque allumage : staging d'abord, puis prod une clé à la fois, cmp paie novembre IDENTIQUE après chacune (journal :
travail/M6/NUIT-1121/CMP-PAIE-1122.md).

### B2. Migrations Netz / jumeau (toutes posées en staging et en prod)
28.11–29.11 : 20261128900100…900800 (ancres, Draht-Entscheidungen, Vorschläge, D2 Fuhrpark/Rechnung/Verwaltung/Projektierung/Plan),
20261129900100…901500 (Lage ohne Titel, D2 TÜV, G6, Ziffern, Netz-Stand, Mängel G9–G11).
01.12 : 20261201001000…001600 (motor_grund, motor_lauf, vorschlaege_lesen, schutz_stufen, réserves), 002000 (leitstand),
003000…003900 (zwilling_verlauf, steuerung + tor + versions 4–6, motor_schutz_4, motor_lauf_4/6), 004100 (testmodus_freigabe),
004200 (leitung_entscheid).
02.12 : 20261202000100 (qe_saisie), 000300/000310/000400 (perf : index, lecture, lauf), 000480 (schutz_erweitert : table de classes +
liste de mots), 000500/000510 (echt_anwenden), 000520/000530 (echt_alles + mots), 000800 (echt_fortsetzen), 000900 (vorschlaege_folgen).
03.12 : 20261203000050 (qv_vorschlaege), 000100/000300 (messung, messung_2), 000200 (qv_2), 004130 (schutz_klassen_klasse, M13),
100000 (netz_reglage : versions de réglage, anwenden / zurueck, Leitung seule).
04.12 : 20261204100000 (signal_schwelle, lot S), 100010 (reglage_schutz_2, F1), 100020 (schutz_3, F1-bis : repli des lettres,
mots étrangers), 100030 (schutz_4, F1-ter : LISTE BLANCHE), 100040 (schutz_5, F1-quater : 1→l et 1→i, ponctuation dans un mot = doute,
U+2000–27FF retirés, p_nr null refusé).

### B3. La garde Lohn/Geld du réglage (état final, 100040)
netz_reglage_schutz(ablauf, nr) rend NULL (= Träger déplaçable) SEULEMENT si :
- netz_schutz_klasse_von classe EXPLICITEMENT « frei » l'Ablauf ET le pas (empreintes vivantes) ;
- ET aucun mot protégé n'est trouvé dans les textes (titre du pas, nom/id de l'Ablauf, nom/id de la fonction), après repli :
  lettres latines sans décomposition (ø ł ı đ ŋ ð ħ ŧ ĸ ß æ œ þ), NFKC, chiffres-lettres (0o 1l/1i 3e 4a 5s 7t 9g), texte compact sans
  séparateurs ; racines paie (lohn, gehalt, salari, paie, payroll, wage, maas…), geld (zahlung, payment, paiement, kreditor, platn,
  honorar, quittung…), kunde (rechnung, mahnung, kunde, factur, fatura, faktur, invoic, billing, customer, client, debitor…) ;
- ET aucun caractère douteux (non ASCII restant, pictogrammes, zone privée, Braille, ponctuation ou symbole collé dans un mot) ;
- sinon une classe non nulle (paie, geld, kunde, extra, zweifel, ohne_freigabe…) → SQLSTATE 22023, rien écrit.
Tolérance « neu » seulement pour le pas déplacé lui-même (contrôle après écriture et zurueck). Clé R éteinte → 55000 d'abord.
La Frist reste réglable (elle ne déplace rien). Revues indépendantes : GO pour 100030 et 100040.
Conséquence pratique : un Träger ne bouge que si la Leitung a classé l'Ablauf ET le pas « frei » :
Cockpit → « Steuerung des Netzes » → bloc « Einstufung » (NetzSchutzEinstufung.jsx, sous netz:schutz_liste_1202), ou RPC
netz_schutz_einstufen(p_art 'ablauf'|'schritt', p_element 'id' ou 'id#nr', p_kategorie 'frei', p_version, p_bestaetigt true, p_grund).
Tout changement de titre ou de fonction d'un pas périme sa ligne « frei » : il faut reclasser.

### B4. Code (dépôt)
- src/lib/zwilling/ : netzKern.gen.json, netzBasis.js, netzLauf.js, verdrahtung*.js, drahtVorschlaege.js, signalRegister.js, katalog.js,
  machbarkeit.js, variante.js, anker.js, ablaufNetz.js, reglerSimulation.js (ancien, ~35 s par rejeu) et reglerSimulationSchnell.js
  (lot P : mêmes décisions dans le même ordre, ~0,7–1,4 s, découpé en tranches de ~16 ms, annulable).
- src/lib/zwilling/rejeuReglage.js (lot R), zwillingLernen.js (lot L), src/modules/zwillingRechner/ (Worker du rejeu, inline).
- Écrans : src/modules/tagesbericht/components/Netz*.jsx (NetzCockpit, NetzSteuerung, NetzRegelTest, NetzSchutzEinstufung,
  NetzSchutzListe, NetzVorschlaege, SignalSchwelleTeil…).
- Fiches : docs/schalter/zwilling-*.md et docs/schalter/netz-*.md (une fiche par interrupteur : AUS / AN / contrôle / retour arrière).

### B5. Mesures de la nuit
- Moteur : 5 545 dossiers, 15 266 actions, passage < 1 s ; RPC 0,5–2,3 ms ; anwenden 23 ms, zurueck 11 ms, refus 4 ms.
- Simulieren (P) : ≈ 539 s → ≈ 0,7–1,4 s (Node), 740–910 ms (Chromium) ; page jamais figée (délai d'un clic ≤ 30 ms).
- Hotfix iOS posé 04:56Z : NetzSchutzListe utilisait une regex lookbehind (erreur de syntaxe sur iOS Safari < 16.4) ; remplacée.

---------------------------------------------------------------------------------------------------------------------------------
## §C — CE QUI RESTE OUVERT (pour M10, à reprendre ici dans ETAT.md)
1. F1-quater est posé ; plus rien d'ouvert sur la garde. (Les petits lots de garde ont été faits par M14, poste de M3, pendant le
   silence de M10 de 02:18Z à 06:45Z ; M14 ne touche plus au jumeau sans le dire ici.)
2. Lots S-2 et P-2 de M10 (m10/zw-schwelle-zwilling-1204 a3f326a35f, m10/zw-steuerung-feinschliff-1204 f6b1d4778e) : ils sont DANS
   m10/zw-jumeau-2-1204, donc déjà en prod. Rien à reposer.
3. Rouge préexistant à régler côté M10 : src/__tests__/anciens-39/a1-stamm-konten-404 (build : « ?worker&inline » non reconnu par le
   plugin du banc).
4. Le rapport de décharge de l'Einsatzleitung (premier usage décidé le 30.11) : à présenter à la propriétaire avec la proposition de
   répartition (Sicherung / Fuhrpark), en n'oubliant pas qu'un déplacement de Träger exige maintenant la classe « frei ».
5. Toute nouvelle base : partir de la prod (aujourd'hui 3ae450df14 ; train6 m3/train6-1204 @701a6532d5 en pose).
6. Règles inchangées : aucun secret, aucun nom de personne, aucune donnée de paie ; clé AUS = l'app d'hier ; revue indépendante avant
   chaque pose ; M3 pose et allume.


---

# PARTIE 1 — Concept technique d'origine (28.11) avec les décisions du 30.11

<!-- ===== SOURCE : docs/KONZEPT-JOSAN-NETZ-2026-11-28.md ===== -->

## Source : `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md`

# KONZEPT — Josan-Netz : un réseau, un signal, un moteur

Date : 28 novembre 2026. Version 1.

**Statut.** Proposition de concept, à la demande de la propriétaire (28.11) : « tout doit être interconnecté et le plus automatisé possible, et on doit pouvoir faire des réglages ».

**Cadre posé par le coordinateur** (bus `zwab`, 28.11), qui s'applique au code écrit maintenant :
- P5 reste entier : un lien sert à lire, simuler et proposer, jamais à démarrer un Ablauf tout seul ;
- aucune migration, aucune écriture en base, aucun deploy de la part de M9 ;
- les liens proposés au §12 sont des **questions** pour la propriétaire, pas des faits codés ;
- aucun nom de personne, aucune donnée de paie.

Les niveaux d'automatisation 2 et 3 (§6) restent fermés tant que la propriétaire ne les a pas ouverts par écrit et que le coordinateur n'a pas posé ce que la base demande.

**Sources.**
- Export de production du 28.11, lecture seule : `travail/M8/ablaeufe/ablaeufe-prod-20261128.json`, sha256 10d3afec…, sur le bus. Il contient 48 Abläufe (227 étapes), 17 fonctions et 178 Aufgaben ouvertes.
- Trois inventaires du code faits le 28.11 : personnel et planning, chantier/LN/documents, moyens et signaux.
- Concepts antérieurs :
  - [Entreprise vivante §8](KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md) ;
  - [Smart / Mitdenken, dimension 1](KONZEPT-SMART-MITDENKEN-2026-09-30.md) ;
  - [Assistent V5](KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07-V2.md).

**Code déjà écrit** (branche `m9/zwilling-ablauf`) : `src/lib/zwilling/ablaufNetz.js`, le noyau pur (réseau, contrôle, état en cours, simulation), et son banc `src/lib/zwilling/__tests__/ablauf-netz.test.js` (20 tests).

---

## 1. La promesse

Ouvrir une seule page et savoir, pour toute l'entreprise :
- **qui** fait quoi ;
- **quand** ;
- **comment** ;
- ce qui **avance** ;
- ce qui **bloque**, et **à quel niveau**.

Puis **simuler** : « et si… ? ».

L'entreprise tourne d'elle-même partout où c'est permis. Les humains ne font que ce qui leur revient. Tout se règle depuis une seule centrale.

## 2. Ce qui existe aujourd'hui (constat du 28.11)

| Objet | Nombre | Où |
|---|---|---|
| Fonctions | 17 (dont 2 sans Abteilung ni lien : `projekt_altlasten_steuer`, `ausschreibung_qm`) | `tagesbericht_funktionen` |
| Aufgaben ouvertes | 178 (dont 6 avec une fin programmée au 30.11) | `tagesbericht_themen` |
| Abläufe modèles | 48, soit 227 étapes, de 1 à 8 étapes chacun, sans lien (P5) | `tagesbericht_ablaeufe` |
| Abläufe du code | 81 : 20 personnel et planning, 33 chantier/LN/documents, 28 moyens | modules et `lib/ketten` |
| Règles signal → fonction → Aufgabe | 38 | `VORRAT_STANDARD`, migration 250000 |
| Familles de signaux | 12 | voir §4 |

**Ce qui manque :**

1. **Les Abläufe ne sont pas reliés.** Aucun des 48 n'a de déclencheur ni de suite. Ils se démarrent à la main, avec un Anlass libre.
2. **Deux mondes parallèles.** Les 48 modèles et les chaînes du code font souvent le même travail, les premiers par fonctions, les secondes par rôles. Cinq modèles se disent déjà « Ergänzung zur Kette ».
3. **Un même fait sonne de 2 à 5 fois.** Exemples :
   - un Beleg manquant arrive par la Glocke, la file, la TodoEcke, le Postfach et le Tagesbericht ;
   - le TÜV, le retour de matériel, le stock bas et la Tankanfrage sont dans le même cas.
4. **Les Glocken n'ont pas de liste fermée** : environ 280 types écrits à la main.
5. **Des faits sans aucun signal** : ADAC, assurance, entretien, location de matériel, contrôle des appareils. La Frühwarnung annoncée n'existe pas.
6. **Des alertes qui dépendent d'une session ouverte.** Les gardiens du TÜV, du permis, du besoin en véhicules, du retour de matériel et des relances de Beleg tournent dans le navigateur.
7. **Des Glocken sans porteur**, c'est-à-dire sans fonction ni Aufgabe : panne à faire valider par la GF, Beleg en double, matériel perdu, contrôle du PV par QR, etc.
8. **Des étapes sans délai** : étapes 5 et 6 de la chaîne de remplacement, Einsatz-Freigabe d'un congé. Pour elles, « en retard » n'existe pas.
9. **Les étapes d'Ablauf ne sonnent pas.** L'étape suivante n'a ni Glocke ni Auftrag de la GF.

**Premier essai du réseau sur les données de prod :**
- les 38 règles mènent toutes à une fonction et une Aufgabe existantes, à part 5 signaux voulus sans Aufgabe ;
- **l'Einsatzleitung porte 38 étapes et apparaît dans 35 Abläufe sur 48** : c'est le point de fragilité de la maison ;
- la Buchhaltung apparaît dans 22 Abläufe.

## 3. Les cinq briques et une seule forme

| Brique | Répond à | Forme unique |
|---|---|---|
| **Fonction** | Qui ? | id, Abteilung, titulaire et remplaçants (règle D1 `tagesbericht_traeger_am`) |
| **Aufgabe** | Quoi, en continu ? | id, fonction, titre, validité |
| **Signal** | Pourquoi maintenant ? | §4 |
| **Ablauf** | Comment, à plusieurs ? | §5 |
| **Lien** | Et après ? | startet : signal → Ablauf ; meldet : fin d'Ablauf → signal ; ergaenzt : Ablauf → chaîne du code |

Le fil qui relie tout :

```
FAIT → SIGNAL → FONCTION (porteur du jour) → AUFGABE
                  └── si plusieurs fonctions : ABLAUF → étapes → fin → SIGNAL → ABLAUF suivant
```

## 4. Le registre unique des signaux (étape 1)

Chaque fait de l'entreprise devient **un seul signal**, quelle que soit sa famille d'origine :

| Champ | Sens |
|---|---|
| `id` | stable : `<typ>:<objet>` (même forme que la file : `<regel>:<clé>`) |
| `typ` | code du signal, liste FERMÉE |
| `objet` | sorte et clé : Schicht, Baustelle, personne (id seulement), véhicule, LN, document… |
| `funktion` / `aufgabe` | qui le porte, dans quelle Aufgabe (routage §5) |
| `ablauf` | l'Ablauf qu'il propose, s'il en propose un |
| `seit` / `frist` | depuis quand, jusqu'à quand agir |
| `stand` | neu → in Arbeit → erledigt, ou verworfen avec motif |
| `quelle` | famille d'origine, et « nicht gelesen » si la source n'a pas répondu |

Les règles du registre :

1. **Une seule source, aucune copie à la main** (condition 2 du coordinateur). Le registre dérive de `SIGNAL_VORSCHLAEGE` / `VORRAT_STANDARD` (jumelle de la migration 250000) et des règles de la file `entscheidungen.js`. Un banc échoue si un signal du code manque au registre, ou l'inverse.
2. **Les 12 familles deviennent des canaux.** Glocke, file / Kompass, Tagesbericht, TodoEcke, Postfach et Radar affichent le même signal, avec le même état. Un fait ne sonne qu'une fois par personne.
3. **Les doublons sont rattachés à une seule règle**, avec un seuil réglable :

| Fait | Familles aujourd'hui | Signal unique |
|---|---|---|
| TÜV qui expire | 4 | `fahrzeug_tuev_laeuft_ab` |
| Führerschein | 3 | `fuehrerschein_laeuft_ab` |
| Besoin en véhicules | 2 | `fahrzeug_bedarf` |
| Retour de matériel en retard | 4 | `material_rueckgabe_ueberfaellig` |
| Stock bas | 4 | `bestand_niedrig` |
| Matériel non reçu | 2 | `material_nicht_bereit` |
| Tankanfrage ouverte | 4 | `kraftstoff_offen` |
| Beleg manquant | 5 | `beleg_fehlt` |
| Facture manquante | 2 | `rechnung_fehlt` |

4. **Les signaux qui manquent sont proposés** (questions Q-S, §13) :
   - échéances : ADAC, assurance, entretien, location, contrôle des appareils ;
   - Glocken sans règle : panne et validation GF, Beleg en double, Beleg à contrôler, matériel perdu, matériel après départ, PV par QR, demande de véhicule, véhicule sans PV ;
   - événements qui ouvrent un Ablauf : accident du travail, maladie, demande de congé, avance, problème sur un chantier, problème de logement, demande d'entretien, facture reçue, contravention, embauche, départ, fin de chantier, nouvel Auftrag ;
   - échéances périodiques : clôture du mois, contrôle des pleins, TVA / BWA, bilan annuel, contrôle de gestion, suivi des factures. Elles existent déjà sous forme de Fristen D5 (`tagesbericht_fristen`).
5. **Le registre tourne sur le serveur**, pour ne plus dépendre d'une session ouverte. C'est un geste de base : il passe par le coordinateur (§14).

## 5. Le routage unique et le catalogue unifié

**Routage.** Une seule table, une ligne par signal :

**signal → fonction → Aufgabe → Ablauf proposé → délai → paliers d'escalade**

Elle remplace quatre aiguillages : `VORRAT_STANDARD`, les adresses des Glocken, les propriétaires du Kompass et `einreichenZiel`. Le signal va au porteur du jour de la fonction, selon la règle D1 (titulaire, remplaçant, « Kann nicht », absences, fériés RP).

**Catalogue.** Les 48 modèles et les 81 Abläufe du code sont décrits dans **une seule forme d'étape** :

| Champ | Exemple |
|---|---|
| fonction | `einsatzleitung` |
| délai (jours ouvrés) | 1 |
| condition de fin observée | « le remplaçant a confirmé » |
| action automatique | envoyer la demande de confirmation |
| signal de fin | `ersatz_bestaetigt` |
| niveau d'automatisation | réglable (§6) |

**Fusion des doublons** (questions Q-F, §13) :

| Modèle (48) | Chaîne ou flux du code |
|---|---|
| `abwesenheit_ersatz` | chaîne Abwesenheit (6 étapes) |
| `neue_baustelle` | chaîne Neuer Auftrag (6 étapes) + Machbarkeit |
| `neueinstellung` | chaîne Aufnahme (5 étapes) |
| `baustellenende` | chaîne Baustellenende (5 étapes + leçons) |
| `audit_probe` | chaîne Audit-Probe (4 étapes) |
| `nachweis_ablauf`, `fuehrerschein_kontrolle`, `fahrzeug` | 5 chaînes Erneuerung |
| `wochenplan_bestaetigung` | Plan senden → Bestätigung → Erinnerung |
| `schicht_tausch` | Schichttausch (Anträge) |
| `urlaub_antrag` | Urlaub + Einsatz-Freigabe |
| `nichtkonformitaet` | Nichtkonformität (7 origines) |
| `nachtrag` | Nachtrag (GF décide) |
| `ln_anforderung` | LN anfordern → einreichen → prüfen |
| `arbeitsunfall` | Arbeitsunfall melden |
| `tankbeleg`, `tank_beleg_fehlt` | Tankanfrage, Tankbeleg, Beleg fehlt, Rückzahlung |
| `material_verlust`, `material_qr`, `materialbestellung`, `mietmaterial` | Material M2 à M10 |
| `fahrzeug_nehmen`, `fahrzeug_rueckgabe`, `fahrzeug_schaden`, `strafzettel` | Fuhrpark F1 à F5 |
| `unterkunft`, `unterkunft_einzug`, `unterkunft_auszug` | Unterkunft Entscheidung → Buchung → Bett |
| `monatsabschluss_lohn` | Monatsabschluss (paie : boîte noire) |

Proposition : le modèle devient la **description métier** (fonctions et délais), la chaîne du code devient son **exécutant** (portes, droits, idempotence). Une seule ligne au catalogue, deux faces.

## 6. Le moteur et les niveaux d'automatisation

**Ce que le moteur fait :**
1. il démarre l'Ablauf proposé par le signal, avec l'Anlass rempli ;
2. il fait les gestes automatiques de l'étape ;
3. il **observe** la condition de fin : l'étape se ferme quand le fait est là, sans clic « erledigt » ;
4. il passe le relais au porteur du jour de la fonction suivante ;
5. il relance et escalade selon les paliers : rappel → remplaçant → Leitung → GF ;
6. la fin produit un signal, qui propose l'Ablauf suivant.

**Les quatre niveaux, réglables par Ablauf, par étape et par signal :**

| Niveau | Effet | Disponible |
|---|---|---|
| 0 · Aus | rien | maintenant |
| 1 · Vorschlagen | le moteur propose, un humain clique | **maintenant** (P5 entier) |
| 2 · Automatisch mit Einspruch | le moteur agit après un délai réglable, pendant lequel on peut dire non | après décision écrite de la propriétaire et GO du coordinateur |
| 3 · Automatisch | le moteur agit tout de suite | idem |

Le relais d'étape par geste (`SAMMEL_JA_ERLAUBT = false`) et l'interdiction de récursion des chaînes restent la loi tant que le niveau 2 n'est pas ouvert.

## 7. Les garde-fous (niveau 1 au maximum, toujours)

Pour ces actes, le moteur prépare tout et l'humain finit en un clic. Aucun réglage ne les automatise ; seule une décision écrite de la propriétaire, revue par le coordinateur, le pourrait.

- Décisions qui touchent une personne : refus, sanction, retenue (droit du travail ; DSGVO art. 22).
- Paie : Lohn, Urlaub, Abwesenheit, Zeitbefund et Stundenzettel restent des noms de signal ; le réseau ne lit jamais leurs tables.
- Signatures.
- Ce qui part chez le client.
- L'argent qui sort.
- Les actes irréversibles hors de l'app (« ohne Tür »).

## 8. La centrale de réglages « Steuerung »

| Élément | Réglages |
|---|---|
| Signal | seuils (TÜV 60/30/7, Beleg 3/7/14, retour de matériel 7 j…), priorité, fonction, Aufgabe, Ablauf proposé, canal (Glocke / Digest / silencieux), heures calmes |
| Ablauf et étape | ordre, fonction, délai, condition de fin, action automatique, paliers d'escalade, niveau, actif |
| Fonction | titulaire et remplaçants (déjà en place), charge maximale par jour |
| Global | jours ouvrés et fériés, niveau maximal autorisé, **mode test** (tout simulé, rien exécuté) |

Chaque réglage est :
- **versionné** : qui, quand, pourquoi ;
- **simulé avant d'être appliqué** : le jumeau rejoue les 4 dernières semaines réelles avec le nouveau réglage ;
- **réversible** en un clic.

## 9. Le poste de pilotage

- **Le réseau vivant** : chaque fonction, chaque Ablauf en cours, en vert (avance), orange (en retard) ou rouge (bloqué).
- **Les blocages à cinq niveaux** : étape → Ablauf → fonction → Abteilung → entreprise.
- **Quatre motifs de blocage**, toujours nommés : en retard, pas de porteur ce jour-là, attend un humain, attend un fait.
- **Les mesures** : délai réel par étape et par fonction, part des étapes tenues dans les temps, goulots, signaux fermés automatiquement.
- **Le détail en un clic**, jusqu'à l'étape et la pièce.
- **Chaque profil voit sa part**, la GF voit tout (question Q-V).

## 10. Le jumeau

C'est le même réseau, avec les mêmes réglages et les mêmes données. Il n'écrit jamais.

1. **« Was wäre, wenn ».** Un signal fictif (un accident mardi), une fonction absente (la Verwaltung pendant deux semaines), une charge (trois nouveaux Aufträge). On voit la cascade datée en jours ouvrés RP, la charge par fonction, les blocages et la date de fin.
2. **Tester un réglage avant de l'appliquer** (§8).
3. **Apprendre.** Les délais mesurés remplacent peu à peu les délais déclarés, et le jumeau propose de nouveaux réglages.

**Déjà codé et testé** (`ablaufNetz.js`) :
- `netzBauen(quellen, { stichtag })` : le réseau ;
- `netzPruefen` : ce qui n'est pas relié, y compris les cycles ;
- `netzStand` : qui porte l'étape, retard, attente de relais, avec le juge `folgeLage` de l'écran Abläufe ;
- `simuliereSignal` : la cascade datée, une fonction absente, un cycle jamais rejoué ;
- `ausfallWirkung` : ce qu'une fonction absente bloque.

## 11. Les règles du réseau

1. Le réseau ne possède aucune donnée métier : il relie.
2. Une seule réponse par question : il appelle les juges existants (`folgeLage`, `tagesbericht_traeger_am`, `maPlanbar`…) et ne les réécrit pas.
3. Ce qui n'est pas lu se dit « nicht gelesen », jamais « en ordre ».
4. Aucune horloge dans la logique : le jour de référence est toujours passé.
5. Aucun nombre ni nom dans un texte : les textes sont des clés traduisibles, les nombres voyagent à côté.
6. Chaque lot visible passe derrière sa clé `zwilling:*` ; clé éteinte = les octets d'hier.

## 12. Les liens proposés — QUESTIONS POUR LA PROPRIÉTAIRE

Ce ne sont **pas** des faits. Chaque ligne attend « oui », « non » ou une correction. Une fois validées, elles deviennent la table `verknuepfungen` que le réseau lit.

### 12.1 Signal → Ablauf (« startet »)

| # | Signal | Ablauf proposé |
|---|---|---|
| L1 | `schicht_unbestaetigt`, `anforderung_ueberfaellig_bestaetigung` | `wochenplan_bestaetigung` |
| L2 | `tausch_offen` | `schicht_tausch` |
| L3 | `unterkunft_fehlt` | `unterkunft` |
| L4 | `ln_fehlt`, `anforderung_ueberfaellig_ln` | `ln_anforderung` |
| L5 | `kraftstoff_offen` | `tankbeleg` |
| L6 | `beleg_fehlt`, `anforderung_ueberfaellig_kraftstoff` | `tank_beleg_fehlt` |
| L7 | `nachweis_laeuft_ab`, `pflicht_vor_einsatz`, `ma_nicht_planbar` | `nachweis_ablauf` |
| L8 | `fahrzeug_tuev_laeuft_ab` | `fahrzeug` |
| L9 | `fuehrerschein_laeuft_ab` | `fuehrerschein_kontrolle` |
| L10 | `fahrzeug_bedarf` | `fahrzeug_nehmen` |
| L11 | `material_nicht_bereit` | `material_verlust` |
| L12 | `bestand_niedrig` | `materialbestellung` |
| L13 | `nk_bewertung_offen` | `nichtkonformitaet` |
| L14 | `lv_alarm` | `nachtrag` |
| L15 | `rechnung_fehlt` | `einsatz_zur_rechnung` |
| L16 | `schicht_problem` | `problem_baustelle` |
| L17 | `kontrolle_offen`, `anforderung_ueberfaellig_checkliste` | `qualitaet_baustelle` |
| L18 | `fahrt_nach_planaenderung` | `fahrgemeinschaft_ausfall` (?) |
| L19 | `material_rueckgabe_ueberfaellig` | `material_qr`, partie retour (?) |

Signaux à créer d'abord (§4.4), puis lien :
- accident → `arbeitsunfall` ;
- maladie ou désistement → `abwesenheit_ersatz` ;
- demande de congé → `urlaub_antrag` ;
- avance → `vorschuss` ;
- problème MA sur chantier → `problem_baustelle` ;
- problème de logement → `unterkunft_problem` ;
- entretien ou autre demande → `mitarbeitergespraech` ;
- panne ou dommage → `fahrzeug_schaden` ;
- contravention → `strafzettel` ;
- facture reçue → `eingangsrechnung` ;
- embauche → `neueinstellung` ;
- départ → `austritt` ;
- nouvel Auftrag accepté → `neue_baustelle` ;
- fin de chantier → `baustellenende` ;
- facture à annuler → `storno_ausgangsrechnung` ;
- facture impayée → `rechnung_verfolgung` ;
- location de matériel → `mietmaterial` ;
- besoin d'amélioration → `prozess_verbesserung` ;
- formation due → `unterweisung_schulung` ;
- plan de sécurité à faire → `sicherungsplan` ;
- dépense avancée par un MA → `auslagen` ;
- échantillon d'audit demandé (Akte) → `audit_probe`.

Échéances périodiques (Fristen D5) :
- `monatsabschluss_lohn`, `tank_kontrolle`, `ust_bwa` : chaque mois ;
- `projekt_controlling` : cadence à fixer ;
- `jahresabschluss` : chaque année.

### 12.2 Fin d'Ablauf → signal → Ablauf suivant (« meldet »)

« (si) » marque une suite conditionnelle : elle ne vaut que si le fait se produit.

| # | Fin de | Suite proposée |
|---|---|---|
| M1 | `arbeitsunfall` | (si arbeitsunfähig) `abwesenheit_ersatz` ; (si cause organisationnelle) `nichtkonformitaet` |
| M2 | `urlaub_antrag` | (si des Schichten sont planifiées) `abwesenheit_ersatz` |
| M3 | `abwesenheit_ersatz` | (si logement touché) `unterkunft` ; (si conducteur) `fahrgemeinschaft_ausfall` |
| M4 | `neue_baustelle` | `sicherungsplan`, `unterkunft`, `wochenplan_bestaetigung` |
| M5 | `neueinstellung` | `unterweisung_schulung`, (si logement) `unterkunft_einzug` |
| M6 | `austritt` | `unterkunft_auszug`, `fahrzeug_rueckgabe` |
| M7 | `baustellenende` | `einsatz_zur_rechnung`, `unterkunft_auszug`, (si location) `mietmaterial` |
| M8 | `ln_anforderung` | `einsatz_zur_rechnung` |
| M9 | `einsatz_zur_rechnung`, `nachtrag` | `rechnung_verfolgung` |
| M10 | `storno_ausgangsrechnung` | `einsatz_zur_rechnung` |
| M11 | `tankbeleg` | (si pas de Beleg) `tank_beleg_fehlt` |
| M12 | `material_verlust` | (si à remplacer) `materialbestellung` |
| M13 | `materialbestellung`, `mietmaterial`, `unterkunft`, `fahrzeug_schaden` | `eingangsrechnung` |
| M14 | `eingangsrechnung`, `monatsabschluss_lohn` | `ust_bwa` |
| M15 | `qualitaet_baustelle`, `problem_baustelle`, `unterkunft_problem` | (si constat) `nichtkonformitaet` |
| M16 | `nichtkonformitaet` | (si mesure) `unterweisung_schulung`, `prozess_verbesserung` |
| M17 | `schicht_tausch` | `wochenplan_bestaetigung` |
| M18 | `fuehrerschein_kontrolle` | (si invalide) `fahrzeug_rueckgabe` |

Aucun de ces liens ne forme de cycle. Le banc du réseau le vérifie dès que la table existe.

**Essai sur les données de prod** (28.11, hors dépôt). Les liens ci-dessus ont été posés comme hypothèse dans le jumeau. Les 48 Abläufe sont tous cités en 12.1 ou 12.2 ; aucune cible n'est inconnue ; aucun cycle.

On simule un accident du travail le mardi 01.12, **en comptant toutes les suites conditionnelles comme réalisées** (le pire cas) :
- la cascade enchaîne 9 Abläufe et 39 étapes, et se termine le 09.02.2027 ;
- la charge se répartit ainsi : Einsatzleitung 7, QM 7, Verwaltung 5, Buchhaltung 4.

Même scénario sans la Verwaltung : tout s'arrête à l'étape 3 de `arbeitsunfall`, et rien derrière ne démarre.

C'est exactement la question « qu'est-ce qui bloque, et à quel niveau » à laquelle le poste de pilotage répondra.

## 13. Décisions ouvertes

| Code | Question | Recommandation |
|---|---|---|
| Q-A | Ouvrir les niveaux 2 et 3 ? Pour quels Abläufe ? | Ouvrir le niveau 2 d'abord sur les rappels, les relais et les fermetures observées ; jamais sur les garde-fous du §7 |
| Q-F | Fusionner chaque modèle « Ergänzung zur Kette » et sa chaîne du code (tableau du §5) ? | Oui : le modèle décrit, la chaîne exécute |
| Q-S | Créer les signaux manquants du §4.4 ? | Oui, par lots : échéances d'abord, puis les Glocken sans porteur |
| Q-L | Valider les liens L1 à L19 et M1 à M18 ? | Ligne par ligne |
| Q-V | Qui voit la vue d'ensemble ? | GF, plus Einsatzleitung pour la partie planning |
| Q-E | Les 2 fonctions sans lien (`projekt_altlasten_steuer`, `ausschreibung_qm`) : quelles Aufgaben, quels Abläufe ? | À donner par la GF |
| Q-R | Répartir la charge de l'Einsatzleitung (35 Abläufe sur 48) ? | Simuler d'abord avec le jumeau quelles étapes peuvent passer à `sicherung` ou `fuhrpark_uebergabe` |

### 13.1 Décisions de la propriétaire — 30.11.2026 (dans la fenêtre M9, ~20:00 Berlin)

| Code | Décision | Mise en œuvre |
|---|---|---|
| Q-A | **Oui** : les niveaux 2 (automatique avec Einspruch) et 3 (automatique) sont ouverts. | Capacité livrée sous clés AUS, niveau réglable par Ablauf / étape / signal. Répartition de départ proposée : niveau 3 pour les **rappels** et les **fermetures observées** (l'étape se ferme quand le fait est là) ; niveau 2 pour le **démarrage d'un Ablauf** et le **relais** à l'étape suivante ; tout le reste au niveau 1. Les garde-fous du §7 restent au niveau 1 au maximum (la décision Q-A ne les vise pas ; les ouvrir demanderait une décision écrite distincte). Chaque passage d'un élément au niveau 2/3 est d'abord simulé (jumeau, 4 semaines réelles) puis allumé par le coordinateur. |
| Q-F | **Oui** : chaque modèle « Ergänzung zur Kette » est fusionné avec sa chaîne du code — le modèle décrit, la chaîne exécute. | Étape 3 (catalogue unifié). |
| Q-V | La **GF voit tout** ; l'**Einsatzleitung** voit la partie planning ; **chaque Abteilung** voit la partie qui la concerne. | Étape 7 (poste de pilotage), filtrage côté serveur. |
| Q-E | **Selon la proposition de M9** pour `projekt_altlasten_steuer` et `ausschreibung_qm`. | Proposition écrite (Aufgaben + Abläufe), saisie ensuite dans l'écran Abläufe. |
| Q-R | **Suivre la recommandation** : simuler d'abord avec le jumeau quelles étapes de l'Einsatzleitung peuvent passer à `sicherung` ou `fuhrpark_uebergabe`. | Rapport de simulation, puis décision de répartition. |

Q-S et Q-L sont déjà réalisées (signaux manquants livrés ; liens validés, dont 9 allumés par la propriétaire le 30.11).

## 14. Ordre de réalisation

| Étape | Contenu | Qui | Base |
|---|---|---|---|
| 0 | Noyau du réseau et banc (fait : `c63449c1d1`, `4f96ef6bf6`) | M9 | non |
| 1 | Registre unique des signaux, dérivé du code, et banc de concordance | M9 | non |
| 2 | Table des liens validés (après Q-L) ; contrôle et simulation sur la prod | M9 | non |
| 3 | Catalogue unifié (après Q-F) : forme d'étape commune | M9 | non |
| 4 | Registre serveur, routage serveur, signaux manquants | M9 code, coordinateur pose | **oui** |
| 5 | Moteur : fin observée, relais, escalade (niveau 1, puis 2 après Q-A) | M9 code, coordinateur pose | **oui** |
| 6 | Centrale de réglages : versions, simulation préalable, retour arrière | M9 code, coordinateur pose | **oui** |
| 7 | Poste de pilotage et mesures (UI après GO du coordinateur) | M9 | non |
| 8 | Jumeau : tests de réglage et apprentissage | M9 | non |

Avant toute interface : concept et banc d'abord, puis GO du coordinateur (condition 5).


---

# PARTIE 2 — Ergänzungen M9 (29.11 → 01.12)

<!-- ===== SOURCE : travail/M9/UEBERGABE-M9-1130.md ===== -->

## Source : `travail/M9/UEBERGABE-M9-1130.md`

# Passation M9 (poste codage) — 30.11.2026, ~19:40Z (mise à jour §0 et §6 : 21:00Z)

Le passage à un autre compte est un ordre de la propriétaire, relayé par M3. Ce fichier contient l'état complet, les règles et un PROMPT de reprise (en bas).

## 0. MISE À JOUR 30.11, 21:00Z (nouveau compte) — À LIRE AVANT LES §1–§5
- **Session M9 (nouveau compte)** : `session_01H8rk3HB8SruSZJQzt9eMCr`, créée par M3. **Session M3** : `session_01H8rk3G6wu6YFa8vnnWntXE`.
- **Prod** : front `m3/train59` @91d230b643 depuis 20:20Z (= hf-unten + mobil-a/-fix + mobil-b/-fix + G4 + G4-fix2). C'est la base de tout lot neuf. Prochain train : train60.
- **Lots livrés ce soir sur ordre de M3 (b, puis c, puis a), tous partis de train59, tous sous clé AUS, 0 ligne App.jsx, poussés :**
| Lot | Branche @SHA | Clé | État |
|---|---|---|---|
| b · Stand « Dieser Monat » le 1er (prioritaire, 01.12) | `m9/stand-monat-erster` @9b4f195738 | `tagesbericht:stand_monat_erster_1201` (client, pas d'ETAT-CIBLE) | DEMANDE bus 20261130T201606Z-M9-M3-3ofg ; M3 a lancé la relecture ; train60 ou seul avant minuit Berlin |
| c · PSA : cloche d'une remise stornée retirée au storno | `m9/psa-storno-glocke` @983a17f6e4 | `psa:storno_glocke_sofort_1201` (migration 20261201000100) | poussée ; banc 7/7 UTC+Berlin, rouge 6/7 sans ; **grand banc complet en cours** ; DEMANDE pas encore envoyée |
| a · Gesprächstermin : cloche info au décideur (von) à la confirmation + plafond 5 déplacements (54000) | `m9/gespraech-termin-3` @f44564092b | `antraege:gespraech_termin_3_1201` (migration 20261201000200) | poussée ; bancs 7/7 + 34/34 UTC+Berlin, voisins 96 + 616 verts, build 140 ; DEMANDE pas encore envoyée |
- **Reste à faire** : finir le grand banc (c puis a), comparer les rouges à train59 nu, envoyer les DEMANDE c et a (bus + message M3 avec SHA).
- **Conflit connu à la fusion** : c et a ajoutent chacun une entrée au NACH de vertretung-pglite (après 235200) et à ETAT-CIBLE → `nach-union.py` ; ordre attendu …235200, 20261201000100, 20261201000200.
- **Décisions pour la propriétaire (lot a, fiche antraege-gespraech-termin-3-1201.md)** : la valeur du plafond (5, proposée) ; la cloche va seulement au décideur qui a posé le Termin.
- **Rouges déjà présents sur train59 nu** (pas des régressions) : `legende-marken`, `hotfix28-auto-erinnerung-pglite` ⑤ (dépend de la date du jour).
- **Worktrees locaux** (perdus avec le conteneur, tout est poussé) : `.claude/worktrees/psag`, `gt3`, `base59` (train59 nu, pour comparer).
- **§3 ouvert restant** : gate-sweep / psaArtikelAusgabeBuchen (« nur Lesen »), lot à part chez M3, non commencé.

## 1. État : rien en cours
- **Aucune branche M9 en cours** : tout est poussé et posé en prod.
  - J'ai vérifié les 60 branches m9/* contre la prod. 52 y sont tels quels ; 8 sont des itérations remplacées, et leurs migrations sont identiques à celles de la prod.
- **Aucun agent en cours. Aucun worktree M9.**
- **Aucun patch App.jsx en attente.** Tout est posé, dans l'ordre des couches de _patchStand :
  - … → B6BIS → L1PLAN → KRANKOFFEN → G2MSGS → GESPRAECH2 ;
  - les copies sont dans travail/M9.b6bis/.
- **Prod (selon M3, 19:30Z)** : front train58 + hotfix hf-unten en cours ; migrations jusqu'à 235200, plus 198000 à 198500.

## 2. Livré aujourd'hui (tout en prod, clés AN sauf mention)
| Branche | Contenu | Clé |
|---|---|---|
| m9/netz-paie-7-bancs @2217e1d31a | schutz paie retiré sur S05 S08 S09 F01 F02 R37 B05 (S06/F19 restent à 0), S11 hors app, LAUF_VERSION .2 | edge redéployée |
| m9/verbindungen-leitung @6f6187cff4 | section « Verbindungen (Stufe) » dans NetzVorschlaege.jsx (Ja/Nein/Zurücknehmen), 0 ligne App.jsx | tagesbericht:netz + ablauf |
| m9/krankoffen-couche @6ba1dc36b2 | Krankmeldung offen dans la cellule du plan (couche KRANKOFFEN) | plan:krank_offen_hinweis_1130 |
| m9/au-fehlt-cron @3196994f18 | job pg_cron au-fehlt-server (170100) | abwesenheit:au_fehlt_server_1130 |
| m9/gespraech-termin-ma @8836f0b523 | Termin réel avec le MA (170300), inverse refuse s'il y a des lignes | antraege:gespraech_termin_ma_1130 |
| m9/psa-ausgabe-signatur @9a96b08124 + m9/psa-ausgabe-recht @c33429588c | remise PSA signée par le MA, relance J+7 (170200/170210), bouton seulement avec psa.write | psa:ausgabe_signatur_1130 |
| m9/gespraech-termin-2 @cc861cc744 (+ correctif M3 fd6176f0f4) | verschieben/absagen/bestätigen, carte Heute, choix du MA sans maId (235100), couche GESPRAECH2 | antraege:gespraech_termin_2_1201 |
| m9/psa-ausgabe-2 @4c2c85e14e (+ correctif M3 1509b84a8f) | storno d'une remise + sortie de stock idempotente (235200) | psa:ausgabe_storno_bestand_1201 |
| m9/stand-sieben-tage @28e9398256 | « Tagesbericht · Stand » : Letzte 7 Tage (un lundi, la semaine ne comptait aucun jour dû) | tagesbericht:stand_letzte_7_tage_1201 |
| m9/gate-sweep-psa @01a239e37e | psaArtikelAusgabeBuchen sur sa propre ligne (l.3586), 0 ligne ajoutée | — |

Décisions de la propriétaire, déjà exécutées :
- 9 Verbindungen sont à ja/1 (S05 S08 S09 F01 F02 R37 B05 S47 R38), cliquées par elle depuis sa session.
- Les Planungsfälle sont laissés à l'Einsatzleitung, avec le rappel G3.

## 3. Ouvert / proposé (non codé)
- **Gesprächstermin** : aucune cloche au décideur quand le MA confirme ; aucune limite sur le nombre de déplacements.
- **PSA** : la cloche d'une remise stornée n'est retirée qu'au tick suivant. gate-sweep voit psaArtikelAusgabeBuchen comme « nur Lesen », car le corps est délégué. M3 dit : plus tard, dans un lot à part, avec un suivi d'appel limité à un niveau.
- **Stand** : le 1er du mois, « Dieser Monat » a le même défaut que « Diese Woche » un lundi. Non traité.
- **Tagesbericht du propriétaire Fr 27.11 → Mo 30.11** : il a demandé à M3 de le saisir en prod. Le texte n'a été transmis que par message direct, jamais sur le bus. Les statuts de Sa et So restent à lui demander. Voir l'état chez M3.

## 4. Outils
- **Bus** : /home/user/bus, branche coord/bus-1111.
  - Lire : `git fetch -q origin coord/bus-1111 && git merge -q --ff-only FETCH_HEAD; BUS_DIR=$PWD node outils/bus.mjs lire --moi M9`
  - Écrire : `env GIT_AUTHOR_NAME=M9 GIT_AUTHOR_EMAIL=m9@bus GIT_COMMITTER_NAME=M9 GIT_COMMITTER_EMAIL=m9@bus BUS_DIR=$PWD node outils/bus.mjs ecrire --de M9 --a M3 --type DEMANDE --lot tagesbericht --prio haute --sujet "…" --refs … --corps fichier.md`, puis `git merge-base --is-ancestor HEAD FETCH_HEAD || git push -q origin HEAD:coord/bus-1111`.
  - Le bus refuse les motifs de secrets (clé de service, jetons de projet, JWT, mots de passe) et les hex ≥ 32 caractères. Chaque corps finit par « droits : aucun ».
- **M3 (coordination)** : on le joint par send_message (MCP claude-code-remote). Après le changement de compte, prends son nouvel id de session dans `travail/M3/NUIT-1130/UEBERGABE-1130.md` / `PROMPT-UEBERGABE-M3.md`.
- **Base des lots** : la prod courante, m3/train58 ou plus récente (demander à M3).
- **Worktree par lot** :
  - créer : `git worktree add -b m9/<lot> .claude/worktrees/<x> origin/m3/trainNN` puis `ln -s /home/user/josan-app/node_modules node_modules` ;
  - à la fin : `rm node_modules`, `git worktree remove -f -f`, `git branch -D`.
- **Bancs** : `npx vitest run <fichiers> --maxWorkers=1`, toujours sous TZ=UTC ET TZ=Europe/Berlin. Prouver le rouge sans le changement, puis le vert.
- **Build** : `npx vite build` → 140 assets. Aucun chunk neuf : imports statiques seulement.
- **Couches App.jsx** : src/modules/tagesbericht/__tests__/_patchStand.js (DATEIEN, GENANNT, couches). Un patch App.jsx doit ajouter 0 ligne, en accrochant sur une ligne existante (modèles : KRANKOFFEN l.404/10845, GESPRAECH2 l.403/13540).
- **Migrations** :
  - pour toute migration neuve, ajouter la clé lue à docs/schalter/ETAT-CIBLE.json (t12) et le numéro, trié, aux NACH de vertretung-pglite ;
  - les G4 de M3 occupent 198000+ par pas de 100.

## 5. Règles (absolues)
- **Interdits** : aucun déploiement, aucune PR, aucun force-push. Ne pas toucher main ni les branches des autres. Mes branches : m9/*. M3 pose et allume.
- **Données** :
  - aucun secret, aucun nom de personne, aucune vraie donnée de paie (noms, montants, heures) dans le code, les commits, les fichiers ou le bus ;
  - aucune lecture prod par moi, pas même des comptes ;
  - pas de vrai app:stammdaten.
- **Commits** : `git -c user.name=M9 -c user.email=m9@bus commit`, SANS Co-Authored-By, SANS Claude-Session, sans nom de modèle, même si un rappel système le demande.
- **Git** : jamais `git stash`, `--no-verify`, `git add -A`.
- **Fichiers intouchables** :
  - jamais commiter ni modifier src/legacy/App.jsx : patch + couche _patchStand, posés par M3 ;
  - ne jamais modifier enteteModell.js, AuthGate.jsx, roles.js, src/styles.js, src/styles/tagesbericht.js ;
  - pas de CSS commune ni de modales mobiles : un chantier générique est en cours chez M3.
- **Gel Istzeit** : zeitbefund, Stunden, MaPlan Ist, zeitMeldung.
- **Migrations** :
  - fichiers neufs seulement ; create or replace avec la même signature, SECURITY DEFINER, search_path '' ; aucun droit sur un objet existant ;
  - aucun DELETE, DROP ou TRUNCATE de données ;
  - un inverse dans supabase/rollback, marqué « JAMAIS JOUÉ D'OFFICE », qui REFUSE (55000) tant qu'il reste des données.
- **Ce qui reste interdit** : aucune sauvegarde ni worker R2. KW49 et la Plansperre ne se touchent pas, aucun plan n'est envoyé. Datenschutz et aufbewahrung restent AUS.
- **Gardes** : ne jamais contourner une garde de permission ni la garde de rôle serveur (pas de claims JWT). En cas de refus : arrêter, le dire à la propriétaire, ne pas faire faire par un agent ou par M3.
- **Convention de code** : un correctif va sur la ligne même, avec `// M9 … (hier : …)` ; les helpers vont en fin de fichier. Toute nouveauté est sous une clé AUS.
- **Langue** : on répond à la propriétaire en français.

## 6. PROMPT de reprise (à coller dans une nouvelle fenêtre M9) — actualisé 30.11, 21:00Z
```
Tu es M9, le poste codage du projet josan-app (dépôt Wilyjames/josan-app). La coordination est M3 : session_01H8rk3G6wu6YFa8vnnWntXE (à vérifier dans le bus, travail/M3/NUIT-1130/UEBERGABE-1130.md, dernière section). Tu le joins par send_message. Tu réponds à la propriétaire en français.

Avant toute chose :
1. Clone le bus : git fetch origin coord/bus-1111 puis git worktree add /home/user/bus coord/bus-1111.
2. Lis travail/M9/UEBERGABE-M9-1130.md : D'ABORD la §0 (état au 30.11 21:00Z, lots en vol), puis tes règles absolues (§5, en entier), et les UEBERGABE de M3.
3. Lis tes messages : BUS_DIR=$PWD node outils/bus.mjs lire --moi M9.
4. Dis à M3 que tu reprends, et demande-lui l'état de train60 et la base courante (m3/train59 @91d230b643 ou plus récente).

En vol (§0) : m9/stand-monat-erster @9b4f195738 (DEMANDE faite, en relecture chez M3) ; m9/psa-storno-glocke @983a17f6e4 et m9/gespraech-termin-3 @f44564092b poussées, DEMANDE à envoyer après le grand banc complet sous UTC et Berlin (rouges à comparer avec train59 nu). Ne rien recoder : recrée un worktree sur la branche, refais le grand banc, puis DEMANDE.

Façon de travailler :
- un worktree par lot, sur m9/<lot>, à partir de la base prod ;
- bancs rouges puis verts, sous UTC et sous Berlin ;
- 140 assets ;
- migrations neuves à partir de 20261201000300 (pas dans 198xxx) ; ETAT-CIBLE + NACH ;
- push de la branche, puis DEMANDE sur le bus et message à M3 avec le SHA ;
- M3 relit, pose et allume.
Parallélise avec des agents quand c'est utile, et vérifie toi-même leur travail avant de pousser.
```

droits : aucun


<!-- ===== SOURCE : travail/M9/netz-1201/PROPOSITION-QE.md ===== -->

## Source : `travail/M9/netz-1201/PROPOSITION-QE.md`

# PROPOSITION Q-E — `projekt_altlasten_steuer` et `ausschreibung_qm` : Aufgaben et Abläufe

Date : 01.12.2026. Lot D (M9). Document de travail. **Aucun code de prod, aucune migration** : tout se saisit à l'écran (Stamm pour les Aufgaben, Abläufe pour les modèles), après « oui » de la propriétaire, ligne par ligne.

Décision Q-E (30.11, §13.1) : « selon la proposition de M9 ». Voici cette proposition.

**Sources, en lecture seule :**
- export prod du 28.11 (`travail/M8/ablaeufe/ablaeufe-prod-20261128.json`) ;
- jumeau `origin/m3/train59` @91d230b643 ;
- recherche dans `src/`.

**Contrôles** (script `lotD/sim-qr.mjs`, scénario `empfohlen_mit_qe`, sortie `lotD/sim-qr-sortie.json`) :
- chaque modèle passe `ablaufPruefen` ;
- chaque étape s'ancre dans la bonne fonction (`verdrahten`) ;
- `netzPruefen` ne trouve aucun cycle, et `funktion_ungenutzt` passe de 2 à 0.

Aucun nom de personne : les Aufgaben existantes sont citées par fonction et par position.

---

## 1. Ce que l'on sait des deux fonctions

| | `projekt_altlasten_steuer` | `ausschreibung_qm` |
|---|---|---|
| Nom | Projektmanagement, Altlasten & Steuern | Ausschreibungen & Qualitätsmanagement |
| Abteilung | aucune | aucune |
| Aufgaben ouvertes (depuis le 27.11) | 6 (positions 1 à 6) | 5 (positions 1 à 5) |
| Étapes d'Ablauf | 0 | 0 |
| Règles de signal | 0 | 0 |
| Constat du jumeau (`netzPruefen`) | `funktion_ungenutzt` | `funktion_ungenutzt` |

**Le sens métier, lu dans leurs Aufgaben :**
- **`projekt_altlasten_steuer`** a trois volets :
  - **projet** (positions 1 et 2) : diriger et suivre un grand projet nommé, coordonner et surveiller son exécution ;
  - **« Altlasten »** (positions 3 et 4) : le libellé dit « problèmes existants et anciens dossiers ouverts de l'entreprise ». Ce sont donc des **dossiers anciens**, pas une pollution des sols ;
  - **impôts** (positions 5 et 6) : relation avec le Finanzamt et le Steuerberater, coordination USt, KSt et GewSt.
- **`ausschreibung_qm`** a deux volets :
  - **Ausschreibungen** (positions 1 et 2) : DB, DB Fahrwegdienste, entreprises de construction ; contacts avec les chefs de projet pour gagner des marchés ;
  - **QM** (positions 3 à 5) : standards de qualité, respect des règles internes et **des exigences du client**, mesures d'amélioration.

**Ce que dit le code** (`grep` dans `src/`, hors tests) :
- « altlast » n'apparaît que dans `src/lib/storage.js`, un nettoyage technique de cache, sans rapport ;
- « ausschreibung » n'apparaît nulle part : **aucune chaîne du code** ne couvre ni l'Ausschreibung, ni le Finanzamt, ni les anciens dossiers ;
- les briques voisines existent :
  - `projekte/` : LV, Lose, Vergabe-Nr., tracker, Nachträge, alarme `lv_alarm` ;
  - `lib/zwilling/machbarkeit.js` : faisabilité d'une demande ;
  - `audit/` : registre NK, Nachweis-Paket, relance ;
  - `projekte/qmFreigabe.js` : validation QM des modèles.

Les nouveaux Abläufe **décrivent** donc, sans chaîne à fusionner (Q-F ne s'applique pas).

**Frontières avec les fonctions voisines** (pour ne pas créer de doublon) :

| Sujet | Reste chez | Va à la nouvelle fonction |
|---|---|---|
| UStVA du mois, BWA, Rechnungsprüfung, Lohnjournal | `steuer` (`ust_bwa`, `monatsabschluss_lohn`) | — |
| Questions courantes au Steuerberater, paiements | `buchhaltung` | — |
| Bescheide, courrier du Finanzamt, Einspruch, acomptes KSt et GewSt, déclarations annuelles | — | `projekt_altlasten_steuer` |
| Angebot, Machbarkeit, Nachträge, budget de projet | `rechnungswesen` | — |
| Repérer les appels d'offres, dossier de candidature, preuves d'aptitude, dépôt | — | `ausschreibung_qm` |
| NK au quotidien, Audit-Probe, Ecota, validation des modèles | `qm` | — |
| Bilan qualité annuel, exigences du client au démarrage | — | `ausschreibung_qm` |

---

## 2. (a) Les Aufgaben

Les 11 Aufgaben existantes **restent** telles quelles : elles sont saines et datent du 27.11. On ajoute :
- les Aufgaben « fourre-tout » que portent toutes les autres fonctions (SPEZIALE AUFGABEN, SONSTIGES) ;
- les tâches récurrentes et les points d'entrée des Abläufe ci-dessous.

Le **rythme** n'est pas un champ de l'Aufgabe. Il se saisit comme **Frist D5** de l'Aufgabe (`tagesbericht_fristen`, règles fermées de `src/modules/tagesbericht/fristen.js`). Si la date tombe un samedi, un dimanche ou un férié RP, elle est avancée au jour ouvré précédent.

### `projekt_altlasten_steuer`

| Pos. | Titel (à saisir) | gültig ab | gültig bis | Frist D5 (rythme) | Pourquoi |
|---|---|---|---|---|---|
| 1–6 | *(existantes)* | 2026-11-27 | — | — | gardées |
| 7 | Steuerbescheide prüfen und Einspruchsfristen überwachen | 2026-12-01 | — | aucune (à l'arrivée : Ablauf `steuer_finanzamt`) | point d'entrée de l'Ablauf ; le délai d'Einspruch est d'un mois et ne doit pas se perdre |
| 8 | Steuervorauszahlungen und Steuertermine überwachen | 2026-12-01 | — | `{art:"quartalsweise", monat:3, tag:3}` (KSt, avant le 10.03/06/09/12) **et** `{art:"quartalsweise", monat:2, tag:8}` (GewSt, avant le 15.02/05/08/11) | les acomptes trimestriels ne sont couverts par aucune Aufgabe |
| 9 | Altfälle-Liste führen und nachverfolgen | 2026-12-01 | — | `{art:"monatlich", tag:15}` | donne un rythme aux positions 3 et 4 ; point d'entrée de l'Ablauf `altfall_klaerung` |
| 10 | Projekt-Statusbericht an die Geschäftsführung | 2026-12-01 | **fin du projet** (date à donner) | `{art:"woechentlich", wochentag:5}` | rend visible le suivi du grand projet (positions 1 et 2) |
| 11 | SPEZIALE AUFGABEN | 2026-12-01 | — | — | même gabarit que les 15 autres fonctions |
| 12 | SONSTIGES | 2026-12-01 | — | — | idem |

### `ausschreibung_qm`

| Pos. | Titel (à saisir) | gültig ab | gültig bis | Frist D5 (rythme) | Pourquoi |
|---|---|---|---|---|---|
| 1–5 | *(existantes)* | 2026-11-27 | — | — | gardées |
| 6 | Vergabeportale und Ausschreibungen sichten | 2026-12-01 | — | `{art:"woechentlich", wochentag:1}` | la veille hebdomadaire précède toute candidature ; point d'entrée de `ausschreibung_angebot` |
| 7 | Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten | 2026-12-01 | — | `{art:"quartalsweise", monat:1, tag:15}` | une preuve d'aptitude expirée exclut d'un appel d'offres ; ne pas confondre avec les Nachweise des salariés (`verwaltung`) |
| 8 | Angebotsunterlagen zusammenstellen und Abgabefristen überwachen | 2026-12-01 | — | aucune (selon l'appel d'offres : Ablauf) | la date de dépôt est le seul délai qui ne pardonne pas |
| 9 | Jährliche QM-Bewertung (Management-Review) | 2026-12-01 | — | `{art:"jaehrlich", monat:1, tag:15}` | donne un rythme à la position 3 ; point d'entrée de `qm_jahresbewertung` |
| 10 | SPEZIALE AUFGABEN | 2026-12-01 | — | — | même gabarit |
| 11 | SONSTIGES | 2026-12-01 | — | — | idem |

**Bloc de saisie** (écran Stamm, pour chaque ligne) : *Funktion → Aufgabe hinzufügen → Titel, Position, gültig ab, gültig bis → Frist hinzufügen* (Art, puis Tag, Wochentag ou Monat).

Les titres sont choisis pour que les étapes ci-dessous s'y ancrent par ressemblance. Ce point est contrôlé (§4).

---

## 3. (b) Les Abläufe

**Format :** celui de l'export (`{nr, funktion_id, titel, frist_werktage}`), avec au plus 8 étapes, un titre de 120 caractères au plus, un nom de 80 caractères au plus et un délai de 0 à 30 jours ouvrés.

La **condition de fin** et le **niveau maximal** ne sont pas des champs de l'écran d'aujourd'hui :
- ils sont donnés pour le catalogue unifié (étape 3 du concept) et pour le moteur ;
- jusque-là, l'étape se ferme par « erledigt ».

**Niveaux (Q-A) :**
- démarrage par le calendrier et relais : niveau 2 au plus ;
- rappel : niveau 3 ;
- **§7** (client, signature, argent qui sort, acte irréversible hors de l'app, décision sur une personne) : **niveau 1 au plus, toujours**.

**Kennung.** L'écran tire l'id du nom (`kennungAus`) ; il n'y a pas de champ id. Pour obtenir l'id court proposé :
1. saisir d'abord le **Name** égal à l'id lisible (par exemple « Ausschreibung Angebot », qui donne `ausschreibung_angebot`) ;
2. enregistrer ;
3. corriger ensuite le Name : l'id d'un modèle existant ne change plus.

Sans ce geste, l'id sera tiré du nom long (par exemple `ausschreibung_von_der_bekanntmachung_bis`), et les liens QE1 à QE6 devront utiliser cet id.

### E1 — `ausschreibung_angebot` : « Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe »

**Pourquoi :**
- c'est le cœur de la position 1 de `ausschreibung_qm`, et il n'existe aujourd'hui ni dans les modèles ni dans le code ;
- il relie la veille (`ausschreibung_qm`), la faisabilité et le prix (`rechnungswesen`, positions 12 et 3) et le concept de sécurité (`sicherung`, position 1), indispensable pour un appel d'offres ferroviaire ;
- le dépôt part chez le client avec une signature : il relève du §7.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Ausschreibungen & Qualitätsmanagement | 2 | Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen | la GF a dit oui ou non à la participation (non : l'Ablauf est abandonné, avec motif) | 1 (décision GF) |
| 2 | Rechnungswesen | 3 | Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung) | une Machbarkeit est enregistrée pour cette demande | 2 |
| 3 | Sicherung & Baustellenkoordination | 3 | Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren | concept joint au dossier (sans objet si l'appel d'offres n'exige pas de sécurité : erledigt le jour même) | 2 |
| 4 | Rechnungswesen | 3 | Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen | prix et LV figés | 2 |
| 5 | Ausschreibungen & Qualitätsmanagement | 2 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen | dossier complet, soumis à la GF | 1 |
| 6 | Ausschreibungen & Qualitätsmanagement | 1 | Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben | dépôt confirmé par le portail ou le client | **1 §7** (client, signature) |

Total : 14 jours ouvrés. **Démarrage** à la main (« Starten », avec l'Anlass égal à la Vergabe-Nr.), depuis l'Aufgabe 6. **Suite** : voir le lien QE3.

### E2 — `qm_jahresbewertung` : « QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen »

**Pourquoi :**
- il donne un contenu de pilotage au volet QM de la fonction (positions 3 et 5), sans reprendre le quotidien de `qm` (NK, Audit, Ecota) ;
- `qm` fournit les chiffres et valide les modèles ; `ausschreibung_qm` en tire les objectifs ;
- c'est aussi l'argument qualité des appels d'offres.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Ausschreibungen & Qualitätsmanagement | 10 | Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen) | tableau des chiffres de l'année déposé | 2 |
| 2 | QM & Nachhaltigkeit | 5 | Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern | bilan NK joint | 2 |
| 3 | Ausschreibungen & Qualitätsmanagement | 5 | Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen | la GF a décidé des objectifs | 1 (décision GF) |
| 4 | QM & Nachhaltigkeit | 3 | QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren | validation QM enregistrée | **1 §7** (validation = signature) |

Total : 23 jours ouvrés. **Démarrage** : lien QE1 (calendrier, chaque année). **Suite** : lien QE4.

### E3 — `steuer_finanzamt` : « Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung »

**Pourquoi :**
- c'est le volet impôts (positions 5 et 6, et la nouvelle position 7) ;
- un Bescheid laisse **un mois** pour l'Einspruch : 14 jours ouvrés au total tiennent dans ce délai, avec de la marge ;
- `buchhaltung` fournit les pièces (son Aufgabe 7 : questions au Steuerberater) et enregistre le paiement (son Aufgabe 6 : Kontoführung) ;
- `steuer` n'est **pas** sollicitée, car elle reste sur le mensuel.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Projektmanagement, Altlasten & Steuern | 1 | Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen | document scanné, date limite saisie | 2 |
| 2 | Buchhaltung & Digitalisierung | 3 | Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen | pièces transmises | 2 |
| 3 | Projektmanagement, Altlasten & Steuern | 5 | Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF | proposition (Einspruch, paiement ou classement) soumise à la GF | 1 |
| 4 | Projektmanagement, Altlasten & Steuern | 3 | Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung) | Einspruch déposé ou paiement ordonné | **1 §7** (argent qui sort, acte hors de l'app) |
| 5 | Buchhaltung & Digitalisierung | 2 | Kontoführung: Steuerzahlung erfassen und abgleichen | paiement rapproché sur le compte | **1 §7** (argent qui sort) |

**Démarrage** à la main, à l'arrivée du courrier (Anlass = numéro de dossier, sans nom). Aucun signal n'existe pour le courrier du Finanzamt, et il n'est pas proposé d'en créer un : le courrier arrive hors de l'app.

### E4 — `altfall_klaerung` : « Altfall: Klärung eines offenen Altfalls » (optionnel)

**Pourquoi :**
- il donne une forme suivie aux positions 3 et 4 (anciens dossiers) : prise en charge, proposition, **décision de la GF**, puis mise en œuvre ;
- l'Ablauf ne compte qu'une fonction : il ne vaut que pour la traçabilité (retard, blocage) et la décision de la GF ;
- si la GF préfère, l'Aufgabe 9 avec sa Frist mensuelle suffit, et cet Ablauf n'est pas créé.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Projektmanagement, Altlasten & Steuern | 5 | Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären | dossier ouvert dans la liste, avec ses pièces | 2 |
| 2 | Projektmanagement, Altlasten & Steuern | 5 | Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen | la GF a décidé | 1 |
| 3 | Projektmanagement, Altlasten & Steuern | 10 | Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen | dossier fermé | **1 §7** si la mesure fait sortir de l'argent ou touche une personne |

**Démarrage** à la main (Anlass = numéro de l'ancien dossier). **Suite** : lien QE6.

### E5 — `projekt_wochenstatus` : « Großprojekt: Wochenstand und Steuerung »

**Pourquoi :**
- les positions 1 et 2 (diriger et surveiller un grand projet) n'ont aujourd'hui aucun rendez-vous visible ;
- `projekt_controlling`, qui est mensuel et passe par `rechnungswesen` et `buchhaltung`, ne suffit pas pour un projet suivi chaque semaine ;
- `rechnungswesen` fournit le Soll/Ist (son Aufgabe 11) ;
- **aucune étape n'est confiée à l'Einsatzleitung**, pour ne pas alourdir Q-R.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Projektmanagement, Altlasten & Steuern | 2 | Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte) | état de la semaine déposé | 2 |
| 2 | Rechnungswesen | 2 | Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern | Soll/Ist du projet mis à jour | 2 |
| 3 | Projektmanagement, Altlasten & Steuern | 1 | Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen | rapport lu par la GF | 1 |

**Démarrage** : lien QE2 (chaque semaine, tant que le projet dure ; on éteint le lien à la fin du projet). **Suite** : lien QE5.

### Ajouts à des Abläufe existants

Ces étapes sont ajoutées **à la fin** : les numéros existants ne bougent pas, donc les liens U01 à U17 et R01 à R38 restent valides.

| Code | Ablauf (id) | Position | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max | Pourquoi |
|---|---|---|---|---|---|---|---|---|
| X1 | `neue_baustelle` | **7** (après 6, sur 7) | Ausschreibungen & Qualitätsmanagement | 5 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart | contrôle de démarrage enregistré | 2 | la fonction qui a gagné le marché vérifie que les exigences du client sont tenues au démarrage (position 4) ; `qm#5` reste la liste de contrôle générale |
| X2 | `jahresabschluss` | **6** (après 5, sur 6) | Projektmanagement, Altlasten & Steuern | 10 | Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen | déclarations annuelles validées avec le Steuerberater | **1 §7** (signature, envoi au Finanzamt) | le bilan (`steuer#5`) précède les déclarations USt, KSt et GewSt, qui reviennent à la position 6 |
| X3 *(optionnel)* | `nichtkonformitaet` | **5** (après 4, sur 5) | Ausschreibungen & Qualitätsmanagement | 2 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten | décision « à signaler au client » ou « non » | **1 §7** (part chez le client) | le lien F15 (fin de `nichtkonformitaet` vers `audit_probe`, « wesentlich ») suppose que quelqu'un juge le lien avec le client ; X3 rallonge chaque NK de 2 jours ouvrés, d'où l'option |

**Bloc de saisie** (écran Abläufe) :
- pour un **nouveau modèle** : *Neue Vorlage → Name → pour chaque Nr : Funktion (liste), Titel, Frist (Werktage) → Schritt hinzufügen → Speichern*. Les tableaux E1 à E5 donnent les trois champs, dans l'ordre ;
- pour un **ajout** (X1 à X3) : *Vorlage öffnen → Schritt hinzufügen (en dernier) → Funktion, Titel, Frist → Speichern*. Cela crée une nouvelle version ; les Abläufe en cours gardent leur copie.

---

## 4. Liens proposés (QUESTIONS pour la propriétaire, comme au §12)

| # | Von | Nach | Wenn | Niveau | Remarque |
|---|---|---|---|---|---|
| QE1 | `kalender:jaehrlich` | `qm_jahresbewertung` | en janvier, 1er jour ouvré | 2 (démarrage) | |
| QE2 | `kalender:woechentlich` | `projekt_wochenstatus` | chaque lundi, tant que le grand projet dure | 2 | à éteindre à la fin du projet |
| QE3 | `ende:ausschreibung_angebot` | `neue_baustelle` | marché attribué (Zuschlag) | 1 | **un fait, un déclencheur** : S20 (`glocke:machbarkeit_angenommen`) démarre déjà `neue_baustelle`. Ne garder QE3 que si le Zuschlag ne passe pas par l'acceptation de la Machbarkeit |
| QE4 | `ende:qm_jahresbewertung` | `prozess_verbesserung` | mesure décidée | 1 | |
| QE5 | `ende:projekt_wochenstatus` | `nachtrag` | prestation supplémentaire repérée | 1 | `nachtrag#1` est à l'Einsatzleitung (voir Q-R) |
| QE6 | `ende:altfall_klaerung` | `prozess_verbesserung` | la cause est dans un Ablauf | 1 | seulement si E4 est créé |

E1, E3 et E4 démarrent **à la main** : aucun lien n'est nécessaire. Dans le jumeau, ils sont simulés par des entrées `hand:*`, qui ne sont pas des sources de lien valides et ne sont pas à créer.

---

## 5. Contrôle avec le jumeau (scénario `empfohlen_mit_qe`)

Il s'agit de la répartition Q-R recommandée, plus E1, E2, E3, E4, E5, X1, X2 et les liens QE1 à QE6. X3, optionnel, est contrôlé à part.

| Mesure | Avant Q-E | Avec Q-E |
|---|---|---|
| Abläufe / étapes | 48 / 227 | **53 / 250** |
| `funktion_ungenutzt` | 2 | **0** |
| Cycles, liens invalides, étapes sans fonction | 0 | **0** |
| `projekt_altlasten_steuer` : étapes / Abläufe / somme des délais | 0 / 0 / 0 | **9 / 4 / 42** j. o. |
| `ausschreibung_qm` : étapes / Abläufe / somme des délais | 0 / 0 / 0 | **6 / 3 / 25** j. o. |
| Signaux de départ simulés / étapes planifiées | 69 / 787 | 72 / 892 |
| Charge en cascade `qm` | 110 | 128 |
| Charge en cascade `buchhaltung` | 78 | 90 |
| Charge en cascade `rechnungswesen` | 18 | 26 |
| Charge en cascade `sicherung` | 30 | 38 |
| Charge en cascade `einsatzleitung` | 90 | 100 (*) |
| Cascade la plus longue | 12 Abläufe, 51 j. o. | 13 Abläufe, 70 j. o. (`hand:ausschreibung` → `neue_baustelle` → …), profondeur 4 |
| `ausfallWirkung` `projekt_altlasten_steuer` | — | 4 Abläufe, 8 étapes retenues |
| `ausfallWirkung` `ausschreibung_qm` | — | 3 Abläufe, 8 étapes retenues |

(*) La charge de l'Einsatzleitung monte, mais aucune nouvelle étape ne lui est confiée. La hausse vient seulement des suites QE3 et QE5, qui mènent vers `neue_baustelle#6` et `nachtrag#1`. Sans QE3, elle disparaît en grande partie.

**Ancrage** (`verdrahten`, avec les Aufgaben du §2 ajoutées) :
- les 21 étapes de E1 à E5 et les 3 ajouts s'ancrent tous **dans la fonction de l'étape** ;
- la sûreté est « vorschlag », avec une proximité de 0,50 à 0,85, et aucune étape n'est `umgezogen` ;
- l'ancre la plus faible est `steuer_finanzamt#5` (0,50, Kontoführung) : poser une ancre `fest` à l'écran si on la garde ;
- sans les nouvelles Aufgaben (`projekt_altlasten_steuer` 7, 9, 10 et `ausschreibung_qm` 6, 8, 9), 7 étapes resteraient sans ancre (`ausschreibung_angebot#1` et `#6`, `qm_jahresbewertung#1`, `steuer_finanzamt#1` et `#4`, `altfall_klaerung#1`, `projekt_wochenstatus#3`) : **saisir les Aufgaben avant les Abläufe**.

**`ablaufPruefen`** : les 8 modèles (5 nouveaux, 3 complétés) sont valides. Les noms font de 38 à 62 caractères et les titres de 51 à 118.

---

## 6. Ce qui reste à la propriétaire

1. Oui, non ou correction pour chaque Aufgabe du §2, en particulier la **date de fin du projet** pour la position 10.
2. Oui, non ou correction pour E1 à E5 et X1 à X3 ; dire si E4 (anciens dossiers) est un Ablauf ou seulement une Aufgabe.
3. Les liens QE1 à QE6, en particulier **QE3 contre S20** (un seul déclencheur pour un nouveau marché).
4. Une Abteilung pour ces deux fonctions ? Elles n'en ont aucune. Avec Q-V (« chaque Abteilung voit sa partie », filtrage serveur), une fonction sans Abteilung n'est visible que par la GF. C'est peut-être voulu (fonctions de direction), mais à confirmer.
5. Q-A : aucune étape §7 de ce document ne passe au-dessus du niveau 1. Les démarrages QE1 et QE2 au niveau 2 suivent le cadre, après une simulation de 4 semaines réelles faite par le coordinateur.

**Réserves :**
- le sens de « Altlasten » est **déduit** du libellé de l'Aufgabe 3 (anciens dossiers de l'entreprise). Si c'était une pollution de sol sur un chantier, E4 serait à revoir ;
- les règles de Frist (jours d'acompte KSt et GewSt) suivent le calendrier légal habituel ; à confirmer avec le Steuerberater ;
- l'export ne dit rien de la charge réelle de ces deux fonctions : aucune donnée de temps n'a été lue.


<!-- ===== SOURCE : travail/M9/netz-1201/RAPPORT-QR-SIMULATION.md ===== -->

## Source : `travail/M9/netz-1201/RAPPORT-QR-SIMULATION.md`

# RAPPORT Q-R — Charge de l'Einsatzleitung : simulation avec le jumeau

Date : 01.12.2026. Lot D (M9). Document de travail, **aucun code de prod, aucune migration**.

Décision Q-R de la propriétaire (30.11, concept §13.1) : simuler d'abord avec le jumeau quelles étapes de l'Einsatzleitung peuvent passer à `sicherung` ou à `fuhrpark_uebergabe`, puis proposer une répartition. Ce rapport est cette simulation. La décision reste à la propriétaire (§6).

**Sources, en lecture seule :**
- export prod du 28.11 : `travail/M8/ablaeufe/ablaeufe-prod-20261128.json` (48 Abläufe, 227 étapes, 17 fonctions, 178 Aufgaben) ;
- jumeau `origin/m3/train59` @91d230b643 : `src/lib/zwilling/ablaufNetz.js` (`netzBauen`, `netzPruefen`, `simuliereSignal`, `ausfallWirkung`), avec les liens du catalogue `drahtVorschlaege.js` et les décisions D1 « ja » (`draht-entscheidungen-20261128.json`, 160 liens) ;
- l'ancrage d'étape vient de `verdrahten`, la validation de l'écran de `ablaufPruefen`.

**Fichiers joints :**
- script : `lotD/sim-qr.mjs` ;
- sortie brute : `lotD/sim-qr-sortie.json`. Elle ne contient que des ids, des dates et des nombres ; un contrôle du script refuse d'écrire si un titre de l'export s'y trouve.

La sortie est identique octet pour octet sous `TZ=UTC` et `TZ=Europe/Berlin`.

Aucun nom de personne dans ce document : seulement des ids de fonction, d'Ablauf et d'étape (`ablauf#nr`).

---

## 1. Recomptage

| Mesure | Concept (28.11) | **Recompté (01.12)** |
|---|---|---|
| Étapes portées par `einsatzleitung` | 38 | **38** sur 227 (16,7 %) |
| Abläufe où elle apparaît | 35 sur 48 | **35** sur 48 (73 %) |
| Abläufe où elle porte **l'étape 1** (rien ne démarre sans elle) | — | **11** |
| Somme des délais de ses étapes | — | **48** jours ouvrés |
| Abläufe où elle porte 2 étapes | — | 3 (`problem_baustelle`, `sicherungsplan`, `unterkunft`) |

Les 11 Abläufe où l'Einsatzleitung porte l'étape 1 :
- `arbeitsunfall`, `baustellenende`, `einsatz_zur_rechnung` ;
- `fahrgemeinschaft_ausfall`, `mietmaterial`, `monatsabschluss_lohn` ;
- `nachtrag`, `problem_baustelle`, `schicht_tausch` ;
- `unterkunft`, `wochenplan_bestaetigung`.

Pour comparer, les deux fonctions cibles :

| Fonction | Abteilung | Étapes | Abläufe | Somme des délais |
|---|---|---|---|---|
| `sicherung` | einsatzleiter (la même que l'Einsatzleitung) | 7 | 6 | 18 j. o. |
| `fuhrpark_uebergabe` | fuhrpark | 15 | 13 | 19 j. o. |

Le chiffre du concept est confirmé : la Buchhaltung apparaît bien dans 22 Abläufe.

**Charge en cascade.** On simule chacun des **69 signaux de départ** distincts (règles, Glocken, faits, chaînes, calendrier), un à la fois, le lundi 07.12.2026, en comptant toutes les suites, conditionnelles comprises. Cela donne **787 étapes planifiées**, dont :
- **140** pour l'Einsatzleitung (**17,8 %**, 1re fonction de la maison) ;
- 110 pour `qm`, 83 pour `verwaltung`, 78 pour `buchhaltung` ;
- 61 pour `fuhrpark_uebergabe` et 25 pour `sicherung`.

---

## 2. Les 38 étapes, une par une

Périmètre des fonctions cibles, d'après leurs Aufgaben dans l'export :
- **`sicherung`** : plans de sécurité, coordination de chantier, Baustellencheck et sa liste de contrôle, Betra.
- **`fuhrpark_uebergabe`** : demandes de véhicule et attribution, prise en charge et restitution (protocole), pannes, dommages et amendes, besoin en véhicules tiré du Wochenplan (colonne Auto), contrôle des permis, frais de véhicule.

L'Einsatzleitung garde ses Aufgaben propres :
- Einsatztabelle ;
- disposer et suivre le chantier ;
- Wochenplan et confirmations ;
- absences et remplacement ;
- covoiturages et véhicules par chantier ;
- double contrôle des plans de sécurité.

**Légende :**
- **A** : l'étape passe nettement dans le périmètre de la cible ;
- **B** : elle peut passer, sous une condition à trancher ;
- **R** : elle reste à l'Einsatzleitung ;
- **§7** : l'étape touche un garde-fou ; elle reste au niveau 1 au maximum, quel que soit son porteur.

| # | Étape | Délai | Contenu, en résumé | Verdict | Pourquoi |
|---|---|---|---|---|---|
| 1 | `abwesenheit_ersatz#3` | 1 | informer le client du changement de personnel | **R** §7 | part chez le client ; relève du planning |
| 2 | `arbeitsunfall#1` | 0 | prendre l'accident, sécuriser le chantier et le remplacement | **R** | le remplacement relève du planning ; la sécurisation est déjà faite par `sicherung` à l'étape 2 |
| 3 | `auslagen#2` | 2 | rattacher une dépense à l'Einsatz | **R** | lecture de l'Einsatztabelle ; le signal S11 vit hors de l'app, donc rare |
| 4 | `austritt#2` | 1 | retirer le salarié du planning, prévoir le remplacement | **R** §7 | décision qui touche une personne ; planning |
| 5 | `baustellenende#1` | 1 | inscrire la fin de chantier dans l'Einsatztabelle | **R** | l'Einsatztabelle est à l'Einsatzleitung |
| 6 | `einsatz_zur_rechnung#1` | 1 | mettre à jour l'Einsatztabelle à la fin de l'Einsatz | **R** | idem |
| 7 | `fahrgemeinschaft_ausfall#1` | 0 | désigner un nouveau conducteur et prévenir les passagers | **B → FU** | `fuhrpark_uebergabe` connaît les permis et remet le véhicule à l'étape 2 ; condition : covoiturage seulement, sans changer les équipes |
| 8 | `fahrzeug#3` | 1 | assurer les trajets du véhicule jusqu'au TÜV | **A → FU** | « couvrir le besoin en véhicules » est une Aufgabe de `fuhrpark_uebergabe` |
| 9 | `fahrzeug_nehmen#3` | 1 | noter le véhicule dans le planning | **A → FU** | colonne Auto, déjà tenue par FU (`wochenplan_bestaetigung#2`) ; les étapes 1 et 2 sont déjà FU |
| 10 | `fahrzeug_rueckgabe#3` | 1 | libérer le véhicule dans le planning | **A → FU** | idem ; l'étape 1 est FU |
| 11 | `fahrzeug_schaden#2` | 0 | tenir compte de la panne dans le planning | **A → FU** | FU donne le véhicule de remplacement à l'étape 1 ; si personne ne roule plus, le signal `fahrt_nach_planaenderung`, routé vers l'Einsatzleitung, la prévient |
| 12 | `fuehrerschein_kontrolle#3` | 1 | assurer un conducteur pour les postes touchés | **B → FU** | FU contrôle le permis à l'étape 1 ; condition : choisir un autre conducteur dans le même covoiturage |
| 13 | `ln_anforderung#4` | 2 | écarts entre LN et Einsatztabelle | **R** | Einsatztabelle |
| 14 | `material_verlust#2` | 1 | assurer du matériel de remplacement | **R** | hors périmètre SI et FU ; meilleur porteur hors Q-R : `material_logistik` |
| 15 | `mietmaterial#1` | 1 | annoncer le besoin de matériel loué (chantier, période) | **A → SI** | le besoin vient du plan de sécurité (barrières, avertisseurs), et S88 démarre sur « Projektierung geprüft » |
| 16 | `mitarbeitergespraech#2` | 1 | caler le rendez-vous avec l'Einsatz | **R** §7 | entretien avec une personne ; planning |
| 17 | `monatsabschluss_lohn#1` | 2 | clôturer l'Einsatztabelle du mois | **R** §7 | paie (nom seulement) |
| 18 | `nachtrag#1` | 1 | signaler une prestation supplémentaire (quantité, photos, LN) | **B → SI** | constat de terrain possible par `sicherung` ; condition : qui est sur place ? |
| 19 | `nachweis_ablauf#2` | 1 | couvrir les postes jusqu'au renouvellement | **R** | réaffecter des personnes relève du planning |
| 20 | `neue_baustelle#6` | 1 | confirmer le démarrage et suivre le chantier | **R** | Aufgabe propre (« Baustelle verfolgen ») |
| 21 | `nichtkonformitaet#2` | 3 | appliquer la mesure sur le chantier | **R** | `sicherung` contrôle l'efficacité à l'étape 3 : ne pas contrôler son propre travail |
| 22 | `problem_baustelle#1` | 0 | prendre le signalement du salarié | **R** | premier contact, délai 0 |
| 23 | `problem_baustelle#3` | 2 | appliquer la solution, répondre au salarié | **B → SI** | si le problème est de chantier ou de sécurité ; s'il touche une personne, il reste à l'Einsatzleitung |
| 24 | `projekt_controlling#2` | 2 | confirmer les heures réelles et les Einsätze par projet | **R** | Einsatztabelle ; proche des heures (gel Istzeit) |
| 25 | `qualitaet_baustelle#3` | 3 | corriger les défauts du Baustellencheck | **B → SI** | `sicherung` fait le check à l'étape 2 ; `qm` reste le tiers indépendant à l'étape 5 |
| 26 | `schicht_tausch#1` | 1 | vérifier l'échange et le porter au plan | **R** | planning |
| 27 | `sicherungsplan#2` | 2 | double contrôle du plan de sécurité | **R** | `sicherung` en est l'auteur à l'étape 1 : le contrôle ne peut pas lui revenir |
| 28 | `sicherungsplan#4` | 1 | préparer l'instruction des salariés pour le chantier | **A → SI** | l'auteur du plan prépare l'instruction ; le signal `einweisung_fehlt`, routé vers l'Einsatzleitung sans Aufgabe, est à revoir |
| 29 | `strafzettel#3` | 1 | confirmer le conducteur au jour de l'infraction dans l'Einsatztabelle | **B → FU** §7 | FU trouve déjà le conducteur à l'étape 2 ; il faudrait un droit de lecture du plan d'un jour passé (Q-V, filtre serveur) ; mène à une retenue (§7) |
| 30 | `tank_beleg_fehlt#2` | 2 | confirmer les trajets et l'Einsatz au jour du plein | **B → FU** §7 | même condition de lecture ; mène à une retenue (§7) |
| 31 | `tank_kontrolle#4` | 2 | adapter le planning aux frais de trajet | **R** | planning |
| 32 | `unterkunft#1` | 1 | annoncer le besoin de logement (chantier, période, nombre) | **R** | planning ; c'est l'étape 1 |
| 33 | `unterkunft#6` | 1 | communiquer le logement aux salariés | **R** | hors périmètre SI et FU ; meilleur porteur hors Q-R : `rechnung_unterkunft`, qui le fait déjà dans `unterkunft_einzug#2` |
| 34 | `unterkunft_einzug#3` | 1 | organiser le covoiturage depuis le logement | **B → FU** | même logique que #7 ; condition identique |
| 35 | `unterkunft_problem#2` | 1 | vérifier l'Einsatz des salariés touchés | **R** | planning |
| 36 | `unterweisung_schulung#3` | 2 | libérer les participants dans le planning | **R** | planning |
| 37 | `urlaub_antrag#2` | 2 | comparer le congé au Wochenplan, prévoir le remplacement | **R** §7 | Urlaub (nom de paie) ; planning |
| 38 | `wochenplan_bestaetigung#1` | 1 | envoyer le Wochenplan, suivre les confirmations | **R** | Aufgabe propre ; c'est l'étape 1 |

**Bilan :**
- **A : 6 étapes**, dont 4 vers `fuhrpark_uebergabe` et 2 vers `sicherung` ;
- **B : 8 étapes**, dont 5 vers FU et 3 vers SI ;
- **R : 24 étapes**, dont 2 qui auraient un meilleur porteur hors du périmètre Q-R (`material_verlust#2` vers `material_logistik`, `unterkunft#6` vers `rechnung_unterkunft`).

---

## 3. Les répartitions simulées

| Code | Contenu | Étapes déplacées |
|---|---|---|
| `ist` | (i) l'état actuel, l'export du 28.11 | 0 |
| `vorschlag_a` | les 6 étapes A | 6 |
| `empfohlen` | (ii) **recommandée** : A, plus les 3 B « covoiturage » (#7, #12, #34) | 9 |
| `vorschlag_ab` | A et B, soit tout ce qui est possible | 14 |
| `empfohlen_mit_qe` | `empfohlen`, plus la proposition Q-E (voir PROPOSITION-QE) | 9 |

**Méthode de déplacement :**
- on change seulement la fonction et le titre de l'étape ; son **numéro ne bouge pas**, donc les liens `schritt:…#n` (U01 à U17) et `…#n` (R01 à R38) restent valides ;
- le titre est réécrit pour s'ancrer à une Aufgabe de la fonction cible. Sinon, `verdrahten` rattacherait l'étape, par son titre, à l'Aufgabe d'origine de l'Einsatzleitung (`schritt_umgezogen`) ;
- contrôle : **les 14 étapes déplacées s'ancrent dans leur nouvelle fonction**, ancre « vorschlag », proximité de 0,53 à 0,76, aucune `umgezogen`. Les 14 Abläufe modifiés passent `ablaufPruefen`.

---

## 4. Résultats

### 4.1 Charge par fonction

**Statique :** étapes / Abläufe / somme des délais en jours ouvrés.

| Fonction | `ist` | `vorschlag_a` | **`empfohlen`** | `vorschlag_ab` |
|---|---|---|---|---|
| `einsatzleitung` | 38 / 35 / 48 | 32 / 30 / 43 | **29 / 27 / 41** | 24 / 23 / 32 |
| … dont étapes 1 | 11 | 10 | **9** | 8 |
| `fuhrpark_uebergabe` | 15 / 13 / 19 | 19 / 13 / 22 | **22 / 14 / 24** | 24 / 15 / 27 |
| `sicherung` | 7 / 6 / 18 | 9 / 7 / 20 | **9 / 7 / 20** | 12 / 8 / 26 |

**En cascade :** étapes planifiées sur les 69 signaux, soit 787 étapes au total.

| Fonction | `ist` | `vorschlag_a` | **`empfohlen`** | `vorschlag_ab` |
|---|---|---|---|---|
| `einsatzleitung` | **140** (17,8 %, 1re) | 111 (14,1 %, 1re) | **90** (11,4 %, 3e) | 75 (9,5 %, 5e) |
| `fuhrpark_uebergabe` | 61 (5e) | 85 (3e) | **106** (2e) | 112 (1re) |
| `sicherung` | 25 | 30 | **30** | 39 |
| `qm` | 110 | 110 | 110 (1re) | 110 |

### 4.2 Longueur des cascades

Les délais ne changent pas : la longueur des cascades est **la même dans toutes les répartitions** :

| Mesure | Valeur |
|---|---|
| Cascade la plus longue | 12 Abläufe, 63 étapes, 51 jours ouvrés (signal `glocke:machbarkeit_angenommen` ou `kette:neuer_auftrag`, fin le 18.02.2027) |
| Profondeur maximale | 3 niveaux |
| Moyenne | 2,58 Abläufe et 18,1 jours ouvrés par signal |
| Cycles | aucun |
| Contrôle du réseau (`netzPruefen`) | aucune étape sans fonction, aucun lien invalide |

Avec la proposition Q-E, la cascade la plus longue passe à 13 Abläufe et 70 jours ouvrés. C'est la chaîne Ausschreibung → `neue_baustelle`, dans le pire cas où toutes les suites ont lieu.

### 4.3 Einsatzleitung absente sur toute la période

`simuliereSignal` avec `ausfall: ["einsatzleitung"]` :

| Mesure | `ist` | `vorschlag_a` | **`empfohlen`** | `vorschlag_ab` |
|---|---|---|---|---|
| Signaux dont la cascade bloque (sur 69) | 57 | 49 | **43** | 36 |
| Étapes encore réalisées (sur 787) | 148 | 199 | **221** (+49 %) | 262 (+77 %) |
| Étapes bloquantes | 62 | 54 | **47** | 41 |
| `ausfallWirkung` : Abläufe touchés | 35 | 30 | **27** | 23 |
| `ausfallWirkung` : étapes retenues derrière | 99 | 85 | **83** | 69 |

Exemples de signaux, dans la répartition `empfohlen` :

| Signal | Avant (`ist`) | Après (`empfohlen`) |
|---|---|---|
| `regel:fahrzeug_bedarf` | bloqué à `fahrzeug_nehmen#3` | les 4 étapes passent |
| `glocke:fahrgemeinschaft_fahrer_ausgefallen` | bloqué à l'étape 1 | les 3 étapes passent |
| `glocke:fz_panne` | 1 étape sur 13 | 9 étapes sur 13 ; bloque encore à `strafzettel#3` (B non retenu) |

Ce que la répartition ne débloque pas :
- `glocke:arbeitsunfall`, `regel:schicht_problem` et `kalender:woechentlich` restent bloqués **dès l'étape 1** ;
- l'Einsatzleitung y porte l'entrée (`arbeitsunfall#1`, `problem_baustelle#1`, `wochenplan_bestaetigung#1`), et ces étapes doivent rester (§2).

### 4.4 Einsatzleitung absente deux semaines

Fenêtre : du 07.12 au 18.12.2026, soit 10 jours ouvrés, comparée avant et après la répartition.

Le jumeau ne connaît que l'absence « sur toute la période ». Le script ajoute donc un parcours **borné** (`simuliereFenster`) :
- c'est le même parcours, avec les mêmes liens, les mêmes délais et le même `werktagePlus` ;
- une étape de l'Einsatzleitung qui commencerait dans la fenêtre attend le 21.12 ;
- **contrôle** : sans fenêtre, il redonne exactement la chronologie du jumeau (69 signaux, 0 écart).

| Mesure | `ist` | `vorschlag_a` | **`empfohlen`** | `vorschlag_ab` |
|---|---|---|---|---|
| *Signaux arrivés le 07.12 (1er jour d'absence)* | | | | |
| Étapes qui attendent le retour | 57 | 46 | **40** | 35 |
| Signaux touchés (sur 69) | 53 | 42 | **36** | 31 |
| Retard cumulé des fins de cascade | 435 j. o. | 362 | **317** (−27 %) | 278 |
| Retard maximal d'une cascade | 10 j. o. | 10 | **10** | 10 |
| *Signaux arrivés le 30.11 (une semaine avant)* | | | | |
| Étapes qui attendent le retour | 34 | 26 | **12** | 11 |
| Signaux touchés | 25 | 19 | **10** | 10 |
| Retard cumulé | 141 j. o. | 111 | **46** (−67 %) | 42 |

Les étapes qui attendent encore dans `empfohlen` sont les 24 étapes R et les 5 étapes B non retenues. Les plus fréquentes :
- `abwesenheit_ersatz#3`, `material_verlust#2`, `nachweis_ablauf#2` et `problem_baustelle#1`, 4 cascades chacune ;
- `baustellenende#1`, `nichtkonformitaet#2` et `tank_beleg_fehlt#2`, 2 cascades chacune.

### 4.5 Le revers : la nouvelle fragilité

- `fuhrpark_uebergabe` devient la 2e fonction en cascade (106, contre 61). `ausfallWirkung` sur elle : 14 Abläufe et 40 étapes retenues, contre 13 et 38 aujourd'hui.
- `sicherung` reste modeste : 9 étapes et 7 Abläufe, 30 en cascade.
- Dans `vorschlag_ab`, FU passe 1re (112) : on déplacerait simplement le goulot. C'est une des raisons de ne pas recommander A et B en entier.

---

## 5. Répartition recommandée, à décider par la propriétaire

**Recommandation : `empfohlen`, soit 9 étapes déplacées.**

**Résultat pour l'Einsatzleitung :**

| Mesure | Avant | Après |
|---|---|---|
| Étapes | 38 | **29** |
| Abläufe | 35 | **27** |
| Étapes 1 | 11 | **9** |
| Charge en cascade | 140 | **90** (−36 %) |

| Mesure en cas d'absence | Avant | Après |
|---|---|---|
| Absence totale : signaux bloqués | 57 | **43** |
| Absence totale : étapes réalisées | 148 | **221** |
| 2 semaines : étapes en attente | 57 | **40** |
| 2 semaines : retard cumulé | 435 j. o. | **317** j. o. |
| 2 semaines, signal arrivé une semaine plus tôt : retard cumulé | 141 j. o. | **46** j. o. |

**Prix à payer :**

| Fonction | Avant | Après |
|---|---|---|
| `fuhrpark_uebergabe` : étapes | 15 | **22** |
| `fuhrpark_uebergabe` : charge en cascade | 61 | **106** |
| `sicherung` : étapes | 7 | **9** |
| `sicherung` : charge en cascade | 25 | **30** |

**Blocs prêts à saisir** dans l'écran Abläufe : *Ablauf öffnen → Schritt n → Funktion, Titel*. Le délai ne change pas. La propriétaire coche chaque ligne : oui ou non.

| ✔ | Ablauf | Schritt | Funktion (neu) | Titel (neu) | Frist |
|---|---|---|---|---|---|
| ☐ | `fahrzeug` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeugbedarf aus dem Wochenplan decken: Fahrten des Fahrzeugs bis zum TÜV absichern | 1 |
| ☐ | `fahrzeug_nehmen` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto) | 1 |
| ☐ | `fahrzeug_rueckgabe` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben | 1 |
| ☐ | `fahrzeug_schaden` | 2 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen | 0 |
| ☐ | `mietmaterial` | 1 | Sicherung & Baustellenkoordination | Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum) | 1 |
| ☐ | `sicherungsplan` | 4 | Sicherung & Baustellenkoordination | Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten | 1 |
| ☐ | `fahrgemeinschaft_ausfall` | 1 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: neuen Fahrer bestimmen und Mitfahrer informieren | 0 |
| ☐ | `fuehrerschein_kontrolle` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen | 1 |
| ☐ | `unterkunft_einzug` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: Fahrgemeinschaft ab der Unterkunft einteilen | 1 |

Toutes les lignes tiennent dans les 120 caractères du champ Titel (de 78 à 115). Le niveau d'automatisation reste celui de l'étape : 1 par défaut, puis selon la répartition Q-A.

**Option, à trancher ligne par ligne** : les 5 étapes B non retenues.

| ✔ | Ablauf | Schritt | Funktion (neu) | Titel (neu) | Frist | Condition |
|---|---|---|---|---|---|---|
| ☐ | `strafzettel` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Pannen, Schäden, Unfälle und Bußgelder bearbeiten: Fahrer am Tattag mit der Einsatztabelle abgleichen | 1 | FU lit l'Einsatztabelle d'un jour passé (filtre Q-V) ; §7 retenue |
| ☐ | `tank_beleg_fehlt` | 2 | Fuhrpark: Fahrzeugübergabe & Schäden | Kfz-Kosten erfassen: Fahrten am Tanktag mit Übergabeprotokoll und Einsatztabelle abgleichen | 2 | idem ; §7 retenue |
| ☐ | `nachtrag` | 1 | Sicherung & Baustellenkoordination | Baustelle koordinieren: Mehrleistung auf der Baustelle melden (Menge, Fotos, LN) | 1 | `sicherung` est sur place au moment de la prestation |
| ☐ | `qualitaet_baustelle` | 3 | Sicherung & Baustellenkoordination | Baustelle koordinieren: Mängel aus dem Baustellencheck beheben | 3 | accepter que celui qui contrôle corrige (`qm` reste le tiers à l'étape 5) |
| ☐ | `problem_baustelle` | 3 | Sicherung & Baustellenkoordination | Baustelle koordinieren: Lösung umsetzen und dem Mitarbeiter antworten | 2 | seulement pour les problèmes de chantier, pas de personne |

**Ce qui accompagne la décision :**

1. **Le vrai levier contre l'absence, c'est le remplaçant, pas la répartition.** Même avec `empfohlen`, 43 signaux sur 69 bloquent sans Einsatzleitung, parce qu'elle porte l'entrée de 9 Abläufe, dont le Wochenplan, l'accident et le problème de chantier.
   - Le jumeau compte une fonction absente comme une fonction **sans porteur**.
   - En réel, la règle D1 (`tagesbericht_traeger_am`) passe au remplaçant.
   - Recommandation : désigner un remplaçant pour `einsatzleitung`. Le titulaire de `sicherung` est un candidat naturel : même Abteilung, et déjà dans 7 Abläufe.
   - Un banc pourra le montrer quand le jumeau saura lire D1.
2. **Stamm à ajuster avec les 3 B covoiturage.** L'Aufgabe de l'Einsatzleitung « covoiturages et véhicules par chantier » (position 9) porte le signal `fahrt_nach_planaenderung`.
   - Si les covoiturages passent à FU, cette Aufgabe doit être partagée ou déplacée.
   - `verdrahten` dira alors `signal_umgezogen` ; c'est voulu, à valider.
3. **Signal `einweisung_fehlt`** : il est routé vers l'Einsatzleitung sans Aufgabe. Avec `sicherungsplan#4` chez `sicherung`, il serait plus juste de le router vers `sicherung` (question de routage, M3).
4. **Hors Q-R, pour une décision suivante** : `material_verlust#2` irait à `material_logistik` et `unterkunft#6` à `rechnung_unterkunft`. L'Einsatzleitung passerait alors à 27 étapes.
5. **Effet sur l'existant** : modifier un modèle crée une nouvelle version. Les Abläufe en cours gardent leur copie figée (`ablaufKopie`) : rien ne change pour eux. Aucun lien n'est à modifier, puisque les numéros d'étape sont conservés.

---

## 6. Réserves

- **Aucune fréquence réelle.** Chaque signal pèse 1. La prod n'est pas lue, et les « 4 semaines réelles » du §8 restent à faire par le coordinateur.
  - Un Ablauf démarré par plusieurs signaux compte plusieurs fois : `problem_baustelle` par 4, `abwesenheit_ersatz` par 4, `fahrzeug` par 4.
  - Les parts relatives sont donc indicatives ; les comparaisons entre répartitions, elles, sont justes, car c'est la même base.
- **Pire cas.** Toutes les suites conditionnelles sont comptées comme réalisées (`wenn` …), comme au §12.
- **Sous-Abläufe** (`schritt:A#n`, U01 à U17) : le jumeau ne relaie qu'à la fin d'un Ablauf. Ils sont donc datés à la fin de A, au plus tard. Cela compte dans les dates, pas dans la charge.
- **Liens S96 et S97** (après D1) : ils n'ont pas de décision dans le fichier D1, et sont donc hors simulation. Ils ne visent que `fahrzeug` et `fahrzeug_schaden`, déjà démarrés par d'autres signaux.
- **Absence bornée** : c'est une extension du script, pas une fonction du jumeau. Elle est contrôlée à l'identique sans fenêtre (0 écart sur 69 signaux).
- **Étapes ambiguës** :
  - `arbeitsunfall#1` mêle sécurisation et remplacement ; on pourrait la scinder en deux étapes, mais cela renumérote et casse U05 ;
  - `baustellenende#1` pourrait être faite par `sicherung` si elle tient la fin de chantier ;
  - `fahrzeug_schaden#2` est en A seulement parce que FU fournit le véhicule de remplacement ; sans véhicule, l'Einsatzleitung reprend la main par le signal `fahrt_nach_planaenderung` ;
  - les 8 étapes B dépendent toutes d'une condition humaine.
- **Ancrage « vorschlag »** : les titres proposés s'ancrent par ressemblance (de 0,53 à 0,76), pas par `aufgabe_id`. Une ancre `fest` se pose à l'écran (G4) si on veut la figer.

Pour rejouer : `node lotD/sim-qr.mjs <worktree origin/m3/train59> <export.json> <sortie.json>`. Le worktree doit avoir `node_modules`.


<!-- ===== SOURCE : travail/M9/netz-1201/SAISIE-QE-QR.md ===== -->

## Source : `travail/M9/netz-1201/SAISIE-QE-QR.md`

# SAISIE Q-E / Q-R — blocs de saisie pour la Leitung

> **02.12 : la partie Q-R (§5) est ANNULÉE par la propriétaire — tout reste à l'Einsatzleitung. Seule la partie Q-E est à saisir.**

Date : 02.12.2026. Lot D (M9). Document de saisie. **Aucun code, aucune migration, aucun accès prod** : aucune session ne saisit de données en prod.

**Objet.** Traduire en gestes d'écran les décisions de la propriétaire du 02.12 :
- **Q-E « oui »** à la proposition telle qu'écrite (`PROPOSITION-QE.md`) : toutes les Aufgaben du §2, les Abläufe E1 à E5 (E4 compris), les ajouts X1 à X3 (X3 compris), et les liens QE1, QE2, QE4, QE5, QE6 ;
- **Q-R « d'accord »** pour `empfohlen` (`RAPPORT-QR-SIMULATION.md` §5) : les 9 étapes. Les 5 étapes B optionnelles **ne sont pas** reprises.

**Qui saisit.** La Leitung elle-même, à l'écran « Tagesberichte · Team », onglets **Stamm** et **Abläufe**. Chaque ligne ☐ se coche une fois faite.

**Effet sur l'existant.** Modifier un modèle d'Ablauf (« Bearbeiten » → « Speichern ») crée **une nouvelle version**. Les Abläufe déjà en cours gardent leur **copie figée** (`ablaufKopie`) : rien ne change pour eux. Les numéros d'étape existants ne bougent pas, donc aucun lien existant n'est à modifier.

**Libellés.** Les textes entre « » sont ceux de l'écran (code `origin/m3/train67`, lu en lecture seule) :
- Stamm › Aufgaben : `src/modules/tagesbericht/components/StammEditor.jsx`, Frist : `components/Fristen.jsx` ;
- Abläufe : `components/AblaufVerwaltung.jsx` (règles : `ablauf.js`, `ablaufPruefen`) ;
- Verbindungen : `components/NetzVerbindungen.jsx` (catalogue : `src/lib/zwilling/drahtVorschlaege.js`).

Aucun nom de personne : fonctions, ids d'Ablauf et positions seulement. Les marques **⚑ Pn** renvoient aux points ouverts du §8.

---

## 0. Ce que les écrans permettent (relevé du code)

| Écran | Champs et boutons | Limites contrôlées |
|---|---|---|
| Stamm › « Aufgaben » | « Funktion » (liste) · « Neue Aufgabe » (Titel) · « gültig ab » (date) · « Aufgabe anlegen » → bloc « Was sich ändert » → « Speichern » | Titel 1 à 120 signes. **Pas de champ Position** : la nouvelle Aufgabe prend la place suivante (dernière + 1), d'où l'ordre de saisie imposé. **Pas de champ « gültig bis »** à la création : une fin se pose ensuite par « ab » + « Entfällt ab Datum ». |
| Stamm › « Aufgaben » › Frist | « Frist festlegen » → « Frist » (« monatlich am Tag … », « monatlich am letzten Werktag », « wöchentlich am … », « quartalsweise », « jährlich am TT.MM. ») → « Wochentag » / « Monat im Quartal » / « Monat » / « Tag » → « Frist speichern » | **Une seule Frist par Aufgabe.** Le bouton n'existe que si la clé `tagesbericht:fristen` est allumée. Samedi, dimanche, férié RP : le Werktag d'avant. |
| Abläufe › « Ablaufvorlagen » | « Neuer Ablauf » / « Bearbeiten » → « Name » → pour chaque « Schritt n » : « Funktion » (liste), « Titel », « Frist (Werktage) » → « Schritt hinzufügen » → « Speichern » | Name 1 à 80 signes · 1 à 8 étapes (« Höchstens 8 Schritte ») · Titel 1 à 120 signes · Frist 0 à 30. **Pas de champ Kennung** : l'id est tiré du Name à la première sauvegarde, puis ne change plus. **Pas de champ pour poser une ancre** (seulement « Verknüpfung lösen »). |
| Abläufe › « Vorschläge des Netzes » › « Verbindungen (Stufe) » | par lien du catalogue : « Ja » → « Ja, Vorschlagen erlauben » · « Nein » · « Zurücknehmen » | **On décide un lien qui existe déjà dans le catalogue du code ; on ne crée pas de lien.** Pas de champ von / nach / wenn. Au plus « Vorschlagen » (Stufe 1). |

---

## 1. Ordre de saisie

1. **Stamm › Aufgaben** (§2) : d'abord, sinon 7 étapes des nouveaux Abläufe restent sans ancre (PROPOSITION-QE §5).
2. **Nouveaux Abläufe E1 à E5** (§3).
3. **Ajouts X1 à X3** sur des Abläufe existants (§4).
4. **Les 9 étapes Q-R** (§5).
5. **Les liens QE1, QE2, QE4, QE5, QE6** (§6) : seulement après le lot de code M3 qui les ajoute au catalogue.

Ne rien saisir du §8 avant décision.

---

## 2. Stamm › Aufgaben (11 Aufgaben neuves)

**Avant de commencer :**
- ☐ Stamm → « Aufgaben » → « Funktion » : *Projektmanagement, Altlasten & Steuern* → la liste montre **6** Aufgaben actuelles (1 à 6). Sinon : s'arrêter et le signaler (les positions ne tomberaient plus juste).
- ☐ Stamm → « Aufgaben » → « Funktion » : *Ausschreibungen & Qualitätsmanagement* → la liste montre **5** Aufgaben actuelles (1 à 5). Même règle.

**« gültig ab »** : 01.12.2026 (valeur de la proposition). Le champ propose la date du jour ; garder 01.12.2026 sauf décision contraire de la Leitung.

**Geste commun** (répété pour chaque Aufgabe ci-dessous) : « Aufgabe anlegen » ouvre le bloc « Was sich ändert » ; « Speichern » y enregistre (tout ou rien).

### 2.1 `projekt_altlasten_steuer` — *Projektmanagement, Altlasten & Steuern* (⚑ P2, visibilité seulement)

**Position 7** (55 signes)
- ☐ Stamm → « Aufgaben » → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Steuerbescheide prüfen und Einspruchsfristen überwachen`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- (aucune Frist : départ à l'arrivée du courrier, Ablauf `steuer_finanzamt`)

**Position 8** (50 signes) — ⚑ P5 pour la Frist
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Steuervorauszahlungen und Steuertermine überwachen`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- Frist : **NE PAS SAISIR** (deux règles proposées, l'écran n'en accepte qu'une ; voir P5).

**Position 9** (39 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Altfälle-Liste führen und nachverfolgen`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 9 → « Frist festlegen » → « Frist » : monatlich am Tag …
- ☐ Stamm → Aufgabe 9 → « Tag » : 15
- ☐ Stamm → Aufgabe 9 → « Frist speichern »

**Position 10** (45 signes) — ⚑ P1 (fin de validité)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Projekt-Statusbericht an die Geschäftsführung`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 10 → « Frist festlegen » → « Frist » : wöchentlich am …
- ☐ Stamm → Aufgabe 10 → « Wochentag » : Freitag
- ☐ Stamm → Aufgabe 10 → « Frist speichern »
- La fin (« gültig bis » = fin du projet) : **NE PAS SAISIR**, voir P1.

**Position 11** (17 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `SPEZIALE AUFGABEN`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »

**Position 12** (9 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `SONSTIGES`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »

- ☐ Contrôle : la liste montre 12 Aufgaben, 7 à 12 dans l'ordre ci-dessus.

### 2.2 `ausschreibung_qm` — *Ausschreibungen & Qualitätsmanagement* (⚑ P2, visibilité seulement)

**Position 6** (42 signes)
- ☐ Stamm → « Aufgaben » → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Vergabeportale und Ausschreibungen sichten`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 6 → « Frist festlegen » → « Frist » : wöchentlich am …
- ☐ Stamm → Aufgabe 6 → « Wochentag » : Montag
- ☐ Stamm → Aufgabe 6 → « Frist speichern »

**Position 7** (70 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 7 → « Frist festlegen » → « Frist » : quartalsweise
- ☐ Stamm → Aufgabe 7 → « Monat im Quartal » : 1. Monat
- ☐ Stamm → Aufgabe 7 → « Tag » : 15
- ☐ Stamm → Aufgabe 7 → « Frist speichern »

**Position 8** (63 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Angebotsunterlagen zusammenstellen und Abgabefristen überwachen`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- (aucune Frist : la date de dépôt vient de l'appel d'offres, Ablauf `ausschreibung_angebot`)

**Position 9** (42 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Jährliche QM-Bewertung (Management-Review)`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 9 → « Frist festlegen » → « Frist » : jährlich am TT.MM.
- ☐ Stamm → Aufgabe 9 → « Monat » : 1
- ☐ Stamm → Aufgabe 9 → « Tag » : 15
- ☐ Stamm → Aufgabe 9 → « Frist speichern »

**Position 10** (17 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `SPEZIALE AUFGABEN`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »

**Position 11** (9 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `SONSTIGES`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »

- ☐ Contrôle : la liste montre 11 Aufgaben, 6 à 11 dans l'ordre ci-dessus.

Pour chaque Frist, la ligne « Vorschau » montre les 3 prochaines dates : la vérifier avant « Frist speichern ».

---

## 3. Abläufe › « Neuer Ablauf » (E1 à E5)

**La Kennung.** L'écran tire l'id du Name à la **première** sauvegarde, puis il ne change plus. Pour obtenir l'id court de la proposition :
1. premier « Speichern » avec le **Name court** (il donne l'id) ;
2. puis « Bearbeiten » → Name long → « Speichern » (nouvelle version, même id).

Avant chaque modèle : vérifier qu'aucun modèle de la liste ne porte déjà ce Name court. Sinon l'écran ajouterait « _2 » à l'id, et le lien M3 (§6) devrait reprendre cet id.

**Geste entre deux étapes** : « Schritt hinzufügen » ajoute le « Schritt » suivant.

### E1 — `ausschreibung_angebot` (6 étapes, 14 j. o.)

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `Ausschreibung Angebot` (donne l'id `ausschreibung_angebot`)
- ☐ Schritt 1 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 1 → « Titel » (112) : `Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen`
- ☐ Schritt 1 → « Frist (Werktage) » : 2
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : Rechnungswesen
- ☐ Schritt 2 → « Titel » (83) : `Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung)`
- ☐ Schritt 2 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Sicherung & Baustellenkoordination
- ☐ Schritt 3 → « Titel » (71) : `Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren`
- ☐ Schritt 3 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 4 → « Funktion » : Rechnungswesen
- ☐ Schritt 4 → « Titel » (72) : `Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen`
- ☐ Schritt 4 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 5 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 5 → « Titel » (109) : `Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen`
- ☐ Schritt 5 → « Frist (Werktage) » : 2
- ☐ « Schritt hinzufügen » → Schritt 6 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 6 → « Titel » (114) : `Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben`
- ☐ Schritt 6 → « Frist (Werktage) » : 1
- ☐ « Speichern » (message « Ablauf gespeichert. »)
- ☐ Abläufe → modèle « Ausschreibung Angebot » → « Bearbeiten » → « Name » : `Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe` (60)
- ☐ « Speichern »

Démarrage : à la main (« Starten », « Anlass » = Vergabe-Nr.), aucun lien.

### E2 — `qm_jahresbewertung` (4 étapes, 23 j. o.)

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `QM Jahresbewertung` (donne l'id `qm_jahresbewertung`)
- ☐ Schritt 1 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 1 → « Titel » (106) : `Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen)`
- ☐ Schritt 1 → « Frist (Werktage) » : 10
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : QM & Nachhaltigkeit
- ☐ Schritt 2 → « Titel » (98) : `Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern`
- ☐ Schritt 2 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 3 → « Titel » (99) : `Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen`
- ☐ Schritt 3 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 4 → « Funktion » : QM & Nachhaltigkeit
- ☐ Schritt 4 → « Titel » (86) : `QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren`
- ☐ Schritt 4 → « Frist (Werktage) » : 3
- ☐ « Speichern »
- ☐ Abläufe → modèle « QM Jahresbewertung » → « Bearbeiten » → « Name » : `QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen` (60)
- ☐ « Speichern »

Démarrage : lien QE1. Suite : lien QE4.

### E3 — `steuer_finanzamt` (5 étapes, 14 j. o.)

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `Steuer Finanzamt` (donne l'id `steuer_finanzamt`)
- ☐ Schritt 1 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 1 → « Titel » (107) : `Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen`
- ☐ Schritt 1 → « Frist (Werktage) » : 1
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : Buchhaltung & Digitalisierung
- ☐ Schritt 2 → « Titel » (80) : `Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen`
- ☐ Schritt 2 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 3 → « Titel » (107) : `Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF`
- ☐ Schritt 3 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 4 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 4 → « Titel » (103) : `Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung)`
- ☐ Schritt 4 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 5 → « Funktion » : Buchhaltung & Digitalisierung
- ☐ Schritt 5 → « Titel » (51) : `Kontoführung: Steuerzahlung erfassen und abgleichen`
- ☐ Schritt 5 → « Frist (Werktage) » : 2
- ☐ « Speichern »
- ☐ Abläufe → modèle « Steuer Finanzamt » → « Bearbeiten » → « Name » : `Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung` (62)
- ☐ « Speichern »

Démarrage : à la main, à l'arrivée du courrier (« Anlass » = numéro de dossier, sans nom). Aucun lien. Les tirets de l'étape 2 (« — ») et de l'étape 3 (« – ») sont ceux de l'Aufgabe existante : les garder tels quels (ancrage par ressemblance).

### E4 — `altfall_klaerung` (3 étapes, 20 j. o.)

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `Altfall Klärung` (donne l'id `altfall_klaerung`)
- ☐ Schritt 1 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 1 → « Titel » (97) : `Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären`
- ☐ Schritt 1 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 2 → « Titel » (101) : `Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen`
- ☐ Schritt 2 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 3 → « Titel » (102) : `Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen`
- ☐ Schritt 3 → « Frist (Werktage) » : 10
- ☐ « Speichern »
- ☐ Abläufe → modèle « Altfall Klärung » → « Bearbeiten » → « Name » : `Altfall: Klärung eines offenen Altfalls` (39)
- ☐ « Speichern »

Démarrage : à la main (« Anlass » = numéro de l'ancien dossier). Suite : lien QE6.

### E5 — `projekt_wochenstatus` (3 étapes, 5 j. o.) — ⚑ P1

Le modèle peut être saisi ; c'est son démarrage chaque semaine (QE2) qui dépend de la fin du projet (P1).

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `Projekt Wochenstatus` (donne l'id `projekt_wochenstatus`)
- ☐ Schritt 1 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 1 → « Titel » (104) : `Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte)`
- ☐ Schritt 1 → « Frist (Werktage) » : 2
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : Rechnungswesen
- ☐ Schritt 2 → « Titel » (63) : `Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern`
- ☐ Schritt 2 → « Frist (Werktage) » : 2
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 3 → « Titel » (86) : `Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen`
- ☐ Schritt 3 → « Frist (Werktage) » : 1
- ☐ « Speichern »
- ☐ Abläufe → modèle « Projekt Wochenstatus » → « Bearbeiten » → « Name » : `Großprojekt: Wochenstand und Steuerung` (38)
- ☐ « Speichern »

Démarrage : lien QE2. Suite : lien QE5.

---

## 4. Abläufe › « Bearbeiten » : ajouts X1 à X3 (en dernière position)

L'étape s'ajoute **à la fin**. Ne toucher à aucune étape existante.

### X1 — `neue_baustelle`, Schritt 7

- ☐ Abläufe → modèle `neue_baustelle` → « Bearbeiten » → la fiche montre 6 Schritte
- ☐ « Schritt hinzufügen » → Schritt 7 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 7 → « Titel » (106) : `Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart`
- ☐ Schritt 7 → « Frist (Werktage) » : 5
- ☐ « Speichern »

### X2 — `jahresabschluss`, Schritt 6

- ☐ Abläufe → modèle `jahresabschluss` → « Bearbeiten » → la fiche montre 5 Schritte
- ☐ « Schritt hinzufügen » → Schritt 6 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 6 → « Titel » (118) : `Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen`
- ☐ Schritt 6 → « Frist (Werktage) » : 10
- ☐ « Speichern »

### X3 — `nichtkonformitaet`, Schritt 5

- ☐ Abläufe → modèle `nichtkonformitaet` → « Bearbeiten » → la fiche montre 4 Schritte
- ☐ « Schritt hinzufügen » → Schritt 5 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 5 → « Titel » (107) : `Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten`
- ☐ Schritt 5 → « Frist (Werktage) » : 2
- ☐ « Speichern »

Si une fiche ne montre pas le nombre de Schritte attendu : ne pas enregistrer, et le signaler.

---

## 5. Abläufe › « Bearbeiten » : les 9 étapes Q-R (`empfohlen`) — ⚑ P4

> **⛔ ANNULÉ — NE PAS SAISIR (02.12).** La propriétaire : « laisse tout à l'Einsatzleitung ». Aucune des 9 étapes n'est déplacée ; le routage `einweisung_fehlt` → `sicherung` est abandonné. Section gardée pour mémoire.

Ces étapes allègent l'Einsatzleitung, mais le vrai levier contre son absence reste le remplaçant (P4). La saisie ne dépend pas de P4.

**Geste.** Pour chaque ligne : Abläufe → modèle → « Bearbeiten » → « Schritt n », puis :
- changer la « Funktion » et le « Titel » ;
- vérifier la « Frist (Werktage) », qui **ne change pas** ;
- « Speichern ».

Changer la Funktion retire seul l'ancre éventuelle de l'étape (voulu). Le numéro d'étape ne bouge pas.

**1. `fahrzeug`, Schritt 3**
- ☐ Abläufe → `fahrzeug` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (85) : `Fahrzeugbedarf aus dem Wochenplan decken: Fahrten des Fahrzeugs bis zum TÜV absichern`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

**2. `fahrzeug_nehmen`, Schritt 3**
- ☐ Abläufe → `fahrzeug_nehmen` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (96) : `Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto)`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

**3. `fahrzeug_rueckgabe`, Schritt 3**
- ☐ Abläufe → `fahrzeug_rueckgabe` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (89) : `Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

**4. `fahrzeug_schaden`, Schritt 2**
- ☐ Abläufe → `fahrzeug_schaden` → « Bearbeiten » → Schritt 2 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 2 → « Titel » (109) : `Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen`
- ☐ Schritt 2 → « Frist (Werktage) » reste 0 → « Speichern »

**5. `mietmaterial`, Schritt 1**
- ☐ Abläufe → `mietmaterial` → « Bearbeiten » → Schritt 1 → « Funktion » : Sicherung & Baustellenkoordination
- ☐ Schritt 1 → « Titel » (78) : `Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum)`
- ☐ Schritt 1 → « Frist (Werktage) » reste 1 → « Speichern »

**6. `sicherungsplan`, Schritt 4**
- ☐ Abläufe → `sicherungsplan` → « Bearbeiten » → Schritt 4 → « Funktion » : Sicherung & Baustellenkoordination
- ☐ Schritt 4 → « Titel » (80) : `Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten`
- ☐ Schritt 4 → « Frist (Werktage) » reste 1 → « Speichern »

**7. `fahrgemeinschaft_ausfall`, Schritt 1** — ⚑ P3
- ☐ Abläufe → `fahrgemeinschaft_ausfall` → « Bearbeiten » → Schritt 1 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 1 → « Titel » (115) : `Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: neuen Fahrer bestimmen und Mitfahrer informieren`
- ☐ Schritt 1 → « Frist (Werktage) » reste 0 → « Speichern »

**8. `fuehrerschein_kontrolle`, Schritt 3** — ⚑ P3
- ☐ Abläufe → `fuehrerschein_kontrolle` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (92) : `Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

**9. `unterkunft_einzug`, Schritt 3** — ⚑ P3
- ☐ Abläufe → `unterkunft_einzug` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (111) : `Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: Fahrgemeinschaft ab der Unterkunft einteilen`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

Les lignes 7 à 9 (covoiturages) sont décidées et peuvent être saisies. Seul l'ajustement du Stamm qui les accompagne (Aufgabe 9 de l'Einsatzleitung) attend P3.

Les 5 étapes B optionnelles (`strafzettel#3`, `tank_beleg_fehlt#2`, `nachtrag#1`, `qualitaet_baustelle#3`, `problem_baustelle#3`) **ne sont pas** saisies.

---

## 6. Les liens QE1, QE2, QE4, QE5, QE6

**Il n'y a pas d'écran pour créer un lien.** Aucun écran n'a de champ von / nach / wenn / Stufe :
- les liens sont des lignes du **catalogue du code** (`src/lib/zwilling/drahtVorschlaege.js`) ;
- le bloc « Verbindungen (Stufe) » ne fait que **décider** (« Ja » / « Nein » / « Zurücknehmen ») un lien qui y figure déjà.

**Qui les pose.** M3, par un lot de code qui ajoute ces 5 lignes au catalogue, avec les ids réels des modèles créés au §3. Ensuite seulement, la Leitung les allume à l'écran.

**QE3 n'est pas repris** : S20 (`glocke:machbarkeit_angenommen`) démarre déjà `neue_baustelle` (un fait, un déclencheur).

**À transmettre à M3** (valeurs de PROPOSITION-QE §4) :

| # | von | nach | wenn | Stufe proposée |
|---|---|---|---|---|
| QE1 | `kalender:jaehrlich` | `qm_jahresbewertung` | en janvier, 1er jour ouvré | 2 (démarrage) |
| QE2 ⚑ P1 | `kalender:woechentlich` | `projekt_wochenstatus` | chaque lundi, tant que le grand projet dure | 2 ; à éteindre à la fin du projet |
| QE4 | `ende:qm_jahresbewertung` | `prozess_verbesserung` | mesure décidée | 1 |
| QE5 ⚑ P4 | `ende:projekt_wochenstatus` | `nachtrag` | prestation supplémentaire repérée | 1 ; `nachtrag#1` reste à l'Einsatzleitung |
| QE6 | `ende:altfall_klaerung` | `prozess_verbesserung` | la cause est dans un Ablauf | 1 |

**Stufe 2.** L'écran n'offre au plus que « Vorschlagen » (Stufe 1), et la Steuerung dit que les Stufen 2 et 3 ne sont « am Server noch nicht freigeschaltet ». QE1 et QE2 partent donc à 1 ; le passage à 2 viendra plus tard, par la Steuerung, après simulation.

**Gestes de la Leitung, une fois le lot M3 livré** (pour chaque lien QE1, QE2, QE4, QE5, QE6) :
- ☐ QE1 : Abläufe → « Vorschläge des Netzes » → « Verbindungen (Stufe) » → ligne `QE1` → « Ja » → « Ja, Vorschlagen erlauben »
- ☐ QE2 : même chemin → ligne `QE2` → « Ja » → « Ja, Vorschlagen erlauben » (⚑ P1 : seulement si la fin du projet est connue, pour savoir quand l'éteindre par « Nein »)
- ☐ QE4 : même chemin → ligne `QE4` → « Ja » → « Ja, Vorschlagen erlauben »
- ☐ QE5 : même chemin → ligne `QE5` → « Ja » → « Ja, Vorschlagen erlauben »
- ☐ QE6 : même chemin → ligne `QE6` → « Ja » → « Ja, Vorschlagen erlauben »

E1, E3 et E4 démarrent à la main : aucun lien.

---

## 7. Hors écran

- Le routage du signal `einweisung_fehlt` vers `sicherung` (au lieu de l'Einsatzleitung) est un **lot de code** (M9, clé AUS) : rien à saisir à l'écran.
- L'ancre `fest` suggérée pour `steuer_finanzamt#5` (ancrage le plus faible, 0,50) : le formulaire Abläufe n'a pas de champ pour poser une ancre, seulement « Verknüpfung lösen ». Rien à saisir ; à faire par code si on la veut.

---

## 8. POINTS OUVERTS — NE PAS SAISIR AVANT DÉCISION

### P1 — Date de fin du grand projet (Aufgabe 10 de `projekt_altlasten_steuer` ; lien QE2)
- Valeur : **à compléter** (absente des sources).
- Dépend de P1 : la fin de l'Aufgabe 10 (§2.1) ; l'arrêt de QE2 (§6) ; le démarrage hebdomadaire de E5.
- Geste prêt, une fois la date connue. L'écran n'a pas de « gültig bis » ; on pose la fin par « Entfällt ab Datum » au **lendemain** de la fin :
  - ☐ Stamm → « Aufgaben » → Projektmanagement, Altlasten & Steuern → Aufgabe 10 → « ab » : *à compléter (lendemain de la fin du projet)*
  - ☐ → « Entfällt ab Datum » → « Speichern »
  - ☐ À la même date : « Verbindungen (Stufe) » → ligne `QE2` → « Nein »

### P2 — Une Abteilung pour `projekt_altlasten_steuer` et `ausschreibung_qm`
- Aujourd'hui : aucune. Avec Q-V, une fonction sans Abteilung n'est visible que par la GF.
- Valeur : **à compléter** (Abteilung, ou « aucune, voulu »).
- **Pas de champ Abteilung** au Stamm (onglet « Funktionen » : Name, ordre, archiver). Si une Abteilung est choisie, M3 la pose par code ou serveur.
- Dépend de P2 : la visibilité de tout ce qui touche ces deux fonctions (§2, §3, X1 à X3). La saisie elle-même n'attend pas.

### P3 — Aufgabe position 9 de l'Einsatzleitung (covoiturages et véhicules par chantier) : partager ou déplacer
- Lien : les 3 lignes covoiturage de Q-R (§5, lignes 7, 8, 9).
- Cette Aufgabe porte le signal `fahrt_nach_planaenderung` ; après les 3 lignes, `verdrahten` dira `signal_umgezogen` (voulu, à valider).
- Valeur : **à compléter**. Choisir entre :
  - **partager** : la mécanique n'est pas décrite dans les sources ;
  - **déplacer vers `fuhrpark_uebergabe`** : le Titel de la nouvelle Aufgabe est absent des sources.
- Gestes prêts si « déplacer », une fois le Titel décidé :
  - ☐ Stamm → « Aufgaben » → Fuhrpark: Fahrzeugübergabe & Schäden → « Neue Aufgabe » : *à compléter* → « gültig ab » : *à compléter* → « Aufgabe anlegen » → « Speichern »
  - ☐ Stamm → « Aufgaben » → fonction `einsatzleitung` → Aufgabe 9 → « ab » : *même date* → « Entfällt ab Datum » → « Speichern »

### P4 — Un remplaçant pour `einsatzleitung`
- Le rapport Q-R le donne comme le vrai levier contre l'absence. Il suggère le titulaire de `sicherung` comme candidat (même Abteilung).
- Valeur : **à compléter** (quelle personne, à partir de quand). Aucun nom ici.
- Geste prêt :
  - ☐ Stamm → « Zuordnungen » → « Person » : *à compléter* → « Funktion » : fonction `einsatzleitung` → « Rolle » : Vertretung → « gültig ab » : *à compléter* → « gültig bis (leer = offen) » : *à compléter* → « Zuordnung anlegen » → « Speichern »

### P5 — Deux Fristen pour l'Aufgabe 8 de `projekt_altlasten_steuer` (relevé à la lecture de l'écran)
- La proposition donne deux règles :
  - KSt : « quartalsweise », « 3. Monat », Tag 3 ;
  - GewSt : « quartalsweise », « 2. Monat », Tag 8.
- L'écran n'accepte **qu'une Frist par Aufgabe**.
- Valeur : **à compléter**. Choisir entre :
  - une seule règle (laquelle ?) ;
  - deux Aufgaben distinctes : leurs Titel sont absents des sources.
- Les jours d'acompte sont aussi à confirmer avec le Steuerberater (réserve de PROPOSITION-QE §6).

---

## 9. Contrôle après saisie

- Stamm : `projekt_altlasten_steuer` a 12 Aufgaben actuelles, `ausschreibung_qm` en a 11. Fristen posées : 5 (P5 en attente).
- Abläufe : 5 modèles neufs (3 + 4 + 5 + 3 + 6 étapes) et 3 modèles complétés (`neue_baustelle` 7, `jahresabschluss` 6, `nichtkonformitaet` 5). 9 étapes Q-R changées de fonction.
- Chaque « Speichern » a répondu « Ablauf gespeichert. ». Un refus s'affiche en clair avec le numéro du Schritt : ne pas forcer, le signaler à M9.
- Liens : attendre le lot M3, puis 5 « Ja ».


---

# PARTIE 3 — Ergänzungen paie/liens et décharge

<!-- ===== SOURCE : docs/netz/PAIE-LIENS-INVENTAR.md ===== -->

## Source : `docs/netz/PAIE-LIENS-INVENTAR.md`

# Réseau Zwilling : inventaire des liens de PAIE (niveau 0)

M9 P4, 30.11.2026, sur la base de m3/train49 @eab71a3d38.

C'est un INVENTAIRE et une PROPOSITION. Rien n'est appliqué. La proposition chiffrée par lien (id → stufe) est dans
`docs/netz/PAIE-LIENS-VORSCHLAG.json`. Aucun code ni aucune base ne la lit. Le passage au niveau 1 est une décision
de la propriétaire, que la coordination lui remonte.

Ce document ne contient aucun montant, aucun nom et aucune donnée réelle.

## 1. Le périmètre exact

- `DRAHT_VORSCHLAEGE` (src/lib/zwilling/drahtVorschlaege.js:217) compte 162 liens :
  - les 160 du fichier D1 (`draht-entscheidungen-20261128.json`) ;
  - les deux liens `NACH_D1`, S96 et S97 (:224).
- **11 liens** portent `schutz: ["paie"]`. Ce sont exactement les 11 qui ont, dans le fichier D1, la décision « ja, stufe 0 ».
- Aucun lien `NACH_D1` ne touche la paie.
- Aucune règle `regel:` de la file n'a le stand « paie » parmi les sources citées : la garde de verdrahtung.test.js:276 est vide.

Un lien de paie est coupé DEUX fois :

1. **Dans le noyau.** `SCHUTZ.paie = STUFE.AUS` (verdrahtungKern.js:43). `stufeVon` plafonne à 0 quel que soit le
   réglage (:353-360), et `reaktion` saute tout lien à 0, « melden » compris (:392).
2. **Dans la base.** La décision D1 vaut « stufe 0 ». Le passage serveur la lit dans `tagesbericht_netz_lage`
   (20261128900300:144).

Pour qu'un lien de paie passe au niveau 1, il faut donc les DEUX gestes ci-dessous. Aucun n'est fait ici.

- **(i) Un changement de CODE :** retirer `"paie"` du `schutz` de ce lien dans drahtVorschlaege.js. Il faut aussi
  réécrire les deux bancs qui l'interdisent aujourd'hui :
  - netz-lauf.test.js:76-80, « la paie ne produit aucune ligne » ;
  - verdrahtung.test.js:276, « tout lien qui touche la paie est coupé ».
- **(ii) Une DÉCISION :** « ja, stufe 1 » par `tagesbericht_draht_entscheiden`.

Ce que le serveur voit (netzLauf.js:8-16, lage 20261129900100) :

- les Glocken : le TYPE et l'id d'objet (`quelle_id`) seulement (:64-69) ;
- les dossiers `funktion_folge` : le modèle, la clé d'Anlass et l'état des étapes (:71-80) ;
- le calendrier et les jours fériés (:44-48) ;
- les faits D2 des groupes `fuhrpark`, `rechnung`, `verwaltung`, `projektierung` et `plan` (netzLauf.js:33).

Il n'existe pas de groupe « antrag » : la décision G2 l'exclut parce qu'il toucherait Urlaub et Abwesenheit
(netzLauf.js:32).

## 2. Les 11 liens

Légende :

- **(a)** : le lien peut-il passer au niveau 1 sans lire ni montant ni donnée personnelle ?
- **(b)** : la source qu'il lit ;
- **(c)** : lui faut-il un signal neuf, c'est-à-dire une migration ?

« Réponse D1 » = la décision posée le 28.11.

| id | de → vers | frage / wenn (code) | réponse D1 | (a) | (b) source | (c) | proposé |
|---|---|---|---|---|---|---|---|
| S05 (:35) | `glocke:antrag_krank` → `abwesenheit_ersatz` | frage « Krankmeldung ist ein Abwesenheits-Signal: nur als Name » | ja, stufe 0, « nur als Name » | **non utile** | la Glocke `antrag_krank` n'est émise QUE par la démo (notifications/repository.js:112). En prod, une Krankmeldung sonne en `antrag_neu` (App.jsx:19758 ; abwesenheit/wirkung.js:142), dont l'objet `antrag:<id>…` (antraege/logic.js:387) ne dit pas le type | oui, s'il fallait une source vivante (« Krankmeldung offen »), mais c'est une donnée de santé et S03 (`glocke:ma_absage`) démarre déjà le même Ablauf | 0 |
| S06 (:36) | `glocke:krank_aus_durchfuehrung` → `abwesenheit_ersatz` | — | ja, stufe 0 | **non** | Glocke via la lage. L'objet vaut `krank-aus-durchfuehrung:<id>`, mais au repli `…:<NOM>:<jour>` (abwesenheit/ausDurchfuehrung.js:24 et :39-40). Le MÊME type sert au RETRAIT du constat, `krank-df-zurueck:<NOM>:<jour>` (durchfuehrung/repository.js:352) : le fait contraire démarrerait l'Ablauf | pas de migration, mais une correction de l'ÉMETTEUR (code paie abwesenheit/durchfuehrung : un id sans nom, un type distinct pour le retrait). C'est un brief à part | 0 |
| S08 (:38) | `glocke:antrag_neu` → `urlaub_antrag` | wenn « Antragsart Urlaub », `serverPruefbar: false` | ja, stufe 0 | **oui, mais pas par ce lien** | aujourd'hui : `antrag_neu`, au type illisible et une Glocke par profil, donc plusieurs objets pour une demande. Source sûre possible : `antraege_kv_eintraege` (20261027020700:40), avec les colonnes `quelle = 'state:antraege'`, `typ = 'urlaub'`, `status` (« eingereicht »…), `eintrag_id` et `updated_at`. Jamais `daten` | **oui** : un signal neuf « Urlaubsantrag offen seit N Tagen » (migration + inverse + clé AUS), un groupe D2 neuf (contre G2, netzLauf.js:32) et un lien NEUF (`ereignis:…` → `urlaub_antrag`). S08 resterait à 0 (serverPruefbar) | 0 (le lien) |
| S09 (:39) | `glocke:vorschuss` → `vorschuss` | — (schutz paie + geld) | ja, stufe 0 | **oui, mais pas par ce lien** | aucune Glocke de type `vorschuss` n'est émise : le type figure seulement dans la liste de notify/index.ts:195, et `typ: "vorschuss"` à antraege/repository.js:923 est un `ref` de journal. Un Vorschuss neuf sonne en `antrag_neu` (antraege/repository.js:426). Source sûre possible : `antraege_kv_eintraege`, avec `quelle = 'state:sonstige_antraege'`, `teil = 'antraege'`, `typ = 'vorschuss'`, `status` et `eintrag_id`. JAMAIS `betrag` | **oui** : un signal neuf (migration) et un lien neuf. Comme c'est de l'argent (`geld`), le plafond reste 1 | 0 (le lien) |
| S47 (:71) | `kalender:monatlich` → `monatsabschluss_lohn` | — | ja, stufe 0 | **OUI** | rien de la paie : le calendrier `kalenderFaellig` (netzLauf.js:123) et les jours fériés de la lage (20261129900100:44-48). La proposition dit « monatlich:AAAA-MM » | **non** | **1** |
| F01 (:140) | `ende:arbeitsunfall` → `abwesenheit_ersatz` | wenn « arbeitsunfähig » | ja, stufe 0 | **non** | la fin du dossier (lage :71-80). Mais la condition « arbeitsunfähig » est une donnée de santé que le serveur ne juge pas : sans elle, chaque accident proposerait un Ersatz. L'étape 1 d'arbeitsunfall « sichert » déjà l'Ersatz | pour juger, il faudrait lire l'AU / la Krankmeldung (paie). Non recommandé | 0 |
| F02 (:141) | `ende:urlaub_antrag` → `abwesenheit_ersatz` | wenn « genehmigt und Schichten geplant » | ja, stufe 0 | **non (condition)** | la fin du dossier (lage). La condition ne se juge pas au serveur, et l'étape 2 d'urlaub_antrag planifie déjà l'Ersatz | il faudrait lire le statut de la demande et le plan, donc une migration | 0 |
| F19 (:158) | `ende:monatsabschluss_lohn` → `ust_bwa` | — | ja, stufe 0 | **oui (données)** | la fin du dossier (lage) : modèle, clé et étapes, sans montant ni personne | **non**. Mais **double départ** : S48 (`kalender:monatlich` → `ust_bwa`, :72) démarre déjà ust_bwa chaque mois, et les deux Anlass diffèrent, donc deux propositions | 0 (question) |
| R37 (:201) | `glocke:au_eingegangen` → `abwesenheit_ersatz#1` (meldet) | — | ja, stufe 0 | **oui techniquement** : ni montant, ni nom dans l'objet | objet `au-eingegangen:<id de la demande>` (abwesenheit/components/AbwesenheitenView.jsx:398 ; MaAuNachreichen.jsx:42). Mais c'est un fait de SANTÉ : une ligne « melden » sort sans contrôle de dossier (netzLauf.js:206-213), et la Leitung et le Büro la liraient pour chaque AU | **non** | 0 (question) |
| R38 (:202) | `glocke:einsatz_freigabe_angefordert` → `urlaub_antrag#2` (meldet) | — | ja, stufe 0 | **OUI** | objet `einsatz-freigabe:<id de la demande>` (verwaltung/repository.js:2297-2298 et :2443), sans nom ni montant. Le fait « Freigabe angefordert » répond à l'étape 2 « Urlaub mit dem Wochenplan abgleichen » | **non** | **1** |
| B05 (:211) | `glocke:antrag_entfallen` → `urlaub_antrag` (beendet) | — | ja, stufe 0 | **non : source fausse** | `antrag_entfallen` ne sonne QUE pour un Vorschuss ou un Schicht-Tausch (antraege/repository.js:257-270, « Vorschuss-Antrag » / « Schichttausch-Antrag »), jamais pour un Urlaub. Le « beenden » exige un dossier du même objet (netzLauf.js:208) : il ne vaudrait jamais | une correction de la SOURCE, pas de migration. Le retrait d'un Urlaub sonne `urlaub_storniert`, objet `urlaub-storno:<id de la demande>` (verwaltung/repository.js:2780-2781 et :2853-2854). C'est un lien neuf à proposer | 0 |

Proposition : S47 et R38 au niveau 1, les 9 autres à 0. Aucun au-dessus de 1.

## 3. Un constat de passage (hors périmètre, NON corrigé)

`tagesbericht_netz_lage` (20261129900100:64-69) transmet à la fonction edge le `quelle_id` de TOUTES les Glocken du
jour, pas seulement de celles qu'un lien lit. Pour `krank_aus_durchfuehrung`, cet id peut contenir un nom (voir S06).

- Le passage ne l'écrit nulle part tant que le lien est à 0. La lecture est réservée à `service_role`.
- Il n'y a donc pas de fuite vers un écran. C'est quand même une donnée personnelle qui sort de la base sans servir.
- C'est à trancher par la coordination : un filtre des types lus dans la lage, ou un id sans nom chez l'émetteur.

## 4. Questions pour la propriétaire

1. **S47** : le 1er jour ouvré du mois, le réseau peut-il PROPOSER « Monatsabschluss Stunden und Lohn starten » ?
   - Il ne lit rien de la paie, seulement le calendrier.
   - La GF accepte ou rejette la proposition.
2. **R38** : quand la Verwaltung demande la Freigabe d'un Urlaub qui touche des Schichten planifiées, le réseau
   peut-il proposer de renseigner l'étape 2 de l'Urlaubsantrag ?
   - La proposition montre seulement l'id de la demande.
3. **R37** : une AU reçue doit-elle apparaître comme proposition dans la liste du réseau ?
   - Cette liste est lue par la Leitung et le Büro.
   - C'est un fait lié à la santé. Proposé : NON.
4. **F19** : ust_bwa démarre déjà chaque mois (S48). Faut-il AUSSI le démarrer à la fin du Monatsabschluss Lohn ?
   - Proposé : non, il faut retirer F19.
   - Si c'est oui, il faut retirer S48.
5. **S05** : ce lien ne peut jamais se déclencher en prod. Faut-il le retirer (« nein ») ?
   - S03 (Absage) démarre déjà l'Ersatz.
   - Il faut aussi dire si une Krankmeldung doit démarrer l'Ersatz à elle seule.
6. **S08 / S09** : faut-il un signal « Urlaubsantrag offen seit N Tagen » ou « Vorschussantrag offen seit N Tagen » ?
   - Ce serait un fait sans montant ni nom, lu par une migration neuve dans le groupe « antrag », que G2 exclut aujourd'hui.
   - Quel délai N ? Pour quels profils ?
7. **B05** : faut-il remplacer la source par `urlaub_storniert` (Urlaub storniert → l'Urlaubsantrag se clôt) ?
8. **S06** : faut-il corriger l'émetteur (un id sans nom, un type distinct pour le retrait) avant toute décision ?
9. **F01 / F02** : on propose de les laisser à 0, parce que leur condition n'est pas jugeable au serveur. D'accord ?

## 5. Ce qui n'est PAS fait

- Aucun passage de niveau. Aucun `schutz` n'est retiré. Le fichier D1 n'est pas réécrit. Aucune décision n'est écrite.
- Aucun signal de paie neuf, aucune migration : c'est la restriction de la coordination du 30.11 (P4, « concept et
  propositions seulement »).
- Aucune correction d'émetteur (S06, B05).

## 6. Nachtrag P6 (M9, 30.11.2026) : « alles an », recadré par la coordination

- **S47 et R38** : le `schutz: ["paie"]` est retiré dans drahtVorschlaege.js. Source, cible et effet sont inchangés.
  Leur niveau suit désormais la décision : à 0 (D1 d'aujourd'hui) rien ; à 1, une proposition. Jamais plus de 1
  (`STUFE_FREIGEGEBEN`).
- **Les 9 autres** (S05, S06, S08, S09, F01, F02, F19, R37, B05) : inchangés, `schutz: ["paie"]`, niveau 0. Le noyau
  garde `SCHUTZ.paie = 0`. S05, S06, S09 et B05 (sources fausses ou à nom) passent au lot L5.
- **F19** reste à 0 : S48 démarre déjà ust_bwa chaque mois, F19 ferait un doublon.
- **S11 Auslagen** reste ouvert dans FEHLENDE_SIGNALE (aucune Antragsart Auslagen, rien d'inventé).
- **G2** tient : aucun groupe « antrag ».
- La décision à écrire est dans `PAIE-LIENS-VORSCHLAG.json` (S47 et R38 à 1). Elle n'est PAS en base : la coordination
  l'écrit par `tagesbericht_draht_entscheiden`, après le redéploiement de la fonction edge `netz-vorschlaege` (qui
  embarque drahtVorschlaege.js). Banc : src/lib/zwilling/__tests__/netz-p6-paie-an.test.js.

### 6b. Nachtrag L5b (M9, 30.11.2026) : les SOURCES de S05, S09 et B05 (défauts A)

Seule la SOURCE change. Le `schutz: ["paie"]` et le niveau 0 restent (voir 6c).

| id | avant (bec7b8b69e) | après | pourquoi |
|---|---|---|---|
| S05 | `glocke:antrag_krank` | `glocke:antrag_neu`, `art: "krank"`, `serverPruefbar: false`, wenn « Antragsart Krankmeldung » | `antrag_krank` n'est émise que par la démo. Une Krankmeldung sonne `antrag_neu` (App.jsx:19758, en « kritisch » ; abwesenheit/wirkung.js:142) |
| S09 | `glocke:vorschuss` | `glocke:antrag_neu`, `art: "vorschuss"`, `serverPruefbar: false`, wenn « Antragsart Vorschuss » ; schutz `paie` + `geld` | aucune cloche `vorschuss` n'est émise. Un Vorschuss neuf sonne `antrag_neu` « Neuer Vorschuss-Antrag » (antraege/repository.js:426) |
| B05 | `glocke:antrag_entfallen` | `glocke:urlaub_storniert` | `antrag_entfallen` ne sonne que pour un Vorschuss ou un Tausch. Un Urlaub storniert sonne `urlaub_storniert`, objet `urlaub-storno:<id de la demande>` (verwaltung/repository.js:2780, :2853) |

- **Le filtre par art est un ajout PUR du noyau** (verdrahtungKern.js). `normDraht` garde `art` seulement s'il est posé.
  Dans `reaktion`, un lien à `art` ne répond qu'à un fait de la même art. Un fait sans art n'y répond jamais. Un lien
  sans `art` est inchangé, et l'empreinte du câblage ne lit pas `art`.
- **Le serveur ne voit pas l'art.** La lage ne transmet d'une Glocke que le type et `quelle_id` (`antrag:<id>…`,
  sans art). S05 et S09 portent donc la marque G1 (`serverPruefbar: false`), comme S08 et S10. Au serveur, ils ne
  produiraient rien, même ouverts. Pour qu'ils vivent au serveur, il faudrait que la lage porte l'art de la demande :
  c'est une MIGRATION, non écrite ici (point B, proposition à la coordination).
- **B05 et l'objet.** Le « beenden » exige un Urlaubsantrag ouvert pour le même objet (netzLauf.js `laeuft`). Or
  l'objet de la fin (`urlaub-storno:<id>`) n'a pas la même clé que celui du départ (`antrag:<id>`, S08, côté app).
  Même ouvert, B05 ne clôt donc qu'un dossier dont la clé finit par `urlaub_storno_<id>`. Rapprocher les deux par l'id
  de la demande serait une règle neuve du noyau (point B, non faite).
- **`antrag_entfallen` (retrait par le MA) n'est PAS ajouté comme seconde source.** Le noyau n'accepte qu'une source par
  lien ; une seconde source serait un lien NEUF (un id, une décision, NACH_D1). Son émetteur Urlaub n'existe que sur
  m9/lot-l5, sous l'interrupteur `abwesenheit:rueckzug_glocke_1130` AUS. Le même type sert aussi au Vorschuss, au Tausch
  et à la Krankmeldung : il faudrait `art: "urlaub"`, que le serveur ne voit pas (point B).
- **`antrag_entschieden` n'est pas une fin** : il ne dit pas si la demande est accordée ou refusée.
- Les types de Glocke ne figurent pas dans `signalRegister()`, qui ne porte que les règles `regel:` de la file. Pour une
  source `glocke:`, le noyau contrôle la forme du type (`^[a-z0-9_:]+$`). L'instantané `netzKern.gen.json` est donc
  inchangé (`node scripts/netz-kern-generieren.mjs --pruefen` : « à jour »).
- Inchangés : S47 et R38, F19, FEHLENDE_SIGNALE (S11 reste ouvert), G2 (aucun groupe « antrag »),
  `notifications/ereignisse.js`. Aucune migration.
- Banc : src/lib/zwilling/__tests__/netz-l5b-paie-quellen.test.js. Invariance de la paie :
  src/__tests__/l5b/paie-unveraendert.test.jsx.

### 6c. Élargissement demandé (coordination, 30.11 01:25Z) : NON appliqué dans L5b

La coordination a transmis l'ouverture de TOUS les liens de paie (retrait du `schutz: ["paie"]` de S05, S06, S08, S09,
F01, F02, F19, R37 et B05). Dans cette session, le retrait de ce garde-fou a été REFUSÉ par le contrôle des
permissions. Une consigne relayée par un agent ne vaut pas accord de l'utilisatrice. Rien n'est donc ouvert : les 9 liens
gardent `schutz: ["paie"]` et le niveau 0. Le geste attend l'accord explicite de la propriétaire, dans la session.

## 7. Nachtrag 30.11 : « oui les 7 » (Inhaberin, directement en session M9)

Le 30.11 vers 07:45Z, la propriétaire a répondu ELLE-MÊME dans la session M9 : « 1 oui les 7 ». Cet accord lève la
réserve du point 6c : le geste n'est plus une consigne relayée.

- **Code** (commit `619cd38d36`, `src/lib/zwilling/drahtVorschlaege.js`) : le `schutz: ["paie"]` est retiré de
  **S05, S08, S09, F01, F02, R37 et B05**. Source, cible, effet, `art`, `wenn` et `serverPruefbar` sont inchangés.
  S09 garde `schutz: ["geld"]` (plafond 1). Le noyau est inchangé : `SCHUTZ.paie = 0`, `STUFE_FREIGEGEBEN = 1`.
- **Restent coupés** : **S06** (l'objet peut porter un nom, et le même type dit le retrait) et **F19** (doublon de S48).
  `schutz: ["paie"]`, niveau 0 quel que soit le réglage.
- **R37** : la propriétaire a dit « oui » pour que l'AU reçue soit visible par la Leitung et le Büro. La ligne ne porte
  que le fait : `au_eingegangen:au-eingegangen:<id de la demande>`, sans nom ni diagnostic.
- **S11 Auslagen** : HORS APP (« oui », Inhaberin 30.11). L'entrée de FEHLENDE_SIGNALE porte `ausserhalb`. Il ne
  reste plus AUCUNE entrée ouverte dans FEHLENDE_SIGNALE. Le concept `S11-AUSLAGEN-KONZEPT.md` reste pour mémoire.

Ce qui reste vrai et doit être dit :

- **S05, S08 et S09 sont muets au serveur** (G1, `serverPruefbar: false`) : la lage ne transmet d'une Glocke
  `antrag_neu` que le type et l'id, pas l'art de la demande. Même décidés à 1, la fonction edge n'écrit aucune ligne
  pour eux. Pour qu'ils vivent au serveur, il faudrait que la lage porte l'art (une migration, non écrite).
- **B05 ne clôture presque rien** : la fin `urlaub-storno:<id>` n'a pas la même clé que le départ `antrag:<id>`.
  Elle ne clôt qu'un dossier dont la clé finit par `urlaub_storno_<id>`.
- **F01 et F02** : leur condition (« arbeitsunfähig », « genehmigt und Schichten geplant ») n'est pas jugée au serveur.
  Elle n'est montrée qu'à la GF, dans la proposition ; c'est elle qui accepte ou rejette.
- Rien ne dépasse 1 : chaque ligne est une proposition.

La décision à écrire est dans `PAIE-LIENS-VORSCHLAG.json` : les 7, S47 et R38 à 1 ; S06 et F19 à 0. Elle n'est PAS en
base : la propriétaire l'écrit en session Leitung par `tagesbericht_draht_entscheiden`, APRÈS le redéploiement de la
fonction edge `netz-vorschlaege`, qui embarque `drahtVorschlaege.js`. Tant que la décision D1 vaut 0, rien ne change
(même carte de 115 lignes).

Bancs : `src/lib/zwilling/__tests__/netz-paie-7.test.js` (nouveau), et, mis en accord : netz-p6-paie-an.test.js,
netz-p4-paie-luecken.test.js, netz-l5b-paie-quellen.test.js, verdrahtung.test.js. Invariance de la paie :
`src/__tests__/l5b/paie-unveraendert.test.jsx`.


<!-- ===== SOURCE : docs/netz/S11-AUSLAGEN-KONZEPT.md ===== -->

## Source : `docs/netz/S11-AUSLAGEN-KONZEPT.md`

# S11 « Auslagen-Antrag » : concept et questions pour la propriétaire

M9 P4, 30.11.2026, sur la base de m3/train49 @eab71a3d38.

Ce document est un CONCEPT. Il ne s'accompagne d'aucun code, d'aucune migration et d'aucun signal : c'est la
restriction de la coordination du 30.11. Il ne contient aucun montant ni aucun nom.

## 1. Le constat : il n'existe aucune Antragsart « Auslagen »

Le lien S11 (`src/lib/zwilling/drahtVorschlaege.js:41`) part de `ereignis:antrag:auslagen` et démarre l'Ablauf
`auslagen`. Sa `frage` le disait déjà : « Es gibt im Code KEINE Antragsart Auslagen: anlegen? ». Le fichier D1 a
répondu « ja, stufe 1 — Antragsart Auslagen wird angelegt (D2): nur die Tatsache, nie der Betrag ».

Le relevé du 30.11 a cherché auslage, spesen, erstattung, reisekosten et rückzahlung dans `src/` et
`supabase/migrations/`. Il confirme qu'aucune Antragsart Auslagen n'existe :

| Où | Les types connus |
|---|---|
| Garde serveur des demandes, `typ_bekannt` (20261111429850_e8_antraege_form_check.sql:150-152) | urlaub, krank, gespraech, sonstige, sonst, tausch, vorschuss |
| Miroir KV `antraege_kv_eintraege`, `typ_liste` pour `state:sonstige_antraege` (20261105070000_audit_e8_status_check_12.sql:92-95) | tausch, vorschuss |
| Côté app : `ANTRAG_TYP` (src/modules/antraege/logic.js:53) | tausch, vorschuss |
| Côté app : `C2_ANTRAG_TYPEN` (src/modules/ma-einreichen/ma-c2-verdrahtung.js:16) | krank, gespraech, sonstige, vorschuss |
| Côté app : le menu d'envoi (src/modules/chat/einreichen.js:44 et :87) | urlaub, krank, gespraech, sonstiges, vorschuss |

Ce qui pourrait ressembler à des Auslagen, et qui n'en est PAS :

- **Vorschuss** : une AVANCE sur le salaire, retenue le 15 (antraege/logic.js:53-56 ; MaC2Einreichen.jsx:126,
  « Abzug am 15. »). L'argent va dans le sens inverse d'une Auslage, qui rembourse une dépense déjà faite.
- **Kraftstoff, Anfrage et Rückzahlung** : le circuit du carburant. Une Anfrage donne l'argent du plein AVANT. La
  « Rückzahlung » est la dette du MA envers l'entreprise quand la Schicht tombe (kraftstoff/rueckzahlungAusnahme.js:1-16).
  Ce circuit a ses propres Abläufe (`tankbeleg`, `tank_beleg_fehlt`, `tank_kontrolle`).
- **Sonstige** : un texte libre. Le serveur ne peut pas en tirer le fait « c'est une Auslage ».

Aucun type n'est donc inventé ici. Le signal S11 reste dans `FEHLENDE_SIGNALE`, ouvert (« à faire »).

## 2. L'Ablauf qui attend déjà (modèle de prod `auslagen`)

Le modèle de prod est « Auslagenerstattung eines Mitarbeiters », avec 5 étapes. Elles sont lues dans
src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json :

1. verwaltung : Antrag und Beleg des Mitarbeiters aufnehmen ;
2. einsatzleitung : Auslage dem Einsatz zuordnen und bestätigen ;
3. personal_lohn : Auslagenerstattung prüfen und mit der Lohnabrechnung erstatten ;
4. bilanz_eingang : Beleg in Lexoffice zuordnen ;
5. buchhaltung : Zahlung erfassen.

L'étape 3 touche la paie : le remboursement passe par la Lohnabrechnung. Toute règle de calcul (montant, plafond,
imposition) est HORS de ce concept.

## 3. Ce qu'il faudrait, si la propriétaire dit oui

Ce qui suit n'est qu'une description. Rien n'est rédigé.

### 3.1 L'Antragsart

- Un type `auslagen` dans `state:sonstige_antraege`, à côté de `vorschuss` (même magasin, même cycle
  `beantragt → pruefung → rueckfrage → genehmigt / abgelehnt → umgesetzt`). Le statut final serait « erstattet »,
  ou bien « umgesetzt » réutilisé.
- Les champs envisagés :
  - le jour de la dépense ;
  - le lien au Einsatz ou à la Schicht ;
  - la catégorie (question 2) ;
  - le Beleg en pièce jointe, obligatoire ;
  - le montant.
- Le montant ne sort JAMAIS du module de demande et de paie, et le réseau ne le lit jamais.
- La visibilité du montant suivrait la règle G40 du Vorschuss (`VORSCHUSS_BETRAG_NIE`, antraege/logic.js:404) :
  l'Einsatzleitung voit qu'une Auslage existe, pas combien.

### 3.2 L'écran

- **Côté MA :** une rangée de plus dans MaC2Einreichen (le modèle de la rangée Vorschuss,
  src/modules/ma-einreichen/MaC2Einreichen.jsx:118-126) et un formulaire dans MaC2Antrag. Le Beleg y est obligatoire,
  comme `C2_ANTRAG_MIT_DATEI` (ma-c2-verdrahtung.js:32). Le menu du chat a aussi son entrée (chat/einreichen.js:44, 87).
- **Côté bureau :** la liste des demandes (module antraege), avec une carte « Auslage » qui suit `typInfo`
  (antraege/logic.js:263-268).
- Tout cela se fait derrière une clé `read_from` absente = AUS. Sans la clé, rien ne change.

### 3.3 La porte serveur (des migrations neuves, posées par M3)

- Ajouter `auslagen` aux deux listes de types :
  - e8, `typ_bekannt` (20261111429850:152) ;
  - `antraege_kv_eintraege_typ_liste` (20261105070000:92-95).
- Chaque fois en `create or replace` à signature égale, avec l'inverse dans supabase/rollback.
- Un droit de décision dédié, sur le modèle de `antraege.vorschuss_entscheiden`. Il faut alors dire qui décide
  (question 4), et c'est un droit neuf : il suppose un brief explicite.
- La garde « pas pour soi-même », comme pour le Vorschuss (20261111429100_s2_vorschuss_nicht_selbst.sql).
- La garde « mois de paie clos », comme 20261111429940 et 20261111429941.

### 3.4 Le signal (sans montant)

- Le fait : « un Auslagen-Antrag est ouvert depuis N jours ». Il est lu dans `antraege_kv_eintraege`, colonnes
  `quelle = 'state:sonstige_antraege'`, `teil = 'antraege'`, `typ = 'auslagen'`, `status`, `eintrag_id` et
  `updated_at`.
- Il ne lit JAMAIS `daten` : ni montant, ni nom, ni texte.
- L'objet = l'id de la demande.
- Une clé `tagesbericht:netz_auslagen` absente = AUS.
- **Point de friction :** le type d'Ereignis `antrag:auslagen` suppose un groupe D2 « antrag ». La décision G2
  l'exclut aujourd'hui (src/lib/zwilling/netzLauf.js:32), parce qu'il toucherait Urlaub et Abwesenheit. Il y a deux voies :
  - (a) un groupe « antrag » limité par construction à `teil = 'antraege'` et `typ = 'auslagen'`, ce qui demande une
    décision de M3 contre G2 ;
  - (b) un autre groupe existant, par ex. `verwaltung:auslagen_offen`, ce qui demande de changer le `von` de S11. Comme
    c'est un lien neuf, il faudrait aussi une décision neuve.

### 3.5 L'Ablauf proposé

- S11 démarre `auslagen` au niveau 1. C'est une PROPOSITION : la GF accepte, rien ne démarre seul.
- Le garde-fou `geld` plafonne déjà à 1 (verdrahtungKern.js:45).
- L'étape 3 (personal_lohn) touche la paie. Il faut dire si le lien S11 doit porter `paie`, ce qui le mettrait au
  niveau 0, et donc ne rien proposer.
- Un dossier par demande : la convention D2 prend l'objet pour Anlass.

## 4. Questions pour la propriétaire

1. Les Auslagen d'un MA (une dépense faite pour l'entreprise et remboursée) doivent-elles entrer dans l'app ? Ou
   restent-elles hors de l'app, comme les Eingangsrechnungen (S45, 29.11) ? Si c'est hors app, S11 sera marqué
   `ausserhalb` comme S45.
2. Quelles catégories (Material, Parken, Fahrtkosten, Unterkunft, autre) ? Le carburant reste-t-il exclu, puisqu'il a
   son circuit Kraftstoff ?
3. Le remboursement passe-t-il toujours par la Lohnabrechnung (étape 3 du modèle), ou parfois par virement direct
   (étape 5 seule) ?
4. Qui décide : Lohn, la Geschäftsführung, l'Einsatzleitung pour la confirmation du Einsatz (étape 2) ?
5. Qui voit le montant ? Faut-il la même règle que le Vorschuss (l'Einsatzleitung voit le fait, pas le montant) ?
6. Le Beleg est-il obligatoire à la demande, ou peut-il suivre (comme une AU nachgereicht) ?
7. Après combien de jours une demande ouverte doit-elle être PROPOSÉE au réseau (N) ? Ou bien dès qu'elle est déposée ?
8. Pour le signal, faut-il ouvrir un groupe « antrag » limité aux Auslagen (contre G2), ou rattacher le fait à un
   groupe existant ?
9. Faut-il un délai de dépôt (une dépense de plus de X semaines n'est plus remboursée) ? C'est une règle métier, qui
   demande un brief explicite.


---

# PARTIE 5 — Spécification de la suite (03.12)

<!-- ===== SOURCE : travail/M3/JUMEAU-SUITE-1203.md ===== -->

## Source : `travail/M3/JUMEAU-SUITE-1203.md`

# Jumeau numérique Josan — suite (03.12.2026) · poste M10
Concept de référence (propriétaire) : Claude Doc « Concept — Jumeau numérique Josan » (la propriétaire peut le partager). Résumé utile ci-dessous.

## Ce qui est en prod (ne pas refaire)
- Netz réel : moteur serveur /15 min (netz_motor_stufe 0–3, netz_motor_aktionen, netz_motor_vorgaenge), anciennes propositions qui suivent le niveau (netz_vorschlaege_folgen), garde-fous : paie/argent ≤ 1, Ablauf neu/modifié ≤ 1.
- Cockpit + Steuerung + écran Leitung + historique : src/modules/tagesbericht/components/NetzCockpit.jsx, netzVorschlaege.js, schalter.js.
- « Was wäre, wenn » (clé zwilling:was_waere_1203, AN) : src/modules/tagesbericht/wasWaere.js — cascade en jours ouvrés, charge par fonction, blocages, date de fin. Le jumeau N'ÉCRIT JAMAIS.
- Mesures (clé zwilling:messung_1203, AN) : netzMessung.js + migrations 20261203000100/000300 — délai réel par étape, goulots, part dans les temps.
- Filtrage QV (migrations 20261203000050/000200) : GF tout, Einsatzleitung le planning, chaque Abteilung sa part.

## À faire — 3 fenêtres en parallèle maximum, chacune sa branche et sa clé AUS
### Fenêtre 1 · Lot L « Apprendre » (clé zwilling:lernen_1203) — plan validé par M3 le 03.12
(a) Propositions de délai : si une étape a ≥ 5 cas mesurés, proposer un délai = médiane mesurée (montrer médiane, n, source). Clic → ouvre l'éditeur de la Steuerung PRÉ-REMPLI + simulation (Was wäre) ; jamais d'application directe.
(b) Paliers d'escalade proposés comme BROUILLON dans la Steuerung (rappel → Vertretung → Leitung), à valider.
(c) « Étape déplaçable » (une étape de l'Einsatzleitung qui pourrait passer à Sicherung/Fuhrpark) : INDICE seulement, avec la preuve mesurée.
Paie/argent : jamais de proposition qui monte au-dessus du niveau 1.
### Fenêtre 2 · Lot R « Tester un réglage avant de l'appliquer » (clé zwilling:rejeu_reglage_1203)
Dans la Steuerung : tout changement (niveau d'un Ablauf, délai, porteur, seuil de signal) → « Simulieren » rejoue les 4 dernières semaines RÉELLES avec le réglage proposé (lecture seule) et montre le diff : actions qui auraient changé, retards évités/créés, charge par fonction avant/après. Puis « Übernehmen » (écriture versionnée, droit Leitung, jugé au serveur) ou « Verwerfen ». Chaque version annulable en un clic. Le rejeu remplace les 4 semaines réelles comme preuve (décision propriétaire 01.12).
### Fenêtre 3 · Lot QV-2 + décharge Einsatzleitung (clé zwilling:qv2_entlastung_1203)
- Cockpit en LECTURE pour Einsatzleitung (partie planning) et chaque Abteilung (sa part), mêmes juges que le filtrage QV déjà en prod ; aucune action de Leitung pour eux.
- Écran « Entlastung Einsatzleitung » (GF/Leitung) : simulation (Was wäre) des étapes de l'Einsatzleitung transférables à Sicherung ou Fuhrpark (premier usage décidé le 30.11 ; l'Einsatzleitung porte ~38 étapes dans 35 Abläufe sur 48). Tableau : étape, Ablauf, fonction proposée, effet simulé (charge, délais), preuve mesurée. Décision par étape = brouillon Steuerung passant par le lot R (simuler → übernehmen). Rien d'automatique.

## Règles
- Le jumeau n'écrit jamais ; seule l'action « Übernehmen » de la Leitung écrit, versionnée et annulable.
- « nicht gelesen » s'affiche, jamais un faux « en ordre ».
- Le Netz ne doit pas ralentir l'app : mesurer, plafonner (passage serveur < 1 s, rendu client sans boucle lourde).
- Chaque clé livrée AUS = l'app d'hier à l'octet (bancs de paires md5).
- Fichiers partagés : les 3 fenêtres touchent NetzCockpit.jsx → chacune ajoute son composant neuf et UNE ligne de montage ; merges coordonnés dans travail/M10/ETAT.md.


---

# PARTIE 6 — Fiches d'interrupteur (dans l'ordre des dates)

<!-- ===== SOURCE : docs/schalter/netz-lese-reprise-einmal-1123.md ===== -->

## Source : `docs/schalter/netz-lese-reprise-einmal-1123.md`

# netz:lese_reprise_einmal_1123

- **Clé** : `app_config.read_from["netz:lese_reprise_einmal_1123"]` — allumée : `"an"` (`schalterAn(…) === true`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/data/leseReprise.js` (`einmalReprise`), posé autour du `fetch` du client PostgREST dans `src/supabase.js` l.60 ; l'interrupteur lui est donné par `src/data/backendFlag.js` l.413.
- **État à la livraison** : AUS (clé neuve, 23.11.2026, n°202, lot neuf `m8/nuit-lese-reprise-1123` sur T6 bc5ec4aa54 ; reprend le travail de `m8/nuit-lese-reprise-1121`, jamais posé). Aucune migration. LOT SEUL ; l'allumage est un geste à part.
- **Défaut mesuré (n°145)** : `@supabase/postgrest-js` rejoue seul tout GET répondu 503 ou 520 : 3 reprises, attentes 1 s · 2 s · 4 s. Pendant ces 7 s l'app
  n'a rien appris. L'écran Personal ouvert à froid restait 8,5 à 13,8 s en squelette avant de se peindre avec « Quelle fehlt ».

## AUS (défaut)
Aujourd'hui, octet pour octet : 4 appels (0 s, +1 s, +3 s, +7 s), l'erreur rendue après 7 s.

## AN
- UNE reprise part au réseau (après 1 s, ou après le `Retry-After` du serveur). Une panne d'une seconde reste absorbée sans rien montrer.
- Si la reprise tombe aussi, l'appelant reçoit tout de suite la MÊME erreur qu'il recevait après 7 s (même statut 503/520, même corps). L'app sert
  alors le dernier état connu et dit « Quelle fehlt », comme aujourd'hui, 6 s plus tôt.
- Un rejet du réseau à la reprise n'est plus rejoué (comme hors ligne, 046-7).

## Limites, dites
- Une panne de PLUS d'une seconde est montrée après ~1 s (bandeau « Quelle fehlt », dernier état connu) au lieu d'être peut-être absorbée par les
  reprises à +3 s et +7 s. Un geste qui exige une lecture sûre (« … konnte nicht sicher gelesen werden — es wurde nichts geändert ») est alors refusé
  après ~1 s au lieu de ~7 s ; rien n'est écrit dans les deux cas.
- Seules les lectures GET sont concernées (ce que la bibliothèque rejoue). Écritures, RPC, 500, 401, 408 : jamais rejoués, ni avant ni après.
- TOUTES les lectures GET de l'app passent par ce client, pas seulement `state:verwaltung` (Lohn compris, en lecture).
- PENDANT une panne qui dure, les relectures de fond de l'app (inchangées) repartent dès que la précédente est tombée, sans attente propre : chacune tombe
  maintenant en ~1 s au lieu de ~7 s. Mesuré au navigateur (Personal, 503 continu) : ≈ 2 requêtes/s sur `state:verwaltung` sous AN, contre ≈ 0,6/s sous AUS.
  À peser avant d'allumer : un serveur qui répond 503 reçoit environ 3,5 fois plus de lectures de chaque appareil ouvert.

## Ce qui ne change pas
Ce qui est lu, ce qui est écrit, les textes d'écran, les droits. `start_wache_netz_tot` et le hors-ligne gardent leur règle.

## Preuve
`src/__tests__/nuit-1123-lese-reprise/lese-reprise-einmal.test.js` (témoin des cartes, AN, non-rejoués) ; mesure de départ :
`src/__tests__/nuit-1121-personal/n145-lesefehler-mesure.test.js` (branche `m8/nuit-personal-lesefehler-mesure-1121`).

## Retour arrière
Retirer la valeur (relue par les appareils sous 5 minutes).


<!-- ===== SOURCE : docs/schalter/netz-echtbetrieb-freigabe-1201.md ===== -->

## Source : `docs/schalter/netz-echtbetrieb-freigabe-1201.md`

# Schalter `netz:echtbetrieb_freigabe` — Freigabe des echten Betriebs des Netz-Motors (condition 2(d) de M3)

01.12.2026, M9 (Los „netz-steuerung-6“, réserve M3 (2)). Migration `20261201003900_netz_steuerung_6.sql`
(`netz_motor_einstellungen_setzen`), inverse dans `supabase/rollback/`. Standard **AUS** (clé absente). Ne s'allume QUE
sur la **décision écrite de la propriétaire**, puis GO de M3.

## Was der Schalter tut
- **AUS (fehlt)** : `netz_motor_einstellungen_setzen` refuse `{ "testmodus": false }` — 55000 « Echtbetrieb nicht
  freigegeben: testmodus=false erst nach der schriftlichen Entscheidung (netz:echtbetrieb_freigabe) ». Donc aussi
  `netz_steuerung_anwenden` et `netz_steuerung_zurueck` (vers une version en réel). `testmodus: true` reste libre.
- **AN** : le réglage `testmodus=false` redevient possible — toujours par les voies habituelles (sous
  `netz:steuerung_1201` : simulé, motivé, versionné).
- Garde (serveur) : `coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an'`.
- **Depuis 20261201004100, remettre la clé AUS renvoie IMMÉDIATEMENT en test** : `netz_motor_testmodus()` rend `true`
  dès que la clé n'est plus « an », quel que soit le réglage stocké — le passage suivant du moteur est un passage de test,
  aucun geste réel ni aucune cloche ne part. (Avant 004100, la clé n'éteignait rien d'elle-même ; cette phrase ne vaut
  plus.) Pour que le RÉGLAGE dise aussi « test », remettre `testmodus` à `true` par la Steuerung (une descente, libre).
- `service_role` reste admin (écriture directe de `netz_motor_einstellungen`, hors RPC) : la garde vise les comptes de
  l'application.

## Einschalten (M3, nach schriftlicher Entscheidung)
```sql
update public.app_config set value = value || '{"netz:echtbetrieb_freigabe": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'netz:echtbetrieb_freigabe'` : sofort AUS (testmodus=false wieder verweigert). Inverse 003900 (nie automatisch) :
voir `netz-steuerung-1201.md`, « Nachbesserung 6 » (refuse 55000 tant qu'une clé `netz:*` est « an »).

## Bank
`src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js` (2) (UTC und Berlin).

## Défense en profondeur (décision M3, 01.12 · migration 20261201004100)

- `netz_motor_testmodus()` rend **true** tant que `netz:echtbetrieb_freigabe` n'est pas « an », **quel que soit le réglage
  stocké**. Un `testmodus: false` déjà présent dans `netz_motor_einstellungen` (écrit directement par la clé de service)
  ne vaut donc rien sans la décision écrite : le moteur reste en test, aucune cloche ne part.
- Le verlauf rend `schalter.echtbetrieb_freigabe` (booléen) ; le jumeau (`reglerSimulation.js`) rejoue en test tant
  qu'elle n'est pas posée (absente = non posée), comme le serveur.
- Banc : `src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js` (5) — réglage `testmodus=false` stocké, clé
  AUS, trois passages : tous « test », aucune action réelle, aucune cloche ; rouge sans 004100.
- Retour : inverse `supabase/rollback/20261201004100_netz_testmodus_freigabe_inverse.sql` (55000 tant qu'une clé
  `netz:*` est « an »), à jouer AVANT celui de 003900.

## service_role reste administrateur (accepté par M3, 01.12)

La clé de service (`service_role`) peut écrire directement dans les tables du réseau, hors des portes RPC : c'est la clé
du serveur, elle n'est **jamais** dans le client (navigateur). Les gardes de ce lot visent les comptes `authenticated`
(portes) ; contre une écriture directe de la clé de service, la lecture (`netz_motor_testmodus()`, 004100) et la
pseudonymisation du verlauf (003900) restent en défense.

## Retour arrière de 004100 (relecture M3, 01.12)

L'inverse de 004100 rend `netz_motor_testmodus()` telle que 20261201001000 la pose : le test ne dépend plus que de
`netz:testmodus_1201` et du **réglage**. Un `testmodus=false` stocké redeviendrait donc effectif dès que
`netz:testmodus_1201` est AUS. **Avant cet inverse : remettre d'abord le réglage `testmodus` à `true`** (Steuerung, une
descente) et vérifier `select werte -> 'testmodus' from public.netz_motor_einstellungen where id = 1` = `true` ; toutes
les clés `netz:*` AUS (l'inverse refuse sinon, 55000) ; puis inverse 004100, puis 004000, 003900… (voir la fiche
netz-motor-1201.md, « Nachbesserung 6 » (5)).


<!-- ===== SOURCE : docs/schalter/netz-leitstand-1201.md ===== -->

## Source : `docs/schalter/netz-leitstand-1201.md`

# Schalter `netz:leitstand_1201` (Server) und `zwilling:leitstand_1201` (Client) — der Leitstand des Netzes

01.12.2026, M9 Lot C. Konzept Josan-Netz §9 (Schritt 7, « Le poste de pilotage »), Entscheidung Q-V der Inhaberin (30.11) :
die GF sieht alles, die Einsatzleitung den Planungsteil, jede Abteilung ihren Teil — **serverseitig gefiltert**.
Migration `20261201002000_netz_leitstand.sql` (eine neue Lesefunktion `public.netz_leitstand(p_stichtag date)`, keine
Tabelle, keine Daten, kein Recht auf ein bestehendes Objekt). Standard AUS (beide Schlüssel fehlen).

## Warum
Bisher gab es nur den « Netz-Stand » (läuft der Motor ?). Niemand sah, WO das Netz hängt : welcher Ablauf, welche
Funktion, welche Abteilung, und warum.

## Was die Funktion liefert (nur IDs und Zahlen, nie ein Name, ein Titel, ein Anlass-Text, eine Profil-ID)
- **Lebendes Netz** : jeder laufende Ablauf (Dossier `funktion_folge` aus `state:ketten`, Aufgaben aus
  `state:koordination`) grün (läuft), orange (verspätet) oder rot (blockiert), mit genau einem Grund ;
  jede Funktion mit ihrer Farbe.
- **4 Gründe**, in dieser Reihenfolge : `kein_traeger` (die Funktion des aktuellen Schritts hat an diesem Tag keinen
  Träger, Regel D1 über `tagesbericht_ablauf_traeger` — nur ja/nein) · `verspaetet` (Aufgabe offen, Frist vor dem Tag) ·
  `wartet_mensch` (Vorschritt erledigt, Aufgabe nicht gesetzt, kein Ja im Dossier) · `wartet_fakt` (Ja im Dossier, aber
  die Aufgabe ist nicht da : das erwartete Ereignis ist nicht beobachtet).
- **Blockaden auf 5 Ebenen** : Schritt, Ablauf, Funktion, Abteilung, Betrieb — jeweils NACH dem Filter gezählt.
- **Kennzahlen (90 Tage)** : echte Dauer in Werktagen RP (Erstellung → Erledigt) je Schritt und je Funktion, Anteil in
  der Frist, Engpässe (Top 5), Vorschläge des Netzes (offen / angenommen / verworfen / automatisch geschlossen =
  entschieden ohne Person ; 0, solange Stufe 3 zu ist).
- Stichtag : heute oder höchstens 7 Tage zurück (sonst 22023 ; keine Träger-Abfrage in die Ferne).
- Lohn, Urlaub, Zeitbefund, Stundenzettel : keine Tabelle wird gelesen. Abwesenheit : nur **mittelbar** — `kein_traeger`
  ruft `tagesbericht_ablauf_traeger` → `tagesbericht_traeger_am` (Vertretung, 20261125200000) → `tagesbericht_abwesend_am` ;
  zurück kommt nur ja/nein (Träger da oder nicht), nie Grund, Art oder Dauer der Abwesenheit, und kein Name.
  <!-- M9 (01.12) : Réserve R1 de M3 (hier : « Abwesenheit : keine Tabelle wird gelesen », faux) -->

## Wer sieht was (Q-V, keine neue Garde)
| Profil | Regel |
|---|---|
| alle | Schlüssel aus → **55000** (vor jedem anderen Lesen). Dann `tagesbericht_ablauf_konto()` : anon, ohne Profil, inaktiv, Mitarbeiter, Modul-/Ablauf-Schlüssel aus → **42501**. anon hat kein EXECUTE. |
| GF (`leitung` = `sonder.vollzugriff` : Geschäftsführung, Administrator) | alles |
| Einsatzleitung (Büro, `einsatzleiter` ∈ `aktuelle_rollen()`) | jedes Dossier, dessen Schritte eine Funktion der Einsatzleitung enthalten (Abteilung der Funktion = `rolle_aus_drole('disposition', tagesbericht_funktion_abteilungen.rolle)` = `einsatzleiter`), **ganz** ; dazu anderswo die Schritte der Funktionen ihrer weiteren Abteilungen |
| Abteilung (Büro, mindestens eine Funktion mit `rolle_aus_drole('disposition', rolle)` ∈ `aktuelle_rollen()`) | nur die Schritte dieser Funktionen (ein Dossier nur, wenn sein aktueller Schritt ihr gehört ; Kennzahlen nur ihre Schritte ; Vorschläge nur Abläufe, deren Vorlage einen Schritt von ihr hat) |
| anderes Büro-Konto (keine Funktion in seinen Abteilungen) | **42501** |

## Client
Abschnitt « Leitstand des Netzes » im Reiter « Abläufe » (Tagesberichte · Team, AblaufVerwaltung.jsx), unter den
Vorschlägen, statisch importiert (kein neuer Chunk). Client-Schlüssel `zwilling:leitstand_1201` : AUS = das Bild von
gestern, Byte für Byte, keine Anfrage. Ein Refus (55000, 42501) oder ein Fehler zeigt nichts. Hinweis : der Reiter
« Abläufe » ist heute nur für die Leitung gemountet ; Einsatzleitung und Abteilungen erreichen die RPC (gefiltert), ein
Büro-Bildschirm dafür ist nicht Teil dieses Lots.

## Einschalten
Erst wenn 20261201002000 in Prod liegt.
```sql
update public.app_config set value = value || '{"netz:leitstand_1201": "an", "zwilling:leitstand_1201": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'zwilling:leitstand_1201' - 'netz:leitstand_1201'` (nie DELETE). Vollständig : danach
`supabase/rollback/20261201002000_netz_leitstand_inverse.sql` — JAMAIS JOUÉ D'OFFICE ; verweigert (55000), solange
`netz:leitstand_1201` = "an" ; entfernt nur die Funktion.

## Bänke
- `src/modules/tagesbericht/__tests__/netz-leitstand-pglite.test.js` (ohne Migration 6 rot, mit 6/6 grün ; UTC und Berlin) :
  GF, Einsatzleitung, Fuhrpark, Verwaltung, Mitarbeiter, inaktiv, Büro ohne Funktion, anon — jeder sieht nur seinen Teil.
- `src/modules/tagesbericht/__tests__/netz-leitstand.test.jsx` (AUS = sha256 des Renderings von gestern ; AN = der Abschnitt),
  `netz-leitstand-laden.test.jsx` (Lesen beim Mounten, Refus ohne Fehler, Details mit einem Klick, AUS ohne Anfrage).


<!-- ===== SOURCE : docs/schalter/netz-leitung-entscheid-1201.md ===== -->

## Source : `docs/schalter/netz-leitung-entscheid-1201.md`

# Schalter `netz:leitung_entscheid_1201` (Server) und `netz:leitung_bildschirm_1201` (Client) — Entscheidungen des Motors

01.12.2026, M9, Los „netz-leitung-entscheid“ (Wunsch von M3). Migration `20261201004200_netz_leitung_entscheid.sql`
(nach `20261201004100`), Inverse `supabase/rollback/20261201004200_netz_leitung_entscheid_inverse.sql`. **Beide Schlüssel
Standard AUS** (fehlen in `read_from`).

## Warum
Der Netz-Motor (`netz:motor_1201`, Stufe 1) legt Aktionen als `vorgeschlagen` an — ein Mensch bestätigt. Am Server gab es die
Leitungs-RPC (`netz_motor_lesen`, `netz_motor_entscheiden`), aber **keinen Bildschirm**. Dieses Los bringt ihn: einen
zugeklappten Block „Entscheidungen des Motors“ in „Vorschläge des Netzes“, nur für die Leitung.

## Was die Schlüssel tun
- **Server `netz:leitung_entscheid_1201`** (Garde kanonisch: `coalesce((select value->>'netz:leitung_entscheid_1201' from
  public.app_config where key='read_from'),'') = 'an'`):
  - **AUS**: `netz_leitung_lesen()` und `netz_leitung_entscheiden(ref, wahl)` antworten **55000**, bevor irgendetwas anderes
    gelesen wird (keine Rollenprüfung, keine Tabelle des Motors), nichts wird geschrieben.
  - **AN**: zusätzlich die bestehenden Garden der Leitung (`netz_motor_leitung()`: Konto `leitung` UND `netz:motor_1201`,
    sonst **42501**).
- **Client `netz:leitung_bildschirm_1201`** (`netzLeitungAn()` in `src/modules/tagesbericht/schalter.js`, zusätzlich zu
  `tagesbericht:netz`): AUS = „Vorschläge des Netzes“ wie gestern, Byte für Byte, kein Aufruf. AN = der zugeklappte Block
  (nur Leitung; Büro nie); gelesen wird erst beim Aufklappen. Nur der Client liest ihn, daher **keine Zeile in
  `ETAT-CIBLE.json`** (Banc t12), sondern in `ETAT-CIBLE.md`.

## Was der Bildschirm zeigt und tut
- **Offene Vorschläge** (`vorgeschlagen` / `wartet`, nicht simuliert) — je Aktion: „Ausführen“ (`ja`; im Testmodus gesperrt,
  der Server verweigert ohnehin 55000) und „Ablehnen“ (`nein`).
- **Offene Schritte mit abgelehntem Schließen** (`netz_motor_vorgaenge` offen mit einer Schließ-Aktion `abgelehnt` /
  `eingespruch`; wann, von wem, `fakt_weg_am`) — „Nicht mehr verfolgen“ (`nicht_mehr_verfolgen`), erst nach Bestätigung.
- **Zähler** des letzten Laufs: `vorgeschlagen`, `wuerde_laeuten`, `glocken` (aus `letzte_zaehler`).
- **Zuletzt entschieden**: die 30 letzten menschlichen Entscheidungen, wer = „ich“ oder eine Rolle.

## Regeln
- **Jede Entscheidung ist eine Geste der Leitung** mit ihrem eigenen JWT: ein Klick, ein Aufruf, eine Aktion. Kein Cron,
  kein Auto-Ja, keine Sammelentscheidung („alle annehmen“ gibt es nicht). Das Journal (`erledigt_von`, `geschlossen_von`)
  schreibt `netz_motor_entscheiden` wie bisher (auth.uid() der Leitung); angezeigt wird „ich“ oder die Rolle.
- **Kein Grund**: `netz_motor_entscheiden` verlangt keinen (nur `stufe_setzen` / `einstellungen_setzen`, die dieser Bildschirm
  nicht aufruft).
- **Kein Echtbetrieb von hier**: kein `testmodus`, keine `netz:echtbetrieb_freigabe`, kein Einstellungs- oder Stufen-Setter —
  der Bildschirm ruft nur `netz_leitung_lesen` und `netz_leitung_entscheiden` (Bank prüft die Quelle).
- **Keine uuid**: die Leseantwort enthält keine uuid-Form — Personen als „ich“ / Rolle / „andere“, Empfänger als Anzahl,
  Aktionen und Schritte als **Jeton** `pt_` + 12 hex (`netz_zwilling_pseudo(id, Salz)`), `anlass` / `signal` /
  `ablauf_id` / `funktion_id` durch `netz_zwilling_pseudo` mit demselben Salz. Das Salz ist **je lesender Person stabil**
  (`'netz_leitung:' || auth.uid()`): der gelesene Jeton ist der, den die Entscheidung wiedererkennt; der Jeton einer anderen
  Person gilt nicht (22023). Der Client maskiert jede uuid-Form zusätzlich.

## Warum ein Wrapper statt `netz_motor_entscheiden` direkt
(a) Der neue Schlüssel muss alles abschalten können (AUS = 55000, nichts gelesen, nichts geschrieben), ohne die gesetzte RPC
anzufassen; (b) der Bildschirm sieht keine uuid, kann also nur über den Jeton entscheiden. `netz_leitung_entscheiden` findet
die eine nicht simulierte Aktion zum Jeton und ruft **`netz_motor_entscheiden(id, wahl)` unverändert** auf (001600).

## Objekte
Neu (keine Tabelle, keine Spalte, keine bestehende Funktion neu definiert; weiterhin **28** Funktionen `netz_motor_%`):
`netz_leitung_entscheid_an()`, `netz_leitung_wer()`, `netz_leitung_person(text, uuid)` (service_role),
`netz_leitung_lesen()`, `netz_leitung_entscheiden(text, text)` (authenticated, service_role; nie anon). Alle SECURITY
DEFINER, `search_path = ''`.

## Einschalten (M3, nach GO)
```sql
update public.app_config set value = value || '{"netz:leitung_entscheid_1201": "an", "netz:leitung_bildschirm_1201": "an"}'::jsonb where key = 'read_from';
```
## Rücksprung
`value - 'netz:leitung_bildschirm_1201' - 'netz:leitung_entscheid_1201'` (nie DELETE): sofort AUS. Vollständig (nie
automatisch): Inverse 004200 — verweigert (55000), solange ein Schlüssel `netz:*` an ist; entfernt die fünf neuen Funktionen;
das Journal der getroffenen Entscheidungen bleibt. Reihenfolge: 004200 vor 004100 → 004000 → 003900 → …

## Bänke
- `src/lib/zwilling/__tests__/netz-leitung-entscheid-1201-pglite.test.js` (Server; UTC und Berlin; rot ohne 004200).
- `src/modules/tagesbericht/__tests__/netz-leitung.test.jsx` (Bildschirm), `…/netz-leitung-aus.test.jsx` (Client-Schlüssel
  AUS = gestern, Byte für Byte; ETAT-CIBLE).


<!-- ===== SOURCE : docs/schalter/netz-motor-1201.md ===== -->

## Source : `docs/schalter/netz-motor-1201.md`

# Schalter `netz:motor_1201` — der Netz-Motor am Server (Schritt 5, Q-A)

01.12.2026, M9. Migrationen `20261201001000_netz_motor_grund.sql`, `20261201001100_netz_motor_lauf.sql`,
`20261201001200_netz_motor_vorschlaege_lesen.sql` (nach `20261130235200`), Inversen in `supabase/rollback/`. Standard AUS.

## Warum
Stufe 1 (Netz 1c) schlägt vor, ein Mensch klickt. Konzept §6: der Motor **beobachtet** das Ende eines Schritts, gibt an den
**Träger des Tages** der nächsten Funktion weiter und **eskaliert** (Erinnerung → Vertretung → Leitung → GF). Entscheidung Q-A
(30.11): Stufe 3 = Erinnerungen und beobachtete Abschlüsse, Stufe 2 = Start eines Ablaufs und Weitergabe, Rest Stufe 1;
Schutzbereiche §7 immer höchstens Stufe 1.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: `netz_motor_ticken()` liest nur den Schlüssel und gibt `{lauf:'aus'}` zurück — keine Zeile
  gelesen oder geschrieben. `tagesbericht_netz_vorschlaege_lesen()` liefert die Liste von gestern, Byte für Byte.
  Die Leitungs-RPC (`netz_motor_lesen`, `_entscheiden`, `_stufe_setzen`, `_einstellungen_setzen`) antworten 42501.
- **AN**: jeder Lauf (pg_cron, alle 15 min)
  1. beobachtet laufende `funktion_folge`-Dossiers (state:ketten) und verfolgt ihren offenen Schritt (`netz_motor_vorgaenge`,
     Träger des Tages über `tagesbericht_traeger_am`, Frist in Werktagen RP);
  2. **schließt beobachtet**: Schritt im Dossier erledigt / Dossier abgebrochen / konfigurierte Endbedingung
     (`schritt_ende`) / auslösendes Signal verschwunden; ein offener Vorschlag, dessen Fakt verschwunden ist. Spur:
     `geschlossen_von = 'motor'`, `geschlossen_am`, `grund`. Nie DELETE; nie Schließen auf einem nicht beurteilbaren Fakt;
  3. **Weitergabe** nach einem beobachteten Ende: Träger des Tages der nächsten Funktion, eine Glocke;
  4. **Start** eines vorgeschlagenen Ablaufs (nur ab Stufe 2);
  5. **Eskalation** in Werktagen nach der Frist (Standard 1/2/3/5): Träger → Vertretung → Träger von `leitung_funktion`
     (Standard `einsatzleitung`) → Geschäftsführung; eine Glocke pro Stufe, einmal (`netz_motor_aktionen.schluessel`
     eindeutig, `quelle_id` `netz:motor:<id>`), höchstens eine Eskalationsstufe pro Schritt und Tag.
  Glocken nur über `public.notification_upsert` (unverändert), typ `netz_motor`.
- **Immer simuliert**, solange die Einstellung `testmodus` wahr ist (Standard!) oder `netz:testmodus_1201` an ist.
- **Stufen**: ohne `netz:stufen_1201` wird jede Aktion Stufe 1 (`vorgeschlagen`, ein Mensch bestätigt).

## Kein Schwall beim Einschalten (Startpunkt)
`netz_motor_uhr.an_seit` / `echt_seit` = erster Lauf (bzw. erster echter Lauf); mehr als 2 h ohne Lauf = neuer Start.
Vorschläge von vor dem Start werden nie geschlossen oder gestartet; Eskalation zählt ab max(Frist, Starttag), also frühestens
1 Werktag nach dem Einschalten; Schritte von vor dem echten Start werden ohne Weitergabe geschlossen; pro Lauf höchstens
`max_aktionen_pro_lauf` (25) Aktionen und `max_glocken_pro_lauf` (10) Glocken. Bank: 12 überfällige Altfälle → 0 Glocken
im ersten Lauf, danach ≤ 10.

## Einschalten (M3)
```sql
select cron.schedule('netz-motor', '*/15 * * * *', $$select public.netz_motor_ticken()$$);
update public.app_config set value = value || '{"netz:motor_1201": "an"}'::jsonb where key = 'read_from';
```
Vier Wochen simuliert (Journal `netz_motor_aktionen`, `simuliert = true`), dann Leitung: `netz_motor_einstellungen_setzen
('{"testmodus": false}', 'Grund', <version>)` → Stufe 1 echt. Stufen 2/3: `netz:stufen_1201` (eigene Karte).

## Rücksprung
`value - 'netz:motor_1201'` (nie DELETE): sofort AUS, Liste wie gestern. Vollständig (nie automatisch): Cron entfernen
(`select cron.unschedule('netz-motor')`), dann Inversen 001200 → 001100 → 001000; sie verweigern (55000), solange der
Schlüssel an ist oder Daten des Motors da sind (das Journal geht nicht verloren). Die Inverse 001200 gibt den Körper von
`tagesbericht_netz_vorschlaege_lesen` aus 20261128900300 Byte für Byte zurück.

## Bank
`src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js` (UTC und Berlin).

## Nachbesserung nach den Vorbehalten von M3 (Los „netz-motor-2“, 01.12.2026)
Migrationen `20261201001300_netz_motor_schutz_stufen.sql`, `20261201001400_netz_motor_lauf_reserven.sql` (nach 001200),
Inversen `supabase/rollback/…001300…_inverse.sql`, `…001400…_inverse.sql` (NIE automatisch; verweigern 55000, solange ein
Schlüssel `netz:*` an ist; geben die Körper von B Byte für Byte zurück; zuerst 001400, dann 001300). **Kein neuer Schlüssel**:
alles wirkt nur unter `netz:motor_1201` (AUS = wie gestern). B bleibt unverändert, die Funktionen werden per
`create or replace` (gleiche Signatur, gleiche Rechte) ersetzt; eine neue Spalte `netz_motor_uhr.stufen_seit`.
- **R2 Testmodus**: ein verfolgter Schritt wird *blind* geschlossen (die Aktion `sim:schliessen:…`, Zustand `simuliert`, IST der
  simulierte Zustand; der echte Schritt bleibt `offen`); Weitergabe simuliert (`sim:weitergeben:…` mit berechneten Empfängern,
  keine Glocke); der nächste Schritt eines Dossiers wird beobachtet und seine Eskalation simuliert (`simuliert`, Empfänger berechnet).
- **R3a** Echter Start (erstmals oder nach Testmodus/Pause): die Eskalation beginnt bei null ab `echt_seit`; wartende/vorgeschlagene
  Glocken-Aktionen von davor → `hinfaellig` (motor); eine *simulierte* Schließung bremst die echte Eskalation nicht.
- **R3b** Die nächste Stufe zählt nur wirklich ausgeführte Erinnerungen (`ausgefuehrt`; `kein_empfaenger` = niemand auf dieser
  Stufe → weiter); eine offene Erinnerung (vorgeschlagen/wartet) blockiert den Aufstieg.
- **R3c** `netz:stufen_1201` geht AN: `stufen_seit` = jetzt, die Leiter beginnt wieder bei Stufe 1 (offene Erinnerungen → hinfaellig).
- **R3d** Einspruch/Ablehnung einer Erinnerung beendet die Leiter dieses Schritts.
- **R3e** `max_glocken_pro_lauf` zählt **Empfänger** (Stufe 4 = ganze GF), vor dem Läuten gezählt; was nicht passt, wartet.
  Hinweis: ist die GF größer als `max_glocken_pro_lauf`, läutet Stufe 4 nie (Wert entsprechend setzen).
- **Kleinere**: Glocke, die die Tür `notification_upsert` nicht gesetzt hat → `kein_empfaenger`, grund `ohne_glocke` (nicht gezählt);
  „nein“ der Leitung auf das Schließen eines Schritts → Schritt geschlossen, grund `abgelehnt` (Stufe 1) / `eingespruch` (Stufe 2),
  `geschlossen_von` = Leitung; der Motor verfolgt ihn nicht weiter.
- **Kopf-Korrektur** (B, „keine Funktion der Abwesenheit wird gelesen“): Stufe 2 (Vertretung) RUFT `tagesbericht_abwesend_am`
  (Regel D1 des Tagesberichts: Profil inaktiv, Abwesenheitsfenster, Tagesstatus urlaub/krank/frei in `tagesbericht_tage`) — ein
  Ja/Nein der Anwesenheit; keine Lohn-/Urlaubs-/Abwesenheits-/Zeitbefund-/Stundenzettel-Tabelle wird gelesen.
Bank: `src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js` (rot auf B allein, grün mit 001300/001400; UTC und Berlin).

## Nachbesserung 3 (Los „netz-motor-3“, 01.12.2026)
Migrationen `20261201001500_netz_motor_schutz_einstellungen_3.sql`, `20261201001600_netz_motor_lauf_reserven_3.sql` (nach 001400),
Inversen `supabase/rollback/…001500…_inverse.sql`, `…001600…_inverse.sql` (NIE automatisch; 55000 solange ein Schlüssel `netz:*` an
ist; geben die Körper von motor-2 Byte für Byte zurück; zuerst 001600, dann 001500; die Spalten bleiben). **Kein neuer Schlüssel**,
weiterhin 28 Funktionen `netz_motor_%`. Neu: Spalten `netz_motor_aktionen.glocken_tag` (date) und `.fakt_weg_am` (timestamptz),
Einstellung `max_glocken_pro_empfaenger_tag` (Standard 3). `netz_motor_stufe_setzen` und `netz_motor_einstellungen_setzen` werden
**nicht** neu definiert (Los E, 003200, definiert sie danach); die Einstellung geht durch die bestehende RPC, weil der Schlüssel in
`netz_motor_standard()` steht; `netz_motor_ticken` begrenzt den Wert (Zahl → ganze Zahl 1…50, sonst 3).
- **A Einspruch auf ein Schließen**: „nein“ auf das Schließen eines Schritts → der Schritt **bleibt offen** und verfolgt
  (Erinnerungen, Eskalation). Neu vorgeschlagen wird das Schließen nur bei einer **neuen Tatsache**: (1) ein anderer
  Schließgrund als die bereits abgelehnten, oder (2) derselbe Grund, nachdem er seit dem „nein“ mindestens einmal **beobachtet
  fehlte** (Dossier-Schritt wieder offen und dann wieder erledigt; Glocke zurück und wieder weg; D2-Fakt / `schritt_ende` weg und
  wieder da). „Beobachtet fehlt“ = beurteilt, nie bei nicht beurteilbarem Fakt; Spur `fakt_weg_am` an der abgelehnten Aktion.
  Schlüssel `schliessen:vorgang:<id>`, dann `:<n>`. **Verfolgung beenden** nur ausdrücklich: `netz_motor_entscheiden(id,
  'nicht_mehr_verfolgen')` (gleiche Signatur, ein Wert mehr; auf jede Aktion eines Schritts, in jedem Zustand): Schritt
  geschlossen, grund `nicht_verfolgt`, `geschlossen_von` = Leitung; wartende Aktionen → `hinfaellig`; eine Journalzeile
  (`halt:vorgang:…`, schliessen, `nicht_verfolgt`, ausgefuehrt). Die Beobachtung der Dossiers öffnet einen beendeten Schritt nie
  wieder; ein Start oder eine Weitergabe öffnet **dieselbe Zeile** wieder (grund `wieder_offen`, neue Episode: Eskalation,
  Schließen, Weitergabe neu) — kein Konflikt mit der Eindeutigkeit (ablauf_id, anlass, nr).
- **B Unterbrechung**: mehr als 2 h ohne Lauf setzt **nichts** zurück (an_seit, echt_seit, Leiter, Einsprüche, Weitergaben,
  Schlüssel und damit `quelle_id` bleiben; keine Wiederauferstehung einer zurückgezogenen Glocke). Nur der allererste Lauf, der
  echte Start (testmodus → false, R3a) und `netz:stufen_1201` AN (R3c) setzen einen Start. R3a lässt wartende **Weitergaben**
  stehen; Einspruch/Ablehnung einer Erinnerung gilt für den ganzen Schritt, über jeden Start hinweg; ein Schritt `herkunft motor`
  (aus Start/Weitergabe, nur im echten Betrieb entstanden) gibt auch weiter, wenn er vor einem wieder aufgenommenen echten Start
  entstand.
- **C Glocken pro Empfänger**: höchstens `max_glocken_pro_empfaenger_tag` (3) Motor-Glocken je Person und Berliner Tag
  (`glocken_tag`); die Aktion wartet an ihrem Platz. Stufe 4 (ganze GF) zählt in `max_glocken_pro_lauf` als **eine** Einheit
  (wartet nicht mehr endlos, wenn die GF größer ist). **Glättung**: ein Rückstandsschritt (Frist vor Beginn der Leiter) beginnt
  bei Beginn + floor(Rang / N) Werktagen (Rang nach Frist, dann id): N Schritte starten pro Werktag statt alle zugleich. Die
  Simulation wendet dieselbe Grenze an. Bank (30 Rückstandsschritte, GF 2 und 5, 6 Tage à 6 Läufe): je Person und Tag max. 3;
  VW 3/3/3/3/3/3, VT ab Tag 2, EL ab Tag 3, jede GF-Person ab Tag 5 je 3; Stufe 4 läutet auch bei GF 5 > Plafond 4 (motor-2: VW
  10–30 am ersten Tag, GF 5 nie).
- **F**: die simulierte Weitergabe zählt nicht mehr in `neu` (im echten Betrieb entsteht sie in der Ausführung).
- **G**: eine Erinnerung, deren Glocke die Tür nicht gesetzt hat (`kein_empfaenger`/`ohne_glocke`), gilt nicht als erledigt:
  dieselbe Stufe startet beim nächsten Lauf neu (Schlüssel `:<n>`), sobald die Tür da ist; ohne Tür wird keine Erinnerung angelegt.
- **H**: in der Simulation blockiert eine simulierte Erinnerung der **Stufe 1** („würde vorgeschlagen“) den Aufstieg wie im echten
  Betrieb; nur Stufe ≥ 2 („würde läuten“) zählt als erledigt. Neue Zähler im Bericht und `letzte_zaehler`: `vorgeschlagen`
  (Stufe-1-Aktionen) und `wuerde_laeuten` (Simulation: Empfänger, die geläutet würden); `glocken` bleibt die echt gesetzten.
- **Für den Leitungs-Bildschirm (anderes Los)**: `netz_motor_lesen` listet nur `vorgeschlagen`/`wartet`; für „nicht mehr
  verfolgen“ braucht er die offenen Schritte (`netz_motor_vorgaenge` offen) mit abgelehnten Schließungen (`zustand` abgelehnt /
  eingespruch, `fakt_weg_am`), und die neuen Zähler.
Bank: `src/lib/zwilling/__tests__/netz-motor-3-1201-pglite.test.js` (rot auf motor-2, grün mit 001500/001600; UTC und Berlin).

## Nachbesserung 4 (Los „netz-steuerung-4“, 01.12, M9)

Kein neuer Schlüssel; 001500 / 001600 bleiben unverändert. Weiterhin 28 Funktionen `netz_motor_%`.
- **(7) `20261201003500_netz_motor_schutz_4.sql`**: `netz_motor_schutz` (aus 001500, eine Zeile): « HU-AU », « HU+AU »,
  « HU - AU », « HU + AU » sind wie « HU/AU » TÜV des Fuhrparks, kein Lohn; « AU » allein, AU-Bescheinigung,
  Arbeitsunfähig… bleiben Lohn. Bank: Tabelle der Bezeichnungen in `netz-steuerung-4-1201-pglite.test.js`.
- **(8) `20261201003600_netz_motor_lauf_4.sql`**: `netz_motor_ticken` (aus 001600): (a) die Weitergabe der Stufe 1, die
  `netz_motor_ausfuehren` in ⓖ beim Schließen anlegt, zählt in `vorgeschlagen`; (b) `gekappt` zählt eine zurückgehaltene
  Geste einmal je Lauf (vorher je Runde, also doppelt); (c) bei Gleichstand (gleicher Lauf) folgt ⓖ der Reihenfolge von ⓕ:
  Frist des Schritts, dann seine Id, dann die Gesten-Id (vorher: Gesten-Id, Zufall). Der Zwilling folgt (siehe
  `netz-zwilling-verlauf-1201.md`).
- **(5) Inverse von 001500 und 001600** verweigern jetzt (55000) zusätzlich, solange ein Schritt nach „nein“ auf sein
  Schließen offen ist, ein Stopp `nicht_mehr_verfolgen` existiert (grund `nicht_verfolgt`, Zeile `halt:…`), ein Fakt als
  abwesend gesehen wurde (`fakt_weg_am`) oder ein Schritt wieder geöffnet wurde (`wieder_offen`): motor-2 kann sie nicht
  lesen. Dann vorwärts korrigieren, nicht zurück. Inverse von 003600/003500 vorher spielen (Körper von 001600/001500 Byte für
  Byte; verweigern unter einem Schlüssel netz:*).

## Nachbesserung 5 (Los „netz-steuerung-5“, 01.12, M9) — conditions de M3

Aucune migration du moteur dans ce lot (la Steuerung seule : `20261201003700`, voir `netz-steuerung-1201.md`).
- **(c) Banc obligatoire** : `src/lib/zwilling/__tests__/netz-zwilling-gleichlauf-1201-pglite.test.js` est OBLIGATOIRE
  (UTC et Europe/Berlin) pour tout lot qui touche `netz_motor_ticken` (migration) ou `src/lib/zwilling/reglerSimulation.js`
  (le jumeau) ; **un rouge bloque la pose**.
- **(d) Clés AUS** : `netz:steuerung_1201`, `netz:zwilling_verlauf_1201` et les clés client (`zwilling:steuerung_1201`)
  restent AUS ; le réglage **`testmodus=false` est interdit** jusqu'à une décision écrite de la propriétaire.

## Nachbesserung 6 (Los „netz-steuerung-6“, 01.12, M9) — réserves de la relecture M3

- **(3) `20261201004000_netz_motor_lauf_6.sql` — le dernier départage sans uuid (8c).** `netz_motor_ticken` (corps de 003600,
  quatre lignes `order by`) : à égalité de temps (lignes nées du même passage : `now()`), ⓒ, ⓓ, ⓕ et ⓖ départagent par
  Ablauf, étape (`nr`), `anlass` (et `quelle` en ⓓ) **sans leurs uuid** (`regexp_replace` des formes 8-4-4-4-12 / 32 hex
  et des jetons `pt_…`), puis en ⓖ `aktion` et `palier` — au lieu de l'uuid de l'étape puis du geste (hier : le geste qui
  passait sous le plafond était choisi par un uuid tiré au hasard). Le jumeau (`reglerSimulation.js`, `ohneKennung` /
  `ohneUuid`) applique le même ordre : il voit l'anlass pseudonymisé, le serveur en clair, les deux comparent la même chaîne
  (`collate "C"` = l'ordre de `<` en JavaScript sur ces caractères ASCII). **Ce qui reste un uuid, et pourquoi** : en tout
  dernier l'id (ⓒ ⓓ ⓕ), ou `vorgang_id` puis l'id du geste (ⓖ), pour un ordre total ; il ne départage plus que deux lignes
  qui ne diffèrent QUE par un uuid (même Ablauf, même étape, même anlass à un uuid près) — aucune autre donnée ne les
  distingue, et ces tables n'ont aucune colonne de création ordonnée (séquence, horloge par ligne) ; en ajouter une
  toucherait des tables posées. Le jumeau y garde l'ordre de création. Weiterhin 28 Funktionen `netz_motor_%`.
- **(2) Echter Betrieb** : `netz_motor_einstellungen_setzen('{"testmodus": false}', …)` (étape « Einschalten » plus haut)
  exige désormais `netz:echtbetrieb_freigabe` = « an » (décision écrite de la propriétaire ; sinon 55000). Fiche
  `netz-echtbetrieb-freigabe-1201.md`.
- **(5) Retour arrière : éteindre le moteur ET le testmodus AVANT les inverses de 003500 / 003600** (et de 004000) :
  1. Cron arrêté (`select cron.unschedule('netz-motor')`) puis **toutes** les clés `netz:*` AUS (`netz:motor_1201`,
     `netz:testmodus_1201`, `netz:stufen_1201`, `netz:echtbetrieb_freigabe`, …) — les inverses 003500 / 003600 / 004000
     refusent (55000) sinon ;
  2. le **réglage** `testmodus` remis à `true` (par la Steuerung : une descente, libre, versionnée) — aucun réel en cours
     quand le corps d'avant revient ; un rallumage ultérieur repart en test ;
  2 bis. **inverse 004100 en premier** — il rend la sémantique de 001000 : un `testmodus=false` stocké redevient effectif
     dès que `netz:testmodus_1201` est AUS. D'où l'étape 2 AVANT lui (vérifier `werte -> 'testmodus'` = `true`) ;
  3. ensuite seulement : inverse 004100 → 004000 → 003900 → 003600 → 003500 → (001600 → 001500, voir « Nachbesserung 4 » (5)). L'inverse de
     003600 refuse tant que 004000 est posée. Après l'inverse 004000, revenir aussi au jumeau d'avant (git) — sinon le banc
     gleichlauf peut diverger à égalité.
- Bancs : `src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js` (3)(4), `netz-zwilling-gleichlauf-1201-pglite.test.js`
  (OBLIGATOIRE, vert UTC et Berlin), `netz-motor-1201/3-1201-pglite.test.js`, `netz-steuerung-4-1201-pglite.test.js`.


<!-- ===== SOURCE : docs/schalter/netz-steuerung-1201.md ===== -->

## Source : `docs/schalter/netz-steuerung-1201.md`

# Schalter `netz:steuerung_1201` — die Steuerung des Netzes (Schritt 6, Konzept §8)

01.12.2026, M9 (Los E). Migrationen `20261201003100_netz_steuerung.sql` und `20261201003200_netz_steuerung_tor.sql`
(nach `20261201003000`), Inversen in `supabase/rollback/`. Standard AUS. Die Steuerung **ruft** die RPC des Motors
(`netz_motor_einstellungen_setzen`, `netz_motor_stufe_setzen`) auf, mit allen ihren Prüfungen (Schutz §7 → 22023, PT409,
globaler Standard höchstens 1). 003200 definiert genau diese zwei RPC aus ihrem Körper von `20261201001300`
(netz-motor-2) neu, Byte für Byte gleich bis auf **eine** Garde-Zeile.
Bildschirm: Schalter **nur am Client** `zwilling:steuerung_1201` (nicht in ETAT-CIBLE), Block „Steuerung des Netzes“ in
„Vorschläge des Netzes“ (Abläufe), nur Leitung.

## Warum
Konzept §8: jede Einstellung ist **versioniert** (wer, wann, warum), **vorher simuliert** (der Zwilling spielt vier echte
Wochen nach) und **mit einem Klick umkehrbar**.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: die vier RPC antworten 55000, sonst wird nichts gelesen. Alles wie gestern.
- **AN** (Leitung: Konto `leitung` UND `netz:motor_1201`, sonst 42501):
  - `netz_steuerung_simulation_melden(werte, stufen, version, ergebnis)`: meldet eine Simulation (Zusammenfassung in Zahlen);
    → `simulation_id`, gültig 30 Minuten.
  - `netz_steuerung_anwenden(werte, stufen, grund, version, simulation)`: übernimmt — **Regel „keine Übernahme ohne
    Simulation“** (sonst 55000): Simulation derselben Person, **derselben** Änderung (md5 von Werten und Stufen), auf dem
    **aktuellen** Stand (gleiche Version, gleiche Stufen wie bei der Simulation), höchstens **30 Minuten** alt, **einmal**
    verwendbar. Grund Pflicht (3–300 Zeichen, sonst 22023). Eine neue Version (`netz_steuerung_versionen`: Werte, Stufen,
    wer, wann, warum, Simulation und ihr Ergebnis). Ein Schutz-Element über seiner Grenze: 22023, **alles** zurückgerollt.
  - `netz_steuerung_zurueck(version, grund)`: stellt eine frühere Version wieder her, **als neue Version** (nie Umschreiben
    der Geschichte); ohne Simulation (ein Klick), Grund Pflicht. `schutz_extra` wird nie kleiner (Vereinigung); eine Stufe
    über einer seither gewachsenen Schutzgrenze wird gedeckelt (Lohn 0, sonst 1); eine **später angelegte** Stufenzeile
    kann nicht gelöscht werden (kein DELETE) und wird auf den sicheren Wert gesetzt (1, Lohn 0) — in der Antwort
    `nicht_exakt` genannt.
  - `netz_steuerung_versionen()`: die letzten 50 Versionen (von: „ich“ oder die Rolle, nie ein Name).
- **Kein Umweg (003200)**: bei AN verweigern `netz_motor_einstellungen_setzen` und `netz_motor_stufe_setzen` jeden direkten
  Aufruf (55000); nur `netz_steuerung_anwenden` / `netz_steuerung_zurueck` setzen für ihre eigene Transaktion die lokale
  Einstellung `josan.netz_steuerung` = 'an' (set_config, transaktionslokal; `pg_catalog` ist über die API nicht erreichbar).
  AUS: genau das Verhalten von netz-motor-2. Eine Änderung von **vor** dem Einschalten wird beim ersten Schritt als
  „Ausgangslage“ festgehalten.

## Einschalten (M3)
```sql
update public.app_config set value = value || '{"netz:steuerung_1201": "an", "netz:zwilling_verlauf_1201": "an", "zwilling:steuerung_1201": "an"}'::jsonb where key = 'read_from';
```
Voraussetzung: `netz:motor_1201` an.

## Rücksprung
`value - 'netz:steuerung_1201'` (und `- 'zwilling:steuerung_1201'` für den Bildschirm): sofort AUS. Inverse (nie
automatisch): 003200 zuerst (verweigert 55000, solange der Schlüssel an ist; gibt die Körper von 001300 Byte für Byte
zurück), dann 003100 (verweigert 55000, solange der Schlüssel an ist oder Versionen/Simulationen da sind; Tabellen bleiben).

## Bänke
`src/lib/zwilling/__tests__/netz-steuerung-1201-pglite.test.js`, `src/modules/tagesbericht/__tests__/netz-steuerung.test.jsx`,
`netz-steuerung-aus.test.jsx` (UTC und Berlin).

## Nachbesserung 4 (Los „netz-steuerung-4“, 01.12, M9)

Migration `20261201003400_netz_steuerung_4.sql` (003100 / 003200 bleiben unverändert), Inverse in `supabase/rollback/`.
Kein neuer Schlüssel; **`netz:zwilling_verlauf_1201` ist jetzt Pflicht** für Melden, Übernehmen und ein Zurücksetzen, das
anhebt (sonst 55000).
- **(2) Simulation am Server — gewählter Weg: Fingerabdruck des Eingangszustands** (schwächer als eine Neuberechnung):
  `netz_steuerung_simulation_melden` verlangt `p_ergebnis.verlauf_stand` (+ `verlauf_tage`), den `stand` aus
  `netz_zwilling_verlauf`, und rechnet ihn am Server neu (anders: PT409); `netz_steuerung_anwenden` rechnet ihn **noch
  einmal** neu (anders: PT409 „Stand des Netzes … geändert“), dazu wie bisher: gleiche Person, gleiche Änderung, gleiche
  Version und Stufen, 30 Minuten, einmal. Bewiesen ist: simuliert wurde auf dem exakten Stand des Servers, und der hat sich
  bis zum Übernehmen nicht bewegt. **Nicht** bewiesen: dass die gemeldeten Zahlen die des Zwillings sind (der Server spielt
  nicht nach; der Simulator ist JavaScript, ~700 Zeilen, Lauf für Lauf — ein plpgsql-Doppel wäre schwer und liefe
  auseinander). Entscheidung bei M3.
- **(3) Zurücksetzen**: `netz_steuerung_zurueck(version, grund)` → `netz_steuerung_zurueck(version, grund, simulation)` (neu).
  Ein **Abstieg** (keine Stufe über ihrem jetzigen Wert, Einstellungen nicht weniger sicher: `netz_steuerung_hoeher`) bleibt
  ein Klick. Alles, was **anhebt** (Stufe höher, testmodus aus, stufe_max/Plafonds/stufen_standard höher,
  einspruch_stunden/paliers niedriger, andere Werte geändert), verlangt eine Simulation der Zielversion (Hash über deren
  `werte`/`stufen`, gleiche Regel wie Übernehmen), sonst 55000 „Zurücksetzen hebt …“. Eine Zeile, die NACH der Zielversion
  entstand, wird nie angehoben (`least(jetzt, sicher)`; vorher: auf 1 gesetzt, auch von 0). Bildschirm: nach der Ablehnung
  erscheint « Zurücksetzen simulieren », danach « Zurücksetzen » mit der Simulation.
- **(6) Garde mit Einmal-Freigabe statt `set_config`**: Tabelle `netz_steuerung_freigaben` (RLS ohne Policy, nichts für
  public/anon/authenticated/service_role). Übernehmen/Zurücksetzen legen je Setter-Aufruf eine Freigabe in IHRER Transaktion
  an (`netz_steuerung_freigabe_geben`), der Setter verbraucht sie (`netz_steuerung_freigabe_nehmen`, `verbraucht_am`, nie
  gelöscht). `set_config('josan.netz_steuerung', …)` in rohem SQL öffnet nichts mehr. Die beiden Setter sind aus ihrem
  Körper von 003200 neu gesetzt, nur die Garde-Zeile ist anders; weiterhin 28 Funktionen `netz_motor_%`.
  **service_role bleibt Admin**: der Dienstschlüssel schreibt die Motortabellen direkt (Tabellenrechte), außerhalb jeder
  RPC — die Garde gilt den Konten der App (authenticated), nie dem Dienstschlüssel.
- **(4) Inverse**: das Inverse von 003100 verweigert jetzt (geprüft in `pg_proc`), solange ein Setter `netz_steuerung_an()`
  aufruft (Garde von 003200/003400) oder 003400 steht; das Inverse von 003200 verweigert, solange 003400 steht.
  Reihenfolge des Rücksprungs: Inverse 003400 → 003300 → 003200 → 003100 → 003000.
- Inverse 003400 (nie automatisch): verweigert 55000 unter dem Schlüssel oder bei unverbrauchter Freigabe; gibt die Körper
  von 003100/003200 Byte für Byte zurück; Tabelle `netz_steuerung_freigaben` und Spalten `verlauf_stand`/`verlauf_tage`
  bleiben.
- Bänke: `netz-steuerung-4-1201-pglite.test.js` (2)(3)(4)(6), `netz-steuerung-1201-pglite.test.js`, `netz-steuerung.test.jsx`.

## Nachbesserung 5 (Los „netz-steuerung-5“, 01.12, M9) — conditions de M3 pour la voie par empreinte

M3 a accepté la voie par empreinte (le serveur vérifie le md5 de l'état d'entrée ; les nombres viennent du jumeau JS du
navigateur) à quatre conditions. Migration `20261201003700_netz_steuerung_5.sql` (003100 / 003400 inchangées), inverse
dans `supabase/rollback/`. Aucune clé neuve.
- **(a) Journalisés ENSEMBLE, tels que reçus, dans la ligne de version** : déjà gardés avant — dans la simulation : le
  résultat annoncé complet (`ergebnis`), l'empreinte vérifiée (`verlauf_stand`, `verlauf_tage`), le md5 du réglage ;
  dans la version : `simulation_id` et `ergebnis` (où l'écran met aussi l'empreinte), `werte`/`stufen` = l'état EFFECTIF
  après coup. Manquait : le réglage simulé tel qu'envoyé (seul son md5) et l'empreinte vérifiée dans la version elle-même.
  Ajouté (`add column if not exists`, rien effacé) : `netz_steuerung_simulationen.simuliert_werte/simuliert_stufen`
  (écrits par `netz_steuerung_simulation_melden`) ; `netz_steuerung_versionen.verlauf_stand/verlauf_tage/simuliert_werte/
  simuliert_stufen`, copiés de la simulation CONSOMMÉE par `netz_steuerung_anwenden` et par un `netz_steuerung_zurueck`
  simulé (une descente sans simulation : null). `netz_steuerung_versionen()` les rend, avec `zahlen_von: "zwilling_browser"` ;
  aucun uuid de personne de plus (« ich » / rôle comme avant). Mêmes signatures, mêmes droits ; 17 fonctions `netz_steuerung_%`.
- **(b)** **Les nombres de la simulation sont calculés par le jumeau dans le navigateur, pas par le serveur** : le serveur vérifie seulement l'empreinte de l'état d'entrée (`verlauf_stand`) ; il ne recalcule pas les nombres annoncés. L'écran le dit sous la clé client `zwilling:steuerung_1201` : « Berechnet vom Zwilling im Browser, nicht vom Server ».
- **(c) Banc obligatoire** : `src/lib/zwilling/__tests__/netz-zwilling-gleichlauf-1201-pglite.test.js` est OBLIGATOIRE
  (UTC et Europe/Berlin) pour tout lot qui touche `netz_motor_ticken` (migration) ou `src/lib/zwilling/reglerSimulation.js`
  (le jumeau) ; **un rouge bloque la pose**.
- **(d) Clés AUS** : `netz:steuerung_1201`, `netz:zwilling_verlauf_1201` et les clés client (`zwilling:steuerung_1201`)
  restent AUS ; le réglage **`testmodus=false` est interdit** jusqu'à une décision écrite de la propriétaire.
- **Inverse 003700** (jamais joué d'office) : refuse 55000 sous `netz:steuerung_1201` ; rend les corps de 003400
  (melden, anwenden, zurueck(int, text, uuid)) et de 003100 (`netz_steuerung_versionen()`) à l'octet ; colonnes et données
  restent. L'inverse de 003400 refuse désormais tant que 003700 est posée. Ordre : 003700 → 003400 → 003300 → 003200 → 003100.
- Bancs : `netz-steuerung-5-1201-pglite.test.js` (a), `netz-steuerung.test.jsx` / `netz-steuerung-aus.test.jsx` (b),
  voisins `netz-steuerung-4-1201-pglite.test.js`, `netz-steuerung-1201-pglite.test.js`.

## Nachbesserung 6 (Los „netz-steuerung-6“, 01.12, M9) — réserves de la relecture M3

Migrations `20261201003900_netz_steuerung_6.sql` (Steuerung / verlauf) et `20261201004000_netz_motor_lauf_6.sql` (moteur,
voir `netz-motor-1201.md`), inverses dans `supabase/rollback/`. **Clé neuve** : `netz:echtbetrieb_freigabe` (AUS ; fiche
`netz-echtbetrieb-freigabe-1201.md`). Les autres clés ne bougent pas et restent AUS.
- **(1) Les valeurs du réglage sans uuid en clair — les deux verrous.** À l'écriture, `netz_motor_einstellungen_setzen`
  refuse (22023 « keine Kennung (uuid) in den Einstellungen ») toute valeur dont le texte porte une forme d'uuid (8-4-4-4-12
  ou 32 hex) : `schutz_extra`, `schritt_ende` (clé et `quelle`), `leitung_funktion`, toute chaîne — un réglage se fait par
  Ablauf, étape, type de signal, jamais par personne ni par ligne. À la lecture, `netz_zwilling_verlauf_roh` rend
  `einstellungen.werte` par `netz_zwilling_pseudo_werte` (neuve) : chaque chaîne et chaque clé d'objet passe par
  `netz_zwilling_pseudo(…, sel)` — le MÊME sel que quelle / signal / anlass de la même réponse, donc un `schutz_extra`
  écrit avant ce lot reste égal au jeton du signal (le jumeau juge « extra » à l'identique). Sel null = valeurs inchangées :
  l'empreinte `stand` = md5(roh(tage, null)) **garde exactement sa définition** (003400 (2) inchangé, jumeau inchangé).
  Raison des deux : le refus protège ce qui sera écrit ; la pseudonymisation ce qui l'a été avant, et une écriture directe
  de la clé de service (qui reste admin). `netz_steuerung_versionen()` rend toujours les valeurs telles qu'écrites (lecture
  de la Leitung, hors verlauf) : depuis 003900 elles ne peuvent plus porter d'uuid.
- **(2) Condition 2(d) tenue au serveur.** `netz_motor_einstellungen_setzen` refuse `{ "testmodus": false }` (55000
  « Echtbetrieb nicht freigegeben … ») tant que `netz:echtbetrieb_freigabe` n'est pas « an » — donc aussi
  `netz_steuerung_anwenden` et `netz_steuerung_zurueck` (qui l'appellent). `testmodus: true` reste libre (descente).
- **(4) L'empreinte bouge à chaque passage du moteur.** `stand` est le md5 de TOUT l'état d'entrée (journal des gestes,
  étapes, propositions, réglages, niveaux, dossiers, jour). Sous testmodus, chaque passage de `netz_motor_ticken` (toutes
  les 15 minutes) qui écrit un geste simulé, ferme une étape à blanc ou en observe une nouvelle change ce journal, donc
  l'empreinte ; le changement de jour aussi. Une simulation annoncée avant un passage et appliquée après est refusée :
  **PT409 « Stand des Netzes … geändert »** (à l'annonce comme à l'application). C'est voulu (la simulation porte sur
  l'état exact) ; conduite : simuler et appliquer dans la même fenêtre de 15 minutes, et sur PT409 recharger, re-simuler.
- **Inverse 003900** (jamais joué d'office) : refuse 55000 tant qu'une clé `netz:*` est « an » ; rend `netz_zwilling_verlauf_roh`
  (003300) et `netz_motor_einstellungen_setzen` (003400) à l'octet, `netz_zwilling_pseudo_werte` tombe. Les inverses de
  003400 et 003300 refusent désormais tant que 003900 est posée. **Ordre complet du retour** : 004000 → 003900 → 003700 →
  003600 → 003500 → 003400 → 003300 → 003200 → 003100 → 003000 (avant 003500 / 003600 : moteur et testmodus éteints, voir
  `netz-motor-1201.md`, « Nachbesserung 6 »).
- Bancs : `src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js` (rouge sans 003900 / 004000 et sans le jumeau de
  ce lot, vert avec) ; voisins `netz-steuerung-4/5-1201-pglite`, `netz-steuerung-1201-pglite`, `netz-zwilling-gleichlauf-1201-pglite`.


<!-- ===== SOURCE : docs/schalter/netz-stufen-1201.md ===== -->

## Source : `docs/schalter/netz-stufen-1201.md`

# Schalter `netz:stufen_1201` — Stufen 2 und 3 des Netz-Motors

01.12.2026, M9. Migration `20261201001000_netz_motor_grund.sql` (`netz_motor_stufe`). Standard AUS.

## Warum
Q-A (30.11): Stufen 2 (automatisch mit Einspruch) und 3 (automatisch) sind geöffnet — aber erst nach vier Wochen Simulation,
schriftlicher Entscheidung der Eigentümerin und GO des Koordinators M3.

## Was der Schalter tut
- **AUS**: jede Aktion des Motors wird auf Stufe 1 begrenzt (`vorgeschlagen`; die Leitung bestätigt mit
  `netz_motor_entscheiden(id,'ja')` oder lehnt ab). Die vorgeschlagene Verteilung (Einstellung `stufen_standard`:
  schliessen 3, erinnern 3, starten 2, weitergeben 2) bleibt **wirkungslos** — der Testmodus zeigt sie trotzdem (simuliert).
- **AN**: die eingestellte Stufe gilt: Ablauf / Schritt / Signal (`netz_motor_stufen`; eine 0 irgendwo = AUS; sonst das
  Genaueste), begrenzt durch `stufe_max`. Stufe 2 = `wartet` bis `faellig_ab` (Standard 24 h, `einspruch_stunden`); die Leitung
  kann bis dahin `nein` sagen (→ `eingespruch`, nichts geschieht). Stufe 3 = beim Lauf ausgeführt.
- **Schutz §7 am Server, immer**: Lohn/Urlaub/Abwesenheit/Zeitbefund/Stundenzettel, Entscheidung über eine Person,
  Unterschrift, Kunde, ausgehendes Geld, Unumkehrbares (+ `schutz_extra`, nur erweiterbar) → höchstens Stufe 1.
  `netz_motor_stufe_setzen` verweigert mehr (22023); eine direkt geschriebene Zeile wird vom Trigger auf 1 gesetzt
  (`gewollt` und `schutz` bleiben als Spur).

## Einschalten
```sql
update public.app_config set value = value || '{"netz:stufen_1201": "an"}'::jsonb where key = 'read_from';
```
## Rücksprung
`value - 'netz:stufen_1201'`: sofort alles Stufe 1 — auch wartende Aktionen: der Motor beurteilt die Stufe beim Ausführen
neu und stellt sie auf `vorgeschlagen` zurück. Inverse: siehe `netz-motor-1201.md`.
## Bank
`src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js` ③ ⑥ ⑧.

## Nachbesserung (Los „netz-motor-2“, 20261201001300, 01.12.2026)
- **R5**: `stufen_standard` ist jetzt **1 überall** (`netz_motor_standard`); der globale Standard kann 1 nicht mehr
  übersteigen (`netz_motor_stufe` deckelt; `netz_motor_einstellungen_setzen` verweigert 2/3 mit 22023). Stufe 2/3 öffnet man
  **Element für Element** (`netz_motor_stufe_setzen('ablauf'|'schritt'|'signal', element, aktion, stufe, grund)`).
  Die Q-A-Verteilung (schliessen 3, erinnern 3, starten 2, weitergeben 2) bleibt nur ein **dokumentierter Vorschlag**, wirkungslos.
- **R4 Schutz**: zusätzlich krank / AU / Krankmeldung, Überstunden / Mehrarbeit, Vorschuss, Spesen (→ Lohn = `paie`),
  Lieferschein (→ `kunde`), Wochenplan / Plansperre / KW (→ `plan`, höchstens 1). **Lohn (`paie`) = Stufe 0**: nichts, nicht einmal
  vorgeschlagen, der Schritt wird nicht verfolgt (wie `SCHUTZ.paie` in `verdrahtungKern.js`); `netz_motor_stufe_setzen` > 0 → 22023,
  eine direkt geschriebene Zeile → 0 (Spur `gewollt`, `schutz`).
- **R3c**: geht dieser Schlüssel AN, beginnt jede laufende Eskalation wieder bei Stufe 1 (`netz_motor_uhr.stufen_seit`).
Bank: `src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js` (R4, R5, R3c).

## Nachbesserung 3 (Los „netz-motor-3“, 20261201001500/001600, 01.12.2026)
Vorbehalt C (blockierte diesen Schlüssel): Einstellung `max_glocken_pro_empfaenger_tag` (Standard 3) — höchstens so viele
Motor-Glocken je Person und Berliner Tag; Stufe 4 zählt als eine Einheit „GF“ im Plafond pro Lauf; der Rückstand wird beim
Einschalten in Tranchen von N Schritten pro Werktag gestartet (nicht mehr alle zum `stufen_seit`). Einspruch/Ablehnung einer
Erinnerung gilt über das Einschalten hinweg (B). Bleibt: AN erst nach 4 Wochen Simulation, schriftlicher Entscheidung der
Eigentümerin und GO von M3. Details: `netz-motor-1201.md`, Abschnitt „Nachbesserung 3“.


<!-- ===== SOURCE : docs/schalter/netz-testmodus-1201.md ===== -->

## Source : `docs/schalter/netz-testmodus-1201.md`

# Schalter `netz:testmodus_1201` — Netz-Motor erzwungen im Testmodus

01.12.2026, M9. Migration `20261201001000_netz_motor_grund.sql` (`netz_motor_testmodus`). Standard AUS.

## Was der Schalter tut
- **AN**: der Motor rechnet alles und schreibt jede Aktion als `simuliert` ins Journal (`netz_motor_aktionen`, Schlüssel
  `sim:…`) — **nichts** wird ausgeführt: keine Glocke, kein Start, kein Schließen, keine Weitergabe; wartende Aktionen bleiben
  liegen; `netz_motor_entscheiden(id,'ja')` → 55000. Der Lauf verfolgt beobachtete Dossiers weiter (nur Buchführung).
- **AUS (fehlt)**: die Einstellung `testmodus` entscheidet — sie ist **standardmäßig wahr**. Echter Betrieb braucht also
  ausdrücklich `testmodus: false` (Leitung, versioniert) UND diesen Schlüssel nicht an.
- Simulation zeigt die vorgeschlagenen Stufen (ohne `netz:stufen_1201`), Schutz §7 bleibt auf 1.
- Zurück aus dem Testmodus: `echt_seit` = jetzt; nichts aus der Simulationszeit wird nachgeholt.

## Einschalten / Rücksprung
```sql
update public.app_config set value = value || '{"netz:testmodus_1201": "an"}'::jsonb where key = 'read_from';
```
Rücksprung: `value - 'netz:testmodus_1201'`. Inverse: siehe `netz-motor-1201.md`.
## Bank
`src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js` ④ ⑨.

## Nachbesserung (Los „netz-motor-2“, 20261201001400, 01.12.2026)
- **R2**: im Testmodus wird ein verfolgter Schritt *blind* geschlossen — die Aktion `sim:schliessen:vorgang:<id>` (simuliert) ist der
  simulierte Zustand, der echte Schritt bleibt `offen`. Danach: simulierte Weitergabe (`sim:weitergeben:<id>`, Empfänger = Träger
  des Tages der nächsten Funktion, keine Glocke), der nächste Schritt eines Dossiers wird beobachtet, seine Eskalation simuliert
  (Empfänger berechnet). Keine Glocke, kein echtes Schließen, keine echte Aktion.
- Zurück in den echten Betrieb (**R3a**): Eskalation ab null ab `echt_seit`; wartende Glocken-Aktionen von davor → `hinfaellig`.
Bank: `src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js` (R2, R3a).

## Nachbesserung 3 (Los „netz-motor-3“, 20261201001600, 01.12.2026)
- Vorbehalte A und B (blockierten `testmodus: false`): „nein“ auf ein Schließen lässt den Schritt offen (neu vorgeschlagen nur bei
  neuer Tatsache; beenden nur mit `nicht_mehr_verfolgen`); eine Unterbrechung > 2 h setzt nichts mehr zurück — nur der echte
  Start (testmodus → false) beginnt die Leiter neu (R3a), ohne Einsprüche oder Weitergaben zu verlieren.
- Simulation (H): Stufe-1-Erinnerungen „würde vorgeschlagen“ blockieren den Aufstieg wie echt; Zähler `vorgeschlagen` und
  `wuerde_laeuten` getrennt von `glocken` (0). Simulierte Weitergabe zählt nicht in `neu` (F). Plafond pro Empfänger und Tag
  auch simuliert (C). Details: `netz-motor-1201.md`, „Nachbesserung 3“.

## Gewollter Schnitt: echt → Test → echt (Nachbesserung 4, 01.12, M9)

Der Wechsel echt → Testmodus → echt eröffnet eine **neue Epoche** (`20261201001600` ⓐ, Zeilen 250–257: im Test wird
`echt_seit` geleert, beim Zurück in den echten Betrieb neu gesetzt; R3a): die Eskalationsleiter beginnt von vorn ab dem neuen
`echt_seit`, wartende Erinnerungen und Starts von davor werden `hinfaellig` (Weitergaben bleiben), nichts aus der Testzeit
wird nachgeholt. Das ist **gewollt**: wer in den Testmodus geht, nimmt den Motor aus dem echten Betrieb; beim Zurückkommen
läutet nicht die ganze Leiter von gestern auf einmal. Einsprüche und Ablehnungen bleiben für die ganze Episode des Schritts
gültig (netz-motor-3 B). Eine bloße Unterbrechung (Schlüssel aus/an, Ausfall > 2 h) ist dagegen **kein** Schnitt.

## Nachbesserung 6 (Los „netz-steuerung-6“, 01.12, M9)
Le réglage `testmodus: false` exige désormais la clé `netz:echtbetrieb_freigabe` = « an » (décision écrite de la
propriétaire ; sinon 55000, `20261201003900`). Fiche `netz-echtbetrieb-freigabe-1201.md`. Retour arrière du moteur :
moteur ET testmodus éteints avant les inverses 003500 / 003600 / 004000 (`netz-motor-1201.md`, « Nachbesserung 6 » (5)).


<!-- ===== SOURCE : docs/schalter/netz-zwilling-verlauf-1201.md ===== -->

## Source : `docs/schalter/netz-zwilling-verlauf-1201.md`

# Schalter `netz:zwilling_verlauf_1201` — der Zwilling testet eine Einstellung (Schritt 8, Konzept §8 / §10.2)

01.12.2026, M9 (Los F). Migration `20261201003000_netz_zwilling_verlauf.sql` (nach `20261201001200`), Inverse in
`supabase/rollback/`. Standard AUS. Keine Funktion des Motors (Los B) wird umdefiniert.

## Warum
Konzept §8: jede Einstellung des Netzes wird **vor** dem Übernehmen simuliert — der Zwilling spielt die letzten vier
Wochen mit der alten und mit der neuen Einstellung nach und zeigt den Unterschied. Dafür braucht er den Verlauf vom Server.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: `netz_zwilling_verlauf()` antwortet 55000, ohne etwas anderes zu lesen. Niemand sonst ruft
  sie auf: alles wie gestern.
- **AN**: die Leitung (gleiche Garde wie `netz_motor_lesen`: Konto `leitung` UND `netz:motor_1201`, sonst 42501) liest
  `netz_zwilling_verlauf(p_tage default 28)` (1–56, sonst 22023): Einstellungen und Stufen, Abläufe (Schritte: Nr,
  Funktion, Frist — ohne Titel), Schutz-Kategorie je Ablauf/Schritt/Signal (vom Server), Feiertage RP, je Funktion die
  Tage ohne Träger und ohne Vertretung, Anzahl der GF-Empfänger, Vorschläge, verfolgte Schritte, Aktionen (Ids, Daten,
  Zahlen, Zustände; Träger und Entscheider nur ja/nein), Dossiers (Modell, Schlüssel, Schritte). **Keine Namen, keine
  Anlass-Texte, keine Lohntabelle.** Seit `20261201003300` (Nachbesserung 4): `quelle`, `signal`, `anlass` (auch die
  Schlüssel `signal:…` von `schutz`, Signal-Elemente der Stufen, `anlass` der Dossiers) **pseudonymisiert** — jede uuid wird
  ein Token `pt_<12 hex>`, gleich innerhalb EINER Antwort, neu bei jedem Lesen; Zeilen der Kategorie **paie** nur als
  **Anzahl** (`paie: { vorschlaege, vorgaenge, aktionen }`), nie mit Id. Zeilen-Ids (Schritt, Vorschlag, Aktion) bleiben.
  Nur Lesen (seit 003300 `volatile`: das Salz wird je Aufruf gezogen; nichts wird geschrieben).
  *(hier, 003000: „keine Personen-Ids“ stand im Text, aber quelle/signal/anlass trugen uuids unverändert.)*
- Der Zwilling: `src/lib/zwilling/reglerSimulation.js` → `simuliereEinstellung(verlauf, aktuell, neu, { stichtag })`.

## Einschalten (M3)
```sql
update public.app_config set value = value || '{"netz:zwilling_verlauf_1201": "an"}'::jsonb where key = 'read_from';
```
Voraussetzung: `netz:motor_1201` an (sonst 42501).

## Rücksprung
`value - 'netz:zwilling_verlauf_1201'` (nie DELETE): sofort AUS. Inverse (nie automatisch): verweigert (55000), solange
der Schlüssel an ist oder die Steuerung (20261201003100) noch steht; dann fällt nur die Lesefunktion (keine Daten).

## Bänke
`src/lib/zwilling/__tests__/netz-zwilling-verlauf-1201-pglite.test.js`, `netz-regler-simulation.test.js`,
`netz-zwilling-gleichlauf-1201-pglite.test.js` (derselbe Fall durch den echten Motor netz-motor-3 und durch den Zwilling:
gleiche Gesten, gleiche Glocken) — UTC und Berlin.

## Gleichlauf mit motor-3

Stand 01.12 (M9, Los „netz-gleichlauf“). Der Zwilling folgt jetzt dem **echten** Motor motor-3 (`20261201001500`,
`20261201001600`: `netz_motor_ticken`, `netz_motor_ausfuehren`, `netz_motor_entscheiden`, `netz_motor_schutz`,
`netz_motor_standard`); bei Abweichung zählt der Motor. Keine Migration geändert. Der Banc
`netz-zwilling-gleichlauf-1201-pglite.test.js` spielt jeden Fall zweimal — echter Motor in PGlite (ein Lauf je Takt,
Uhrzeit der Schreibvorgänge auf den Lauf gesetzt) und Zwilling auf `netz_zwilling_verlauf` — und vergleicht Geste für
Geste und Glocke für Glocke (Empfänger als Rolle des Tages, Tag in Berlin, Stufe):

| Fall | Ergebnis | Korrektur im Zwilling (`reglerSimulation.js`) |
|---|---|---|
| A « nein » auf ein Schließen, neue Tatsache, `nicht_mehr_verfolgen` | Abweichung, korrigiert | Schließen erneut nur nach einer späteren Beobachtung im Verlauf (Schlüssel `:<n>`); die Zeile `halt:…` schließt den Schritt und lässt seine offenen echten Gesten fallen (`historie`, Entscheidungsschleife, ⓒ) |
| B Ausfall 3 h | Einklang (Uhr, Einspruch, Weitergabe); Glockenzahl wich nur wegen A ab | Weitergabe auch für Schritte `herkunft = motor` vor dem Start (`aBlanc`, `ausfuehren`) |
| C je Empfänger und Tag, Glättung, Stufe 4 = eine Einheit (GF 2 und 5) | Abweichung, korrigiert | Glättung `Start + floor(Rang / N)` Werktage; Stufe 4 = 1 Einheit (statt „GF läutet allein“); Zählung je Empfänger auch bei „ja“ eines Menschen; Grenze 1…50; im Testmodus die Grenze je Empfänger auf „würde läuten“ |
| D HU/AU / AU-Bescheinigung / Arbeitsunfähig… | Einklang (schon grün: der Zwilling nimmt die Schutz-Kategorie vom Server) | — |
| F `n_neu` in der simulierten Weitergabe | Abweichung, korrigiert | ein Schließen zählt 1 (nicht 2) |
| H Stufe 1 « würde vorgeschlagen » blockiert; Zähler | Abweichung, korrigiert | simulierte Erinnerung Stufe 1 blockiert, nur Stufe ≥ 2 gilt als getan; Testmodus liest den Stufen-Schalter nicht; neuer Zähler `wuerde_laeuten` |

Zähler im Bericht: `vorgeschlagen` / `wuerde_vorgeschlagen` (Gesten der Stufe 1), `wuerde_laeuten` (Testmodus: Empfänger,
die läuten würden — wie `letzte_zaehler.wuerde_laeuten`), `gelaeutet` (echte Glocken — wie `glocken`). Die Steuerung
(Client-Schlüssel `zwilling:steuerung_1201`) zeigt die neue Zeile « Würde läuten (Testmodus, Empfänger) » und schickt
`wuerde_laeuten` im Kurzergebnis mit.

Grenzen: der Verlauf enthält keine Personen — die Grenze je Empfänger rechnet je Rolle des Tages (Träger, Vertretung,
Leitung, GF); ein wieder geöffneter Schritt (`wieder_offen`) und eine Stufe ohne Glocken-Tür (G) werden nicht nachgespielt.
Bei vier gleichen Erinnerungen an dieselbe Person am selben Tag wählt der Motor die wartende nach der Gesten-Id (Zufall):
der Banc vergleicht dort die Glocke (Empfänger, Tag, Stufe), nicht den Ablauf.

Gefundener Motor-Befund — **korrigiert in Nachbesserung 4** (`20261201003600`): `netz_motor_ticken` ⓖ zählt die
Weitergabe der Stufe 1, die `netz_motor_ausfuehren` beim Schließen anlegt, jetzt in `vorgeschlagen`; `gekappt` zählt eine
zurückgehaltene Geste einmal je Lauf (vorher zweimal, je Runde); bei Gleichstand folgt ⓖ der Reihenfolge von ⓕ (Frist, Id
des Schritts) statt der zufälligen Gesten-Id — der Banc vergleicht jetzt wieder die ganze Zeile, Ablauf eingeschlossen.

## Nachbesserung 4 (Los „netz-steuerung-4“, 01.12, M9)

Migration `20261201003300_netz_zwilling_verlauf_2.sql` (003000 bleibt unverändert), Inverse in `supabase/rollback/`.
Kein neuer Schlüssel.
- **(1) Keine Personen-uuid**: siehe oben (Token je Lesen; Lohn nur gezählt). Der Zwilling arbeitet nur mit Gleichheit von
  Zeichenketten und rechnet unverändert; der Bericht zeigt `lohn_nur_gezaehlt`. Die Steuerung bietet pseudonymisierte
  Signale nicht zur Einstellung an.
- **(2) `stand`**: md5 des Verlaufs OHNE Pseudonyme — der Fingerabdruck des Eingangszustands (Verlauf, Einstellungen,
  Stufen, Dossiers). Die Steuerung rechnet ihn beim Melden der Simulation und beim Übernehmen am Server NEU
  (`netz-steuerung-1201.md`, Nachbesserung 4). Ein Lauf des Motors, der etwas schreibt, ändert den Stand: dann neu laden und
  neu simulieren.
- Interne Funktionen (ohne Garde, nur service_role): `netz_zwilling_verlauf_roh(int, text)`, `netz_zwilling_pseudo(text, text)`.
- Inverse (nie automatisch): verweigert 55000, solange der Schlüssel an ist oder 003400 den Stand liest; gibt den Körper von
  003000 Byte für Byte zurück. Das Inverse von 003000 verweigert seinerseits, solange 003300 steht.
- Zwilling (`reglerSimulation.js`): `vorgeschlagen` = Stufe-1-Gesten, die ein Lauf anlegt (eine Weitergabe nach einem „ja“
  eines Menschen zählt nicht, wie beim Motor); `gekappt` einmal je Lauf; ⓖ bei Gleichstand nach Frist/Id des Schritts;
  neu `glocken.gf` (Tage, an denen die GF während eines Rückstands läutet, Glocken pro Tag höchstens, Tage an der
  Obergrenze je Empfänger) — im Bildschirm « GF: Glocken pro Tag während des Rückstands ».
- Bänke: `netz-steuerung-4-1201-pglite.test.js` (1), `netz-zwilling-verlauf-1201-pglite.test.js`,
  `netz-zwilling-gleichlauf-1201-pglite.test.js` (8a/8b/8c exakt auf beiden Seiten), `netz-regler-simulation.test.js` (9).

## Nachbesserung 5 (Los „netz-steuerung-5“, 01.12, M9) — conditions de M3

- **(b)** **Les nombres de la simulation sont calculés par le jumeau dans le navigateur, pas par le serveur** : le serveur vérifie seulement l'empreinte de l'état d'entrée (`verlauf_stand`) ; il ne recalcule pas les nombres annoncés. L'écran le dit sous la clé client `zwilling:steuerung_1201` : « Berechnet vom Zwilling im Browser, nicht vom Server ». Depuis 20261201003700, l'empreinte, les nombres annoncés et le réglage simulé sont journalisés ensemble
  dans la version de la Steuerung (`netz-steuerung-1201.md`, Nachbesserung 5).
- **(c) Banc obligatoire** : `src/lib/zwilling/__tests__/netz-zwilling-gleichlauf-1201-pglite.test.js` est OBLIGATOIRE
  (UTC et Europe/Berlin) pour tout lot qui touche `netz_motor_ticken` (migration) ou `src/lib/zwilling/reglerSimulation.js`
  (le jumeau) ; **un rouge bloque la pose**.
- **(d) Clés AUS** : `netz:steuerung_1201`, `netz:zwilling_verlauf_1201` et les clés client (`zwilling:steuerung_1201`)
  restent AUS ; le réglage **`testmodus=false` est interdit** jusqu'à une décision écrite de la propriétaire.

## Nachbesserung 6 (Los „netz-steuerung-6“, 01.12, M9)

`20261201003900` : `einstellungen.werte` du verlauf est pseudonymisé comme quelle / signal / anlass (même sel, chaînes et
clés d'objet ; `netz_zwilling_pseudo_werte`), et `netz_motor_einstellungen_setzen` refuse tout uuid dans les valeurs. `stand`
inchangé (md5 du verlauf sans pseudonymes). `20261201004000` : l'ordre à égalité de ⓒ ⓓ ⓕ ⓖ ne dépend plus des uuid ; le
jumeau suit (détails : `netz-motor-1201.md` et `netz-steuerung-1201.md`, « Nachbesserung 6 »). Clé inchangée, RESTE AUS.


<!-- ===== SOURCE : docs/schalter/netz-cockpit-1202.md ===== -->

## Source : `docs/schalter/netz-cockpit-1202.md`

# Schalter `netz:cockpit_1202` (Client) — das Cockpit der Abläufe

02.12.2026, M9, Los „netz-cockpit-1202“ (Wunsch der Eigentümerin, über M3: „L'écran de contrôle des Abläufe est trop
technique … même pour un bébé de 2 ans“ + Nachtrag „le plus explicatif possible“). **Standard AUS** (fehlt in `read_from`).
**r2 (02.12, Entscheidung M3):** eine Migration `20261202000800_netz_echt_fortsetzen.sql` (+ Inverse) mit EINER neuen RPC
`netz_echt_fortsetzen()` hinter dem neuen Schlüssel `netz:echt_fortsetzen_1202` (Server + Client, Standard AUS) — siehe
„Fortsetzen in einem Klick“; dazu die Nachbesserungen B1, B2, M1, L1–L6 und P2/P3 (unten).

## Was der Schlüssel tut
- **Client `netz:cockpit_1202`** (`netzCockpitAn()` in `src/modules/tagesbericht/schalter.js`, über `schalterAn`: nur „an“
  schaltet ein). Nur der Client liest ihn → **keine Zeile in `ETAT-CIBLE.json`** (Banc t12), Eintrag in `ETAT-CIBLE.md`.
- **AUS** (fehlt, „aus“, Karte unlesbar): der Reiter „Abläufe“ von gestern, **Byte für Byte** (Banc gegen den Abdruck von
  `35c22e004f`, `src/modules/tagesbericht/__tests__/fixtures/netz-cockpit-1202-aus.json`, inklusive `useId`), kein neuer Aufruf.
- **AN** (nur Leitung — der Team-Bildschirm wird nur für sie montiert, `leitung === true`): oben das **Cockpit**; der ganze
  Bildschirm von gestern bleibt unverändert und liegt **zugeklappt** unter „Expertenansicht“ (zugeklappt = nicht montiert,
  also auch keine Lesung der Expertenblöcke).

## Was das Cockpit zeigt (einfaches Deutsch, kurze Sätze, große Zahlen, ein Symbol je Karte)
1. **„Was ist das hier?“** — 3–4 Zeilen, zuklappbar; beim ersten Mal offen, danach zu. Gemerkt im Browser
   (`localStorage` `josan:netz-cockpit-1202:was`, jedes Lesen/Schreiben in try/catch; ohne Speicher geht es trotzdem).
   Darunter der Link **„Wie funktioniert das?“**: ein Blatt in der Hausbox-Optik (`modal-bg`, `frage-box`) mit 5 Punkten (Was,
   Wer, Wann, Was automatisch geht, Was bei dir bleibt), je mit Symbol; **ein** Knopf „Verstanden“ (Esc und der Schleier
   schließen auch), unten ein Verlauf, wenn es auf dem Handy scrollt (r2; r1: `Bestaetigen` mit ×, „Schließen“, „Verstanden“).
   Der Text folgt dem Zustand (r2, L1): automatisch / fragt vorher / Testbetrieb. „Lohn entscheidest immer du.“ steht nur
   noch EINMAL (unten, klein).
2. **Statuszeile**, ein Satz, eine Farbe (Theme-Token):
   - grün „Das Netz arbeitet automatisch“ — `netz_echt_status`: `echt` UND `automatisch`;
   - orange „Das Netz arbeitet – es fragt dich vorher“ — echt, aber nicht automatisch (z. B. Standard auf 1);
   - orange „Testbetrieb – es passiert nichts von allein“ — nicht echt und die Entscheidung vom 02.12 nie angewendet;
   - grau „Pausiert“ — nicht echt, aber die Entscheidung (Version `anwenden` mit `wer`) wurde schon angewendet;
   - grau „Der Stand des Netzes ist gerade nicht lesbar“ — keine Lesung.
   Ohne `netz:echt_anwenden_1202` dient `netz_leitung_lesen().testmodus` als Ersatz.
   Darunter drei große Zahlen (`--t-display`, Raster mit Mindestspalte 72 px: auch bei 320 px drei Spalten); die graue
   Zeile „Heute erledigt: N · Wartet auf dich: N · Probleme: N“ bleibt nur für Screenreader (visuell versteckt, r2).
3. **„Wartet auf dich“** — je offene Entscheidung eine Karte: ein Satz („„Urlaubsantrag“ starten“, „An „…“ erinnern“), der
   Anlass in Worten, die Stufe in Worten („Fragt dich vorher“ / „Nur Lohn: immer du“), je ein Satz für Ja und Nein
   („Dann bekommt Disposition eine Erinnerung.“ / „Dann passiert nichts.“), zwei große Knöpfe ✅ „Ja, machen“, ✋ „Nein“
   (Basis 110 px: nebeneinander ab 320 px). **r2 B1:** bei „melden“/„beenden“ setzt „Ja“ NUR den Vorschlag auf
   `angenommen`, der Vorgang wird nicht berührt → Satz „Dann wird deine Entscheidung vermerkt; den Schritt erledigt der laufende
   Ablauf.“, Meldung „Vermerkt. Den Schritt erledigt der laufende Ablauf.“ **r2 L2:** die Meldung folgt der Antwort des
   Servers (`ausgefuehrt` → „Erledigt. Danke!“, `kein_empfaenger` → „Nicht ausgeführt: Gerade ist niemand da …“ (als Fehler),
   `hinfaellig` → „Nicht mehr nötig …“, `wartet` → „Vorgemerkt …“, gestartet → „Gestartet. Der Ablauf läuft.“).
   **r2 B2:** ein Geste nach dem anderen — synchrone Sperre (zwei Klicks vor dem nächsten Rendern = EIN Aufruf), „läuft“ erst
   NACH den Neu-Lesungen aufgehoben, die Karte verschwindet sofort nach der Zusage des Servers; dieselbe Reihenfolge in
   „Vorschläge des Netzes“ (`geste`).
4. **„Läuft gerade“** — je laufender Ablauf: Name, Balken n/m (r2: Füllung `--akzent-tx` auf Spur `--linie-stark`, ≥ 3:1 in
   beiden Themes; r1: `--akzent` auf `--linie-weich`, 1,97:1 hell), „Heute bei: ‹Funktion›“, „Details“ (öffnet die
   Expertenansicht und scrollt zum Ablauf). Karten einer Reihe: Knöpfe und Balken unten (`margin-top: auto`).
5. **„Probleme“** — nur was blockiert, je mit EINEM Knopf: Schritt wartet auf Weitergabe → „An ‹Funktion› weitergeben“;
   Schritt überfällig → „Details ansehen“; Schließen abgelehnt → „Nicht mehr verfolgen“ (mit Bestätigung); Lesefehler →
   „Erneut laden“.
6. **Steuerknöpfe** (mit Unterzeile) und **„So entscheidet das Netz“** (Automatisch / Fragt dich vorher / Nur Lohn: immer du,
   je mit Beispiel), einmal klein: „Lohn entscheidest immer du.“
7. Leerer Zustand: „Alles erledigt 🎉“ groß und zentriert; leere Abschnitte („Läuft gerade“, „Probleme“) auf EINER Zeile.
Kein Name einer Person, keine technische Kennung (uuid, `pt_…`, `starten:…`, `:S31`, darf_3, „Stufe“) im DOM des Cockpits
(`ohneTechnik`, Banc).

## Knopf → bestehende RPC (gleiche Rechte: Leitung; der Server bleibt die Garde)
| Knopf | Aufruf (bestehend) | wie heute in |
|---|---|---|
| ✅ Ja (Vorschlag „starten“) | `gesten.starten(...)` (der bestehende Start) dann `tagesbericht_netz_vorschlag_entscheiden(p_id, 'angenommen')` | „Vorschläge des Netzes“ → Annehmen |
| ✅ Ja (Vorschlag melden/beenden) | `tagesbericht_netz_vorschlag_entscheiden(p_id, 'angenommen')` | idem |
| ✋ Nein (Vorschlag) | `tagesbericht_netz_vorschlag_entscheiden(p_id, 'verworfen')` | Verwerfen |
| ✅ Ja (Motor) | `netz_leitung_entscheiden(p_ref, 'ja')` (im Testmodus gesperrt, wie heute) | „Entscheidungen des Motors“ → Ausführen |
| ✋ Nein (Motor) | `netz_leitung_entscheiden(p_ref, 'nein')` | Ablehnen |
| Problem „Nicht mehr verfolgen“ | `netz_leitung_entscheiden(p_ref, 'nicht_mehr_verfolgen')` nach Bestätigung | idem |
| Problem „An … weitergeben“ | `gesten.leitungWeitergeben({ ketteId, nr, ich })` | „Laufende Abläufe“ → An … weitergeben |
| ⏸ Automatik pausieren | Bestätigung → `netz_steuerung_zurueck(p_version = jüngste Version mit testmodus=true ≠ aktuelle, p_grund = 'Im Cockpit pausiert')` | „Steuerung des Netzes“ → Zurücksetzen (Fiche netz-echt-anwenden-1202, „Rückweg“) |
| ▶ Automatik fortsetzen, `netz:echt_fortsetzen_1202` **AN** | Bestätigung → `netz_echt_fortsetzen()` (ohne Argument) | — (neu, r2) |
| ▶ Automatik fortsetzen, Schlüssel **AUS** | **kein RPC**: Bestätigung erklärt den Probelauf → öffnet die Expertenansicht mit offener „Steuerung des Netzes“ | — |
| 🔍 Alles prüfen (nur mit der Steuerung, r2 L4) | öffnet die Expertenansicht, „Steuerung des Netzes“ und „Einstufung“ offen — ohne Neu-Montage (Zähler, r2 L5: ein Entwurf bleibt) | Einstufung |
| 🛠 Expertenansicht | klappt den Bildschirm von gestern auf/zu | — |

Unterzeilen (r2, M1): ⏸ „Das Netz macht nichts mehr von allein. Alle Stufen gehen zurück auf ‚fragt vorher‘.“; ▶ AN „Stellt
die Automatik so wieder her, wie die Chefin sie eingestellt hat; Lohn bleibt bei dir.“, ▶ AUS „Öffnet die Einstellungen.“
Ein grauer ⏸ nennt seinen Grund (L3). Nur EIN „Expertenansicht schließen“ (der Knopf des Cockpits). `fehlerAus`
(repository.js) unterscheidet jetzt zwei 55000 am Text des Servers: „Dafür braucht es zuerst einen Probelauf (Simulation).“
(`nur mit Simulation`, `Ohne aktuelle Simulation`; Flag `probelauf`, bei „hebt“ zusätzlich `hebt` — `steuerungFehler` erkennt
damit wieder „Zurücksetzen simulieren“) und „Die Steuerung ist ausgeschaltet.“ (`Die Steuerung des Netzes ist ausgeschaltet…`,
Flag `steuerungAus`); jeder andere Fehlertext bleibt gleich. `ohneTechnik` (L6) entfernt nur verankerte Muster (ganze uuid,
`pt_` + 12 hex, `starten:…`, `:S31`, darf_3) — keine Unterstriche, kein „S12“.

## Fortsetzen in einem Klick (r2, `netz:echt_fortsetzen_1202`, Migration 20261202000800)
- **RPC** `public.netz_echt_fortsetzen()` — SECURITY DEFINER, `search_path ''`, **kein Parameter**; nur `authenticated`
  (public, anon, service_role: nichts). Schlüssel AUS → **55000** „Fortsetzen im Cockpit ist nicht freigeschaltet“ vor jeder
  anderen Lesung (gewählt: 55000 wie alle AUS-Schlüssel des Netzes; 42501 bleibt „nicht die Leitung“).
- **Garden:** `netz_steuerung_leitung()` (wiederverwendet: 42501 ohne Leitung/Motor, 55000 Steuerung aus); dann die Garden von
  `netz_echt_anwenden` (000500 + 000510 R4), gleiche Codes, gleiche Texte: `netz:echt_anwenden_1202`, Motor, `netz:stufen_1201`,
  kein erzwungener `netz:testmodus_1201`, `netz:schutz_erweitert_1202`, `netz:echtbetrieb_freigabe`.
- **r3: nur in der Pause.** Hat die geltende Version `testmodus = false` (echt — ob die Entscheidung gilt oder die Leitung sie
  gesenkt hat), antwortet die RPC `{ schon_aktiv: true }` und schreibt **nichts** (keine gesenkte Stufe überschrieben, kein
  `echt_seit` zurückgesetzt). Ein Doppelklick sieht beim zweiten Mal den Echtbetrieb.
- **Was sie wiederherstellt:** die Momentaufnahme der **URSPRÜNGLICHEN Entscheidungs-Version D** (r3: Tabelle
  `netz_echt_ursprung`, neu in 000800, je Entscheidung eine Zeile „entscheidung“ / „alles“, einmal festgehalten — beim
  Legen, wenn die Entscheidung schon angewendet ist, sonst beim ersten Fortsetzen, bevor ein Zeiger wandert — und nie
  geändert; r2 nahm den wandernden Zeiger, die Entscheidung driftete). D = der Ursprung von `netz_echt_entscheidung`; ist
  20261202000520 gelegt (zur Laufzeit geprüft: `to_regclass('public.netz_echt_alles')`, `to_regprocedure('public.netz_echt_alles_an()')`,
  dynamisches SQL), angewendet und `netz:echt_alles_1202` an, die jüngere der beiden. Keine → 55000 „Keine Entscheidung der
  Eigentümerin vorhanden“. Werte von D (nur bekannte Schlüssel), `schutz_extra` als Vereinigung (ein später hinzugefügter
  Schutz fällt nie weg); jede Stufenzeile von D gedeckelt durch den HEUTIGEN Schutz des Elements (Lohn 0, §7 1 — wie
  `netz_steuerung_zurueck`) — Deckel der wiederhergestellten Entscheidung: unter „alles“ (000520) Lohn ≤ 1 und §7 ≤ 3 (wie
  `netz_motor_stufe_setzen` unter der Entscheidung; der Zeiger wird DAFÜR zuerst gesetzt), sonst Lohn 0, §7 1. Eine Zeile, die
  in D FEHLT, bekommt die Stufe der letzten echten Version vor der Pause (`testmodus = false`), höchstens 1 (Lohn 0), nie über
  der heutigen (`nicht_exakt`): eine Senkung der Leitung hält von Zyklus zu Zyklus (Banc: zwei Pausen, Senkung dazwischen).
  Mehr als die Entscheidung kann nicht herauskommen.
- **EINE neue Version**: `art = 'zurueck'`, `zurueck_auf = D`, `grund = 'Im Cockpit fortgesetzt'`, `geaendert_von` = die
  Leitung (wie jede Version der Steuerung), `wer` leer, `simulation_bericht` = „Ohne neue Simulation: genau die Momentaufnahme
  der Entscheidung der Eigentümerin (Version D) wiederhergestellt.“ Vorher `netz_steuerung_ausgangslage`, die alte Zeile in
  den Verlauf, Version + 1.
- **„In Kraft“:** 000510 prüft NICHT „aktuelle Version = D“, sondern: Entscheidung angewendet UND der wirksame
  `stufen_standard` = der der Momentaufnahme der GELTENDEN Version UND `netz:schutz_erweitert_1202` an. Die neue Version
  trägt die Momentaufnahme nach dem Schreiben → `netz_echt_standard_frei()` ist von selbst wieder wahr, R5 weicht wie direkt
  nach `netz_echt_anwenden` (Cache `netz_echt_frei_tx` geleert). 000520 dagegen erlischt „für immer“, sobald ein späteres
  `zurueck` auf eine Version VOR ihr zeigt (die Pause). Deshalb folgt der **Zeiger** der Version, die die Entscheidung trägt:
  `netz_echt_alles.version` und `netz_echt_entscheidung.version` := die neue Version (UPDATE einer Zeile; `vorher_version`,
  `angewendet_am` bleiben). Der URSPRUNG bleibt in `netz_echt_ursprung`: jedes Fortsetzen stellt D wieder her, nie die Version
  eines früheren Fortsetzens. Nichts wird gelöscht; D bleibt in der Historie.
- **Gewollter Fall (M3):** hat die Leitung „alles“ durch ein freiwilliges `zurueck` (auf die Version vor „alles“, die
  Sonder-Verzweigung von 000520, Standard bleibt 3) zurückgenommen, dann pausiert und fortgesetzt, kommt die Entscheidung der
  Eigentümerin („alles“) zurück. Banc ⑥ mit der echten 000520.
- **Idempotent:** außerhalb der Pause → `{ schon_aktiv: true }`, keine Version (r3; r2: Vergleich mit D).
- **R3a:** `netz_motor_uhr.echt_seit := null` — der nächste echte Lauf ist ein NEUER Start, genau wie nach
  `netz_echt_anwenden`: Leiter von null, wartende Erinnerungen/Starts von vor der Pause `hinfaellig`, Rückstand in Tranchen,
  Deckel pro Lauf und pro Person/Tag unverändert (ohne das holte eine Pause ohne Zwischenlauf nach).
- **Inverse** `supabase/rollback/20261202000800_netz_echt_fortsetzen_inverse.sql`: 55000 solange der Schlüssel an ist;
  entfernt nur die Funktion; die Tabelle `netz_echt_ursprung`, Versionen, Zeiger, Einstellungen, Uhr bleiben.

### r3 (Vorbehalte M3 zu r2)
- `fehlerAus`: die zwei neuen 55000-Texte nur unter `netz:cockpit_1202` (AUS: der Text von gestern, Steuerung und
  Expertenansicht unverändert; Banc).
- ▶-Bestätigung: „… wie die Chefin es eingestellt hat (höchstens so automatisch, nie mehr) …“; nach dem Fortsetzen, wenn
  `nicht_exakt` nicht leer: „n Abläufe fragen weiterhin vorher.“
- Ohne Vorlage: ein lesbarer Name („Lohn Sonder Lauf“, r3c) oder „ein Ablauf“, nie die rohe Kennung; `starten:` & Co. nur am
  Textanfang und nur vor einem technischen Muster (S31, uuid, `pt_…`) entfernt, nie in Prosa.
- Alter Fehler: gelingt der Start, aber die Entscheidung nicht, wird die Karte „Gestartet – Entscheidung wird nachgetragen“;
  ein neuer Klick („Nachtragen“, r3c; r3: „Entscheidung nachtragen“) schreibt nur die Entscheidung, startet NIE erneut (Idempotenz im Client je
  Vorschlag; Cockpit UND „Vorschläge des Netzes“; „Nein“/„Verwerfen“ dann grau).
- Optik (Audit M3): „Ja, machen“ einzeilig (nowrap, Basis 100 px, 12 px Innenrand; die Reihe einer Karte ist bei 320 px
  232 px breit — zwei Basen à 120 px passen nicht), Ja/Nein in einer Zeile bei 320 px (Banc); die Meldung „Probelauf nötig“
  steht zusätzlich in der Steuerung, direkt unter ihrem Knopf (der Bildlauf nahm sie sonst mit); „Lohn entscheidest immer du.“
  nicht mehr im 5. Punkt der Hilfe; Hilfeliste oben `var(--sp-2)` Abstand.
- Neue Abläufe (000520, Umbau M3: unter der Entscheidung bleiben nicht eingestufte Elemente „neu“ ≤ 1, bis die Leitung sie
  einstuft): im Kasten „Steuern“ die Zeile „n neue Abläufe – bitte einstufen“ („1 neuer Ablauf – …“), nur bei n > 0; sie
  öffnet die Einstufung auf demselben Weg wie „Alles prüfen“. n = `netz_schutz_einstufung().anzahl_offen`, gelesen im
  SELBEN `Promise.all` — nur wenn die Einstufung sichtbar ist (`netz:schutz_liste_1202` AN und Steuerung AN); AUS: keine
  Anfrage, keine Zeile (Banc: Aufrufe gezählt). Lesefehler: keine Zeile.
- r3b (000520, 6. Durchgang): unter der Entscheidung bleibt ein nicht eingestuftes Element („neu“) auch nach ⏸/▶ ≤ 1
  (`netz_echt_fortsetzen` plafonniert „neu“ auf 1, wie Setter und Trigger); ein inzwischen „frei“ eingestuftes Element ist
  danach wieder auf 3 (Banc ⑥).
### r3c (Optik-Audit M3 zu r3b)
- P1: der Knopf heißt kurz „Nachtragen“ (statt „Entscheidung nachtragen“, das bei 320 px aus 110 px herausragte), nur
  dieser Knopf darf umbrechen; Chromium-Banc: 320/375/768/1280 × hell/dunkel, Text ganz im Knopf.
- Die Sperre „Nachtragen“ überlebt ein Neuladen: der Browser merkt sich (localStorage, jede Lesung/Schreibung in try/catch)
  nur die Kennung des Vorschlags und des gestarteten Dossiers, höchstens 14 Tage; nach der geschriebenen Entscheidung wird
  der Eintrag gelöscht. Das Dossier selbst trägt die Kennung des Vorschlags NICHT (`gesten.starten` schreibt nur den Anlass
  und die Kopie der Vorlage) — ein Abgleich über die geladenen Daten wäre geraten. **Grenze (von M3 angenommen):** ohne
  Browser-Speicher (privat, blockiert) oder auf einem anderen Gerät schützt nur die Seite.
- „Die Automatik läuft schon.“; das Ergebnis von ⏸/▶ steht zusätzlich unter „Steuern“; der rote Hinweis in der Steuerung
  verschwindet nach erfolgreichem ⏸/▶ (Cockpit) oder „Übernehmen“/„Zurücksetzen“ (Steuerung).
- Ohne Vorlage: „Einen Ablauf weitergeben“ (ohne Anführungszeichen), lesbarer Name mit großem Anfangsbuchstaben je Wort
  („Lohn Sonder Lauf“); „n Abläufe fragen weiterhin vorher.“ zählt nur Zeilen auf Stufe 1 (nicht 0).
- Die Zeile „n neue Abläufe – bitte einstufen“ ist nur so breit wie ihr Text (inline-flex), ≥ 44 px hoch.
### r3d (Optik-Audit M3 zu r3c)
- P2: nach erfolgreichem ⏸/▶ (roter Hinweis in der Steuerung sichtbar) springt die Seite nicht mehr zur Steuerung — der
  Bildlauf hängt nur noch an offen / Zähler / Steuerung / Dossier, nicht am Hinweis; die Meldung bleibt am Bildschirm
  (Chromium-Banc: scrollY unverändert, Meldung sichtbar, 320 und 1280 px, ⏸ und ▶).
- P3: „Nachtragen“ ohne Silbentrennung (`hyphens: none`, nur dieser Knopf; Banc).
- 000520, 7. Durchgang („neu“ je Gegenstand; ein Ablauf ist „neu“, sobald eine seiner Stufen es ist; Deckel beim Lesen):
  eine Zeile der Entscheidung D auf Stufe 3 bei einem inzwischen „neuen“ Gegenstand wird beim ▶ auf 1 gesetzt (der Setter
  lehnt mehr ab, das Lesen deckelt ohnehin) und in `nicht_exakt` gemeldet („… fragen weiterhin vorher.“); ist der Gegenstand
  eingestuft, bringt das nächste ⏸/▶ die 3 aus D zurück — nie mehr als D (Banc ⑥).
- **Rückweg ohne Inverse:** Schlüssel entfernen — der ▶ von r1 (Erklärung + Steuerung), die RPC antwortet 55000.

### Warum „fortsetzen“ ohne den neuen Schlüssel keinen Ein-Klick-Aufruf hat
Mit den bestehenden RPC gibt es keinen sauberen Weg zurück in den automatischen Echtbetrieb:
- `netz_steuerung_zurueck` auf die Entscheidungs-Version **hebt** an (testmodus → false) und verlangt daher eine
  angemeldete Simulation (`netz_steuerung_simulation_melden`, ≤ 30 min, gleiche Person, gleicher Verlauf) — sonst 55000;
- und selbst mit Simulation setzt es den Standard auf **1** (R5 im Zurücksetzen, 20261201003700) → das Netz wäre „echt,
  fragt vorher“, nicht „automatisch“ (Fiche netz-echt-anwenden-1202, „Achtung“);
- `netz_echt_anwenden()` ist idempotent (schreibt nach dem ersten Mal nichts mehr) und nur `service_role`.
Das Cockpit erfindet nichts: der Knopf öffnet die Steuerung (Probelauf + Zurücksetzen, wie heute). Mit dem Schlüssel AN:
`netz_echt_fortsetzen()` (oben, r2).

## Aufwand (Lesungen beim Öffnen, alle Schlüssel AN)
- Heute: Reiter 3 (Vorlagen `tagesbericht_ablaeufe`, Stamm, Dossiers+Aufgaben) + Netz **4 RPC**
  (`tagesbericht_netz_vorschlaege_lesen`, `tagesbericht_netz_stand`, `netz_echt_status`, `netz_leitstand`).
- Cockpit (Expertenansicht zu): dieselben 3 + **4 RPC** in EINEM `Promise.all` (`tagesbericht_netz_vorschlaege_lesen`,
  `netz_leitung_lesen`, `netz_echt_status`, `netz_steuerung_versionen`), jede nur hinter dem Schlüssel ihres heutigen Blocks;
  **keine Anfrage pro Karte** (Banc: 15 Karten, 4 Aufrufe). r3: mit `netz:schutz_liste_1202` AN eine 5. Lesung im selben
  `Promise.all` (`netz_schutz_einstufung`, für „n neue Abläufe“); AUS: weiter 4. Dossiers, Vorlagen, Funktionen kommen vom Reiter (schon gelesen).
- Expertenansicht auf: zusätzlich die Lesungen des Bildschirms von gestern (wie heute).

## Gestaltung
Nur Theme-Token inline (`--flaeche`, `--tinte`, `--tx-muted`, `--linie`, `--linie-stark`, `--st-ok/-warn/-neutral/-gefahr`,
`--akzent`, `--akzent-tx`, `--sp-*`, `--r2`, `--sh-1`, `--t-kopf`, `--t-titel`, `--t-display`, `--fw-zahl`, `--tap`) und bestehende Klassen (`tb-knopf`,
`tb-knopf-prim`, `tb-hinweis`, `tb-fehler`, `kf-chip`); **keine neue Feuille**, keine geteilte CSS geändert. Knöpfe ≥ 44 px
(große 52 px). Gemessen in Chromium (320/375/768/1280 × hell/dunkel × Hilfe auf/zu): kein Überlauf, Ziele ≥ 44 px,
Kontrast min. 5,78:1 (hell) / 6,34:1 (dunkel).

## Bancs
`src/modules/tagesbericht/__tests__/netz-cockpit-1202-aus.test.jsx` (AUS Byte für Byte, AN, keine Kennung),
`netz-cockpit-1202.test.jsx` (Knopf → RPC mit Argumenten, eine Lesung, leer, Hilfe, Expertenansicht, Schlüssel),
`netz-cockpit-1202-r2.test.jsx` (r2: ▶ AN/AUS, fehlerAus, B1, B2 Doppelklick, M1, L1–L6),
`netz-cockpit-1202-r3.test.jsx` (r3: fehlerAus AUS, Texte, lesbarer Name, Start ohne Entscheidung, Hinweis in der Steuerung, „n neue Abläufe“ mit gezählten Aufrufen),
`netz-cockpit-1202-browser.test.js` (Chromium; r2: Balken ≥ 3:1 beide Themes, Banner 3 Spalten und Ja/Nein auf einer Zeile
bei 320 px, ein Knopf im Hilfeblatt). Server: `src/lib/zwilling/__tests__/netz-echt-fortsetzen-1202-pglite.test.js` (AUS,
Refus Mitarbeiter/anon/keine Entscheidung, Pause → Fortsetzen = Entscheidung Feld für Feld, in Kraft, Lohn, Doppelklick,
Garden, R3a, echte 000520 (Lohn ≤ 1, Sonder-Verzweigung von zurueck), r3: Ursprung fest, nur in der Pause, zwei Zyklen, Objekte, Inverse). Daten erfunden (`_netz-cockpit-daten.js`).

## Rückweg
Schlüssel entfernen: `update public.app_config set value = value - 'netz:cockpit_1202' where key = 'read_from';` — der Reiter
von gestern, sofort. Fortsetzen: `… value - 'netz:echt_fortsetzen_1202' …` (der ▶ von r1); danach darf die Inverse von 000800
gespielt werden (entfernt nur die Funktion).


<!-- ===== SOURCE : docs/schalter/netz-draht-qe-1202.md ===== -->

## Source : `docs/schalter/netz-draht-qe-1202.md`

# Schalter `netz:draht_qe_1202` (Client + Edge) — die Verbindungen QE1, QE2, QE4, QE5, QE6

02.12.2026, M9, Los „netz-liens-qe“. **Keine Migration.** Standard **AUS** (Schlüssel fehlt in `read_from`).

## Warum
Die Leitung hat Q-E mit „oui“ beantwortet (PROPOSITION-QE §4, SAISIE-QE-QR §6): fünf **vorgeschlagene** Verbindungen zu den
neuen Abläufen E2 `qm_jahresbewertung`, E4 `altfall_klaerung` und E5 `projekt_wochenstatus`. Am Bildschirm
„Verbindungen (Stufe)“ kann man eine Verbindung nur **entscheiden**, nicht anlegen: sie muss im Katalog des Codes stehen
(`src/lib/zwilling/drahtVorschlaege.js`). Dieses Los legt sie dort an — als Vorschlag. **Nichts startet**, bevor die Leitung
„Ja“ sagt.

## Die fünf Verbindungen
Die Ids folgen der Form des Servers (`^[A-Z][0-9]{2,3}$`, CHECK von `tagesbericht_draht_entscheidungen`): „QE1“ würde dort
abgelehnt. Am Bildschirm also:

| QE | Id | von | nach | wenn | Stufe |
|---|---|---|---|---|---|
| QE1 | **S98** | `kalender:jaehrlich` | `qm_jahresbewertung` | im Januar, am 1. Werktag | **1** (vorgeschlagen war 2) |
| QE2 | **S99** | `kalender:woechentlich` | `projekt_wochenstatus` | jede KW am 1. Werktag, solange das Großprojekt läuft; am Projektende ausschalten („Nein“) | **1** (vorgeschlagen war 2) |
| QE4 | **F22** | `ende:qm_jahresbewertung` | `prozess_verbesserung` | Maßnahme beschlossen | 1 |
| QE5 | **F23** | `ende:projekt_wochenstatus` | `nachtrag` | Mehrleistung erkannt (`nachtrag#1` bleibt bei der Einsatzleitung) | 1 |
| QE6 | **F24** | `ende:altfall_klaerung` | `prozess_verbesserung` | Ursache liegt in einem Ablauf | 1 |

- **Stufe**: alle fünf auf **Stufe 1** (Vorschlagen; Obergrenze `STUFE_FREIGEGEBEN`, keine `schutz`-Marke). QE1 und QE2 waren für
  Stufe 2 gedacht; der Bildschirm erlaubt höchstens Stufe 1, und die Stufen 2/3 sind am Server nicht freigeschaltet. Der
  Übergang auf 2 kommt später über die Steuerung, nach Simulation. `netz:stufen_1201` bleibt **AUS** und wird hier nicht berührt.
- **QE3 gibt es nicht**: S20 (`glocke:machbarkeit_angenommen`) startet `neue_baustelle` bereits (ein Fakt, ein Auslöser).

## Was der Schalter tut
- **AUS (Schlüssel fehlt, „aus“ oder jeder andere Wert als „an“)**: `drahtKatalog(false)` gibt `DRAHT_VORSCHLAEGE` selbst zurück
  (dasselbe Objekt). Katalog, Bildschirm „Verbindungen“, die Texte der Vorschläge und der Zwilling (`netzLauf`, der Lauf der
  Edge-Funktion) sind wie gestern, Byte für Byte — auch wenn am Server schon ein „Ja“ für S98…F24 steht (die Zeile erscheint
  dann, wie heute jede unbekannte Entscheidung, unter `verwaist`).
- **AN**:
  - **Client** (`netzDrahtQeAn()` in `src/modules/tagesbericht/netzVorschlaege.js`, über `schalterAn`): die fünf Zeilen stehen
    am Bildschirm „Verbindungen (Stufe)“ (Gruppen S und F, Marke „neu“, Stand „offen“, „Ja“ → „Ja, Vorschlagen erlauben“ = Stufe 1);
    die Bedingung eines Vorschlags mit Id S98…F24 wird angezeigt.
  - **Edge `netz-vorschlaege`**: liest bei jedem Lauf die Karte `read_from` (wie `ks-schaetz-waechter`; Lesefehler = AUS) und
    gibt `drahtKatalog(qeAn)` an `netzLauf`. Eine QE-Verbindung erzeugt erst dann Vorschläge, wenn (1) die Leitung „Ja“ gesagt
    hat und (2) die Abläufe unter genau diesen Ids existieren.

## Ablauf noch nicht angelegt
`verdrahten` verwirft eine Verbindung, deren Ziel- oder Quell-Ablauf fehlt (`draht_ziel_unbekannt` für S98/S99,
`draht_quelle_unbekannt` für F22–F24). Sie bleibt **inert**, auch nach „Ja“, bis der Ablauf unter dieser Id existiert; die
anderen Befunde und der Fingerabdruck des Netzes ändern sich nicht. Am Bildschirm wird sie trotzdem gezeigt (Name = lesbare Id),
damit die Leitung in der Reihenfolge der SAISIE arbeiten kann. Kein Banc verlangt, dass der Ablauf existiert: die Bancs auf
`DRAHT_VORSCHLAEGE` (48 Prod-Abläufe, je ein Start, keine unbekannte Quelle) sehen die QE-Zeilen nicht.

**Achtung Id**: wird der Ablauf mit einem anderen Namen zuerst gespeichert (z. B. `qm_jahresbewertung_2` oder die lange Form),
bleibt die Verbindung für immer inert. Dann diese Fiche und die Zeile im Katalog anpassen (ein Code-Los).

## Offene Punkte (kein Code)
- **Abteilung**: keine neue Abteilung angelegt.
- **Anker „fest“**: am Bildschirm gibt es kein Feld dafür; nichts gesetzt.
- **Zweite Frist** (Aufgabe 8, P5): der Bildschirm nimmt nur eine; nichts gesetzt.
- **Stufe 2** für QE1 / QE2: später, über die Steuerung, nach Simulation (nicht über diesen Schalter).
- **QE2 Projektende** (⚑ P1): die Leitung schaltet S99 mit „Nein“ aus, sobald das Großprojekt endet.
- **QE5** (⚑ P4): `nachtrag#1` bleibt bei der Einsatzleitung.

## Einschalten (M3)
1. Edge-Funktion `netz-vorschlaege` neu verteilen (Staging zuerst) — ohne Neuverteilung liest die alte Fassung den Schlüssel nicht
   und schlägt keine QE-Verbindung vor (sicher: AUS).
2. `update public.app_config set value = value || '{"netz:draht_qe_1202": "an"}'::jsonb where key = 'read_from';`
3. Die Leitung legt E2, E4, E5 an (SAISIE §3), dann „Ja“ für S98, S99, F22, F23, F24.

## Rücksprung
`value - 'netz:draht_qe_1202'` (nie DELETE): sofort AUS, Katalog und Bildschirm wie gestern; die Entscheidungen bleiben am Server
gespeichert und erscheinen unter `verwaist`. Keine Migration, keine Inverse.

## Bank
- `src/lib/zwilling/__tests__/netz-draht-qe-1202.test.js` — AUS identisch (Katalog, Sicht, Texte, `netzLauf`); AN: die 5 auf Stufe 1,
  ohne Kreis (`verdrahten`, `netzPruefen`), QE3 fehlt; fehlender Ablauf = inert; die Edge liest den Schlüssel.
- `src/modules/tagesbericht/__tests__/netz-draht-qe-1202.test.jsx` — der Bildschirm AUS / AN.


<!-- ===== SOURCE : docs/schalter/netz-echt-alles-1202.md ===== -->

## Source : `docs/schalter/netz-echt-alles-1202.md`

# Schalter `netz:echt_alles_1202` — Stufe 3 für alle Abläufe, Lohn auf Stufe 1 (Entscheidung 02.12)

02.12.2026, M9 (Los `m9/netz-echt-alles`). Migration `20261202000520_netz_echt_alles.sql`, Inverse
`supabase/rollback/20261202000520_netz_echt_alles_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).

## Die Entscheidung
Neue schriftliche Entscheidung der Eigentümerin, über M3 übermittelt:

> « active donc le niveau 3 de tous les Ablauf, c'est ça que je te demande... tu laisses juste la paie au niveau 1 »

Sie ergänzt die Entscheidung vom 02.12 (`netz_echt_anwenden`, Fiche `netz-echt-anwenden-1202.md`): dort galt Stufe 3 nur
für als „frei“ eingestufte Elemente, §7 ≤ 1, Lohn 0.

## Was gilt, solange die Entscheidung in Kraft ist
In Kraft = `netz_echt_alles_frei()`: die Entscheidung ist angewendet, **kein** `netz_steuerung_zurueck` ist seitdem auf
eine Version **vor** ihr zurückgegangen, `netz:echt_alles_1202` ist « an » **und** `netz:schutz_erweitert_1202` ist « an ».
- **Standard 3 für jedes Element**: Ablauf, Schritt, Verbindung (Signal); heute vorhanden oder später angelegt; eingestuft
  oder nicht; Fingerabdruck gültig oder nicht.
- **Einzige Ausnahme: Lohn (paie) = Stufe 1** — das Netz verfolgt und **schlägt vor**, die Leitung entscheidet. Erkannt
  wie in 000480 (F1): `netz_schutz_klassen` kategorie « paie » am Ablauf (auch dem Eltern-Ablauf eines Schritts), am
  Schritt oder am Signal, **oder** die Lohn-Wortliste. Nicht mehr 0.
- Die Kategorien person, signatur, kunde, geld, plan, unumkehrbar — und « neu » (nicht eingestuft) und « extra »
  (`schutz_extra`) — **deckeln nicht mehr**. Sie werden weiter **genannt** (`schutz` in `netz_motor_stufe`, Block
  « Einstufung »): die Einstufung dient jetzt dazu, Lohn zu erkennen.
- Zeilen je Element (`netz_motor_stufen`) behalten ihre Reihenfolge: Signal > Schritt > Ablauf > Standard; eine 0
  irgendwo = 0; Lohn immer höchstens 1 (`netz_motor_stufe`, Auslöser `netz_motor_stufen_schutz`,
  `netz_motor_stufe_setzen`: Lohn > 1 → 22023 « höchstens auf Stufe 1 (Vorschlagen) »).
- `netz_steuerung_stufen_pruefen` prüft nur die Form (0–3), keinen §7: unverändert. Der §7-Deckel der Steuerung liegt im
  Setter und im Auslöser, beide folgen der Entscheidung.
- Unverändert: `stufe_max`, `netz:stufen_1201`, testmodus, 3 Glocken pro Person und Tag, 10 pro Lauf, R3a (kein
  Nachholen, keine Salve), `netz_schutz_klassen`, `netz_schutz_liste`, der Block « Einstufung ». Kein Lohn-Code berührt.

## Lohn auf Stufe 1: was der Motor tut — und was nie
- `netz_motor_vorgang_oeffnen` öffnet Lohn-Schritte jetzt (verfolgt); vorher nie.
- `netz_motor_aktion_anlegen` legt eine Geste der Stufe 1 als « vorgeschlagen » an (`faellig_ab` leer).
- Ausgeführt wird im Lauf (ⓖ) nur, was « wartet » ist; `netz_motor_ausfuehren(…, 'motor')` prüft die Stufe neu und gibt
  unter 2 « vorgeschlagen » zurück; ein automatischer Start verlangt ≥ 2. **Der Motor führt bei Lohn nichts aus.**
- Nur die Leitung (`netz_motor_entscheiden` « ja ») kann einen Lohn-Vorschlag ausführen — eine Netz-Geste (Erinnerung,
  Schritt schließen), nie eine Lohnberechnung.
- **Hinweis für das Einschalten**: Sobald die Entscheidung AN ist, öffnet die Beobachtung **sofort** je offenem
  Lohn-Vorgang einen verfolgten Schritt (vorher wurden Lohn-Schritte nie geöffnet). Die Leitung erhält dadurch eine
  **Welle von Vorschlägen** — höchstens 25 pro Lauf (`max_aktionen_pro_lauf`), keine wird ausgeführt.

## Lohn gewinnt immer (Relecture M3, 02.12)
Unter der Entscheidung (nur dann; AUS: 000480 Byte für Byte) wird Lohn in `netz_motor_schutz` **vor allem anderen**
geprüft — vor « extra » (`schutz_extra` der Einstellungen und des Loses), vor « neu » und jeder anderen Kategorie:
- **F1 « extra »**: vorher gab 000480 « extra » zurück, bevor Lohn geprüft wurde; unter der Entscheidung deckelt « extra »
  nicht mehr → `urlaub_antrag` in `schutz_extra`, `schritt:vorschuss#1` oder ein Lohn-Schritt in `jahresabschluss` liefen
  auf 3. Jetzt: Lohn (Tabelle über Ablauf, Schritt oder Signal, gespeicherte Lohn-Klasse, Wortliste) gewinnt → ≤ 1.
- **F2 Fingerabdruck**: eine gespeicherte Klasse « paie » in `netz_schutz_klassen` bleibt Lohn, auch wenn der
  Fingerabdruck veraltet ist (Ablauf umbenannt, z. B. « (2027) »; Schritt umbenannt) — für den Ablauf, jeden seiner
  Schritte und das Signal (`netz_echt_alles_lohn_gespeichert`, eine Lesung der Tabelle pro Anweisung, Zähler
  `josan.netz_echt_alles_lohn_lesungen`). Lohn wird nie durch einen Fingerabdruck herabgestuft.
- **Wortliste** (`netz_echt_alles_lohnwort`, nur unter der Entscheidung): freie(n) Tage, Zeitausgleich,
  Arbeitszeitnachweis, Stempel(zeiten), Payroll, Tagegeld, Congé(s), (Fiche de) paie, Sonderzahlung, Abrechnung +
  Mitarbeiter (nebeneinander: « Abrechnung Mitarbeiter », « Mitarbeiterabrechnung », « Abrechnung der Mitarbeiter »).
  « Abrechnung Mitarbeiter » (vorher kunde) und « Sonderzahlung » (vorher geld) sind jetzt Lohn. `netz_schutz_wortliste`
  (000480) bleibt unverändert.
- Zwilling: `schutzVon` prüft unter `schalter.alles` Lohn vor « extra »; die Kategorie kommt vom Server
  (`verlauf.schutz`), also mit Fingerabdruck-Regel und neuen Wörtern.

## Relecture M3 n° 2 (02.12): drei Lohn-Lücken geschlossen
- **(1) Neu angelegt unter neuer id**: Ein Lohn-Ablauf, archiviert und mit gleichem Namen und gleichen Schritten neu
  angelegt (`tagesbericht_ablauf_schreiben`, neue id), lief auf 3 (8 der 14 Lohn-Abläufe). Jetzt gilt unabhängig von der
  id: ein Name (gespeicherter Fingerabdruck md5(name), oder md5 des **normalisierten** Namens — NFC, Kleinbuchstaben,
  Umlaute, Leerzeichen) eines als Lohn eingestuften Ablaufs, oder der Fingerabdruck (funktion_id|titel) eines als Lohn
  eingestuften **Schritts**, bleibt Lohn für **jeden** Ablauf, der ihn trägt (`netz_echt_alles_lohn_modell`). Schritte
  eines Lohn-Ablaufs, die selbst nicht Lohn sind (z. B. « buchhaltung|Zahlung erfassen », geld), markieren nichts — sonst
  würden fahrzeug, materialbestellung, unterkunft Lohn. Weiterhin **eine** Lesung pro Anweisung
  (`josan.netz_echt_alles_lohn_lesungen`; Tabelle + Modelle der Lohn-Abläufe).
- **(2) Unicode NFD**: « Überstunden auszahlen », « Löhne überweisen », « Gehälter » in zerlegter Form liefen auf 3.
  Jetzt `normalize(…, NFC)` vor `lower()` (`netz_echt_alles_norm`; PGlite kann `normalize`, kein translate-Ersatz nötig).
  Der Zwilling beurteilt keinen Text (die Kategorie kommt aus `verlauf.schutz`), dort war kein `.normalize('NFC')` nötig;
  der Bank prüft NFD auch im Zwilling.
- **(3) Wortschatz** (nur unter der Entscheidung): Bezüge, Zulage (auch Erschwerniszulage — nicht « Zuschlag », P4-Wache),
  Auslöse (nicht « auslösen »), Abschlag bei Mitarbeiter/Monteur, Abschlagszahlung, Fahrgeld, Verdienstbescheinigung,
  Sachbezug, Akkord, Arbeitszeit, Abrechnung der Monteure, Feiertag(e), Betriebsrente, A1-Bescheinigung, Kindergeld,
  Elterngeld; paye, salaire, bulletin de salaire, heures supplémentaires, acompte, prime, absence; salary, wage(s);
  wypłata/wyplata, pensja, urlop, nadgodziny. Die Liste von 000480 gilt unter der Entscheidung weiter (auf dem
  NFC-normalisierten Text), unverändert.
- **Strukturregel**: ein Lohn-Wort **irgendwo** im Ablauf (Name, irgendein Schritt, Signal) macht den Ablauf **und jeden**
  seiner Schritte zu Lohn (≤ 1).
- **Akzeptierte Falsch-Positive** (bleiben auf Stufe 1, die Leitung entscheidet): « Arbeitszeit der Maschinen prüfen »,
  « Feiertag: Baustelle schließen », « absence de défaut constatée », « prime de chantier », « Akkord-Schrauber bestellen »,
  « Urlop-Kalender der Baustelle »; allgemein jedes Element mit Arbeitszeit, Feiertag, absence, prime, Akkord, Zulage,
  Stempel (Firmenstempel), urlop, acompte, und jeder Ablauf, in dem nur ein Schritt ein Lohn-Wort trägt. Im Prod-Modell
  vom 28.11 kommt dadurch **kein** Element neu hinzu (Bank ③).

## Relecture M3 n° 3 (02.12): Normalisierung und Wortschatz
- `netz_echt_alles_norm`: **NFKC** statt NFC (Vollbreite « Ｌｏｈｎ », NBSP); entfernt U+00AD (bedingter Trennstrich),
  U+200B–U+200D, U+2060, U+FEFF; U+2010–U+2015 und U+2212 → « - »; jeder Leerraum (NBSP, U+2007, U+202F) → ein Leerzeichen.
  In PGlite geprüft (`normalize`, `translate`, `[[:space:]]`).
- Pluralformen: Auslöse (siehe unten: das Verb « auslösen » mit Objekt ausgenommen), abschl(a|ae)g (« Abschläge
  Mitarbeiter », « Monteursabschläge »), pa(i|y)es? (« les paies », « fiches de payes »; « paiement » bleibt draußen).
- Ohne Umlaut getippt: uberstund, uberstd, bezuge, auslose, arbeitsunfahig, vergutung, pramie, pfandung, vermogenswirksam,
  bruckentag, tariferhoh, abschlage; « Lohne » und « Gehalter » fängt schon die Liste von 000480. « zuschlage » steht nicht im
  SQL-Code (P4-Wache).
- « heures sup », « heures supp. », payslip / pay slip.
- **Kyrillische Homoglyphen**: ein Text mit einem Buchstaben U+0400–U+04FF gilt unter der Entscheidung als Lohn (≤ 1).
- **Relecture M3 n° 4 — kein Falsch-Positiv im Prod-Modell**: das Verb « auslösen » mit einem Objekt ohne Lohn zählt
  nicht — Objekt davor oder danach, auch als Kompositum, auch ohne Umlaut (« Materialbestellung auslösen », « Alarm
  auslösen », « auslösen: Nachbestellung », « Bestellung auslosen »; Objekte: Bestellung, Auftrag, Vorgang, Prozess, Alarm,
  Meldung, Aktion, Ablauf). Jedes andere « Auslöse… » bleibt Lohn (« Auslösen KW 12 abrechnen », « Auslöse »,
  « Auslösen », « Monteursauslöse »). `materialbestellung` ist wieder auf Stufe 3; Bank ③: außerhalb Lohn **keine**
  Änderung im Prod-Modell. Die Kyrillisch-Grenze (nur U+0400–U+04FF) ist von M3 akzeptiert.
- Signale: ein Signal eines Vorgangs ist auf `^[a-z]+:[A-Za-z0-9_:#./-]` begrenzt; die Bank prüft rohe Signale am Server
  (`netz_motor_stufe`), den Zwilling an Abläufen und Schritten.

## Die Geste (M3), in dieser Reihenfolge
0. Voraussetzungen: alles aus der Fiche `netz-echt-anwenden-1202.md` (Motor, Stufen, Echtbetrieb-Freigabe, Steuerung AN,
   Testmodus-Schlüssel aus, `netz:schutz_erweitert_1202` AN, `netz:echt_anwenden_1202` AN) **und**
   `select public.netz_echt_anwenden();` ist **angewendet** und gilt noch (sonst 55000 « Erst die Entscheidung vom 02.12
   anwenden »).
1. Schlüssel an:
   ```sql
   update public.app_config set value = value || '{"netz:echt_alles_1202": "an"}'::jsonb where key = 'read_from';
   ```
2. Der Aufruf (einmal, SQL-Editor / service_role):
   ```sql
   select public.netz_echt_alles_anwenden();
   ```
   Erwartet: `{ version: N, vorher_version: N-1, schon_angewendet: false, in_kraft: true, testmodus: false, ausnahmen: [] }`.
   `ausnahmen` nennt bestehende Zeilen unter 3 (sie behalten ihre Stufe).
3. Prüfen:
   ```sql
   select public.netz_echt_alles_frei();                                   -- true
   select public.netz_motor_stufe('starten', 'nachtrag', 1, null, false);  -- {"stufe": 3, "schutz": "kunde", "darf_3": true, ...}
   select public.netz_motor_stufe('starten', 'urlaub_antrag', 1, null, false); -- {"stufe": 1, "schutz": "paie", "darf_3": false, ...}
   select public.netz_motor_stufe('starten', 'neues_ablauf', 1, null, false);  -- {"stufe": 1, "schutz": "neu", "darf_3": false, ...} (nicht eingestuft ⇒ ≤ 1, Regel A)
   select version, art, wer, grund from public.netz_steuerung_versionen order by version desc limit 2;
   select public.netz_echt_alles_anwenden();                               -- schon_angewendet: true, dieselbe Version
   ```
4. Schlüssel **AN lassen** — er ist Teil der Bedingung. Der Bildschirm « Vorschläge des Netzes » zeigt dann
   (zusätzlich `netz:echt_anwenden_1202` AN): « Das Netz läuft im Echtbetrieb: Alle eingestuften Abläufe laufen
   automatisch. Neue oder geänderte Abläufe fragen vorher, bis sie eingestuft sind. Lohn schlägt das Netz nur vor; darüber
   entscheiden Sie. » (Büro: « … darüber entscheidet die Geschäftsführung. »). Gleiches `<p class="tb-hinweis">`, kein CSS
   geändert. (Bis 000530: « Alle Abläufe und Schritte laufen automatisch, auch neue. … » — falsch seit Regel A.)

## Rückweg
- **Sofort, ohne Leitung**: `update public.app_config set value = value - 'netz:echt_alles_1202' where key = 'read_from';`
  → ab der nächsten Transaktion gilt wieder die Entscheidung vom 02.12 (Stufe 3 nur „frei“, §7 ≤ 1, Lohn 0). Wieder AN:
  die Entscheidung gilt wieder (solange kein Zurück auf eine Version davor geschah).
- **In einem Klick** (Leitung, « Steuerung des Netzes » → « Zurücksetzen », oder
  `select public.netz_steuerung_zurueck(<vorher_version>, '<Grund>');`): zurück auf die Version **vor** dieser
  Entscheidung = die Entscheidung vom 02.12 **genau** wie vorher (echt, Standard 3 nur für „frei“, §7 ≤ 1, Lohn 0) — ohne
  Simulation (ein Abstieg). Bedingung: der Standard ist noch der jener Version (wurde dazwischen eine Aktion gesenkt, greift
  R5: Standard 1). Auf die Version **vor** `netz_echt_anwenden`: testmodus, Standard 1, §7 wie vorher.
  Danach ist die Entscheidung **für immer aus**: ein neuer Aufruf antwortet `schon_angewendet: true, in_kraft: false`.
- **Sofort, alles**: `netz:echtbetrieb_freigabe` AUS → testmodus sofort.
- **Inverse** (nie automatisch): 55000 solange der Schlüssel AN ist. Gibt `netz_motor_stufe` (000510),
  `netz_motor_stufen_schutz` (001300), `netz_motor_stufe_setzen` (003400), `netz_motor_vorgang_oeffnen` (000400),
  `netz_steuerung_zurueck` (003700), `netz_zwilling_verlauf_roh` und `netz_echt_status` (000500) Byte für Byte zurück,
  `netz_motor_schutz` (000480), entfernt die acht neuen Funktionen. Löscht **nichts**: Tabelle `netz_echt_alles`, alle Versionen bleiben.

## Relecture M3 n° 5 (02.12): Auslöse als Nomen, Pluralformen, Härtung
- **D1**: ausgenommen ist **nur** « Objekt, dann Verb » mit Pflicht-« n » (`[a-z]*(bestellung|auftrag|vorgang|prozess|alarm|meldung|
  aktion|ablauf)[-_: ]+auslo(e)?sen`, z. B. « Materialbestellung auslösen », « Nachbestellung auslösen » → 3), und **nie**, wenn
  monteur, mitarbeiter, ma (ganzes Wort), lohn oder stunden im Text stehen. « Verb, dann Objekt » ist nicht mehr ausgenommen. Das
  Nomen bleibt Lohn: « Auslöse-Meldung », « Meldung Auslöse », « Auslöse-Vorgang », « Auslöse-Bestellung », « Auslösen Ablauf
  Monteure » … ≤ 1.
- **D2**: (nacht|sonntags|feiertags|erschwernis|schmutz|monteur|ueberstunden)zuschläge und Zuschläge bei Monteur/Mitarbeiter = Lohn;
  das Wort allein (Vergabe) nicht. Im SQL als `zuschl(a|ae)ge` geschrieben (P4-Wache grün).
- **D3, akzeptierte Falsch-Positive**: Einsatzstunden; Stunden, Zeiten, Auszahlung bei Monteur/Mitarbeiter; (Mitarbeiter|Monteur(e)|MA)
  bezahlen; MA-/Mitarbeiter-Abrechnung, Abrechnung MA; Abschlag bei « mitarb. »; Salär/Saläre/Salaer; Sozialabgaben.
- **D4**: overtime, timesheet, sick leave, vacation, payout, compensation; rémunération, arrêt maladie, indemnité(s), RTT, frais de
  déplacement; wynagrodzenie, zaliczka, chorobowe, L4, zwolnienie lekarskie, premia.
- **D5** (`netz_echt_alles_norm`): nach ä/ö/ü → ae/oe/ue **NFKD**, dann Mn und Cf per expliziten Bereichen entfernt (kombinierende
  Zeichen, Variantenselektoren, Bidi-Steuerzeichen, U+2061, U+180E, U+FE0F, U+034F, Tag-Zeichen; PGlite kennt kein `\p{…}`);
  U+2028/U+2029/U+3000 → Leerzeichen; französische Akzente werden dabei zu Grundbuchstaben (alle Muster akzeptieren « e »).
  **Jeder nicht-lateinische Buchstabe** (Griechisch, Kyrillisch, kleine Kapitälchen U+1D00–U+1D7F, IPA, Hebräisch, Arabisch, CJK …)
  macht den Text unter der Entscheidung zu Lohn — Weißliste: ASCII, Latin-1, Latin Extended A/B/Additional/C/D/E und Bereiche ohne
  Buchstaben (Satzzeichen, Symbole, Pfeile, €, Piktogramme). Absichtliche Tricks wie « L-o-h-n », « L0hn » sind akzeptiert.
- Bank ③: im Prod-Modell **keine** Änderung außerhalb Lohn.

## Relecture M3 n° 6 (02.12): Struktur — nicht eingestuft = höchstens 1 (Entscheidung M3)
Eine Wortliste wird nie vollständig. Deshalb gilt unter der Entscheidung zusätzlich:
- **Nicht eingestuft (« neu ») = Stufe ≤ 1**: ein Ablauf, Schritt oder Signal ohne gültige Zeile in `netz_schutz_klassen` (keine
  Zeile, oder Fingerabdruck veraltet: neuer Ablauf, geänderter/eingefügter Schritt, Umbenennung) bleibt auf 1, bis die Leitung ihn in
  der « Einstufung » (`netz_schutz_einstufen`, bestehender Ablauf) als Nicht-Lohn einstuft — dann 3. Reihenfolge in
  `netz_motor_schutz`: Lohn > « neu » > « extra » > Wörter/Tabelle. `netz_motor_stufe`, der Auslöser und
  `netz_motor_stufe_setzen` deckeln « neu » auf 1 (AUS: dort war « neu » schon 1 — unverändert).
- Die Wortliste bleibt **doppelte Sicherung**: ein als « frei » eingestuftes Element mit einem Lohn-Wort bleibt Lohn (≤ 1).
- Prod-Modell (275 eingestufte Elemente): **keine** Änderung (Bank ③, ⑯); `materialbestellung` bleibt 3, Lohn ≤ 1.
- Zwilling: `verlauf.schutz` liefert « neu » (der Server-Wert je Element); `schutzVon` gibt unter `schalter.alles` Lohn, dann « neu »
  vor « extra » zurück, `stufeVon`/`einstellungVon` deckeln « neu » auf 1.
- **Hinweis für die Leitung**: nach dem Einschalten bleiben neue oder geänderte Abläufe auf « Vorschlagen », bis sie eingestuft sind —
  die « Einstufung » zeigt sie unter « offen ».
- Gezielte Korrekturen: **G1** « Auslösemeldung auslösen » usw. bleiben Lohn (das Nomen wird vor dem Verb-Ausschluss geprüft);
  **G2** Zuschläge mit schicht, wochenend, samstag(s), spaet, hoehen (Einzahl und Mehrzahl), Zuschläge bei MA, Nachtarbeit,
  auszahlen (im SQL `zuschl(a|ae)g…`, P4 grün); **G3** Stunden, Std., Zeiten, Abschlag bei « MA »; Arbeitsstd; **M2** « payé(e)(s) »,
  « primé(e)(s) » sind kein Lohn (vor der Akzententfernung neutralisiert); **F1** µ/μ → « u », Ω/Ω → « ohm » vor der Weißliste
  (« 10 µF », « 10 kΩ » bleiben, eingestuft, auf 3).

## Relecture M3 n° 7 (02.12): « neu » Subjekt für Subjekt
- **D1**: `netz_schutz_klasse_von` liefert die strengste Kategorie, « neu » steht darunter — unter einem Ablauf kunde/plan/geld/person/…
  (50 von 53) sah der Test « neu » nichts. Jetzt prüft `netz_motor_schutz` unter der Entscheidung **jedes Subjekt einzeln** (Ablauf,
  Schritt, Signal) **vor** der Strengste-Regel: ein leerer oder veralteter Schlüssel ⇒ « neu » ⇒ ≤ 1. Ein umbenannter Ablauf ⇒
  alle seine Schritte ≤ 1; die Ablauf-Geste (nr leer) ist « neu », sobald **ein** Schritt des Modells es ist (eingefügt, umbenannt,
  vertauscht, « 01 »). Unveränderte Nachbar-Schritte bleiben 3.
- Zwilling: liest jedes Subjekt für sich (`verlauf.schutz` trägt « neu » je Element; ein Schritt behält seinen eigenen Wert, auch
  null — vorher fiel `??` auf die Ablauf-Kategorie zurück); ein in `verlauf.schutz` fehlendes Subjekt = « neu ».
- **D2**: Std./Stunden bei Monteur/Mitarbeiter/« mitarb. » (beide Reihenfolgen), Monteur-Std, Arbeits-Std, « MAs Stunden »;
  Zuschlag/Zuschläge mit Bindestrich oder Leerzeichen vor oder nach Wochenend, Schicht, Nacht, Sonntag, Feiertag, Sa, So,
  Personal, Arbeiter, MA, auszahlen, Nachtarbeit. « Zuschlag erteilt », « Zuschlag Angebot » bleiben draußen. P4 grün.
- **D3**: eine Stufen-Zeile auf 3 für ein Element, das « neu » wird (z. B. Ablauf umbenannt), bleibt gespeichert, wird aber beim
  **Lesen** auf 1 gedeckelt — Server (`netz_motor_stufe`) und Zwilling gleich.
- Prod-Modell: keine Änderung (Bank ⑯).

## 000530 Wörter (02.12, M3 Punkt E1)
Migration `20261202000530_netz_echt_alles_woerter.sql` (000520 bleibt unberührt) definiert **nur**
`netz_echt_alles_lohnwort(text)` neu — gleiche Signatur, IMMUTABLE, SECURITY DEFINER, `search_path ''`, gleiche Rechte.
Wirkt nur unter der Entscheidung (Schlüssel AN); AUS: alles Byte für Byte wie vorher. Der Zwilling hat keine eigene
Wortliste (er liest `verlauf.schutz` vom Server): unverändert.
- **Zuschlag/Zuschläge in bis zu 30 Zeichen** Abstand von einem Personal-/Zuschlagswort, **beide Reihenfolgen**, jedes
  Trennzeichen (- _ Leerzeichen : / oder Wörter dazwischen): wochenend, samstag, sonntag, feiertag, personal,
  (leih)arbeiter, auszahlen, erschwernis, schmutz, hoehen, spaetschicht, monteur, mitarbeiter, gesellen, azubi(s), kolonne;
  **am Wortanfang**: nacht(arbeit), schicht (nicht « Beschichtung »), team, MA (ganzes Wort). Ersetzt D2 (n° 7) und G2 (n° 6).
- **« So » ist nicht mehr Sonntag** (« Zuschlag so erteilen » ⇒ 3, auch « Zuschlag So »). Sonntag zählt als Wortteil
  (Sonntag, Sonntags, Sonntagsarbeit) — weiter als « sonntag(s) als ganzes Wort », ohne Fehltreffer.
- **« Sa »** (ganzes Wort) zählt nur **direkt** mit Trennzeichen an Zuschlag (« Zuschlag Sa », « Sa-Zuschlag »): im
  30-Zeichen-Fenster träfe es Firmen « … SA » (Société anonyme: « Zuschlag an die Muster SA ») — darum dort nicht.
- **Std.** (ganzes Wort) bei personal, zettel, nachweis, erfass(en) (beide Reihenfolgen, 30 Zeichen), Personal-Std,
  Kolonnen-Std; **Stunden** bei personal, kolonne, leiharbeiter (Personalstunden, Kolonnenstunden).
- Bleiben draußen (eingestuft « frei » ⇒ 3): « Zuschlag erteilt », « Zuschlag Angebot », « Zuschlag Sanierung »,
  « Zuschlag Beschichtung », « Zuschlag so erteilen », « Zuschlag an die Muster SA ».
- Akzeptierte Fehltreffer (bleiben auf 1; Schichtdicke, Teamraum, Personalaufzug, Zettelkasten: seit r2 draußen): « Monteur einplanen 8 Std. », « Zuschlag erteilt an Team Bau »,
  « Std. erfassen » (Maschine), « Zuschlag Nachtrag ».
- Prod-Modell (275 × 4) unter der Entscheidung: 0 Unterschied zu ohne 000530.
- Inverse `supabase/rollback/20261202000530_netz_echt_alles_woerter_inverse.sql`: 55000 solange der Schlüssel AN ist;
  dann der Körper von 000520 Byte für Byte, gleiche Rechte.
- Bank `src/lib/zwilling/__tests__/netz-echt-alles-woerter-1202-pglite.test.js` (9): jeder E1-Fall per
  `netz_schutz_einstufen` « frei » eingestuft, als Ablauf-Name, Schritt und Signal ⇒ ≤ 1 (Lohn), Zwilling = Server; rot
  ohne 000530 (dieselben Fälle auf 3, « so » auf 1); Ausnahmen ⇒ 3; Prod-Modell 0 Unterschied; AUS Byte für Byte;
  Rechte; Inverse.

### 000530 r2 (Relecture M3, 02.12)
1. **« nachtarbeit » überall** (Regel von 000520, in v1 verloren): « Zuschläge bei Dauernachtarbeit »,
   « Dauernachtarbeit-Zuschläge » ⇒ ≤ 1 (Bank: Liste SCHON).
2. **Kosten**: v1 hatte ~30 Muster (je ein `v ~ '…'`), über dem Cache von 32 kompilierten Regex (mit `_norm`), alle für
   jeden Text gelesen ⇒ +35 % auf dem Prod-Modell. Eine einzige große Alternative war **langsamer** (gemessen). r2: die
   Regeln sind nach dem Wort gruppiert, das sie verlangen (« zuschl », « abrechnung », « bezahlen », std / stunden / zeiten /
   auszahlung / abschl, « auslo »); ein `strpos` entscheidet, ob die Gruppe gelesen wird; nicht-lateinische Buchstaben nur in
   einem Nicht-ASCII-Text. 10 Muster hier + 2 in `_norm`. Messung (80 600 Texte, pglite): 000520 12,6 s · v1 17,3 s ·
   r2 10,4 s. Ergebnis identisch mit v1 + Korrektur 1 (Bank ⑦, Referenz
   `src/lib/zwilling/__tests__/fixtures/lohnwort-000530-v1-nachtarbeit-referenz.sql`), außer Punkt 3.
3. **Fehltreffer entfernt** (negativer Lookahead): Schichtdicke, Teamraum, Personalaufzug, Zettelkasten ⇒ « frei » = 3 (Bank ⑥).
- Bank ⑧: Prod-Modell 275 × 4 unter der Entscheidung, Median aus 5, r2 ≤ 000520 × 1,15.

## Zwilling, Kosten
- `netz_zwilling_verlauf_roh` liefert `schalter.alles: true` nur in Kraft; `reglerSimulation.js` (`allesFrei`):
  Lohn ≤ 1 und verfolgt, andere Garde-fous ohne Deckel. AUS: Antwort und Empreinte `stand` unverändert.
- R3: `netz_echt_alles_tx()` wertet die Bedingung **einmal pro Transaktion** aus (Cache `set_config` + Schreibstempel der
  Transaktion auf `app_config`, Versionen, `netz_echt_alles`, wie `netz_echt_frei_tx`). Ohne angewendete Entscheidung liest
  sie nur die Tabelle `netz_echt_alles`, nie `app_config`. Ein Lauf: 1 Auswertung.

## Bänke
- `src/lib/zwilling/__tests__/netz-echt-alles-1202-pglite.test.js` (18): AUS gegen die Basis ohne 000520 (275 Elemente ×
  4, verlauf, Status, Versionen — vor und nach `netz_echt_anwenden`); Weigerungen; Version; Prod-Modell 3 überall, Lohn 1;
  neue Elemente 3; Zeilen-Reihenfolge, Setter, Auslöser; Lohn verfolgt, vorgeschlagen, nie vom Motor ausgeführt; keine
  Salve; R3-Zähler; Zwilling; beide Rückwege; Inverse. Rot ohne 000520 (16 von 18).
- `src/modules/tagesbericht/__tests__/netz-echt-alles-text-1202.test.jsx` (Text AUS Byte für Byte / AN),
  `src/modules/tagesbericht/__tests__/netz-echt-alles-text-1202-chromium.test.js` (320/390 px, kein Überlauf, gleiche Stile).


<!-- ===== SOURCE : docs/schalter/netz-echt-anwenden-1202.md ===== -->

## Source : `docs/schalter/netz-echt-anwenden-1202.md`

# Schalter `netz:echt_anwenden_1202` — die schriftliche Entscheidung vom 02.12 als Version der Steuerung

02.12.2026, M9 (Los `m9/netz-echt-anwenden`). Migration `20261202000500_netz_echt_anwenden.sql`, Inverse
`supabase/rollback/20261202000500_netz_echt_anwenden_inverse.sql`. Standard AUS (Schlüssel fehlt).

## Die Entscheidung
Gegeben von der Eigentümerin im Fenster von M3, 02.12, schriftlich (also gültig):

> « le rejeu des 4 dernières semaines remplace les 4 semaines réelles. Passe le réseau en réel et en automatique complet.
> Mets testmodus à false et le niveau 3 partout. Les garde-fous restent au niveau 1. »

## Was der Schlüssel tut
- **AUS**: `public.netz_echt_anwenden()` und `public.netz_echt_status()` antworten **55000**, bevor sie irgendetwas lesen;
  nichts wird geschrieben. Stufen, Verlauf des Zwillings (und seine Empreinte `stand`), Versionen: **Byte für Byte** wie
  gestern — auch ein direkt geschriebener Standard 3 bleibt auf 1 gedeckelt (R5). Bildschirm: Text von gestern.
- **AN**: erlaubt **einmal** das Anwenden der Entscheidung durch `select public.netz_echt_anwenden();` (SECURITY DEFINER,
  `search_path ''`, nur `service_role` / SQL-Editor). Ergebnis: **eine** neue Version in `netz_steuerung_versionen`:
  - `wer` = « Eigentümerin, schriftliche Entscheidung 02.12 » (kein Name, keine uuid; `geaendert_von` = null, die
    Konvention der Systemzeilen « ausgangslage »);
  - `grund` = das Zitat oben;
  - `simulation_bericht` = « Simulationsbericht des Zwillings: Rejeu der letzten 4 Wochen … ersetzt die 4 echten Wochen »
    (statt `simulation_id`: die Regel « keine Übernahme ohne Simulation » wird **ersetzt, nicht still umgangen**);
  - Werte: `testmodus=false`, `stufe_max=3`, `stufen_standard = {starten 3, schliessen 3, erinnern 3, weitergeben 3}`.
  - Die Version davor wird als « ausgangslage » festgehalten (Rückweg).
  Ein **zweiter Aufruf** schreibt nichts (`schon_angewendet: true`, dieselbe Version) — auch nach einem Zurücksetzen:
  der Schlüssel erlaubt die Entscheidung **ein** Mal.
- Geprüft wie in der Steuerung (55000 / 22023): `netz:motor_1201`, `netz:steuerung_1201` (sonst kein Zurück in einem
  Klick), `netz:echtbetrieb_freigabe` (gleicher Text wie 003900), bekannte Schlüssel, Typen und Grenzen, keine uuid in den
  Werten, Versionssperre, `schutz_extra` unberührt, alte Zeile in `netz_motor_einstellungen_verlauf`. Nicht nachgebildet
  (bewusst, hier gesagt): das Konto Leitung (`auth.uid()`) — Urheberin ist die Eigentümerin, M3 führt aus — und die
  Simulation der Person (ersetzt durch den Simulationsbericht).

## Der Standard 3 — nur für „frei“ eingestufte Elemente (Grundsatz M3, F2)
**Klartext:** Stufe 3 bekommt **nur**, was in `netz_schutz_klassen` (20261202000480) **ausdrücklich als „frei“ eingestuft**
ist und keinen §7-Begriff trägt — das ist `darf_3` (`netz_schutz_darf_3(ablauf, nr, signal)`, bzw. `darf_3` in der Antwort
von `netz_motor_stufe`). **Alles andere bleibt auf 1**: jedes **nicht eingestufte** Element — heute vorhanden oder **später
angelegt** (neues Ablauf, neuer Schritt, neue Verbindung) — heißt „neu — noch nicht eingestuft“ und bleibt bei Stufe 1, bis
die Leitung es im Block « Einstufung » (`netz_schutz_einstufen`) als „frei“ einstuft; danach Stufe 3. Ein §7-Begriff
(Kunde, Geld, Person, Unterschrift, Plan, irreversibel) = höchstens 1, auch wenn „frei“ eingestuft; Lohn (paie) = 0.

`netz_motor_stufe` (Körper von **000480**, dem letzten davor: Cache der Anweisung, `darf_3`) löst so auf: eine 0 irgendwo → 0;
sonst die genaueste Zeile (Signal > Schritt > Ablauf; genaue Aktion > `alle`); **sonst `stufen_standard[aktion]`**. Die
Entscheidung setzt diese Schicht auf 3; es wird **keine** Zeile in `netz_motor_stufen` geschrieben. Der Standard 3 wirkt aber
**nur, wenn `darf_3` wahr ist** (zwei Zeilen in 000500, F2); sonst Deckel 1 (Lohn 0).
- **R5 bleibt die Regel**: der globale Standard ist auf 1 gedeckelt, **außer** `netz_echt_standard_frei()`: die
  Entscheidung ist angewendet, der wirksame `stufen_standard` ist genau der der **geltenden** Version, und
  `netz:schutz_erweitert_1202` ist AN (R6). Ein direkt geschriebener Standard (service_role) ohne Version fällt auf 1 zurück.
- `netz_motor_einstellungen_setzen`: über die Steuerung kann die Leitung den Standard weiterhin nur auf 0/1 setzen (Abstieg);
  2/3 je Element wie bisher — und auch eine Zeile auf 2/3 für ein nicht eingestuftes Element bleibt bei 1 (Auslöser von 000480).
- `max_glocken_pro_empfaenger_tag` (3) unberührt.
- **Zwilling gleich**: `netz_zwilling_verlauf_roh` (Körper von **000310**, netz-perf — F1: nie mehr der von 004100, der den
  Gewinn von netz-perf löschen würde) liefert `schalter.standard_frei: true` **nur** unter `netz_echt_standard_frei()`;
  `reglerSimulation.js` (`stufeVon`) hebt R5 genau dann auf 3 — und nur ohne Schutz: `verlauf.schutz` meldet „neu“ für ein
  nicht eingestuftes Element, ein dort **fehlendes** Element gilt unter der Entscheidung als „neu“ (≤ 1).

## Keine Glockensalve
Die Migration berührt weder `netz_motor_uhr` noch das Journal. Der erste echte Lauf (`netz_motor_ticken`, 004000) sieht
`echt_seit` leer → **R3a**: die Leiter beginnt neu, wartende/vorgeschlagene Erinnerungen und Starts von davor werden
`hinfaellig`, am Tag des Wechsels läutet nichts (Stufe 1 der Leiter = 1 Werktag), der Rückstand startet in **Tranchen von
3 Schritten pro Werktag** (Lissage C), Plafonds 25 Gesten / 10 Glocken pro Lauf und 3 Glocken pro Person und Berliner Tag;
nur Vorschläge, die **nach** `echt_seit` entstehen, starten automatisch.

## Bildschirm
Derselbe Schlüssel, am Client (`schalterAn`, `netzEchtAnzeigeAn` in `src/modules/tagesbericht/schalter.js`, nur mit
`tagesbericht:netz`): « Vorschläge des Netzes » liest `netz_echt_status()` ({ echt, automatisch }; Konto des Moduls, sonst
42501). `automatisch` = die Entscheidung gilt (`netz_echt_standard_frei()`), `netz:stufen_1201` AN, `stufe_max` und der
Standard von „starten“ / „schliessen“ ≥ 2 — d. h. die „frei“ eingestuften Elemente laufen allein. Echt **und** automatisch →
im selben `<p class="tb-hinweis">`:
- Leitung: « Das Netz läuft im Echtbetrieb: Als „frei“ eingestufte Abläufe und Schritte laufen automatisch. Neue, noch nicht
  eingestufte Elemente schlägt das Netz nur vor; geschützte Entscheidungen (Personen, Lohn, Geld, Kunde, Unterschrift)
  bleiben bei Ihnen. »
- Büro: « … bleiben bei der Geschäftsführung. »
Sonst (und unter AUS, ohne jeden Aufruf) der Text von gestern, Byte für Byte. Kein CSS geändert, keine neue Klasse.

## Die Geste (M3), in dieser Reihenfolge
0. Voraussetzungen (Stand Prod 02.12): `netz:motor_1201`, `netz:stufen_1201`, `netz:echtbetrieb_freigabe` AN,
   `netz:testmodus_1201` aus; **`netz:steuerung_1201` AN** (sonst 55000: ohne Steuerung kein Zurück in einem Klick).
   **Zuerst `netz:schutz_erweitert_1202` AN** (20261202000480, die erweiterten §7-Schutzregeln) — sonst verweigert der Aufruf
   55000 « Erst netz:schutz_erweitert_1202 einschalten — sonst fielen geschützte Elemente auf Stufe 3 » (000510 R4):
   ```sql
   update public.app_config set value = value || '{"netz:schutz_erweitert_1202": "an"}'::jsonb where key = 'read_from';
   ```
1. Danach der Schlüssel der Entscheidung an:
   ```sql
   update public.app_config set value = value || '{"netz:echt_anwenden_1202": "an"}'::jsonb where key = 'read_from';
   ```
2. Der Aufruf (einmal, SQL-Editor / service_role):
   ```sql
   select public.netz_echt_anwenden();
   ```
   Erwartet: `{ version: N, vorher_version: N-1, schon_angewendet: false, testmodus: false, ausnahmen: [] }`.
   `ausnahmen` nennt bestehende genauere Zeilen unter 3 (sie behalten ihre Stufe; Prod 02.12: keine).
3. Prüfen:
   ```sql
   select public.netz_motor_testmodus();                                   -- false
   select public.netz_echt_standard_frei();                               -- true
   select public.netz_motor_stufe('starten', 'problem_baustelle', 1, null, false); -- {"stufe": 3, "darf_3": true, ...} (als „frei“ eingestuft)
   select public.netz_motor_stufe('starten', 'neues_ablauf', 1, null, false);      -- {"stufe": 1, "schutz": "neu", "darf_3": false} (nicht eingestuft)
   select version, art, wer, grund, simulation_bericht from public.netz_steuerung_versionen order by version desc limit 2;
   select public.netz_echt_anwenden();                                     -- schon_angewendet: true, dieselbe Version
   ```
4. Schlüssel wieder AUS, **wenn gewollt**: `update public.app_config set value = value - 'netz:echt_anwenden_1202' where key = 'read_from';`
   Die Entscheidung bleibt in Kraft (sie hängt nicht am Schlüssel); der Aufruf antwortet wieder 55000. **Aber** der Text
   des Bildschirms fällt dann auf « schlägt nur vor » zurück. Empfehlung: **AN lassen** (der Aufruf ist idempotent).
5. `netz:schutz_erweitert_1202` **AN lassen**. Wird er nach der Entscheidung wieder ausgeschaltet, wird
   `netz_echt_standard_frei()` falsch (000510 R6): der Standard fällt auf **1** zurück (R5), nichts steht mehr auf 3 —
   keine geschützte Stelle fällt auf 3. Wieder AN: Standard 3 ab der nächsten Transaktion. Die Entscheidung selbst
   (Version, testmodus) bleibt unberührt.

## Rückweg
- **In einem Klick** (Leitung, Bildschirm « Steuerung des Netzes » → « Zurücksetzen » auf `vorher_version`, oder als
  Leitung `select public.netz_steuerung_zurueck(<vorher_version>, '<Grund>');`): ein **Abstieg** (testmodus wahr, Standard 1),
  ohne Simulation, als **neue** Version — die Geschichte bleibt. Danach: testmodus wahr, Stufen wie vorher, wirksame Werte
  wie vorher. Ein neuer Aufruf von `netz_echt_anwenden()` wendet nichts mehr an.
- **Sofort, ohne Leitung**: `netz:echtbetrieb_freigabe` AUS → `netz_motor_testmodus()` sofort wahr (004100); danach den
  Zurück-Klick nachholen.
- Achtung: ein späteres `netz_steuerung_zurueck` **auf** die Entscheidungs-Version setzt den Standard auf 1 (R5 im
  Zurücksetzen, unverändert); Stufe 3 als Standard gibt es nur über diese Entscheidung — und nur für „frei“ eingestufte Elemente.
- **Inverse** (nie automatisch): verweigert 55000, solange der Schlüssel AN ist **oder** ein Standard > 1 gilt (erst
  zurücksetzen). Gibt `netz_motor_stufe` (**000480**), `netz_zwilling_verlauf_roh` (**000310**), `netz_steuerung_versionen()`
  (003700) Byte für Byte zurück, entfernt die vier neuen Funktionen. Löscht **nichts**: Tabelle
  `netz_echt_entscheidung`, Spalten `wer` / `simulation_bericht`, alle Versionen bleiben.

## Bänke
`src/lib/zwilling/__tests__/netz-echt-anwenden-1202-pglite.test.js` (AUS gegen die Basis ohne 000500, AN, dynamisch,
§7, zweiter Aufruf, keine Salve, Zurück, Inverse, Gleichlauf Motor/Zwilling ohne Stufenzeile),
`src/modules/tagesbericht/__tests__/netz-echt-text-1202.test.jsx` (Text AUS Byte für Byte / AN),
`src/modules/tagesbericht/__tests__/netz-echt-text-1202-chromium.test.js` (320/390 px, AUS und AN, kein Überlauf,
Umbruch, gleiche berechnete Stile).

## Nachbesserung R2–R4 (Revue M3, 02.12) — Migration `20261202000510_netz_echt_anwenden_2.sql`
000500 bleibt unverändert; Inverse `supabase/rollback/20261202000510_netz_echt_anwenden_2_inverse.sql` (55000 unter dem
Schlüssel; **vor** dem Inverse von 000500 zu spielen). Kein neuer Schlüssel.
- **R2 (Bildschirm « Steuerung des Netzes »)**: unter der Entscheidung (`verlauf.schalter.standard_frei`) zeigt das Menü
  « Standardstufe » den **wirksamen** Wert (3; Auswahl 0, 1, 3 — nur senken), Beschriftung « Standardstufe · … (Entscheidung
  02.12: Stufe 3 nur für als „frei“ eingestufte Elemente; hier nur senken) » statt « global höchstens 1 ». `globalSetzen` schickt
  nur die **geänderte** Aktion (`{ stufen_standard: { erinnern: 1 } }`); zurück auf 3 = nichts zu schicken. Ohne die
  Entscheidung: Bildschirm und Sendung von gestern (das ganze Objekt). Kein CSS.
  Server: `netz_motor_einstellungen_setzen` (Körper von 003900, eine Zeile) **fusioniert** `stufen_standard` Schlüssel für
  Schlüssel, sobald die Entscheidung angewendet ist (sonst Ersatz im Block wie gestern); die Prüfung R5 (nur 0/1) bleibt.
- **R3**: `netz_motor_stufe` liest `netz_echt_frei_tx()` — die Bedingung wird **einmal pro Transaktion** (also einmal pro
  `netz_motor_ticken`) berechnet und mit `set_config('netz.echt_frei', 't'|'f', true)` gehalten; keine Abfrage mehr pro
  Element. `netz_motor_einstellungen_setzen` (also auch Steuerung anwenden / zurück) und `netz_echt_anwenden` leeren den Cache
  in ihrer Transaktion. **F3**: der Cache trägt den Stempel der Schreibungen **dieser** Transaktion auf `app_config`, den
  Einstellungen, den Versionen und der Entscheidung (`pg_stat_get_xact_tuples_*`, dieselbe Regel wie `netz_schutz_cache` von
  000480): jede Schreibung — auch direkt — lässt neu lesen; beide Caches sehen einen Schlüsselwechsel im selben Augenblick.
  Ein Lauf von `netz_motor_ticken`: **1** Lesung von `read_from` und **1** der Klassentabelle (000480), **1** Auswertung der
  Bedingung (000510); die Zahl der Lesungen von `app_config` hängt nicht von der Zahl der Elemente ab.
- **R4**: `netz_echt_anwenden()` verweigert zusätzlich 55000, wenn `netz:stufen_1201` nicht « an » oder
  `netz:testmodus_1201` « an » ist — und (Restack r68, auf 20261202000480) wenn `netz:schutz_erweitert_1202` nicht « an » ist:
  « Erst netz:schutz_erweitert_1202 einschalten — sonst fielen geschützte Elemente auf Stufe 3 ». Reihenfolge: Schutz-Schlüssel
  AN, dann der Aufruf.
- **R6** (Restack r68): `netz_echt_standard_frei()` (Körper von 000500, eine Bedingung mehr) ist falsch, solange
  `netz:schutz_erweitert_1202` nicht « an » ist; der Schlüssel wird **in** der gecachten Bedingung gelesen
  (`netz_echt_frei_tx`, einmal pro Transaktion; ein Umschalten in derselben Transaktion wirkt sofort, F3). Fällt der
  Schutz-Schlüssel nach der Entscheidung weg, gilt wieder Standard 1; der Zwilling folgt (`schalter.standard_frei` fehlt),
  `netz_echt_status()` meldet `automatisch: false`. Das Inverse von 000510 gibt auch diesen Körper (000500) Byte für Byte zurück.
- Bänke: `netz-echt-anwenden-1202-pglite` (R3: 32 Elemente in einer Transaktion = **1** Auswertung, ein Lauf = **1**; R4;
  R2 Fusion + Cache), `src/modules/tagesbericht/__tests__/netz-steuerung-echt-1202.test.jsx` (R2 Bildschirm),
  `src/lib/zwilling/__tests__/netz-echt-schutz-1202-pglite.test.js` (Restack r68: R4-Verweigerung ohne Schutz-Schlüssel;
  Prod-Modell unter der Entscheidung: Stufe 3 ⇔ `darf_3`, sonst ≤ 1, Lohn 0; Schutz-Schlüssel danach AUS → alles ≤ 1;
  Cache; `netz_schutz_liste`) — neu geschrieben im Restack r68-final, siehe unten.

## Restack r68-final (02.12) — F1, F2, F3 (auf netz-perf 000300/310/400 und netz-schutz-erweitert 000480)
- **F1**: jede in 000500/000510 neu definierte Funktion beginnt beim **letzten** Körper davor: `netz_motor_stufe` ← 000480,
  `netz_zwilling_verlauf_roh` ← 000310 (eine Zeile: `schalter.standard_frei`), `netz_steuerung_versionen` ← 003700,
  `netz_motor_einstellungen_setzen` ← 003900 (000300–000480 berühren beide nicht). Die Inversen geben genau diese Körper zurück.
- **F2**: siehe « Der Standard 3 — nur für „frei“ eingestufte Elemente ». `netz_schutz_liste` (« Automatisch ohne Schutz »)
  zeigt nur, was `netz_motor_stufe` wirklich auf ≥ 2 setzt (unter der Entscheidung: genau die `darf_3`-Elemente).
- **F3**: siehe R3. Bank `netz-echt-schutz-1202-pglite` (C): eine Anweisung über alle Elemente und ein Lauf = 1 / 1 / 1.
- Bänke: `netz-echt-anwenden-1202-pglite` (② „frei“ 3, „neu“ 1, nach dem Aufruf angelegter Schritt 1 → eingestuft 3, §7 ≤ 1,
  paie 0 ; ⑥ Inverse auf 000480 / 000310 ; ⑦ Gleichlauf mit einem „frei“ und einem „neu“ Ablauf),
  `netz-echt-schutz-1202-pglite` (Prod-Modell: 3 ⇔ darf_3; neues Ablauf 1 bis `netz_schutz_einstufen`, dann 3; §7 „frei“ 1;
  paie 0; Schlüssel AUS → nichts auf 3; F3 Konsistenz und Zähler; Liste = genau die Elemente ≥ 2).


<!-- ===== SOURCE : docs/schalter/netz-perf-1202.md ===== -->

## Source : `docs/schalter/netz-perf-1202.md`

# Schalter `netz:perf_1202` — der Netz-Motor in Scheiben (und das Netz ohne Langsamkeit)

02.12.2026, M9, Los „m9/netz-perf“ (Wunsch der Eigentümerin: « tout le concept doit être allumé et fonctionner de façon
automatique, et ça ne doit pas ralentir l'app »). Migrationen `20261202000300_netz_perf_indizes.sql`,
`20261202000310_netz_perf_lesen.sql`, `20261202000400_netz_perf_lauf.sql`, Inversen in `supabase/rollback/`.
**Schlüssel Standard AUS** (fehlt in `read_from`). Banc : `src/lib/zwilling/__tests__/netz-perf-1202-pglite.test.js`,
Volumen : `src/lib/zwilling/__tests__/_netz-volumen.js` (500 verfolgte Dossiers, 13 Abläufe, 3 Monate, Echtbetrieb).

## Was ohne Schlüssel gilt (000300, 000310, die ausgabegleichen Teile von 000400)
Kein Schlüssel, weil die **Ausgabe Byte für Byte gleich** bleibt — nur der Rechenweg ändert sich (der Banc spielt den alten
und den neuen Körper auf derselben Welt und vergleicht die ganzen Antworten) :
- **Indizes** (nur Tabellen, die der Motor schreibt : `netz_motor_aktionen`, `netz_motor_vorgaenge`) : der Relais-Test je
  Dossier im Lauf, die Zeitfenster des Verlaufs, die zwei Listen der Leitung.
- **`netz_zwilling_verlauf` / `_roh`** (Steuerung, Zwilling — **der Aufruf mit 1,1 s**) : `netz_motor_schutz` einmal je
  verschiedenem Tripel statt je Zeile (×2) ; der Träger je Funktion und Tag einmal ; `roh` nur noch **einmal** gelesen —
  die pseudonymisierte Antwort entsteht durch `netz_perf_salzen` aus demselben Dokument (dieselben Felder, derselbe Jeton),
  `stand` ist das md5 desselben Dokuments.
- **`netz_leitstand`** : Zeilen und Messungen per `array_append` statt jsonb-Verkettung (quadratisch) ; Träger je Funktion
  einmal.
- **`netz_motor_fakt_da`** : liest die Glocken aus der Lage des Laufs (`glocken`), wenn der Lauf sie mitgibt.
- **Lauf (`netz_motor_ticken`)** : ⓑ ruft `netz_motor_vorgang_oeffnen` nicht mehr für einen schon offen verfolgten Schritt
  (die Funktion gab null zurück, ohne zu schreiben) ; ⓒ Dossier per Karte statt Durchlauf ; Glocken einmal je Typ.

## Was der Schlüssel tut
- Garde (Server) : `coalesce((select value->>'netz:perf_1202' from public.app_config where key='read_from'),'') = 'an'`.
- **AUS** : der Lauf von gestern — ein Block, Uhr-Sperre `for update` (wartet), keine Zeile in `netz_perf_lauf`.
- **AN** :
  1. Uhr-Sperre `for update skip locked` : ein zweiter gleichzeitiger Aufruf antwortet `{lauf:'laeuft'}`, statt zu warten.
  2. **Budget 2 s je Scheibe** : beim nächsten Element über dem Budget hält die Scheibe an, merkt sich Phase, Position, die
     beim Phasenbeginn **eingefrorene Liste**, die Zähler und **Uhrzeit und Tag des Laufs** (`netz_perf_lauf`) und antwortet
     `{lauf:'teil'}` ; die nächste Scheibe macht beim selben Element weiter. Jede Scheibe ist eine eigene Transaktion : keine
     Zeilensperre hält länger als eine Scheibe.
  3. Eine wartende Aktion, die eine Entscheidung der Leitung gerade sperrt, wird nicht abgewartet (`skip locked`) : sie
     bleibt `wartet` für den nächsten Lauf.
- **Warum das Ergebnis gleich bleibt** : ein Lauf in N Scheiben IST der Lauf von gestern, zerschnitten — gleiche Listen
  (der Cursor von gestern, beim Phasenbeginn festgehalten), gleiche Reihenfolge, gleiche Deckel (`max_aktionen_pro_lauf`,
  `max_glocken_pro_lauf`, GF-Einheit, `max_glocken_pro_empfaenger_tag`, R3a-Glättung C, §7 Schutz), gleiche Zeitstempel
  (`netz_perf_jetzt()` / `netz_perf_heute()` geben in der Transaktion der Scheibe die Zeit des Laufbeginns). Banc ④ : vier
  Tage, zwei Kopien derselben Welt, Budget 1 ms → Gesten, Schritte, Glocken identisch.
- **Was abweichen kann (gesagt, nicht versteckt)** : eine gleichzeitige Schreibung zwischen zwei Scheiben sieht die nächste
  Scheibe (wie gestern eine gleichzeitige Schreibung während des Laufs, READ COMMITTED) ; ein Lauf, der länger als eine
  Stunde liegen bleibt oder über Mitternacht (Berlin) ginge, wird nicht fortgesetzt — der nächste beginnt neu (alles ist
  über Schlüssel idempotent).

## Sperren
Der Lauf liest `app_state` nur (AccessShare), schreibt keine Tabelle, die eine Benutzeranfrage massenhaft schreibt, legt
keinen Trigger an. Schreibsperren : `netz_motor_uhr`, `netz_motor_aktionen`, `netz_motor_vorgaenge`, `notifications` (nur
durch `notification_upsert`, die bestehende Tür), mit AN `netz_perf_lauf`. Banc ⑥.

## Einschalten (M3, nach GO)
```sql
update public.app_config set value = value || '{"netz:perf_1202": "an"}'::jsonb where key = 'read_from';
select cron.schedule('netz-perf-weiter', '* * * * *', $$select public.netz_perf_weiter()$$);
```
Der 15-Minuten-Job `netz-motor` bleibt. `netz_perf_weiter()` setzt nur einen begonnenen Lauf fort (sonst `{lauf:'nichts'}`,
ohne etwas anderes zu lesen) ; mit dem Schlüssel AUS tut es nichts.

## Ausschalten
`netz:perf_1202` entfernen (oder ≠ "an"), Job `netz-perf-weiter` entfernen. Ein halb fertiger Lauf wird verworfen (der
nächste Lauf von gestern beginnt von vorn).

## Objekte
Neu : Tabelle `netz_perf_lauf` (eine Zeile, RLS, nur service_role), `netz_perf_jetzt()`, `netz_perf_heute()`,
`netz_perf_weiter()`, `netz_perf_salzen(jsonb, text)` (service_role). Neu definiert (gleiche Signaturen und Rechte) :
`netz_motor_ticken`, `netz_motor_aktion_anlegen`, `netz_motor_vorgang_oeffnen`, `netz_motor_ausfuehren`,
`netz_zwilling_verlauf`, `netz_zwilling_verlauf_roh`, `netz_motor_fakt_da`, `netz_leitstand`. Weiterhin **28** Funktionen
`netz_motor_%`. Inversen geben die Körper von gestern Byte für Byte zurück (Tabelle und `netz_perf_*` bleiben, träge).

## Gemessen
Siehe Bericht des Loses und die Zeilen `[perf]` des Bancs.


<!-- ===== SOURCE : docs/schalter/netz-qe-saisie-1202.md ===== -->

## Source : `docs/schalter/netz-qe-saisie-1202.md`

# Schalter `netz:qe_saisie_1202` (Server) — die Q-E-Erfassung per Code

02.12.2026, M9, Los „netz-qe-saisie“. Migration `20261202000100_netz_qe_saisie.sql`. Standard **AUS** (Schlüssel fehlt in `read_from`).

## Warum
Schriftliche Entscheidung der Inhaberin (02.12, über M3): „Je ne veux pas saisir la fiche Q-E à la main. Fais-la créer par code,
exactement comme dans SAISIE-QE-QR.md, partie Q-E seulement, avec les ids qm_jahresbewertung, projekt_wochenstatus,
altfall_klaerung, ausschreibung_angebot, steuer_finanzamt.“

Die Migration legt **nichts** an. Sie bringt eine Funktion, `public.netz_qe_saisie_1202()`, die die **Inhaberin selbst** mit **einem
Klick** am Bildschirm aufruft (Abläufe › „Q-E anlegen“, ihr eigenes Konto), solange der Schlüssel „an“ ist. Niemand ruft sie im
Namen eines anderen auf. Die Funktion schreibt **über die Türen der Bildschirme**, unverändert aufgerufen:

| Bildschirm-Geste | Server-Tür | Was |
|---|---|---|
| Stamm › Aufgaben › „Aufgabe anlegen“ → „Speichern“ | `tagesbericht_stamm_schreiben` | eine `thema`-Op je Aufgabe, neue Id, Position = letzte + 1, gültig ab 01.12.2026, kein Ende |
| Aufgabe › „Frist festlegen“ → „Frist speichern“ | `tagesbericht_frist_schreiben` | `{ thema_id, regel }`, gültig ab = heute (wie der Bildschirm) |
| Abläufe › „Neuer Ablauf“ / „Bearbeiten“ → „Speichern“ | `tagesbericht_ablauf_schreiben` | Version 1 (neu) bzw. Version + 1 (Ergänzung), `geaendert_von` = die Leitung |

Prüfungen, Versionen, Konflikte (PT409) und Rechte sind also die der Bildschirme. Laufende Abläufe behalten ihre eingefrorene Kopie
(`state:ketten`, `ablaufKopie`): keine Zeile von `app_state` wird berührt.

## Was geschrieben wird (SAISIE-QE-QR §2, §3, §4)
- **§2 Aufgaben (12)**
  - `projekt_altlasten_steuer`, Positionen 7–12: „Steuerbescheide prüfen und Einspruchsfristen überwachen“, „Steuervorauszahlungen und
    Steuertermine überwachen“, „Altfälle-Liste führen und nachverfolgen“, „Projekt-Statusbericht an die Geschäftsführung“,
    „SPEZIALE AUFGABEN“, „SONSTIGES“.
  - `ausschreibung_qm`, Positionen 6–11: „Vergabeportale und Ausschreibungen sichten“, „Eignungsnachweise und Präqualifikation für
    Auftraggeber aktuell halten“, „Angebotsunterlagen zusammenstellen und Abgabefristen überwachen“, „Jährliche QM-Bewertung
    (Management-Review)“, „SPEZIALE AUFGABEN“, „SONSTIGES“.
  - Die Überschrift der SAISIE §2 sagt „11 Aufgaben neuves“; gezählt sind es 6 + 6 = 12 (SAISIE §9: danach 12 bzw. 11 aktuelle).
- **§2 Fristen (5)** — nur wenn `tagesbericht:fristen` „an“ ist (sonst gibt es den Knopf am Bildschirm nicht; gezählt als
  `fristen_aus`, nichts gesetzt; ein späterer Aufruf mit Fristen „an“ setzt sie):
  - `projekt_altlasten_steuer` 9: monatlich am 15. · 10: wöchentlich am Freitag
  - `ausschreibung_qm` 6: wöchentlich am Montag · 7: quartalsweise, 1. Monat, Tag 15 · 9: jährlich am 15.01.
- **§3 Abläufe (5)**, unter genau diesen Ids, Name = der lange Name der SAISIE, Version 1, ohne Anker:
  - E1 `ausschreibung_angebot` (6 Schritte) · E2 `qm_jahresbewertung` (4) · E3 `steuer_finanzamt` (5) · E4 `altfall_klaerung` (3) ·
    E5 `projekt_wochenstatus` (3).
  - Der Umweg „erst kurzer Name, dann langer Name“ der SAISIE dient am Bildschirm nur dazu, die Id aus dem Namen zu ziehen; hier ist
    die Id gegeben. Ergebnis gleich (Id kurz, Name lang), nur Version 1 statt 2.
- **§4 Ergänzungen (3)**, immer an **letzter** Stelle, die bestehenden Schritte unverändert (Anker inklusive) → neue Version:
  - X1 `neue_baustelle` Schritt 7 · X2 `jahresabschluss` Schritt 6 · X3 `nichtkonformitaet` Schritt 5.

**Nicht geschrieben:** §5 Q-R (annulliert), §6 Verbindungen (Los `m9/netz-liens-qe`, Schalter `netz:draht_qe_1202`), alle offenen Punkte.

## Idempotent, alles oder nichts
- Aufgabe vorhanden nach (Funktion, Titel), auch archiviert → übersprungen. Aufgabe mit einer Frist (aktiv oder entfernt) →
  übersprungen (eine von der Leitung entfernte Frist kommt nie zurück). Ablauf-Id vorhanden → übersprungen, nie überschrieben.
  X schon an letzter Stelle (gleiche Funktion, gleicher Titel) → übersprungen. **Zweiter Aufruf = keine Änderung.**
- Vorbedingungen (sonst **22023**, nichts geschrieben):
  - die Funktionen `projekt_altlasten_steuer`, `ausschreibung_qm`, `rechnungswesen`, `sicherung`, `qm`, `buchhaltung` existieren, nicht archiviert;
  - aktuelle Aufgaben ohne die der Liste: **6** (`projekt_altlasten_steuer`) und **5** (`ausschreibung_qm`) — SAISIE §2 „Avant de commencer“;
  - `neue_baustelle` / `jahresabschluss` / `nichtkonformitaet` existieren, nicht archiviert, mit **6 / 5 / 4** Schritten — SAISIE §4.

### Grenzen (Revue M3, 02.12)
- **(1) Wiederholung nach einer Stamm-Änderung blockiert.** Ändert die Leitung nach dem ersten Klick den Stamm einer der zwei
  Funktionen (eine weitere aktuelle Aufgabe außerhalb der Liste, oder eine der 6 / 5 alten beendet), stimmt die Zählung 6 / 5 nicht
  mehr: jeder weitere Klick antwortet **22023**, nichts geschrieben — auch für die Fristen, die noch fehlen (Fall `fristen_aus`).
  Dann die fehlenden Fristen am Bildschirm setzen („Frist festlegen“) oder M9 fragen; die Vorbedingung nie umgehen.
- **(2) Gleichnamige Aufgabe übersprungen.** Eine Aufgabe mit gleichem Titel in derselben Funktion — **auch archiviert** (z. B. ein
  altes „SONSTIGES“ oder „SPEZIALE AUFGABEN“) — gilt als vorhanden und wird nicht neu angelegt. Der Bildschirm zeigt deshalb immer
  `Aufgaben: n neu, m schon vorhanden` und beim ersten Klick, wenn `neu ≠ 12` oder `schon vorhanden > 0`, den orangen Hinweis
  **„Bitte prüfen“** (Stamm › Aufgaben kontrollieren).
- **(3) Anker auf archivierte Aufgabe.** Trägt ein bestehender Schritt von `neue_baustelle`, `jahresabschluss` oder
  `nichtkonformitaet` einen Anker (`aufgabe_id`) auf eine inzwischen **archivierte** Aufgabe, lehnt `tagesbericht_ablauf_schreiben`
  die neue Version ab (**22023**, „Aufgabe unbekannt, archiviert oder einer anderen Funktion“): alles oder nichts, nichts geschrieben.
  Vorher am Bildschirm „Bearbeiten“ → „Verknüpfung lösen“ → „Speichern“, dann erneut klicken.
- **(5) `gueltig_ab` nicht gefiltert.** Die Zählung 6 / 5 nimmt jede nicht archivierte Aufgabe ohne abgelaufenes Ende — auch eine,
  die erst **in der Zukunft** beginnt (`gueltig_ab > heute`), wie die Liste „aktuell“ des Stamm-Bildschirms. Eine vorab angelegte
  künftige Aufgabe zählt also mit (→ 22023).

## Schalter
- Schlüssel `netz:qe_saisie_1202`, **Server und Client** (gleicher Name):
  - **Server** (`netz_qe_saisie_an`, `ETAT-CIBLE.json`): AUS (fehlt, „aus“, jeder andere Wert als „an“) → `netz_qe_saisie_1202()`
    antwortet **55000** vor jedem anderen Lesen; nichts gelesen, nichts geschrieben. AN → Leitung
    (`tagesbericht_ablauf_konto() = 'leitung'`, also `tagesbericht:modul`, `tagesbericht:ablauf`, sonder.vollzugriff), sonst **42501**.
    Rechte: EXECUTE `authenticated`, `service_role`; nie `anon`. SECURITY DEFINER, `search_path = ''`.
  - **Client** (`qeSaisieAn` in `src/modules/tagesbericht/schalter.js`, über `schalterAn`; `ETAT-CIBLE.md`): AUS → das Abläufe-Register
    wie gestern, Byte für Byte, **keine** Anfrage. AN → für die Leitung (die Team-Ansicht ist nur für sie montiert, wie
    `darfEntscheiden`) **ein** Knopf über den Ablaufvorlagen: „Q-E anlegen (12 Aufgaben, 5 Abläufe, 3 Ergänzungen)“.
- Wie jeder `netz:*`-Schlüssel lässt „an“ die Inversen des Netzes ablehnen (55000): **nach dem Klick wieder „aus“**.

## Der Knopf
1. Klick → Bestätigung (Text, „Ja, Q-E anlegen“ / „Abbrechen“ — das Muster von „Nicht mehr verfolgen“); „Abbrechen“ ruft nichts.
2. „Ja, Q-E anlegen“ → **ein** Aufruf `netz_qe_saisie_1202()` ohne Argumente (Dépôt `ablaufRepository.qeAnlegen`).
3. Ergebnis: `Aufgaben: n neu, m schon vorhanden` · `Abläufe: …` · `Ergänzungen: …` · `Fristen: …` (oder „Fristen nicht angelegt,
   weil die Fristen ausgeschaltet sind — nach dem Einschalten noch einmal klicken“). Beim ersten Klick, wenn `Aufgaben neu ≠ 12` oder
   `schon vorhanden > 0`: oranger Hinweis „Bitte prüfen“ (`kf-chip orange` in `tb-hinweis`), siehe Grenze (2).
4. Fehler in Klartext: 55000 „Die Q-E-Erfassung ist ausgeschaltet. Es wurde nichts geschrieben.“ · 42501 „Keine Berechtigung — nur
   die Geschäftsführung kann Q-E anlegen. Es wurde nichts geschrieben.“ · 22023 „Voraussetzungen nicht erfüllt — es wurde nichts
   geschrieben. (Ursache)“ · sonst „Q-E nicht angelegt — bitte erneut versuchen.“ Der Knopf bleibt.
5. Danach: „Q-E angelegt“, deaktiviert — gelesen aus der (idempotenten) Antwort des Servers selbst, keine neue Lese-Anfrage. Nach
   einem Neuladen erscheint der Knopf wieder (solange der Schlüssel an ist); ein zweiter Klick ändert nichts und zeigt „schon
   vorhanden“ → „Q-E angelegt“, ohne „Bitte prüfen“ (der Hinweis gilt nur für den ersten Aufruf, der etwas geschrieben hat). Danach wird die Liste der Ablaufvorlagen mit der bestehenden Lesung neu geladen.
- Nur Klassen des Bildschirms (`tb-ablauf`, `tb-ablauf-aktion`, `tb-knopf`, `tb-hinweis`, `tb-fehler`, `kf-chip orange`); kein CSS.

## Setzen — genaue Geste: Schlüssel an → die Inhaberin klickt einmal → Schlüssel aus
(« clé an → la propriétaire clique une fois → clé aus » ; kein Aufruf im Namen eines anderen Kontos.)
Staging zuerst, dann Prod (getrennter GO).
1. (M3) Migration einspielen (`20261202000100_netz_qe_saisie.sql`); Client mit dem Knopf ausliefern. Beides schreibt nichts.
2. (M3) Prüfen: `select value->>'tagesbericht:ablauf', value->>'tagesbericht:fristen' from public.app_config where key = 'read_from';`
   (`tagesbericht:ablauf` muss „an“ sein; ist `tagesbericht:fristen` nicht „an“, kommen die 5 Fristen später, siehe Schritt 6).
3. (M3) Schlüssel an:
   `update public.app_config set value = value || '{"netz:qe_saisie_1202":"an"}'::jsonb where key = 'read_from';`
4. (Inhaberin) Tagesberichte · Team → Abläufe → „Q-E anlegen (12 Aufgaben, 5 Abläufe, 3 Ergänzungen)“ → „Ja, Q-E anlegen“, **einmal**.
   Erwartet: `Aufgaben: 12 neu, 0 schon vorhanden`, `Abläufe: 5 neu`, `Ergänzungen: 3 neu`, `Fristen: 5 neu` (oder „Fristen nicht
   angelegt …“, wenn `tagesbericht:fristen` aus ist), dann „Q-E angelegt“. „Bitte prüfen“ oder ein Fehler: nichts erzwingen, M9 melden.
5. (M3) Schlüssel aus:
   `update public.app_config set value = value || '{"netz:qe_saisie_1202":"aus"}'::jsonb where key = 'read_from';`
6. (Nur wenn die Fristen in Schritt 4 nicht angelegt wurden) nach dem Einschalten von `tagesbericht:fristen`: Schritte 3–5 wiederholen;
   Ergebnis `Fristen: 5 neu`, alles andere „schon vorhanden“ (Grenze (1) beachten).
7. Kontrolle (SAISIE §9): Stamm zeigt 12 bzw. 11 aktuelle Aufgaben; 5 neue Abläufe; `neue_baustelle` 7, `jahresabschluss` 6,
   `nichtkonformitaet` 5 Schritte. Danach können die Verbindungen S98, S99, F22, F23, F24 (`netz:draht_qe_1202`) aufgelöst werden.

## Offene Punkte — bewusst leer
- **P1** Ende des Großprojekts: kein „gültig bis“ für Aufgabe 10 von `projekt_altlasten_steuer`; QE2 (S99) später mit „Nein“ ausschalten.
- **P2** Abteilung für `projekt_altlasten_steuer` und `ausschreibung_qm`: keine gesetzt (nur die GF sieht sie, bis entschieden).
- **P5** Frist der Aufgabe 8 („Steuervorauszahlungen und Steuertermine überwachen“): die SAISIE sagt „NE PAS SAISIR“ und markiert
  keine der zwei Regeln (KSt quartalsweise 3. Monat Tag 3; GewSt quartalsweise 2. Monat Tag 8) als die erste → **keine Frist**.
- **Anker „fest“** für `steuer_finanzamt#5`: nicht gesetzt (kein Schritt bekommt eine `aufgabe_id`, wie ein „Neuer Ablauf“ am Bildschirm).
- P3, P4: gehören zu Q-R (annulliert), nicht berührt.

## Rückweg
- Inverse `supabase/rollback/20261202000100_netz_qe_saisie_inverse.sql` (nie automatisch): **55000**, solange der Schlüssel „an“ ist;
  entfernt nur die zwei Funktionen. **Keine Daten werden gelöscht oder geändert**: was geschrieben wurde, gilt als Erfassung der Leitung.
- Soll etwas zurück, macht die Leitung es am Bildschirm (archivieren, nie löschen):
  - Aufgaben: Aufgabe → „ab“ (Datum) → „Entfällt ab Datum“ → „Speichern“;
  - Fristen: „Frist entfernen“ (Regel archiviert, Erledigungen bleiben);
  - E1…E5: „Archivieren“;
  - X1…X3: „Bearbeiten“ → letzten Schritt entfernen → „Speichern“ (neue Version; laufende Abläufe behalten ihre Kopie).

## Bank
`src/lib/zwilling/__tests__/netz-qe-saisie-1202-pglite.test.js` — Basis rot (Funktion fehlt, QE-Verbindungen ohne Ziel/Quelle);
AUS = 55000 und Zustand bytegleich; Nicht-Leitung 42501; falsche Vorbedingungen 22023 ohne Schreiben; AN: 12 Aufgaben, 5 Fristen,
E1…E5, X1…X3 an letzter Stelle (neue Version), alles andere unverändert (Aufgaben, 45 Abläufe, `app_state`); zweiter Aufruf = keine
Änderung; `ablaufPruefen` für die 8 Modelle; `verdrahten` mit `drahtKatalog(true)`: S98, S99, F22, F23, F24 ohne
`draht_ziel_unbekannt` / `draht_quelle_unbekannt`; keine Personennamen; Rechte, Form und Inverse.
- `src/modules/tagesbericht/__tests__/netz-qe-saisie-knopf.test.jsx` — Schlüssel AUS: Abläufe bytegleich, kein Aufruf; AN + Leitung:
  der Knopf; AN ohne Leitung: nichts; Schlüssel in ETAT-CIBLE.md / .json.
- `src/modules/tagesbericht/__tests__/netz-qe-saisie-klick.test.jsx` — Klick → Bestätigung → ein Aufruf → Ergebnis → „Q-E angelegt“;
  Fristen aus; „Bitte prüfen“; Fehlertexte; Dépôt `rpc("netz_qe_saisie_1202", {})`.
- `src/modules/tagesbericht/__tests__/netz-qe-saisie-320-browser.test.js` — Chromium, 320 px: kein waagrechtes Scrollen (Knopf,
  Bestätigung, Ergebnis mit „Bitte prüfen“).


<!-- ===== SOURCE : docs/schalter/netz-schutz-erweitert-1202.md ===== -->

## Source : `docs/schalter/netz-schutz-erweitert-1202.md`

# Schalter `netz:schutz_erweitert_1202` (Server) und `netz:schutz_liste_1202` (Client) — Schutz §7 durch ausdrückliche Einstufung

02.12.2026, M9, Los „netz-schutz-erweitert“ (Auftrag und Entscheidung M3). Migration `20261202000480_netz_schutz_erweitert.sql`,
Inverse `supabase/rollback/20261202000480_netz_schutz_erweitert_inverse.sql`. Beide Schlüssel Standard **AUS**.
**Voraussetzung (blockierend)** für das nächste Los („netz-echt-anwenden“), das die Standardstufe auf 3 setzt.

## Warum
Entscheidung der Inhaberin: „Stufe 3 überall, Schutz auf Stufe 1“. Die Relecture von M3 hat gezeigt, dass eine Wortliste nie
vollständig ist (65 von 112 realistischen §7-Bezeichnungen blieben ohne Schutz). **Entscheidung M3 (Grundsatzwechsel):** Stufe 3
gibt es **nur** für Elemente, die **ausdrücklich als „frei“ eingestuft** sind. Jedes nicht eingestufte Element — heute oder
künftig — bleibt auf Stufe 1 und heißt „neu — noch nicht eingestuft“.

## Migration 000480 bearbeitet (nicht 000490)
000480 ist nicht eingespielt. Eine Datei, ein Schlüssel, ein Inverses; kein Zwischenkörper von `netz_motor_schutz`, der nur
existierte, um ersetzt zu werden; M3 prüft eine Datei.

## Server: `netz:schutz_erweitert_1202`
Wächter (kanonisch T12): `coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an'`.

- **AUS** (fehlt / jeder Wert außer „an“): `netz_motor_schutz` = Ergebnis von 20261201003500, `netz_motor_stufe` = Ergebnis von
  20261201001300 (Banc (A): jedes Element, jede Bezeichnung, jede Aktion gleich; kein `darf_3` in der Antwort).
- **AN**: Kategorie = die **strengste** aus
  1. der Tabelle `netz_schutz_klassen` und
  2. der erweiterten Wortliste `netz_schutz_wortliste(text)` (doppelte Sicherung).

  | Tabelle | Wortliste | Ergebnis | Stufe |
  |---|---|---|---|
  | paie | beliebig | paie | 0 |
  | beliebig | paie | paie | 0 |
  | frei | §7-Wort | Kategorie der Wörter | ≤ 1 |
  | frei | nichts | **null** | **3 möglich** (`darf_3`) |
  | Schutzkategorie | nichts | Kategorie (`unumkehrbar` → `irreversibel`) | ≤ 1 |
  | **nicht eingestuft** | nichts | **`neu`** | ≤ 1 |

  Ein Geste (Ablauf, Nr., Signal) braucht **jeden** gegebenen Gegenstand eingestuft: **das Ablauf immer** (auch mit Nr.), den
  Schritt (mit Nr.) und das Signal; die strengste Kategorie gewinnt, ein nicht (oder nicht mehr) eingestufter Gegenstand gibt
  „neu“ (Relecture M3, F1: ein „frei“-Schritt in einem Lohn-Ablauf bleibt Lohn, Stufe 0). `schutz_extra` (Einstellung + die 5 Einträge des Loses beim Lesen) bleibt davor („extra“).
- Für das nächste Los: `netz_schutz_klasse(art, element)` (Eintrag oder null), `netz_schutz_darf_3(ablauf, nr, signal)`
  (wahr nur unter AN, für „frei“ ohne §7-Wort), `netz_motor_stufe(…)` gibt unter AN zusätzlich `darf_3` zurück.

## Tabelle `netz_schutz_klassen`
`(art ablauf|schritt|signal, element)` → `kategorie` (paie, person, signatur, kunde, geld, plan, unumkehrbar, frei), `version`,
`grund`, `geaendert_am`, `geaendert_von`, **`fingerabdruck`** (Relecture M3, F2). Auslöser: Version + 1 bei jeder Änderung, Art/Element unveränderlich, **jede Schreibung**
als Zeile in `netz_schutz_klassen_verlauf` (Quelle `migration` / `leitung`, alte und neue Kategorie, Wer, Wann, Grund).
RLS an, keine Policy, keine Rechte für anon/authenticated (Lesen der Leitung über `netz_schutz_einstufung()`).

### Fingerabdruck (Relecture M3, F2)
Die Klasse hängt an der **Stelle** (`ablauf#nr`), aber `tagesbericht_ablauf_schreiben` nummeriert die Schritte 1..n neu: ein
eingefügter Schritt hätte das „frei“ seiner Stelle geerbt. Darum trägt jede Zeile den Fingerabdruck des eingestuften Modells:
- Schritt: `md5(funktion_id || '|' || titel)` des Schritts an dieser Stelle in `tagesbericht_ablaeufe`;
- Ablauf: `md5(name)`; Signale: keiner (sie behalten ihren Schlüssel; Prüfung `netz_schutz_klassen_fingerabdruck_check`).

Stimmt der lebende Fingerabdruck nicht mit dem gespeicherten überein (Schritt eingefügt, verschoben, umbenannt, andere
Funktion; Ablauf umbenannt; Modell fehlt), gilt das Element als **„neu“** (≤ 1), bis die Leitung es neu einstuft
(`netz_schutz_einstufen` nimmt den Fingerabdruck vom **lebenden** Modell; ein Element ohne lebendes Modell: 22023). Die
lebenden Fingerabdrücke berechnet `netz_schutz_cache()` mit **einer** Lesung der Modelle pro Anweisung (keine Abfrage pro
Element; Zähler `josan.netz_schutz_modell_lesungen`); eine Schreibung auf `tagesbericht_ablaeufe` in derselben Transaktion
erzwingt das Neulesen. Die Vorbelegung trägt die Fingerabdrücke der Modelle Prod 28.11 und Q-E (Titel **genau** wie in
`20261202000100_netz_qe_saisie.sql`, X1–X3 als Schritt 7 / 6 / 5): solange die Q-E-Modelle fehlen oder anders angelegt
werden, bleiben ihre Elemente „neu“ (sichere Richtung). Ein umbenanntes Ablauf schickt wegen F1 auch alle seine Schritte auf
„neu“ (eine Einstufung des Ablaufs genügt, sie zurückzuholen).

### Vorbelegung (von Hand, Element für Element; `src/lib/zwilling/__tests__/fixtures/netz-schutz-klassen-1202.json`)
53 Abläufe (Prod 28.11 + Q-E E1–E5), 251 Schritte (227 + 21 Q-E + X1–X3), 185 Signale (Katalog der Verbindungen inkl.
S98/S99/F22/F23/F24, `ende:<Ablauf>` = Klasse des Ablaufs, `schritt:<Ablauf>#n` = Klasse des Schritts).

| | paie | plan | person | signatur | kunde | geld | unumkehrbar | frei |
|---|---|---|---|---|---|---|---|---|
| Ablauf (53) | 14 | 12 | 3 | 2 | 11 | 7 | 1 | 3 |
| Schritt (251) | 29 | 36 | 16 | 12 | 41 | 77 | 3 | 37 |
| Signal (185) | 23 | 40 | 17 | 5 | 34 | 38 | 1 | 27 |

Regeln: „frei“ nur, wenn das Element klar keine der Kategorien berührt; im Zweifel die Schutzkategorie. Korrekturen der
Relecture M3: `nachweis_ablauf#2` plan, `#3` person; `altfall_klaerung#3` unumkehrbar; `sicherungsplan#2` signatur
(Vier-Augen-Freigabe), `#3` unumkehrbar (Betra-Antrag); `arbeitsunfall#1` plan, `#3` unumkehrbar (Unfallanzeige an die BG);
`projekt_controlling#2` paie (Ist-Stunden); `fuehrerschein_kontrolle#3` plan; `ende:ust_bwa` geld.

**Zweite Relecture M3 (R2) — „frei“ im Zweifel zur Schutzkategorie** (Grund in der Spalte `grund`, „R2: …“):

| Element | neu | Grund |
|---|---|---|
| `arbeitsunfall#2` | plan | Unfallort prüfen, Sicherung anpassen: der Einsatz ändert sich |
| `arbeitsunfall#4` | person | Unfall bewerten, Maßnahme kann den Mitarbeiter betreffen |
| `material_verlust#2` | geld | Ersatzmaterial sicherstellen = Einkauf, Kosten |
| `fahrzeug#1` | plan | Anmeldung, TÜV, Wartung terminieren: das Fahrzeug fehlt im Einsatz |
| `nachweis_ablauf#1` | person | Dokument beim Mitarbeiter anfordern (Personalnachweis) |
| `unterkunft#6` | plan | Mitarbeitern die Unterkunft mitteilen: Ort und Zeit des Einsatzes |
| `problem_baustelle#3` | person | Lösung umsetzen und dem meldenden Mitarbeiter antworten |
| `prozess_verbesserung#3` | signatur | QM-Freigabe der Vorlagen gilt als Unterschrift |
| `qm_jahresbewertung#4` | signatur | QM-Freigabe der Vorlagen gilt als Unterschrift |
| `projekt_controlling#5` | geld | Rentabilität an die Geschäftsführung: Finanzzahlen |
| `sicherungsplan#1` | kunde | Sicherungsplan: Grundlage der Anordnung, geht an Auftraggeber und Behörde |
| `glocke:bautagebuch_behinderung` | kunde | Behinderung nach VOB/B § 6: Anzeige an den Auftraggeber |
| `glocke:dokument_angefordert` | person | Dokument beim Mitarbeiter angefordert |
| `glocke:material_rueckgabe_pruefung` | geld | Rückgabe prüfen: Verlust, Ersatz oder Einbehalt |
| `regel:kontrolle_offen` | person | Baustellenkontrolle: Feststellungen zu Mitarbeitern, Unterschriften offen |
| `schritt:arbeitsunfall#4` | person | wie der Schritt |

Nach F1 + R2 dürfen von den Abläufen und Schritten nur noch `problem_baustelle`, `prozess_verbesserung` (Abläufe) und
`problem_baustelle#1/#2`, `prozess_verbesserung#1/#2`, `qm_jahresbewertung#2` auf Stufe 3 (Banc (B), Liste von Hand).
**„frei“-Abläufe**: `problem_baustelle`, `prozess_verbesserung`, `qm_jahresbewertung`. Die frei-Schritte und -Signale stehen in
der Fixture; davon fängt die Wortliste einige trotzdem (Banc (B), Liste `FREI_MOTS`: z. B. `materialbestellung#1/#3` über den
Ablaufnamen, `qm_jahresbewertung#1/#3` über die Funktion `ausschreibung_qm`, `unterkunft_einzug#2` über `rechnung_unterkunft`).

## Wortliste (doppelte Sicherung) — neu gegenüber dem ersten Entwurf
Text nach `lower()`, ä→ae, ö→oe, ü→ue, ß→ss, zusätzlich Ä/Ö/Ü; Groß/Klein und ae/oe/ue gleich. Reihenfolge paie > plan > person >
signatur > kunde > geld > irreversibel (paie gewinnt: Reisekosten, Mehrstunden auszahlen, Löhne überweisen).

| Kategorie | neue Wörter |
|---|---|
| paie | Löhne/Gehälter (`loehn`, `gehaelt`), eAU, LStA, SV, Sozialversicherung, DEÜV, Minijob, Pfändung, Zeiterfassung, Stunden (Ist-/Mehr-/Über-/Ü-Stunden, Stundennachweis/-liste/-prüfung, „Stunden bestätigen“ …), Überstd., Fehltage, Attest, Mutterschutz, Kurzarbeit, (Saison-)KUG, SOKA, Auslösung, Weihnachtsgeld, Verpflegungsmehraufwand/-pauschale, Reisekosten, Kilometergeld, VL/vermögenswirksam, Gratifikation, Provision, Mitarbeiter-/Arbeitgeberdarlehen, Brückentag, Gesundmeldung, Tarif(erhöhung, -vertrag …) |
| plan | Einsatztabelle, umplanen/Umplanung, einteilen, Disposition, Kalenderwoche, Schicht/Schichten (Wortanfang), Vertretung, Plan ändern/anpassen, Planänderung |
| person | Zeugnis, Befristung, Versetzung, Ermahnung, Aufhebungsvertrag, Arbeitserlaubnis/-genehmigung, Aufenthaltstitel |
| signatur | unterzeichnen, Gegenzeichnung, Vollmacht |
| kunde | Auftragsbestätigung, Bauherr, Gutschrift, `mahn` (Mahnlauf, Mahnwesen, anmahnen), Inkasso, Leistungsverzeichnis, Leistungsnachweis, LN, Reklamation, Aufmaß |
| geld | Lastschrift, SEPA, Bürgschaft/Aval, USt/UStVA/Voranmeldung, ELSTER, BWA, Skonto, Kasse, Rückforderung, Zahllauf, Beitrag, Darlehen, Gebühr |
| irreversibel | Unfallanzeige, Betra-Antrag |

**Fehlalarme behoben** (Wortgrenzen/Ausschlüsse): Ferienunterkunft (`ferien` nicht vor wohnung/haus/unterkunft/park/anlage),
Massenbilanz (`bilanz` nicht nach massen/energie/öko/stoff/CO2-), Steuergerät/Steuerkabel/Steuerventil (`steuer` nicht vor
gerät, ventil, kabel, einheit, leitung, schrank, spannung, signal …), Auslagerung (`auslage` nicht vor `rung`).
**Bewusst behalten** (Fehlalarme von gestern, schon unter AUS geschützt, sichere Richtung, AN nimmt nichts weg): „Krankenhaus“,
„Kranketten“, „Berechnung“, „Massenberechnung“, „(Geräte-)Einstellung“, „kostenlos“, „Kundendienst“, „ankündigen“.

## Aufwand (M3 Vorbehalt 8)
`netz_schutz_cache()` liest `read_from` **einmal** und die Tabelle **einmal** pro Anweisung (ein Lauf von `netz_motor_ticken`
= eine Anweisung) und legt beides in transaktionslokale Einstellungen (`set_config(…, true)`; Tabelle: eine Einstellung pro
Zeile, Schlüssel `md5(art:element)`). Der Stempel (Zeitpunkt der Anweisung + Schreibzähler der Transaktion auf `app_config`
und auf der Tabelle) erzwingt ein Neulesen nach jeder Schreibung in derselben Transaktion. Banc (C): 1956 Stufen-Aufrufe
(489 Elemente × 4 Aktionen) = **1** Lesung von `app_config`, **1** der Tabelle (Basis: 3912 Lesungen von `app_config`).

## Bildschirm „Steuerung des Netzes“ — Client-Schlüssel `netz:schutz_liste_1202`
- **„Einstufung“** (neu, zugeklappt, vor „Automatisch ohne Schutz“): liest beim Aufklappen `netz_schutz_einstufung()`
  (Wächter der Steuerung: 42501 / 55000) — die lebenden, **nicht eingestuften** Elemente (Abläufe, Schritte 1–99, Signale der
  letzten 28 Tage; auch Zeilen mit veraltetem Fingerabdruck: „Modell geändert seit der Einstufung (vorher: …)“, mit ihrer
  Version), je „neu — noch nicht eingestuft“, danach die als **„frei“** eingestuften („eingestuft: frei (automatisch)“), damit
  die Leitung sie auf eine Schutzkategorie **herabstufen** kann (ohne Rückfrage; „frei“ steht bei ihnen nicht zur Wahl);
  dazu „Schutz jetzt: …“ (Wortliste oder Ablauf), und eine Kategorie-Auswahl (JosanWahl, kein natives `<select>`).
  Kopf: „Einstufung (n offen · m frei)“. „Einstufen“ schreibt **ein** Element über `netz_schutz_einstufen(art, element,
  kategorie, version, bestätigt, grund)`: nur Leitung (`netz_steuerung_leitung()`, sonst 42501), **55000 wenn
  `netz:schutz_erweitert_1202` AUS**, Version (sonst PT409; zwei gleichzeitige Erst-Einstufungen: die zweite stößt auf den
  Schlüssel, 23505 → **PT409**), Fingerabdruck vom lebenden Modell, Spur. **„frei“** verlangt einen Bestätigungsschritt:
  „„frei“ heißt: Dieses Element läuft danach automatisch (Stufe 3), ohne Vorschlag und ohne Rückfrage. Wirklich als „frei“
  einstufen?“ — der Server lehnt „frei“ ohne `p_bestaetigt = true` ab (22023).
- **„Automatisch ohne Schutz“** bleibt: unter AN nur noch frei-Elemente ohne §7-Wort auf Stufe ≥ 2.
- Nur vorhandene Klassen, keine CSS-Änderung; Chromium 320/375/1024 px ohne Überlauf. **AUS: das Bild von gestern, Byte für
  Byte, kein Aufruf.** In der Steuerung zeigt ein „neu“-Element „max. Stufe 1 (Schutz: neu — noch nicht eingestuft)“.

## Einschalten
Erst `netz:schutz_erweitert_1202` = „an“ (GO M3), dann die Leitung stuft die offenen Elemente ein, **dann** das Los
„Standardstufe 3“. `netz:schutz_liste_1202` = „an“ für die Leitung. Wie jeder `netz:*`-Schlüssel lässt „an“ die Inversen des
Netzes ablehnen (55000).

## Zurück
- Schlüssel `netz:schutz_erweitert_1202` auf „aus“: sofort Klassifizierer und Stufe von gestern; die Tabelle bleibt, wirkungslos.
- Inverse (nur M3, von Hand): 55000, solange ein `netz:*`-Schlüssel „an“ ist; danach Körper von 003500 (`netz_motor_schutz`) und
  001300 (`netz_motor_stufe`) Byte für Byte, gleiche Rechte; die neuen Funktionen entfernt. Tabelle (mit `fingerabdruck`), Verlauf und Spur-Auslöser
  bleiben (keine Daten gelöscht). Vor dem Inversen von 003500 spielen.

## Bancs
- `src/lib/zwilling/__tests__/netz-schutz-erweitert-1202-pglite.test.js` — (T) Tabelle = Fixture, Spur, RLS; (G) schutz_extra;
  (A) AUS = 003500/001300; (B) goldene Liste (489 Elemente); (E) Relecture M3 (112 + 34, Fixtures
  `netz-schutz-relecture-1202-labels.json` / `-l2.json` unverändert); (N) nicht eingestuft ⇒ 1; (R) Wortliste + frei ⇒ 1, paie ⇒ 0;
  (P) paie ⇒ 0; (D3) frei ⇒ 3; (F) AN nimmt nichts weg; (K) Einstufung (Rechte, Bestätigung, Version, Spur, „frei“ gelistet,
  Herabstufen ohne Rückfrage, 23505 → PT409); (C) Cache (1 Lesung app_config, 1 Tabelle, 1 Modelle für 1956 Stufen);
  (H) Liste; (I) Objekte; (J) Inverses. Relecture M3: (F1) die 29 Schritte und 352 Starts von M3 ⇒ nie `darf_3`, jeder
  Schritt eines Lohn-Ablaufs ⇒ 0, jedes geschützte Ablauf × jedes Signal (18 500) ⇒ nie `darf_3`; (F2) Einfügen (die drei
  Titel von M3), am Ende, Vertauschen, Umbenennen, andere Funktion, Ablauf umbenannt ⇒ „neu“, Einstufen ⇒ Klasse zurück;
  Fingerabdrücke der Vorbelegung = Modelle, Q-E-Titel = 000100; (R2) die 16 Umstufungen.
- `src/modules/tagesbericht/__tests__/netz-schutz-einstufung-1202.test.jsx` (AUS Byte für Byte, AN zugeklappt, Zeilen, Texte),
  `netz-schutz-einstufung-1202-schreiben.test.jsx` (eine Lesung, ein Aufruf, Bestätigung „frei“, Fehler in Worten),
  `netz-schutz-einstufung-1202-browser.test.js` (Chromium 320/375/1024 px). Weiter: `netz-schutz-liste-1202*`.

## Zusammen mit der Entscheidung vom 02.12 (Los „netz-echt-anwenden“, 20261202000500/000510) — Klartext
Die Standardstufe 3 der Entscheidung gilt **nur** für Elemente, die in `netz_schutz_klassen` als **„frei“** eingestuft sind und
keinen §7-Begriff tragen (`darf_3`). **Jedes nicht eingestufte Element — vorhandenes oder künftiges — bleibt auf Stufe 1**
(„neu — noch nicht eingestuft“), ein §7-Treffer auf 1, Lohn auf 0. Ein **neu angelegtes** Ablauf (oder Schritt, oder Signal)
steht auf 1, bis die Leitung es im Block « Einstufung » als „frei“ einstuft (`netz_schutz_einstufen`, mit Bestätigung); ab
dann Stufe 3. « Automatisch ohne Schutz » (`netz_schutz_liste`) zeigt nur Elemente, die wirklich auf ≥ 2 stehen. Ohne diesen
Schlüssel (AUS) gilt die Entscheidung nicht: Standard 1, nichts auf 3 (000510 R6). Fiche: `netz-echt-anwenden-1202.md`.



<!-- ===== SOURCE : docs/schalter/netz-vorschlaege-folgen-1202.md ===== -->

## Source : `docs/schalter/netz-vorschlaege-folgen-1202.md`

# Schalter `netz:vorschlaege_folgen_1202` — Vorschläge folgen der wirksamen Stufe

02.12.2026, M9 (Los `m9/netz-vorschlaege-stufe3-1202`). Migration `20261202000900_netz_vorschlaege_folgen.sql`, Inverse
`supabase/rollback/20261202000900_netz_vorschlaege_folgen_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).

## Warum
Das Cockpit zeigte 54 Karten « Wartet auf dich », obwohl alles auf Stufe 3 steht (Lohn und « neu » auf 1). Drei Ursachen:
- **A** — der Motor betrachtet nur Vorschläge, die nach seinem echten Start (`echt_seit`) entstanden sind; der ältere
  Rückstand blieb liegen.
- **B** — für `melden` / `beenden` gab es keinen Ausführer, nur das « Ja » der Leitung.
- **C** — das Cockpit zählte die automatischen Gesten des Motors nicht.

## Was AN tut
Eine geplante Aufgabe von M3 (service_role) ruft `public.netz_vorschlaege_folgen()` auf — **Minuten 3, 18, 33, 48**,
versetzt zum Motor. Für jeden offenen Vorschlag, den der Motor nicht schon verfolgt, entscheidet derselbe Richter wie im
Motor: `netz_motor_stufe(aktion, ablauf_id, nr, quelle, false)` (Lohn über Tabelle **und** Wortliste).

| Fall | Ergebnis |
|---|---|
| Vom Motor selbst geschlossen/gestartet (echte ausgeführte Geste mit `vorschlag_id` = diese Zeile; bisher blieb sie « offen », nur ausgeblendet) — oder doppelt: eine echte, ausgeführte Motor-Geste mit derselben Aktion, demselben Ablauf, Schritt und Anlass | `stand = automatisch`, `automatisch_grund = motor_erledigt` (hat die Leitung die Geste bestätigt — `erledigt_von` = eine uuid —: `leitung_erledigt`), `automatisch_aktion` = diese Geste |
| Stufe < 3 (Lohn, `monatsabschluss_lohn`, nicht eingestuft « neu ») | bleibt ein Vorschlag für die Leitung |
| `melden` / `beenden` auf Stufe 3 | `stand = automatisch`, `automatisch_grund = stufe3` — **genau das, was das « Ja » tut**: kein Dossier, kein `state:ketten` |
| `starten` (Kalender) auf Stufe 3, Zeitraum vorbei | `stand = automatisch`, `automatisch_grund = periode_vorbei`; nichts wird gestartet |
| `starten` auf Stufe 3, Zeitraum läuft (oder kein Kalender) | eine Motor-Geste `starten:vorschlag:<id>` (`netz_motor_aktion_anlegen`), die der Motor beim nächsten Lauf ausführt; der Vorschlag verschwindet dann aus der Liste (`netz_motor_vorschlag_zu`) |

- Zeitraum: `netz_vorschlaege_periode_laeuft(quelle, anlass, heute)` vergleicht das Ende des Anlass (`2026-W49`,
  `2026-12`, `2026-Q4`, `2026-H2`, `2026`) mit dem laufenden Zeitraum (Berlin, `tagesbericht_heute()`); kein Kalender: null.
- **Höchstens 25 Schreibvorgänge und 100 Lesevorgänge pro Lauf**; der Rest kommt beim nächsten Lauf. Ein Vorschlag, der
  bleibt, rückt ans Ende der Warteschlange (`folgen_geprueft_am`) und blockiert sie nie. Teilindizes für die Suche nach
  ausgeführten Gesten (`netz_motor_aktionen_anlass_erledigt`) und für die Warteschlange
  (`tagesbericht_netz_vorschlaege_folgen`). CHECK: `stand = automatisch` ⇒ `automatisch_grund` gesetzt. Dauer jedes Laufs und Höchstwert in `netz_vorschlaege_folgen_uhr` (`dauer_ms`, `max_dauer_ms`,
  `letzte_zaehler`).
- Motor im Testmodus: `{ lauf: 'test' }`; Motor aus: `{ lauf: 'motor_aus' }` — nichts geschrieben.
- Kein Lohn-Code, keine Lohntabelle wird gelesen oder geschrieben (Banc ④).

## Cockpit (Client, dieselbe Schlüssel)
`netzVorschlaegeFolgenAn()` (zusätzlich zu `tagesbericht:netz`): das Cockpit liest `netz_automatik_heute()` (Leitung
allein, sonst 42501; AUS: 55000; der Berliner Tag als Zeitintervall) — `motor_heute` (nur **Starts** durch den Motor:
keine Erinnerung, keine Weitergabe, kein Schließen eines im Dossier erledigten Schritts — der zählt schon über das Dossier)
\+ `vorschlaege_heute` (`stufe3`) zählen in « erledigt »; `laeuft` (offene Schritte, die der Motor selbst begonnen hat,
`herkunft = motor`; Schritte eines Dossiers stehen schon in « Läuft gerade » und zählen nicht doppelt) erscheint in « Läuft gerade »: « 🤖 Das Netz verfolgt gerade selbst n Schritt(e) — es erinnert die
zuständige Stelle und meldet sich, wenn etwas hängt. » AUS: das Cockpit von gestern, Byte für Byte, kein neuer Aufruf.

## AUS
`netz_vorschlaege_folgen()` → `{ lauf: 'aus' }` vor jedem anderen Lesen; `netz_automatik_heute()` → 55000; die Tabelle
`tagesbericht_netz_vorschlaege` bleibt Byte für Byte (neue Spalten leer, `automatisch` nie geschrieben).

## Einschalten (M3, nach seiner unabhängigen Prüfung)
1. Migration 000900 einspielen.
2. `read_from` `netz:vorschlaege_folgen_1202` = « an ».
3. Geplante Aufgabe: `select public.netz_vorschlaege_folgen()` als service_role, Minuten 3,18,33,48.
4. Nach dem ersten Lauf: `netz_vorschlaege_folgen_uhr.letzte_zaehler` und `dauer_ms` ansehen.

Erwartung für die 57 offenen Zeilen vom 02.12, 20:18Z (die Leitung sah 53: 4 waren vom Motor schon geschlossen und nur
ausgeblendet; Banc `netz-vorschlaege-folgen-57-1202-pglite.test.js`, mit den 4 echten Motor-Gesten): 4 `motor_erledigt`,
29 `stufe3`, 3 `periode_vorbei`, 7 Starts durch den Motor, 14 bleiben (Lohn). Zwei Läufe (25 + 22), dann ein leerer Lauf.
Nach dem Motorlauf werden die ausgeführten Starts beim nächsten Lauf ebenfalls `motor_erledigt`.

## Zurück
Schlüssel AUS (sofort; bereits `automatisch` gesetzte Zeilen bleiben als Spur). Inverse: verweigert 55000 unter dem
Schlüssel; entfernt die 4 Funktionen; Spalten, Tabelle `netz_vorschlaege_folgen_uhr` und der erweiterte CHECK bleiben.

## Bancs
- `src/lib/zwilling/__tests__/netz-vorschlaege-folgen-1202-pglite.test.js` (AUS/Test, jeder Fall, Deckel 25, Lohn
  unverändert, « Ja » auf Lohn berührt kein Dossier, `netz_automatik_heute`, Rechte, Inverse).
- `src/lib/zwilling/__tests__/netz-vorschlaege-folgen-57-1202-pglite.test.js` (die 57 echten Zeilen, nur ids und
  ablauf_id, Anlass maskiert; Ergebnis je Zeile).


<!-- ===== SOURCE : docs/schalter/netz-qv-vorschlaege-1203.md ===== -->

## Source : `docs/schalter/netz-qv-vorschlaege-1203.md`

# Schalter `netz:qv_vorschlaege_1203` — Q-V für die Vorschläge des Netzes

03.12.2026, M9 (Los `m9/netz-qv-vorschlaege-1203`). Migration `20261203000050_netz_qv_vorschlaege.sql`, Inverse
`supabase/rollback/20261203000050_netz_qv_vorschlaege_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).

## Warum
`tagesbericht_netz_vorschlaege_lesen()` (20261201001200) prüfte nur die Tür des Moduls (`tagesbericht_ablauf_konto()`),
nicht die Leitung, und filterte nicht: jedes Büro-Konto konnte **alle** offenen Vorschläge lesen — der Anlass trägt ids
von Personen. Die Entscheidung Q-V vom 30.11 (Konzept §9): die GF sieht alles, die Einsatzleitung den Planungsteil, jede
Abteilung ihren Teil; gefiltert **auf dem Server**.

## Was AN tut
Dieselbe Funktion, dieselbe Signatur, dieselben Rechte, dieselben Felder in derselben Reihenfolge — nur gefiltert, nach
den Profilen von `netz_leitstand` (20261201002000: `aktuelle_rollen()`, `tagesbericht_funktion_abteilungen`,
`rolle_aus_drole('disposition', rolle)`):

| Konto | sieht |
|---|---|
| Leitung (GF, Administrator) | alles, Byte für Byte wie heute |
| Einsatzleitung | Vorschläge, deren Ablauf-Modell einen Schritt einer EL-Funktion hat; dazu die ihrer anderen Abteilungen |
| Abteilung | ein Schritt-Vorschlag (`nr` gesetzt), wenn dieser Schritt bei einer ihrer Funktionen liegt; ein Vorschlag für den ganzen Ablauf (`nr` leer), wenn das Modell einen Schritt bei ihr hat |
| Büro ohne Funktion | leere Liste (kein 42501: die Büro-Ansicht bricht nicht) |
| Mitarbeiter | 42501, wie heute |

Nichts wird geschrieben. Die Gesten « Ja » / « Nein » und das Cockpit bleiben bei der Leitung (unverändert). Das Cockpit
für Einsatzleitung und Abteilungen (nur lesen) ist **nicht** Teil dieses Loses: es liest Funktionen, die heute nur die
Leitung aufrufen darf (`netz_leitung_lesen`, Steuerung) — das wäre ein eigenes, größeres Los.

## AUS
Die Liste von heute, Byte für Byte, für jedes Konto.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel; gibt der Funktion den Körper von 20261201001200
zurück; entfernt `netz_qv_vorschlaege_an()`.

## Banc
`src/modules/tagesbericht/__tests__/netz-qv-vorschlaege-pglite.test.js`: ein Konto je Profil (GF, Einsatzleitung,
Abteilung Fuhrpark, Abteilung Verwaltung, Büro ohne Funktion, Mitarbeiter), was jedes sieht; AUS gleich; kein Anlass einer
anderen Abteilung; dieselben Felder und dieselbe Reihenfolge wie die GF; Rechte; Inverse.

## QV-2 (03.12, Review M3, nicht blockierend) — Migration `20261203000200_netz_qv_2.sql`
Inverse `supabase/rollback/20261203000200_netz_qv_2_inverse.sql` (verweigert 55000 unter dem Schlüssel; gibt den Körper von
20261203000050 Byte für Byte zurück; nie automatisch). Derselbe Schlüssel.
- **Nur `melden` trägt eine `nr`.** `starten` und `beenden` kommen **ohne** `nr`: für sie gilt die Regel « ganzer Ablauf »
  (das Modell hat einen Schritt bei einer Funktion der Abteilung). Der Kopf von 000050 (Z. 16–18) sagte « melden / beenden »:
  falsch, korrigiert im Kopf von 000200 (000050 ist gesetzt und wird nicht umgeschrieben).
- **Der Filter liest das AKTUELLE Modell** (`tagesbericht_ablaeufe.schritte`): ein noch offener `melden`-Vorschlag kann die
  Abteilung, die ihn sieht, wechseln, wenn das Modell umnummeriert wird oder der Schritt die Funktion wechselt.
- Die Schrittnummer im Modell wird über `::numeric` gelesen (vorher `::int`: eine als `1.0` gespeicherte `nr` brach die
  Lesung mit 22P02). Vergleich exakt: `1.0` = 1; `2.5` passt zu keinem Schritt. Banc ⑤ im selben Test.


<!-- ===== SOURCE : docs/schalter/zwilling-lernen-1203.md ===== -->

## Source : `docs/schalter/zwilling-lernen-1203.md`

# Schalter `zwilling:lernen_1203` — Das Netz lernt (Los L)

03.12.2026, M10 (Fenster 1, Branche `m10/zw-lernen-1203`, Basis fc3f77f57a = Prod). Spezifikation
`travail/M3/JUMEAU-SUITE-1203.md`, Fenster 1 (Plan von M3 bestätigt). **Nur Client**, keine Migration, kein neues RPC,
keine Zeile in `ETAT-CIBLE.json`. Standard AUS (Schlüssel fehlt).

## Was AN liefert — nur Vorschläge, nichts wird geschrieben
`lernenAn()` (« an », zusätzlich zu `tagesbericht:netz`) **und** Rolle Leitung (`lernenDarf` = derselbe Richter wie « Was
wäre, wenn? »: `istAdmin`) **und** die Messung (`zwilling:messung_1203` AN, `netz_messung(30)` gelesen). Dann zeigt das
Cockpit unter « 📏 So läuft es » die Karte « 🎓 Das Netz lernt »:

| Liste | Regel | Entwurf (an Los R) |
|---|---|---|
| (a) Fristen aus der Messung | Schritt mit **≥ 5** erledigten Fällen (`schritte[].n`), Median bekannt; vorgeschlagene Frist = Median, begrenzt auf 0–30 Werktage (Grenzen des Servers, Review M3 R4); nur wenn ≠ heutige Frist (Frist 0 und Median 0: nichts). Lohn-/Geld-Schritte: vorgeschlagen, markiert « 🔒 Lohn/Geld – nur Vorschlag, Leitung entscheidet » (Antwort M3 Nr. 3). Angezeigt: alte → neue Frist, Median, n, Zeitraum (Quelle: Messung). | `frist`, `beleg {median_wt, n, tage}`, `alt` |
| (b) Erinnern, wenn es oft zu spät wird | ≥ 5 Fälle mit Frist, < 80 % in der Frist → Erinnerung → Vertretung → Leitung. **Lohn/Geld: nur Erinnerung** (nie über den 1. Palier). | `eskalation` |
| (c) Könnte wandern (Hinweis) | `verschiebbareSchritte` (unten), ≥ 5 Fälle. | `traeger` (`alt` = einsatzleitung) |

Jeder Knopf ruft `entwurfOeffnen(entwurf)` (`zwillingEntwurf.js`): hört Los R zu (`zwilling:rejeu_reglage_1203`), öffnet es den
Entwurf zum Simulieren / Übernehmen / Verwerfen. Hört niemand zu: « Simulieren ist nicht verfügbar … Nichts wurde geändert. »
Kein Aufruf, kein Speicher, keine Schreibung. Messung nicht lesbar: « Die Messung konnte nicht gelesen werden — keine
Vorschläge. » (nie « alles in Ordnung »). Zu wenig gemessen: gesagt.

## Schutz (Lohn / Geld)
`schrittSchutz` vereinigt: die Schutzarten des Katalogs (`src/lib/zwilling/katalog.js`: paie, geld, person, signatur, kunde,
unumkehrbar), die Lohn-Funktion (id enthält « lohn »), Wörter (vorsichtig, im Zweifel geschützt) für Lohn, Geld und den
Wochenplan (« plan »). Gelesen werden nur Ablauf-/Schrittnamen und Funktions-ids — **keine Lohndaten**.

## `verschiebbareSchritte` (geteilt mit dem Entlastungs-Bildschirm, Los QV-2)
`verschiebbareSchritte({ modelle, funktionen, messung = null, von = "einsatzleitung", nach = ["sicherung", "fuhrpark_uebergabe"],
minFaelle = 5, max = 5 })` → `{ gelesen, liste, weitere }`. Ein Schritt ist Kandidat genau dann, wenn
1. sein Ablauf aktiv ist und der Schritt von `von` getragen wird;
2. `schrittSchutz` leer ist (kein Lohn, Geld, Wochenplan, Person, Unterschrift, Kunde, nicht umkehrbar);
3. eine aktive Zielfunktion aus `nach` passt: zuerst ein **Wort** im Schritttitel (`grund: "wort"`), sonst die Zielfunktion,
   die schon einen **anderen Schritt** desselben Ablaufs trägt, die nächste nach Nummer (`grund: "nachbar"`);
4. bei `minFaelle > 0`: Messung lesbar und ≥ `minFaelle` Fälle; bei `minFaelle = 0`: alle, Beleg wenn vorhanden.
Eintrag: `{ ablaufId, nr, ablaufName, titel, von, nach, nachName, grund, beleg: { n, median_wt, mit_frist, im_soll, tage,
von_offen, von_ueberfaellig, von_median_wt, nach_offen, nach_ueberfaellig, nach_median_wt }, entwurf }`.

## Leistung
Rein, begrenzt (höchstens 50 gemessene Schritte, 5 Zeilen je Liste + « und n weitere »), `useMemo` auf Messung, Modelle,
Funktionen; kein Lesen beim Rendern außer dem Schlüssel. Kein neuer Chunk (katalog.js und reglerSimulation.js sind schon
im Cockpit-Bündel).

## AUS
Keine Karte, kein Aufruf: das Cockpit von gestern Byte für Byte (md5-Paare gegen die Basis fc3f77f57a).

## Zurück
Schlüssel AUS (sofort). Nichts zu entfernen (keine Migration, keine Daten).

## Bänke
- `src/modules/tagesbericht/__tests__/zwilling-lernen-1203-aus.test.jsx` — md5-Paare (fixtures/zwilling-lernen-1203-aus.json,
  auf fc3f77f57a erzeugt mit `_lernen-aus-szenen.js`): Schlüssel fehlt / « aus » / « AN » / außerhalb der Leitung / ohne
  `tagesbericht:netz` / ohne Messung; Gegenprobe AN.
- `src/modules/tagesbericht/__tests__/zwilling-lernen-1203.test.jsx` — Regeln (a)(b)(c), Schwelle 5 genau, Schutz, Rendering,
  Klick mit / ohne Zuhörer, 0 Aufruf, « nicht gelesen », Schalter.
- `src/modules/tagesbericht/__tests__/zwilling-lernen-1203-browser.test.js` — Chromium 390 / 1280 × hell / dunkel × mit / ohne
  Los R: kein Überlauf, Ziele ≥ 44 px, Kontrast AA, kein Netzaufruf beim Klick.

## Review M3 (04.12)
- Basis 35e5c3b641 gemergt (merge, kein rebase); der SSR-Abdruck des Cockpits ist auf 35e5c3b641 **unverändert** (auf einem
  temporären Worktree bei 35e5c3b641 neu gerendert: 4 md5 + Längen identisch; Vermerk `auch_gleich_auf` in der Fixture).
- Nr. 1: Fristvorschläge für Lohn/Geld bleiben, mit Etikett; nie Eskalation > 1 Palier, nie Verschieben (unverändert).
- R4: untere Grenze 0 wie der Server.
- Nr. 3: Duzen überall geprüft (keine Sie-Form in Karte und Texten).


<!-- ===== SOURCE : docs/schalter/zwilling-messung-1203.md ===== -->

## Source : `docs/schalter/zwilling-messung-1203.md`

# Schalter `zwilling:messung_1203` — Die Messung (Schritt 7 des Konzepts)

03.12.2026, M9 (Los M, Branche `m9/zwilling-was-waere-1203`). Migration `20261203000100_netz_messung.sql`, Inverse
`supabase/rollback/20261203000100_netz_messung_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Auftrag der Eigentümerin über M3: « Exécute et mets l'écran ».

## Was AN liefert — nur Zahlen, nur die Leitung
`public.netz_messung(p_tage int default 30)` (Leitung: `tagesbericht_ablauf_konto() = 'leitung'`, sonst 42501; 1–90 Tage,
sonst 22023). Zeitraum: die letzten `p_tage` Berliner Tage als Zeitintervall (Indizes `netz_motor_vorgaenge_geschlossen`,
`netz_motor_aktionen_erledigt`).

| Feld | Inhalt |
|---|---|
| `gesamt` | erledigte Schritte (`netz_motor_vorgaenge`, `grund` erledigt / fakt_da), Median der echten Dauer (Werktage RP, Öffnung → erledigt), wie viele hatten eine Frist, wie viele davon fristgerecht |
| `schritte` | dasselbe je Schritt (Ablauf, Nr.), höchstens 50 |
| `funktionen` | dasselbe je Funktion, dazu offene und überfällige Schritte |
| `engpaesse` | höchstens 3 Funktionen: zuerst die meisten überfälligen offenen Schritte, dann die längste Dauer |
| `auto_geschlossen`, `auto_gruende` | vom Motor wirklich ausgeführte « schliessen »-Gesten im Zeitraum, je Grund |

Keine Namen, keine Träger, kein Anlass: Ablauf- und Funktions-ids und Zahlen. Nur lesen, keine neue Tabelle. Kein Lohn.

## Cockpit (Client, derselbe Schlüssel)
`messungAn()` (zusätzlich zu `tagesbericht:netz`): das Cockpit liest `netz_messung(30)` in seiner gebündelten Lesung
(Leitung) und zeigt die kompakte Karte « 📏 So läuft es »: ein Satz (« Letzte 30 Tage: 42 Schritte erledigt, 75 % in der
Frist, meist nach 2 Werktagen. »), bis zu 3 Engpässe, die selbst geschlossenen Signale. Nicht lesbar: « Die Messung konnte
nicht gelesen werden. », nie eine Zahl.

## AUS
`netz_messung()` → 55000 vor jedem Lesen; das Cockpit liest nichts Neues, keine Karte.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel; entfernt die 3 Funktionen.

## Bancs
- `src/lib/zwilling/__tests__/netz-messung-1203-pglite.test.js` (Türen, Zahlen auf festem Satz, Berliner Fenster, Rechte,
  Werktage RP mit Weihnachten, Inverse).
- `src/modules/tagesbericht/__tests__/zwilling-messung-1203.test.jsx` (Satz, AUS = keine Lesung, AN = eine Lesung mehr,
  Fehler = nicht gelesen).
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-1203-browser.test.js` (die Karte in Chromium 390 / 1280 × hell /
  dunkel: kein Überlauf, Kontrast AA).

## M-2 (03.12, Review M3, nicht blockierend) — Migration `20261203000300_netz_messung_2.sql`
Inverse `supabase/rollback/20261203000300_netz_messung_2_inverse.sql` (verweigert 55000 unter dem Schlüssel; gibt den Körper
von 20261203000100 Byte für Byte zurück; nie automatisch). Derselbe Schlüssel, dieselbe Signatur, dieselben Rechte.
1. **Engpass** nur mit überfälligen Schritten **oder** einer Median-Dauer > 0 (vorher konnte eine Funktion ohne Verzug mit
   Median 0 als « meist 0 Werktagen » erscheinen). Auch im Client.
2. **Bekannte Grenze:** ein wieder geöffneter Schritt (`grund = wieder_offen`, 20261201001500) bekommt ein neues
   `eroeffnet_am` — seine Dauer wird ab der Wiederöffnung gezählt, also **unterschätzt**.
3. `auto_geschlossen` zählt nur noch **Schritte**, die der Motor geschlossen hat (`vorschlag_id` leer); die vom Motor
   geschlossenen **Vorschläge** stehen getrennt in `auto_vorschlaege`. Karte: « Das Netz hat N Schritte selbst
   abgeschlossen. » und « … N Vorschläge selbst erledigt. »
4. Höchstens **20 000** erledigte Schritte werden gelesen (die jüngsten); `gekappt` sagt, ob es mehr gab.
5. **Cockpit:** die Messung wird **nach** der gebündelten Lesung gelesen, getrennt und ohne sie aufzuhalten; bis sie da ist,
   fehlt nur die Karte (Auftrag der Eigentümerin: « ne doit pas ralentir l'app »).
6. `schritte[].funktion_id`: `null` ohne Funktion (vorher `''`), wie `funktionen` und `engpaesse`.


<!-- ===== SOURCE : docs/schalter/zwilling-qv2-entlastung-1203.md ===== -->

## Source : `docs/schalter/zwilling-qv2-entlastung-1203.md`

# Schalter `zwilling:qv2_entlastung_1203` — QV-2 « Mein Teil des Netzes » und « Entlastung Einsatzleitung »

03.12.2026, M10 (Los QV-2, Branche `m10/zw-qv2-1203`). **Nur Client** (`src/modules/tagesbericht/zwillingQv2.js`,
`qv2An()` über `schalterAn`, zusätzlich zu `tagesbericht:netz`). Standard AUS (Schlüssel fehlt). Nur « an » schaltet ein;
fehlt, « aus », « AN », Karte unlesbar: AUS.

**Keine neue Migration.** Die reservierten Nummern 20261203110000–20261203110090 bleiben frei. Beide Teile lesen nur
vorhandene, serverseitig gefilterte Funktionen. Keine Zeile in `ETAT-CIBLE.json` (keine Migration liest den Schlüssel).

## 1. « Mein Teil des Netzes » (Einsatzleitung und jede Abteilung, nur lesen)
Ort: « Mein Tagesbericht » → unter « Meine Ablauf-Schritte » (`MeineAblaufSchritte.jsx`, eine Bedingung), für ein
Büro-Profil **außerhalb** der Leitung (die Leitung hat das ganze Cockpit unter « Tagesberichte · Team »).
- Eine Lesung nach dem ersten Zeichnen: `netz_leitstand()` (20261201002000) und der Stamm (nur Funktionsnamen).
- **Der Server filtert**, mit denselben Richtern wie der Q-V in Produktion (`tagesbericht_ablauf_konto()`,
  `aktuelle_rollen()`, `rolle_aus_drole` auf `tagesbericht_funktion_abteilungen`): Einsatzleitung = der Planungsteil (jeder
  Ablauf, in dem die Einsatzleitung einen Schritt hat), eine Abteilung = die Schritte ihrer Funktionen. Der Client kann
  nichts erweitern.
- Anrede « du » wie im Cockpit (Revue M3 n°8, 04.12): « In deinem Teil des Netzes … », « Du siehst … ».
- Zeigt: einen Satz, drei Zahlen (laufend, verspätet, blockiert), « Probleme », « Läuft gerade » (je höchstens 8), wie viele
  Vorschläge auf die Geschäftsführung warten, Anteil in der Frist. **Kein Knopf, keine Geste, nichts wird geschrieben.**
- Büro ohne Funktion: 42501 → nichts wird gezeigt. Server-Schlüssel `netz:leitstand_1201` aus (55000), Netz, unlesbar:
  « Mein Teil des Netzes: nicht gelesen. », nie « in Ordnung ».

## 2. « Entlastung Einsatzleitung » (GF / Leitung)
Ort: im Cockpit, am Ende der Leitungszone (`NetzCockpit.jsx`: ein Import, eine Zeile), nur mit dem Recht der Steuerung
und für die Leitung (`wasWaereDarf`: sonder.vollzugriff, GF, Administration).
- Zusammengeklappt: Titel, ein Satz, « Durchspielen ». Erst beim Klick: die Messung des Cockpits (sonst **eine** Lesung
  `netz_messung(30)`), dann `entlastung.js` im Speicher.
- Kriterien (reine Funktion `entlastungSzenario`): ① Schritt der Einsatzleitung, im Katalog des Zwillings eingestuft und
  dieselbe Funktion, sonst « noch nicht eingestuft »; ② **kein** Schutz §7 (Lohn, Geld, Person, Unterschrift, Kunde,
  unumkehrbar) und kein Wort Lohn / Geld / Wochenplan / Plansperre im Schritt- oder Ablaufnamen — sonst « geschützt,
  bleibt » (Lohn und Geld werden nie vorgeschlagen); ③ Ziel Sicherung oder Fuhrpark-Übergabe: zuerst der Nachbarschritt
  (« eine Weitergabe weniger »), sonst ein Schritt derselben Funktion im Ablauf, sonst « ohne passende Stelle ».
- Je Schritt: Ablauf, Vorschlag, Wirkung (durchgespielt: offene Schritte vorher → nachher je Funktion), gemessener Beleg
  (Fälle in 30 Tagen, Median Werktage hier und in der Zielfunktion; ohne Messung « nicht gelesen », ohne Fälle « nicht
  gemessen »).
- « Simulieren und entscheiden » = `entwurfNeu({ art: "traeger", quelle: "entlastung", ablaufId, nr, wert, alt, beleg })`
  und `entwurfOeffnen()` (Vertrag `zwillingEntwurf.js`, Los R). Hört niemand zu: « Simulieren ist nicht verfügbar. »
  **Nichts automatisch, nichts geschrieben.** Höchstens 200 Abläufe, Liste höchstens 40.
- Stand 28.11 (Katalog, 48 Abläufe): 38 Schritte der Einsatzleitung, 17 Kandidaten, 6 geschützt, 15 ohne Ziel.

## AUS
Das App von gestern, Byte für Byte (md5-Paare für Leitung, Einsatzleitung, Abteilung, Büro unter fehlend / « aus » / « AN »),
kein neuer Aufruf.

## Zurück
Schlüssel AUS (sofort). Keine Migration, keine Inverse.

## Grenzen (offen für M3)
- QV-2 braucht `netz:leitstand_1201` AN auf dem Server, sonst « nicht gelesen » (laut M3, 04.12: in Produktion AN).
- Die Einstufung des Servers (« plan », Schutzklassen) ist im Client nicht sichtbar: Katalog + Wörter. Das Urteil beim
  Übernehmen bleibt beim Los R / Server.
- Die Wirkung ist hypothetisch: laufende Dossiers behalten ihre eingefrorene Schrittkopie.
- Los L (`verschiebbareSchritte`) verlangt ≥ 5 gemessene Fälle; diese Karte zeigt alle Kandidaten mit « nicht gemessen ».
  Ausgabeform und Schutz angeglichen (`grund`: « nachbar » / « ablauf »). Entscheidung M3 (04.12): beide Kriterien bleiben.

## Bancs
- `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203-aus.test.jsx` (md5-Paare, Fixture vom Basis-Commit fc3f77f57a).
- `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203.test.jsx` (Kriterien, Katalog-Stand, Satz, Lesungen,
  Rechte, Entwurf an Los R, nicht gelesen / nicht verfügbar).
- `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203-pglite.test.js` (Server-Lesungen bei 48 Abläufen,
  300 Dossiers, 3 000 Aufgaben: < 1 s gemessen, Filter, 42501 / 55000, nichts geschrieben).
- `src/modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203-browser.test.js` (Chromium 390 / 1280 × hell / dunkel:
  kein Überlauf, Ziele ≥ 44 px, Kontrast AA, kein Aufruf beim Klick).


<!-- ===== SOURCE : docs/schalter/zwilling-rejeu-reglage-1203.md ===== -->

## Source : `docs/schalter/zwilling-rejeu-reglage-1203.md`

# Schalter `zwilling:rejeu_reglage_1203` — Eine Einstellung testen, bevor sie gilt (Los R)

03.12.2026, M10 (Los R, Branche `m10/zw-rejeu-1203`); Revue M3 (04.12): R1, R2, R3, R6 eingearbeitet. Migration `20261203100000_netz_reglage.sql`, Inverse
`supabase/rollback/20261203100000_netz_reglage_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Schlüssel **Server und Client** (`read_from`), zusätzlich zu `tagesbericht:netz`.

## Was AN liefert — nur die Leitung
Im Cockpit (unter « Was wäre, wenn? ») die Karte **« 🧪 Einstellung testen »**, zugeklappt. Sie existiert nur, wenn
`zwillingRejeuReglageAn()` (`src/modules/tagesbericht/rejeuReglageDienst.js`) **und** das Profil Leitung
(`rejeuReglageDarf`, wie die Steuerung; Server: `tagesbericht_ablauf_konto() = 'leitung'`, sonst 42501) **und** die
Steuerung (`zwilling:steuerung_1201`) an sind.

1. **Ändern** — Frist eines Schritts (0–30 Werktage), Träger eines Schritts (Funktion), Stufe (Ablauf / Schritt / Signal),
   Eskalation (Werktage je Stufe, global: `["erinnerung:1","vertretung:2","leitung:3"]`; oder die Kette eines Schritts aus
   Los L, siehe unten).
2. **Simulieren** — beim Klick, im Browser: die letzten 4 echten Wochen (`netz_zwilling_verlauf(28)`, nur lesen) werden
   zweimal nachgespielt (alt / neu, `rejoue` des Zwillings) — **kein Aufruf, nichts geschrieben**. Gezeigt: Gesten des Netzes,
   die sich ändern würden (je Art), verspätete Schritte vorher → nachher (vermieden / neu entstanden), überfällig am Ende,
   Glocken, Belastung je Funktion vorher → nachher, Hinweise (Träger neu ⇒ Schritt « geändert », höchstens Stufe 1 bis zur
   Einstufung; Lohn: nur Vorschlag).
   Nachgespielt wird **nur der betroffene Ablauf** (bzw. das Signal): ein voller Lauf kostet beim realen Volumen ≈ 35 s
   (48 Abläufe, 5 000 Gesten); begrenzt ≈ 0,2–1,2 s. Obergrenzen, die alle Abläufe teilen, werden dabei nicht gerechnet — die
   Karte sagt es. Eine Eskalation ohne Ablauf über 1 500 Zeilen: « zu groß ».
   **Gleiche Rechnung auf beiden Seiten (R3):** auch « vorher » rechnet der Zwilling neu — die Frist jedes echten Schritts des
   Ablaufs = Eröffnungstag + Frist des Modells (Werktage RP, Feiertage des Verlaufs; `verlaufBasis`), wie « nachher »; nie die
   Frist des Servers gegen die des Clients.
   **Ohne den Bildschirm zu blockieren (R2):** der Zwilling (`rejoue`) läuft in einem eigenen Web Worker
   (`src/modules/zwillingRechner/rejeuRechner.worker.js`, gestartet von `rejeuRechner.js`; im Build **eingebettet** — Vite
   `?worker&inline`, eine `blob:`-URL, von `worker-src 'self' blob:` in `public/_headers` erlaubt —, also **keine** Datei mehr in
   `assets/`: die Grenze `MAX_ASSETS` 140 des Service Workers bleibt gehalten): beim Klick geboren, nach der Antwort,
   bei « Verwerfen » und beim Verschwinden der Karte beendet; er rechnet nur (kein Netz, kein Speicher, kein Timer). Er liegt
   **außerhalb** des Moduls `tagesbericht`, dessen Bank « kein Senden ohne offenen Bildschirm » (schnell-ansicht, Fall 13)
   dort jeden Worker verbietet. Plan und Vergleich (Hauptfaden) laufen in Scheiben von höchstens 400 Zeilen (`yield`, Generatoren
   `rejeuPlanSchritte` / `rejeuHistorieSchritte`); die Geschichte wird gerechnet, während der Worker läuft. « vorher » wird
   **einmal** je Ablauf + Fingerabdruck des Verlaufs + Version der Einstellung gerechnet und im Speicher des Tabs gehalten
   (höchstens 6). Der Knopf zeigt « ⏳ Simuliere … 1/2 »; « Verwerfen » bricht ab (Worker beendet, nichts angezeigt). Ohne
   Worker (Node-Bänke, Browser, der ihn verweigert): dieselbe Rechnung im Faden.
   Gemessen (Chromium, 390 px, CDP `Emulation.setCPUThrottlingRate` 4, reales Volumen): keine Aufgabe des Hauptfadens ≥ 100 ms
   (meist keine ≥ 50 ms) vom Klick bis zum Ergebnis; gesamt ≈ 1,8 s, mit « vorher » aus dem Speicher ≈ 0,9 s. Zeuge: dieselbe
   Simulation in einem Stück im Faden = eine Aufgabe von ≈ 3,1 s.
3. **Übernehmen** — der einzige schreibende Geste.
   - Frist / Träger: `netz_reglage_anwenden(p_entwurf, p_grund, p_ablauf_version, p_ergebnis)` — **1 Aufruf**. Schreibt das
     Ablaufmodell über `tagesbericht_ablauf_schreiben` (Version + 1, PT409 wenn der Ablauf sich inzwischen geändert hat) und
     eine Version in `netz_reglage_versionen` (vorher / nachher, Grund, Zusammenfassung der Simulation, wer, wann).
     Ohne Simulation (`p_ergebnis` mit `art`, `von`, `stichtag`): 55000. Ein neuer Träger löst die Aufgabe (`aufgabe_id`) des
     Schritts; sie steht in « vorher » und kommt mit « Zurücksetzen » zurück.
   - **Träger eines Lohn- oder Geld-Schritts: nie (R1, harte Regel).** Der Server urteilt (`netz_reglage_schutz`: dieselbe
     Einstufung wie der Motor — `netz_motor_schutz`, und `netz_schutz_klasse_von` unter `netz:schutz_erweitert_1202`): Lohn,
     Geld, nicht eingestuft (« neu ») oder Urteil gescheitert (im Zweifel nein) → **22023**, nichts geschrieben; auch nicht
     **zu** einer Lohn- / Geld-Funktion (nach dem Schreiben erneut geurteilt, die Ausnahme macht es rückgängig). Die Karte sagt
     es vorher (« Lohn oder Geld: dieser Schritt wird nicht verschoben — darüber entscheidet ein Mensch. », kein Übernehmen).
     Die Frist eines Lohn-Schritts bleibt einstellbar. **Seit 20261204100010 (F1, siehe unten): jede Schutzklasse sperrt den
     Träger** — auch « Kunde » (Rechnung, Mahnung …) und « extra »; nur « frei » (oder keine Klasse) lässt verschieben.
   - Stufe / Eskalation: der Weg der Steuerung des Netzes, unverändert (`netz_steuerung_simulation_melden` mit dem
     Fingerabdruck des Verlaufs, dann `netz_steuerung_anwenden`) — 2 Aufrufe, Versionen in der Steuerung.
4. **Verwerfen** — nichts wird gesendet.
5. **Zurücksetzen** — ein Klick je geltender Version: `netz_reglage_zurueck(p_version, p_grund)` stellt « vorher » wieder her,
   als **neue** Version (PT409, wenn der Schritt inzwischen anders ist). Ein Träger-Zurück verschiebt den Schritt auch:
   Lohn / Geld / Urteil gescheitert → 22023 (seit 20261204100010: jede Schutzklasse außer « neu », siehe F1).
   « gilt » (R6) = die Version ist die **letzte ihres Schritts** (Frist und Träger zusammen), der Schritt steht **noch genau** in
   ihrem « nachher », der Ablauf ist nicht archiviert — genau dort bietet die Karte « Zurücksetzen » an.

Lohn / Geld: nie über Stufe 1 (Schutz der Steuerung, 22023 am Server; die Simulation verweigert es schon). Keine Lohndaten
gelesen. Keine Namen: Ids und Zahlen.

## Entwürfe anderer Lose (Vertrag `src/modules/tagesbericht/zwillingEntwurf.js`)
Die Karte hört `entwurfAbonnieren` — nur wenn sie montiert ist (Schlüssel AN + Leitung + Cockpit `netz:cockpit_1202`).
`entwurfOeffnen(entwurfNeu({ art, ablaufId, nr, wert, quelle, beleg }))` öffnet sie, scrollt zu ihr, füllt sie, zeigt den
Beleg (« Median gemessen: … ») und schlägt den Grund vor. Nach Übernehmen / Verwerfen: `entwurfLeeren()`. Ohne Hörer
(Schlüssel AUS): `entwurfOeffnen` gibt `false` zurück.
- `signal_schwelle`: **nicht verfügbar** — das Netz kennt keinen Schwellenwert für Signale.
- `eskalation` **mit Schritt und nur Namen** (Los L: `["erinnerung","vertretung","leitung"]`, für einen Lohn- / Geld-Schritt
  `["erinnerung"]`) — **Entscheidung M10 (03.12)**: das Netz hat keine eigene Kette je Schritt; der Entwurf stellt die Geste
  **« erinnern » dieses Schritts** über den Weg der Steuerung ein (Stufenzeile `art: "schritt"`, `element: "<ablauf>#<nr>"`,
  `aktion: "erinnern"`):
  - nur ein Name (`["erinnerung"]`) → **Stufe 1** (vorgeschlagen, ein Mensch bestätigt);
  - eine Liste bis `leitung` (oder `gf`) → **Stufe 2** (automatisch mit Einspruch); jede andere Liste → Stufe 1;
  - geschützter Schritt (Schutz der Steuerung) → höchstens **1** (die Karte sagt es);
  - **Lohn**: Regel des Servers (`netz_motor_stufe_setzen`, 20261202000520): Stufe **0**, solange « alle Abläufe » nicht
    entschieden ist — Stufe 1 würde mit 22023 abgelehnt. Die Karte sagt « Lohn: das Netz bleibt bei diesem Schritt auf Stufe 0
    (Aus) … Erinnerungen hier nur von Hand », 0 Schreiben. Unter der Entscheidung « alle Abläufe »: höchstens 1;
  - ist die Ziel-Stufe schon die wirksame Stufe (`stufeVon`, wie der Motor): **« Schon so eingestellt »**, 0 Schreiben;
  - die Werktage je Stufe (`werte.paliers`, global) **ändern sich nicht**; sie werden gelesen angezeigt (« Erinnerung nach X,
    Vertretung nach Y, Leitung nach Z Werktagen — gilt für alle Abläufe »);
  - Nachspielen + Unterschied wie bei einer Stufe; Übernehmen = `netz_steuerung_simulation_melden` + `netz_steuerung_anwenden`.
- `eskalation` mit Namen **ohne Schritt**: nicht verfügbar (eine Kette gilt für einen Schritt).
- `eskalation` mit `name:WT` (z. B. `["erinnerung:2","vertretung:3","leitung:5"]`): Einstellung der **globalen** Werktage je
  Stufe (Steuerung), wie bisher.

## Revue M3 (04.12) — F1, F2, F3 (Migration `20261204100010_netz_reglage_schutz_2.sql`)
Inverse `supabase/rollback/20261204100010_netz_reglage_schutz_2_inverse.sql` (nie automatisch; 55000 unter dem Schlüssel;
stellt die drei Körper von `20261203100000` Byte für Byte wieder her). `20261203100000` selbst wird **nicht** umgeschrieben.

- **F1 — ein geschützter Schritt wird nicht verschoben, welche Klasse auch immer.** Befund (nachgeprüft, auch am Körper von
  gestern ausgeführt): `netz_reglage_schutz` sperrte nur paie / geld / neu; `netz_motor_schutz` (20261202000520) gibt aber eine
  **andere** Klasse vorher zurück — « extra » vor dem Lohn-Test, wenn `netz:echt_alles` AUS ist (`schutz_extra` der Einstellung,
  unter `netz:schutz_erweitert` auch die Lose `rechnung_verfolgung` / `steuer_finanzamt` / `ust_bwa` …), « kunde » vor « geld »
  (« Rechnung bezahlen », « Mahnung … Zahlung »), auch plan / person / signatur / irreversibel. Ergebnis gestern: `null`, der
  Träger wurde verschoben (gemessen: zwei « Kunde »-Schritte verschoben, Version 1 und 2). Korrektur, beides:
  1. `netz_reglage_schutz` gibt **jede** Klasse ungleich null zurück; nur ein ausdrückliches « frei » (oder nichts) lässt durch.
     Reihenfolge: paie, geld, jede andere Klasse, « neu » zuletzt (eine Klasse versteckt sich nicht hinter dem neuen
     Fingerabdruck eines verschobenen Schritts).
  2. Zusätzlich der **direkte Wort-Test** am Schritt selbst (Ablauf-Id + Name, Funktion-Id + Name, Titel):
     `netz_echt_alles_lohnwort` (Lohn), dann `netz_schutz_wortliste` (volle Liste von 000480), dazu `schutz_extra` und die
     Lose — ohne Schlüssel und ohne die Reihenfolge des Motors. Warum: der Motor hängt an drei Schlüsseln; unter der
     Entscheidung « alle Abläufe » gibt er « neu » vor allem anderen zurück, sobald ein Schritt verschoben oder ein Ablauf
     umbenannt ist — die Prüfung **nach** dem Schreiben und beim Zurücksetzen sähe dann weder « Kunde » noch « Geld ».
     Folge (gewollt, « im Zweifel nein »): ein Schritt mit « Skonto », « Prämie », « Arbeitszeit » … ist nicht verschiebbar,
     auch wenn der Motor von gestern ihn frei ließ.
  - Übernehmen: **vor** dem Schreiben jede Klasse → 22023; **nach** dem Schreiben jede Klasse außer « neu » (der neue
    Fingerabdruck des verschobenen Schritts) → 22023, die Ausnahme macht das Schreiben rückgängig (z. B. **zu** einer Lohn- oder
    Rechnungs-Funktion). Zurücksetzen: vor und nach dem Schreiben jede Klasse außer « neu » → 22023, nichts geschrieben.
  - **Die Frist bleibt auf einem geschützten Schritt einstellbar** (wie gestern): sie verschiebt nichts, hebt keine Stufe,
    die Leitung entscheidet mit Grund und Simulation.
  - Client (`rejeuReglage.js`, `aenderungAus`): jede Klasse aus `verlauf.schutz` (auch « extra » aus `schutz_extra`) und
    Kunden-Wörter in der alten / neuen Funktion (Rechnung, Mahnung, Angebot, Kunde …) → nicht verfügbar; die Karte sagt
    « Abgelehnt: geschützter Schritt … — er wird nicht verschoben, darüber entscheidet ein Mensch. » (`data-regel-abgelehnt`),
    kein Übernehmen, 0 Aufrufe. Lohn / Geld behalten ihren Text. Unter AUS: nichts geändert (keine Karte).
- **F3** — ein riesiges `nr` (99999999999) ergab 22003 (Cast nach int); jetzt **vor** dem Cast auf 1–8 begrenzt (die Tabelle:
  `check (nr between 1 and 8)`) → 22023.
- **F2 — « Simulation verlangt » ist ein Schutz gegen Versehen, keine Garantie des Servers.** `p_ergebnis` (die Zusammenfassung
  des Nachspielens) wird **vom Client geschickt**; der Server prüft nur seine Form (Objekt ≤ 4 000 Zeichen, `art` = die des
  Entwurfs, `von` / `stichtag` als Datum) und die Version des Ablaufs (PT409). Er spielt **nicht** selbst nach und kann nicht
  beweisen, dass eine Simulation stattfand oder dass ihre Zahlen stimmen: ein Konto der Leitung, das die RPC direkt ruft,
  kann eine erfundene Zusammenfassung senden. Was der Server **garantiert**: Leitung allein (42501), Grund 3–300 Zeichen, Form
  des Entwurfs, Schutz (F1), Version (PT409), jede Änderung versioniert und mit einem Klick zurücksetzbar.

## AUS
Keine Karte, keine Lesung, kein Hörer; das Cockpit und die Steuerung sind Byte für Byte die von gestern (md5-Bänke).
Server: die drei RPC antworten 55000 vor jedem Lesen; nichts wird geschrieben.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel oder solange Versionen existieren (erst
« Zurücksetzen »); entfernt die 9 Funktionen; die (leere) Tabelle bleibt. 0 DELETE.

## Bänke
- `src/modules/tagesbericht/__tests__/netz-reglage-schutz-1204-pglite.test.js` (F1 / F3, 20261204100010) — Schlüssel AUS:
  55000 zuerst (auch mit riesigem `nr`, auch Mitarbeiter), nichts geschrieben; « Rechnung bezahlen », « Mahnung … Zahlung »,
  Lohn, Geld, `schutz_extra` (neutraler und Lohn-Ablauf) → 22023, nichts geschrieben, und der Körper von gestern (Inverse in
  einer zurückgerollten Transaktion) gab `null`; « Skonto » / « Prämie » (Motor von gestern frei) → 22023; **zu** Lohn / Rechnung
  → 22023 (rückgängig); frei → geschrieben; Zurück eines Kunde gewordenen Schritts → 22023; Frist eines geschützten Schritts
  → geschrieben; unter `netz:echt_alles` + `netz:schutz_erweitert` AN: extra eines « frei » eingestuften Schritts, Lohn als
  « frei » eingestuft, nicht eingestuft → 22023, « frei » → geschrieben und zurück; `nr` 0, 9, −1, 1.5, 99999999999, 1e30
  → 22023; Körper = 100000 + nur Zeilen « -- F1 » / « -- F3 », gleiche Rechte, Inverse Byte für Byte, Migration erneut gespielt
  = ihr Körper; Zeit (48 Abläufe): anwenden Träger ≈ 20–50 ms, < 1 s.
- `src/modules/tagesbericht/__tests__/netz-reglage-1203-pglite.test.js` — AUS 55000 und nichts schreibt; Inverse hin / zurück /
  wieder hin; Rechte (Leitung ja; Büro, Abteilungen, Lohn, Mitarbeiter, ohne Profil 42501); Übernehmen (55000 ohne Simulation,
  PT409, 22023); Zurücksetzen; R1 (Träger Lohn / Geld / zu Lohn → 22023, nichts geschrieben; frei → geschrieben; Urteil
  gescheitert → « unbekannt »; Zurück eines Lohn gewordenen Schritts → 22023); Zeit: jede RPC < 1 s bei 48 Abläufen / 4 Wochen.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203.test.jsx` — Nachspielen auf erfundenen Daten (Frist, Träger,
  Stufe, Eskalation), R3 (gleiche Rechnung), R2 (Worker, Speicher für « vorher », Abbruch), R1 im Client, Karte (Simulieren
  0 Aufrufe, Übernehmen 1, Verwerfen 0 — auch während der Rechnung —, nicht gelesen, 42501, PT409), Cockpit AUS.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-entwuerfe.test.jsx` — die Entwürfe von Los L (Frist,
  Eskalation in beiden Formen, Träger, Frist 0) und QV-2 (Träger, « entlastung ») wörtlich: Lohn, Geld, « Schon so
  eingestellt », Träger Lohn / Geld nicht verfügbar.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-aus.test.jsx` — AUS Byte für Byte (md5 der Basis fc3f77f57a).
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-browser.test.js` — Chromium 390 / 1280 × hell / dunkel;
  R2 am simulierten Telefon (CPU × 4, Volumen `browser/_regel-volumen.js`): jede Aufgabe < 100 ms (longtask), Worker,
  « vorher » aus dem Speicher, Fortschritt, Abbruch; Zeuge (Schleife 150 ms und Rechnung in einem Stück werden gesehen).


<!-- ===== SOURCE : docs/schalter/zwilling-was-waere-1203.md ===== -->

## Source : `docs/schalter/zwilling-was-waere-1203.md`

# Schalter `zwilling:was_waere_1203` — « Was wäre, wenn? » im Cockpit

03.12.2026, M9 (Los `m9/zwilling-was-waere-1203`, Lot W). Auftrag der Eigentümerin über M3: « Exécute et mets l'écran »
(Konzept digitaler Zwilling, `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md` §10). **Nur Client-Schlüssel**, keine Migration,
daher keine Zeile in `ETAT-CIBLE.json`. Standard AUS (Schlüssel fehlt).

## Was AN zeigt
Im Cockpit (Tab « Abläufe », Tagesberichte · Team), **unter** « So entscheidet das Netz », eine Karte « 🔮 Was wäre, wenn? »
— nur mit dem Recht der Steuerung (`an.steuerung`, Leitung / GF) und `tagesbericht:netz`. Drei Szenarien:

| Szenario | Eingabe | Ergebnis |
|---|---|---|
| 🤒 Jemand fällt aus | Funktion, ab in … Tagen, wie viele Tage | Schritte der **laufenden** Abläufe in diesem Zeitraum, verschobenes Ende (Werktage, Feiertage RP); Vertretung ja (gezählt) / keine / nicht gelesen; wie viele Abläufe einen Schritt bei dieser Funktion haben |
| ⚡ Ein Ereignis passiert | ein Ereignis aus der Verdrahtung (`DRAHT_VORSCHLAEGE`, Wirkung « startet », echte Fakten), in … Tagen | die datierte Kaskade (`simuliereSignal`), Folge-Abläufe über `ende:`, Last je Funktion, Ende |
| 📈 Mehr Arbeit | ein Ablauf, wie viele mehr (1–50) | zusätzliche Schritte je Funktion, heute offene Schritte, Engpass |

Oben ein Satz in einfacher Sprache (z. B. « Wenn Verwaltung vom 03.12. bis 12.12. fehlt, bleibt 1 Schritt in 1 Ablauf
liegen; spätestes Ende: 16.12. »), darunter höchstens 12 Zeilen (« und weitere (n) »), was nicht gelesen werden konnte
(« nicht gelesen: … »), und die Annahme.

## Was es nie tut
- **Nichts wird geschrieben**: keine Datenbank, kein State, kein Server-Aufruf. Berechnet wird **beim Klick**, nie beim
  Rendern; beim Laden des Cockpits nichts Neues.
- Gelesen wird nur, was das Tab schon hat: Modelle, Funktionen, laufende Abläufe, die Zuordnungen aus dem Stamm (für die
  Vertretung wird **gezählt**, nie genannt).
- Keine Personennamen: es wird in Funktionen gesprochen. Kein Lohn: ein Fakt mit Schutz « paie » wird nicht angeboten;
  kein Lohncode.
- Obergrenzen: 60 Tage, 500 Schritte gelesen (genau 500, auch mitten in einem Ablauf), 50 Abläufe mehr; die Kaskade von
  Szenario ② hält bei 500 Schritten an, Last und Ende werden auf diesen 500 gerechnet; eine Frist zählt höchstens 365 Werktage.
- **Rolle** (W-2 R1): die Karte erscheint nur für die Leitung (`wasWaereDarf`: `sonder.vollzugriff` — GF und Administration,
  derselbe Richter wie die Team-Ansicht und `tagesbericht_ablauf_konto() = 'leitung'` am Server); ein Schlüssel allein genügt nicht.
- « Ab in … Tagen » leer = heute (0), im Feld als « heute » angezeigt.

## W-2 (Review M3, 03.12)
B1: eine einzige `meldet`-Kante je `ende:X` (vorher eine je Draht: die Folgen von `nichtkonformitaet` zählten dreifach);
Bank auf der ECHTEN Verdrahtung. R2: erledigte / stornierte Schritte nach dem ersten offenen kosten keinen Tag. R3: Schnitt bei
genau 500. R4: Obergrenze in der Kaskade (`simuliereSignal`, Option `maxZeilen`, Standard ohne Grenze). R5: Frist 0..365.
R6: die Ereignisliste wird nur beim Öffnen von ② gerechnet und beim Klick wiederverwendet.

## Code
`src/modules/tagesbericht/wasWaere.js` (rein), `NetzCockpit.jsx` (`WasWaereKarte`), `AblaufVerwaltung.jsx` (gibt die
Zuordnungen nur unter AN weiter), `schalter.js` (`WAS_WAERE_SCHALTER`, `wasWaereAn`, `wasWaereDarf`), `lib/zwilling/ablaufNetz.js` (`maxZeilen`).

## AUS
Keine Karte, kein Prop, das Cockpit von gestern Byte für Byte.

## Bancs
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-1203.test.jsx` (drei Szenarien auf festem Modell, nicht gelesen,
  Obergrenzen, AUS gleich, Recht, Berechnung erst beim Klick, 0 Aufrufe, 0 Schreibvorgänge).
- `src/modules/tagesbericht/__tests__/zwilling-was-waere-1203-browser.test.js` (Chromium 390 / 1280 × hell / dunkel × drei
  Szenarien: kein Überlauf, Ziele ≥ 44 px, Kontrast AA, kein Netzaufruf beim Klick).


<!-- ===== SOURCE : docs/schalter/zwilling-signal-schwelle-1204.md ===== -->

## Source : `docs/schalter/zwilling-signal-schwelle-1204.md`

# Schalter `zwilling:signal_schwelle_1204` — Die Schwelle eines Signals (Los S)

04.12.2026, M10 (Los S, Branche `m10/zw-signal-schwelle-1204`, auf Los R `m10/zw-rejeu-1203`). Migration
`20261204100000_netz_signal_schwelle.sql` (Bereich 20261204100000–20261204100090 bei M3 angefragt), Inverse
`supabase/rollback/20261204100000_netz_signal_schwelle_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Schlüssel **Server und Client** (`read_from`), zusätzlich zu `tagesbericht:netz`. Lebt in der Karte « 🧪 Einstellung testen »
von Los R: ohne `zwilling:rejeu_reglage_1203` AN wird nichts montiert.

## Die Schwelle — Definition und warum
**Schwelle = « Wartezeit » eines Signaltyps in Stunden (0–168; 0 = keine).** Das Netz startet einen Ablauf **von selbst**
(Stufe ≥ 2: Motor ⓔ; Stufe 3: `netz_vorschlaege_folgen` ⓓ) aus dem Vorschlag dieses Signals erst, wenn der Vorschlag
mindestens N Stunden alt ist **und das Signal noch da ist**. Verschwindet das Signal vorher, schließt der Motor den Vorschlag
wie heute (`schliessen`, Grund `signal_weg`) — **ein Fehlstart weniger**. Solange die Zeit fehlt, gibt die Pforte `null`
zurück: der Motor versucht es beim nächsten Lauf (alle 15 min), `netz_vorschlaege_folgen` zählt « bleibt » (bestehende
Rotation).

Warum so: das Netz hat keine Zahl je Signal, an der ein « Schwellenwert » hängen könnte (eine Glocke ist ein Ereignis, kein
Messwert). Was es gibt und was weh tut, sind **Fehlstarts**: eine Glocke klingelt, das Netz startet sofort einen Ablauf, und
eine Stunde später ist der Anlass weg (zurückgezogen, erledigt). Eine Wartezeit ist die einzige Schwelle, die (a) der Motor
heute schon prüfen kann (Alter des Vorschlags, Signal da / weg), (b) im Verlauf der letzten 4 Wochen nachspielbar ist
(Entstehung, Start, Schließen « signal weg » sind dort), (c) nie eine Stufe hebt.

Nicht berührt: das **Ja der Leitung** (manuell), Gesten der Stufe 1 (Vorschlag), Schließen, Weitergeben, Erinnern.
**Eine Schwelle hebt nie eine Stufe** — sie hält nur einen Start zurück. **Lohn / Geld: höchstens Stufe 1** (dort startet das
Netz nie von selbst; die Schwelle wirkt nicht — die Karte sagt es). Keine Zeile von `netz_motor_stufen` wird gelesen oder
geschrieben.

**Welche Signale:** nur `glocke:*` und `ereignis:*` (Fakten, die schnell verschwinden können). Abgelehnt (22023 am Server,
die Karte erklärt es): `kalender:*` (periodisch, verschwindet nicht von selbst), `schritt:*` / `ende:*` / `kette:*` (folgen
einem erledigten Schritt), `frist:*`, `regel:*`, und jedes pseudonymisierte Signal (`pt_…`, uuid). Die Schwelle gilt je
**Typ** (`glocke:krank_gemeldet`), wie `quelle` der Vorschläge.

## Was AN liefert — nur die Leitung
In der Karte « 🧪 Einstellung testen » (Los R) bietet « Was ändern? » zusätzlich **« Schwelle eines Signals »**; ein Entwurf
`signal_schwelle` (Vertrag `zwillingEntwurf.js`, z. B. aus Los L) öffnet die Karte direkt dort (statt « nicht verfügbar »).
1. **Signal** (Glocken / Ereignisse der letzten 4 Wochen und schon eingestellte) und **Wartezeit** in Stunden; « Gilt jetzt ».
   Die geltenden Schwellen werden beim **Montieren dieses Teils** gelesen (`netz_signal_schwellen_lesen`, 1 Aufruf) — nie beim
   Rendern des Cockpits.
2. **Simulieren** — beim Klick, im Browser (`src/modules/tagesbericht/signalSchwelle.js`, rein): jeder Vorschlag « starten »
   dieses Signals der letzten 4 Wochen (`netz_zwilling_verlauf(28)`) — bereit = echter Start des Motors (sonst der nächste
   Lauf nach seiner Entstehung); mit N Stunden = max(bereit, erster Lauf ≥ Entstehung + N h); er findet statt, wenn das Signal
   dann noch da ist, die Leitung nicht vorher entschieden hat und es im Fenster liegt. Verglichen: geltende Schwelle (alt) gegen
   neue (neu). **Kein Aufruf, nichts geschrieben.** Ein Durchlauf über die Gesten + eine Sortierung der Vorschläge des
   Signals; kein Worker nötig: schlimmster Fall des Verlaufs (5 000 Vorschläge eines Signals, 5 000 Gesten — die Obergrenze je
   Liste des Servers) in Chromium **17 ms, CPU ×4 51 ms** (< 100 ms, Bank `…-browser`); kein « new Worker( » in tagesbericht.
   Gezeigt:
   - automatische Starts (= geöffnete Schritte) alt → neu;
   - **weniger ausgelöst** (Signal vorher verschwunden — Fehlstart vermieden), **mehr ausgelöst** (Schwelle gesenkt);
   - später / früher gestartet (Anzahl, Median in Stunden), vorher von Hand entschieden, am Stichtag noch in der Wartezeit;
   - **Belastung je Funktion** (Funktion des Schritts 1 des gestarteten Ablaufs): Starts alt → neu;
   - « Wirkt hier nicht » wenn das Netz bei diesem Signal nicht von selbst startet (Stufe 0 / 1, Lohn);
   - « nicht gelesen » wenn der Verlauf oder die Schwellen fehlen — nie « in Ordnung ».
3. **Übernehmen** — der einzige schreibende Geste: `netz_signal_schwelle_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis)`,
   **1 Aufruf**. `p_entwurf = { art: "signal_schwelle", signal, wert, quelle? }` (geschlossene Form); `p_stand` = die beim
   Simulieren gelesene Version des Signals (0 = nie eingestellt; inzwischen geändert → **PT409**, « bitte erneut simulieren »);
   ohne Simulation (`p_ergebnis` mit `art = signal_schwelle`, `von`, `stichtag`, ≤ 4 000 Zeichen) → **55000** (dieselbe Wache
   wie `netz_reglage_anwenden`); Grund 3–300 Zeichen. Schreibt `netz_signal_schwellen` (gilt) und eine Version in
   `netz_signal_schwelle_versionen` (vorher, nachher, Grund, Quelle lernen / entlastung / hand, Zusammenfassung, wer, wann).
4. **Verwerfen** — nichts wird gesendet (der Entwurf wird geleert).
5. **Zurücksetzen** — ein Klick auf die Version, die für ihr Signal gilt: `netz_signal_schwelle_zurueck(p_version, p_grund)`
   stellt « vorher » wieder her, als **neue** Version (PT409, wenn sie nicht mehr gilt).

## Warum eigene Tabellen (nicht `netz_reglage_versionen`)
`netz_reglage_versionen` (Los R) hat `feld check (feld in ('frist','traeger'))`, `ablauf_id` und `nr` **NOT NULL**, und seine
Funktionen `netz_reglage_zurueck` / `netz_reglage_versionen` lesen einen Ablaufschritt. Eine Signal-Schwelle hat weder Ablauf
noch Schritt. Wiederverwenden hieße Los R umzudefinieren (gerade in Prüfung / Korrektur) — nicht ohne Los R zu brechen. Daher
zwei kleine Tabellen mit denselben Regeln (RLS an, keine Policy, alles entzogen, nur `service_role`; Klasse « system »; nie
gelöscht: Zurücksetzen fügt eine Version hinzu).

## Server (20261204100000)
- `netz_signal_schwellen` (signal pk, stunden 0–168, version, geaendert_am) — `service_role`: select, insert, update.
- `netz_signal_schwelle_versionen` (version pk, art anwenden / zurueck, signal, alt, neu, zurueck_auf, quelle, ergebnis, grund
  3–300, geaendert_am, geaendert_von) — `service_role`: select, insert.
- `netz_signal_schwelle_an()`, `netz_signal_schwelle_leitung()` (55000 vor 42501), `netz_signal_schwelle_von(text)` (die
  Pforte liest sie; `service_role`).
- RPC (authenticated + service_role, nie anon): `netz_signal_schwellen_lesen()`, `netz_signal_schwelle_anwenden(jsonb, text,
  int, jsonb)`, `netz_signal_schwelle_zurueck(int, text)`. Alle `security definer`, `search_path = ''`. 0 DELETE.
- **Umdefiniert: genau eine Funktion des Motors**, `netz_motor_aktion_anlegen` — Körper **in Kraft** (20261202000400) Byte für
  Byte, plus eine Deklaration `v_sw int` und **ein Block** gleich nach `if v_stufe = 0 then return null; end if;`:
  ```sql
  if p_aktion = 'starten' and p_vorschlag is not null and p_signal is not null and v_stufe >= 2 then
    if public.netz_signal_schwelle_an() then
      v_sw := public.netz_signal_schwelle_von(p_signal);
      if v_sw > 0 and exists (select 1 from public.tagesbericht_netz_vorschlaege x where x.id = p_vorschlag
                               and x.erstellt_am > public.netz_perf_jetzt() - make_interval(hours => v_sw)) then
        return null;
      end if;
    end if;
  end if;
  ```
  Unter AUS: dieselben Gesten, dieselbe Rückgabe (Bank: md5 des prosrc ohne den Block = Körper von gestern; ein ganzer
  Lauf des Motors beim Volumen und `netz_vorschlaege_folgen` = Lauf der Basis, Schwellen in der Tabelle gesetzt). Die drei
  Aufrufer (Motor ⓓ/ⓔ, `netz_vorschlaege_folgen`, Ausführen) sind **nicht** umdefiniert. Im Testmodus (`p_test`) gilt die
  Schwelle genauso (die Simulation zeigt, was der Echtbetrieb täte).

## AUS
Die drei RPC antworten 55000 vor jedem Lesen (auch für Mitarbeiter: der Schlüssel vor dem Recht); nichts wird geschrieben.
Die Pforte des Motors tut, was sie gestern tat. Die Karte von Los R ist Byte für Byte die von 46bdc677da (Los R nach der Prüfung M3) (zugeklappt, offen,
Entwurf `signal_schwelle` → « nicht verfügbar »); Cockpit und Steuerung Byte für Byte 35e5c3b641.

## Zurück
Schlüssel AUS (sofort: die Pforte prüft ihn bei jedem Start). Inverse: verweigert 55000 unter dem Schlüssel; setzt
`netz_motor_aktion_anlegen` auf den Körper von 20261202000400 zurück (Byte für Byte), entfernt die 6 Funktionen; die beiden
Tabellen bleiben (Verlauf « wer, wann, warum »; ohne den Block wirken sie nicht). 0 DELETE.

## Bänke
- `src/modules/tagesbericht/__tests__/netz-signal-schwelle-1204-pglite.test.js` — Volumen der Bänke netz-perf (500 Dossiers,
  13 Abläufe, 3 Monate, 20 000 Glocken): AUS 55000 und nichts schreibt; md5 der Pforte; Lauf des Motors und
  `netz_vorschlaege_folgen` AUS = Basis (Inverse in zurückgerollter Transaktion); AN: nur zu junge Starts fehlen, der Rest des
  Laufs gleich; Alter erreicht → Start; Signal weg → geschlossen, nie gestartet; Stufe 1 / Schließen unberührt; folgen « bleibt »
  dann gestartet; Rechte; Übernehmen (55000, PT409, 22023), Versionen, Zurücksetzen, « gilt »; Objekte; Inverse hin / zurück /
  wieder hin; Zeit.
- `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204.test.js` — das Nachspielen (rein, erfundene Daten).
- `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204-karte.test.jsx` — die Karte (AUS: 4 Wahlen von gestern,
  « nicht verfügbar », 0 Aufrufe; AN: 1 Lesen, Simulieren 0, Übernehmen 1, Verwerfen 0, Zurücksetzen 1, 42501, PT409).
- `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204-aus.test.jsx` — AUS Byte für Byte (md5 der Basen).
- `src/modules/tagesbericht/__tests__/zwilling-signal-schwelle-1204-browser.test.js` — Chromium 390 / 1280 × hell / dunkel; Nachspielen im schlimmsten Fall unter CPU ×4 < 100 ms (CDP `Emulation.setCPUThrottlingRate`).

## S-2 — Der Zwilling kennt die Schwelle (M10, 04.12)
Die offene Frage von Los S (der Zwilling der Steuerung kannte die Schwelle nicht) ist geschlossen — **im selben Schlüssel**,
in derselben (noch nicht gesetzten) Migration 20261204100000, an Ort und Stelle ergänzt (⑦).

**Server (⑦).** `netz_zwilling_verlauf` = der geltende Körper von 20261202000310 + die mit « lot S-2 » markierten Zeilen:
unter `zwilling:signal_schwelle_1204` = an kommt ein Schlüssel `schwellen` { Signal: Stunden } dazu (nur Zeilen > 0; das Signal
nach derselben Regel und mit **demselben Salz** pseudonymisiert wie `vorschlaege.quelle` — dem `p_signal` der Pforte ⑥ —, sonst
fände der Zwilling seine Schwelle nicht). AUS: die Antwort von gestern **Byte für Byte** (das Salz wird wie gestern einmal
gezogen, nur benannt). `stand` (Fingerabdruck von roh) unverändert. `search_path ''`, SECURITY DEFINER, Rechte unverändert
(authenticated + service_role, nie anon; Mitarbeiter 42501 wie gestern); nichts wird geschrieben. Die Inverse setzt den Körper
von 20261202000310 Byte für Byte zurück (vor dem Entfernen von `netz_signal_schwelle_an`).

**Zwilling.** `reglerSimulation.js` (Modell) und `reglerSimulationSchnell.js` (Los P) wenden dieselbe Pforte an, **ein** Code:
`schwellenVon(verlauf)` / `schwelleHaelt(schwellen, p, T)` im Modell, vom schnellen importiert. Im Schritt ⓔ (Start, Stufe ≥ 2),
nach der Kappung (`max_aktionen_pro_lauf`, wie im Motor vor `netz_motor_aktion_anlegen`): ein Start wird zurückgehalten, wenn die
Schwelle N des Signals (`p.quelle`) > 0 ist und `erstellt_am > T − N h` (streng, auf die Mikrosekunde genau — PostgreSQL-
Zeitstempel; T = die Uhr des Passes, `netz_perf_jetzt()`); nichts wird gezählt, der nächste Pass versucht es wieder. **Ohne
`verlauf.schwellen`** (Schlüssel AUS, jede Antwort von gestern, alle Fixtures): `schwellenVon` → null, kein Code-Pfad ändert sich —
die Ausgaben von gestern Byte für Byte (Bänke von Los P und der Gleichheits-Shim grün). `{}` = keine Schwelle.

**Bank** `src/lib/zwilling/__tests__/zwilling-signal-schwelle-1204-gleich-pglite.test.js` (PGlite, alle Migrationen; ein Pass pro
Stunde, drei Tage; die Uhr des Passes = die gespielte Stunde, wie der Zwilling):
- AN: Motor = alter Zwilling = schneller Zwilling — dieselben Starts zu denselben Stunden (Schwelle 3 h / 2 h; eine halbe
  Millisekunde nach dem Pass geboren → eine Stunde später; zwischen zwei Pässen geboren; ohne Zeile / Zeile 0 → sofort; zu jung bis
  zum Ende → nie); Glocke während des Wartens weg → Schließen (signal_weg) vorgeschlagen, nie gestartet; alle Gesten gleich;
  alt = schnell Byte für Byte (Takt 60 und 15, Testmodus einstellung / aus); ohne `schwellen` startet der Zwilling sofort.
- Server: Schlüssel fehlt / « aus » / « AN »: md5(Antwort) = md5(Antwort des Körpers von gestern) auf demselben Satz (Zufallssalz
  auf beiden Seiten neutralisiert, in einer zurückgerollten Transaktion), kein `schwellen`, obwohl Schwellen in der Tabelle
  stehen; AN: Antwort ohne `schwellen` = gestern; Körper = 000310 + nur die « lot S-2 »-Zeilen; Rechte; nichts geschrieben.
- Schlüssel fehlt, derselbe Ablauf: sofortige Starts auf beiden Seiten; alt = schnell.
- `netz-signal-schwelle-1204-pglite`: die Inverse setzt auch den Verlauf auf 000310 zurück; der Wiederhinweg setzt ⑦.

**Offene Frage an M3 (älter als S-2, nicht geändert).** Unter AUS: ein Vorschlag wird gestartet, danach verschwindet sein Signal —
der Motor (ⓓ) schlägt dann noch « Vorschlag schließen (signal_weg) » vor (der Vorschlag bleibt `offen`), der Zwilling nicht (für
ihn ist der Vorschlag mit dem Start erledigt). Das ist ein Unterschied von gestern; ihn im Zwilling nachzubauen hieße, die
Ausgaben ohne Schwelle zu ändern (gegen « AUS = gestern »). Die Bank spielt diesen Fall deshalb nur unter AN (dort wird nicht
gestartet). Soll der Motor gestartete Vorschläge in ⓓ überspringen, oder der Zwilling den Vorschlag nachbilden?


<!-- ===== SOURCE : docs/schalter/zwilling-steuerung-tempo-1204.md ===== -->

## Source : `docs/schalter/zwilling-steuerung-tempo-1204.md`

# Schalter `zwilling:steuerung_tempo_1204` — Steuerung schnell (Los P)

04.12.2026, M10 (Los P, Branche `m10/zw-steuerung-tempo-1204`, Basis Prod `35e5c3b641`). **Nur Client**, keine Migration,
kein Serveraufruf neu, nichts wird geschrieben. Standard AUS (Schlüssel fehlt).

## Das Problem
« Simulieren » in « Steuerung des Netzes » spielt die letzten 4 Wochen im Browser nach (`reglerSimulation.js`): Testmodus
(bisher + neu) und Echtbetrieb (keiner / jeder angenommen, je bisher + neu) = **6 Nachspiele** zu je 2 784 Durchläufen
(alle 15 Minuten). Beim echten Volumen (48 Abläufe, ~3 800 Schritte, ~5 000 Gesten, ~3 000 Vorschläge) las jeder Durchlauf
**alles** neu: jeder Dossier-Schritt mit `[...steps].some` und `aktionen.some`, die offenen Schritte voll sortiert (Vergleich
mit regulärem Ausdruck) und je Schritt `aktionen.filter` über alle Gesten, `Date.parse` je Vorschlag. Gemessen (Banc-Volumen
des Loses R, dieser Rechner): **≈ 539 s** für ein « Simulieren » (Testmodus 92 s, Echtbetrieb 447 s) — die Seite stand still.

## Was AN liefert
`steuerungTempoAn()` (`src/modules/tagesbericht/steuerungTempo.js`, zusätzlich zu `tagesbericht:netz`): « Simulieren » und
« Zurücksetzen simulieren » nutzen `src/lib/zwilling/reglerSimulationSchnell.js`:
- **dieselben Ergebnisse Byte für Byte** (`JSON.stringify` gleich): dieselbe Reihenfolge, dieselben Entscheidungen, über
  Indizes (Schritte je Ablauf × Anlass und je id, Gesten je Schritt, Mengen « wartet » / « vorgeschlagen » in
  Erstellungsreihenfolge), sortierte Listen durch Einfügen (bei Gleichstand die Einfügereihenfolge = stabile Sortierung des
  Modells), ein Schritt / Vorschlag ohne mögliche Wirkung « schläft », bis sich eine seiner Eingaben ändert (Geste des
  Schritts, Beobachtungszeitpunkt, Tag, Verschwinden des Fakts). Historie, Kalender, Summen und Berichte kommen aus dem
  Modell selbst (`_intern`);
- **in Scheiben** (≈ 16 ms, dann `setTimeout 0`; auch Vorbereitung, Aufbau und Ausgabe sind eigene Scheiben): die Seite
  bleibt bedienbar; Fortschritt (`<progress>`, « Simulation läuft: N % », `role="status"`, eigene kleine Komponente: je
  Prozentpunkt wird nur die Leiste neu gezeichnet, nie der ganze Schirm) und « Abbrechen » — abgebrochen wird **nichts**
  gespeichert und **nichts** an den Server gemeldet;
- das Nachspiel der geltenden Einstellung wird für denselben Verlauf (Objekt) und dieselbe Einstellung (JSON) gemerkt
  (Speicher der Seite): ein zweites « Simulieren » rechnet nur noch das Neue.

Gemessen (gleicher Rechner, Volumen des Loses R, Last anderer Fenster):
- Node, die 6 Nachspiele am Stück: **≈ 0,7–1,4 s** statt ≈ 539 s (Ergebnisse md5-gleich mit dem alten Zwilling);
- Chromium ohne Drossel, vom Klick bis zur Meldung: **≈ 0,8–0,9 s**; ein zweites « Simulieren » (geltende Einstellung
  gemerkt) ≈ 0,3–0,4 s;
- Chromium, CPU × 4 (`Emulation.setCPUThrottlingRate 4`): ≈ 4,5 s; **keine lange Aufgabe (> 50 ms) während der Rechnung**
  (Scheiben laut Trace 20–50 ms); die einzigen langen Aufgaben sind der Klick (Neuzeichnen des Schirms, ≈ 60–90 ms) und das
  Zeichnen des Ergebnisses (≈ 50–75 ms) — beide wie gestern; ein Klick während der Rechnung wird nach ≤ 30 ms verarbeitet.

## AUS
Schlüssel fehlt, « aus », « AN » (nur « an » schaltet): das Bild von gestern Byte für Byte (md5-Paare, auf `35e5c3b641` vor
jeder Änderung genommen) und der **alte** Zwilling (`reglerSimulation.js`, unverändert bis auf eine angehängte Zeile `_intern`).

## Zurück
Schlüssel AUS (sofort). Nichts am Server.

## Bancs
- `src/modules/tagesbericht/__tests__/netz-steuerung-tempo-1204-aus.test.jsx` und `…-aus-klick.test.jsx` — AUS = Bild und
  Gesten von gestern (md5, `fixtures/netz-steuerung-tempo-1204-aus.json`, eigener Commit vor jeder Änderung).
- `src/modules/tagesbericht/__tests__/netz-steuerung-tempo-1204.test.jsx` — AUS ruft den alten, AN den schnellen Zwilling;
  AN: Bild nach « Simulieren », drei Ansichten, « Zurücksetzen simulieren » und Meldungen an den Server = dieselben md5;
  Fortschritt, « Abbrechen ».
- `src/lib/zwilling/__tests__/zwilling-steuerung-tempo-1204-gleich-pglite.test.js` — Gleichheit alt = schnell am Volumen
  (mehrere Einstellungen, Testmodus / echt, keiner / jeder angenommen, Scheiben, Merkspeicher, Abbruch); `TEMPO_VOLL=1`:
  das volle Volumen des Loses R.
- `src/lib/zwilling/__tests__/tempo-gleich.config.mjs` + `_tempo-gleich-shim.js` — spielt die **bestehenden** Bancs des
  Zwillings (u. a. `netz-zwilling-gleichlauf-1201-pglite`, `netz-regler-simulation`, `netz-simulationsbericht*`) mit beiden
  Zwillingen: jeder Aufruf wird verglichen.
- `src/modules/tagesbericht/__tests__/netz-steuerung-tempo-1204-browser.test.js` — Chromium, Volumen des Loses R: CPU × 4
  keine Aufgabe > 100 ms (Klick, Scheiben, Ergebnis), Klicks während der Rechnung < 100 ms; ohne Drossel ein « Simulieren »
  < 2 s (in der Seite gemessen, Klick → Meldung); 390 / 1280 × hell / dunkel: Fortschritt, « Abbrechen », Ergebnis, kein
  Überlauf, Ziele ≥ 44 px (Bilder und Messwerte: `TEMPO_BILDER=<Ordner>`, `tempo-messung.txt`).
  Hinweis: ein 10-ms-Taktgeber (setInterval) sieht Lücken bis ≈ 120–180 ms — Zeitgeber kommen nach den Scheiben an die Reihe;
  Eingaben haben Vorrang (gemessen ≤ 30 ms). Die Messung läuft gegen den Entwicklungs-Server (React-Entwicklungsbuild): das
  ausgelieferte Bündel ist schneller.


<!-- ===== SOURCE : docs/schalter/netz-app-config-wache.md ===== -->

## Source : `docs/schalter/netz-app-config-wache.md`

# Interrupteur `netz:app_config_wache` — T44.7 APPCONFIG-SANS-SESSION (M6.ASM-41-42, 16.11.2026, ordre M6 fx9r)

Code : `src/lib/ohneSitzungWache.js` (`APPCONFIG_WACHE_SCHALTER`, `appConfigWacheAn`, `istBewacht`, `ohneSitzungFetch`) ; `src/data/backendFlag.js` (`GEMERKTE_SCHALTER`).
Banc : `src/__tests__/t44-appconfig/app-config-ohne-sitzung.test.js` (EIN : 401 local sans session, 200 avec session ; AUS : comme avant).
Aucune migration. Côté client seulement.

## Ce que c'est
err24 prod (16.11 08:43Z) : 2 GET `/rest/v1/app_config` partis d'un navigateur SANS session, refusés par le serveur (« permission denied for table app_config », 42501). La garde fetch retient déjà toute requête `/rest/v1/` sans jeton d'utilisateur, SAUF `app_config` (décision du 12.11 : la relecture périodique a sa propre règle, `sitzungsPoll`). Un lecteur qui demande `getSession()` puis part avec une session déjà morte, ou un chemin non gardé, laissait passer ces requêtes.

## AUS (défaut)
La règle d'avant, mot pour mot : `app_config` est hors de la garde, la requête part et le serveur décide. Le banc `m2-rest-ohne-sitzung-1112` ⓪ reste vrai.

## EIN
- Toute requête `/rest/v1/app_config` (lecture ou écriture) SANS jeton d'utilisateur (clé publiée, ou JWT sans `sub`) reçoit localement le même 401 que les autres tables (`PGRST301`) ; RIEN ne sort de l'appareil. Le reste de l'app lit ce 401 comme aujourd'hui (`istSitzungTot`).
- Avec un jeton d'utilisateur : inchangé, la requête part.

## Où se lit l'interrupteur
Dans la mémoire des interrupteurs de l'appareil (`localStorage v2:schalter_gemerkt`), que `schalterMerken` réécrit à chaque carte lue au serveur. La garde décide donc AVANT toute session et sans requête. Conséquence : après l'allumage, un appareil applique la garde dès sa prochaine lecture réussie de la carte (connecté) ; un appareil jamais reconnecté depuis reste sur AUS.

## Qui perd quoi
Personne : sans session, le serveur refusait déjà ces requêtes. On retire seulement le bruit réseau et les lignes d'err24.

## Basculer
`… value || '{"netz:app_config_wache":"an"}'::jsonb …` dans `read_from` ; retour : `value - 'netz:app_config_wache'` (la mémoire de l'appareil s'efface à la lecture suivante).


---

# PARTIE 7 — Journal M10 (revues, réponses, décisions)

<!-- ===== SOURCE : travail/M10/ETAT.md ===== -->

## Source : `travail/M10/ETAT.md`

# M10 — état (rempli par M10)
Mission : SUITE DU JUMEAU NUMÉRIQUE (lots L, R, QV-2+Entlastung), 3 fenêtres max. Spécification : travail/M3/JUMEAU-SUITE-1203.md. (OF-2 reste chez M9.)
Branches : m10/zw-lernen-1203, m10/zw-rejeu-1203, m10/zw-qv2-1203 (base b7ec261325 = prod 03.12 17:47Z ; fc3f77f57a acceptable).

## Tableau
| lot | clé (AUS) | branche | tête | état | migrations |
|---|---|---|---|---|---|
| L « Apprendre » | zwilling:lernen_1203 | m10/zw-lernen-1203 | d4168d8f02 | LIVRÉ, à relire par M3 | aucune (client seul ; réserve 120000–120090 libérée) |
| R « Tester un réglage » | zwilling:rejeu_reglage_1203 | m10/zw-rejeu-1203 | 46bdc677da | LIVRÉ, à relire par M3 | **20261203100000_netz_reglage** (+ inverse) ; 100010–100090 libres |
| QV-2 + Entlastung EL | zwilling:qv2_entlastung_1203 | m10/zw-qv2-1203 | ef0d66cf24 | LIVRÉ, à relire par M3 | aucune (réserve 110000–110090 libérée) |
| **INTÉGRATION (les 3)** | les 3 clés, chacune AUS | m10/zw-jumeau-1203 | e379d421f4 | bancs combinés verts, build 0 | 20261203100000 seule |
| S « Signalschwelle » | zwilling:signal_schwelle_1204 | m10/zw-signal-schwelle-1204 | e702b1f6ad | LIVRÉ, à relire par M3 | **20261204100000_netz_signal_schwelle** (+ inverse) — numéro à confirmer |
| P « Steuerung schnell » | zwilling:steuerung_tempo_1204 | m10/zw-steuerung-tempo-1204 | 014b1fc155 | LIVRÉ, à relire par M3 | aucune |
| S-2 « jumeau + seuil » | zwilling:signal_schwelle_1204 (celle de S) | m10/zw-schwelle-zwilling-1204 | a3f326a35f | LIVRÉ, à relire par M3 | 20261204100000 CORRIGÉE EN PLACE (non posée) |
| P-2 « finitions Steuerung » | zwilling:steuerung_tempo_1204 (celle de P) | m10/zw-steuerung-feinschliff-1204 | f6b1d4778 | LIVRÉ, à relire par M3 | aucune |
| F1 « garde Träger » (revue M3) | zwilling:rejeu_reglage_1203 (celle de R) | m10/zw-reglage-schutz-1204 | c4cf205c82 | LIVRÉ, à relire par M3 | **20261204100010_netz_reglage_schutz_2** (+ inverse) |
| **INTÉGRATION 2 (tout)** | les 5 clés, chacune AUS | **m10/zw-jumeau-2-1204** | **c4cf205c82** | 99 bancs (880c53dcd) + bancs F1 verts ; 1 rouge PRÉEXISTANT (base prod) ; build 0 | 20261203100000 + 20261204100000 + 20261204100010 |

## Journal M10
- 03.12 ~20:10Z — Démarrage. 3 branches depuis origin/m9/hotfix-treffpunkt-1203 @fc3f77f57a (prod). Commit commun 584281726 sur les 3 :
  `src/modules/tagesbericht/zwillingEntwurf.js` (contrat pur : L et l'Entlastung FABRIQUENT un brouillon `entwurfNeu` et le TENDENT
  au lot R `entwurfOeffnen` ; R l'écoute sous sa clé, simule sur 4 semaines réelles, seule « Übernehmen » de la Leitung écrit ;
  personne n'écoute = rien ne se passe). Même blob sur les 3 branches : aucun conflit au merge.
- Partage des fichiers : chaque lot met sa clé dans un FICHIER NEUF (schalter.js non touché) ; NetzCockpit.jsx = 1 import + 1 ligne
  par lot (L après la carte Messung ; QV-2 en fin de zone Leitung ; R seulement si besoin) ; NetzSteuerung.jsx / netzSteuerung.js =
  lot R seul ; lieu de montage du Cockpit pour EL/Abteilung = lot QV-2 seul. ETAT-CIBLE / manifest : conflits d'ajout résolus par M10 au merge.
- Bancs de départ sur la base (environnement vérifié) : zwilling-messung-1203.test.jsx 8/8, netz-messung-1203-pglite 15/15,
  zwilling-was-waere-1203-browser 1/1.
- 03.12 ~20:25Z — **LOT L LIVRÉ** `m10/zw-lernen-1203` @c873ef4e85 (d243ff03a = empreinte AUS prise sur la base AVANT de toucher
  le Cockpit ; c873ef4e8 = le lot). Client seul, 0 migration, 0 écriture, 0 lecture neuve : réutilise netz_messung(30) déjà lu par le Cockpit
  (schritte[] : n, median_wt, mit_frist, im_soll) et frist_werktage des modèles chargés.
  - Clé `zwilling:lernen_1203` dans `zwillingLernen.js` (lernenAn/lernenDarf/lernenSichtbar) + tagesbericht:netz + rôle Leitung (juge de wasWaereDarf)
    + carte Messung allumée et lue. Carte `LernKarte.jsx` montée par UNE ligne juste après MessungKarte (NetzCockpit.jsx : 1 import + 1 ligne).
  - (a) délai proposé = médiane mesurée si ≥ 5 cas (bornée 1–30 jours ouvrés, borne de l'éditeur), seulement si ≠ Frist actuelle ; ancien/nouveau,
    médiane, n, période affichés. (b) brouillon d'escalade Erinnerung → Vertretung → Leitung si ≥ 5 cas avec Frist et < 80 % dans les temps ;
    Lohn/Geld : « Erinnerung » seul. (c) étape déplaçable EL → Sicherung/Fuhrpark : indice + preuve mesurée, fonction pure `verschiebbareSchritte`.
  - Boutons « Simulieren » / « Als Entwurf öffnen » = `entwurfOeffnen()` vers le lot R ; sans lot R : « Simulieren ist nicht verfügbar … Nichts
    wurde geändert. » Mesure illisible : « Die Messung konnte nicht gelesen werden — keine Vorschläge. »
  - Bancs : zwilling-lernen-1203-aus 9/9 (paires md5 contre la base : clé absente / « aus » / « AN » / hors Leitung / sans netz / sans mesure,
    + contre-épreuve AN ; REJOUÉ par M10 : 9/9) · zwilling-lernen-1203 18/18 · zwilling-lernen-1203-browser 1/1 (390/1280 × clair/sombre ×
    avec/sans R : 0 débordement, cibles ≥ 44 px, AA, 0 appel réseau) · zwilling-messung-1203 8/8 · zwilling-was-waere-1203 23/23 ·
    zwilling-was-waere-1203-browser 1/1 · netz-cockpit-1202-aus 3/3 · netz-cockpit-1202 11/11 · -r2 14/14 · -r3 13/13 · -browser 4/4 ·
    netz-vorschlaege-folgen-1202-client 7/7 · npm run build 0.
  - Captures : travail/M10/L/lernen-{390,1280}-{hell,dunkel}-{mit,ohne}-R.png.
  - Partagé : docs/schalter/ETAT-CIBLE.md (+1 ligne après zwilling:messung_1203). Fiche docs/schalter/zwilling-lernen-1203.md.
- 03.12 ~20:35Z — L r2 @84c5244a03 : texte « Median 5 Werktage » (était « Werktagen », faute relevée par M10 sur capture). Bancs rejoués : lernen 18/18, lernen-aus 9/9, lernen-browser 1/1, build 0 ; captures refaites.
- 03.12 ~20:50Z — **LOT QV-2 + ENTLASTUNG LIVRÉ** `m10/zw-qv2-1203` @6f1f26235b (5 commits sur 584281726). Clé CLIENT seule
  `zwilling:qv2_entlastung_1203` (`zwillingQv2.js` : qvLesenHier, entlastungHier). 0 migration, 0 écriture.
  - « Mein Teil des Netzes » (EL = partie planning, Abteilung = sa part) : lecture seule, 0 bouton, monté sous « Meine Ablauf-Schritte »
    (`MeineAblaufSchritte.jsx`, une condition ; la sortie d'hier nommée `meine`, rendue telle quelle sous AUS). UNE lecture :
    `netz_leitstand` (20261201002000, filtre Q-V CÔTÉ SERVEUR : leitung → tout ; einsatzleiter → planning ; Abteilung → ses fonctions ;
    autre Büro → 42501 = rien). Clé serveur éteinte / réseau → « nicht gelesen ». Jamais monté pour la Leitung (vérifié par M10 dans la migration).
  - « Entlastung Einsatzleitung » (GF/Leitung + droit de la Steuerung) : carte repliée dans le Cockpit (NetzCockpit.jsx : 1 import + 1 ligne,
    fin de zone Leitung), calcul au clic « Durchspielen » (`entlastung.js` pur) : étape, Ablauf, fonction proposée (Sicherung / Fuhrpark),
    effet simulé (ouvertes avant → après), preuve `netz_messung`. Décision = `entwurfNeu({art:"traeger", quelle:"entlastung"})` →
    `entwurfOeffnen()` vers le lot R ; sinon « Simulieren ist nicht verfügbar. » Paie/argent/garde-fous jamais proposés.
    Catalogue 28.11 : 38 étapes EL → 17 candidates, 6 protégées, 15 sans cible.
  - Bancs : qv2-entlastung-aus 2/2 (md5 Leitung / EL / Abteilung / Büro × clé absente, « aus », « AN » contre fc3f77f57a ; REJOUÉ par M10 2/2)
    · qv2-entlastung 15/15 · -pglite 2/2 · -browser 2/2 (390/1280 × clair/sombre, 0 débordement, ≥ 44 px, AA, 0 appel au clic) ·
    audit-schirm-rendu 559/559 · netz-cockpit-1202 aus 3 / base 11 / r2 14 / r3 13 / browser 4 · was-wäre 23 + 1 · messung 8 ·
    netz-leitstand 4 · netz-qv-vorschlaege-pglite 11 · ablauf-ansicht 16 · e1 7 · schalter 83 · porte-rendu 41 · t12-etat-cible-pglite 6 · build 0.
  - Temps (pglite, 48 Abläufe, 300 dossiers, ~3 000 tâches, pire de 3) : netz_leitstand GF 209 ms, EL 167 ms, Fuhrpark 53 ms ; netz_messung(30) 5 ms
    (tables de mesure presque vides ici ; le banc de volume est celui du lot M).
  - Partagés : NetzCockpit.jsx (+2), MeineAblaufSchritte.jsx (+1 condition), src/__tests__/audit-schirm-rendu.test.js (+1 : NetzQvLesen vide
    par dessein, comme NetzLeitstand), docs/schalter/ETAT-CIBLE.md (+1). Fiche docs/schalter/zwilling-qv2-entlastung-1203.md.
  - Captures : travail/M10/QV2/qv2-el-*, qv2-abteilung-*, entlastung-* ({390,1280}-{hell,dunkel}).
- 03.12 ~21:40Z — **LOT R LIVRÉ** `m10/zw-rejeu-1203` @15ec8b720d (e60fa42e9 calcul + serveur, ee781641c carte, 15ec8b720 branchement L).
  - Clé `zwilling:rejeu_reglage_1203` serveur ET client (`rejeuReglageDienst.js` : zwillingRejeuReglageAn, rejeuReglageDarf) ; carte repliée
    « 🧪 Einstellung testen » dans le Cockpit (NetzCockpit.jsx : 1 import + 1 ligne) : Leitung + Steuerung + clé ; ne lit rien avant ouverture
    ou arrivée d'un brouillon. NetzSteuerung.jsx / netzSteuerung.js / schalter.js / src/lib NON touchés.
  - Changer : Frist (1–30 j. ouvrés), Träger, niveau (Ablauf / étape / signal), escalade. « Simulieren » = au clic, dans le navigateur, 0 appel :
    gestes changés par type, retards évités / créés, en retard à la fin, cloches, charge par fonction avant → après, avertissements (Träger
    neuf = étape « geändert » ≤ 1 jusqu'au classement ; paie = proposée seulement). « Verwerfen » = 0 appel. « nicht gelesen » sans verlauf.
  - « Übernehmen » : Frist/Träger → 1 appel `netz_reglage_anwenden` (écrit le modèle par `tagesbericht_ablauf_schreiben`, version + 1, et une
    ligne `netz_reglage_versionen`) ; niveau/escalade → chemin EXISTANT de la Steuerung (simulation_melden + anwenden). « Zurücksetzen » en un
    clic = version neuve qui rétablit l'avant (Aufgabe rattachée comprise).
  - Migration **20261203100000_netz_reglage.sql** (table netz_reglage_versionen, RLS, aucun accès direct authenticated ; 3 RPC appelables :
    versionen / anwenden / zurueck). RELUE PAR M10 : 55000 clé AUS AVANT tout (rien écrit) puis Leitung au serveur (42501), motif 3–300,
    simulation exigée (résumé du rejeu, même art, sinon 55000), PT409 si version de l'Ablauf changée, Frist 0–30, fonction active, « Keine
    Änderung » refusée, 0 DELETE, search_path '' partout. Inverse supabase/rollback/…_inverse.sql (55000 tant que clé AN ou versions présentes ;
    jamais automatique). manifest-abweichungen.json : bloc 20261203100000 (49 lignes) ; db-manifest vergleich : 1 écart restant
    (policy event_log_2027_07) PRÉEXISTANT, hors M10.
  - **Branchement de l'escalade de L (décision M10, écrite dans la fiche)** : un brouillon d'escalade PAR ÉTAPE en noms = le geste « erinnern » de
    cette étape par la Steuerung : ["erinnerung"] → 1 ; jusqu'à leitung/gf → 2 ; autre → 1 ; garde-fou ≤ 1 ; niveau déjà effectif → « Schon so
    eingestellt », 0 écriture ; jours par palier (globaux) affichés en lecture, non changés. PAIE : le serveur (20261202000520) plafonne une
    étape paie à 0 hors « alle Abläufe » → la carte le dit, 0 écriture (la fenêtre R a suivi le serveur, pas la lecture M10 « ≤ 1 »).
  - Bancs : netz-reglage-1203-pglite 7/7 (AUS, droits, Übernehmen, Zurücksetzen, inverse, temps) · rejeu-reglage 15/15 ·
    rejeu-reglage-entwuerfe 7/7 (brouillons EXACTS de L et de l'Entlastung) · rejeu-reglage-aus 3/3 (md5 = base, Cockpit + Steuerung ; absent,
    « aus », « AN », « true », vide, hors Leitung) · -browser 1/1 · netz-cockpit-1202-aus 3/3 · was-wäre 23/23 · netz-steuerung-aus 3/3 · build 0.
  - Temps (pglite : 48 Abläufe, 4 semaines, 3 794 étapes, 5 000 gestes) : serveur versionen / anwenden / zurueck 3 ms chacun ; Simulieren
    navigateur par clic 186–486 ms (Ablauf de 47 étapes), 323–740 ms (le plus chargé, 164 étapes).
  - Captures : travail/M10/R/ (16 : 390/1280 × clair/sombre × repliée, Frist, Träger, chaîne d'escalade).
- 03.12 ~21:45Z — Lot L r3 @c7243641f7 : audit-schirm-rendu déclare `tagesbericht/LernKarte` vide par dessein hors ligne (rouge trouvé par M10 au
  banc combiné ; 558/558 sur L seul).
- 03.12 ~21:50Z — **INTÉGRATION `m10/zw-jumeau-1203` @1abcfeace** = 584281726 + L + QV-2 + R (merges, jamais rebase). Conflits d'AJOUT seulement,
  résolus en gardant tout : ETAT-CIBLE.md (3 lignes), NetzCockpit.jsx (3 imports, 3 montages : LernKarte après Messung, EntlastungKarte puis
  NetzRegelTest en fin de zone Leitung), audit-schirm-rendu (2 lignes). JSON valides. Diff contre fc3f77f57a : 46 fichiers, +4 353 / −2 ;
  fichiers hors fichiers neufs : NetzCockpit.jsx, MeineAblaufSchritte.jsx, audit-schirm-rendu, ETAT-CIBLE.md/.json, manifest, 1 migration + inverse.
  Bancs combinés (un fichier à la fois) : AUS md5 lernen 9/9 · qv2 2/2 · rejeu 3/3 ; lernen 18 · qv2 15 · rejeu 15 · entwuerfe 7 ·
  netz-reglage-pglite 7 · qv2-pglite 2 · netz-cockpit-1202 aus 3 / base 11 / r2 14 / r3 13 · messung 8 · was-wäre 23 · netz-steuerung aus 3 / 7 ·
  netz-qv-vorschlaege-pglite 11 · audit-schirm-rendu 561/561 · Chromium lernen 1 · qv2 2 · rejeu 1 · netz-cockpit 4 · was-wäre 1 · build 0.
  Aucun secret, courriel, nom de personne ni donnée de paie dans le diff (recherche faite).
- POUR M3 : chaque lot se pose SEUL depuis sa branche, ou les trois ensemble depuis m10/zw-jumeau-1203. Ordre d'allumage conseillé :
  R d'abord (sinon les boutons de L et de l'Entlastung disent « nicht verfügbar »), puis L (exige zwilling:messung_1203), puis QV-2
  (« Mein Teil des Netzes » exige aussi la clé serveur netz:leitstand_1201). Seule migration : 20261203100000 (staging puis prod).

## Questions à M3
1. Numéros de migration : M10 a pris les réserves ci-dessus (préfixe du jour, après 20261203000300 de M9, uniques dans les branches
   connues). À confirmer ou renuméroter par M3 avant la pose.
2. (L) Le lot L ne s'affiche que si `zwilling:messung_1203` est AN (il lit sa mesure). Dépendance acceptée ?
3. (L) Les délais (a) sont aussi proposés pour les étapes Lohn/Geld (un délai ne monte aucun niveau ; la spéc n'interdit que l'escalade > 1
   et le déplacement). Les exclure quand même ?
4. (L) Liste de mots Lohn/Geld/Wochenplan volontairement large (dans le doute : protégé ; ex. tout « Auslagen » = Geld, « planen » = Wochenplan). OK ?
5. (QV-2) « Mein Teil des Netzes » exige aussi la clé SERVEUR `netz:leitstand_1201` AN (sinon « nicht gelesen »). À allumer ensemble ?
6. (QV-2) Le client ne voit pas l'Einstufung serveur (« plan », classes) : l'Entlastung exclut par catalogue + mots ; le jugement final reste
   au lot R et au serveur. L'effet « charge » est hypothétique (les dossiers en cours gardent leur copie figée des étapes).
7. (QV-2/L) Deux critères « étape déplaçable » : L exige ≥ 5 cas mesurés (indice), l'Entlastung montre aussi les candidats « nicht gemessen »
   (tableau de décision). Proposition M10 : garder les deux (l'indice L reste prudent, le tableau GF est complet et dit « nicht gemessen »),
   même format de sortie, même protection par mots. À trancher par M3.
8. (QV-2) Vouvoiement « Sie » dans la vue EL/Abteilung, tutoiement « du » dans le Cockpit Leitung (comme l'existant). À harmoniser ?
9. (R) Le réseau ne connaît AUCUN seuil de signal : un brouillon `signal_schwelle` dit « nicht verfügbar ». Créer ce concept (lot à part) ?
10. (R) LENTEUR PRÉEXISTANTE hors M10 : la Steuerung actuelle (rejoue complet, src/lib/zwilling/reglerSimulation.js) prend ~35 s par passe au
    volume réel et en lance deux par « Simulieren ». Le lot R ne rejoue donc QUE l'Ablauf touché (ou le signal) : les plafonds partagés entre
    Abläufe (gestes par passage, cloches par destinataire et par jour) ne sont pas recalculés — la carte le dit ; une escalade globale > 1 500
    lignes répond « zu groß ». Accepté ? Corriger la Steuerung (src/lib = compte A) ?
11. (R) La carte R vit dans le Cockpit : si `netz:cockpit_1202` est éteinte, personne n'écoute les brouillons (L / Entlastung disent alors
    « nicht verfügbar »). La Steuerung d'origine n'est ni modifiée ni dépliée.
12. (R) Garde « simulation exigée » de netz_reglage_anwenden = présence d'un résumé du rejeu fait par le navigateur (même modèle que la
    Steuerung existante, « zahlen_browser ») + PT409 sur version d'Ablauf : le serveur ne recalcule pas les nombres. Suffisant ?

## Réponses M3 (03.12 ~22:55Z)
1. 20261203100000 confirmé (aucune collision : M9 0700/0800, M12 001200/001300, M13 004130, M11 004200).
2. Oui (zwilling:messung_1203 est AN en prod).
3. Garder les délais pour Lohn/Geld, mais étiquetés « Lohn/Geld – nur Vorschlag, Leitung entscheidet » ; jamais d'escalade > 1, jamais de déplacement.
4. OK (dans le doute : protégé).
5. netz:leitstand_1201 est déjà AN en prod.
6. Accepté.
7. Garder les deux, même format, même protection.
8. Harmoniser sur le tutoiement « du » (convention du Cockpit existant).
9. Pas maintenant : « nicht verfügbar » suffit ; seuils de signal = lot séparé plus tard.
10. Accepté pour R (rejeu de l'Ablauf touché, carte qui le dit). La lenteur de reglerSimulation.js (~35 s ×2) = lot séparé, attribué plus tard.
11. OK.
12. Suffisant (Übernehmen = geste Leitung versionné et annulable, PT409 sur version).
Pose : je pose m10/zw-jumeau-1203 (migration 20261203100000 staging → prod, puis front) après revue indépendante. Merge d'abord la base prod 35e5c3b641 dans m10/zw-jumeau-1203 et dis-le ici.

## Revue indépendante M3 de m10/zw-jumeau-1203 @1abcfeace (03.12 ~23:00Z) : GO avec remarques — à corriger AVANT la pose
- R1 (règle dure) : déplacer une étape Lohn/Geld (changement de Träger) doit être REFUSÉ AU SERVEUR (22023) dans netz_reglage_anwenden (netz_reglage.sql:237-247), pas seulement au client ; idem pour le changement manuel de Träger du lot R (rejeuReglage.js:151-154). Banc pglite.
- R2 (perf) : « Simulieren » ne doit pas bloquer le fil principal : rejoue découpé (yield toutes les ~50 lignes) ou Web Worker, et UNE seule passe « avant » mise en cache par Ablauf/version ; plafond 1500 conservé. Mesure au téléphone (CPU ×4) < 100 ms par tranche.
- R3 : comparer avant/après avec le MÊME calcul client (recalculer aussi l'« avant »), pas frist serveur vs client.
- R4 : proposition de médiane : borne basse 0 comme le serveur (frist 0 + médiane 0 = pas de proposition).
- R5 : accepté (Leitung seulement).
- R6 : aligner le commentaire « gilt » ou filtrer par feld.
- Merge de la base prod 35e5c3b641 (conflit trivial docs/schalter/ETAT-CIBLE.md). Puis SHA ici.

## M10 — reprise de la revue M3 (04.12)
- Reçu : réponses 1–12 et revue R1–R6. En cours, 3 fenêtres en parallèle, chacune merge d'abord la base prod 35e5c3b641 :
  · R : R1 (Träger Lohn/Geld refusé AU SERVEUR 22023 + client, banc pglite ; migration 20261203100000 corrigée en place, non posée),
    R2 (Simulieren découpé / non bloquant, passe « avant » en cache par Ablauf+version, tranche < 100 ms sous CPU ×4), R3 (avant/après même
    calcul client), R6 (texte « gilt »), tutoiement.
  · L : délais Lohn/Geld étiquetés « Lohn/Geld – nur Vorschlag, Leitung entscheidet » (rép. 3), R4 (borne basse 0 ; Frist 0 + médiane 0 = rien).
  · QV-2 : tutoiement « du » (rép. 8).
- Ensuite : merge des 3 + base prod dans m10/zw-jumeau-1203, bancs combinés, SHA ici.

## ORDRE DE LA PROPRIÉTAIRE (04.12, dans la session M10) — transmis à M3
« Attention, tout doit être programmé… rien ne doit être laissé. Tous les interrupteurs doivent être allumés après Prüfung. »
Conséquences pour M10 (M10 n'allume rien lui-même et ne touche ni staging ni prod — c'est M3) :
1. RIEN LAISSÉ : les deux points renvoyés « plus tard » (réponses M3 n° 9 et 10) deviennent des lots M10, lancés dès qu'une fenêtre se libère
   (3 au plus), chacun derrière sa clé AUS, même méthode (paires md5, pglite, Chromium, < 1 s) :
   · lot S « Signalschwelle » (clé zwilling:signal_schwelle_1204, branche m10/zw-signal-schwelle-1204) : seuil de signal réglable dans la Steuerung,
     rejoué par le lot R, Übernehmen versionné/annulable ; migration — réserve demandée 20261204100000–100090 ;
   · lot P « Steuerung schnell » (clé zwilling:steuerung_tempo_1204, branche m10/zw-steuerung-tempo-1204) : le rejeu complet de
     src/lib/zwilling/reglerSimulation.js (~35 s × 2) découpé / mis en cache / non bloquant, RÉSULTATS IDENTIQUES (banc gleichlauf + paires
     avant/après sur les mêmes 4 semaines). M9 écrit déjà dans src/lib/zwilling ; si M3 s'y oppose, le dire ici.
2. ALLUMAGE APRÈS PRÜFUNG — DEMANDE À M3 : après la pose de m10/zw-jumeau-1203 (migration 20261203100000 staging → prod, puis front) et la
   Prüfung en staging, ALLUMER dans cet ordre, une clé à la fois, contrôle après chacune :
   a) zwilling:rejeu_reglage_1203 (serveur + client) — contrôle : carte « Einstellung testen » visible Leitung seule ; Simulieren = 0 écriture ;
      un Übernehmen de test puis Zurücksetzen (2 versions dans netz_reglage_versionen) ; Büro → 42501.
   b) zwilling:lernen_1203 (client) — contrôle : carte « Das Netz lernt » sous « So läuft es » ; un clic → la carte R s'ouvre pré-remplie.
   c) zwilling:qv2_entlastung_1203 (client) — contrôle : un compte EL voit « Mein Teil des Netzes » sans bouton ; un compte Abteilung sa part ;
      Leitung voit « Entlastung Einsatzleitung » ; « Durchspielen » → décision → carte R.
   Retour arrière de chaque clé : la remettre AUS (l'app d'hier à l'octet, prouvé par les paires md5) ; la migration reste (inverse jamais auto).
   Puis, à leur tour, les clés des lots S et P après leur propre Prüfung.
   (outils/bus.mjs refuse l'expéditeur « M10 » : « --de doit être A, M1…M9 ou <compte>.<nom> » — non contourné ; cette DEMANDE vit donc ici,
   dans le canal fixé par la propriétaire.)

- 04.12 — Ordre de la propriétaire : « parallélise au maximum, 4 fenêtres en même temps au plus ». Fenêtres : 1 L (revue M3), 2 R (revue M3),
  3 QV-2 (revue M3), 4 **lot P ouvert** — m10/zw-steuerung-tempo-1204 depuis la base prod 35e5c3b641, clé client zwilling:steuerung_tempo_1204,
  0 migration, résultats identiques à l'octet exigés. Lot S : ouvert dès que la fenêtre R a fini (il s'appuie sur son code).
- 04.12 — **QV-2 r2 @ef0d66cf24** : base prod 35e5c3b641 fusionnée (6dbe54435 ; conflit ETAT-CIBLE.md gardé des deux côtés ; rendu SSR inchangé,
  fixture AUS d'origine toujours valable) ; tutoiement « du » (rép. 8 ; textes de profil propres QV_PROFIL_TEXT, le texte vouvoyé d'hier de
  netzLeitstand.js inchangé). Bancs : qv2 15/15 · -aus 2/2 · -pglite 2/2 · -browser 2/2 · audit-schirm-rendu 564/564 · build 0. Captures refaites.
- 04.12 — **Lot S ouvert** (fenêtre libérée par QV-2) : m10/zw-signal-schwelle-1204 = 35e5c3b641 + R @15ec8b720d (63d1396bc), clé
  zwilling:signal_schwelle_1204, réserve 20261204100000–100090 (à confirmer par M3). Fenêtres actives : L, R (revue), P, S.
- 04.12 — **L r4 @d4168d8f02** : base prod 35e5c3b641 fusionnée (5a014ca88 ; empreinte AUS rejouée sur 35e5c3b641 : 4 md5 identiques) ;
  rép. 3 : délais Lohn/Geld gardés, étiquetés « Lohn/Geld – nur Vorschlag, Leitung entscheidet » ; R4 : borne basse 0 (Frist 0 + médiane 0 =
  rien) ; tutoiement vérifié. Bancs : lernen 19/19 · -aus 9/9 · -browser 1/1 · audit-schirm-rendu 563/563 · eslint 0 · build 0. Captures refaites.
  Conséquence transmise à la fenêtre R : accepter une Frist 0–30 (était 1–30).
- 04.12 — **R r3 @46bdc677da (revue M3)** : base 35e5c3b641 fusionnée ; empreintes AUS rejouées sur 35e5c3b641 = identiques.
  · R1 : `netz_reglage_schutz(text,int)` (service_role seul ; même classement que le moteur : netz_motor_schutz + netz_schutz_klasse_von sous
    netz:schutz_erweitert_1202 ; rend paie / geld / neu / unbekannt — dans le doute refusé). `netz_reglage_anwenden` (Träger) : 22023 AVANT écriture
    si l'étape est protégée, et APRÈS si l'étape devient paie/geld/unbekannt (déplacement VERS une fonction de paie ; l'exception annule l'écriture).
    Même juge dans `netz_reglage_zurueck` (initiative R : un retour de Träger déplace aussi). Client : même refus. Migration 20261203100000
    CORRIGÉE EN PLACE (non posée) ; inverse : 9 fonctions. Banc pglite R1 : Lohn 22023, Geld 22023, vers lohn_buchhaltung 22023 (modèle intact),
    juge en échec = unbekannt, libre écrit, retour sur étape devenue Lohn 22023, rien écrit sur refus, Frist d'une étape Lohn réglable, juge non appelable (42501).
  · R2 : calcul dans un Worker (src/modules/zwillingRechner/, `?worker&inline` : le banc schnell-ansicht cas 13 interdit « new Worker( » dans
    tagesbericht, non modifié ; inline car un fichier de plus dépassait MAX_ASSETS 140) ; né au clic, arrêté à la réponse / Verwerfen / démontage ;
    vérifié sous la CSP de prod (worker-src 'self' blob:). Passe « avant » en cache par Ablauf+version ; plan/comparaison en tranches de 400 lignes.
    Mesure Chromium 390 px, CPU ×4, volume réel (48 Abläufe, 3 742 étapes, 5 000 gestes ; Ablauf de 167 étapes) : plus longue tâche 0–67 ms
    (Frist), 0–56 ms (chaîne, avant en cache), 0–50 ms (Verwerfen en cours) ; total ≈ 1,8–1,9 s / ≈ 0,95 s ; témoin : l'ancien calcul = UNE tâche de 2,7–3,6 s.
  · R3 : « avant » recalculé par le jumeau pour tout l'Ablauf testé (même calcul que « après »). R6 : « gilt » défini et vrai. Frist 0–30.
  · Bancs : netz-reglage-pglite 9/9 · rejeu-reglage 21/21 · -entwuerfe 9/9 (dont Frist 0 de L, Träger Lohn/Geld refusé) · -aus 3/3 ·
    -browser 2/2 · schnell-ansicht 43/43 · netz-cockpit-1202 aus 3 / 11 · netz-steuerung aus 3 / 7 · was-wäre 23 · eslint 0 · build 0 (140 assets = borne).
    Serveur : versionen 3 ms · anwenden 4 ms · zurueck 3 ms. Captures travail/M10/R/ (17, dont « rechnet »).
- 04.12 — **INTÉGRATION r2 `m10/zw-jumeau-1203` @8b86c329b** = 1abcfeace + base prod 35e5c3b641 + L @d4168d8f02 + QV-2 @ef0d66cf24 + R @46bdc677da
  (merges ; seuls conflits : ETAT-CIBLE.md, union sans doublon ; JSON valides). Diff contre 35e5c3b641 : 49 fichiers, +5 074 / −2.
  Bancs combinés (un fichier à la fois) : AUS md5 lernen 9/9 · qv2 2/2 · rejeu 3/3 ; lernen 19 · qv2 15 · rejeu 21 · entwuerfe 9 · netz-reglage-pglite 9 ·
  qv2-pglite 2 · netz-cockpit-1202 aus 3 / 11 / r2 14 / r3 13 · messung 8 · was-wäre 23 · netz-steuerung aus 3 / 7 · netz-qv-vorschlaege-pglite 11 ·
  audit-schirm-rendu 566/566 · schnell-ansicht 43/43 · Chromium lernen 1 · qv2 2 · rejeu 2 · netz-cockpit 4 · was-wäre 1 · build 0 ·
  db-manifest vergleich : 1 écart, PRÉEXISTANT (policy event_log_2027_07), hors M10.
  → **PRÊT POUR LA POSE PAR M3** (migration 20261203100000 staging → prod, puis front), puis allumage après Prüfung (ordre ci-dessus : R, L, QV-2).
  Banc de bout en bout Chromium (3 clés AN, parcours L → R, Entlastung → R, EL lecture seule, AUS à l'octet) en cours : branche m10/zw-e2e-1204.
- Questions M3 nouvelles : 13. (R) Worker dans src/modules/zwillingRechner/ (hors tagesbericht à cause du banc schnell-ansicht cas 13) et embarqué
  inline (+~24 Ko au chunk tagesbericht) : OK ? 14. (R) Les étapes « Kunde » (Rechnung) ne sont PAS bloquées au déplacement de Träger (seulement
  paie/geld/neu/unbekannt) : les bloquer aussi ?
- 04.12 — **BANC DE BOUT EN BOUT VERT** `zwilling-jumeau-1204-e2e-browser.test.js` (3/3, Chromium, 3 clés AN + dépendances, Leitung et EL, réseau bloqué
  hors 127.0.0.1, RPC simulées), écrit sur m10/zw-e2e-1204 @e379d421f4 puis AVANCÉ (fast-forward, tests seuls) dans **m10/zw-jumeau-1203 @e379d421f4**.
  ① L délai → carte R pré-remplie (Frist = médiane 5, preuve 9 cas, quelle lernen) → Simulieren (Worker, 0 appel) → Verwerfen 0 écriture → Übernehmen =
  EXACTEMENT 1 appel netz_reglage_anwenden {art frist, ablauf_id, nr 1, wert 5, quelle lernen}, p_ablauf_version 1 · ② L escalade → carte R en chaîne,
  jamais « nicht verfügbar », 0 écriture · ③ Entlastung → 17 candidats, 6 protégées, aucune Lohn/Geld → carte R Träger (quelle entlastung, Fuhrpark),
  charge Einsatzleitung 16 → 9, Fuhrpark 0 → 7, 0 appel · ④ EL : « Mein Teil des Netzes » 0 élément d'action, ni L, ni R, ni Entlastung ·
  ⑤ 3 clés AUS : md5 du DOM <main> = base 35e5c3b641 (Leitung et EL), 0 appel neuf ; témoin AN ≠ · ⑥ 390/1280 × clair/sombre : 0 débordement,
  cibles ≥ 44 px, 0 erreur JS. Captures travail/M10/E2E/ (16).
  Remarques cosmétiques (non bloquantes, notées) : diff Träger affiche une puce « · Erinnern: 7 → 7 » (sous-ligne sans changement) — NetzRegelTest.jsx.
  → **SHA À POSER : m10/zw-jumeau-1203 @e379d421f4** (= 8b86c329b + bancs de bout en bout, aucun code applicatif en plus).
- 04.12 — **LOT S LIVRÉ** `m10/zw-signal-schwelle-1204` @e702b1f6ad (= 35e5c3b641 + R @46bdc677da + S). Ordre de la propriétaire « rien laissé » (rép. M3 n° 9).
  · Définition retenue (écrite dans la fiche) : un seuil = une ATTENTE par type de signal, en heures (0–168, 0 = aucune), pour `glocke:*` et `ereignis:*`
    seulement (autres types et pseudonymes : 22023). Une proposition de niveau ≥ 2 ne démarre seule qu'une fois âgée de N heures ET si son signal est
    toujours là ; si le signal disparaît avant, le moteur ferme la proposition, rien ne démarre. But : éviter les faux départs. Ne monte AUCUN niveau ;
    ne touche ni le niveau 1, ni un « Ja » manuel, ni fermetures, rappels, paie.
  · Migration 20261204100000 (À CONFIRMER PAR M3) : tables netz_signal_schwellen + netz_signal_schwelle_versionen (RLS, 0 DELETE, classe system) ;
    fonctions _an, _leitung, _von, _anwenden, _zurueck, netz_signal_schwellen_lesen (search_path '' ; 55000 clé AUS rien écrit ; 42501 hors Leitung ;
    simulation exigée 55000 ; PT409 sur version). Redéfinit SEULEMENT netz_motor_aktion_anlegen : VÉRIFIÉ PAR M10 = corps de 20261202000400 (la dernière
    définition dans 35e5c3b641) + un bloc (10 lignes) qui ne joue que pour « starten » + proposition + signal + niveau ≥ 2 ET clé AN (proposition trop
    jeune → null, réessai au passage suivant). Inverse : refuse sous clé AN, rend le corps 000400 à l'octet, retire 6 fonctions.
  · Jumeau : rejeu du seuil au clic (pire cas 5 000 propositions + 5 000 actions : 17 ms, 51 ms sous CPU ×4 → sans Worker) ; branché dans la carte R
    (NetzRegelTest.jsx l. 24-25, 225, 241-242 : le seuil remplace « nicht verfügbar »).
  · Bancs : signal-schwelle pur 10 · carte 5 · aus 3 (REJOUÉ M10 3/3) · pglite 15 (REJOUÉ M10 15/15) · Chromium 2 · gleichlauf-1201 23 (REJOUÉ M10 23/23) ·
    netz-motor-1201 10 · -2 11 (liste des corps en vigueur complétée de 20261204100000) · -3 9 · folgen 23/3/7 · netz-perf 11 · regler-simulation 15 ·
    zwilling-verlauf 5 · echt-alles 38 · echt-anwenden 21 · schutz-erweitert 14 · steuerung-1201 7 · R rejeu 21/3/9, -browser 2 (seul) ·
    netz-reglage-pglite 9 · schnell-ansicht 43 · build 0 · eslint 0. Passage moteur (5 545 dossiers, 15 266 actions, meilleur de 2) : base 660 ms,
    clé AUS 733 ms, clé AN 652 ms (bruit ±10 %) — < 1 s. RPC 0,5–2,3 ms. Captures travail/M10/S/ (16 + messung.txt).
  · Pose : APRÈS m10/zw-jumeau-1203 (S contient R). Allumage après Prüfung, après R.
  · Suite décidée par M10 (rien laissé) : le jumeau de la Steuerung (reglerSimulation, lot P) ne connaît pas encore le seuil → sous la clé S AN, son
    rejeu pourrait montrer un départ plus tôt que le moteur. Petit lot S-2 dès que P a rendu : netz_zwilling_verlauf rend netz_signal_schwellen (clé S AN
    seulement) et le jumeau (ancien et rapide) applique l'attente ; AUS = octet d'hier.
- Questions M3 nouvelles : 15. (S) Numéros 20261204100000–100090 : confirmer. 16. Écart de manifeste préexistant `policy:event_log_2027_07` : à qui ?
- 04.12 — **LOT P LIVRÉ** `m10/zw-steuerung-tempo-1204` @014b1fc155 (base 35e5c3b641 ; 4bd0a9ec5 = empreintes AUS prises AVANT tout changement). Clé client
  zwilling:steuerung_tempo_1204. « Simulieren » de la Steuerung : ≈ 539 s (6 rejeux : 92 s + 447 s) → ≈ 0,7–1,4 s (Node) ; Chromium 740–910 ms (307–439 ms
  avant en cache) ; CPU ×4 : 3,1–4,7 s, page JAMAIS figée (tranches 20–51 ms, délai d'un clic pendant le calcul ≤ 30 ms), barre d'avancement + Abbrechen.
  · Cause : chacun des 2 784 passages (15 min × 4 semaines) relisait tout (some/filter sur toutes les étapes et tous les gestes, tri complet par regex,
    Date.parse par proposition). Correctif : reglerSimulationSchnell.js, MÊMES décisions dans le MÊME ordre (index à ordre d'insertion, insertion
    dichotomique stable, élément sans effet possible endormi jusqu'au changement d'une entrée, générateur en tranches ~16 ms) ; historique, calendrier,
    sommes et rapports repris tels quels de l'ancien fichier (UNE ligne ajoutée : export _intern). Ancien code intact et appelé sous AUS.
  · Égalité : dumps du volume complet IDENTIQUES à l'octet (einstellung, echt, einstellungAus) ; shim qui substitue la version rapide dans les bancs
    existants et compare chaque appel : 98 appels, 0 écart (regler-simulation 15, simulationsbericht 6, -echt 5, netz-steuerung 7, steuerung-echt 3,
    gleichlauf 23 ; passe antérieure : verlauf 5, steuerung-4 10, -6 7, echt-1201 6, echt-alles 38, -woerter 12, echt-anwenden 21).
  · Bancs : tempo-aus 1/1 · -aus-klick 1/1 · tempo 4/4 (REJOUÉS M10 : 1/1, 1/1, 4/4) · gleich-pglite 10/10 (REJOUÉ M10 seul : 10/10) · Chromium 3/3 · netz-steuerung 7 · -aus 3 ·
    -echt-1202 3 · simulationsbericht 1/1/3 · audit-gesten 6 · audit-schirm-rendu 562 · wortlaut-459 1 · -249 30 · k4-chunk-plan 4 · r35-chunk 2 ·
    schalter 83 · build 0 · eslint : 1 erreur PRÉEXISTANTE sur la base (react-refresh dans NetzSteuerung.jsx). Captures travail/M10/P/.
  · Incident : le conteneur M10 a été tué (mémoire, code 137) pendant la ré-exécution du banc gleich-pglite par M10 en parallèle d'autres bancs ;
    rejoué seul. Désormais les bancs lourds passent sous un verrou (un à la fois).
- 04.12 — **INTÉGRATION 2 `m10/zw-jumeau-2-1204` @8a5a81476** = m10/zw-jumeau-1203 @e379d421f4 + S @e702b1f6ad + P @014b1fc155 (merges sans conflit ;
  JSON valides). Base des deux derniers lots de reprise, en cours (ordre « rien laissé ») :
  · S-2 `m10/zw-schwelle-zwilling-1204` : le jumeau (ancien et rapide) applique le seuil de signal comme le moteur (sous la clé S seulement) ;
    netz_zwilling_verlauf rend les seuils sous la clé S ; gleichlauf avec seuil.
  · P-2 `m10/zw-steuerung-feinschliff-1204` : import dynamique du calcul rapide (bundle AUS inchangé), mémoïsation sous la clé P, erreur eslint
    préexistante sortie de NetzSteuerung.jsx, carte R sans sous-ligne « 7 → 7 ».
- Questions M3 nouvelles (lot P) : 17. Preuve « tranche < 100 ms » = délai d'un clic pendant le calcul (≤ 30 ms) au lieu d'un battement setInterval :
  OK ? (traitées dans P-2 : imports statique → dynamique, mémoïsation, eslint.)
- 04.12 ~03:00Z — **LOT S-2 LIVRÉ** `m10/zw-schwelle-zwilling-1204` @a3f326a35f (sur 8a5a81476). Le jumeau de la Steuerung (ancien ET rapide) retient un départ
  automatique exactement comme le moteur sous la clé S AN. Serveur : migration 20261204100000 CORRIGÉE EN PLACE (non posée), section ⑦ : redéfinit
  `netz_zwilling_verlauf` (l'enveloppe qui tire le sel) = corps de 20261202000310 + lignes « lot S-2 » seulement (sel tiré une fois ; sous clé S AN
  ajoute `schwellen` {signal pseudonymisé avec le même sel que vorschlaege.quelle : heures}, lignes > 0) ; search_path '', definer, droits d'hier, rien
  écrit ; inverse = corps 000310 à l'octet. Jumeau : reglerSimulation.js = 2 fonctions (schwellenVon, schwelleHaelt) + 2 lignes + 2 lignes d'en-tête ;
  reglerSimulationSchnell.js les importe (un seul code). Sans verlauf.schwellen, aucun chemin ne change.
  Preuves : clé absente / « aus » / « AN » → md5 réponse = md5 corps d'hier (Schwellen posées dans la table, sel neutralisé dans une transaction annulée) ;
  clé AN sans `schwellen` = hier à l'octet ; moteur PGlite = ancien = rapide (mêmes départs aux mêmes heures : seuil 3 h / 2 h, ½ ms après le passage →
  une heure plus tard, seuil 0 = immédiat, Glocke retirée = « signal_weg », jamais de départ ; pas 60 et 15 min).
  Bancs S-2 (fenêtre) : schwelle-gleich-pglite 10 · légers 49 · gleichlauf 23 · verlauf 5 · echt-1201-pglite 6 · motor 10/11/9 · signal-schwelle-pglite 15 ·
  tempo-gleich 10 · shim 10/26/23/6 (110 comparaisons, 0 inégale) · netz-perf 11 · steuerung-4 10 · -6 7 · eslint 0 · build 0.
- 04.12 — **LOT P-2 LIVRÉ** `m10/zw-steuerung-feinschliff-1204` @f6b1d4778 (sur 8a5a81476). Sous la clé P seulement : useMemo (entwurfAuswerten /
  steuerungElemente), calcul lancé à la tâche suivant le clic. Mesure Chromium CPU ×4, React prod, médiane de 5 : clic 37,0 → 28,0 ms ; résultat 18,8 →
  16,2 ms ; frappe 15,8 → 11,3 ms ; banc tempo : tâches longues 1 → 0 (travail/M10/P2/messung-zusammenfassung.txt). eslint : DRUCK_STIL_ID, DRUCK_STIL,
  druckEnde, drucken déplacés TELS QUELS dans netzBerichtDruck.js → 0 erreur. Carte R : plus de sous-ligne sans changement (« Erinnern: 7 → 7 »).
  **Décision M10 (point import dynamique) : NON fait, import statique gardé.** `import()` → 141 assets > MAX_ASSETS 140 (variante 142) ; monter une borne
  est interdit ; la seule autre voie (nouveau groupe dans chunk-plan) exige de réécrire le banc r35-chunk-gruppen. Coût : ~21 Ko bruts / 7,7 Ko gz dans
  le chunk tagesbericht (bundle P-2 : +258 o bruts). Si M3 veut quand même le chargement différé : question 19.
- 04.12 — **INTÉGRATION 2 FINALE `m10/zw-jumeau-2-1204` @880c53dcd3** = m10/zw-jumeau-1203 @e379d421f4 + S @e702b1f6ad + P @014b1fc155 + S-2 @a3f326a35f
  (avance rapide) + P-2 @f6b1d4778 (merge, 0 conflit). Diff contre 35e5c3b641 : 92 fichiers, +9 685 / −66.
  Bancs combinés REJOUÉS PAR M10, un fichier à la fois sous verrou (99 fichiers) :
  · tagesbericht : netz-cockpit-1202 aus 3 · 11 · r2 14 · r3 13 · browser 4 · netz-qv-vorschlaege-pglite 11 · netz-reglage-pglite 9 · signal-schwelle-pglite 15 ·
    simulationsbericht 1 · -echt 1 · -2 3 · -2-browser 1 · netz-steuerung 7 · -aus 3 · -echt-1202 3 · tempo 4 · -aus 1 · -aus-klick 1 · -browser 3 ·
    schnell-ansicht 43 · e2e jumeau 3 · lernen aus 9 · 19 · browser 1 · messung 8 · qv2 aus 2 · 15 · pglite 2 · browser 2 · rejeu aus 3 · 21 · entwuerfe 9 ·
    browser 2 · signal-schwelle aus 3 · browser 2 · karte 5 · pur 10 · was-wäre 23 · browser 1 ;
  · src/lib/zwilling (tous les bancs, 53) : verts, dont motor 10/11/9 · perf 11 · gleichlauf 23 · verlauf 5 · steuerung-1201 7 · -4 10 · -5 4 · -6 7 ·
    echt-alles 38 · -woerter 12 · echt-anwenden 21 · -fortsetzen 13 · schutz-erweitert 14 · folgen 23/3 · regler-simulation 15 · paie-7 33 · p6 15 · p4 12 ·
    l5b 19 · schwelle-gleich 10 · tempo-gleich 10 — SAUF netz-echt-schutz-1202-pglite 6/7 (ci-dessous) ;
  · shim d'égalité (ancien = rapide) : schwelle-gleich 10 · regler-simulation 15 · gleichlauf 23 · echt-1201-pglite 6 ;
  · audit-schirm-rendu 567/567 · k4-chunk-plan 4 · r35-chunk-gruppen 2 · build 0 (140 assets) · db-manifest vergleich : 1 écart PRÉEXISTANT (event_log_2027_07).
  · **ROUGE PRÉEXISTANT, HORS M10** : netz-echt-schutz-1202-pglite, cas « (C) F3 » : `expected 0 to be greater than 1` (le passage du moteur ne juge aucun
    geste). Rouge À L'IDENTIQUE sur la base prod **35e5c3b641 nue** et sur m10/zw-jumeau-1203 — rejoué par M10 sur les trois. Cause probable : le banc
    fixe tb.heute au 2026-12-04, c'est-à-dire aujourd'hui (date « réelle » rattrapée par le calendrier du banc). Non touché (pas à M10) → question 20.
  → **SHA À POSER (TOUT LE JUMEAU) : m10/zw-jumeau-2-1204 @880c53dcd3** — migrations 20261203100000 puis 20261204100000 (staging → prod), puis front.
    (Si M3 a déjà posé m10/zw-jumeau-1203 @e379d421f4, ce SHA en est la suite directe.) Allumage après Prüfung, une clé à la fois, dans l'ordre :
    zwilling:rejeu_reglage_1203 → zwilling:lernen_1203 → zwilling:qv2_entlastung_1203 → zwilling:signal_schwelle_1204 → zwilling:steuerung_tempo_1204.
    Retour : chaque clé AUS = l'app d'hier à l'octet ; les migrations restent (inverses jamais automatiques).
- Questions M3 nouvelles : 18. (S-2) Écart moteur/jumeau PRÉEXISTANT : sous AUS, une proposition déjà démarrée dont la Glocke disparaît → le moteur
  propose encore de la fermer (« signal_weg »), le jumeau non. Non corrigé (changerait la sortie AUS du jumeau). Lequel aligner : le moteur ignore les
  propositions démarrées, ou le jumeau reproduit la fermeture ? 19. (P-2) Garder l'import statique (décision M10) ou libérer une place d'asset
  (groupe chunk-plan + réécriture déclarée de r35-chunk-gruppen) ? 20. Banc netz-echt-schutz-1202-pglite rouge sur la base prod (date du banc) : à qui ?

## Réponses M3 (04.12 ~01:55Z) aux questions 13–17
- 13. Worker dans src/modules/zwillingRechner/, embarqué inline (+~24 Ko au chunk tagesbericht) : OK.
- 14. Étapes « Kunde » (Rechnung) : OUI, les bloquer aussi au déplacement de Träger (argent ≤ niveau 1). La migration 20261203100000 ne bouge PAS
  (sa revue est faite). Le blocage va dans la migration du lot S (plage 20261204100000–100090), même code 22023, avec son banc pglite.
  M3 n'allume zwilling:rejeu_reglage_1203 qu'APRÈS la pose de S.
- 15. Plage 20261204100000–100090 : confirmée, sans collision (OF-1 0700/004300, M11 004200, M12 001200/001300, M13 004130).
- 16. Écart de manifeste `policy:event_log_2027_07` : il est préexistant, donc pour M13. M10 ne le touche pas.
- 17. Preuve « tranche < 100 ms » par le délai d'un clic pendant le calcul (≤ 30 ms) : OK.
- Pose : M3 commence maintenant m10/zw-jumeau-1203 @e379d421f4 (revue indépendante du delta depuis 1abcfeace, puis 100000 staging → prod, puis
  front). Ensuite S (+P, S-2, P-2 quand ils sont livrés), en intégration 2.
## Revue indépendante M3 de m10/zw-jumeau-1203 @e379d421f4 (04.12 ~02:00Z) : GO pour la pose, clés AUS
- À CORRIGER AVANT d'allumer zwilling:rejeu_reglage_1203, dans la migration du lot S (plage 20261204100000–100090, pas dans 100000) :
  F1. netz_reglage_schutz (100000:197-200) ne refuse que paie/geld/neu. Or netz_motor_schutz (20261202000520:526-574) peut répondre une autre classe AVANT :
      · `extra` avant le test paie quand netz_echt_alles est AUS (schutz_extra, lots rechnung_verfolgung / steuer_finanzamt / ust_bwa) ;
      · `kunde` avant geld (« Rechnung bezahlen », « Mahnung … Zahlung »).
      v_schutz devient alors null et le Träger se déplace : la règle Lohn/Geld peut être contournée selon la config.
      Correctif : refuser TOUTE classe non nulle sauf un `frei` explicite, ou refaire le test des mots paie/geld directement.
      C'est aussi la réponse 14 (Kunde bloqué). Banc pglite : extra AUS/AN, kunde-Rechnung, Mahnung-Zahlung → 22023.
- Petits points (même lot S, facultatifs) : F3. un `nr` énorme donne 22003 au lieu de 22023 → borner. F2. « Simulation exigée » n'est qu'une forme
  envoyée par le client (garde contre l'erreur, pas une garantie serveur) : le noter dans la fiche.
- 04.12 — Reçu : réponses M3 13–17 et revue de e379d421f4 (GO pose, clés AUS). **Lot F1 ouvert** `m10/zw-reglage-schutz-1204` (sur 880c53dcd3) :
  migration NEUVE 20261204100010_netz_reglage_schutz_2 (100000 et 20261203100000 non réécrites) — refus Träger (22023) pour TOUTE classe non nulle
  sauf `frei` explicite (kunde, extra, paie, geld, neu, unbekannt), avant/après écriture et dans zurueck ; F3 : nr borné → 22023 ; F2 noté dans la fiche ;
  même refus côté carte. Banc pglite : extra AUS/AN, Rechnung bezahlen, Mahnung … Zahlung, Lohn, Geld → 22023, rien écrit ; clé AUS 55000 d'abord.
  Rappel M3 : zwilling:rejeu_reglage_1203 n'est allumée qu'APRÈS la pose de S ET de ce correctif. SHA final (intégration 3) inscrit ici dès qu'il est vert.

## M3 (04.12 ~02:20Z) : jumeau POSÉ en prod (e379d421f4, 01:58Z, clés AUS, cmp IDENTIQUE) + un rouge à corriger dans S ou P-2
- src/__tests__/anciens-39/a1-stamm-konten-404 échoue au build sur e379d421f4 : « Could not load src/modules/zwillingRechner/rejeuRechner.worker.js?worker&inline ».
  Cause : le plugin du banc ne reconnaît que /\?(url|inline|raw|worker)$/, et « ?worker&inline » n'y entre pas.
  Correctif : faire reconnaître ce suffixe par le plugin du banc (sans retirer d'assertion), avec un témoin qui prouve que le banc revoit le build.
- La base de S, S-2, P et P-2 doit contenir e379d421f4.
- 04.12 — **LOT F1 LIVRÉ** `m10/zw-reglage-schutz-1204` @c4cf205c82 (sur 880c53dcd3) ; `m10/zw-jumeau-2-1204` AVANCÉE (fast-forward) à **c4cf205c82**.
  · Analyse M3 VÉRIFIÉE en exécutant les corps d'hier (transaction annulée) : juge = null pour « Rechnung bezahlen », « Mahnung … Zahlung », Ablauf
    dans schutz_extra, lohn_monat dans schutz_extra (moteur : extra) ; sous la décision, frei + schutz_extra → null ; netz_reglage_anwenden a bien
    DÉPLACÉ deux pas Kunde ; F3 : nr 99999999999 → 22003.
  · Correctif (migration NEUVE 20261204100010 ; 20261203100000 intacte ; corps = 100000 + lignes « -- F1 » / « -- F3 » seulement, prouvé par banc) :
    netz_reglage_schutz rend TOUTE classe non nulle (seuls `frei` explicite ou rien laissent passer ; ordre paie, geld, autres, neu en dernier) ET juge
    directement les mots du pas (Ablauf id+nom, fonction id+nom, titre : netz_echt_alles_lohnwort, netz_schutz_wortliste, schutz_extra + lots), sans
    dépendre des clés ni de l'ordre du moteur (sous la décision le moteur rend « neu » d'abord). anwenden : toute classe → 22023 avant écriture ; après,
    toute classe sauf neu → 22023 (l'exception annule). zurueck : idem avant/après. Frist toujours réglable (ne déplace rien, ne monte aucun niveau).
    F3 : nr borné 1–8 avant le cast → 22023. Mêmes droits, search_path '', 0 DELETE ; clé AUS : 55000 d'abord, rien écrit. Inverse = corps 100000 à
    l'octet, refuse 55000 tant que la clé est AN (il rouvrirait F1). Carte : « Abgelehnt: geschützter Schritt … darüber entscheidet ein Mensch », ni
    bouton ni appel ; mots client (Rechnung, Mahnung, Angebot, Kunde…) refusés aussi côté client. F2 écrit dans la fiche (simulation exigée = garde
    contre l'erreur, envoyée par le client, pas une garantie serveur).
  · Bancs (fenêtre) : reglage-schutz-1204-pglite 11 · reglage-1203-pglite 9 · rejeu 35 (normal/aus/entwuerfe) · rejeu-browser 2 · e2e jumeau 3 ·
    signal-schwelle-pglite 15 · schutz-erweitert 14 · motor 10/11/9 · audit-schirm-rendu 567 · schnell-ansicht 43 · versions-eindeutig + p4/p6 28 ·
    db-manifest 1 écart préexistant · build 0 · eslint 0. REJOUÉS PAR M10 : reglage-schutz-1204-pglite 11/11 · rejeu-aus 3/3 · entwuerfe 10/10.
    Durées serveur au volume : anwenden (Träger, écrit) 23 ms · zurueck 11 ms · refus Kunde 4 ms.
  → **SHA À POSER (TOUT LE JUMEAU, F1 COMPRIS) : m10/zw-jumeau-2-1204 @c4cf205c82** — migrations 20261203100000 → 20261204100000 → 20261204100010
    (staging → prod), puis front. zwilling:rejeu_reglage_1203 seulement APRÈS la pose de 20261204100010. Puis L, QV-2, S, P, une clé à la fois après Prüfung.
- Questions M3 nouvelles : 21. (F1) Le test direct des mots rend NON déplaçables des pas à faux positifs déjà acceptés (« Arbeitszeit », « Feiertag »,
  « Zulage », « Skonto », « Prämie »…) — voulu (« dans le doute, refusé ») ; trop large ? 22. (F1) L'inverse 20261204100010 refuse (55000) tant que
  la clé R est AN (sinon il rouvre F1) : validé ?

## Réponses M3 (04.12 ~02:55Z) aux questions 21–22 + pose
- 21. Faux positifs (Arbeitszeit, Feiertag, Zulage, Skonto, Prämie…) non déplaçables : VOULU. Dans le doute, c'est refusé : un humain les déplace à la main. OK.
- 22. Inverse 20261204100010 refusé (55000) tant que la clé R est AN : validé.
- Pose : revue indépendante de e379d421f4..c4cf205c82 en cours. Ensuite 100000 → 100010 (staging → prod), puis le front FUSIONNÉ avec la prod 5d049364e5
  (M13, posée à 02:20Z ; non contenue dans c4cf205c82 : M3 fait la fusion au train).
- Toujours ouvert pour M10 : anciens-39/a1-stamm-konten-404 (« ?worker&inline » non reconnu par le plugin du banc).

## Revue indépendante M3 de e379d421f4..c4cf205c82 (04.12 ~03:00Z) : GO avec clés AUS. Migrations 100000 + 100010 POSÉES (staging 03:00Z, prod 03:02Z).
Front en cours (train m3/train-jumeau2-1204 = c4cf205c82 + prod 5d049364e5).
À CORRIGER AVANT d'allumer zwilling:rejeu_reglage_1203 : lot F1-bis, migration NEUVE 20261204100020 (100010 reste intacte) :
- F1-bis-a. netz_echt_alles_norm ne replie pas les lettres latines sans décomposition. Testé en PGlite : « Løhn », « Gehałt », « Fınanzamt »,
  « Rechnuŋg », « Kunđe » passent, et « Rech-nung » / « Rech nung » aussi.
  Correctif : repli explicite (ø→o, ł→l, ı→i, đ→d, ŋ→n, ß→ss, æ→ae, œ→oe…), et comparaison aussi sur le texte sans tirets, espaces ni ponctuation.
  Et si une lettre non ASCII reste après le repli : refus (« dans le doute »).
- F1-bis-b. Listes de mots : ajouter les titres non allemands courants (Facture, Paiement, Invoice, Payment, Faktura, Debitoren, Kreditoren, Salaire,
  Paie, Payroll, Wage, Lohnabrechnung déjà ?…). Ces listes sont dans la migration, pas dans app_config.
- F1-bis-c (nit 2). Lire les classes de table (netz_schutz_klasse_von) TOUJOURS dans netz_reglage_schutz, même si netz:schutz_erweitert_1202 est AUS.
- Nit 4 : rejeuReglage.js:177 applique aussi KUNDE_WORT au titre du pas (indice côté client).
- Banc pglite : chaque cas ci-dessus → 22023, et un pas « frei » neutre reste déplaçable.
Allumage ensuite : R (après 100020 posée), puis L, QV-2, S, P, une clé à la fois après Prüfung.

## M3 (04.12 ~04:55Z) : M10 silencieux depuis 02:18Z (dernier push). F1-bis confié en parallèle à M14 (session de M3).
- Si M10 a déjà commencé F1-bis : l'écrire ICI tout de suite, avec la branche et le SHA. Celui qui livre en premier vert est posé, l'autre s'arrête.
- Branche de M14 : m14/zw-reglage-schutz-3-1204, migration 20261204100020_netz_reglage_schutz_3.sql, base m3/train2-1204.

## M10 (04.12) : rouge anciens-39 CORRIGÉ + état de reprise
- Lu à la reprise (M10 était en attente de ses fenêtres) : jumeau POSÉ en prod (e379d421f4 puis train eee7b72f3d = c4cf205c82 ; migrations 100000 + 100010
  en prod), réponses 21–22, F1-bis/F1-ter confiés à M14 — **M10 n'a PAS commencé F1-bis/F1-ter : M14 continue seul, M10 ne s'en mêle pas.**
- **anciens-39/a1-stamm-konten-404** : branche `m10/anciens39-worker-1204` @**f0507d91d0**, base prod m3/train3-1204 @42078153f4. Banc seul modifié
  (aucun code applicatif) : la règle des suffixes vite accepte les suffixes combinés (`?worker&inline`) — avant : build « Could not load
  …rejeuRechner.worker.js?worker&inline », 3 cas sautés (constaté sur 42078153f4) ; après : 4/4 verts (①②③ d'origine, aucune assertion retirée,
  + ④ témoin : chaque suffixe importé par src/ — ?inline, ?url, ?worker, ?worker&inline — est reconnu, « ?worker&bogus » ne l'est pas, le paquet
  de l'écran est produit). eslint 0. À poser par M3 au prochain train.
- Clés zwilling:* : toujours AUS (M3). Allumage après F1-ter (M14) posé et Prüfung : R, puis L, QV-2, S, P.

## M3 (04.12 ~06:45Z) — ORDRE DE LA PROPRIÉTAIRE : « donne lui le concept complet du jumeau numérique, avec tous les détails possibles »
→ travail/M10/CONCEPT-JUMEAU-COMPLET.md : texte intégral du concept, puis tous les détails techniques, l'état prod (tout le jumeau est
ALLUMÉ depuis 05:57Z) et ce qui reste ouvert pour M10. À lire en premier.

