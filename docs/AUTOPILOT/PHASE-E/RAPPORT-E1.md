# RAPPORT E1 — Wirtschaft (update 9, U9)

Agent Opus 5, arbre `worktree-wf_e0befa73-c6d-1`, commit `aa589ff8f936cd74c5716c25bcb0b74e8d1d0986` (livré le 30.09.2026, workflow wf_e0befa73-c6d). Rapport de l agent, mot pour mot, pour l intégrateur.

## Fichiers

- src/modules/statistik/wirtschaft.js
- src/modules/statistik/befunde.js
- src/modules/statistik/components/Wirtschaft.jsx
- src/modules/statistik/components/StatistikBereich.jsx
- src/modules/verlauf/aktionen.js
- src/styles.js
- src/i18n.auto.js
- src/diagnose/gate-sweep.json
- src/modules/statistik/__tests__/e1-wirtschaft-vier-zustaende-drei-stufen.test.js
- src/modules/statistik/__tests__/e1-die-kette-eines-befundes.test.js
- src/modules/statistik/__tests__/e1-der-schirm-wirtschaft.test.jsx

## Bancs

TROIS FICHIERS, DEUX ETAGES, 80 BANCS VERTS SUR 80.

UNIT, src/modules/statistik/__tests__/e1-wirtschaft-vier-zustaende-drei-stufen.test.js (41 bancs, mondes inventes, aucun magasin). Les quatre etats et le drapeau qui descend dans la somme (un zero mesure dit « 0 € real », un montant inconnu n entre dans aucun total, une estimation vit dans son propre champ). Les trois niveaux d Erloes et la reparation du libelle (fakturiert 3 500 contre eingegangen 1 000 sur le meme monde ; la facture stornee ne compte nulle part mais reste listee ; la creance refuse de se calculer quand une stufe est trouee). Recette 1 : une facture qui manque donne « Defizit vermutet », jamais « bestaetigt ». Recette 2 : le cout d hotel double apparait dans sa source (les deux identifiants de position) et dans son impact (960 € en cause confirmee). Recette 3 : un chantier de 10 jours a 20 000 € est acquitte a tort par la comparaison absolue (mediane 25 000, ecart negatif) et convaincu par le denominateur juste (2 000 €/jour contre 1 000, +100 %) ; un chantier hors de proportion sort de la base ; une base trop mince et un denominateur non mesure se refusent avec leur motif. La soustraction double : deux leviers qui recouvrent la meme matiere donnent 15 000 bruts pour 12 000 reellement couverts, et le second porte « nicht zweimal gezaehlt ». Recette 4 : chaque part porte sa nature et son identifiant, une part sans identifiant se montre comme un trou nomme. Series par KW et par mois (cle ISO au jeudi, periode sans mesure a null, ecriture sans date comptee a part). Budget par les projets (« Regel fehlt » quand aucun budget n est saisi, « kein_projekt » quand aucun projet ne colle). Recette 5 : les trois scenarios du concept calculent et disent leur formule, une entree manquante refuse au lieu de calculer avec un zero. Recette 6 : avant et apres. Et la causalite : ce qui vient d une comparaison reste une hypothese meme avec des belege.

KETTE, src/modules/statistik/__tests__/e1-die-kette-eines-befundes.test.js (19 bancs, vraies portes). Magasin en memoire MEM/DEMO, vrai journal lib/verlauf.js, vraies cloches, vraie cloture modules/abschluss, vraie porte des taches koordinationRepository.todoSpeichern. Les cinq obligations refusent en nommant laquelle manque. Un ecran qui envoie ursacheArt « bestaetigt » sur un ecart a la mediane se voit corriger par la porte. La pose trace au Verlauf et sonne chez le proprietaire seul (verifie que kraftstoff ne recoit rien). Deux clics ne font pas deux Befunde ni deux taches. Les trois chemins de retour exigent leur motif. La cloture sans mesure d apres est refusee ; avec mesure, vorher et nachher restent et la variation se lit dans la ligne de Verlauf. Rouvrir efface l apres et garde l avant. Le mois clos ferme les quatre portes ecrivantes ; un mois inconnu n est pas un interdit. Recette 5 en mesure reelle : JSON.stringify(MEM) identique avant et apres szenarioRechnen, et aucun acte au journal. Les six codes d action ont leur libelle (K-1676).

RENDU, src/modules/statistik/__tests__/e1-der-schirm-wirtschaft.test.jsx (20 bancs, react-dom/server). Les 27 ancres du registre F7 sont presentes. La completude est rendue PLUS HAUT que le verdict (indexOf compare). Le monde du banc donne data-urteil="defizit_vermutet" et jamais "defizit_bestaetigt". Chaque lacune porte sa nature (data-luecke-art). Les trois cartes montrent 11 500 € factures contre 9 000 € encaisses. Le bouton « Befund anlegen » est desactive ET porte son motif. Clause 249 verifiee sur la source : les deux champs de texte sont des GeduldigesFeld, le simulateur ne calcule qu au bouton. Charte 4B sur la feuille : le bloc nomme existe, aucun hexadecimal ni rgb() ni hsl(), aucun !important neuf (105 hors commentaires, plafond tenu), une colonne sous 430 px avec la zone sure, les cibles citent --tap, le tableau defile dans son cadre, le mouvement se coupe, aucun accent grave.

GATE SWEEP (clause 232). node scripts/v10/gardes/gate-sweep.mjs --tor pour chacune des six portes : les onze controles sont verts ou sans objet, zero rouge. node scripts/v10/gardes/gate-sweep.mjs --rot sur tout le depot : sortie vide, code 0. src/diagnose/gate-sweep.json regenere par son banc : 506 portes, 3 075 verts, 0 rouge.

VOISINAGE. npx vitest run sur src/modules/statistik, src/modules/verlauf, p0.design-premium, charte4b.sweep-29-09, design.schrift-einheitlich, design.kein-backtick-in-styles, design.klassen-existieren, gate-sweep, audit-sprache-schluessel : 1 032 bancs verts sur 74 fichiers. npx eslint sur les huit fichiers de code touches : zero erreur, zero avertissement. npx vite build : vert en 8 s.

## API

FONCTIONS PURES, src/modules/statistik/wirtschaft.js (bloc §E1, ajoute a la suite du bloc du 07.08 qui ne bouge pas).

Les quatre etats. BETRAG_ZUSTAENDE = ["real","unbekannt","nicht_zugeordnet","rechnung_offen"] ; BETRAG_ZUSTAND_WORT ; betragWort(posten) rend « 0 € real » pour un zero mesure et le mot de l etat sinon ; betragPosten({wert, zustand, schaetzwert, art, id, label, quelle, grund}) rend {wert, schaetzwert, zustand, art, id, label, quelle, grund} ou wert n existe que pour l etat real ; betragSumme(posten, {titel, formel}) rend {wert, schaetzung, fest, titel, formel, teile, real, unbekannt, nichtZugeordnet, rechnungOffen, offeneArten, vorbehalt} ; herkunft(summe, {art}) rend la liste {art, id, label, quelle, wert, schaetzwert, zustand, erreichbar} pour la descente par identifiants.

Les trois niveaux. erloesStufen({rechnungen, erbracht}) pour des lignes de registre brutes ; erloesStufenJeBaustelle({zeile, forderungen, erbracht}) pour une ligne de rentabilitaetJeBaustelle, qui habille ce que buildGeld a deja reparti sans rien recompter. Les deux rendent {fakturiert, eingegangen, erbrachtOffen, forderung} et, pour la premiere, storniert.

La completude. LUECKE_ARTEN (six natures, chacune avec gewicht, sperrt, wort) ; lueckenJeBaustelle({zeile, stufen, vergleich}) ; vollstaendigkeit({luecken, basisGewicht}) rend {prozent, stufe, luecken, sperrend, darfDefizitHeissen, grund} ; defizitUrteil({ergebnis, vollstaendig}) rend {urteil, wort, satz, darfDefizitHeissen, vollstaendigkeit} avec quatre issues : unbekannt, kein_defizit, defizit_vermutet, defizit_bestaetigt.

Les series. REIHEN_ACHSEN = ["kw","monat"] ; reihenKey(iso, achse) ; reihen({bewegungen, achse}) rend {achse, punkte, ohneDatum, ohneDatumBelege} ou chaque punkt porte fakturiert, eingegangen, erbracht, kosten, ergebnis et fest.

Le budget. budgetAbweichung({projekte, zeilen}) suit les trois voies de rattachement du projet et rend par ligne {baustelle, budget, ist, abweichung, abweichungProzent, projekte, zustand, grund} avec zustand parmi gemessen, regel_fehlt, kein_projekt.

La reference comparable. VERGLEICH_NENNER = ["einsatztag","schicht","erloes","absolut"] ; NENNER_WORT ; nennerWert(zeile, nenner) ; vergleichsReferenz({zeile, alle, feld, nenner, kunde, art, mindestBasis, bandbreite}) rend {nenner, nennerWort, feld, eigen, median, abweichung, abweichungProzent, basis, vergleichbar, grund, kandidaten, formel}.

Le classement. beitragsRangliste({luecke, beitraege}) ou chaque beitrag declare {key, label, betrag, deckt, art, belege, grund} et le retour porte {rang, gedeckt, summeRoh, doppeltVermieden, luecke, ungedeckt, ueberdeckt}.

Le simulateur. SZENARIO_ARTEN = ["hotel_statt_fahrten","stundensatz","fehlende_rechnung","frei"] ; szenarioSchritt(sz) rend {ok, art, kostenDelta, erloesDelta, label, formel} ou {ok:false, art, grund} ; szenarioRechnen({erloes, kosten, szenarien, datenQualitaet, regeln}) rend le calcul de simulation() plus {abgelehnt, schreibt:false, hinweis}.

La causalite et la tache. URSACHE_ARTEN = ["bestaetigt","hypothese"] ; ursacheArt({belege, ausVergleich}) rend {art, belege, grund} et refuse « bestaetigt » des que le drapeau ausVergleich est leve ou qu aucun beleg ne porte d identifiant ; befundFehler(b) exige titre, Baustelle, proprietaire, delai, preuve de correction et une nature valide ; aufgabeAusBefund(b) rend l objet que koordinationRepository.todoSpeichern attend, avec vorschlagKey, refTabelle "statistik_befunde", refId, prioritaet parmi TODO_PRIO et quelle "auto_vorschlag" ; abschlussBild({vorher, nachher}) rend {vorher, nachher, veraenderung, messbar, satz}.

PORTES, src/modules/statistik/befunde.js. BEFUND_KEY = "state:statistik_befunde" ; BEFUND_STATUS = ["offen","in_arbeit","abgeschlossen","zurueckgenommen"] ; befundRepository = seriellesRepository(BEFUND_KEY, _befunde, {nurLesen:["liste"], wache: torWache("kosten")}). Six portes ecrivantes plus une lecture.
1. liste() lecture seule.
2. befundAnlegen(daten, akteur) juge la nature de la cause elle-meme, refuse les cinq obligations manquantes, rend le Befund existant sur un second clic, trace befund_angelegt, sonne chez le proprietaire seul. Chemin de retour declare @rueckweg befundZuruecknehmen.
3. befundZuruecknehmen({id, grund, akteur}) motif obligatoire, ne detruit rien, trace befund_zurueckgenommen.
4. befundAbschliessen({id, nachherWert, grund, akteur}) motif obligatoire, refuse sans mesure d apres ou sans valeur d avant, fige wirkung, trace befund_abgeschlossen avec vorher et nachher, sonne a STATISTIK_ALARM_EMPFAENGER. Chemin de retour @rueckweg befundWiedereroeffnen.
5. befundWiedereroeffnen({id, grund, akteur}) motif obligatoire, efface l apres et garde l avant.
6. aufgabeVerknuepfen({id, akteur}) passe par koordinationRepository.todoSpeichern, idempotente par aufgabeId. Chemin de retour @rueckweg aufgabeTrennen.
7. aufgabeTrennen({id, grund, akteur}) motif obligatoire, laisse la tache chez son porteur.
Les six portes ecrivantes interrogent monatsTor(monat, was) qui lit abschlussRepository.istGeschlossen ; une date inconnue et un magasin illisible ne fabriquent jamais un refus.

CODES D ACTION, src/modules/verlauf/aktionen.js (K-1676, cinq langues posees dans src/i18n.auto.js) : befund_abgeschlossen, befund_angelegt, befund_aufgabe_getrennt, befund_aufgabe_verknuepft, befund_wiedereroeffnet, befund_zurueckgenommen.

COMPOSANT, src/modules/statistik/components/Wirtschaft.jsx. Export par defaut Wirtschaft({ctx}) ou ctx est celui que StatistikBereich compose deja (rentab avec geld et res, toast, drole, schreibRechte, periode, st, data, fin, rechnreg, ist). Deux sous composants internes : Betrag({posten, anker}) et StufenKarte({summe, anker, ton}). Aucune arithmetique dans le fichier : tout vient de wirtschaft.js.

STYLES, src/styles.js, bloc « == ANKER-E1-WIRTSCHAFT == … ---- fin ANKER-E1-WIRTSCHAFT ---- », prefixe de classe .wis. Jetons de P0 uniquement, aucune couleur en dur, aucun !important neuf, mono par var(--jf-mono), une colonne sous 430 px avec barre d action collante dans la zone sure.

MONTAGE DEJA FAIT (module, donc autorise) : src/modules/statistik/components/StatistikBereich.jsx, import de Wirtschaft.jsx sous l import de WirtschaftCockpit, et la vue « defizit » rend desormais <Wirtschaft ctx={ctx} /> puis <DefizitTab ctx={ctx} /> ; la cle de vue, les droits de lib/roles.js et l entree de menu ne bougent pas.

A CHANGER DANS src/legacy/App.jsx, LIGNE PAR LIGNE (reserve aux integrateurs).
Ligne 2496, un seul libelle : dans ["STATISTIK",[…,["defizit","Defizit-Analyse",I.alert]]], remplacer la chaine "Defizit-Analyse" par "Wirtschaft" et, si l icone doit suivre le sens neuf, I.alert par I.euro. La cle "defizit" NE CHANGE PAS : elle est citee par lib/roles.js lignes 151, 152 et 226, par StatistikBereich.jsx ligne 1060 (goto("defizit")) et par App.jsx ligne 3928. La chaine "Wirtschaft" est deja dans les cinq langues.
Ligne 3928, aucun changement : ["statzuord","rentab","statkosten","defizit"].includes(view) continue de monter StatistikBereich, qui rend le nouvel ecran.
Aucune autre ligne d App.jsx n est concernee. Le menu 4A n a donc qu un mot a changer.

ANCRES (registre F7), 63 valeurs distinctes de data-anker, plus celles que StufenKarte compose a partir du prefixe qu on lui passe. Racine : wirtschaft.schirm, wirtschaft.leer. En tete : wirtschaft.kopf, wirtschaft.baustelle-wahl, wirtschaft.vollstaendigkeit, wirtschaft.luecken, wirtschaft.luecke (avec data-luecke-art), wirtschaft.urteil (avec data-urteil). Erloes : wirtschaft.erloes, et pour chacune des trois cartes wirtschaft.erloes.fakturiert, wirtschaft.erloes.eingegangen, wirtschaft.erloes.erbracht, chacune suffixee de .schaetzung, .vorbehalt, .herkunft-schalter, .herkunft, .beleg (avec data-beleg-art et data-beleg-id) et .beleg-betrag ; wirtschaft.kosten. Contributeurs : wirtschaft.beitraege, .doppelt, .ungedeckt, wirtschaft.beitrag (avec data-beitrag-art), wirtschaft.beitrag.vorschlagen. Comparaison : wirtschaft.vergleich, .nenner, .nenner-wahl (avec data-nenner), .ergebnis, .kein. Series : wirtschaft.reihen, .achse, .achse-wahl (avec data-achse), .tabelle, .punkt (avec data-punkt), .ohne-datum. Budget : wirtschaft.budget, .ergebnis, .kein. Simulateur : wirtschaft.simulator, .hinweis, .hotel, .naechte, .preis-nacht, .fahrten, .kosten-fahrt, .satz, .stunden, .satz-alt, .satz-neu, .rechnung, .re-betrag, .rechnen, .ergebnis, .schritt, .abgelehnt. Befunde : wirtschaft.befunde, .liste, .leer, wirtschaft.befund (avec data-befund-status), .form, .titel, .besitzer, .frist, .nachweis, .ursache, .anlegen, .aufgabe, .aufgabe-id, .nachher, .abschliessen, .wirkung, et wirtschaft.aktionen.

RECETTE DE L ECRAN (a rejouer a la main).
1. Ouvrir Statistik puis la vue « defizit » avec un profil statistiker. Le chantier en perte est preselectionne.
2. Lire l en tete : le pourcentage de completude et ses lacunes s affichent AVANT le verdict. Verifier qu une Baustelle dont une facture manque porte « Defizit vermutet » et non « Defizit bestaetigt ».
3. Comparer les deux premieres cartes : « Erloese fakturiert » doit etre superieur ou egal a « Erloese eingegangen », et la difference doit valoir la somme des creances ouvertes de ce chantier.
4. Ouvrir le triangle « Belege » de chaque carte : les numeros de facture doivent apparaitre ; une part sans identifiant se lit en italique attenue et ne se clique pas.
5. Changer le denominateur de comparaison : passer de « absolut » a « je Einsatztag » doit changer le verdict sur un petit chantier cher. Quand la base est trop mince, l ecran doit le dire au lieu d afficher un ecart.
6. Basculer la serie de « nach Monat » a « nach KW » ; une periode sans mesure ferme doit afficher « nicht berechenbar » et non 0,00 €.
7. Remplir le simulateur (par exemple 8 nuits a 75 € contre 16 trajets a 62 €) et cliquer « Szenario rechnen ». Verifier la phrase du contrat au dessus, la formule de chaque pas, et qu un groupe incomplet remonte en refus motive. Recharger la page : rien ne doit avoir change dans les chiffres reels.
8. Cliquer « Als Befund » sur un contributeur, completer proprietaire, delai et preuve, puis « Befund anlegen ». Tant qu un des trois manque, le bouton est gris et son title dit lequel.
9. Cliquer « Aufgabe anlegen » : une tache doit apparaitre chez le proprietaire avec le delai et la preuve dans sa description ; un second clic ne doit pas en creer une seconde.
10. Saisir un « Ergebnis nachher » puis « Abschliessen » : la carte doit afficher la phrase avant puis apres avec la variation. Sans valeur d apres, le bouton est gris et dit pourquoi.
11. Fermer le mois dans Monatsabschluss puis revenir : toutes les portes ecrivantes doivent refuser en nommant le mois.
12. Reduire la fenetre a 390 px : une seule colonne, en tete collant, barre d action en bas, aucun defilement horizontal de page, le tableau des series defile dans son cadre.

## Ce qui reste ouvert

1. LE TROISIEME NIVEAU N A PAS ENCORE SA SOURCE COMPLETE. erloesStufenJeBaustelle accepte un parametre `erbracht` (liste de {id|lnId|schichtId, betrag, label, baustelle}) mais personne ne le remplit encore : l ecran retombe sur le drapeau `zeile.erloesFehlt` et pose alors UN etat « Rechnung ausstehend » au montant inconnu. La vraie liste des Leistungsnachweise et des Schichten sans facture appartient au module LN (mission E3, src/modules/ln/dossier.js). Un seul argument a passer le jour ou E3 la rend.

2. LA PORTE DE LA TACHE EST CELLE DE KOORDINATION, PAS UNE PORTE PROPRE A D2. befunde.js#aufgabeVerknuepfen appelle koordinationRepository.todoSpeichern, qui est la source unique que src/modules/todo/repository.js delegue deja. Si D2 publie plus tard sa propre porte (la branche worktree-wf_ed2436b2-185-8 e16627d5 n est pas dans origin), une seule ligne change dans aufgabeVerknuepfen. Le vocabulaire est deja celui de la porte qui recoit : TODO_PRIO et TODO_QUELLE, pas des mots inventes.

3. LE MOT DU MENU DANS App.jsx. Ligne 2496, "Defizit-Analyse" doit devenir "Wirtschaft" (et I.alert peut devenir I.euro). Je n ai pas touche App.jsx. La traduction de "Wirtschaft" est deja posee dans les cinq langues.

4. LES DEUX SURFACES ANCIENNES QUE JE N AI PAS CORRIGEES, VOLONTAIREMENT. WirtschaftCockpit.jsx ligne 661 ecrit toujours « Erloese fakturiert » au dessus de row.erloes, qui est l encaisse ; et logic.js#defizitAnalyse compare toujours des montants absolus a la mediane et pose toujours les leviers qui se recouvrent. Les deux appartiennent a la vue « rentab » et a l ancien onglet, qui restent en place par la regle « anciens liens, noms, droits et exports preserves ». Le nouvel ecran les supersede sans les casser. Les reparer sur place est un acte d integrateur : erloesStufenJeBaustelle et beitragsRangliste sont pretes a les remplacer ligne pour ligne.

5. AUCUNE MIGRATION SQL. Le magasin des Befunde est la cle KV state:statistik_befunde, versionnee par sSet comme tous ses voisins. Aucun fichier sous supabase/ n a ete ecrit et node scripts/db-apply.mjs n a pas ete appele. Un miroir en table est une decision de le propriétaire.

6. src/diagnose/gate-sweep.json a ete regenere par son propre banc et contient donc aussi des decalages de lignes venus de la fusion avec origin/v2-socle (module dokumentation). C est l artefact normal du banc, il compte 506 portes et zero rouge ; si une autre fenetre le regenere de son cote, la fusion se resout en le rejouant.

7. RIEN N EST POUSSE ET RIEN N EST DEPLOYE, conformement a la consigne. Deux commits sur la branche du worktree.

## Résumé

Le travail a continue, il ne s est pas arrete, et la section E1 est livree entiere sur la branche worktree-wf_e0befa73-c6d-1, tete aa589ff8.

CE QUI EXISTE MAINTENANT. La Defizitanalyse devient l ecran Wirtschaft. Un moteur pur de 790 lignes ajoute a src/modules/statistik/wirtschaft.js porte les neuf exigences de l update 9 : les quatre etats d un montant avec le drapeau d inconnu qui descend dans chaque somme, les trois niveaux d Erloes, la completude qui parle avant tout mot de deficit, les series par KW et par mois, l ecart au budget par les projets, la reference comparable au bon denominateur, le classement des contributeurs sans soustraction double, la descente par identifiants et le simulateur pur. Une porte neuve, src/modules/statistik/befunde.js, ouvre six acces qui passent les onze controles du Gate Sweep sans un rouge et transforment une suggestion en tache chez son proprietaire, avec delai et preuve de correction. L ecran src/modules/statistik/components/Wirtschaft.jsx est premium et responsive, ses styles vivent dans le bloc nomme ANKER-E1-WIRTSCHAFT de src/styles.js, et 77 chaines entrent dans les cinq langues.

LES QUATRE DEFAUTS MESURES, ET CE QUI LES REMPLACE. Un zero muet servait pour quatre situations differentes : un zero mesure dit maintenant « 0 € real », et l inconnu, le non affecte et la facture en attente sont trois etats qui n entrent dans aucun total. Le libelle « Erloese fakturiert » du cockpit nommait l encaisse, parce que buildGeld n alloue que r.eingNetto : les deux stufes existent desormais cote a cote, et un monde de banc montre 11 500 € factures pour 9 000 € encaisses. La somme des leviers de defizitAnalyse depassait le trou reel parce que le meme euro de Fremdleistung etait reclame deux fois : un contributeur declare ce qu il recouvre, et le second ne compte plus tout en restant visible avec son motif. Enfin le mot « deficit » arrivait avant la completude : il est desormais verrouille, et une facture qui manque donne « Defizit vermutet », jamais « bestaetigt ».

LA DEUXIEME REGLE DURE DE LE PROPRIÉTAIRE EST TENUE. Une corrélation n est jamais une cause. Ce qui vient d une comparaison reste une hypothese meme avec des belege, et la porte le retranche a un ecran qui pretendrait le contraire.

LES PREUVES. 80 bancs verts sur 80 dans les trois fichiers e1 (UNIT, KETTE, rendu). Les six points de la recette du concept sont joues un par un. 1 032 bancs verts dans le voisinage touche. Lint a zero sur les huit fichiers. Build vert. Gate Sweep --tor pour chaque porte et --rot sur tout le depot : zero rouge, 506 portes.

CE QUI RESTE. Le troisieme niveau attend sa liste de Leistungsnachweise sans facture, qui appartient a E3 ; le parametre est deja la. Un seul mot a changer dans src/legacy/App.jsx, que je n ai pas touche. Rien n a ete pousse, rien n a ete deploye, aucune migration SQL n a ete jouee.
