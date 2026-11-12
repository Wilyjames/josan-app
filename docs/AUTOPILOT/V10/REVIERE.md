# V10 · LE REGISTRE DES REVIERE : LE TEST UNIQUE

Fondé le 28.08.2026 sur trois phrases de le propriétaire, verbatim :
« je veux que la v10 reprend tout a zero » ·
« oui la v10 doit optimiser tout les 3 test en 1 seul..donc a partir des
100 text , les traverseau et les axes creer..un test qui englobe tout
les question , tout les tests , scenariaux , tranversales et Axes en
meme temps » ·
« la v10 ne doit oublier ou ignorer aucun aspect..tout doit etre pris
en compte.. ».

Ce registre est la forme du test unique : l'application découpée en
Reviere, chaque Revier portant UN dossier qui joue EN MÊME TEMPS le
scénario métier (l'héritier des cent tests), les quinze questions des
axes (la batterie), et les transversaux du lieu. Le concept fait foi :
docs/AUTOPILOT/KONZEPT-V10.md, chapitre 18.

<!-- 03.09.2026 · K-1452..K-1524 · l'en-tête ne racontait que le jour de
     la fondation (28.08), quand le registre était encore à ouvrir.
     Mesuré ce matin : les 26 dossiers existent, le garde de complétude
     rend ROUGE, la nuit des agents a versé 73 graves au casier. L'état
     d'origine reste écrit ; cette ligne le corrige, elle ne l'efface
     pas. -->
ÉTAT AU 03.09.2026 — le registre est OUVERT et en campagne. Les 26
dossiers sont rédigés sous docs/AUTOPILOT/V10/DOSSIERS/ (R01.md à
R26.md, plus SPECIAUX.md) ; le garde de complétude est ROUGE, 482
revendiqués sur 488 (§3bis) ; le casier des défauts a gagné la nuit des
32 agents du 02.09 et sa convention de preuve (§3quater).

<!-- 03.09.2026, matin · ENTSCHEIDUNGEN-31-2026-09-03.md · la ligne
     ci-dessus s'arrêtait à la nuit. La campagne des agents est FINIE
     depuis ce matin : 69 des 73 clés de campagne sont closes, et les 31
     règles restées en suspens sont tranchées et posées dans le code.
     Un Revier qui joue encore l'ancienne règle rend rouge une app qui
     obéit à la nouvelle : §3quinquies. -->
ÉTAT AU 03.09.2026, MATIN — LA CAMPAGNE DES AGENTS EST FINIE. Registre
de campagne : 69 des 73 clés FERMÉES par RELECTURE DU BANC — on clôt
sur la preuve qui s'est retournée en `it(…)`, jamais sur un rapport
(« un rapport n'est pas un constat ») ; quatre restent ouvertes —
K-1462, K-1463, K-1468, K-1469. Les 31 questions de règle laissées par la vague
des 42 sont TRANCHÉES en bloc par le propriétaire et POSÉES par quinze agents
d'implémentation (§3quinquies). La garde des migrations est à 57.


## 1. LA LOI DE COMPLÉTUDE

La troisième phrase de le propriétaire est la loi du registre : la fusion de
trois séries en une seule doit être prouvée SANS PERTE, par énumération
mécanique, jamais par bonne intention. Sept gardes, tous exécutables,
tous rouges tant qu'un trou existe :

G1, les cent tests, AU NIVEAU DE LA CLAUSE : chaque clause de chaque
TEST 1..100 est revendiquée nommément par un Revier, dans une table de
répartition tenue au registre (un test peut se répartir sur plusieurs
Reviere, une clause jamais sur zéro). Une clause orpheline met le
registre en rouge, et le texte source reste l'autorité verbatim (loi
anti-simplification, 1bis).

G2, les quinze axes : le formulaire de dossier impose quinze rubriques,
une par axe. Une rubrique ne peut être que JOUÉE (avec sa preuve) ou
SANS OBJET (avec son motif écrit). Un dossier à quatorze rubriques
n'est pas jouable.

G3, les transversaux : la concurrence (TEST 97), l'intégrité et les
cascades (TEST 98) et la répétition et la panne appartiennent au
TRANSVERSAL DU LIEU de chaque dossier ; les propositions (TEST 95) à
chaque Revier dont les écrans proposent ; la sécurité et le mobile
(TEST 99) à la batterie de chaque Revier ; le Demo-Modus (TEST 96) et
le Werksreset (TEST 100) forment deux Reviere propres, parce qu'ils
sont globaux par nature.

G4, le Wortlaut : chaque entrée du REGISTRE (les numéros à partir de
10, énumérés par l'autorité unique scripts/wortlaut-registre.mjs, jamais
par une regex recopiée : l'invariant du n°298) est revendiquée par au
moins un Revier. Les blocs anciens à sous-numéros (1) à (9) sont
AMBIGUS par construction (cinq blocs portent le (1)) : ils ne se
revendiquent pas par clé de numéro, ils sont couverts par la lecture
clause par clause (rubrique A15) et par la couverture générée de la Loi
vivante. Le registre n'est pas fini quand le dernier Revier est sec :
il est fini quand la couverture ne montre plus aucun trou. Une entrée
nouvelle du Wortlaut sans Revier preneur met le registre en rouge.

G5, la surface du code : chaque dossier de module de src, chaque clé
state, chaque entrée de menu, chaque porte d'export (PDF, CSV, DATEV,
Excel), chaque producteur de notification est revendiqué par au moins
un Revier. Les balayages énumèrent ; ce que personne ne revendique met
le registre en rouge.

G6, le casier des défauts : chacun des défauts n155..n<NNN> de la
campagne v6 est affecté au Revier qui hérite de sa garde ; sa preuve de
régression (sonde SCHIRM ou banc) vit dans ce Revier et monte la garde
à la Porte. Aucun défaut payé n'est oublié, aucun ne peut revenir sans
déclencher l'alarme de son Revier.

<!-- 03.09.2026 · K-1452..K-1524 · G6 ne connaissait qu'une famille de
     défauts, les n<NNN> de la v6. Mesuré : 73 graves confirmés de la
     nuit des agents sont au registre SANS numéro n, sous la clé
     « <Revier>|agenten-… ». Sans cette ligne, G6 les croit hors de sa
     garde. -->
G6 garde depuis le 02.09 une SECONDE famille : les défauts de la nuit
des agents, qui n'ont pas de numéro n<NNN> et sont inscrits au registre
sous la clé « <Revier>|agenten-… ». La règle ne change pas — le défaut
est affecté au Revier de son lieu, sa preuve vit dans ce Revier et monte
la garde à la Porte — seule la forme de la preuve est neuve : un banc
`it.fails` qui se retourne en `it(…)` le jour de la réparation
(§3quater). Le garde énumérant de G6 (scripts/v10/gardes/vollstaendigkeit.mjs)
ne compte, lui, que les n<NNN> : les clés agenten-… se tiennent au
registre, pas dans son compte.

G7, les fins ouvertes de la v6, ajouté le 28.08 (le trou que la
question de le propriétaire a découvert) : tout ce que la v6 laisse EN VOL est
hérité nommément, pas seulement ses verdicts clos. Chaque RESERVE de la
RETEST-QUEUE (elles sont plus de trente), chaque ligne d'ABDECKUNG,
chaque STALE-PASS du PASS-REGISTRY et chaque condition de sortie datée
(l'exemple vivant : la position vieillie du 28.08, arme de deux preuves)
est affectée au Revier qui la reprend, avec sa condition de sortie
recopiée verbatim. Une fin ouverte sans preneur met le registre en
rouge.

<!-- 04.09.2026 · ronde 6 · garde-g8 · POURQUOI LA V10 N'AVAIT PAS VU CELA.
     G1, G4, G6 et G7 énumèrent toutes une DETTE ÉCRITE — des tests, des
     entrées de Wortlaut, des défauts, des fins ouvertes — et demandent qui
     la reprend. Aucune ne regarde le CODE. Une fonction d'écriture que
     personne ne peut déclencher n'est ni un défaut (rien ne casse), ni une
     fin ouverte (rien n'a été promis), ni une entrée de Wortlaut : elle
     traverse les sept gardes sans être vue. L'audit du 04.09
     (docs/AUTOPILOT/SZENARIEN-100-BILDSCHIRME.md) l'a mesuré : 86 fonctions
     programmées sans écran, « le trou n'est pas dans les vues — il est dans
     les portes ». -->
G8, un écran par porte, ajouté le 04.09.2026 : chaque méthode d'ÉCRITURE
d'un repository de `src/modules/*/repository.js`, et chaque porte
d'écriture de `src/lib` (backup, roles, baustelleCascade, files), doit
avoir au moins UN APPELANT D'ÉCRAN — un composant `.jsx`, `App.jsx`, ou
un `.js` que l'écran importe (hooks, befehle, saat) — sinon ROUGE,
nommée. Le scanner est `scripts/v10/gardes/g8-bildschirm-je-tuer.mjs` :
un script PUR (il lit le dépôt, il n'écrit rien — leçon K-1750), branché
dans `vollstaendigkeit.mjs` comme G6/G7, avec son banc
`src/__tests__/v10.g8-bildschirm-je-tuer.test.js` (fixtures ET dépôt
réel). La tolérance des portes INTERNES se déclare dans
`docs/AUTOPILOT/V10/G8-BEKANNT.json`, chacune avec son MOTIF ÉCRIT et,
pour une cascade, le fichier qui l'appelle — que le scanner VÉRIFIE :
une tolérance invérifiable est refusée et la porte redevient rouge. Et
JAMAIS une décision terminale : un verbe qui ferme, retire, refuse ou
remet à zéro ne se range ni dans « outil » ni dans « migration ».
Ce que G8 ne sait pas prouver, elle ne le rougit pas : la porte dont
aucun appelant ne consulte un droit (`darfSchreiben`, `SCHREIB_BEREICHE`)
est JAUNE — la file d'attente des rondes suivantes, pas une accusation.
Premier relevé du 04.09, 03 h 05, PENDANT la ronde 6 (le dépôt bouge sous
le scanner : 253 puis 259 portes d'écriture en trois minutes, les portes
neuves des autres constructeurs arrivant avant leurs boutons — le relevé
est une PHOTO, jamais une liste figée, et le banc ne fige que la RÈGLE) :
6 ROUGES —
`antraege/sonstigeAntraegeRepository.schichtStorniert`,
`chat/chatRepository.schichtKonvId`,
`dateien/dateienRepository.statusEntfernen`,
`fahrgemeinschaft/fahrgemeinschaftRepository.aendern`,
`fuhrpark/fuhrparkRepository.mitarbeiterEntfernt`,
`unterkunft/unterkunftZahlungRepository.loeschen` — et 148 JAUNES. Trois
minutes plus tard s'y ajoutaient `notifications.statusKorrigieren`,
`notifications.markUngelesen` et `notifications.quittungZuruecknehmen`,
portes nées dans la même ronde et pas encore boutonnées : c'est
exactement le travail que G8 est faite pour rendre visible avant qu'il
ne dorme six mois.


## 1bis. LA LOI ANTI-SIMPLIFICATION

Ajoutée le 28.08 après la question de le propriétaire : « tu n as pas simplifier
les scenarios? je ne veux pas de simplification..tu es sure que ta
fusion n a rien gater? ». La règle, absolue :

La fusion réorganise OÙ les choses se jouent, jamais CE QUI est exigé.
docs/TEST-ULTIME-COMPLET.md reste l'autorité VERBATIM des exigences :
aucun dossier de Revier ne résume, ne paraphrase ni ne réécrit un
énoncé ; il CITE ses clauses sources mot pour mot et les joue clause
par clause, exactement comme la v6 jouait les siennes. Le garde G1 est
donc porté au niveau de la CLAUSE, pas du test : un test dont les
clauses se répartissent sur plusieurs Reviere est permis, mais chaque
clause est revendiquée nommément, et une clause orpheline met le
registre en rouge. La même règle vaut pour les quinze axes : le texte
de chaque axe (sa question falsifiable, ses populations, ses exemples)
est cité, pas résumé, dans la rubrique qui le joue.

S'y ajoute LA RÉOUVERTURE CROISÉE, qui préserve la boucle des axes de
la v6 (« une correction sur A11 rouvre souvent A2 ») : toute correction
dans un Revier propage, par le graphe d'impact, la réouverture des
rubriques touchées des AUTRES Reviere, y compris déjà secs. Sec n'est
pas un acquis, c'est un état recalculé.


## 2. LE FORMULAIRE D'UN DOSSIER

Chaque Revier reçoit un dossier unique, en quatre parties :

Première partie, l'ÉTAT CIVIL : le territoire (écrans, modules, clés
state, portes d'export), les clauses du Wortlaut revendiquées, les
TESTs du ledger A repris, les défauts n<NNN> dont il hérite la garde.

Deuxième partie, la BATTERIE, quinze rubriques, une par axe : A1 les
droits du lieu (chaque profil, quatre verbes, écran ET réseau) ; A2 un
chiffre du lieu suivi de bout en bout ; A3 le cycle de vie de ses
objets ; A4 ses promesses et leurs déclencheurs (balayage iii) ; A5 ses
bords (bancs génératifs) ; A6 sa répétition ; A7 sa panne ; A8 ses six
langues ; A9 ses écrans (matrice de l'Œil) ; A10 ses orphelins et
cascades ; A11 son argent ; A12 son temps ; A13 sa trace ; A14 son
poids ; A15 ses clauses du Wortlaut, une par une. Ce que les organes
savent jouer se joue en machine ; le reste se joue à l'écran.

Troisième partie, le SCÉNARIO : le métier du Revier joué en production,
en sondes SCHIRM rejouables, différentiels et sol rendu, chiffres lus.

Quatrième partie, le VERDICT : un Revier est SEC quand la batterie est
verte, le scénario prouvé, les transversaux joués, et que deux passages
consécutifs n'ont plus rien trouvé de neuf. Sec est un ÉTAT : la
batterie du Revier reste armée à la Porte après la clôture.


## 3. LE REGISTRE, DANS L'ORDRE DU DANGER

L'argent d'abord, puis les droits, puis les flux, puis les surfaces.
Le découpage revendique l'application entière ; le garde G5 prouve
qu'aucun recoin n'est laissé sans preneur.

| Revier | territoire | cœur du territoire |
|---|---|---|
| R1 | Lohn-Monat et DATEV | modules/lohn, lib/lohn, exports DATEV et CSV, state:lohn, Lohnarten, Zuschläge |
| R2 | Nachweis et Stundenzettel | modules/ln (Leistungsnachweis), nachweis, PDF et CSV, Büro séparé (n°143) |
| R3 | Abzüge et avances | Kraftstoff (remboursements), Vorschuss, state:fuelreq, state:antraege, Lohnart 2000 |
| R4 | Urlaub, Krank et compteurs | abwesenheit, AZK, Überzeit au compteur, Verfall 30.03, urlaubKonto |
| R5 | Abschluss et clôtures | abschluss, monatsabschluss, lohnabschluss, bueroabschluss, fenêtres bloquées |
| R6 | Rôles et droits | lib/roles, profils Dispo, compte Mitarbeiter, viewAs lecture seule (Wortlaut 162), Sakra |
| R7 | Documents Pflicht et planbarkeit | verwaltung, dokumentTypen, maPlanbar, la porte du planning (Wortlaut 165, 171) |
| R8 | Wochenplan et porte d'écriture | state:wa, setP, zellenEntscheidung, assistant de planification, noms résolus |
| R9 | Bestätigung et présence | bestaetigung, Anwesenheit, procuration l.167, UnbestaetigtBoard |
| R10 | Durchführung et Ist-Zeiten | durchfuehrung, state:ist, state:durchfuehrung, journées annulées |
| R11 | Matériel et Lager | material, inventaire QR, radar (Wortlaut 160), Vorschläge (166), relances (163, 172) |
| R12 | Fuhrpark | fuhrpark, permis (Wortlaut 170), TÜV et échelles, protocoles, QR véhicule |
| R13 | Unterkunft | unterkunft, occupations, coûts, cloche sans compte (Wortlaut 168) |
| R14 | Fahrgemeinschaft | fahrgemeinschaft, conducteur avec permis (170), coûts partagés |
| R15 | Kraftstoff, le flux | kraftstoff côté Mitarbeiter et Dispo, Stepper, tankbelegzuordnung |
| R16 | Chat, Brett et messages | chat, anschlaege, state:msgs, state:brett, gelesen und verstanden, IDENTITY |
| R17 | Notifications et cloche | notifications, priorités (Wortlaut 173), groupes (167), push et son miroir serveur |
| R18 | Anträge et échanges | antraege, Schichttausch, sonstige, propositions refusables avec motif |
| R19 | Recettes et statistique | rechnreg, rechnungzuordnung, une facture un chantier (Wortlaut 155), statistiques |
| R20 | Coordination et optimisation | koordination, einsatzsteuerung, propositions jamais décisions, notation (Schuldfrage) |
| R21 | Dateien et Postfach | dateien, BaustellenPostfach, fileindex, pièces et photos |
| R22 | Datencenter et Stammdaten | datencenter, app:stammdaten, mitarbeiter, funktionen, Verlauf qui a fait quoi |
| R23 | Anmeldung et sessions | AuthGate, six langues, session morte (n°338, n°339), mots de passe, profils |
| R24 | La coquille mobile | PWA, Service Worker, hors ligne, TWA Android, caméra QR, clavier |
| R25 | Demo-Modus | le monde parallèle entier, son étanchéité (TEST 96, Wortlaut 42) |
| R26 | Werksreset et survie | ce qui se paramètre reste, ce qui se saisit part, les blobs avant les index (TEST 100) |

Un territoire découvert sans preneur pendant la campagne rejoint le
registre comme Revier neuf ou comme extension d'un Revier existant, et
le garde G5 le prouve.


## 3ter. LE TRANSVERSAL DE BOUT EN BOUT (Wortlaut 176, 27.08)

Décision de le propriétaire, verbatim dans l'entrée 176 : le transversal
POUSSE le scénario plus loin — à travers TOUS les modules que ses
effets touchent, jusqu'à la fin de la chaîne. Concrètement, dans
chaque dossier : la section « transversal du lieu » gagne la POURSUITE
DE CHAÎNE — après le scénario, le worker suit chaque nombre et chaque
événement produits dans les modules voisins, écran par écran, jusqu'au
bout (paie → Nachweis → AZK → clôture → statistique → notifications →
Verlauf, pour R1). Une frontière nommée est une frontière TRAVERSÉE ;
un module oublié dans la poursuite est un trou de test, à constater.

## 3bis. LA RÉPARTITION EST FAITE, ET SES CONVENTIONS

Le 28.08, la table de répartition (docs/AUTOPILOT/V10/ZUTEILUNG.json) a
été remplie en entier : les 100 tests un par un à la main, les 159
entrées du Wortlaut d'alors, les 188 défauts payés, les 31 fins ouvertes ;
le garde de complétude est passé au VERT ce jour là (478 revendiqués sur
478). Trois preneurs spéciaux
existent à côté des 26 Reviere : METHODE-v10 (les entrées et défauts qui
gouvernent la méthode de test elle même, hérités par la doctrine du
concept, 32 éléments) ; OEIL (les lois de surface globales, typographie
et signes, 6 éléments) ; G3-tous-les-Reviere (les exigences
transversales par nature, portées par le transversal du lieu de CHAQUE
dossier, 5 éléments). Le territoire de R26 s'étend au Speicher, au
backup et au System-Health (TESTs 11 et 12), qui n'avaient pas de
preneur nommé.

<!-- 03.09.2026 · K-1417/K-1452 · le paragraphe affirmait un VERT du
     28.08 comme s'il tenait encore. Mesuré ce matin en relançant
     scripts/v10/gardes/vollstaendigkeit.mjs : le Wortlaut a grandi
     (159 -> 169), la série n a dépassé le dernier classement, et le
     garde rend ROUGE. Un chiffre qui a bougé se réécrit à sa date, il
     ne se raye pas. -->
CE QUE LE GARDE MESURE AUJOURD'HUI (relancé le 03.09.2026,
`node scripts/v10/gardes/vollstaendigkeit.mjs`, rapport
docs/AUTOPILOT/V10/VOLLSTAENDIGKEIT.md) : G1 · 100/100 TESTs VERT ;
G4 · 169/169 entrées du Wortlaut VERT (dix entrées nées depuis, toutes
reprises) ; G6 · 188/189 défauts ROUGE, orphelin **n400** ; G7 · 25/30
fins ouvertes ROUGE, orphelines **l.266, l.267, l.268, l.270, l.271**.
Verdict d'ensemble : ROUGE, 482 revendiqués sur 488. Six affectations
manquent, elles se posent dans la table, jamais dans ce texte : le
registre est fini quand le garde le dit, pas quand la doctrine le
promet.

Honnêteté de la couche : la répartition est un CLASSEMENT, pas encore la
preuve. Une poignée d'affectations a été jugée sur le contexte du ledger
plutôt que sur un titre net ; la RÉDACTION des dossiers re-vérifie
chaque héritage contre le ledger, et un élément mal classé est re-routé
à ce moment là, registre à l'appui. Le garde reste l'autorité : toute
correction de routage se fait dans la table, jamais en silence.


<!-- 03.09.2026 · K-1452..K-1542 · section NEUVE. Le registre ne
     connaissait qu'une forme de preuve (sonde SCHIRM ou banc classique)
     et un seul verdict de suite (« vert ou rouge »). La nuit du 02.09 a
     introduit une preuve qui PASSE tant que le défaut vit ; un lecteur
     qui l'ignore prend 469 « expected fail » pour 469 échecs et croit
     la maison en feu. Écrit ici parce que chaque rédacteur de dossier
     lit ce registre avant sa suite. -->
## 3quater. LA NUIT DES AGENTS (02.09.2026) ET LA CONVENTION it.fails

Sur ordre de le propriétaire, HORS du moteur et sans toucher ni à git, ni au
navigateur, ni à la production : 32 agents de mesure — les six points
centraux (PLAN, SPEICHER, ROLLEN, LOHNKERN, ZEIT, SPUR) puis les 26
Reviere — ont rapporté 245 défauts, dont 112 graves et **73 graves
CONFIRMÉS** par un réfutateur (registre K-1452..K-1524) ; 39 graves ont
été RÉFUTÉS et restent au bilan pour ne pas être redécouverts ; 133
moyens et bas restent à juger par les ticks. Les 59 questions de règle
sont parties en un dossier unique (K-1525), clos par K-1542 : le propriétaire a
retenu TOUTES les recommandations. Bilan :
docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md. Puis 45 agents de
réparation ont traité la quasi-totalité des listes de travail
docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json (183 entrées)
et -2.json (40 entrées).

<!-- 03.09.2026, matin · le paragraphe s'arrêtait à « la quasi-totalité ».
     Les chiffres exacts existent maintenant, et une TROISIÈME vague a
     suivi. Écrit ici parce qu'un rédacteur qui lit « quasi-totalité »
     ne sait pas si son défaut est dedans. -->
LES TROIS VAGUES, ET CE QU'ELLES ONT RENDU : (1) 32 agents de mesure →
245 défauts ; (2) 45 agents de réparation → **194 réparés**, **37
REFUSÉS** parce que le scénario n'avait aucun producteur — ces preuves
sont devenues des tests **SAINS**, pas des rouges ; (3) 42 agents, UN
PAR BANC (03.09 au matin) → **146 preuves réparées, 39 SAINES, 13
laissées, 31 questions de règle** (§3quinquies). Registre de campagne :
**69 des 73 clés FERMÉES**, quatre ouvertes — K-1462, K-1463, K-1468,
K-1469. Rapports : AGENTEN-REPARATION-2026-09-02.md,
AGENTEN-98-PREUVES-2026-09-03.md, AGENTEN-V10-NACHT-2026-09-03.md,
ENTSCHEIDUNGEN-31-2026-09-03.md.

LA CONVENTION DE PREUVE, à connaître avant de lire une suite :

- les bancs des agents s'appellent `src/**/__tests__/agenten-<territoire>-*.test.js`
  (**118 fichiers** au 03.09 au matin — la vague des 42 en a ajouté ;
  le chiffre de 97 datait de la nuit) ;
- un défaut se prouve par `it.fails(…)` : le banc **PASSE tant que le
  défaut existe**, et il se RETOURNE en `it(…)` le jour de la
  réparation. Un banc agenten qui devient rouge annonce donc une
  réparation à consacrer, pas une régression ;
- la suite compte des « expected fail » qui **ne sont PAS des rouges** :
  mesure du 02.09 après le passage des agents — 769 fichiers, 10 210
  verts, **469 échecs attendus**, zéro régression. Une lecture de bilan
  vitest qui additionne les échecs attendus aux échecs ment ;

<!-- 03.09.2026, matin · les deux dernières puces portaient les chiffres
     de la nuit. Les it.fails ont été retournés en it() au fil des
     réparations : de 469 (02.09 au soir) à 98 (nuit) puis à SEPT ce
     matin. Un lecteur qui attend 469 échecs attendus et n'en trouve
     que 7 croirait à une suite tronquée. Les chiffres se réécrivent à
     leur date, ils ne se rayent pas. -->
- CE QUE LA SUITE PÈSE CE MATIN (03.09.2026) : **790 fichiers**,
  **~10 975 tests verts**, **7 « expected fail »** — contre 98 la nuit
  dernière et 469 le 02.09 au soir. Durée : **2 à 3 minutes** sur une
  machine libre, 6 à 10 sous charge ; aucun timeout de tick ne se tare
  sur la borne basse. Pour ne lire que ses propres bancs :
  `npx vitest run <fichiers> --no-file-parallelism`.

CE QUE LES DÉCISIONS DE LA SOIRÉE CHANGENT DANS LES DOSSIERS (Q22..Q30,
Q06/Q41), à reprendre là où le Revier concerné les joue :

- Q22 — la loi du pouce se mesure sur le LABEL qui active, pas sur la
  boîte peinte ; le compte brut reste dit à côté (banc
  src/__tests__/v10.daumen-misst-was-der-finger-trifft.test.js) ;
- Q23 — l'Einsatzleitung LIT la paie (migration 20260902190000) : R1 et
  R6 jouent une lecture permise, plus un refus ;
- Q24 — le mandat des six langues de A8 est écrit
  (v10.das-mandat-von-a8-steht-geschrieben.test.js) ; R23 : l'écran de
  connexion passe ses chaînes par `tt`, six langues ;
- Q25 — « + Mitarbeiter » ne pré-choisit plus 100 SI : le poste ouvert
  naît sans fonction et la carte affiche `tt("(offen)")`
  (src/legacy/App.jsx:2127) — R6, R7 ;
- Q27 — les `<select>` de Kfz-Kosten, Versicherung et Ereignisse portent
  « <véhicule> — ⚠ TÜV abgelaufen » (`fahrzeugAuswahlLabel`,
  src/modules/fuhrpark/logic.js:76 ; la marque elle-même est la constante
  `TUEV_ABGELAUFEN_MARKE`, à lire de la source, jamais recopiée dans une
  sonde) ; le TÜV expiré se SIGNALE et ne refuse jamais — seule
  `fahrzeugNutzungssperre` refuse, là où quelqu'un prend le volant
  (R12, R19) ;
- Q29 — A14 se clôt sur l'échelle réelle ; Q30 — la Disposition est
  prévenue, jamais une personne nommée (R20, R11) ;
- Q06/Q41 — un profil inconnu ouvre « konto » avec KEIN_PROFIL_TEXT
  (src/lib/roles.js), JAMAIS le menu master (R6, R23) ;
- K-1417 — la barre des mois porte TOUJOURS le mois courant, aux deux
  endroits qui la construisent (R1, R2, R5).

CE QUE TOUTE SONDE ET TOUT BANC DE REVIER RESPECTENT (l'outillage qui
existe déjà ; le dupliquer est un défaut d'instrument) :

- le mois courant se LIT à l'horloge, jamais en dur : `monatJetzt()` de
  scripts/v10/schirm/lohn-monat-suchen.mjs, et une sonde CHOISIT son
  mois avant de lire — `monatMitZeileSuchen`, `monatSuchenNachLabel`
  reculent dans les mois. Le banc
  src/__tests__/v10.keine-sonde-friert-ein-datum-ein.test.js interdit la
  date figée, src/__tests__/v10.die-sonde-waehlt-ihren-monat-bevor-sie-liest.test.js
  la cécité du mois ;
- les helpers communs vivent dans scripts/v10/gemeinsam.mjs et
  lohn-monat-suchen.mjs ; un fichier de proben/ ne contient qu'UNE sonde
  `*.schirm.mjs` (K-0087) ;
- un profil Chrome se donne TOUJOURS en chemin ABSOLU sous
  ~/JosanV10/couloirs (un chemin relatif a fabriqué R08/ et
  UserswilfrJosanV10profil/ à la racine, K-0997) ;
- après une écriture, le sol se rend TOUJOURS dans un `finally` ;
  aucun `catch` ne mange une erreur en silence (la nuit du 02.09 l'a
  repayé : un `catch { return null }` a avalé une ReferenceError et tué
  un organe entier sans un mot) ; aucune boucle sans borne ;
- la garde n158 (aucune écriture sans Verlauf,
  src/__tests__/n158-kein-akt-ohne-spur.test.js) couvre désormais TOUS
  les repositories de src/modules — les vingt-trois — avec une liste
  BEKANNT : un repository neuf s'y déclare, sinon la garde rougit ;
- une migration nommée s'applique par
  `node scripts/v10/balayage/migration-anwenden.mjs <version>` (jamais
  un script jetable) ; deux migrations sont posées le 02.09 —
  20260902180000 (droit d'écrire state:verwaltung) et 20260902190000
  (l'Einsatzleitung lit la paie).

<!-- 03.09.2026, matin · quatre migrations de plus ont été APPLIQUÉES en
     production ce matin. Un dossier qui compte 53 lit désormais un état
     disparu, exactement comme celui qui comptait 51. -->
- QUATRE MIGRATIONS DE PLUS, posées et appliquées le 03.09 au matin :
  **20260903031700** (rolle_aus_drole — les trois profils que la base
  avait perdus : unterkunft, fahrgemeinschaft, projektmanager),
  **20260903090000** (Q13, leurs permissions serveur en miroir exact de
  ce que l'app leur montre), **20260903091000** (Q15, permission
  `lohnsatz.select` — la paie coupée en deux étages) et
  **20260903092000** (`kosten_zuordnung_manuell` accepte le texte).
  **La garde des migrations est à 57**, VERTE, référence re-posée,
  empreinte des droits `e1334423811b`.

<!-- 03.09.2026, matin · ENTSCHEIDUNGEN-31-2026-09-03.md · section NEUVE.
     §3quater s'arrêtait aux décisions de la SOIRÉE du 02.09 (Q22..Q30).
     Le matin du 03.09 en a ajouté TRENTE ET UNE, tranchées en bloc et
     posées dans le code par quinze agents. Chaque rédacteur de dossier
     lit ce registre avant sa suite : sans cette section il ferait
     mesurer à son Revier une règle que l'app n'applique plus. -->
## 3quinquies. LES 31 RÈGLES DU 03.09.2026, ET LE REVIER QUI LES JOUE

La vague des 42 agents (un par banc, moteur en STOP) a rendu **146
preuves réparées, 39 déclarées SAINES, 13 laissées** et **31 questions
de règle**. le propriétaire a répondu EN BLOC — « toutes les questions ont comme
réponse ta recommandation », puis « tout ce qui doit encore être tranché
se tranche selon ta recommandation et tu implémentes tout » — et quinze
agents d'implémentation, territoires DISJOINTS, les ont posées le matin
même (111 points).

LA LOI DE CETTE SECTION, la même que celle de la §3quater : **un Revier
mesure la règle NOUVELLE, jamais l'ancienne.** Les bancs KETTE épinglent
l'état d'AVANT une décision — chaque décision se paie aussi dans les
bancs, en citant la décision.

| Q | la règle telle qu'elle est CÂBLÉE | Revier(s) |
|---|---|---|
| Q1 | un Einsatz à date illisible remonte dans Lohn ▸ Klärung avec « Datum unlesbar » (`lohn/klaerung.js`) | R1 |
| Q2 | rallumer une démo déjà allumée ne fait RIEN : porte idempotente sur le drapeau serveur | R25 |
| Q3 | « Protokolle leeren » exige motif obligatoire ET auteur réel, comme son voisin | R26 |
| Q4 | mention « Stunden gerundet angezeigt … » sous Lohnkosten ; le chiffre ne bouge pas | R2, R1 |
| Q5 | aucun mois clos retouché ; l'outil `scripts/v10/balayage/avances-doppelt.mjs` liste les cas | R3, R5 |
| Q6 | la sentinelle S3 compare au BRUTTO : Lohnarten brutes seules, 2000/2001 hors somme | R1 |
| Q7 | les quatre décisions d'argent du carburant tracent AVEC le montant en euros | R3, R15, R22 |
| Q8 | `_setStatus` / `_setStatusErstmals` NE tracent pas : la trace reste chez les appelants | R17, R22 |
| Q9 | les trois profils de `DARF_RECHTE_AENDERN` sont `unentziehbar` là où le standard les porte | R6 |
| Q10 | le PDF du Nachweis porte la case « (offen) » quand elle porte des heures | R2 |
| Q11 | un mois sans heures mais avec coupe ouvre sa ligne : Brutto 0 / Auszahlung négative | R1 |
| Q12 | reposer après retrait sur le même Kasten le même jour : PAS de notification | R8, R17 |
| Q13 | unterkunft / fahrgemeinschaft / projektmanager ont leurs permissions miroir (mig. 20260903090000) | R6, R13, R14, R20 |
| Q14 | deux sujets de Mitteilungen (allgemein, problem) pour ces deux profils | R16, R6 |
| Q15 | permission `lohnsatz.select` (mig. 20260903091000) : taux nominatifs aux 3 rôles d'hier | R1, R6 |
| Q16 | BueroTab affiche les euros du suivi ; le bandeau ne nomme plus `lohn.select` | R1, R6 |
| Q17 | kraftstoff et fuhrpark lisent le bloc 04 de la Wochenbilanz | R12, R15, R6 |
| Q18 | material lit 06 ; lnb lit 07 et 08 | R11, R2, R6 |
| Q19 | teamleiter monte à huit blocs, sans l'argent du 04 | R6 |
| Q20 | les droits se relisent à chaque changement d'écran ; la phrase du panneau a changé | R6 |
| Q21 | la cloche vise UN COMPTE : adresse `konto:<id>`, avis `rechtEntzogenNotif` | R17, R6 |
| Q22 | les jours de janvier mis de côté se reprennent au passage d'année | R4 |
| Q23 | le carburant se range JOUR PAR JOUR (`calcFuelWeek.proTag`, `lib/geld.js`) | R15, R19 |
| Q24 | les trois phrases d'erreur de l'écran de connexion passent par `tt`, dette à ZÉRO | R23 |
| Q25 | domaine « buero » (« Büro-Stunden ») dans `SCHREIB_BEREICHE` | R5, R6, R1 |
| Q26 / Q29 | garde OBLIGATOIRE des deux verrous du mois : un appel sans profil est REFUSÉ | R5 |
| Q27 | le chip du Wochenplan exige une Ist-Zeit **à partir du 01.09.2026** (`ISTZEIT_PFLICHT_AB`) | R8, R10 |
| Q28 | `gueltigBis` sur les catégories qui expirent (sécurité, attestations, TÜV) | R21, R7, R12 |
| Q30 | la trace de clôture nomme le PROFIL RÉEL qui a agi | R5, R6 |
| Q31 | un Stundenlohn orphelin se retire À LA MAIN ; rien ne s'efface tout seul | R22 |
| Q49 | la photo de clôture prend `summe.brutto` (l'exact), jamais `bruttoGerundet` | R1, R5 |

DEUX SÉRIES DE « Q » COHABITENT, et un tick s'est déjà trompé de série :
celle du **02.09 au soir** (Q22..Q30, Q06/Q41 — §3quater) et celle du
**03.09 au matin** (Q1..Q31, ci-dessus). Leurs Q26 et Q29 ne disent pas
la même chose du tout. Un numéro seul ne suffit jamais : on cite la
DATE avec lui.

LE MOTEUR NE BOUGE PAS : opus juge, sonnet mesure, et RIEN dans la V10
n'utilise Fable. Aucun nom de modèle ne se touche.

## 4. L'OUVERTURE DE LA CAMPAGNE ZÉRO

La série unique s'ouvre quand la Porte et le Greffier (phase B) existent,
la batterie de la phase A étant déjà vivante. La v6 termine d'ici là sa
file et la clôture de son ledger des cent tests ; sa phase des axes est
annulée, remplacée par ce registre. La série des défauts n<NNN> continue
sans repartir de zéro. Ordre de jeu : R1 en premier, puis l'ordre du
registre, un Revier à la fois, un seul processus, aucun sous agent.

<!-- 03.09.2026 · K-1452 · le paragraphe ci-dessus décrit une ouverture
     encore à venir : elle a eu lieu. Mesuré : scripts/v10/porte/porte.mjs
     et scripts/v10/greffier/greffier.mjs existent, KONSTATE.jsonl est
     tenu, les 26 dossiers sont écrits. Et « aucun sous agent » a été
     lu, une nuit, comme un interdit universel : il ne vaut que pour la
     série du moteur. -->
CE QUI EST ARRIVÉ DEPUIS (état au 03.09.2026) : la Porte
(scripts/v10/porte/porte.mjs) et le Greffier
(scripts/v10/greffier/greffier.mjs) existent, le registre des constats
est tenu (docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl), et la campagne
tourne — remise à zéro du 27.08 comprise (docs/AUTOPILOT/V10/KAMPAGNE-STAND.json :
les registres et les DOSSIERS se conservent, la série n ne repart jamais
de zéro). La règle « un seul processus, aucun sous agent » reste
entière POUR LA SÉRIE DU MOTEUR : elle dit comment un Revier se joue,
elle n'interdit pas ce que le propriétaire ordonne HORS du moteur. Les 32 agents
de mesure et les 45 agents de réparation du 02.09 ont travaillé dehors,
sans git, sans navigateur, sans production, et n'ont rien joué de la
série (§3quater).

<!-- 03.09.2026 · session, soir · CE QUI A CHANGÉ DANS LA PRATIQUE. « Ce que les
     organes savent jouer se joue en machine ; le reste se joue à l'écran »
     (§2) a été pris au mot : la batterie et le transversal des 26 dossiers
     ont été joués par des agents, un par Revier, par tests fonctionnels sur
     les portes réelles (AXES-2026-09-03.md). Chaque dossier porte depuis une
     section VII (verdict rubrique par rubrique, avec le banc qui le prouve)
     et VIII (ce que la réparation a fermé). La série n'a plus à remesurer
     ce qu'un banc vert prouve : elle lit VII/VIII, et joue l'écran
     (« am_schirm »). L'instrument : SCHIRM rend « SANS MESURE » devant un
     écran indécis avec un jeton vivant, jamais VERT ; les couloirs de profil
     partent sans session et se connectent par le coffre dans la fenêtre ;
     le profil maître n'est plus copié. SEC reste un état recalculé : la
     réouverture croisée après les réparations du soir se prouve par la
     suite complète (machine) et par la ronde (écran). -->

<!-- 04.09.2026 · ronde 7, constructeur « instruments » · CE QUE LES DEUX
     INSTRUMENTS ONT APPRIS CE JOUR-LA, et qui vaut au-delà d'eux.

     ① UNE MESURE QUI NE SE REJOUE PAS N'EST PAS UNE MESURE, C'EST UN
     SOUVENIR. Le diff pixel à pixel de deux captures avait été fait À LA
     MAIN deux fois (K-1755 le 03.09, K-1867 le 04.09 au matin) et les deux
     fois le chiffre est mort avec le couloir : il n'en restait qu'une phrase
     dans un commentaire. Il vit maintenant dans scripts/v10/oeil/pixel-diff.mjs,
     jugement PUR, avec son banc — et il rend l'ampleur, la BOÎTE, les lignes
     et colonnes touchées, le delta max ET le delta moyen. Un nombre de pixels
     seul ne distingue rien : 93 % à delta 8 et 3 % à delta 200 sont deux
     défauts opposés. C'est la boîte plein cadre à faible amplitude qui a
     écarté l'antialiasing et la police, puis orienté vers la surface de fond.

     ② UNE PREUVE DOIT ÊTRE POSTÉRIEURE AU GESTE QU'ELLE PROUVE. K-1867 a
     survécu à sa première réparation parce que le journal des présentations
     de l'Œil était armé AVANT les seeks et n'était jamais vide : la preuve
     « l'image zéro est peinte » lisait une image d'AVANT la demande, et
     rendait `true` sans rien attendre. Le remède n'est pas une attente plus
     longue, c'est une GÉNÉRATION : on vide le journal juste avant le geste,
     et on n'accepte plus qu'une entrée postérieure. Un compteur, jamais une
     horloge — deux présentations tombent dans la même milliseconde.

     ③ UN INSTRUMENT QUI LIT UN MOT AU LIEU D'UN ÉTAT ACCUSE LE JUSTE.
     K-1907 : la sonde des Anträge lisait `disabled` AU REPOS et déclarait
     fautifs huit refus dont le clic ouvre `frage({eingabe:{pflicht:true}})`.
     Un refus est conforme sous DEUX formes — fermé au repos, OU ouvrant une
     boîte qui réclame le motif et refuse de valider à vide — et une sonde
     qui n'en connaît qu'une fait DÉFAIRE ce qui est juste. Le même piège
     s'est représenté dans le banc de la réparation, à deux heures d'écart :
     React rend `aria-disabled="false"`, et un /disabled/ naïf dit « fermé »
     d'un bouton OUVERT. On lit l'ÉTAT, jamais le mot.

     ④ LA PLUS PETITE RÉPARATION QUI FERME LE DÉFAUT. Masquer la zone vidéo
     de l'Œil aurait fermé K-1867 aussi — et rendu mesurable (L6) du texte
     tenu pour non mesurable, déplacé les trois empreintes de référence et
     forcé une re-approbation. Dater la preuve coûte quinze lignes et ne
     déplace aucune empreinte : les cinq laufs de contrôle sont VERTS contre
     le référentiel du 04.09 01:03, sans qu'on ait rien re-approuvé. -->
