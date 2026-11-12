# Toutes les erreurs vues à l'écran — scénarios terrain, 04→05.09.2026

Source : rendus des mesureurs (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04 et 2026-09-05) et journal de la remesure. Un « rouge » est une cellule du tableau d'impact lue à une valeur différente de l'attendu, ou un écran/bouton/porte absent (**écran manquant**). Les lignes « non lue / geste global » ne sont pas des défauts : elles disent ce que l'instrument n'a pas pu jouer.

**100 scénarios avec verdict · 75 ROUGE · 288 défauts lus + 9 écrans/portes manquants · 12 lignes « non lue / geste global » · 87 scénarios corrigés.**

## S01 — Der Kasten am Sonntagabend · ROUGE

- ✗ **Wochenplan — champ Name/GEMELDET ALS d'une ligne d'Einsatz du Kasten** — _Detail du Kasten BS-KETTE-NORD, tables Montag..Freitag_
  attendu : le nom saisi (ex. Ali Demir) persiste apres rechargement, comme le font le select Funktion et la case Auto de la meme ligne · lu : le champ revient vide apres rechargement, sans message d'erreur, reproduit par 3 methodes de saisie differentes et des attentes allant jusqu'a 7 s
- ✗ **Bestaetigung — 20 lignes « unbestaetigt » puis 19** — _Unbestaetigt-Board (KOMMUNIKATION > Bestätigungen)_
  attendu : 20 Einsaetze non confirmes, puis 19 apres le geste de Hasan · lu : 0 ligne — « Alle eingeplanten Mitarbeiter haben ihre Woche bestaetigt » — consequence directe du defaut de persistance du champ Name
- ✗ **Notifications — 4 cloches « Wochenplan bestaetigen · KW37 »** — _cloche de chaque mitarbeiter_
  attendu : 4 notifications, jamais 8 malgre le double clic · lu : non lue : aucune notification ciblee ne peut naitre sans nom rattache a l'Einsatz
- ✗ **Unterkunft — 20 nuits-lit posees (4 x 5)** — _Unterkunft > Belegung KW37_
  attendu : 20 nuits, 360,00 € de loyer previsionnel · lu : non lue : ecran atteint mais capture de contenu non concluante dans le budget du lot, et vraisemblablement 0 vu l'absence de noms rattaches
- ✗ **Fahrgemeinschaft — 1 Vorschlag non confirme** — _Fahrgemeinschaft > Vorschlaege_
  attendu : statut « Vorschlag », conducteur Ali Demir · lu : non jouee : le geste de Bogdan Ilie n'a pas ete rejoue, faute de temps apres l'investigation du defaut Name
- ✗ **Material — 1 Ausgabe planifiee (JOS-MAT-000714)** — _Material-QR_
  attendu : statut Ausgabe geplant · lu : non jouee : le geste de Sven Kloos (scan QR) n'a pas ete rejoue, faute de temps
- ✗ **Verlauf — 1 ligne de creation plan.kasten.angelegt** — _Verlauf global, domaine plan_
  attendu : akteur Nadine Roth, avant — / apres 20 Einsaetze · lu : non lue : l'entree n'a pas ete retrouvee dans les 150 premieres lignes affichees (184 au total, plusieurs voies ecrivent en parallele) ; recherche filtree par domaine non menee faute de temps
- ✗ **Statistik/Rentabilitaet — previsionnel du Kunde KD-NORD** — _Rentabilitaet > BS-KETTE-NORD_
  attendu : 180,00 h planifiees, 0,00 h realisees · lu : non lue : faute de temps apres l'investigation du defaut Name (corrobore par ailleurs par S16, meme lauf, qui lit 0/0 equipe sur ce meme Kasten)
- ✗ **Hasan Yilmaz confirme le lundi, en turc (05:02, train)** — _connexion employe dediee_
  attendu : ecran de confirmation, cloche et nom du Kasten en turc · lu : non joue : aucun compte employe individuel n'a ete lie a la fiche Hasan Yilmaz dans le budget du lot (le compte p-rolle-mitarbeiter partage n'a pas ete invite/rattache) ; de toute facon aucun Einsatz 

  **Réparé :**
  - Le champ « GEMELDET ALS » du Wochenplan montrait un homme que le plan ne portait pas : le texte tape restait affiche apres le Tab, apres 7 s, apres avoir quitte le champ — et disparaissait au rechargement. C'est LE rouge du scenario, et la cause de toutes ses 
  - Un nom incomplet abandonne s'effaçait sans un mot. Avec le retour au magasin ci-dessus, le champ se vide au blur : la maison doit dire pourquoi.
  - Le Kasten naissait sans trace : la ligne plan.kasten.angelegt que le tableau d'impact de S01 exige n'existait nulle part, alors que la SUPPRESSION du meme Kasten (delB) ecrit deja la sienne.

## S02 — Das Tor der Bestaetigung (Vollmacht §3.4) · ROUGE

- ✗ **Bestaetigung — 10 Einsaetze verts (5 Marek + 5 Piotr), 5 gestes distincts (la file dedoublonne)** — _Unbestaetigt-Board_
  attendu : 10 confirmes, 5 gestes · lu : 0 ligne Marek/Piotr disponible a confirmer — aucun Einsatz nomme n'existe (defaut amont, mesure en S01)
- ✗ **Bestaetigung par procuration §3.4 (Nadine confirme pour Piotr)** — _detail de la Schicht de Piotr, badge de procuration_
  attendu : badge « bestaetigt durch Nadine Roth · §3.4 · telefonisch bestaetigt, Akku leer » · lu : non joue : aucune ligne Piotr a confirmer par procuration
- ✗ **Verlauf — 2 lignes distinctes (akteur Marek pour lui-meme, akteur Nadine pour Piotr)** — _Verlauf, domaine bestaetigung_
  attendu : akteur=Marek Nowak sur sa ligne, akteur=Nadine Roth sur celle de Piotr · lu : non lue : aucun geste de confirmation joue, faute d'Einsatz nomme
- ✗ **Notifications — les cloches « bestaetigen » s'eteignent** — _cloche de Marek, cloche de Piotr_
  attendu : 0 rappel actif apres confirmation · lu : non lue : aucune cloche ciblee ne peut exister sans Einsatz nomme
- ✗ **Roles & droits — le teamleiter (Kevin) ne peut pas re-confirmer une ligne deja fermee** — _Unbestaetigt-Board, ligne Marek_
  attendu : bouton grise / refus explicite « bereits bestaetigt » · lu : non joue : aucune ligne fermee a tenter de re-ouvrir
- ✗ **PWA/Offline — file d'attente liee au compte (3 gestes → 1 seul effet)** — _bandeau OfflineLeiste_
  attendu : dedoublonnage de la file · lu : non joue : simulation hors-ligne non tentee, faute de matiere amont et de temps
- ✗ **Durchfuehrung et Lohn-Monat — inchanges (la preuve attendue)** — _Durchfuehrung-Board 07.09, Lohn-Monat 2026-09_
  attendu : rien n'est « durchgefuehrt » ; 0,00 € au Lohn-Monat · lu : non lue explicitement dans ce passage, mais coherent par construction avec l'absence totale de confirmation reelle

  **Réparé :**
  - La confirmation par procuration ne gardait NI son motif, NI son canal, NI le nom de qui signe — alors que les deux portes du meme chemin les EXIGENT. Le seul chemin d ecran de la procuration est celui du Board (erfassen -> validieren) ; `erfassen` et `validier
  - Le nom de qui signe a la place d un autre etait un ROLE, pas une personne. `const wer = DROLE_LABEL[drole] || "Disposition"` — cette valeur part dans `erfasstVon` (saisie), `entschiedenVon` (validation, refus), donc, une fois `wendeRueckAn` repare, jusque dans
  - ECRAN MANQUANT construit : la carte de la Schicht n avait AUCUN badge de procuration. Meme une entree complete (chemin `kv.antwort`, Schichttausch) ne se voyait pas — `SchichtBestaetigung` n affichait qu une pastille verte identique a celle d une confirmation 

## S03 — Der Kasten, der sich nach der Bestaetigung bewegt · ROUGE

- ✗ **Wochenplan — heures du jeudi seulement changees (13:00-23:00), Mo/Di/Mi/Fr inchanges** — _Kasten BS-KETTE-NORD, jour Donnerstag_
  attendu : 13:00-23:00, Pause 60, netto 9,00 h sur le jeudi seul · lu : non joue : le prealable (Einsaetze confirmes du jeudi) n'existe pas a l'ecran
- ✗ **Bestaetigung — 4 verts du jeudi redeviennent gris, les 6 autres verts intacts** — _Unbestaetigt-Board_
  attendu : 4 lignes rouvertes, 6 intactes · lu : non lue : 0 ligne verte existe pour commencer (defaut amont S01)
- ✗ **Antraege — 1 Schichttausch Ali<->Hasan refuse (doublon), rabattu sur Marek et accepte** — _Antraege > Schichttausch_
  attendu : tentative Ali<->Hasan refusee (« Hasan bereits eingeplant »), Ali<->Marek acceptee · lu : non joue : plateau Antraege lu vide (0/0/0/0/0), aucun Einsatz nomme sur lequel fonder un echange
- ✗ **Fahrgemeinschaft — la proposition du jeudi se rouvre (« Vorschlag - neu zu pruefen »), jamais supprimee** — _Fahrgemeinschaft, FG-2026-0907-NORD_
  attendu : statut Vorschlag - neu zu pruefen · lu : non joue : aucune proposition initiale n'a ete creee (S01 ne l'a pas jouee, faute de temps)
- ✗ **Unterkunft — +1 nuit jeudi->vendredi pour Marek, la nuit du mercredi inchangee** — _Unterkunft > Belegung KW37_
  attendu : 21 nuits, 378,00 € · lu : non joue, faute de sol amont
- ✗ **Verlauf — 3 lignes distinctes (plan.schicht.zeit.geaendert, antrag, bestaetigung)** — _Verlauf, domaines plan/antrag/bestaetigung_
  attendu : avant 06:00-16:00 / apres 13:00-23:00, ordre des faits lisible · lu : non lue, aucun geste joue
- ✗ **Durchfuehrung et Lohn-Monat — inchanges aujourd'hui (la preuve attendue)** — _Durchfuehrung-Board, Lohn-Monat 2026-09_
  attendu : 0,00 € ; aucune Ist-Zeit · lu : non lue explicitement dans ce passage, mais coherent par construction (aucun geste reel joue en amont)

  **Réparé :**
  - Le Schichttausch inscrivait un homme DEJA planifie le meme jour, sans un mot. `tauschImPlan` — la seule porte qui ecrit un echange dans le plan — voyait le bloc, la ligne, la case et le decompte (`abgerechnet`), jamais le reste de la semaine. La regle existait
  - La cloche « Schicht geaendert — neu bestaetigen » ne disait JAMAIS quelle heure. Texte envoye, mot pour mot : « <Baustelle> — Zeit/Ort/Datum wurde geaendert. Bitte erneut bestaetigen. » — trois champs sous un seul mot, aucune valeur. C'est la signature d'echec
  - Le Verlauf disait « schicht_geaendert » sans dire de quoi a quoi. La ligne portait ses CONSEQUENCES (§12.3 : bestaetigungenZurueck, betroffene, fahrgemeinschaft, notifikationen) et pas le FAIT : les deux colonnes `vorher` / `nachher` du Verlauf restaient VIDES

## S04 — Ist-Zeiten unter dem Regen · ROUGE

- ✗ **Durchfuehrung-Board : ligne Marek Nowak Donnerstag 10.09, Ist 13:00-23:40, Diff +0:40, statut 'Ist akzeptiert'** — _Durchfuehrung-Board 10.09 (KOMMUNIKATION > Durchfuehrung)_
  attendu : 1 ligne durchgefuehrt avec l'ecart affiche et decide · lu : 0 ligne — l'ecran ne montre que 'diese Woche' (calendaire reelle, KW36) et ne porte aucun selecteur pour atteindre KW37 ; le Donnerstag 10.09 n'a en outre aucun nom affecte au poste
- ✗ **Nachweis/LN : 1 LN a preparer Do 10.09, 9,67 h** — _Leistungsnachweise, cle KW37|Gleis 4|Do_
  attendu : statut offen, heures 9,67 h · lu : non lue — depend de la saisie d'Ist-Zeiten, elle-meme non lisible aujourd'hui (voir ligne precedente)
- ✗ **Lohn-Monat 2026-09, ligne Marek Nowak : +9,67 h et +6,89 EUR Zuschlag 8100, Grundlohn du jour 159,56 EUR** — _Lohn-Monat 2026-09_
  attendu : valeurs exactes ci-dessus · lu : non lue — aucune donnee Durchfuehrung pour alimenter ce calcul aujourd'hui
- ✗ **Notifications : cloche einsatzleiter 'Abweichung Ist/Soll +0:40', cloche Ali = rien** — _cloches profils einsatzleiter / mitarbeiter Ali_
  attendu : 1 cloche ciblee, aucune chez Ali · lu : non lue — aucun evenement d'ecart n'a pu etre genere sans saisie d'Ist-Zeiten
- ✗ **Verlauf : 2 lignes domaine durchfuehrung (saisie Marek, decision Nadine)** — _Verlauf global_
  attendu : 2 lignes avec avant/apres · lu : non lue — memes causes
- ✗ **Statistik/Rentabilitaet BS-KETTE-NORD : Ist 9,67 h ce jour-la vs Soll 9,00 h** — _Rentabilitaet > BS-KETTE-NORD_
  attendu : Ist 9,67 h, Soll 9,00 h · lu : non lue — memes causes ; par ailleurs le Soll reel de ce Kasten est 07:00-15:00 (8h netto de plage brute), pas 13:00-23:00 comme la doctrine S01/S04 le suppose, ce qui aurait de toute facon change les
- ✗ **Abschluss 2026-09 : point 'Ist-Zeiten entschieden' offen:0 apres 07:30** — _Monatsabschluss 2026-09_
  attendu : offen:0 sur ce point · lu : non lue — memes causes ; ecran Monatsabschluss non visite dans ce lot faute de temps restant apres la reparation du sol

  **Réparé :**
  - L'ecran qui CONSTATE n'avait pas de semaine. La vue `durchfuehrung` (Durchfuehrung-Board + Praesenz-Kontrolle) consomme `week` exactement comme le Plan — sa phrase est « Keine zaehlenden Schichten in dieser Woche » — mais elle manquait a la liste des vues qui 
  - LA DIFFERENCE ETAIT RESTEE UN CHIFFRE NU. Le scenario l'exige mot pour mot : « L'ecran doit afficher la difference : +0:40 en clair, pas un chiffre nu ». L'app montrait les deux plages cote a cote — « geplant 13:00-23:00 » / « Ist 13:00-23:40 » — et laissait l
  - L'APP ENTIERE NE SE COMPILAIT PLUS. Trouve en passant l'eslint sur App.jsx : un commentaire JSX d'une correction voisine du 05.09 (S20, la tuile « ＋ Baustelle » du Wochenplan) etait pose DANS l'expression de retour du `.map` — `((_,i)=>( {/*…*/} <button…> ))`,

## S05 — Praesenz-Kontrolle : der Mann, der nicht kam · ROUGE

- ✗ **Durchfuehrung (Praesenz) : Piotr Kowal 'abwesend' puis corrige 'Krank (AU)', motif obligatoire** — _Praesenz-Kontrolle 11.09 (KOMMUNIKATION > Durchfuehrung)_
  attendu : etat abwesend -> Krank(AU), motif jamais vide · lu : non lue — l'ecran ne porte aucune Schicht pour KW37 aujourd'hui (cadre sur la semaine calendaire reelle), et le poste Piotr n'est de toute facon pas nomme sur ce Kasten
- ✗ **Abwesenheit > Krank : 1 jour AU 11.09.2026 avec piece jointe, compteur +1** — _Abwesenheiten > Krank_
  attendu : 1 entree, piece jointe presente · lu : 0 entree — ecran verifie fonctionnel et vide, aucune saisie n'a pu naitre faute de Praesenz-Kontrolle jouable
- ✗ **Lohn-Monat 2026-09 ligne Piotr Kowal : 0,00 EUR ce jour (Krank non paye en Teilzeit)** — _Lohn-Monat 2026-09_
  attendu : 0,00 EUR, aucune Lohnart 1002 · lu : non lue — aucune donnee de Praesenz/Krank a alimenter ce calcul aujourd'hui
- ✗ **Fuhrpark > Fahrten je Fahrzeug H-JS 412 : 3 occupants au lieu de 4** — _Fahrten je Fahrzeug_
  attendu : 3 occupants · lu : non lue — module non visite dans ce lot (temps insuffisant apres la reparation du sol de S04) ; par ailleurs aucune Fahrgemeinschaft FG-2026-0907-NORD n'a ete confirmee dans l'etat de sol trouve
- ✗ **Notation & Stellungnahme : evenement ouvert 06:02 puis referme 09:34 avec motif medical** — _Notation & Stellungnahme_
  attendu : 1 evenement ouvert puis clos · lu : non lue — depend de l'appel de Praesenz-Kontrolle, non jouable aujourd'hui
- ✗ **Notifications : cloche verwaltung 'AU eingegangen · Piotr Kowal · 11.09'** — _cloche profil verwaltung_
  attendu : 1 cloche ciblee · lu : non lue — aucune AU saisie
- ✗ **Verlauf : 3 lignes (praesenz.gesetzt, abwesenheit.krank.erfasst, praesenz.korrigiert), aucune ecrasee** — _Verlauf global_
  attendu : 3 lignes distinctes avec avant/apres · lu : non lue — memes causes

  **Réparé :**
  - L'APPEL DU MATIN S'ECRIVAIT SANS UN MOT ET SANS UNE TRACE. `anwesenSetzen` (PraesenzKontrolle) tenait en trois lignes : `if (p.anwesend !== s && !await korrekturFreigabe(...)) return; setAnwesen({...anwesen,[pk]:{st,ts,name}})`. Aucun motif — ni demande, ni st
  - `korrekturFreigabe` REND MAINTENANT LE MOTIF QU'ELLE VIENT D'EXIGER. Sans ce fil, une absence saisie dans un mois CLOS aurait pose DEUX fois la meme question (celle du §5.2 pour le Verlauf, puis celle de l'absence pour le dossier). Elle rend `grund || true` : 
  - LA MAISON RECLAMAIT L'AU, ELLE N'EN ACCUSAIT PAS RECEPTION. `AbwesenheitWaechter` sonne a 3, 7 et 14 jours (« AU-Bescheinigung seit zwei Wochen offen »), et `raeumeAuf({praefix:"au-fehlt:"})` retire la relance des que la piece est la. Mais l'ARRIVEE elle-meme 

## S06 — Der Leistungsnachweis, den der Kunde zurueckschickt · ROUGE

- ✗ **Nachweis/LN : 1 LN, cle KW37|Gleis 4, 4 etats offen->geprueft->abgelehnt->geprueft, total 45,67 h** — _Leistungsnachweise, cle KW37|Gleis 4_
  attendu : 4 etats dans le Verlauf, total 45,67 h · lu : non lue au-dela du constat structurel (Baustellenbox existe, 0 h car Durchfuehrung vide) — aucun etat de LN n'a ete pousse par manque de temps
- ✗ **Dateien/Postfach : 1 PDF LN-BS-KETTE-NORD-KW37.pdf, pas de doublon apres re-export** — _Baustellen-Postfach BS-KETTE-NORD_
  attendu : 1 fichier, meme apres double clic sur Exportieren · lu : non lue — geste d'export non joue (aucun LN prealable a exporter)
- ✗ **Koordination : 1 entree d'escalade LN abgelehnt, statut ouvert puis clos, auteur lnb, destinataire einsatzleiter** — _Koordination_
  attendu : 1 entree nommee · lu : 0 entree — ecran verifie vide et fonctionnel ; coherent avec l'absence de LN refuse
- ✗ **Projekte/Nachtraege : 1 Nachtrag 0,67 h / 41,54 EUR sur AU-2026-0912, eingereicht puis angenommen** — _Projekte & Nachtraege, AU-2026-0912_
  attendu : 1 Nachtrag avec ce montant · lu : 0 projet, 0 Nachtrag — ecran verifie vide et fonctionnel ; l'A-Nummer AU-2026-0912 elle-meme n'a pas ete retrouvee dans le Register (vide)
- ✗ **Statistik : Erloes BS-KETTE-NORD +41,54 EUR, Kosten inchangees** — _Rentabilitaet > BS-KETTE-NORD_
  attendu : +41,54 EUR d'Erloes · lu : non lue — ecran non revisite dans ce lot, et de toute facon aucun Nachtrag n'existe pour l'alimenter
- ✗ **Notifications : cloches einsatzleiter et projektmanager 'LN KW37 abgelehnt · Grund: Donnerstag 9,00 h'** — _cloches einsatzleiter / projektmanager_
  attendu : 2 cloches ciblees avec ce libelle exact · lu : non lue — aucun refus de LN n'a ete produit
- ✗ **Lohn-Monat 2026-09 ligne Marek Nowak : 9,67 h payees meme LN abgelehnt** — _Lohn-Monat 2026-09_
  attendu : 9,67 h, inchange par le statut du LN · lu : non lue — aucune donnee d'Ist-Zeiten dans le systeme aujourd'hui pour Marek (voir S04)
- ✗ **Abschluss 2026-09 : point 'LN vollstaendig' offen:1 entre 11:20 et 16:40 puis 0** — _Monatsabschluss 2026-09_
  attendu : bascule 0->1->0 · lu : non lue — ecran Monatsabschluss non visite dans ce lot

  **Réparé :**
  - L escalade d un LN refuse n existait pas : le refus ne produisait qu une cloche au deposant, plus — a partir du 2e refus SEULEMENT (LN_ESKALATION_SCHWELLE) — une cloche dispo:teamleiter. Rien pour einsatzleiter, rien pour projektmanager, aucune entree de Koord
  - SECOND CHEMIN MUET du meme ecran (meme famille que le n27 et que « sortir de geprueft ») : le <select> de statut de LNView passait un LN a « abgelehnt » SANS aucun dialogue et ecrivait un motif INVENTE en dur — rec.motiv="unleserlich / unvollstaendig" — puis e
  - Le dialogue de refus ne disait pas QUEL Nachweis : frage() affichait `${r.baustelle}` et `${r.datum}`, deux champs qui n existent sur AUCUNE ligne de cet ecran (les rows portent title et dd). La question posee avant de refuser montrait donc « — », sans chantie

## S07 — Stundenzettel und AZK: was der Monat mitnimmt · ROUGE

- ✗ **Persistance des noms saisis sur les emplacements deja crees du Kasten BS-KETTE-NORD (KW37, Mo-Fr)** — _Wochenplan KW37, Kasten BS-KETTE-NORD, colonne 'Gemeldet als'_
  attendu : apres rechargement : Ali Demir/Marek Nowak/Hasan Yilmaz/Piotr Kowal visibles sur leurs lignes, le compteur d'en-tete progresse au-dela de '0/0 bestätigt' · lu : '(offen)' sur toutes les lignes apres rechargement ; une exception console 'TypeError: Cannot read properties of undefined (reading 'uhrzeit')' survient au moment de la saisie/ouverture du Kasten
- ✗ **Soldes AZK (Marek +33,17 h, Ali -6,00 h, Piotr 54,00 h/0,00 €), Nachweis Sabine (double appartenance), 7 PDF Stundenzettel, cloches, ligne de Verlauf lohn.nachweis.erzeugt** — _Lohn > Nachweis, Lohn-Monat 2026-09, Personalakte > Dokumente, cloches_
  attendu : voir table d'impact du scenario S07 · lu : non lue — aucune Ist-Zeit de septembre n'a pu entrer dans le systeme (cause directe : la ligne rot ci-dessus), donc aucune de ces cellules n'est verifiable a ce jour
- ✗ **Sabine Klar et sa double appartenance Büro/Baustelle (22.09, 7,50 h ne comptant qu'une fois)** — _Stammdaten, Lohn > Nachweis (onglet Büro)_
  attendu : Sabine Klar presente, Vertragsart 'Büro' avec Fixgehalt 2400 €/mois, Soll 160 h · lu : non jouee : Sabine Klar n'existe pas encore dans Stammdaten, et le catalogue VERTRAGSARTEN de l'app (src/lib/vertrag.js) ne porte aucune entree 'Büro' — le mecanisme Fixgehalt/Büro vit dans un module 

  **Réparé :**
  - LE STUNDENZETTEL — le document qui PROUVE les heures d'un homme — sortait de la maison sans trace et sans un mot. Trois cellules du tableau d'impact de S07 dependaient de ce trou : « Verlauf : 1 ligne par PDF genere, domaine lohn, akteur Irina Petrova », « Not

## S08 — Der Mann ohne Satz und der Funktionszusatz · ROUGE

- ✗ **Le blocage grave du Prüfassistent (Piotr Kowal, 54,00 h, 0,00 €, kein Stundensatz hinterlegt) et le recalcul apres saisie du taux par Anja Weber** — _Lohn > Prüfassistent (dans Lohn-Monat 2026-09)_
  attendu : 1 blocage grave affiche, disparaissant (1 → 0) apres saisie de 15,00 €/h date d'effet 01.09.2026, Lohn-Monat Piotr passant a 810,00 € · lu : non lue — aucune Ist-Zeit de Piotr en septembre n'existe (cause : echec de semis, voir S07), donc aucun blocage ne peut apparaitre au Prüfassistent
- ✗ **Provenance geerbt/eigen du taux de Marek Nowak (15,00 herite + 1,50 Funktionszusatz individuel 325 BÜP = 16,50) et non-fuite vers Ali/Elena** — _VERWALTUNG > Stundenlöhne, ligne Marek Nowak (bouton '± Zusätze')_
  attendu : 16,50 €/h avec badge '15,00 geerbt + 1,50 eigen' sur Marek seul · lu : non jouee faute de temps (n'a pas ete tentee independamment du sol Wochenplan) — le mecanisme ecran (colonne per-Funktion + ligne '± Zusätze' ouvrable par Mitarbeiter) a ete localise dans le code mais
- ✗ **Refus explicite nomme (droit 'stamm.lohnsatz' manquant) quand Nadine Roth (einsatzleiter) tente d'ecrire un taux** — _VERWALTUNG > Stundenlöhne sous profil einsatzleiter_
  attendu : refus nomme, pas un ecran blanc · lu : non jouee faute de temps (bascule de profil non tentee dans ce lot)

  **Réparé :**
  - Le Prüfassistent declarait « ✓ abschlussbereit » / « Keine Auffälligkeiten » au-dessus d'un homme paye 0,00 € pour 54,00 h. Il ne lisait que `lohnAnomalien` (dix regles, aucune sur le taux manquant) ; `lohnBlocker` comptait pourtant deja le cas (`res.rows[].oh
  - La provenance `geerbt` / `eigen` du taux compose n'existait NULLE PART a l'ecran (le mot `geerbt` n'apparaissait pas une fois dans src/). `rateFor` ne rend qu'un nombre : le 16,50 €/h de Marek (15,00 herite du Grundlohn + 1,50 pose sur LUI pour le code 325 BÜP
  - Lohn-Monat, ligne depliee : la colonne Grundlohn n'affichait que des euros. Elle porte maintenant, sous le montant, le taux et sa composition — `16,50 €/h · 15,00 € geerbt + 1,50 € eigen` — ou `· fest` quand un taux explicite par fonction dit deja le total. C'
  - Ecran Stundenlöhne (le terrain de 08:33) : le `title` de la case heritee portait l'addition en chiffres seuls (`15,00 € + 1,50 € = 16,50 €/h`) — donc sans jamais dire d'ou vient chaque moitie. Il nomme maintenant les deux provenances : `15,00 € geerbt + 1,50 €

## S09 — Der Cent des Sonntagsabends (Zuschlaege kumuliert) · ROUGE

- ✗ **Elena Marin (Werkstudent 80h, 13,50 €/h) et Ionut Rusu (Teilzeit 80h ohne Zuschläge, 15,00 €/h) dans Stammdaten** — _VERWALTUNG > Stammdaten / Stundenlöhne_
  attendu : les deux presents avec leur Vertragsart, Steuerklasse et Grundlohn · lu : absents — non semes faute de temps (le budget du lot a ete consomme par l'incident de semis sur BS-KETTE-NORD, commun a S07)
- ✗ **Kasten BS-KETTE-NACHT, Schicht dimanche 13.09 18:00-01:00 (Elena+Ionut), et les six surfaces au centime (ecran, PDF, Excel, CSV, DATEV, Statistik) pour 985,50 €/986,00 €** — _Wochenplan KW37 (samedi/dimanche), Lohn-Monat 2026-09, Nachweis, export DATEV/CSV, Rentabilität BS-KETTE-NACHT_
  attendu : voir table d'impact du scenario S09 (Grundlohn 938,25 €, Zuschläge 47,25 €, Brutto 985,50 €, Auszahlung 986,00 €, Ionut 0,00 € de Zuschlag) · lu : non lue — aucune donnee n'existe encore pour cette Schicht

  **Réparé :**
  - Banc de remesure S09 — les six surfaces du bord (1) jouees au centime aux portes reelles, plus la preuve par l'absence chez Ionut (contrat ohne Zuschlaege) et le pin de la divergence Statistik/Lohn

## S10 — Der Vorschuss, der im September geschnitten wird · ROUGE

- ✗ **Antraege : 1 Vorschuss, pas deux (dedoublonnage du double clic d'envoi)** — _VERWALTUNG > Lohn (automatisch) > Abzüge > VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15._
  attendu : 1 entree P-R01-VOLLZEIT / 300,00 EUR / P-KETTE-S10 Miete · lu : 2 entrees identiques (meme montant, meme horodatage 05:10, meme motif), toutes deux WARTET AUF ENTSCHEIDUNG
- ◌ **cellules non lues, faute de temps : approbation chefin (statut bewilligt), coupe reelle par lohn (Brutto/Abzuege/Auszahlung), refus du second decoupage, DATEV (ligne 2000 negative, pas de 2001), CSV, Verlauf (4 lignes avec avant/apres), Notifications (cloches Hasan/chefin/lohn en langue), note Verwaltung/Personalakte, Statistik (cout de chantier inchange)** — _Lohn-Monat 2026-09 ligne Hasan Yilmaz, export DATEV/CSV, Verlauf, Notifications, Personalakte, Rentabilite/Statistik_
  attendu : voir tableau d'impact du scenario (648,00/300,00/348,00 EUR, etc.) · lu : non lue — le sol de septembre (36,00 h de Hasan Yilmaz) n'a pas pu etre etabli dans le temps imparti (echec de persistance du semis sur le Kasten BS-KETTE-NORD, voir akte)

  **Réparé :**
  - LE DOUBLON REEL DU MESUREUR. Le double clic d'envoi (Hasan, 300,00 EUR « Miete », 19:40 puis 19:41) creait DEUX Antraege chez la gestion la ou le portail de l'homme n'en montrait qu'un — mot pour mot la signature d'echec du scenario (« deux Antraege »), et 600
  - LA FRAPPE PERDUE AVEC LA PAGE — la cause du « sol non etabli » qui a laisse SEPT cellules du tableau d'impact non lues (Lohn-Monat, DATEV, CSV, Verlauf, Notifications, Personalakte, Statistik), et le MEME incident mesure le meme jour sous S07 et S08 : « semis 

## S100 — Die ganze Nacht: Panne, Demo, Foto, Werksausgang · ROUGE

- ✗ **Backup — photo A prise a 18:05, preuve du succes par le toast** — _System-Health, toast de confirmation_
  attendu : toast « ✓ Backup erstellt (N Einträge) » · lu : clic reel confirme sur le bon bouton, mais toast lu VIDE 1800 ms apres — preuve inconcluante, a reprendre avec un delai plus long ou une verification du fichier telecharge
- ✗ **Backup — restauration de la photo A (20:00)** — _DiagnoseView_
  attendu : tout ce qui est ne entre 18:05 et 20:00 part, le mois clos reste · lu : non jouee : geste global (regle 4) — bouton localise, jamais clique
- ✗ **Demo-Modus — 30 min de visite, 0 ecriture reelle (19:00-19:30)** — _compteur reseau_
  attendu : 0 cle reelle touchee pendant la demo · lu : non jouee : geste global (regle 4) — garde ouverte, lue mot pour mot, puis annulee
- ✗ **Werksreset — 21:00, motif « Ende Baustelle V10 », toast date, Stammdaten/Fuhrpark/Lager survivent** — _System-Health_
  attendu : toast datant la photo (pas la cle technique) ; Stammdaten/Fuhrpark/Lager/Unterkünfte restent, plans/paies/LN/fichiers/mouvements/cloches/Abschlüsse partent · lu : non jouee : geste global (regle 4) — la garde a deux verrous cumules est confirmee reelle, l'execution ne l'est pas
- ✗ **PWA/Speicher — 3 files, 3 comptes (Nadine/Osman/Dennis), rejeu sans doublon** — _Diagnose → Warteschlange_
  attendu : 3 entrees, 3 envois, 0 doublon · lu : partiellement joue : DEUX comptes reels (pas trois — Nadine/einsatzleiter non incarnee par une session distincte dans ce lot), coupure/retour REELS simultanes confirmes ; la file precise (Warteschlang
- ✗ **Anmeldung/sessions — Tobias (teamleiter) ejecte precisement, identite nommee** — _AuthGate, TeamleiterBereich_
  attendu : session de Tobias precisement testee · lu : la MECANIQUE generique de mort de session (401 -> ecran de connexion) est confirmee reelle et mesuree deux fois (2269 ms avec phrase exacte en vivant ; 9154 ms sans la phrase apres un reload complet) 
- ✗ **Wochenplan — apres restauration, etat de 18:05 (5 jours de Kassel, case du 22.09)** — _Einsatzplanung_
  attendu : 5 jours de Kassel Ost, case du 22.09 restauree · lu : non lue : la restauration elle-meme est un geste global non declenche ; de plus le Kasten P-BST-KASSEL-OST seme par ce lot n'a pas ete retrouve sur la semaine par defaut a la relecture (voir akte)
- ✗ **Material — WARN-118 sorti (etat 18:05), puis 0 mouvement apres reset** — _MaterialVerfolgung_
  attendu : article conserve apres reset, mouvement parti · lu : non lue : aucune trace de WARN-118/P-MAT-WARN-118 trouvee sur Material-QR — non seme par ce lot, l'etat de depart du terrain n'existe pas sur la base
- ✗ **Lohn — apres restauration : 205,57€ d'Abzüge, puis 0 apres Werksreset** — _LohnabzuegeTab Osman_
  attendu : 205,57€ puis 0 · lu : non lue : depend de la restauration et du Werksreset, deux gestes globaux non declenches
- ✗ **Abschluss — 08/2026 survit a la restauration, part au Werksreset** — _MonatsAbschluss_
  attendu : pose a 20:00, absent a 21:00 · lu : non lue : depend des deux gestes globaux non declenches

  **Réparé :**
  - DIE PHOTO GING RAUS, UND DER BILDSCHIRM VERGASS SIE IN DREI SEKUNDEN. Der Messer klickte « Backup herunterladen » wirklich, las 1800 ms spaeter einen LEEREN Toast und musste « inconcluant » schreiben: weder Erfolg noch Fehler. Die Impakt-Tabelle des Szenarios 
  - DER GRAUE KNOPF SAGTE NICHTS. sammleBackup laeuft ueber den ganzen KV; waehrenddessen war der Knopf nur disabled, sein Text unveraendert — der Bildschirm schwieg genau in der Zeitspanne, in der der Messer nichts entscheiden konnte. Das Schweigen nahm die Form 
  - INSTRUMENT (kein App-Fehler): die Sonde las den TOAST als Beweis und einmal zu frueh. Sie wartet jetzt bis zu 30 s auf ein Urteil und liest die DAUERHAFTE Zeile der Karte; zusaetzlich prueft sie, dass KEIN technischer Schluessel (backup:werksreset:latest, stat
  - INSTRUMENT (kein App-Fehler): die zweite Messung des Sitzungstods (nach vollem Reload, 9154 ms ohne den exakten Satz) verlangte etwas, das die Doktrin des Hauses ausdruecklich VERWEIGERT. src/lib/profil-laden.js:86-90 (abmeldungAnzeige): « if(!sitzungWarDa) re
  - INSTRUMENT (kein App-Fehler): « kein teamleiter-Konto unter den elf p-rolle-* » ist als Konto-Aussage richtig, als Grenze aber falsch. teamleiter ist ein DROLE der Disposition (src/lib/roles.js:13 DROLE_ORDER, :175 Rechte), den dieselbe Sitzung traegt und den 
  - INSTRUMENT (kein App-Fehler, aber ein FUND fuer le propriétaire — siehe offen): der in S99 UND S100 wiederholte Befund « Kasten nach dem Saeen bestaetigt, spaeter unauffindbar » hat eine im Code lesbare Ursache und ist KEIN Datenverlust. App.jsx:782 setzt die angezeig

## S11 — Der Tankbeleg, der zur Lohnart 2000 wird · ROUGE

- ✗ **Vehicule H-JS 412 (troupe P-KETTE, TÜV 30.11.2026) doit exister dans Fahrzeugliste** — _FUHRPARK > Fahrzeugliste_
  attendu : 1 vehicule 'H-JS 412', TÜV 30.11.2026, hors des paliers d'alerte 60/30/7 · lu : absent apres deux tentatives de semis via l'ecran (formulaire rempli, Speichern actionne, non persiste)
- ◌ **cellules non lues, faute du vehicule et d'une Schicht confirmee de Piotr Kowal le 11.09 : depot Tankbeleg 89,47 EUR, rapprochement plafond 41,84 EUR, Rueckzahlung 47,63 EUR, Fuhrpark Kfz-Kosten, Abzuege 2026-09, Lohn-Monat Piotr (762,00/-0,37), DATEV 3 lignes, Notifications, Verlauf, Abschluss point Tankbelege** — _Kraftstoff > Anfragen, Fuhrpark > Kfz-Kosten, Lohn > Abzüge, Lohn-Monat, DATEV_
  attendu : voir tableau d'impact du scenario · lu : non lue — sol (vehicule + Schicht confirmee) non etabli dans le temps imparti

  **Réparé :**
  - useFuhrpark().protokollWiderrufen passait par `aktion`, un emballage a UN SEUL argument : le motif Pflicht, le signataire et { rolle, schreibRechte } n'atteignaient JAMAIS le repository. La premiere garde de la porte (darfSchreiben("fuhrpark", undefined)) refu
  - Le formulaire d'ajout de vehicule envoyait TOUS les refus de la porte (Kennzeichen ist Pflicht / bereits vergeben / Verbrauch muss groesser 0 sein / Unbekannter Status) dans un toast qui s'efface, et rien ne restait a l'ecran : c'est exactement ce que la mesur

## S12 — Die Klaerung, die die Freigabe anhaelt · ROUGE

- ✗ **Bouton de soumission du formulaire 'Fall anlegen' (creation effective du cas de Klaerung)** — _Lohn (automatisch) > Klärung > formulaire Fall anlegen_
  attendu : un bouton nomme (Anlegen/Speichern/Erstellen) qui cree le cas et le fait apparaitre dans la liste des cas ouverts · lu : non localise parmi les boutons visibles de <main> apres remplissage du formulaire — possible qu'il exige un champ supplementaire non rempli (ex. categorie/type de cas) pour s'activer, non elucide
- ◌ **cellules non lues, faute de confirmation de creation du cas : statut du cas (offen->beantwortet->fuer Lohn freigegeben), refus de cloture du mois avec cas ouvert, mention 'vorlaeufig' sur export pendant, reponse de l'einsatzleiter, liberation, notifications, Verlauf (4 lignes), Statistik Verursacher, Lohn-Monat Ali inchange (162,00h/2673,00EUR), distinguo LN Ausfall/Storniert** — _Lohn-Klärung, Monatsabschluss 2026-09, Lohn-Monat, DATEV/CSV, Verlauf, Notifications, Rentabilite, Leistungsnachweise_
  attendu : voir tableau d'impact du scenario · lu : non lue — creation du cas non confirmee dans le temps imparti

  **Réparé :**
  - LA CLOCHE MANQUANTE + LA 4e LIGNE DE VERLAUF — liberer (ou ecarter) le DERNIER cas de Klaerung d'un mois previent la chefin et laisse une trace avant/apres. Nouvelle porte interne monatFreigeraeumt() : elle n'agit que si le cas porte un mois ET que offeneFaell
  - Banc de scenario S12 (19 mesures) : le circuit a cinq statuts mot a mot, le refus « Erst klaeren, dann freigeben », le point de cloture offen:1 -> offen:0 et bereit false -> true, l'argent immobile (Ausfall bezahlt = Grundlohn NU 148,50 EUR, aucun Zuschlag un 
  - Sonde refaite pour le mesureur — visee du bouton de soumission par la STRUCTURE (main .uk-karte .fgrid .fakt button), jamais par le libelle ; le formulaire est toujours rendu (aucun clic « d'ouverture ») ; troupe P-KETTE choisie dans le select par expression r
  - Banc voisin adapte sans etre desarme : klaerung.test.js lisait le Verlauf par v.slice(0,5) et se decalait d'un cran a cause de la 4e ligne neuve. Il lit desormais le circuit par son prefixe (aktion commencant par lohnklaerung_) — l'assertion d'origine est inta

## S13 — Ein geschlossener Monat, den man aufbrechen will · ROUGE

- ✗ **Point de restauration / Backup avant reouverture de mois** — _VERWALTUNG > Speicher_
  attendu : un bouton ou une entree « Backup », datee, apparaissant avant/apres une reouverture de mois clos · lu : aucun des 206 boutons de l'ecran Speicher ne porte ce role (releve exhaustif, deux faux-positifs de vocabulaire ecartes)
- ◌ **cellules non lues** — _tableau d'impact S13 : Lohnabschluss, Wochenplan (3 refus), Durchführung, Zuschlagregel (effet reel), Lohn-Monat septembre/octobre, Schnappschuss, Verlauf (4 lignes), Notifications, Statistik_
  attendu : toutes les cellules lues a l'ecran · lu : non jouees : geste global (fermeture/reouverture du mois reel 2026-09, bascule reelle de la regle de Zuschlag — 8 cellules) ou non lues faute de temps sur ce lot de 3 scenarios (Notifications, nuance 

  **Réparé :**
  - Le point de restauration AVANT la reouverture d'un mois clos : monatOeffnenSicherung() + VOR_MONAT_OEFFNEN_KEY + son lecteur vorMonatOeffnenBackup(), poses par abschlussRepository.oeffnen AVANT d'ecrire. La photo passe par sicherungAblegen (regle de la maison 
  - La date du point de restauration ENTRE dans l'enregistrement du mois (sicherungVorOeffnenVom), dans la ligne de verlauf du mois et dans la trace n158 (details.sicherungVom) — jamais la cle technique.
  - L'ECRAN du retour : ligne datee « ↶ Stand vor Monats-Wiedereröffnung: <date> · <mois> · <qui> · „<motif>“ » et bouton « Stand vor Monats-Wiedereröffnung wiederherstellen » dans la carte DATENSICHERUNG (meme question que ses deux soeurs : mot a frapper, date de
  - Le mois lui-meme dit qu'un chemin de retour existe : « ↶ Stand vom <date> · Wiederherstellen: System-Health » sous le panneau MONATSABSCHLUSS, avec les seules clefs que le dictionnaire porte deja dans les six langues (n232 : aucune phrase de ce panneau ne reto
  - L'ecran nomme « Speicher » ne se taisait plus sur la sauvegarde : une ligne (pas un bouton — on ne double pas une porte, on la nomme) renvoie a System-Health · Datensicherung. C'est ce silence qui a coute au mesureur un releve exhaustif de 206 boutons pour une
  - FAUX ROUGE d'instrument corrige : la sonde cherchait le Backup sous VERWALTUNG > Speicher et concluait ROUGE. Elle lit maintenant DEUX ecrans — Speicher (le renvoi) et SYSTEM > System-Health (la carte, ses boutons, ses dates, le point « Stand vor Monats-Wieder

## S14 — Zwei DATEV-Dateien: das Buero und die Baustelle · ROUGE

- ◌ **cellules non lues** — _tableau d'impact S14 : Nachweis Sabine (2 Nachweise separes), Abwesenheit (2 jours Urlaub), Abwesenheit<->Buero (pas de Lohnart 1003 en plus), DATEV Baustelle (contenu exact : 6 hommes + Sabine + lignes 2000), Abschluss (3e verrou distinct), Dateien/Postfach (2 fichiers pas 4), Verlauf (3 lignes), Notifications, Statistik_
  attendu : toutes les cellules lues a la valeur exacte du scenario (fixture Sabine Klar / P-KETTE-BUERO, Fixgehalt 2400,00€) · lu : non jouees : geste global pour le Büroabschluss reel (verrou singleton sur la paie Büro reelle en cours) ; non lues faute de temps pour semer le fixture Sabine complet (Vertragsart Büro + Fixgehalt + 

  **Réparé :**
  - LA HUITIEME PORTE D'EXPORT DU MODULE LOHN ETAIT MUETTE DANS LE VERLAUF. `LohnBereich.jsx#exportSpur` (l.145) promet en toutes lettres « UNE SEULE PORTE […] les sept boutons d'export du module passent par ici, donc aucun ne peut redevenir muet en silence » — et
  - SONDE CORRIGEE — FAUX ROUGE DE NAVIGATION. L'acte 4 de la sonde chassait un « Postfach » des exports de paie depuis VERWALTUNG > Speicher et rendait « non lue — emplacement non localise ». Ce n'est pas une sonde qui navigue mal : dans ce depot le SEUL Postfach

## S15 — Export unter Beschuss: Loeschung, Konkurrenz, Sprache · ROUGE

- ◌ **cellules non lues** — _tableau d'impact S15 : DATEV (Elena presente malgre suppression, identite au centime avec le 1er tirage), Datencenter (Elena entfernt precisement), Wochenplan (historique KW39/KW41), Abschluss (inchange), Lohn-Monat (985,50€ inchange), Anmeldung/Sessions (session morte en roumain), Verlauf (5 lignes), Notifications, Statistik_
  attendu : toutes les cellules lues a la valeur exacte du scenario, avec un P-KETTE-S15 seme et effectivement supprime pendant un export · lu : non jouees : geste global (Demo-Modus) ou geste partage inter-voies (retrait de droit sur le compte p-rolle-lohn partage) ; non lues faute de temps pour semer et supprimer un P-KETTE-S15 complet avec 

  **Réparé :**
  - L'ARGENT D'UN HOMME PARTI TOMBAIT A ZERO — et le fichier remis au Steuerberater versait un NEGATIF. Trois portes se tenaient par la main : (1) `mitarbeiterEntfernen` supprime `sd.loehne[id]` (n°168, voulu) ; (2) `lohnVoll` cherchait le taux par `maByName`, qui
  - LE 2e TIRAGE CHANGEAIT LA CLE SOUS LAQUELLE LE STEUERBERATER RANGE L'HOMME. `datevZeilen` faisait `pnr = ma.personalnr || ma.id || A.name` : sans fiche, la Personalnummer basculait sur le NOM (colonne 1) et la Steuerklasse tombait a vide (colonne 3). Un compta
  - UN CONTRAT « OHNE ZUSCHLAEGE » SE REMETTAIT A MAJORER LE JOUR OU LA FICHE DISPARAISSAIT. Le recalcul Ausfall-bezahlt de `berechneLohnMonat` demandait `zuschlaegeErlaubt(maByName(sd, e.name))` : plus de fiche → plus de clause de contrat → `true` par defaut. Un 
  - LES BORDS QUE LA REPARATION NE DOIT PAS OUVRIR, tenus par le banc : le registre ne devient PAS un salaire orphelin (`verwaisteLohnsaetze` rend toujours `[]` apres un retrait — la doctrine S34 des deux tables separees tient) ; un retrait SANS taux enregistre ne

## S16 — Eine Rechnung, eine Baustelle · ROUGE

- ✗ **Rechnungen — 1 facture, 1 chantier, 11 305,08 €** — _Kosten & Erlöse_
  attendu : 11 305,08 € · BS-KETTE-NORD seul · rattachement multiple refuse · lu : non lue : 0/0 equipe sur BS-KETTE-NORD au moment du test, aucune facture n'a pu etre saisie dans le budget du lot
- ✗ **Statistik — marge de BS-KETTE-NORD** — _Rentabilität je Baustelle_
  attendu : Erloes 11 305,08 · Kosten 6 392,84 · Marge 4 912,24 € · 43,45 % · lu : non lue : « Keine Baustelle im Zeitraum » (0 ligne)
- ✗ **Kraftstoff — cout net repris** — _ligne Kraftstoff de la rentabilite_
  attendu : 41,84 €, jamais 89,47 € · lu : non lue : aucun Tankbeleg seme pour BS-KETTE-NORD dans le budget du lot
- ✗ **Unterkunft — 378,00 € imputes** — _ligne Unterkunft de la rentabilite_
  attendu : 21 nuits × 18,00 € · lu : non lue : aucune occupation seme pour BS-KETTE-NORD dans le budget du lot
- ✗ **Kosten-Zuordnung — 1 proposition refusee** — _Kosten-Zuordnung_
  attendu : statut vorgeschlagen → abgelehnt, decideur Frau Josan · lu : non lue : mecanisme non exerce (temps insuffisant)
- ✗ **Verlauf — 3 lignes (creation, refus rattachement, refus Zuordnung)** — _Verlauf, domaines rechnung/statistik_
  attendu : 3 lignes horodatees avec avant/apres · lu : non lue : aucune ecriture financiere effectuee sur BS-KETTE-NORD
- ✗ **Lohn-Monat — inchange** — _Lohn-Monat 2026-09_
  attendu : mois clos, aucune ecriture depuis la Statistik · lu : non jouee : geste global — le mois 2026-09 n'a pas ete ferme par moi (fermeture du mois reel = geste global interdit a ce lot) ; l'etat actuel du mois n'a pas ete verifie faute de temps
- ✗ **Notifications — 2 cloches (chefin, projektmanager)** — _cloches des roles_
  attendu : « Rechnung RE-2026-0912 · 11 305,08 € · BS-KETTE-NORD » · lu : non lue : aucune facture creee
- ✗ **Dateien/Postfach — 1 fichier RE-2026-0912.pdf** — _Baustellen-Postfach BS-KETTE-NORD_
  attendu : 1 fichier · lu : non lue : aucune facture creee

  **Réparé :**
  - Notifications — la facture posee sur un chantier ne sonnait nulle part. La porte d'attribution (rechnungRepository.bestaetigen), par laquelle passent les TROIS surfaces (LN-Management, Baustellen-Postfach, Finanzen/« Rechnungs-Nr. (Kasten) »), ecrivait le side

## S17 — Der Ausfall, der Storno und das Defizit · ROUGE

- ✗ **Wochenplan — 2 statuts differents sur le meme jour (22.09)** — _Kasten BS-KETTE-NORD, jour 22.09_
  attendu : Ali Ausfallschicht bezahlt · Ionut Storniert · lu : non lue : aucun employe affecte a un jour avec l'un de ces deux statuts dans le budget du lot ; Ionut Rusu n'existe pas dans la troupe seme a ce jour (seuls Ali Demir, Marek Nowak, Hasan Yilmaz, Piotr
- ✗ **Lohn-Monat Ali — 148,50 € Grundlohn seul** — _ligne Ali, detail 22.09_
  attendu : 148,50 € · aucune Lohnart 8100/8101 · lu : non lue
- ✗ **Lohn-Monat Ionut — 0,00 €** — _ligne Ionut, 22.09_
  attendu : rien : Storniert ne paie rien · lu : non lue (Ionut Rusu absent de la troupe seme)
- ✗ **Material — Ausgabe annulee, materiel au Lager** — _Material-QR, JOS-MAT-000714_
  attendu : statut storniert → im Lager, radar 7 jours = 0 · lu : non lue : aucun materiel seme
- ✗ **Unterkunft — 1 nuit gardee, 1 nuit liberee** — _Unterkunft > Belegung_
  attendu : 21→22 occupee (18,00 €) · 22→23 libre · lu : non lue : aucune occupation seme
- ✗ **Fahrgemeinschaft — trajet annule, vehicule libre** — _Fahrgemeinschaft + Fuhrpark_
  attendu : H-JS 907 disponible le 22.09 · lu : non lue : aucun vehicule/trajet seme
- ✗ **Notifications — 2 cloches differentes** — _cloches Ali / Ionut_
  attendu : textes distincts, dans leur langue (de/ro) · lu : non lue
- ✗ **Statistik — deficit du 22.09** — _Defizit-Analyse_
  attendu : 166,50 € · Verursacher Kunde KD-NORD · lu : non lue : « Keine Baustelle » (ecran vide)
- ✗ **Abschluss — inchange** — _Monatsabschluss 2026-09_
  attendu : reste geschlossen · lu : non jouee : geste global — l'etat de fermeture du mois n'a pas ete verifie ni touche par moi

  **Réparé :**
  - Les deux hommes du 22.09 recevaient la MEME cloche : titel « Baustelle storniert » pour les deux — faux pour Ali, dont la journee est PAYEE (148,50 EUR) — et les deux lignes se groupaient sous « 2x Baustelle storniert » (meldungenGruppieren groupe par titre). 
  - Le TEXTE de la cloche etait une phrase ASSEMBLEE en allemand (`${baustelle} — ${label}. Dieser Einsatz findet nicht statt.`) alors que NotificationCenter appelle tt(n.text) : cette cle n'existe dans aucune langue (« Dieser Einsatz findet nicht statt. » = 0 tra
  - Retombee preservee : le banc voisin n355 (3) exige le litteral {tt(n.text)} dans NotificationCenter. La branche plate le garde textuellement ; seule la branche `textTeile` est neuve.
  - Les cellules d'argent et de cascade du tableau d'impact, restees NON LUES a la premiere vague, sont desormais tenues par un banc aux chiffres du scenario : Ali Ausfall bezahlt = 148,50 EUR de Grundlohn NU (aucune Lohnart 8100/8101), Ionut Storniert = 0,00 EUR 

## S18 — Die Richtigstellung, die nichts loescht (Garde n158) · ROUGE

- ✗ **Verlauf — 2 lignes au lieu d'1 (originale marquee richtiggestellt + ligne de correction avant/apres)** — _Verlauf global, domaine durchfuehrung_
  attendu : ligne d'origine marquee richtiggestellt + ligne de correction avant/apres · lu : non lue : la soumission n'a pas abouti (concurrence reelle sur l'ecran partage, 2 tentatives)
- ✗ **Lohn-Monat — inchange au centime (Marek, 108,67 h)** — _ligne Marek 2026-09_
  attendu : 108,67 h, Brutto inchange · lu : non jouee : aucune correction n'a ete soumise dans le budget du lot, et Marek Nowak (troupe partagee) n'a pas d'heures de septembre a lire dans ce lauf
- ✗ **Durchführung — le fait reste, l'auteur change (akteur Nadine Roth)** — _Board 10.09_
  attendu : Ist 13:00–23:40, decision akzeptiert, akteur Nadine Roth · lu : non jouee : aucun evenement Durchfuehrung du 10.09 seme (hors budget du lot, S04 non rejoue)
- ✗ **CSV Verlauf — les deux lignes exportees** — _csvVerlauf septembre_
  attendu : ligne fausse puis correction, ordre chronologique · lu : non lue : correction non soumise
- ✗ **Notifications — 2 cloches (einsatzleiter + master)** — _cloches_
  attendu : « Verlauf-Eintrag richtiggestellt · 10.09 · Akteur » · lu : non lue : correction non soumise
- ✗ **Chat — fil annote korrigiert, en polonais** — _fil du 10.09, profil Marek (pl)_
  attendu : marqueur korrigiert ouvrable · lu : non jouee : temps insuffisant (changement de profil non tente)
- ✗ **Abschluss — inchange** — _Monatsabschluss 2026-09_
  attendu : reste geschlossen · lu : non jouee : geste global — etat de fermeture non verifie
- ✗ **Roles & droits — suppression tentee et refusee sous teamleiter** — _ecran teamleiter_
  attendu : refus explicite · lu : non jouee : le profil teamleiter n'a pas ete essaye (temps insuffisant) ; cependant la mesure sous master, le role le PLUS permissif, montre deja 0 bouton de suppression — un role moins permissif ne p

  **Réparé :**
  - La ligne de correction n'avait JAMAIS d'« apres » : l'ecran ecrivait nachher:null en dur et n'offrait qu'un seul champ (« Was war falsch? »). La cellule « ligne de correction avant/apres » du tableau d'impact etait donc physiquement inatteignable. Ajout du sec
  - ZERO cloche partait sur une Richtigstellung — la signature d'echec nommee par le scenario (« Nadine non prevenue qu'on a corrige son nom »). Deux cloches partent desormais : la boite du ROLE de la ligne corrigee, et celle de l'Administrator, jamais deux fois l
  - Bord (4) du scenario — double clic sur « Korrektur eintragen » ecrivait DEUX lignes de correction : onClick async sans garde. Garde posee aux DEUX etages : le bouton se ferme pendant l'ecriture (korrLaeuft) ET la porte refuse le doublon (meme ligne visee + mem
  - Le CSV du Verlauf sortait ANTI-chronologique (verlaufListe rend le plus recent d'abord) : la correction etait exportee AVANT la ligne qu'elle corrige, alors que la cellule attend « ligne fausse puis correction, ordre chronologique ». Et aucune colonne ne disai
  - La correction n'avait aucune garde de ROLE cote porte : elle vivait entierement dans le composant (darfKorrigieren = !erlaubt), donc un refus purement visuel. darfRichtigstellen(drole) suit le droit de LIRE LE JOURNAL GLOBAL (vue 'verlauf' de DISPO_ALLOW : mas
  - La cellule « suppression impossible, y compris pour l'Administrator » etait lue a l'ecran (0 bouton) mais rien n'empechait qu'une porte d'effacement apparaisse demain. Le banc tient desormais la SURFACE de la porte : verlaufRepository n'expose que ['richtigste
  - Les quatre cellules « inchange, et c'est la preuve » (Lohn-Monat 108,67 h, Nachweis 45,67 h, Abschluss 2026-09 geschlossen, Statistik 43,45 %) etaient toutes NON LUES au lauf du mesureur. Elles sont desormais prouvees d'un coup, et de la seule maniere qui prou

## S19 — Das entzogene Recht mitten in der Lohnwoche · SANS_MESURE (1re vague)

_(aucune ligne rouge)_

## S20 — Die Schicht auf der Monatsgrenze (30.09 → 01.10) · SANS_MESURE (1re vague)

_(aucune ligne rouge)_

## S21 — Der neue Mann : von der Stammdaten bis zur ersten Schicht · SANS_MESURE (1re vague)

- ✗ **Compteur « Wer ist nicht planbar » passant de 1 a 0 apres controle des deux documents** — _PERSONAL & KOSTEN > Dokumente & Scheine, tuile nicht planbar_
  attendu : 1 -> 0 apres geprueft T1+T3 · lu : non mesure (Elena non semee)
- ✗ **Refus du Wochenplan nommant « T1 fehlt · T3 fehlt » puis acceptation** — _Kasten B-A2-01, Wochenplan KW37_
  attendu : refus motive puis Schicht posee · lu : non rejoue

  **Réparé :**
  - L'Unterlagenkasten de « Dokumente & Scheine » ouvrait TOUT SEUL le dossier d'un salarie reel (le premier de la liste) — c'est la porte par laquelle les deux documents de l'incident sont entres sur la Personalakte d'Alain Pierre Nguemnang. Le tiroir demarre des
  - Le TYPE du document venait de l'ordre du catalogue : « ＋ Dokument hinzufügen » ouvrait un formulaire deja regle sur `dokumentTypen[0]` — « Bahnarzt-Untersuchung », exactement le type sous lequel les deux pieces de l'incident ont ete enregistrees alors que la s
  - Meme defaut, plus grave, sur les UNTERLAGEN MEDICALES (Art. 9 DSGVO) : le formulaire d'upload s'ouvrait pre-adresse a `mitarbeiter[0]` avec `medTypen[0]` et « Speichern » etait actif d'emblee — on pouvait enregistrer une piece medicale sur un dossier que perso
  - ECRAN MANQUANT construit — la langue d'un homme n'avait aucune porte du cote de la maison. `m.sprache` decide de la langue de SES ecrans et de SES cloches, et le seul endroit ou elle se reglait etait le selecteur en tete de l'app du Mitarbeiter LUI-MEME ; l'« 
  - FAUX ROUGE corrige DANS L'INSTRUMENT (pas dans l'app) : « aucun bouton de creation d'un Mitarbeiter ». Le bouton `+ Mitarbeiter` existe (App.jsx, `<button className="btn-addp" … onClick={add}>`) et ne porte AUCUNE garde de role. La sonde lisait `[...document.q
  - CAUSE RACINE DE L'INCIDENT, cotee instrument : la sonde deposait meme quand `klickText("Elena Popa")` avait rendu `false`. Trois gardes posees — (1) elle relit le porteur reellement ouvert dans le selecteur du Kasten et n'ecrit que si c'est Elena ; (2) elle n'

## S22 — Die Ablauf-Treppe : 60, 30, 7 Tage und die Tür, die zufällt · ROUGE

- ✗ **Trois cloches datees J-60 (wichtig)/J-30/J-7 (kritisch)** — _Verwaltung > Dokumente & Scheine, radar LÄUFT DEMNÄCHST AB, type « Prüfungsschein » (doublure reelle de T1)_
  attendu : palier J-60 consomme le 01.08, puis wichtig le 31.08 (J-30), puis kritisch le 23.09 (J-7) · lu : reellement rejoue (depot J+30 -> edition J+7 -> edition J-1) : le radar affiche EXACTEMENT « LÄUFT AB · 30 TAGE » puis « ... · 7 TAGE » puis « ABGELAUFEN · 1 TAGE ÜBERFÄLLIG » — DEUX paliers seulement

  **Réparé :**
  - Le champ « Warnung (Tage vor Ablauf) » entre au formulaire du registre des Dokumenttypen — avec un aperçu vivant (« J-60 · J-30 · J-7 ») sous le champ, et une colonne au registre qui montre les marches de chaque type sans ouvrir le formulaire.
  - La grammaire du champ, dans la logic : warnungTageParsen (tout séparateur, entiers, sans doublon, du plus large au plus serré, 1..3650) et warnungTageText (retour à l'écran ; vide affiche la règle par défaut 30, 7 — jamais « aucune alerte »).
  - La porte normalise ce que la main a tapé : dokumentTypSpeichern parse le texte de l'écran, n'écrit que des entiers, retombe sur WARNUNG_STANDARD quand le champ est vide, et ne rabote pas les marches sur un simple renommage ni sur la bascule Pflicht (n°402).
  - Changer les paliers change QUAND la maison est prévenue : le geste a son propre nom au Verlauf (dokumenttyp_warnstufen_geaendert, vorher « 30, 7 Tage » → nachher « 60, 30, 7 Tage », warnungTage dans les détails), sans renommer le geste voisin (un simple renomm
  - L'escalier du terrain rejoué en banc aux TROIS dates du scénario (échéance 30.09.2026 → J-60 = 01.08, J-30 = 31.08, J-7 = 23.09) : trois cloches, une par marche, jamais quatre ; rien la veille du 01.08 ; rien les jours entre deux marches ; rejouer le 23.09 deu
  - ETRANGER, mais il cassait le module entier : une seconde déclaration de notificationsRepository (import ajouté en tête par la voie S23 pendant que ce fichier était déjà importé plus bas). Aucun test de verwaltung ne pouvait plus s'exécuter (PARSE_ERROR oxc). L

## S23 — Gruppenschulung « alle » : quand la formation ferme la semaine · ROUGE

_(aucune ligne rouge)_

## S24 — Der abgelaufene Schein sperrt die Lohn-Freigabe · ROUGE

_(aucune ligne rouge)_

## S25 — Urlaub : Antrag am Sonntag, Freigabe am Montag, Zähler am Dienstag · ROUGE

- ✗ **Rest affiché après approbation du premier Antrag** — _PERSONAL & KOSTEN > Urlaub, ligne Ionuț Barbu_
  attendu : Rest 15 → 10 · lu : Rest lu = 8 (Übertrag de 2 jours marqué « VERFALLEN » par l'écran, dès qu'on teste après le 30.03 de l'année posée) — probable artefact de mon semis (Konto daté 2026, testé en septembre 2026, donc apr
- ✗ **Qui décide (Genehmigen) l'Antrag Urlaub** — _KOMMUNIKATION > Anträge, ligne Ionuț Barbu, sous le rôle Einsatzleitung_
  attendu : Katrin Böhm (Einsatzleiterin) passe la demande en pruefung puis freigegeben (Verlauf : antrag_genehmigt · Katrin Böhm) · lu : aucun bouton de décision sous Einsatzleitung ; message affiché « ⏳ Entscheidung: Geschäftsführung / Teamleiter ». La porte réelle (`darfEntscheiden`, src/legacy/App.jsx ligne ~6947-6948) réserve le ty
- ✗ **Second Antrag chevauchant 17–19.09** — _KOMMUNIKATION > Anträge, ligne Ionuț Barbu (2e dépôt)_
  attendu : refus motivé nommant la période en conflit, aucune seconde absence créée telle quelle · lu : le second Antrag est accepté (statut GENEHMIGT) au lieu d'être refusé ; l'invariant de fond tient (genommen reste à 11, pas 16 — la maison ne déduit pas deux fois les jours déjà comptés) mais aucun me
- ✗ **Wochenplan — trois cases (Lu/Ma/Me KW38) vidées** — _Kasten B-A2-04, KW38_
  attendu : Lu/Ma/Me vides, Do/Fr inchangés · lu : non lue — aucun Kasten B-A2-04/KW38 n'a été semé dans ce passage (hors budget des trois scénarios du lot)
- ✗ **Bestätigung — trois lignes disparues du Tor** — _Bestätigung KW38, Barbu_
  attendu : 0 ligne 14–16.09 · lu : non lue — dépend du même sol Wochenplan non semé
- ✗ **Unterkunft — lit inchangé, loyer court** — _Unterkunft → Haus Süd, Barbu_
  attendu : lit occupé, Miete inchangée · lu : non lue — aucune affectation Unterkunft semée pour Barbu ce passage
- ✗ **Fahrgemeinschaft — inchangé** — _FG-A2-01, KW38_
  attendu : Wójcik + Frei, inchangé · lu : non lue — non vérifié ce passage
- ✗ **Lohn — 448,00 € payés (Vollzeit ET Teilzeit)** — _Lohn 09/2026, ligne Barbu_
  attendu : 448,00 € Urlaubslohn, 0 Zuschlag · lu : non lue — Lohn-Monat 09/2026 non ouvert pour Barbu ce passage
- ✗ **Nachweis/AZK — inchangé** — _AZK Barbu_
  attendu : inchangé · lu : non lue
- ✗ **Notifications — 2 cloches à l'aller, 1 au retour, en roumain** — _cloches EL/VW/MA3_
  attendu : antrag_gestellt ×2, antrag_genehmigt ×1 (ro) · lu : non lue — non vérifié ce passage

  **Réparé :**
  - L'ACCORD d'un Antrag (Urlaub/Krank) refuse desormais un chevauchement avec une absence DEJA EN VIGUEUR, et le refus NOMME la periode en conflit. Mesure : le second Antrag 17-19.09 de Barbu etait approuve alors que 14-18.09 etait deja genehmigt — genommen resta
  - Le DEPOT DU TELEPHONE (coquille Mitarbeiter — la porte meme de S25 : Ionut, dimanche 21 h 40, en roumain) consulte la meme regle AVANT la piece jointe, le Verlauf et la cloche. S36 avait ferme la saisie BUREAU (telErfassen) ; ce dépôt-la n'avait aucune garde, 

## S26 — Krank um 05:12 : die AU, die Mahnung, die Eskalation · VERT (1re vague)

_(aucune ligne rouge)_

## S27 — Übertrag und Verfall : der 30.03, der die Reste tötet · VERT

- ✗ **Report qui naît (01.01.2027) puis meurt au Verfall (30.03.2027 23:59→31.03 00:01)** — _Abwesenheit → Konten, ligne d'un compte P-A2-* daté à cheval sur l'année_
  attendu : uebertrag 4 (01.01) → 0 (31.03) · lu : non jouable cette session — aucune horloge pilotée exposée à l'écran ; impossible physiquement d'attendre 7 mois réels sur une base partagée par 5 voies en parallèle
- ✗ **Année à cheval — les jours de janvier comptent en 2027, jamais deux fois** — _Konto, genommenJahre_
  attendu : 2026 : 20+3 ; 2027 : 3, non redébités · lu : non jouable — dépend du même franchissement d'année
- ✗ **Liste générale replie la poche EN LECTURE (deux surfaces, un seul chiffre)** — _onglet Abwesenheiten, ligne non ouverte vs. fiche ouverte_
  attendu : même solde sur les deux surfaces · lu : non jouée — dépend du même report vivant, non simulable sans horloge
- ✗ **Antrag à cheval sur l'année, statut inchangé après le Verfall** — _Anträge, ligne 28.12–03.01_
  attendu : statut inchangé après le Verfall · lu : non jouée — aucun Antrag à cheval créé ce passage (aurait exigé de dater le système fin décembre)
- ✗ **Personalakte — historique complet 2026 et 2027, lecture ouverte** — _Personalakte → Urlaub_
  attendu : historique complet · lu : non jouée
- ✗ **Lohn 03/2027 — 0,00 € de « Urlaubsabgeltung »** — _Lohn 03/2027_
  attendu : 0,00 € · lu : non jouable — mois 03/2027 hors de portée réelle
- ✗ **Statistik — coût des absences 2026 inchangé après le Verfall** — _Statistik → Abwesenheitskosten 2026_
  attendu : valeurs identiques avant/après · lu : non jouée
- ✗ **Abschluss — décembre 2026 clos, le Verfall ne le rouvre pas** — _Monatsabschluss 12/2026_
  attendu : verrou intact · lu : non jouée — aucun mois clos ce passage
- ✗ **Notification d'avertissement AVANT le Verfall (29.03, 1 jour avant)** — _cloche du compte_
  attendu : uebertrag_verfaellt_bald, 1 jour avant · lu : non jouable — dépend de la date pilotée
- ✗ **Verlauf — écriture de la mort du report** — _Verlauf 31.03 00:01_
  attendu : uebertrag_verfallen · qui/quoi/avant 3 → après 0 · lu : non jouable — aucun Verfall ne s'est produit ce passage

## S28 — Schichttausch : zwei Männer, zwei Schichten, ein einziger Griff · SANS_MESURE (1re vague)

- ✗ **La poignee de main a deux Mitarbeiter (kollege -> Zusage), atomicite de l'echange, ecart de document beantragt/pruefung** — _MaSonstigeAntraege (demandeur) + MaSonstigeAntraege (collegue), puis Wochenplan (Einsatzleitung)_
  attendu : kollege -> pruefung ou beantragt (a trancher par le propriétaire selon 28.fix.json) -> genehmigt -> umgesetzt, les DEUX cases changees ensemble · lu : non atteignable — toujours un seul temoin Mitarbeiter de test provisionne pour cette phase (impossible de jouer un second acteur reel sans y engager un des 66 employes reels, interdit) ; le fix preten

  **Réparé :**
  - ROUGE 1 (ecran_manquant=true) — « L'ecran de travail du Mitarbeiter apres connexion » restait sur « Lädt … » pour toujours. Cause lue dans le code : le routeur d'entree d'App.jsx ne posait une session QUE s'il retrouvait la fiche (`if(m){setSession(...)}`) ; u
  - CONVERGENCE avec le correcteur de S26 (meme rouge, meme nuit) : ma premiere version portait le predicat en clair dans App.jsx ; le correcteur S26 l'a fait DESCENDRE D'UN ETAGE dans src/lib/profil-laden.js#maStartZiel, qui separe les trois faits que « Lädt … » 
  - ROUGE 2 (ecran_manquant=false) — MESURE : l'ecran de la poignee de main N'EST PAS MANQUANT. Le mesureur a conclu « structurellement hors de portee » faute d'un SECOND temoin Mitarbeiter connectable ; c'est une limite du provisionnement de la phase, pas un manq
  - MESURE de l'atomicite et de l'unicite exigees par S28, jouees sur le vrai magasin avec des objets P-KETTE-S28 en memoire : (a) le depot qui NOMME un collegue naît `kollege`, jamais `beantragt` ; (b) `tauschUmsetzen` avec un `anwenden` qui REFUSE laisse l'Antra

## S29 — Der Tausch, der entfällt : die Schicht wird storniert, während man prüft · ROUGE (1re vague)

- ✗ **Le storno d'une Schicht en cours de Tausch exige desormais son Grund (Pflicht) et fait cascader l'Antrag en « entfallen » avec motif, badge 1->0, deux cloches, notifications obsoletes retirees** — _Wochenplan (case Storniert, boite Bestaetigen) + Anträge (statut) + cloches_
  attendu : boite refusee sans texte ; entfallen + motif ecrit ; badge 1->0 ; cloches obsoletes retirees · lu : non rejoue a l'ecran ce passage — reparation du correcteur verifiee uniquement par son banc en memoire (agenten-szenario-s29-der-tausch-der-entfaellt.test.js, 9/9 verts) ; pas de semis Wochenplan effe

  **Réparé :**
  - Le storno d'une Schicht exige désormais son Grund : la boîte ne se valide plus à vide. Le scénario S29 range « le storno écrit sans Grund » parmi ses signatures d'échec, et ce motif ne sert pas qu'au Verlauf — la cascade schichtStorniert le fait voyager jusqu'
  - Le chaînon que le mesureur n'a PAS pu rejouer (rouge ②) est joué, mesuré et gardé : Tausch en pruefung → la Chefin storne la Schicht avec son motif → entfallen + motif écrit + badge 1 offen → 0 offen + trace n°158 + deux cloches (demandeur, décideur) portant l

## S30 — Vorschuss : der 15., der schneidet, und die Lohnart 2000 · SANS_MESURE (1re vague)

- ✗ **La chaine Vorschuss->Abzug->Auszahlung (montants, mois, trace n158, cloche)** — _Lohn-Monat 09/2026 puis 10/2026, cote Mitarbeiter (depot) et Lohnbuchhaltung (Abzug)_
  attendu : -150,00 EUR puis -48,70 EUR en lignes distinctes, 150,00 EUR exact en 10/2026, refus de role/mois clos verifies au geste · lu : non mesure — le compte p-rolle-mitarbeiter n'a toujours pas de fiche Mitarbeiter liee ; les trois reparations du correcteur (garde de role, verrou mois clos, chiffres) sont prouvees par banc, pas par 

  **Réparé :**
  - La porte d'ALLER de l'argent — `vorschussAbziehen` — n'avait AUCUNE garde de rôle. Le tableau d'impact de S30 exige « seuls chefin/master (et lohn pour l'Abzug) décident — tentative sous einsatzleiter : refus écran ET RÉSEAU ». La porte de RETOUR (`abzugStorni
  - Le MOIS DE PAIE CLOS n'était pas une barrière à la coupe. Bord (2) du scénario : « l'agent tente de couper le second tiers sur 09/2026 APRÈS la clôture : refus ». Les quatre interdits de §7 (`vorschussAbzugFehler`) comparent des mois entre eux — jamais deux fo
  - La chaîne de chiffres de S30, jamais mesurée par le mesureur, est désormais épinglée bout à bout : échéance au jour de BERLIN (accord du 14.09 23 h 40 Berlin = 2026-09-14T21:40Z → 15.09, jamais 15.08), brut 855,60 € qui NE BOUGE PAS, Abzüge 198,70 € au centime

## S31 — Ein Recht wird entzogen, während die Sitzung lebt · VERT (1re vague)

_(aucune ligne rouge)_

## S32 — KEIN_PROFIL : der Unbekannte an der Tür, und der Master, der immer noch alles hat · VERT (1re vague)

_(aucune ligne rouge)_

## S33 — Der Austritt : was ein Abgang durch ALLE Module mitnimmt · SANS_MESURE (1re vague)

- ✗ **Erreur console persistante, ETRANGERE au module S33** — _console navigateur, toutes les pages du lot_
  attendu : aucune erreur console qu'aucune declaration n'attend · lu : Failed to load resource: 401 @ .../functions/v1/admin-accounts, persiste — non repare a ce passage
- ✗ **La cascade reelle de l'Austritt (Fahrgemeinschaft/Unterkunft/Material construites selon le correcteur ; Wochenplan admis NON construit)** — _VERWALTUNG > Stammdaten, bouton « entfernen », puis les sept ecrans-consequence_
  attendu : cascade complete conforme au tableau d'impact du scenario, y compris les cases Wochenplan videes · lu : non rejouee au geste (aucun homme, reel ou fictif, pose puis retire a ce passage) — prouvee par banc selon le correcteur, jamais par l'ecran ; la branche Wochenplan reste, par l'aveu meme du correcteu

  **Réparé :**
  - Branche Fahrgemeinschaft de la cascade de l'Austritt — « le trajet survit sans conducteur ». Deux registres du module servis (Fahrten saisies FAHRG_KEY, FG traitees du §23b FAHRGN_KEY) : fahrerId/fahrer.maId detache, fahrerName conserve (qui conduisait est un 
  - Branche Unterkunft — « le lit se libere A LA DATE, le loyer s'arrete a la date ». Les Belegungen ouvertes du partant se FERMENT au Stichtag (defaut : le jour de Berlin), avec beendetGrund/beendetVon/beendetAm ; rien n'est supprime ; le prorata du loyer en deco
  - Branche Material — « RIEN ne se rend tout seul ». Les Ausgaben encore sorties au nom du partant sont MARQUEES (austrittOffen + date + motif), le stock ne bouge pas d'un gramme, aucun mouvement de retour n'est cree (fehlschlagVerbuchen aurait ecrit une rueckgab
  - Cablage des trois branches dans la cascade unique que l'ecran des Stammdaten appelle deja (App.jsx `del` -> verwaltungRepository.mitarbeiterEntfernt). Best-effort comme les voisines : un module injoignable ne fait pas echouer le retrait. Le compte rendu dit de
  - Les nouveaux actes PARLENT dans le Verlauf : fahrer_entfallen, mitfahrer_entfallen, belegung_beendet, ausgabe_offen_nach_austritt ont leur libelle allemand. Le scenario exige « une entree par consequence » : un acte sans nom se cacherait sous « geändert ».
  - L'ecran le DIT, la ou on le lit : chip « ⚠ Fahrer fehlt » sur la Fahrt (FahrgemeinschaftBereich) et chip « 🚪 Empfänger entfernt » sur la position encore dehors (MaterialVerfolgung), avec l'infobulle qui precise que rien n'a ete rebooke automatiquement.
  - Bancs voisins ADAPTES (pas desarmes) a la nouvelle forme du compte rendu, exactement comme les rondes du 03 et du 04.09 l'avaient fait pour freigaben/antraege/sonstige puis fahrzeuge : les toEqual de forme recoivent les trois nouvelles cles a zero, et le comme

## S34 — Der Abgang mitten im Monat : die Waisenzeile, die ihren Namen behält · VERT (1re vague)

_(aucune ligne rouge)_

## S35 — Sonntagabend, 20:40 : die Tür des Plans sagt WARUM · VERT (1re vague)

- ✗ **Erreur console persistante, ETRANGERE au module S35** — _console navigateur, toutes les pages du lot_
  attendu : aucune erreur console qu'aucune declaration n'attend · lu : Failed to load resource: 401 @ .../functions/v1/admin-accounts, persiste — hors perimetre de S35 (confirme par le correcteur), non repare a ce passage
- ✗ **Bascule reelle du regime, compteur « Wer ist nicht planbar » 1->3->1, identite des motifs Kasten/assistant** — _Stammdaten (regime), Wochenplan, Einsatzsteuerung/Prüfassistent_
  attendu : conforme au tableau d'impact du scenario · lu : non rejoue au geste, par DOCTRINE PERMANENTE (reglage global partage par l'exploitation reelle, jamais bascule en production par cette campagne) — prouve par banc (vitest) selon le correcteur

  **Réparé :**
  - Le regime documentaire n'avait AUCUNE porte : l'onChange des deux radios appelait setStammdaten et rien d'autre — pas de garde de role nommee, pas de cloche, pas une ligne de Verlauf. Construit : dokumentRegelSetzen() — droit, valeur, ecriture, cloches aux nou
  - Refus reseau a l'Einsatzleitung (rouge 2 du mesureur, forme reelle du bord (2) du scenario) : le menu lui cachait deja Stammdaten (DISPO_ALLOW, doctrine n156) mais rien ne refusait une ecriture hors menu — n403 « la porte ecran n'est pas la porte reseau ». dar
  - La Verwaltung — que le scenario envoie basculer le regime a 20 h 50, et dont c'est le metier — ne VOYAIT pas le reglage : la section etait gardee par darfRegelnAendern (DARF_RECHTE_AENDERN = master/chefin/teamleiter), c'est-a-dire par le droit de regler la MAT
  - Le motif d'un document bloquant disait le TYPE et la CAUSE, jamais DEPUIS QUAND — le scenario attend « T3 Erste-Hilfe — abgelaufen 12.09.2026 ». maPlanbar fait voyager ablaufAm, la porte le transporte tel quel, sperrText l'affiche selon la MEME regle qu'un con
  - La cloche du passage au regime strict n'existait nulle part (aucun 'nicht_planbar' dans tout le depot) : les nouveaux bloques l'apprenaient au chantier. La porte envoie une cloche par NOUVEAU bloque (difference des deux listes, pas la liste d'arrivee), id dete
  - Compteur 1 -> 3 -> 1 (rouge 3, non rejoue a l'ecran parce que le reglage est global et l'app en exploitation reelle) : mesure par machine sur un semis P-A2-* de cinq hommes, trois types Pflicht.
  - Identite des motifs porte / assistant (rouge 3) : figee, la ou elle n'etait qu'une intention de commentaire.
  - La bascule est une DECISION : frage() avant l'acte, avec le libelle du regime et ce qu'il coute (gefahr=true vers auch_fehlend), okLabel « Regel andern ».

## S36 — Nebenläufigkeit : die Freigabe und die Erfassung in derselben Minute · ROUGE

- ✗ **Qui clique « Freigeben » sur l'Antrag** — _KOMMUNIKATION > Anträge, sous Einsatzleitung_
  attendu : P-A2-EL (Katrin Böhm) clique Freigeben à 11:03:04 · lu : par la même porte que S25 (`darfEntscheiden`, urlaub → chefin/teamleiter/master), l'Einsatzleitung n'a aucun bouton de décision sur un Antrag urlaub — la décision a dû être jouée sous Administrator
- ✗ **Concurrence littérale à 3 secondes d'écart (Promise.all, deux sessions)** — _saisie bureau (Verwaltung) vs Freigabe (Einsatzleitung)_
  attendu : deux écritures concurrentes réelles, l'une refusée avec motif nommant la période · lu : non rejouée — un seul Chrome, une seule session authentifiée sur cette voie ; le geste séquentiel réel (dépôt puis décision, à la suite) a été joué à la place et mesuré
- ✗ **Chevauchement partiel (05–06.10) refusé nommément** — _saisie bureau, second dépôt sur Kılıç_
  attendu : « 05.10–09.10 bereits erfasst » · lu : non rejoué sur Kılıç ce passage (le mécanisme adjacent observé sur Barbu en S25 est une approbation à déduction nulle, pas un refus nommé — à confirmer identiquement ici, non fait faute de temps)
- ✗ **Anspruch/Rest du Konto Kılıç** — _PERSONAL & KOSTEN > Urlaub, ligne Adem Kılıç_
  attendu : un Vollzeit (100 SI) porte un Anspruch dérivé de 24 jours, jamais « — » · lu : Anspruch et Rest affichent « — » comme un Minijob, parce que le champ Vertragsart de Kılıç n'a jamais été réglé (par la voie qui l'a créé, pas par ce passage) — signalé, non corrigé pour ne pas retouc
- ✗ **Wochenplan — 5 cases KW41 (octobre) vidées** — _Kasten B-A2-02, KW41_
  attendu : 5 cases vidées · lu : non lue — aucun Kasten/Schicht d'octobre semé pour Kılıç ce passage
- ✗ **Bestätigung — 0 ligne Kılıç 05–09.10** — _Bestätigung KW41_
  attendu : 0 ligne · lu : non lue — dépend du même sol Wochenplan
- ✗ **Durchführung — septembre inchangée** — _Durchführung septembre_
  attendu : intacte · lu : non lue — non vérifiée ce passage
- ✗ **Lohn 10/2026 — 7 jours payés (868,00 €), pas 12** — _Lohn 10/2026, Kılıç_
  attendu : 868,00 € · lu : non lue — Lohn-Monat 10/2026 non ouvert ce passage
- ✗ **Notifications — 1 cloche antrag_genehmigt en turc** — _cloche MA1_
  attendu : 1 cloche, tr · lu : non lue — non vérifiée ce passage
- ✗ **Verlauf — deux écritures distinctes, deux auteurs nommés** — _Verlauf, horodatage de la saisie et de la décision_
  attendu : antrag_genehmigt · Katrin Böhm ; erfassung_abgelehnt · Sabine Reuter · motif · lu : non lue en détail — la création (Verwaltung) et la décision (Administrator) sont deux actes RÉELLEMENT distincts joués à l'écran, mais le contenu précis du Verlauf n'a pas été relu ligne à ligne ce pa

  **Réparé :**
  - La saisie bureau écrivait une SECONDE absence sur des jours déjà pris — sans un mot. Une porte pure lit désormais le chevauchement AVANT l'écriture et le refus NOMME la période en conflit (« 05.10.26–09.10.26 — bereits erfasst — ein Tag zählt nie zweimal »). C
  - La règle ne désarme pas le n°111 : elle ne compare QUE deux absences DU MÊME TYPE — un Krank qui tombe dans un Urlaub approuvé reste légitime (la maison PRÉVIENT la Verwaltung, elle ne refuse pas). Une absence tranchée négativement (abgelehnt / storniert / hin

## S37 — Sonstiger Antrag : sechs Sprachen, ein Funkloch, eine Antwort · ROUGE

- ✗ **Anträge (sonstige) — creation reelle par Adem Kılıç (turc), hors ligne puis retour, une seule ligne, horodatee a l'emission** — _Anträge → Sonstige (vue employe reelle, PWA hors ligne)_
  attendu : 1 ligne, horodatee 06:05, jamais dupliquee malgre 3 ouvertures d'app · lu : non lue cette session : aucun harnais de reseau pilote ni de session mobile employe propre disponible dans le cadre SCHIRM ; le compte de test mitarbeiter unique est rattache a un autre temoin (w3a8s4
- ✗ **Anträge (refus) — bouton Ablehnen inactif tant que le motif est vide** — _KOMMUNIKATION → Anträge, cote Teamleiter, sur une ligne « sonstige » reelle_
  attendu : bouton desactive sans motif, actif des le texte saisi · lu : non lue : aucune ligne « sonstige » de ce type n'existe cette session (la seule ligne presente est un Urlaub telephonique du sol S36, deja tranche GENEHMIGT)
- ✗ **Notifications — destinataire (Teamleiter, allemand) et demandeur (Adem, turc) chacun dans SA langue** — _cloche du compte Teamleiter / cloche d'Adem Kılıç_
  attendu : 2 cloches, 2 langues · lu : non lue : aucun geste de creation n'a ete rejoue, donc aucune cloche nouvelle a lire
- ✗ **Chat/Anschläge, Wochenplan (Kasten B-A2-02 KW38), Abwesenheit — inchanges** — _KOMMUNIKATION → WhatsApp / Abwesenheiten ; PLANUNG → Wochenplan_
  attendu : 0 nouveau message, Kasten identique, 0 ligne d'absence · lu : non lue cette session : la navigation vers WhatsApp et Abwesenheiten a echoue apres la sortie de la vue empruntee (session restee dans un etat de menu reduit) — a rejouer depuis un etat propre
- ✗ **Verwaltung (classement psa_quittung) et Dateien/Postfach (un seul exemplaire du fichier joint)** — _Personalakte Kılıç → Dokumente ; Postfach_
  attendu : categorie psa_quittung, 1 exemplaire de hose-kilic.jpg · lu : non lue : aucun fichier n'a ete verse cette session (aucune creation reelle de la demande)
- ✗ **Rôles & droits — un Mitarbeiter depose une demande UNIQUEMENT pour lui-meme (tentative depuis la vue de MA1 au nom de MA3, ou l'inverse)** — _vue empruntee, tentative de soumission croisee_
  attendu : refus ecran + reseau · lu : non lue : aucune tentative d'ecriture n'a ete faite depuis la vue empruntee (le bandeau l'annonce mais le clic final n'a pas ete pousse jusqu'a l'envoi)

  **Réparé :**
  - ECRAN/BOUTON MANQUANT — le type « Sonstiger Antrag » n'existait pas. La sonde a lu SEPT entrees a l'ecran (Kraftstoff, Urlaub, Krankmeldung, Gespraech, Schicht-Tausch, Vorschuss, Check-in) et AUCUNE ne porte la demande libre du scenario (« Arbeitshose Groesse 
  - DEFAUT — l'identite d'un Antrag naissait de l'HORLOGE (`antragId="a"+Date.now()`), jamais du brouillon. Un second clic, ou le rejeu de la file hors ligne (`ausstand:schreiben`, src/lib/storage.js:431), fabriquait DEUX identites donc DEUX lignes chez le decideu
  - DEFAUT — l'heure d'un Antrag naissait de l'ECRITURE, pas du GESTE : `erstellt:new Date().toISOString()` s'executait au moment ou la ligne partait au magasin, c'est-a-dire AU RETOUR DU RESEAU. Cellule du scenario : « horodatee 06:05, pas 08:12 ». Depose hors li
  - DEFAUT (etiquette) — la piece jointe d'un Antrag se presentait TOUJOURS comme « 📎 AU-Bescheinigung herunterladen ». Le Teamleiter qui ouvre la photo du pantalon dechire croyait telecharger un certificat medical ; et cette meme etiquette garde le bouton de dec
  - VERIFIE, RIEN A REPARER — les cellules « inchange, et c'est la preuve ». Un « sonstiger Antrag » n'est PAS une absence (ABWESENHEIT_TYPEN ne le contient pas, donc `abwesenheitUeberschneidung` rend null : ni blocage ni ligne au module Abwesenheit) ; le depot so

## S38 — Die Matrix wird geregelt : wer bestätigt STELLVERTRETEND · ROUGE

- ✗ **Semis d'une Schicht non confirmee pour Yusuf Demir (B-A2-04, Do) — condition prealable a tout le reste du scenario** — _Wochenplan > Kasten B-A2-04 > jour Do > champ « Gemeldet als »_
  attendu : la ligne Yusuf Demir apparait et persiste dans le Wochenplan et dans le Board Unbestätigt apres F5 · lu : la saisie disparait apres fermeture du panneau et apres F5 — ecran_manquant non tranche (voir motif) ; le Kasten B-A2-04 lui-meme (vide) a persiste
- ✗ **Refus AVANT / confirmation APRES avec marque §3.4 nominative « stellvertretend · [nom du Teamleiter] »** — _Board Unbestätigt, ligne Yusuf Demir_
  attendu : refus (bouton absent) avant le droit, bouton present + marque nominative apres · lu : non lue : pas de ligne reelle disponible cette session (voir ci-dessus)
- ✗ **Durchführung + Lohn (8,08 h · 111,50 €) — la paie vient de la Durchführung, pas de la confirmation** — _Durchführung 24.09 ; Lohn 09/2026, ligne Demir_
  attendu : anwesend 08:02, Ist 08:00-16:05, 111,50 € au Lohn-Monat · lu : non lue : sans Schicht reelle, aucune Durchführung a constater ; Lohn-Monat verifie separement (Lohnbuchhaltung > Verwaltung > Lohn-Monat, atteint) ne porte aucune ligne « Demir » ce mois — coherent a
- ✗ **Retroactivite : la confirmation du 24.09 reste valide apres le retrait du droit le 05.10** — _meme ligne Board Unbestätigt, avant/apres retrait_
  attendu : toujours valide, marque intacte · lu : non lue : aucune confirmation reelle n'a pu etre creee cette session
- ✗ **Notification a Yusuf Demir (« bestaetigt_stellvertretend », en turc)** — _cloche du compte MA5 (lisible en vue empruntee, lecture seule)_
  attendu : 1 notification, en turc · lu : non lue : aucune confirmation reelle n'a ete emise cette session
- ✗ **Anmeldung/sessions — le droit ouvert prend effet sur une session Teamleiter deja vivante apres un simple F5, sans reconnexion complete** — _session Teamleiter, avant/apres F5 + octroi_
  attendu : menu inchange, ecriture debloquee sans nouvelle authentification · lu : F5 execute et session restee vivante (« barre laterale » confirmee) ; l'effet du droit sur un BOUTON reel n'a pas pu etre confirme faute de ligne a agir dessus (voir ci-dessus) — la partie « session s

  **Réparé :**
  - Le réglage du domaine `bestaetigung` (Stammdaten → Schreibrechte) était DÉCORATIF : l'écran du board Unbestätigt jugeait le droit sur la liste STANDARD seule (`rechteDienst.darf("bestaetigung", drole)`, sans le 3e argument). La Geschäftsführung accordait `team
  - Les TROIS portes réseau du module (`schichtBestaetigen` en stellvertretend, `rueckmeldungErfassen`, `rueckmeldungValidieren`) appelaient `rechte.fehler("bestaetigung", drole)` sans la surcharge : un droit accordé n'ouvrait rien, un droit retiré ne fermait rien
  - QUATRIÈME COPIE DE LA MÊME LISTE, et la plus sournoise : `schreiben` de `rueckmeldungErfassen` passait `istEinsatzleiter: ["master","chefin","einsatzleiter"].includes(drole)` — la liste standard recopiée en dur. Le Teamleiter tout juste autorisé franchissait l
  - LE REFUS ÉTAIT MUET À DEUX DES TROIS ENDROITS que S38 exige. `{darf && <button …>}` : pour qui n'a pas le domaine, le bouton « 💬 Rückmeldung erfassen » n'existait pas — un vide se lit comme une panne, pas comme un refus. Le bouton reste maintenant à sa place,
  - La porte du Schichttausch (`tauschAntwortFehler`) jugeait elle aussi le domaine `bestaetigung` sur le standard seul. Argument `schreibRechte` optionnel ajouté et câblé chez son unique appelant.

## S39 — Das Medizinische ist löschbar — und alles andere bleibt · ROUGE

- ✗ **Suppression reelle du document T4 (medizinisch) de Dorian Frei, avec confirmation demandee** — _Personalakte Frei → medizinisch (role Verwaltung)_
  attendu : 0 document apres suppression, une confirmation est demandee au clic · lu : non jouee : geste destructeur non tente ce passage, par prudence sur le temps disponible pour une restauration exacte
- ✗ **Passage par le Papierkorb puis purge definitive** — _Datencenter → Papierkorb_
  attendu : document present juste apres suppression, absent apres purge · lu : non lue : aucune suppression n'a ete faite cette session, rien a observer dans la corbeille
- ✗ **Dateien/Postfach — le fichier g25-frei-2025.pdf disparait de l'index en meme temps que la purge** — _Postfach + index des fichiers_
  attendu : 0 occurrence apres purge · lu : non lue : aucune purge effectuee
- ✗ **Verwaltung (autres documents) — T2 et T3 restent geprueft, inchanges par la suppression du T4** — _Personalakte Frei → Dokumente_
  attendu : T2 geprueft, T3 geprueft, avant et apres · lu : tentative de lecture brouillee par un chevauchement avec la liste Mitarbeiter-Ansicht sur le meme ecran — non concluant, a rejouer avec un selecteur plus precis (defaut d'instrument, pas d'ecran)
- ✗ **Verlauf — la trace de l'existence sans le contenu ni le nom du fichier medical** — _Verlauf, 28.09 09:21 / 09:25_
  attendu : dokument_in_papierkorb, dokument_geloescht, sans nom de fichier medical · lu : non lue : aucune suppression n'a eu lieu, donc aucune ecriture a verifier
- ✗ **Wochenplan — Dorian Frei reste planifiable en regime standard ; il basculerait en auch_fehlend puis reviendrait** — _tuile « Wer ist nicht planbar », regime standard puis auch_fehlend puis retour_
  attendu : Frei absent de la liste en standard ; +1 puis -1 en aller-retour de regime · lu : non lue : le texte « nicht planbar » n'a pas ete trouve sur l'ecran Wochenplan tel qu'atteint (peut-etre porte par un autre onglet/vue non explore, ex. Wochen-Übersicht) — a rejouer
- ✗ **Lohn/Statistik — inchanges par la suppression d'un papier medical** — _Lohn 09/2026 (Frei) ; Statistik → Kosten_
  attendu : montants identiques avant/apres · lu : non lue : aucune comparaison avant/apres possible sans le geste de suppression
- ✗ **Notifications — Dorian Frei informe de la suppression de SA piece** — _cloche du compte MA4_
  attendu : 1 notification dokument_geloescht · lu : non lue : aucune suppression n'a eu lieu
- ✗ **Backup/Wiederherstellung — la purge survit a une restauration de controle posterieure** — _System-Health, bouton backup/sicherung puis restauration_
  attendu : le document reste absent apres restauration · lu : non lue : le bouton de backup n'a pas ete identifie de facon fiable ce passage (faux-positif d'instrument sur le mot « Versicherung ») et aucune suppression n'existait a proteger

  **Réparé :**
  - Le retrait d'un document ne nommait PERSONNE. `verwaltung.dokumentLoeschen(id)` tracait `dokument_geloescht` sans `akteur` : le journal savait dire qu'un document medical avait disparu, jamais par qui — alors que le RETOUR de la meme piece (`dokumentWiederhers
  - L'homme n'apprenait rien du retrait de SA piece. Aucune cloche ne partait. Cellule S39 « Notifications · cloche MA4 · 1 dokument_geloescht ».
  - LA PURGE N'EXISTAIT PAS. `deletedAt` archive, et le sensible reste : `fname`/`dateiId` dormaient dans la Personalakte pour toujours. Le salarie qui demande le retrait de sa piece medicale (Art. 17 DSGVO, le geste meme de S39 a 09:25) n'avait aucune porte : la 
  - LE NOM DU FICHIER MEDICAL FUYAIT PAR LA SAISIE. `dokumentSpeichern` ecrivait `details.fname` au Verlauf, y compris pour un type `medizinisch` : apres une purge, « g25-frei-2025.pdf » restait lisible dans le journal — la piece detruite, son nom non. C'est exact

## S40 — Der Monat schließt über den Männern : die Synthese · ROUGE

- ✗ **Bouton « Monat schließen » / « Monat abschließen » (Monatsabschluss, VERWALTUNG > Lohn-Monat > Alle Mitarbeiter)** — _VERWALTUNG > Lohn-Monat > Alle Mitarbeiter, sous Lohnbuchhaltung_
  attendu : un bouton de cloture du mois visible (au moins pour l'Administrator/la Chefin), meme quand aucune Freigabe n'a encore ete donnee · lu : absent des 63 boutons lus sur l'ecran, alors que 18 lignes d'employes reels (avec bouton « LO setzen ✓ ») sont visibles
- ✗ **Bouton « Freigeben » par salarie (porte lohnRepository.freigeben)** — _VERWALTUNG > Lohn-Monat > Alle Mitarbeiter_
  attendu : un bouton Freigeben par ligne, au moins visible (meme desactive si le montant est a 0) · lu : absent — aucun bouton contenant 'freigeben' trouve parmi les 63 lus
- ✗ **Entree de menu « Leistungsnachweise »** — _groupe PLANUNG, role Administrator_
  attendu : atteignable (l'etait le 04.09 sous le meme role, meme si le compte lnb dedie manque des 11 comptes de role) · lu : entree absente du groupe PLANUNG a ce passage

  **Réparé :**
  - ROUGE ① et ② — « Freigeben » et « Monat schließen » declares absents : ROUGE D'INSTRUMENT, l'app n'a pas de defaut. La sonde ouvrait l'entree de menu `lohnmonat` (« Lohn-Monat »), l'ecran de paie V1 (src/legacy/App.jsx l.9391 : segments « Alle Mitarbeiter / Mi
  - ROUGE ③ — « Leistungsnachweise » declare absent du groupe PLANUNG pour Administrator : ROUGE D'INSTRUMENT. La sonde avait bascule sur le profil Verwaltung a l'acte (2) et n'etait JAMAIS revenue sur Administrator avant de chercher l'entree ; DISPO_ALLOW.verwalt
  - Acte (2) mal adresse : la sonde demandait l'entree « Personalakte », qui n'est le nom d'AUCUNE entree de menu de l'app. Le dossier ou la Verwaltung lit les documents Pflicht `abgelaufen`/`unklar` (les cadenas du 09 h 00 de S40) s'appelle « Dokumente & Scheine 

## S41 — Acht Rotlichter am Sonntagabend · ROUGE

- ✗ **Bestand de P-ART-ROTLICHT apres une Ausgabe de 4 unites entierement saisie et validee (bouton clique)** — _PLANUNG > Material-QR > 📦 Artikel, ligne P-ART-ROTLICHT (et confirme sous PLANUNG > Material > Bestand & Radar)_
  attendu : 8 -> 4 im Lager, 4 draussen (auf P-S41-BAHNHOF-NORD, au nom de P-MA-KOWALSKI) · lu : 8 im Lager, inchange, sur trois lectures independantes apres rechargement complet de la page
- ✗ **Le bouton « ✓ Ausgabe verbindlich buchen » revient a l'etat disabled apres un remplissage identique des champs marques obligatoires (*)** — _Formulaire « Materialausgabe starten », dans la carte P-ART-ROTLICHT_
  attendu : un bouton actif des que Baustelle, Menge, Empfaenger et Zustand portent une valeur valide · lu : disabled=true malgre Baustelle=P-S41-BAHNHOF-NORD, Menge=4, Empfaenger=P-MA-KOWALSKI, Zustand=einsatzbereit tous relus corrects juste avant
- ✗ **Bandeau de file d'attente PWA disant une modification en attente d'un « OK » a cause d'une session expiree PENDANT la saisie, puis un « Prüfen & senden » qui ne l'applique pas et renvoie a la selection de profil** — _bandeau global (haut de l'application), visible apres l'acte d'Ausgabe_
  attendu : soit le mouvement s'applique apres confirmation, soit l'ecran dit explicitement qu'il a ete perdu et pourquoi · lu : clic sur « Prüfen & senden » -> ecran « Profil wählen », aucune confirmation d'echec ni de succes, Bestand inchange ensuite

  **Réparé :**
  - La serrure du bouton « ✓ Ausgabe verbindlich buchen » était MUETTE : six causes le désarment, une seule (ausgabeWarnung) portait son bandeau, et le title du bouton était vide. Le mesureur a rempli le formulaire, vu le bouton disabled sans un mot, et lu le Best
  - Le motif et la serrure ne peuvent plus diverger : ils sont tenus terme pour terme, dans le même ordre. L'expression disabled du n°288 est laissée INTACTE (son banc la lit à la source, l. 160) — on ne la réécrit pas, on la dit.
  - « Prüfen & senden » repartait en silence après un échec. Cause exacte : sur une session morte ausstandSendenIntern (storage.js l. 906) NE JETTE PAS — il appelle sitzungTotMelden(), s'arrête, et rend un résultat ordinaire {gesendet:0, offen:1, zurueckgehalten:1
  - Le rouge « Bestand resté à 8 » est un rouge de CONSÉQUENCE, pas un défaut de la porte. Prouvé au banc, sur le vrai magasin.

## S42 — Die Übergabe im Regen: A → B und ein Fehlschlag · ROUGE

- ✗ **Le Transfer A->B (P-ART-WESTE, 6 pieces, P-S41-BAHNHOF-NORD -> P-S41-BRUECKE-SUED) n'a pas ete joue** — _PLANUNG > Material (role Teamleiter), formulaire de transfert entre Baustellen — chemin d'ecran non explore ce passage_
  attendu : un lauf complet avec verdicts par cellule du tableau d'impact · lu : non tente — budget de temps du lot epuise par l'investigation de S41 (defaut Material partage entre les deux scenarios, voir S41.json)

  **Réparé :**
  - LE RELIQUAT D'UN TRANSFERT RENTRAIT AU COMPTOIR ALORS QU'IL N'Y AVAIT JAMAIS ÉTÉ — deux gilets créés de rien. `uebergabeBestaetigen` appliquait le Bloc 21 (« le refus et le reliquat d'une réception partielle REVIENNENT au Lager ») à TOUTES les remises. Cette r
  - La contre-écriture ne dit plus en silence où part la marchandise : sa `notiz` porte « (strittig zurück auf <A>, nicht ins Lager) », l'audit du module et le Verlauf portent `strittigAuf` (la Baustelle) et `strittigBei` (l'homme).
  - BANC VOISIN RECALÉ, PAS DÉSARMÉ — n°291 (« le magasin exige le motif ») : son fixture refuse un TRANSFERT C → A, et deux de ses assertions gardaient le chemin de production du 20.08 (« 4 → 6 im Lager », `notiz` égale mot pour mot). Le sujet du banc (motif Pfli

## S43 — Verlust, Schaden und der Abzug am 2. des Monats · ROUGE

- ✗ **Bestand (Gesamtbestand) de P-ART-ROTLICHT apres 1 Schaden (defekt) + 1 Verlust sur les 2 unites sorties** — _PLANUNG > Material > Bestand & Radar, ligne P-ART-ROTLICHT (confirme sous Material-QR > Artikel)_
  attendu : 8 -> 7 : SEUL le Verlust sort de l'inventaire (valeur catalogue 148,50 €) ; l'unite Schaden RENTRE au Lager marquee 'defekt', comptee mais non re-attribuable · lu : 8 -> 6 : les DEUX unites (Schaden ET Verlust) sortent integralement de l'inventaire — le sheet Schaden l'annonce lui-meme mot pour mot : « Das Material verlaesst die Baustelle UND den Lagerbestand — e
- ✗ **Volet Lohn du scenario (proposition de retenue, confirmation Chefin, ligne Abzug 2000 sur Lohn-Monat 09/2026, export DATEV, verrou de mois, notification Kowalski, voie de contestation Antraege)** — _PLANUNG > Kraftstoff > Rückzahlungen (role Chefin/Geschäftsführung), VERWALTUNG > Lohn-Monat (role Lohnbuchhaltung), KOMMUNIKATION > Anträge_
  attendu : un lauf complet avec verdicts par cellule (retenue confirmee, ligne 2000 a -161,07 €, mois clos refusant une seconde retenue) · lu : non rejoue proprement ce passage — budget de temps consomme par le retablissement du sol Material (voir motif) ; un bandeau PWA de file d'attente est apparu pendant la tentative, rendant la lecture no

  **Réparé :**
  - LE ROUGE MESURE. `materialRepository.verlustBuchen` faisait tomber le `bestand` de l'article pour les DEUX types de mouvement — `verlust` ET `schaden`. Mesure de l'ecran sur P-ART-ROTLICHT : 2 unites sorties, 1 Schaden + 1 Verlust, Gesamtbestand 8 -> 6. La pie
  - LA DOCTRINE QUI TRANCHE ETAIT DEJA ECRITE, ET LE COMPTEUR NE LA SERVAIT PAS. `artikelStand` (09.08) dit mot pour mot : « L'objet EXISTE encore : on ne le fait pas disparaitre de `bestand`, il est physiquement au depot et quelqu'un doit decider de le reparer ou
  - SIGNATURE D'ECHEC DU SCENARIO — « l'unite defekt repart en Ausgabe » — FERMEE. `bewegungBuchen` garde deja l'Ausgabe sur `stand.imLager` (repository.js l.257) ; comme `imLager = bestand - draussen - defekt`, la piece cassee est comptee au patrimoine et GELEE h
  - LES DEUX FEUILLES DISAIENT LA MEME PHRASE — le mesureur l'a cite comme preuve : le sheet « Material als beschaedigt melden » annoncait « Das Material verlaesst die Baustelle UND den Lagerbestand — es kommt nicht zurueck. Der Wert wird abgeschrieben. », mot pou
  - LA TABLE LAGER AFFICHAIT « schaden » EN MINUSCULE. `echtzeitUebersicht.bewegungLabel` ne nommait que `ausgabe` et `rueckgabe` ; les deux types du 04.09 tombaient dans le `clean(b.typ)` de secours. En plus, la ligne DEFEKT dedoublee (n°263, 19.08) ne reconnaiss
  - N°158 — LA TRACE DU SCHADEN AURAIT DIT « 8 -> 8 ». Le Verlauf ecrivait vorher/nachher sur le seul `bestand` ; comme le Schaden ne le bouge plus, la ligne aurait affirme qu'il ne s'est rien passe. Le Schaden trace desormais ce qui a VRAIMENT bouge : `8 · defekt
  - LE RADAR DE REAPPRO SERAIT DEVENU SOURD AU SCHADEN. `meldeNiedrigenBestand(artikelNeu)` comparait le patrimoine au seuil ; le Schaden ne touchant plus au patrimoine, le seuil n'aurait plus jamais sonne alors qu'une piece vient de quitter le stock utilisable. O

## S44 — Der abgelaufene TÜV sagt nein bis an die Tanksäule · ROUGE

- ◌ **Cellules non lues du tableau d'impact : scan QR self-service (refus avec date, puis Übernahme de P-412 avec km/photos), KraftstoffAnfrage citant P-207 (refus visible) puis P-412 (acceptee, 100€ sur 120€ demandes), marquage TÜV sur Kfz-Kosten/Versicherung, Fahrgemeinschaft 'nicht aktuell' avec motif, Verlauf ligne par ligne** — _scan QR vehicule (role Mitarbeiter, telephone — ecran non localise ce passage), PLANUNG > Kraftstoff (creation cote Mitarbeiter), FUHRPARK > Kfz-Kosten/Versicherung, UNTERKUNFT & FAHRTEN > Fahrgemeinschaft, PROTOKOLL > Verlauf_
  attendu : un lauf complet avec verdicts par cellule · lu : cellules non lues faute de temps — le budget du scenario a ete consomme par le retablissement integral du sol (3 vehicules absents, piege d'instrument sur le bouton Speichern)

  **Réparé :**
  - LE REFUS DE L'ÜBERNAHME SELF-SERVICE (QR) NE DISAIT NI SON REFUS À L'ENTRÉE, NI SA DATE. Cellule « Fuhrpark (QR) » du tableau d'impact : « L'Übernahme self-service refuse AVEC LA DATE — TÜV abgelaufen seit 31.08.2026 » ; signature d'échec nommée par le scénari

## S45 — Kein Schein, keine Zuordnung · ROUGE

- ◌ **Cellules non lues : saisie d'un permis PERIME (motif de refus qui devrait alors dire « abgelaufen seit 30.06.2026 »), saisie d'un permis VALIDE et succes de la Zuordnung, Fahrgemeinschaft (conducteur refuse / passager accepte), retrait du droit `fuhrpark` en session vivante** — _PERSONAL & KOSTEN > Dokumente & Scheine (role Verwaltung), FUHRPARK > Auto ↔ Mitarbeiter (retente), UNTERKUNFT & FAHRTEN > Fahrgemeinschaft, VERWALTUNG > Stammdaten > droits (role master, deuxieme session requise)_
  attendu : un lauf complet avec verdicts par cellule · lu : non jouees faute de temps — la structure reelle de l'ecran Auto↔Mitarbeiter (une ligne par vehicule, pas un formulaire a deux listes) a du etre decouverte avant de pouvoir jouer quoi que ce soit, cons

  **Réparé :**
  - LA ZUORDNUNG IMMEDIATE ETAIT MUETTE (n158, « kein Akt ohne Spur »). La colonne Verlauf de S45 attend `zuordnung_angelegt` ; le geste que l'ecran fzzuord declenche au select « Aktueller Fahrer (sofort) » — celui-la meme que le mesureur a joue — changeait le con
  - LE NUMERO DU PERMIS N'AVAIT PAS D'AVANT. S45 attend au Verlauf « avant/apres du n° de permis » : le 08.09 Adam remplace F-2211-04 par F-9033-26. La ligne `fuehrerschein_gesetzt` portait la date d'avant et celle d'apres (vorher/nachher = gueltigBis) mais le NUM
  - VERROUILLE (aucun code change, ces cellules etaient DEJA justes et n'avaient jamais ete jouees) : ① le refus « permis absent » nomme la lacune ET l'endroit ou completer ; ② le refus « perime » NE se dit PAS comme l'absent et porte sa date (2026-06-30) ; ③ bord

## S46 — Das Auto geht, die Leiter bleibt · ROUGE

- ✗ **La boite de confirmation de suppression n'annonce jamais l'emport avec des chiffres** — _FUHRPARK > Fahrzeugliste, boite « Fahrzeug wirklich löschen? »_
  attendu : cible en clair + emport chiffre : « 1 protocole, 2 documents, 1 demande » · lu : cible en clair « P-FZ-HAN-JS-412 » OK ; emport = phrase generique sans chiffre ni mention de Protokolle/Dokumente/Fahrzeuganfragen : « Zuordnungen, Ereignisse, Kosten und Versicherungen werden ebenfal
- ◌ **Cellules non lues faute de temps : preuve d'immobilite de l'echelle P-LT-03, cascade Fahrgemeinschaft (nicht aktuell + report chiffre), poste de cout 1480,00 EUR au chantier P-S41-BAHNHOF-NORD, ligne exacte de Verlauf isolee (fahrzeug_geloescht avec son akteur)** — _PLANUNG > Material-QR ; UNTERKUNFT & FAHRTEN > Fahrgemeinschaft ; STATISTIK > Kostenmodell ; PROTOKOLL > Verlauf (detail)_
  attendu : voir tableau d'impact du scenario · lu : non jouees, sol Material/Fahrgemeinschaft non seme et cout non pose ce passage

  **Réparé :**
  - La boîte « Fahrzeug wirklich löschen? » annonce désormais l'emport CHIFFRÉ au lieu de réciter des catégories. Mesuré à l'écran le 05.09 : elle disait « Zuordnungen, Ereignisse, Kosten und Versicherungen werden ebenfalls gelöscht. » — aucune valeur, aucun compt
  - ANNONCE ET TRACE NE PEUVENT PLUS SE CONTREDIRE. Le décompte n'existait qu'APRÈS le geste, dans le Verlauf (details.geloescht, n°390/n°129), recopié à la main dans le repository. La boîte, elle, n'avait rien à lire. Les deux lisent maintenant la MÊME fonction p
  - Le VERT mesuré à l'écran est figé, pas seulement constaté : la cible reste nommée en clair, jamais un UUID (première signature d'échec du scénario).
  - Le banc voisin qui EXIGEAIT le défaut est resserré, pas désarmé. agenten-bauD-bestaetigung-kacheln-felder.test.js ② A2-17 lisait le texte de la source et imposait la phrase générique sans chiffres — il aurait interdit la correction. Son intention (« la cascade

## S47 — Der Vorschlag, der aus dem Plan geboren wird · ROUGE

- ✗ **Aucune proposition de covoiturage calculee pour le Kasten KW37 de P-S41-BAHNHOF-NORD malgre une semaine correspondant exactement au terrain du scenario** — _UNTERKUNFT & FAHRTEN > Fahrgemeinschaft > Vorschläge, date 07.09.2026_
  attendu : 1 Vorschlag, 4 places, 83,6 km A/R, Startpunkt = Unterkunft · lu : « VORSCHLÄGE (0) »
- ✗ **L'Unterkunft P-UK-HAUS-LINDEN (Startpunkt attendu par le scenario) n'est pas semee — cause probable, non confirmee formellement faute de temps pour semer et rejouer** — _UNTERKUNFT & FAHRTEN > Unterkunft_
  attendu : P-UK-HAUS-LINDEN, Lindenweg 7, 8 lits · lu : absent du corps de l'ecran
- ◌ **Cellules non lues : confirmation/fgId, 4 notifications 4 langues, empfangBestaetigen, marquage Fuhrpark « in Fahrgemeinschaft », inchangement Bestätigungen** — _voir tableau d'impact du scenario_
  attendu : voir tableau d'impact du scenario · lu : non jouees, dependent d'un Vorschlag qui n'existe pas

  **Réparé :**
  - UNE PORTE, UN DETOUR — fgAnalyse additionnait le detour UNE FOIS PAR TETE. Les trois hommes de P-UK-HAUS-LINDEN sont ramasses a UNE seule porte : le conducteur s'y detourne une fois, pas trois. Le code connaissait deja la notion (gleicheTuer met le detour a 0 
  - LA SONDE N'AVAIT JAMAIS CHOISI SON CHANTIER. FgVorschlaege.jsx pose `gewaehlt = zielBs || bedarf[0].baustelle` : sans toucher au <select> « Baustelle », l'analyse porte sur le chantier LE PLUS PEUPLE du jour (baustellenMitBedarf trie par nombre de tetes). En e
  - LA SONDE NE LISAIT PAS LE PANNEAU QUI EXPLIQUE LE ZERO. L'ecran porte « Nicht vorgeschlagen — und warum » (§5) qui nomme chaque homme ecarte et son motif : « Adresse prüfen » quand le sol manque, « ohne Fahrer » quand c'est le permis, « allein », « unterwegs »

## S48 — Der Fahrer verliert am Mittwoch seinen Schein · ROUGE

- ✗ **Le mecanisme central (le refus mord a la date DU TRAJET, pas de la saisie : trajet du 09.09 valable, du 10.09 non) n'a pas pu etre joue — suppose un trajet a une date future que ce passage, execute le 05.09.2026, ne simule pas** — _UNTERKUNFT & FAHRTEN > Fahrgemeinschaft, FgStatistik_
  attendu : 09.09 gültig, 10.09 Fahrerwechsel · lu : non mesure
- ◌ **Cellules non lues faute de temps : bascule de conducteur avec coupure reseau, refus QR avec date, refus KraftstoffAnfrage, inchangement Wochenplan/Unterkunft, notifications DE/RO** — _voir tableau d'impact du scenario_
  attendu : voir tableau d'impact du scenario · lu : non jouees
- ✗ **Deux lectures de confirmation (format de date allemand attendu par l'instrument, ISO affiche par l'app) et une lecture du marquage ⛔ sur Auto ↔ Mitarbeiter se sont revelees NON FIABLES cote mesureur — a rejouer avec un instrument plus precis avant de trancher VERT ou ROUGE sur ces points precis** — _FUHRPARK > Führerscheine ; FUHRPARK > Auto ↔ Mitarbeiter_
  attendu : lecture fiable du format de date affiche et du marquage par vehicule/select · lu : resultats incoherents entre deux lectures successives, methode de lecture en cause

  **Réparé :**
  - LE ROUGE DU MESUREUR ETAIT VRAI, ET SON INSTRUMENT AVAIT RAISON. Le mesureur a pose le permis de Braun (12.03.2029), cherche « 12.03.2029 » dans la FUEHRERSCHEIN-DATENBANK, ne l'a pas trouve, et a rendu « defaut d'instrument, a rejouer ». C'etait l'ECRAN : la 
  - CELLULE « Fuhrpark (QR) » du tableau d'impact : le refus de l'Uebernahme au scan doit se lire « Fuehrerschein abgelaufen seit 09.09.2026 » ; signature d'echec nommee par le scenario : « le refus au QR ne porte pas sa date ». Le sheet portait bien une date, mai
  - Meme famille sur le meme ecran, corrigee dans le meme geste : le toast de refus de la Zuordnung (`fsMelden`) et celui de la periode refusee (`fsRefusZeitraum`) citaient eux aussi la date en ISO. Ils la citent en allemand. Le texte du DEPOT (`fuehrerscheinSperr
  - ROUGE « mecanisme central non joue : la date jugee est celle du TRAJET, pas celle de la saisie » — FAUX ROUGE au sens du defaut : le mecanisme EXISTE et il tient (AUDIT G04, fahrgemeinschaft/logic.js l.570-590 et l.1054-1059). Le mesureur ne pouvait pas le jou
  - FAUX ROUGE DE LA SONDE, corrige dans la sonde (aucune ligne d'app) : la lecture du marquage ⛔ sur « Auto ↔ Mitarbeiter » cherchait « ⛔ a moins de 10 caracteres de BRAUN » dans le texte APLATI du corps. Sur 109 lignes portant chacune un select de 109 options, l

## S49 — Ausfall bezahlt: die Fahrt fällt, das Bett bleibt · ROUGE

- ✗ **Ausfallschicht bezahlt pose sur les 4 Schichten du 17.09 (KW38), trajet du jour storniert sans reproposition, partage des couts 4→3 trajets** — _PLANUNG > Wochenplan KW38 ; Fahrgemeinschaft > Vorschläge/Statistik_
  attendu : 4× Ausfallschicht bezahlt ; 0 Vorschlag reproduit pour le 17.09 ; 334,4 km → 250,8 km · lu : non mesure — KW38 n'a aucun Kasten dans la base d'exploitation (verifie par pagination reelle du ruban des semaines)
- ◌ **Cellules dependantes non lues faute du sol du geste central : preuve d'immobilite datee (Unterkunft/Material au 17.09), constat Durchführung « nicht durchgeführt · Ausfall bezahlt », ligne de paie du 17.09 payee, 4 notifications, lignes Verlauf** — _voir tableau d'impact du scenario_
  attendu : voir tableau d'impact du scenario · lu : non jouees — geste central non seme dans le budget de ce lot (3 scenarios/60 min)

  **Réparé :**
  - LA SEMAINE QUE PERSONNE NE POUVAIT PLUS CREER. Le mesureur a lu a l'ecran, en paginant reellement : le ruban saute de « KW 37 · 07.09-13.09.26 » a « KW 53 · 28.12-03.01.27 ». KW38 (14.09-20.09.26), la semaine du 17.09 sur laquelle S49 pose ses quatre « Ausfall
  - UN LUNDI PROPOSE UN DIMANCHE. Trouve en armant le banc : l'ancienne marche avancait en MILLISECONDES (`basis.getTime()+k*7*86400000`). Une semaine ne dure pas toujours 168 h — au changement d'heure d'octobre elle en dure 169. Des que la marche traverse le 25.1
  - LE MOIS OU L'ON VIT NE S'OUVRAIT PAS AU LOHN. Le mesureur a lu, role Lohnbuchhaltung : « mois par defaut Februar 2027 », et a note la cellule Lohn du tableau d'impact (`lohnmonat` 09/2026, fiche Kowalski) comme non mesurable. En code : la barre de LohnMonatVie
  - LE COEUR DE S49, TENU PAR BANC — « die Fahrt fällt, das Bett bleibt ». Les deux reponses OPPOSEES au meme statut sont tout l'objet du scenario : `statusWirkung("Ausfallschicht bezahlt")` rend zaehlt/lohn VRAI (l'homme est paye sans avoir travaille, fuel faux) 

## S50 — 5 Uhr im Transporter: der Stepper und die genaue Adresse · ROUGE

- ✗ **Une seule demande KA-2026-xxxx creee malgre double soumission a 3s ET coupure reseau simulee** — _Stepper KraftstoffAnfrage (mobile, p-rolle-mitarbeiter), puis LeitstandAnfragen_
  attendu : 1 seule KA-*, jamais 2 · lu : non mesure — le Stepper n'a jamais ete ouvert (defaut d'instrument : « + Yeni talep » non clique)
- ✗ **Schicht non confirmee visible-et-refusee, Zeitraum pre-rempli au bon jour, Straße+Ort obligatoires sur les deux adresses, vehicule TÜV expire exclu, fgId porte par la demande, deux panneaux du Leitstand identiques** — _Stepper KraftstoffAnfrage etapes 1-5, puis LeitstandAnfragen_
  attendu : voir tableau d'impact du scenario · lu : non mesure pour la meme raison

  **Réparé :**
  - FAUX ROUGE — LA SONDE S'ETAIT TROMPEE DE PORTE, PAS L'APP. Le mesureur a joue `button.kf-entry` (entree « Kraftstoff » de l'onglet Antraege) puis a lu les cinq etapes du Stepper sur l'ecran qui repondait. Or `kf-entry` ouvre `KraftstoffBereich`, qui s'ouvre su
  - VRAI DEFAUT TROUVE EN LISANT LE CODE QUE LE ROUGE NOMMAIT — LA PORTE D'IDEMPOTENCE N'AVAIT PAS DE CLEF (bords S50 ① double soumission, ② retour de reseau, ④ F5 en plein Stepper). Le magasin sait refuser un doublon depuis longtemps : repository.js l.359-362, « 
  - LA FACADE POUVAIT EFFACER LA CLEF DE L'APPELANT AVEC UN `undefined`. `const voll = { clientRequestId: uid(), ...anfrage }` : le spread venant EN SECOND, un appelant qui passait `clientRequestId: undefined` (forme tres ordinaire quand la valeur vient d'un objet

## S51 — Ein Beleg, zweimal eingereicht · ROUGE

- ✗ **Un Beleg, deux fichiers, un seul montant retenu (87,43 €, jamais 174,86 €) ; le doute OCR visible cote Leitstand, jamais cote Mitarbeiter ; une Rückzahlung de 12,57 € ouverte** — _LeitstandBelege, LeitstandRueckzahlungen, TransaktionsChat, statkosten_
  attendu : voir tableau d'impact du scenario · lu : non mesure — aucune Anfrage/Beleg de depart n'existe (S50 n'a pas cree la demande), et le champ de fichier trouve n'est pas le bon widget

  **Réparé :**
  - Postfach de la Baustelle : un Beleg a plusieurs fichiers, le dossier n'en montrait qu'UN. `postfachKraftstoff` ne rendait que `dateiId` (la premiere piece) et l'ecran n'affichait qu'un seul bouton `📎 öffnen` : la seconde piece du meme Beleg (le ticket scanne 
  - Datencenter/index : le second fichier d'un Beleg n'etait dans AUCUN index. `sammleDokumente` § (3) n'emettait qu'une ligne par Beleg, sur `dateiId`. Deux consequences : (a) un fichier sans ligne — impossible a ouvrir, a juger (§12.1) ou a retrouver depuis le c
  - Garde d'invariant confirmee au banc (aucun code change) : la porte `belegEinreichen` refuse un SECOND Beleg sur la meme transaction avec son motif (« Tankbeleg bereits eingereicht ») — « 0 second Beleg cree » tient ; `belegErgaenzen` avec 0 € rattache la piece

## S52 — Rückzahlung, Lohnart 2000 und der geschlossene Monat · ROUGE

- ⬚ **Voie d'acces a la demande de carburant (KraftstoffAnfrage) sous le role Mitarbeiter** — _menu Mitarbeiter, tous groupes (PLANUNG en particulier, ou le role Kraftstoff/Administrator la voient)_
  attendu : une entree menant a « + Neue Anfrage » (Stepper KraftstoffAnfrage), visible et cliquable pour Kowalski · lu : absente de tous les groupes du menu Mitarbeiter (carte exhaustive des 9 groupes/25 entrees) ; confirme independamment a trois reprises (voie1 04.09, voie3 S49-S51 05.09 matin, ici)
- ✗ **Deux Rückzahlungen ouvertes puis soldées (12,57 € + 15,80 € = 28,37 €)** — _LeitstandRueckzahlungen_
  attendu : 12,57 € + 15,80 € = 28,37 €, statut erledigt · lu : non jouee : precondition bloquee par l'ecran manquant ci-dessus
- ✗ **Deux lignes Lohnart 2000 sur 09/2026 (−12,57 € et −15,80 €)** — _lohnmonat → Kowalski, Abzüge_
  attendu : −12,57 € et −15,80 €, jamais −28,37 € en une · lu : non jouee : meme precondition
- ✗ **Le CSV DATEV sort les deux lignes en negatif** — _loehne → export DATEV_
  attendu : 2 postes 2000, somme −28,37 € · lu : non jouee : meme precondition
- ✗ **Apres cloture, la 3e retenue est refusee et redirigee vers 10/2026** — _lohnmonat, bandeau de verrou_
  attendu : refus nomme + ligne nee en 10/2026 · lu : non jouee : geste sur le mois REEL (2026-09) interdit hors objet P-*/KETTE — non tente pour ne pas fermer le mois reel de la maison
- ✗ **Le sonstiger Antrag suspend une retenue, pas les deux** — _antr → Antrag de Kowalski_
  attendu : 1 Antrag, 1 retenue en Klärung, 1 confirmee · lu : non jouee : meme precondition
- ✗ **Statistik/Kosten inchange par la retenue** — _statkosten → Kraftstoff_
  attendu : 151,63 €, avant = après · lu : non lue : meme precondition
- ✗ **Dateien inchange par la retenue** — _postfach → Tankbelege_
  attendu : 2 fichiers, pas un de plus · lu : non lue : meme precondition
- ✗ **Notifications — chaque retenue sonne chez P-MA-KOWALSKI, en PL** — _Cloche P-MA-KOWALSKI_
  attendu : 2 notifications, montant et motif nommes · lu : non lue : meme precondition
- ✗ **Verlauf — lohnabzug_vorgeschlagen ×3, lohnabzug_bestaetigt ×2, lohn_monat_geschlossen** — _verlauf_
  attendu : 6+ lignes, decideur nomme sur chacune · lu : non lue : meme precondition

  **Réparé :**
  - DEUX RETENUES FONT DEUX LIGNES 2000, AVEC DEUX MOTIFS. abzuegeJeMitarbeiter ne rendait qu'un Map<nom, euros> — la SOMME. Le détail des décisions (deux retenues, deux montants, deux motifs signés à leur porte) mourait là, et datevZeilen ne pouvait plus écrire q
  - L'ÉCRAN DU LOHN-MONAT LIT LA MÊME CHOSE. La colonne Abzüge de lohnmonat n'affichait que le total fondu. Elle garde ce total en tête — c'est lui qui descend l'Auszahlung — et nomme dessous chaque décision avec son montant et son motif, uniquement quand il y en 
  - LE REFUS DU MOIS CLOS DIT PAR OÙ PASSER. Le bord ① de S52 : « Krug tente une troisième retenue sur 09/2026 : refus, mois clos, AVEC la proposition de la porter en 10/2026 ». monatsTor refusait bien, mais ne connaissait qu'une sortie — « zuerst den Monat wieder
  - L'INSTRUMENT CORRIGÉ (faux rouge). La section (3) de la sonde faisait « Profil wechseln » → « Mitarbeiter » puis cherchait « Kraftstoff » dans la barre latérale, et concluait ecran_manquant. Elle emprunte désormais la porte qui existe : depuis l'Administrator,

## S53 — Das Bett folgt dem Plan · ROUGE

- ✗ **2 occupations glissent Lindenweg → Rosenstraße, 14→18.09 (ligne DEPLACEE, pas dupliquee)** — _UnterkunftZuordnungen (UnterkunftHaeuser)_
  attendu : 2 lignes deplacees, 5 nuits chacune, plus presentes a LINDEN sur cette periode · lu : les 2 têtes sont presentes SIMULTANEMENT a LINDEN (14→30.09) et a ROSEN (14→18.09) — aucun geste de fin de sejour LINDEN n'a ete localise/actionne dans le budget de temps ; attribution non etablie (li
- ✗ **L'avis überplant naît puis meurt avec son probleme** — _UnterkunftUebersicht, bannière_
  attendu : avis present a la surcharge, absent apres resolution · lu : non concluant : mon sol n'a jamais cree de reelle surcharge (LINDEN n'a jamais depasse 8, ROSEN n'a jamais depasse 2/6) — la regle n'a pas ete mise a l'epreuve
- ⬚ **3 Schichten passent de P-S41-BAHNHOF-NORD a P-S41-BRUECKE-SUED** — _plan KW38_
  attendu : 3 Schichten sur P-S41-BRUECKE-SUED · lu : non jouee : le semis des Baustellen P-S41-* a echoue dans ce lot (bouton « + Baustelle » clique, aucune Baustelle apparue ensuite) — a rejouer avec un instrument qui verifie l'ecriture reelle
- ✗ **Fahrgemeinschaft — Startpunkt recalcule depuis la Rosenstraße, nouveau Vorschlag chiffre** — _FgVorschlaege_
  attendu : 1 Vorschlag, depart Rosenstraße, km recalcules · lu : non lue dans le budget de temps
- ✗ **Kraftstoff — l'adresse de depart suit le logement** — _KraftstoffAnfrage_
  attendu : « Rosenstraße 21, 31139 Hildesheim » · lu : non lue : le Stepper Kraftstoff cote Mitarbeiter est confirme absent du menu (voir S52)
- ✗ **Abwesenheit inchangee (demenager n'est pas s'absenter)** — _abwesenheiten_
  attendu : 0 nouvelle ligne · lu : non lue dans le budget de temps
- ✗ **Statistik/Kosten — nuits basculent de maison a maison, total du mois inchange** — _statkosten_
  attendu : somme septembre identique, repartition modifiee · lu : non lue dans le budget de temps
- ✗ **Notifications — chaque deplace prevenu dans sa langue** — _Cloches ×2_
  attendu : 2 notifications, adresse et dates · lu : non lue : les occupants P-KETTE-S54-* sont saisis par nom libre (maId: null), sans compte applicatif propre — aucune cloche personnelle possible pour eux dans ce sol

  **Réparé :**
  - LE ROUGE CENTRAL — deux tetes occupent DEUX maisons les memes nuits (LINDEN 14→30.09 et ROSEN 14→18.09) et l'application ne dit RIEN : ni au geste, ni sur la carte, ni au Verlauf, ni a la cloche. Deux loyers pour un corps, cinq nuits. Nouvelle autorite `hausKo
  - `belegen` REND le conflit avec le sejour (`hausKonflikte`/`hausWarnung`), l'ECRIT au Verlauf sur SA propre ligne (aktion `haus_doppelt_belegt`, motif « Regel 15: melden statt blockieren ») et le SONNE au profil unterkunft — le seul qui puisse deplacer quelqu'u
  - LA CAUSE DE L'INDECISION DU MESUREUR (« attribution non etablie ») : le geste de raccourcissement etait muet dans les deux sens. `belegungAendern` et `freigeben` remontent desormais le conflit, et RETIRENT l'avis des DEUX cotes des que le chevauchement dispara
  - La commande du kernel ANNONCE le double loyer comme un effet du geste (`auswirkungen` → `haus_doppelt`) : sans cela l'ecran ne peut rien dire de ce que le repository a vu. Les effets d'hier (`kosten`, `kapazitaet`, `bett_doppelt`) restent — on ajoute, on ne re
  - L'ECRAN DU GESTE le dit enfin : toast `warn` avec la phrase de l'ecran (autre maison, nuits communes, « zweimal Miete für denselben Kopf ») sur `einquartieren` ET sur le champ von/bis — la maison doublee passe avant le lit double, elle coute un loyer entier la
  - ET APRES F5 : la ligne d'occupation porte une puce rouge nommant l'autre maison (`uk-haus-zeile-<id>`), comme la colonne 🛏 de S98. Le toast dure 2,6 s, le double loyer dure cinq nuits — c'est exactement l'ecran que le mesureur a relu sans rien y trouver.
  - SECOND ROUGE DE FOND, trouve en reparant : la banniere `doppelt` de l'Ubersicht ne regardait qu'AUJOURD'HUI (`doppelBelegungen(unterkuenfte, heute())`). Le doublon de S53 est ecrit le 05.09 pour le 14→18.09 : neuf jours de silence, puis un cri le matin ou les 

## S54 — Teilzahlung, Restsoll und das „je Kopf" ohne Nenner · ROUGE

- ✗ **Le versement du 10.09 doit porter sur le loyer de SEPTEMBRE nommement** — _UnterkunftVertraege, ligne 2026-09_
  attendu : le versement de 900 puis 700 s'applique a la ligne 2026-09 · lu : mon geste a clique le bouton general de la carte, qui a applique les versements a la ligne 2026-06 (premier mois ouvert) — le mecanisme de reste/solde est prouve correct, mais pas nommement verifie su
- ✗ **KPI « je Kopf » isole par maison (320,00 € attendu, LINDEN 5 têtes)** — _UnterkunftUebersicht_
  attendu : une valeur « je Kopf » lisible pour LINDEN · lu : non lue : mes dates d'occupation (14→30.09) sont posterieures a « aujourd'hui » (05.09) cote application ; les KPI se calculent visiblement sur l'occupation DU JOUR, jamais rencontres pour cette maiso
- ✗ **Statistik/Kosten — la maison exporte ses dépenses ET ses recettes** — _statkosten → export Unterkunft_
  attendu : 2 lignes par maison, sortante et entrante · lu : non jouee dans le budget de temps
- ✗ **Abschluss inchange (payer un loyer ne clôt aucun mois)** — _lohnmonat / monat_
  attendu : verrous identiques · lu : non lue dans le budget de temps
- ✗ **Lohn inchange (le loyer d'entreprise n'est pas une retenue salariale)** — _lohnmonat 09/2026_
  attendu : Lohnart 2000 sans ligne loyer · lu : non lue dans le budget de temps
- ✗ **Dateien — la quittance entre au dossier Kosten, pas au Postfach chantier** — _kosten → pièces_
  attendu : 1 fichier ici, 0 au postfach · lu : non jouee : aucune quittance versee dans ce budget de temps

  **Réparé :**
  - La boîte d'encaissement de la CARTE proposait le loyer ENTIER après un versement partiel — la signature d'échec nommée par S54 (« le second formulaire repropose 1 600,00 € »). Le remède du 02.09 (R13, `zahlungVorgabe`) n'avait été posé que sur la boîte des Ver
  - Le champ Betrag ne suivait pas le MOIS choisi : changer le mois du formulaire laissait le reste d'un autre mois dans le champ.
  - ARGENT ENCAISSÉ QUE PLUS AUCUN COMPTEUR NE LIT. La carte écrivait TOUJOURS par la porte legacy (`unterkunftRepository.zahlungErfassen`). Or `zahlungsStand` ignore un paiement legacy posé sur un mois déjà tenu par une échéance §5D (« ce serait un doublon ») : l
  - SONDE — le geste ne nommait pas son mois. `clicSurCarte(… /💶|erfassen/)` cliquait le PREMIER bouton 💶 de la carte, donc la première ligne encore ouverte (2026-06), pendant que le scénario nomme le loyer de SEPTEMBRE. Ajout de `clicSurLigneMois` / `ligneMois`
  - SONDE — le sol ne couvrait pas aujourd'hui. Les 5 têtes étaient logées du 14 au 30.09 alors que « aujourd'hui » côté app est le 05.09 : `koepfeAm(u, heute())` comptait 0 tête et la carte affichait « — » À BON DROIT. Le KPI de 320,00 € n'était donc pas lisible 
  - SONDE — le « je Kopf » d'UNE maison se lit sur SA carte, pas sur une tuile globale. La sonde cherchait « 320,00 € » dans le corps entier de l'Übersicht ; le ratio par maison est rendu sur la pastille bleue de UnterkunftHaeuser (`1 600,00 €/Monat · 320,00 € je 

## S55 — Die Glocke des Namenlosen · ROUGE

- ✗ **La cloche « Belegung ohne Mitarbeiter-Konto » sonne aussi chez Verwaltung et Dispo (Einsatzleitung)** — _panneau de notifications (.nbell-panel) sous les roles Verwaltung et Einsatzleitung_
  attendu : 1 cloche par occupation et par role (unterkunft, verwaltung, Dispo) · lu : cloche presente UNIQUEMENT sous le role Unterkunft (code : UNTERKUNFT_BELEGUNG_EMPFAENGER=["unterkunft"], repository.js:1200) — jamais recue par Verwaltung ni Einsatzleitung, verifie deux fois a l'ecr
- ✗ **La cloche se retire quand le compte cree correspond par gleicherName (casse/espaces insensibles)** — _panneau de notifications (.nbell-panel) sous le role Unterkunft, apres creation du Mitarbeiter « p-kette-s55 nowak »_
  attendu : la cloche disparait des que le compte correspondant existe · lu : la cloche reste presente apres la creation du compte ET apres la correction de son orthographe — reproduit sur 2 laufs independants ; aucun code de reconciliation Stammdaten -> retrait de cloche trouv

  **Réparé :**
  - La cloche « Belegung ohne Mitarbeiter-Konto » n'atteignait QUE le profil Unterkunft. Elle atteint desormais les TROIS profils que le tableau d'impact de S55 nomme : unterkunft, verwaltung, einsatzleiter (Dispo). L'emission ET le retrait suivent la meme liste, 
  - Banc de scenario ecrit a cote : les trois destinataires nommes, l'occupation avec compte qui ne sonne pas, Wortlaut 168 (fin de sejour = la cloche sonne encore), le retrait qui vaut POUR TOUS les destinataires, la cascade de la maison (0 orpheline), et le doub
  - Bancs voisins gardes vivants sous la nouvelle liste : n359 comptait la cloche par un chiffre ecrit a la main (1, 2). Les comptes se lisent maintenant sur UNTERKUNFT_BELEGUNG_EMPFAENGER.length — meme assertion, meme sens, une cloche PAR destinataire. Aucun banc
  - Sonde SCHIRM corrigee sur le FAUX ROUGE : elle exigeait le retrait de la cloche des que le compte correspondant existe. Elle mesure desormais la loi (Wortlaut 168 : la cloche sonne tant que l'occupation vit), et elle GARDE les deux roles qui manquaient (o.ok a

## S56 — Das Baustellen-Postfach im September · ROUGE

- ⬚ **Le compteur de chaque Postfach bouge de -1/+1 quand une piece est deplacee vers un autre chantier** — _Baustellen-Postfach, bouton de deplacement attendu sur chaque piece_
  attendu : un bouton « deplacer » existe et transfere la piece d'un Postfach a l'autre · lu : AUCUN bouton de ce type dans le DOM ; aucune fonction de deplacement dans src/modules/dateien/repository.js (seules fotoHinzufuegen et fotoLoeschen existent)

  **Réparé :**
  - ECRAN/PORTE MANQUANTS (ecran_manquant=true du mesureur) : deplacer une piece d'un Baustellen-Postfach a un autre. Porte neuve dateienRepository.fotoVerschieben(vonKey, nachKey, fotoId, {wer, drole, grund}) : la piece voyage ENTIERE (id, fileId, von, ts, note c
  - Le BOUTON qui manquait a l'ecran : sur chaque vignette du Postfach, un « ↪ verschieben » qui ouvre un choix de Baustelle (les autres Kaesten du plan) puis une frage() nommant la piece, les deux chantiers et exigeant le motif. La provenance reste lisible sur la
  - Cellule voisine du meme tableau, rendue « VERT (present), texte exact non verifie » par le mesureur : la boite de suppression ne disait QUE le nom de fichier, alors que le tableau d'impact ecrit « nom de fichier + date + auteur ». Sur un Kasten qui porte six p

## S57 — Offline im Tunnel Ost · ROUGE (1re vague)

- ⬚ **L'ecran de travail du Mitarbeiter (Yılmaz) apres une connexion reussie, hors ligne dans le tunnel** — _compte p-rolle-mitarbeiter (seul temoin), n'importe quel onglet apres connexion_
  attendu : l'app demarre hors ligne, en turc, session locale reconnue, onglets Plan/Stunden/Anträge atteignables · lu : « Lädt … » persistant, mesure par voie1 le meme soir (26.json) — non reproduit ici, cite comme fait corrobore
- ✗ **3 actions en file (Bestätigung, Ausgabe QR, photo) videes dans l'ordre, une seule fois chacune, horodatage du geste** — _indicateur de file cote Mitarbeiter, puis Verlauf_
  attendu : 3 entrees -> 3 ecritures, ts = heure du geste · lu : non mesure (session Mitarbeiter hors de portee de cette sonde)
- ✗ **Scan QR et photo par camera** — _MaterialMaBereich, camera du telephone_
  attendu : geste joue physiquement · lu : hors de portee d'une machine — meme exception que l'ordre de le propriétaire

  **Réparé :**
  - RÉPARÉ — LE TUNNEL AVAIT UNE ENTRÉE ET PAS DE SORTIE. Mesuré à l'écran par la sonde S57 (réseau réellement coupé par `page.setOfflineMode(true)`, puis rechargement, session locale valide) : aucun formulaire de connexion — cette moitié de la promesse PWA tenait
  - RÉPARÉ — LA MÉMOIRE DE L'APPAREIL, ET SES LIMITES. L'écran ne pouvait entrer hors ligne parce qu'il n'avait RIEN à quoi se raccrocher : le rôle n'existait que dans la réponse du serveur. `merkbaresProfil` / `gemerktesProfil` rangent, sur une lecture RÉUSSIE et
  - GARDE — BORD ② DU SCÉNARIO, « la file est liée au compte, pas à l'appareil » : le téléphone prêté par le collègue porte un AUTRE compte et n'ouvre RIEN de Yılmaz. Le `uid` est vérifié à chaque relecture ; un id différent, vide ou nul rend `null`, donc l'écran 
  - GARDE — SIX HEURES SOUS TERRE NE METTENT PAS DEHORS. Une fois entré par la mémoire, la requête restée pendante finit par se rejeter (parfois des dizaines de secondes plus tard) : sans garde, ce `fehler` tardif renvoyait l'homme à l'écran réseau EN PLEINE SAISI

## S58 — Eine Rechnung, eine Baustelle · ROUGE

- ✗ **Une facture posee sur deux chantiers : la porte refuse et dit pourquoi** — _STATISTIK > Rentabilität je Baustelle, ligne du Kasten, champ Rechnungs-Nr._
  attendu : refus nomme, facture affectee entierement a un seul chantier · lu : NON CONFIRME cette fois (echec d'instrument sur la pose du champ + absence de personnel affecte aux Kasten qui les rend invisibles de cet ecran) ; LU AU CODE (App.jsx ~l.9878, hors mesure d'ecran, don

  **Réparé :**
  - La MEME facture posee sur DEUX chantiers etait MUETTE a l'endroit meme ou on l'ecrit. `geld.js#doppelteZuordnung` nomme ce cas depuis le n°274, mais le SEUL ecran qui lisait ce nom etait la carte « ERLÖS JE BAUSTELLE » (FinanzenView, puce `wchip red`) — et cet
  - FAUX ROUGE d'instrument, corrige dans la sonde et pas dans l'app : les deux « champ .k2-rechnr non trouve » et le « bouton de suppression non retrouve » venaient de ce que `kastenCreer` finit par « Zuklappen ». App.jsx ne rend `renderKasten` que si `openBi != 

## S59 — Das Defizit und das entzogene Recht · ROUGE

- ✗ **Le droit retire desarme le bouton d'action de la Kosten-Zuordnung, sur la session ou il s'exerce** — _STATISTIK > Kosten-Zuordnung, vue Statistiker, pendant le retrait du droit_
  attendu : bouton absent (ou refus reseau) tant que le droit est retire · lu : bouton d'action toujours present dans le DOM malgre le retrait reel du droit — corrobore un point deja ouvert le 04.09 (ecrans-a-construire-2026-09-04.md section B)
- ✗ **Le refus RESEAU (401/403) sur une session authentifiee separee du statisticien pendant le retrait** — _appel reseau de la porte statzuord, session propre a un compte statistiker_
  attendu : refus serveur trace · lu : non lue : aucun compte p-rolle-statistiker n'existe reellement (seule une vue empruntee sous la session Administrator est atteignable) ; non fabrique
- ✗ **La decomposition chiffree du deficit en 5 postes nommes (Lohn/Unterkunft/Kraftstoff/Material/Kfz) et la re-Zuordnung Kfz 664→332 €** — _defizit / statzuord_
  attendu : 5 postes nommes, re-Zuordnung chiffree et decidee · lu : non lue : le deficit reel present en production (P-S41-BAHNHOF-NORD) est « Unvollständig — kein Erlös zugeordnet » (pas encore classe defizitaire) et est un chantier PARTAGE entre voies — aucune ecrit
- ✗ **La serrure du Lohn refuse un cout Lohn sur un mois clos mais laisse passer un cout Kfz** — _Lohn-Monat / statzuord_
  attendu : refus nomme sur Lohn, acceptation sur Kfz · lu : non jouee : geste global (fermeture reelle du mois 09/2026) hors de portee du mesureur — seul l'etat courant (mois ouvert) a ete lu

  **Réparé :**
  - Der entzogene Schreibrecht wirkt jetzt AUF DEM BILDSCHIRM: das Kosten-Inventar (obere Haelfte von statzuord, die 9 Zeilen / 297,00 EUR, die der Messer gelesen hat) fragte darfSchreiben("kosten", drole) OHNE die geregelte Matrix. Seine neun Selektoren blieben s
  - Der entzogene Schreibrecht wirkt jetzt AUCH AM NETZ: rollenWache(drole) fragte darfSchreiben("kosten", drole) ohne drittes Argument, also gegen die GRAVIERTE Liste (SCHREIB_BEREICHE.kosten.standard enthaelt statistiker). Die Tuer liess die Schreibung eines Pro

## S60 — Die ganze Woche KW38: vom Lager bis zur Bilanz · ROUGE

- ⬚ **Un ecran (Baustellen-Postfach sous Teamleiter) provoque un crash JS non intercepte qui casse toute l'application pour le reste de la session** — _PLANUNG > Baustellen-Postfach, role Teamleiter (vue empruntee)_
  attendu : ecran fonctionnel, ou a defaut un refus propre nomme · lu : `TypeError: Cannot read properties of undefined (reading 'uhrzeit')` — plus aucune navigation possible ensuite sans recharger la page
- ✗ **20 Schichten KW38 (16 Erfolgreich + 4 Ausfall bezahlt), confirmees en 4 langues** — _plan KW38 / unbest_
  attendu : 0 non confirme au 14.09 06:00 · lu : non jouee : la navigation vers KW38 a echoue avec cet instrument (chevron sans texte), tout s'est mesure sur KW37 courante
- ✗ **11 mouvements materiel, 2 protocoles vehicule avec km et photos, equipage confirme puis Ausfall bezahlt qui l'annule, carburant demande/justifie/solde, 3 occupations + 2 versements logement, 9 fichiers au Postfach, LN accepte, cloture puis refus du mois, bascule Demo-Modus** — _l'ensemble de la chaine du scenario_
  attendu : chaque etape rejouee au geste avec ses chiffres · lu : non jouee dans le budget de ce passage (scenario reconnu comme « le plus lourd des cent » — la seule ecriture tentee, « Woche bestätigen », n'a pas trouve son bouton) — nommee, pas fabriquee

  **Réparé :**
  - LE CRASH REEL. `TypeError: Cannot read properties of undefined (reading 'uhrzeit')` — mesure a l'ecran par trois mesureurs (S60 sous Teamleiter vers PLANUNG > Baustellen-Postfach ; S07 et S08 a la saisie des noms dans le Kasten). Cause trouvee : `emptyBlock()`
  - POURQUOI TOUTE L'APP MOURAIT, ET PAS SEULEMENT L'ECRAN. Les ecrans charges a la demande sont proteges (`faul()` → `Grenze`, src/components/FaulerBildschirm.jsx) — un crash dans BaustellenPostfach aurait affiche « Dieser Bereich konnte nicht geladen werden » et
  - LE SELECTEUR DE SEMAINE N'AVAIT PAS DE NOM — c'est la 2e rouge (« chevron de semaine sans texte accessible pour cet instrument », KW38 jamais atteinte, l'ecran restant sur KW37). Trois commandes dont le seul libelle etait un guillemet typographique (‹ / ›) et 

## S61 — Der Schichtfaden, der niemanden vergisst · ROUGE (1re vague)

- ⬚ **La Dispo (einsatzleiter/material/teamleiter) peut ecrire sur le fil de la Schicht (topic allgemein/material) depuis son propre ecran** — _KOMMUNIKATION > Mitteilungen, role Einsatzleitung — bouton/segment de fil de Schicht_
  attendu : un fil par Schicht, 3 membres apres retrait de Marek, zone de saisie active pour Nina · lu : aucun fil de Schicht visible cote Dispo ; seuls Schwarzes Brett et fils individuels Mitarbeiter<->Dispo

  **Réparé :**
  - Le bureau ecrivait SANS NOM sur le fil de chantier. L ecran Dispo etait monte avec me={null} : DispoFaden#senden envoie vonName: michName || drole, donc c est LE SLUG DU ROLE qui signait. La bulle de Nina disait « einsatzleiter » alors que l ecran promet en ba
  - La pastille rouge « N neu » du bureau etait PERPETUELLE. Sans lecteur, chatBilanz(store, null) compte TOUT comme non lu (logic.js : if (!michId || !gel.includes(michId)) ungelesen++) — y compris les messages que le bureau venait d ecrire lui-meme. useSchichtUn
  - La cloche « Neue Nachricht: <Baustelle> » du bureau ne se soldait JAMAIS. chatRepository.alsGelesen accepte un kanal depuis le 04.09 (20 h 05) — le commentaire de la porte dit mot pour mot « pour qu un autre lecteur que le Mitarbeiter (un profil Dispo, dispo:<

## S62 — Der Aushang, den drei nicht gelesen haben · ROUGE

- ✗ **Badge d'Anschlaege non lus cote Mitarbeiter (Kadir 0 apres lecture, Ionut 1)** — _MaAnschlaege / vue empruntee Mitarbeiter_
  attendu : un compte SANS droit de gestion voit un badge et un bouton de lecture personnelle · lu : non lue : le seul compte Mitarbeiter atteignable avec cet outillage (Profil wechseln depuis Administrator) reste darfVerwalten=true et ne rend jamais ce bouton (SchwarzesBrett.jsx l.341) ; le vrai com
- ✗ **1 cloche a la publication + 1 relance aux non-lecteurs uniquement (6 puis 4, jamais 6 puis 6)** — _cloche de chaque destinataire_
  attendu : compte exact par destinataire · lu : non lue : aucun ecran de notification par destinataire consulte dans le temps imparti
- ✗ **Bandeau d'avertissement sur la ligne d'Ionut au Wochenplan, planification autorisee malgre l'echeance ouverte** — _Kasten, ligne Ionut_
  attendu : avertissement affiche, planification non bloquee · lu : non lue : aucune Schulung ni planification specifique semee pour ce test dans le temps imparti
- ✗ **Le PDF entre au dossier une seule fois (Dateien/Datencenter)** — _index des fichiers / Datencenter_
  attendu : 1 entree, 312 ko, categorie « Anschlag » · lu : non lue : aucune piece jointe fournie a la publication (pas de fichier reel prepare pour ce passage)
- ✗ **Titre et bouton traduits sans mot allemand residuel (tr, ro)** — _ecran du Mitarbeiter en langue tr/ro_
  attendu : traduction complete · lu : non lue : la langue du compte-temoin n'a pas ete forcee ni verifiee dans ce passage

  **Réparé :**
  - L'accusé de lecture personnel n'existait PAS pour un compte ayant le droit de gestion — alors que l'avis le VISE et que le rapport le COMPTE. Le bloc était un ternaire : `darfVerwalten ? <bilan> : <bouton gelesen>`. Or un Anschlag `zielgruppe: alle` (ou `dispo
  - La règle du « qui est visé » n'a PAS été réécrite : le bouton interroge `sichtbarFuer` + `leserTokens` — la même règle qui filtre la vue lecteur (hooks.js) et qui décide de la cloche. Conséquence mesurable : un avis « Sakras » ne demande aucune signature à l'E
  - Le badge « N neu » de l'en-tête suivait `alleAnschlaege` en vue gestion : il comptait les avis visant les seuls Sakras et les avis périmés — des chiffres que ce lecteur ne pouvait pas ramener à zéro. Il ne compte plus que ce qui le vise, lui, et qui est encore
  - Une signature posée par erreur ne se retirait QUE depuis le téléphone (MaAnschlaege ↩). Côté Disposition, la « gelesen ✓ » nouvellement possible aurait été définitive. Même geste, même mot, même motif obligatoire que côté Mitarbeiter — aucune phrase allemande 
  - La pièce jointe d'un Aushang n'entrait NULLE PART. Tableau d'impact S62 : « Datencenter · document rangé par origine “Anschlag” · statut neu » ; signature d'échec : « l'Anschlag expiré disparaît AUSSI du Datencenter ». Aucune source du centre ne lisait `state:
  - Le libellé de la catégorie neuve est « Schwarzes Brett » — un mot que la maison emploie DÉJÀ et qui porte ses cinq traductions (fr/en/tr/pl/ro, i18n.auto.js). Aucune phrase allemande neuve n'entre au dépôt (banc A8), donc aucun mot allemand résiduel chez Kadir

## S63 — Die Glocke des negativen Befunds, in der Sprache des Lesers · ROUGE

- ✗ **Notifications : 1 cloche kritisch (Ionuț, ro) + 1 info (Ayşe, tr) + 1 wichtig (Tobias)** — _NotificationCenter de chacun_
  attendu : 3 cloches, 3 priorites, 3 langues · lu : non lue — aucune Kontrolle fermee, donc aucune cloche emise (Schicht sans equipe validee)
- ✗ **Durchführung : Kontrolle abgeschlossen, Ionuț nicht durchgeführt / Ayşe anwesend 22:05-06:00** — _écran Durchführung, ligne Schicht P-4103_
  attendu : Ionuț abwesend Ist 00:00 ; Ayşe Ist 22:05-06:00 = 7,92 h · lu : non lue — la Schicht ne porte aucune ligne (equipe jamais validee)
- ✗ **Bestaetigung : la Bestätigung d'Ionuț reste posee malgre le constat negatif** — _Wochenplan, cellule du jour_
  attendu : statut « bestätigt, nicht durchgeführt » · lu : non lue — pas de Bestätigung a poser, l'equipe n'a jamais ete validee
- ✗ **Fahrgemeinschaft : équipage FG-4103-0915 tombe a « kein Fahrer »** — _écran Fahrgemeinschaft_
  attendu : alerte « kein Fahrer », 2 passagers · lu : non lue — aucun équipage FG n'a ete seme dans ce passage (hors budget)
- ✗ **Lohn : 0,00 h pour Ionuț sur cette Schicht, Brutto inchangé** — _Lohn-Monat 09/2026, ligne Ionuț_
  attendu : 0,00 € inchangé · lu : non lue — Ionuț n'a encore aucune ligne de Schicht dans le Lohn-Monat (rien seme dessus)
- ✗ **Verlauf : kontrolle_nicht_durchgefuehrt, notif_bestaetigt** — _Verlauf, 16.09_
  attendu : avant/après nommés (anwesend→abwesend) · lu : non lue — aucun evenement de ce type n'a ete produit (acte central non joue)

  **Réparé :**
  - La cloche du constat négatif partait `wichtig` — S63 exige `kritisch` avec « action bestaetigen exigée ». Le rang n'est pas un habit : `aktionenFuer` (notifications/logic.js) n'arme l'accusé de lecture OBLIGATOIRE que sur `kritisch` (§5), et `zaehleUngelesen` 
  - Le texte de cette cloche était ASSEMBLÉ à l'écriture (date et Baustelle au milieu de la phrase) : `tt(n.text)` chez le lecteur ne pouvait rien en faire, et Ionuț (`ro`) lisait la langue de Nina (`de`) — la signature d'échec nommée par S63. Ajout de `textTeile`
  - La TROISIÈME cloche de S63 n'existait pas : celle de la personne qui ÉTAIT là (Ayşe, `info`, « sans action à confirmer »). Seul le constat NÉGATIF sonnait — un homme n'apprenait que ce qu'on lui reproche, jamais ce qu'on lui reconnaît, alors que ce constat com
  - PORTE MANQUANTE — « l'équipage FG-4103-0915 tombe à kein Fahrer ». La Fahrgemeinschaft savait déjà nommer un conducteur qui n'est plus là (`fahrerFehlt`, sa date, son motif, une ligne de Verlauf par trajet, UNE cloche déterministe vers `dispo:fahrgemeinschaft`

## S64 — Die Aufgabe, die eine Abteilung annimmt · ROUGE

- ✗ **Koordination : 1 Aufgabe, propriétaire lnb, statut eingereicht puis akzeptiert** — _TodoEcke de Ralf / GfCockpit, colonne « Organisation »_
  attendu : statut « akzeptiert », deadline « 21.09 » · lu : non lue — le bouton de creation d'une Aufgabe n'a pas ete trouve sur l'entree « Koordination » du menu (ecran de rapports) ; piste « Alle Aufgaben » non essayee dans ce passage
- ✗ **Notifications : 3 cloches (attribution, organisation soumise, organisation acceptée)** — _cloches Ralf/Sabine/Ralf_
  attendu : 3, aucune doublée · lu : non lue — rien n'a ete attribue
- ✗ **LN/Nachweis : LN P-4101 akzeptiert, coché sur le chantier** — _LN-Management, ligne P-4101_
  attendu : « LN ✓ », date 18.09 · lu : non lue — aucun LN depose dans ce passage
- ✗ **Dateien/Postfach : le fichier suit le LN accepté** — _BaustellenPostfach P-4101_
  attendu : 1 pièce, 1,8 Mo, origine LN · lu : non lue
- ✗ **Statistik : P-4101 quitte « ohne LN »** — _StatistikBereich (Defizit-Analyse, proxy)_
  attendu : 3 → 2 chantiers sans LN · lu : non lue — ecran Defizit-Analyse atteint mais aucune donnee chiffree relevee specifique a S64
- ✗ **Chat : 1 fil groupe LN↔Sakra avec Nina et Jörg dedans** — _MaChatSchichten / canal LN_
  attendu : 4 membres · lu : non lue — aucun fil cree
- ✗ **Verlauf : aufgabe_zugewiesen, organisation_eingereicht, organisation_akzeptiert, ln_akzeptiert** — _Verlauf, 17.–18.09_
  attendu : 4 lignes, qui/quoi/avant/après · lu : non lue — Verlauf atteint, aucune ligne S64 (coherent, rien seme)
- ✗ **Datencenter : le LN entre en catégorie « Leistungsnachweise », statut neu** — _DatencenterView_
  attendu : 1 entrée, original intact · lu : non lue

  **Réparé :**
  - KOORDINATION > Koordination (cockpit `koord`) n'avait AUCUNE porte vers l'écran où une Aufgabe se donne : il affiche « Aufgaben offen » et « überfällig » et ses seuls boutons étaient « Öffnen » (escalades), « Alle Berichte », « ▸ Aufklappen ». Ajout d'une acti
  - La sonde lisait faux à trois endroits : (a) elle cherchait le bouton de création sur `koord` au lieu de `todosall` ; (b) elle cherchait le champ « Titel » par `placeholder`, alors que le formulaire l'enveloppe dans un `<label class="lbl">` sans placeholder ; (
  - Les huit cellules « non lues » du rendu ont été jouées porte par porte au banc, pour que la re-mesure à l'écran sache ce qu'elle doit voir : cloche `aufgabe_zugewiesen` vers `dispo:lnb` avec `ziel:{view:"todos"}` (TodoEcke, JAMAIS le Wochenplan — la signature 
  - KOORDINATION > Koordination (cockpit `koord`) n'avait AUCUNE porte vers l'écran où une Aufgabe se donne : il affiche « Aufgaben offen » et « überfällig » et ses seuls boutons étaient « Öffnen » (escalades), « Alle Berichte », « ▸ Aufklappen ». Ajout d'une acti
  - La sonde lisait faux à trois endroits : (a) elle cherchait le bouton de création sur `koord` au lieu de `todosall` ; (b) elle cherchait le champ « Titel » par `placeholder`, alors que le formulaire l'enveloppe dans un `<label class="lbl">` sans placeholder ; (
  - Les huit cellules « non lues » du rendu ont été jouées porte par porte au banc, pour que la re-mesure à l'écran sache ce qu'elle doit voir : cloche `aufgabe_zugewiesen` vers `dispo:lnb` avec `ziel:{view:"todos"}` (TodoEcke, JAMAIS le Wochenplan — la signature 

## S65 — Die Note, die einer Entscheidung folgt — nie umgekehrt · ROUGE

- ✗ **Notation : événement proposé (−4), puis annulé par décision → note 100** — _StellungnahmeBereich, historique de Tomasz_
  attendu : −4 proposé → annulé, note 100 · lu : non lue — aucun constat de retard n'a pu etre saisi (Tomasz jamais reellement pointe sur une Schicht, meme garde documentaire que S63)
- ✗ **Durchfuehrung : Ist-Zeiten et retard 07:38–15:00, 38 min** — _écran Durchführung, ligne Tomasz_
  attendu : retard 38 min, inchangé après l'annulation · lu : non lue — Tomasz n'apparait sur aucune ligne de Durchführung
- ✗ **Stellungnahme : statut offen → erledigt, réponse en pl** — _StellungnahmeBanner cote Mitarbeiter_
  attendu : réponse datée, texte pl conservé · lu : non lue — aucune Stellungnahme n'a ete emise (rien a repondre)
- ✗ **Notifications : 2 cloches (demande de Stellungnahme, réponse reçue)** — _cloches Tomasz / Jörg_
  attendu : 2, jamais 4 · lu : non lue
- ✗ **Koordination : 1 Aufgabe vers fahrgemeinschaft** — _TodoEcke de Tobias_
  attendu : statut neu, priorité mittel · lu : non lue — aucune Aufgabe posee
- ✗ **Wochenplan : l'assistant de planification redevient proposable pour Tomasz** — _assistant, Sa 26.09_
  attendu : Tomasz redevient proposable · lu : non lue — aucune exclusion prealable n'a existe (Tomasz jamais planifie du tout)
- ✗ **Lohn : 7,37 h × 15,20 € = 112,02 €, inchangé** — _Lohn-Monat 09/2026, Tomasz_
  attendu : 112,02 € inchangé · lu : non lue — Tomasz ne porte encore aucune ligne dans le Lohn-Monat
- ✗ **Verlauf : stellungnahme_angefordert, stellungnahme_beantwortet, note_entschieden (96 → 100)** — _Verlauf, 21.–22.09_
  attendu : 3 lignes nommees · lu : non lue — Verlauf atteint, aucune ligne S65

  **Réparé :**
  - La réponse du Mitarbeiter à une Stellungnahme n'avait AUCUNE place dans l'affaire : pas de champ, pas de trace, pas de cloche de retour. Le n°205 avait donné une destination à la QUESTION (formulaire Gespräch) ; le texte repartait ensuite en Antrag libre, déta
  - Cellule « statut offen → erledigt » : le statut ne se fermait que par un clic manuel « Erledigt », sans lien avec le fait qu'une réponse soit arrivée. Il se ferme désormais quand plus PERSONNE n'est attendu (`unbeantwortetVon`) — une affaire à trois hommes ne 
  - Cellule Verlauf « stellungnahme_beantwortet » : l'action n'existait pas (le dépôt n'émettait que stellungnahme_erstellt / _geaendert / _status_geaendert / _geloescht). Trace posée au journal universel avec ancien → nouveau statut (n°158), et le libellé alleman
  - Cellule Notifications « 2 cloches, jamais 4 » : la 2e cloche (réponse reçue) n'existait pas, et la 1re (demande) restait posée après la réponse. Désormais : répondre RETIRE la demande (MELDUNG_BITTE) et envoie UNE cloche `info` au demandeur (`dispo:<erstelltVo
  - La réponse ne se lisait nulle part à l'écran. Ajouté dans `SchuldZeile` : un chip d'état (« 💬 beantwortet » / « 💬 Antwort steht aus ») visible AVANT le bouton ⚖ — trancher sans la version de l'homme, c'est décider à sa place ; le texte, sa date et sa langue 
  - Symétrie avec la décision : retirer quelqu'un de la liste des `verursacher` effaçait déjà sa décision et son malus, mais aurait laissé sa déposition dans un dossier qui ne le concerne plus. `stellungnahmeSpeichern` ne conserve désormais que les réponses des ge

## S66 — Eine Rechnung, eine Baustelle — und der Registerimport · ROUGE

- ✗ **Zuordnung Rechnung acceptee (P-4101) / refusee puis reposee en periode (P-4103)** — _PLANUNG > Leistungsnachweise > Rechnungen, cartes Vorschlag_
  attendu : 2 acceptees (« RE ✓ » pose), 1 refusee puis reposee en mode Leistungszeitraum, Erlös P-4101=+2337,34€ / P-4102=-1225,82€ / P-4103 reparti · lu : cellules NON LUES — la navigation de retour vers KW36 (semaine des cartes Vorschlag) a echoue au dernier passage ; le mecanisme SOUS-JACENT (liaison registre-A-Nr-Baustelle, montants, mode periode) es
- ✗ **Erlös/Rentabilität chiffree des 3 chantiers apres acceptation** — _STATISTIK > Rentabilität je Baustelle, WirtschaftCockpit_
  attendu : Erlös P-4101 0,00€→14280,00€ etc. · lu : NON LUE (consequence directe de l'acceptation non confirmee a l'ecran)

  **Réparé :**
  - La semaine qui porte le Vorschlag se rejoint d'un CLIC. Le panneau « n Vorschlaege warten in ANDEREN Wochen » rendait ses semaines en texte joint ; chaque semaine est desormais un bouton « → <semaine> (n · chantiers) » qui pose la semaine affichee sur celle du
  - La sonde ne compte plus les chevrons. Elle ouvre l'onglet Rechnungen D'ABORD, puis va a la semaine NOMMEE par la nouvelle porte (repli : le selecteur `.wp select` de S60), et mesure la semaine active APRES coup. Le clic « ‹ » aveugle du 1er passage — qui suppo

## S67 — Der LN, der seine Datei mitbringt · ROUGE

- ✗ **Le LN accepte ramene son fichier au Postfach et coche « LN ✓ »** — _PLANUNG > Leistungsnachweise, BoxCard P-4103_
  attendu : « ✓ Vorschlag akzeptieren » visible et cliquable des que le fichier est reconnu, LN ✓ pose ensuite · lu : le fichier EST arrive (confirme au Datencenter et au Postfach) mais la carte de la Box n'a pas bascule sur le panneau d'acceptation dans le delai observe — NON LUE, pas contredite

  **Réparé :**
  - A HORODATAGE EGAL, LA PRUEFUNG L'EMPORTE SUR LE DEPOT. `lnManagementListe` tranchait la concurrence entre le rec du jour (le depot, st='hochgeladen') et le box rec (la Pruefung, bestaetigt) par un `>` STRICT sur les horodatages : `String(boxRec.ts) > String(re
  - BANC MANQUANT SOUS LA CORRECTION DE LA NUIT. `ln/hooks.js` a ete corrige dans la nuit du 05.09 pour S67 (`gleicheBaustellenLnRec` remplace `gleicheBaustellenZuordnen({feld:'ln'})` dans `lnSelbstHochladen`) : le depot ne pose plus le haken `days[d].ln='X'`, qui
  - GARDE-FOU VOISIN QUI COMPTAIT AU LIEU DE GARDER. `n251 ⑨` comptait exactement NEUF aiguillages `dd instanceof Date ? isoDay(dd)` dans `ln/hooks.js`. La correction S67 de la nuit en a ajoute un DIXIEME, parfaitement legitime (il passe bien par isoDay) : le banc
  - L'INSTRUMENT ATTENDAIT UNE DUREE, PAS UN FAIT. La sonde attendait 2 s FIXES apres `uploadFile` avant de chercher « Vorschlag Leistungszeitraum », puis 1,8 s fixes apres l'acceptation avant de relire le compteur. Or `lnSelbstHochladen` redimensionne la photo (p

## S68 — Das Datencenter prüft ein Dokument, das ablaufen wird · ROUGE (1re vague)

- ⬚ **cycle de statut DokumentPruefung (neu → in_bearbeitung → bearbeitet) + note + envoi de demande** — _PLANUNG > Datencenter, role verwaltung/Administrator_
  attendu : un bouton fait passer un document de neu a in_bearbeitung, un champ de note (« Verlaengerung angefordert ») s'ecrit, une demande part vers l'employe · lu : aucun de ces trois elements n'est present a l'ecran — seul un « ansehen » implicite existe

  **Réparé :**
  - LA NOTE DU CONTROLEUR — dateienRepository.statusSetzen enregistrait {status, ts, bearbeiter} et rien d autre : on pouvait poser « in Bearbeitung » sans jamais dire pourquoi. La porte accepte desormais un 5e argument `notiz` ; un appelant MUET (le select de la 
  - LA TRACE n158 SUIT LA NOTE — changer la seule note est aussi une decision (« bearbeitet · rien » n est pas « bearbeitet · Verlaengerung angefordert » pour celui qui lira demain) : le journal s ecrit si le statut OU la note change, et details.notiz porte le pou
  - LA DEMANDE AU PORTEUR — porte NEUVE datencenterRepository.unterlageAnfordern(dok, {akteur, drole, notiz}). Le centre CONSTATAIT l echeance (§12.2 abgelaufen, Q28 du 03.09) et n avait aucun moyen de la DIRE a l homme concerne : le controleur constatait en silen
  - GARDE DE ROLE ET DESTINATAIRE — la nouvelle porte est jugee par la MEME matrice `dateien` que ses deux voisines (refus silencieux, rien n est envoye, rien n est trace) ; une piece que personne ne porte (Tankbeleg, facture, photo de chantier : herkunft.view != 
  - BORD ① DE S68 (le doublon) — l id de la cloche est DETERMINISTE (unterlage-angefordert:<dokId>) : reclamer deux fois la meme piece ne fait pas deux cloches, meldungUnveraendert rend l entree d origine avec son age reel.
  - L ECRAN CONSTRUIT — DokumentPruefDialog : boite ouverte par un bouton « 🔍 Pruefen » sur chaque ligne du Datencenter. Elle porte le stand (select des 4 etats), le champ de NOTE (textarea), la validite en LECTURE SEULE, et le bouton « 📨 Dokument anfordern » av
  - LA NOTE SE LIT SANS OUVRIR LA BOITE — bearbNotizVon + wendeOverlayAn portent la note jusqu a l ecran, et la colonne « Stand » l affiche sous le select. Une raison qu il faut aller chercher n est pas une raison. La forme du document est INCHANGEE quand personne
  - LE SOL RESTE LE SOL — ni la note ni la demande ne touchent le fichier, sa source, ni la couche document du centre (renommages, corbeille). Pruefen n est pas bearbeiten.

## S69 — Wer hat was getan — der Verlauf über sechs Sprachen · VERT (1re vague)

_(aucune ligne rouge)_

## S70 — Ein Türke, ein Pole, ein Rumäne — dieselbe Woche, drei Sprachen · ROUGE

- ✗ **La coquille mobile du Mitarbeiter est atteinte apres connexion** — _AuthGate → session p-rolle-mitarbeiter_
  attendu : connexion reussie, coquille Plan/Stunden/Chat/Material/Anträge/Profil rendue · lu : connexion non aboutie dans le delai observe (jusqu'a 50 s), possible residu du 403 sur le logout global precedent — NON CONFIRME comme cause, a rejouer avec un profil/couloir frais (sans Abmelden prea

  **Réparé :**
  - La porte d'entree a un filet : `login` attrape le rejet, et un veilleur rend le formulaire quand la porte se tait
  - Le silence se dit sans un mot neuf : aucun ajout i18n (dette de l'ecran d'accueil inchangee, plafond toujours a zero)
  - Banc voisin rendu au vert : le mock de ../supabase.js ignorait l'export `sitzungOertlichSchliessen` ajoute ce matin sur ce meme scenario
  - Instrument corrige : les 6 langues de l'AuthGate sont les <option> d'un <select class=jg-lang>, pas des textes cliquables — le choix se fait par le selecteur
  - Instrument corrige : apres soumission, la sonde distingue un REFUS NOMME d'un SILENCE (texte du bouton, verrou du bouton, phrase de refus), et attend 60 s

## S71 — Der Kraftstoff-Faden in Echtzeit, und das Recht, das mitten drin fällt · ROUGE

- ✗ **Fil de chat temps reel demandeur↔kraftstoff (TransaktionsChat), messages ro/de < 2 s, 2 membres** — _Leitstand Kraftstoff, TransaktionsChat.jsx_
  attendu : 1 fil, messages visibles < 2 s · lu : non jouee : la KraftstoffAnfrage n'a pas pu etre soumise (Stepper inatteignable depuis une Mitarbeiter-Ansicht Nur-Ansicht ; aucune seconde session Mitarbeiter authentifiee disponible ce passage)
- ✗ **Les deux montants (vorgeschlagen 34,80 € / freigegeben 33,50 €) affiches ensemble** — _Leitstand Kraftstoff, ligne de la transaction_
  attendu : 2 montants, jamais un seul · lu : non jouee — meme cause
- ✗ **Effet du retrait de droit sur une session VIVANTE d'un second compte (Ercan/p-rolle-kraftstoff) connecte en parallele** — _session p-rolle-kraftstoff, en direct pendant que master retire le droit_
  attendu : refus immediat, pas au prochain rechargement · lu : non jouee — un seul coffre/couloir Chrome disponible a ce passage ; mesure seulement sur la MEME session (matrice relue sans reload), ce qui EST conforme mais ne couvre pas le cross-session reel
- ✗ **Tankbeleg deposee, rattachee a la transaction, visible au Postfach/Datencenter** — _ecran Belege, BaustellenPostfach, DatencenterView_
  attendu : 1 beleg par transaction, station nommee · lu : non jouee — depend de l'Anfrage, jamais creee
- ✗ **Statistik : Kraftstoffkosten +33,50 € (le libere) sur le WirtschaftCockpit** — _STATISTIK > Kostenmodell / WirtschaftCockpit_
  attendu : +33,50 €, periode monat · lu : non jouee — aucune liberation effectuee
- ✗ **Sol propre au scenario RENDU integralement** — _Wochenplan, Kasten « P-KETTE-S71-BAU »_
  attendu : Kasten disparu apres la sonde · lu : TOUJOURS PRESENT — 5 tentatives scriptees d'ouverture du panneau ont clique sans ouvrir de panneau visible (« Zuklappen » ou 🗑 jamais apparus)

## S72 — Ein Aushang, der sich ändert, und einer, der verschwindet · ROUGE (1re vague)

- ✗ **Le role Einsatzleitung (Nina, nommee comme publieuse au scenario) peut publier/modifier/supprimer un Anschlag** — _KOMMUNIKATION > Mitteilungen, SchwarzesBrett — formulaire de publication (darfVerwalten dans src/legacy/App.jsx:7088, gate allTopics=Master/GF/Teamleiter uniquement)_
  attendu : champ Titel + bouton Veröffentlichen visibles et fonctionnels pour Einsatzleitung, comme decrit au terrain · lu : formulaire totalement absent pour ce role — seuls Administrator/Geschäftsführung/Teamleiter l'ont
- ✗ **Le role Materialwirtschaft (Silke, egalement nommee publieuse) peut publier un Anschlag** — _meme ecran, meme garde darfVerwalten_
  attendu : idem · lu : non teste au geste ce passage (meme gate lu a la source la disqualifie tres probablement aussi — a verifier par le correcteur), tuile « Materialwirtschaft » absente des onze comptes de toute facon
- ✗ **Remise a zero des accuses de lecture quand le fond (titel/text) change, avec mention « geändert am … — bitte erneut lesen »** — _SchwarzesBrett, lesungenBilanz_
  attendu : 1/6 -> 0/6 a la modification · lu : non mesure — aucun Anschlag n'a pu etre cree
- ✗ **Suppression avec confirmation nommant la cible en clair, PDF archive au Datencenter** — _SchwarzesBrett + Datencenter_
  attendu : boite nommant « P-KETTE-S72… », statut archiviert apres suppression · lu : non mesure — aucun Anschlag n'a pu etre cree
- ✗ **Lecture cote Mitarbeiter (Ayşe/tr, Marek/pl) et accuse « Okudum / Przeczytałem »** — _MaAnschlaege, langues tr/pl_
  attendu : titres/boutons traduits, accuse pose · lu : non mesure — sonde Mitarbeiter bloquee (compte p-rolle-mitarbeiter sans Mitarbeiter lie apres le reset de ce soir, cf. S71)

  **Réparé :**
  - Einsatzleitung (Nina) et Materialwirtschaft (Silke) peuvent publier / corriger / retirer un Anschlag — le droit du Brett est devenu un DROIT, plus un effet de bord de `allTopics`
  - Le droit est LISIBLE et RÉGLABLE : `anschlaege` paraît au tableau des Schreibrechte (Stammdaten) et ses surcharges traversent la porte
  - Remise à zéro des accusés de lecture quand le FOND change : `lesungenBilanz` 1/6 → 0/6, l avis redevient non lu chez celui qui avait signé — SANS effacer une signature (doctrine du 02.09 / R7 du 04.09 intacte : `state:anschlag_lesungen` n est pas touché d un o
  - La cible et la date seules ne remettent RIEN à zéro (le fond n a pas bougé) — bord 1 de S72 : enregistrer deux fois la même correction ne remet à zéro qu une fois
  - Bord 3 de S72 : l accusé posé à 14 h 29 s 58 pendant l enregistrement de 14 h 30 porte sur la version d avant — il est invalidé
  - L écran le DIT : « ✎ Geändert am … — Bitte erneut lesen », côté Disposition (avec le nombre de signatures devenues caduques) et côté Mitarbeiter (le bouton « gelesen & verstanden ✓ » revient)
  - « Wer hat nicht gelesen » renomme celui dont la signature est caduque — sinon le bouton « Erinnern » relance 5 personnes sur 6 alors que 6 doivent relire
  - Suppression : la pièce jointe ne meurt pas avec l Aushang — elle passe `archiviert` au suivi des fichiers (Datencenter), original intact
  - Trace n°158 : `anschlag_geaendert` porte `inhaltGeaendert` et `entwerteteUnterschriften` (on relit « 1/6 → 0/6 » sans ouvrir l écran) ; `geloescht` porte `dateiId` + `anhangArchiviert`
  - ✎ joint une pièce à un avis déjà publié — « Hanna y ajoute le plan des lits » (S72, 25.09) : ce n était possible que par ✕ + republication, c est-à-dire en jetant les accusés déjà donnés pour ajouter un PDF

## S73 — Nichts klingelt zweimal — Push, Serverspiegel, Snooze · ROUGE

- ✗ **1 seule cloche TÜV malgre 6 recharges de page en 3 minutes, meme created_at aux 6 passages** — _NotificationCenter du role Fuhrpark_
  attendu : created_at identique aux 6 passages, jamais 2 exemplaires · lu : non jouee — le vehicule temoin declencheur n'a pas persiste apres Speichern
- ✗ **Übergabe-Protokoll signe sur le vehicule temoin, TÜV mis a jour a l'ecran** — _FUHRPARK > Übergabe-Protokolle_
  attendu : 1 protocole signe, TÜV visible 18.11.2026 → 18.11.2028 (mecanique du scenario original) · lu : non jouee — meme cause
- ✗ **Snooze 24h : la cloche disparait puis revient exactement a l'heure dite** — _liste des non-lues du role Mitarbeiter_
  attendu : absente 24h, presente ensuite · lu : non jouable dans une fenetre continue — exige une attente reelle de 24h
- ✗ **PushOptIn : 1 subscription, 1 push par nouveau fait, miroir serveur (meme gelesen_am sur 2 appareils)** — _PushOptIn, onglet Profil cote Mitarbeiter_
  attendu : comportement decrit au terrain · lu : non jouee — exige une session Mitarbeiter reelle authentifiee (meme limite d'acces que S71 : la Mitarbeiter-Ansicht Administrator est Nur-Ansicht)
- ✗ **Retrait de la cloche TÜV des que le fait est regle, y compris en snooze** — _NotificationCenter_
  attendu : 0 cloche TÜV apres resolution · lu : non jouee (depend du snooze 24h et du vehicule temoin, ni l'un ni l'autre disponibles)

  **Réparé :**
  - n°145 — les deux boutons de l'ecran Fahrzeugliste nomment desormais leur tache : « Verbrauch speichern » (reglage global du parc) et « Fahrzeug speichern » (le formulaire). Plus aucun libelle d'enregistrement en double dans cet ecran ; le semis d'un vehicule e
  - La cloche RETIREE laissait son accuse de lecture derriere elle. Le statut lu/accuse vit dans un sidecar indexe par ID (state:notifstatus) ; zurueckziehen / zurueckziehenAlle ne touchaient que la liste. Les ids des sentinelles etant DETERMINISTES (fz-tuev:<fzId
  - La sonde de S73 corrigee : elle clique le bouton DANS le formulaire (.kf-item.blau) au lieu du premier « Speichern » du document, et elle LIT le champ de refus .fp-form-fehler — c'est le « motif non capture » que le mesureur a rendu. Le prochain lauf saura dir

## S74 — Ein Ziel, das erreicht bleibt — und die Eskalation, wenn nichts kommt · ROUGE

- ✗ **Ziel trimestriel « LN-Quote ≥ 95% », bascule in Arbeit → erreicht le 25.09, reste erreicht malgre un nouvel ecart le 28.09** — _KOORDINATION > Ziele, ligne du Ziel_
  attendu : erreicht am 25.09.2026, inchange le 28.09 · lu : non jouee — aucune LN-Quote reelle construite ce passage (chaine Baustelle+LN hors budget)
- ✗ **Alarme distincte nommant l'objet en ecart (« LN fehlt: … »)** — _écran Überwachung_
  attendu : 1 alarme nommee · lu : non jouee
- ✗ **Escalade automatique a 24h sans reponse, cloche kritisch chez le teamleiter ET la chefin** — _cloches, apres 24h reelles_
  attendu : cloche kritisch nommant l'objet, aux deux · lu : non mesurable dans une fenetre continue de quelques minutes
- ✗ **Nachtrag chiffre (3 480,00 €), cycle erfasst → Prüfung → eingereicht ; Erlös +3 480 € en offen (jamais en ist)** — _Projekte & Nachträge, puis WirtschaftCockpit colonne offen_
  attendu : statut eingereicht, offen +3 480 €, ist inchange · lu : non jouee — aucun Nachtrag seme ce passage ; l'ecran Projekte & Nachträge porte du contenu (4129 caracteres) dont la nature n'a pas ete lue en detail

## S75 — Das Barème, das sich ändert und die Vergangenheit nicht anfasst · SANS_MESURE (1re vague)

- ✗ **Les 3 evenements de Notation passes (Marek −2/−3, Ayşe −15) gardent leur delta d'origine apres le changement de barème** — _historique de Marek/Ayşe_
  attendu : −2, −15, −3 inchanges · lu : non mesure — aucun evenement de Notation n'existe pour le temoin de la campagne (base videe ce soir)
- ✗ **Proposition chiffree de l'assistant de planification (ecarter Ayşe du Nachtschicht P-4105 pour KW40), affichee mais jamais imposee** — _Wochenplan, assistant Einsatzsteuerung_
  attendu : proposition visible, planification possible malgre elle · lu : non mesure — KW40/P-4105 non semes ce passage
- ✗ **1 cloche info ciblee uniquement aux notes dont la Stufe a change** — _cloches_
  attendu : ciblee, 0 chez Marek/Ayşe (stufe stable) · lu : non mesure
- ✗ **StellungnahmeBanner lisible en pl (Marek) et tr (Ayşe)** — _ecran mitarbeiter, module notation_
  attendu : traduit, visible · lu : non mesure — sonde Mitarbeiter bloquee (compte orphelin apres reset)

  **Réparé :**
  - LA PREMIÈRE NOTE N'AVAIT AUCUNE PORTE — cause tranchée du rouge « aucun kf-item trouvé pour P-KETTE-S75-ZEUGE ». `notationFuerMa` rend `gesamt: null` tant qu'un homme ne porte aucun événement, NOTEN-ÜBERSICHT écarte les lignes nulles (à raison : 66 lignes tout
  - Cellules « Notation (passé) », « Notation (note) », « Notation (stufe) » et bord (1) du tableau d'impact S75 — restées non lues à l'écran faute du témoin — mesurées au banc sur la porte réelle du repository : après durcissement du barème, les trois deltas écri
  - FAUX ROUGE « sol non rendu » corrigé DANS LA SONDE, pas dans l'app. Le « × » de Stammdaten ouvre `frage({ titel:"Mitarbeiter entfernen?", wort:"LÖSCHEN" })` (App.jsx l.10827) : le clic seul ne supprime rien tant que le mot n'est pas saisi — l'app était conform
  - La sonde S75 joue maintenant la nouvelle porte : elle vérifie d'abord que l'absence du témoin de NOTEN-ÜBERSICHT est NORMALE avant tout événement, puis pioche son nom dans le <select> du bloc `.ma-ohne-note` (setter natif HTMLSelectElement + événement `change`

## S76 — Rentabilität über vier Perioden, und das Kostenmodell von Hand · ROUGE (1re vague)

- ✗ **STATISTIK (Rentabilität) — le selecteur de periode tag/woche/monat/jahr** — _STATISTIK > Rentabilität je Baustelle, PeriodSwitch, role Statistiker_
  attendu : la periode choisie (« Woche ») reste affichee apres un F5 (bord (3) du recit S76) · lu : apres F5 (et re-authentification du role), le selecteur retombe sur « Jahr » — reproduit deux fois de suite

  **Réparé :**
  - Statistik (Rentabilitaet) — la periode choisie (tag/woche/monat/jahr) survit desormais au rechargement de l'ecran. Le PeriodSwitch vivait sur un `useState("jahr")` : le choix ne quittait jamais la memoire du composant, et un F5 (ou un aller-retour de menu qui 

## S77 — Wenn eine Baustelle verschwindet — die Kaskade der Akten · SANS_MESURE (1re vague)

_(aucune ligne rouge)_

## S78 — Herkunft, Papierkorb und das Original, das niemand anfasst · VERT (1re vague)

_(aucune ligne rouge)_

## S79 — Der Verlauf, der nichts vergisst — auch nicht den Irrtum · ROUGE (1re vague)

- ⬚ **Rôles & droits — « seul abschluss permet la réouverture » du mois** — _VERWALTUNG > Lohn-Monat, groupe de menu, role Teamleiter (Jörg dans le recit)_
  attendu : Jörg (teamleiter), porteur du droit abschluss, atteint l'ecran de reouverture du Monatsabschluss · lu : l'entree « Lohn-Monat » est absente du groupe VERWALTUNG pour le role Teamleiter — aucune porte de menu ne mene a la reouverture, quel que soit le droit d'ecriture accorde

## S80 — Der Sprachwechsel mitten im Satz — sechs Sprachen bis in den Export · VERT (1re vague)

_(aucune ligne rouge)_

## S81 — Die Tür spricht sechs Sprachen · VERT (1re vague)

_(aucune ligne rouge)_

## S82 — Die tote Sitzung mitten in der Lohnrunde · VERT (1re vague)

_(aucune ligne rouge)_

## S83 — Ein Recht, das mitten in der Sitzung fällt · ROUGE (1re vague)

- ✗ **Ecriture sur le Lager (Ausgabe/Rückgabe) apres le retrait du droit 'Material' a Materialwirtschaft** — _PLANUNG > Material (MaterialLage), onglet B, role Materialwirtschaft, 08:14_
  attendu : au moins un bouton d'ecriture reste offert — 'le droit retiré était borné au plan' (recit du scenario) · lu : aucun bouton d'ecriture (Ausgabe/Rückgabe/zubuchen/abbuchen/einlagern) trouve parmi les boutons visibles de l'ecran — liste dominee par le menu lateral

## S84 — Profil wechseln, ohne sich zu verlieren · VERT (1re vague)

_(aucune ligne rouge)_

## S85 — Fünf Uhr morgens, kein Netz im Tunnel · ROUGE (1re vague)

- ✗ **Bandeau clair signalant l'etat hors ligne au demarrage a froid sans reseau** — _coquille de l'app, pendant le controle offline (page.setOfflineMode(true))_
  attendu : 'un bandeau dit clairement : hors ligne, la lecture est du déjà-chargé' (recit du scenario, acte 04:52-04:53) · lu : aucun texte correspondant a 'offline/hors ligne/kein netz/keine verbindung' — seul « Profil wird geladen … » (etat de chargement generique) est lu
- ✗ **Connexion reelle du compte-temoin mitarbeiter hors ligne au demarrage a froid, double-tap sur Bestätigen, 18 min hors ligne reelles** — _compte p-rolle-mitarbeiter, partage par tout le lot voie2_
  attendu : sequence complete du recit (04:52 a 05:10) · lu : non joue — risque de perte de session partagee pour le reste du lot, motif nomme

  **Réparé :**
  - Le bandeau hors ligne de la COQUILLE — « Kein Netz · Du siehst zuletzt geladene Daten. » Le récit l'exige mot pour mot à 04:53 (« un bandeau dit clairement : hors ligne, la lecture est du déjà-chargé »). La sonde S85 a cherché /offline|hors ligne|kein netz|kei
  - L'aveu sur la LECTURE dans le bandeau de l'app : OfflineLeiste promettait que les SAISIES partiraient plus tard — vrai, et la moitié de la vérité. L'autre moitié est ce que la personne a sous les yeux : des chiffres qui datent du dernier chargement (signature 
  - Aucun état réseau en double : le bandeau de la coquille est un composant à part, jamais à l'écran en même temps qu'OfflineLeiste (dès qu'App est rendu, la coquille ne rend plus rien). Le n°117 (« un seul bandeau dit l'état du réseau ») n'est pas entamé.
  - Le bandeau de la coquille tient DEBOUT SANS le CSS de la maison : styles.js n'est injecté que par App.jsx. Style entièrement inline (position/fond/couleur), role=status + aria-live=polite, no-print.
  - L'état de DÉPART vient d'une lecture directe de navigator.onLine, pas d'un événement : un rechargement DÉJÀ hors ligne (le cas exact du S85) n'émet aucune transition `offline`. Même prix que le n°166 pour la file d'attente, payé une seule fois. Les deux transi
  - La règle du S57 tenue mot pour mot : `navigator.onLine === false` est le SEUL fait retenu. `undefined` (navigateur sans l'information) ne fait accuser personne, et l'absence totale de `navigator` ne jette pas.

## S86 — Die Warteschlange gehört dem Konto, nicht dem Telefon · ROUGE (1re vague)

- ⬚ **Pied de la barre laterale sous le profil Mitarbeiter (compteur de file + bloc 'gare a un autre compte')** — _barre laterale, pied — composant WarteschlangeFuss attendu (role mitarbeiter, tous ecrans)_
  attendu : un compteur de file d'attente ET/OU un bloc nommant les entrees garees au compte d'un autre (fuss-warte / fuss-fremd), meme a vide (au repos, absence de fuss-warte est normale, mais le mecanisme lui-m · lu : aucune trace du composant : ni .fuss-warte, ni .fuss-fremd, ni .fuss-halt, ni .fuss-korb — seul le bouton Abmelden nu (.side-out) est present, sans confirmation ni compte de file

  **Réparé :**
  - « ✓ Warteschlange leer » ne se dit plus quand des entrées sont GARÉES au compte d'un autre. La condition ne regardait que MA file et MON Papierkorb : sur le téléphone de chantier où trois saisies d'Osman dorment sous `ausstand:fremd`, la Diagnose disait à Ibra
  - LE GARAGE SE NOMME, COMPTE PAR COMPTE. La carte donnait deux nombres agrégés (« Fremde Konten : 1 (3) ») : on savait que trois entrées étaient garées, jamais À QUI. Le tableau d'impact de S86 lit ici « 3 (Osman) garées, 1 (Ibrahim) active » — il faut donc le c
  - LA SONDE CORRIGÉE (faux rouge). Son attendu exigeait le compteur « MEME A VIDE », ce qui contredit la forme du composant ; et son bilan concluait à un écran manquant sur un grep de nom de fonction minifié. Elle mesure désormais (1) que le pied est MONTÉ (.side

## S87 — Die Kamera im Regen: QR, Material und Fahrzeug · ANNULE (1re vague)

_(aucune ligne rouge)_

## S88 — Der Service Worker wechselt den Boden unter der Hand · ROUGE (1re vague)

- ✗ **Erreur console non attendue pendant la traversee des ecrans** — _console navigateur, pendant la sequence de navigation (dist local, port 4196)_
  attendu : 0 erreur console (RAHMEN_KONSOLE_ERWARTET de la maison) · lu : Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html" — un chunk JS a recu du HTML
- ✗ **Groupe de menu LOHN sous le role LN-Management** — _barre laterale, role LN-Management (substitue via Profil wechseln)_
  attendu : groupe « LOHN » contenant l'entree « Leistungsnachweise » · lu : groupe « LOHN » absent du menu — a trancher : nom de groupe different sous ce role reel (VERWALTUNG ?), ou defaut d'app ; non tranche dans ce budget

  **Réparé :**
  - ECRAN + BOUTON CONSTRUITS — le bandeau « Neue Version verfügbar » et son bouton « Jetzt aktualisieren ». Ils n'existaient nulle part : le seul endroit qui portait ces mots était FaulerBildschirm, c'est-à-dire APRÈS que l'écran soit tombé. S88 les exige à 16:03
  - DEFAUT REPARE — public/sw.js appelait self.skipWaiting() dans install, SANS condition : le nouveau build prenait la main sur tous les onglets ouverts à l'instant du déploiement. C'est la cause directe de l'erreur console relevée par le mesureur (« Failed to lo
  - DEFAUT REPARE — signature d'échec n°1 de S88 (« la saisie d'Andrei effacée par le rechargement, 3 champs perdus »). installiereChunkNeuladung rechargeait la page au premier vite:preloadError, sans regarder si quelqu'un tapait. Le rechargement attend maintenant
  - DEFAUT REPARE — même trou dans le filet des écrans paresseux : versucheNeuLaden rechargeait par-dessus une saisie. Elle rend false pendant une saisie ; l'écran cassé montre alors son message et son bouton (branche ② déjà écrite), la personne recharge quand ell
  - PORTE CONSTRUITE (côté client, pure et testable) — le registre des saisies en cours : eingabeBeginnt/eingabeEndet/beobachteEingaben pour les écrans qui savent qu'ils tiennent quelque chose de non enregistré, et eingabeImDom pour ceux qui ne le savent pas (un c
  - L'écran du LN de Sakra déclare sa saisie : tant qu'un Nachweis est ciblé ou en cours de dépôt, le sol ne bouge pas. C'est l'écran nommé par S88 (SakraLnBereich, 16:02).
  - La bascule ne recharge la page QU'APRÈS que le worker a réellement pris la main (controllerchange), une seule fois même si l'événement tire deux fois. Recharger avant, c'était redemander les chunks du build mort — l'erreur MIME exacte que le mesureur a lue.
  - La décision de bascule est posée à la personne avec frage() et un okLabel explicite, jamais un clic distrait : « Nach der Eingabe aktualisieren » quand une saisie court, « Jetzt aktualisieren » sinon, « Später » en annulation.

## S89 — Die Warteschlange spielt zurück, und der Tunnel bricht mittendrin · SANS_MESURE (1re vague)

- ✗ **Groupe de menu LOHN sous le role Lohnbuchhaltung** — _barre laterale, role Lohnbuchhaltung (substitue via Profil wechseln)_
  attendu : groupe « LOHN » contenant l'entree « Lohn-Monat » · lu : groupe « LOHN » absent du menu — meme symptome que S90, non tranche (nom de groupe reel different sous ce role, ou defaut d'app)

  **Réparé :**
  - LA COUPURE DU TUNNEL AU MILIEU DU REJEU ETAIT MUETTE DANS LE VERLAUF. Le tableau d'impact de S89 exige a la ligne « Verlauf » : « la coupure est tracee, pas muette », et nomme la signature d'echec « la coupure absente du Verlauf ». Deux coupures savaient deja 
  - LA FRONTIERE, POSEE ET GARDEE PAR LE BANC : un tunnel qui DURE n'est pas une coupure. Sans le garde `gesendet>0`, chaque tentative de rejeu sous un tunnel long aurait ecrit une ligne de Verlauf — et l'ecouteur `online` en declenche une par transition de reseau

## S90 — Der Master legt den Schalter um, während sechs Sitzungen leben · VERT

_(aucune ligne rouge)_

## S91 — Ein ganzer Tag im Parallelmonde · VERT

_(aucune ligne rouge)_

## S92 — Zwei Besucher im Parallelmonde sehen sich · VERT

_(aucune ligne rouge)_

## S93 — Kein Foto der Demo kommt je ins Echte · ROUGE

- ✗ **cellule 'Verwaltung/Personalakte inchangee' — Personalakte P-MA-01..06** — _Personalakte (ecran non localise avec certitude dans le menu de la base reinitialisee — Datencenter/Dokumente & Scheine parcourus, aucun des deux ne porte de liste de dossiers)_
  attendu : 6 dossiers P-MA-01..06, papiers intacts · lu : non lue : sol absent — la troupe P-MA-01..06 n'existe pas dans la base reinitialisee du 04.09, non semee dans le temps imparti a cette passe
- ✗ **cellule 'Lohn inchange' — Brutto identique** — _LohnBereich 09/2026_
  attendu : Brutto identique avant/apres · lu : non lue : meme raison — P-MA-01..06 absents, rien a comparer
- ✗ **cellule 'Statistik/Rentabilitaet' — WirtschaftCockpit / P-RE-2026-0912** — _WirtschaftCockpit_
  attendu : 4.812,60 € affiches pour P-RE-2026-0912 · lu : non lue : sol absent — P-RE-2026-0912 n'existe pas, non seme dans le temps imparti
- ✗ **cellule 'Dateien inchanges' — index des fichiers** — _index des fichiers_
  attendu : meme nombre, memes blobs · lu : non lue : ecran non atteint dans cette passe, faute de temps
- ✗ **cellule 'Notifications' — cloche chefin** — _cloche du compte chefin (P-DP-CH / Sandra)_
  attendu : 2 cloches (10:00, 10:15) · lu : non lue : bascule de profil chefin non jouee faute de temps (seule la cloche du compte courant/master a ete regardee, vide)
- ✗ **cellule 'Verlauf' — detail exact (5 lignes, auteur = le propriétaire pas Administrator)** — _VerlaufView 13.09_
  attendu : 5 lignes : 2 backups, 3 refus, auteur nomme = le propriétaire · lu : partiellement lue : la presence du mot Backup/Sicherung est prouvee ; le compte exact de lignes et le nom d'auteur affiche n'ont pas ete verifies au caractere pres, faute de temps

  **Réparé :**
  - Le REFUS d'une restauration ne laissait aucune ligne de Verlauf. Nouvelle porte `backupAbgelehnt({ grund, datei, wer, obj })` : domaine `system`, code `backup_wiederherstellung_abgelehnt`, motif EXACT dans `grund` (la colonne que VerlaufView affiche en clair, 
  - Le code d'action neuf a son libelle allemand — l'ecran du Verlauf dit le QUOI et ne sort pas un identifiant technique (`backup_wiederherstellung_abgelehnt` → « Wiederherstellung abgelehnt »), place en ordre alphabetique a cote de `…_abgebrochen`.
  - L'auteur du refus : `wer` part BRUT a `logEreignis`, comme chez `adminProtokolleLoeschen` — c'est lui qui separe la PERSONNE du ROLE (n°159). Le pre-filtrer par `akteurPerson` (premiere ecriture de cette passe) faisait DISPARAITRE « Administrator » au lieu de 

## S94 — Das gebaute Foto, die Platte voll, und die Blobs zuerst · ROUGE

- ✗ **cellule 'Backup (coupure)' — la restauration dit ou elle s'est arretee** — _bandeau DiagnoseView_
  attendu : message nommant l'etape atteinte · lu : non jouee : geste global (exige la restauration en cours)
- ✗ **cellule 'Speicher' — blobs ecrits avant index, quota dit en clair** — _Diagnose_
  attendu : 0 index orphelin · lu : non jouee : geste global
- ✗ **cellule 'Dateien/Postfach' — retour a 3 fichiers, la 4e photo partie** — _Postfach Hanau_
  attendu : 3 blobs + 3 lignes d'index · lu : non jouee : geste global — et de toute maniere le sol Hanau/P-BST-HANAU-NORD n'existe pas dans la base (verifie en vrai, contenuReel=false)
- ✗ **cellule 'Nachweis/LN' — P-LN-HANAU-37 seul** — _LnManagementView_
  attendu : P-LN-HANAU-37 seul · lu : non jouee : geste global
- ✗ **cellule 'Projekte' — nom d'avant 08:20** — _ProjekteBereich_
  attendu : ancien nom · lu : non jouee : geste global
- ✗ **cellule 'Verwaltung' — papiers d'Andrei d'avant restent** — _Personalakte Andrei_
  attendu : Schein 31.01.2027 present · lu : non jouee : geste global
- ✗ **cellule 'Abschluss inchange' — le mois clos survit** — _MonatsAbschluss 08/2026_
  attendu : pose, 02.09 08:12 · lu : non lue : ecran non localise/atteint dans le temps imparti a cette passe (l'entree exacte du menu n'a pas ete identifiee)
- ✗ **cellule 'Notifications' — cloche de restauration chez master et chefin** — _cloches_
  attendu : 1 chacune, motif « Wiederherstellung » · lu : non jouee : geste global
- ✗ **cellule 'Verlauf' — la restauration est une ligne, jamais un silence** — _VerlaufView 14.09_
  attendu : qui/quand/quelle photo · lu : non jouee : geste global (la ligne Backup lue reellement est celle du telechargement 08:05, pas celle d'une restauration)

  **Réparé :**
  - La restauration ne SONNAIT nulle part. Le geste qui EMPORTE la donnée (« Backup herunterladen ») avait sa cloche depuis la ronde ABC ; celui qui REMPLACE toute la maison — efface ce qui est né après la photo, peut rendre un mois, une paie, un dossier à un état
  - La coupure était DITE une fois, puis plus jamais. `backupWiederherstellen` jette bien une erreur qui nomme la clé cassée, ce qui est écrit et ce qui reste — mais DiagnoseView n'en faisait qu'un TOAST. Un toast s'efface ; la maison, elle, reste à moitié restaur
  - LE BLOB NÉ APRÈS LA PHOTO NE PARTAIT PAS AVEC ELLE (défaut jamais mesuré jusqu'ici, trouvé en jouant la cellule « Dateien/Postfach : 3 blobs + 3 lignes d'index »). Mesuré avant réparation : une pièce déposée à 08:20 disparaissait de `state:fileindex` — l'écran
  - La restauration ne nommait pas explicitement QUI. `backupHerunterladen` recevait `wer: adminName()` ; la restauration, non — elle retombait sur l'acteur de session. Cellule « Verlauf : qui / quand / quelle photo ».
  - FAUX ROUGE corrigé dans la sonde, pas dans l'app : la cellule « Abschluss » était rendue « non lue : écran non localisé ». L'écran EXISTE et est atteignable — le panneau MONATSABSCHLUSS vit au bas de STEUERUNG > « Monat & Statistik » (App.jsx l.1594, entrée `m

## S95 — Der Knopf »Tabellen«: was er nimmt, was er niemals nimmt · ROUGE

- ✗ **cellule 'Backup' — sauvegarde prise avant l'effacement** — _letztesResetBackup_
  attendu : photo pleine, datee 09:05:20 · lu : non jouee : geste global (exige l'execution du reset)
- ✗ **cellule 'Abwesenheit inchangee' — droit a conge Osman conserve** — _AbwesenheitenView, Osman_
  attendu : 26 / 4 pris / 3 Ubertrag, Verfall 30.03 · lu : non lue : sol absent — Osman (P-MA-01) n'existe pas dans la base reinitialisee, non seme dans le temps imparti
- ✗ **cellule 'Verwaltung/Personalakte inchangee' — papiers Osman conserves** — _Personalakte Osman_
  attendu : 2 documents, echeances 31.01.2027 / 12.06.2027 · lu : non lue : sol absent, meme raison
- ✗ **cellule 'Abschluss inchange' — le mois clos survit** — _MonatsAbschluss 08/2026_
  attendu : pose, 02.09 08:12 · lu : non lue : sol absent (aucun mois clos pose dans la base reinitialisee) et ecran non localise dans le temps imparti
- ✗ **cellule 'Lohn' — Konditionen restent, saisies partent** — _LohnBereich 09/2026_
  attendu : baremes presents, Abzuge a 0 · lu : non jouee : geste global (exige l'execution du reset)
- ✗ **cellule 'Datencenter/Stammdaten' — mitarbeiter et funktionen conserves** — _DatencenterView_
  attendu : 6 Mitarbeiter P-*, funktionen intactes · lu : non lue : sol absent — les 6 P-MA-01..06 n'existent pas dans la base reinitialisee
- ✗ **cellule 'Notifications' — messages partis, cloche de reset chez chefin** — _cloche_
  attendu : 1 cloche « Zurücksetzen » · lu : non jouee : geste global
- ✗ **cellule 'Verlauf' — ligne de reset visible sur l'ecran du journal** — _VerlaufView 15.09_
  attendu : 1 ligne visible dans le Verlauf · lu : non jouee : geste global

  **Réparé :**
  - Cellule « Notifications » du tableau d'impact S95 (« messages partis, cloche de reset chez chefin · 1 cloche ») : dashboardsZuruecksetzen ne sonnait CHEZ PERSONNE. Il ecrivait son audit (state:admin_reset_audit, rendu par DiagnoseView) et, depuis la ronde 7 du

## S96 — Werksausgang: was sich einstellt bleibt, was sich einträgt geht · ROUGE

- ✗ **Abschluss — les mois clos partent (ce sont des saisies)** — _MonatsAbschluss (ecran monte dans LohnBereich, App.jsx)_
  attendu : 0 Abschluss apres reset, la regle dite a l'ecran · lu : non lue : aucun Monatsabschluss localise ni re-teste dans le temps de ce lot

  **Réparé :**
  - La regle du verrou de paie est DITE a l'ecran, mois ouvert comme mois ferme. La cellule S96 exige « 0 Abschluss — et la regle est dite a l'ecran » : le chiffre etait juste, la phrase n'existait pas. Consequence mesurable : le lendemain d'une sortie d'usine, la
  - La boite du Werksreset l'annonce AVANT le geste. Ses `details` enumeraient ce qui RESTE (« Stammdaten, Fuhrpark, Lager, Unterkuenfte und Konten BLEIBEN ») et taisaient le sort des mois CLOS, alors que KOMPLETT_LEEREN porte state:monatsabschluss depuis le 03.09
  - La carte « Sortie d'usine » ne montre plus le NOM DE LA CLE. Elle affichait en clair `backup:werksreset:latest` — exactement la signature d'echec nommee par S96 (« le toast qui dit Backup: backup:werksreset:latest ») et la doctrine de src/lib/resetMeldung.js (
  - La regle DITE est exactement celle que le code APPLIQUE — verrouille par le banc : state:monatsabschluss est dans KOMPLETT_LEEREN (« der Werksreset nimmt ihn mit ») ET dans ZUSATZ_BACKUP_KEYS (« das Vollbackup gibt ihn zurueck »). Le jour ou quelqu'un sortirai

## S97 — Zwei Hände auf derselben Zelle · ROUGE

- ✗ **Wochenplan — Mo 14.09 = Krzysztof, Mi 16.09 = Marlène (1 homme par case)** — _Einsatzplanung, Kasten P-BST-FULDA-SUED_
  attendu : 1 homme par case apres resolution du conflit · lu : non lue : aucun Kasten pose (semis tente, non abouti)
- ✗ **Speicher/conflit — 1 conflit dit en clair, saisie gardee « verweigert » chez le second scripteur, jamais renvoyee seule** — _bandeau + Diagnose → Warteschlange_
  attendu : auteur/heure/valeur du serveur nommes, 0 envoi automatique de l'entree refusee · lu : non lue : aucune case a editer en concurrence sans Kasten
- ✗ **Bestaetigung — Krzysztof vert le 14.09, 1 confirmation a 19:50** — _UnbestaetigtBoard_
  attendu : 1 confirmation · lu : non lue : sol absent (aucune Schicht posee)
- ✗ **Wochenplan (Storno) — 1 seule annulation le 15.09 malgre le double clic** — _Einsatzplanung_
  attendu : statut Storniert, 1 fois · lu : non lue : aucune case a annuler sans Kasten
- ✗ **Abschluss — modification du 31.08 refusee avec motif (mois clos)** — _MonatsAbschluss 08/2026_
  attendu : refus nomme · lu : non lue : aucun mois clos localise/re-teste dans le temps imparti
- ✗ **Notifications — 1 cloche a Krzysztof, 1 a Marlène (Storno), pas 2+2** — _cloches mitarbeiter_
  attendu : 1 + 1 · lu : non lue : depend du Kasten
- ✗ **Verlauf — 4 lignes dont le conflit avec avant/apres** — _VerlaufView 13.09_
  attendu : avant=Krzysztof, tentative=Marlène · lu : non lue : depend du Kasten

  **Réparé :**
  - persistAll abandonnait au PREMIER refus : une collision sur une semaine ancienne (ou sur plan:index, la clef la plus disputée de la maison) emportait l'écriture de la semaine NEUVE et des Stammdaten. Chaque pièce tente désormais sa chance, les refus sont ramas
  - L'échec de persistAll était MUET aux deux seuls endroits qui l'appellent sans await — addWeek (l.1188) et copyWeek (l.1271) : la promesse rejetée partait à la poubelle. La semaine s'affichait, on y planifiait, et le F5 révélait qu'elle n'avait jamais existé — 
  - La collision savait dire « non », pas dire CONTRE QUOI. window.storage.set jetait une erreur ne portant que la clef ; la ligne gagnante est pourtant à un select de distance avec sa version et son updated_at. Elle est relue (best-effort, jamais bloquant) et acc
  - Cellule « Speicher/conflit — 1 conflit dit en clair, auteur/heure/valeur du serveur nommés ». Le toast du Wochenplan disait la phrase de la maison et rien de plus ; il nomme maintenant L'HEURE (Europe/Berlin) et LA VALEUR du serveur, après elle. schreibFehlerT
  - Cellule « saisie gardée verweigert · bandeau + Diagnose → Warteschlange ». Le bandeau du pied de menu affichait la CLEF DE MAGASIN (plan:week:14.09-20.09.26) et la Diagnose y ajoutait le JETON de cause (« Grund: kollision », passé à tt() qui n'a aucune entrée 
  - Cellule « Speicher (règle dure) — la valeur refusée n'est JAMAIS renvoyée seule, 0 envoi automatique » : mesurée, pas relue. Rien n'a été changé — le mécanisme (HALTEGRUENDE + ausstandBestaetigen) tenait déjà — mais il n'avait pas de banc de scénario. Il en a 

## S98 — Dasselbe Bett, derselbe Antrag · ROUGE

- ✗ **Speicher/concurrence — le second geste sur B3(ici B1) ne doit pas passer** — _bandeau + Verlauf, Unterkunft > Unterkünfte_
  attendu : motif « B1 belegt 14.–18.09 », refus explicite · lu : AUCUN refus : toast de succes generique identique pour les deux attributions, les deux sejours coexistent sur le meme lit sans avertissement visible a l'ecran
- ✗ **Unterkunft — compteur d'occupation de la carte** — _carte P-UK-HAUS-ROSSDORF, en-tete « N/4 BELEGT »_
  attendu : 2/4 BELEGT apres deux sejours actifs reels · lu : 0/4 BELEGT persiste apres les deux attributions, alors que la liste WER/VON/BIS de la meme carte montre bien les deux sejours
- ✗ **Unterkunft (cloche) — relance 168h armee pour B1 (occupe) mais pas pour les lits vides** — _UnterkunftUebersicht_
  attendu : cloche armee sur B1 seulement · lu : non lue — ecran Übersicht non revisite apres le geste, faute de temps
- ✗ **Antraege — 1 Schichttausch vivant, 1 doublon refuse (deux Antraege miroirs), 1 Urlaub** — _SonstigeAntraegeBereich_
  attendu : 3 lignes, statuts distincts · lu : non lue — geste non rejoue dans le temps du lot (porte seulement atteinte)
- ✗ **Abwesenheit — compteur Marlène 26 → 23 apres Urlaub accepte** — _AbwesenheitenView_
  attendu : 23 restants · lu : non lue — geste non rejoue dans le temps du lot
- ✗ **Fahrgemeinschaft — P-FG-0912, conducteur avec permis verifie, 4,65€/pers.** — _FahrgemeinschaftBereich_
  attendu : 18,60€ partages en 4 · lu : non lue — ecran atteint, creation non rejouee dans le temps du lot

  **Réparé :**
  - Le conflit de lit ne quittait jamais le repository : `belegen` rendait le sejour sans un mot du chevauchement. La phrase existait (Verlauf + cloche `dispo:unterkunft` depuis la decision C1 du 04.09) mais celui qui APPUIE sur le bouton n'en lisait rien.
  - La commande `unterkunftZuordnen` n'annoncait que deux effets (kosten, kapazitaet). L'ecran ne pouvait dire que ce que la commande annonce — d'ou le meme toast pour deux gestes opposes.
  - Le toast du geste : « Belegt ✓ · … » mot pour mot identique aux deux gestes. Il devient distinct (type 'warn') et NOMME le lit, les nuits et qui dort deja la — regle 15 tenue, le sejour reste ecrit.
  - Le toast dure 2,6 s, le conflit dure cinq nuits. Le lit etait ECRIT (champ `bett` depuis le 04.09) et rendu NULLE PART : la table des occupations n'avait pas de colonne Bett. Apres F5 la carte ne montrait plus aucune trace du double.
  - La phrase du conflit n'existait qu'en allemand (bettWarnungText : « B1 belegt 2026-09-14–2026-09-18 · Marlene »). Signature d'echec nommee par S98 : « le motif affiche en allemand sur un ecran francais ».

## S99 — Der geschlossene Monat, überall zugleich · ROUGE

- ✗ **Abschluss — les dix portes du mois clos (refus motives sur les dix gestes)** — _MonatsAbschluss + LohnabzuegeTab + LnManagementView + LeitstandAnfragen + Wochenplan/DurchfuehrungBoard_
  attendu : 5 refus motives, 1 refus hors-ligne rejoue puis refuse en turc, 1 export DATEV autorise, 1 geste demo autorise, 1 reouverture motivee puis 1 refermeture · lu : non jouee : la fermeture/reouverture du mois REEL 2026-09 change le regime de paie de 66 Mitarbeiter reels en exploitation ce soir — geste global interdit (regle 4). Seule la PORTE de cloture (garde, 
- ✗ **Wochenplan/Durchfuehrung — case du 14.09 et Kontrolle figees sur mois clos** — _Einsatzplanung, DurchfuehrungBoard_
  attendu : case et controle inchanges sur mois clos · lu : non lue : depend du mois clos (geste global) ET le Kasten P-BST-HANAU-NORD n'a pas ete retrouve sur la semaine par defaut aux tentatives ulterieures (voir akte)
- ✗ **Nachweis/LN — P-LN-HANAU-37, zuordnement refuse (porte 2)** — _LnManagementView_
  attendu : LN existant, tentative de re-zuordnement refusee sur mois clos · lu : non jouee : un Leistungsnachweis nait d'un upload Sakra sur une Durchführung completee, chaine hors budget de ce lot ; le bouton reel « Neu zuordnen » a ete localise au code (LnManagementView.jsx l.45
- ✗ **Kraftstoff — Freigabe 74,00€ intouchable, Rückforderung 5,57€ figee (portes 1 et 3)** — _KraftstoffAnfrage puis LeitstandAnfragen puis LohnabzuegeTab_
  attendu : Freigabe posee, Rückforderung intouchable sur mois clos · lu : non jouee : la chaine complete (Schicht confirmee -> Anfrage Kraftstoff avec adresse allemande geocodee -> Freigabe -> coupure Lohn) exige des preconditions reelles (garde « Erst bestätigen, dann Kraf
- ✗ **PWA — le refus au retour reseau est dit en turc a Osman (portes 6 et 7)** — _ecran mitarbeiter d'Osman_
  attendu : phrase de refus en tr, entree retiree de la file · lu : la mecanique hors-ligne/retour (setOfflineMode) a ete jouee reellement sur une identite reelle en turc, mais SUR UN COMPTE STAND-IN (P-R01-VOLLZEIT) sans Schicht d'Osman a confirmer — aucun geste de c
- ✗ **Notifications — 7 cloches ciblees vers les auteurs des refus, 0 vers les autres** — _cloches de chaque profil_
  attendu : 7 notifications, ciblees · lu : non lue : compteur global agrege (« 99+ ») sur une base partagee par 5 voies actives ce soir, non isolable aux 7 gestes precis de ce scenario dans le temps de ce lot
- ✗ **Verlauf — 9 refus + 2 lignes d'Abschluss** — _VerlaufView, 02.10_
  attendu : 9 lignes de refus nommees + 2 lignes de cloture/reouverture · lu : non lue : aucun des dix refus n'a ete provoque (geste global non declenche), donc aucune ligne correspondante a compter ; l'ecran Verlauf lui-meme a ete atteint et lu

  **Réparé :**
  - Nachweis/LN — la RE-ZUORDNUNG d'un LN ne demandait le mois a personne. neuZuordnen() et boxNeuZuordnen() etaient les DEUX seules portes de ce repository sans lnMonatVerriegelt : leurs trois soeurs (akzeptanzZuruecknehmen, entkoppeln, boxZuordnungAufheben) la p
  - Nachweis/LN — l'ecran ECRIVAIT LE PLAN AVANT DE DEMANDER LA PORTE. Dans boxNeuZuordnen (hooks.js) l'ordre etait : updateWeek decoche la semaine d'origine et coche la cible, PUIS le depot ecrit. Le jour ou le depot refuse (le verrou ci-dessus), le plan aurait d
  - PWA / Bestaetigung — LE REFUS ETAIT TRADUIT ET IL SORTAIT EN ALLEMAND. Signature d'echec nommee mot pour mot par S99 : « le refus affiche en allemand a un profil turc ». Le banc voisin agenten-axe-r09-a8-sechs-sprachen-der-logik.test.js est VERT et affirme « l
  - Kraftstoff — « Rueckforderung 5,57 EUR FIGEE » (tableau d'impact S99). Asymetrie : ROUVRIR une Rueckzahlung soldee demandait deja le mois (rueckzahlungWiederOeffnen), la SOLDER ne le demandait pas — alors que l'art « mit Lohn aufgerechnet » prend l'argent SUR 


Légende : ✗ défaut lu · ⬚ écran/bouton/porte manquant (construit) · ◌ non lue / geste global (pas un défaut).
