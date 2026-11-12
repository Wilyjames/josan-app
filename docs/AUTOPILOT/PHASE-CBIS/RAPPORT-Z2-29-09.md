# Rapport Z2 — worktree-wf_ed2436b2-185-6 — commit e101f984ebd5a6213252b676dec5860bf174d26e

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur.

## Fichiers
- src/modules/zeitbefund/zeiterfassung.js (NEUF, 611 l. — la moitie CALCULABLE de l ecran : quatre portes, lignes, filtres, groupes, gestes en masse prepares, clavier, obstacle de cloture, historique, deux sorties)
- src/modules/zeitbefund/components/Zeiterfassung.jsx (NEUF, 903 l. — l ecran, ses trois sous-composants Zeiterfassung / ZeiterfassungZeile / HistorieTafel)
- src/modules/zeitbefund/index.js (MODIFIE, +26 l. — la surface publique de Z2 ; le .jsx n y est PAS, et c est une decision : ce fichier est importe par les lecteurs de Z3 qui vivent hors navigateur)
- src/styles.js (MODIFIE, +161 l. — bloc == ANKER-Z2-ZEITERFASSUNG == ... ---- fin ANKER-Z2-ZEITERFASSUNG ----)
- src/i18n.auto.js (MODIFIE, +470 l. — 84 cles neuves x 5 langues, en trois lots commentes)
- src/modules/zeitbefund/__tests__/z2-schirm-vier-tueren-eine-wahrheit.test.js (NEUF, 643 l., 48 cas)
- src/modules/zeitbefund/__tests__/z2-gesten-wirken-im-magazin.test.js (NEUF, 337 l., 13 cas)
- src/modules/zeitbefund/__tests__/z2-rendu-bureau-und-telefon.test.js (NEUF, 400 l., 25 cas)

## Bancs
MES BANCS (npx vitest run src/modules/zeitbefund/__tests__/) : 6 fichiers, 156 verts, 0 rouge. Trois sont neufs, a deux etages, sur un monde INVENTE (chantier « Z2-PRUEFSTAND Gleis 7 » et « Gleis 9 », semaine du 21.09.2026, noms de fantaisie, aucune donnee personnelle) ; les trois de Z1 restent verts sans avoir ete touches.

① z2-schirm-vier-tueren-eine-wahrheit (48 cas, etage UNITE) — ce que l ecran DECIDE, sans rendre un pixel. Les quatre portes montrent les memes lignes et les memes faits, seule la vue sakra est bornee (son equipe, son jour) et se TAIT en nommant son obstacle quand l equipe ou le jour manque. « null n est pas [] » traverse les neuf services (zeilenAus, filtern, zaehler, filterWerte, gruppieren, flachAusGruppen, abschlussHindernis, fuerNachweis, fuerLnwVorbereitung), avec le temoin positif de la liste vide. Les sept filtres, leur cumul (deux marques RESSERRENT), et chaque compteur egale ce que sa marque retiendrait SEULE. Les groupes par chantier puis Kasten-jour. L ecart « +0:40 » vient de differenz.js, et l inconnu rend null, jamais « ±0:00 ». Le clavier : fleches, Entree, Echap, Home/End, et les quatre bords qui butent. La cloture nomme les personnes, triees et sans doublon. Les quatre gestes en masse : ce qu ils ecriraient ET ce qu ils sautent, avec le motif de chaque saut. Les deux sorties. Le fil de Klaerung MONTRE avec son statut tel que son module l ecrit (« abgeschlossen » n est pas une question en attente). Le refus de la cloture : cinq causes distinctes, une cle plus les noms A COTE.

② z2-gesten-wirken-im-magazin (13 cas, etage CHAINE) — ce que l ecran FAIT, mesure dans le magasin par un faux serveur (MEM), jamais par le clic. La chaine entiere est jouee : magasins → adaptateur → lignes → geste prepare → commande de Z1 → magasins → lignes RELUES. « Tous presents » n ecrit que la ligne muette et laisse intacts l horodatage de la presence et le motif de l absence qualifiee. « Heures du plan » pose le canal nach_plan sur chaque valeur, refuse sans confirmation explicite (et rien n est pose), et n ecrase pas la mesure de 14:40. Le chemin de retour reprend les deux posees et NOMME la mesure qu il ne retire pas ; sans motif il refuse. Le constat de Kasten passe par la porte de la Durchfuehrung, qui garde son domaine (un lnb est refuse, rien n est pose). Mois clos : chaque geste refuse et chaque saut porte son motif. L obstacle de cloture tombe une fois tout rempli, et l absence motivee de Tomasz n est pas comptee comme un trou.

③ z2-rendu-bureau-und-telefon (25 cas, cascade hors ligne + lecture du JSX) — le bloc de styles est borne par ses deux ancres, rend ZERO couleur litterale, ZERO !important, ZERO outline:none, ZERO degrade et ZERO declaration de jeton (que des citations, plus de 50). A 375 px : le tableau se replie en cartes (tr en display:block), le thead sort du flux avec son clip-path, chaque cellule porte son data-label, .ze-f / .ze-mini / .ze-inp mesurent 44 px, les zones sures sont citees et aucune largeur fixe en px ne subsiste. A 1280 px le tableau reste un tableau. Largeur de lecture 76ch, focus visible sur .ze-f et .ze-zeit dans les DEUX themes, toute transition cite un jeton --tr, aucun contenu n apparait au seul survol. 52 ancres, toutes uniques, couvrant chaque zone et chaque geste. Tout bouton qui porte disabled porte un title qui l explique, tout title conditionnel finit par "". L ecran est IMPORTE pour de vrai (au niveau du fichier, jamais dans un it()) : son graphe de modules resout. Chaque garde porte son temoin positif.

GARDES DE LA MAISON, relancees parce que j ai touche styles.js et i18n.auto.js : charte4b.sweep-29-09, p0.design-premium, design.kein-backtick-in-styles, design.klassen-existieren, design.schrift-einheitlich, i18n.doublons, i18n.coverage, i18n.logik, audit-sprache-schluessel → 15 fichiers, 292 verts, 0 rouge.

design.klassen-existieren a TROUVE un vrai defaut au premier passage (.ze-plan citee et declaree nulle part) : neuf classes manquaient, elles sont posees et portent chacune une regle reelle (les parts de colonne au bureau, en POUR CENT et jamais en pixels).

LINT : npx eslint src/modules/zeitbefund/ src/styles.js src/i18n.auto.js → 0 erreur, 0 avertissement.
GATE SWEEP : node scripts/v10/gardes/gate-sweep.mjs --rot → code 0 ; le balayage complet compte 499 portes, 3018 verts, 0 rouge. Je n ai ecrit AUCUNE porte de repository : l ecran n appelle que les onze portes de Z1, et il n y a dans le composant ni sSet, ni sGet, ni sSeriell, ni localStorage.
JAMAIS LANCE : la suite complete. Aucun navigateur ouvert. Aucune migration SQL. Aucun push.

## API, structures JSX à changer, ancres et recettes
L ECRAN, ET SON CHEMIN D IMPORT
  import Zeiterfassung from "../modules/zeitbefund/components/Zeiterfassung.jsx";
Il n est PAS dans index.js, et c est une decision : index.js est importe par les lecteurs de Z3 (lib/lohn.js, ln/klaerung.js), qui tournent aussi hors navigateur — bancs, scripts, fabrication de PDF. Y exporter un .jsx tirerait React dans tout ce graphe. index.js exporte en revanche toute la logique pure de Z2 (voir plus bas).

LES PROPS — { week | wochen + monat, drole, schreibRechte, sicht }
  week=null | wochen=null   la semaine, ou la LISTE des semaines du mois. L une des deux.
  monat=""                  "AAAA-MM". Filtre les journees et commande la cloture.
  drole="" schreibRechte=null   la matrice, telle quelle. UNE entree : "zeitbefund".
  sicht="durchfuehrung"|"ln"|"lohn"|"sakra"
  anwesen ist durchfuehrung antraege conf   les quatre magasins + state:conf2, tels que l hote les tient.
  zeitbefunde=null          une liste DEJA composee : court-circuite la recomposition (banc, integrateur).
  klaerungen=null           klaerungRepository.liste(). null = pas lue, et l ecran l ECRIT.
  heute="" eigenesTeam=""   requis par la vue sakra, sinon elle se tait en nommant son obstacle.
  onExport(ziel, daten)     ziel = "nachweis" | "lnw". Sans lui, les deux boutons refusent en le disant.
  onMonatAbschliessen(monat) sans lui, le bouton refuse en le disant.
  onKlaerung({weekTag,bi,tag,name}) ouvre le fil EXISTANT. Sans lui, le bouton refuse en le disant.
  toast

CE QUE L INTEGRATEUR (Z4) DOIT CHANGER DANS src/legacy/App.jsx — je n y ai pas touche
  1. l. 110 : ajouter l import de Zeiterfassung a cote de celui de DurchfuehrungBoard.
  2. l. 3837, bloc {view==="durchfuehrung"&&(week?<DurchfuehrungBoard .../>...)} : y AJOUTER
     Zeiterfassung sous l entree « Durchfuehrung » (KOMMUNIKATION). Rien n est retire ni renomme
     (menus sacres, n°60) : le board garde sa place.
  3. DEUX VALEURS QUE L HOTE NE TIENT PAS EN ETAT REACT NOMME, et c est le seul travail de
     plomberie reel : state:durchfuehrung est charge en variable locale vDf (l. 1057) et
     state:conf2 passe par conf2Geladen (l. 728). Z4 doit les lever en etat (comme anwesen
     l. 745, ist l. 1414, antraege l. 718) ou les donner a l ecran par useQuery sur DURCH_QK.
     Les passer en `undefined` n est PAS neutre : voir la regle des quatre silences ci-dessous.
  4. src/modules/ln/components/LnManagementView.jsx l. 1092 (<PraesenzKontrolle .../>) : l onglet
     « Praesenz » ouvre le MEME composant avec sicht="ln".
  5. le Lohn-Monat avec sicht="lohn", « Abwesenheiten » avec sicht="lohn", la Sakra-Mappe avec
     sicht="sakra" + heute={isoDay(new Date())} + eigenesTeam={<sa baustelle>}.
  6. setAnwesen / mutiereAnwesen / setIst d App.jsx : leur passage par les commandes de Z1
     appartient a Z4 (je ne les ai pas touches).

LES ONZE PORTES DE Z1 QUE L ECRAN APPELLE — je n en ai ecrit AUCUNE
  melden (vue sakra), qualifizieren, istSetzen, durchfuehrungSetzen, abwesenheitEintragen,
  korrigieren, kastenNachPlan, et les quatre retours qualifizierungZuruecknehmen,
  abwesenheitZuruecknehmen, kastenNachPlanZuruecknehmen, list. Elles etaient deja vertes au
  Gate Sweep et le restent.

LA LOGIQUE PURE, EXPORTEE PAR src/modules/zeitbefund/index.js
  SICHTEN, SICHT_REGEL, sichtRegel, sichtHindernis
  zeilenAus, filtern, zaehler, filterWerte, gruppieren, flachAusGruppen
  FILTER_MARKEN, FILTER_MARKE_IDS, SPALTEN, zellId, zellTeile, tastenZiel
  kastenAnwesendAuftrag, kastenNachPlanAuftrag, kastenDurchfuehrungAuftrag
  abschlussHindernis, abschlussSperrGrund, historieVon, baustelleVon
  ABSCHLUSS_OHNE_ZIEL, ABSCHLUSS_OHNE_MONAT, ABSCHLUSS_UNGEMESSEN, ABSCHLUSS_NOCH_OFFEN,
  ABSCHLUSS_OHNE_RECHT
  fuerNachweis(zeitbefunde,{monat}) → { monat, personen:[{name,maId,tage,fehlt}], ist, vollstaendig }
  fuerLnwVorbereitung(zeitbefunde) → { ist, offen, nichtFreigegeben } — la carte `ist` est celle que
  lnwZeile lit par ist[e.id] (lib/lnw.js), et `nichtFreigegeben` nomme les releves sans marque « ok »,
  qui sinon retomberaient sur le PLAN en silence.

LA REGLE DES QUATRE SILENCES, a lire avant de cabler : un magasin absent se lit « offen » (regle ②
de Z1, correcte) ; les QUATRE absents a la fois rendent `null`, et l ecran ecrit alors
« nicht gemessen », pas une grille de « offen ». Passer les quatre en null pendant le chargement
est donc juste ; leur passer {} serait affirmer que personne n a ete vu.

LES 52 ANCRES, POUR LE REGISTRE F7 (toutes uniques, mesurees par le banc)
  zone : ze-schirm, ze-kopf, ze-filter, ze-gitter, ze-gruppe, ze-kasten, ze-zeile, ze-unten,
    ze-historie-tafel, ze-meldung, ze-detail
  entete : ze-export-nachweis, ze-export-lnw, ze-abschluss
  filtres : ze-filter-vor_abschluss, ze-filter-ohne_befund, ze-filter-abweichung,
    ze-filter-klaerung (les quatre marques), ze-filter-baustelle, ze-filter-person, ze-filter-kanal
  Kasten : ze-alle-anwesend, ze-nach-plan, ze-kasten-durchgefuehrt
  ligne : ze-ist-von, ze-ist-bis, ze-ist-speichern, ze-praesenz-wahl, ze-praesenz-grund,
    ze-durch-wahl, ze-durch-grund, ze-historie, ze-korrektur, ze-klaerung, ze-klaerung-n,
    ze-zelle-schliessen, ze-kanal, ze-ohne-befund
  pastilles : ze-chip-praesenz, ze-chip-durchfuehrung, ze-chip-abweichung, ze-chip-abwesenheit,
    ze-chip-korrekturen
  bas d ecran : ze-abwesenheit, ze-ruecknahme
  panneau : ze-historie-zu, ze-klaerung-liste, ze-detail-quelle, ze-detail-ohne-quelle
  vides et inconnus : ze-leer-sicht, ze-leer-ungemessen, ze-leer-filter, ze-zusatz-fehlt,
    ze-journal-ungemessen, ze-klaerung-ungemessen

LES RECETTES (les gestes, puis ce qui doit se LIRE)
  U-ZE-01 vue durchfuehrung, la grille. Ouvrir l entree « Durchfuehrung » sur une semaine ayant
    deux chantiers. LIRE : un ze-gruppe par chantier, le groupe « Ohne Baustelle (Abwesenheit) »
    EN DERNIER, un ze-kasten par jour, et sur chaque ze-zeile le plan a cote du reel plus
    ze-chip-abweichung en clair (« +0:40 »). Une ligne sans heures reelles porte
    « nicht gemessen », jamais « ±0:00 ».
  U-ZE-02 la pastille, jamais le bouton. Passer ze-praesenz-wahl de « offen » a « abwesend ».
    LIRE : ze-chip-praesenz passe de slate a red, et ze-ohne-befund apparait
    (« Abwesend ohne Grund ist kein Befund. »). Le bouton d a cote ne change pas de couleur.
  U-ZE-03 tous presents. Sur un Kasten ou une ligne est muette, une presente et une absente
    qualifiee, cliquer ze-alle-anwesend puis confirmer. LIRE : la confirmation nomme
    « Betroffen: 1 » et « Uebersprungen » avec les deux noms et leur motif ; apres coup, seule la
    ligne muette a change, l horodatage de la presente et le motif de l absente sont intacts.
  U-ZE-04 heures du plan. Cliquer ze-nach-plan. LIRE : la confirmation dit que c est une DECISION
    et nomme la source « nach Plan » ; apres coup, la ligne deja saisie est nommee dans
    « Uebersprungen » et ses heures n ont pas bouge. Ouvrir ze-historie sur une ligne posee :
    la provenance dit « Nach Plan ».
  U-ZE-05 annulation dans la session. Apres U-ZE-04, cliquer ze-ruecknahme, laisser le motif VIDE.
    LIRE : « Eine Ruecknahme braucht einen Grund. » et rien n est retire. Recommencer avec un
    motif : seules les heures posees « nach Plan » partent, la mesure saisie reste et son nom
    apparait dans les sautees.
  U-ZE-06 cloture qui refuse en nommant. Cliquer ze-abschluss sur un mois incomplet.
    LIRE : le bouton est desactive et son title dit « Noch offen: <les noms> ». Sans mois choisi :
    « Ohne Monat gibt es nichts abzuschliessen — den Monat waehlen. » Sans destination :
    « Dieser Schirm ist ohne Ziel eingebunden — der Abschluss liegt woanders. »
  U-ZE-07 clavier. Cliquer une cellule, puis Fleche bas, Fleche droite, Entree, Echap.
    LIRE : le focus descend d une ligne en gardant la colonne, passe a la colonne suivante sans
    quitter la ligne, Entree ouvre ze-detail avec la provenance de la colonne, Echap le referme.
    Dans un champ d heure, les fleches deplacent le CURSEUR et pas le regard.
  U-ZE-08 vue sakra. Ouvrir la Sakra-Mappe. LIRE : seules les lignes de SON chantier et du JOUR ;
    le champ de motif n apparait pas (le Sakra signale, il ne qualifie pas). Sans equipe connue :
    ze-leer-sicht avec « Ohne bekanntes Team zeigt diese Ansicht nichts… ».
  U-ZE-09 les trois vides ne se confondent pas. Aucune semaine → ze-leer-ungemessen
    (« Noch nicht gemessen. »). Tous les filtres actifs → ze-leer-filter
    (« Die Filter schliessen alles aus — einen davon loesen. »). Vue impossible → ze-leer-sicht.
  U-ZE-10 la case et son passe. Cliquer ze-historie. LIRE : quatre sections — Herkunft (qui, quand,
    par quel canal), Korrekturen, Klaerung (les fils avec leur statut, « offen » en ambre, la
    reponse en dessous), Journal. Chacune dit « nicht gemessen » quand elle n a pas ete lue, et
    jamais « keine ».
  U-ZE-11 telephone, 375 px. LIRE : une personne par carte, chaque valeur precedee de son
    intitule, aucun defilement horizontal, filtres colles en haut, ze-abwesenheit et
    ze-ruecknahme colles en bas au pouce, chaque cible a 44 px.
  U-ZE-12 les deux sorties. Cliquer ze-export-nachweis puis ze-export-lnw. LIRE : « Uebergeben. »
    et, sans hote, le title « Dieser Schirm ist ohne Ziel eingebunden — es gibt nichts zu
    uebergeben. »

## Ouvert
1. LA PREUVE D ECRAN RESTE DUE, et c est la seule chose que ce lot ne prouve pas. Un banc ne rend aucun pixel, ne connait pas la largeur d un glyphe et ne sait pas si un texte tient dans sa boite. Les douze recettes U-ZE-01 a U-ZE-12 sont ecrites pour etre jouees a 375, 768 et 1280 px, en clair et en sombre, au sweep premium de P4.

2. DEUX VALEURS A LEVER DANS App.jsx (travail de Z4, chiffre et localise) : state:durchfuehrung est charge en variable locale vDf (l. 1057) et state:conf2 passe par conf2Geladen (l. 728) ; ni l un ni l autre n est un etat React nomme, alors que anwesen, ist et antraege le sont. Sans eux, l ecran voit le constat et la promesse comme muets — ce qui est honnete mais appauvri. Je n ai pas touche App.jsx.

3. LE FIL DE KLAERUNG EST LU, PAS ECRIT. L ecran MONTRE les questions et les reponses dans la case (section Klaerung du panneau, avec le statut tel que modules/ln/klaerung.js l ecrit) et remet la reference a son hote par onKlaerung. Poser une question ou y repondre reste chez son module : une seconde porte d ecriture en ferait une seconde verite.

4. LA DURCHFUEHRUNG N A PAS DE CHEMIN DE RETOUR DANS Z1, et l ecran le dit au lieu de le contourner : son constat n est donc pas dans la pile d annulation de la session. L ajouter demanderait une porte soeur chez Z1 ou chez la Durchfuehrung — decision de conception, pas de correction ; je la laisse a le propriétaire.

5. LA SAISIE D UNE ABSENCE SUR UNE PERIODE passe par une seule ligne « Name; Art; von; bis », parce que frage() ne porte qu un champ. Ce qui manque est nomme avant la porte (« Es fehlt: Art, bis »), et la porte refuse de son cote. Un vrai formulaire demanderait une modale propre — a faire quand la maison en aura une pour ce cas.

6. CLAUSE 241, LA CLOCHE D UNE SCHICHT VERS L « abgerechnet als » (phase W, en parallele) : je ne l ai pas croisee. L ecran n envoie AUCUNE cloche lui-meme ; la seule qui parte pendant ses gestes est celle de zeitbefundRepository.melden (« Anwesenheit gemeldet — bitte qualifizieren », vers dispo:einsatzleiter), qui appartient a Z1 et que je n ai pas touchee. Rien de ce lot ne touche le chemin de l « abgerechnet als ».

7. CLAUSES 233 A 241, les manuels du Leistungsnachweis : lus sur ma tete (commit 3fd8085b). Rien de ce lot ne les concerne — la Zeiterfassung ne fabrique pas de Nachweis, elle remet ses journees par fuerNachweis et fuerLnwVorbereitung, et elle NOMME ce qui manque au lieu de le combler.

8. LE CUMUL DES FILTRES EST UN « ET », pas un « ou » : deux marques actives resserrent. C est dit dans le code, dans le banc et dans la recette ; si le propriétaire veut un « ou », c est une ligne dans MARKE_PRUEFUNG.

9. RIEN N A ETE POUSSE. Aucune migration SQL n a ete ecrite ni appliquee (l update 17 a deja la sienne, celle de Z1, que je n ai pas touchee). Le worktree est propre, trois commits au-dessus de 3fd8085b.

## Résumé
Z2 est livre : l ecran Zeiterfassung, avec tous ses outils, plus la moitie calculable qui le rend mesurable sans navigateur. 3 551 lignes ajoutees, zero retiree — aucun garde existant n a ete affaibli, aucun ecran retire, aucun menu renomme.

CE QU IL RESOUT. Cinq ecrans saisissaient la meme journee du meme homme, chacun avec sa propre idee de ce qu est « absent ». Z1 avait pose les sept commandes et aucune porte pour les jouer. Cet ecran est cette porte : la MEME donnee sous quatre vues (durchfuehrung, ln, lohn, sakra), la MEME entree de matrice « zeitbefund », les MEMES commandes. Seule la vue sakra est bornee — sa propre equipe, le jour meme — parce que la clause 226 le dit, et elle se TAIT en nommant son obstacle quand l equipe ou le jour manque, au lieu de montrer la journee d un autre.

TOUT CE QUE LA MISSION NOMME EST LA : grille semaine ou mois par chantier et par Kasten-jour, plan a cote du reel, ecart en clair par differenz.js, pastilles d etat, les sept filtres, les quatre gestes en masse avec confirmation explicite pour « nach Plan », clavier (fleches, Entree, Echap, Home/End), telephone une colonne (une personne par carte), historique par case, annulation dans la session par les portes soeurs, fil de Klaerung montre dans la case, cloture qui refuse en NOMMANT les personnes, et les deux sorties vers le Nachweis et la LNW-Vorbereitung.

LA DECISION QUI STRUCTURE LE LOT : tout ce que l ecran DECIDE vit en fonctions pures (zeiterfassung.js, 611 l.), et le composant ne garde que ce qu un banc ne peut pas prouver. C est ce qui permet a 61 cas de mesurer l ecran sans rendre un pixel, et aux 13 autres de mesurer ses gestes dans le magasin — jamais par le clic.

TROIS REGLES TRAVERSENT LE CODE ET LES BANCS. « null n est pas [] » : chaque service rend null pour null, et l ecran ecrit « nicht gemessen » la ou un autre aurait ecrit « keine » ; les quatre magasins tous absents ne donnent pas une grille de « offen ». Un geste en masse NOMME ce qu il saute et pourquoi : il ne retourne aucune qualification deja posee et n ecrase aucune mesure. Un statut se lit dans sa pastille, jamais dans la couleur d un bouton, et le bloc de styles ne peint aucun bouton selon un etat.

CE QUE LA RELECTURE A TROUVE, et qui est corrige : quatre silences rendus comme des faits (les quatre magasins muets, l export sans destination, la cloture sans mois qui remettait null a son hote, l absence incomplete partie a la porte sans dire laquelle des quatre parties manquait) et un refus ecrit deux fois — dans le disabled et dans le title du bouton de cloture. Ce refus vit maintenant dans une seule expression pure a cinq causes, qui rend une CLE plus les NOMS a cote, parce qu une cle qui porte un nom ne se traduit pas. Le banc design.klassen-existieren a de son cote trouve un vrai defaut : .ze-plan etait citee et declaree nulle part.

VERTS : 156 sur les six bancs du module, 292 avec les gardes de la charte 4B, de P0, des classes, de l accent grave, de la typographie et des cinq langues ; eslint a zero sur les trois fichiers touches ; gate-sweep --rot a zero sur 499 portes ; le bloc ANKER-Z2-ZEITERFASSUNG rend zero couleur litterale, zero !important, zero outline:none, zero degrade et zero declaration de jeton ; 84 cles neuves manquent dans zero langue sur cinq.

Rien n a ete pousse, App.jsx n a pas ete touche, aucune migration n a ete appliquee, aucun navigateur ouvert.
