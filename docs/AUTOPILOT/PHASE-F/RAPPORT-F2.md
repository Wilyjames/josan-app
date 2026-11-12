# RAPPORT F2 — Unterkunft (update 13, U13)

Agent Opus 5, arbre `worktree-wf_e0befa73-c6d-6`, commit `deb48db9f632cea955e47d8fe6cf675b31b87a70` (livré le 30.09.2026, workflow wf_e0befa73-c6d). Rapport de l agent, mot pour mot, pour l intégrateur.

## Fichiers

- src/modules/unterkunft/entscheidung.js (NEUF, 720 lignes) : la logique pure de la decision, 30 exports
- src/modules/unterkunft/components/UnterkunftEntscheidung.jsx (NEUF, 525 lignes) : l ecran premium et responsive
- src/modules/unterkunft/repository.js (MODIFIE) : deux cles soeurs et trois portes neuves
- src/modules/unterkunft/components/UnterkunftBereich.jsx (MODIFIE) : onglet Entscheidung en premier, calcul des cas depuis le plan, mesure d un itineraire a la demande
- src/modules/unterkunft/index.js (MODIFIE) : la facade sort la decision et ses portes
- src/styles.js (MODIFIE) : bloc nomme == ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG ==, jetons de P0 seulement
- src/i18n.auto.js (MODIFIE) : 69 chaines allemandes dans les cinq langues, avec leurs signes
- src/modules/verlauf/aktionen.js (MODIFIE, commit intermediaire beb515de puis b4a10c23) : trois codes d action dans AKTION_LABEL (k1676)
- src/modules/unterkunft/__tests__/f2-unterkunft-entscheidung-rezept.test.js (NEUF, 611 lignes) : etage UNIT plus etage KETTE
- src/modules/unterkunft/__tests__/f2-unterkunft-entscheidung-rendu.test.jsx (NEUF, 292 lignes) : l ecran peint et mesure dans la cascade
- src/diagnose/gate-sweep.json (REGENERE par le banc) : les trois portes neuves y entrent avec leurs onze verdicts

## Bancs

JOUES ET VERTS, tous depuis le worktree, memoire libre mesuree avant chaque lot (PowerShell FreePhysicalMemory, attente sous 900 Mo respectee trois fois).

1) npx vitest run src/modules/unterkunft/__tests__/f2-unterkunft-entscheidung-rezept.test.js src/modules/unterkunft/__tests__/f2-unterkunft-entscheidung-rendu.test.jsx : 51 verts, 2 fichiers.
   ETAGE UNIT (regle pure, mondes inventes, aucune donnee personnelle) : la qualite de source (une valeur absente n est pas zero, l heuristique PLZ se nomme geschaetzt et ne fabrique aucun kilometre, un itineraire est berechnet) ; les jours consecutifs (une repetition du classeur ne fait pas un jour de plus, le plus long bloc et non le total) ; les nuits (cinq jours de jour font quatre nuits, cinq nuits de nuit en font cinq, arrivee la veille et depart le lendemain nommes dans la formule) ; la Schicht de nuit lue dans l horaire, null quand l horaire est illisible ; Regel fehlt (sans regle, sans regle complete, avec un mot inconnu) ; Tankgeld OU cout kilometrique, jamais les deux dans la meme formule ; le cout de l offre et ses quatre postes ; le plafond absent qui ne devient jamais innerhalb ; l economie et son seuil de 15 pour cent ; le candidat de la clause 224 (400 km ou 180 min, deux jours) ; l urgence avec ses raisons et son Entscheiden bis ; une capacite non mesuree qui ne prouve pas un manque de place ; la chambre individuelle par defaut et ses cinq refus nommes ; la recherche externe qui ne porte aucune adresse privee et qui n ouvre aucun lien sans service verifie ; les sept parametres marques Vorschlag von JOSAN zu bestaetigen, puis dates quand JOSAN passe ; les cinq langues avec leurs signes.
   LA RECETTE DU CONCEPT, mot pour mot : mission eloignee de cinq jours avec trajet plus cher qu une offre egale dossier prioritaire ET auditable (1200 euros contre 315, formule, hypotheses, dringlichkeit hoch, Entscheiden bis) ; mission proche d un jour egale pas d alerte ; adresse ou tarif manquant egale pruefen sans verdict chiffre ; logement deja la egale rien ne se propose ; sans regle de trajet egale Regel fehlt ; la file se trie, une question ne passe pas devant un dossier chiffre.
   ETAGE KETTE (vraies portes, vrai magasin en memoire, vrai journal, vraies cloches) : les neuf refus de la regle de validite ; le fait pose, trace et sonne chez les trois profils ; gebucht reste null (aucune reservation automatique) ; le doublon refuse avec le geste a faire ; le retour exige son motif et ne se joue qu une fois ; l annulation preserve le contrat et rouvre la place ; la Zuordnung remplie depuis la decision, sans double saisie, par la porte existante ; les trois refus de la porte des parametres ; le reglage identique repose ne raconte rien.
   ETAGE RENDU (react-dom/server plus resolveur de cascade) : l ecran ne tombe pas et peint sa racine ; toute classe ecrite a une regle (temoin positif) ; aucun des quatre poisons (undefined, object Object, NaN, Invalid Date) ; les 24 ancres annoncees sont peintes et ne contiennent aucun mot traduit ; a 375 px chaque cible atteint 44 px dans les deux themes, aucune cible cachee ; les faits et l offre passent en une colonne ; le bloc de style n a aucune couleur en dur, aucune citation du gabarit, aucun !important (temoin positif) ; tout geste desactive porte son title ; un inconnu reste un inconnu ; la phrase sur l adresse privee est a l ecran.

2) npx vitest run src/modules/unterkunft plus les gardes de style, de langue et du journal (charte4b.sweep-29-09, design.klassen-existieren, design.kein-backtick-in-styles, k1676-aktionen-sprechen-sechs-sprachen, i18n.doublons) : 54 fichiers, 718 verts.
3) npx vitest run src/__tests__/p0.design-premium.test.js src/__tests__/design.schrift-einheitlich.test.js src/modules/fuhrpark/__tests__/agenten-responsive-fahrten.test.jsx src/__tests__/gate-sweep.test.js : 96 verts.
4) npx vitest run src/__tests__/i18n.coverage.test.js src/__tests__/audit-sprache-schluessel.test.js src/__tests__/v10.g8-bildschirm-je-tuer.test.js src/__tests__/n185-kein-bett-fuer-einen-tag-ohne-einsatz.test.js : verts.
5) node scripts/v10/gardes/gate-sweep.mjs : 504 portes, 3045 verts, 0 rouge, 2499 ohne. node scripts/v10/gardes/gate-sweep.mjs --rot : aucune sortie. Les trois portes neuves interrogees une a une par --tor : onze verdicts chacune, zero rouge.
6) npx eslint sur tout src/modules/unterkunft, src/styles.js, src/i18n.auto.js, src/modules/verlauf/aktionen.js : zero.
7) npx vite build (code de sortie lu depuis un fichier, EXIT=0) : construit en 6,80 s ; seuls les avertissements INEFFECTIVE_DYNAMIC_IMPORT deja presents avant moi.

CE QUE CES BANCS NE PROUVENT PAS : aucun pixel. renderToStaticMarkup ne joue pas les effets et ne mesure pas un glyphe. Un banc n est pas un navigateur : la preuve d ecran (P4) reste due.

DEFAUT TROUVE PAR LE BANC DE RENDU ET CORRIGE : les deux sorties anticipees de unterkunftKosten (zero nuit, prix inconnu) ne portaient pas deckelStand. L ecran lisait undefined, tombait dans sa derniere branche et affirmait « innerhalb des Deckels » pour un dossier SANS prix et SANS plafond, c est a dire un inconnu montre comme un fait. Corrige : trois etats sortent de chaque retour (kein_deckel, unbekannt, ueber/innerhalb), l ecran a une quatrieme branche « Deckel: nicht pruefbar, Preis unbekannt », et deux bancs le gardent.
DEFAUT D INSTRUMENT TROUVE ET CORRIGE : le banc de rendu coupait le bloc de style AU MILIEU de son commentaire d en-tete, si bien que ohneKommentare ne pouvait plus le retirer et que le banc lisait le mot !important DANS MA PROPRE PHRASE « aucun !important ». La coupe part maintenant du /* qui ouvre l en-tete.

## API

A. FONCTIONS PURES, src/modules/unterkunft/entscheidung.js (toutes exportees aussi par src/modules/unterkunft/index.js)

Constantes : QUELLE_STUFEN ["berechnet","geschaetzt","unbekannt"] ; QUELLE_LABEL ; QUELLE_PLZ = "geschaetzt" ; FAHRT_REGELN ["tankgeld","km_satz"] ; PARAMETER_MARKE = "Vorschlag, von JOSAN zu bestaetigen" (avec son trema) ; ENTSCHEIDUNG_PARAMETER_STANDARD ; VORSCHLAG_FELDER ; ENTSCHEIDUNG_STAND ["vorhanden","regel_fehlt","pruefen","kandidat","kein_kandidat"] ; ENTSCHEIDUNG_WAHL ["unterkunft","fahrt","offen"] ; DRINGLICHKEIT_RANG.

ENTSCHEIDUNG_PARAMETER_STANDARD (clause 224, chaque champ de VORSCHLAG_FELDER porte sa marque tant que bestaetigtAm est vide) : kandidatAbKm 400, kandidatAbMinuten 180, mindestTageInFolge 2, empfehlungAbErsparnisProzent 15, zimmerTeilenErlaubt false, maxProNachtEuro null (aucun plafond officiel, clause 224 point 6), entscheidungsVorlaufTage 3, fahrtRegel null, kmSatzEuro null, verbrauchL100 null, preisEurL null, weitereFahrtkostenEuro 0, sucheBasisUrl "", bestaetigtAm "", bestaetigtVon "".

parameterMitStandard(p) rend l objet complet.
parameterMarken(regeln) rend [{feld, wert, marke:"vorschlag"|"bestaetigt", text}] pour les sept champs.
messwert(wert, quelle) rend {wert, quelle, bekannt} ; une valeur absente ou non finie rend {wert:null, quelle:"unbekannt", bekannt:false}.
entfernungLesen({routeKm, routeMinuten, plzStufe}) rend {km, minuten, stufe, stufenQuelle} ; sans itineraire, km et minuten restent inconnus et stufenQuelle vaut "geschaetzt".
tageInFolge(tage[]) rend {laenge, von, bis, bloecke} ; les doublons ne comptent qu une fois.
istNachtschicht(uhrzeit) rend true, false ou null (horaire absent ou illisible).
naechteRechnen({tage, nachtSchicht, anreiseVorabend, abreiseFolgetag}) rend {naechte, formel, teile, bekannt}.
fahrtRegelStand(regeln) rend {regel, bereit, fehlt[], text} ; text vaut "Regel fehlt" tant que la regle n est pas complete.
fahrtKosten({distanzKm, fahrten, regeln, weitereKostenEuro}) rend {betrag, grund, regel, formel, annahmen[], kmGesamt, fehlt[]} ; betrag null quand la regle manque ou la distance est inconnue. Le Tankgeld passe par betragVorschlag de src/modules/kraftstoff/logic.js : une seule ecriture de la regle dans la maison.
unterkunftKosten({naechte, preisProNachtEuro, fixkostenEuro, lokaleFahrtenEuro, stornoEuro, regeln}) rend {betrag, grund, formel, teile[], deckel, deckelStand, ueberDeckel} ; deckelStand sort de TOUS les retours.
ersparnisRechnen({fahrtEuro, unterkunftEuro, regeln}) rend {ersparnisEuro, ersparnisProzent, schwelleProzent, empfehlung:"unterkunft"|"fahrt"|"pruefen", formel}.
kandidatPruefen({entfernung, tageInFolge, regeln}) rend {kandidat, stand, tageReichen, gruende[]}.
dringlichkeit({abfahrtDatum, heute, tageInFolge, entfernung, freiePlaetze, ersparnis, regeln}) rend {stufe:"hoch"|"mittel"|"niedrig"|"keine"|"unbekannt", gruende[], tageBisAbfahrt, entscheidenBis, vorlaufTage}. freiePlaetze null ne monte pas l urgence, seul 0 le fait.
zimmerTeilenPruefen({regeln, zustimmung, freieBetten, gleicheSchichtzeit}) rend {erlaubt, grund, text} ; chambre individuelle par defaut.
sucheVorlage({ort, von, bis, personen, regeln}) rend {ziel, von, bis, personen, url, grund, text} ; AUCUN parametre pour le domicile, donc aucune fuite possible ; url null sans sucheBasisUrl verifiee.
entscheidungFuerMitarbeiter({mitarbeiterId, mitarbeiterName, baustelle, tage[], nachtSchicht, anreiseVorabend, abreiseFolgetag, routeKm, routeMinuten, plzStufe, fahrtenProWoche, angebot, vorhandeneUnterkunft, freiePlaetze, heute, regeln}) rend le dossier complet {stand, empfehlung, grundText, tageInFolge, entfernung, naechte, regelStand, parameter, kandidat, fahrt, unterkunft, ersparnis, dringlichkeit, suche, fehlt}.
entscheidungenSortieren(dossiers[]) trie par urgence puis par economie.
entscheidungFehler(d) rend le message de refus ou null. entscheidungMonat(d) rend le mois du debut.
zuordnungAusEntscheidung(e) rend le payload prerempli de la Zuordnung, ou null (route choisie, decision reprise, offre externe sans unterkunftId, date absente).

B. PORTES (clause 232, les onze controles verts, verifiees une a une par node scripts/v10/gardes/gate-sweep.mjs --tor)

unterkunftEntscheidungRepository = seriellesRepository("state:unterkunft_entscheidungen", {nurLesen:["liste"], wache: torWache("unterkunft")})
  liste() : lecture.
  entscheidungFesthalten(daten, akteur) : GOOD/WRONG ACTOR et LIVE RIGHT par torWache("unterkunft") en litteral ; CLOSED MONTH par monatSperrePruefen(entscheidungMonat(daten)) ; STALE par sSet ; DOUBLE CLICK par le refus du doublon (meme personne, meme Baustelle, meme debut, decision vivante) ; IDEMPOTENCE par id: rid() ; AUDIT par logEreignis aktion "unterkunft_entscheidung_festgehalten" ; NOTIFICATION par melde aux trois profils ; RUECKWEG par la porte soeur. MISSING REASON ohne (elle ne defait rien).
  daten : {mitarbeiterId, mitarbeiterName, baustelle, von, bis, wahl, angebotName, quelle, unterkunftId, kostenEuro, naechte, formel, annahmen[], gebucht, entschiedenVon, entschiedenAm, notiz}. gebucht reste null quand personne n a dit : aucune reservation automatique.
  entscheidungZuruecknehmen({id, grund, akteur}) : MISSING REASON par if (!clean(grund)) throw ; CLOSED MONTH ; DOUBLE CLICK par "nicht gefunden" puis "bereits zurueckgenommen" ; AUDIT aktion "unterkunft_entscheidung_zurueckgenommen" avec grund ; NOTIFICATION ; RUECKWEG ohne R0. Elle ne lit ni n ecrit UNTERKUNFT_VERTRAG_KEY : le contrat est preserve.
unterkunftEntscheidungRegelnRepository = seriellesRepository("state:unterkunft_entscheidung_regeln", {nurLesen:["lesen"], wache: torWache("unterkunft")})
  lesen() ; parameterSetzen(patch, akteur) : refuse un nombre non positif, un pourcentage hors 0..100, une fahrtRegel inconnue, un maxProNachtEuro non positif (vide autorise) ; un reglage identique repose ne raconte rien ; AUDIT aktion "unterkunft_entscheidung_regeln_geaendert".
UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER = ["unterkunft","verwaltung","einsatzleiter"].
Trois codes ajoutes a AKTION_LABEL (k1676) et traduits en cinq langues.
AUCUNE migration SQL : les deux cles sont des blobs state: servis par la couche de stockage existante.

C. COMPOSANTS ET PROPS

UnterkunftEntscheidung ({faelle=[], unterkuenfte=[], messen=null, toast, akteur="Verwaltung", geladen=true}) dans src/modules/unterkunft/components/UnterkunftEntscheidung.jsx.
  faelle[] : {mitarbeiterId, mitarbeiterName, baustelle, tage[], nachtSchicht, routeKm, routeMinuten, plzStufe, fahrtenProWoche, vorhandeneUnterkunft, freiePlaetze, heute}.
  unterkuenfte[] : {id, name} pour le choix « Eigene Unterkunft ».
  messen(fall) : mesure UN itineraire sur demande ; l ecran n appelle aucun reseau lui meme.
  Les six champs de l offre et le motif de reprise passent par GeduldigesFeld (clause 249) : aucune saisie ne refuse lettre par lettre.
UnterkunftBereich (inchange dans sa signature) : nouvel onglet « Entscheidung » en PREMIERE position, memo faelle construit depuis weeks/mitarbeiter/baustellenAdr/unterkuenfte/zuordnungen, et messen qui appelle distanceKm de src/lib/geo.js.

D. STRUCTURES DE src/legacy/App.jsx A CHANGER, LIGNE PAR LIGNE (je n y ai pas touche)

1. App.jsx:3986 a 3988, le site d appel <UnterkunftBereich mitarbeiter={data.stammdaten.mitarbeiter} baustellen={...} baustellenAdr={data.stammdaten.baustellenAdr||{}} weeks={data.weeks} toast={props.toast} akteur={DROLE_LABEL[drole]||"Verwaltung"} drole={drole}/>. AUCUN CHANGEMENT REQUIS : l ecran vit dans UnterkunftBereich et se nourrit des props deja passees. A revoir seulement si une de ces props est renommee.
2. App.jsx:2512, NAVG, groupe « UNTERKUNFT & FAHRTEN », entree ["unterkunft","Unterkunft",I.box]. AUCUN CHANGEMENT : le concept veut la decision comme premier ONGLET du module, pas comme entree de menu.
3. App.jsx:7276 a 7288, la colonne maison de l Einsatztabelle (stufeText puis uhTitel). A CHANGER SI le propriétaire veut que la colonne mene a la decision : quand stufe vaut "fehlt" ou "pruefung", ajouter dans la cellule un bouton qui appelle le meme setView("unterkunft") que le menu, avec son title qui dit pourquoi. C est le SEUL changement dont la decision a besoin dans App.jsx, et il est facultatif.
4. App.jsx:4784 et 4785, return maHausStatus({maStart:startVon(nmw), baustellenAdr:bAdr, regeln:ukRegeln}).stufe. AUCUN CHANGEMENT : maHausStatus reste la reponse rapide de la colonne. Si la colonne doit un jour montrer l URGENCE, importer entscheidungFuerMitarbeiter depuis ../modules/unterkunft/index.js plutot que recopier le calcul (lecon du numero 99, le quatrieme lecteur du meme fait).
5. App.jsx:243 a 248, la liste d import depuis ../modules/unterkunft/index.js. A ETENDRE seulement si le point 3 ou le point 4 est fait : ajouter entscheidungFuerMitarbeiter et, le cas echeant, unterkunftEntscheidungRepository. La facade les exporte deja.

E. ANCRES (data-anker, forme <zone>[.<geste>], prouvees peintes par le banc de rendu)

unterkunft-entscheidung ; .parameter ; .parameter.kandidatAbKm ; .parameter.kandidatAbMinuten ; .parameter.mindestTageInFolge ; .parameter.empfehlungAbErsparnisProzent ; .parameter.zimmerTeilenErlaubt ; .parameter.maxProNachtEuro ; .parameter.entscheidungsVorlaufTage ; .leer ; .liste ; .fall ; .fall.stand ; .fall.entfernung ; .fall.messen ; .fall.naechte ; .fall.fahrt ; .fall.unterkunft ; .fall.ersparnis ; .fall.dringlichkeit ; .fall.suche ; .fall.angebot.haus ; .fall.angebot.name ; .fall.angebot.quelle ; .fall.angebot.preis ; .fall.angebot.fix ; .fall.angebot.lokal ; .fall.angebot.storno ; .fall.wahl.unterkunft ; .fall.wahl.fahrt ; .fall.wahl.offen ; .fall.festhalten ; .fall.festgehalten ; .fall.grund ; .fall.zuordnen ; .fall.zuruecknehmen ; .fall.fehler.
Bloc de style : == ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG == dans src/styles.js, ferme par ---- fin ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG ----.

F. RECETTE (registre F7, a jouer sur ordinateur PUIS a 375 px, dans les deux themes)

1. Ouvrir Unterkunft. L onglet « Entscheidung » est le premier.
2. Ouvrir « Parameter » : les sept lignes portent « Vorschlag, von JOSAN zu bestaetigen » ; « Hoechstpreis pro Nacht » lit « kein Deckel, von JOSAN festzulegen ».
3. Sur un cas eloigne de cinq jours : la distance lit « unbekannt » avec la marque « geschaetzt » et la stufe PLZ ; presser « Entfernung berechnen » ; la distance passe a « berechnet ». Les nuits lisent « 5 Tage moins 1 egale 4 Naechte ». Les trajets repetes lisent leur formule et leurs hypotheses.
4. Saisir un prix par nuit, sortir du champ : le cout de l offre, l ecart et l economie apparaissent avec leurs formules ; l urgence lit « hoch » avec ses raisons et son « Entscheiden bis ».
5. Sur un cas proche d un jour : pastille « Kein Kandidat » (ou « pruefen » sans distance mesuree), aucune recommandation, aucune alerte.
6. Vider la regle de trajet par « Parameter » : tout ce qui touche a l argent lit « Regel fehlt », aucun montant.
7. Choisir « Unterkunft », choisir une maison dans « Eigene Unterkunft », presser « Entscheidung festhalten ». La carte montre la decision, sa source, son cout, qui a decide et quand. « Zuordnung anlegen » devient actif ; le presser ; verifier dans l onglet « Baustellen » que la Zuordnung existe SANS avoir retape la periode.
8. Presser « Zuruecknehmen » sans motif : le bouton est desactive et son title dit pourquoi. Saisir un motif, sortir du champ, presser : la decision est reprise ; verifier dans l onglet « Vertraege » que le contrat n a pas bouge.
9. Reposer la meme decision : la porte refuse le doublon et nomme le geste (« Erst zuruecknehmen »).
10. A 375 px : une colonne, en-tete colle, gestes en bas, 44 px, aucun defilement horizontal ; refaire en theme sombre.
11. Verlauf : les trois codes apparaissent, traduits, avec leur motif pour la reprise.

## Ce qui reste ouvert

1. L ATTERRISSAGE. Le concept dit « Unterkunft-Entscheidung entre dans Unterkunft comme premier onglet ». Je l ai mis en PREMIERE POSITION mais l ecran d arrivee reste l Uebersicht. Deplacer un atterrissage sans le dire ferait passer un choix pour une consequence : a le propriétaire de trancher. Une ligne a changer dans UnterkunftBereich.jsx (useState("uebersicht")).

2. LA DISTANCE « berechnet » SE PAIE D UN CLIC. Elle vient de distanceKm (src/lib/geo.js, Nominatim puis OSRM), un itineraire a la fois, sur demande, parce qu une liste de vingt cas declencherait vingt appels reseau a l ouverture. Le concept confie a Kraftstoff le « kilometrage par Einsatz pour le LNW et Unterkunft » (table du concept, ligne Kraftstoff, F7 et U13) : le jour ou ce kilometrage existe, le prop routeKm le lira et le clic disparait. Non fait ici, nomme.

3. LA DUREE EN MINUTES RESTE « unbekannt ». routeKm de src/lib/geo.js ne rend que des kilometres ; OSRM renvoie pourtant duration dans la meme reponse. C est une ligne a ajouter dans geo.js, qui appartient a qui tient geo et Kraftstoff. Tant qu elle manque, le seuil des 3 h 00 de la clause 224 ne peut pas se declencher seul : seuls les 400 km ouvrent l examen.

4. AUCUN SERVICE DE RECHERCHE EXTERNE N EST VERIFIE. sucheBasisUrl est vide par defaut ; l ecran montre alors la destination et les dates et dit « Kein geprueften Suchdienst hinterlegt, Link und Bedingungen zuerst pruefen ». Le concept exige la verification des liens ET des conditions avant de prereplir : je n ai verifie aucun prestataire, donc je n en ai nomme aucun. A JOSAN d en nommer un, et le parametre le prend.

5. LE PLAFOND PAR NUIT N EXISTE TOUJOURS PAS (clause 224 point 6). maxProNachtEuro reste null et se lit « kein Deckel, von JOSAN festzulegen ». Je n ai invente aucun chiffre.

6. LE PARTAGE DE CHAMBRE EST CALCULE MAIS PAS MONTRE. zimmerTeilenPruefen est ecrit, prouve et exporte, avec ses cinq refus nommes. L ecran ne pose pas encore la question, parce que le module n a ni chambres ni lits : le Konzept 07.08, regle 20, dit « pas un systeme hotelier », et le nombre de lits libres est global. Poser la question sans ce modele donnerait une reponse que rien ne fonde.

7. anreiseVorabend ET abreiseFolgetag sont des entrees de naechteRechnen, prouvees au banc, mais aucun champ de l ecran ne les nourrit encore : le plan ne dit pas qu une equipe arrive la veille. A decider avec le propriétaire ou cette information se saisit.

8. LES SEPT PARAMETRES NE SE REGLENT PAS ENCORE DEPUIS L ECRAN. Le panneau « Parameter » les MONTRE avec leur marque ; la porte parameterSetzen existe, est verte et est prouvee au banc, mais aucun formulaire ne l appelle. Je l ai laissee ainsi exprès : tant que JOSAN n a pas confirme les valeurs, un formulaire inviterait a les changer avant de les confirmer. Un geste « von JOSAN bestaetigen » est le prochain pas naturel.

9. LA PREUVE D ECRAN RESTE DUE. Aucun navigateur n a ete ouvert (interdiction de la mission). Les bancs mesurent la cascade et le HTML rendu, pas des pixels.

10. AUCUNE MIGRATION SQL n a ete ecrite ni jouee, sur aucun monde.

11. UN POINT DE CONCEPTION POUR LE PROPRIÉTAIRE : quand la decision choisit une offre EXTERNE (pas une de nos maisons), aucune Zuordnung ne se propose, donc ni le Wochenplan ni l affectation des couts ne bougent. Il faudrait d abord creer l Unterkunft par sa propre porte. Fabriquer une maison depuis une offre serait creer une maison que personne n a decidee : je ne l ai pas fait.

## Résumé

F2 est livre et commite dans le worktree, sur la branche worktree-wf_e0befa73-c6d-6, sha final deb48db9. Rien n a ete pousse, aucun navigateur ouvert, aucune migration SQL, src/legacy/App.jsx pas touche.

CE QUI EST FAIT. Le module Unterkunft ne repond plus par trois mots. Il repond, par salarie et par mission planifiee, avec un chiffre, sa formule, sa source et sa date. src/modules/unterkunft/entscheidung.js (neuf, 720 lignes, 30 exports) porte toute la regle : les entrees avec leur qualite de source (berechnet, geschaetzt pour l heuristique PLZ nommee comme telle, unbekannt), les jours consecutifs, les nuits d une Schicht de jour, d une Schicht de nuit et d une equipe qui change, la regle de trajet qui est Tankgeld OU cout kilometrique et jamais les deux, l etat « Regel fehlt », le cout de l offre avec ses quatre postes, l economie et son seuil, l urgence avec ses raisons et son delai de decision, le partage de chambre sous condition, et une recherche externe qui n a meme pas de parametre pour l adresse privee du salarie.

L ecran « Unterkunft-Entscheidung » entre comme premier onglet du module. Il montre le calcul plutot que son resultat : le chiffre, la formule dessous, la qualite de source a cote. Trois portes neuves passent les onze controles du Gate Sweep : entscheidungFesthalten, entscheidungZuruecknehmen avec motif obligatoire et contrat preserve, parameterSetzen. Rien ne se reserve : le champ gebucht reste null tant que personne n a rien dit, et la porte ne l ecrit jamais elle meme. La Zuordnung se remplit depuis la decision, par la porte existante du module, sans double saisie.

Les sept seuils de la clause 224 (400 km, 3 h 00, deux jours, 15 pour cent, chambre individuelle, delai de trois jours, plafond par nuit) portent chacun leur marque « Vorschlag, von JOSAN zu bestaetigen » et se lisent a l ecran. Le plafond par nuit n existe pas : l ecran ecrit « kein Deckel, von JOSAN festzulegen », jamais « dans le budget ».

LES PREUVES. 504 portes au Gate Sweep, 0 rouge. Deux bancs a deux etages, 51 verts : la recette du concept jouee cas par cas (mission eloignee de cinq jours egale dossier prioritaire auditable, mission proche d un jour egale pas d alerte, adresse ou tarif manquant egale pruefen sans verdict chiffre, logement deja reserve egale pas de doublon, annulation egale cout et urgence recalcules et contrat preserve), puis l ecran peint et mesure dans la cascade a 375 px et au bureau, dans les deux themes. Le module entier plus les gardes de style, de langue et du journal : 718 verts. Lint a zero. vite build EXIT=0. 69 chaines allemandes posees dans les cinq langues avec leurs signes, trois codes de journal dans AKTION_LABEL.

CE QUE LE BANC A TROUVE. Le banc de rendu a attrape un vrai defaut que la relecture n aurait pas vu : deux sorties anticipees de unterkunftKosten ne portaient pas deckelStand, l ecran lisait undefined et affirmait « innerhalb des Deckels » pour un dossier sans prix et sans plafond. Un inconnu montre comme un fait. Corrige, avec une quatrieme branche a l ecran et deux bancs qui la gardent.

CE QUI RESTE. Onze points nommes dans offen. Les trois qui comptent : la duree routiere en minutes manque encore dans src/lib/geo.js, donc le seuil des 3 h 00 ne se declenche pas seul ; aucun service de recherche externe n a ete verifie, donc l ecran montre les termes et dit pourquoi il n y a pas de lien ; l atterrissage du module reste l Uebersicht, la decision etant premiere en position seulement, et c est a le propriétaire de trancher. La preuve d ecran dans un vrai navigateur reste due.
