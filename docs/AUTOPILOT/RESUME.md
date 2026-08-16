# CAPSULE — reprise immediate

phase : P1 (TESTS 1..100)
cursor : **TEST 30 — SAKRA : OUVERT. Defaut n196 corrige + deploye ; sa
         RE-MESURE A L ECRAN est DUE.** Puis clauses reception/delai/trace.
nextN : n197
chunk en prod : `index-B3xXJpNf.js` · suite 457 fichiers / 7269 tests verts.

## A FAIRE EN PREMIER — re-mesurer le n196 (instrument, pas logique)

Leistungsnachweise > **KW 34** > onglet « Ohne LN (Zeitraum) ». Attendu sur les
QUATRE boxes : `Kein Sakra — ganzes Team: <les noms>` et un bouton
**`📨 Team anschreiben`** (et non plus `⭐ Sakra anschreiben`). Sur
`P-TEST17-STORNO` (jeudi 20.08) les noms attendus sont
**`T4-MA-STORNO, T14-MA-B`**. **Ne pas cliquer l envoi** : le libelle nomme et
le `title` suffisent a prouver, et n ecrivent a personne (I2).

## ✅ n196 — RE-MESURE FAITE, PASS-JOUE (16.08 ~20h50). RESERVE LEVEE.

Session revenue, instrument sain (frame 712x413). Leistungsnachweise > KW 34 >
« Ohne LN (Zeitraum) », les QUATRE boxes lues a l ecran :

    T18-BAU-KRANK        Kein Sakra — ganzes Team: —                     [📨 Team anschreiben]
    Baustelle 4          Kein Sakra — ganzes Team: —                     [📨 Team anschreiben]
    P-TEST17-STORNO      Kein Sakra — ganzes Team: T4-MA-STORNO, T14-MA-B [📨 Team anschreiben]
    T18-BAU-NACH-KRANK   Kein Sakra — ganzes Team: T14-MA-C              [📨 Team anschreiben]

Exactement l attendu, et **prouve sans envoyer un seul message** (I2).
Le bouton ne dit plus « ⭐ Sakra anschreiben » la ou il n y a pas de Sakra.

## ✅ n197 — CORRIGE, DEPLOYE, RE-MESURE (16.08 ~21h00)

Le bouton `📨 Team anschreiben` d une box sans personne ecrivait a zero
destinataire et ne rendait « Kein Mitarbeiter gefunden » qu APRES le clic.
Famille du **n191** (« ein toter Knopf sagt nichts »).
**Corrige aux DEUX surfaces** (carte de box + carte par jour) : le fait est
ecrit AVANT le clic, en rouge, et l acte impossible n est plus offert.
`🗂 LN selbst hochladen` reste ACTIF — voie (c) du Wortlaut §14.

Re-mesure a l ecran, chunk `index-lcdz4pfW.js` :

    T18-BAU-KRANK      ganzes Team: —          ⚠ « Niemand ist für diese
                                                 Baustelle eingeplant … »
                                               [Team anschreiben] GRISE
                                               [LN selbst hochladen] ACTIF
    T18-BAU-NACH-KRANK ganzes Team: T14-MA-C   aucun avertissement
                                               [Team anschreiben] ACTIF

Differentiel dans la MEME semaine : la correction distingue au lieu de
desactiver partout. Lint 0, suite **458 fichiers / 7279 tests** verts.
**I6** : 1 chaine allemande nouvelle + ses 5 traductions ; le banc (⑨) refuse
desormais une chaine sans ses langues ou restee en allemand.

## ✅ n198 — CORRIGE, DEPLOYE, RE-MESURE (16.08 ~21h13)

La relance GROUPEE ne laissait qu une ligne muette au Verlauf ; l unitaire
nommait son chantier. Mesure differentielle dans le MEME journal, a deux
minutes d ecart. Cause famille (ii), cas d ecole : `anmahnen` ecrivait bien
`{anzahl}`, mais la vue ne rend `anzahl` que si `aktion === "ln_abgelehnt"` —
donnee ecrite, porte d affichage fermee. Et le compte seul n aurait pas suffi.

Corrige aux deux bouts : `anmahnen` retient `{anzahl, sammel, baustellen,
empfaenger}` ; la vue ouvre la porte. **Garde-fou du n197** : une box sans
destinataire n entre pas dans la trace.

Re-mesure, chunk `index-C8yCsupq.js`, trois lignes consecutives :

    Sakra angeschrieben  3× · P-TEST17-STORNO, T18-BAU-NACH-KRANK
                            → T4-MA-STORNO, T14-MA-B, T14-MA-C     21:12:54
    Sakra angeschrieben                                            21:05:11
    Sakra angeschrieben · P-TEST17-STORNO                          21:03:32

Zero chaine d UI nouvelle. Lint 0, suite **459 fichiers / 7290 tests** verts.

## ✅ I3 — TERRAIN RENDU (16.08 ~21h25). Profil de travail = **Administrator**.

Correction utile pour la suite : la vue salarie ne passe **PAS** par « Profil
wechseln » (qui ne liste que les 14 profils Disposition) mais par
**Menu > MITARBEITER-ANSICHT**, un groupe **replie** a deplier (piege APP_TRAPS
des sections de tiroir). C est une **VUE**, pas un changement de profil — le
profil Administrator n a jamais bouge. Retour par `navigate` sur la cible.

## ✅ TEST 30 — clauses « reception » et « reponse » : PASS-JOUE

Vue `T4-MA-STORNO` > `Chat` > `Disposition` :

    📄 LN fehlt: P-TEST17-STORNO · 20.08.26 — bitte den Leistungsnachweis
       in der App hochladen. Danke!     Disposition · LN · 16.08., 21:03

Chantier, date, expediteur, theme `LN`, horodatage. Et sur la carte de la
Schicht du 20.08 (onglet `Plan`) : `📄 LN: fehlt | hochladen | digital erfasst ✓`
— la voie de reponse existe depuis le profil du salarie. **Wortlaut §16 servi
des deux cotes.**

## ✅ n199 — ETABLI, CORRIGE, DEPLOYE, RE-MESURE (16.08 ~21h50)

**La relance groupee ne delivrait qu UN chantier sur deux**, celui traite en
DERNIER, pendant que sa trace annoncait les trois destinataires.

|                | 21:05 | 21:12 | **21:46 (apres correctif)** |
|----------------|:-----:|:-----:|:---------------------------:|
| `T4-MA-STORNO` |  ✅   |  ❌   |          **✅**             |
| `T14-MA-C`     |  ❌   |  ✅   |          **✅**             |

Le miroir exact — chacun a ce que l autre n a pas — est ce qui a rendu la cause
certaine ; une seule boite n aurait rien prouve.

**CAUSE** : ecrasement d ecriture d etat. `sendMitteilung` relisait `msgs`
depuis `ref.current` et faisait `setMsgs([...M, ...add])` A CHAQUE TOUR de la
boucle ; le dernier ecrasait les precedents. Piege APP_TRAPS « react writes:
two synchronous writes collapse » — ecrit dans le contrat, et paye quand meme.

**CORRECTIF** : separer CONSTRUIRE (`baueMitteilungen`, pur) et ECRIRE.
L unitaire construit puis ecrit une fois ; `anmahnen` accumule et ecrit UNE
fois a la fin. En prime `empfaenger` vient des messages reellement construits,
plus de `ziele` — la trace du n198 etait bavarde, elle est maintenant exacte.

**LECON DE BANC** : mon banc n198 a casse parce qu il assertait le garde-fou au
CARACTERE pres. Corrige en motif. « measure by STRUCTURE, never by character
distance » — le contrat le dit, et je l ai enfreint moi-meme.

## ARCHIVE — le cas qui separait (joue, garde pour memoire)

**Anomalie mesuree** : trois envois ont vise `T4-MA-STORNO` (unitaire 21:03,
groupees 21:05 et 21:12). Sa boite n en contient que **DEUX** — 21:03 et 21:05.
**Le 21:12 n est pas arrive**, alors que sa trace affirme
`3× · P-TEST17-STORNO, T18-BAU-NACH-KRANK · → T4-MA-STORNO, T14-MA-B, T14-MA-C`.
Un journal qui declare un envoi non delivre est PIRE qu un journal muet.

**HYPOTHESE NON ETABLIE (P4)** : `sendMitteilung` lit `msgs` depuis
`ref.current` puis fait `setMsgs([...M, ...add])`. Dans la boucle de `anmahnen`,
chaque tour relit le MEME tableau perime — le dernier `setMsgs` ecraserait les
precedents. Piege APP_TRAPS « react writes: two synchronous writes collapse ».

**LE CAS QUI SEPARE — a jouer AVANT toute correction** : Menu >
Mitarbeiter-Ansicht (deplier) > **`T14-MA-C`** > `Chat` > `Disposition`.
· UN seul message, horodate **21:12** -> l hypothese tient ; `anzahl` compte des
  envois qui n existent pas.
· DEUX messages (21:05 ET 21:12) -> l hypothese tombe, chercher ailleurs.
Tant que ce cas n est pas joue : **rien n est corrige, rien n est affirme.**

## ✅ TEST 30 — CLOS : 6 clauses sur 6, quatre defauts (n196–n199)

qui est Sakra · annonce · reception · reponse · delai · trace — toutes
PASS-JOUE. LECON : **une correction en revele une autre** — faire nommer
l equipe (196) a montre qu il n y en avait pas (197) ; rendre la trace bavarde
(198) a montre qu elle etait fausse (199). Un ecran qui ment cache ce qu il y a
derriere. Et aucun instrument ne suffit seul : au n196 le banc a trouve pire que
l ecran, au n199 seule la BOITE du destinataire a montre le defaut alors que la
suite etait verte.

## ▶ TEST 31 — NOTATION ET STELLUNGNAHME : **OUVERT, rien de joue**

Spec verbatim : « Note un Mitarbeiter. Teste : ce que coute chaque manquement —
ponctualite, absence, qualite ; la Stellungnahme demandee a l interesse, sa
reponse, son delai ; la question de la responsabilite — **nommer n est pas
condamner** ; la decision manuelle et sa reversibilite ; l effet de la note sur
l assistant de planification. »

**Ou** : Menu > PLANUNG > **Notation & Stellungnahme**.
**Sur qui** : `T4-MA-STORNO` (compte de test) — JAMAIS un vrai salarie (I2).
**A relire avant de juger** (memoire `notation-schuldfrage`) : nommer ≠
condamner ; la decision manuelle reste REVERSIBLE ; le bareme est reglable
**sans reecrire le passe** — une note deja posee ne change pas parce qu on a
change le tarif apres coup.

## ❌ RETRACTATION — « le total ne se refait pas » ETAIT FAUX. Erreur de lecture.

**Je retire l anomalie arithmetique du n200.** Elle n a jamais existe.

Ce que j ai pris pour des puces de detail :

    MANUELL: -5
    📄 LN verspätet -3   ⛽ Tankbeleg fehlt -2   🗂 Dokument spät -2

Les TROIS dernieres ne sont **pas** des puces : ce sont les **BOUTONS D ACTION**
en bas de carte (`aktionen.map`), qui affichent `{ic} {label} {delta}` — le delta
qu ils APPLIQUERAIENT si on cliquait. `get_page_text` aplatit tout en texte et je
les ai attribues au mauvais element. **Piege APP_TRAPS, dans sa forme la plus
banale : du texte plat ne dit pas a quel element il appartient.**

Tout se reconcilie alors, et sans rien corriger :
· seul poste reel = `manuell: -5` -> **100 − 5 = 95** = GESAMT ✓
· `OBJEKTIV: —` est JUSTE : aucun evenement de source AUTO n existe, donc
  `hatObjektiv === false` ✓
· avant mon correctif, `abzuege` (negatifs AUTO seulement) etait VIDE -> aucune
  puce affichee ; les trois lignes a icones etaient deja les boutons ✓
Les deux « lectures inconciliables » du tick precedent s expliquent d un coup.

**CE QUI RESTE VRAI, et c est un gain reel** : le correctif deploye fait
apparaitre `MANUELL: -5`. **Avant, un malus MANUEL saisi par une main humaine
n apparaissait NULLE PART** — `abzuege` ne regardait que les sources AUTO. Un
reproche invisible porte a une personne, sur l ecran meme ou le Wortlaut exige
qu on puisse discuter la responsabilite. Ce point-la tient.

**A CONFIRMER A L ECRAN (le tick n a pas pu le faire — voir reserve)** :
distinguer puces et boutons par `read_page` (les boutons portent le role
`button`), et verifier que la seule puce est bien `MANUELL: -5`.
**NE PAS refaire** le clic d action « differentiel » : il n a plus d objet.

**LECON, a garder** : quand deux lectures d ecran sont inconciliables, la
premiere hypothese a tester n est pas « l app se trompe » mais **« j ai attribue
un texte au mauvais element »**. Trois ticks perdus a chercher une faute
arithmetique qui n existait pas.

## 🛑 ETAT INSTRUMENT (17.08, 00h40) — surface REVENUE, panneau MASQUE

La panne 5 (« Policy check ») est **finie** : `read_page` repond de nouveau.
Mais le panneau est **masque** (panne 2) et cette fois **le tiroir de menu ne
s ouvre pas** : il reste a `x = -198` et TOUTE entree de menu est refusee.
Deux tentatives, apres deux clics sur ☰. Header OK, tiroir non.

**CORRECTION D UNE NOTE TROP FORTE (la mienne)** : j avais ecrit que sans
compositing « les clics par ref passent quand meme ». C est un COUP DE DES —
le tiroir s est ouvert a 00h05, pas a 00h40. Ne jamais PLANIFIER une navigation
par menu quand le panneau est masque : essayer une fois, et si le tiroir est
hors cadre, considerer l ecran comme inatteignable et attendre.

**CE QUI RESTE DU AU n200** : confirmer par `read_page` (roles) que les trois
lignes `📄 LN verspätet -3`, `⛽ Tankbeleg fehlt -2`, `🗂 Dokument spät -2` sont
bien des **boutons** et que la seule puce est `MANUELL: -5`. Geste : Menu >
PLANUNG > Notation & Stellungnahme, puis `read_page{filter:"all"}` sur la carte.

## 🛑 ARCHIVE — 5e panne (resolue)

`get_page_text` et `read_page` rendent **« Policy check temporarily unavailable;
retry »**, de facon repetee. Ce n est aucune des quatre pannes cataloguees
(panneau affiche/masque/ferme, session perdue) : c est la **surface d outil
elle-meme** qui est indisponible. Rien a faire cote app. Re-sonder au reveil.

## ⚠⚠ ARCHIVE — les « deux lectures inconciliables » (expliquees ci-dessus)

Etat re-lu (chunk `index-DqUFD3Ka.js`, profil Administrator) :

    T4-MA-STORNO   OBJEKTIV: —   GESAMT: 95
      MANUELL: -5   📄 LN verspätet -3   ⛽ Tankbeleg fehlt -2   🗂 Dokument spät -2

**Deux choses ne peuvent pas etre vraies en meme temps, et mon modele du code
n explique NI l une NI l autre** :
1. `gesamt = clamp(startwert + Σ deltas)` et `posten` somme LES MEMES deltas.
   Σ = −12, startwert = 100 -> 88. **L ecran dit 95.** Or `100 − 5 = 95` :
   le total ressemble au SEUL malus manuel, comme si les trois postes AUTO n y
   entraient pas.
2. `OBJEKTIV: —` signifie `hatObjektiv === false`, donc AUCUN evenement n a une
   `quelle` dans `AUTO_QUELLEN`. Mais les trois puces AUTO s affichaient DEJA
   avant le correctif, quand `abzuege` ne gardait QUE `AUTO_QUELLEN`.
   **Les deux ne peuvent pas etre vraies ensemble.**

-> Ne plus theoriser (P4). **La prochaine mesure decide** :
**GESTE** : sur la carte `T4-MA-STORNO`, cliquer UN bouton d action (les
`aktionen` en bas de carte, chacun avec son delta ecrit dessus), puis relire
GESAMT et la puce correspondante.
· les DEUX bougent du meme delta -> les deux lisent la meme liste ; l ecart
  constant vient d ailleurs (startwert stocke) ;
· seule la PUCE bouge -> `gesamt` et `posten` ne recoivent pas la meme liste ;
· seul GESAMT bouge -> c est l affichage des puces qui ment.
⚠ Ce clic ECRIT un evenement de notation sur un compte de test : le lister en
P-* (I4). Il faut un panneau QUI COMPOSITE (les boutons sont en bas de carte).

**RESERVE ECRITE** : lire l etat par le pont `window.storage.get(...)` (P3)
exigerait `javascript_tool`, **refuse par le classificateur**. Et
`VERWALTUNG > Speicher` ne montre que les FICHIERS, pas le KV — verifie ce
tick, impasse, ne pas y revenir.

**CORRECTION D UNE NOTE D INSTRUMENT** : j avais ecrit que sans compositing
TOUT clic de menu est refuse. **Faux** — ce tick, panneau non affiche, les clics
de menu par `scroll_to{ref}` + `left_click{ref}` sont PASSES (Speicher, puis
Notation). Ce qui manque sans compositing, c est la CAPTURE — donc les gestes
qui exigent de viser des coordonnees.

## ⚠ n200 — premiere re-mesure : **HYPOTHESE DEMENTIE, DEFAUT PIRE**

Chunk `index-DqUFD3Ka.js`. Le detail montre desormais TOUS les postes, et il
revele une puce que personne ne voyait :

    T4-MA-STORNO   GESAMT: 95   **MANUELL: -5**
      📄 LN verspätet -3   ⛽ Tankbeleg fehlt -2   🗂 Dokument spät -2

**Ce n etait PAS un bonus de ponctualite.** C etait un **malus MANUEL de −5**,
saisi par une main humaine et **totalement invisible** a l ecran : `abzuege` ne
regardait que les sources AUTO, et `manuell` n en est pas. Un reproche porte a
une personne, qui comptait dans sa note et que personne ne pouvait lire.
**Gain reel du correctif** — mais l hypothese du bonus etait FAUSSE.

**ET LE TOTAL NE SE REFAIT TOUJOURS PAS** : 100 − 5 − 3 − 2 − 2 = **88**, l ecran
affiche **95**. L ecart s est meme creuse (+7 au lieu de +2). Le n200 reste
**OUVERT** : le correctif a rendu le detail honnete, il n a pas rendu le total
explicable.

**LA QUESTION EST MAINTENANT PLUS NETTE** : `gesamt = clamp(startwert + Σ deltas)`
et `posten` somme LES MEMES deltas — l egalite devrait etre arithmetique. Elle ne
l est pas. Donc l une de ces trois choses est fausse, et il faut la nommer :
(a) `regeln.startwert` reellement utilise n est pas 100 (le champ en montre 100 —
    verifier la valeur STOCKEE, pas celle du formulaire) ;
(b) `gesamt` et `posten` ne recoivent pas la meme liste d evenements ;
(c) des evenements portent un `delta` non numerique que `+e.delta || 0` avale
    d un cote et pas de l autre.
**GESTE** : lire `state:notation` par le pont de l app
(`window.storage.get("state:<clef>", true)`) — **JAMAIS** un import direct (P3) —
et comparer evenement par evenement. Puis un cas separateur qui tranche entre
(a), (b) et (c) AVANT toute nouvelle correction.

## ARCHIVE — l hypothese initiale du n200 (dementie, gardee pour memoire)

**MESURE D ECRAN (verdict)** : la carte d un salarie **ne se deplie pas** — il
n existe aucun detail par personne. La table affiche `GESAMT: 95` avec des puces
qui totalisent −7 sur un `STARTWERT 100`. **La table ne peut pas expliquer son
propre total.**

**CAUSE (indice de code, a confirmer par la re-mesure)** — famille (ii) :
`zuverlaessigkeitWert` = `start + Σ de TOUS les deltas` (bonus compris), alors
que `abzuege` ne collecte que les negatifs (`if (d < 0)`, `logic.js:359`). Le
bonus `puenktlichkeit` (+1, actif au bareme) entre dans le total et ne peut
JAMAIS apparaitre dans les puces. `100 − 3 − 2 − 2 + 2 = 95`.

**CORRECTIF** : retirer le filtre `d < 0` et laisser le detail nommer les bonus
comme les malus ; balayer tous les lecteurs de `abzuege`. Bench 2 etages, lint,
suite, deploy, re-mesure a l ecran (la puce du bonus doit apparaitre et le total
doit se refaire a la main).

**MON ERREUR, corrigee avant d agir** : le cas separateur que j avais ecrit
(passer le bonus de 1 a 0) etait **confondu** — l app promet que le bareme ne
vaut que pour les evenements NOUVEAUX, donc un total inchange n aurait rien
prouve, et j aurais mute un reglage de production pour rien. Toujours verifier
qu un cas separateur separe VRAIMENT.

**SECOND FIL, non etabli** : `OBJEKTIV: —` alors que `hatObjektiv` devrait etre
vrai des qu un evenement AUTO_QUELLEN existe — et les trois puces en sont.
A instruire separement.

## ARCHIVE — premier releve du TEST 31

**Anomalie mesuree** : NOTEN-UEBERSICHT affiche `GESAMT: 95` avec les puces
`LN verspätet -3`, `Tankbeleg fehlt -2`, `Dokument spät -2` et un
`STARTWERT 100`. **100 − 7 = 93, l ecran dit 95.** Ecart de +2 invisible dans
les puces — famille du n195 (un total qui ne se reconcilie pas avec ses lignes).

**Deux causes, meme mesure (P4)** : (a) le bonus de ponctualite (+1 par check-in,
lu dans le bareme) vaut +2 et n est pas affiche ; (b) le total vient d ailleurs.

**LE GESTE** : `⚙ Bewertungsregeln` > mettre `PÜNKTLICH = BONUS` de **1 a 0** >
Speichern > relire GESAMT.
· 93 -> cause (a), l affichage est incomplet ;
· 95 -> cause (b), chercher ailleurs.
⚠ **REMETTRE A 1 aussitot (I3)** — et ce geste teste EN MEME TEMPS la clause
« le bareme ne reecrit pas le passe » : les notes deja posees ne doivent pas
bouger quand le tarif change.

**Deja lu a l ecran (enonce, pas encore joue)** :
· « **Genannt zu sein senkt KEINE Note** … die Schuldfrage wird für jeden
  einzeln von Hand entschieden — und **eine Entscheidung lässt sich
  zurücknehmen** » -> les 3 exigences du Wortlaut sont ENONCEES ; reste a
  NOMMER quelqu un et verifier que sa note ne bouge pas, puis trancher et
  reprendre la decision.
· « Gilt ab sofort für NEUE Ereignisse — bereits erfasste Bewertungen behalten
  ihren Wert. »
**Bareme mesure** : STARTWERT 100 · GUT 80 · MITTEL 60 · Stellungnahme −5 ·
LN verspätet −3 · Tankbeleg −2 · Dokument −2 · pünktlich = bonus +1.
⚠ Les valeurs sont dans des CHAMPS : `get_page_text` ne les montre jamais,
il faut une capture ou `read_page` (piege APP_TRAPS).

**Deux autres fils, non etablis** : `OBJEKTIV: —` pour les trois comptes alors
que l en-tete annonce la formule de la note objective ; et les TROIS comptes
affichent des chiffres strictement identiques malgre des situations
differentes — exact, ou source commune ? Ne rien conclure sans mesure.

## ARCHIVE — ancien « prochain geste » du TEST 30

Il reste, dans l ecran Leistungsnachweise :
1. **Reception** cote Mitarbeiter : la reclamation doit arriver comme une
   **Anfrage tracable** a laquelle on repond en deposant le LN (Wortlaut 16).
2. **Delai** et **trace** : onglet `Verlauf` du meme ecran.
3. Les trois voies du Wortlaut (14) depuis la box : reclamer au Sakra /
   zuordnen depuis la base de tous les LN / selbst hochladen.
4. **PISTE non jouee** : `⏰ Fehlende anmahnen` (envoi groupe) trace
   `sakra_angeschrieben` avec **`{anzahl}` SEULEMENT**, quand l envoi unitaire
   trace `{baustelle, sakra, anTeam, empfaenger}`. Une relance groupee ne dit
   ni qui ni pour quel chantier. A JOUER avant d en faire un defaut.
5. **PISTE non jouee** : la box envoie **sans previsualisation**, alors que la
   carte par jour ouvre un panneau « 📨 Nachricht an … » avant d envoyer.
Puis TEST 31 (NOTATION).

## Archive — candidat n197 (mesure d origine, gardee)

**P4 deja tranche, ne pas le refaire.** Wochenplan KW 34 lu a l ecran :

    T18-BAU-KRANK      DI 18.08  08:00-16:00   – (offen) 100 SI  x3
    T18-BAU-KRANK      SA 22.08  07:00-15:00   – (offen) 100 SI  x2
    Baustelle 4        DO 20.08  07:00-15:00   (aucune ligne)
    P-TEST17-STORNO    DO 20.08  07:00-15:00   T4-MA-STORNO · T14-MA-B
    T18-BAU-NACH-KRANK SO 23.08  09:00-17:00   T14-MA-C

C est la cause (a) : les postes existent mais sont `(offen)`, jamais pourvus.
**`boxTeam` ne rate personne, le `—` de l app est exact, le n196 est confirme
juste.** (`Baustelle 4` est MON residu — bloc vide du 20.08, deja en P-*.)

**LE DEFAUT** : sur `T18-BAU-KRANK` (pas un residu a moi), l ecran affirme
« ⏳ Wartet auf den Leistungsnachweis des Sakra » et offre `📨 Team anschreiben`,
alors que **personne n a jamais ete place sur ce chantier**. Le bouton ecrirait a
zero destinataire -> « Kein Mitarbeiter gefunden ». **Famille du n191** : un
bouton d apparence active qui ne fait rien et tait la vraie raison.
**Ce que la maison sait et ne dit pas** : les postes sont ouverts, personne n est
planifie — une information utile au LN-Manager (remonter a la Disposition) ; a la
place il recoit une impasse.
**GESTE** : lire `LnManagementView.jsx` (bloc `box.needsLn && !boxHatUpload(box)`,
~l. 517-525) + `sakraZiele`. Nommer le fait au lieu d offrir l action impossible.
Attention I6 si une chaine allemande nouvelle est necessaire (5 traductions) —
verifier d abord dans `i18n.auto.js` s il en existe une reutilisable.

## ⛔⛔ AUTH.ABSENT — resolu, garde pour memoire (16.08, 19h11-20h50)

**Etat nouveau, different des deux ticks precedents.** Le panneau n etait plus
« masque » mais **ferme** : `computer` a rendu « No preview is open » au lieu de
« not displayed ». Cure prescrite par CAPS appliquee — `preview_start{url}` —
et le panneau s est rouvert (`reused: false`). **Mais la session est partie
avec l ancien panneau** : l app affiche desormais l ECRAN DE CONNEXION
(« Willkommen zurück · Mitarbeiter / Disposition · Anmelden · Anmeldung mit
E-Mail und Passwort »), et non plus un profil.

**AUTH.HANDSHAKE — tentative 3 sur 6 (20h17).** I1/AUTH.RULE : ce programme ne
tape JAMAIS un identifiant. Pas une fois.

**OBSERVATION NOUVELLE, et elle change ce qu il faut demander a Wilfrid.**
Le panneau a ete retrouve **ferme** deux fois (19h11 et 20h17), et chaque
`preview_start` rend **`reused: false`** — un contexte navigateur NEUF, donc un
stockage vide, donc pas de session. Entre 19h11 et 19h44 il avait pourtant
survecu. **Je n affirme pas le mecanisme** (P4 : « pas trouve » n est pas
« absent ») ; ce qui est etabli, c est le fait : panneau ferme entre deux ticks,
et rouvert vierge.
**Consequence pratique** : se reconnecter ne suffira peut-etre pas si le
panneau est de nouveau detruit avant le tick suivant. Il faut **garder le
panneau Browser ouvert ET affiche** — c est la seule chose qui protege a la
fois la session et le compositing.

**Confirme au tick 2** : un `navigate{force:true}` sur la cible **ne restaure
rien** — l ecran de connexion revient identique. La session est bel et bien
perdue, ce n est pas un rendu perime. Inutile de re-tenter le rechargement.

**DECISION — pas de `PushNotification` a cette tentative.** Le contrat la
prescrit pour une session perdue *pendant que Wilfrid est absent* ; or il est
manifestement au terminal (il relance `/loop` a chaque tick et lit la reponse).
Une notification de plus serait un doublon sonore, pas une information. Elle
sera re-emise si un tick passe sans relance de sa part.

**CE QUE WILFRID DOIT FAIRE — une seule chose** : ouvrir le panneau Browser et
s y connecter (ou choisir son profil). Rien d autre. Je reprends seul au MEME
tick, sur la re-mesure du n196, sans poser de question.

**NE PAS confondre les trois pannes rencontrees** — meme symptome apparent
(« l ecran ne repond pas »), trois causes, trois cures :
1. panneau **AFFICHE**, canal d entree mort -> `tabs_create` + `navigate` ;
2. panneau **MASQUE** (« not displayed ») -> rien a faire, attendre qu il soit
   reaffiche ; `tabs_create` n y peut rien ;
3. panneau **FERME** (« No preview is open ») -> `preview_start{url}` ;
   **mais la session peut ne pas survivre** -> AUTH.PROBE, et si l ecran de
   connexion apparait, AUTH.HANDSHAKE.

⛔ DEUXIEME TICK CONSECUTIF BLOQUE (16.08, 18h37). Deux remedes de plus
essayes et ECARTES — ne pas les re-essayer :
· **`tabs_create` + `navigate` ne soigne PAS un panneau masque.** L onglet neuf
  ne composite pas davantage : le defaut est au niveau du PANNEAU, pas de l
  onglet. Ce remede d APP_TRAPS vise un autre cas — un canal d entree mort sur
  un panneau AFFICHE. Deux pannes, deux cures, ne pas les confondre.
· **Un onglet neuf tombe sur « Profil wählen »** (pas la session de travail) et
  son arbre a11y est vide. Y choisir un profil changerait AUSSI celui de l
  onglet de travail (stockage partage) : **refuse au titre de I3**, pas
  seulement juge peu pratique. Onglet referme, session `seed` intacte,
  profil Disposition inchange — verifie apres coup.

⛔ POURQUOI CE N EST PAS FAIT : le panneau navigateur a cesse d etre affiche.
**Mecanisme precis** : le tiroir de menu s ouvre par une **transition CSS
`transform`** ; sans compositing elle ne s acheve jamais, le tiroir reste a
`x = -198` et TOUT clic sur une entree de menu est refuse (« entirely outside
the viewport ») — alors que les clics de l **en-tete** passent normalement.
Ce n est donc PAS « les clics sont morts » (diagnostic du tick d avant,
corrige) ni un retard de rendu. Ecartes : la recherche globale ne cible que les
donnees ; aucun parametre d URL n ouvre un ecran (`mat`/`unit`/`fz` = liens
profonds Material/Fahrzeug ; `dev-harnisch` = DEV seulement).

## n196 — la box annoncait une cible que l acte ne visait pas

Mesure ecran (KW 34, « Ohne LN (Zeitraum) ») : les 4 boxes disaient
« Kein Sakra — ganzes Team » **sans nommer personne**, sous un bouton
« ⭐ **Sakra** anschreiben ». Puis le banc a trouve pire : la box ne porte
**ni `team` ni `teamFns`**, donc `sakraZiele(box)` rendait `ziele: []` —
**l envoi n atteignait PERSONNE** (« Kein Mitarbeiter gefunden »). La branche
« ganze Team » du Wortlaut §114, celle que ce TEST verifie, etait morte.

Famille (ii), valeur jamais transmise : l equipe existe dans la semaine,
`lnManagementListe` l extrait pour ses jours, `lnBaustellenboxen` la parcourt
deja pour trouver le Sakra — puis la jette. 14e defaut d adressage.
Corrige dans `management.js` (la box garde `team`/`teamFns`) et
`LnManagementView.jsx` (la carte appelle `sakraZiele`, nomme, adapte son
libelle). Routage NON touche : il etait deja juste.

## CLOS ce tick — le « non etabli » du canal Sakra

Les deux lecteurs concordent : `traegtLn` = 150/175 (`isSakraFn`) **+ 325/350**,
et le canal s annonce « Sakras UND BÜPs (325/350) ». Le canal liste les porteurs
de la MAISON ; la box lit les fonctions **de la Schicht**. Deux questions
differentes, chacune bien servie — `T4-MA-STORNO` est ⭐ au canal (qualifie) et
n est pas Sakra du 20.08 (planifie `100 SI`). **Pas un defaut.**

## RESTE DU TEST 30

1. **Reception** cote Mitarbeiter : la reclamation doit arriver comme une
   **Anfrage tracable** a laquelle on repond en deposant le LN (Wortlaut 16).
2. **Delai** et **trace** : onglet `Verlauf` du meme ecran.
3. Les trois voies du Wortlaut (14) depuis la box : reclamer au Sakra /
   zuordnen depuis la base de tous les LN / selbst hochladen.
4. **PISTE, non jouee** : le bouton `⏰ Fehlende anmahnen` (envoi groupe) trace
   `sakra_angeschrieben` avec **`{anzahl}` SEULEMENT**, quand l envoi unitaire
   trace `{baustelle, sakra, anTeam, empfaenger}`. Une relance groupee ne dit
   donc ni qui ni pour quel chantier. A JOUER avant d en faire un defaut.
5. **PISTE, non jouee** : la box envoie **sans previsualisation** (appel direct
   `mgmt.sakraAnschreiben(box)`), alors que la carte par jour ouvre un panneau
   « 📨 Nachricht an … » avant d envoyer. Asymetrie observee, non convertie.

## ANCIEN NON ETABLI (garde pour memoire)

le canal ne compte que 2 membres sur 60+
Mitarbeiter reels, tous deux des comptes de test. Ce n est peut-etre PAS un
defaut. **Verifier d abord d ou vient l appartenance** (fonction dans les
Stammdaten, ou fonction portee sur une Schicht ?). Si c est la Schicht, « alle »
depend du plan charge et le mot devient douteux.

## PIEGE D INSTRUMENT DU JOUR — a relire avant de cliquer

1. **L ecran peut mourir sans que les clics meurent.** Apres le deploiement le
   panneau a cesse de compositer : `screenshot` echoue, `read_page` repond. J en
   ai conclu « les clics ne passent plus » — **c etait faux**, ils passaient ; le
   menu que je croyais ferme etait ouvert. Ne jamais deduire l etat de l app de
   l echec d une capture.
2. **Viewport CSS et rendu peuvent diverger.** Apres un `resize_window`, le
   viewport interne disait 1280x900 pendant que le rendu faisait 800x562 : les
   clics **par ref comme par coordonnees** tombaient a cote d un facteur
   **1,25**. Recette qui marche : prendre une capture, y reperer la cible,
   **diviser ses coordonnees par 1,25**, cliquer, verifier par `get_page_text`.
3. **Mesurer deux fois** : deux fois un ecran « inchange » n etait qu un retard
   de rendu — la 2e capture montrait le menu bien ouvert.

## RESERVE D INSTRUMENT — la fiche de paie PDF ne peut pas etre jouee ici

« 📄 Lohnabrechnung als PDF » : aucun onglet ne s ouvre, l app affiche
« **Bitte Pop-ups erlauben, um die PDF zu erzeugen.** » (`App.jsx:6501`) — le
navigateur integre bloque `window.open`. **L app se comporte bien** : elle ne
plante pas, elle explique. Le site PDF (et le DATEV, qui telecharge un fichier)
restent couverts par le banc et la lecture, **jamais par l ecran** : ne pas les
compter PASS-JOUE.

## n195 — l ecran de paie affichait les heures du PLAN a cote du montant du REEL

Mesure d origine (PASS-JOUE, avant la panne d ecran) : Schicht **confirmee** du
jeudi 20.08 (`P-TEST17-STORNO`, plan 07:00-15:00 = 7:30), heures reelles
09:00-13:00 saisies sur `T4-MA-STORNO` seul. Lohn-Monat aout 2026 :

    AVANT correctif : 1 Einsatz · NETTO H 7:30 · GRUNDLOHN 165,00 €
    reel saisi      : 1 Einsatz · NETTO H 7:30 · GRUNDLOHN  88,00 €   <- defaut
    APRES correctif : 1 Einsatz · NETTO H 4:00 · GRUNDLOHN  88,00 €   <- relu

L en-tete de l ecran affirme « Grundlohn = Netto-Stunden × Stundenlohn je
Funktion ». 7:30 × 22 € = 165 €, pas 88 € : la formule affichee etait contredite
par les chiffres affiches, sur la meme ligne.

**Cause, famille (ii)** — 13e defaut d adressage. `lohnVoll` rend DEJA `net`
(les minutes retenues : le reel s il existe, le plan sinon) et un drapeau `ist`.
L appelant ecrivait `A.net += e.net`. Un seul mot.

**RE-MESURE (faite, ne pas la refaire)** — 3 sites d ecran verts :
· ligne dépliée : `Do 20.08.26 · P-TEST17-STORNO | 09:00-13:00 · 4:00 | 88,00 €`
· « AUGUST 2026 IM DETAIL » : `09:00-13:00 · 4:00 | SATZ 22,00 € | GRUND 88,00 €`
  — **4:00 × 22 = 88** : le trio jadis inconciliable se recoupe enfin
· « WOCHEN-VERLAUF » : 4:00/88 €, 15:00/330 €, 7:30/165 € — les trois se refont
· TEMOIN `T14-MA-B` : reste `7:30 · 0,00 €`, aucune Ist-Zeit, rien n a bouge

**LECON DU TICK — le balayage de famille a d abord ete incomplet, et c est la
RE-MESURE qui l a montre, pas le banc.** Apres correction des deux agregats, la
ligne dépliée affichait toujours le plan : un detail qui ne s additionne plus en
son propre total. Cinq sites au total, dont deux DOCUMENTS :
`printLohnabrechnung` (**la fiche de paie remise au salarie** — 7,50 h,
22,00 €/h et 88,00 € sur la meme ligne : le pire du defaut), `datev()` (colonne
« Stunden » du Lohnbuero), la ligne de detail, « MONAT IM DETAIL », les agregats.

**J avais aussi ecrit au ledger une chose fausse** : « le DATEV suit sans etre
touche ». Suppose, jamais lu. Corrige et signale sur place (PROOF P4).

**RESTE PROPRE, ne pas y toucher** : `src/modules/lohn/logic.js`
(`A.netMin += L.netMin`). Le banc l epingle en ⑳.

`lohnVoll` rend desormais aussi `von`/`bis` retenus : sans cela les ecrans de
paie n avaient que `e.uhrzeit` (le plan) a mettre a cote d un euro calcule sur
le reel, et corriger les seules minutes aurait donne « 07:00-15:00 · 4:00 ».

## PISTE ECRITE, NON CORRIGEE — famille voisine du n195 (candidat n196)

`App.jsx:8653-8667` — le VERLAUF du profil salarie agrege `e.net` sous le titre
« **Geleistete** Netto-Stunden (ohne Pausen) — dein Arbeits-Verlauf ». Le mot dit
*effectuees*, la donnee dit *prevues* ; le composant ne recoit meme pas `ist`.
Pas de montant a cote, **non joue a l ecran** : a jouer avant de corriger, et
comme defaut distinct (cabler `ist` jusqu au profil).

## n191 — ce qui a ete fait (TEST 26)

Une demande de confirmation survivait a sa Schicht : bouton `✓ Bestaetigen`
actif sur une Schicht du 06.08 passee, clic sans aucun effet (Verlauf 381
avant / 381 apres), et la notification comptee dans « ZU ERLEDIGEN ».
Corrige : `schichtVergangen(n, now)` + filtre dans `aktionenFuer`, et l ecran
affiche la phrase que la maison montre deja au planificateur.

**Nouvelle brique reutilisable** : `montagVonWeekTag(tag)` dans `lib/dates.js`
— l inverse de `weekTagFor`. ATTENTION, c est elle qui porte le piege : un
weekTag ecrit l annee du **DIMANCHE**, donc « 28.12-03.01.27 » a son lundi en
2026. Toute lecture de weekTag doit passer par la, jamais par un parsing local.

Garde-fous mesures : le jour MEME reste ouvert · un weekTag illisible ou un
ciblage sans jour ne desarment RIEN · le repli « Oeffnen » survit (on desarme
sans enfermer) · l accuse §5 d une notif kritisch survit (accuser ≠ confirmer).

## A FAIRE EN PREMIER — corriger le defaut du TEST 26 (n191)

**Mesure (deja faite, ne pas la refaire)** : `T14-MA-B`, Schicht du 06.08.26
`T14-BAU-PRAESENZ`, passee et marquee NICHT DURCHGEFUEHRT.
· la CARTE du plan n offre aucune action — juste ;
· la NOTIFICATION « Neue Schicht zugewiesen — bitte bestaetigen » garde
  `[✓ Bestaetigen]` actif et compte dans « ZU ERLEDIGEN 7 » ;
· clic mesure : Verlauf **381 entrees avant, 381 apres** — aucune trace, aucun
  changement. L app refuse, mais EN SILENCE, derriere un bouton d apparence
  active.

**Cause, famille (iii)** : `aktionenFuer(n)`
(`src/modules/notifications/logic.js:206`) decide des actions a partir du SEUL
TYPE (`AKTIONEN_REGISTRY[n.typ]`) et ignore l echeance. La regle existe
ailleurs : la carte du plan retire ses boutons, et `Bestaetigungen` dit au
planificateur « ⌛ SCHICHT LIEGT IN DER VERGANGENHEIT — NUR DER EINSATZLEITER
KANN NOCH NACHTRAGEN ». Deux lecteurs, un seul servi.

**Contrainte du correctif** : `NotificationCenter({list, laedt, onOeffnen,
onAktion, …})` n a AUCUN acces au plan, et `aktionenFuer` est pure. Trois
voies : (a) drapeau `vergangen` pose en amont ; (b) 2e argument optionnel a
`aktionenFuer` ; (c) calculer depuis `n.ziel.weekTag` + `n.ziel.tag` —
**ATTENTION** : « 28.12-03.01.27 » porte l annee de la FIN, pas du lundi
(piege du n188). Decision de fond : retirer la notification (comme au Storno,
`VERALTET_BEI_STORNO`) ou garder le message en retirant les boutons — la
maison a deja la phrase, et « nommer ≠ condamner » plaide pour la seconde.

## TEST 25 — il reste UNE clause, et une seule

PASS-JOUE : refus avec motif obligatoire (champ Pflicht + bouton desactive +
explication + voie « Noch unsicher ») · confirmation depuis le telephone
(NICHT BESTAETIGT -> ✓ bestaetigt, 0:00 h -> 7:30 h) · remontee au
planificateur (Bestaetigungen 3 -> 2, cloche 21 -> 22) · double clic = UNE
seule trace au Verlauf.

**NON JOUEE — a faire en PREMIER au prochain reveil** : « notification a
l attribution ». Ouvrir la boite du Mitarbeiter (cloche de la vue MA,
`T14-MA-B` en a 7) et y chercher la notification d attribution de la Schicht
du 20.08. Deux tentatives ont rate : **les refs du header pointent ailleurs
apres defilement** — remonter en haut de page AVANT de lire les refs, ou viser
la cloche par sa coordonnee d ecran (~x 514, y 41 en vue MA).
Ni PASS ni defaut tant que ce n est pas lu.

## Etat du terrain apres ce tick

`T4-MA-STORNO` et `T14-MA-B` sont CONFIRMES pour KW 34 (c est l objet du test).
La Wochenbilanz KW34 doit donc maintenant montrer 3 Schichten dont 2
confirmees — utile comme re-mesure gratuite du n190.
dernier defaut clos : **n190** (TEST 24), deploye `index-BVWtDNRt.js`, re-mesure

## TEST 24 — CLOS, defaut n190

La Wochenbilanz KW34 annoncait « 6 BAUSTELLEN-TAGE » et « 5 OHNE LN » a cote de
« 0 SCHICHTEN · 0:00 · 0 MITARBEITER » ; la Wochen-Uebersicht disait « 1 MA ».
`computeWeek` filtrait sur `wirk.zaehlt` — le filtre de PAIE — donc tout ce qui
n etait pas encore confirme disparaissait. Corrige par une base explicite
`{basis:"geplant"}` demandee seulement par ces deux ecrans : ailleurs aucun
chiffre ne bouge (GfCockpit compte deja `schichten` et `unbestaetigt` a part).

APRES : KW34 = 3 Schichten · 22:30 · 3 MA sur les deux ecrans, et le mercredi
STORNIERT reste exclu.

**RESERVE du TEST 24** : la clause « le materiel en service exclut les jours
annules » a montre « Kein Material erfasst » — ce qui est CORRECT (le seul
materiel de la semaine est sur le mercredi annule) mais **ne separe pas les
deux causes**. A rejouer avec du materiel sur un jour NON annule.

## ECRAN : OK. Session intacte.

## TEST 28 — defaut **n193** (en cours de cloture ce tick)

`WAS ANDERS WAR` affirmait « Daniel Hebinger war nicht dabei » — un VRAI
collaborateur, dont la ligne etait restee « NOCH NICHT BESTAETIGT » et que je
n avais pas touchee. Le meme ecran disait pourtant « 1× Durchfuehrung nicht
bestaetigt » et « abwesend: 0 ». Cause : `DurchfuehrungBoard` sautait les
lignes `offen` en construisant le REEL, et `schichtDifferenz` en concluait
qu elles n etaient pas la. Corrige par `istJeSchicht` dans `differenz.js`
(pur, testable) : une ligne non constatee entre « comme au plan », et une
journee sans aucun constat n ouvre pas de groupe.

## TEST 28, clause « le feu » — defaut **n194**

`schichtAmpeln` passait `durchgefuehrt` ET `statusGesetzt` = `!!D.status` : la
MEME donnee pour deux questions distinctes. D ou « 2× Durchfuehrung nicht
bestaetigt » alors que l ecran affichait « 0 NOCH OFFEN » et « alle beendeten
Schichten sind erfasst ». Signature lisible a l ecran : les deux motifs ont
TOUJOURS le meme nombre (1/1 en KW33, 2/2 en KW32). Corrige par
`abschlussDatenJeSchicht` dans `abschluss.js` (pur, testable) ; le feu reste
ROUGE tant que le statut manque — on a retire un reproche faux, pas blanchi la
journee.

**TEST 28 : CLOS.** Cinq clauses jouees, deux defauts (n193, n194).
La relance a deux dimensions INDEPENDANTES, verifiees a l ecran :
`stufeFuer` = combien de fois on a demande (1→2 apres une relance, mesure) et
`relanceStufe` = l urgence selon le temps restant (≤96 h « bitte kurz
bestaetigen », >96 h rien, h<0 « Vergangenheit »). Trois personnes en Stufe 1
avec des urgences differentes : la preuve que les deux ne se confondent pas.

## TEST 29 — PRESENCE REELLE : **OUVERT, 2 clauses sur 4 jouees**

PASS-JOUE : « qui l a signale et quand » (en-tete « VOM EINSATZLEITER
BESTAETIGT · wilfried_r@yahoo.fr · 14.08.2026, 04:05 ») et « l ecart
planifie/reel » — saisi 09:30-14:00 contre un plan 08:00-16:00 sur
`T4-MA-STORNO`, et l app fait mieux que montrer l ecart : elle detecte la
CONTRADICTION entre ses propres sources et refuse d arbitrer —
« ⚠ WIDERSPRUECHE (1) · als abwesend markiert, aber Zeiten erfasst
(09:30–14:00) · Nichts wird automatisch korrigiert ».

**Clause « personne presente mais non planifiee » — REPONDUE par conception.**
Aucun bouton d ajout dans la Praesenz-Kontrolle (verifie par read_page), et
c est normal : un remplacant se declare par la colonne **« Abgerechnet als »**
du Wochenplan, la Praesenz-Kontrolle le REFLETE
(`PraesenzKontrolle.jsx:126` : `Ersatz: {gemeldet} → {abgerechnet}`). Le cas
inverse est prevu : `differenz.js:122` sort « anwesend, aber nicht eingeplant
— als Ersatz eintragen? ». Reste a JOUER en entier : poser un « Abgerechnet
als » sur la ligne de T4-MA-STORNO et voir la chip Ersatz apparaitre.

**Clause « effet sur le Lohn » — NON TRANCHEE (P4), et c est important.**
Lohn-Monat aout 2026 : `T4-MA-STORNO · 1 Einsatz · 7:30 · 165,00 €`. 7:30 =
les heures PLANIFIEES, pas les reelles (09:30-14:00 = 4:30). MAIS le filtre
« nur Erfolgreich / Ausfall bezahlt » a ete decoche puis recoche : **les
chiffres n ont pas bouge**. Donc la Schicht comptee n est pas celle du 16.08
(non confirmee, donc elle ne « zaehlt » pas) mais celle du **jeudi 20.08**,
la seule confirmee. On ne peut RIEN conclure sur l effet des heures reelles.

**LE MONTAGE QUI TRANCHERAIT** : saisir des heures reelles differentes du plan
sur une Schicht **CONFIRMEE** — le jeudi 20.08 de `T4-MA-STORNO` en KW 34
(Praesenz-Kontrolle), puis relire `NETTO H` dans Lohn-Monat :
7:30 = le Lohn suit le PLAN (defaut probable) · 4:30 = il suit le REEL.

⚠ La ligne de **Daniel Hebinger** (vrai collaborateur) est restee intacte —
champs vides, aucun bouton selectionne, verifie par capture avant et apres
chaque geste. Ne JAMAIS y toucher (I2).

**ATTENTION TERRAIN** : l ecran Durchfuehrung suit la SEMAINE ACTIVE de l app.
En KW 34 (future) il affiche « 0 BEENDET ». Basculer en **KW 33** pour voir les
Schichten terminees du dimanche 16.08.

**P-\* de ce tick** : `T4-MA-STORNO` est marque « nicht durchgefuehrt » au
16.08 (motif `nicht_erschienen`) sur `T10-BAU-CONFIRM`. C est un compte de
test ; la ligne de Daniel Hebinger n a JAMAIS ete touchee.

## TEST 27 — JOUE, defaut **n192** corrige

Verlauf **381 → 382** apres « ✓✓ Ganze Woche bestaetigen » sur DEUX Schichten
(KW 53, 30.12 + 01.01) : une seule ligne, aucun jour nomme. Si chaque jour
etait traite individuellement : 383. `wocheBestaetigen` ecrivait pourtant
`details:{anzahl, schichten:[...]}` ; `betroffenText` ne lisait que
`geloescht/kaesten/bereiche/dateien`. Dixieme defaut d adressage.
Corrige par `gedeckteTage(details, tagName)` dans **`lib/verlauf.js`** (pur,
testable) + `gedeckteSchichtenText` dans VerlaufView, a cote de sa sœur du
n129. Rien touche au repository ni au format du journal (append-only).

Au passage : `montagVonWeekTag` (n191) tient en production sur KW 53 — les
jours vont bien de Mo 28.12.26 a So 03.01.27.

## RESTE DU TEST 27 — 2e clause, non encore jouee : **un MONTAGE est requis**

« les jours **inconfirmables sont nommes** ».

**Pourquoi aucun cas ne se presente tel quel** — verifie :
· `T4-MA-STORNO` et `T14-MA-B` ont DEJA confirme KW 34, donc plus de bouton
  « Ganze Woche bestaetigen » ; leur mercredi 19.08 est storniert.
· `T14-MA-C` n a qu UNE Schicht en KW 34 (dimanche 23.08) — aucun jour
  inconfirmable, donc rien a mesurer.
· Les vrais humains sont EXCLUS (I2) : cliquer « bestaetigen » en leur nom est
  interdit. Lire leur ecran est permis, agir non.
Il faut donc un compte de test ayant, dans la MEME semaine, un jour
confirmable ET un jour impossible.

**LE MONTAGE (a faire avec un contexte frais, et a NETTOYER apres)** :
1. Wochenplan > KW 34 > carte `P-TEST17-STORNO` > onglet **Mi** (19.08,
   STORNIERT) > `+ Mitarbeiter` > poser **T14-MA-C**.
2. Vue MA de `T14-MA-C` > KW 34 : il a alors le dimanche (confirmable) ET le
   mercredi (storniert, inconfirmable).
3. « ✓✓ Ganze Woche bestaetigen » > lire ce que l ecran DIT du mercredi.
   Attendu par le Wortlaut : il est NOMME.
4. **NETTOYER** : vider la cellule de T14-MA-C au mercredi.

⚠ Ne PAS entamer ce montage sans la marge de contexte pour le finir ET le
nettoyer — un bloc vide traine deja au jeudi 20.08 pour avoir force ainsi au
TEST 24.

## ANCIENNE RESERVE D INSTRUMENT (resolue, gardee pour memoire)

Les captures echouent (« the Browser pane is not displayed ») ET **les clics
n aboutissent plus** : le menu ne s ouvre plus, un ref hors viewport est
inatteignable. `get_page_text` lit encore le DOM. `tabs_create` + `navigate`
tente comme le prevoit le contrat : le nouvel onglet demande « Profil waehlen »
et rend un arbre d accessibilite VIDE. **La session Administrator de l onglet
d origine est intacte — ce n est pas une session perdue, c est un rendu
absent.** Au reveil : re-sonder par une capture ; si elle passe, tout reprend.

## TEST 27 — le geste exact a jouer des que l ecran revient

1. Vue MA de `T4-MA-STORNO` → semaine **KW 53 · 28.12-03.01.27** (il y a
   **2 Schichten** : mercredi 30.12 + vendredi 01.01, futures et non
   confirmees — AUCUN montage necessaire, et c est en prime la semaine a
   cheval sur deux annees, donc un essai reel de `montagVonWeekTag`).
2. « Wochenplan bestaetigen (2) » → UN clic.
3. Verlauf : **compter les lignes** et voir si les DEUX jours sont NOMMES.

ATTENTION P4 : la mesure du TEST 25 ne tranche RIEN — `T14-MA-B` n avait qu UN
seul jour, donc « une trace par semaine » et « une trace par jour » donnaient
le meme resultat. Il FAUT le cas a 2 jours.

Piste etayee mais LUE DANS LE CODE, pas un verdict : `wocheBestaetigen`
(`bestaetigung/repository.js:135`) marque chaque Schicht individuellement dans
l etat puis ecrit UNE entree de Verlauf portant `details:{anzahl, schichten:
[schichtKey…]}` — mais `betroffenText` (`verlauf/components/VerlaufView.jsx:89`)
ne lit que `geloescht/kaesten/bereiche/dateien`, **jamais `schichten`**. La
liste est produite et jamais montree.

## TEST 27 — deja une piste, mesuree au TEST 25

Wortlaut : « Confirme la semaine entiere d un coup. Chaque jour est traite
**individuellement dans le Verlauf** ; les jours inconfirmables sont **nommes**. »

Or la confirmation de semaine de `T14-MA-B` a produit **UNE SEULE** ligne :

    🟢 Bestaetigung · woche bestaetigt · 16.08.2026, 14:40
       👤 T14-MA-B · — → bestaetigt · tag: 17.08-23.08.26 · name: T14-MA-B

sans `schichtKey`, alors que la confirmation par la CARTE (T4-MA-STORNO) avait
ecrit « schicht bestaetigt · schichtKey: b2:t3:p0 ». A verifier a l ecran : le
Wortlaut demande une trace PAR JOUR, pas une trace de semaine. Et « les jours
inconfirmables sont nommes » rejoint directement le n191.

## PISTES OUVERTES, non etablies (P4) — a jouer, pas a croire

1. `WhatsAppExport` (App.jsx ~4742) et `MatTeamMsg` (~5999) filtrent aussi sur
   `wirk.zaehlt`. Question DIFFERENTE : ce qu on ANNONCE a l equipe peut
   legitimement se limiter au confirme. Non joues a l ecran.
2. `copyWeek` (App.jsx:813) recopie une semaine +7 jours sans consulter la
   porte une seule fois. Famille (iii) probable. Lu, jamais joue.

## TEST 24 — le Wortlaut, a verifier clause par clause

    Ouvre les deux ecrans. Verifie :
    * les chiffres correspondent au plan reel — heures, couts, effectifs ;
    * les sections du rapport hebdomadaire sont completes ;
    * le materiel en service exclut les jours annules ;
    * les Schichten sans LN et sans RE sont listees ;
    * les doubles Schichten sont signalees.

Ecrans : Menu ☰ > **PLANUNG > Wochen-Uebersicht**, puis **Wochenbilanz**.
Clause 3 a un terrain tout pret : le mercredi 19.08 est STORNIERT et porte
`P-TEST17-MATERIAL` 3 Stueck — c est exactement le n182 (`keinMaterialAusgang`),
a re-verifier sur CET ecran-la.

**Chiffre de reference deja mesure sur le Wochenplan KW 34** (a confronter aux
deux ecrans) : `🕒 22:30 h geplant · Lohn ≈ 333,75 €`. Recompose : 3 × 7:30 =
jeudi T4-MA-STORNO + T14-MA-B, plus dimanche T14-MA-C. **Le mercredi STORNIERT
n y est pas** — donc l exclusion des annules est deja juste ICI ; c est sur les
deux ecrans du TEST 24 qu il reste a le prouver.

## A NETTOYER — bloc vide cree PAR MOI (P6), non supprimable

Au **jeudi 20.08** de KW 34 il y a un 2e bloc **sans nom (« — »), 07:00-15:00,
0 personne, 0/0**. Il vient d un de mes clics, PAS d un defaut de l app — la
carte « ✎ BAUSTELLEN-NAME » vide etait ouverte dessus. Il n affecte aucun
total (les 22:30 h ci-dessus sont justes sans lui).
La suppression demande de taper le mot `LÖSCHEN` : **le classificateur refuse
cette saisie**. RESERVE ecrite, aucun contournement tente. A supprimer a la
main, ou avec les autres P-* en fin de campagne.
branche : v2-socle
dernier defaut clos : **n189** (TEST 23) — l ecarte de la reprise avait enfin un nom

## TEST 23 — clos, defaut n189

Joue en production, KW 34, `P-TEST17-STORNO`. Preuve differentielle (P5) :
meme geste, une seule condition retournee.

    A  T4-MA-STORNO disponible          -> « uebernommen (2) », 2 lignes remplies
    B  T4-MA-STORNO « nicht verfuegbar » -> ligne 1 VIDE, ligne 2 T14-MA-B,
       le jeudi 20.08 (regle par            et AUCUNE trace de l ecarte
       Profil > MEINE VERFUEGBARKEIT)

Le plus dur : tant que la personne est POSEE, l ecran la nomme et la motive
(« NICHT MOEGLICH (1) · T4-MA-STORNO · NICHT VERFUEGBAR »). En ne la posant
pas, la reprise efface le seul endroit qui l aurait nommee.

Famille (ii) — une valeur que personne ne lit : la porte rend
`{erlaubt, gruende[]}`, l appelant prenait `.erlaubt` et jetait le motif.
Corrige en reutilisant la phrase de `zellenRefusText` (six ecrans l ont deja)
-> **aucune chaine nouvelle, aucune traduction a produire**.

## Terrain RENDU COMME TROUVE (I3) — rien a reparer au reveil

`T4-MA-STORNO` : ses **21 jours de disponibilite sont ✓**, verifie a l ecran.
Le jeudi 20.08 de `P-TEST17-STORNO` porte de nouveau **T4-MA-STORNO +
T14-MA-B**, comme avant le tick.

**RESERVE D INSTRUMENT** : le message de refus est un toast de **2600 ms**. Il
n a PAS pu etre lu — la capture revient apres son expiration, et
`javascript_tool` (lecture dans la meme evaluation que le clic, ce que
APP_TRAPS prescrit) est refuse par le classificateur. Prouve a l ecran :
l etat durable + la non-regression. Non prouve a l ecran : le libelle exact du
toast. Ne pas le redecrire comme mesure.

## PISTE OUVERTE, NON ETABLIE (P4) — a jouer, pas a croire

`copyWeek` (App.jsx:813) recopie une semaine entiere +7 jours **sans consulter
la porte une seule fois**. Famille (iii) probable — un declencheur absent.
LUE DANS LE CODE, JAMAIS JOUEE A L ECRAN : ce n est pas un verdict, et rien
n y a ete corrige a l aveugle. Difficulte connue : `copyWeek` vit dans le
composant racine, `tuerFuerName` dans un autre — le contexte de la porte n y
est pas disponible, la corriger est un vrai chantier, pas une ligne.

## Chemins utiles (mesures ce tick, pour ne pas les rechercher)

Plan : Menu ☰ > **PLANUNG > Wochenplan** > selecteur KW.
Vue MA : Menu ☰ > bas de liste > **MITARBEITER-ANSICHT** (groupe replie, il
faut le deplier) > la liste a son PROPRE ascenseur ; les comptes de test sont
apres le 2e bloc alphabetique.
Retour Disposition : `navigate(target)` — la session survit (elle retombe sur
Datencenter, puis re-passer par le menu).

**ATTENTION INSTRUMENT** : `javascript_tool` et l ecriture KV directe sont
REFUSES par le classificateur sur ce terrain. Tout se joue aux outils natifs
(read_page, find, form_input, computer). C est le vrai chemin (P2), donc ce
n est pas une perte. Le toast disparait avant la capture : ne pas compter
dessus, mesurer l etat DURABLE de l ecran.

## P-* a nettoyer en fin de campagne

`P-TEST17-STORNO` (KW 34, Mi storniert + Do) · `P-TEST17-MATERIAL` ·
`P-TEST22-JAHRESWECHSEL` + semaine `KW 53 · 28.12-03.01.27` · Fuehrerschein
`P-TEST17-FS-0001` sur `T4-MA-STORNO` · attribution `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 (voir point 1 ci-dessus).
