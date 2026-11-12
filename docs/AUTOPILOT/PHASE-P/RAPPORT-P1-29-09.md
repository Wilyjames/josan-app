# Rapport P1 — worktree-wf_ed2436b2-185-1 — commit 5231a4ccd61028ba10689e442f72e895e186f833

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur (P5).

## Fichiers
- src/styles.js
- src/i18n.auto.js
- src/modules/einsatzsteuerung/components/ImportVorschau.jsx
- src/modules/einsatzsteuerung/components/SchichtDetail.jsx
- src/__tests__/p1.schirme-premium.test.js
- src/__tests__/p1.schirme-rendu.test.js
- src/modules/phasec/__tests__/c5-die-kette-der-integration.test.js

## Bancs
310 cas verts, aucun rouge, lint a zero (eslint sur les sept fichiers touches, sortie vide).

BANCS DE P1 (92 cas)
· src/__tests__/p1.schirme-premium.test.js — 65 cas. Le banc de la FEUILLE, resolveur de cascade hors ligne, aux deux largeurs (375 et 1280) et dans les deux themes. Repris du predecesseur (55 cas) et augmente de dix : les huit mesures des sept classes muettes plus .iv-fehler, la garde de la prose hors commentaire et son temoin, le compte exact des quatre phrases du motif de refus.
· src/__tests__/p1.schirme-rendu.test.js — 27 cas, NEUF. Le banc de RENDU : il resout les deux composants par renderToStaticMarkup au bureau et a 375 px et confronte leur sortie a la feuille. Quatre familles : le modificateur de telephone reellement pose sous 430 px, les ancres de la clause 232, les quatre etats de l Import-Vorschau et les cinq du Schicht-Detail, et la confrontation classe emise contre classe declaree.

BANCS VOISINS REJOUES SUR CETTE TETE (218 cas, 13 fichiers, tous verts)
b2-die-zwei-schirme-des-zusatzes, b4-der-schirm-ruft-die-drei-tueren-der-phase-b, c5-die-kette-der-integration, charte4b.sweep-29-09, design.kein-backtick-in-styles, design.klassen-existieren, design.kontrast-kopfzeile, design.schrift-einheitlich, design.sektionen-koerper, p0.design-premium, audit-knopf-ohne-grund, audit-sprache-schluessel, messung-k1843-k1844-cascade-css-corrections.

GATE SWEEP (clause 232)
node scripts/v10/gardes/gate-sweep.mjs : 499 portes, 3 018 verts, 0 ROUGE. node scripts/v10/gardes/gate-sweep.mjs --rot : sortie vide. P1 n ecrit aucune porte de repository ; c est une confirmation que rien de ce lot ne rougit le sweep, pas une contribution a son compte.

CE QUE LES BANCS NE PEUVENT PAS DIRE
Aucun navigateur n a ete ouvert. Le banc de cascade resout la feuille, le banc de rendu resout les composants : tous deux lisent des valeurs et des structures, jamais une geometrie peinte. Le plafond de 105 !important de la maison ne monte pas (105 exactement, hors commentaires). Aucune couleur en dur, aucun degrade, aucune ombre ecrite a la main, aucun jeton declare ni renomme dans le bloc P1. Parite i18n verifiee : 7 761 clefs dans chacune des cinq langues.

## API, structures JSX à changer, ancres et recettes
A · PORTES DE REPOSITORY : AUCUNE. P1 est un lot de rendu. Les deux ecrans n ecrivent rien : SchichtDetail rend zNeu a son appelant par onAendern, ImportVorschau rend la selection par onBestaetigen. Les onze controles du Gate Sweep ne s appliquent donc a aucune ligne de ce lot, et le sweep reste a zero rouge.

B · CONTRAT NEUF DES COMPOSANTS (a passer par l integrateur)
ImportVorschau recoit deux proprietes de plus, toutes deux facultatives et sans effet si elles manquent :
  · laedt (booleen, defaut false) : la lecture est en vol. Rend le squelette de P0.
  · fehler (chaine, defaut "") : la lecture a eu lieu et a echoue. Le motif est montre tel quel. Une chaine faite d espaces ne compte pas.
Dans les deux cas, plus le cas ergebnis nul, la porte « Import bestätigen » est FERMEE et son title porte le motif. C est un refus AJOUTE a darfBestaetigen de zusatz.js, jamais un assouplissement.

C · STRUCTURES JSX D App.jsx A CHANGER (src/legacy/App.jsx, non touche par moi)

C1 · LA PLUS IMPORTANTE, ligne 2290. L hote de l Import-Vorschau ecrit :
  ergebnis={(dispoVorschau.ergebnis&&dispoVorschau.ergebnis.wochen||[]).map(...)}
Ce « ||[] » aplatit une lecture absente ou sans wochen en tableau vide. L ecran ne peut donc JAMAIS atteindre son etat « noch nicht gelesen » depuis App.jsx : il redira « Nichts zu importieren — die gewählten Wochen enthalten keine einzige Zelle », c est a dire une phrase de fait sur un classeur qu il n a pas lu. Forme juste : un ternaire qui rend null quand wochen manque, et le tableau seulement quand il existe. Tant que cette ligne n est pas changee, les quatre etats de l ecran n en valent que trois a l usage.

C2 · ligne 1895, dans le chemin d import. setDispoVorschau({ergebnis:dispoLesen(wb,{von,bis}),...}) : entourer dispoLesen d un try/catch, ouvrir l ecran AVANT la lecture avec laedt vrai, puis passer fehler={e.message} en cas d echec. Aujourd hui un classeur illisible ne montre rien du tout.

C3 · ligne 6812, la bande de Zusatz de la cellule du Wochenplan. <button className="linkbtn" style={{marginLeft:"auto"}}> : RETIRER le style en ligne. Les deux regles qui le remplacent sont deja ecrites et mesurees : .k2-zusatz .linkbtn{margin-left:auto} au bureau, margin-left:0 + width:100% + min-height:var(--tap) sous 430 px. Un style en ligne l emporte sur toute regle de feuille qui ne crie pas, et le bloc P1 ne crie jamais : tant que l attribut est la, le lien ne descend pas au pouce sur telephone.

C4 · ligne 7397, la table de Material. <table className="k2-team k2-mat"> n est PAS une .tbl, donc la regle normee de P0 (.tbl td.num, .tbl th.num) ne l atteint pas : les en-tetes Menge, Einheit et Box restent a gauche pendant que les champs sont a droite. Deux gestes possibles, un seul suffit : soit ajouter tbl a la className, soit porter className="num" sur les trois <th> et les trois <td> concernes — .k2-mat td.num et .k2-mat th.num sont deja ecrites et attendent.

C5 · ligne 14078, la table des Kombinationen. Elle EST une .tbl : il suffit d ajouter className="num" au <th>{tt("Code")}</th> et au <td> de l input de code pour que la colonne de codes s aligne a droite en chiffres tabulaires.

D · ANCRES LIVREES (clause 232), mesurees par le banc de rendu

SCHICHT-DETAIL — 45 ancres rendues, plus 6 conditionnelles.
Zones (10) : schicht-detail · .kopf · .phasec · .badges · .kontakte · .hinweise · .eigentum · .einweisung · .arbeit · .bemerkungen.
Gestes et sous-zones : .kopf.schliessen · .phasec.checkliste · .phasec.kontrolle · .kontakte.leer · .kontakte.zeile · .kontakte.neu · .kontakte.hinzufuegen · .kontakte.entfernen · .hinweise.leer · .hinweise.zeile · .hinweise.neu · .hinweise.neu.kritisch · .hinweise.hinzufuegen · .hinweise.bestaetigen · .hinweise.kopieren · .hinweise.entfernen · .eigentum.zeile · .eigentum.wahl.josan · .eigentum.wahl.fremd · .eigentum.wahl.unbekannt · .eigentum.firma · .einweisung.pflicht · .einweisung.pflicht.umschalten · .einweisung.status · .einweisung.neu · .einweisung.wahl.zu_tun · .wahl.geplant · .wahl.erfolgt · .wahl.unterschrift_ausstehend · .wahl.nachweis_erhalten · .arbeit.feld · .bemerkungen.leer · .bemerkungen.zeile · .bemerkungen.neu · .bemerkungen.hinzufuegen.
Conditionnelles (n apparaissent que sous leur etat) : schicht-detail.fehler, .phasec.fehler, .hinweise.kopie, .hinweise.kopie.tag, .hinweise.kopie.bestaetigen, .hinweise.kopie.abbrechen.
Valeurs de donnees a cote, jamais dans l ancre : data-hinweis, data-feld, data-tag, data-badge.

IMPORT-VORSCHAU — 23 ancres rendues, plus 1 conditionnelle.
Zones (6) : import-vorschau · .kopf · .summe · .unbekannt · .doppelt · .fuss.
Etats (4) : .fehler · .laedt · .ungelesen · .leer.
Gestes : .fuss.bestaetigen · .fuss.abbrechen · .fuss.warnung · .unbekannt.zeile · .doppelt.zeile · .doppelt.leer · .unbekannt.ziel.kontakt · .ziel.hinweis · .ziel.bemerkung · .ziel.artDerArbeit · .ziel.sipla · .ziel.unterlagen · .ziel.ignorieren.
Conditionnelle : .unbekannt.leer (lecture faite et aucune cellule inconnue).

REGLE DES ANCRES, mesuree par le banc : minuscule initiale, ni chiffre, ni lettre allemande, ni espace, ni mot traduit. Le souligne est admis nommement, parce qu il vient du jeton du domaine (zu_tun, nachweis_erhalten) et non d un texte : une ancre qui citerait « Zu tun » ne survivrait pas au premier lecteur turc.

ANCRES A POSER PAR L INTEGRATEUR sur les trois ecrans d App.jsx (proposition, meme grammaire) :
  · cellule du Wochenplan : wochenplan.zelle.zusatz sur le div .k2-strip.k2-zusatz (l.6800), .zusatz.leer sur le span .fns, .zusatz.detail sur le linkbtn (l.6812), data-badge sur chacune des six pastilles ;
  · Material : wochenplan.material sur la table (l.7397), .material.zeile sur chaque tr, .material.name/.menge/.einheit/.box/.status/.standort sur les six champs, .material.loeschen sur edp-del, .material.hinzufuegen sur btn-addp ;
  · Kombinationen : stammdaten.kombinationen sur la table (l.14078), .zeile sur chaque tr, .code/.kuerzel/.erste/.zweite/.aktiv/.gueltigab/.verdikt, .entfernen sur edp-del (l.14117), .hinzufuegen sur le bouton (l.14123).

E · RECETTES (les gestes, et ce qui doit se lire) — a enregistrer au registre des 191 pages (F7), avec source seconde declaree puisque ces ecrans sont nes apres l Abbildung du 05.09

SCHICHT-DETAIL
R-SD-1 Ouvrir le panneau depuis une cellule du Wochenplan. LIRE : schicht-detail.kopf porte le jour et le nom du Kasten ; schicht-detail.badges montre une pastille par famille renseignee. Sous 430 px la section porte « sd sd-telefon », l en-tete reste colle en haut pendant le defilement, et aucun defilement horizontal n apparait.
R-SD-2 Ajouter un contact : saisir un nom dans schicht-detail.kontakte.neu, cliquer schicht-detail.kontakte.hinzufuegen. LIRE : une schicht-detail.kontakte.zeile de plus, avec sa pastille de portee et « Von Hand ». AVANT la saisie le bouton est desactive et son title dit « Ein Kontakt braucht mindestens einen Namen oder eine Telefonnummer. »
R-SD-3 Consigne critique : cliquer schicht-detail.hinweise.neu.kritisch, saisir un texte, cliquer .hinweise.hinzufuegen. LIRE : la ligne porte la pastille rouge « Kritisch ». Bouton desactive sans texte, title « Ein Hinweis braucht einen Text. »
R-SD-4 Confirmer une proposition d import : schicht-detail.hinweise.bestaetigen. LIRE : la pastille passe de « Vorgeschlagen » (ambre) a « Bestätigt » avec sa date.
R-SD-5 Copier une consigne : schicht-detail.hinweise.kopieren. LIRE : aucun jour n est preselectionne, .kopie.bestaetigen est desactive et son title dit pourquoi ; cocher un jour l ouvre.
R-SD-6 Poser un statut d Einweisung : schicht-detail.einweisung.wahl.geplant. LIRE : la pastille de .einweisung.status change ; l heure et la personne s affichent EN NOTE, mesurablement plus petites que le texte de la ligne.
R-SD-7 Propriete inconnue : la ligne data-feld=massnahme affiche la pastille AMBRE « unbekannt ». Aucune deduction vers « Josan ».
R-SD-8 Sans chantier : schicht-detail.phasec.checkliste et .kontrolle sont desactives et leur title dit « Ohne Baustelle lässt sich der Schirm nicht öffnen. »
R-SD-9 Lecture seule : l en-tete dit « Nur lesen » ; aucune ancre .hinzufuegen ni .entfernen n existe ; les dix zones restent lisibles.

IMPORT-VORSCHAU
R-IV-1 Les quatre etats, un par ecran : fehler rempli rend import-vorschau.fehler SEUL ; laedt rend .laedt (squelette, aria-busy) ; ergebnis nul rend .ungelesen ; ergebnis vide rend .leer. Aucune des trois premieres ne prononce la phrase « enthalten keine einzige Zelle ».
R-IV-2 La porte : dans les trois premiers etats .fuss.bestaetigen est desactive et son title porte le MEME motif que .fuss.warnung.
R-IV-3 Decider une cellule : cliquer .unbekannt.ziel.kontakt sur une .unbekannt.zeile. LIRE : la ligne passe de « offen » a « entschieden » (filet de gauche ambre puis neutre), le compte de .iv-offen baisse ; a zero le bouton s ouvre et l avertissement disparait.
R-IV-4 « Ignorieren » EST une decision : la cliquer rend la ligne decidee, et elle prend le bout de la ligne au bureau, pas au telephone.
R-IV-5 Les comptes : .summe rend quatre colonnes de nombres a droite en chiffres tabulaires, premiere colonne a gauche, ligne de total en gras sur fond --flaeche-tief.
R-IV-6 A 375 px : « iv iv-telefon », le pied colle en bas, les deux boutons pleine largeur, l avertissement au-dessus d eux, les sept cibles en colonne.

CELLULE DU WOCHENPLAN, MATERIAL, KOMBINATIONEN : recettes ecrites mais NON jouables tant que les ancres de C3 a C5 ne sont pas posees. R-WP-1 la bande se replie a toute largeur pour six pastilles plus un lien ; R-WP-2 la phrase de l etat vide prend sa ligne et tient 4,95:1 en clair, 6,51:1 en sombre ; R-MA-1 Menge, Einheit et Box s alignent a droite en chiffres tabulaires ; R-MA-2 hors ATWS la cellule de Box reste VIDE, jamais un zero grise ; R-MA-3 la croix de suppression repond au survol et prend 44 px au pouce ; R-KO-1 le code s aligne a droite ; R-KO-2 la case « Aktiv » est une cible de 20 px au bureau, 24 au telephone.

## Ouvert
1 · LE VERROU D App.jsx, ligne 2290 (le plus urgent). Tant que « (dispoVorschau.ergebnis&&dispoVorschau.ergebnis.wochen||[]) » reste ecrit ainsi, l etat « noch nicht gelesen » que je viens de livrer est INATTEIGNABLE depuis l application, et l ecran redira sa phrase de fait sur un classeur qu il n a pas lu. Le correctif est un ternaire d une ligne. App.jsx ne m appartient pas.

2 · laedt et fehler ne sont passes par personne. Le chemin d import d App.jsx (l.1895) lit encore le classeur sans dire qu il lit, et un echec ne montre rien du tout.

3 · LES TROIS GESTES DE STYLE QUI ATTENDENT (C3, C4, C5). Les regles sont ecrites, mesurees, et sans effet a ce jour : le style en ligne du lien vers le panneau, la table de Material qui n est pas une .tbl, la colonne de code des Kombinationen. Le banc de P1 dit exactement ce qu elles valent aujourd hui, c est a dire rien, et il le dit dans un cas nomme plutot que de se taire.

4 · LES ANCRES DES TROIS ECRANS D App.jsx ne sont pas posees. Sans elles, les recettes R-WP, R-MA et R-KO ne peuvent pas entrer au registre. Je les ai nommees, je ne les ai pas ecrites.

5 · LE REGISTRE DES 191 PAGES (F7) n est pas modifie. src/diagnose/seiten-abdeckung.json est produit par src/__tests__/seiten-abdeckung.test.js a partir du HTML de l Abbildung du 05.09 : les deux ecrans de ce lot sont nes APRES, et la clause 232 demande pour eux une source seconde declaree. C est le geste de F7, pas le mien, et sans lui la Seitenabdeckung ne peut pas monter a 100 % pour ces ecrans.

6 · COORDINATION AVEC S1. Le CONTENU du Schicht-Detail est la mission S1 (clause 231 : le Schicht-Detail est la source de tous les documents). Je n ai touche que son rendu, ses ancres et les trois motifs de refus de ses portes de saisie. S1 doit GARDER les 45 ancres en place quand il changera le contenu, et en ajouter pour ses zones neuves dans la meme grammaire (schicht-detail.<zone>[.<geste>]) : une recette du registre qui perd son ancre redevient un rapprochement de mots.

7 · RIEN N A ETE VU A L OEIL. Aucun navigateur n a ete ouvert, conformement a ma consigne. Ce qui ne se mesure ni dans la feuille ni dans la structure rendue — l equilibre reel d un ecran, une densite trop serree, un alignement qui saute — reste pour la mission P4 et pour le regard de le propriétaire.

8 · UN CHOIX A TRANCHER, POUR MEMOIRE. audit-knopf-ohne-grund dispense NOMMEMENT de motif un bouton desactive parce qu un champ de saisie est encore vide. J ai quand meme pose les trois motifs manquants du Schicht-Detail, parce que la clause 228 demande l etat « desactive avec title » sans exception. Si la maison prefere la dispense, ces trois title sont a retirer et les trois clefs a effacer des cinq langues ; je ne l ai pas suppose.

## Résumé
REPRISE MENEE A TERME. Le worktree a ete aligne sur la tete de v2-socle (feafa16b), puis le commit du predecesseur (1d18a3f3) a ete fusionne par union : son bloc ANKER-P1-SCHIRME et le bloc D1 de la tete cohabitent, et la borne de la garde C5 a ete prise dans sa forme la plus precise. Son travail a ete verifie plutot que refait : ses 55 cas de cascade sont verts sur cette tete, et ses dix mesures d ecart tiennent.

CE QUE J AI AJOUTE, ET CE QUE CELA A TROUVE.

Un BANC DE RENDU (27 cas, neuf) qui resout les deux composants au bureau et a 375 px. Le banc de cascade lit la feuille ; il ne peut pas savoir qu une classe est ecrite quelque part. Celui-ci ramasse toute classe emise et la confronte a la feuille. SEPT classes sont revenues ecrites et declarees nulle part — .sd-kontakt, .sd-eigentum, .sd-einweisung, .sd-bemerkung, .sd-geltung, .sd-quelle, .iv-ignorieren : le defaut de .k2-zusatz, sept fois. Elles sont declarees, et surtout MESUREES a la place exacte ou l ecran les pose, parce qu une regle qui ne resout rien est la meme maladie avec un nom rassurant en plus.

Un FAUX VERT DE PORTE. darfBestaetigen([],{}) rend true : sans semaine, aucune cellule inconnue ne retient la porte. Le bouton « Import bestätigen », celui qui ecrit dans le plan, etait donc ACTIF tant qu aucune lecture n avait eu lieu. Et wochenAus(null) rend [] exactement comme une lecture qui a vraiment rendu zero semaine, si bien que l ecran affirmait « die gewählten Wochen enthalten keine einzige Zelle » sans avoir lu une seule semaine. L ecran compte desormais quatre etats distincts — lecture ratee, lecture en vol, lecture absente, classeur vide — et la porte refuse les trois premiers en disant lequel, au title comme a l ecran, par un motif unique calcule une fois. La garde de zusatz.js n est pas affaiblie : l ecran lui ajoute ses refus.

SOIXANTE-HUIT ANCRES STABLES posees sur les deux ecrans, avec leur grammaire et leur garde : ni chiffre de donnee, ni mot traduit, ni espace. Les valeurs de donnees vivent a cote, dans leur propre attribut. Les recettes qui les jouent sont ecrites ci-dessus, pretes pour le registre.

UN PIEGE DE PLUS DANS LE GABARIT, avec sa garde. Ma propre reprise a pose du texte apres le */ d un commentaire de styles.js : node --check ne voit rien, le fichier s importe, la feuille se construit, et le navigateur avale la ligne entiere jusqu a l accolade suivante — la regle d erreur du panneau avait disparu. C est le deuxieme piege du fichier apres l accent grave, et il n avait aucune garde. Il en a une maintenant, avec son temoin positif.

MESURE : 310 cas verts sur 15 fichiers de banc, lint a zero, Gate Sweep a 499 portes et ZERO rouge, parite i18n a 7 761 clefs dans chacune des cinq langues. Trois commits, aucun push, aucun -A, App.jsx jamais touche, aucune migration jouee.

CE QUI MANQUE POUR QUE CE LOT VAILLE A L ECRAN : une ligne d App.jsx (le « ||[] » du point 1 de offen) qui rend inatteignable l etat que je viens de livrer, et les ancres des trois ecrans d App.jsx sans lesquelles trois recettes sur cinq ne peuvent pas entrer au registre des 191 pages. Les deux sont nommees, ligne par ligne, a l integrateur.
