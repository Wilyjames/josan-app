# P-INNEN-UNIVERS — l'intérieur dessiné (ordre n°92, clé concept:planspiel_innen_univers_1220, AUS)

1. Clé : `concept:planspiel_innen_univers_1220` (lue par `schalterAn`) ; AUS ou absente → `ansichtFuer` rend la vue d'hier, à l'octet.
2. Branchement : UN seul point, `src/modules/planspiel1215/host/innenAnsichten.js#ansichtFuer` : clé AN et domaine dans `UNIVERS_DOMAENEN` → la vue chargée est enveloppée par `UniversAnsicht` (une enveloppe par vue, WeakMap). Rien dans innenSchicht.jsx, innenMotor.jsx ni dans la ville.
3. Dossier du socle : `src/modules/planspiel1215/lesen/innen/ansicht/univers/`.
4. `universSchalter.js` : la clé, `universAn()`, la table `UNIVERS_DOMAENEN` (aujourd'hui `kraftstoff` seul ; chaque fenêtre ajoute SA ligne).
5. `universModell.js` (PUR, sans React) : `universModell(innen, { adapter })` → `{ titel, gruppen:[{ art, titel, objekte:[{ id, titel, ton, zustandText, o }], mehr }], ablaeufe (laufend > 0), signale (anzahl > 0), leer: "Keine Einträge." | "nicht gelesen" | null }`. Que des objets lus ; au plus 12 maisons par groupe, le reste = « +n weitere » (ouvre l'onglet Liste).
6. `ADAPTER[domaene](innen)` → la liste d'objets `{ id, art, titel, zustand, zustandText, werte, innen }` ; défaut = `innen.objekte` (Kraftstoff, Fuhrpark, Material …). Baustelle et Mitarbeiter (objekte non-tableau) : la fenêtre Sonnet écrit SON adaptateur, rien d'autre.
7. `UniversBild.jsx` : un SVG en nuit ps1215 : sol en losange, bâtiments isométriques (même géométrie `quader` et mêmes couleurs que docs/planspiel-1215/plan/p3-karte.js). L'élément au centre (grand bâtiment + son nom), chaque groupe = un quartier autour (anneau), chaque objet = une maison dont le toit a la couleur de son état (gefahr ROT, warn GELB, ok MINT, neutre STAHL), + icône et mot dans l'étiquette (jamais la couleur seule).
8. Abläufe en cours = tours (clic → « Ablauf öffnen » si `ablaufZiel` le donne, sinon fiche) ; Signale actifs = balises (clic → fiche).
9. Chaque maison est un `<g role="button" tabIndex=0>` avec aria-label (titre + état) : clic ou Entrée → `onWahl(item)`.
10. `UniversAnsicht.jsx` : onglets « Bild » | « Liste » (boutons, pas de select). Bild = même barre (Zurück, fil « Stadt › … », aktionen) + le dessin + la fiche de l'objet choisi. Liste = la vue d'hier, montée telle quelle avec TOUS ses props (rien n'est perdu).
11. Fiche = `univers/karte.jsx#Karte`, copie conforme d'`ObjektKarte` (InnenAnsicht.jsx n'est PAS touchée : un banc y compte les lignes ; un banc prouve fiche = carte de la Liste à l'octet et ton = ton de la Liste) : mêmes valeurs qu'en Liste (montant de la Rückzahlung seulement si le lecteur le donne, décision n°90), mêmes liens → `onZiel` ouvre l'intérieur suivant avec le même fil.
12. Vide : « Keine Einträge » au centre ; source des objets non lue : « nicht gelesen » (`keineEintraege1220` de la Liste, sinon les sources des objets du domaine dans `nichtGelesen` et `stand.quellen` : une seule non lue → « Objekte: nicht gelesen. », jamais « Keine Einträge »). Refus (`verweigert`) : la vue d'hier seule.
13. Pour une fenêtre Sonnet (Baustelle, Mitarbeiter, puis les 15 autres) : 1 ligne dans `UNIVERS_DOMAENEN`, 1 adaptateur dans `universModell.js#ADAPTER` si objekte n'est pas un tableau, 1 banc copié de `__tests__/univers-kraftstoff-1220.test.jsx`. Aucune autre ligne du socle à toucher.
14. Bancs : AUS/« aus » = référence à l'octet (même processus) ; AN : maisons = objets lus, rien d'inventé, vide → Keine Einträge, clic → fiche, Liste = rendu d'avant ; captures 390 et 1440 (renderToStaticMarkup + page.setContent).
15. Zoom maximum : la ville ouvre déjà l'intérieur par le même chemin (p3-karte.js zoomAn → p6-seite.js « hinein » → innenAuf → la couche → ansichtFuer) : la vue dessinée s'ouvre donc au clic ET au zoom maximum, sans toucher la ville. Écarts déclarés : l'onglet repart à « Bild » à chaque relecture de l'app ; les Mitarbeiter liés à une Anfrage restent des liens de la fiche, pas des maisons (ce ne sont pas des objets de l'intérieur Kraftstoff).

## Après fusion de Mitarbeiter (c80e264c39c)
- Décision du socle (clé AUS, dessin seul) : `universModell.js#BILD_QUELLEN` = { mitarbeiter: tankanfragen, antraege } : un Mitarbeiter sans maison voit « Keine Einträge. » quand ces deux sources sont lues, « Objekte: nicht gelesen. » sinon.
- BESOIN (non fait ici, fichier sous une clé déjà AN en prod) : la même entrée `mitarbeiter: ["tankanfragen", "antraege"]` dans `lib/fixPlanspielInnenQuellen1220.js#OBJEKT_QUELLEN`, pour la Liste. ATTENTION : la Liste de Mitarbeiter montre aussi Tagesberichte, LN, Nachrichten : l'entrée n'y est juste que si les objets de la Liste ne viennent QUE de ces deux sources — à vérifier dans lesen/innen/mitarbeiter.js avant de l'ajouter.
- Banc Mitarbeiter adapté à la fusion : la fiche se compare à `karte.jsx#Karte` (InnenAnsicht.jsx n'exporte plus ObjektKarte), même assertion.

## Après fusion de Baustelle
- `UNIVERS_DOMAENEN` = kraftstoff, mitarbeiter, baustelle (liste exacte, toEqual, dans les bancs Kraftstoff et Baustelle).
- `BILD_QUELLEN.baustelle` = schichten, unterkunft, tagesberichte, ln (les seules sources que l'adaptateur dessine ; dessin seul, lib/fixPlanspielInnenQuellen1220.js non touché).
- Banc Baustelle : la fiche se compare à `karte.jsx#Karte`, même assertion. Banc capture : sections Mitarbeiter et Baustelle gardées toutes deux.

## P-INNEN-UNIVERS-2 (branche c3/p-innen-univers-2-1220, depuis 66d059e3b4) — les 15 autres domaines
- Lot 1 : fuhrpark, material, unterkunft, fahrgemeinschaft, antraege (vue générique, objekte = tableau) : 1 ligne de domaines + leurs sources dans `BILD_QUELLEN`.
- Bancs : `__tests__/_faelle2.js` (un cas par domaine : LECTEUR RÉEL, données inventées neutres, voll / leer / ungelesen), `univers-lot2-1220` (AUS à l'octet, maisons = objets lus, Keine Einträge, nicht gelesen, fiche = carte, Liste = avant), `univers-capture-lot2-1220` (Bild et Liste, 390 et 1440). Un domaine de plus = un cas de plus dans la table.
- Lot 2 : finanzen, berichte, projekte, qm, verwaltung, kommunikation, signale, zwilling (vue générique) ; wochenplan, profil (vues spéciales : la Liste reste la leur). Adaptateur `profil` : austausch + schirme seulement (ni arbeit, ni paie ; `istPaieView` écarté).
- Pas de cas « vide » quand les maisons viennent d'un catalogue : Signale (Signalarten du plan), Zwilling (relevé fiche.gen.json), Profil (austausch du catalogue), Wochenplan (une KW lue rend toujours sa Woche). Le cas « nicht gelesen » reste testé pour Wochenplan.
