# LE PROGRAMME DES TESTS DE LA CAMPAGNE ZERO, DANS TOUT SES DETAILS

Compile mecaniquement depuis les 26 dossiers de Reviere (la source fait
foi : docs/AUTOPILOT/V10/DOSSIERS/). Chaque Revier se joue en TROIS
couches ensemble, et le verdict est l ecran du navigateur en production.

ETAT DE CE DOCUMENT : compile le 27.08.2026, relu et corrige le
03.09.2026. La compilation a mal recopie deux lignes de la batterie
(A14, A15) et ne connaissait pas la campagne des 32 + 45 agents du
02.09 ; la section « CE QUE L INSTRUMENT SAIT AU 03.09.2026 », plus bas,
porte ce que la maison est devenue cette nuit-la. Les etalons nXXX cites
dans les dossiers datent d AVANT cette campagne : beaucoup sont repares.

LA BATTERIE, les quinze questions posees a CHAQUE territoire :
A1 les droits du lieu (qui peut voir, qui peut ecrire, la lecture seule)
A2 un chiffre suivi de bout en bout (sa genealogie, ses consommateurs)
A3 le cycle de vie (creer, modifier, clore, supprimer, et ce qui reste)
A4 les declencheurs (chaque promesse a son mecanisme qui l appelle)
A5 les bords (zero, vide, enorme, negatif, la masse generative)
A6 la repetition (double clic, F5, rejouer le meme geste)
A7 la panne (hors ligne, 401, cle vide, session morte)
A8 les six langues (de, fr, en, tr, pl, ro — signes compris)
   MANDAT DE A8, tranche par Wilfrid le 02.09.2026 (Q24). La bascule de
   langue SE JOUE en production. Elle s'ecartait depuis le 27.08 avec la
   meme phrase, dans treize entrees du BAUJOURNAL et sept ticks distincts,
   parce que `app:ui` est un blob SERVEUR unique, partage par toute la
   maison : le basculer, c'est changer la langue de tout le monde le temps
   de la mesure. Trois regles rendent ce geste licite, et il n'est licite
   qu'a ces trois conditions :
     1. il se joue sur le PROFIL DE CAMPAGNE (compte de role du coffre
        DPAPI), jamais sur le compte de Wilfrid ;
     2. la valeur d'origine est RELUE avant, et REMISE dans un bloc
        `finally` quoi qu'il arrive — c'est deja ce que font
        r07-a8-sechs-sprachen-probe.mjs et r08-a8-sechs-sprachen-probe.mjs,
        precedents K-0219 / K-0228 ;
     3. la sonde ne touche AUCUNE donnee metier : elle lit un libelle, un
        toast, un motif de refus — jamais un enregistrement.
   Une rubrique qu'on ecarte sans poser la question qui la debloquerait
   coute un tick par nuit. Celle-ci a coute sept ticks avant d'etre posee.
A9 l ecran (responsive 3 largeurs, 2 themes, la loi du pouce, contraste)
   LA LOI DU POUCE SE MESURE SUR LE LABEL QUI ACTIVE, tranche par
   Wilfrid le 02.09.2026 (Q22) : le doigt vise la surface qui declenche
   (un label de 321x56), jamais la seule case de 13x13. Toute sonde qui
   compte des cibles sous 44 px compte ainsi — sinon elle rend rouge un
   ecran que le pouce atteint tres bien.
A10 orphelins et cascades (rien ne survit a son parent sans le dire)
A11 l argent (le centime, les arrondis, une seule autorite)
A12 le temps (fuseaux, minuit, semaines, mois clos, l historique fige)
   AUCUNE DATE EN DUR DANS UNE SONDE (K-1414/K-1417, 02.09.2026) : le
   mois courant se lit a l horloge, jamais a une chaine ecrite dans le
   fichier. La barre des mois ne porte que les mois qui comptent une
   Schicht planifiee, PLUS le mois courant qui y entre TOUJOURS ; il n a
   jamais ete tranche que l ecran ouvre sur aout. Une sonde du Lohn
   CHOISIT son mois avant de lire, par l outil partage
   scripts/v10/schirm/lohn-monat-suchen.mjs (monatMitZeileSuchen,
   monatSuchenNachLabel, monatFehlschlagSatz) qui recule de mois en mois
   et nomme les mois visites quand il echoue. Le banc
   src/__tests__/v10.keine-sonde-friert-ein-datum-ein.test.js garde la
   regle, et v10.die-sonde-waehlt-ihren-monat-bevor-sie-liest.test.js
   garde le geste.
A13 la trace (le Verlauf : qui a fait quoi, quand, pourquoi)
A14 le poids (cent articles, mille unites : le lieu reste vif sous la
   masse)
   CORRECTION DU 03.09.2026 : ces deux dernieres lignes disaient « la
   concurrence » et « la coherence des ecrans freres ». Les 26 dossiers
   source disent A14 · LE POIDS et A15 · SES CLAUSES DU WORTLAUT (voir
   DOSSIERS/R11.md l.181 et l.184) ; la concurrence, elle, vit au
   TRANSVERSAL DU LIEU juste dessous. Un tick qui cherchait la decision
   Q29 (« A14 se clot sur l echelle reelle ») sous la rubrique de la
   concurrence ne pouvait pas la trouver.
A15 ses clauses du Wortlaut (les charnieres du lieu, VERBATIM a la
   source)
   Q29, tranchee par Wilfrid le 02.09.2026 : A14 SE CLOT SUR L ECHELLE
   REELLE MESUREE. 26 articles mesures, rien de lent ; aucun semis en
   volume avant le reset de septembre, et la rubrique se rouvre le jour
   ou le stock grandit. Elle paraissait mot pour mot dans dix-sept
   dossiers et le registre la citait vingt-neuf fois sans la trancher.

LE TRANSVERSAL DU LIEU, joue chez chaque Revier sur SES cles : la
concurrence a deux sessions, l integrite des cascades et suppressions,
sa panne, sa repetition.

L EFFECTIF DE TEST (Wortlaut 174 et 175) : les Mitarbeiter-test P-* se
creent UNE fois, documents Pflicht valides, planifiables, et restent
jusqu a la fin des tests. Le sol rendu vaut pour tout le reste.


====================================================================
CE QUE L INSTRUMENT SAIT AU 03.09.2026 — LA MAISON A CHANGE CETTE NUIT

Ajoute le 03.09.2026 : le programme decrivait la maison du 27.08. Dans
la nuit du 02 au 03.09 elle a bouge deux fois — 32 agents de mesure,
puis 45 agents de reparation — et une sonde qui joue le programme sans
savoir ce qui suit rend rouge ce qui va tres bien.

## 1. LA CAMPAGNE DES AGENTS (02.09.2026, hors du moteur)

Trente-deux agents de mesure — les six points centraux plus les 26
Reviere de ce programme — ont rapporte 245 defauts, dont 112 juges
graves et 73 CONFIRMES par un refutateur ; 133 moyens et bas restent a
juger par les ticks, et 59 questions de regle sont remontees. Les 73
graves sont au registre sous K-1452..K-1524. Le dossier des regles
K-1525 est clos par K-1542 : Wilfrid a retenu TOUTES les
recommandations. Puis 45 agents de reparation en ont repare la
quasi-totalite.

  Bilan chiffre  : docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md
  Rapports       : docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/ (hors git)
  Listes de fix  : INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json et -2.json

CONSEQUENCE POUR LE PROGRAMME : un etalon cite plus bas (nXXX) peut
avoir ete repare cette nuit. Avant de rejouer une clause, on lit le
registre K-1452..K-1524 et le bilan ; un ecran qui ne montre plus le
defaut de l etalon n est pas une sonde qui ment, c est une reparation.

## 2. LES TESTS DES AGENTS : it.fails, ET CE QU IL FAUT LIRE

Les tests ecrits par les agents s appellent

    src/**/__tests__/agenten-<territoire>-*.test.js

(97 fichiers au 03.09 : agenten-zeit-*, agenten-spur-*, agenten-r12-*,
…). Leur convention est INVERSE de l habitude :

  - un defaut se prouve par `it.fails(...)` — le test PASSE tant que le
    defaut existe, parce que l assertion echoue ;
  - a la reparation, on le RETOURNE en `it(...)` — et il passe alors
    pour la bonne raison ;
  - un `it.fails` qui devient ROUGE annonce donc une REPARATION, pas
    une regression : on retourne le test, on ne « repare » pas la sonde.

CE QUI SE LIT D UN BILAN VITEST : la suite compte des « expected fail »
(ou « todo »/« skipped » selon le reporter). CE NE SONT PAS DES ROUGES.
Un outil qui lit un bilan vitest et compte les echecs doit compter les
`failed`, jamais additionner les `expected fail` — sinon il declare la
maison en feu la nuit ou tout va bien.

TAILLE ET DUREE DE LA SUITE : ~770 fichiers, ~10 700 tests, 6 a 10
MINUTES. Aucun timeout tare sur « une suite de 2 minutes » : ce qui
attend la suite entiere attend au moins 15 minutes. Pour n en jouer
qu une part, on nomme les fichiers :

    npx vitest run <fichiers> --no-file-parallelism

## 3. LES OUTILS PARTAGES (on ne re-ecrit pas ce qui existe)

  scripts/v10/schirm/lohn-monat-suchen.mjs — CHOISIR SON MOIS avant de
    lire une ligne du Lohn : monatMitZeileSuchen(page, o, nom),
    monatSuchenNachLabel(page, o, muster), monatFehlschlagSatz(nom, r).
    Il RECULE de mois en mois et rend les mois visites. Aucune sonde du
    Lohn ne re-ecrit ce geste chez elle (K-1414/K-1417).
  scripts/v10/schirm/gemeinsam.mjs — le socle commun des sondes SCHIRM.
    Un helper qui y vit ne se duplique pas dans une sonde.
  scripts/v10/balayage/migration-anwenden.mjs — applique UNE migration
    nommee, sans toucher au reste.

REGLES DE FABRICATION D UNE SONDE, rappelees ici parce que la campagne
les a vues violees : un fichier de proben/ ne contient QU UNE sonde
*.schirm.mjs (K-0087) ; un profil Chrome se donne TOUJOURS en chemin
ABSOLU sous ~/JosanV10/couloirs — les chemins relatifs ont fabrique des
dossiers R08/ et UserswilfrJosanV10profil/ a la racine du depot
(K-0997) ; toute ecriture rend le sol dans un bloc `finally`, quoi qu il
arrive (c est aussi la condition 2 du mandat A8) ; aucun catch muet, une
erreur avalee est un defaut de l instrument, pas un ecran sain ; aucune
boucle sans borne (le recul dans les mois est borne a 14 ou 20 pas).

## 4. LE SOCLE QUI A BOUGE LE 02.09 (a relire avant de jouer)

  MIGRATIONS : deux posees le 02.09 —
    20260902180000 (le droit d ecrire state:verwaltung)
    20260902190000 (l Einsatzleitung LIT la paie, decision Q23 : la
      serrure s ouvre a einsatzleiter en LECTURE (lohn.select), sans
      saisie ni validation ; l ecran ne change pas, il cesse d etre
      vide).
  La garde des migrations est a 53. Un dossier qui compte 51 ou 52
  migrations lit un etat disparu.

  GARDE n158 (aucune ecriture sans Verlauf) : elle ne couvre plus les
  seuls Material et Verwaltung — elle couvre TOUS les repositories, avec
  une liste BEKANNT par domaine. Un repository neuf entre dans la liste
  ou il rend le banc rouge : c est voulu.

  DECISIONS TRANCHEES LE 02.09.2026, jouables telles quelles :
    Q22 la loi du pouce se lit sur le label qui active (voir A9).
    Q23 l Einsatzleitung garde le suivi de la paie, en LECTURE.
    Q24 le mandat de A8 (voir la rubrique A8 ci-dessus).
    Q25 « + Mitarbeiter » ne pre-choisit plus 100 SI : le poste ouvert
        nait SANS fonction, la carte du mosaique affiche « (offen) »
        tout court (joue en R8).
    Q27 le TUEV expire se SIGNALE sur les surfaces comptables sans
        rien bloquer : les <select> de Kfz-Kosten, Versicherung et
        Ereignisse portent « — ⚠ TÜV abgelaufen » (joue en R12).
    Q28 l Anmeldung publique reste un ECRAN D IMAGE UNIQUE : elle ne
        suit pas le theme, et les vues anmeldung.*.dunkel sortent du
        referentiel de l OEIL (joue en R23).
    Q29 A14 se clot sur l echelle reelle mesuree (voir A14).
    Q30 un Fehlschlag de remise previent LA DISPOSITION, jamais un
        Mitarbeiter nomme (Wortlaut 163 ; joue en R11).
    Q06/Q41 un profil inconnu ouvre « konto » avec KEIN_PROFIL_TEXT
        (src/lib/roles.js) — JAMAIS le menu master (joue en R6).
  Q26 (des identifiants de connexion pour un compte Mitarbeiter P-*)
  reste OUVERTE : les ecrans « Mitarbeiter-Ansicht » de R6 attendent
  cette decision et ne se forcent pas.



====================================================================
# DOSSIER R1 — LOHN-MONAT ET DATEV
(source : docs/AUTOPILOT/V10/DOSSIERS\R01.md)

## II. LE SCENARIO

Ordre de jeu, du socle vers la porte de sortie ; chaque test se lit
VERBATIM a ses lignes sources avant d etre joue, et chaque clause recoit
son verdict, aucune resumee.

1. TEST 43 puis 44 (le socle) : Grundlohn, Funktionszusatz, codes des
   fonctions. Sondes SCHIRM a creer : lohn-grundlohn-berechnung,
   lohn-funktionszusatz-je-mann (l entree 122 : le Zusatz depend de
   l homme). Semis : un Mitarbeiter P-* avec taux et Zusatz propres.
2. TEST 46 : Vertragsart et Lohnsteuer (entree 102 : classes 1 a 6).
   La frontiere des droits d absence par Vertragsart (entree 153,
   Vollzeit seul cote Baustelle) se VERIFIE ici et se joue a fond en R4.
3. TEST 45 : UP, Krank, Urlaub, Feiertag dans la paie. L entree 152
   fait loi : trois cas du ferie (chantier avec Einsatz reel : heures
   plus Zuschlag ; chantier sans Einsatz : rien ; Buro : paye), le
   differentiel du n272 (165,00 EUR chantier, 120,00 EUR Buro sur SON
   document) est l etalon a rejouer.
4. TEST 48 : Zuschlaege. Le banc generatif (A5) fournit la masse ; a
   l ecran, le cumul double puis triple du 20.08 (NZ+SZ puis +FZ,
   189,85 et non 189,84) est l etalon ; l entree 159 (numeros fixes,
   saisissables, rang par defaut) se rejoue par le differentiel a une
   variable du n292.
5. TEST 49 : Ausfallschicht dans le Lohn (bezahlt et unbezahlt, ce que
   la Durchfuehrung transmet, frontiere R10).
6. TEST 51 : Klaerung (le mot d une porte est une exigence, n236).
7. TEST 50 : Buerolohn et double appartenance. Les entrees 143 et 157
   font loi : DEUX paies completes qui ne se melangent jamais, un jour
   d Urlaub ne compte jamais deux fois, deux Nachweise, deux DATEV,
   deux AZK ; les etalons sont les n276, n277, n278 (les soldes du
   compte Buero, le PDF qui fusionnait, la porte qui encaissait sans
   journal).
8. TEST 53, la porte de sortie : Lohn-Monat, Monatsabschluss, DATEV.
   Les cinq portes d export et leurs cinq noms (n241) ; la somme des
   Lohnarten DATEV egale le brutto au centime (n230) ; l Abzug 2000 en
   negatif (frontiere R3) ; la cloture elle meme (fenetres, droits) se
   joue a fond en R5, ici on prouve que la PORTE la respecte.

PREREQUIS DU SCENARIO : un Mitarbeiter P-* JOUABLE (ses documents P-*
valables et controles, sinon la porte du planning refuse : dependance
R7) ; les mois HISTORIQUES se lisent sans jamais s ecrire.

LE MOIS, AVANT TOUTE LECTURE (ajoute le 03.09.2026, K-1414/K-1417) :
c est ici que la cecite du mois coute le plus cher. La barre des mois
du Lohn ne porte que les mois qui comptent une Schicht planifiee, PLUS
le mois courant qui y entre toujours ; l ecran n ouvre donc pas sur un
mois convenu d avance. Trois sondes du Lohn lisaient `tr.lm-row` sans
jamais toucher au selecteur `.mp` : tant que la production ouvrait sur
aout 2026 elles trouvaient leur temoin, et le jour ou l ecran a ouvert
sur fevrier 2027 elles ont rendu ROUGE un etalon de 88,00 EUR, une case
« abgerechnet » lue null et un temoin « introuvable ». Aucune de ces
rougeurs ne disait rien de l application. Toute sonde de ce dossier
CHOISIT son mois par scripts/v10/schirm/lohn-monat-suchen.mjs
(monatMitZeileSuchen / monatSuchenNachLabel) avant de lire une ligne, et
ne compare JAMAIS le mois courant a une date ecrite dans son fichier.
L Einsatzleitung LIT desormais cette paie (Q23, migration
20260902190000) : le differentiel des droits de la porte se rejoue
sous einsatzleiter en lecture seule, sans saisie ni validation.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions sur les Konditionen (le pas de deux du n307
ne doit pas exister ici : aucune re-ecriture croisee des reglages de
paie) ; deux sessions, une qui cloture pendant que l autre edite.
Integrite : supprimer une regle pendant qu un export tourne ; la
cascade regle vers mois figes (identite). Panne : la coupure en plein
export, le 401 en pleine Klaerung. Repetition : la cloture double, le
double export. Cles du territoire : state:lohn, state:lohnabschluss,
app:stammdaten (loehne, zuschlaege), state:buero.

FRONTIERES NOMMEES : R2 (les Nachweise et leurs surfaces), R3 (la
naissance des Abzuege), R4 (compteurs, Urlaub, Uebertrag), R5 (la
cloture comme droit), R10 (ce que la Durchfuehrung transmet). Une
frontiere se PROUVE des deux cotes : ce dossier prouve que sa porte LIT
juste ; le dossier voisin prouve que sa source ECRIT juste.

====================================================================
# DOSSIER R2 — NACHWEIS ET STUNDENZETTEL
(source : docs/AUTOPILOT/V10/DOSSIERS\R02.md)

## II. LE SCENARIO

Chaque test se lit VERBATIM a ses lignes sources avant d etre joue.

1. TEST 33, le cycle complet du LN : naissance depuis la Baustellenbox
   (entrees 14, 16 : les trois voies, la reclamation cote Mitarbeiter),
   upload obligatoire (entree 61 : pas de Vorschlag sans upload, le
   Zeitraum vient du Sakra, frontiere R9), bearbeitet ou inexistant
   (entree 110 : le gros Warnung, un LN non bearbeitet N EXISTE PAS pour
   ce qui sort). Seul storniert est exclu (entree 55).
2. TEST 34, controle, refus et escalade : les etalons n204 (le chemin de
   retour reprend ce qu il avait dit), n205 (la demande ouvre un
   formulaire), n207 (le vendredi cesse d etre reclame et l ecran dit
   pourquoi), n208 (le quatrieme lecteur du LN).
3. TEST 35, la Vorlage : le PDF suit STRICTEMENT la Vorlage fournie
   (entree 98), le template vide est livre (entree 38), un LN peut
   produire plusieurs PDF (entree 57).
4. Le Stundenzettel : il lit le REEL, jamais le plan (etalon n275 :
   77,00 EUR d ecart sur une seule ligne) ; les heures Buro remontent
   jour apres jour (entree 71) mais JAMAIS fusionnees au chantier sur
   un meme document (etalon n277 : deux PDF, pas un) ; le troisieme
   ecran montre le numero AVEC son argent (etalon n279).
5. La propagation universelle (entree 17) : des qu un LN est zugeordnet,
   tout le monde le voit ; la Zuordnung elle meme se joue a fond en R19,
   ici on prouve que le LN la SUIT.

PREREQUIS : un Mitarbeiter P-* jouable (dependance R7) et une Baustelle
P-* avec Schichten reelles (dependance R8, R10).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux controleurs sur le meme LN ; un upload pendant un
refus. Integrite : la suppression d une Baustelle et ses LN ; le lien
LN vers Rechnung (frontiere R19) survit il aux deux bouts. Panne :
l upload interrompu n invente pas un LN. Repetition : bearbeitet deux
fois n emet qu une fois. Cles du territoire : state:ln, la box
(fileindex, frontiere R21).

FRONTIERES NOMMEES : R1 (l argent du Stundenzettel), R5 (le mois clos),
R9 (le Sakra donne le Zeitraum), R10 (les heures reelles), R19 (la
Zuordnung), R21 (la box et les fichiers). Une frontiere se prouve des
deux cotes.

====================================================================
# DOSSIER R3 — ABZÜGE ET AVANCES
(source : docs/AUTOPILOT/V10/DOSSIERS\R03.md)

## II. LE SCENARIO

Chaque test se lit VERBATIM a ses lignes sources avant d etre joue.

1. TEST 52, les Abzuege : naissance d une retenue (Vorschuss accepte,
   difference de Tankbeleg), son affichage chez celui qu elle concerne
   (etalon n237 : la promesse rendue a celui qu elle concernait), sa
   sortie par la porte DATEV 2000 en NEGATIF (la porte est en R1, la
   naissance est ici). L entree 115 fait loi : le Vorschuss se coupe au
   salaire du 15. L etalon n221 : un Vorschuss refuse porte son motif.
2. TEST 58, Belegverlust et remboursement : la perte reconnue a sa
   porte (etalon n248), le ticket retrouve plus tard a la sienne
   (etalon n249), la dette se recalcule quand les justificatifs
   rentrent (etalon n267 : le mois maigrissait) et l entree 24 fait
   loi : la difference se solde et la dette se remet a zero.
3. La conversation du Tankbeleg (entree 25) : visible et repondable des
   deux cotes, chaque message a son auteur.
4. La quatrieme porte (etalon n278) : AUCUNE porte n encaisse un euro
   sans ligne de journal ; le balayage des portes d argent du
   territoire est un devoir du scenario, pas une option.

PREREQUIS : un flux Kraftstoff amont jouable (frontiere R15) et un
Mitarbeiter P-* jouable (R7).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions sur la meme dette, une qui solde pendant que
l autre retient. Integrite : la dette et son Mitarbeiter supprime ; la
dette et son ticket retrouve. Panne : la retenue interrompue. Repetition:
le solde double. Cles du territoire : state:fuelreq, state:antraege,
state:tankbelegzuordnung.

FRONTIERES NOMMEES : R15 (le flux Kraftstoff qui fabrique la
difference), R18 (l Antrag Vorschuss qui nait ailleurs), R1 (la porte
DATEV 2000 qui lit), R5 (la cloture qui fige). Une frontiere se prouve
des deux cotes.

====================================================================
# DOSSIER R4 — URLAUB, KRANK ET COMPTEURS
(source : docs/AUTOPILOT/V10/DOSSIERS\R04.md)

## II. LE SCENARIO

Chaque test se lit VERBATIM a ses lignes sources avant d etre joue.

1. TEST 36, Krank : l AU deposee et controlee, la relance qui ne
   reclame que le possible (etalon n213), et la LOI des droits :
   l entree 153, seul le contrat Vollzeit a droit cote Baustelle, les
   sept surcharges urlaub:false sont VOULUES ; l entree 64 la fonde
   (Krank paye uniquement en Vollzeit, Urlaub 12/24 jours).
2. TEST 37, Urlaub et reset : le dossier par Mitarbeiter d abord
   (entree 73), les 67 comptes qui savent dire je ne sais pas (etalon
   n215), un jour ne compte JAMAIS deux fois (etalon n217, et la
   doctrine Buro de l entree 143 : jamais deux fois entre deux paies
   non plus, frontiere R1), et le Verfall du report au 30.03 (entree
   144, l app avait raison contre la spec).
3. TEST 47, l AZK : le compte ne bouge JAMAIS sans un humain (etalon
   n227), toute correction a son chemin de retour (etalon n228), et
   l entree 154 fait loi : l Uberzeit va TOUJOURS au compteur et se
   reporte au mois suivant ; le regime qui la payait est RETRACTE
   (etalon n282 : la retractation verifiee jusqu a la porte du
   Steuerberater).
4. L ecran des absences (entree 103) : la vue d ensemble et la saisie
   bureau, avec la trace visible (etalon n210) et l escalade qui
   arrive chez le Teamleiter (etalon n211).

PREREQUIS : un Mitarbeiter P-* Vollzeit ET un P-* non Vollzeit (le
differentiel des droits exige les deux) ; dependance R7 pour les jouer.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions sur le meme compteur ; une approbation
pendant une correction. Integrite : l absence et sa Schicht planifiee
(la porte du planning refuse un absent : frontiere R8) ; le report et
le Verfall. Panne : la correction interrompue. Repetition : le meme
jour saisi deux fois ne compte qu une (n217). Cles du territoire :
state:antraege (absences), urlaubKonto et compteurs dans
state:verwaltung, l AZK.

FRONTIERES NOMMEES : R1 (ce que la paie paie), R5 (la cloture qui
fige les compteurs du mois), R7 (la planbarkeit), R8 (la porte du
planning qui refuse un absent), R18 (la naissance des Antraege). Une
frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R5 — ABSCHLUSS ET CLÔTURES
(source : docs/AUTOPILOT/V10/DOSSIERS\R05.md)

## II. LE SCENARIO

Ce territoire est mince en surface et lourd en consequence : il ne
possede pas les mois, il possede les VERROUS. Chaque module prouve dans
son propre Revier que sa cloture le fige ; R5 prouve les verrous
EUX MEMES : qui peut fermer, qui peut rouvrir, ce qu un verrou interdit,
et qu aucune porte ne passe par dessus.

1. La cloture suit le mois calendaire (entree 156, a lire VERBATIM) :
   le Monatsabschluss se pose sur le mois entier, jamais sur une
   fenetre inventee.
2. Les quatre verrous, un par un : abschluss, monatsabschluss,
   lohnabschluss, bueroabschluss. Pour chacun : fermer, verifier que
   les ecrans concernes refusent l ecriture AVEC motif, rouvrir avec
   trace. L etalon n232 garde le vocabulaire : le mot de la cloture
   dit ce qu elle fait (pas « diplome »).
3. Le fichier d une cloture dit NI PLUS NI MOINS que l ecran (etalon
   n231) : ce qui sort d un mois clos est exactement ce que le mois
   clos montre.
4. Les DEUX fins ouvertes a compte, heritees et jouables des que la
   Campagne Zero a ses comptes P-* : la fermeture de la paie prouvee A
   L ECRAN avec un profil NON autorise (la P0 heritee : un banc l a
   prouvee, jamais un ecran) ; et la lecture discriminee de
   state:lohnabschluss contre state:bueroabschluss (deux verrous, deux
   paies, entree 143 en frontiere).

PREREQUIS : un compte P-* d un profil autorise a fermer ET un compte
P-* d un profil non autorise (la preuve est le REFUS du second).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : une session ferme pendant qu une autre ecrit dans le mois
(l ecriture perdante recoit son refus motive, rien ne se perd en
silence) ; deux clotures simultanees. Integrite : le verrou et ses
quatre cles (abschluss, monatsabschluss, lohnabschluss,
bueroabschluss) ; aucune ecriture orpheline apres la pose. Panne : la
pose interrompue. Repetition : la pose double. Cles du territoire :
state:abschluss, state:monatsabschluss, state:lohnabschluss,
state:bueroabschluss.

FRONTIERES NOMMEES : chaque Revier d ecriture (R1, R2, R3, R4, R8, R10)
prouve chez LUI que ses portes respectent le verrou ; R5 prouve le
verrou. Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R6 — RÔLES ET DROITS
(source : docs/AUTOPILOT/V10/DOSSIERS\R06.md)

## II. LE SCENARIO

1. TEST 3, profils et permissions : la matrice entiere (entree 52 :
   tous les modules, tous les roles ; entree 139 : la matrice des
   droits au dela des trois domaines), chaque profil aux quatre verbes,
   ecran ET reseau. Les etalons fondateurs : n155 (un parametre d URL
   accordait master sans session : la porte du reseau est la vraie),
   n156 (huit profils sur treize ouvraient l app chez le voisin).
2. TEST 4, la vue Mitarbeiter complete : l entree 162 fait loi, la
   Mitarbeiter-Ansicht REGARDE et n agit jamais au nom du salarie ;
   les etalons n302 (elle signait des lectures), n303 (elle n agit
   plus), n310 (la serrure dit pourquoi), n297 (la sortie dit son
   acte). Le recensement des ~60 controles du 20.08 est l inventaire
   de reference : chaque controle desarme le reste.
3. TEST 30, le Sakra : la box nomme son equipe (etalon n196), le refus
   parle aux trois endroits (etalon n214).
4. L entree 161 : la Geschaeftsfuehrung a VRAIMENT voller Zugriff wie
   Master (etalon n304, la phrase devenue vraie) ; le differentiel se
   rejoue sous chefin ET sous master, et diagnose reste a
   l Administrator (la seule exception nommee).
5. Le journal des roles : la personne d abord, le role ensuite (etalon
   n159 : le journal disait le role deux fois et la personne zero
   fois) ; et la fin ouverte a compte heritee : l ECRITURE d un role
   (Rollen, Speichern) rejouee a l ecran apres les migrations.

6. LE PROFIL INCONNU, ajoute le 03.09.2026 (Q06/Q41) : un compte dont
   le profil n est pas reconnu ouvre « konto » et y lit
   KEIN_PROFIL_TEXT (src/lib/roles.js) ; il ne voit JAMAIS le menu
   master. C est un differentiel a jouer avec un compte P-* au profil
   inexistant, et son verdict est un ECRAN, pas un log.
7. LA SERRURE DE LA PAIE, migration 20260902190000 du 02.09 (Q23) :
   einsatzleiter LIT la paie (lohn.select) sans saisir ni valider. La
   matrice de ce dossier compte cette ouverture ; la porte se joue en
   R1. La garde des migrations est a 53 —
   scripts/v10/balayage/migration-anwenden.mjs applique une migration
   nommee quand un environnement de test en retard doit se rattraper.

PREREQUIS : des comptes P-* de PLUSIEURS profils (au moins master,
chefin, un profil Dispo etroit, un compte Mitarbeiter, et un compte au
profil INCONNU pour le differentiel Q06/Q41) ; c est le Revier qui
consomme le plus de comptes, et il les definit pour les autres. Q26
(donner des identifiants de connexion a un compte Mitarbeiter P-*)
reste OUVERTE au 03.09 : les ecrans « Mitarbeiter-Ansicht » du TEST 4
attendent cette decision et ne se forcent pas.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions du meme compte (l etalon n307 vit en R8
mais sa lecon s applique : aucune re-ecriture croisee) ; un droit
retire pendant que l autre session agit. Integrite : profil supprime,
comptes restants. Panne : l edition interrompue. Repetition : le
Speichern double. Cles du territoire : state:dispoprofiles, les roles
dans app:stammdaten, la liste chefin de lib/roles.

FRONTIERES NOMMEES : R23 (la session et l authentification), R22 (les
comptes et les fiches), TOUS les autres Reviere (chacun prouve chez lui
que ses ecrans obeissent ; R6 prouve la MATRICE qui commande). Une
frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R7 — DOCUMENTS PFLICHT ET PLANBARKEIT
(source : docs/AUTOPILOT/V10/DOSSIERS\R07.md)

## II. LE SCENARIO

1. TEST 38, Dokumente und Scheine : le catalogue des types (l entree 75
   fait loi : un type est PFLICHT ou il ne l est pas, plus jamais je
   Funktion ; l entree 70 : le registre optimise), le depot, le
   controle (valable ET geprueft, sinon ca bloque), l echeancier.
   Les etalons : n180 (la liste d echeances n alarme pas sur un
   document deja remplace), n256 (le KPI compte le fait ENTIER),
   n324 (la categorie hors catalogue : la chaine jouee a l ecran).
2. L entree 165, la chaine entiere du blocage, rejouee comme la P0 du
   22.08 l a prouvee : le regime (nur abgelaufen contre auch fehlend)
   lu a l ecran, le refus a l ECRITURE avec ses motifs, le deblocage
   par depot PLUS controle, la date jugee etant celle de la SCHICHT,
   l assistant et la porte disant la MEME chose, et les surfaces qui
   declarent gesperrt d accord entre elles (l etalon n334 : l escalade
   ne compte plus des hommes en annoncant des papiers).
3. L entree 171 (frontiere R8, jouee la bas, VERIFIEE ici) : la porte
   exige un salarie enregistre ; ce dossier prouve le versant
   documents (qui est planbar), R8 prouve le versant porte.
4. TEST 39, Schulungen, PSA et medical : la Schulung est une periode
   von bis qui VERROUILLE le planning avec ses couts (entree 72), le
   medical est integralement loeschbar (entree 74), la PSA a son
   inventaire de couts (entree 27). L etalon n220 : une Absage ne
   meurt jamais en silence, le Grund est Pflicht.
5. Le texte d aide dit le regime EN VIGUEUR (etalon n181) : l aide qui
   decrit un autre monde est un defaut, pas un detail.

PREREQUIS : types P-*, documents P-*, un Mitarbeiter P-* ; ne JAMAIS
toucher au regime reel ni aux documents reels des 69 (doctrine de
l entree 165, ecrite noir sur blanc).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions sur le meme dossier documentaire ; un
controle pendant une bascule de regime. Integrite : le type supprime et
ses documents ; la cascade vers la planbarkeit (l assistant, la porte,
les cinq surfaces gesperrt d accord). Panne : le depot interrompu.
Repetition : le double depot. Cles du territoire : dokumentTypen,
maDokumente, maFunktionen dans state:verwaltung ; le regime dans
app:stammdaten.

FRONTIERES NOMMEES : R8 (la porte du planning qui refuse), R4 (les
absences, l autre source de non planbarkeit), R12 (les permis, la meme
mecanique chez les vehicules), R17 (ce que la cloche dit des
echeances), R22 (les fiches). Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R8 — WOCHENPLAN ET PORTE D'ÉCRITURE
(source : docs/AUTOPILOT/V10/DOSSIERS\R08.md)

## II. LE SCENARIO

Le plus grand territoire de la maison : la ou les hommes rencontrent les
chantiers. Sa loi centrale est LA PORTE : une seule fonction decide pour
l ecran ET pour l ecriture, et chaque refus porte son motif.

1. TEST 13, le plan lui meme : creer, copier, exporter ; l en-tete dit
   le vrai (etalon n164 : l annee n est plus collee au jour) ; la
   suppression d une Baustelle est une cascade automatique DOCUMENTEE
   (entrees 40 et 77), et la corbeille ne ment plus jamais sur sa
   portee (etalon n326 : elle promettait une Schicht, elle emportait
   une Baustelle).
2. LA PORTE, le coeur : l entree 171 (un nom qui ne designe aucun
   salarie enregistre est REFUSE avec motif ; l etalon n343 : la porte
   savait qu elle ne savait pas et laissait passer) ; l entree 33 (un
   conge ne touche pas au plan sans l accord de l Einsatzleiter) ; le
   refus documentaire avec ses motifs (frontiere R7, jouee la bas,
   VERIFIEE ici) ; et l ecriture refusee n ecrit RIEN (version de
   state:wa inchangee, la preuve du 22.08 fait modele).
3. TEST 14, l assistant : il dit la MEME chose que la porte (etalon
   n325 : il nomme ses 69 ecartes et leurs motifs, plus jamais un zero
   muet) ; les noms proposes correspondent a la fonction voulue
   (entree 30) ; il ne relance jamais un plan vide (etalon n269).
   Q25, tranchee le 02.09.2026 et jouee ICI : cliquer « + Mitarbeiter »
   sur un Kasten NE PRE-CHOISIT PLUS 100 SI. Le poste ouvert nait SANS
   fonction et la carte du mosaique affiche « (offen) » tout court —
   plus « (offen) · 100 SI » comme au constat K-0079. Une sonde qui
   cherche encore « 100 SI » sur cette carte cherche un texte qui n
   existe plus.
4. TEST 15, adresses et matrice : une adresse introuvable ne fait plus
   tourner la matrice sans fin (etalon n174), le geocodeur recoit une
   adresse et jamais un nom de chantier (etalon n175).
5. TEST 16, Auslastung, ArbZG et conflits : le compte dit CE QUI fait
   le rouge (etalon n172), le panneau compte des problemes et pas des
   lignes (etalon n178), la pastille de repos suit le JOUR (etalon
   n179).
6. TEST 22 et l entree 62 : le futur sans fin de la Wochen-Ubersicht,
   la planification longue duree, la porte qui juge a la date de la
   SCHICHT (frontiere R7).
7. TEST 23, Team vom Vortag : celui qui n est pas repris porte son nom
   (etalon n189).
8. TEST 24, Ubersicht et Bilanz : le rapport compte TOUT ce qui doit
   compter, pas seulement le confirme (etalon n190).
9. Les cascades sortantes, verifiees a CHAQUE frontiere : le plan vers
   la Bestaetigung (R9), vers la Durchfuehrung (R10), vers le materiel
   (R11 : l etalon n306, le STANDORT ne nomme pas un homme qui a tout
   rendu), vers le covoiturage (R14), vers le logement (R13 : le
   deplacement du planning suit).

PREREQUIS : la fin ouverte heritee l.230 le dit crument : DEPLACER UN
SALARIE REEL EST INJOUABLE tant que les 69 sont bloques par les
documents. Le scenario exige des Mitarbeiter P-* jouables (R7) et une
Baustelle P-* ; il ne deplace JAMAIS un homme reel.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : DEUX sessions sur la meme semaine, la meme cellule ; le
pas de deux du n307 est ne ici (l annuaire de la Dispo) : sa garde est
la loi du lieu, AUCUNE re-ecriture croisee, les versions de state:wa
montent d un pas par geste humain et jamais toutes seules. Integrite :
la cascade de suppression aux six frontieres. Panne : la pose
interrompue. Repetition : la pose double. Cles du territoire :
state:wa, state:warueck, state:dispoprofiles, state:verf.

FRONTIERES NOMMEES : R7 (les documents qui bloquent), R4 (les absences
qui bloquent), R9 (la confirmation qui suit la pose), R10 (les statuts
et le reel), R11 (le materiel du plan), R13 (le logement qui suit),
R14 (le covoiturage), R1 (la paie qui lira tout). Une frontiere se
prouve des deux cotes.

====================================================================
# DOSSIER R9 — BESTÄTIGUNG ET PRÉSENCE
(source : docs/AUTOPILOT/V10/DOSSIERS\R09.md)

## II. LE SCENARIO

1. TEST 25, la confirmation d une Schicht : le tri etat (offen,
   bestaetigt, abgelehnt), chaque bouton FAIT quelque chose et le dit
   (etalon n191 : un bouton qui ne fait rien et ne le dit pas), la
   porte de confirmation MONTRE ce qu elle confirme (entree 133 : elle
   rendait invisible ce qu elle devait montrer).
2. TEST 26, la confirmation tardive : ce qui change quand on confirme
   apres l heure, qui le voit, comment la Bilanz le compte.
3. TEST 27, toute la semaine : l entree 134 fait loi, GANZE WOCHE NE
   SIGNE PLUS POUR DEMAIN ; l etalon n192 : signer toute la semaine
   dit QUELS jours, un par un, et l etalon du TEST 27 clos (n222) se
   rejoue.
4. Les relances : jamais vers un chantier sans personne (etalon n197),
   la relance groupee dit QUI et POUR QUEL chantier (etalon n198) et
   atteint TOUS les chantiers concernes (etalon n199).
5. TEST 29, la presence reelle : unterwegs, vor Ort, feierabend ; la
   procuration de la l.167 du Wortlaut jouee VERBATIM : l Einsatzplanner
   peut confirmer A SA PLACE depuis SON ecran (WhatsApp recu), sous SON
   nom, et JAMAIS depuis la vue empruntee (frontiere R6, entree 162).

PREREQUIS : un Mitarbeiter P-* avec compte (la confirmation est un acte
du salarie) ; une Schicht P-* posee (frontiere R8).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : le salarie confirme pendant que l Einsatzplanner confirme
en procuration (UNE signature gagne, l autre recoit son motif) ; deux
onglets du meme salarie. Integrite : la demande et sa Schicht annulee.
Panne : la signature interrompue. Repetition : la signature double.
Cles du territoire : state:conf, la Bestaetigung dans le plan, les
relances (frontiere R17).

FRONTIERES NOMMEES : R8 (la pose qui cree la demande), R10 (les statuts
qui l eteignent), R6 (la vue empruntee qui ne signe jamais), R17 (les
relances par la cloche). Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R10 — DURCHFÜHRUNG ET IST-ZEITEN
(source : docs/AUTOPILOT/V10/DOSSIERS\R10.md)

## II. LE SCENARIO

Le territoire du REEL : ce qui s est passe, contre ce qui etait prevu.
Ses deux lois de fer : STORNIERT = STORNIERT PARTOUT (entree 116), et
l Ist se corrige A LA MAIN (entree 109).

1. TEST 17, Schicht storniert : le statut se propage a TOUS les
   lecteurs (l etalon n244 : trois lecteurs, deux offraient encore le
   jour annule ; l etalon n177 : une annulee ne contraint plus rien) ;
   le motif ARRIVE au Mitarbeiter (etalon n183) ; les actions
   disparaissent de sa vue (etalon n184) ; le stock n alarme plus
   (etalon n182, frontiere R11) ; le covoiturage se tait (etalon n186,
   frontiere R14) ; la Dispo ne garde aucune consigne morte (etalon
   n187) ; et la fin ouverte l.218 se joue : le filtre storniert de
   l ECHTZEIT-UBERSICHT repond ce que le Journal sait.
2. TEST 18, Schicht geloescht : la difference entre annuler et
   supprimer, ce que chacune laisse, le disparu porte son statut et
   son nom (etalon n218 : l id nu n est pas un nom).
3. TESTs 19 et 20, l Ausfall bezahlt et unbezahlt : la distinction qui
   paie (frontiere R1, TEST 49 la bas), ce que chaque ecran en dit,
   et l acte qui annonce son NOM (etalon n219 : in Pruefung et storno
   n arrivent pas comme des refus).
4. TEST 21, la cascade de statuts : chaque changement se propage
   PARTOUT, la fin ouverte l.223 se joue (le motif d un Tagesstatus
   storniert : facultatif ici, obligatoire au Storno d Ausgabe ; la
   regle du refus motive doit dire pourquoi la difference, ou la
   supprimer).
5. TEST 28, la Durchfuehrung et le feu d achevement : durchgehend sans
   trou dedans (etalon n173), pas encore regarde s ecrit quand c est
   vrai (etalon n193), l apercu temps reel n affiche pas un statut par
   defaut (etalon n257).
6. L Ist : corrige a la main (109), l empreinte connait la fonction et
   la virgule (entree 132), apres la Schicht c est quelqu un d autre
   qui ecrit (entree 135), et les garde-fous ecrits sont TENUS (entrees
   136, 137 : deux etaient contredits, plus jamais).

PREREQUIS : une Schicht P-* vecue de bout en bout (posee R8, confirmee
R9) ; le storno d une position materielle P-* pour l etalon n261.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions posent deux statuts sur la meme Schicht
(UN gagne, l autre recoit son motif, rien ne se perd) ; un storno
pendant une correction d Ist. Integrite : la propagation aux six
frontieres, comptee ; le Journal et l ECHTZEIT d accord (l.218).
Panne : la propagation interrompue reprend ou se dit. Repetition : le
double storno. Cles du territoire : state:ist, state:durchfuehrung,
state:anwesen, les statuts dans le plan.

FRONTIERES NOMMEES : R8 (le plan qui prevoit), R9 (la confirmation qui
s eteint), R11 (le stock qui se tait), R14 (le covoiturage qui se
tait), R2 (le Stundenzettel qui lit le reel), R1 (la paie), R13 (les
lits d une journee annulee). Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R11 — MATÉRIEL ET LAGER
(source : docs/AUTOPILOT/V10/DOSSIERS\R11.md)

## II. LE SCENARIO

Le plus grand heritage de la maison (43 elements) et le territoire le
plus dense en decisions de Wilfrid : quatre entrees du Wortlaut (160,
163, 164, 166) y font loi, toutes nees de la campagne.

1. TEST 60, QR et etiquettes : chaque unite numerotee est un OBJET, pas
   une quantite (etalon n293) ; l etiquette n a qu un auteur (etalon
   n299) ; la loupe trouve ce que l imprimeuse ecrit (etalon n300) ;
   l etalon n287 (l etiquette imprimee pour exister) se rejoue sur des
   unites P-*.
2. TEST 61, l Umbuchung A vers B : le transfert dans le retour groupe
   et la cascade qui agit (entree 124) ; l apercu ne compte jamais
   pour deux (etalon n264).
3. TEST 62, le refus : la fin ouverte l.25 d abord (la porte du refus
   a disparu, la preuve est STALE : re-prouver la clause entiere), le
   refus se voit AVANT le formulaire (etalon n288), le motif se
   demande avant le geste et jamais pour un geste que la porte va
   refuser (etalons n291, n317), le bouton ferme dit pourquoi (etalon
   n289).
4. TEST 63, la reception partielle : la fin ouverte l.187 (les TROIS
   issues, voll, teilweise, abgelehnt, jouees a l ecran sur du P-*),
   la fin ouverte l.183 (le temoin fantome T12-B est a REFAIRE en
   P-*) ; un refus ne rend JAMAIS au Lager ce qui en etait deja rentre
   (etalon n312), une remise en route non plus (etalon n311) : le
   plafond draussen est la loi du comptoir.
5. TESTs 64 et 65, l annulation et la sortie jamais arrivee : la boite
   annonce CE QUI RENTRE au Lager (etalon n314), Ausgabe n est pas
   probleme (etalon n161), la boite de suppression NOMME sa cible
   (fin ouverte l.222).
6. TEST 66 et les radars : l entree 160 VERBATIM (l union : jamais
   rendu ET plus de 7 jours OU Einsatz fini ; l etalon n305), l entree
   164 (deux noms pour deux faits, la tuile rendue, etalon n309),
   l entree 163 et son etage n308 (la relance suit la Disposition,
   celle de l homme ne bouge pas), l entree 166 (un Vorschlag accepte
   ne fait pas taire l avenir : la cle porte le FAIT, chantier herite
   de la file), l horloge date ce qui est encore la (etalon n290), la
   relance de retour part a QUI PORTE, avec SA quantite (etalons n294,
   n265, n295 : le second porteur entre, le comptoir le decharge).
   Les fins ouvertes datees vivent ici : l.180 (la bascule POSITIVE de
   l anciennete, jouable des que la position semee a franchi ses 7
   jours toute seule), l.221 (le radar prouve en train de TIRER sur le
   motif anciennete), l.21 (le differentiel Q8).
7. Le jour se demande a l heure de Berlin, jamais a UTC (etalon n252) ;
   le Fehlschlag previent. La fin ouverte l.220 est TRANCHEE depuis le
   02.09.2026 (Q30) : un Fehlschlag de remise previent LA DISPOSITION —
   l equipe qui tient le Lager — et JAMAIS un Mitarbeiter nomme
   (Wortlaut 163 : un automate n accuse pas un homme sur une
   heuristique). La frontiere R17 dit ce que la cloche en fait ; le
   verdict se lit chez la Disposition, pas dans la cloche d un homme.
8. A14 (le poids) est CLOSE sur l echelle reelle depuis le 02.09.2026
   (Q29) : 26 articles mesures, rien de lent. Aucun semis en volume ne
   se joue ici avant le reset de septembre ; la rubrique se rouvre le
   jour ou le stock grandit.

PREREQUIS : des articles P-* a l inventaire, des unites P-* etiquetees,
une Baustelle P-* ; le sol rendu apres CHAQUE geste, DANS UN BLOC
`finally` quoi qu il arrive (le comptoir des vraies pieces ne bouge
jamais : une sonde qui meurt en plein storno laisserait le stock faux).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux comptoirs sur la meme position (le plafond draussen
tient sous la course) ; un scan pendant un storno. Integrite : le
comptoir, le journal et l inventaire disent le meme nombre apres
chaque geste ; la cascade de la Schicht annulee. Panne : la remise
interrompue. Repetition : le double scan. Cles du territoire :
state:material, les positions, les entscheidungen des Vorschlaege.

FRONTIERES NOMMEES : R10 (les statuts qui eteignent), R8 (le plan qui
demande), R17 (les cloches et relances), R6 (les droits du magasin),
R19 (les couts au tableau). Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R12 — FUHRPARK
(source : docs/AUTOPILOT/V10/DOSSIERS\R12.md)

## II. LE SCENARIO

1. TEST 70, la flotte, le TUV et la Wartung : l echeancier a trois
   echelons (60, 30, 7 jours, la frontiere R17 dit ce que la cloche en
   fait, l entree 173 y fait loi) ; les etalons n329, n330, n331 (trois
   dates et une serrure que le Fuhrpark n avait jamais lues : la boite
   des Wartungen ne met plus un non-fait en tete) ; la fin ouverte
   l.237 (le TUV expire se signale AUSSI sur les surfaces d ecriture
   comptable) est TRANCHEE ET FAITE depuis le 02.09.2026 (Q27) : UN
   SIGNAL VISIBLE, JAMAIS UN REFUS — poser un cout ne met personne au
   volant. Ce qui se lit a l ecran aujourd hui : les <select> de
   KfzKostenTab, VersicherungTab et EreignisseTab portent le suffixe
   « — ⚠ TÜV abgelaufen » sur le vehicule expire, et rien ne bloque la
   saisie. La sonde compare le libelle de l option, pas une couleur ;
   le differentiel se joue sur P-TEST70-FZ (TUV repousse en arriere).
   La fin ouverte l.219 (la veille des 14 jours prouvee en train de
   TIRER, pas seulement de refuser) reste, elle, a jouer.
2. TEST 71, l homme et le permis : l entree 170 VERBATIM (pas de
   Zuordnung sans permis au dossier, l absent refuse comme le perime,
   decision confirmee ; la parenthese de l enonce est caduque, la
   clause est annotee) ; la base des permis (entree 1) verifie numero,
   classe, validite pour CHAQUE Mitarbeiter ; les etalons n332 (le
   refus porte SA date) et n333 (la porte dit LEQUEL des deux manque,
   et le compteur compte des permis, pas des cles) ; la fin ouverte
   l.235 (5/69 annonces, UN montre : le compte et le tableau d accord).
3. TEST 72, les protocoles : l upload a la Zuordnung (entree 6), le
   protocole self-service par QR (entree 5 : le Mitarbeiter prend la
   voiture quand le Fuhrpark n est pas la), la fin ouverte l.232 (la
   corbeille ne porte pas l icone de detruire sur un geste qui ne
   detruit pas) et l.233 (Zuordnung beenden rejouee A L ECRAN, pas
   seulement au banc).
4. TEST 73, le Fahrzeugpostfach, ADAC, assurance : chaque papier a sa
   place et son echeance.
5. TEST 74, les evenements et les couts : KFZ-Kosten et Fahrten je
   Fahrzeug (frontiere R19 pour les statistiques) ; la fin ouverte
   l.236 (la cascade de suppression d un vehicule ne laisse NI
   protokolle NI dokumente orphelins).
6. Les acces : l Einsatzleitung voit le Fuhrpark (entree 11), le
   Kraftstoff-Manager le voit en LECTURE (entree 23), le paquet vit en
   menus principaux (entree 9) ; la matrice de R6 le verifie, ce
   dossier le joue.

PREREQUIS : un vehicule P-*, un Mitarbeiter P-* avec permis P-* valable
et un autre SANS permis (le differentiel de 170 exige les deux) ; la
fin ouverte l.238 le rappelle : la Fahrgemeinschaft et la
Kraftstoff-Anfrage du TEST 71 se jouent avec R14 et R15.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux Zuordnungen simultanees sur le meme vehicule (UNE
gagne avec motif pour l autre) ; un protocole pendant une reprise.
Integrite : la cascade l.236 ; le permis et la porte (R7 : la meme
mecanique de blocage, prouvee coherente). Panne : l upload interrompu.
Repetition : le protocole double. Cles du territoire : les vehicules,
zuordnungen, protokolle, dokumente du Fuhrpark.

FRONTIERES NOMMEES : R7 (la mecanique des documents, jumelle), R14 (le
conducteur du covoiturage, entree 170 la bas aussi), R15 (le carburant
du vehicule), R17 (la cloche des echeances), R19 (les couts), R6 (la
matrice des acces). Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R13 — UNTERKUNFT
(source : docs/AUTOPILOT/V10/DOSSIERS\R13.md)

## II. LE SCENARIO

1. TEST 67, creer et configurer : l entree 45 VERBATIM (la version
   complete : periodes reglables, noms des Mitarbeiter, remontee a
   l Einsatztabelle, paiements suivis, couts aux statistiques) ; un
   logement SE CORRIGE (etalon n176), la porte nomme sa cible et
   jamais une UUID (etalon n328).
2. TEST 68, le deplacement du planning : le logement SUIT le plan
   (l etalon du TEST 68 clos : trois surfaces disent le deplacement) ;
   la carte affiche le prix de SON contrat et la periode de SON
   contrat (etalons n253, n254) ; l ecran des Unterkuenfte SORT quand
   on en sort (etalon n316) ; l avis de capacite MEURT avec son
   probleme (etalon n315) ; le besoin en lits ne compte pas une
   journee annulee (etalon n185, frontiere R10) ; la banniere des
   Faelle voit aussi andere_baustelle (fin ouverte l.229).
3. TEST 69, l argent des maisons : la maison habitee n est JAMAIS
   declaree vide en argent (etalon n327) ; la maison exporte ses
   depenses ET ses recettes (etalon n280) ; le KPI LEERSTAND rend la
   part vide, pas la totalite du loyer (fin ouverte l.224) ; JE KOPF
   exige un denominateur (fin ouverte l.231 : pas de ratio sur une
   maison ou personne ne dort) ; le versement partiel repropose le
   RESTE (fin ouverte l.225) ; les Vertraege et Zahlungen suivis.
4. L entree 168 VERBATIM (decision du 26.08) : la cloche Belegung ohne
   Mitarbeiter-Konto sonne TANT QUE l occupation existe ; seuls les
   gestes qui retirent l occupation la retirent ; la fin de sejour ne
   la tait pas ; la fin ouverte l.196 (personne ne calcule sa cloture)
   se referme par cette regle ; la maison partie emporte sa cloche
   (etalon n318) ; et la coherence avec 169 : avoir un compte se juge
   par gleicherName, insensible a la casse.
5. Les corbeilles disent le SENS : la corbeille d une carte de jour et
   sa cascade (fin ouverte l.227, question de sens metier a poser si
   le doute demeure), la mosaique et le geste comptent les MEMES jours
   (fin ouverte l.228).

PREREQUIS : une maison P-*, des occupations P-* (avec et sans compte),
un contrat P-* ; l argent des maisons reelles ne bouge jamais.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions logent dans le meme lit (UNE gagne avec
motif) ; un paiement pendant un deplacement de plan. Integrite : la
maison et toutes ses dependances a la suppression ; l occupation et le
plan d accord (TEST 68). Panne : le versement interrompu. Repetition :
le paiement double. Cles du territoire : state:verwaltung (unterkunft),
les contrats, les paiements, les occupations.

FRONTIERES NOMMEES : R8 (le plan qui deplace), R10 (la journee annulee),
R14 (le covoiturage impacte, 113), R17 (la cloche), R19 (les couts aux
statistiques), R22 (les comptes, gleicherName). Une frontiere se prouve
des deux cotes.

====================================================================
# DOSSIER R14 — FAHRGEMEINSCHAFT
(source : docs/AUTOPILOT/V10/DOSSIERS\R14.md)

## II. LE SCENARIO

Territoire jeune (peu de defauts payes : la campagne v6 s est arretee
avant de le fouiller a fond), donc la batterie y pese plus lourd que
l heritage : c est un terrain de DECOUVERTE pour la Campagne Zero.

1. TEST 75, la Fahrgemeinschaft entiere : l entree 113 VERBATIM (la
   version intelligente, et son impact Unterkunft : qui dort ensemble
   peut rouler ensemble, frontiere R13) ; la constitution d un
   equipage, conducteur et passagers.
2. LA LOI DU CONDUCTEUR : l entree 170 s applique ici comme au
   Fuhrpark (decision Q16 du 26.08) : personne ne conduit pour
   l entreprise sans permis au dossier, l absent refuse comme le
   perime, le refus nomme son manque et l endroit ou completer ; le
   passager sans permis reste LIBRE (un passager ne conduit pas).
   L heritage de la file : la ligne Q16 de la pre-phase corrections
   construit cet alignement AVANT que ce dossier se joue.
3. TEST 76, les Vorschlaege : propositions, JAMAIS decisions (le
   transversal TEST 95 s applique en plein : chiffrees, expliquees,
   refusables avec motif) ; nicht optimiert est un etat nomme, pas un
   silence.
4. TEST 77, les vehicules en trop : le compte des vehicules contre le
   besoin, la proposition de reduction, et personne n est laisse sans
   place.
5. TEST 78, le changement de vehicule et de conducteur : en cours de
   semaine, avec les cascades (le plan, le carburant du vehicule,
   frontiere R15) et les notifications aux concernes.

PREREQUIS : des Mitarbeiter P-* avec et sans permis P-* (frontiere
R12), une Baustelle P-* planifiee (R8), des adresses P-*.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux acceptations simultanees de la meme place ; un
changement de conducteur pendant une acceptation. Integrite : l
equipage et son vehicule retire ; l equipage et le plan d accord.
Panne : le changement interrompu. Repetition : l acceptation double.
Cles du territoire : les equipages et propositions du module
fahrgemeinschaft.

FRONTIERES NOMMEES : R12 (le permis et le vehicule), R8 (le plan qui
fait naitre), R10 (l annulation qui eteint), R13 (qui dort ou), R15
(le carburant du trajet), R19 (les couts). Une frontiere se prouve des
deux cotes.

====================================================================
# DOSSIER R15 — KRAFTSTOFF, LE FLUX
(source : docs/AUTOPILOT/V10/DOSSIERS\R15.md)

## II. LE SCENARIO

1. TEST 54, le cycle complet : la demande du Mitarbeiter (le Stepper,
   Schicht choisie), l acceptation de la Dispo, le versement, le
   justificatif, la cloture du cas ; le zeitraum pre-rempli commence
   le BON jour (etalon n251).
2. TEST 55, les justificatifs et l OCR : l incertitude de la lecture
   va a celui qui DECIDE, jamais a celui qui depose (etalon n242) ;
   plusieurs tickets pour une demande ; la difference qui nait part en
   R3 (frontiere : la dette et son solde).
3. TEST 56, la demande sans Schicht confirmee : elle se MONTRE et se
   refuse avec motif (etalon n243), la regle qui filtre vit au magasin
   et plus a l ecran (etalon n245).
4. TEST 57, adresses, kilometres, vehicule : les entrees 29 et 76
   VERBATIM (adresses PRECISES des Baustellen, Strasse et Ort
   obligatoires, depart ET arrivee) ; le vehicule du trajet (frontiere
   R12, R14).
5. TEST 59, l apercu temps reel : les deux panneaux du meme ecran
   suivent la MEME realite (etalon n246), aucune colonne videe sans
   remplisseur (etalon n247 : la garde a vide la colonne, personne
   n est venu la remplir), la semaine rouge DIT pourquoi (etalon
   n323 : la lecon de la casse, gleicherName, frontiere R22).

PREREQUIS : un Mitarbeiter P-* avec compte et Schicht confirmee
(frontieres R7, R8, R9), un vehicule P-* (R12).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions Dispo sur la meme demande (UNE decision) ;
le Mitarbeiter modifie pendant que la Dispo accepte. Integrite : la
demande et sa Schicht (confirmee, annulee) ; la demande et son
vehicule. Panne : le versement interrompu. Repetition : la soumission
double. Cles du territoire : state:fuelreq, state:fuelwk,
state:tankbelegzuordnung.

FRONTIERES NOMMEES : R3 (la dette qui nait du ticket), R9 (la Schicht
confirmee exigee), R12 (le vehicule), R14 (l equipage), R1 (la retenue
au Lohn), R22 (gleicherName, la lecon du n323). Une frontiere se
prouve des deux cotes.

====================================================================
# DOSSIER R16 — CHAT, BRETT ET MESSAGES
(source : docs/AUTOPILOT/V10/DOSSIERS\R16.md)

## II. LE SCENARIO

1. TEST 41, les Mitteilungen : les messages Dispo vers Mitarbeiter et
   retour, le non-lu qui compte juste, et la LOI D IDENTITE heritee
   du n302 (jouee en R6) : un fait sur quelqu un ne nait que de lui,
   AUCUNE navigation ne marque lu.
2. TEST 89, le chat, WhatsApp et la Tages-Nachricht : les fils par
   Schicht, le lien WhatsApp reparable (etalon n167), la
   Tages-Nachricht qui part au bon moment aux bonnes personnes.
3. TEST 90, le Schwarze Brett et le Showroom : gelesen und verstanden
   comme ACTE du lecteur (jamais d un visiteur, jamais d un automate),
   le verrou qui dit pourquoi et s ouvre QUAND ON LIT (etalon n209),
   le Showroom qui adresse par fonction.
4. LA GARDE DU LIEU, heritee du n307 : l annuaire Dispo ne se re-ecrit
   JAMAIS entre deux sessions du meme acces ; le fait de session reste
   un fait de session, la cle partagee ne porte que des faits
   partages ; les versions de state:dispoprofiles ne montent que d un
   geste humain.
5. Les messages d une Schicht annulee (frontiere R10), les messages de
   la vue empruntee (frontiere R6 : lecture seule, l inventaire du
   20.08 fait foi), et l anniversaire automatique (le message de
   l entreprise VERS l homme, id deterministe : la seule ecriture
   automatique admise, son motif est ecrit).

PREREQUIS : deux comptes P-* (l ecrivain et le lecteur : les quittances
exigent deux vrais acteurs), une Schicht P-* pour le fil.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : LE terrain du n307 : deux sessions du meme acces, ZERO
re-ecriture croisee, les versions immobiles au repos (la preuve
reseau : des GET et rien d autre) ; deux ecrivains dans le meme fil.
Integrite : le fil et sa Schicht ; la signature et son anschlag.
Panne : l envoi interrompu. Repetition : l envoi double. Cles du
territoire : state:msgs, state:dispomsgs, state:dispoprofiles,
state:brett, state:brettack.

FRONTIERES NOMMEES : R17 (la cloche qui annonce), R6 (la vue empruntee
en lecture), R10 (la Schicht annulee), R9 (le gelesen und verstanden
du Brett contre la Bestaetigung : deux actes distincts). Une frontiere
se prouve des deux cotes.

====================================================================
# DOSSIER R17 — NOTIFICATIONS ET CLOCHE
(source : docs/AUTOPILOT/V10/DOSSIERS\R17.md)

## II. LE SCENARIO

La loi souveraine du lieu est l entree l.22 du Wortlaut source : UNE
seule cloche pour tout, avec priorites et accuses de lecture ; et le
paragraphe 39 : bonnes personnes, bon moment, pas de doublons ni de
bruit, notifications actionnables.

1. TEST 91, le contenu dit le fait : chaque notification nomme ce qui
   s est passe, chez qui, et ce qu il faut faire ; la cloche parle la
   langue du LECTEUR, composee dans sa langue et jamais traduite apres
   coup (etalon n163).
2. TEST 92, le routage : la bonne personne, jamais le voisin ; les
   destinataires par role et par fait ; l etalon n266 (la troisieme
   cloche ferme sa ligne et en ouvre une autre : chaque canal a son
   contrat) et l entree 172 (la cloche de la Disposition suit l union
   et nomme son motif exact, chantier herite de la pre-phase).
3. TEST 93, les actions depuis la cloche : ce qui est ouvert DOIT
   s ouvrir (entree 130) ; le clic mene au fait, et il n ecrit RIEN
   d autre que sa navigation (la lecon du n302, frontiere R16).
4. TEST 94, le regroupement, les rappels, le nettoyage : on resume,
   on ne cache pas (paragraphe 11.1) ; l entree 167 (l en-tete replie
   herite du maximum declare, chantier de la pre-phase, la fin ouverte
   l.185 le mesure) ; le temoin garde ses avis (etalon n268) ; pas de
   rappel repete d une alerte deja donnee.
5. LES PRIORITES : l entree 173 VERBATIM (hoch porte le devoir d un
   wichtig chez les QUATRE consommateurs : istOffen, le classement,
   le push client ET serveur ; la fin ouverte l.189 mesure le trou),
   la feuille de style connait ses sept mots (etalon n313 : l ausweis
   expire porte son bord), et le worker 88, tue en plein chantier
   hoch, a laisse son travail dans l arbre : la pre-phase l ADOPTE
   avant que ce dossier se joue.
6. Le push et son miroir serveur (push-dispatch) : la meme urgence des
   deux cotes, la fonction Edge redeployee et sa version verifiee.

PREREQUIS : deux comptes P-* (producteur et lecteur) ; le chantier 173
de la pre-phase FINI (l adoption du worker 88).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux lecteurs du meme compte (une lecture, un badge
juste) ; le producteur ecrit pendant que le lecteur nettoie.
Integrite : le fait et sa notification (jamais l un sans l autre pour
les faits a devoir) ; le push et la cloche d accord. Panne : le push
echoue, la cloche tient. Repetition : le fait unique, la notification
unique. Cles du territoire : state:notifv, les producteurs recenses.

FRONTIERES NOMMEES : TOUS les Reviere producteurs (R7, R9, R10, R11,
R12, R13 : leurs faits sonnent ici), R16 (les messages, un autre
canal), R24 (le push et le Service Worker). Une frontiere se prouve
des deux cotes.

====================================================================
# DOSSIER R18 — ANTRÄGE ET ÉCHANGES
(source : docs/AUTOPILOT/V10/DOSSIERS\R18.md)

## II. LE SCENARIO

Territoire jeune et mince en heritage (un seul test du ledger, aucun
defaut paye) : terrain de DECOUVERTE pour la Campagne Zero, ou la
batterie pese plus lourd que l histoire.

1. TEST 40, les Antraege : chaque type de demande (Urlaub et Krank
   partent en R4 qui les possede ; ici vivent le Schichttausch, les
   sonstige, le Vorschuss cote naissance avant sa dette en R3) ; le
   cycle demande, examen, decision motivee, notification.
2. LA LOI DU REFUS, heritee de la doctrine du 09.08 : un refus exige
   son motif, PARTOUT ; l etalon n221 (le Vorschuss tombait sans un
   mot) vit en R3, sa lecon fait loi ici pour chaque type.
3. Le Schichttausch : deux hommes, deux Schichten, la porte du
   planning consultee pour LES DEUX (frontiere R8 : documents,
   absences, ArbZG), les deux notifies, le plan mis a jour d un seul
   geste coherent.
4. Les sonstige Antraege : le champ libre qui atteint la bonne
   personne, la decision qui revient au demandeur.

PREREQUIS : deux Mitarbeiter P-* jouables (le Tausch exige deux
personnes), des Schichten P-* posees.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux decideurs sur la meme demande (UNE decision) ; le
demandeur retire pendant l examen. Integrite : le Tausch atomique
(deux plans ou aucun). Panne : la decision interrompue. Repetition :
la soumission double. Cles du territoire : state:antraege (hors
absences), le plan pour le Tausch.

FRONTIERES NOMMEES : R4 (Urlaub et Krank, les Antraege qui vivent
la-bas), R3 (la dette du Vorschuss), R8 (la porte consultee pour le
Tausch), R17 (les notifications), R6 (jamais par la vue empruntee).
Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R19 — RECETTES ET STATISTIQUE
(source : docs/AUTOPILOT/V10/DOSSIERS\R19.md)

## II. LE SCENARIO

Le territoire de la verite economique : la ou l argent des chantiers
rencontre la direction. Sa loi souveraine est l entree 155 : UNE
facture, UN chantier, UNE seule autorite.

1. TEST 83, le Zahlen-Cockpit et les Berichte : chaque tuile dit un
   fait et son etat exact (les etalons n335 et n336 : le cockpit
   n adoucit pas un papier perime, et il parle la langue du lecteur,
   entierement) ; les trois surfaces disent le MEME nombre (etalon
   n286).
2. TEST 84, la rentabilite : Kosten-Zuordnung, Kostenmodell, Defizit ;
   le panneau qui regle la repartition (entree 26) ; la porte
   Statistik ne deplace JAMAIS l argent sans journal (etalon n273).
3. TEST 85, Kosten et Erloese : tous les Kosten remontent, le forfait
   joue (entree 97) ; les couts de personnel (frontiere R1 : la paie
   ecrit, la statistique lit).
4. TEST 86, Projekte et Nachtraege : le module et son profil (entree
   108) ; le projet propose ses Baustellen et accepte la main (entree
   112).
5. LES RECETTES : l entree 155 VERBATIM et ses etalons (n274 : une
   meme facture sur deux chantiers coupait l argent en silence ;
   n260 : le materiel d un jour sans personne partait en facture) ;
   l attribution par A-Nummer et son Einsatzzeitraum (entrees 18,
   19) ; aucune Zuordnung automatique definitive sans un homme
   (entree 34) ; l app est la source, l Excel n est plus la porte
   (entree 105) ; la saisie ne s efface jamais toute seule (entree
   106, le bug reel corrige a la racine : sa garde de regression vit
   ici) ; les numeros de facturation au Baustellenkasten (entree
   107) ; le registre fusionne et classe strict (entree 111).

PREREQUIS : une Baustelle P-*, des recettes P-*, des factures P-* ;
l argent reel des chantiers ne bouge JAMAIS (lecture seule sur le
vrai, differentiels sur le P-*).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions zuordnen la meme facture (155 tient sous
la course : UNE autorite) ; un import pendant une saisie. Integrite :
la facture, son chantier, la statistique et le Kasten d accord (la
propagation 17). Panne : l import interrompu, la saisie qui tient
(106). Repetition : l import double. Cles du territoire :
state:rechnreg, state:rechnungzuordnung, state:finanzen.

FRONTIERES NOMMEES : R1 (les couts de personnel), R2 (le LN zugeordnet
qui propage), R11 (le materiel facture, n260), R13 (les couts des
maisons), R12 (les KFZ-Kosten), R5 (les periodes closes), R8 (les
chantiers). Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R20 — COORDINATION ET OPTIMISATION
(source : docs/AUTOPILOT/V10/DOSSIERS\R20.md)

## II. LE SCENARIO

Le territoire du jugement et de la proposition : la ou la machine
suggere et ou l homme decide. Ses deux lois souveraines : la
Schuldfrage se tranche A LA MAIN, etre nomme n est pas etre condamne
(entree 117) ; et propositions, JAMAIS decisions (le transversal TEST
95, chez lui ici).

1. TEST 31, la notation et la Stellungnahme : l accusation n est
   JAMAIS la branche par defaut (etalon n165), on ne constate pas une
   faute sans dire pourquoi (etalon n203), deux reproches exigent deux
   donnees (etalon n194), l historique inscrit AUSSI ce qui decharge
   (etalon n157), la note reste INTERNE (entree 32 : le Mitarbeiter ne
   voit pas sa Leistungsnote), et la Stellungnahme est un droit.
2. TEST 32, le bareme reglable : l entree 119 VERBATIM (ce qu un
   manquement coute se regle dans l app), le bareme ne reecrit JAMAIS
   le passe (la doctrine de la memoire de campagne), la note dite
   objective se calcule sans bareme invente (etalon n201), la trace du
   bareme se lit a l ecran (etalon n206).
3. TEST 79, la coordination et la delegation : qui delegue quoi a qui,
   la delegation tracee, revocable.
4. TEST 80, les Aufgaben : creees, assignees, faites, verifiees ;
   aucune action sans suite (l entree 94 vit en R17, sa lecon vaut).
5. TEST 81, les Ziele et l Ueberwachung : les objectifs mesures, et la
   surveillance qui reste un tableau, jamais une condamnation
   automatique (117).
6. TEST 82, le Kalender : ce qu il montre est vrai, ce qu il cache
   existe encore.
7. Le concept d optimisation (entrees 121, 123, 125, 129) : les six
   points cables a des ecrans, les propositions chiffrees, expliquees,
   refusables avec motif, et REFUSEES elles restent refusees.

PREREQUIS : un Mitarbeiter P-* a noter (jamais un vrai homme pour les
differentiels de notation), un bareme P-* regle puis rendu.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux juges sur le meme constat (UN verdict) ; un bareme
change pendant un calcul. Integrite : la note et ses faits ; le bareme
et son historique (jamais reecrire le passe). Panne : le constat
interrompu. Repetition : le constat double. Cles du territoire :
state:qualis, les notes, les baremes, les Aufgaben.

FRONTIERES NOMMEES : R1 (ce que le bareme coute a la paie), R2 (les
faits venus des LN), R10 (les faits venus du terrain), R6 (qui voit
quoi), R17 (les relances d Aufgaben). Une frontiere se prouve des deux
cotes.

====================================================================
# DOSSIER R21 — DATEIEN ET POSTFACH
(source : docs/AUTOPILOT/V10/DOSSIERS\R21.md)

## II. LE SCENARIO

1. TEST 88, le Baustellen-Postfach : l entree 36 VERBATIM (restructure
   et en osmose : ce qui entre au Postfach rayonne vers les modules
   qui le lisent), les trois voies de la box sans LN (l entree 14 vit
   en R2 : la frontiere se prouve ici cote box), le dossier du
   chantier dit AUSSI l annulation du jour (etalon n259).
2. Le classement : un justificatif depose porte sa Baustelle et s y
   range TOUT SEUL (entree 31), on ne peut PAS classer un document
   dans un dossier que personne n ouvre (etalon n262 : le dossier
   mort est ferme ou visible, jamais un trou noir).
3. Les photos et l etat des pieces : la photo du mois garde CE QUE
   L HOMME TOUCHE, pas seulement le brut (etalon n240) ; l app ne
   reclame jamais une photo qu aucun ecran ne peut donner (etalon
   n250) ; l apercu ne nomme pas DEFEKT une piece saine et ne perd
   pas la cassee (etalon n263).
4. Le fileindex : chaque fichier a son proprietaire, son chantier, sa
   date ; l apercu se visionne (l entree 22 vit en R22 pour le
   Datencenter, la mecanique est la meme ici).

PREREQUIS : une Baustelle P-*, des fichiers P-* deposes ; les
documents reels des chantiers ne bougent jamais.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux depots simultanes dans le meme dossier ; un
classement pendant une suppression. Integrite : le fileindex et les
fichiers reels d accord (aucune ligne sans fichier, aucun fichier sans
ligne). Panne : le depot interrompu. Repetition : le depot double.
Cles du territoire : state:fileindex, le stockage des fichiers.

FRONTIERES NOMMEES : R2 (les LN de la box), R3 et R19 (les
justificatifs d argent), R11 (les photos de materiel), R12 (les
protocoles), R5 (le mois clos), R24 (la camera). Une frontiere se
prouve des deux cotes.

====================================================================
# DOSSIER R22 — DATENCENTER ET STAMMDATEN
(source : docs/AUTOPILOT/V10/DOSSIERS\R22.md)

## II. LE SCENARIO

Le territoire de l identite : QUI existe, et QUI A FAIT QUOI. Ses deux
lois souveraines : la l.12 du Wortlaut source (un Verlauf pour savoir
qui a fait quoi) et l entree 169 (Hans Mueller et hans mueller sont le
MEME homme).

1. TEST 5, le Verlauf global : dix actes joues font DIX entrees au
   journal (etalon n158 : cinq manquaient), le Verlauf a son ecran
   (entree 99) et dit les CONSEQUENCES (entree 126) ; la fiche de paie
   et le Verlauf disent la MEME chose (etalon n322 : 88 EUR d un cote,
   rien de l autre, plus jamais).
   LA GARDE n158 A GRANDI (03.09.2026) : le banc
   src/__tests__/n158-kein-akt-ohne-spur.test.js ne surveille plus les
   seuls Material et Verwaltung — il couvre TOUS les repositories, avec
   une liste BEKANNT par domaine. Une methode d ecriture neuve doit
   entrer dans BEKANNT ou elle rend le banc rouge : c est voulu, et
   c est la reponse mecanique au « vingt Verlauf ecrits a la main,
   c est vingt occasions d en oublier un ». La preuve d ECRAN reste
   due : le banc garde le declencheur, le Verlauf de production garde
   le fait.
2. TEST 6, la rectification : elle atteint l ecran qui portait la
   valeur dementie (etalon n160), l original reste lisible, la
   rectification porte son auteur.
3. TEST 9, les Stammdaten : la fiche complete, le retrait d un homme
   n emporte pas son salaire (etalon n168 : la fiche partait, le
   salaire restait : les DEUX se traitent, nommement), le trio des
   surfaces se recoupe (etalon n195).
4. TEST 42, la recherche et la fiche : chercher par nom, par numero,
   par chantier ; la fiche dit tout et sa source.
5. TEST 87, le Datencenter : dynamique et synchrone (entree 20),
   l import vers une Baustellen-Box (entree 21), chaque document
   visionnable (entree 22).
6. L IDENTITE, la loi 169 et ses etalons : un espace en trop
   n efface pas un homme (etalon n319), le nom sert de cle la ou il ne
   devrait pas et gleicherName est l autorite UNIQUE (etalon n321,
   chantier de la pre-phase Q15), insensible a la casse PARTOUT ; une
   classe inventee ne casse rien, elle ne fait rien (entree 131).
7. Les PDF du Verlauf : le template (entrees 50, 69, la retractation
   documentee).

PREREQUIS : un Mitarbeiter P-* pour les differentiels d identite (les
casses, les espaces), jamais un vrai homme.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux rectifications de la meme entree ; deux creations
du meme nom (l identite 169 sous la course). Integrite : la cascade du
retrait comptee a toutes les frontieres ; le Verlauf et les faits
d accord. Panne : la creation interrompue. Repetition : la creation
double. Cles du territoire : app:stammdaten, le Verlauf, le fileindex
du Datencenter.

FRONTIERES NOMMEES : TOUS les Reviere (chacun ecrit sa trace ici et
subit la cascade du retrait) ; nommement R1 (le salaire de la fiche),
R6 (les comptes), R8 (le plan du retire). Une frontiere se prouve des
deux cotes.

====================================================================
# DOSSIER R23 — ANMELDUNG ET SESSIONS
(source : docs/AUTOPILOT/V10/DOSSIERS\R23.md)

## II. LE SCENARIO

La porte de la maison. Sa premiere sonde SCHIRM existe deja
(anmeldung-sprachen, verte en production le 27.08) : ce dossier
l herite et l etend.

1. TEST 2, l authentification et la session : l entree, la sortie, le
   mauvais mot de passe (motif, jamais d indice sur ce qui existe), la
   reinitialisation ; et les DEUX etalons de la session morte : n338
   (elle tombait toute seule et l ecran ne disait rien) et n339 (elle
   mourait, l ecran promettait le contraire) : l ecran dit TOUJOURS la
   verite de la session, et la bibliotheque retire elle-meme le jeton
   mort (le retest P2 du 26.08 fait etalon).
2. TEST 7, les six langues : la sonde anmeldung-sprachen comme socle
   (les six offertes avec leurs signes, aucune cle brute, le retour
   identique), puis l interieur : le menu ne parle plus allemand a
   quatre langues sur cinq (etalon n162), chaque profil garde SA
   langue, le changement est immediat et complet.
   ETAT AU 03.09.2026 : l ecran de connexion (src/AuthGate.jsx) passe
   ses chaines par tt() — messages d erreur, session expiree, invites
   compris — donc les six langues s y verifient sur du TEXTE TRADUIT,
   et une chaine allemande en dur y est un defaut, plus une fatalite.
   Le commentaire l.252 nomme encore les deux phrases restees sans
   clef : elles se relevent, elles ne se supposent pas.
   Q28, tranchee le 02.09.2026 : l Anmeldung publique reste un ECRAN D
   IMAGE UNIQUE. Elle ne suit AUCUN theme ; les vues anmeldung.*.dunkel
   sont sorties du referentiel OEIL-MANIFEST.json et n424 se clot
   dessus. Une sonde qui reclame ici un theme sombre reclame un ecran
   que Wilfrid a decide de ne pas avoir.
3. TEST 10, les Zugaenge : les comptes de connexion, leur creation
   (frontiere R6 pour les droits qu ils portent), le compte desactive
   qui n entre plus (motif), le mot de passe change qui invalide ou
   non les sessions vivantes (la regle dite).
4. La session sur la duree : le rafraichissement silencieux, la
   session de la vue empruntee qui reste CELLE du visiteur (l etalon
   du recensement : le jeton identique avant et apres), la
   deconnexion propre.

PREREQUIS : des comptes P-* jetables (jamais les comptes reels pour
les differentiels de desactivation).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux sessions du meme compte (chacune sa vie, aucune
re-ecriture croisee : la lecon du n307 s applique au profil de
session) ; la desactivation pendant une session vivante. Integrite :
le compte et son Mitarbeiter ; le jeton mort retire. Panne : la
connexion interrompue. Repetition : la connexion double. Cles du
territoire : la session supabase, sitzung-tot, les comptes.

FRONTIERES NOMMEES : R6 (les droits du compte), R22 (la fiche de
l homme), R24 (le demarrage a froid), TOUS (la porte protege tout).
Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R24 — LA COQUILLE MOBILE
(source : docs/AUTOPILOT/V10/DOSSIERS\R24.md)

## II. LE SCENARIO

La chair de l app sur le telephone de chantier : le Service Worker, le
hors ligne, le paquet Android. L Oeil est ne pour ce territoire ; sa
matrice et ses lois L1 a L4 sont le socle de chaque preuve.

1. TEST 1, le demarrage, le build et la mise a jour : l app s ouvre a
   froid, la mise a jour arrive SANS casser une saisie en cours, la
   version se lit (le Service Worker etampe, la discipline du
   deploiement de la campagne fait loi) ; au demarrage, la file
   d attente se rouvre (etalon n166 : personne ne la rouvrait).
2. TEST 8, le hors ligne et le retour : ce qui marche sans reseau (la
   lecture du deja-charge), ce qui se met en attente (la saisie), ce
   qui se dit (jamais un echec muet), et le retour SANS doublon ni
   perte ; le canal refuse ne ressemble plus au canal vivant (etalon
   n342 : la frontiere R26 pour le realtime).
3. Le paquet Android (TWA, valide sur telephone) : le demarrage hors
   ligne, le clavier virtuel qui ne couvre pas le champ actif, la
   camera du scan QR (frontieres R11 et R12 : leurs scans vivent
   ici cote capteur), le partage et les fichiers.
4. Le tiroir mobile : le pied alleie (entree 12), les menus au pouce
   (l entree 93 vit chez l OEIL : la beaute se mesure la-bas, la
   mecanique ici).

PREREQUIS : le profil mobile emule de l Oeil pour chaque build ;
l appareil reel aux jalons (le geste de Wilfrid, dit au concept).

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux onglets du meme telephone ; la mise a jour pendant
une saisie. Integrite : le cache et la version d accord (le hash du
chunk, la discipline de la campagne). Panne : LE terrain entier.
Repetition : l envoi differe unique. Cles du territoire : le Service
Worker, le cache, la file d attente hors ligne.

FRONTIERES NOMMEES : R23 (la session a froid), R11 et R12 (les
cameras), R26 (le realtime et les canaux), l OEIL (la beaute et la
lisibilite, 93). Une frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R25 — DEMO-MODUS
(source : docs/AUTOPILOT/V10/DOSSIERS\R25.md)

## II. LE SCENARIO

Le monde parallele. Sa loi entiere tient dans l entree 42 : la demo
partagee, en ligne, branchee par le SEUL Master ; et dans l entree 68 :
le site entier, SANS TRACE.

1. TEST 96, le Demo-Modus entier : l entree (le drapeau global lu
   AVANT tout, la discipline du boot), le monde servi (l entree 92 :
   la demo respecte TOUTES les fonctionnalites), la sortie (le monde
   reel intact, au caractere pres).
2. L ETANCHEITE, la preuve reine : pendant toute une visite demo,
   ZERO ecriture dans le monde reel (le compteur reseau fait foi :
   la discipline du n302 appliquee au monde entier) ; et dans l autre
   sens, RIEN du reel ne fuit dans la demo (les noms, les paies, les
   documents des 69 invisibles).
3. Le multi-utilisateurs temps reel (entree 101) : deux visiteurs du
   monde demo se voient, et le reel ne voit rien.
4. Le branchement : le SEUL Master allume et eteint (42) ; l allumage
   pendant des sessions vivantes ; l extinction qui rend tout.

PREREQUIS : aucun objet P-* (la demo EST le bac a sable) ; la preuve
d etancheite exige le compteur reseau arme des l entree.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : un visiteur demo et un travailleur reel au meme moment
(zero interference, mesuree) ; deux visiteurs demo (101). Integrite :
les deux mondes disjoints au caractere pres. Panne : la coupure en
demo. Repetition : l allumage double. Cles du territoire : le drapeau
global, les cles demo.

FRONTIERES NOMMEES : TOUS les Reviere (la demo les traverse tous en
monde parallele) ; nommement R26 (le drapeau au boot, la survie). Une
frontiere se prouve des deux cotes.

====================================================================
# DOSSIER R26 — WERKSRESET ET SURVIE
(source : docs/AUTOPILOT/V10/DOSSIERS\R26.md)

## II. LE SCENARIO

Le territoire de la survie : ce qui reste quand tout le reste casse,
et ce qui part quand on le decide. Ses lois : ce qui se parametre
RESTE, ce qui se saisit PART ; les blobs avant les index ; jamais un
vide par defaut.

1. TEST 11, le Speicher : les cles, leurs tailles, leurs versions ;
   le conflit de version se dit EN CLAIR et ne se perd pas (entree
   127) ; la reponse tardive ne remet jamais l etat d avant (etalon
   n283 : la contre-mesure du serveur tranchee) ; le pool borne
   (etalon n285).
2. TEST 12, System-Health, backup et restauration : la sante se lit ;
   le backup se prend, se date, se RESTAURE (la restauration jouee
   sur du P-*, jamais sur le reel sans decision) ; la restauration
   partielle dit ce qu elle rend et ce qu elle laisse.
3. Le realtime et les canaux : le canal refuse ne ressemble JAMAIS au
   canal vivant (etalon n342), l abonnement a un lecteur d etat (la
   fin ouverte de la pre-phase : le .subscribe() sans rappel), la
   reconnexion propre.
4. TEST 100, le Werksreset : la sortie d usine a la FIN du chantier
   (entree 41), la portee VERBATIM de la memoire de campagne : les
   reglages restent (Konditionen, types, baremes), les saisies
   partent (plans, paies, messages), les blobs avant les index,
   jamais un objet vide par defaut ; la validation finale du corpus
   (le TEST 100 est le plus long du ledger : ses clauses se lisent
   toutes).
5. Les menus d avant restaures (entree 60 : la consolidation
   annulee) : la garde de regression sur la structure des menus.

PREREQUIS : un environnement de restauration P-* (le backup se
restaure a cote, jamais par-dessus le reel) ; le Werksreset ne se joue
EN VRAI qu a la fin du chantier (41) et sur decision de Wilfrid.

## IV. LE TRANSVERSAL DU LIEU

Concurrence : deux ecrivains sur la meme cle (le conflit DIT, 127,
n283) ; un backup pendant des ecritures. Integrite : le backup
complet ou dit incomplet ; la restauration atomique par cle. Panne :
la restauration interrompue. Repetition : le backup double. Cles du
territoire : TOUTES (c est le territoire des cles), le canal
realtime, la sante.

FRONTIERES NOMMEES : TOUS les Reviere (leurs cles vivent sous sa
garde) ; nommement R5 (les verrous survivent), R25 (le drapeau demo
au boot), R24 (les canaux du telephone). Une frontiere se prouve des
deux cotes.
