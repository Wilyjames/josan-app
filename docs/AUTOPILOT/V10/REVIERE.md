# V10 · LE REGISTRE DES REVIERE : LE TEST UNIQUE

Fondé le 28.08.2026 sur trois phrases de Wilfrid, verbatim :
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


## 1. LA LOI DE COMPLÉTUDE

La troisième phrase de Wilfrid est la loi du registre : la fusion de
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
question de Wilfrid a découvert) : tout ce que la v6 laisse EN VOL est
hérité nommément, pas seulement ses verdicts clos. Chaque RESERVE de la
RETEST-QUEUE (elles sont plus de trente), chaque ligne d'ABDECKUNG,
chaque STALE-PASS du PASS-REGISTRY et chaque condition de sortie datée
(l'exemple vivant : la position vieillie du 28.08, arme de deux preuves)
est affectée au Revier qui la reprend, avec sa condition de sortie
recopiée verbatim. Une fin ouverte sans preneur met le registre en
rouge.


## 1bis. LA LOI ANTI-SIMPLIFICATION

Ajoutée le 28.08 après la question de Wilfrid : « tu n as pas simplifier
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

Décision de Wilfrid, verbatim dans l'entrée 176 : le transversal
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

Sur ordre de Wilfrid, HORS du moteur et sans toucher ni à git, ni au
navigateur, ni à la production : 32 agents de mesure — les six points
centraux (PLAN, SPEICHER, ROLLEN, LOHNKERN, ZEIT, SPUR) puis les 26
Reviere — ont rapporté 245 défauts, dont 112 graves et **73 graves
CONFIRMÉS** par un réfutateur (registre K-1452..K-1524) ; 39 graves ont
été RÉFUTÉS et restent au bilan pour ne pas être redécouverts ; 133
moyens et bas restent à juger par les ticks. Les 59 questions de règle
sont parties en un dossier unique (K-1525), clos par K-1542 : Wilfrid a
retenu TOUTES les recommandations. Bilan :
docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md. Puis 45 agents de
réparation ont traité la quasi-totalité des listes de travail
docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json (183 entrées)
et -2.json (40 entrées).

LA CONVENTION DE PREUVE, à connaître avant de lire une suite :

- les bancs des agents s'appellent `src/**/__tests__/agenten-<territoire>-*.test.js`
  (97 fichiers au 03.09) ;
- un défaut se prouve par `it.fails(…)` : le banc **PASSE tant que le
  défaut existe**, et il se RETOURNE en `it(…)` le jour de la
  réparation. Un banc agenten qui devient rouge annonce donc une
  réparation à consacrer, pas une régression ;
- la suite compte des « expected fail » qui **ne sont PAS des rouges** :
  mesure du 02.09 après le passage des agents — 769 fichiers, 10 210
  verts, **469 échecs attendus**, zéro régression. Une lecture de bilan
  vitest qui additionne les échecs attendus aux échecs ment ;
- la suite complète pèse ~770 fichiers / ~10 700 tests et dure 6 à 10
  minutes : aucun timeout de tick ne se tare sur deux minutes. Pour ne
  lire que ses propres bancs :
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
  (l'Einsatzleitung lit la paie) — et la garde des migrations est à 53.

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
elle n'interdit pas ce que Wilfrid ordonne HORS du moteur. Les 32 agents
de mesure et les 45 agents de réparation du 02.09 ont travaillé dehors,
sans git, sans navigateur, sans production, et n'ont rien joué de la
série (§3quater).
