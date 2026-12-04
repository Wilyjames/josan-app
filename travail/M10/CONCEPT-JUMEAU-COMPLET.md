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
